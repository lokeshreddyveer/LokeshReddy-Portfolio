import {AppError, providerConfig, fetchUpstream, limitedText, proxyPath, assertUpstream} from './security.js';
import {objectArray} from './json-array.js';
const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const text = (value, max=16000) => typeof value === 'string' ? value.slice(0,max) : '';
const validId = value => /^\d{1,14}$/.test(String(value));
const castList = value => Array.isArray(value) ? value.map(String).slice(0,30) : text(value).split(',').map(s=>s.trim()).filter(Boolean).slice(0,30);
export class XtreamProvider {
  constructor(env,fetcher=fetch) { this.env=env;this.fetcher=fetcher;this.cache=null;this.inflight=null;this.detailsCache=new Map();this.posters=new Map();this.account=null; }
  async response(action, params={}) {
    const {base,username,password}=providerConfig(this.env);
    const url=new URL('player_api.php',base);url.searchParams.set('username',username);url.searchParams.set('password',password);
    if(action)url.searchParams.set('action',action);
    for(const [key,value] of Object.entries(params))url.searchParams.set(key,String(value));
    const timeout=AbortSignal.timeout(90000);
    const {response}=await fetchUpstream(url,this.env,{purpose:'media',signal:timeout,fetcher:this.fetcher,headers:{Accept:'application/json'}});
    if(!response.ok){await response.body?.cancel();throw new AppError(response.status===401||response.status===403?'PROVIDER_AUTH':'PROVIDER_UNAVAILABLE',response.status===401||response.status===403?'The provider rejected the saved credentials. Update the server settings.':'The IPTV provider is temporarily unavailable.',response.status===401||response.status===403?503:502);}
    return response;
  }
  async api(action, params={}) {
    const response=await this.response(action,params);
    try{return JSON.parse(await limitedText(response));}catch(error){if(error instanceof AppError)throw error;throw new AppError('INVALID_PROVIDER_RESPONSE','The provider returned an unreadable catalog.');}
  }
  async image(raw) {
    if(!raw)return null;
    try{return await proxyPath(new URL(raw,providerConfig(this.env).base).href,this.env,'image',Date.now()+24*60*60*1000);}catch{return null;}
  }
  async list({force=false}={}) {
    if(this.cache && (!force&&this.cache.expires>Date.now()||force&&this.cache.importedAt>Date.now()-60000))return this.cache.titles;
    if(this.inflight)return this.inflight;
    this.inflight=this.load();
    try{return await this.inflight;}finally{this.inflight=null;}
  }
  async authenticate() {
    if(this.account?.expires>Date.now())return this.account.value;
    const auth=await this.api();
    if(!auth?.user_info || !['1',1,true].includes(auth.user_info.auth) || !['active',''].includes(String(auth.user_info.status??'').toLowerCase()))throw new AppError('PROVIDER_AUTH','The provider rejected the saved account or the subscription is inactive.',503);
    this.account={value:auth.user_info,expires:Date.now()+300000};return auth.user_info;
  }
  async load() {
    const auth=await this.authenticate();
    const kinds=[['movie','get_vod_streams','get_vod_categories'],['tv','get_series','get_series_categories'],['live','get_live_streams','get_live_categories']];
    const titles=[],posters=new Map();
    for(const [type,action,categories] of kinds){
      const cats=await this.api(categories);
      if(!Array.isArray(cats))throw new AppError('INVALID_PROVIDER_RESPONSE','The provider returned an unreadable catalog.');
      const catMap=new Map(cats.map(c=>[String(c.category_id),text(c.category_name,120)]));let index=0;
      const response=await this.response(action);
      for await(const r of objectArray(response)){
        const rawId=type==='tv'?r.series_id:r.stream_id;if(!validId(rawId))continue;
        if(titles.length>=100000)throw new AppError('CATALOG_TOO_LARGE','This catalog exceeds the current 100,000-title capacity.');
        const id=`xt-${type}-${rawId}`;const year=number((text(r.releaseDate||r.release_date).match(/\d{4}/)||[])[0]);
        let poster=null;
        if(r.stream_icon||r.cover){try{const url=new URL(r.stream_icon||r.cover,providerConfig(this.env).base);assertUpstream(url,this.env,'image');posters.set(id,url.href);poster=(this.env.FRAME_BASE_PATH||'')+'/api/poster/'+id;}catch{}}
        const rating=Math.max(0,Math.min(10,number(r.rating||number(r.rating_5based)*2))),added=number(r.added||r.last_modified);
        titles.push({id,title:text(r.name,300)||'Untitled',type,year,rating,categoryId:String(r.category_id||''),genres:[catMap.get(String(r.category_id))||'Other'],runtime:null,certification:'',creator:'',cast:[],overview:'',poster,backdrop:null,popularity:added||-index,trending:added?-added:index,playable:true,provider:'xtream',extension:this.extension(r.container_extension,type==='live'?((!auth.allowed_output_formats||auth.allowed_output_formats.includes('m3u8'))?'m3u8':'ts'):'mp4')});index++;
      }
    }
    this.posters=posters;this.cache={titles,importedAt:Date.now(),expires:Date.now()+5*60*1000};return titles;
  }
  async poster(id){if(!this.posters.has(id))await this.list();const url=this.posters.get(id);if(!url)throw new AppError('NOT_FOUND','Poster unavailable.',404);return proxyPath(url,this.env,'image');}

  extension(raw,fallback='mp4') { const ext=String(raw||fallback).toLowerCase();return /^[a-z0-9]{2,8}$/.test(ext)?ext:fallback; }
  async details(id) {
    const match=id.match(/^xt-(movie|tv|live)-(\d{1,14})$/);if(!match)throw new AppError('NOT_FOUND','Title unavailable.',404);
    const base=this.cache?.titles.find(t=>t.id===id)||{id,type:match[1],extension:'mp4',episodes:[],overview:'',cast:[]};
    if(base.type==='live')return {...base,episodes:[]};
    const cached=this.detailsCache.get(id);if(cached&&cached.expires>Date.now())return cached.value;
    const numeric=id.split('-').at(-1);const raw=await this.api(base.type==='tv'?'get_series_info':'get_vod_info',base.type==='tv'?{series_id:numeric}:{vod_id:numeric});
    const info=raw?.info||{};
    const duration=text(info.duration).split(':').map(Number);const runtime=info.duration_secs?Math.round(number(info.duration_secs)/60):duration.length===3?duration[0]*60+duration[1]:null;
    const value={...base,overview:text(info.plot||info.description)||base.overview,creator:text(info.director,500),cast:castList(info.cast||info.actors),runtime,episodes:[]};
    if(base.type==='tv') {
      const seasons=raw?.episodes&&typeof raw.episodes==='object'?Object.entries(raw.episodes):[];
      for(const [season,episodes] of seasons)if(Array.isArray(episodes))for(const episode of episodes){if(!validId(episode.id))continue;value.episodes.push({id:String(episode.id),title:text(episode.title,300)||`Episode ${number(episode.episode_num)}`,season:number(episode.season??season),number:number(episode.episode_num),extension:this.extension(episode.container_extension),overview:text(episode.info?.plot)});}
      value.episodes.sort((a,b)=>a.season-b.season||a.number-b.number);
    }else value.extension=this.extension(raw?.movie_data?.container_extension||base.extension);
    if(this.detailsCache.size>=200)this.detailsCache.delete(this.detailsCache.keys().next().value);
    this.detailsCache.set(id,{value,expires:Date.now()+5*60*1000});return value;
  }
  async playback(id,episodeId,requestedExtension) {
    await this.authenticate();
    let title;
    if(id.startsWith('xt-tv-'))title=await this.details(id);
    else {title=this.cache?.titles.find(t=>t.id===id)||{id,type:id.startsWith('xt-live-')?'live':'movie',title:'Now playing',extension:this.extension(requestedExtension)};if(title.type==='live'){const account=await this.authenticate();title={...title,extension:(!account.allowed_output_formats||account.allowed_output_formats.includes('m3u8'))?'m3u8':'ts'};}}
    const {base,username,password}=providerConfig(this.env);
    let sourceId=id.split('-').at(-1),extension=title.extension,folder=title.type==='live'?'live':title.type==='tv'?'series':'movie';
    if(title.type==='tv'){const episode=title.episodes.find(e=>e.id===episodeId);if(!episode)throw new AppError('EPISODE_REQUIRED','Choose an episode to play.',400);sourceId=episode.id;extension=episode.extension;}
    const path=[folder,encodeURIComponent(username),encodeURIComponent(password),`${sourceId}.${extension}`].join('/');
    const upstream=new URL(path,base);
    return {url:await proxyPath(upstream.href,this.env),format:extension==='m3u8'?'hls':['ts','m2ts'].includes(extension)?'mpegts':'file',title:title.title,expiresAt:Date.now()+6*60*60*1000};
  }
}

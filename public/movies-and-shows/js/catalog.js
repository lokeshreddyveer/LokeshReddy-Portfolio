import {mockTitles} from './mock-data.js';
export class CatalogError extends Error {constructor(message,code='REQUEST_FAILED'){super(message);this.code=code;}}
export class MockCatalogProvider {
  constructor(){this.mode='mock';}
  async list({signal,force=false}={}) {
    await new Promise((resolve,reject)=>{if(signal?.aborted)return reject(signal.reason);const timer=setTimeout(resolve,350);signal?.addEventListener('abort',()=>{clearTimeout(timer);reject(signal.reason);},{once:true});});
    return structuredClone(mockTitles);
  }
  async details(id){return structuredClone(mockTitles.find(t=>t.id===id));}
}
export async function apiJson(endpoint,{signal}={}) {
  const response=await fetch(endpoint,{signal,headers:{Accept:'application/json'},credentials:'same-origin'});
  let data;try{data=await response.json();}catch{throw new CatalogError('The connection returned an unreadable response.');}
  if(!response.ok)throw new CatalogError(data?.error?.message||`Request failed (${response.status})`,data?.error?.code);
  return data;
}
export class RemoteCatalogProvider {
  constructor(endpoint='/movies-and-shows/api/catalog'){this.endpoint=endpoint;this.mode='xtream';}
  async list({signal,force=false}={}) {
    const data=await apiJson(this.endpoint+(force?'?refresh=1':''),{signal});
    if(!Array.isArray(data)||data.some(t=>!t||typeof t.id!=='string'||typeof t.title!=='string'||!['movie','tv','live'].includes(t.type)||!Array.isArray(t.genres)||!Array.isArray(t.cast)||!Number.isFinite(t.rating)||!Number.isFinite(t.year)))throw new Error('Invalid catalog response');
    return data;
  }
  details(id,{signal}={}) {return apiJson('/movies-and-shows/api/title/'+encodeURIComponent(id),{signal});}
  playback(id,episode,{signal,extension}={}) {return apiJson('/movies-and-shows/api/playback/'+encodeURIComponent(id)+'?'+new URLSearchParams({...(episode?{episode}:{}),...(extension?{extension}:{})}),{signal});}
}
export class AutomaticCatalogProvider {
  constructor(){this.mode='loading';this.active=null;}
  async list({signal,force=false}={}) {
    const config=await apiJson('/movies-and-shows/api/config',{signal});
    if(!['xtream','mock'].includes(config?.mode))throw new CatalogError('The connection settings could not be loaded.');
    this.active=config.mode==='xtream'?new RemoteCatalogProvider():new MockCatalogProvider();this.mode=config.mode;
    return this.active.list({signal,force});
  }
  details(...args){return this.active.details(...args);}
  playback(...args){return this.active.playback(...args);}
}
export const catalogProvider=new AutomaticCatalogProvider();
export function selectTitles(titles,{view='discover',query='',genre='All',saved=[],favorites=[]}={}) {
 const q=query.trim().toLocaleLowerCase();
 return titles.filter(t=>(!['movie','tv','live'].includes(view)||t.type===view)&&(view!=='watchlist'||saved.includes(t.id))&&(view!=='favorites'||favorites.includes(t.id))&&(genre==='All'||t.genres.includes(genre))&&(!q||[t.title,...t.cast,t.creator,...t.genres].join(' ').toLocaleLowerCase().includes(q)));
}
export function orderTitles(titles,section){return [...titles].sort((a,b)=>section==='top'?b.rating-a.rating:section==='popular'?b.popularity-a.popularity:a.trending-b.trending);}

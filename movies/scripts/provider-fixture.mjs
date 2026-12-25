// Synthetic provider responses used only for tests and the local QA preview.
export function fixtureEnv(){return {XTREAM_URL:'https://provider.example.com',XTREAM_USERNAME:'test-user',XTREAM_PASSWORD:'test-password',PLAYBACK_SECRET:'test-only-playback-key-at-least-32-characters'};}
export function fixtureFetch({auth=true,mediaBody=new Uint8Array([0,1,2,3]),calls=[]}={}) {
 return async(url,options={})=>{
  url=new URL(url);calls.push({url:url.href,options});
  if(url.pathname==='/player_api.php'){
   const action=url.searchParams.get('action');
   const data={
    get_vod_streams:[{stream_id:11,name:'Connection test movie',rating:'8.1',stream_icon:'https://provider.example.com/poster.jpg',category_id:'1',container_extension:'mp4',release_date:'2024-01-01'}],
    get_vod_categories:[{category_id:'1',category_name:'Drama'}],
    get_series:[{series_id:22,name:'Connection test series',cover:'https://provider.example.com/poster.jpg',category_id:'2'}],
    get_series_categories:[{category_id:'2',category_name:'Series'}],
    get_live_streams:[{stream_id:33,name:'Connection test channel',category_id:'3'}],
    get_live_categories:[{category_id:'3',category_name:'News'}],
    get_vod_info:{info:{plot:'Synthetic provider response for verification.',director:'Test director',cast:'Test actor',duration_secs:90},movie_data:{container_extension:'mp4'}},
    get_series_info:{info:{plot:'Synthetic series.'},episodes:{'1':[{id:'44',title:'Test episode',season:1,episode_num:1,container_extension:'mp4'}]}}
   };
   return Response.json(action?data[action]:{user_info:{auth:auth?1:0,status:auth?'Active':'Disabled'}});
  }
  if(url.pathname.endsWith('.m3u8'))return new Response('#EXTM3U\n#EXT-X-TARGETDURATION:4\n#EXTINF:4,\nsegment.ts\n',{headers:{'Content-Type':'application/vnd.apple.mpegurl'}});
  if(url.pathname.endsWith('.jpg'))return new Response(mediaBody,{headers:{'Content-Type':'image/jpeg'}});
  const range=options.headers?.get?.('Range');
  return new Response(range?mediaBody.slice(0,2):mediaBody,{status:range?206:200,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes',...(range?{'Content-Range':`bytes 0-1/${mediaBody.length}`}:{})}});
 };
}

import {createBufferGate,tsSettings,hlsSettings} from './buffering.js';
const $=s=>document.querySelector(s);
let gate=null,ts=null,hls=null,controller=null,requestId=0,current=null;
function message(text){$('#player-status').textContent=text;}
function release(){
  controller?.abort();controller=null;
  const video=$('#video');video.onplaying=null;video.onwaiting=null;video.onerror=null;
  gate?.dispose();gate=null;
  // Clear ownership before destruction: engines may emit errors during teardown.
  const oldTs=ts,oldHls=hls;ts=null;hls=null;
  try{if(oldTs){oldTs.unload();oldTs.detachMediaElement();oldTs.destroy();}}finally{
    try{oldHls?.destroy();}finally{video.pause();video.removeAttribute('src');video.load();}
  }
}
function fail(version,text){
  if(version!==requestId)return;
  requestId++;release();message(text);$('#player-retry').hidden=false;
}
export function stopPlayer(){requestId++;release();current=null;}
export async function playTitle(provider,title,episode){
  const version=++requestId;release();controller=new AbortController();current={provider,title,episode};
  $('#player-title').textContent=title.title+(episode?' · '+(title.episodes?.find(e=>e.id===episode)?.title||'Episode'):'');
  $('#player-retry').hidden=true;message('Connecting to your provider…');
  if(!$('#player').open)$('#player').showModal();
  try{
    const data=await provider.playback(title.id,episode,{signal:controller.signal,extension:title.extension});
    if(version!==requestId)return;
    if(typeof data.url!=='string'||!data.url.startsWith('/movies-and-shows/api/media/')||data.url.startsWith('//'))throw new Error('The provider returned an invalid playback link.');
    const video=$('#video');let recovered=false;
    const attemptPlay=()=>video.play().catch(error=>{
      if(version!==requestId)return;
      // A pause/load during stream setup can reject play() without a media error.
      if(error.name==='AbortError')return;
      if(error.name==='NotAllowedError')message('Press Play to start watching.');
      else fail(version,error.name==='NotSupportedError'?'The browser could not open this stream. The provider response or media format may be incompatible.':'Playback could not start. Retry the stream.');
    });
    video.onplaying=()=>{message('');$('#player-retry').hidden=true;};
    video.preload='auto';
    if(title.type==='live'&&!(data.format==='hls'&&video.canPlayType('application/vnd.apple.mpegurl')))gate=createBufferGate(video,{live:true,onStatus:message,onReady:attemptPlay});
    video.onwaiting=()=>{if(!gate)message('Buffering…');};
    // Do not open a second media request to diagnose an error: many IPTV accounts
    // permit only one stream. Release the failed connection immediately.
    video.onerror=()=>fail(version,video.error?.code===2?'The provider connection was interrupted. Retry playback.':'This stream could not play. The provider may be unavailable, or its video format may not be supported by this browser.');
    if(data.format==='mpegts'){
      if(!window.mpegts?.getFeatureList().mseLivePlayback)throw new Error('This browser cannot play TS streams. Use a current Chrome, Edge, or Safari.');
      const engine=window.mpegts.createPlayer({type:'mpegts',isLive:title.type==='live',url:data.url,withCredentials:true},tsSettings(title.type==='live'));ts=engine;
      engine.on(window.mpegts.Events.ERROR,()=>{if(version!==requestId||ts!==engine)return;fail(version,'The provider stream was interrupted or uses an unsupported codec. Retry playback.');});
      engine.on(window.mpegts.Events.MEDIA_INFO,()=>{if(version===requestId){if(gate)gate.start();else attemptPlay();}});
      engine.attachMediaElement(video);engine.load();message('Buffering…');
    }else if(data.format==='hls'&&video.canPlayType('application/vnd.apple.mpegurl')){video.src=data.url;if(gate)gate.start();else attemptPlay();}
    else if(data.format==='hls'&&window.Hls?.isSupported()) {
      const engine=new window.Hls(hlsSettings(title.type==='live'));hls=engine;
      engine.on(window.Hls.Events.MANIFEST_PARSED,()=>{if(version===requestId){if(gate)gate.start();else attemptPlay();}});
      engine.on(window.Hls.Events.ERROR,(_event,error)=>{
        if(version!==requestId||hls!==engine||!error.fatal)return;
        if(error.type===window.Hls.ErrorTypes.MEDIA_ERROR&&!recovered){recovered=true;engine.recoverMediaError();return;}
        fail(version,'The stream was interrupted. Retry, or check your provider’s connection limit.');
      });
      engine.loadSource(data.url);engine.attachMedia(video);
    }else if(data.format==='hls'){throw new Error('This browser does not support HLS playback. Try a current version of Chrome, Edge, Firefox, or Safari.');}
    else {video.src=data.url;if(gate)gate.start();else attemptPlay();}
  }catch(error){if(version!==requestId||error.name==='AbortError')return;fail(version,error.message||'Playback could not start. Try again.');}
}
$('#player-close').addEventListener('click',()=>$('#player').close());
$('#player').addEventListener('close',stopPlayer);
$('#player-retry').addEventListener('click',()=>{if(current)playTitle(current.provider,current.title,current.episode);});

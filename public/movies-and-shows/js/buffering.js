// Keep one contiguous buffer around the playhead; distant seek ranges cannot
// protect playback from an imminent stall.
export function bufferedAhead(video){
 const time=video.currentTime;
 for(let i=0;i<video.buffered.length;i++){
  const start=video.buffered.start(i),end=video.buffered.end(i);
  if(start<=time+.5&&end>=time)return Math.max(0,end-Math.max(time,start));
 }
 return 0;
}
export function bufferTarget(video,seconds){
 return Number.isFinite(video.duration)?Math.min(seconds,Math.max(0,video.duration-video.currentTime-.1)):seconds;
}
export function tsSettings(live){
 return {enableWorker:false,enableStashBuffer:true,stashInitialSize:384*1024,
  liveBufferLatencyChasing:false,liveSync:false,lazyLoad:!live,
  lazyLoadMaxDuration:120,lazyLoadRecoverDuration:30,
  autoCleanupSourceBuffer:true,autoCleanupMaxBackwardDuration:30,autoCleanupMinBackwardDuration:15};
}
export function hlsSettings(live){
 return {enableWorker:true,lowLatencyMode:false,backBufferLength:30,
  maxBufferLength:live?30:60,maxMaxBufferLength:live?60:120,
  ...(live?{liveSyncDuration:12,liveMaxLatencyDuration:60,maxLiveSyncPlaybackRate:1}:{} )};
}
export function createBufferGate(video,{live,onStatus,onReady}){
 const initial=live?8:3,recovery=live?8:5;
 let target=initial,holding=false,disposed=false,started=false;
 const tick=()=>{
  if(disposed||!holding)return;
  const ahead=bufferedAhead(video),goal=live?target:bufferTarget(video,target);
  if(video.readyState>=3&&ahead+.1>=goal){holding=false;started=true;onReady();}
  else onStatus(`Buffering… ${Math.min(target,Math.floor(ahead))} / ${target}s`);
 };
 const hold=(next=initial)=>{if(disposed)return;target=next;holding=true;video.pause();tick();};
 const waiting=()=>{if(started&&!video.paused&&!video.seeking&&!video.ended)hold(recovery);};
 // A deliberate Play click overrides the prebuffer gate; Pause while watching
 // never causes the timer to resume playback behind the user's back.
 const play=()=>{holding=false;started=true;};
 const events=[['waiting',waiting],['play',play],['progress',tick],['canplay',tick],['loadedmetadata',tick],['seeked',tick]];
 for(const [name,fn] of events)video.addEventListener(name,fn);
 const timer=setInterval(tick,250);
 return {start:()=>hold(),dispose(){disposed=true;clearInterval(timer);for(const [name,fn] of events)video.removeEventListener(name,fn);}};
}

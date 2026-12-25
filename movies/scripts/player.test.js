import {test} from 'node:test';
import assert from 'node:assert/strict';

test('player releases failed streams, permits autoplay interaction, and ignores stale errors',async()=>{
  const nodes=new Map();
  for(const id of ['video','player','player-title','player-status','player-close','player-retry'])nodes.set('#'+id,{addEventListener(){},hidden:false});
  const video=nodes.get('#video'),dialog=nodes.get('#player');
  Object.assign(video,{src:'',pause(){},load(){},removeAttribute(name){if(name==='src')this.src='';},canPlayType(){return '';},play(){return Promise.resolve();}});
  Object.assign(dialog,{open:false,showModal(){this.open=true;},close(){}});
  const previous={document:globalThis.document,window:globalThis.window,fetch:globalThis.fetch};
  globalThis.document={querySelector:id=>nodes.get(id)};globalThis.window={};
  let probes=0;globalThis.fetch=()=>{probes++;throw new Error('Unexpected extra stream');};
  const signals=[];const provider={async playback(_id,_episode,{signal}){signals.push(signal);return {url:'/movies-and-shows/api/media/test-token',format:'file'};}};
  const title={id:'movie',title:'Test',type:'movie'};
  try{
    const {playTitle,stopPlayer}=await import('../../public/movies-and-shows/js/player.js');
    await playTitle(provider,title);const stale=video.onerror;
    video.error={code:2};video.onerror();
    assert.equal(signals[0].aborted,true);assert.equal(video.src,'');assert.equal(video.onerror,null);assert.equal(nodes.get('#player-retry').hidden,false);assert.equal(probes,0);
    await playTitle(provider,title);stale();assert.equal(video.src,'/movies-and-shows/api/media/test-token');assert.equal(signals[1].aborted,false);
    video.play=()=>Promise.reject(Object.assign(new Error('gesture'),{name:'NotAllowedError'}));
    await playTitle(provider,title);assert.equal(signals[2].aborted,false);assert.equal(video.src,'/movies-and-shows/api/media/test-token');assert.match(nodes.get('#player-status').textContent,/Press Play/);
    video.play=()=>Promise.reject(Object.assign(new Error('codec'),{name:'NotSupportedError'}));
    await playTitle(provider,title);assert.equal(signals[3].aborted,true);assert.equal(video.src,'');assert.equal(video.onerror,null);
    video.play=()=>Promise.resolve();
    video.play=()=>Promise.reject(Object.assign(new Error('setup interrupted'),{name:'AbortError'}));
    await playTitle(provider,title);assert.equal(signals[4].aborted,false);assert.equal(video.src,'/movies-and-shows/api/media/test-token');
    video.play=()=>Promise.resolve();
    let destroyed=0;const events=new Map();const engine={on:(name,cb)=>events.set(name,cb),attachMediaElement(){},load(){},unload(){events.get('error')();},detachMediaElement(){},destroy(){destroyed++;}};
    window.mpegts={getFeatureList:()=>({mseLivePlayback:true}),Events:{ERROR:'error',MEDIA_INFO:'info'},createPlayer:()=>engine};
    await playTitle({playback:async()=>({url:'/movies-and-shows/api/media/ts-token',format:'mpegts'})},title);
    events.get('error')();assert.equal(destroyed,1);assert.equal(video.src,'');
    stopPlayer();assert.equal(destroyed,1);
  }finally{Object.assign(globalThis,previous);}
});

import {serveVod} from './vod.js';
import {AppError,unseal,proxyPath,fetchUpstream,limitedText} from './security.js';
export async function rewritePlaylist(text,base,env,exp) {
  if(!text.trimStart().startsWith('#EXTM3U'))throw new AppError('INVALID_STREAM','The provider did not return a valid video playlist.');
  // HLS variable substitution needs a parser with scoped variable support. Fail
  // closed rather than emitting an unresolved URL that might expose credentials.
  if(/#EXT-X-DEFINE|\{\$/.test(text))throw new AppError('UNSUPPORTED_STREAM','This playlist uses a format that is not supported yet.');
  const lines=text.split(/\r?\n/);
  const resolved=[];
  for(const line of lines) {
    if(!line.trim()){resolved.push(line);continue;}
    if(line.startsWith('#')) {
      // Includes keys, initialization maps, variant audio, subtitles, and iframe streams.
      const matches=[...line.matchAll(/\bURI="([^"]+)"/g)];let out=line;
      for(const match of matches){const value=match[1];if(!value.startsWith('data:'))out=out.replace(match[0],`URI="${await proxyPath(new URL(value,base).href,env,'media',exp)}"`);}
      resolved.push(out);
    } else resolved.push(await proxyPath(new URL(line.trim(),base).href,env,'media',exp));
  }
  return resolved.join('\n');
}
export async function serveProxy(request,env,kind,token,fetcher=fetch) {
  const payload=await unseal(token,env,kind);
  if(kind==='media'&&/^\/(movie|series)\//.test(new URL(payload.url).pathname))return serveVod(request,env,payload,fetcher);
  const incoming=new Headers();incoming.set('Accept',kind==='image'?'image/*':'*/*');
  if(kind==='media')incoming.set('Accept-Encoding','identity');
  if(kind==='media')for(const name of ['range','if-range'])if(request.headers.has(name))incoming.set(name,request.headers.get(name));
  const headersTimeout=AbortSignal.timeout(25000);
  // The timeout applies only until response headers; do not abort a long movie at 25s.
  const controller=new AbortController();const abort=()=>controller.abort();
  headersTimeout.addEventListener('abort',abort,{once:true});request.signal.addEventListener('abort',abort,{once:true});
  let upstream;
  const options={purpose:kind,headers:incoming,method:request.method,signal:controller.signal,fetcher};
  try{upstream=await fetchUpstream(payload.url,env,options);}
  finally{headersTimeout.removeEventListener('abort',abort);}
  const {response,url}=upstream;
  if(!response.ok && response.status!==304){await response.body?.cancel();if(response.status===416)return new Response(null,{status:416,headers:{'Content-Range':response.headers.get('content-range')||'bytes */*','Cache-Control':'no-store'}});throw new AppError('PLAYBACK_FAILED','The provider could not open this stream. Check your connection limit or try another title.');}
  const type=response.headers.get('content-type')||'';
  const playlist=kind==='media'&&(url.pathname.toLowerCase().endsWith('.m3u8')||/mpegurl/i.test(type));
  const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
  if(kind==='image'&&!/^image\/(jpeg|png|webp|gif|avif)(;|$)/i.test(type)){await response.body?.cancel();throw new AppError('INVALID_IMAGE','The poster image is unavailable.',404);}
  if(playlist&&request.method!=='HEAD') {
    const body=await rewritePlaylist(await limitedText(response,2*1024*1024),url,env,payload.exp);
    headers.set('Content-Type','application/vnd.apple.mpegurl');return new Response(body,{headers});
  }
  if(kind==='media'&&/(text\/html|application\/json|image\/svg)/i.test(type)){await response.body?.cancel();throw new AppError('INVALID_STREAM','The provider did not return playable media.');}
  for(const name of ['content-type','content-length','content-range','accept-ranges','etag','last-modified'])if(response.headers.has(name))headers.set(name,response.headers.get(name));
  if(!headers.has('Content-Type'))headers.set('Content-Type','application/octet-stream');
  if(request.method==='HEAD'||!response.body){await response.body?.cancel();request.signal.removeEventListener('abort',abort);return new Response(null,{status:response.status,headers});}
  const reader=response.body.getReader();
  const body=new ReadableStream({
    async pull(stream){
      try{const chunk=await reader.read();if(chunk.done){request.signal.removeEventListener('abort',abort);stream.close();}else stream.enqueue(chunk.value);}
      catch(error){request.signal.removeEventListener('abort',abort);controller.abort();stream.error(error);}
    },
    async cancel(reason){
      // A browser cancel must terminate the provider fetch too. Incoming request
      // signals alone do not reliably cover response-body cancellation on Workers.
      request.signal.removeEventListener('abort',abort);controller.abort();
      try{await reader.cancel(reason);}catch{}
    }
  });
  return new Response(body,{status:response.status,headers});
}

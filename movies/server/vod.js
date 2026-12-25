import {AppError,fetchUpstream} from './security.js';

// Keep VOD on its original streaming path. Live TV uses media.js unchanged.
export async function serveVod(request,env,payload,fetcher=fetch) {
  const incoming=new Headers({Accept:'*/*'});
  for(const name of ['range','if-range'])if(request.headers.has(name))incoming.set(name,request.headers.get(name));
  const controller=new AbortController(),abort=()=>controller.abort();
  const timeout=setTimeout(abort,25000);
  request.signal.addEventListener('abort',abort,{once:true});
  let response;
  try {
    ({response}=await fetchUpstream(payload.url,env,{purpose:'media',headers:incoming,method:request.method,signal:controller.signal,fetcher,originalVodRequest:true}));
  }catch(error){request.signal.removeEventListener('abort',abort);controller.abort();throw error;}
  finally{clearTimeout(timeout);}
  const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
  for(const name of ['content-type','content-length','content-range','accept-ranges','etag','last-modified'])if(response.headers.has(name))headers.set(name,response.headers.get(name));
  if(!response.ok&&response.status!==304&&response.status!==416 || /(text\/html|application\/json|image\/svg)/i.test(response.headers.get('content-type')||'')) {
    await response.body?.cancel();request.signal.removeEventListener('abort',abort);controller.abort();
    throw new AppError('PLAYBACK_FAILED','The provider could not deliver this movie or episode. Retry playback.');
  }
  if(!headers.has('Content-Type'))headers.set('Content-Type','application/octet-stream');
  if(request.method==='HEAD'||!response.body||response.status===416){await response.body?.cancel();request.signal.removeEventListener('abort',abort);controller.abort();return new Response(null,{status:response.status,headers});}
  const reader=response.body.getReader();
  // Return headers immediately and forward bytes as they arrive. Never wait
  // for a complete file section before allowing the browser to read metadata.
  const body=new ReadableStream({
    async pull(stream){
      try{const chunk=await reader.read();if(chunk.done){request.signal.removeEventListener('abort',abort);stream.close();}else stream.enqueue(chunk.value);}
      catch(error){request.signal.removeEventListener('abort',abort);controller.abort();stream.error(error);}
    },
    async cancel(reason){request.signal.removeEventListener('abort',abort);controller.abort();try{await reader.cancel(reason);}catch{}}
  });
  return new Response(body,{status:response.status,headers});
}

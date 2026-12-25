import {configured,AppError} from './security.js';
import {XtreamProvider} from './xtream.js';
import {serveProxy} from './media.js';
const providers=new WeakMap();
function getProvider(env,fetcher){if(!providers.has(env))providers.set(env,new XtreamProvider(env,fetcher));return providers.get(env);}
export function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});}
export function catalogJson(titles){
 let offset=0,started=false;
 const encoder=new TextEncoder();
 const body=new ReadableStream({pull(controller){
   if(offset===titles.length){controller.enqueue(encoder.encode(started?']':'[]'));controller.close();return;}
   const end=Math.min(offset+128,titles.length),parts=[];
   for(;offset<end;offset++){parts.push((started?',':'[')+JSON.stringify(titles[offset]));started=true;}
   controller.enqueue(encoder.encode(parts.join('')));
 }});
 return new Response(body,{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
export async function handleApi(request,env,fetcher=fetch) {
  const url=new URL(request.url),path=url.pathname;
  // Same-origin browser use only. This page is public by the owner’s choice;
  // credentials and provider destinations stay behind the signed media proxy.
  if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin || request.headers.get('sec-fetch-site')==='cross-site')return json({error:{code:'FORBIDDEN',message:'Open Frame directly to use your account.'}},403);
  if(!['GET','HEAD'].includes(request.method))return json({error:{code:'METHOD_NOT_ALLOWED',message:'Method not allowed.'}},405);
  try {
    if(path==='/api/config')return json({mode:configured(env)?'xtream':'mock',configured:configured(env)});
    if(!configured(env))throw new AppError('NOT_CONFIGURED','Your IPTV connection has not been configured yet.',503);
    const provider=getProvider(env,fetcher);
    if(path==='/api/catalog')return catalogJson(await provider.list({force:url.searchParams.get('refresh')==='1'}));
    const poster=path.match(/^\/api\/poster\/(xt-(?:movie|tv|live)-\d{1,14})$/);
    if(poster){const target=await provider.poster(poster[1]);return await serveProxy(request,env,'image',target.split('/').at(-1),fetcher);}
    const title=path.match(/^\/api\/title\/(xt-(?:movie|tv|live)-\d{1,14})$/);
    if(title)return json(await provider.details(title[1]));
    const play=path.match(/^\/api\/playback\/(xt-(?:movie|tv|live)-\d{1,14})$/);
    if(play)return json(await provider.playback(play[1],url.searchParams.get('episode'),url.searchParams.get('extension')));
    const proxy=path.match(/^\/api\/(media|image)\/([A-Za-z0-9_.-]+)$/);
    if(proxy)return await serveProxy(request,env,proxy[1],proxy[2],fetcher);
    return json({error:{code:'NOT_FOUND',message:'Not found.'}},404);
  }catch(error){
    // Never serialize provider errors, request URLs, credentials, or response bodies.
    return json({error:{code:error instanceof AppError?error.code:'PROVIDER_UNAVAILABLE',message:error instanceof AppError?error.message:'The provider could not complete this request. Try again.'}},error instanceof AppError?error.status:502);
  }
}
export default {async fetch(request,env){if(new URL(request.url).pathname.startsWith('/api/'))return handleApi(request,env);return env.ASSETS?env.ASSETS.fetch(request):new Response('Not found',{status:404});}};

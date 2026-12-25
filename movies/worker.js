import portfolio from 'vinext/server/fetch-handler';
import {handleApi} from './server/worker.js';
import html from '../public/movies-and-shows/index.html?raw';

const base='/movies-and-shows';
const environments=new WeakMap();
export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname==='/movies&shows')return Response.redirect(url.origin+base,302);
  if(url.pathname===base||url.pathname===base+'/'){
   return new Response(request.method==='HEAD'?null:html,{headers:{
    'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow, noarchive',
    'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'
   }});
  }
  if(url.pathname.startsWith(base+'/api/')){
   if(!environments.has(env))environments.set(env,{...env,FRAME_BASE_PATH:base});
   url.pathname=url.pathname.slice(base.length);
   return handleApi(new Request(url,request),environments.get(env));
  }
  if(url.pathname.startsWith(base+'/'))return env.ASSETS.fetch(request);
  return portfolio.fetch(request,env,ctx);
 }
};

import {AppError} from './security.js';
// Incremental top-level JSON object-array parser. Only one raw item is buffered;
// large provider fields are discarded by normalization before the next item.
export async function* objectArray(response,{maxBytes=256*1024*1024,maxItemBytes=2*1024*1024}={}) {
 const invalid=()=>new AppError('INVALID_PROVIDER_RESPONSE','The provider returned an unreadable catalog.');
 if(!response.body)throw invalid();
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let state='start',item='',depth=0,quoted=false,escaped=false,total=0;
 try {
  for(;;){const {value,done}=await reader.read();const chunk=done?decoder.decode():decoder.decode(value,{stream:true});if(!done){total+=value.length;if(total>maxBytes)throw new AppError('CATALOG_TOO_LARGE','This provider response is too large.');}
   for(const ch of chunk){
    if(state==='item'){
     item+=ch;if(item.length>maxItemBytes)throw new AppError('CATALOG_TOO_LARGE','A provider catalog entry is too large.');
     if(quoted){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false;}
     else if(ch==='"')quoted=true;else if(ch==='{'||ch==='[')depth++;else if(ch==='}'||ch===']')depth--;
     if(depth===0){let row;try{row=JSON.parse(item);}catch{throw invalid();}if(!row||Array.isArray(row)||typeof row!=='object')throw invalid();item='';state='separator';yield row;}
     continue;
    }
    if(/\s/.test(ch))continue;
    if(state==='start'){if(ch!=='[')throw invalid();state='first';continue;}
    if(state==='first'&&ch===']'){state='end';continue;}
    if(state==='first'||state==='next'){if(ch!=='{')throw invalid();state='item';item='{';depth=1;continue;}
    if(state==='separator'){if(ch===','){state='next';continue;}if(ch===']'){state='end';continue;}throw invalid();}
    if(state==='end')throw invalid();
   }
   if(done)break;
  }
  if(state!=='end')throw invalid();
 }catch(error){if(error instanceof AppError)throw error;throw invalid();}
 finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}

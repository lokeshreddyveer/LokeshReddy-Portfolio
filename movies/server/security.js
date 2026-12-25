const encoder = new TextEncoder();
export class AppError extends Error {
  constructor(code, message, status = 502) { super(message); this.code = code; this.status = status; }
}
export function configured(env) { return !!(env.XTREAM_URL && env.XTREAM_USERNAME && env.XTREAM_PASSWORD); }
export function providerConfig(env) {
  if (!configured(env)) throw new AppError('NOT_CONFIGURED', 'Your IPTV connection has not been configured yet.', 503);
  let base;
  try { base = new URL(env.XTREAM_URL); } catch { throw new AppError('INVALID_CONFIG', 'The provider address needs to be corrected.', 503); }
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) throw new AppError('INVALID_CONFIG', 'The provider address needs to be corrected.', 503);
  if(env.XTREAM_HTTP_ONLY==='true' && base.protocol!=='http:')throw new AppError('INVALID_CONFIG','Use an HTTP provider address.',503);
  base.pathname = base.pathname.replace(/\/(player_api\.php|xmltv\.php|get\.php)\/?$/, '').replace(/\/?$/, '/');
  assertPublicHost(base.hostname);
  return {base, username: String(env.XTREAM_USERNAME), password: String(env.XTREAM_PASSWORD)};
}
export function assertPublicHost(hostname) {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') || !h.includes('.') && !h.includes(':')) throw new AppError('BLOCKED_HOST', 'The provider destination is not allowed.', 502);
  if (h.includes(':')) {
    // Fail closed for IPv6 literal hosts; DNS provider names and public IPv4 are supported.
    throw new AppError('BLOCKED_HOST', 'The provider destination is not allowed.', 502);
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const n = h.split('.').map(Number);
    if (n.some(x => x > 255) || [0,10,127].includes(n[0]) || n[0] >= 224 || n[0] === 169 && n[1] === 254 || n[0] === 172 && n[1] >= 16 && n[1] <= 31 || n[0] === 192 && n[1] === 168 || n[0] === 100 && n[1] >= 64 && n[1] <= 127 || n[0] === 198 && [18,19].includes(n[1])) throw new AppError('BLOCKED_HOST', 'The provider destination is not allowed.', 502);
  }
}
export function assertUpstream(url, env, purpose = 'media') {
  const config = providerConfig(env);
  const u = new URL(url);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) throw new AppError('BLOCKED_HOST', 'The provider destination is not allowed.', 502);
  assertPublicHost(u.hostname);
  // Origin allowlisting also prevents unexpected port changes. Provider redirects
  // require an explicit CDN origin, rather than turning this into an open proxy.
  const extras = (purpose === 'image' ? env.XTREAM_IMAGE_ORIGINS : env.XTREAM_MEDIA_ORIGINS) || '';
  const allowed = new Set([config.base.origin, ...extras.split(',').map(s => s.trim()).filter(Boolean)]);
  if (purpose === 'image') allowed.add('https://image.tmdb.org');
  const wildcard=[...allowed].some(origin=>{const match=origin.match(/^(https?):\/\/\*\.([a-z0-9.-]+)(:\d+)?$/i);if(!match||!match[2].includes('.')||/^\d+\./.test(match[2]))return false;const pattern=new URL(match[1]+'://'+match[2]+(match[3]||''));return u.protocol===pattern.protocol&&u.port===pattern.port&&u.hostname.endsWith('.'+pattern.hostname);});
  if(purpose!=='image'&&env.XTREAM_HTTP_ONLY==='true'&&u.protocol!=='http:')throw new AppError('BLOCKED_HOST','The provider redirected to HTTPS; HTTP-only playback is enabled.',502);
  if (env.XTREAM_ALLOW_PROVIDER_HOSTS!=='true'&&!allowed.has(u.origin)&&!wildcard) throw new AppError('BLOCKED_HOST', 'The provider uses a destination that needs to be allowed in server settings.', 502);
  return u;
}
function b64(bytes) { let binary = ''; for (const b of bytes) binary += String.fromCharCode(b); return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function unb64(s) { if (!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error('invalid'); const binary = atob(s.replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(binary, c=>c.charCodeAt(0)); }
async function keyFor(env) {
  if (!env.PLAYBACK_SECRET || env.PLAYBACK_SECRET.length < 32) throw new AppError('INVALID_CONFIG', 'Playback security needs to be configured on the server.', 503);
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(env.PLAYBACK_SECRET));
  return crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['encrypt','decrypt']);
}
export async function seal(payload, env) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode('frame-v1')}, await keyFor(env), encoder.encode(JSON.stringify(payload)));
  return b64(iv) + '.' + b64(new Uint8Array(cipher));
}
export async function unseal(token, env, kind, now = Date.now()) {
  try {
    if (typeof token !== 'string' || token.length > 12000) throw new Error('invalid');
    const [iv,cipher,...extra] = token.split('.'); if (extra.length) throw new Error('invalid');
    const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(iv),additionalData:encoder.encode('frame-v1')},await keyFor(env),unb64(cipher));
    const data = JSON.parse(new TextDecoder().decode(plain));
    if (data.kind !== kind || !Number.isFinite(data.exp) || data.exp <= now || typeof data.url !== 'string') throw new Error('expired');
    return data;
  } catch { throw new AppError('EXPIRED_LINK', 'This playback link expired. Open the title and press Play again.', 401); }
}
export async function proxyPath(url, env, kind='media', exp=Date.now()+6*60*60*1000) {
  assertUpstream(url,env,kind === 'image' ? 'image' : 'media');
  return (env.FRAME_BASE_PATH||'') + '/api/' + kind + '/' + await seal({url:String(url),kind,exp},env);
}
export async function fetchUpstream(url, env, {purpose='media',headers={},method='GET',signal,fetcher=fetch,originalVodRequest=false}={}) {
  let target = assertUpstream(url,env,purpose);
  for(let attempt=0;attempt<5;attempt++) {
    let response;
    // Provider URLs are authenticated and Range-sensitive. Bypass the Workers
    // subrequest cache as well as the browser cache on our returned response.
    try { response = await fetcher(target, {method,headers,redirect:'manual',signal,...(originalVodRequest?{}:{cache:'no-store',...(purpose==='media'?{cf:{cacheTtlByStatus:{'100-599':-1}}}:{})})}); }
    catch {
      if(purpose==='media')console.warn(JSON.stringify({event:'media-upstream-failed',attempt,method,range:new Headers(headers).get('range'),aborted:signal?.aborted||false}));
      throw new AppError('PROVIDER_UNAVAILABLE', 'The IPTV provider did not respond. Try again shortly.');
    }
    if ([301,302,303,307,308].includes(response.status)) {
      const location=response.headers.get('location');await response.body?.cancel();
      if(!location) throw new AppError('PROVIDER_UNAVAILABLE','The provider returned an invalid redirect.');
      target = assertUpstream(new URL(location,target),env,purpose); continue;
    }
    return {response,url:target};
  }
  throw new AppError('PROVIDER_UNAVAILABLE', 'The provider redirected too many times.');
}
export async function limitedText(response, maxBytes=12*1024*1024) {
  if(Number(response.headers.get('content-length'))>maxBytes) {await response.body?.cancel();throw new AppError('CATALOG_TOO_LARGE','This provider response is too large.');}
  if(!response.body)return '';
  const reader=response.body.getReader(); const chunks=[];let size=0;
  try { for (;;) { const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>maxBytes){await reader.cancel();throw new AppError('CATALOG_TOO_LARGE','This provider response is too large.');}chunks.push(value); } }
  catch(error){if(error instanceof AppError)throw error;throw new AppError('PROVIDER_UNAVAILABLE','The provider response was interrupted.');}
  const joined=new Uint8Array(size);let offset=0;for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.length;}return new TextDecoder().decode(joined);
}

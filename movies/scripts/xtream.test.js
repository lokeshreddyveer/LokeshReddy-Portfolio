import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seal,unseal,assertUpstream,proxyPath,fetchUpstream} from '../server/security.js';
import {rewritePlaylist,serveProxy} from '../server/media.js';
import {XtreamProvider} from '../server/xtream.js';
import {handleApi} from '../server/worker.js';
import {fixtureEnv,fixtureFetch} from './provider-fixture.mjs';
const req=path=>new Request('https://frame.example.com'+path);
test('automatic configuration reveals only mode, with no login endpoint or secrets',async()=>{
 const env=fixtureEnv();assert.deepEqual(await (await handleApi(req('/api/config'),env)).json(),{mode:'xtream',configured:true});
 assert.deepEqual(await (await handleApi(req('/api/config'),{})).json(),{mode:'mock',configured:false});
 assert.equal((await handleApi(req('/api/catalog'),{})).status,503);
 assert.equal((await handleApi(req('/api/login'),env)).status,404);
});
test('catalog normalizes all media types, conceals image credentials, and coalesces provider requests',async()=>{
 const env=fixtureEnv(),calls=[];const provider=new XtreamProvider(env,fixtureFetch({calls}));
 const [a,b]=await Promise.all([provider.list(),provider.list()]);assert.equal(a,b);assert.equal(calls.length,7);
 assert.deepEqual(a.map(t=>t.type),['movie','tv','live']);assert.equal(a[0].year,2024);assert.equal(a[0].rating,8.1);
 const serialized=JSON.stringify(a);assert.ok(!serialized.includes(env.XTREAM_PASSWORD));assert.ok(!serialized.includes(env.XTREAM_USERNAME));assert.ok(!serialized.includes('provider.example.com'));assert.match(a[0].poster,/^\/api\/poster\//);
 const image=await unseal((await provider.poster(a[0].id)).split('/').at(-1),env,'image');assert.equal(image.url,'https://provider.example.com/poster.jpg');
});
test('movie, episode, and live playback links use the backend; episode IDs must belong to the series',async()=>{
 const env=fixtureEnv();const provider=new XtreamProvider(env,fixtureFetch());
 const movie=await provider.playback('xt-movie-11');assert.equal(movie.format,'file');
 const payload=await unseal(movie.url.split('/').at(-1),env,'media');assert.equal(new URL(payload.url).pathname,'/movie/test-user/test-password/11.mp4');
 const series=await provider.details('xt-tv-22');assert.equal(series.episodes[0].id,'44');
 await assert.rejects(provider.playback('xt-tv-22','999'),/Choose an episode/);
 const episode=await provider.playback('xt-tv-22','44');assert.match((await unseal(episode.url.split('/').at(-1),env,'media')).url,/\/series\/.*\/44.mp4/);
 const live=await provider.playback('xt-live-33');assert.equal(live.format,'hls');
 assert.equal((await provider.playback('xt-movie-999')).format,'file');
});
test('authentication failures do not silently fall back to a mock catalog',async()=>{
 const result=await handleApi(req('/api/catalog'),fixtureEnv(),fixtureFetch({auth:false}));assert.equal(result.status,503);assert.equal((await result.json()).error.code,'PROVIDER_AUTH');
});
test('playback tokens are opaque, tamper-resistant, expiring, and scoped to their purpose',async()=>{
 const env=fixtureEnv();const token=await seal({kind:'media',url:'https://provider.example.com/private',exp:Date.now()+1000},env);
 assert.ok(!token.includes('private'));assert.equal((await unseal(token,env,'media')).kind,'media');
 await assert.rejects(unseal(token,env,'image'),/expired/);
 await assert.rejects(unseal(token+'A',env,'media'),/expired/);
 await assert.rejects(unseal(token,env,'media',Date.now()+2000),/expired/);
});
test('HLS manifests rewrite variants, segments, keys, maps, audio, and iframe links',async()=>{
 const env=fixtureEnv(),exp=Date.now()+50000;
 const raw='#EXTM3U\n#EXT-X-MEDIA:TYPE=AUDIO,URI="audio.m3u8"\n#EXT-X-I-FRAME-STREAM-INF:URI="iframe.m3u8",BANDWIDTH=10\n#EXT-X-KEY:METHOD=AES-128,URI="key.bin"\n#EXT-X-MAP:URI="init.mp4"\n#EXT-X-STREAM-INF:BANDWIDTH=100\nvariant.m3u8\n#EXTINF:4,\nsegment.ts\n';
 const rewritten=await rewritePlaylist(raw,new URL('https://provider.example.com/live/test-user/test-password/master.m3u8'),env,exp);
 assert.ok(!rewritten.includes('test-password'));assert.ok(!rewritten.includes('provider.example.com'));
 const paths=[...rewritten.matchAll(/\/api\/media\/([A-Za-z0-9_.-]+)/g)];assert.equal(paths.length,6);
 for(const match of paths){const p=await unseal(match[1],env,'media');assert.equal(p.exp,exp);assert.ok(p.url.startsWith('https://provider.example.com/live/test-user/test-password/'));}
 await assert.rejects(rewritePlaylist('#EXTM3U\nhttps://evil.example/segment.ts',new URL('https://provider.example.com/master.m3u8'),env,exp),/allowed/);
 await assert.rejects(rewritePlaylist('#EXTM3U\n#EXT-X-DEFINE:NAME="x",VALUE="y"',new URL('https://provider.example.com/master.m3u8'),env,exp),/not supported/);
});
test('origin allowlist blocks open proxying, private hosts, and unapproved redirects',async()=>{
 const env=fixtureEnv();for(const url of ['https://evil.example/x','http://127.0.0.1/x','http://10.0.0.1/x','file:///etc/passwd','https://user:password@provider.example.com/x','https://provider.example.com:8443/x'])assert.throws(()=>assertUpstream(url,env));
 await assert.rejects(fetchUpstream('https://provider.example.com/start',env,{fetcher:async()=>new Response(null,{status:302,headers:{location:'http://169.254.169.254/latest/meta-data'}})}),/not allowed/);
 const allowed={...env,XTREAM_MEDIA_ORIGINS:'https://cdn.example.com'};let count=0;
 const result=await fetchUpstream('https://provider.example.com/start',allowed,{fetcher:async()=>++count===1?new Response(null,{status:302,headers:{location:'https://cdn.example.com/video.mp4'}}):new Response('ok')});assert.equal(result.url.origin,'https://cdn.example.com');
});
test('media streaming preserves byte-range responses for seeking',async()=>{
 const env=fixtureEnv(),path=await proxyPath('https://provider.example.com/movie/test-user/test-password/11.mp4',env);
 const response=await serveProxy(new Request('https://frame.example.com'+path,{headers:{range:'bytes=0-1'}}),env,'media',path.split('/').at(-1),fixtureFetch());
 assert.equal(response.status,206);assert.equal(response.headers.get('content-range'),'bytes 0-1/4');assert.equal((await response.arrayBuffer()).byteLength,2);assert.match(response.headers.get('cache-control'),/no-store/);
});

test('canceling browser media releases the provider fetch and stream immediately',async()=>{
 const env=fixtureEnv(),path=await proxyPath('https://provider.example.com/movie/cancel-test.mp4',env);
 let signal,canceled=false;
 const fetcher=async(_url,options)=>{signal=options.signal;return new Response(new ReadableStream({pull(c){c.enqueue(new Uint8Array([1,2,3]));},cancel(){canceled=true;}}),{headers:{'content-type':'video/mp4'}});};
 const response=await serveProxy(new Request('https://frame.example.com'+path),env,'media',path.split('/').at(-1),fetcher);
 const reader=response.body.getReader();await reader.read();await reader.cancel();
 assert.equal(signal.aborted,true);assert.equal(canceled,true);
});

test('VOD forwards the browser range without caps and returns before the body finishes',async()=>{
 const env=fixtureEnv(),path=await proxyPath('https://provider.example.com/series/u/p/55.mp4',env);let canceled=false,signal;
 const fetcher=async(_url,options)=>{
  assert.equal(options.headers.get('range'),'bytes=0-1999999');
  assert.equal(options.cache,undefined);assert.equal(options.cf,undefined);signal=options.signal;
  return new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array([8,9]));},cancel(){canceled=true;}}),{status:206,headers:{'content-type':'video/mp4','content-range':'bytes 0-1999999/2000000'}});
 };
 const response=await serveProxy(new Request('https://frame.example.com'+path,{headers:{Range:'bytes=0-1999999'}}),env,'media',path.split('/').at(-1),fetcher);
 assert.equal(response.status,206);assert.equal(response.headers.get('content-range'),'bytes 0-1999999/2000000');
 const reader=response.body.getReader();assert.deepEqual([...((await reader.read()).value)],[8,9]);await reader.cancel();assert.equal(canceled,true);assert.equal(signal.aborted,true);
});
test('live streaming retains its existing request settings',async()=>{
 const env=fixtureEnv(),path=await proxyPath('https://provider.example.com/live/u/p/55.ts',env);
 const response=await serveProxy(new Request('https://frame.example.com'+path),env,'media',path.split('/').at(-1),async(_url,options)=>{
  assert.equal(options.cache,'no-store');assert.equal(options.headers.get('accept-encoding'),'identity');assert.deepEqual(options.cf,{cacheTtlByStatus:{'100-599':-1}});
  return new Response(new Uint8Array([1,2]),{headers:{'content-type':'video/mp2t'}});
 });assert.deepEqual([...new Uint8Array(await response.arrayBuffer())],[1,2]);
});
test('API rejects cross-site use, unsupported methods, and raw URL proxy attempts',async()=>{
 const env=fixtureEnv();assert.equal((await handleApi(new Request('https://frame.example.com/api/catalog',{headers:{origin:'https://evil.example'}}),env)).status,403);
 assert.equal((await handleApi(new Request('https://frame.example.com/api/catalog',{method:'POST'}),env)).status,405);
 assert.equal((await handleApi(req('/api/media?url=https://evil.example'),env)).status,404);
});
test('provider exceptions are sanitized and never return credentials',async()=>{
 const env=fixtureEnv();const response=await handleApi(req('/api/catalog'),env,async()=>{throw new Error(`oops ${env.XTREAM_PASSWORD}`);});const body=await response.text();assert.equal(response.status,502);assert.ok(!body.includes(env.XTREAM_PASSWORD));
});

test('HTTP-only rotating CDN hosts are restricted to the configured suffix',()=>{
 const env={...fixtureEnv(),XTREAM_URL:'http://provider.example.com',XTREAM_HTTP_ONLY:'true',XTREAM_MEDIA_ORIGINS:'http://*.vertexjuf.biz,http://riseiptv.xyz'};
 assert.equal(assertUpstream('http://123.456.vertexjuf.biz/video',env).protocol,'http:');
 for(const url of ['https://123.vertexjuf.biz/video','http://vertexjuf.biz.evil.com/video','http://evilvertexjuf.biz/video','http://123.vertexjuf.biz:8080/video'])assert.throws(()=>assertUpstream(url,env));
});
test('TS-only account selects TS and cold playback does not import the catalog',async()=>{
 const calls=[],original=fixtureFetch({calls});const fetcher=async(u,o)=>new URL(u).pathname==='/player_api.php'&&!new URL(u).searchParams.has('action')?Response.json({user_info:{auth:1,status:'Active',allowed_output_formats:['ts']}}):original(u,o);
 const p=new XtreamProvider(fixtureEnv(),fetcher);const live=await p.playback('xt-live-33');assert.equal(live.format,'mpegts');assert.match((await unseal(live.url.split('/').at(-1),fixtureEnv(),'media')).url,/33\.ts$/);
 await p.playback('xt-movie-11',null,'mkv');assert.equal(calls.length,0);
 await p.details('xt-tv-22');assert.equal(calls.length,1);assert.equal(new URL(calls[0].url).searchParams.get('action'),'get_series_info');
});
test('refresh preserves cached titles after provider failure and coalesces new imports',async()=>{
 const calls=[],p=new XtreamProvider(fixtureEnv(),fixtureFetch({calls}));const old=await p.list();await p.list({force:true});assert.equal(calls.length,7);
 p.cache.importedAt=0;p.cache.expires=0;p.fetcher=async()=>{throw new Error('offline');};await assert.rejects(p.list({force:true}));assert.equal(p.cache.titles,old);
});

test('provider host mode permits public HTTP redirects while blocking private hosts and unsigned URL injection',async()=>{
 const env={...fixtureEnv(),XTREAM_URL:'http://provider.example.com',XTREAM_HTTP_ONLY:'true',XTREAM_ALLOW_PROVIDER_HOSTS:'true'};
 assert.equal(assertUpstream('http://rotating.example.net/stream',env).hostname,'rotating.example.net');
 for(const url of ['https://rotating.example.net/stream','http://localhost/stream','http://127.0.0.1/stream','http://10.0.0.1/stream','http://192.168.1.1/stream','http://169.254.169.254/stream','file:///etc/passwd'])assert.throws(()=>assertUpstream(url,env));
 assert.equal((await handleApi(req('/api/media?url=http://rotating.example.net/stream'),env)).status,404);
});

test('each seek resolves a fresh provider-selected CDN instead of reusing a stream session',async()=>{
 const env={...fixtureEnv(),XTREAM_MEDIA_ORIGINS:'https://cdn.example.com'};
 const path=await proxyPath('https://provider.example.com/movie/seek-test.mp4',env),token=path.split('/').at(-1);let redirects=0,cdn=0;
 const fetcher=async(url,options)=>{url=new URL(url);assert.equal(options.headers.get('range'),'bytes=500-501');if(url.hostname==='provider.example.com'){redirects++;return new Response(null,{status:302,headers:{location:`https://cdn.example.com/session-${redirects}.mp4`}});}cdn++;assert.equal(url.pathname,`/session-${cdn}.mp4`);return new Response(new Uint8Array([0,1]),{status:206,headers:{'content-type':'video/mp4','content-range':'bytes 500-501/1000'}});};
 const request=()=>new Request('https://frame.example.com'+path,{headers:{range:'bytes=500-501'}});
 await (await serveProxy(request(),env,'media',token,fetcher)).arrayBuffer();await (await serveProxy(request(),env,'media',token,fetcher)).arrayBuffer();assert.equal(redirects,2);assert.equal(cdn,2);
});

test('VOD suffix ranges pass through without extra provider probes',async()=>{
 const env=fixtureEnv(),path=await proxyPath('https://provider.example.com/movie/tail-test.mp4',env);let calls=0;
 const result=await serveProxy(new Request('https://frame.example.com'+path,{headers:{Range:'bytes=-2'}}),env,'media',path.split('/').at(-1),async(_url,options)=>{
  calls++;assert.equal(options.headers.get('range'),'bytes=-2');return new Response(new Uint8Array([8,9]),{status:206,headers:{'content-type':'video/mp4','content-range':'bytes 998-999/1000','content-length':'2'}});
 });assert.equal(calls,1);assert.deepEqual([...new Uint8Array(await result.arrayBuffer())],[8,9]);
});

test('namespaced playback keeps all provider links under the movies page',async()=>{
 const env={...fixtureEnv(),FRAME_BASE_PATH:'/movies-and-shows'};
 const p=new XtreamProvider(env,fixtureFetch());
 const descriptor=await p.playback('xt-movie-11');
 assert.ok(descriptor.url.startsWith('/movies-and-shows/api/media/'));
 const catalog=await p.list();assert.ok(catalog[0].poster.startsWith('/movies-and-shows/api/poster/'));
});

/** Contract checks for public app pages, release links, and crawler metadata.
 * Renders React on the server; no preview server, browser, or external model calls. */
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(new URL('../package.json', import.meta.url));
const esbuild = createRequire(require.resolve('wrangler/package.json'))('esbuild');
const destination = path.join(root, '.sites-runtime/apps-seo-check.cjs');
await mkdir(path.dirname(destination), { recursive: true });
await esbuild.build({
  stdin: { contents: `
    import { renderToStaticMarkup } from 'react-dom/server';
    import AppPage, { generateMetadata } from './app/apps/[slug]/page';
    import AppsPage, { metadata as indexMetadata } from './app/apps/page';
    import { browserScreens, streamScreens, vayuScreens } from './lib/product-screens';
    import browserGuide from './lib/product-content/browsersetu.json';
    import updates from './lib/product-content/updates.json';
    import { metadata as aboutMetadata } from './app/about/layout';
    import { metadata as architectureMetadata } from './app/architecture/layout';
    import { NativeAppEvidence } from './components/native-app-evidence';
    import streamGuide from './lib/product-content/streamsetu.json';
    import vayuGuide from './lib/product-content/vayusetu.json';
    import { independentApps, appBySlug } from './lib/apps';
    import sitemap from './app/sitemap';
    import robots from './app/robots';
    import { GET as yaml } from './app/site.yaml/route';
    import { GET as llms } from './app/llms.txt/route';
    import { GET as og } from './app/og/page/route';
    import { GET as manifest } from './app/manifest.webmanifest/route';
    export { updates, aboutMetadata, architectureMetadata, NativeAppEvidence, renderToStaticMarkup, AppPage, AppsPage, generateMetadata, indexMetadata, independentApps, appBySlug, sitemap, robots, yaml, llms, manifest, og, browserScreens, streamScreens, vayuScreens, browserGuide, streamGuide, vayuGuide };
  `, resolveDir: root, sourcefile: 'apps-seo-contract.tsx', loader: 'tsx' },
  loader: { '.css': 'empty' }, bundle: true, outfile: destination, platform: 'node', format: 'cjs', packages: 'external', jsx: 'automatic', tsconfig: path.join(root, 'tsconfig.json'), logLevel: 'error',
});
const mod = require(destination);
let passed = 0;
const check = (condition, message) => { if (!condition) throw new Error(message); passed++; };
const origin = 'https://lokeshreddy.dev';
const map = mod.sitemap();
check(new Set(map.map(item => item.url)).size === map.length, 'Sitemap has duplicate canonical URLs');
check(map.every(item => !/\/api\/|\/admin|\/movies-and-shows/.test(item.url)), 'Private/tool routes leaked into sitemap');
check(mod.robots().sitemap === `${origin}/sitemap.xml`, 'Robots sitemap origin mismatch');
check(mod.appBySlug('missing') === undefined, 'Unknown app should not resolve');
const index = mod.renderToStaticMarkup(mod.AppsPage());
check((index.match(/<h1[\s>]/g) || []).length === 1, 'Apps directory must have one h1');
check(JSON.parse(index.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@type'] === 'CollectionPage', 'Directory schema missing');
const previewUrls = new Set();
for (const app of mod.independentApps) {
  const canonical = `${origin}/apps/${app.slug}`;
  const metadata = await mod.generateMetadata({ params: Promise.resolve({ slug: app.slug }) });
  check(app.seoDescription.length <= 160, 'App search description should be concise');
  check(metadata.alternates.canonical === `/apps/${app.slug}`, 'Product canonical mismatch');
  for (const field of ['title', 'description', 'images']) {
    check(Boolean(metadata.openGraph[field]), `Missing og:${field}`);
    check(Boolean(metadata.twitter[field]), `Missing twitter:${field}`);
  }
  check(metadata.openGraph.images[0].width === 1200 && metadata.openGraph.images[0].height === 630, 'Social preview dimensions');
  const preview = new URL(metadata.openGraph.images[0].url);
  check(preview.searchParams.get('path') === `/apps/${app.slug}`, 'Wrong social preview page');
  previewUrls.add(preview.href);
  const ogResponse = await mod.og(new Request(preview.href));
  check(ogResponse.status === 200 && ogResponse.headers.get('content-type').includes('image/png'), 'Social renderer must return a PNG');
  const png = Buffer.from(await ogResponse.arrayBuffer());
  check(png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, 'Rendered social PNG dimensions incorrect');
  await writeFile(path.join(root, `.sites-runtime/${app.slug}-og.png`), png);
  const html = mod.renderToStaticMarkup(await mod.AppPage({ params: Promise.resolve({ slug: app.slug }) }));
  check((html.match(/<h1[\s>]/g) || []).length === 1, 'Product must have one h1');
  for (const id of ['experience', 'engineering', 'privacy', 'download']) check(html.includes(`id="${id}"`), `Missing section anchor ${id}`);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const software = schema['@graph'].find(item => item['@type'] === 'SoftwareApplication');
  check(software.url === canonical, 'Software schema canonical mismatch');
  check(!software.aggregateRating && !software.review, 'Do not fabricate ratings or reviews');
  check(schema['@graph'].some(item => item['@type'] === 'BreadcrumbList'), 'Breadcrumbs missing');
  check(map.some(item => item.url === canonical && item.lastModified === '2026-10-19'), 'Updated app missing from sitemap');
  const guide = app.slug === 'browsersetu' ? mod.browserGuide : app.slug === 'vayusetu' ? mod.vayuGuide : mod.streamGuide;
  check(/^[a-f0-9]{40}$/.test(guide.sourceSha), 'Missing README source revision');
  for (const card of mod.updates[app.slug].cards) check(html.includes(`id="${card.anchor}"`), `Release highlight anchor missing: ${card.anchor}`);
  for (const chapter of guide.chapters) check(html.includes(`id="guide-${chapter.id}"`), `Missing complete guide chapter ${chapter.title}`);
  if (app.slug === 'browsersetu') check(!html.includes('Interactive product illustration') && !html.includes('bs-demo-window'), 'Synthetic browser UI must be replaced by real screenshots');
  if (app.slug === 'streamsetu') check(html.includes('id="platforms"') && html.includes('Chromecast'), 'Full platform comparison missing');
  check(html.includes(app.repo), 'Public source link missing');
  if (app.slug === 'streamsetu') check(html.includes('enabled by default') && html.includes('player only'), 'StreamSetu disclosure missing');
  if (app.slug === 'browsersetu') check(html.includes('Release candidate') && (html.includes('Real app screens') || html.includes('REAL APP SCREENS')), 'Browser status/real screenshots missing');
  if (app.slug === 'vayusetu') check(html.includes('MAC NETWORK FILTER') && html.includes('Bring your own server') && html.includes('REAL APP SCREENS'), 'VayuSetu product evidence missing');
  for (const download of app.downloads) {
    check(Boolean(download.href) && download.href.startsWith('https://'), 'Download URL must use HTTPS');
    if (download.sha256) check(/^[a-f0-9]{64}$/.test(download.sha256), 'Invalid SHA-256');
    if (download.href.includes('/releases/download/')) check(download.href.includes(new URL(app.release).pathname.split('/').at(-1)), 'Download asset uses a different release tag');
  }
  const webmanifest = await mod.manifest({ nextUrl: new URL(`${origin}/manifest.webmanifest?path=/apps/${app.slug}`) }).json();
  check(webmanifest.name.startsWith(app.name) && webmanifest.start_url === `/apps/${app.slug}`, 'App route manifest identity incorrect');
  check(webmanifest.icons[0].src === app.icon, 'App route manifest icon mismatch');
  await writeFile(path.join(root, `.sites-runtime/${app.slug}-render.html`), html);
}
check(previewUrls.size === 3, 'Product pages must have distinct social previews');
for (const [route, metadata] of [['/about',mod.aboutMetadata],['/architecture',mod.architectureMetadata]]) {
  for (const field of ['title','description','images']) {
    check(Boolean(metadata.openGraph[field]), `${route} missing og:${field}`);
    check(Boolean(metadata.twitter[field]), `${route} missing twitter:${field}`);
  }
  const url=metadata.openGraph.images[0].url;
  check(!previewUrls.has(url), 'Updated public page needs its own preview'); previewUrls.add(url);
  const image=await mod.og(new Request(url)); const png=Buffer.from(await image.arrayBuffer());
  check(png.readUInt32BE(16)===1200 && png.readUInt32BE(20)===630, `${route} preview size`);
  check(map.some(item=>item.url===origin+route && item.lastModified==='2026-10-19'), `${route} sitemap freshness`);
  const html=mod.renderToStaticMarkup(mod.NativeAppEvidence({architecture:route==='/architecture'}));
  check(html.includes('StreamSetu') && html.includes('BrowserSetu') && html.includes('VayuSetu'), `${route} missing product evidence`);
}
check(mod.appBySlug('browsersetu').downloads.every(d=>d.version.includes('build 12')), 'Stale BrowserSetu build');
check(mod.appBySlug('browsersetu').downloads[0].sha256==='3f87e6d29a8da5298d30e9d9b94723fb9d1c850cd669bcce9baac1a973bce2c4', 'Stale BrowserSetu asset checksum');

for (const field of ['title', 'description', 'images']) {
  check(Boolean(mod.indexMetadata.openGraph[field]), `Directory og:${field} missing`);
  check(Boolean(mod.indexMetadata.twitter[field]), `Directory twitter:${field} missing`);
}
const yamlResponse = mod.yaml();
const yaml = await yamlResponse.text();
check(yamlResponse.headers.get('Content-Type').includes('application/yaml'), 'YAML content type');
check(yaml.includes('BrowserSetu') && yaml.includes('StreamSetu') && yaml.includes('VayuSetu'), 'YAML app catalog incomplete');
check(!/\/admin|supabase\.co|"(?:token|password|api_key)"\s*:/i.test(yaml), 'Manifest includes private implementation details');
const llms = await mod.llms().text();
check(llms.includes('Release candidate') && llms.includes('enabled by default'), 'AI summary loses public limitations');
check(mod.browserScreens.length === 6 && mod.streamScreens.length === 16 && mod.vayuScreens.length === 15, 'Real screenshot coverage incomplete');
for (const screen of [...mod.browserScreens, ...mod.streamScreens, ...mod.vayuScreens]) check((await readFile(path.join(root, 'public', screen.src))).length > 0, `Missing real screenshot ${screen.id}`);
const sources = [...index.matchAll(/(?:src|href)="(\/apps\/[^"?#]+\.(?:jpg|png))"/g)].map(match => match[1]);
for (const source of sources) check((await readFile(path.join(root, 'public', source))).length > 0, `Missing asset ${source}`);
await writeFile(path.join(root, '.sites-runtime/apps-index-render.html'), index);
console.log(`PASS ${passed} app and SEO contract checks. Server renders, schema, metadata, release links, sitemap, manifests and assets verified.`);

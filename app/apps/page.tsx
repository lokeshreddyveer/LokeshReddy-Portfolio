import { ArrowRight, ArrowUpRight, Code2, Globe2, Layers3, Monitor, ShieldCheck } from 'lucide-react';
import type { CSSProperties } from 'react';
import { pageMetadata } from '@/lib/seo';
import { independentApps } from '@/lib/apps';

export const metadata = pageMetadata('/apps', 'Independent Apps | Lokesh Reddy V', 'Explore StreamSetu, BrowserSetu, and VayuSetu: independent native apps for media, the web, and network privacy. See real screenshots, platforms, privacy boundaries, and engineering decisions.');

const visuals: Record<string, { src: string; alt: string; label: string }> = {
  streamsetu: { src: '/apps/streamsetu/mac-home.jpg', alt: 'StreamSetu Mac Home screen with library and discovery rows', label: 'Mac / Home' },
  browsersetu: { src: '/apps/browsersetu/sidebar.jpg', alt: 'BrowserSetu Mac sidebar and native start page', label: 'Mac / Sidebar' },
  vayusetu: { src: '/apps/vayusetu/mac-home.png', alt: 'VayuSetu Mac Home with VPN and DNS protection active', label: 'Mac / Protection active' },
};

export default function AppsPage() {
  const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': 'https://lokeshreddy.dev/apps#page', url: 'https://lokeshreddy.dev/apps', name: 'Independent Apps by Lokesh Reddy V', description: 'Native apps for media, the web, and network privacy, with public engineering documentation.', mainEntity: { '@type': 'ItemList', itemListElement: independentApps.map((app, index) => ({ '@type': 'ListItem', position: index + 1, name: app.name, url: `https://lokeshreddy.dev/apps/${app.slug}` })) } };
  return <main className="apps-index-v3 app-surface">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <div className="apps-v3-wrap">
      <header className="apps-v3-header"><div className="apps-v3-brand"><span className="app-status-dot" /> INDEPENDENT APPS <i /> LOKESH REDDY V</div><nav aria-label="Apps sections"><a href="#products">Products</a><a href="#principles">Principles</a><a href="/projects">Engineering <ArrowUpRight size={13} /></a></nav></header>
      <section className="apps-v3-intro"><div><span className="apps-v3-label">A SMALL COLLECTION OF SOFTWARE</span><h1>Apps that stay<br /><em>out of the way.</em></h1></div><div className="apps-v3-intro-copy"><p>Three independent products for the things you do often.</p><span>Watch your own library. Browse with intention. Understand your network. Each page below opens the full product story, with the real screenshots, release status, platform details, and engineering limits.</span></div></section>
      <div className="apps-v3-rule"><span>03 PRODUCTS</span><span>REAL BUILDS / PUBLIC NOTES / NO FILLER</span></div>
      <section id="products" className="apps-v3-products" aria-label="Independent apps">{independentApps.map((app, index) => { const visual = visuals[app.slug]; return <a className={`apps-v3-product apps-v3-${app.slug}`} href={`/apps/${app.slug}`} key={app.slug} style={{ '--app-accent': app.accent } as CSSProperties}><div className="apps-v3-number">0{index + 1}</div><div className="apps-v3-shot"><img src={visual.src} alt={visual.alt} width={1536} height={1041} loading={index === 0 ? 'eager' : 'lazy'} /><span>{visual.label}</span></div><div className="apps-v3-product-copy"><div className="apps-v3-product-top"><div><span className="apps-v3-kind">{app.kind}</span><h2>{app.name}</h2></div><ArrowUpRight size={20} /></div><p className="apps-v3-tagline">{app.tagline}</p><p className="apps-v3-summary">{app.summary}</p><div className="apps-v3-product-meta"><span>{app.status}</span><span>{app.platforms.join(' · ')}</span></div><strong className="apps-v3-open">Open product page <ArrowRight size={15} /></strong></div></a>; })}</section>
      <section id="principles" className="apps-v3-principles"><div className="apps-v3-principles-heading"><span className="apps-v3-label">THE COMMON THREAD</span><h2>Different surfaces.<br /><em>Same care.</em></h2></div><div className="apps-v3-principle-list"><article><Monitor size={18} /><div><h3>Designed for the device</h3><p>Mac, touch, and TV each get the interaction model they deserve.</p></div></article><article><ShieldCheck size={18} /><div><h3>Boundaries beside features</h3><p>Privacy, release status, and platform limits are stated plainly.</p></div></article><article><Code2 size={18} /><div><h3>Engineering in the open</h3><p>Repositories, screenshots, checksums, and decisions are easy to inspect.</p></div></article></div></section>
      <section className="apps-v3-orientation"><span className="apps-v3-label">FIND YOUR STARTING POINT</span><div><a href="/apps/streamsetu"><Layers3 /><b>Watch</b><span>StreamSetu</span><ArrowRight /></a><a href="/apps/browsersetu"><Globe2 /><b>Browse</b><span>BrowserSetu</span><ArrowRight /></a><a href="/apps/vayusetu"><ShieldCheck /><b>Protect</b><span>VayuSetu</span><ArrowRight /></a></div></section>
      <footer className="apps-v3-footer"><span>Independent software by Lokesh Reddy V</span><a href="/projects">See the engineering work <ArrowUpRight size={14} /></a></footer>
    </div>
  </main>;
}

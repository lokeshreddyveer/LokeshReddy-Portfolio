import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Code2, ShieldCheck } from 'lucide-react';
import { appBySlug, independentApps } from '@/lib/apps';
import { pageMetadata } from '@/lib/seo';
import { AppDownloads } from '@/components/app-showcase';
import { ProductMasthead, ProductHero, ProductExperience, StreamPlatformDeck } from '@/components/product-landing';
import { ProductGallery } from '@/components/product-gallery';
import { ProductGuide } from '@/components/product-guide';
import { ProductUpdates } from '@/components/product-updates';
import { ProductMatrix } from '@/components/product-matrix';

export function generateStaticParams() { return independentApps.map(app => ({ slug: app.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const app = appBySlug(slug); if (!app) return {};
  return { ...pageMetadata(`/apps/${slug}`, `${app.name} — ${app.kind} | Lokesh Reddy V`, app.seoDescription), keywords: [app.name, app.kind, ...app.stack, ...app.platforms, 'Lokesh Reddy V'] };
}
export default async function AppPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const app = appBySlug(slug); if (!app) notFound();
  const stream = slug === 'streamsetu'; const vayu = slug === 'vayusetu'; const product = stream ? 'streamsetu' : vayu ? 'vayusetu' : 'browsersetu'; const other = independentApps.find(item => item.slug !== slug)!;
  const canonical = `https://lokeshreddy.dev/apps/${slug}`;
  const schema = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${canonical}#page`, url: canonical, name: app.name, description: app.summary, dateModified: '2026-10-18', isPartOf: { '@id': 'https://lokeshreddy.dev/#website' }, mainEntity: { '@id': `${canonical}#software` } },
      { '@type': 'SoftwareApplication', '@id': `${canonical}#software`, name: app.name, url: canonical, description: app.summary, image: `https://lokeshreddy.dev${app.icon}`, applicationCategory: stream ? 'MultimediaApplication' : vayu ? 'SecurityApplication' : 'BrowserApplication', operatingSystem: stream ? ['macOS 14+', 'iOS 18+', 'Android 5.1+', 'Fire OS'] : vayu ? ['macOS 14+', 'iOS 17+'] : ['macOS 14+', 'iOS 17+'], author: { '@id': 'https://lokeshreddy.dev/#person' }, sameAs: app.repo, softwareVersion: app.downloads[0].version, releaseNotes: app.release, screenshot: stream ? 'https://lokeshreddy.dev/apps/streamsetu/mac-home.jpg' : vayu ? 'https://lokeshreddy.dev/apps/vayusetu/mac-adblock.png' : 'https://lokeshreddy.dev/apps/browsersetu/sidebar.png', ...(stream || vayu ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', url: `${canonical}#download` } } : {}), featureList: app.highlights.map(feature => feature.title) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://lokeshreddy.dev' },
        { '@type': 'ListItem', position: 2, name: 'Apps', item: 'https://lokeshreddy.dev/apps' },
        { '@type': 'ListItem', position: 3, name: app.name, item: canonical },
      ] },
    ],
  };
  return <main className={`app-product app-surface app-product-${slug} product-v2 product-v3 ${stream ? "product-v2-stream" : vayu ? "product-v3-vayusetu" : "product-v2-browser product-v3-browser"}`} style={{ '--app-accent': app.accent } as CSSProperties}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <div className="apps-wrap"><ProductMasthead app={app} /><ProductHero app={app} /><ProductUpdates product={product} />{stream && <StreamPlatformDeck />}<ProductExperience app={app} />
    {stream && <section className="ss-devices-section" id="screens"><div className="product-section-title"><span>16 REAL SCREENS. FOUR WAYS TO WATCH.</span><h2>Made for the screen<br /><em>in front of you.</em></h2><p>Explore Home, Live TV, Movies, and Series on Mac, Fire TV, Android, and iPhone. Open any screen at full size.</p></div><ProductGallery product="streamsetu" /></section>}
    {stream && <ProductMatrix />}
    {vayu && <section className="ss-devices-section" id="screens"><div className="product-section-title"><span>REAL VAYUSETU SCREENS.</span><h2>Control the network<br /><em>with evidence.</em></h2><p>Open the repository screenshots at full size to inspect the controls, checks, filtering, and privacy surfaces.</p></div><ProductGallery product="vayusetu" /></section>}
    <ProductGuide product={product} />
    <details id="engineering" className="product-engineering-details"><summary><span><Code2 size={18} />Inside {app.name}</span><span>Architecture & engineering<ArrowDown size={16} /></span></summary><section className="app-product-section app-engineering"><div className="app-section-heading"><p className="app-eyebrow">02 / UNDER THE SURFACE</p><h2>{stream ? 'One library. Native paths.' : 'Native above. Deliberate below.'}</h2><p>{stream ? 'Source adapters, local catalog state, and playback capabilities form the boundaries of the system.' : 'A SwiftUI interface, an engine contract, system WebKit, and a Rust core each own a distinct part of the browser.'}</p></div><div className="app-architecture" aria-label="Architecture layers">{app.architecture.map((layer, index) => <div key={layer.name}><span>0{index + 1}<ArrowRight size={15} /></span><h3>{layer.name}</h3><p>{layer.detail}</p></div>)}</div><p className="app-architecture-note">{stream ? 'Conceptual layers. Playback connects directly to your chosen source; the catalog stores library state.' : 'Conceptual boundaries, not a sequential request pipeline. The Swift shell connects to WebKit and to the Rust core through separate interfaces.'}</p><div className="app-decisions">{app.decisions.map((decision, index) => <article key={decision.title}><span>DECISION / 0{index + 1}</span><h3>{decision.title}</h3><p>{decision.text}</p></article>)}</div><div className="app-tech-stack"><span>BUILT WITH</span>{app.stack.map(tech => <span key={tech}>{tech}</span>)}</div></section></details>
    <section id="privacy" className="app-product-section"><div className="app-privacy-grid"><div><p className="app-eyebrow">YOUR DATA. YOUR CHOICE.</p><ShieldCheck className="app-privacy-symbol" size={48} strokeWidth={1} /><h2>No surprises.<br />Clear boundaries.</h2><p>{app.privacy}</p></div><div className="app-limits"><h3>{stream ? 'Before you install' : 'A working browser. Still being hardened.'}</h3>{app.limitations.map(limit => <p key={limit}><span />{limit}</p>)}<div className="app-evidence-list">{app.evidence.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={14} /></a>)}</div></div></div></section>
    <section id="download" className="app-product-section app-download-section"><div className="app-section-heading"><p className="app-eyebrow">READY WHEN YOU ARE</p><h2>{stream ? 'Your next watch starts here.' : 'A fresh space for the web.'}</h2><p>{stream ? 'Free downloads. Your own library. Choose a device to see the installation steps.' : 'Try the release candidate on Mac, or request a TestFlight invitation for iPhone and iPad.'}</p></div><AppDownloads slug={slug} /><p className="app-download-freshness">Release information checked 18 October 2026. GitHub release notes remain the source for updates. Beta access may change.</p></section>
    <section className="app-next-product"><span className="app-eyebrow">ALSO BUILT HERE</span><a href={`/apps/${other.slug}`}><img src={other.icon} alt="" width={52} height={52} /><div><small>{other.kind}</small><h2>{other.name}</h2></div><ArrowUpRight size={32} /></a></section></div>
  </main>;
}

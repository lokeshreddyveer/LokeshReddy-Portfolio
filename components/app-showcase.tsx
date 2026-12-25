'use client';

import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, ArrowRight, ChevronLeft, ChevronRight, Globe, Layers, ShieldCheck, Monitor, Smartphone, Tv, Download, Code2, Check, PanelLeft, Search, LockKeyhole, Plus, BookOpen } from 'lucide-react';
import { independentApps } from '@/lib/apps';

export function AppCards({ compact = false, query = "" }: { compact?: boolean; query?: string }) {
  return <div className={`app-cards ${compact ? 'app-cards-compact' : ''}`}>{independentApps.filter(app => !query.trim() || [app.name, app.kind, app.summary, ...app.stack, ...app.platforms].join(" ").toLowerCase().includes(query.trim().toLowerCase())).map((app, index) => <a className={`app-card app-card-${app.slug}`} href={`/apps/${app.slug}`} key={app.slug} style={{ '--app-accent': app.accent } as CSSProperties}>
    <div className="app-card-top"><span>0{index + 1} / {app.kind}</span><ArrowUpRight size={20} /></div>
    <div className="app-card-art" aria-hidden="true"><div className="app-mini-screen"><div className="app-window-dots"><i /><i /><i /></div><img src={app.slug === 'streamsetu' ? '/apps/streamsetu/mac-home.jpg' : app.slug === 'vayusetu' ? '/apps/vayusetu/mac-adblock.png' : '/apps/browsersetu/sidebar.jpg'} alt="" loading="lazy" width={app.slug === 'vayusetu' ? 1600 : 1536} height={app.slug === 'vayusetu' ? 1096 : 1041} /></div></div>
    <div className="app-card-copy"><div className="app-card-identity"><img src={app.icon} alt="" width={44} height={44} loading="lazy" /><div><h3>{app.name}</h3><span>{app.status}</span></div></div><p>{app.tagline}</p><p className="app-card-feature-summary">{app.highlights[0].text}</p><div className="app-card-bottom"><span>{app.platforms.join(' · ')}</span><strong>Explore <ArrowRight size={15} /></strong></div></div>
  </a>)}</div>;
}

export function HomeApps() {
  return <section className="home-apps-section"><div className="hardware-container"><div className="home-apps-heading"><div><p className="app-eyebrow">INDEPENDENT APPS / DESIGNED & BUILT</p><h2>From the system<br />to the screen.</h2><p>Native media across desktop, phone and TV. A WebKit browser with workspaces, profiles and a Rust core. Network control with your own server and visible evidence. Personal products with source and release details you can inspect.</p></div><a href="/apps">Explore the apps <ArrowUpRight size={17} /></a></div><AppCards compact /></div></section>;
}

const shots = [
  { title: 'Mac', src: '/apps/streamsetu/mac-home.jpg', alt: 'Actual StreamSetu Mac Home screen with a library and discovery rows', note: 'A desktop home for your own library.', icon: Monitor },
  { title: 'Live TV', src: '/apps/streamsetu/mac-live.jpg', alt: 'Actual StreamSetu Mac Live TV screen showing channel groups and playback', note: 'Channel groups, your guide, and the player together.', icon: Monitor },
  { title: 'Fire TV', src: '/apps/streamsetu/firetv-home-sidebar.jpg', alt: 'Actual StreamSetu Fire TV screen with remote navigation sidebar', note: 'Built around a remote, with room to browse from the sofa.', icon: Tv },
  { title: 'Android', src: '/apps/streamsetu/android-home.jpg', alt: 'Actual StreamSetu Android phone Home screen', note: 'The library, with a touch interface.', icon: Smartphone },
  { title: 'iPhone', src: '/apps/streamsetu/ios-home.jpg', alt: 'Actual StreamSetu iPhone Home screen', note: 'Native Apple interaction in a smaller space.', icon: Smartphone },
];
export function StreamGallery() {
  const [active, setActive] = useState(0);
  const shot = shots[active];
  return <div className="app-gallery"><div className="app-gallery-tabs" role="group" aria-label="Choose a StreamSetu screenshot">{shots.map(({ title, icon: Icon }, index) => <button type="button" key={title} aria-pressed={active === index} onClick={() => setActive(index)}><Icon size={15} />{title}</button>)}</div><figure><div className={`app-shot-stage ${active > 2 ? 'is-phone' : ''}`}><img key={shot.src} src={shot.src} alt={shot.alt} width={active > 2 ? 460 : 1600} height={active > 2 ? 1000 : 1000} loading="lazy" /></div><figcaption aria-live="polite"><span>{shot.note}</span><small>Actual app screenshot · provider artwork · no content included</small></figcaption></figure><div className="app-gallery-arrows"><button type="button" aria-label="Previous screenshot" onClick={() => setActive((active + shots.length - 1) % shots.length)}><ChevronLeft size={18} /></button><span>{String(active + 1).padStart(2, '0')} / 05</span><button type="button" aria-label="Next screenshot" onClick={() => setActive((active + 1) % shots.length)}><ChevronRight size={18} /></button></div></div>;
}

export function AppDownloads({ slug }: { slug: string }) {
  const app = independentApps.find(item => item.slug === slug)!;
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);
  const current = app.downloads[selected];
  async function copyChecksum() {
    try { await navigator.clipboard.writeText(current.sha256!); setCopied(true); } catch { setCopied(false); }
  }
  return <div className="app-download-panel"><div className="app-platform-list" role="group" aria-label="Choose your device">{app.downloads.map((d, index) => <button key={d.platform} type="button" aria-pressed={selected === index} onClick={() => { setSelected(index); setCopied(false); }}><span>{d.platform}</span>{selected === index ? <Check size={16} /> : <ArrowRight size={16} />}</button>)}</div><div className="app-download-detail"><div className="app-download-version"><span>{current.platform}</span><small>{current.version}</small></div><p>{current.detail}</p><a className="app-button app-button-solid" href={current.href} rel={current.href?.startsWith('https://github.com') ? 'noreferrer' : undefined}><Download size={16} />{current.label}<ArrowUpRight size={15} /></a><ol>{current.steps.map(step => <li key={step}>{step}</li>)}</ol>{current.sha256 && <details className="app-checksum"><summary>Verify the download · SHA-256</summary><code>{current.sha256}</code><button type="button" onClick={copyChecksum}>{copied ? 'Copied' : 'Copy checksum'}</button><p>Compare this value with the SHA-256 of the downloaded file.</p></details>}<a className="app-evidence-link" href={app.release} target="_blank" rel="noreferrer"><Code2 size={14} /> Release notes on GitHub <ArrowUpRight size={13} /></a></div></div>;
}

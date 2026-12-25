'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Maximize2, Search, X } from 'lucide-react';
import { browserScreens, streamScreens, vayuScreens, type ProductScreen } from '@/lib/product-screens';

export function ProductGallery({ product, hero = false }: { product: 'browsersetu' | 'streamsetu' | 'vayusetu'; hero?: boolean }) {
  const screens = product === 'browsersetu' ? browserScreens : product === 'streamsetu' ? streamScreens : vayuScreens;
  const [group, setGroup] = useState(screens[0].group);
  const [selected, setSelected] = useState(screens[0].id);
  const [lightbox, setLightbox] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = screens.find(s => s.id === selected) || screens[0];
  const visible = screens.filter(s => s.group === group);
  const groups = [...new Set(screens.map(s => s.group))];
  useEffect(() => {
    if (lightbox && dialog.current && !dialog.current.open) dialog.current.showModal();
    if (!lightbox && dialog.current?.open) dialog.current.close();
    if (!lightbox) return;
    const previous = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [lightbox]);
  function changeGroup(value: string) { setGroup(value); setSelected(screens.find(s => s.group === value)!.id); }
  function step(dir: number) { const index = visible.findIndex(s => s.id === selected);setSelected(visible[(index + dir + visible.length) % visible.length].id); }
  return <div className={`real-gallery real-gallery-${product} ${hero ? 'real-gallery-hero' : ''}`}><div className="real-gallery-toolbar"><span><i />REAL APP SCREENS</span><div role="group" aria-label="Choose screenshot platform">{groups.map(g => <button key={g} type="button" aria-pressed={g === group} onClick={() => changeGroup(g)}>{g}</button>)}</div><button className="real-gallery-expand" type="button" onClick={() => setLightbox(true)} aria-label="View screenshot full size"><Maximize2 size={15} /><span>Full size</span></button></div><figure><button type="button" className={`real-gallery-stage ${current.height > current.width ? 'is-portrait' : ''}`} onClick={() => setLightbox(true)} aria-label={`Enlarge ${current.alt}`}><img src={current.src} alt={current.alt} width={current.width} height={current.height} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} /><span className="real-image-enlarge"><Maximize2 size={15} /></span></button><figcaption><div><span>{group} / {current.label}</span><strong>{current.title}</strong><p>{current.description}</p></div><div className="real-gallery-navigation"><button type="button" onClick={() => step(-1)} aria-label="Previous app screenshot"><ArrowLeft size={15} /></button><span>{String(visible.findIndex(s => s.id === selected) + 1).padStart(2,'0')} / {String(visible.length).padStart(2,'0')}</span><button type="button" onClick={() => step(1)} aria-label="Next app screenshot"><ArrowRight size={15} /></button></div></figcaption></figure><div className="real-gallery-thumbnails" role="group" aria-label="Choose actual app screenshot">{visible.map(screen => <button key={screen.id} type="button" aria-pressed={selected === screen.id} onClick={() => setSelected(screen.id)}><img src={screen.src} alt="" width={screen.width} height={screen.height} loading="lazy" /><span>{screen.label}</span></button>)}</div><dialog ref={dialog} className="real-gallery-dialog" onCancel={() => setLightbox(false)} onClose={() => setLightbox(false)} onClick={event => { if (event.target === dialog.current) setLightbox(false); }}><div className="real-dialog-toolbar"><span>{product === 'browsersetu' ? 'BrowserSetu' : product === 'streamsetu' ? 'StreamSetu' : 'VayuSetu'} / {current.label}</span><a href={current.src} target="_blank" rel="noreferrer">Open original<ArrowUpRight size={14} /></a><button type="button" onClick={() => setLightbox(false)} aria-label="Close full-size screenshot"><X size={20} /></button></div><img src={current.src} alt={current.alt} width={current.width} height={current.height} /><p>{current.description}</p></dialog></div>;
}
export function ScreenshotFeature({ screenId, title, description, points, reverse = false }: { screenId: string; title: string; description: string; points: string[]; reverse?: boolean }) {
 const screen = browserScreens.find(s => s.id === screenId)!;
 return <article className={`screenshot-feature ${reverse ? 'screenshot-feature-reverse' : ''}`}><div><span className="product-mini-label">{screen.label}</span><h3>{title}</h3><p>{description}</p><ul>{points.map(point => <li key={point}><Check size={14} />{point}</li>)}</ul></div><a href={screen.src} target="_blank" rel="noreferrer" className="screenshot-feature-image" aria-label={`Open full-size ${screen.label} screenshot`}><img src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} loading="lazy" /><span>View real screenshot<Maximize2 size={13} /></span></a></article>;
}

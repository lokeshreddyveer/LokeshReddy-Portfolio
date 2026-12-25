import updates from '@/lib/product-content/updates.json';
import { ArrowUpRight } from 'lucide-react';
export function ProductUpdates({product}:{product:'browsersetu'|'streamsetu'|'vayusetu'}) {
 const item=updates[product];
 return <section className="product-readme-update" id="release-highlights"><div className="product-section-title"><span>{item.label}</span><h2>{item.title}</h2><p>{item.intro}</p></div><div className="real-feature-grid">{item.cards.map(card=><article key={card.title}><h3>{card.title}</h3><p>{card.text}</p><a href={`#${card.anchor}`}>Explore the details <ArrowUpRight size={14}/></a></article>)}</div><a className="product-update-source" href={item.source} target="_blank" rel="noreferrer">Release notes and verification limits <ArrowUpRight size={14}/></a></section>;
}

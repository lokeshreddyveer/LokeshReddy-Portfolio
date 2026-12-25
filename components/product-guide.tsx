import type { ReactNode } from 'react';
import { ArrowUpRight, BookOpen, ChevronDown } from 'lucide-react';
import browser from '@/lib/product-content/browsersetu.json';
import stream from '@/lib/product-content/streamsetu.json';
import vayu from '@/lib/product-content/vayusetu.json';

type DocBlock = { type: string; text?: string; items?: string[]; ordered?: boolean; rows?: string[][] };
export function InlineProductText({ text, repo }: { text: string; repo: string }): ReactNode {
  // Parse only links, emphasis and code; raw HTML is never executed.
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  return text.split(pattern).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2,-2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1,-1)}</code>;
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (match) {
      const href = match[2].startsWith('https://') ? match[2] : match[2].startsWith('#') ? `${repo}#${match[2].slice(1)}` : match[2].startsWith('../../') ? `${repo}/${match[2].slice(6)}` : `${repo}/blob/main/${match[2]}`;
      return <a key={index} href={href} target="_blank" rel="noreferrer">{match[1]}</a>;
    }
    return part;
  });
}
export function ProductDocBlocks({ blocks, repo }: { blocks: DocBlock[]; repo: string }) {
 return <div className="product-doc-body">{blocks.map((block,index) => {
  if (block.type === 'heading') return <h4 key={index}>{block.text}</h4>;
  if (block.type === 'code') return <pre key={index}><code>{block.text}</code></pre>;
  if (block.type === 'list') { const Tag = block.ordered ? 'ol' : 'ul'; return <Tag key={index}>{block.items!.map((item,i) => <li key={i}><InlineProductText text={item} repo={repo} /></li>)}</Tag>; }
  if (block.type === 'table') return <div className="product-doc-table-wrap" key={index} tabIndex={0} role="region" aria-label="Scrollable product reference table"><table><thead><tr>{block.rows![0].map((cell,i) => <th scope="col" key={i}><InlineProductText text={cell} repo={repo} /></th>)}</tr></thead><tbody>{block.rows!.slice(1).map((row,i) => <tr key={i}>{row.map((cell,j) => <td key={j}><InlineProductText text={cell} repo={repo} /></td>)}</tr>)}</tbody></table></div>;
  return <p key={index}><InlineProductText text={block.text || ''} repo={repo} /></p>;
 })}</div>;
}
export function ProductGuide({ product }: { product: 'browsersetu' | 'streamsetu' | 'vayusetu' }) {
 const guide = product === 'browsersetu' ? browser : product === 'vayusetu' ? vayu : stream;
 const repo = `https://github.com/lokeshreddyveer/${product}`;
 return <section id="complete-guide" className="complete-product-guide"><div className="product-section-title"><span>THE COMPLETE FEATURE GUIDE</span><h2>There is more<br /><em>under the surface.</em></h2><p>Explore every feature family, controls, platform differences, and practical limits documented in the project README.</p></div><div className="product-guide-layout"><nav aria-label="Feature guide chapters"><span>EXPLORE THE DETAILS</span>{guide.chapters.map((chapter,index) => <a href={`#guide-${chapter.id}`} key={chapter.id}><span>{String(index+1).padStart(2,'0')}</span>{chapter.title}</a>)}</nav><div className="product-guide-chapters">{guide.chapters.map((chapter,index) => <details className="product-guide-chapter" id={`guide-${chapter.id}`} key={chapter.id} open={index === 0 || chapter.id === 'known-limits' || chapter.id === 'not-built-on-purpose'}><summary><span className="product-chapter-number">{String(index+1).padStart(2,'0')}</span><span>{chapter.title}</span><ChevronDown size={17} /></summary><ProductDocBlocks blocks={chapter.blocks as DocBlock[]} repo={repo} /></details>)}</div></div><div className="product-guide-source"><BookOpen size={15} /><span>README content reviewed 18 October 2026. Current release notes and privacy policies take precedence where README sections differ. Features in the main branch may be ahead of downloads.</span><a href={guide.source} target="_blank" rel="noreferrer">Read the source<ArrowUpRight size={13} /></a></div></section>;
}

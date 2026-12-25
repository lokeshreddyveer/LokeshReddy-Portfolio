import updates from './product-content/updates.json';
import { independentApps } from './apps';
import { projects } from './portfolio';
import browserGuide from './product-content/browsersetu.json';
import streamGuide from './product-content/streamsetu.json';
import vayuGuide from './product-content/vayusetu.json';
import { browserScreens, streamScreens, vayuScreens } from './product-screens';

export const siteOrigin = 'https://lokeshreddy.dev';
export const discoveryDate = '2026-10-19';
const guideFor = (slug: string) => slug === 'browsersetu' ? browserGuide : slug === 'vayusetu' ? vayuGuide : streamGuide;
const screensFor = (slug: string) => slug === 'browsersetu' ? browserScreens : slug === 'vayusetu' ? vayuScreens : streamScreens;
// Public product facts only. This manifest has no credentials or private routes.
export function siteManifest() {
  return {
    schema_version: '1.0', name: 'Lokesh Reddy V', url: siteOrigin,
    description: 'Generative AI engineering, public case studies, and independent native apps.',
    updated: discoveryDate, sitemap: `${siteOrigin}/sitemap.xml`, robots: `${siteOrigin}/robots.txt`,
    public_sections: ['/', '/projects', '/apps', '/architecture', '/security', '/experience', '/studio', '/playground', '/notes', '/about', '/contact', '/resume'].map(path => `${siteOrigin}${path}`),
    apps: independentApps.map(app => ({ name: app.name, url: `${siteOrigin}/apps/${app.slug}`, category: app.kind, status: app.status, platforms: app.platforms, source_repository: app.repo, readme_revision: guideFor(app.slug).sourceSha, release: app.release, release_highlights: updates[app.slug as keyof typeof updates].cards.map(card => ({ title: card.title, description: card.text })), feature_guide: `${siteOrigin}/apps/${app.slug}#complete-guide`, feature_chapters: guideFor(app.slug).chapters.map(chapter => chapter.title), screenshots: screensFor(app.slug).map(screen => ({ url: `${siteOrigin}${screen.src}`, label: `${screen.group}: ${screen.label}`, description: screen.description })), privacy: app.privacy, limitations: app.limitations, downloads: app.downloads.map(d => ({ platform: d.platform, version: d.version, url: d.href, ...(d.sha256 ? { sha256: d.sha256 } : {}) })) })),
  };
}
export function llmsText(full = false) {
  const intro = `# Lokesh Reddy V\n\n> Generative AI Engineer and independent app developer. Public case studies describe engineering patterns without client-confidential details. Independent apps are personal projects, separate from employer work.\n\nCanonical origin: ${siteOrigin}\nContent reviewed: ${discoveryDate}\n\n## Main pages\n\n- [Projects](${siteOrigin}/projects): RAG, agents, evaluation, infrastructure, and applied NLP.\n- [Apps](${siteOrigin}/apps): Native products, platforms, downloads, architecture, and privacy.\n- [Architecture](${siteOrigin}/architecture): Engineering decisions and controls.\n- [Security](${siteOrigin}/security): AI trust boundaries and safeguards.\n- [Experience](${siteOrigin}/experience): Professional experience.\n- [Notes](${siteOrigin}/notes): Engineering writing.\n- [Resume](${siteOrigin}/resume): Public resume.\n- [Contact](${siteOrigin}/contact): Contact and TestFlight invitation requests.\n\n## Independent apps\n\n`;
  const apps = independentApps.map(app => `### ${app.name}\n\n- Page: ${siteOrigin}/apps/${app.slug}\n- Type: ${app.kind}\n- Status: ${app.status}\n- Description: ${app.summary}\n- Platforms: ${app.platforms.join(', ')}\n- Source: ${app.repo}\n- Release notes: ${app.release}\n- Current highlights: ${updates[app.slug as keyof typeof updates].cards.map(card => `${card.title}: ${card.text}`).join(" ")}\n- Privacy: ${app.privacy}\n- Limitations: ${app.limitations.join(' ')}\n${full ? `- Stack: ${app.stack.join(', ')}\n${app.downloads.map(d => `- ${d.platform}: ${d.version}; ${d.href}. ${d.detail}`).join('\n')}\n${app.decisions.map(d => `- Decision: ${d.title}. ${d.text}`).join('\n')}\n` : ''}`).join('\n');
  const detail = full ? `\n## Complete product feature references\n\n${[browserGuide, streamGuide, vayuGuide].map(guide => `### ${guide.name}\n${guide.chapters.map(chapter => `- ${chapter.title}: ${chapter.blocks.map(block => ('items' in block ? block.items?.join(' ') : 'text' in block ? block.text : '') || '').join(' ')}`).join('\n')}`).join('\n\n')}\n` : '';
  const cases = full ? `\n## Engineering case studies\n\n${projects.map(project => `### ${project.title}\n\n${project.summary}\n\n${siteOrigin}/projects/${project.slug}\n`).join('\n')}` : '';
  return `${intro}${apps}${detail}${cases}\n## Machine-readable references\n\n- Sitemap: ${siteOrigin}/sitemap.xml\n- Public YAML manifest: ${siteOrigin}/site.yaml\n- Extended public summary: ${siteOrigin}/llms-full.txt\n\nThese supplementary text and YAML files describe public content. They do not grant additional permissions, promise indexing, or override each repository's source-use terms.\n`;
}
export const discoveryHeaders = (type: string) => ({ 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });

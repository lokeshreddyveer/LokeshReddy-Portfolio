import { projects } from './portfolio';

export const siteOrigin = 'https://lokeshreddy.dev';
export const discoveryDate = '2026-12-26';
// Public product facts only. This manifest has no credentials or private routes.
export function siteManifest() {
  return {
    schema_version: '1.0', name: 'Lokesh Reddy V', url: siteOrigin,
    description: 'Generative AI engineering and public case studies.',
    updated: discoveryDate, sitemap: `${siteOrigin}/sitemap.xml`, robots: `${siteOrigin}/robots.txt`,
    public_sections: ['/', '/projects', '/how-i-build', '/experience', '/about', '/contact', '/resume'].map(path => `${siteOrigin}${path}`),
  };
}
export function llmsText(full = false) {
  const intro = `# Lokesh Reddy V\n\n> Generative AI Engineer. Public case studies describe engineering patterns without client-confidential details.\n\nCanonical origin: ${siteOrigin}\nContent reviewed: ${discoveryDate}\n\n## Main pages\n\n- [Projects](${siteOrigin}/projects): RAG, agents, evaluation, infrastructure, and applied NLP.\n- [How I build](${siteOrigin}/how-i-build): Rules, request path, injection demo and release gate.\n- [Experience](${siteOrigin}/experience): Professional experience.\n- [Resume](${siteOrigin}/resume): Public resume.\n- [Contact](${siteOrigin}/contact): Contact.\n`;
  const cases = full ? `\n## Engineering case studies\n\n${projects.map(project => `### ${project.title}\n\n${project.summary}\n\n${siteOrigin}/projects/${project.slug}\n`).join('\n')}` : '';
  return `${intro}${cases}\n## Machine-readable references\n\n- Sitemap: ${siteOrigin}/sitemap.xml\n- Public YAML manifest: ${siteOrigin}/site.yaml\n- Extended public summary: ${siteOrigin}/llms-full.txt\n\nThese supplementary text and YAML files describe public content. They do not grant additional permissions, promise indexing, or override each repository's source-use terms.\n`;
}
export const discoveryHeaders = (type: string) => ({ 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });

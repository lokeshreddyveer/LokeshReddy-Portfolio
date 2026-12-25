import { siteManifest, discoveryHeaders } from '@/lib/site-discovery';
// JSON scalars and JSON flow collections are valid YAML 1.2. No parser dependency.
export function GET() {
  const yaml = Object.entries(siteManifest()).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n');
  return new Response(`# Public site manifest — YAML 1.2\n${yaml}\n`, { headers: discoveryHeaders('application/yaml') });
}

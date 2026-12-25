import { llmsText, discoveryHeaders } from '@/lib/site-discovery';
export function GET() { return new Response(llmsText(), { headers: discoveryHeaders('text/plain') }); }

import { llmsText, discoveryHeaders } from '@/lib/site-discovery';
export function GET() { return new Response(llmsText(true), { headers: discoveryHeaders('text/plain') }); }

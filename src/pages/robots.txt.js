import { SITE } from '../data/site.js';
export const GET = ({ site }) => new Response(SITE.yayinda ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site)}\n` : 'User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });

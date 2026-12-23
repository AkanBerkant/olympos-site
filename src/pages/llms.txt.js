import { SITE } from '../data/site.js';
import { SAYFALAR } from '../data/sayfalar.js';
export const GET = ({ site }) => new Response(`# ${SITE.ad}\n\n> ${SITE.aciklama}\n\n${SAYFALAR.map((g) => `## ${g.b}\n\n${g.l.map((s) => `- [${s.ad}](${new URL(s.yol, site)}): ${s.not}`).join('\n')}`).join('\n\n')}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });

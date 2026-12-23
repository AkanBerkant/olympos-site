// @ts-check
import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// "2-3 gün" gibi sayı aralıkları satır sonunda bölünmesin.
const araliklar = { name: 'sayi-araliklari', hooks: { 'astro:build:done': async ({ dir }) => {
  const kok = fileURLToPath(dir);
  const dosyalar = (await readdir(kok, { recursive: true })).filter((f) => f.endsWith('.html'));
  await Promise.all(dosyalar.map(async (f) => {
    let atla = 0;
    const html = (await readFile(kok + f, 'utf8')).split(/(<[^>]+>)/).map((p) => {
      if (p[0] === '<') { const m = p.match(/^<(\/?)(script|style|title|option|svg|textarea)\b/i); if (m) atla += m[1] ? -1 : p.endsWith('/>') ? 0 : 1; return p; }
      return atla ? p : p.replace(/\d+(?:,\d+)?-\d+/g, '<span class="bolunmez">$&</span>');
    }).join('');
    await writeFile(kok + f, html);
  }));
} } };

// Alan adı belli olunca: SITE_URL=https://alanadi.com npm run build
// Verilmezse site aramaya kapalı (noindex + robots Disallow) çıkar.
export default defineConfig({
  site: process.env.SITE_URL || 'https://olympos.example',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  integrations: [araliklar],
});

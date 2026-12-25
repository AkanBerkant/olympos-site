// Derlenmiş siteyi denetler: node scripts/denetle.mjs
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const K = 'dist'; const h = []; const uy = [];
const gez = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? gez(join(d, e.name)) : [join(d, e.name)]);
const dosya = gez(K); const html = dosya.filter((f) => f.endsWith('.html') && f !== join(K, 'panel', 'index.html')); // panel: aramaya kapalı, siteden bağlantısız
const coz = (s) => s.replace(/&#39;/g, "'").replace(/&#34;|&quot;/g, '"').replace(/&amp;/g, '&');
const kimlik = {}; const oku = {};
for (const f of html) { oku[f] = readFileSync(f, 'utf8'); kimlik['/' + f.slice(K.length + 1).replace(/index\.html$/, '')] = new Set([...oku[f].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])); }
const bas = {}, ack = {}, gelen = {};
const YASAK = /çevrimdışı|internetsiz çalışır|sınırsız|tamamen ücretsiz|liderlik|premium|pro üyelik|canlı destek|sonuç olarak|günümüzde|unutulmamalıdır|önemlidir ki|süperset kaydı/i;
for (const f of html) {
  const s = oku[f], y = '/' + f.slice(K.length + 1).replace(/index\.html$/, ''); const e = (m) => h.push(`${y}: ${m}`);
  const t = coz(s.match(/<title>([^<]*)/)?.[1] ?? ''), d = coz(s.match(/name="description" content="([^"]*)/)?.[1] ?? '');
  if (!t || t.length > 60) e(`başlık ${t.length}: ${t}`); if (d.length < 50 && !y.includes('404') || d.length > 155) e(`açıklama ${d.length}`);
  if (bas[t]) e(`başlık aynı: ${bas[t]}`); bas[t] = y; if (ack[d]) e(`açıklama aynı: ${ack[d]}`); ack[d] = y;
  const h1 = s.match(/<h1[\s>]/g)?.length ?? 0; if (h1 !== 1) e(`h1 ${h1}`);
  const sv = [...s.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]); sv.forEach((x, i) => { if (i && x - sv[i - 1] > 1) e(`başlık sırası h${sv[i - 1]}>h${x}`); });
  const kn = s.match(/rel="canonical" href="([^"]+)/)?.[1]; if (!kn || (!y.includes('404') && new URL(kn).pathname !== y)) e(`canonical ${kn}`);
  for (const m of s.matchAll(/<img\s[^>]*>/g)) { if (!/\salt(=|\s|>)/.test(m[0])) e('alt yok ' + m[0].slice(0, 90)); if (!/width=/.test(m[0]) || !/height=/.test(m[0])) e('görsel ölçüsü yok'); }
  for (const m of s.matchAll(/type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { e('JSON-LD bozuk'); } }
  const met = coz(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  if (/—/.test(met)) e('uzun tire: ' + met.match(/.{30}—.{30}/)?.[0]); const yy = met.match(new RegExp('.{40}(' + YASAK.source + ').{30}', 'i')); if (yy) uy.push(`${y}: ${yy[0]}`);
  if (/\p{Extended_Pictographic}/u.test(met.replace(/[©®™]/g, ''))) e('emoji'); if (/undefined|NaN|\[object/.test(met)) e('boş değer');
  const id = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); const ci = id.filter((x, i) => id.indexOf(x) !== i); if (ci.length) e('id çift: ' + [...new Set(ci)]);
  for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) { const u = coz(m[1]); if (/^(https?:|mailto:|tel:|data:)/.test(u)) { if (u.includes('olympos.example') && !m[0].includes('href')) e('örnek adres'); continue; }
    const [p, c] = u.split('#'); const hy = p || y; const g = decodeURIComponent(hy.split('?')[0]);
    const v = g.endsWith('/') ? existsSync(join(K, g, 'index.html')) : existsSync(join(K, g)); if (!v) e('kırık bağlantı ' + u); else if (c && kimlik[g] && !kimlik[g].has(c)) e('çapa yok ' + u); if (g !== y) (gelen[g] ??= new Set()).add(y); }
  for (const m of s.matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)) if (!/noopener/.test(m[0])) e('noopener yok');
}
const sm = readFileSync(join(K, 'sitemap.xml'), 'utf8'); const su = [...sm.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname);
for (const y of Object.keys(kimlik)) { if (y.includes('404')) continue; if (!su.includes(y)) h.push(`sitemap'te yok ${y}`); if ((gelen[y]?.size ?? 0) < 2) h.push(`az iç bağlantı ${y}`); } for (const u of su) if (!kimlik[u]) h.push(`sitemap fazla ${u}`);
const buyuk = dosya.filter((f) => statSync(f).size > 350e3).map((f) => `${f} ${(statSync(f).size / 1e3) | 0} KB`);
console.log(`${html.length} sayfa, ${dosya.length} dosya, ${h.length} hata`); h.forEach((x) => console.log(' ', x)); if (uy.length) { console.log('Gözle bakın:'); uy.forEach((x) => console.log(' ', x)); } if (buyuk.length) console.log('Büyük:', buyuk.join(', '));
process.exit(h.length ? 1 : 0);

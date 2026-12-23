// Site simgeleri ve paylaşım görselleri. Çalıştırma: node scripts/gorsel.mjs
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
const yol = readFileSync('src/components/Simsek.astro', 'utf8').match(/d="([^"]+)"/)[1];
const simge = (yuv) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${yuv}" fill="#08090C"/><g transform="translate(94 70) scale(.6)"><path d="${yol}" fill="#FDC600"/></g></svg>`;
writeFileSync('public/simge.svg', simge(116));
await Promise.all([[32, 116], [180, 0], [192, 116], [512, 116]].map(([n, r]) => sharp(Buffer.from(simge(r)), { density: 300 }).resize(n, n).png({ compressionLevel: 9 }).toFile(`public/simge-${n}.png`)));
const yazi = readFileSync('public/doku/yazi.svg', 'utf8').replace(/<svg /, '<svg fill="#F5F7FA" ');
const logo = async (w) => sharp(Buffer.from(yazi), { density: 60 }).resize({ width: w }).png().toBuffer();
const perde = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="a" x1="0" x2="0" y1="0" y2="1"><stop offset=".35" stop-color="#08090C" stop-opacity="0"/><stop offset="1" stop-color="#08090C" stop-opacity=".94"/></linearGradient></defs><rect width="1200" height="630" fill="url(#a)"/></svg>');
const kucukSimge = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 620"><path d="${yol}" fill="#FDC600"/></svg>`), { density: 200 }).resize({ height: 62 }).png().toBuffer();
const yap = async (kaynak, hedef, w, png) => {
  const i = sharp(kaynak).resize(1200, 630, { fit: 'cover', position: 'attention' }).composite([{ input: perde }, { input: kucukSimge, left: 64, top: 504 }, { input: await logo(w), left: 138, top: 512 }]);
  await (png ? i.png({ quality: 80, palette: true }) : i.jpeg({ quality: 82, mozjpeg: true })).toFile(hedef);
};
await Promise.all([yap('src/assets/zirve.jpg', 'public/og/olympos.jpg', 360), ...['dinlenme', 'overload', '1rm', 'hafta', 'split', 'agri'].map((g) => yap(`src/assets/blog/${g}.jpg`, `public/og/${g}.jpg`, 300))]);
writeFileSync('public/site.webmanifest', JSON.stringify({ name: 'Olympos', short_name: 'Olympos', lang: 'tr', start_url: '/', display: 'browser', background_color: '#08090c', theme_color: '#08090c', icons: [{ src: '/simge-192.png', sizes: '192x192', type: 'image/png' }, { src: '/simge-512.png', sizes: '512x512', type: 'image/png' }] }));

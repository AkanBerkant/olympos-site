// sitemap.xml ve llms.txt aynı listeden üretilir.
import { MENU, SITE } from './site.js';
import { ARACLAR } from './araclar.js';
import { KASLAR } from './kaslar.js';
import { YAZILAR } from './yazilar.js';
const t = SITE.guncelleme;
export const SAYFALAR = [
  { b: 'Uygulama', l: [{ ad: 'Ana sayfa', yol: '/', not: SITE.aciklama }, ...MENU.uygulama, { ad: 'Sık sorulan sorular', yol: '/sss/', not: 'Kayıt, gizlilik ve hesap türleri' }] },
  { b: 'Kas grupları', l: [{ ad: 'Kas grupları', yol: '/kas-gruplari/', not: 'Bütün egzersiz listeleri' }, ...KASLAR.map((k) => ({ ad: `${k.ad} egzersizleri`, yol: `/kas-gruplari/${k.slug}/`, not: k.ozet }))] },
  { b: 'Araçlar', l: [{ ad: 'Araçlar', yol: '/araclar/', not: 'Hesaplama araçlarının listesi' }, ...ARACLAR.map((a) => ({ ad: a.ad, yol: `/araclar/${a.slug}/`, not: a.kisa }))] },
  { b: 'Blog', l: [{ ad: 'Blog', yol: '/blog/', not: 'Bütün yazılar' }, ...YAZILAR.map((y) => ({ ad: y.baslik, yol: `/blog/${y.slug}/`, not: y.aciklama, t: y.guncel ?? y.tarih }))] },
  { b: 'Kurumsal', l: [['Hakkımızda', '/hakkinda/', 'Olympos nedir'], ['İletişim', '/iletisim/', 'Bize ulaşın'], ['Yayın ilkeleri', '/yayin-ilkeleri/', 'Kaynak ve güncelleme yöntemi'], ['Gizlilik politikası', '/gizlilik/', 'Veri işleme'], ['Kullanım şartları', '/kullanim-sartlari/', 'Uygulama kuralları'], ['Hesap silme', '/hesap-silme/', 'Hesabınızı ve verilerinizi silin']].map(([ad, yol, not]) => ({ ad, yol, not })) },
].map((g) => ({ ...g, l: g.l.map((s) => ({ t, ...s })) }));

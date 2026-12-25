// Sitenin tek ayar dosyası. Boş alanlar sitede hiç görünmez.
export const SITE = {
  ad: 'Olympos',
  yayinda: Boolean(process.env.SITE_URL),
  aciklama: 'Olympos, ağırlık antrenmanınızı kaydeden ve gelişiminizi gösteren antrenman takip uygulamasıdır.',
  instagram: 'https://www.instagram.com/olymposappofficial',
  instagramAd: '@olymposappofficial',
  appStore: '',
  googlePlay: '',
  eposta: '',
  telefon: '',
  unvan: '',
  adres: '',
  vergi: '',
  guncelleme: '2026-12-25',
};

export const MENU = {
  uygulama: [
    { ad: 'Antrenman takibi', yol: '/antrenman-takibi/', not: 'Set, kilo, tekrar ve dinlenme' },
    { ad: 'Programlar ve egzersizler', yol: '/programlar/', not: 'Hazır programlar, egzersiz arşivi' },
    { ad: 'Gelişim takibi', yol: '/gelisim-takibi/', not: 'Ölçüm, fotoğraf ve grafikler' },
    { ad: 'Antrenörler için', yol: '/antrenorler-icin/', not: 'Profil açın, program hazırlayın' },
    { ad: 'Salonlar için', yol: '/salonlar-icin/', not: 'Haritada görünün, üyeye program gönderin' },
  ],
  ana: [
    { ad: 'Kas grupları', yol: '/kas-gruplari/' },
    { ad: 'Araçlar', yol: '/araclar/' },
    { ad: 'Blog', yol: '/blog/' },
    { ad: 'Sorular', yol: '/sss/' },
  ],
};

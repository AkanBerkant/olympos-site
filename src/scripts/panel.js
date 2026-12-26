// Yönetim paneli. Sunucudan gelen her metin düz metin olarak yazılır (textContent), HTML olarak değil.
const API = document.body.dataset.api;
const OTURUM = 'panel-oturum';
const kok = document.getElementById('panel');

const TURLER = { user: 'Sporcu', trainer: 'Antrenör', gym: 'Salon' };
const HEDEFLER = { all: 'Herkes', user: 'Sporcular', trainer: 'Antrenörler', gym: 'Salonlar' };
const SEKMELER = { Home: 'Home', Arete: 'Arete', Delphi: 'Delphi' };
const GUNLER = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

// ── Araçlar ───────────────────────────────────────────

const el = (ad, ozellik = {}, ...icerik) => {
  const dugum = document.createElement(ad);
  for (const [anahtar, deger] of Object.entries(ozellik ?? {})) {
    if (deger === undefined || deger === null || deger === false) continue;
    if (anahtar.startsWith('on')) dugum.addEventListener(anahtar.slice(2), deger);
    else if (anahtar in dugum && !['list', 'form'].includes(anahtar)) dugum[anahtar] = deger;
    else dugum.setAttribute(anahtar, deger === true ? '' : deger);
  }
  dugum.append(...icerik.flat(3).filter((x) => x !== undefined && x !== null && x !== false));
  return dugum;
};

const sekil = (ad, ozellik, ...icerik) => {
  const dugum = document.createElementNS('http://www.w3.org/2000/svg', ad);
  for (const [anahtar, deger] of Object.entries(ozellik)) dugum.setAttribute(anahtar, deger);
  dugum.append(...icerik);
  return dugum;
};
const simge = (ad, boy = 22) => sekil('svg', { width: boy, height: boy, 'aria-hidden': 'true', class: 'simge' }, sekil('use', { href: `#s-${ad}` }));

const sayi = new Intl.NumberFormat('tr-TR').format;
const tarih = (secenek) => {
  const bicim = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', ...secenek });
  return (deger) => bicim.format(new Date(deger));
};
const gunAy = tarih({ day: 'numeric', month: 'long' });
const gunAyYil = tarih({ day: 'numeric', month: 'short', year: 'numeric' });
const gunSaat = tarih({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const gunAdi = tarih({ day: 'numeric', month: 'long', weekday: 'long' });

/** Türkiye saatiyle şu an: haftanın günü (pazartesi 1) ve gün içindeki dakika. */
const simdi = () => {
  const an = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return { gun: an.getUTCDay() || 7, dakika: an.getUTCHours() * 60 + an.getUTCMinutes() };
};
const dakikaOf = (saat) => Number(saat.slice(0, 2)) * 60 + Number(saat.slice(3));

const gunMetni = (gunler) => {
  const s = gunler.join('');
  if (s === '1234567') return 'Her gün';
  if (s === '12345') return 'Hafta içi';
  if (s === '67') return 'Hafta sonu';
  return gunler.map((g) => GUNLER[g - 1]).join(', ');
};

/** 104 → "1 saat 44 dk sonra" */
const sureMetni = (dakika) => {
  if (dakika >= 1440) return `${Math.floor(dakika / 1440)} gün sonra`;
  const [saat, dk] = [Math.floor(dakika / 60), dakika % 60];
  return `${[saat && `${saat} saat`, dk && `${dk} dk`].filter(Boolean).join(' ')} sonra`;
};

/** Yan yana seçenekler; seçilinin arkasındaki zemin kayarak yer değiştirir. */
const secici = (etiket, secenekler, secili, sec) => {
  const kap = el('div', { className: 'secici', role: 'group', 'aria-label': etiket }, el('i', {}));
  const yerles = () => {
    const d = kap.querySelector('[aria-pressed=true]');
    if (!d?.offsetWidth) return;
    kap.style.setProperty('--x', `${d.offsetLeft}px`);
    kap.style.setProperty('--w', `${d.offsetWidth}px`);
    requestAnimationFrame(() => kap.classList.add('hazir'));
  };
  const dugmeler = secenekler.map(([deger, ad]) => el('button', { type: 'button', 'aria-pressed': String(deger === secili), onclick: ({ currentTarget }) => {
    dugmeler.forEach((d) => d.setAttribute('aria-pressed', String(d === currentTarget)));
    yerles();
    currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    sec(deger, currentTarget);
  } }, ad));
  kap.append(...dugmeler);
  new ResizeObserver(yerles).observe(kap);
  return kap;
};

let haberSaati;
const haber = (metin, hata = false) => {
  const kutu = document.getElementById('haber');
  // Popover en üst katmandadır: açık pencerenin arkasında kalmaz
  kutu.hidePopover?.();
  kutu.textContent = metin;
  kutu.classList.toggle('hata', hata);
  kutu.showPopover?.();
  clearTimeout(haberSaati);
  haberSaati = setTimeout(() => kutu.hidePopover?.(), 4500);
};

// ── Sunucu ────────────────────────────────────────────

class Hata extends Error {}

const iste = async (yontem, yol, govde) => {
  const anahtar = sessionStorage.getItem(OTURUM);
  const form = govde instanceof FormData;
  let yanit;
  try {
    yanit = await fetch(API + yol, {
      method: yontem,
      headers: { ...(anahtar && { authorization: `Bearer ${anahtar}` }), ...(govde && !form && { 'content-type': 'application/json' }) },
      body: form ? govde : govde && JSON.stringify(govde),
    });
  } catch {
    throw new Hata('Sunucuya bağlanılamadı. İnternetini kontrol edip tekrar dene.');
  }
  const veri = await yanit.json().catch(() => null);
  if (yanit.ok) return veri;
  if (yanit.status === 401 || yanit.status === 403) {
    cik();
    throw new Hata(yanit.status === 403 ? 'Bu hesabın panel yetkisi yok.' : 'Oturum kapandı, tekrar giriş yap.');
  }
  const metin = veri?.message;
  throw new Hata(typeof metin === 'string' && /\s/.test(metin) && metin !== 'Bad Request' ? metin : 'İşlem yapılamadı. Tekrar dene.');
};

const cik = () => {
  sessionStorage.removeItem(OTURUM);
  document.querySelector('dialog[open]')?.close();
  girisEkrani();
};

/** Düğme iş bitene kadar kilitlenir; hata ekranda söylenir. */
const calistir = async (dugme, is, hataYeri) => {
  dugme.disabled = true;
  dugme.setAttribute('aria-busy', 'true');
  if (hataYeri) hataYeri.textContent = '';
  try {
    await is();
  } catch (hata) {
    const metin = hata instanceof Hata ? hata.message : 'Beklenmeyen bir sorun oldu.';
    if (hataYeri?.isConnected) hataYeri.textContent = metin;
    else haber(metin, true);
    if (!(hata instanceof Hata)) console.error(hata);
  } finally {
    dugme.disabled = false;
    dugme.removeAttribute('aria-busy');
  }
};

// ── Giriş ─────────────────────────────────────────────

const girisEkrani = () => {
  const ad = el('input', { id: 'ad', name: 'username', autocomplete: 'username', autocapitalize: 'none', required: true });
  const sifre = el('input', { id: 'sifre', name: 'password', type: 'password', autocomplete: 'current-password', required: true });
  const uyari = el('p', { className: 'uyari', role: 'alert' });
  const dugme = el('button', { className: 'dugme ana genis', type: 'submit' }, 'Giriş yap');
  const gonder = (olay) => {
    olay.preventDefault();
    calistir(dugme, async () => {
      const { accessToken, user } = await iste('POST', '/auth/login', { username: ad.value.trim(), password: sifre.value });
      if (!user.isAdmin) throw new Hata('Bu hesabın panel yetkisi yok.');
      sessionStorage.setItem(OTURUM, accessToken);
      cerceve();
    }, uyari);
  };
  kok.replaceChildren(
    el('main', { className: 'giris gece' },
      el('form', { className: 'kart', onsubmit: gonder },
        el('img', { src: '/simge.svg', alt: '', width: 56, height: 56 }),
        el('h1', {}, 'Olympos Panel'),
        el('p', { className: 'soluk' }, 'Uygulamadaki hesabınla giriş yap.'),
        el('label', { htmlFor: 'ad' }, 'Kullanıcı adı ya da e-posta'), ad,
        el('label', { htmlFor: 'sifre' }, 'Şifre'), sifre,
        uyari, dugme)));
  ad.focus();
};

// ── Çerçeve ───────────────────────────────────────────

const temaDegistir = () => {
  const koyu = (document.documentElement.dataset.tema || (matchMedia('(prefers-color-scheme: light)').matches ? 'acik' : 'koyu')) === 'koyu';
  document.documentElement.dataset.tema = koyu ? 'acik' : 'koyu';
  localStorage.setItem('tema', koyu ? 'acik' : 'koyu');
};

let govde;
const cerceve = () => {
  govde = el('main', { id: 'govde', tabIndex: -1 });
  const bag = ([ad, { baslik, kisa = baslik }]) => el('a', { href: `#${ad}`, 'data-ekran': ad, 'aria-label': baslik }, simge(ad, 23), el('span', { className: 'uzun' }, baslik), el('span', { className: 'kisa' }, kisa));
  kok.replaceChildren(
    el('div', { className: 'cerceve' },
      el('header', { className: 'ray' },
        el('div', { className: 'marka' }, el('img', { src: '/simge.svg', alt: '', width: 42, height: 42 }), el('b', { className: 'uzun' }, 'Olympos')),
        el('nav', { 'aria-label': 'Panel' }, Object.entries(EKRANLAR).map(bag)),
        el('div', { className: 'rayalt' },
          el('button', { type: 'button', 'aria-label': 'Açık ya da koyu tema', title: 'Tema', onclick: temaDegistir }, simge('tema'), el('span', { className: 'uzun' }, 'Tema')),
          el('button', { type: 'button', 'aria-label': 'Çıkış yap', title: 'Çıkış yap', onclick: cik }, simge('cikis'), el('span', { className: 'uzun' }, 'Çıkış yap')))),
      govde));
  goster();
};

let sira = 0;
/** Adresteki ekranı açar. sakin: aynı ekran yenilenir; yer ve kaydırma korunur. */
const goster = async (sakin = false) => {
  if (!sessionStorage.getItem(OTURUM)) return;
  const ad = EKRANLAR[location.hash.slice(1)] ? location.hash.slice(1) : 'genel';
  const { baslik, ciz } = EKRANLAR[ad];
  const bu = ++sira;
  document.title = `${baslik} | Olympos Panel`;
  document.querySelectorAll('[data-ekran]').forEach((bag, n) => {
    if (bag.dataset.ekran === ad) {
      bag.setAttribute('aria-current', 'page');
      bag.parentElement.style.setProperty('--n', n);
    } else bag.removeAttribute('aria-current');
  });
  const koy = (...icerik) => {
    govde.classList.toggle('sakin', sakin);
    govde.replaceChildren(...icerik);
    if (!sakin) scrollTo(0, 0);
  };
  // Yanıt hemen gelirse bekleme görünümü hiç çıkmaz
  const bekle = !sakin && setTimeout(() => koy(ust(baslik), el('div', { className: 'bekle', role: 'status', 'aria-label': 'Yükleniyor' }, el('i', {}), el('i', {}), el('i', {}))), govde.children.length ? 180 : 0);
  try {
    const icerik = await ciz();
    clearTimeout(bekle);
    if (bu === sira) koy(...icerik.filter(Boolean));
  } catch (hata) {
    clearTimeout(bekle);
    if (!(hata instanceof Hata)) console.error(hata);
    if (bu !== sira) return;
    if (!sessionStorage.getItem(OTURUM)) return haber(hata.message, true);
    koy(ust(baslik),
      el('div', { className: 'kart bos' }, el('p', {}, hata instanceof Hata ? hata.message : 'Sayfa açılamadı.'),
        el('button', { type: 'button', className: 'dugme', onclick: () => goster() }, 'Tekrar dene')));
  }
};

const ust = (baslik, ...sag) => el('div', { className: 'ustbilgi' }, el('h1', {}, baslik), sag.length > 0 && el('div', { className: 'islemler' }, sag));

// ── Genel ─────────────────────────────────────────────

const topla = (gunler, alan) => gunler.reduce((t, g) => t + g[alan], 0);

/** Eksen üst sınırı: 4'e bölünen yuvarlak sayı. */
const tavan = (enCok) => {
  if (enCok <= 4) return 4;
  const us = 10 ** Math.floor(Math.log10(enCok));
  return [1, 2, 4, 8, 10].map((k) => k * us).find((k) => k >= enCok && k % 4 === 0) ?? Math.ceil(enCok / 4) * 4;
};

const sutunlar = (gunler, alan, birim) => {
  const sinir = tavan(Math.max(...gunler.map((g) => g[alan])));
  const ipucu = el('div', { className: 'ipucu', hidden: true });
  const cubuklar = gunler.map((g, i) => el('i', { style: `--b:${g[alan] / sinir};--i:${i}`, className: g[alan] ? 'dolu' : '' }));
  const alanEl = el('div', { className: 'cubuklar' }, cubuklar);
  const sec = (olay) => {
    const kutu = alanEl.getBoundingClientRect();
    const n = Math.min(gunler.length - 1, Math.max(0, Math.floor(((olay.clientX - kutu.left) / kutu.width) * gunler.length)));
    cubuklar.forEach((c, i) => c.classList.toggle('secili', i === n));
    ipucu.hidden = false;
    ipucu.replaceChildren(el('b', {}, `${sayi(gunler[n][alan])} ${birim}`), gunAy(gunler[n].date));
    ipucu.style.left = `clamp(3.6rem, ${((n + 0.5) / gunler.length) * 100}%, 100% - 3.6rem)`;
  };
  const birak = () => { ipucu.hidden = true; cubuklar.forEach((c) => c.classList.remove('secili')); };
  alanEl.addEventListener('pointermove', sec);
  alanEl.addEventListener('pointerdown', sec);
  alanEl.addEventListener('pointerleave', birak);
  return el('figure', { className: 'grafik' },
    el('div', { className: 'cizim', 'aria-hidden': 'true' },
      el('div', { className: 'eksen' }, [sinir, sinir / 2, 0].map((d) => el('span', {}, sayi(d)))),
      el('div', { className: 'tuval' }, alanEl, ipucu)),
    el('div', { className: 'gunler', 'aria-hidden': 'true' }, [0, 10, 19, 29].map((i) => el('span', {}, gunAy(gunler[i].date)))),
    // Gizleme kutuda: tablo kendi boyunu küçültmez, sayfanın altında boşluk bırakır
    el('div', { className: 'gizli' }, el('table', {}, el('caption', {}, `Son 30 gün, ${birim}`),
      el('tbody', {}, gunler.map((g) => el('tr', {}, el('th', { scope: 'row' }, gunAy(g.date)), el('td', {}, sayi(g[alan]))))))));
};

const cubukListe = (satirlar) => {
  const enCok = Math.max(1, ...satirlar.map(([, n]) => n));
  return el('ul', { className: 'yatay' }, satirlar.map(([ad, n]) =>
    el('li', {}, el('span', {}, ad), el('b', {}, sayi(n)), el('i', { style: `--b:${n / enCok}`, className: n ? 'dolu' : '' }))));
};

const siradaki = (liste) => {
  const { gun, dakika } = simdi();
  const adaylar = liste.filter((h) => h.active).flatMap((h) => h.days.map((g) => {
    const uzak = ((g - gun + 7) % 7) * 1440 + dakikaOf(h.time) - dakika;
    return { ...h, uzak: uzak <= 0 ? uzak + 7 * 1440 : uzak };
  }));
  return adaylar.sort((a, b) => a.uzak - b.uzak)[0];
};

/** 24 saatlik kadran: geçen süre dolu, bugünün hatırlatmaları uzun çizgi. */
const kadran = (liste) => {
  const { gun, dakika } = simdi();
  const an = dakika / 1440;
  const cizgi = (k, ic, dis) => {
    const nokta = (r) => `${(60 + r * Math.sin(k * 2 * Math.PI)).toFixed(2)} ${(60 - r * Math.cos(k * 2 * Math.PI)).toFixed(2)}`;
    return `M${nokta(ic)}L${nokta(dis)}`;
  };
  const yol = (sinif, yerler, ic, dis) => sekil('path', { class: sinif, d: yerler.map((k) => cizgi(k, ic, dis)).join('') });
  const cizgiler = Array.from({ length: 96 }, (_, i) => i / 96);
  const bugun = liste.filter((h) => h.active && h.days.includes(gun)).map((h) => dakikaOf(h.time) / 1440);
  return sekil('svg', { class: 'kadran', viewBox: '0 0 120 120', 'aria-hidden': 'true' },
    yol('kalan', cizgiler.filter((k) => k > an), 52, 57), yol('gecen', cizgiler.filter((k) => k <= an), 52, 57),
    yol('kurulu', bugun, 48.5, 58), yol('an', [an], 46, 59),
    sekil('text', { x: 60, y: 22 }, '00'), sekil('text', { x: 60, y: 103.5 }, '12'));
};

const genel = async () => {
  const [veri, liste] = await Promise.all([iste('GET', '/admin/overview'), iste('GET', '/admin/reminders')]);
  const { kinds, phones, pro, workouts, active, days } = veri;
  const hafta = days.slice(-7);
  const toplamKisi = Object.values(kinds).reduce((a, b) => a + b, 0);
  const pay = (n) => Math.min(1, n / Math.max(1, toplamKisi));
  const yuzde = (n) => `Toplam içinde %${sayi(Math.round(pay(n) * 100))}`;
  const olcek = (n) => el('i', { className: 'olcek', style: `--b:${pay(n)}`, 'aria-hidden': 'true' });
  const enCok = Math.max(1, ...hafta.map((g) => g.workouts));
  const kutu = (ad, deger, alt, cizim) => el('section', { className: 'kart sayi' }, el('h2', {}, ad), el('strong', {}, sayi(deger)), cizim, el('p', {}, alt));
  const grafikYeri = el('div', {});
  const OLCU = { users: ['Yeni üye', 'yeni üye'], workouts: ['Antrenman', 'antrenman'] };
  const toplam = el('p', { className: 'buyuk' });
  const cizGrafik = (alan) => {
    toplam.replaceChildren(el('strong', {}, sayi(topla(days, alan))), ` ${OLCU[alan][1]}`);
    grafikYeri.replaceChildren(sutunlar(days, alan, OLCU[alan][1]));
  };
  cizGrafik('users');
  const sonraki = siradaki(liste);
  return [
    ust('Genel', el('p', { className: 'bugun' }, gunAdi(Date.now()))),
    el('div', { className: 'izgara' },
      el('section', { className: 'kart kahraman gece' }, el('h2', {}, 'Kullanıcı'), el('strong', {}, sayi(toplamKisi)), el('p', {}, `Son 7 günde ${sayi(topla(hafta, 'users'))} yeni üye`)),
      el('a', { className: 'kart sonraki', href: '#bildirimler' },
        el('h2', {}, 'Sıradaki hatırlatma'),
        el('div', { className: 'saat' }, kadran(liste), sonraki && el('p', {}, el('strong', {}, sonraki.time), el('small', {}, sureMetni(sonraki.uzak)))),
        sonraki ? el('p', { className: 'ne' }, el('b', {}, sonraki.tr.title), el('small', {}, gunMetni(sonraki.days))) : el('p', { className: 'ne' }, 'Kurulu hatırlatma yok.')),
      kutu('Antrenman yapan', active, `Son 7 günde. ${yuzde(active)}`, olcek(active)),
      kutu('Biten antrenman', workouts, `Son 7 günde ${sayi(topla(hafta, 'workouts'))}`,
        el('span', { className: 'minik', 'aria-hidden': 'true' }, hafta.map((g) => el('i', { style: `--b:${g.workouts / enCok}` })))),
      kutu('Pro üye', pro, yuzde(pro), olcek(pro)),
      el('section', { className: 'kart tam' },
        el('div', { className: 'kartust' }, el('div', {}, el('h2', {}, 'Son 30 gün'), toplam), secici('Ölçü', Object.entries(OLCU).map(([alan, [ad]]) => [alan, ad]), 'users', cizGrafik)),
        grafikYeri),
      el('section', { className: 'kart yari' }, el('h2', {}, 'Hesap türleri'), cubukListe(Object.entries(TURLER).map(([k, ad]) => [ad, kinds[k] || 0]))),
      el('section', { className: 'kart yari' }, el('h2', {}, 'Bildirim alan telefonlar'), cubukListe([['iPhone', phones.ios || 0], ['Android', phones.android || 0]]))),
  ];
};

// ── Kullanıcılar ──────────────────────────────────────

const bulunan = { search: '', kind: 'all' };

const kisiler = async () => {
  const govdeSatir = el('tbody', {});
  const adet = el('p', { className: 'soluk adet', role: 'status' });
  const daha = el('button', { type: 'button', className: 'dugme', onclick: () => calistir(daha, () => getir(sayfa + 1)) }, 'Daha fazla');
  const bos = el('p', { className: 'bosluk', hidden: true }, 'Aramana uyan kullanıcı yok.');
  let sayfa = 0;
  let tur = 0;

  const satir = (k) => el('tr', {},
    el('td', {}, el('div', { className: 'kisi' },
      k.photo?.startsWith(API) ? el('img', { src: k.photo, alt: '', width: 40, height: 40, loading: 'lazy' }) : el('span', { className: 'harf', 'aria-hidden': 'true' }, (k.name || k.username)[0].toLocaleUpperCase('tr')),
      el('div', {}, el('b', {}, k.name || k.username), el('small', {}, `${k.username}, ${k.email}`)))),
    el('td', { 'data-ad': 'Tür' }, TURLER[k.accountType] + (k.isPremium ? ', Pro' : '')),
    el('td', { 'data-ad': 'Antrenman', className: 'sag' }, sayi(k.workoutCount)),
    el('td', { 'data-ad': 'Katılım', className: 'sag' }, gunAyYil(k.createdAt)));

  const getir = async (yeni) => {
    const bu = ++tur;
    const veri = await iste('GET', `/admin/users?${new URLSearchParams({ ...bulunan, page: yeni })}`);
    if (bu !== tur) return;
    sayfa = yeni;
    if (!yeni) govdeSatir.replaceChildren();
    govdeSatir.append(...veri.rows.map(satir));
    adet.textContent = `${sayi(veri.total)} kullanıcı`;
    daha.hidden = !veri.more;
    bos.hidden = veri.total > 0;
  };
  const yenile = () => getir(0).catch((hata) => haber(hata.message, true));

  let bekle;
  const ara = el('input', {
    type: 'search', value: bulunan.search, placeholder: 'Ad, kullanıcı adı ya da e-posta', 'aria-label': 'Kullanıcı ara', maxLength: 60,
    oninput: () => { bulunan.search = ara.value.trim(); clearTimeout(bekle); bekle = setTimeout(yenile, 250); },
  });
  const turler = secici('Hesap türü', Object.entries({ all: 'Hepsi', ...TURLER, pro: 'Pro' }), bulunan.kind, (k) => { bulunan.kind = k; yenile(); });

  await getir(0);
  return [
    ust('Kullanıcılar'),
    el('div', { className: 'suzgec' }, el('label', { className: 'arama' }, simge('ara', 20), ara), turler),
    adet,
    el('div', { className: 'kart tablo' },
      el('table', {}, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Kişi'), el('th', { scope: 'col' }, 'Tür'), el('th', { scope: 'col', className: 'sag' }, 'Antrenman'), el('th', { scope: 'col', className: 'sag' }, 'Katılım'))), govdeSatir), bos),
    el('div', { className: 'ortala' }, daha),
  ];
};

// ── Pencere parçaları ─────────────────────────────────

const secimler = (ad, etiket, secenek, secili, coklu = false) =>
  el('fieldset', {}, el('legend', {}, etiket), el('div', { className: 'haplar' }, secenek.map(([deger, yazi]) =>
    el('label', {}, el('input', { type: coklu ? 'checkbox' : 'radio', name: ad, value: deger, checked: coklu ? secili.includes(deger) : secili === deger }), el('span', {}, yazi)))));

/** Etiketli yazı alanı; yanında kalan harf sayısı. */
const yaziAlani = (ad, etiket, deger, sinir, { uzun, ipucu, satir = 3 } = {}) => {
  const kalan = el('small', {});
  const giris = el(uzun ? 'textarea' : 'input', { name: ad, id: ad, maxLength: sinir, value: deger ?? '', rows: uzun ? satir : undefined });
  const say = () => (kalan.textContent = `${giris.value.length}/${sinir}`);
  giris.addEventListener('input', say);
  say();
  return el('div', { className: 'alan' }, el('label', { htmlFor: ad }, etiket), kalan, giris, ipucu && el('p', { className: 'soluk' }, ipucu));
};

const pencereUstu = (baslik, kapat) =>
  el('div', { className: 'penust' }, el('h2', {}, baslik), el('button', { type: 'button', className: 'yuvarlak', 'aria-label': 'Kapat', onclick: kapat }, simge('kapat')));

/** İlk basışta sorar, ikincisinde siler. */
const silDugmesi = (sil, uyari) => {
  const dugme = el('button', { type: 'button', className: 'dugme tehlike', onclick: () => {
    if (dugme.dataset.emin) return void calistir(dugme, sil, uyari);
    dugme.dataset.emin = '1';
    dugme.lastChild.textContent = 'Silinsin mi?';
  } }, simge('sil', 20), 'Sil');
  return dugme;
};

// ── Egzersizler ───────────────────────────────────────

const EN_BUYUK = 15 * 1024 * 1024;

const egzersizPenceresi = ({ kayit, secenek, bitince }) => {
  const { muscles, equipment, types } = secenek;
  const e = kayit ?? { muscle: '', parts: [], secondary: [], equipment: 'body weight', exerciseType: 'weight_reps', instructions: [] };
  const ikili = (liste) => liste.map(({ id, name }) => [id, name]);
  const uyari = el('p', { className: 'uyari', role: 'alert' });
  const gorsel = { resim: el('img', { alt: '' }), bos: el('span', {}, simge('resim', 30), el('b', {}, 'GIF seç'), el('small', {}, 'En fazla 15 MB')) };
  const dosya = el('input', { type: 'file', id: 'gif', accept: 'image/gif,image/webp,image/png,image/jpeg', 'aria-label': 'GIF seç' });
  const birak = el('label', { className: 'gif' }, dosya, gorsel.resim, gorsel.bos);
  const altKas = el('div', {});
  const digerKas = el('div', {});
  const onizleme = { ad: el('b', {}), alt: el('small', {}), adimlar: el('ol', {}) };
  const taslak = el('button', { type: 'button', className: 'dugme' }, kayit?.published ? 'Yayından kaldır' : 'Taslak kaydet');
  const yayinla = el('button', { type: 'submit', className: 'dugme ana' }, kayit?.published ? 'Kaydet' : 'Yayınla');
  const form = el('form', { noValidate: true },
    pencereUstu(kayit ? 'Egzersizi düzenle' : 'Yeni egzersiz', () => kutu.close()),
    el('div', { className: 'pengovde' },
      el('div', { className: 'alanlar' },
        yaziAlani('ad', 'Egzersiz adı', e.name, 80, { ipucu: 'Uygulamada aynı adla hazır bir hareket varsa onun yerine geçer.' }),
        secimler('kas', 'Ana kas grubu', ikili(muscles), e.muscle),
        altKas, digerKas,
        secimler('ekipman', 'Ekipman', ikili(equipment), e.equipment),
        secimler('tur', 'Egzersiz türü', ikili(types), e.exerciseType),
        yaziAlani('aciklama', 'Nasıl yapılır', e.instructions.join('\n'), 3000, { uzun: true, satir: 6, ipucu: 'Her satır uygulamada ayrı bir adım olarak görünür.' })),
      el('div', { className: 'egzersizyani' }, birak, el('div', { className: 'ozet' }, onizleme.ad, onizleme.alt, onizleme.adimlar))),
    uyari,
    el('div', { className: 'penalt' },
      kayit && silDugmesi(async () => { await iste('DELETE', `/admin/exercises/${kayit._id}`); haber('Egzersiz silindi.'); kutu.close(); bitince(); }, uyari),
      el('span', { className: 'it' }), taslak, yayinla));
  const adres = { son: null };
  const kutu = el('dialog', { onclose: () => { if (adres.son) URL.revokeObjectURL(adres.son); kutu.remove(); } }, form);
  const isaretli = (ad) => [...form.querySelectorAll(`[name=${ad}]:checked`)].map((g) => g.value);
  const adimlar = () => form.elements.aciklama.value.split('\n').map((s) => s.trim()).filter(Boolean);
  const adi = (liste, id) => liste.find((x) => x.id === id)?.name;

  const gorselGoster = (yol) => { if (yol) gorsel.resim.src = yol; gorsel.resim.hidden = !yol; gorsel.bos.hidden = !!yol; };
  const kasDegisti = (parcalar, digerleri) => {
    const kas = muscles.find(({ id }) => id === isaretli('kas')[0]);
    altKas.replaceChildren(...(kas?.parts.length ? [secimler('altkas', 'Alt kas', ikili(kas.parts), parcalar, true)] : []));
    digerKas.replaceChildren(...(kas ? [secimler('diger', 'Yardımcı kaslar', ikili(muscles.filter(({ id }) => id !== kas.id)), digerleri, true)] : []));
    altKas.hidden = !altKas.children.length;
    digerKas.hidden = !digerKas.children.length;
  };
  const guncelle = () => {
    onizleme.ad.textContent = form.elements.ad.value.trim() || 'Egzersiz adı';
    onizleme.alt.textContent = [adi(muscles, isaretli('kas')[0]), adi(equipment, isaretli('ekipman')[0])].filter(Boolean).join(', ');
    onizleme.adimlar.replaceChildren(...adimlar().map((adim) => el('li', {}, adim)));
  };
  const dosyaAl = (secilen) => {
    if (!secilen) return;
    uyari.textContent = '';
    if (secilen.size > EN_BUYUK) { uyari.textContent = 'Görsel 15 MB sınırını aşıyor. Daha küçük bir GIF seç.'; dosya.value = ''; return; }
    if (adres.son) URL.revokeObjectURL(adres.son);
    adres.son = URL.createObjectURL(secilen);
    gorselGoster(adres.son);
  };
  dosya.addEventListener('change', () => dosyaAl(dosya.files[0]));
  for (const olay of ['dragenter', 'dragover', 'dragleave', 'drop']) {
    birak.addEventListener(olay, (o) => {
      o.preventDefault();
      birak.classList.toggle('ustunde', olay === 'dragenter' || olay === 'dragover');
      if (olay === 'drop' && o.dataTransfer.files.length) { dosya.files = o.dataTransfer.files; dosyaAl(dosya.files[0]); }
    });
  }
  form.addEventListener('input', guncelle);
  form.addEventListener('change', (olay) => {
    if (olay.target.name === 'kas') kasDegisti([], isaretli('diger'));
    guncelle();
  });

  const kaydet = (dugme, published) => calistir(dugme, async () => {
    const govdesi = new FormData();
    govdesi.append('data', JSON.stringify({
      name: form.elements.ad.value.trim(), muscle: isaretli('kas')[0], parts: isaretli('altkas'), secondary: isaretli('diger'),
      equipment: isaretli('ekipman')[0], exerciseType: isaretli('tur')[0], instructions: adimlar(), published,
    }));
    if (dosya.files[0]) govdesi.append('file', dosya.files[0]);
    await iste(kayit ? 'PUT' : 'POST', `/admin/exercises${kayit ? `/${kayit._id}` : ''}`, govdesi);
    haber(published ? (kayit?.published ? 'Egzersiz kaydedildi.' : 'Egzersiz yayınlandı.') : kayit?.published ? 'Egzersiz yayından kalktı.' : 'Taslak kaydedildi.');
    kutu.close();
    bitince();
  }, uyari);
  taslak.addEventListener('click', () => kaydet(taslak, false));
  form.addEventListener('submit', (olay) => { olay.preventDefault(); kaydet(yayinla, true); });

  gorselGoster(kayit?.gifUrl);
  kasDegisti(e.parts, e.secondary);
  guncelle();
  document.body.append(kutu);
  kutu.showModal();
  if (!kayit && matchMedia('(hover: hover)').matches) form.elements.ad.focus();
};

const egzersizler = async () => {
  const { rows, ...secenek } = await iste('GET', '/admin/exercises');
  const bitince = () => goster(true);
  const kart = (e) => el('li', {}, el('button', { type: 'button', className: 'kart egzersiz', onclick: () => egzersizPenceresi({ kayit: e, secenek, bitince }) },
    el('span', { className: 'kare' }, e.gifUrl ? el('img', { src: e.gifUrl, alt: '', loading: 'lazy' }) : simge('resim', 30)),
    el('b', {}, e.name),
    el('small', {}, secenek.muscles.find(({ id }) => id === e.muscle)?.name),
    el('small', { className: e.published ? 'durum yayinda' : 'durum' }, e.published ? 'Yayında' : 'Taslak')));
  const liste = el('ul', { className: 'egzersizler' }, rows.map(kart));
  const bos = el('p', { className: 'bosluk', hidden: true }, 'Aramana uyan egzersiz yok.');
  const ara = el('input', { type: 'search', placeholder: 'Egzersiz ara', 'aria-label': 'Egzersiz ara', oninput: () => {
    const aranan = ara.value.trim().toLocaleLowerCase('tr');
    rows.forEach((e, i) => (liste.children[i].hidden = !e.name.toLocaleLowerCase('tr').includes(aranan)));
    bos.hidden = [...liste.children].some((li) => !li.hidden);
  } });
  return [
    ust('Egzersizler', el('button', { type: 'button', className: 'dugme ana', onclick: () => egzersizPenceresi({ secenek, bitince }) }, simge('arti', 20), 'Yeni egzersiz')),
    rows.length > 0 && el('div', { className: 'suzgec' }, el('label', { className: 'arama' }, simge('ara', 20), ara)),
    rows.length > 0 ? liste : el('div', { className: 'kart bos' }, el('p', {}, 'Buradan yayınladığın egzersizler uygulamadaki kütüphaneye eklenir. Taslaklar yalnız burada görünür.')),
    bos,
  ];
};

// ── Bildirimler ───────────────────────────────────────

/** Hatırlatma kurma, düzenleme ve elle gönderme aynı pencereyi kullanır. */
const pencere = ({ elle, kayit, bitince }) => {
  const h = kayit ?? { tr: {}, screen: 'Home', audience: 'all', time: '09:00', days: [1, 2, 3, 4, 5, 6, 7], active: true };
  const uyari = el('p', { className: 'uyari', role: 'alert' });
  const onizleme = { baslik: el('b', {}), metin: el('p', {}), saat: el('span', {}) };
  const kaydet = el('button', { type: 'submit', className: 'dugme ana' });
  const dene = el('button', { type: 'button', className: 'dugme' }, simge('telefon', 20), 'Telefonumda dene');
  const sil = kayit && silDugmesi(async () => { await iste('DELETE', `/admin/reminders/${kayit._id}`); haber('Hatırlatma silindi.'); kutu.close(); bitince(); }, uyari);
  const form = el('form', { noValidate: true },
    pencereUstu(elle ? 'Bildirim gönder' : kayit ? 'Hatırlatmayı düzenle' : 'Yeni hatırlatma', () => kutu.close()),
    el('div', { className: 'pengovde' },
      el('div', { className: 'alanlar' },
        yaziAlani('baslik', 'Başlık', h.tr.title, 60),
        yaziAlani('metin', 'Metin', h.tr.body, 180, { uzun: true }),
        el('details', { open: !!h.en }, el('summary', {}, 'İngilizce metin'),
          el('p', { className: 'soluk' }, 'Boş bırakırsan bildirim yalnız Türkçe kullanan telefonlara gider.'),
          yaziAlani('enBaslik', 'İngilizce başlık', h.en?.title, 60),
          yaziAlani('enMetin', 'İngilizce metin', h.en?.body, 180, { uzun: true })),
        !elle && el('div', { className: 'alan kisa' }, el('label', { htmlFor: 'saat' }, 'Saat (Türkiye)'), el('input', { type: 'time', id: 'saat', name: 'saat', value: h.time, required: true })),
        !elle && secimler('gun', 'Günler', GUNLER.map((g, i) => [i + 1, g]), h.days, true),
        secimler('hedef', 'Kime', Object.entries(HEDEFLER), h.audience),
        secimler('sekme', 'Dokununca açılsın', Object.entries(SEKMELER), h.screen)),
      el('div', { className: 'ekran', 'aria-hidden': 'true' },
        el('div', { className: 'ekransaat' }, onizleme.saat),
        el('div', { className: 'balon' }, el('img', { src: '/simge.svg', alt: '', width: 38, height: 38 }), el('div', {}, onizleme.baslik, onizleme.metin)))),
    uyari,
    el('div', { className: 'penalt' }, sil, el('span', { className: 'it' }), dene, kaydet));
  const kutu = el('dialog', { onclose: () => kutu.remove() }, form);
  const deger = (ad) => form.elements[ad].value.trim();
  const isaretli = (ad) => [...form.querySelectorAll(`[name=${ad}]:checked`)].map((g) => g.value);

  const oku = () => ({
    tr: { title: deger('baslik'), body: deger('metin') },
    ...((deger('enBaslik') || deger('enMetin')) && { en: { title: deger('enBaslik'), body: deger('enMetin') } }),
    audience: isaretli('hedef')[0],
    screen: isaretli('sekme')[0],
  });

  let erisim;
  let hazir = 0;
  const guncelle = () => {
    onizleme.baslik.textContent = deger('baslik') || 'Başlık';
    onizleme.metin.textContent = deger('metin') || 'Bildirim metni burada görünür.';
    onizleme.saat.textContent = elle ? tarih({ hour: '2-digit', minute: '2-digit' })(Date.now()) : form.elements.saat.value || '09:00';
    hazir = 0;
    uyari.textContent = '';
    if (!elle) kaydet.replaceChildren('Kaydet');
    else {
      const n = erisim && erisim.tr + (oku().en ? erisim.en : 0);
      kaydet.disabled = !n;
      kaydet.replaceChildren(simge('gonder', 20), n === undefined ? 'Gönder' : n ? `${sayi(n)} telefona gönder` : 'Gidecek telefon yok');
    }
  };
  const erisimAl = async () => {
    const hedef = isaretli('hedef')[0];
    erisim = undefined;
    guncelle();
    try {
      const sonuc = await iste('GET', `/admin/pushes/reach?audience=${hedef}`);
      if (isaretli('hedef')[0] === hedef) { erisim = sonuc; guncelle(); }
    } catch (hata) { uyari.textContent = hata.message; }
  };
  form.addEventListener('input', () => guncelle());
  form.addEventListener('change', (olay) => (elle && olay.target.name === 'hedef' ? erisimAl() : guncelle()));

  dene.addEventListener('click', () => calistir(dene, async () => {
    const { targeted, sent } = await iste('POST', '/admin/pushes/test', oku());
    if (!targeted) throw new Hata('Bu hesapla uygulamaya giriş yapılmış, bildirimi açık bir telefon yok.');
    if (!sent) throw new Hata('Bildirim telefona gönderilemedi.');
    haber('Telefonuna gönderildi.');
  }, uyari));
  const anahtar = crypto.randomUUID();
  form.addEventListener('submit', (olay) => {
    olay.preventDefault();
    if (elle && !hazir) {
      if (!deger('baslik') || !deger('metin')) { uyari.textContent = 'Başlık ve metin yazılmalı.'; return; }
      hazir = Date.now();
      uyari.textContent = '';
      kaydet.replaceChildren('Eminim, gönder');
      return;
    }
    // Çift tıklama onayı atlamasın
    if (elle && Date.now() - hazir < 600) return;
    calistir(kaydet, async () => {
      if (elle) {
        const { targeted, sent } = await iste('POST', '/admin/pushes', { ...oku(), key: anahtar });
        haber(sent === targeted ? `${sayi(sent)} telefona gönderildi.` : `${sayi(targeted)} telefondan ${sayi(sent)} tanesine ulaştı.`);
      } else {
        const govdesi = { ...oku(), time: form.elements.saat.value, days: isaretli('gun').map(Number), active: h.active };
        await iste(kayit ? 'PUT' : 'POST', `/admin/reminders${kayit ? `/${kayit._id}` : ''}`, govdesi);
        haber('Hatırlatma kaydedildi.');
      }
      kutu.close();
      bitince();
    }, uyari);
  });

  document.body.append(kutu);
  kutu.showModal();
  if (!kayit && matchMedia('(hover: hover)').matches) form.elements.baslik.focus();
  if (elle) erisimAl(); else guncelle();
};

/** Bugünün cetveli: geçen süre dolu, hatırlatmalar saatiyle. */
const gunCizgisi = (liste) => {
  const { gun, dakika } = simdi();
  const yer = (d) => `--k:${((d / 1440) * 100).toFixed(2)}%`;
  const bugun = liste.filter((h) => h.active && h.days.includes(gun)).sort((a, b) => dakikaOf(a.time) - dakikaOf(b.time));
  const kalan = bugun.filter((h) => dakikaOf(h.time) > dakika).length;
  // Saatler birbirine binecek kadar yakınsa (telefonda daha erken) yalnız çizgiler kalır
  const ara = Math.min(1440, ...bugun.slice(1).map((h, i) => dakikaOf(h.time) - dakikaOf(bugun[i].time)));
  return el('section', { className: 'kart cetvelkart' },
    el('div', { className: 'kartust' }, el('h2', {}, 'Bugün'), el('p', {}, !bugun.length ? 'Bugün hatırlatma yok' : kalan ? `${kalan} hatırlatma kaldı` : 'Bugünkü hatırlatmalar tamamlandı')),
    el('div', { className: `cetvel${ara < 90 ? ' sik' : ara < 170 ? ' yakin' : ''}`, 'aria-hidden': 'true', style: yer(dakika) },
      el('i', { className: 'cizgiler' }), el('i', { className: 'cizgiler dolu' }),
      bugun.map((h) => el('span', { className: dakikaOf(h.time) <= dakika ? 'gitti' : '', style: yer(dakikaOf(h.time)), title: h.tr.title }, h.time)),
      el('i', { className: 'an' })),
    el('div', { className: 'saatler', 'aria-hidden': 'true' }, ['00', '06', '12', '18', '24'].map((s) => el('span', {}, s))));
};

const bildirimler = async () => {
  const [liste, gecmis] = await Promise.all([iste('GET', '/admin/reminders'), iste('GET', '/admin/pushes')]);
  const bitince = () => goster(true);
  const satir = (h) => {
    const anahtar = el('button', { type: 'button', role: 'switch', className: 'anahtar', 'aria-checked': String(h.active), 'aria-label': `${h.time} ${h.tr.title}`, onclick: () => calistir(anahtar, async () => {
      const { _id, createdAt, updatedAt, ...alanlar } = h;
      await iste('PUT', `/admin/reminders/${_id}`, { ...alanlar, active: !h.active });
      await goster(true);
    }) }, el('i', {}));
    return el('li', { className: h.active ? '' : 'kapali' },
      el('button', { type: 'button', className: 'hatirlatma', onclick: () => pencere({ kayit: h, bitince }) },
        el('strong', {}, h.time),
        el('span', {}, el('b', {}, h.tr.title), el('span', {}, h.tr.body), el('small', {}, `${gunMetni(h.days)}, ${HEDEFLER[h.audience].toLocaleLowerCase('tr')}`))),
      anahtar);
  };
  return [
    ust('Bildirimler',
      el('button', { type: 'button', className: 'dugme', onclick: () => pencere({ bitince }) }, simge('arti', 20), 'Yeni hatırlatma'),
      el('button', { type: 'button', className: 'dugme ana', onclick: () => pencere({ elle: true, bitince }) }, simge('gonder', 20), 'Şimdi gönder')),
    gunCizgisi(liste),
    el('div', { className: 'ikili' },
      el('section', { className: 'kart' }, el('h2', {}, 'Hatırlatma takvimi'),
        liste.length ? el('ul', { className: 'takvim' }, liste.map(satir)) : el('p', { className: 'bosluk' }, 'Kurulu hatırlatma yok. Yeni hatırlatma ile ilkini ekleyebilirsin.')),
      el('section', { className: 'kart' }, el('h2', {}, 'Gönderilenler'),
        gecmis.length
          ? el('ul', { className: 'gecmis' }, gecmis.map((g) => el('li', {}, el('div', {}, el('b', {}, g.tr.title), el('span', {}, g.tr.body)),
            el('small', {}, `${gunSaat(g.createdAt)}, ${g.manual ? 'elle' : 'takvim'}`),
            el('small', { className: 'sag' }, g.targeted === undefined ? 'Gönderiliyor' : `${sayi(g.sent)}/${sayi(g.targeted)} telefon`))))
          : el('p', { className: 'bosluk' }, 'Gönderilen bildirimler burada listelenir.'))),
  ];
};

// ── Öneriler ──────────────────────────────────────────

const oneriler = async () => {
  const liste = el('ul', { className: 'notlar' });
  let sayfa = 0;
  const daha = el('button', { type: 'button', className: 'dugme', onclick: () => calistir(daha, () => getir(sayfa + 1)) }, 'Daha fazla');
  const getir = async (yeni) => {
    const { rows, more } = await iste('GET', `/admin/feedback?page=${yeni}`);
    sayfa = yeni;
    liste.append(...rows.map((n) => el('li', { className: 'kart' }, el('p', {}, n.content),
      el('small', {}, `${n.user ? `${n.user.username}, ${n.user.email}` : 'Silinmiş hesap'}`), el('small', { className: 'sag' }, gunSaat(n.createdAt)))));
    daha.hidden = !more;
  };
  await getir(0);
  return [ust('Öneriler'), liste.children.length ? liste : el('div', { className: 'kart bos' }, el('p', {}, 'Uygulamadan gönderilen hareket önerileri ve geri bildirimler burada görünür.')), el('div', { className: 'ortala' }, daha)];
};

// ── Şikayetler ────────────────────────────────────────

const ICERIK = { user: 'Profil', workout: 'Antrenman', program: 'Program', message: 'Mesaj', workout_comment: 'Antrenman yorumu', program_comment: 'Program yorumu', post_comment: 'Gönderi yorumu' };
const NEDEN = { spam: 'Spam ya da dolandırıcılık', harassment: 'Taciz ya da zorbalık', hate: 'Nefret söylemi', sexual: 'Müstehcen içerik', violence: 'Şiddet ya da tehlikeli davranış', false: 'Yanlış ya da yanıltıcı bilgi', other: 'Başka bir neden' };
const KARAR = { removed: 'İçerik kaldırıldı', suspended: 'Hesap askıya alındı', dismissed: 'İşlem gerekmedi' };

const sikayetler = async () => {
  const liste = el('ul', { className: 'notlar sikayetler' });
  const bos = el('p', { className: 'kart' });
  let sayfa = 0;
  let kapali = false;
  const kisi = (k) => (k ? k.username : 'Silinmiş hesap');

  const satir = (n) => {
    const uyari = el('p', { className: 'uyari', role: 'alert' });
    const karar = (action, yazi, soru, sonuc, sinif = '') => {
      const dugme = el('button', { type: 'button', className: `dugme ${sinif}`, onclick: () => {
        if (soru && !dugme.dataset.emin) {
          dugme.dataset.emin = '1';
          dugme.textContent = soru;
          return;
        }
        void calistir(dugme, async () => {
          await iste('POST', `/admin/reports/${n._id}`, { action });
          haber(sonuc);
          await getir(0);
        }, uyari);
      } }, yazi);
      return dugme;
    };
    const ac = el('button', { type: 'button', className: 'dugme', onclick: () => calistir(ac, async () => {
      await iste('DELETE', `/admin/users/${n.owner._id}/suspend`);
      haber('Hesap yeniden açıldı.');
      await getir(0);
    }, uyari) }, 'Hesabı yeniden aç');
    return el('li', { className: 'kart' },
      el('div', { className: 'sikayetust' }, el('b', {}, NEDEN[n.reason] ?? n.reason), el('small', {}, `${ICERIK[n.kind] ?? n.kind}, sahibi ${kisi(n.owner)}`)),
      n.photo && el('img', { src: n.photo, alt: 'Şikayet edilen görsel', loading: 'lazy' }),
      n.excerpt && el('p', {}, n.excerpt),
      n.note && el('p', { className: 'soluk' }, `Not: ${n.note}`),
      el('small', {}, `Şikayet eden ${kisi(n.reporter)}`), el('small', { className: 'sag' }, gunSaat(n.updatedAt)),
      uyari,
      n.status === 'open'
        ? el('div', { className: 'kararlar' },
            n.kind !== 'user' && karar('remove', 'İçeriği kaldır', 'Kaldırılsın mı?', 'İçerik kaldırıldı.', 'tehlike'),
            n.owner && karar('suspend', 'Hesabı askıya al', 'Askıya alınsın mı?', 'Hesap askıya alındı.', 'tehlike'),
            karar('dismiss', 'Sorun yok', null, 'Şikayet kapatıldı.'))
        : el('div', { className: 'kararlar' }, el('small', {}, KARAR[n.status]), n.owner?.suspended && ac));
  };

  const daha = el('button', { type: 'button', className: 'dugme', onclick: () => calistir(daha, () => getir(sayfa + 1)) }, 'Daha fazla');
  const getir = async (yeni) => {
    const { rows, more } = await iste('GET', `/admin/reports?page=${yeni}${kapali ? '&closed=true' : ''}`);
    sayfa = yeni;
    if (!yeni) liste.replaceChildren();
    liste.append(...rows.map(satir));
    daha.hidden = !more;
    bos.hidden = liste.children.length > 0;
    bos.textContent = kapali ? 'Karara bağlanan şikayetler burada listelenir.' : 'Bekleyen şikayet yok.';
  };
  const turler = secici('Durum', [[false, 'Bekleyen'], [true, 'Kapanan']], kapali, (deger, dugme) => {
    kapali = deger;
    void calistir(dugme, () => getir(0));
  });
  await getir(0);
  return [ust('Şikayetler', turler), bos, liste, el('div', { className: 'ortala' }, daha)];
};

const EKRANLAR = {
  genel: { baslik: 'Genel', ciz: genel },
  kisiler: { baslik: 'Kullanıcılar', kisa: 'Üyeler', ciz: kisiler },
  egzersizler: { baslik: 'Egzersizler', kisa: 'Egzersiz', ciz: egzersizler },
  bildirimler: { baslik: 'Bildirimler', kisa: 'Bildirim', ciz: bildirimler },
  sikayetler: { baslik: 'Şikayetler', kisa: 'Şikayet', ciz: sikayetler },
  oneriler: { baslik: 'Öneriler', kisa: 'Öneri', ciz: oneriler },
};

const tema = localStorage.getItem('tema');
if (tema === 'acik' || tema === 'koyu') document.documentElement.dataset.tema = tema;
addEventListener('hashchange', () => goster());
// Kartların üstünde imleci izleyen ışık
addEventListener('pointermove', ({ target, clientX, clientY, pointerType }) => {
  const kart = pointerType === 'mouse' && target.closest?.('.kart');
  if (!kart) return;
  const { left, top } = kart.getBoundingClientRect();
  kart.style.setProperty('--fx', `${clientX - left}px`);
  kart.style.setProperty('--fy', `${clientY - top}px`);
}, { passive: true });
if (sessionStorage.getItem(OTURUM)) cerceve();
else girisEkrani();

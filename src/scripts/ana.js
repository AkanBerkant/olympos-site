// Ana sayfa davranışları: tırmanış sayacı, telefon anlatımı, kas haritası.
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ince = matchMedia('(hover: hover) and (pointer: fine)').matches;

const tir = document.querySelector('[data-tirmanis]');
if (tir && !az) {
  const kg = tir.querySelector('[data-kg]'), ky = tir.querySelector('[data-kayit]'); let son = -1;
  tir.addEventListener('ilerleme', (e) => {
    const n = Math.min(9, Math.floor(e.detail * 9.99)); if (n === son) return; son = n;
    kg.textContent = (60 + n * 2.5).toLocaleString('tr-TR'); ky.textContent = `${n + 1}.`;
  });
}

const hik = document.querySelector('[data-hikaye]');
if (hik) {
  const adim = [...hik.querySelectorAll('[data-adim]')], isik = hik.querySelector('[data-isik]');
  const img = [...hik.querySelectorAll('.sahne img')], tel = hik.querySelector('.sahne .telefon');
  const sec = (li) => {
    adim.forEach((a) => a.classList.toggle('etkin', a === li));
    img.forEach((im, i) => im.classList.toggle('etkin', i === Number(li.dataset.adim)));
    const [t, l, w, h] = li.dataset.k.split(',');
    Object.assign(isik.style, { top: t + '%', left: l + '%', width: w + '%', height: h + '%' });
    if (!az) { const n = adim.indexOf(li); tel.style.setProperty('--dy', n % 2 ? 9 : -9); }
    // Dar ekranda sahne telefonun yalnız bir bölümünü gösterir: anlatılan kutuyu ortaya getir
    if (dar.matches) {
      const S = sahne.clientHeight, T = tel.offsetHeight, orta = (Number(t) + Number(h) / 2) / 100;
      tel.style.setProperty('--ty', Math.round(Math.max(S - T - 56, Math.min(20, S * .48 - T * orta))) + 'px');
    }
    simdi = li;
  };
  const dar = matchMedia('(max-width: 900px) and (min-height: 521px)'), sahne = hik.querySelector('.sahne');
  let simdi = adim[0], io;
  // Geniş ekranda ekranın ortasına, dar ekranda telefonun altındaki yazı alanına gelen adım seçilir
  const kur = () => {
    io?.disconnect();
    io = new IntersectionObserver((k) => { for (const x of k) if (x.isIntersecting) sec(x.target); }, { rootMargin: dar.matches ? '-76% 0px -23% 0px' : '-48% 0px -48% 0px' });
    adim.forEach((a) => io.observe(a)); sec(simdi);
  };
  kur(); dar.addEventListener('change', kur);
  addEventListener('resize', () => { if (dar.matches) sec(simdi); }, { passive: true });
}

const kas = document.querySelector('[data-kas]');
if (kas) {
  const bag = [...kas.querySelectorAll('[data-i]')];
  const sec = (i) => {
    bag.forEach((b) => b.classList.toggle('etkin', b.dataset.i === i));
    kas.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('etkin', x.dataset.f === i));
    kas.querySelectorAll('[data-b]').forEach((x) => x.classList.toggle('etkin', x.dataset.b === i));
  };
  // Dokunmatikte çizimi yana kaydırmak sıradaki kasa geçer
  const figur = kas.querySelector('.figur'), serit = kas.querySelector('.kaslar'); let bx = 0;
  figur.addEventListener('touchstart', (e) => { bx = e.changedTouches[0].clientX; }, { passive: true });
  figur.addEventListener('touchend', (e) => {
    const f = e.changedTouches[0].clientX - bx; if (Math.abs(f) < 40) return;
    const n = (bag.findIndex((b) => b.classList.contains('etkin')) + (f < 0 ? 1 : -1) + bag.length) % bag.length;
    sec(bag[n].dataset.i);
    serit.scrollTo({ left: bag[n].offsetLeft - serit.clientWidth / 2 + bag[n].offsetWidth / 2, behavior: az ? 'auto' : 'smooth' });
  }, { passive: true });
  for (const b of bag) {
    if (ince) b.addEventListener('pointerenter', () => sec(b.dataset.i));
    b.addEventListener('focus', () => sec(b.dataset.i));
    // Dokunmatikte ilk dokunuş seçer, seçiliye ikinci dokunuş sayfayı açar
    b.addEventListener('click', (e) => { if (!ince && !b.dataset.hazir) { e.preventDefault(); bag.forEach((x) => delete x.dataset.hazir); b.dataset.hazir = '1'; sec(b.dataset.i); } });
  }
}

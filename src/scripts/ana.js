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
  };
  sec(adim[0]);
  const io = new IntersectionObserver((k) => { for (const x of k) if (x.isIntersecting) sec(x.target); }, { rootMargin: '-48% 0px -48% 0px' });
  adim.forEach((a) => io.observe(a));
}

const kas = document.querySelector('[data-kas]');
if (kas) {
  const bag = [...kas.querySelectorAll('[data-i]')];
  const sec = (i) => {
    bag.forEach((b) => b.classList.toggle('etkin', b.dataset.i === i));
    kas.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('etkin', x.dataset.f === i));
    kas.querySelectorAll('[data-b]').forEach((x) => x.classList.toggle('etkin', x.dataset.b === i));
  };
  for (const b of bag) {
    if (ince) b.addEventListener('pointerenter', () => sec(b.dataset.i));
    b.addEventListener('focus', () => sec(b.dataset.i));
    // Dokunmatikte ilk dokunuş seçer, seçiliye ikinci dokunuş sayfayı açar
    b.addEventListener('click', (e) => { if (!ince && !b.dataset.hazir) { e.preventDefault(); bag.forEach((x) => delete x.dataset.hazir); b.dataset.hazir = '1'; sec(b.dataset.i); } });
  }
}

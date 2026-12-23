// Bütün sayfalarda ortak davranışlar. Kütüphane yok.
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ince = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Üst menü: aşağı inerken gizlen, yukarı çıkınca gel
const kafa = document.getElementById('kafa');
let son = scrollY;
const kafaTazele = () => {
  const y = scrollY;
  kafa.classList.toggle('dolu', y > 24);
  if (Math.abs(y - son) > 6) { kafa.classList.toggle('sakla', y > son && y > 500); son = y; }
};

// Kaydırma ilerlemesi: [data-p] öğesine 0-1 arası --p yazar
const izlenen = [...document.querySelectorAll('[data-p]')];
// Görünürken geçiş ilerlemesi: ekrana girişte 0, çıkışta 1 (--v). Bütün tarayıcılarda aynı çalışır.
const gecen = new Set();
const kahraman = document.querySelector('.kahraman');
const okuma = document.querySelector('.okuma');
if (!az) {
  const gor = new IntersectionObserver((k) => { for (const x of k) if (x.isIntersecting) { x.target.classList.add('gor'); gor.unobserve(x.target); } }, { rootMargin: '99999px 0px -9% 0px', threshold: .04 });
  document.querySelectorAll('.ac, .perde, .cubukfig').forEach((e) => gor.observe(e));
  const yakin = new IntersectionObserver((k) => { for (const x of k) x.isIntersecting ? gecen.add(x.target) : gecen.delete(x.target); iste(); }, { rootMargin: '12% 0px' });
  document.querySelectorAll('.perde, .genis, [data-v]').forEach((e) => yakin.observe(e));
}
let bekle = false;
const olc = () => {
  bekle = false; kafaTazele();
  for (const el of izlenen) {
    const r = el.getBoundingClientRect(), boy = r.height - innerHeight;
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    const p = Math.min(1, Math.max(0, boy > 0 ? -r.top / boy : 1));
    el.style.setProperty('--p', p.toFixed(4));
    el.dispatchEvent(new CustomEvent('ilerleme', { detail: p }));
  }
  for (const el of gecen) {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--v', Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(4));
  }
  if (kahraman && !az && scrollY < innerHeight * 1.2) kahraman.style.setProperty('--k', Math.min(1, Math.max(0, scrollY / innerHeight)).toFixed(4));
  if (okuma) okuma.style.scale = `${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)} 1`;
};
const iste = () => { if (!bekle) { bekle = true; requestAnimationFrame(olc); } };
addEventListener('scroll', iste, { passive: true });
addEventListener('resize', iste, { passive: true });
requestAnimationFrame(olc);
document.documentElement.dataset.hazir = '1';

// Açık/koyu tema
const kok = document.documentElement, temaD = document.querySelector('[data-tema-dugme]');
const temaYaz = (t) => {
  kok.dataset.tema = t;
  document.querySelector('meta[name=theme-color]').content = t === 'acik' ? '#f4f3ef' : '#08090c';
  temaD?.setAttribute('aria-label', t === 'acik' ? 'Koyu temaya geç' : 'Açık temaya geç');
};
temaYaz(kok.dataset.tema);
temaD?.addEventListener('click', () => {
  const t = kok.dataset.tema === 'acik' ? 'koyu' : 'acik';
  try { localStorage.setItem('tema', t); } catch { /* gizli pencerede saklanmaz */ }
  if (az || !document.startViewTransition) return temaYaz(t);
  const r = temaD.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  kok.style.setProperty('--tx', x + 'px'); kok.style.setProperty('--ty', y + 'px');
  kok.style.setProperty('--tr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
  kok.classList.add('temagecis');
  document.startViewTransition(() => temaYaz(t)).finished.finally(() => kok.classList.remove('temagecis'));
});
matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  try { if (localStorage.getItem('tema')) return; } catch { /* seçim yok sayılır */ }
  temaYaz(e.matches ? 'acik' : 'koyu');
});

// Açılır menü
const ac = document.querySelector('.acilir > button');
if (ac) {
  const kap = ac.parentElement; let t;
  const ayar = (v) => { clearTimeout(t); ac.setAttribute('aria-expanded', String(v)); };
  let fareAcan = false;
  ac.addEventListener('click', () => { if (fareAcan) return; ayar(ac.getAttribute('aria-expanded') !== 'true'); });
  if (ince) {
    kap.addEventListener('pointerenter', () => { fareAcan = true; ayar(true); });
    kap.addEventListener('pointerleave', () => { fareAcan = false; t = setTimeout(() => ayar(false), 160); });
  }
  kap.addEventListener('focusout', (e) => { if (!kap.contains(e.relatedTarget)) ayar(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && ac.getAttribute('aria-expanded') === 'true') { ayar(false); ac.focus(); } });
  document.addEventListener('click', (e) => { if (!kap.contains(e.target)) ayar(false); });
}

// Telefon menüsü
const menu = document.getElementById('menu');
document.getElementById('menu-ac')?.addEventListener('click', () => { menu.showModal(); document.documentElement.style.overflow = 'hidden'; });
document.getElementById('menu-kapat')?.addEventListener('click', () => menu.close());
menu?.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
menu?.addEventListener('click', (e) => { if (e.target.closest('a')) menu.close(); });

// Mıknatıslı düğmeler ve footer meşalesi
if (ince && !az) {
  for (const b of document.querySelectorAll('[data-miknatis]')) {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px');
      b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .32).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  }
}
const mesale = document.querySelector('[data-mesale]');
if (mesale) {
  if (ince) {
    mesale.parentElement.addEventListener('pointermove', (e) => {
      const r = mesale.getBoundingClientRect();
      mesale.style.setProperty('--x', e.clientX - r.left + 'px'); mesale.style.setProperty('--y', e.clientY - r.top + 'px');
      mesale.style.setProperty('--g', e.clientY > r.top - 220 ? '1' : '0');
    });
    mesale.parentElement.addEventListener('pointerleave', () => mesale.style.setProperty('--g', '0'));
  } else mesale.style.setProperty('--g', '.9');
}

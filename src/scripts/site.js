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
};
const iste = () => { if (!bekle) { bekle = true; requestAnimationFrame(olc); } };
addEventListener('scroll', iste, { passive: true });
addEventListener('resize', iste, { passive: true });
requestAnimationFrame(olc);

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

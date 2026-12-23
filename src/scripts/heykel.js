// Heykelin yüzey haritasıyla gerçek zamanlı ışıklandırılması. Fare meşaleyi taşır, dokunmatikte meşale kendi dolaşır.
const kap = document.querySelector('[data-heykel]');
const tuval = kap?.querySelector('canvas');
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ince = matchMedia('(hover: hover) and (pointer: fine)').matches;
const gl = !az && tuval && tuval.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });

const V = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const F = `precision mediump float;varying vec2 v;uniform sampler2D r,n;uniform vec3 l;uniform float o,g,c,s,m;
void main(){
  vec4 a=texture2D(r,v);if(a.a<.004){gl_FragColor=vec4(0.);return;}
  vec3 k=texture2D(n,v).xyz*2.-1.;k=normalize(vec3(k.xy*1.25,k.z));
  vec3 p=vec3(v.x*o,v.y,k.z*.05);vec3 d=l-p;float u=length(d);d/=u;
  float z=1./(1.+u*u*7.5);
  float y=max(dot(k,d),0.);
  vec3 h=normalize(d+vec3(0.,0.,1.));float w=pow(max(dot(k,h),0.),34.);
  vec3 t=pow(a.rgb,vec3(1.35));
  float ust=max(dot(k,normalize(vec3(-.45,.75,.5))),0.);
  float ken=pow(1.-max(k.z,0.),2.4);
  vec3 q=t*(vec3(.055,.064,.088)+vec3(.15,.17,.215)*ust);
  q+=t*vec3(1.,.735,.29)*y*z*3.1*g;
  q+=vec3(1.,.82,.45)*w*z*.42*g;
  q+=vec3(.32,.4,.55)*ken*.17*max(k.x*.6+.55,0.);
  q+=t*vec3(.86,.92,1.)*max(dot(k,normalize(vec3(.7,.55,.42))),0.)*c*1.5;
  float alt=smoothstep(0.,.24,v.y);
  q=q/(1.+q*.22);
  // Açık tema: gün ışığında beyaz mermer
  vec3 gun=a.rgb*(.7+.42*ust)+a.rgb*vec3(1.,.9,.68)*y*z*.95*g+vec3(1.,.93,.75)*w*z*.2*g;
  q=mix(q,gun,m);
  gl_FragColor=vec4(q*a.a*alt*s,a.a*alt);
}`;
const TV = 'attribute vec4 a;uniform vec3 l;uniform float o,t,b;varying float w;void main(){vec2 p=vec2(fract(a.x+sin(t*.05*a.w+a.z*6.3)*.035),fract(a.y+t*.012*a.w));float d=distance(vec2(p.x*o,p.y),l.xy);w=(.75/(1.+d*d*26.))*(.45+.55*sin(t*.9*a.w+a.z*40.));gl_Position=vec4(p*2.-1.,0.,1.);gl_PointSize=(1.2+a.z*2.6)*b;}';
const TF = 'precision mediump float;varying float w;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.0,d)*w;gl_FragColor=vec4(vec3(1.,.8,.4)*k,0.);}';

const program = (v, f) => {
  const p = gl.createProgram();
  for (const [t, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p;
};
const resim = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = no; i.src = u; });
const doku = (i, birim) => {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + birim); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
  for (const [k, d] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, d);
};

async function baslat() {
  const oran = 1106 / 1370, b = Math.min(devicePixelRatio || 1, 1.75);
  const kutu = tuval.getBoundingClientRect(), gen = kutu.width * b > 700 ? 1106 : 664;
  const [ri, ni] = await Promise.all([resim(`/doku/heykel-${gen}.webp`), resim(`/doku/heykel-n-${gen}.webp`)]);
  const p = program(V, F), tp = program(TV, TF);
  const dort = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dort); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const N = 90, toz = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, toz); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N * 4 }, (_, i) => (i % 4 === 3 ? .5 + Math.random() : Math.random())), gl.STATIC_DRAW);
  doku(ri, 0); doku(ni, 1);
  const U = (q, ...k) => Object.fromEntries(k.map((x) => [x, gl.getUniformLocation(q, x)]));
  const u = U(p, 'r', 'n', 'l', 'o', 'g', 'c', 's', 'm'), tu = U(tp, 'l', 'o', 't', 'b');
  const boyla = () => { const r = tuval.getBoundingClientRect(); const w = Math.round(Math.min(r.width * b, 1106)), h = Math.round(w / oran); if (tuval.width !== w) { tuval.width = w; tuval.height = h; } gl.viewport(0, 0, w, h); };
  boyla(); addEventListener('resize', boyla, { passive: true });

  // Meşale konumu: x 0-oran, y 0-1 (alttan)
  let hx = .12, hy = .8, x = -.3, y = .95, fare = false, sonFare = 0, gor = true, simsek = 0, acik = document.documentElement.dataset.tema === 'acik' ? 1 : 0;
  if (ince) document.querySelector('.kahraman').addEventListener('pointermove', (e) => {
    const r = tuval.getBoundingClientRect(); hx = Math.max(-.25, Math.min(oran + .25, (e.clientX - r.left) / r.width * oran)); hy = 1 - (e.clientY - r.top) / r.height; fare = true; sonFare = performance.now();
  }, { passive: true });
  // Dokunmatikte meşale parmağın değdiği yere gider
  else kap.addEventListener('pointerdown', (e) => {
    const r = tuval.getBoundingClientRect(); hx = (e.clientX - r.left) / r.width * oran; hy = 1 - (e.clientY - r.top) / r.height; fare = true; sonFare = performance.now() - 3500;
  }, { passive: true });
  new IntersectionObserver(([e]) => { gor = e.isIntersecting; if (gor) requestAnimationFrame(ciz); }, { rootMargin: '80px' }).observe(tuval);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && gor) requestAnimationFrame(ciz); });
  tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gor = false; kap.classList.remove('canli'); });

  const t0 = performance.now(); let onceki = 0, istendi = false;
  function ciz(ms) {
    if (!gor || document.hidden) { istendi = false; return; }
    if (ms === onceki) return; onceki = ms;
    const t = (ms - t0) / 1000;
    if (fare && ms - sonFare > 6000) fare = false;
    if (!fare) { hx = oran * (.5 + .46 * Math.sin(t * .42 - 1.5)); hy = .66 + .2 * Math.sin(t * .63 + .8); }
    x += (hx - x) * .07; y += (hy - y) * .07;
    // Açılışta tek, yumuşak bir şimşek ışığı
    const q = t - .35; simsek = q > 0 && q < 1.6 ? Math.exp(-q * 4.2) * Math.min(1, q * 14) : 0;
    const kor = 1 + Math.sin(t * 9.1) * .025 + Math.sin(t * 5.3) * .03, giris = Math.min(1, Math.max(0, t / 1.4));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, dort); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(u.r, 0); gl.uniform1i(u.n, 1); gl.uniform3f(u.l, x, y, .3); gl.uniform1f(u.o, oran); gl.uniform1f(u.g, kor * giris); gl.uniform1f(u.c, simsek); gl.uniform1f(u.s, 1);
    acik += ((document.documentElement.dataset.tema === 'acik' ? 1 : 0) - acik) * .12; gl.uniform1f(u.m, acik);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (acik < .5) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(tp); gl.bindBuffer(gl.ARRAY_BUFFER, toz); const ta = gl.getAttribLocation(tp, 'a'); gl.enableVertexAttribArray(ta); gl.vertexAttribPointer(ta, 4, gl.FLOAT, false, 0, 0);
    gl.uniform3f(tu.l, x, y, .3); gl.uniform1f(tu.o, oran); gl.uniform1f(tu.t, t); gl.uniform1f(tu.b, b);
    gl.drawArrays(gl.POINTS, 0, N);
    }
    if (!kap.classList.contains('canli')) kap.classList.add('canli');
    requestAnimationFrame(ciz);
  }
  requestAnimationFrame(ciz);
}
if (gl) baslat().catch((e) => console.warn('Heykel ışığı açılamadı, sabit görsel kullanılıyor.', e));

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── الفيديو: صامت حين يظهر، وبالصوت حين تطلبه، وواحد فقط له صوت ── */
const vids = $$('video'), seen = new Set(), btn = v => $(`.sound[data-for="${v.id}"]`);
const play = v => v.play().catch(() => {});
function voice(v, on) {
  if (on) { vids.forEach(o => o !== v && voice(o, false)); v.currentTime = 0; }
  v.muted = !on; btn(v).setAttribute('aria-pressed', on);
  if (on) play(v);
}
$$('.sound').forEach(b => b.addEventListener('click', () => { const v = document.getElementById(b.dataset.for); voice(v, v.muted); }));
const watch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  if (on) { seen.add(v); if (!calm || !v.muted) play(v); } else { seen.delete(v); if (!v.muted) voice(v, false); v.pause(); }
}), { threshold: .15 });
vids.forEach(v => watch.observe(v));
document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach(v => v.pause()); else seen.forEach(v => (!calm || !v.muted) && play(v)); });

/* ── ظهور البطاقات ── */
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }));
$$('.card, .end').forEach(e => rise.observe(e));

/* ── شبكة النقاط: تكبر على شكل سدو حين تمرّ عليها الموجة أو المؤشر ── */
const cv = $('#dots'), g = cv.getContext('2d'), GAP = 14, MARK = 12;
let W = 0, H = 0, text = [], ink = '', near = null, on = true, last = 0;
const sadu = (c, r) => {                                       // مثلثات ومعيّنات متكررة، من صفر إلى واحد
  const y = ((r % 24) + 24) % 24, x = Math.abs((((c % MARK) + MARK) % MARK) - MARK / 2);
  if (y === 0 || y === 14) return 1;
  if (y > 1 && y < 8) return x <= y - 2 ? 1 : 0;
  if (y > 7 && y < 13) return x <= 12 - y ? 1 : 0;
  return 0;
};
function size() {
  const d = Math.min(devicePixelRatio, 2), b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  ink = getComputedStyle(cv).color;
  text = $$('.intro p > .t').flatMap(e => [...e.getClientRects()]).map(r => [r.left - b.left - 16, r.top - b.top - 6, r.right - b.left + 16, r.bottom - b.top + 8]); draw(3);   // لا نقاط خلف النص الصغير
}
function draw(t) {
  g.clearRect(0, 0, W, H); g.fillStyle = ink; g.beginPath();
  const x0 = W / 2 % GAP, wave = (t * 130) % (W + 1100) - 350;   // موجة تعبر من اليمين إلى اليسار
  for (let j = 0, y = GAP / 2; y < H; y += GAP, j++) for (let i = 0, x = x0; x < W; x += GAP, i++) {
    if (text.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3])) continue;
    const a = (W - x) - wave + (y - H / 2) * .35, p = near ? Math.hypot(x - near.x, y - near.y) : 1e4;
    const lift = Math.max(Math.exp(-a * a / 42000), Math.exp(-p * p / 16000)), r = .9 + (sadu(i, j) ? 2.7 : 0) * lift;
    g.moveTo(x + r, y); g.arc(x, y, r, 0, 7);
  }
  g.fill();
}
size(); addEventListener('resize', size); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', size);
if (!calm) {
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(cv);
  if (matchMedia('(hover:hover)').matches) { const h = $('.hero'); h.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); near = { x: e.clientX - b.left, y: e.clientY - b.top }; }, { passive: true }); h.addEventListener('pointerleave', () => { near = null; }); }
  requestAnimationFrame(function loop(n) { if (on && !document.hidden && n - last > 30) { last = n; draw(n / 1000 + 2); } requestAnimationFrame(loop); });
}

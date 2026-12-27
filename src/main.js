import { startNow } from './now.js';
import { startSeason } from './season.js';
import { startInstall } from './install.js';
import { startChat } from './chat.js';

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
$$('.card').forEach(e => rise.observe(e));

/* ── ضوء البداية: صورة مصغّرة من الشيلة تكبّرها الصفحة وتموّهها، فتتغيّر الألوان معها ── */
const glow = $('#glow'), g = glow.getContext('2d'), shela = $('#v-shela'), still = new Image();
const paint = src => { try { g.drawImage(src, 0, 0, 24, 24); } catch { /* الإطار لم يجهز بعد */ } };
still.onload = () => paint(still); still.src = shela.poster;
setInterval(() => { if (!document.hidden && !shela.paused && shela.readyState > 1) { g.globalAlpha = .12; paint(shela); g.globalAlpha = 1; } }, 80);

startNow(); startSeason(); startChat(calm); startInstall();

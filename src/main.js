import { startNow } from './now.js';
import { startSeason } from './season.js';
import { startFire } from './fire.js';
import { startCoffee } from './coffee.js';
import { startInstall } from './install.js';
import { startChat } from './chat.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── الفيديو: صامت حين يظهر، وبالصوت حين تطلبه، وواحد فقط له صوت ── */
const vids = $$('.film video'), seen = new Set(), btn = v => $(`.sound[data-for="${v.id}"]`);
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

startFire(calm); startCoffee(() => vids.forEach(v => v.muted || voice(v, false)));
startNow(); startSeason(); startChat(calm); startInstall();

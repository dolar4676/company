import { SITES, COUNT } from './sites.js';
import { WAW } from './waw.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const B = import.meta.env.BASE_URL;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
$$('[data-waw]').forEach(p => p.setAttribute('d', WAW));

/* ── الجملة والأقسام ── */
const waw = '<svg class="w" viewBox="54 -513 550 774" aria-hidden="true"><path transform="scale(1 -1)" d="' + WAW + '"/></svg>';
$('#line').innerHTML = SITES.map((s, i) => `<span class="nb">${i ? `<span class="vh">و</span>${waw}` : ''}<a href="${s.url}" style="--c:${s.color}">${s.word}</a></span>`).join(' ') + '.';
$('#count').textContent = COUNT;

const img = (id, k, w, h, alt = '') => `<img src="${B}shots/${id}-${k}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
const desk = s => `<span class="slab desk">${img(s.id, 'd', 1440, 900, `واجهة ${s.title}`)}</span>`, phone = s => `<span class="slab phone">${img(s.id, 'm', 620, 1342)}</span>`;
const film = s => `<div class="film ${s.kind}"><video id="v-${s.id}" src="${B}${s.video.src}" poster="${B}${s.video.poster}" muted loop playsinline preload="none" aria-label="${s.video.name}"></video>
  <button class="sound chip" type="button" data-for="v-${s.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="wave" d="M15 8.800a4.500 4.500 0 0 1 0 6.400M17.500 6.200a8.200 8.200 0 0 1 0 11.600"/></svg><span>شاهده بالصوت</span></button></div>`;
const link = (s, inner, c = '') => `<a class="rig ${c}" href="${s.url}" tabindex="-1" aria-hidden="true">${inner}</a>`;
const ART = {
  reel: s => link(s, desk(s), 'back') + film(s),
  cinema: s => film(s) + link(s, phone(s), 'side'),
  screens: s => link(s, desk(s) + phone(s)),
  quiet: s => link(s, phone(s)),
  book: s => link(s, `<span class="book"><i></i><b></b><img src="${B}shots/fahad-cover.webp" width="520" height="739" alt="غلاف كتاب التطوير الأنقى والأرقى" loading="lazy"></span>` + phone(s)),
  words: () => '',
  wide: s => link(s, `<span class="slab pano">${img(s.id, 'd', 1600, 900, 'لقطة من لعبة سيارة خالد')}</span>`),
};
$('#sites').innerHTML = SITES.map((s, i) => `<section class="site ${s.kind}" id="${s.id}" style="--c:${s.color}" data-c="${s.color}">
  <div class="tx">${i ? waw : ''}<h2>${i ? '<span class="vh">و</span>' : ''}<a href="${s.url}">${s.title}</a></h2><p>${s.text}</p>
  <a class="btn go" href="${s.url}" aria-label="${s.go}: ${s.title}">${s.go}</a><bdi class="url" dir="ltr">${new URL(s.url).host}</bdi></div>
  <div class="art">${ART[s.kind](s)}</div></section>`).join('');

/* ── الفيديو: صامت حين يظهر، وبالصوت حين تطلبه، وواحد فقط له صوت ── */
const vids = $$('video'), shela = $('#v-shela'), seen = new Set();
const btns = v => $$(`.sound[data-for="${v.id}"]`);
const TXT = new Map($$('.sound').map(b => [b, $('span', b).textContent]));
function voice(v, on) {
  if (on) { vids.forEach(o => o !== v && voice(o, false)); v.currentTime = 0; }
  v.muted = !on; btns(v).forEach(b => { b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'اكتم الصوت' : TXT.get(b); });
  if (on) { v.play().catch(() => {}); }
}
$$('.sound').forEach(b => b.addEventListener('click', () => { const v = document.getElementById(b.dataset.for); voice(v, v.muted); }));
const watch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  if (on) { seen.add(v); if (!calm || !v.muted) v.play().catch(() => {}); } else { seen.delete(v); if (!v.muted) voice(v, false); v.pause(); }
}), { threshold: .15 });
vids.forEach(v => v !== shela && watch.observe(v));
document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach(v => v.pause()); else seen.forEach(v => (!calm || !v.muted) && v.play().catch(() => {})); });

/* ── ظهور الأقسام ولون الأفق ── */
const inView = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { rootMargin: '0px 0px -18% 0px' });
$$('.site, .jumla, .end').forEach(e => inView.observe(e));
const sections = $$('.site'), rigs = $$('.rig, .film');

/* ── المشهد ── */
const canvas = $('#sky'), gate = $('.gate'), pin = $('.pin'), stage = $('#shela'), hero = $('.hero');
let scene = null;
const flat = () => { root.classList.add('flat'); scene = null; };
if (calm) root.classList.add('calm');
const start = import('./scene.js').then(m => { scene = m.createScene(canvas, shela, `${B}media/shela.jpg`); root.classList.add('ready'); layout(); scene.snap(); scene.frame(calm ? 6 : .016); if (calm) setTimeout(() => { dirty = true; }, 900); if (new URLSearchParams(location.search).has('t')) window.__scene = scene; }).catch(e => { console.warn('المشهد الثلاثي غير متاح:', e.message); flat(); layout(); });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); });

let gateLen = 1, tops = [], dirty = true, vh = innerHeight;
function layout() { vh = pin.offsetHeight; gateLen = Math.max(1, gate.offsetHeight - vh); tops = sections.map(s => s.getBoundingClientRect().top + scrollY); scene?.resize(); dirty = true; }
new ResizeObserver(layout).observe(document.body); addEventListener('resize', layout);
addEventListener('scroll', () => { dirty = true; }, { passive: true });
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => scene?.mouse(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), { passive: true });

const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
let past = false, cur = '';
function onScroll() {
  const y = scrollY, stacked = root.classList.contains('calm') || root.classList.contains('flat');
  const p = stacked ? 0 : y / gateLen, zoom = ramp(p, 0, .74), show = stacked ? 1 : ramp(p, .66, .80);
  if (!stacked) {
    hero.style.opacity = 1 - ramp(p, .04, .22); hero.style.visibility = p > .24 ? 'hidden' : ''; hero.style.transform = `translateY(${-ramp(p, 0, .25) * 60}px)`;
    stage.style.opacity = show; stage.style.visibility = show ? 'visible' : 'hidden';
  }
  const end = gate.offsetHeight, on = stacked ? y > stage.offsetTop - vh * .8 && y < stage.offsetTop + vh * .8 : y < end - vh * .15;
  if (on !== seen.has(shela)) { if (on) { seen.add(shela); if (!calm) shela.play().catch(() => {}); } else { seen.delete(shela); if (!shela.muted) voice(shela, false); shela.pause(); } }
  past = stacked ? y > vh * .6 : p >= .82;
  if (scene) { scene.gate = zoom; scene.deep = past ? .001 + Math.max(0, (y - end) / vh + 1) : 0; }
  let c = '#d0602f'; tops.forEach((t, i) => { if (y + vh * .6 > t) c = sections[i].dataset.c; }); if (c !== cur) { cur = c; scene?.glow(c); }
  if (!calm) rigs.forEach(r => { const b = r.getBoundingClientRect(); if (b.bottom > -80 && b.top < vh + 80) r.style.setProperty('--t', Math.max(-1, Math.min(1, (b.top + b.height / 2 - vh / 2) / vh)).toFixed(3)); });
  root.classList.toggle('moved', y > 40);
}
let last = 0, busy = true;
function loop(now) {
  if (dirty) { dirty = false; onScroll(); busy = true; }
  const dt = (now - last) / 1000, slow = past ? 1 / 32 : 0;                    // خلف المحتوى تكفي ثلاثون صورة في الثانية
  if (scene && !document.hidden && dt >= slow - .002 && !(calm && !busy)) { last = now; scene.pace(dt); scene.frame(Math.min(dt, .05)); busy = false; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ── العبور من عين الواو ── */
function travel(to, ms) {
  if (calm || root.classList.contains('flat')) { scrollTo(0, to); return; }
  const from = scrollY, t0 = performance.now(); let stop = false; const halt = () => { stop = true; };
  ['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, halt, { once: true, passive: true }));
  (function step(n) { if (stop) return; const k = Math.min(1, Math.max(0, (n - t0) / ms)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo(0, from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
}
$('#playShela').addEventListener('click', () => { voice(shela, true); const st = root.classList.contains('calm') || root.classList.contains('flat'); travel(st ? stage.getBoundingClientRect().top + scrollY : gateLen * .9, 3200); });
$$('a[href="#jumla"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const j = $('#jumla'); travel(j.getBoundingClientRect().top + scrollY, scrollY < gateLen * .5 ? 3800 : 900); j.focus({ preventScroll: true }); }));
$('.mark').addEventListener('click', e => { e.preventDefault(); travel(0, 1100); });

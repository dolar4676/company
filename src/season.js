// رمضان والإمساكية والمواعيد القريبة والقبلة: كلها تُحسب في الجهاز، والتواريخ حسب تقويم أم القرى.
import { SunnahTimes } from 'adhan';
import { PLACE, DAYS, MONTHS, SOLAR, WINDS } from './laseeb.js';
import { times, clock, left, write, date, ar } from './now.js';

const $ = s => document.querySelector(s), DAY = 864e5;
export const days = n => n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : `${ar(n)} ${n % 100 > 2 && n % 100 < 11 ? 'أيام' : n % 100 > 10 ? 'يومًا' : 'يوم'}`;
const inDays = n => n === 0 ? 'اليوم' : n === 1 ? 'غدًا' : n === 2 ? 'بعد يومين' : 'بعد ' + days(n);
const solar = d => `${DAYS[d.week]} ${ar(d.day)} ${SOLAR[d.month - 1]}`;

/* تقويم ٤٠٠ يوم قادمة، يُحسب مرة كل يوم */
let year, key;
function ahead(now) {
  const g = date(now), k = `${g.year}/${g.month}/${g.day}`;
  if (k !== key) { key = k; const noon = Date.UTC(g.year, g.month - 1, g.day, 9); year = Array.from({ length: 400 }, (_, i) => { const at = new Date(noon + i * DAY); return { at, ...date(at), h: date(at, true) }; }); }
  return year;
}
const find = f => year.findIndex(f), on = (m, d) => find(x => x.h.month === m && x.h.day === d);

export function ramadan(now) {
  const all = ahead(now), h = all[0].h, t = times(now);
  if (h.month === 9) {
    const eve = now >= t.maghrib, last = all[1].h.month !== 9, day = eve && !last ? times(all[1].at) : t;
    const base = { title: `اليوم ${ar(h.day)} رمضان`, suhoor: day.fajr, iftar: day.maghrib, from: 1 - h.day };
    if (now < t.fajr) return { ...base, big: 'السحور', label: 'ينتهي ' + left(t.fajr - now) };
    if (!eve) return { ...base, big: 'الإفطار', label: left(t.maghrib - now) };
    return last ? { title: 'آخر ليلة من رمضان', label: 'غدًا عيد الفطر', big: 'تقبّل الله منكم' } : { ...base, big: 'السحور', label: 'ينتهي ' + left(day.fajr - now) };
  }
  if (h.month === 10 && h.day < 4) return { title: 'عيد الفطر', label: 'تقبّل الله منكم', big: 'عيدكم مبارك' };
  const from = on(9, 1), first = all[from]; if (from > 100) return null;
  const f = times(first.at); return { title: 'باقي على رمضان', big: days(from), label: `يبدأ ${solar(first)}`, suhoor: f.fajr, iftar: f.maghrib, from };
}
export function soon(now) {
  ahead(now); const t = times(now), eve = now < t.fajr ? times(new Date(+now - DAY)) : t;
  const list = [['الأيام البيض', find(x => x.h.day > 12 && x.h.day < 16 && x.h.month !== 9 && x.h.month !== 12)], ['عيد الفطر', on(10, 1)], ['يوم عرفة', on(12, 9)], ['عيد الأضحى', on(12, 10)], ['عاشوراء', on(1, 10)],
    ['يوم التأسيس', find(x => x.month === 2 && x.day === 22)], ['اليوم الوطني', find(x => x.month === 9 && x.day === 23)], ...(ramadan(now) ? [] : [['رمضان', on(9, 1)]])];
  return [['الثلث الأخير من الليل', clock(new SunnahTimes(eve).lastThirdOfTheNight)], ...list.filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([n, d]) => [n, inDays(d)])];
}
export function bearing({ lat, lon } = PLACE) {
  const r = Math.PI / 180, a = lat * r, b = 21.4225 * r, d = (39.8262 - lon) * r;
  return (Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)) / r + 360) % 360;
}
/** للّسيباوي: سطر عن رمضان والقبلة. */
export function seasonText(now) {
  const r = ramadan(now), q = bearing();
  return `${r ? `رمضان: ${r.from > 0 ? `${r.title} ${r.big}، ${r.label}` : `${r.title}، ${r.big} ${r.label}`}${r.suhoor ? `، نهاية السحور ${clock(r.suhoor)} فجرًا والإفطار ${clock(r.iftar)} مساءً` : ''} (حسب تقويم أم القرى).` : ''} القبلة من اللسيب ${ar(Math.round(q))} درجة من الشمال (${WINDS[Math.round(q / 45) % 8]}). وفي الصفحة بوصلة للقبلة وإمساكية رمضان.`;
}

function fillImsak(from) {
  const box = $('#imsak'), g = date(new Date()), noon = Date.UTC(g.year, g.month - 1, g.day, 9), rows = [];
  for (let i = from; i < from + 30; i++) { const at = new Date(noon + i * DAY), h = date(at, true); if (h.month === 9) rows.push({ i, h, week: date(at).week, t: times(at) }); }
  box.replaceChildren(...['العشر الأولى', 'العشر الوسطى', 'العشر الأواخر'].map((name, k) => {
    const T = document.createElement('table'), cap = T.createCaption(), head = T.createTHead().insertRow(), body = T.createTBody(); write(cap, name);
    for (const w of ['رمضان', 'اليوم', 'السحور', 'الإفطار']) { const th = document.createElement('th'); th.scope = 'col'; write(th, w); head.append(th); }
    for (const x of rows.slice(k * 10, k * 10 + 10)) { const tr = body.insertRow(); if (x.i === 0) tr.className = 'today'; for (const w of [ar(x.h.day), DAYS[x.week], clock(x.t.fajr), clock(x.t.maghrib)]) write(tr.insertCell(), w); }
    return T;
  }));
}

export function startSeason() {
  const card = $('#ramadan'), go = $('#imsak-go'), panel = $('#imsak'), list = $('#soon');
  let from, filled;
  const draw = () => {
    if (document.hidden) return;
    const now = new Date(), r = ramadan(now); card.hidden = !r;
    if (r) { write($('#r-title'), r.title); write($('#r-big'), r.big); write($('#r-label'), r.label); $('#r-times').hidden = go.hidden = !r.suhoor; if (r.suhoor) { const first = r.from > 0; write($('#r-s'), first ? 'سحور أول يوم' : 'ينتهي السحور'); write($('#r-i'), first ? 'إفطار أول يوم' : 'الإفطار'); write($('#r-suhoor'), clock(r.suhoor)); write($('#r-iftar'), clock(r.iftar)); } from = r.from; }
    if (!r?.suhoor) { panel.hidden = true; go.setAttribute('aria-expanded', false); }
    else if (!panel.hidden && filled !== key) { fillImsak(from); filled = key; }
    soon(now).forEach(([n, v], i) => { const li = list.children[i] ?? list.appendChild(document.createElement('li')); if (!li.firstChild) li.append(document.createElement('span'), document.createElement('b')); write(li.firstChild, n); write(li.lastChild, v); });
  };
  go.addEventListener('click', () => { const open = panel.hidden; if (open && filled !== key) { fillImsak(from); filled = key; } panel.hidden = !open; go.setAttribute('aria-expanded', open); });
  draw(); setInterval(draw, 15000); document.addEventListener('visibilitychange', draw);
  compass();
}

function compass() {
  const dial = $('#dial'), needle = $('#needle'), say = $('#q-say'), sub = $('#q-sub'), go = $('#q-go');
  let q = bearing(), turn = 0, live = false, seen = 0, dead = false;
  const still = () => { needle.style.transform = `rotate(${q}deg)`; write(say, WINDS[Math.round(q / 45) % 8]); write(sub, `${ar(Math.round(q))}° من الشمال`); };
  still(); go.hidden = !matchMedia('(pointer: coarse)').matches || !('DeviceOrientationEvent' in window);
  const move = e => {
    const raw = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null); if (raw === null || Number.isNaN(raw)) return;
    const head = raw + (screen.orientation?.angle ?? 0), off = ((q - head) % 360 + 540) % 360 - 180; // سالب: القبلة يسارك
    turn += ((-head - turn) % 360 + 540) % 360 - 180; dial.style.transform = `rotate(${turn}deg)`;
    const now = performance.now(); if (live && now - seen < 150) return; seen = now;
    if (!live) { live = true; go.hidden = true; }
    const ok = Math.abs(off) < 6; if (ok && !dial.parentElement.classList.contains('ok')) navigator.vibrate?.(40);
    dial.parentElement.classList.toggle('ok', ok); write(say, ok ? 'هذه القبلة' : off < 0 ? 'لف يسار' : 'لف يمين');
  };
  go.addEventListener('click', async () => {
    try { if (await DeviceOrientationEvent.requestPermission?.() === 'denied') return write(sub, 'البوصلة غير مسموحة'); } catch { return write(sub, 'البوصلة غير مسموحة'); }
    write(sub, 'محسوبة من اللسيب');
    addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', move);
    setTimeout(() => { if (!live) { dead = true; still(); write(sub, 'جهازك بلا بوصلة'); go.hidden = true; } }, 3000);
    navigator.geolocation?.getCurrentPosition(({ coords: c }) => { q = bearing({ lat: c.latitude, lon: c.longitude }); needle.style.transform = `rotate(${q}deg)`; if (!dead) write(sub, 'محسوبة من موقعك'); }, () => {}, { maximumAge: 6e5, timeout: 15000 });
  });
}

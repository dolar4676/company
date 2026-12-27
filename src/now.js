// «اللسيب الآن»: الصلاة والتاريخ يُحسبان في الجهاز نفسه، والطقس وحده يأتي من الإنترنت.
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';
import { PLACE, PRAYERS, DAYS, MONTHS, sky } from './laseeb.js';

const $ = s => document.querySelector(s);
export const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const maker = c => new Intl.DateTimeFormat('en-u-nu-latn' + c, { timeZone: PLACE.zone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
const forms = [maker(''), maker('-ca-islamic-umalqura')];
/** التاريخ والساعة بتوقيت اللسيب، ميلاديًا أو هجريًا. */
export function date(d, hijri = false) { const p = Object.fromEntries(forms[+hijri].formatToParts(d).map(p => [p.type, parseInt(p.value)])); if (!hijri) p.week = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); return p; }

/** أوقات اليوم الذي تقع فيه اللحظة d بتوقيت اللسيب، بطريقة أم القرى. */
export function times(d) {
  const g = date(d), way = CalculationMethod.UmmAlQura();
  if (date(d, true).month === 9) way.adjustments.isha = 30; // العشاء في رمضان بعد المغرب بساعتين
  return new PrayerTimes(new Coordinates(PLACE.lat, PLACE.lon), new Date(g.year, g.month - 1, g.day), way);
}
export const clock = d => { const p = date(d); return ar(`${p.hour % 12 || 12}:${String(p.minute).padStart(2, '0')}`); };
export function hijri(d) { const h = date(d, true), g = date(d); return `${DAYS[g.week]} ${ar(h.day)} ${MONTHS[h.month - 1]} ${ar(h.year)} هـ`; }
export function left(ms) {
  const all = Math.ceil(ms / 60000), h = Math.floor(all / 60), m = all % 60;
  const H = h === 0 ? '' : h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h < 11 ? `${ar(h)} ساعات` : `${ar(h)} ساعة`;
  const M = m === 0 ? '' : m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m < 11 ? `${ar(m)} دقائق` : `${ar(m)} دقيقة`;
  return all < 1 ? 'بعد أقل من دقيقة' : `بعد ${H}${H && M ? ' و' : ''}${M}`;
}

/* يكتب نصًا متغيّرًا بأشكال خط ثمانية المخزّنة في الصفحة */
const ink = document.getElementById('ink')?.content, cache = {};
const glyph = w => (cache[w] ??= ink?.querySelector(`[data-w="${w}"]`)?.firstElementChild)?.cloneNode(true) ?? document.createTextNode(w);
export function write(el, text) {
  if (el.dataset.text === text) return; el.dataset.text = text;
  const sr = document.createElement('span'), t = document.createElement('span'); sr.className = 'sr'; sr.textContent = text; t.className = 't'; t.ariaHidden = 'true';
  for (const w of text.split(' ')) {
    const s = document.createElement('span'); s.className = 'w';
    for (const [run] of w.matchAll(/[−٠-٩:°]+|[^−٠-٩:°]+/g)) {
      if (/[٠-٩]/.test(run)) { const n = document.createElement('bdi'); n.dir = 'ltr'; n.append(...[...run].map(glyph)); s.append(n); } else s.append(glyph(run));
    }
    t.append(s);
  }
  el.replaceChildren(sr, t);
}

function upcoming(now) {
  const day = times(now), rows = PRAYERS.map(([k]) => day[k]), i = rows.findIndex((d, n) => n !== 1 && d > now);
  return i < 0 ? { rows, i: 0, at: times(new Date(+now + 864e5)).fajr } : { rows, i, at: rows[i] };
}
/** حالة اللسيب الآن نصًا، تُرسل مع كل سؤال: خادم اللسيباوي يحسب المتبقي على الصلاة بتوقيت غير توقيتنا. */
export function live() {
  const now = new Date(), { rows, i, at } = upcoming(now), h = date(now).hour;
  const w = $('#weather').hidden ? '' : ` الطقس: ${$('#sky').dataset.text}، والحرارة ${$('#temp').dataset.text}.`;
  return `الساعة الآن في اللسيب ${clock(now)} ${h < 12 ? 'صباحًا' : 'مساءً'}، ${hijri(now)}. أوقات اليوم: ${PRAYERS.map(([, n], k) => `${n} ${clock(rows[k])}`).join('، ')}. الصلاة القادمة ${PRAYERS[i][1]} ${left(at - now)}.${w}`;
}

export function startNow() {
  const tick = () => {
    const now = new Date(), { rows, i, at } = upcoming(now);
    PRAYERS.forEach(([k], n) => { write($(`#t-${k}`), clock(rows[n])); $(`#t-${k}`).parentElement.classList.toggle('next', n === i); });
    write($('#hijri'), hijri(now)); write($('#next-name'), PRAYERS[i][1]); write($('#next-left'), left(at - now));
  };
  let got = 0;
  const weather = async () => {
    if (Date.now() - got < 18e5) return; got = Date.now();
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PLACE.lat}&longitude=${PLACE.lon}&current=temperature_2m,weather_code,is_day`, { signal: AbortSignal.timeout(12000) });
      const { temperature_2m: c, weather_code: code, is_day } = (await r.json()).current, [label, icon] = sky(code), n = Math.round(c);
      write($('#temp'), (n < 0 ? '−' : '') + ar(Math.abs(n)) + '°'); write($('#sky'), label);
      $('#weather').dataset.icon = icon === 'sun' && !is_day ? 'moon' : icon; $('#weather').hidden = false;
    } catch { $('#weather').hidden = true; got = Date.now() - 15e5; } // لا طقس: تختفي خانته، ونعيد المحاولة بعد خمس دقائق
  };
  const both = () => { if (!document.hidden) { tick(); weather(); } };
  both(); setInterval(both, 15000); document.addEventListener('visibilitychange', both);
}

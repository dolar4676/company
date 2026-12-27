// يبني محتوى الصفحة وقت البناء. كل كلمة تُرسم شكلًا بخط ثمانية من words.json،
// والنص الحقيقي يبقى مخفيًا لقارئ الشاشة ولمحركات البحث.
import { SITES, COUNT, EMAIL } from './sites.js';

export function render(words, missing = () => {}) {
  const one = (w, k) => {
    const g = words[k]?.[w];
    if (!g) { missing(w, k); return `<span class="raw">${w}</span>`; }
    return `<svg viewBox="0 -800 ${g[0]} 1000" style="width:${g[0] / 1000}em"><path d="${g[1]}"/></svg>`;
  };
  // k: ‏b عريض للعناوين، ‏m متوسط لبقية النص
  const t = (s, k = 'm') => `<span class="sr">${s}</span><span class="t" aria-hidden="true">${s.split(' ').map(w => one(w, k)).join('<wbr>')}</span>`;
  const speaker = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15 8.800a4.500 4.500 0 0 1 0 6.400M17.500 6.200a8.200 8.200 0 0 1 0 11.600"/></svg>';
  const playing = '<svg class="ic solid" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z"/></svg>';
  const sound = (id, label, c = '') => `<button class="btn sound ${c}" type="button" data-for="v-${id}" aria-pressed="false"><span class="off">${playing}${t(label)}</span><span class="on">${speaker}${t('اكتم الصوت')}</span></button>`;
  const video = (id, name) => `<video id="v-${id}" src="/media/${id}.mp4" poster="/media/${id}.jpg" muted loop playsinline preload="${id === 'shela' ? 'metadata' : 'none'}" aria-label="${name}"></video>`;
  const img = (src, w, h) => `<img src="/shots/${src}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`;

  const media = s => s.video ? video(s.id, s.video) + sound(s.id, 'شغّله بالصوت', 'glass')
    : s.game ? img('game-d', 1600, 900)
    : s.book ? `<span class="book">${img('fahad-cover', 520, 739)}</span>`
    : `<span class="phone">${img(s.id + '-m', 620, 1342)}</span>`;
  const card = s => `<li class="card${s.wide ? ' wide' : ''}${s.game ? ' game' : ''}${s.video ? ' film' : ''}" id="${s.id}">
  <div class="media" style="--c:${s.color}">${media(s)}</div>
  <div class="body">
    <div class="head"><img class="logo" src="/icons/${s.id}.webp" width="128" height="128" alt=""><h3>${t(s.name, 'b')}</h3></div>
    <p class="what">${t(s.what)}</p>
    <ul class="facts">${s.facts.map(f => `<li>${t(f)}</li>`).join('')}</ul>
    <a class="btn go" href="${s.url}" aria-label="${s.go || 'افتح الموقع'}: ${s.name}">${t(s.go || 'افتح الموقع')}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5.500M11 6l-6 6 6 6"/></svg></a>
  </div></li>`;

  return `<main>
<section class="hero" id="top"><canvas id="glow" width="24" height="24" aria-hidden="true"></canvas>
  <div class="stage"><div class="intro">
    <h1>${t('مجلس فيصل', 'b')}</h1>
    <p class="lead">${t(COUNT + '، كلها في هذه الصفحة.')}</p>
    <p class="sub">${t('انزل تحت، وتلقى لكل موقع بطاقة تعرّفك به.')}</p>
    <a class="down" href="#sites" aria-label="انزل إلى المواقع"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13.500M6 13l6 6 6-6"/></svg></a>
  </div>
  <figure class="shela film">${video('shela', 'فيديو شيلة العمرو')}${sound('shela', 'شغّل الشيلة بالصوت', 'main')}</figure></div>
</section>
<section class="sites" id="sites" tabindex="-1">
  <h2>${t('المواقع', 'b')}</h2>
  <ul class="cards">${SITES.map(card).join('\n')}</ul>
</section>
</main>
<footer class="end">
  <a class="mail" href="mailto:${EMAIL}" aria-label="راسلني على البريد: ${EMAIL}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6 8.500-6"/></svg><bdi dir="ltr">${t(EMAIL)}</bdi></a>
</footer>`;
}

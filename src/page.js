// يبني محتوى الصفحة وقت البناء. كل كلمة تُرسم شكلًا بخط ثمانية من words.json،
// والنص الحقيقي يبقى مخفيًا لقارئ الشاشة ولمحركات البحث.
import { SITES, COUNT, EMAIL } from './sites.js';
import { PRAYERS, INK, ASKS } from './laseeb.js';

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
  const video = (id, name) => `<video id="v-${id}" src="/media/${id}.mp4" poster="/media/${id}.jpg" muted loop playsinline preload="${id === 'shela' ? 'metadata' : 'none'}" aria-label="${name}"${id === 'shela' ? ' width="720" height="1280"' : ''}></video>`;
  const img = (src, w, h) => `<img src="/shots/${src}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`;

  const media = s => s.video ? video(s.id, s.video) + sound(s.id, 'شغّله بالصوت', 'glass')
    : s.game ? img('game-d', 1600, 900)
    : s.book ? `<span class="book">${img('fahad-cover', 520, 739)}</span>`
    : `<span class="phone">${img(s.id + '-m', 620, 1342)}</span>`;
  const card = s => `<li class="card${s.game ? ' game' : ''}${s.video ? ' film' : ''}" id="${s.id}">
  <div class="media" style="--c:${s.color}">${media(s)}</div>
  <div class="body">
    <div class="head"><img class="logo" src="/icons/${s.id}.webp" width="128" height="128" alt=""><h3>${t(s.name, 'b')}</h3></div>
    <p class="what">${t(s.what)}</p>
    <ul class="facts">${s.facts.map(f => `<li>${t(f)}</li>`).join('')}</ul>
    <a class="btn go" href="${s.url}" aria-label="${s.go || 'افتح الموقع'}: ${s.name}">${t(s.go || 'افتح الموقع')}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5.500M11 6l-6 6 6 6"/></svg></a>
  </div></li>`;

  const arrow = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13.500M6 13l6 6 6-6"/></svg>';
  const sun = '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M18.700 5.300l-1.600 1.600M6.900 17.100l-1.600 1.600"/>', cloud = y => `<path d="M7 ${y}h10a4 4 0 0 0 .5-7.960A6 6 0 0 0 6 ${y - 7.6}A3.900 3.900 0 0 0 7 ${y}z"/>`;
  const skies = Object.entries({ sun, moon: '<path d="M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z"/>', cloud: cloud(18), rain: cloud(15) + '<path d="M8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3"/>' }).map(([k, d]) => `<svg class="ic ${k}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`).join('');

  return `<main>
<section class="hero" id="top"><canvas id="glow" width="24" height="24" aria-hidden="true"></canvas>
  <div class="stage"><div class="intro">
    <h1>${t('مجلس فيصل', 'b')}</h1>
    <p class="lead">${t(COUNT + '، كلها في هذه الصفحة.')}</p>
    <a class="down" href="#now" aria-label="انزل إلى بقية الصفحة"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13.500M6 13l6 6 6-6"/></svg></a>
  </div>
  <figure class="shela film">${video('shela', 'فيديو شيلة العمرو')}${sound('shela', 'شغّل الشيلة', 'main')}</figure></div>
</section>
<section class="now band" id="now" tabindex="-1">
  <div class="top"><h2>${t('اللسيب الآن', 'b')}</h2><p id="hijri"></p></div>
  <div class="board">
    <div class="next-up"><p>${t('الصلاة القادمة')}</p><p class="big" id="next-name"></p><p id="next-left"></p></div>
    <ul class="times">${PRAYERS.map(([k, n]) => `<li>${t(n)}<b id="t-${k}"></b></li>`).join('')}</ul>
    <div class="weather" id="weather" hidden>${skies}<p class="big" id="temp"></p><p id="sky"></p></div>
  </div>
  <a class="btn ask-go" href="#ask">${t('اسأل اللسيباوي')}${arrow}</a>
</section>
<section class="sites" id="sites" tabindex="-1">
  <h2>${t('المواقع', 'b')}</h2>
  <ul class="cards">${SITES.map(card).join('\n')}</ul>
</section>
<section class="ask band" id="ask" tabindex="-1">
  <div class="top"><h2>${t('اللسيباوي AI', 'b')}</h2><p>${t('اسأله عن العائلة، أو عن أي شيء.')}</p></div>
  <div class="chat">
    <div id="log" role="log" tabindex="0" aria-label="المحادثة مع اللسيباوي"></div>
    <div id="asks">${ASKS.map(q => `<button class="btn" type="button" data-q="${q}">${t(q)}</button>`).join('')}</div>
    <form id="say"><input id="q" type="text" maxlength="500" autocomplete="off" enterkeyhint="send" placeholder="اكتب سؤالك" aria-label="سؤالك للسيباوي"><button class="btn main" type="submit">${t('أرسل')}</button></form>
  </div>
</section>
</main>
<footer class="end">
  <a class="mail" href="mailto:${EMAIL}" aria-label="راسلني على البريد: ${EMAIL}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6 8.500-6"/></svg><bdi dir="ltr">${t(EMAIL)}</bdi></a>
</footer>
<template id="ink">${INK.map(w => `<i data-w="${w}">${one(w, 'm')}</i>`).join('')}</template>`;
}

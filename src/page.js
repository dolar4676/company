// يبني محتوى الصفحة وقت البناء. كل كلمة تُرسم شكلًا بخط ثمانية من words.json،
// والنص الحقيقي يبقى مخفيًا لقارئ الشاشة ولمحركات البحث.
import { SITES, COUNT, EMAIL } from './sites.js';
import { PRAYERS, INK, ASKS, EARTH, SATELLITE } from './laseeb.js';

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
  const video = (id, name) => `<video id="v-${id}" src="/media/${id}.mp4${id === 'shela' ? '#t=7.1' : ''}" poster="/media/${id}.jpg" muted loop playsinline preload="${id === 'shela' ? 'metadata' : 'none'}" aria-label="${name}"${id === 'shela' ? ' width="720" height="1280"' : ''}></video>`;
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
  const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const down = ic('<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>'), cross = ic('<path d="M6 6l12 12M18 6 6 18"/>'), share = ic('<path d="M12 15V3.500M8 7l4-3.500L16 7M8 10.500H6v10h12v-10h-2"/>'), plus = ic('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'), tick = ic('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), dots = ic('<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3.500"/>'), compassIcon = ic('<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>');
  const finjan = ic('<path d="M5 10h14l-2.600 8.200a2 2 0 0 1-1.900 1.300H9.500a2 2 0 0 1-1.900-1.300z"/><path d="M9.500 7c-1-1.300 1-2.200 0-3.800M14.500 7c-1-1.300 1-2.200 0-3.800"/>');
  const chevron = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const sun = '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M18.700 5.300l-1.600 1.600M6.900 17.100l-1.600 1.600"/>', cloud = y => `<path d="M7 ${y}h10a4 4 0 0 0 .5-7.960A6 6 0 0 0 6 ${y - 7.6}A3.900 3.900 0 0 0 7 ${y}z"/>`;
  const skies = Object.entries({ sun, moon: '<path d="M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z"/>', cloud: cloud(18), rain: cloud(15) + '<path d="M8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3"/>' }).map(([k, d]) => `<svg class="ic ${k}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`).join('');

  return `<main>
<section class="hero" id="top">
  <div class="scene"><picture><source media="(min-width: 600px)" srcset="/scene/wide.webp"><img src="/scene/tall.webp" width="1080" height="1720" alt="بيت شعر وجلسة عربية حول النار في ليلة مليئة بالنجوم" fetchpriority="high"></picture><canvas id="fire" aria-hidden="true"></canvas></div>
  <div class="stage"><div class="intro">
    <div><h1>${t('مجلس فيصل', 'b')}</h1>
    <p class="lead">${t(COUNT + '، كلها في هذه الصفحة.')}</p></div>
    <div class="calls"><button class="btn cream" type="button" id="coffee-go">${finjan}${t('اقلط، القهوة جاهزة')}</button><a class="down" href="#now" aria-label="انزل إلى بقية الصفحة">${arrow}</a></div>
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
<div class="more">
    <article class="tile ramadan" id="ramadan" hidden><h3 id="r-title"></h3><p class="big" id="r-big"></p><p id="r-label"></p>
      <ul id="r-times"><li><span id="r-s"></span><b id="r-suhoor"></b></li><li><span id="r-i"></span><b id="r-iftar"></b></li></ul>
      <button class="btn" type="button" id="imsak-go" aria-expanded="false" aria-controls="imsak">${t('إمساكية رمضان')}${chevron}</button>
      <svg class="crescent" viewBox="0 0 100 100" aria-hidden="true"><path d="M62 8a44 44 0 1 0 30 58A36 36 0 0 1 62 8z"/></svg></article>
    <div id="imsak" hidden></div>
    <article class="tile qibla" id="qibla"><h3>${t('القبلة')}</h3>
      <div class="ring"><svg id="dial" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M60 ${a % 90 ? 9 : 8}v${a % 90 ? 4 : 8}" transform="rotate(${a} 60 60)"/>`).join('')}<path class="north" d="M60 16l5 9h-10z"/><g id="needle"><path class="hand" d="M60 60V38"/><rect class="kaaba" x="50" y="20" width="20" height="20" rx="2"/><path class="belt" d="M50 26.500h20"/></g><circle class="pin" cx="60" cy="60" r="3.500"/></svg></div>
      <p class="mid" id="q-say" aria-live="polite"></p><p id="q-sub"></p><button class="btn" type="button" id="q-go" hidden>${t('شغّل البوصلة')}</button></article>
    <article class="tile"><h3>${t('قريبًا')}</h3><ul id="soon"></ul></article>
    <article class="tile above"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.500s7-6.300 7-11.500a7 7 0 0 0-14 0c0 5.200 7 11.500 7 11.500z"/><circle cx="12" cy="10" r="2.600"/></svg>
      <div><h3>${t('اللسيب من الأعلى')}</h3><p>${t('شوف الديرة من الجو')}</p></div>
      <div class="two"><a class="btn main" href="${EARTH}" target="_blank" rel="noopener">${t('جوجل إيرث')}</a><a class="btn" href="${SATELLITE}" target="_blank" rel="noopener">${t('خرائط جوجل')}</a></div></article>
  </div>
  <p class="note">${t('الأوقات بتوقيت اللسيب، والتواريخ حسب تقويم أم القرى.')}</p>
  <a class="btn ask-go" href="#ask">${t('اسأل اللسيباوي AI')}${arrow}</a>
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
  <button class="btn main" type="button" id="install" hidden>${down}${t('ثبّت التطبيق')}</button>
  <a class="mail" href="mailto:${EMAIL}" aria-label="راسلني على البريد" title="راسلني"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6 8.500-6"/></svg></a>
</footer>
<aside id="bar" hidden aria-label="تثبيت التطبيق"><img src="/icon.svg" width="48" height="48" alt=""><p>${t('مجلس فيصل', 'b')}<span>${t('ثبّته على جوالك')}</span></p>
  <button class="btn main" type="button" id="bar-go">${t('تثبيت')}</button><button type="button" id="bar-x" aria-label="إغلاق">${cross}</button></aside>
<dialog id="steps" aria-labelledby="steps-t"><div class="sheet">
  <div class="sheet-top"><img src="/icon.svg" width="56" height="56" alt=""><h2 id="steps-t">${t('ثبّت مجلس فيصل', 'b')}</h2><button class="shut" type="button" aria-label="إغلاق">${cross}</button></div>
  <ol class="for-ios">
    <li class="safari">${compassIcon}<p>${t('افتح الصفحة في متصفح سفاري')}</p></li>
    <li>${share}<p>${t('اضغط زر المشاركة')}<small>${t('إذا ما شفته، اضغط زر النقاط الثلاث أولًا')}</small></p></li>
    <li>${plus}<p>${t('اختر «إضافة إلى الشاشة الرئيسية»')}<small>${t('انزل في القائمة حتى تجدها')}</small></p></li>
    <li>${tick}<p>${t('اضغط «إضافة»')}</p></li>
  </ol>
  <ol class="for-android">
    <li>${dots}<p>${t('افتح قائمة المتصفح')}<small>${t('النقاط الثلاث')}</small></p></li>
    <li>${plus}<p>${t('اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»')}</p></li>
    <li>${tick}<p>${t('أكّد التثبيت')}</p></li>
  </ol>
  <button class="btn main shut" type="button">${t('تمام')}</button>
</div></dialog>
<dialog id="coffee" aria-label="قهوة الضيف"><div class="pour"><video id="v-coffee" src="/media/coffee.mp4" poster="/media/coffee.jpg" width="640" height="800" playsinline preload="none" aria-label="دلة تصب القهوة في الفنجال"></video><img class="dry" src="/media/coffee.jpg" width="640" height="800" alt="" loading="lazy"><i class="steam"></i><i class="steam"></i><button class="shut" type="button" aria-label="إغلاق">${cross}</button></div>
  <div class="cup"><div aria-live="polite">${[[1, 'فنجال الضيف', 'حيّاك الله في مجلس فيصل'], [2, 'فنجال الكيف', 'شكل القهوة أعجبتك'], [3, 'فنجال السيف', 'الحين صرت منّا وفينا'], [4, 'فنجال زيادة', 'زادك الله من فضله'], ['done', 'بالعافية', 'المجلس مجلسك، حيّاك الله بأي وقت'], ['off', 'القهوة تحتاج إنترنت', 'ارجع لها إذا رجع الاتصال']].map(([k, a, b]) => `<div data-cup="${k}" hidden><h2>${t(a, 'b')}</h2><p>${t(b)}</p></div>`).join('')}</div>
  <div id="cup-acts" hidden><button class="btn main" type="button" id="cup-drink">${t('اشرب الفنجال')}</button><button class="btn main" type="button" id="cup-more">${t('زدني')}</button><button class="btn" type="button" id="cup-shake">${t('هزّ الفنجال')}</button><button class="btn main shut" type="button" id="cup-back">${t('رجوع للمجلس')}</button></div>
  <p class="hint">${t('المضيف يصب لك حتى تهزّ الفنجال')}</p></div></dialog>
<template id="ink">${INK.map(w => `<i data-w="${w}">${one(w, 'm')}</i>`).join('')}</template>`;
}

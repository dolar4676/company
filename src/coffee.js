// قهوة الضيف: المضيف يصب، والضيف يشرب، ويبقى الصب حتى يهزّ الضيف فنجاله. الصوت داخل الفيديو نفسه فلا يفترق عن الصبّة.
const $ = s => document.querySelector(s);
export function startCoffee(hush) {
  const box = $('#coffee'), v = $('#v-coffee'), acts = $('#cup-acts');
  let cup = 0;
  const state = s => { box.dataset.state = s; };
  const say = k => box.querySelectorAll('[data-cup]').forEach(e => { e.hidden = e.dataset.cup !== String(k); });
  const pour = () => {
    cup++; say(Math.min(cup, 4)); state('pour'); v.currentTime = 0; v.muted = false;
    v.play().catch(() => { if (box.open && !v.error) { v.muted = true; v.play().catch(() => state('full')); } });
  };
  const enough = () => { say('done'); state('done'); $('#cup-back').focus({ preventScroll: true }); };
  v.addEventListener('playing', () => box.classList.add('wet'));                      // يختفي الفنجال الفارغ بعد أن تبدأ الصبّة
  v.addEventListener('ended', () => { if (!box.open) return; state('full'); $('#cup-drink').focus({ preventScroll: true }); });
  v.addEventListener('error', () => { if (box.open) { say('off'); state('done'); } });
  $('#coffee-go').addEventListener('click', () => { hush(); cup = 0; box.classList.remove('wet'); box.showModal(); if (v.error) v.load(); pour(); });
  $('#cup-drink').addEventListener('click', () => { box.classList.remove('wet'); state('dry'); $('#cup-more').focus({ preventScroll: true }); });
  $('#cup-more').addEventListener('click', pour); $('#cup-shake').addEventListener('click', enough);
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.shut')) box.close(); });
  box.addEventListener('close', () => { v.pause(); state(''); });
  // هزّ الجوال نفسه يقوم مقام هزّ الفنجال، في الأجهزة التي تسمح بذلك بلا سؤال
  let hits = 0, at = 0;
  addEventListener('devicemotion', e => {
    const a = e.accelerationIncludingGravity; if (box.dataset.state !== 'dry' || !a || a.x === null) return;
    if (Math.abs(Math.hypot(a.x, a.y, a.z) - 9.8) < 9) return; const now = Date.now(); if (now - at > 900) hits = 0; if (now - at < 90) return; at = now; if (++hits >= 3) { hits = 0; enough(); }
  });
  (window.requestIdleCallback || setTimeout)(() => { v.preload = 'auto'; });
  acts.hidden = false;
}

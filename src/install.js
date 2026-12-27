// التثبيت: زر حقيقي على أندرويد، وخطوات مشروحة على آيفون. الشريط يُغلق على آيفون نهائيًا، وعلى أندرويد لهذه الزيارة.
const $ = s => document.querySelector(s), ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const alone = matchMedia('(display-mode: standalone)');
const box = ios ? 'localStorage' : 'sessionStorage', KEY = 'majlis-install-closed';
const closed = () => { try { return window[box].getItem(KEY) === '1'; } catch { return false; } };
const close = () => { try { window[box].setItem(KEY, '1'); } catch { /* تصفّح خاص */ } };

export function startInstall() {
  const bar = $('#bar'), steps = $('#steps'), foot = $('#install');
  let done = false;
  const installed = () => done || alone.matches || navigator.standalone === true;
  const draw = () => {
    const can = !installed() && (ios || android || !!window.__bip);
    foot.hidden = !can;
    bar.hidden = !can || closed() || !(ios || (android && window.__bip));
    document.documentElement.classList.toggle('has-bar', !bar.hidden);
  };
  const go = async () => {
    const p = window.__bip;
    if (!p) { steps.dataset.on = ios ? 'ios' : 'android'; steps.classList.toggle('out', ios && (!/Safari\//.test(ua) || /CriOS|FxiOS|EdgiOS|GSA\//.test(ua))); close(); draw(); steps.showModal(); return; }
    window.__bip = null; close(); draw();
    try { await p.prompt(); await p.userChoice; } catch { /* أغلق المتصفح نافذته */ }
  };
  $('#bar-go').addEventListener('click', go); foot.addEventListener('click', go);
  $('#bar-x').addEventListener('click', () => { close(); draw(); });
  steps.addEventListener('click', e => { if (e.target === steps || e.target.closest('.shut')) steps.close(); });
  addEventListener('bip', draw); addEventListener('appinstalled', () => { done = true; draw(); }); alone.addEventListener('change', draw);
  draw();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}

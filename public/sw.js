// الشبكة أولًا ليصل كل تحديث فورًا، والنسخة المحفوظة عند انقطاع الإنترنت.
// لا نحفظ الفيديو ولا المحادثة، ولا أيقونات التطبيق وملفه التعريفي (حتى لا يعلق اسم أو أيقونة قديمة).
const BOX = 'majlis-v1', any = { ignoreVary: true }, built = html => [...new Set(html.match(/assets\/[\w.-]+\.(?:js|css)/g))].map(p => '/' + p);
const keep = async res => {
  const box = await caches.open(BOX), files = built(await res.clone().text()), old = (await box.keys()).filter(r => new URL(r.url).pathname.startsWith('/assets/'));
  await box.addAll(await missing(box, files)); await box.put('/', res);
  await Promise.all(old.filter(r => !files.includes(new URL(r.url).pathname)).map(r => box.delete(r)));
};
const missing = async (box, files) => { const out = []; for (const f of files) if (!await box.match(f, any)) out.push(f); return out; };
self.addEventListener('install', e => e.waitUntil(fetch('/', { cache: 'no-cache' }).then(keep).then(() => skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BOX).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const { request: r } = e, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /^\/(api|app|_vercel)\/|\.(mp4|webmanifest)$|^\/sw\.js$/.test(u.pathname)) return;
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then(res => { if (res.ok && u.pathname === '/') e.waitUntil(keep(res.clone()).catch(() => {})); return res; }).catch(() => caches.match('/', any)));
  if (u.pathname.startsWith('/assets/')) return e.respondWith(caches.match(r, any).then(hit => hit || fetch(r)));
  e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(BOX).then(b => b.put(r, copy))); } return res; }).catch(async () => await caches.match(r, any) || Response.error()));
});

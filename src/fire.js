// نار المجلس: لهب حقيقي مصوّر مدموج مع جمر الصورة. الموضع محسوب على نقاط الصورة نفسها، فيثبت مع كل مقاس.
const PLATES = { tall: { w: 1350, h: 2150, x: 360, y: 940 }, wide: { w: 3350, h: 1560, x: 1360, y: 610 } }, BOX = { w: 604, h: 480 };

export function startFire(calm) {
  const fire = document.querySelector('#fire'), scene = fire.parentElement, img = scene.querySelector('img');
  let seen = true;
  const place = () => {
    const P = img.currentSrc.includes('wide') ? PLATES.wide : PLATES.tall, W = scene.clientWidth, H = scene.clientHeight, s = Math.max(W / P.w, H / P.h);   // مثل object-fit: cover من الوسط
    fire.style.cssText = `left:${(W - P.w * s) / 2 + P.x * s}px;top:${(H - P.h * s) / 2 + P.y * s}px;width:${BOX.w * s}px;height:${BOX.h * s}px;visibility:visible`;
  };
  // لمن يفضّل تقليل الحركة، أو إذا منع الجوال التشغيل: تبقى صورة اللهب ثابتة
  const run = () => { if (calm) return; if (seen && !document.hidden) fire.play().catch(() => {}); else fire.pause(); };
  if (img.complete) place(); img.addEventListener('load', place); new ResizeObserver(place).observe(scene);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(scene); document.addEventListener('visibilitychange', run); run();
}

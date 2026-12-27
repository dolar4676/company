// يولّد أيقونات التطبيق كلها من رسمة واحدة (الدلة). التشغيل: node tools/icons.mjs  (يحتاج playwright)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/opt/')('playwright');
const BG = '#4f46e5', FG = '#fafafa', out = new URL('../public/', import.meta.url).pathname;
const mark = `<g transform="translate(-3 -6)"><g fill="${FG}"><circle cx="262" cy="92" r="13"/><path d="M262 98c10 26 44 36 48 66h-96c4-30 38-40 48-66z"/><path d="M212 176h100c2 34-10 52 6 80 24 38 46 62 46 98 0 34-22 58-50 66H210c-28-8-50-32-50-66 0-36 22-60 46-98 16-28 4-46 6-80z"/><path d="M216 194c-38 2-68-16-116-44-8-5-16 4-11 11 34 48 58 100 110 126l40-40z"/></g><path fill="none" stroke="${FG}" stroke-width="24" stroke-linecap="round" d="M312 196c62-22 104 10 98 62-4 40-34 66-60 74"/><path fill="${BG}" d="M262 290l46 46-46 46-46-46z"/><path fill="${FG}" d="M262 315l21 21-21 21-21-21z"/></g>`;
const svg = (scale, r = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${r}" fill="${BG}"/><g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${mark}</g></svg>`;
writeFileSync(out + 'icon.svg', svg(1.08, 112));
const b = await chromium.launch(), p = await b.newPage();
for (const [name, size, scale] of [['icon-192', 192, 1.04], ['icon-512', 512, 1.04], ['maskable-512', 512, .8], ['apple-180', 180, 1.04]]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0"><style>svg{display:block;width:100vw}</style>${svg(scale)}`);
  await p.screenshot({ path: `${out}app/${name}.png` });
}
await b.close();

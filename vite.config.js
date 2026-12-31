import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { render } from './src/page.js';

const page = {
  name: 'majlis-page',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const words = JSON.parse(readFileSync(new URL('./src/words.json', import.meta.url)));
      const lost = new Set(), body = render(words, w => lost.add(w));
      if (lost.size) console.warn(`\nكلمات لم تُرسم بخط ثمانية بعد، وتظهر الآن بخط الجهاز: ${[...lost].join(' ')}\nشغّل: npm run words -- <مجلد خط ثمانية>\n`);
      return html.replace('<!--page-->', body);
    },
  },
};

const proxy = { '/api/ansab': { target: 'https://ansab2030.vercel.app', changeOrigin: true, rewrite: () => '/data/families.json' }, '/api': { target: 'https://amr-orpin.vercel.app', changeOrigin: true } }; // للتجربة على الجهاز؛ على الموقع يقوم بها vercel.json

export default defineConfig({
  base: './', // مسارات نسبية: تعمل على أي رابط أو مجلد
  build: { target: 'es2022' },
  preview: { proxy }, server: { proxy },
  plugins: [page],
});

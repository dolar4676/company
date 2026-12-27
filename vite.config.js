import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // مسارات نسبية: تعمل على أي رابط أو مجلد
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
});

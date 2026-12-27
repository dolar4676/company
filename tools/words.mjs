// يرسم كلمات الصفحة أشكالًا بخط ثمانية ويحفظها في src/words.json.
// ملف الخط لا يُرفع إلى هذا المستودع: ترخيصه يمنع إتاحته للتنزيل.
// التشغيل: npm run words -- <مجلد فيه thmanyahsans-Medium.otf و thmanyahsans-Black.otf>
// يحتاج: pip install uharfbuzz fonttools
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { render } from '../src/page.js';

const dir = process.argv[2];
if (!dir) { console.error('اكتب مسار مجلد الخط بعد الأمر.'); process.exit(1); }
const ask = { m: new Set(), b: new Set() };
render({}, (w, k) => ask[k].add(w));
const out = execFileSync('python3', [new URL('./shape.py', import.meta.url).pathname, dir], { input: JSON.stringify({ m: [...ask.m], b: [...ask.b] }), maxBuffer: 1e8 });
writeFileSync(new URL('../src/words.json', import.meta.url), out);
const got = JSON.parse(out), lost = ['m', 'b'].flatMap(k => [...ask[k]].filter(w => !got[k][w]));
console.log(`رُسمت ${ask.m.size + ask.b.size - lost.length} كلمة.`, lost.length ? 'لم تُرسم: ' + lost.join(' ') : '');

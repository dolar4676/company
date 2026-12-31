// يبحث في موقع «أنساب القصيم وحائل» عن الأسرة المسؤول عنها، ويعطي اللسيباوي نصها ليختصره.
// البيانات تُقرأ من الموقع نفسه (vercel.json يوصلها)، ولا تُحمّل إلا مع أول سؤال عن الأنساب.
export const BOOK = 'أيسر الدلائل';
const SITE = 'https://ansab2030.vercel.app', MAX = 3700;

const plain = s => s.replace(/[\u064b-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي]+/g, ' ').trim();
const bare = w => w.length > 3 && w.startsWith('ال') ? w.slice(2) : w;
const key = s => plain(s).replace(/^(ابا|ابو|ابي) ?(?=\S)/, 'ابا ').split(' ').map(bare).join('');

const HOUSE = /^(ال|عايله|عايلت|عوايل|عيله|عاءله|اسره|اسرت|الاسره|العايله|حموله|بيت|جماعه|بني|لقب)$/;
const INTENT = /(^| )(و?(ت|ي|ن)رجع(و|ون)?|مرجع\S*|و?(ت|ي)عود(و|ون)?|(و|ب)?(ال)?(اصل|نسب|قبيل|عايل|عوايل|عيل|اسر|حمول|حمايل|فخذ|انساب)(ه|هم|ها|ت|هه|تهم|ته|ك|كم|تي|تنا|نا)?|ينتم\S*|تنتم\S*|ينتسب\S*|تنتسب\S*|من (وين|اين|اي|هم|وش|ايش)|منهم|وشهم)( |$)/;
const STOP = new Set('الي اللي الذي التي الله القصيم حايل بريده السعوديه المملكه نجد اليوم الان الحين الناس الكتاب كتاب الانساب الدلايل الاصل النسب القبيله القبايل قبيله العايله العوايل الاسره الاسر الفخذ الحموله الجد الاول الاسم اسم اللسيب اللسيباوي السيباوي شمر عنزه الموقع المواقع الصفحه السوال الجواب السلام الخير الصلاه الفجر الظهر العصر المغرب العشاء الطقس الدوام'.split(' '));

// العمرو أهل البيت، وجوابهم من موقع العائلة. لا نفتح الكتاب لهم إلا إذا قصد السائل غيرهم
const OTHERS = /كتاب|انساب|دلايل|عنيزه|بكيريه|خبراء|بدايع|عيون|حايل|ظفير|عنزه|غيرنا|غيرهم|ثاني|اخري|خالد/;

export function index(list) {
  const byName = new Map(), byKey = new Map(), put = (m, k, f) => m.has(k) ? m.get(k).push(f) : m.set(k, [f]);
  for (const f of list) {
    f.key = key(f.n); f.al = plain(f.n).startsWith('ال'); put(byName, f.key, f);
    for (const k of new Set((f.k || []).map(key))) if (k !== f.key && k.length > 3 && !/^(ابا|ابن)$/.test(k)) put(byKey, k, f);
  }
  return { list, byName, byKey };
}

// حرف واحد زائد أو ناقص أو مبدّل
const near = (a, b) => {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
};

export const asksOrigin = q => INTENT.test(plain(q));

// يرجع { hits: الأسر المطابقة، unknown: الاسم الذي لم يوجد، close: أسماء قريبة }
export function find({ list, byName, byKey }, q) {
  const raw = plain(q).split(' '), hits = new Set();
  // «والطويان» و«للطويان» ← «الطويان»
  const words = raw.map(w => w.replace(/^(?:و|ف)?(?:ب|ل|ك)?ال(?=\S{3})/, 'ال').replace(/^و?لل(?=\S{3})/, 'ال'));
  let unknown = '';
  for (let i = 0; i < words.length; i++) {
    const house = i > 0 && HOUSE.test(words[i - 1]);
    let got = 0;
    for (let n = Math.min(3, words.length - i); n && !got; n--) {
      const part = words.slice(i, i + n), first = part[0], named = first.startsWith('ال') && first.length > 3;
      if (n === 1 && (STOP.has(first) || HOUSE.test(first) || INTENT.test(first)) && !house) continue;
      const k = key(part.join(' ')); if (k.length < 2) continue;
      let found = byName.get(k) || [];
      if (!named && !house) found = found.filter(f => !f.al);   // «محمد» وحدها ليست أسرة «المحمد»
      if (!found.length && (named || house) && n === 1) found = byKey.get(k) || [];
      if (found.length) { found.forEach(f => hits.add(f)); got = n; }
    }
    if (got) { i += got - 1; continue; }
    const w = words[i];
    if (!unknown && !STOP.has(w) && !HOUSE.test(w) && !INTENT.test(w) && ((w.startsWith('ال') && w.length > 4) || (house && w.length > 2))) unknown = w;
  }
  if (/(^| )عمرو( |$)/.test(plain(q)) && OTHERS.test(plain(q))) byName.get('عمرو')?.forEach(f => hits.add(f));   // «فيه عمرو غيرنا؟»
  const out = [...hits].filter(f => f.key !== 'عمرو' || OTHERS.test(plain(q))), us = hits.size > out.length;
  if (out.length || us) unknown = '';
  const k = unknown && key(unknown);
  return { hits: out.slice(0, 4), unknown, close: k && k.length > 3 ? [...new Set(list.filter(f => near(f.key, k)).map(f => f.n))].slice(0, 4) : [] };
}

const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
export const pages = f => 'ص ' + ar(f.p[0]) + (f.p.length > 1 ? '–' + ar(f.p.at(-1)) : '');
export const url = f => `${SITE}/f/${f.i}`;

// رسائل للنموذج، كل واحدة أقل من ٤٠٠٠ حرف (حد الخادم). النص يُرسل كاملًا، لأن النسب قد يأتي في آخر الفقرة
export function brief({ hits, unknown, close }) {
  if (hits.length) {
    const lines = hits.flatMap((f, i) => [`[${i + 1}] أسرة «${f.n}»، ${pages(f)}:`, ...f.b.map(b => b[1].replace(/\([\d٠-٩]+\)/g, ''))]);
    const out = [`نص من كتاب «${BOOK}» لعبدالله الطويان رحمه الله، وصلك من موقع الأنساب للإجابة عن السؤال التالي:\n`];
    for (let l of lines) {
      while (l) {
        const left = MAX - out.at(-1).length;
        if (l.length < left) { out[out.length - 1] += '\n' + l; break; }
        const cut = left > 400 ? l.lastIndexOf(' ', left - 2) : 0;
        if (cut > 0) out[out.length - 1] += '\n' + l.slice(0, cut);
        out.push('(تكملة النص)'); l = l.slice(Math.max(cut, 0)).trim();
      }
    }
    if (out.length > 4) { out.length = 4; out[3] += '\n(بقي من النص ما لم يصلك)'; }
    return out.at(-1).length + RULES.length < 3990 ? [...out.slice(0, -1), out.at(-1) + RULES] : [...out, RULES.trim()];
  }
  if (unknown) return [`بحثنا في كتاب «${BOOK}» عن «${unknown}» ولم نجد أسرة بهذا الاسم.${close.length ? ` أسماء قريبة في الكتاب: ${close.join('، ')}.` : ''} إن كان السؤال عن نسب أسرة، فقل إنك ما لقيتها في الكتاب${close.length ? '، واسأل هل يقصد أحد الأسماء القريبة' : '، واقترح كتابة الاسم بطريقة ثانية'}، ولا تذكر لها نسبًا من عندك. وإن كان السؤال عن شيء آخر فتجاهل هذه الملاحظة وأجب عنه عاديًا.`];
  return [];
}
const RULES = `\n\nطريقة الجواب إن كان السؤال عن هذه الأسرة:
- اكتب جملة أو جملتين فقط: من أي فخذ وقبيلة، وأين ديرتهم، ومن أين انتقلوا إن ذُكر، ثم قف. استعمل ألفاظ النص نفسها.
- لا تصف الأسرة ولا مكانتها ولا مهنها ولا إسهاماتها، ولا تذكر أسماء أشخاص، إلا إذا سُئلت عن ذلك بعينه، وعندها اكتفِ بثلاثة مما في النص.
- إن كان في النص أكثر من أسرة أو فرع بالاسم نفسه ولكل منهم نسب، فاذكر كل فرع بديرته ونسبه في سطر، ولا تدمجهم، ولا ترجّح أحدهم. وإن زادوا على خمسة فاذكر أول أربعة فقط، وقل إن في الكتاب غيرهم بالاسم نفسه، واسأل عن بلدهم.
- من هذا النص وحده: لا تزد نسبًا ولا اسمًا ولا مدحًا ولا جملة ختامية من عندك، وما ليس فيه قل إنه ليس في الكتاب. وانسب الكلام للكتاب.
- لا تكتب رابطًا ولا رقم صفحة، فهي تظهر تحت جوابك. وإن كان السؤال عن شيء آخر فتجاهل النص.`;

let book;
export const openBook = () => book ||= fetch('/api/ansab', { signal: AbortSignal.timeout(20000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(index).catch(e => { book = null; throw e; });

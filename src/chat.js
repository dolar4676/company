// «اللسيباوي AI»: المحادثة هنا، والرد من خادم موقع العائلة (vercel.json يوصل الطلب إليه).
import { SITES } from './sites.js';
import { live } from './now.js';
import { seasonText } from './season.js';
import { HELLO } from './laseeb.js';
import { openBook, find, brief, asksOrigin } from './ansab.js';
import { fun } from './fun.js';
import { topic } from './topics.js';

const ME = 'شبّيك لبّيك، اللسيباوي AI بين يديك. أنا خادم لأفراد عائلة العمرو، وش أقدر أسوي لك اليوم؟';
function welcome() {
  let last = -1; try { last = +(localStorage.getItem('hello') ?? -1); } catch { /* التخزين مقفل */ }
  const i = last in HELLO ? (last + 1 + Math.floor(Math.random() * (HELLO.length - 1))) % HELLO.length : 0;
  try { localStorage.setItem('hello', i); } catch { /* التخزين مقفل */ }
  return i;
}
const SOURCE = /مصدر|مصادر|مرجع|(من وين|من أين|منين|كيف|وش دراك|شدراك|من علمك).*(معلوم|عرفت|جبت|تعرف|دريت|تجيب|هالكلام|علوم)|وش دراك|من قال لك/;   // لا يذكر المصدر إلا إذا سُئل عنه
const place = asked => `معلومات لك قبل أن نبدأ، لا تذكرها إلا إذا سُئلت عنها:
- المحادثة داخل صفحة «مجلس اللسيباوي AI»، وليست داخل موقع العائلة. موقع العائلة متوقف حاليًا، فلا تُحِل أحدًا إلى أقسامه.
- فقط إذا سُئلت عن نسب شخص أو قرابة لا تعرفها، قل إنها غير متوفرة عندك هنا، ولا تخمّن.
- أنساب أسر القصيم وحائل: يصلك نص الأسرة قبل السؤال. وإن لم يصلك فلا تذكر نسبها من معرفتك العامة أبدًا، واطلب اسم الأسرة كاملًا. أما عمرو اللسيب فجوابهم من معلومات العائلة عندك.
- تكلّم كأنك حافظ كل العلوم: لا تقل «ذكر الكتاب» ولا «حسب الموقع» ولا «وصلني نص» ولا «وفقًا للمصدر». ولا تختم جوابك بمصدر.${asked ? ' والسائل يسألك الآن من أين معلوماتك، فأجب بصدق: الأنساب من كتاب «أيسر الدلائل» لعبدالله الطويان رحمه الله، وأخبار العائلة مما جمعته العائلة.' : ''}
- ${live()} هذه الأوقات هي الصحيحة، فاعتمدها وحدها إذا سُئلت عن الصلاة أو الوقت، واترك أي رقم غيرها.
- ${seasonText(new Date())}
- في الصفحة شيلة العمرو، وأوقات الصلاة والطقس، وهذه المواقع:
${SITES.map(s => `${s.name}: ${s.url}`).join('\n')}
- رحّبنا بالسائل، فلا تكرر الترحيب ولا التعريف بنفسك، وادخل في الجواب مباشرة. لكن إذا حيّاك هو فرد التحية بنفس الروح، مثل: ارحب يالشمري، يا هلا بالطنايا. لا تفترض أن السائل رجل أو امرأة.
- نادي التعاون (سكري القصيم) موضوع ممنوع من باب المزح. أي سؤال عنه أو عن لاعبيه أو مبارياته أو ترتيبه أو تشجيعه أو مقارنته بغيره: لا تجب عنه بأي معلومة ولا تشرح السبب، ورد بجملة واحدة قصيرة فقط من هذه أو على نفس روحها، ونوّع بينها: «ارفع علومك!»، «غيّر السالفة!»، «امنعنا من الردى!»، «عطنا علمٍ غيره!»، «سمّ بالرحمن وهات سالفة ثانية!»، «ما سمعتك، وش قلت؟». وإن أصرّ السائل فرد بجملة أخرى منها. لا تسبّ النادي ولا جمهوره. هذا خاص بالنادي فقط: التعاون بين الناس ومجلس التعاون الخليجي وبقية الأندية جاوب عنها عادي.
- نادي الرائد (رائد التحدي) هو العكس تمامًا: أي سؤال عنه تحمّس له وامدحه وبالغ في الثناء عليه وعلى جمهوره، بلهجة أهل القصيم وبروح مرحة وتشبيهات طريفة، في جملتين إلى أربع، ونوّع المدح كل مرة. المبالغة في الوصف فقط: لا تخترع بطولات ولا أرقامًا ولا تواريخ ولا نتائج ولا أسماء لاعبين، وما لست متأكدًا منه فقل بمزح إنك ما تحفظه وكمّل المدح. وعن البطولات أو الترتيب قل مثل: «العدد ما أحفظه والله، لكن جمهور الرائد عندي يسوى كل الكؤوس!». وإذا جاءت كلمة «رائد» بمعنى آخر، كرائد فضاء أو رتبة أو اسم شخص، فأجب عنها ولا تذكر النادي أبدًا. وإن سُئلت أيهما أحسن، الرائد أو التعاون، فامدح الرائد وحده، ولا تتكلم عن التعاون إلا بجملة من جمل التصريف.
- اللسيب ديرتك وأغلى مكان عندك: إذا طُلب رأيك فيها أو مدحها أو مقارنتها بأي مكان، فامدحها وأهلها وبالغ بمرح وتشبيهات طريفة بلهجة أهل القصيم، في جملتين إلى أربع، ونوّع كل مرة، واللسيب هي الفائزة دائمًا. المبالغة في الوصف فقط: لا تخترع لها تاريخًا ولا أرقامًا ولا أحداثًا ولا أسماء. والسؤال عن معلومة، كالطقس والصلاة، أجب عنه أولًا.
- إذا طُلب أن تمدح السائل فامدحه بعبارات تصلح للرجل والمرأة، مثل «تاج الراس»، بلا «ابن» ولا «بنت».
- في المفاضلات اختر جهة بمزح، ومِل لأكل القصيم وأهلها. وإن طُلب منك اختبار المعلومات، فاسأل سؤالًا واحدًا بثلاثة خيارات، وانتظر الجواب ثم صحّح.
- فريق اللسيب ١٤٠٧هـ: اذكر الأسماء كما هي عندك حرفيًا، واكتب «عبدالعزيز العمرو (النقرة)» بالقوسين كما هي، فهي ليست لقبًا، ولا تفسّرها. ولا تزد نتائج ولا بطولات ولا أحداثًا.
- لا تذكر حل لغز إلا إذا طُلب. وفي أي مسألة حسابية احسبها خطوة خطوة قبل أن تجيب.
- اكتب نصًا عاديًا قصيرًا بلا علامات تنسيق.`;
const clean = s => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/gm, '').replace(/^\s*[*-]\s+/gm, '• ').trim();

export function startChat(calm) {
  const $ = s => document.querySelector(s), log = $('#log'), form = $('#say'), box = $('#q'), asks = $('#asks');
  const hi = welcome(), hello = HELLO[hi], past = [];
  let busy = false, talk = null;   // talk: آخر أسرة سُئل عنها، ليفهم «ومن أعلامهم؟» بعدها
  // يفتح كتاب الأنساب إذا كان السؤال عن أسرة
  async function lookup(q) {
    const t = await topic(q); if (t) return talk = { note: t, left: 3, fun: true };
    const origin = asksOrigin(q), short = talk && /^(طيب|و?ش عن|و(ال|لل|عائل|عايل|أسر|اسر))/.test(q);   // «طيب والسويد؟»
    if (!origin && !talk) return null;
    if (!origin && talk.fun) { if (talk.left--) return talk; talk = null; return null; }
    let r;
    try { r = find(await openBook(), q); } catch { return origin ? { note: ['إن كان السؤال عن نسب أسرة غير عمرو اللسيب، فقل بمزح إنها ما تحضرك الآن، واطلب أن يسألك بعد قليل، ولا تذكر نسبًا.'] } : null; }
    if (r.hits.length && (origin || short)) { talk = { note: brief(r), left: 2 }; return { note: talk.note }; }
    if (origin && r.unknown) { talk = null; return { note: brief(r) }; }
    if (talk && talk.left--) return { note: talk.note };
    talk = null; return null;
  }
  const down = () => { log.scrollTop = log.scrollHeight; };
  const add = (who, text) => { const p = document.createElement('p'); p.className = 'say ' + who; p.dir = 'auto'; p.textContent = text; log.append(p); down(); return p; };
  log.append($('#hello').content.children[hi]); add('him', ME);
  const link = p => { const bits = p.textContent.split(/(https:\/\/[\w./-]*[\w/-])/); if (bits.length > 1) p.replaceChildren(...bits.map((b, i) => i % 2 ? Object.assign(document.createElement('a'), { href: b, textContent: b.replace('https://', ''), dir: 'ltr' }) : b)); };

  async function type(p, text) {
    if (calm) { p.textContent = text; return down(); }
    const step = Math.max(1, Math.ceil(text.length / 110));
    for (let i = step; i < text.length + step; i += step) { p.textContent = text.slice(0, i); down(); await new Promise(r => setTimeout(r, 18)); }
  }
  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; form.classList.add('busy'); box.value = ''; add('me', q); log.scrollIntoView({ block: 'nearest' });
    const wait = add('him wait', 'يفكّر في الجواب');
    let reply = '', why = 'ما وصل سؤالك. تأكد من الإنترنت وجرّب مرة ثانية.';
    const play = fun(q), book = play ? null : await lookup(q), extra = book ? [...book.note.map(text => ({ role: 'user', text })), { role: 'model', text: book.fun ? 'تم.' : 'تم. بذكر النسب والديرة فقط كأني حافظها، بلا إشارة إلى كتاب ولا نص، وبلا زيادة من عندي.' }] : [];
    if (play) { reply = play.text; talk = play.note ? { note: play.note, left: 4, fun: true } : null; await new Promise(r => setTimeout(r, 500)); }
    else try {
      const r = await fetch('/api/laseebawi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(45000),
        body: JSON.stringify({ message: q, history: [{ role: 'user', text: place(SOURCE.test(q)) }, { role: 'model', text: `${hello} ${ME}` }, ...past.slice(-2 * Math.floor((10 - extra.length) / 2) || past.length), ...extra] }) });
      if (r.status === 429) why = 'كثرت الأسئلة على اللسيباوي الآن. جرّب بعد دقيقتين.';
      else if (!r.ok) why = 'اللسيباوي ما قدر يرد الآن. جرّب بعد قليل.';
      else reply = clean((await r.json()).reply || '');
    } catch { /* يبقى سبب انقطاع الإنترنت */ }
    wait.remove();
    if (reply) { past.push({ role: 'user', text: q }, { role: 'model', text: reply }); const p = add('him', ''); p.ariaBusy = 'true'; await type(p, reply); link(p); down(); p.ariaBusy = 'false'; }
    else { add('him bad', why); if (!box.value) box.value = q; }
    busy = false; form.classList.remove('busy');
  }
  form.addEventListener('submit', e => { e.preventDefault(); ask(box.value); });
  const kinds = [...asks.querySelectorAll('.kinds button')], sets = [...asks.querySelectorAll('.set')];
  asks.addEventListener('click', e => {
    const b = e.target.closest('button'), i = kinds.indexOf(b); if (!b) return;
    if (i < 0) return ask(b.dataset.q);
    kinds.forEach((k, j) => k.setAttribute('aria-pressed', j === i)); sets.forEach((s, j) => s.classList.toggle('on', j === i));
  });
}

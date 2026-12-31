// عدّاد Vercel: كم زائرًا دخل، وكم واحدًا سأل اللسيباوي. يعدّ فقط، ولا يرسل نص السؤال ولا اسمًا.
// كل سؤال يظهر في صفحة Analytics كزيارة لمسار اسمه /laseebawi
export function startCount() {
  if (!location.hostname.endsWith('.vercel.app')) return;
  window.va = (...a) => (window.vaq ||= []).push(a);
  document.head.append(Object.assign(document.createElement('script'), { src: '/_vercel/insights/script.js', defer: true }));
}
export const countAsk = () => window.va?.('pageview', { path: '/laseebawi', route: '/laseebawi' });

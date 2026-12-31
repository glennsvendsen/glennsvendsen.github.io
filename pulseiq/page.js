// English and Norwegian, with the choice shared with the rest of the site. The pictures follow the language: img/en and img/no.
const lang = document.getElementById('lang'), saved = (() => { try { return localStorage.getItem('lang'); } catch { return null; } })();
let current = saved === 'en' || saved === 'no' ? saved : navigator.languages.some(l => /^(nb|nn|no)\b/i.test(l)) ? 'no' : 'en';
const texts = [...document.querySelectorAll('[data-no]')].map(el => [el, el.innerHTML, el.dataset.no]);
const attributes = [['alt', 'noAlt'], ['aria-label', 'noLabel']].flatMap(([name, key]) =>
  [...document.querySelectorAll('[' + name + ']')].filter(el => key in el.dataset).map(el => [el, name, el.getAttribute(name), el.dataset[key]]));
const pictures = [...document.querySelectorAll('img[src^="img/en/"]')].map(el => [el, el.getAttribute('src')]);
const titles = [document.title, 'PulseIQ: en app med én bruker'];
function translate() {
  const n = current === 'no';
  document.documentElement.lang = n ? 'nb' : 'en';
  document.title = titles[+n];
  for (const [el, en, nb] of texts) el.innerHTML = n ? nb : en;
  for (const [el, name, en, nb] of attributes) el.setAttribute(name, n ? nb : en);
  for (const [el, en] of pictures) { const src = n ? en.replace('/en/', '/no/') : en; if (el.getAttribute('src') !== src) el.src = src; }
  lang.textContent = n ? 'English' : 'Norsk'; lang.lang = n ? 'en' : 'nb';
  lang.setAttribute('aria-label', n ? 'Switch to English' : 'Bytt til norsk');
}
lang.hidden = false;
lang.addEventListener('click', () => { current = current === 'no' ? 'en' : 'no'; try { localStorage.setItem('lang', current); } catch {} translate(); });
translate();

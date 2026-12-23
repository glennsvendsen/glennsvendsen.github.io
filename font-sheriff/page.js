// The headline is set in real exports from the app: one file per style and weight, fetched when first wanted.
const headline = document.getElementById('headline'), panel = document.getElementById('panel'), weight = document.getElementById('weight');
const words = document.getElementById('words'), grams = document.getElementById('grams');
const families = { sans: 'Deputy Sans', slab: 'Type Town', script: 'Lasso Script' };
let wanted = '';
async function restyle() {
  const kind = panel.elements.kind.value, w = weight.value, key = kind + ' w' + w;
  grams.textContent = w;
  wanted = key;
  // The old letters stay until the new ones are here, so nothing flashes.
  try { await document.fonts.load(`${w} 40px "${families[kind]}"`, 'a'); } catch {}
  if (wanted === key) headline.className = key;
}
panel.hidden = false;
panel.addEventListener('submit', e => e.preventDefault());
panel.addEventListener('input', e => { if (e.target === words) say(); else restyle(); });

// ---- English and Norwegian, with the choice shared with the rest of the site ----

const lang = document.getElementById('lang'), saved = (() => { try { return localStorage.getItem('lang'); } catch { return null; } })();
let current = saved === 'en' || saved === 'no' ? saved : navigator.languages.some(l => /^(nb|nn|no)\b/i.test(l)) ? 'no' : 'en';
const no = () => current === 'no';
const texts = [...document.querySelectorAll('[data-no]')].filter(el => el !== headline).map(el => [el, el.innerHTML, el.dataset.no]);
const attributes = [['alt', 'noAlt'], ['aria-label', 'noLabel'], ['placeholder', 'noPlaceholder']].flatMap(([name, key]) =>
  [...document.querySelectorAll('[' + name + ']')].filter(el => key in el.dataset).map(el => [el, name, el.getAttribute(name), el.dataset[key]]));
const titles = [document.title, 'Font Sheriff: lag dine egne fonter på Mac'], lines = [headline.textContent, headline.dataset.no];
function say() { headline.textContent = words.value.trim() || lines[+no()]; }
function translate() {
  const n = no();
  document.documentElement.lang = n ? 'nb' : 'en';
  document.title = titles[+n];
  for (const [el, en, nb] of texts) el.innerHTML = n ? nb : en;
  for (const [el, name, en, nb] of attributes) el.setAttribute(name, n ? nb : en);
  lang.textContent = n ? 'English' : 'Norsk'; lang.lang = n ? 'en' : 'nb';
  lang.setAttribute('aria-label', n ? 'Switch to English' : 'Bytt til norsk');
  say();
}
lang.hidden = false;
lang.addEventListener('click', () => { current = no() ? 'en' : 'no'; try { localStorage.setItem('lang', current); } catch {} translate(); });
restyle(); // the browser may have kept the controls from last time
translate();

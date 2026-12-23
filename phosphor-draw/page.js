import { FONT, PALETTE, DEMO } from './art.js';

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const font = bytes(FONT);
const css = PALETTE.map(c => '#' + c.toString(16).padStart(6, '0'));
const still = matchMedia('(prefers-reduced-motion: reduce)');

// Characters outside ASCII, in the DOS character set.
const CP437 = { '■': 254, '▓': 178, '▒': 177, '░': 176 };

/** One text-mode character, drawn as runs of pixels. bg null is see-through. */
function glyph(g, ch, x, y, fg, bg, scale = 1) {
  if (bg !== null) { g.fillStyle = css[bg]; g.fillRect(x, y, 8 * scale, 16 * scale); }
  g.fillStyle = typeof fg === 'number' ? css[fg] : fg;
  for (let r = 0; r < 16; r++) {
    const row = font[ch * 16 + r];
    for (let b = 0; b < 8; b++) {
      if (!(row & (128 >> b))) continue;
      let n = 1;
      while (b + n < 8 && row & (128 >> (b + n))) n++;
      g.fillRect(x + b * scale, y + r * scale, n * scale, scale);
      b += n;
    }
  }
}

// ---- The opening screen, as in the app ----

const F = '#########', R = '########.', M = '.#######.', H = '###...###', L = '###......', E = '......###';
const letters = {
  p: [R, F, F, H, H, H, F, F, R, L, L, L, L, L], h: [H, H, H, H, H, F, F, F, F, H, H, H, H, H],
  o: [M, F, F, H, H, H, H, H, H, H, H, F, F, M], s: [M, F, F, H, L, F, R, M, F, E, H, F, F, M],
  r: [R, F, F, H, H, H, F, R, '#######..', '###.####.', '###..####', H, H, H],
};
const logo = Array.from({ length: 14 }, (_, y) => [...'phosphor'].map(c => letters[c][y]).join('.'));
const inLogo = (x, y) => logo[y]?.[x] === '#';
const ramp = (d, e) => [[219, 15, 0], [178, 15, d], [219, d + 8, 0], [178, d + 8, d], [177, d + 8, d], [176, d + 8, d], [219, d, 0], [178, d, e], [177, d, e], [176, d, e], [219, e, 0], [178, e, 0]];
const ramps = [[2, 6], [3, 1], [6, 4], [5, 4]].map(p => ramp(...p));
const copper = [9, 13, 13, 5, 12, 12, 14, 14];
const scroller = 'WELCOME TO PHOSPHOR DRAW ...   HALF BLOCKS, FULL BLOCKS AND EVERY SHADE IN BETWEEN ...   RESPECT TO THEDRAW, ACIDDRAW AND EVERYONE WHO EVER WATCHED A LOGO ARRIVE ONE LINE AT A TIME ...   NOW DRAW SOMETHING!          ';

let seed = 1994;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({ length: 150 }, () => ({ x: random() * 640, y: random() * 304 | 0, d: 1 + (random() * 3 | 0) }));

function drawIntro(g, t) {
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.fillStyle = '#000'; g.fillRect(0, 0, 640, 304);
  for (const s of stars) {
    g.fillStyle = ['#555', '#aaa', '#fff'][s.d - 1];
    g.fillRect(Math.floor((((s.x - t * s.d * 14) % 640) + 640) % 640), s.y, s.d > 2 ? 2 : 1, 1);
  }
  const say = (text, x, y, fg) => [...text].forEach((c, i) => c !== ' ' && glyph(g, CP437[c] ?? c.charCodeAt(0), (x + i) * 8, y * 16, fg, null));
  say('CONNECT 14400/ARQ/V32bis', 2, 0, 10);
  say('80x25 ■ 16 colours ■ cp437', 52, 0, 3);
  for (let x = 0; x < 80; x++) {
    const c = [15, 14, 6, 12, 4, 8][Math.min(5, Math.abs(x - 39.5) / 40 * 6 | 0)];
    glyph(g, 223, x * 8, 20, c, null); glyph(g, 223, x * 8, 296, c, null);
  }
  const sweep = (t * 42) % 190 - 10;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 80; x++) {
    const top = inLogo(x, y * 2), bottom = inLogo(x, y * 2 + 1), px = x * 8, py = 48 + y * 16;
    if (!top && !bottom) {
      if (inLogo(x - 1, y * 2 - 2) || inLogo(x - 1, y * 2 - 1)) glyph(g, 177, px, py, 8, null);
      continue;
    }
    const r = ramps[Math.max(0, t / 5 - x / 160 - y / 60 | 0) % 4];
    let level = 1.5 + y * 1.35 + 1.4 * Math.sin(x * .16 + t * 1.8);
    if (Math.abs(x + y * 1.6 - sweep) < 3) level -= 5;
    const [ch, fg, bg] = r[Math.min(11, Math.max(0, level | 0))];
    if (top && bottom) glyph(g, ch, px, py, fg, bg); else glyph(g, top ? 223 : 220, px, py, fg, 0);
  }
  say('▓▒░   D  R  A  W   ░▒▓', 29, 12, 15);
  if (still.matches) return;
  const shift = t * 90 % (scroller.length * 16 + 640);
  [...scroller].forEach((c, i) => {
    const x = 640 + i * 16 - shift;
    if (x < -16 || x > 640 || c === ' ') return;
    const y = 238 + Math.sin(x * .014 + t * 2.4) * 11;
    glyph(g, c.charCodeAt(0), x, Math.round(y), copper[Math.max(0, Math.min(7, (y - 226) / 3 | 0))], null, 2);
  });
}

const intro = document.getElementById('intro'), ig = intro.getContext('2d'), pause = document.getElementById('pause');
let clock = 1.2, last = 0, stopped = false, seen = true;
const running = () => !stopped && seen && !still.matches && !document.hidden;
let going = false;
function update() {
  pause.hidden = still.matches;
  if (going || !running()) return;
  going = true; last = performance.now();
  requestAnimationFrame(function loop(now) {
    const dt = (now - last) / 1000;
    if (dt >= 1 / 40) { last = now; clock += Math.min(.1, dt); drawIntro(ig, clock); }
    if (running()) requestAnimationFrame(loop); else going = false;
  });
}
drawIntro(ig, still.matches ? 4 : clock);
new IntersectionObserver(e => { seen = e[0].isIntersecting; update(); }).observe(intro);
document.addEventListener('visibilitychange', update);
still.addEventListener('change', () => { drawIntro(ig, clock); update(); });
pause.addEventListener('click', () => { stopped = !stopped; words(); update(); });

// ---- A drawing arriving over a modem ----

const mg = document.getElementById('modem').getContext('2d'), cells = bytes(DEMO.cells), count = DEMO.width * DEMO.rows, line = document.getElementById('line');
const cell = i => glyph(mg, cells[i * 2], i % DEMO.width * 8, (i / DEMO.width | 0) * 16, cells[i * 2 + 1] & 15, cells[i * 2 + 1] >> 4);
for (let i = 0; i < count; i++) cell(i);
let call = 0;
document.querySelector('.dial').hidden = false;
document.querySelectorAll('[data-baud]').forEach(b => b.addEventListener('click', () => {
  const id = ++call, baud = +b.dataset.baud, start = performance.now();
  // Eight data bits plus start and stop: ten bits for each byte of the .ans file.
  const seconds = DEMO.bytes * 10 / baud;
  mg.fillStyle = '#000'; mg.fillRect(0, 0, 512, 288);
  line.textContent = 'CONNECT ' + baud;
  let done = 0;
  requestAnimationFrame(function step(now) {
    if (id !== call) return;
    const upto = Math.min(count, (now - start) / 1000 / seconds * count | 0);
    while (done < upto) cell(done++);
    if (done < count) return requestAnimationFrame(step);
    line.textContent = no() ? `Ferdig på ${seconds.toFixed(1).replace('.', ',')} sekunder` : `Done in ${seconds.toFixed(1)} seconds`;
  });
}));

// ---- Photo and ANSI side by side ----

const slide = document.getElementById('slide');
slide.addEventListener('input', () => slide.parentElement.style.setProperty('--at', slide.value + '%'));

// ---- English and Norwegian, with the choice shared with the rest of the site ----

const lang = document.getElementById('lang'), saved = (() => { try { return localStorage.getItem('lang'); } catch { return null; } })();
let current = saved === 'en' || saved === 'no' ? saved : navigator.languages.some(l => /^(nb|nn|no)\b/i.test(l)) ? 'no' : 'en';
const no = () => current === 'no';
const texts = [...document.querySelectorAll('[data-no]')].map(el => [el, el.innerHTML, el.dataset.no]);
const alts = [...document.querySelectorAll('[data-no-alt]')].map(el => [el, el.alt, el.dataset.noAlt]);
const label = [slide.getAttribute('aria-label'), slide.dataset.noLabel];
const titles = [document.title, 'Phosphor Draw: tegneprogram for ANSI- og ASCII-kunst på Mac'];
function words() {
  const n = no();
  document.documentElement.lang = n ? 'nb' : 'en';
  document.title = titles[+n];
  for (const [el, en, nb] of texts) el.innerHTML = n ? nb : en;
  for (const [el, en, nb] of alts) el.alt = n ? nb : en;
  slide.setAttribute('aria-label', label[+n]);
  lang.textContent = n ? 'English' : 'Norsk'; lang.lang = n ? 'en' : 'nb';
  lang.setAttribute('aria-label', n ? 'Switch to English' : 'Bytt til norsk');
  if (stopped) pause.textContent = n ? 'Start bevegelsen' : 'Start the motion';
}
lang.hidden = false;
lang.addEventListener('click', () => { current = no() ? 'en' : 'no'; try { localStorage.setItem('lang', current); } catch {} line.textContent = ''; words(); });
words();
update();

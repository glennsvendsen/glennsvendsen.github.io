// Renders the Phosphor Draw card: clips/phosphordraw.mp4 and phosphordraw-cover.jpg (its first frame).
// Run from the repo root:  node assets-src/make_phosphor_clip.mjs   (needs ffmpeg)
// The logo, font and palette come from phosphor-draw/, so the card always matches the page.
// Loop: logo with rolling colours -> the Lofoten photo -> a line sweeps it into ANSI ->
// Glenn's drawing "Lilly Olava" (lilly-olava.png, from the app) scrolls from the name to the face -> the logo again.
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { FONT, PALETTE } from '../phosphor-draw/art.js';

const W = 720, H = 450, FPS = 24, SECONDS = 11.5;
const font = Buffer.from(FONT, 'base64');
const rgb = PALETTE.map(c => [c >> 16, c >> 8 & 255, c & 255]);

// The logo's bitmap and shading, straight from the page's script.
const page = readFileSync('phosphor-draw/page.js', 'utf8');
const part = page.slice(page.indexOf('const F ='), page.indexOf('const copper'));
const { inLogo, ramps } = new Function(part + 'return { inLogo, ramps };')();

const picture = file => execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `crop=${W}:${H}:80:154`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e8 });
const photo = picture('phosphor-draw/img/lofoten.jpg'), ansi = picture('phosphor-draw/img/lofoten-ansi.png');
// Taller than the card. The dots are blended a little first, so they do not flicker while it scrolls.
const tall = execFileSync('ffmpeg', ['-v', 'error', '-i', 'assets-src/lilly-olava.png', '-vf', `gblur=sigma=0.7,scale=${W}:-1:flags=lanczos`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e8 });
const lilly = y => tall.subarray(Math.round(y) * W * 3, (Math.round(y) + H) * W * 3), FACE = 520;

let seed = 1994;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const stars = Array.from({ length: 170 }, () => ({ x: random() * W, y: random() * H | 0, d: 1 + (random() * 3 | 0) }));
const TEXT = "DRAW LIKE IT'S 1994 ...   16 COLOURS, 256 CHARACTERS ...   ", copper = [9, 13, 13, 5, 12, 12, 14, 14];

function rect(f, x, y, w, h, c) {
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) f.set(c, (j * W + i) * 3);
}
function glyph(f, ch, x, y, fg, bg, s = 1) {
  if (bg !== null) rect(f, x, y, 8 * s, 16 * s, rgb[bg]);
  for (let r = 0; r < 16; r++) for (let b = 0; b < 8; b++) if (font[ch * 16 + r] & 128 >> b) rect(f, x + b * s, y + r * s, s, s, rgb[fg]);
}
function logoScene(t) {
  const f = Buffer.alloc(W * H * 3);
  for (const s of stars) rect(f, Math.floor(((s.x - t * s.d * 16) % W + W) % W), s.y, s.d, s.d > 1 ? 2 : 1, rgb[[8, 7, 15][s.d - 1]]);
  for (let x = 0; x < 90; x++) for (const y of [28, 398]) glyph(f, 220, x * 8, y, [15, 14, 6, 12, 4, 8][Math.min(5, Math.abs(x - 44.5) / 45 * 6 | 0)], null);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 81; x++) {
    const top = inLogo(x, y * 2), bottom = inLogo(x, y * 2 + 1), px = 40 + x * 8, py = 88 + y * 16;
    if (!top && !bottom) {
      if (inLogo(x - 1, y * 2 - 2) || inLogo(x - 1, y * 2 - 1)) glyph(f, 177, px, py, 8, null);
      continue;
    }
    let level = 1.5 + y * 1.35 + 1.4 * Math.sin(x * .16 + t * 1.8);
    if (Math.abs(x + y * 1.6 - (t * 60 - 12)) < 3) level -= 5;
    const [ch, fg, bg] = ramps[Math.max(0, t / 1.4 - x / 160 - y / 60 | 0) % 4][Math.min(11, Math.max(0, level | 0))];
    if (top && bottom) glyph(f, ch, px, py, fg, bg); else glyph(f, top ? 223 : 220, px, py, fg, 0);
  }
  [...'DRAW'].forEach((c, i) => glyph(f, c.charCodeAt(0), 264 + i * 56, 252, 15, null, 3));
  for (let i = 0; i < TEXT.length * 2; i++) {
    const x = Math.round(i * 16 - t * 90 + 24), c = TEXT[i % TEXT.length];
    if (x < -16 || x > W || c === ' ') continue;
    const y = 340 + Math.sin(x * .014 + t * 2.4) * 11;
    glyph(f, c.charCodeAt(0), x, Math.round(y), copper[Math.max(0, Math.min(7, (y - 328) / 3 | 0))], null, 2);
  }
  return f;
}
/** b written over a one character at a time, row by row, the way a modem would. */
function arrive(a, b, k) {
  const f = Buffer.from(a), upto = k * 90 * 29, row = upto / 90 | 0, x = (upto % 90 | 0) * 8;
  for (let y = 0; y < H; y++) {
    const r = y >> 4, end = r < row ? W : r === row ? x : 0;
    b.copy(f, y * W * 3, y * W * 3, (y * W + end) * 3);
  }
  return f;
}
function sweep(k) {
  const f = Buffer.from(photo), at = Math.round(W * k * k * (3 - 2 * k));
  for (let y = 0; y < H; y++) ansi.copy(f, y * W * 3, y * W * 3, (y * W + at) * 3);
  if (k > 0 && k < 1) rect(f, at - 2, 0, 5, H, rgb[11]);
  return f;
}
const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
function frame(t) {
  if (t < 3.4) return logoScene(t);
  if (t < 3.9) return arrive(logoScene(t), photo, (t - 3.4) / .5);
  if (t < 6.2) return sweep(Math.min(1, Math.max(0, (t - 4.1) / 1.2)));
  if (t < 6.8) return arrive(ansi, lilly(0), (t - 6.2) / .6);
  if (t < 10.9) return lilly(FACE * ease((t - 7.6) / 1.8));
  return arrive(lilly(FACE), logoScene(t - SECONDS), (t - 10.9) / .6);
}

const raw = ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-'];
execFileSync('ffmpeg', [...raw, '-frames:v', '1', '-q:v', '4', 'phosphordraw-cover.jpg'], { input: frame(0) });
const out = spawn('ffmpeg', [...raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', process.argv[2] || '31', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', 'clips/phosphordraw.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < SECONDS * FPS; i++) if (!out.stdin.write(frame(i / FPS))) await new Promise(r => out.stdin.once('drain', r));
out.stdin.end();

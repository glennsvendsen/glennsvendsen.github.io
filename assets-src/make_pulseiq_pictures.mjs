// Renders the pictures for PulseIQ: the page's screens (pulseiq/img/en|no/*.webp), icon.png and og-image.png, and the
// project card's pulseiq-cover.jpg.
// Run from the repo root:  node assets-src/make_pulseiq_pictures.mjs FOLDER   (needs Google Chrome)
// FOLDER holds the app's own drawings with sample data, never real health data: m-en, m-no (Mac: window-today, menubar, icon)
// and p-en, p-no (iPhone: today, this-week, development, forecast, running, and start, a screenshot of the start screen), and
// figures (the app's drawn figures). The screens come from the app's snapshot modes.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const from = resolve(process.argv[2]), dir = mkdtempSync(join(tmpdir(), 'pulse-'));
const url = f => { const p = join(from, f); if (!existsSync(p)) throw new Error('missing ' + p); return 'data:image/png;base64,' + readFileSync(p).toString('base64'); };
const font = 'data:font/woff2;base64,' + readFileSync('fonts/instrument-sans.woff2').toString('base64');
// name, file, crop x y w h, width out. A crop of null is the whole picture. 'card' finds the white card at that height.
const screens = l => [
  ['mac', `m-${l}/window-today.png`, null, 1840], ['menubar', `m-${l}/menubar.png`, null, 620],
  ['today', `p-${l}/today.png`, [0, 0, 804, 1640], 640], ['week', `p-${l}/this-week.png`, [0, 0, 804, 1640], 640], ['progress', `p-${l}/development.png`, [0, 0, 804, 1640], 640],
  ['start', `p-${l}/start.png`, null, 640], ['forecast', `p-${l}/forecast.png`, [33, 130, 738, 917], 738], ['heart', `p-${l}/running.png`, 'card', 738],
];
writeFileSync(join(dir, 'page.html'), `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:IS;src:url(${font});font-weight:400 600}
*{box-sizing:border-box;margin:0} body{overflow:hidden;font-family:IS}
.stage{position:relative;overflow:hidden;background:radial-gradient(90% 120% at 78% 8%,#12474a 0,#141b20 52%,#0a0d10 100%);color:#fff}
.stage img{position:absolute;display:block} .mac{border-radius:1.1%/1.5%;box-shadow:0 24px 60px #0009}
.bar{box-shadow:0 14px 40px #000c,0 0 0 1px #fff3}
.phone{position:absolute;overflow:hidden;background:#f6f6f6;border:solid #0b0d0f;box-shadow:0 0 0 1.5px #59636b,0 22px 50px #000b} .phone img{position:static;width:100%}
.cover{width:720px;height:450px}.og{width:1200px;height:630px}
</style><body></body>`);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + join(dir, 'chrome'), '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise(done => { let log = ''; chrome.stderr.on('data', d => { log += d; const m = log.match(/ws:\/\/[^:]+:(\d+)/); if (m) done(m[1]); }); });
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0; const waiting = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async code => { const m = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description); return m.result?.result?.value; };
const save = (file, data) => { writeFileSync(file, Buffer.from(data, 'base64')); console.log(file, Math.round(data.length * .75 / 1024) + ' KB'); };
async function shoot(file, html, width, height, format) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await run(`document.body.innerHTML=${JSON.stringify(html)}; Promise.all([document.fonts.load('600 40px IS'),...[...document.images].map(i=>i.decode())]).then(()=>1)`);
  save(file, (await send('Page.captureScreenshot', format === 'jpeg' ? { format, quality: 86 } : { format })).result.data);
}
try {
  await send('Page.enable'); await send('Page.navigate', { url: 'file://' + join(dir, 'page.html') });
  while (await run('document.readyState') !== 'complete') await new Promise(r => setTimeout(r, 100));
  await run(`window.cut=async(src,crop,out,type,round)=>{const i=new Image;i.src=src;await i.decode();
    if(crop==='card'){ // the second white card down the page
      const c=new OffscreenCanvas(1,i.height).getContext('2d');c.drawImage(i,-52,0);const d=c.getImageData(0,0,1,i.height).data,on=y=>d[y*4]>250;let y=0,n=0,a=0;
      for(;y<i.height;y++) if(on(y)){a=y;while(on(y))y++;if(y-a>300&&++n===2)break} crop=[34,a,736,y-a]}
    const[x,y,w,h]=crop||[0,0,i.width,i.height],c=document.createElement('canvas');c.width=out||=Math.round(w*Math.min(1,440/h));c.height=Math.round(h*out/w);const g=c.getContext('2d');g.imageSmoothingQuality='high';if(round){g.beginPath();g.roundRect(0,0,c.width,c.height,round*out);g.clip()}g.drawImage(i,x,y,w,h,0,0,c.width,c.height);
    return [c.toDataURL(type||'image/webp',.86).split(',')[1],c.width,c.height]}`);
  for (const l of ['en', 'no']) {
    mkdirSync(`pulseiq/img/${l}`, { recursive: true });
    for (const [name, file, crop, out] of screens(l)) { const [data, w, h] = await run(`cut(${JSON.stringify(url(file))},${JSON.stringify(crop)},${out})`); save(`pulseiq/img/${l}/${name}.webp`, data); console.log('  ', w, h); }
  }
  mkdirSync('pulseiq/img/figures', { recursive: true });
  for (const f of ['ready', 'strength', 'climb', 'rest', 'ill', 'cheer']) { const [data, w, h] = await run(`cut(${JSON.stringify(url(`figures/figure-${f}.png`))},null,0)`); save(`pulseiq/img/figures/${f}.webp`, data); console.log('  ', w, h); }
  save('pulseiq/icon.png', (await run(`cut(${JSON.stringify(url('m-en/icon.png'))},[200,200,1648,1648],256,'image/png',.2257)`))[0]);
  const mac = url('m-en/window-today.png'), bar = url('m-en/menubar.png'), phone = url('p-en/start.png'), icon = 'data:image/png;base64,' + readFileSync('pulseiq/icon.png').toString('base64');
  const trio = (mx, my, mw, px, py, pw, bx, by, bw) => `<img class=mac src="${mac}" style="left:${mx}px;top:${my}px;width:${mw}px"><img class=bar src="${bar}" style="left:${bx}px;top:${by}px;width:${bw}px;border-radius:${bw * .045}px"><div class=phone style="left:${px}px;top:${py}px;width:${pw}px;height:${pw * 2.12}px;border-width:${pw * .032}px;border-radius:${pw * .16}px"><img src="${phone}"></div>`;
  await shoot('pulseiq-cover.jpg', `<div class="stage cover">${trio(36, 58, 560, 500, 104, 176, 62, 216, 190)}</div>`, 720, 450, 'jpeg');
  await shoot('pulseiq/og-image.png', `<div class="stage og"><img src="${icon}" style="left:64px;top:64px;width:92px"><p style="position:absolute;left:64px;top:196px;font:600 76px/1.04 IS;letter-spacing:-.03em">An app with<br>one user.</p><p style="position:absolute;left:66px;top:392px;width:400px;font:400 27px/1.4 IS;color:#ffffffc4">PulseIQ, my own health and running app. Private, and not for download.</p>${trio(560, 92, 760, 900, 190, 232, 520, 366, 236)}</div>`, 1200, 630, 'png');
} finally { chrome.kill(); await new Promise(r => setTimeout(r, 300)); rmSync(dir, { recursive: true, force: true }); }

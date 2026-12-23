// Renders the pictures for Font Sheriff: the project card (clips/fontsheriff.mp4, fontsheriff-cover.jpg), the page's
// og-image.png, and the installer window's background in the app's own repository (../Font-creator).
// Run from the repo root:  node assets-src/make_fontsheriff_pictures.mjs   (needs ffmpeg, Google Chrome and ../Font-creator)
// The fonts are made on the spot by the app's own code, one for every small step of the slider, so the clip moves smoothly.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const APP = '../Font-creator', FPS = 24, STEP = 20, dir = mkdtempSync(join(tmpdir(), 'sheriff-'));
const kinds = {
  slab: ['kind=serif', 'width=0.85', 'contrast=0.05', 'stress=0', 'bracket=0', 'thick=0.95', 'length=0.5', 'dots=0'],
  sans: ['kind=sans'], script: ['kind=script', 'contrast=0.55', 'xheight=0.6', 'loops=0', 'slant=16', 'round=0.3'],
};
const names = ['Thin', 'ExtraLight', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold', 'Black'];
execFileSync('swift', ['build', '-c', 'release', '--product', 'fontproof'], { cwd: APP, stdio: 'ignore' });
let css = '';
for (const [kind, settings] of Object.entries(kinds)) for (let w = 100; w <= 900; w += STEP) {
  const family = kind + w, line = execFileSync(join(APP, '.build/release/fontproof'), [dir, 'family=' + family, 'weight=' + w, 'text=x', ...settings]).toString();
  css += `@font-face{font-family:${family};src:url(data:font/woff2;base64,${readFileSync(join(dir, line.split(':')[0] + '.woff2')).toString('base64')})}`;
}
const icon = 'data:image/png;base64,' + readFileSync(join(APP, 'build/AppIcon.iconset/icon_256x256@2x.png')).toString('base64');

writeFileSync(join(dir, 'page.html'), `<!doctype html><meta charset=utf-8><style>${css}
*{box-sizing:border-box} body{margin:0;color:#14171f;background:#f7b731;overflow:hidden}
.card{width:720px;height:450px;position:relative} .card p{position:absolute;left:44px;margin:0;white-space:nowrap;line-height:1}
.track{position:absolute;left:48px;right:48px;top:398px;height:4px;background:currentColor} .knob{position:absolute;top:-15px;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:#fff;border:9px solid #f4573a;box-shadow:0 0 0 4px currentColor}
.card.sans{background:#f4573a}.card.sans .knob{border-color:#f7b731} .card.script{background:#14171f;color:#f7b731}
.og{width:1200px;height:630px;position:relative;font:118px/1.05 slab900} .og p{position:absolute;margin:0;left:68px;top:54px} .og img{position:absolute;right:56px;bottom:48px;width:236px} .og small{position:absolute;left:72px;bottom:62px;font:38px/1.3 sans500}
.disk{width:720px;height:464px;position:relative} .disk p{position:absolute;margin:0;left:0;right:0;top:44px;text-align:center;font:46px/1 slab900} .disk small{position:absolute;left:0;right:0;bottom:44px;text-align:center;font:18px/1 sans500}
.disk svg{position:absolute;left:290px;top:226px}
</style><body></body><script>
const ease=k=>k*k*(3-2*k), size={slab:176,sans:166,script:184};
// Each style takes over at the thinnest or boldest point of the last one, like a hand running the slider back and forth.
const parts=[['slab',900,900,.7],['slab',900,100,1.5],['sans',100,900,1.5],['sans',900,900,.5],['script',900,100,1.5],['script',100,900,1.5],['script',900,900,.5]];
window.seconds=parts.reduce((s,p)=>s+p[3],0);
window.card=t=>{let p; for(p of parts){ if(t<p[3]) break; t-=p[3]; } const [k,a,b,d]=p, w=a+(b-a)*ease(Math.min(1,t/d)), f=Math.round(w/${STEP})*${STEP};
 document.body.innerHTML='<div class="card '+k+'"><p style="font:'+size[k]+'px/1 '+k+f+';top:18px">Font</p><p style="font:'+size[k]+'px/1 '+k+f+';top:184px">Sheriff</p><div class=track><i class=knob style="left:'+(w-100)/8+'%"></i></div></div>';};
window.og=()=>{document.body.innerHTML='<div class=og><p>There’s a new<br>sheriff in<br>Type Town.</p><small>Font Sheriff. Make your own fonts<br>on the Mac.</small><img src="${icon}"></div>'};
window.disk=()=>{document.body.innerHTML='<div class=disk><p>Saddle up</p><svg width=140 height=60><path d="M8 30H122" stroke="#14171f" stroke-width=7 /><path d="M96 6L128 30L96 54" fill=none stroke="#14171f" stroke-width=7 /><circle cx=11 cy=30 r=7 fill=#fff stroke=#f4573a stroke-width=5 /></svg><small>Drag the star to Applications</small></div>'};
window.ready=Promise.all([...document.fonts].map(f=>f.load()));
</script>`);

// One Chrome window, driven over its debugging port, draws every frame.
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + join(dir, 'chrome'), '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise(done => { let log = ''; chrome.stderr.on('data', d => { log += d; const m = log.match(/ws:\/\/[^:]+:(\d+)/); if (m) done(m[1]); }); });
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0; const waiting = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); waiting.delete(m.id); };
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async code => (await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true })).result?.value;
async function shoot(code, width, height, scale) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  await run(`${code}; Promise.all([...document.images].map(i=>i.decode())).then(()=>1)`);
  return Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
}
try {
  await send('Page.enable'); await send('Page.navigate', { url: 'file://' + join(dir, 'page.html') });
  while (await run('document.readyState') !== 'complete' || !(await run('!!window.ready'))) await new Promise(r => setTimeout(r, 100));
  await run('window.ready.then(()=>1)');

  writeFileSync('font-sheriff/og-image.png', await shoot('og()', 1200, 630, 1));
  for (const s of [1, 2]) writeFileSync(join(dir, `disk${s}.png`), await shoot('disk()', 720, 464, s));
  for (const s of [1, 2]) execFileSync('sips', ['-s', 'dpiWidth', String(72 * s), '-s', 'dpiHeight', String(72 * s), join(dir, `disk${s}.png`)], { stdio: 'ignore' });
  execFileSync('tiffutil', ['-cathidpicheck', join(dir, 'disk1.png'), join(dir, 'disk2.png'), '-out', join(APP, 'Resources/installer.tiff')], { stdio: 'ignore' });

  const png = ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-r', String(FPS), '-i', '-'], seconds = await run('window.seconds');
  execFileSync('ffmpeg', [...png, '-frames:v', '1', '-q:v', '3', 'fontsheriff-cover.jpg'], { input: await shoot('card(0)', 720, 450, 1) });
  const out = spawn('ffmpeg', [...png, '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', 'clips/fontsheriff.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < seconds * FPS; i++) if (!out.stdin.write(await shoot(`card(${i / FPS})`, 720, 450, 1))) await new Promise(r => out.stdin.once('drain', r));
  out.stdin.end(); await new Promise(r => out.on('close', r));
} finally {
  ws.close(); chrome.kill(); await new Promise(r => chrome.exitCode === null && chrome.signalCode === null ? chrome.on('exit', r) : r());
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
}

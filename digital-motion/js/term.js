// Tekstmodus 80x25 med ekte VGA-font. Skriver i "modemfart" via en kø.
import {FONT} from './art.js';
export const PAL=['000000','0000aa','00aa00','00aaaa','aa0000','aa00aa','aa5500','aaaaaa','555555','5555ff','55ff55','55ffff','ff5555','ff55ff','ffff55','ffffff'].map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const HI='ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜøØ₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';
// øØ ligger på 0x9B/0x9D slik som i nordisk tegnsett 865
const MAP=new Map();[...'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ'].forEach((c,i)=>MAP.set(c,128+i));MAP.set('ø',0x9b);MAP.set('Ø',0x9d);
[...HI.slice(HI.indexOf('á'))].forEach((c,i)=>MAP.set(c,160+i));
Object.entries({'►':16,'◄':17,'↕':18,'↑':24,'↓':25,'→':26,'←':27,'▲':30,'▼':31,'♪':13,'♫':14,'☺':1,'♥':3,'•':7,'–':45,'—':45,'“':34,'”':34,'’':39}).forEach(([c,n])=>MAP.set(c,n));
export const enc=c=>{const n=c.charCodeAt(0);return n<127?n:MAP.get(c)??63};
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const F=bytes(FONT),G=new Uint8Array(256*144),COV=new Float32Array(256);
for(let i=0;i<G.length;i++){G[i]=F[i>>3]>>(7-i%8)&1;COV[i/144|0]+=G[i]/144}
const P32=PAL.map(([r,g,b])=>(255<<24|b<<16|g<<8|r)>>>0);

function cell(buf,w,px,py,ch,at){const f=P32[at&15],b=P32[at>>4&15];let g=ch*144;for(let y=0;y<16;y++){let o=(py+y)*w+px;for(let x=0;x<9;x++)buf[o++]=G[g++]?f:b}}
export function decode(a){return a.cells||=bytes(a.d)}
/** Tegner et helt kunstverk til et canvas (brukes til plakatene) */
export function artCanvas(a){const d=decode(a),c=document.createElement('canvas');c.width=720;c.height=a.rows*16;const x=c.getContext('2d'),im=x.createImageData(720,c.height),b=new Uint32Array(im.data.buffer);
 for(let i=0;i<a.rows*80;i++)cell(b,720,i%80*9,(i/80|0)*16,d[i*2],d[i*2+1]);x.putImageData(im,0,0);return c}
/** Tekst i DOS-font til et vilkårlig canvas */
export function dosText(s,color,scale=1){const c=document.createElement('canvas');c.width=s.length*9;c.height=16;const x=c.getContext('2d');x.fillStyle=color;[...s].forEach((h,i)=>{const g=enc(h)*144;for(let k=0;k<144;k++)if(G[g+k])x.fillRect(i*9+k%9,k/9|0,1,1)});return c}

export const ABORT=Symbol('abort');
export class Term{
 constructor(){this.canvas=document.createElement('canvas');this.canvas.width=720;this.canvas.height=400;this.ctx=this.canvas.getContext('2d');this.img=this.ctx.createImageData(720,400);this.buf=new Uint32Array(this.img.data.buffer);
  this.ch=new Uint8Array(2000).fill(32);this.at=new Uint8Array(2000).fill(7);this.dirty=new Uint8Array(2000).fill(1);this.any=true;
  this.x=this.y=0;this.attr=7;this.q=[];this.qi=0;this.budget=0;this.cps=3600;this.fast=false;this.keys=[];this.waiters=new Set();this.keyw=null;this.cursor=true;this.blink=0;this.wait=0;this.last=7;this.activity=0;this.onbyte=null;this.bottom=25}
 // --- direkte tegning
 set(x,y,ch,at){if(x<0||y<0||x>79||y>24)return;const i=y*80+x;if(this.ch[i]!==ch||this.at[i]!==at){this.ch[i]=ch;this.at[i]=at;this.dirty[i]=1;this.any=true}}
 str(x,y,s,at=7){for(let i=0;i<s.length;i++){if(s[i]==='@'&&s[i+1]==='X'){at=parseInt(s.slice(i+2,i+4),16);i+=3;continue}this.set(x++,y,enc(s[i]),at)}return x}
 fill(x,y,w,h,ch=32,at=7){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,ch,at)}
 cls(at=7){this.fill(0,0,80,25,32,at);this.x=this.y=0;this.attr=7}
 nl(){this.x=0;if(++this.y>=this.bottom){this.y=this.bottom-1;const n=this.bottom*80;this.ch.copyWithin(0,80,n);this.at.copyWithin(0,80,n);this.ch.fill(32,n-80,n);this.at.fill(7,n-80,n);this.dirty.fill(1);this.any=true}}
 // --- kø
 push(s,at){if(at!==undefined)this.q.push({a:at});for(let i=0;i<s.length;i++){const c=s[i];if(c==='@'&&s[i+1]==='X'){this.q.push({a:parseInt(s.slice(i+2,i+4),16)});i+=3}else if(c==='\n')this.q.push(-1);else this.q.push(enc(c))}}
 #p(reg){return new Promise((res,rej)=>{const w={rej};this.waiters.add(w);reg(v=>{this.waiters.delete(w);res(v)})})}
 drain(){return this.#p(r=>this.q.push({cb:r}))}
 out(s,at){this.push(s,at);return this.drain()}
 ln(s='',at){return this.out(s+'\n',at)}
 clear(){this.q.push({cls:1})}
 sleep(s){this.q.push({w:s});return this.drain()}
 art(a){const d=decode(a);for(let y=0;y<a.rows;y++){let l=79;while(l>=0&&d[(y*80+l)*2]===32&&d[(y*80+l)*2+1]<16)l--;for(let x=0;x<=l;x++)this.q.push({c:d[(y*80+x)*2],t:d[(y*80+x)*2+1]});this.q.push(-1)}this.q.push({a:7});return this.drain()}
 abort(){this.q=[];this.qi=0;this.wait=0;this.fast=false;this.keys=[];this.keyw=null;this.bottom=25;this.cursor=true;const w=[...this.waiters];this.waiters.clear();w.forEach(e=>e.rej(ABORT))}
 get busy(){return this.qi<this.q.length}
 press(k){if(this.busy){this.fast=true;this.wait=0;if(k==='Enter'||k===' '||k==='Escape')return}
  if(this.keyw){const f=this.keyw;this.keyw=null;f(k)}else if(this.keys.length<16)this.keys.push(k)}
 key(){this.fast=false;if(this.keys.length)return Promise.resolve(this.keys.shift());return this.#p(r=>this.keyw=r)}
 /** old: tidligere linjer, hentes med pil opp. 'cmd:X' fra knappene skriver X og Enter. */
 async line(max=24,old){let s='',h=old?.length;const put=v=>{while(s){s=s.slice(0,-1);this.x--;this.set(this.x,this.y,32,this.attr)}for(const c of v)this.set(this.x++,this.y,enc(c),this.attr);s=v};
  for(;;){const k=await this.key();if(k.startsWith('cmd:'))put(k.slice(4));if(k==='Enter'||k.startsWith('cmd:')){this.nl();if(old&&s.trim()&&old[old.length-1]!==s)old.push(s);return s}
   if(k==='Backspace')put(s.slice(0,-1));else if(old&&(k==='ArrowUp'||k==='ArrowDown')){h=Math.max(0,Math.min(old.length,h+(k==='ArrowUp'?-1:1)));put(old[h]||'')}
   else if(k.length===1&&s.length<max){s+=k;this.set(this.x++,this.y,enc(k),this.attr)}}}
 tick(dt){this.blink+=dt;this.activity=Math.max(0,this.activity-dt*6);
  if(this.wait>0&&!this.fast){this.wait-=dt;return}
  this.budget=Math.min(this.budget+dt*this.cps,this.cps*.1);if(this.fast)this.budget=1e5;let n=0;
  while(this.qi<this.q.length&&this.budget>0){const o=this.q[this.qi++];
   if(typeof o==='number'){if(o===-1){this.nl();this.budget-=2}else{if(this.x>79)this.nl();this.set(this.x++,this.y,o,this.attr);this.budget--;n++}}
   else if(o.c!==undefined){this.set(this.x++,this.y,o.c,o.t);this.budget-=o.t===this.last?1:9;this.last=o.t;n++}
   else if(o.a!==undefined)this.attr=o.a;
   else if(o.cls)this.cls();
   else if(o.w){if(!this.fast){this.wait=o.w;break}}
   else if(o.cb){o.cb();break}}
  if(this.qi>=this.q.length&&this.q.length){this.q=[];this.qi=0;this.budget=0}
  if(n){this.activity=1;this.onbyte?.(n)}}
 /** returnerer true når canvaset er endret */
 render(){const cur=this.cursor&&this.blink%.53<.27?this.y*80+Math.min(this.x,79):-1;if(cur!==this.pc){if(this.pc>=0)this.dirty[this.pc]=1;if(cur>=0)this.dirty[cur]=1;this.pc=cur;this.any=true}
  if(!this.any)return false;for(let i=0;i<2000;i++)if(this.dirty[i]){this.dirty[i]=0;const px=i%80*9,py=(i/80|0)*16;cell(this.buf,720,px,py,this.ch[i],this.at[i]);if(i===cur)for(let y=13;y<15;y++)for(let x=0;x<9;x++)this.buf[(py+y)*720+px+x]=P32[7]}
  this.ctx.putImageData(this.img,0,0);this.any=false;return true}
 avg(out){let r=0,g=0,b=0;for(let i=0;i<2000;i+=3){const c=COV[this.ch[i]],f=PAL[this.at[i]&15],k=PAL[this.at[i]>>4&15];r+=f[0]*c+k[0]*(1-c);g+=f[1]*c+k[1]*(1-c);b+=f[2]*c+k[2]*(1-c)}const n=667*255;out[0]=r/n;out[1]=g/n;out[2]=b/n;return out}
}

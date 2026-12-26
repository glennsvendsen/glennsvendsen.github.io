// To hjemmelagde TV-serier i nittitallsånd, tegnet bilde for bilde på et 480x360-lerret. Alt er egne figurer og titler.
import {t as L} from './lang.js';
export const W=480,H=360;
const PI=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const seeded=s=>()=>(s=s*16807%2147483647)/2147483647,grad=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()};
/** Lem med ulik tykkelse i hver ende. */
const limb=(c,x0,y0,r0,x1,y1,r1)=>{const a=Math.atan2(y1-y0,x1-x0),d=Math.hypot(x1-x0,y1-y0)||1,b=Math.acos(cl((r0-r1)/d,-1,1));c.beginPath();c.arc(x0,y0,r0,a+b,a-b+2*PI);c.arc(x1,y1,r1,a-b,a+b);c.closePath();c.fill()};
const title=(c,s,y,size,k,fill,edge)=>{c.save();c.translate(W/2,y);c.transform(1,0,-.18,1,0,0);c.scale(k,k);c.font=`italic 900 ${size}px "Arial Black",Impact,Arial`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.fillStyle='rgba(0,0,0,.45)';c.fillText(s,5,6);c.strokeStyle=edge;c.lineWidth=size*.17;c.strokeText(s,0,0);c.strokeStyle='#fff6d8';c.lineWidth=size*.055;c.strokeText(s,0,0);c.fillStyle=fill(c,size);c.fillText(s,0,0);c.restore()};
const sub=(c,s)=>{c.font='600 19px Arial';c.textAlign='center';c.lineJoin='round';c.strokeStyle='rgba(0,0,0,.85)';c.lineWidth=5;c.strokeText(s,W/2,H-30);c.fillStyle='#fdfbe6';c.fillText(s,W/2,H-30)};

// ---------- 1: SUNSET RESCUE
const HZ=196;let B;
function beach(){const r=seeded(11);
 const sky=mk(W+240,H,(c,w)=>{c.fillStyle=grad(c,0,0,0,HZ,[0,'#3b2a63'],[.34,'#a5406a'],[.66,'#f0703f'],[1,'#ffc76a']);c.fillRect(0,0,w,H);
  for(let i=0;i<26;i++){const y=22+r()*128,x=r()*w,l=50+r()*150;c.fillStyle=`rgba(${y<80?'92,44,98':'255,150,96'},${.12+r()*.22})`;c.beginPath();c.ellipse(x,y,l,2+r()*6,-.02,0,7);c.fill();c.fillStyle='rgba(255,214,150,.2)';c.beginPath();c.ellipse(x,y+3,l*.8,1.4,-.02,0,7);c.fill()}});
 const land=mk(900,120,(c,w,h)=>{for(const[o,a,k]of[[30,'#9d4a5c',1.2],[50,'#6d3150',.8]]){c.fillStyle=a;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=6)c.lineTo(x,h-Math.max(0,(o-x*.055)*k+Math.sin(x*.03+o)*6+Math.sin(x*.011)*9));c.lineTo(w,h);c.fill()}
  });
 const tower=mk(170,220,c=>{const D='#2a1624',R='#ff9a52';c.lineCap='round';for(const[k,o]of[[R,-1.6],[D,0]]){c.strokeStyle=c.fillStyle=k;c.lineWidth=6;c.beginPath();for(const[a,b,d,e]of[[42,218,56,112],[128,218,114,112],[46,190,118,124],[124,190,52,124],[2,218,46,116]]){c.moveTo(a+o,b);c.lineTo(d+o,e)}c.stroke();c.fillRect(34+o,106,102,9);c.fillRect(48+o,56,74,52);c.beginPath();c.moveTo(34+o,58);c.lineTo(44+o,38);c.lineTo(126+o,38);c.lineTo(138+o,58);c.fill();c.lineWidth=2.4;c.strokeRect(34+o,86,102,20);c.beginPath();c.moveTo(118+o,38);c.lineTo(118+o,2);c.stroke()}
  c.fillStyle='#ffb765';c.fillRect(58,66,24,22);c.fillStyle='#2a1624';c.fillRect(69,66,2,22);c.fillStyle='#e3352b';c.fillRect(90,66,20,10);c.font='900 9px Arial';c.fillStyle='#fff';c.fillText('07',94,75)});
 const sand=mk(W*2,110,(c,w,h)=>{c.fillStyle=grad(c,0,0,0,h,[0,'#c9774c'],[.25,'#a85a42'],[1,'#4f2a35']);c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const y=r()*h,x=r()*w;c.fillStyle=r()<.5?'rgba(255,190,120,.16)':'rgba(50,16,30,.2)';c.fillRect(x,y,2+y*.09,1+y*.012)}});
 const soft=mk(220,220,c=>{const g=c.createRadialGradient(110,110,18,110,110,110);g.addColorStop(0,'rgba(255,246,205,1)');g.addColorStop(.2,'rgba(255,226,140,.95)');g.addColorStop(.26,'rgba(255,190,96,.42)');g.addColorStop(1,'rgba(255,130,60,0)');c.fillStyle=g;c.fillRect(0,0,220,220)});
 return{sky,land,tower,sand,soft,fig:mk(300,300,()=>{}),fig2:mk(300,300,()=>{})}}
function sea(c,t,x0,sun){c.fillStyle=grad(c,0,HZ,0,H,[0,'#e98a55'],[.16,'#a44f5c'],[.6,'#4a2a4e'],[1,'#2a1c3c']);c.fillRect(0,HZ,W,H-HZ);
 for(let i=0;i<92;i++){const q=(i*.6180339)%1,y=HZ+1+q*q*88,z=(y-HZ)/88,s=Math.sin(i*12.9)*43758.5,f=s-Math.floor(s),x=sun+(f-.5)*(26+z*190)+Math.sin(t*1.3+i)*5,l=(3+z*24)*(.5+.5*Math.sin(t*(1.6+f)+i*2.1));if(l<1.5)continue;c.fillStyle=`rgba(255,${206-z*40|0},${130-z*40|0},${.85-z*.4})`;c.beginPath();c.ellipse(x,y,l,.7+z*1.3,0,0,7);c.fill()}
 for(let k=0;k<3;k++){const p=(t*.13+k/3)%1,y=HZ+12+p*p*92;c.strokeStyle=`rgba(255,226,196,${Math.sin(p*PI)*.75})`;c.lineWidth=.8+p*4;c.beginPath();for(let x=-10;x<=W+10;x+=10)c.lineTo(x,y+Math.sin((x+x0)*.021+k*2+t*.5)*(1.5+p*6)+Math.sin((x+x0)*.07+k)*p*2);c.stroke()}}
/** Løper sett fra siden, i sakte film. o: farger, hår, bøye. */
function runner(c,ph,o,flat){const F=k=>c.fillStyle=flat||k,skin=o.skin,dk=o.dark,S=Math.sin,C=Math.cos,bob=Math.abs(S(ph))*7,hx=140,hy=158-bob,lean=.17,nx=hx+S(lean)*62,ny=hy-C(lean)*62;
 const leg=(p,k)=>{const a=S(p)*.78+.12,kn=Math.max(.12,.95-C(p-.55)*.95)*(S(p)>.2?.75:1),x1=hx+S(a)*47,y1=hy+C(a)*47,b=a-kn,x2=x1+S(b)*46,y2=y1+C(b)*46,q=b+1.35-cl(kn-.5)*.7;F(k);limb(c,hx,hy,o.f?14:13,x1,y1,8.5);limb(c,x1,y1,8.5,x2,y2,4.6);limb(c,x2,y2,4.6,x2+S(q)*14,y2+C(q)*14,3)};
 const arm=(p,k,hold)=>{const a=S(p)*.85-.05,x0=nx-2,y0=ny+7,x1=x0+S(a)*29,y1=y0+C(a)*29,b=a+1.35+S(p)*.3,x2=x1+S(b)*27,y2=y1+C(b)*27;if(hold){c.save();c.translate(x2,y2+3);c.rotate(.24+S(p)*.12);F('#e2261f');c.beginPath();c.roundRect(-34,-8,64,18,9);c.fill();F('#ff7a4d');c.fillRect(-24,-6,44,3);F('#fff0dc');c.fillRect(-8,-8,5,18);c.fillRect(12,-8,5,18);c.restore()}F(k);limb(c,x0,y0,o.f?7:9,x1,y1,o.f?5:6.4);limb(c,x1,y1,o.f?5:6.4,x2,y2,3.8);circ(c,x2,y2,4.6)};
 leg(ph+PI,dk);arm(ph,dk);
 const tx=(k)=>hx+(nx-hx)*k,ty=k=>hy+(ny-hy)*k;
 leg(ph,skin);
 if(o.f){F('#d8201c');limb(c,hx,hy-1,15,tx(.45),ty(.45),11);limb(c,tx(.45),ty(.45),11,tx(.8),ty(.8),14.5);F(skin);limb(c,tx(.93),ty(.93),9,nx,ny,7.5);F('#d8201c');c.lineWidth=5;c.strokeStyle=flat||'#d8201c';c.beginPath();c.moveTo(tx(.76)+7,ty(.76));c.lineTo(nx+2,ny);c.stroke()}
 else{F(skin);limb(c,hx,hy-6,12.5,tx(.82),ty(.82),18);F('#d8201c');limb(c,hx,hy-4,14.5,hx+S(S(ph)*.78+.12)*21,hy+C(S(ph)*.78+.12)*21,13);limb(c,hx,hy-4,14,hx+S(S(ph+PI)*.78+.12)*18,hy+C(S(ph+PI)*.78+.12)*18,12)}
 arm(ph+PI,skin,o.can);
 const ex=nx+6,ey=ny-21;F(skin);limb(c,nx,ny,7,ex-1,ey+8,6);
 F(o.hair);if(o.f){const n=9;for(let i=0;i<n;i++){const u=i/n,x=ex-8-u*46,y=ey-6+u*20-Math.abs(S(ph-.7-u*1.6))*17*u+S(ph*2-u*4)*3*u;circ(c,x,y,13.5-u*8.5)}}
 F(skin);c.beginPath();c.ellipse(ex,ey,10.5,13,.14,0,7);c.fill();c.beginPath();c.moveTo(ex+9,ey-3);c.lineTo(ex+14.5,ey+2.5);c.lineTo(ex+8,ey+4.5);c.fill();
 F(o.hair);c.beginPath();c.ellipse(ex-4,ey-6,11.5,10.5,.3,0,7);c.fill();c.beginPath();c.ellipse(ex+2,ey-12,9,5,.25,0,7);c.fill();if(!flat){c.fillStyle='#1a0e14';c.beginPath();c.roundRect(ex+2,ey-4.5,9,5,2);c.fill()}}
function figure(cv,ph,o){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,300,300);c.translate(1.8,-1.8);runner(c,ph,o,'#ffcf86');c.setTransform(1,0,0,1,0,0);runner(c,ph,o);c.globalCompositeOperation='source-atop';c.fillStyle=grad(c,70,0,215,0,[0,'rgba(48,10,40,.62)'],[.55,'rgba(80,20,40,.2)'],[1,'rgba(255,150,70,.2)']);c.globalAlpha=.8;c.fillRect(0,0,300,300);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
const HER={f:1,skin:'#c9784f',dark:'#8c4a3c',hair:'#e0a350'},HIM={skin:'#a9603f',dark:'#6e3a30',hair:'#3a2018',can:1};
export function sunset(c,T){B??=beach();const t=T%11.5,scene=t<5.2?0:t<7.6?1:2,u=scene===0?t:scene===1?t-5.2:t-7.6;c.setTransform(1,0,0,1,0,0);
 const pan=scene===0?u*22:scene===1?200:40+u*6,sun=scene===1?170:332-pan*.12,big=scene===1?1.7:1;
 c.drawImage(B.sky,-pan*.5-(scene===1?20:0),0);c.globalCompositeOperation='lighter';c.drawImage(B.soft,sun-110*big,HZ-26-110*big,220*big,220*big);c.globalCompositeOperation='source-over';
 c.drawImage(B.land,-pan*.7-60,HZ-119);sea(c,T,pan,sun);
 c.strokeStyle='rgba(40,16,34,.9)';c.lineWidth=1.8;c.lineCap='round';for(let i=0;i<4;i++){const x=90+i*37+u*9-(i%2)*14,y=58+i*13+Math.sin(T+i)*3,f=Math.sin(T*3.2+i*1.7)*5;c.beginPath();c.moveTo(x-9,y-f);c.quadraticCurveTo(x-3,y-3,x,y);c.quadraticCurveTo(x+3,y-3,x+9,y-f);c.stroke()}
 if(scene===0){const g=284;c.drawImage(B.sand,-(pan*5)%W,g-18);c.fillStyle='rgba(255,214,180,.55)';for(let x=-20;x<W+20;x+=8)c.fillRect(x,g-20+Math.sin((x+pan*3)*.03+T*.4)*4,9,2.4);
  c.drawImage(B.tower,410-pan*1.9,92);
  const ph=T*2.55;figure(B.fig,ph,HIM);figure(B.fig2,ph+1.15,HER);
  for(const[im,x,s]of[[B.fig,-34+u*20,.86],[B.fig2,146+u*15,.94]]){c.fillStyle='rgba(40,12,28,.38)';c.beginPath();c.ellipse(x+130*s,g+30*s,58*s,6*s,0,0,7);c.fill();c.drawImage(im,x,g+30*s-255*s,300*s,300*s)}
  for(let i=0;i<26;i++){const p=(T*.55+i*.137)%1,x=(i%2?70:246)+u*17-p*(26+i*2),y=g+24-Math.sin(p*PI)*(9+i%7*4);c.fillStyle=`rgba(255,198,132,${.8*(1-p)})`;c.fillRect(x,y,2.6,2.2)}}
 else if(scene===1){c.save();c.translate(250,60);c.scale(1.35,1.35);c.drawImage(B.tower,0,0);const D='#2a1624';c.fillStyle='#ffb765';c.translate(1,-1);for(const k of['#ffb060',D]){c.fillStyle=k;limb(c,22,107,4,22,80,5);limb(c,28,107,4,26,80,5);limb(c,24,80,6.5,24,60,8);circ(c,25,46,6);limb(c,29,62,3.2,40,56,2.8);limb(c,40,56,2.8,32,46,2.4);c.fillRect(29,43,11,5);c.translate(-1,1)}c.restore();c.fillStyle=grad(c,0,300,0,H,[0,'#7a4038'],[1,'#2f1826']);c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12)c.lineTo(x,334+Math.sin(x*.02)*7);c.lineTo(W,H);c.fill()}
 else{c.fillStyle=`rgba(40,8,40,${.3*sm(0,.6,u)})`;c.fillRect(0,0,W,H);const k=1+.9*(1-sm(0,.55,u))+u*.012,F=(c,s)=>grad(c,0,-s*.5,0,s*.5,[0,'#fff2a0'],[.46,'#ffb52a'],[.5,'#c93a1c'],[1,'#ff8a3c']);c.globalAlpha=sm(0,.35,u);title(c,'SUNSET',134,78,k,F,'#4b1140');title(c,'RESCUE',210,78,k,F,'#4b1140');c.globalAlpha=1;const g=(u-1.1)/.7;if(g>0&&g<1){const x=70+g*340,y=112+g*20,r=34*Math.sin(g*PI);c.strokeStyle='rgba(255,255,240,.95)';c.lineWidth=2;c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r);c.stroke()}}}

// ---------- 2: MY UNCLE FROM SPACE
let U;
function set(){const r=seeded(29);
 const bg=mk(W,H,c=>{c.fillStyle='#d9a86c';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=26){c.fillStyle='#cf9859';c.fillRect(x,0,12,H);c.fillStyle='rgba(150,72,60,.5)';for(let y=(x/26%2)*20+8;y<H;y+=40){circ(c,x+19,y,2.6);c.fillRect(x+18.4,y,1.3,9)}}
  c.fillStyle='#7d4a2c';c.fillRect(0,236,W,8);
  c.fillStyle='#f2e6cb';c.fillRect(30,40,132,130);c.fillStyle=grad(c,0,48,0,162,[0,'#18264f'],[1,'#465a96']);c.fillRect(38,48,116,114);for(let i=0;i<12;i++){const x=38+i*9.8,h=18+r()*46;c.fillStyle='#131a34';c.fillRect(x,162-h,9.8,h);c.fillStyle='#ffd879';for(let y=168-h;y<158;y+=7)for(let k=0;k<2;k++)if(r()<.5)c.fillRect(x+2+k*4,y,2,3)}c.fillStyle='#f7f0d0';circ(c,128,68,9);c.fillStyle='#f2e6cb';c.fillRect(93,48,5,114);c.fillRect(38,102,116,5);
  for(const[x,s]of[[16,1],[150,-1]]){c.fillStyle='#b23a48';c.beginPath();c.moveTo(x,30);c.lineTo(x+30,30);c.quadraticCurveTo(x+15+s*-4,110,x+(s>0?14:30),190);c.lineTo(x+(s>0?-2:12),190);c.fill();c.strokeStyle='rgba(80,10,24,.5)';c.lineWidth=2;for(let k=1;k<4;k++){c.beginPath();c.moveTo(x+k*7,32);c.lineTo(x+k*4+(s>0?0:12),188);c.stroke()}}c.fillStyle='#8c2434';c.fillRect(8,24,180,12);
  c.fillStyle='#5b3420';c.fillRect(334,46,84,64);c.fillStyle='#8fc0c9';c.fillRect(341,53,70,50);c.fillStyle='#4f8a56';c.beginPath();c.moveTo(341,103);c.lineTo(364,68);c.lineTo(382,90);c.lineTo(394,76);c.lineTo(411,103);c.fill();c.fillStyle='#ffe08a';circ(c,400,64,5);
  c.fillStyle='#6d4427';c.fillRect(396,204,84,40);c.fillStyle='#8a5934';c.fillRect(390,198,90,9);c.fillStyle='#3f7f86';c.beginPath();c.ellipse(440,180,12,18,0,0,7);c.fill();c.fillStyle='#fff0c0';c.beginPath();c.moveTo(420,162);c.lineTo(430,126);c.lineTo(452,126);c.lineTo(462,162);c.fill();
  const g=c.createRadialGradient(441,150,6,441,150,130);g.addColorStop(0,'rgba(255,236,170,.75)');g.addColorStop(1,'rgba(255,210,120,0)');c.fillStyle=g;c.fillRect(300,20,180,260);const v=c.createRadialGradient(240,150,90,240,170,330);v.addColorStop(0,'rgba(255,236,190,.16)');v.addColorStop(1,'rgba(50,14,20,.62)');c.fillStyle=v;c.fillRect(0,0,W,H)});
 const sofa=mk(W,150,c=>{const body=(x,y,w,h,q)=>{c.fillStyle=grad(c,0,y,0,y+h,[0,'#5f8f6a'],[.16,'#477653'],[1,'#22402f']);c.beginPath();c.roundRect(x,y,w,h,q);c.fill()};body(46,8,388,150,26);body(18,46,62,110,24);body(400,46,62,110,24);c.save();c.beginPath();c.roundRect(46,8,388,150,26);c.clip();for(let x=60;x<430;x+=24){c.fillStyle='rgba(232,204,130,.32)';c.fillRect(x,8,3,150);c.fillStyle='rgba(150,50,50,.28)';c.fillRect(x+9,8,5,150)}c.restore();c.strokeStyle='rgba(16,34,24,.6)';c.lineWidth=3;for(const x of[176,304]){c.beginPath();c.moveTo(x,20);c.lineTo(x,150);c.stroke()}c.strokeStyle='rgba(214,240,200,.35)';c.lineWidth=2;c.beginPath();c.moveTo(74,10);c.lineTo(406,10);c.stroke()});
 // pels: tusenvis av strå som følger formen
 const fur=(w,h,inside,n,len)=>mk(w,h,c=>{c.lineCap='round';for(let i=0;i<n;i++){const x=r()*w,y=(i/n)*h*.98+r()*8,q=inside(x,y);if(q<0)continue;const dx=(x-w/2)/(w/2),a=PI/2-dx*.95+(r()-.5)*.6,l=len*(.6+r()*.7),s=cl(.3+q*.5+(r()-.5)*.32-(y/h)*.18-dx*.12);c.strokeStyle=`rgb(${40+s*92|0},${104+s*112|0},${150+s*96|0})`;c.lineWidth=1.1+r()*1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+2,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}});
 const el=(cx,cy,a,b)=>(x,y)=>1-((x-cx)/a)**2-((y-cy)/b)**2;
 return{bg,sofa,head:fur(210,190,(x,y)=>Math.max(el(105,82,78,64)(x,y),el(105,112,88,50)(x,y)),7600,15),body:fur(190,190,el(95,120,74,104),5600,16),arm:fur(54,120,el(27,56,16,54),1500,11)}}
const TL=11;
export const uncleTimes={laugh:[5.35,7.5],pop:5.05,loop:TL};
export function uncle(c,T){U??=set();const t=T%TL,talk=(a,b)=>t>a&&t<b?Math.abs(Math.sin(t*11)*.65+Math.sin(t*17)*.35):0;c.setTransform(1,0,0,1,0,0);
 const z=1+.12*sm(2.3,2.7,t)-.12*sm(7.4,7.5,t);c.translate(W/2,150);c.scale(z,z);c.translate(-W/2,-150);c.drawImage(U.bg,0,0);
 const up=sm(.5,.95,t),over=Math.sin(cl((t-.8)/.7)*PI*2)*8*(1-cl((t-.8)/.7)),burp=t>4.8&&t<5.3?Math.sin((t-4.8)/.5*PI):0,wob=Math.sin(t*2.1)*2,look=t<1.3?0:t<1.8?-1:t<2.4?1:t<5?0:t<6?-.2+sm(5.1,5.4,t)*.2:Math.sin(t*1.4)*.5;
 const x=240,y=300-up*176-over+talk(2.6,4.6)*3-burp*10,tilt=look*.07+(t>6.1&&t<7.4?.12:0)+Math.sin(t*1.7)*.015,open=Math.max(talk(2.6,4.55),talk(6.1,7.2),burp*1.7);
 c.drawImage(U.body,x-95+wob*.5,y+20);
 c.save();c.translate(x+wob,y+40);c.rotate(tilt);
 for(const s of[-1,1]){const w=Math.sin(T*5+s)*5+look*6-over;c.strokeStyle='#3f86a8';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(s*30,-86);c.quadraticCurveTo(s*38,-116,s*46+w,-132);c.stroke();c.fillStyle='#e8892b';circ(c,s*46+w,-134,9.5);c.fillStyle='rgba(255,240,190,.8)';circ(c,s*46+w-3,-137,3)}
 c.drawImage(U.head,-105,-118);
 // øyne, nese og munn
 const bl=(T%3.7)<.13||burp>.6?.12:1,shock=burp*4;for(const s of[-1,1]){c.fillStyle=bl>.5?'rgba(10,30,50,.35)':'#5fa3c6';c.beginPath();c.ellipse(s*27,-49,24,25+shock,0,0,7);c.fill();if(bl>.5){c.fillStyle='#fffbee';c.beginPath();c.ellipse(s*26,-51,21,23+shock,0,0,7);c.fill()}else{c.strokeStyle='#1d4a66';c.lineWidth=4;c.beginPath();c.arc(s*26,-58,19,.5,PI-.5);c.stroke()}if(bl>.5){c.fillStyle='#b5581c';circ(c,s*24+look*9,-49,10);c.fillStyle='#120c10';circ(c,s*24+look*9,-49,6);c.fillStyle='#fff';circ(c,s*24+look*9-3.4,-53,2.7)}c.strokeStyle='#235574';c.lineWidth=7;c.beginPath();const br=(t>2.4&&t<4.7?-5:0)-burp*8+(t>6.1&&t<7.4?s*5:0);c.moveTo(s*8,-79+br*.4);c.quadraticCurveTo(s*26,-91+br,s*48,-77+br);c.stroke()}
 c.fillStyle='#e8892b';c.beginPath();c.ellipse(0,-22,13,10,0,0,7);c.fill();c.fillStyle='rgba(255,236,190,.75)';c.beginPath();c.ellipse(-4,-26,4,2.6,-.4,0,7);c.fill();
 const mh=4+open*25,mw=43-open*9;c.fillStyle='#3a0d1c';c.beginPath();c.moveTo(-mw,-4);c.quadraticCurveTo(0,8,mw,-4);c.quadraticCurveTo(mw*.75,mh+8,0,mh+9);c.quadraticCurveTo(-mw*.75,mh+8,-mw,-4);c.fill();if(open>.15){c.save();c.clip();c.fillStyle='#d8566a';c.beginPath();c.ellipse(2,mh+7,20,9,0,0,7);c.fill();c.restore()}c.fillStyle='#fff8e2';for(const s of[-1,1]){c.beginPath();c.roundRect(s*15-6,0,12,10,2);c.fill()}
 c.restore();
 // brødskiva spretter ut
 if(t>5&&t<6.1){const p=(t-5)/1.1;for(const s of[-1,1]){c.save();c.translate(x+s*(8+p*104),y+34-Math.sin(p*PI*.86)*128+p*70);c.rotate(s*p*7);c.fillStyle='#7c431c';c.beginPath();c.roundRect(-15,-15,30,30,7);c.fill();c.fillStyle='#dc9a4c';c.beginPath();c.roundRect(-11,-11,22,22,5);c.fill();c.restore()}}
 c.drawImage(U.sofa,0,218);
 // hender på sofaryggen, skuldertrekk etterpå
 const sh=sm(6,6.3,t)-sm(7.2,7.4,t);for(const s of[-1,1]){const ax=x+s*(86+sh*26),ay=232-sh*52+(1-up)*140;if(up>.05){c.save();c.beginPath();sh>.05?c.rect(0,0,W,H):c.roundRect(ax-32,ay-70,64,86,24);c.clip();c.translate(ax,ay);c.rotate(s*(sh*.42+.1));c.drawImage(U.arm,-27,-34);c.restore();c.fillStyle='#e8892b';for(let k=-1;k<2;k++){c.beginPath();c.ellipse(ax+k*9+s*sh*19,ay-29*sh+(1-sh)*3,5.4,9,k*.25+s*sh*.6,0,7);c.fill()}}}
 // brødristerledningen som henger igjen
 c.setTransform(1,0,0,1,0,0);
 if(t>2.55&&t<4.75)sub(c,L('– Brødristeren? Hvilken brødrister?','“Toaster? What toaster?”'));if(t>6.1&&t<7.4)sub(c,L('– Den startet det.','“It started it.”'));
 if(t>=7.5){const u=t-7.5;c.fillStyle='#22123f';c.fillRect(0,0,W,H);const r=seeded(5);for(let i=0;i<90;i++){const a=r()*7,d=((r()+u*.12)%1)**1.6*330;c.fillStyle=`rgba(255,250,220,${.3+r()*.7})`;const q=1+d*.007;c.fillRect(W/2+Math.cos(a)*d,H/2+Math.sin(a)*d,q,q)}
  const F1=(c,s)=>grad(c,0,-s*.5,0,s*.5,[0,'#d8fff2'],[.5,'#46d6c0'],[1,'#1b7fb8']),F2=(c,s)=>grad(c,0,-s*.5,0,s*.5,[0,'#fff3a8'],[.55,'#ff9a2e'],[1,'#e2432f']),k=.3+.7*sm(0,.4,u)+Math.sin(cl(u/.9)*PI*3)*.06*(1-cl(u/.9));title(c,'MY UNCLE',96,58,k,F1,'#0d2350');title(c,'FROM SPACE',158,58,k,F2,'#0d2350');
  c.save();c.translate(W/2+Math.sin(u*1.6)*10,330-sm(.4,.9,u)*22);c.rotate(Math.sin(u*3)*.06);c.scale(.8,.8);for(const s of[-1,1]){c.strokeStyle='#3f86a8';c.lineWidth=5;c.beginPath();c.moveTo(s*30,-86);c.lineTo(s*46,-128);c.stroke();c.fillStyle='#e8892b';circ(c,s*46,-130,9)}c.drawImage(U.head,-105,-118);for(const s of[-1,1]){c.fillStyle='#fffbee';circ(c,s*26,-51,21);c.fillStyle='#b5581c';circ(c,s*24,-55,10);c.fillStyle='#120c10';circ(c,s*24,-55,6)}c.fillStyle='#e8892b';c.beginPath();c.ellipse(0,-22,13,10,0,0,7);c.fill();c.restore()}}

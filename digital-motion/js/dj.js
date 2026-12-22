// To SL-1210 og en mikser på en benk med plater. Lokale akser: x langs benken, +z mot den som spiller.
import * as THREE from 'three';
import {mergeGeometries} from '../vendor/addons/utils/BufferGeometryUtils.js';
export function buildDJ({R,group,add,box,cyl,face,ao,canvas,tex,mat,tube,M}){
 const V2=p=>p.map(a=>new THREE.Vector2(...a)),HB=.8,L=1.3,D=.43,G=group(1.755,0,-.3,-Math.PI/2,'platespillere');
 const {woodM,black,grey,chrome}=M,ano=mat(0x222327,.44,{metalness:.45}),alu=mat(0xc4c7cc,.27,{metalness:.95}),knob=mat(0x2a2b30,.42),led=(c,i=4)=>new THREE.MeshStandardMaterial({color:0x111111,emissive:c,emissiveIntensity:i});
 // ---------- benk med platehyller
 box(L,.03,D,woodM,0,HB-.015,0,{to:G,rad:.004});for(const x of[-L/2+.012,0,L/2-.012])box(.024,HB-.03,D-.02,woodM,x,(HB-.03)/2,0,{to:G});box(L-.03,.02,D-.02,woodM,0,.06,0,{to:G});box(L-.03,.02,D-.02,woodM,0,.415,0,{to:G});box(L-.04,HB-.05,.01,M.dark,0,HB/2,-D/2+.012,{to:G});
 let sd=77;const r=(a,b)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647};
 {const pal=['#d9d4c6','#15161a','#7c2430','#28527e','#c79a34','#33614a','#a94a24','#3c3148','#e6e1d2','#1b1c20'],mk=(x0,w,y)=>{const n=Math.round(w/.0042);face(canvas(1024,512,(c,W,H)=>{for(let i=0;i<n;i++){const x=i*W/n,b=W/n;c.fillStyle=pal[r(0,pal.length)|0];c.fillRect(x,0,b+1,H);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x+b-1.4,0,1.4,H);c.fillStyle='rgba(255,255,255,.13)';c.fillRect(x,0,1,H);if(r(0,1)<.7){c.fillStyle=r(0,1)<.5?'rgba(240,235,215,.75)':'rgba(15,15,20,.7)';let y=r(20,60);const e=y+r(90,300);while(y<e){const h=r(5,17);c.fillRect(x+b*.25,y,b*.45,h);y+=h+4}}}}),w,.31,x0+w/2,y+.155,.1855,{to:G,rough:.6});box(w,.312,.31,M.dark,x0+w/2,y+.156,.03,{to:G})};
  mk(-.622,.6,.071);mk(.014,.5,.071);mk(-.622,.44,.426);mk(.014,.58,.426);
  // én plate lent mot hylla
  const s=canvas(256,256,(c,w)=>{c.fillStyle='#101114';c.fillRect(0,0,w,w);for(let i=0;i<9;i++){c.strokeStyle=['#ff7a2a','#ffb04a','#e6431f'][i%3];c.lineWidth=7;c.beginPath();c.arc(128,150,18+i*15,Math.PI,0);c.stroke()}});face(s,.31,.31,-.1,.588,.203,{to:G,r:[-.05,0,-.025]})}
 ao(1.7,.003,-.3,.9,1.7,.8);

 // ---------- platespiller
 const T=.094,sideC=canvas(2048,64,(c,w,h)=>{c.fillStyle='#8b8e94';c.fillRect(0,0,w,h);for(const[y,n,z]of[[10,180,6],[25,172,4.6],[39,164,4.6],[53,156,4.6]])for(let i=0;i<n;i++){const x=(i+.5)*w/n;c.fillStyle='#24262a';c.fillRect(x-z*.62-1,y-z*.62-1,z*1.25+2,z*1.25+2);c.fillStyle='#f4f5f7';c.fillRect(x-z*.5,y-z*.5,z,z)}});
 const recC=(a,b,bg,fg)=>canvas(1024,1024,(c,w)=>{const o=w/2;c.fillStyle='#070708';c.fillRect(0,0,w,w);for(let i=175;i<502;i+=1.5){const v=12+r(0,16)|0;c.strokeStyle=`rgb(${v},${v},${v+2})`;c.beginPath();c.arc(o,o,i,0,7);c.stroke()}for(const i of[268,352,430]){c.strokeStyle='#030304';c.lineWidth=5;c.beginPath();c.arc(o,o,i,0,7);c.stroke();c.lineWidth=1}
  // skinn i rillene
  for(const q of[.5,3.64]){const g=c.createConicGradient(q,o,o);g.addColorStop(0,'rgba(190,205,235,0)');g.addColorStop(.05,'rgba(190,205,235,.17)');g.addColorStop(.1,'rgba(190,205,235,0)');c.fillStyle=g;c.beginPath();c.arc(o,o,502,0,7);c.fill()}
  c.fillStyle=bg;c.beginPath();c.arc(o,o,168,0,7);c.fill();c.fillStyle=fg;c.textAlign='center';c.font='900 52px Arial';c.fillText(a,o,o-62);c.font='600 27px Arial';c.fillText(b,o,o+76);c.fillText('33 ⅓',o,o+118);c.fillRect(o-128,o-8,96,5);c.fillRect(o+32,o-8,96,5);c.fillStyle='#050505';c.beginPath();c.arc(o,o,11,0,7);c.fill()});
 R.decks=[];
 const deck=(x,rec)=>{const g=new THREE.Group();g.position.set(x,HB,.005);G.add(g);
  box(.453,.03,.353,black,0,.033,0,{to:g,rad:.006});box(.453,.05,.353,ano,0,T-.025,0,{to:g,rad:.006,seg:4});for(const a of[-.18,.18])for(const b of[-.135,.135])cyl(.027,.03,.024,knob,a,.012,b,{to:g});
  const cx=-.054,cz=-.004;cyl(.171,.171,.003,black,cx,T,cz,{to:g,n:64});
  const p=new THREE.Group();p.position.set(cx,T,cz);g.add(p);add(new THREE.CylinderGeometry(.1625,.166,.02,96,1,true),mat(0xffffff,.32,{map:tex(sideC),metalness:.55}),0,.012,0,{to:p});cyl(.163,.163,.002,alu,0,.0215,0,{to:p,n:96});cyl(.147,.147,.003,mat(0x17171a,.95),0,.0235,0,{to:p,n:64});
  cyl(.1505,.1505,.0016,mat(0x08080a,.4),0,.0262,0,{to:p,n:96});const f=add(new THREE.CircleGeometry(.1502,96),new THREE.MeshPhysicalMaterial({map:tex(rec),roughness:.36,clearcoat:.5,clearcoatRoughness:.25}),0,.0272,0,{to:p,r:[-Math.PI/2,0,0],cast:false});cyl(.0036,.0036,.012,chrome,0,.031,0,{to:p,n:14});
  // start/stopp, 33/45, stroboskop, søkelys
  box(.04,.008,.026,alu,-.2,T+.003,.156,{to:g,rad:.002});for(const a of[-.163,-.138])box(.02,.006,.012,alu,a,T+.002,.163,{to:g,rad:.0015});R.d33=add(new THREE.SphereGeometry(.0016,8,6),led(0xff2a14,4),-.163,T+.0052,.163,{to:g,cast:false});
  cyl(.0145,.0155,.026,ano,-.203,T+.013,.112,{to:g});cyl(.0118,.0118,.006,alu,-.203,T+.028,.112,{to:g});box(.004,.011,.013,led(0xff3a1c,5),-.1905,T+.014,.107,{to:g,cast:false,r:[0,.35,0]});
  cyl(.0055,.0055,.022,alu,.088,T+.011,.153,{to:g});add(new THREE.SphereGeometry(.0024,8,6),led(0xfff0c8,5),.0835,T+.019,.1505,{to:g,cast:false});
  cyl(.024,.024,.001,black,-.196,T+.0006,-.145,{to:g});cyl(.019,.019,.007,alu,-.196,T+.003,-.145,{to:g});
  // pitch
  box(.034,.001,.135,black,.2,T+.0006,.08,{to:g,cast:false});box(.004,.0014,.118,knob,.2,T+.001,.08,{to:g,cast:false});box(.024,.012,.015,alu,.2,T+.007,.088,{to:g,rad:.002});add(new THREE.SphereGeometry(.0017,8,6),led(0x35ff6a,4),.1865,T+.0015,.08,{to:g,cast:false});
  face(canvas(68,270,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#c9ccd2';c.font='600 13px Arial';for(let i=-8;i<=8;i++){const y=h/2+i*14.6;c.fillRect(w-16,y-1,i%2?7:12,2)}c.fillText('+8',2,h-10);c.fillText('−8',2,20)}),.034,.135,.2,T+.0014,.08,{to:g,r:[-Math.PI/2,0,0],alpha:1});
  // arm
  const ax=.145,az=-.085;cyl(.042,.044,.012,ano,ax,T+.006,az,{to:g,n:48});add(new THREE.TorusGeometry(.039,.0022,8,48),alu,ax,T+.0125,az,{to:g,r:[Math.PI/2,0,0]});cyl(.022,.025,.018,alu,ax,T+.02,az,{to:g});
  const A=new THREE.Group();A.position.set(ax,T+.043,az);g.add(A);box(.007,.028,.026,alu,-.0125,-.004,0,{to:A,rad:.002});box(.007,.028,.026,alu,.0125,-.004,0,{to:A,rad:.002});cyl(.008,.008,.026,alu,0,0,0,{to:A,r:[Math.PI/2,0,0]});
  cyl(.0145,.0145,.027,alu,0,0,-.047,{to:A,r:[Math.PI/2,0,0],n:36});cyl(.0148,.0148,.006,knob,0,0,-.0305,{to:A,r:[Math.PI/2,0,0],n:36});cyl(.004,.004,.04,alu,0,0,-.024,{to:A,r:[Math.PI/2,0,0]});
  add(tube([[0,0,.008],[0,0,.05],[.0055,-.001,.085],[.0145,-.002,.12],[.013,-.004,.155],[.004,-.006,.183]],.0038,70),alu,0,0,0,{to:A});
  const H=new THREE.Group();H.position.set(.004,-.0065,.182);H.rotation.y=-.38;A.add(H);cyl(.0052,.0052,.013,alu,0,0,.004,{to:H,r:[Math.PI/2,0,0]});box(.019,.003,.043,black,0,0,.03,{to:H,rad:.001});box(.0155,.009,.028,knob,0,-.006,.033,{to:H,rad:.0015});box(.004,.004,.006,mat(0xf2f2ec,.4),0,-.0125,.045,{to:H});box(.0025,.0015,.02,alu,.014,.001,.045,{to:H,r:[0,.7,0]});
  cyl(.0035,.0035,.028,ano,ax+.014,T+.014,az+.105,{to:g});box(.016,.005,.007,ano,ax+.008,T+.03,az+.105,{to:g,rad:.0015});
  face(canvas(512,64,c=>{c.clearRect(0,0,512,64);c.fillStyle='#cfd2d8';c.font='700 37px Arial';c.fillText('Technics',8,44);c.font='500 21px Arial';c.fillText('SL-1210MK2',208,43)}),.15,.0188,.075,T-.026,.1772,{to:g,alpha:1});
  R.decks.push({p,A})};
 deck(-.4,recC('eternal','rexazy / ACiD','#c7d6dc','#12242c'));deck(.4,recC('acid people','rexazy / Triloxy','#e2a52c','#26160a'));

 // ---------- mikser
 {const m=new THREE.Group(),w=.27,d=.33,h=.085;m.position.set(0,HB,.005);G.add(m);box(w,h,d,ano,0,h/2+.006,0,{to:m,rad:.005,seg:4});const y=h+.0062;
  face(canvas(810,990,(c,W,H)=>{c.fillStyle='#17181b';c.fillRect(0,0,W,H);c.strokeStyle='#5a5d64';c.lineWidth=3;for(const x of[30,560])c.strokeRect(x,30,220,620);c.strokeRect(30,680,750,270);c.fillStyle='#d4d6da';c.font='600 21px Arial';c.textAlign='center';for(const[x,n]of[[140,'1'],[670,'2']]){['GAIN','HIGH','MID','LOW'].forEach((s,i)=>c.fillText(s,x,56+i*92));c.fillText('CH '+n,x,640)}c.fillText('MASTER',405,56);c.fillText('PHONES',405,612);c.fillText('A',110,925);c.fillText('B',700,925);
   c.fillStyle='#8f939b';for(const x of[140,670])for(let i=0;i<=10;i++)c.fillRect(x-46,428+i*17,i%5?20:30,2),c.fillRect(x+(i%5?26:16),428+i*17,i%5?20:30,2);for(let i=0;i<=10;i++)c.fillRect(205+i*40,775,2,i%5?18:28)}),w-.01,d-.01,0,y+.0004,0,{to:m,r:[-Math.PI/2,0,0],rough:.5});
  const px=v=>(v-405)/810*(w-.01),pz=v=>(v-495)/990*(d-.01),kn=(x,z,a,s=.0085,c=knob)=>{cyl(s*.86,s,.014,c,px(x),y+.007,pz(z),{to:m,n:24});box(.0014,.001,s*.9,mat(0xf0f0ea,.5),px(x)+Math.sin(a)*s*.42,y+.0145,pz(z)-Math.cos(a)*s*.42,{to:m,cast:false,r:[0,-a,0]})};
  [[-.4,.3,0,.7],[.2,-.5,.4,0]].forEach((v,k)=>v.forEach((a,i)=>kn(k?670:140,92+i*92,a)));kn(405,98,.5,.0105);kn(405,555,-.6);
  const fad=(x,z,len,hor)=>{box(hor?len:.0035,.0012,hor?.0035:len,black,px(x),y+.0008,pz(z),{to:m,cast:false})},cap=(x,z,hor,to=m)=>{box(hor?.011:.02,.012,hor?.02:.011,hor?alu:knob,px(x),y+.0085,pz(z),{to,rad:.002,cast:to===m});box(hor?.0012:.02,.0006,hor?.02:.0012,mat(hor?0x111111:0xffffff,.5),px(x),y+.0147,pz(z),{to,cast:false})};
  fad(140,513,.062);fad(670,513,.062);cap(140,455);cap(670,470);fad(405,830,.14,1);R.xfade=new THREE.Group();m.add(R.xfade);cap(405,830,1,R.xfade);R.fader={m,y,z:pz(830),w:.06};
  R.vu=[];for(const s of[-1,1])for(let i=0;i<10;i++)R.vu.push(box(.007,.0016,.0044,led(i>8?0xff2a1a:i>6?0xffb020:0x35ff5a,.06),s*.0075,y+.001,pz(470)-i*.0078,{to:m,cast:false}));
  // RCA-kabler bak
  for(const s of[-1,1])add(tube([[s*.09,.05,-.165],[s*.1,.05,-.2],[s*.2,.012,-.2],[s*.33,.04,-.195],[s*.36,.04,-.17]],.0022,40),black,0,0,0,{to:m})}
 // faste deler med samme materiale slås sammen, så benken blir billig å tegne
 {const keep=new Set([R.xfade,...R.vu,...R.decks.flatMap(d=>[d.p,d.A])]);G.updateMatrixWorld(true);const inv=G.matrixWorld.clone().invert(),by=new Map(),walk=o=>{if(keep.has(o))return;if(o.isMesh&&!o.material.transparent&&!o.material.map){const k=o.material.uuid+o.castShadow+!!o.geometry.index;(by.get(k)||by.set(k,[]).get(k)).push(o)}o.children.forEach(walk)};walk(G);
  for(const a of by.values()){if(a.length<2)continue;const g=mergeGeometries(a.map(o=>o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))));if(!g)continue;a.forEach(o=>o.removeFromParent());const m=add(g,a[0].material,0,0,0,{to:G});m.castShadow=a[0].castShadow}}
 // svakt lys over benken, så sort plast får form
 {const l=new THREE.SpotLight(0xffd2a0,2.6,2.2,.95,.9,1.5);l.position.set(-.35,HB+1.2,.55);l.target.position.set(0,HB,-.02);G.add(l,l.target)}
 // ---------- hodetelefoner på en krok i enden av benken
 {const h=new THREE.Group();h.position.set(L/2+.03,.6,.02);G.add(h);cyl(.006,.006,.07,chrome,-.005,.082,0,{to:h,r:[0,0,Math.PI/2],n:12});add(new THREE.TorusGeometry(.078,.0075,12,40,Math.PI),knob,0,0,0,{to:h,r:[0,Math.PI/2,0],s:[1,1,1.7]});for(const s of[-1,1]){cyl(.037,.037,.024,ano,0,-.028,s*.07,{to:h,r:[Math.PI/2,0,0]});add(new THREE.TorusGeometry(.028,.011,12,32),M.dark,0,-.028,s*.054,{to:h});cyl(.022,.022,.002,alu,0,-.028,s*.083,{to:h,r:[Math.PI/2,0,0]})}}
}

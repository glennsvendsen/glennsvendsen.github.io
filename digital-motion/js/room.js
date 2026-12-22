// Gutterommet. Alt er modellert i kode; enheten er meter.
import * as THREE from 'three';
import {RoundedBoxGeometry} from '../vendor/addons/geometries/RoundedBoxGeometry.js';
import {toCreasedNormals} from '../vendor/addons/utils/BufferGeometryUtils.js';
import {dosText} from './term.js';import {POSTERS} from './posters.js';import {buildDJ} from './dj.js';import {buildOslo} from './oslo.js';

let seed=1996;const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,o={})=>{const t=new THREE.CanvasTexture(c);t.colorSpace=o.data?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...o.rep)}return t};
const mat=(color,roughness=.6,o={})=>new THREE.MeshStandardMaterial({color,roughness,...o});

// ---------- teksturer
function grain(x,w,h,n,col,al){for(let i=0;i<n;i++){x.fillStyle=`rgba(${col},${rnd(al)})`;x.fillRect(rnd(w),rnd(h),rnd(1,3),rnd(1,3))}}
function woodCanvas(w,h,planks,base,dark,groove){return canvas(w,h,x=>{const pw=w/planks;for(let p=0;p<planks;p++){const l=rnd(-7,7);x.fillStyle=`hsl(${base[0]+rnd(-2,2)},${base[1]}%,${base[2]+l}%)`;x.fillRect(p*pw,0,pw+1,h);
  x.save();x.beginPath();x.rect(p*pw,0,pw,h);x.clip();const kn=[];for(let k=0;k<h/300;k++)kn.push([p*pw+rnd(pw*.2,pw*.8),rnd(h),rnd(4,11)]);
  for(let i=0;i<pw/2.6;i++){const x0=p*pw+rnd(pw);x.strokeStyle=`hsla(${dark[0]},${dark[1]}%,${dark[2]}%,${rnd(.05,.34)})`;x.lineWidth=rnd(.6,2.4);x.beginPath();const ph=rnd(6),am=rnd(1,5);for(let y=-10;y<=h+10;y+=12){let X=x0+Math.sin(y/170+ph)*am;for(const[kx,ky,kr]of kn){const d=(y-ky)/(kr*3.2),s=Math.exp(-d*d);X+=(X<kx?-1:1)*s*kr*1.25}x.lineTo(X,y)}x.stroke()}
  for(const[kx,ky,kr]of kn){const g=x.createRadialGradient(kx,ky,0,kx,ky,kr);g.addColorStop(0,'rgba(58,26,8,.95)');g.addColorStop(.6,'rgba(96,48,16,.8)');g.addColorStop(1,'rgba(120,64,24,0)');x.fillStyle=g;x.beginPath();x.ellipse(kx,ky,kr*.8,kr*1.25,0,0,7);x.fill()}x.restore();
  if(groove){const g=x.createLinearGradient(p*pw-5,0,p*pw+5,0);g.addColorStop(0,'rgba(30,12,2,0)');g.addColorStop(.5,'rgba(24,9,2,.95)');g.addColorStop(1,'rgba(255,220,170,.18)');x.fillStyle=g;x.fillRect(p*pw-5,0,10,h)}}})}
const noiseTex=(w,h,b,v)=>canvas(w,h,x=>{const im=x.createImageData(w,h);for(let i=0;i<w*h;i++){const n=b+rnd(-v,v);im.data.set([n,n,n,255],i*4)}x.putImageData(im,0,0)});

// ---------- geometri
/** Trekker en avrundet rektangelprofil gjennom flere snitt langs z. s:{z,w,h,r,x?,y?} */
function loft(S,seg=5,cap=3,crease=.55){const ring=s=>{const o=[],r=Math.min(s.r,s.w/2,s.h/2);[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([a,b,q])=>{for(let i=0;i<=seg;i++){const t=(q+i/seg)*Math.PI/2;o.push([(s.x||0)+a*(s.w/2-r)+Math.cos(t)*r,(s.y||0)+b*(s.h/2-r)+Math.sin(t)*r,s.z])}});return o};
 const R=S.map(ring),n=R[0].length,p=[],uv=[],ix=[];const quad=(a,b,c,d)=>{const i=p.length/3;p.push(...a,...b,...c,...d);uv.push(0,0,1,0,1,1,0,1);const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-7;if(!D(a,b)&&!D(b,c)&&!D(a,c))ix.push(i,i+1,i+2);if(!D(a,c)&&!D(c,d)&&!D(a,d))ix.push(i,i+2,i+3)};
 for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n;quad(R[k][i],R[k][j],R[k+1][j],R[k+1][i])}
 const fan=(r,s,f)=>{const c=[s.x||0,s.y||0,s.z];for(let i=0;i<n;i++){const j=(i+1)%n,b=p.length/3;p.push(...c,...(f?r[i]:r[j]),...(f?r[j]:r[i]));uv.push(.5,.5,0,0,1,0);if(Math.hypot(r[i][0]-r[j][0],r[i][1]-r[j][1])>1e-7)ix.push(b,b+1,b+2)}};
 if(cap&1)fan(R[0],S[0],false);if(cap&2)fan(R.at(-1),S.at(-1),true);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return toCreasedNormals(g,crease)}
const tube=(pts,r=.003,n=60)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,7);

export function buildRoom(term,{mobile}={}){
 const S=new THREE.Group(),pick=[],anim=[],R={group:S,pick,anim};
 const add=(g,m,x=0,y=0,z=0,o={})=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);if(o.r)e.rotation.set(...o.r);if(o.s)e.scale.set(...o.s);e.castShadow=o.cast!==false;e.receiveShadow=o.recv!==false;(o.to||S).add(e);return e};
 const box=(w,h,d,m,x,y,z,o={})=>add(o.rad?new RoundedBoxGeometry(w,h,d,o.seg||3,o.rad):new THREE.BoxGeometry(w,h,d),m,x,y,z,o);
 const cyl=(a,b,h,m,x,y,z,o={})=>add(new THREE.CylinderGeometry(a,b,h,o.n||28,1,!!o.open),m,x,y,z,o);
 const group=(x,y,z,ry=0,name)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;S.add(g);if(name){g.userData.name=name;pick.push(g)}return g};
 const face=(c,w,h,x,y,z,o={})=>add(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex(c),roughness:o.rough??.7,transparent:!!o.alpha,emissive:o.em?0xffffff:0,emissiveMap:o.em?tex(c):null,emissiveIntensity:o.em||0,polygonOffset:true,polygonOffsetFactor:-1}),x,y,z,{cast:false,...o});
 const shadowTex=tex(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
 const ao=(x,y,z,w,d,op=.55,o={})=>{const e=add(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),x,y,z,{r:o.r||[-Math.PI/2,0,o.a||0],cast:false,recv:false});e.renderOrder=1;return e};
 const glowTex=tex(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
 const glow=(col,s,x,y,z,op=.5,to=S)=>{const e=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));e.scale.setScalar(s);e.position.set(x,y,z);to.add(e);return e};

 // ---------- materialer
 const plastN=tex(noiseTex(256,256,128,26),{rep:[3,3],data:true});
 const beige=mat(0xcdc3a6,.58,{bumpMap:plastN,bumpScale:.35}),beige2=mat(0xb9ae90,.62,{bumpMap:plastN,bumpScale:.35}),dark=mat(0x1b1b1e,.5,{bumpMap:plastN,bumpScale:.3}),black=mat(0x0b0b0d,.42),grey=mat(0x5d5e63,.55),chrome=mat(0xb8bcc4,.24,{metalness:.9}),white=mat(0xd9d7cf,.6);
 // lys strietapet med svakt mønster
 const wpC=canvas(1024,1024,(x,w,h)=>{x.fillStyle='#f3efe6';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=128){x.fillStyle='rgba(200,200,194,.16)';x.fillRect(i,0,64,h);x.fillStyle='rgba(130,145,160,.13)';x.fillRect(i+30,0,4,h)}
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const X=i*128+96,Y=j*128+(i%2)*64+32;x.save();x.translate(X,Y);x.fillStyle='rgba(120,140,158,.25)';for(let k=0;k<4;k++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(0,-3);x.quadraticCurveTo(7,-11,0,-19);x.quadraticCurveTo(-7,-11,0,-3);x.fill()}x.fillStyle='rgba(176,130,106,.32)';x.beginPath();x.arc(0,0,2.6,0,7);x.fill();x.restore()}
  grain(x,w,h,16000,'255,255,255',.3);grain(x,w,h,12000,'110,100,84',.11)});
 const wpB=canvas(512,512,(x,w,h)=>{x.fillStyle='#777';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=rnd(70,190)|0;x.strokeStyle=`rgba(${v},${v},${v},.55)`;x.lineWidth=rnd(1,2.6);x.beginPath();const X=rnd(w),Y=rnd(h),q=rnd(6.3),l=rnd(2,8);x.moveTo(X,Y);x.lineTo(X+Math.cos(q)*l,Y+Math.sin(q)*l);x.stroke()}});
 const wall=(u,v)=>new THREE.MeshStandardMaterial({map:tex(wpC,{rep:[u/.62,v/.62]}),bumpMap:tex(wpB,{rep:[u/.3,v/.3],data:true}),bumpScale:.9,roughness:.93});const wallM=wall(1,1);
 const deskC=woodCanvas(1024,512,5,[33,50,56],[26,52,30],false),deskT=tex(deskC,{rep:[1,1]});deskT.rotation=Math.PI/2;deskT.repeat.set(.5,2);
 const deskM=new THREE.MeshPhysicalMaterial({map:deskT,roughness:.5,clearcoat:.35,clearcoatRoughness:.35});
 const woodM=mat(0xffffff,.55,{map:tex(woodCanvas(512,512,3,[33,50,54],[26,52,28],false),{rep:[1,1]})});

 // ---------- rom: x -2..2, z -1..2.6
 const W=2,ZB=-1,ZF=2.7,H=2.42,win={x0:-1.72,x1:-.72,y0:1.02,y1:2.02};
 {const sh=new THREE.Shape([[-W,0],[W,0],[W,H],[-W,H]].map(p=>new THREE.Vector2(...p)));const h=new THREE.Path([[win.x0,win.y0],[win.x0,win.y1],[win.x1,win.y1],[win.x1,win.y0]].map(p=>new THREE.Vector2(...p)));sh.holes.push(h);
  add(new THREE.ShapeGeometry(sh),wallM,0,0,ZB,{cast:true});
  const sm=wall(ZF-ZB,H);add(new THREE.PlaneGeometry(ZF-ZB,H),sm,-W,H/2,(ZF+ZB)/2,{r:[0,Math.PI/2,0]});add(new THREE.PlaneGeometry(ZF-ZB,H),sm,W,H/2,(ZF+ZB)/2,{r:[0,-Math.PI/2,0]});
  add(new THREE.PlaneGeometry(2*W,H),sm,0,H/2,ZF,{r:[0,Math.PI,0]});add(new THREE.PlaneGeometry(2*W,ZF-ZB),mat(0x9a958a,.95),0,H,(ZF+ZB)/2,{r:[Math.PI/2,0,0]});
  const carp=tex(canvas(512,512,x=>{x.fillStyle='#2b3a55';x.fillRect(0,0,512,512);grain(x,512,512,26000,'140,160,200',.2);grain(x,512,512,26000,'5,8,20',.35)}),{rep:[5,5]});
  add(new THREE.PlaneGeometry(2*W,ZF-ZB),mat(0xffffff,.98,{map:carp,bumpMap:carp,bumpScale:3}),0,0,(ZF+ZB)/2,{r:[-Math.PI/2,0,0]});
  box(2*W,.08,.016,woodM,0,.04,ZB+.01);box(2*W,.05,.03,woodM,0,H-.025,ZB+.015);
  ao(0,.002,ZB+.12,4.2,.5,.6);ao(0,H-.2,ZB+.006,5,.7,.5,{r:[0,0,0]})}

 // ---------- vindu med vinternatt
 {const cx=(win.x0+win.x1)/2,cy=(win.y0+win.y1)/2,ww=win.x1-win.x0,wh=win.y1-win.y0,fr=mat(0xd6d2c4,.5);
  for(const[a,b,c,d]of[[ww+.14,.07,cx,win.y1+.03],[ww+.14,.07,cx,win.y0-.03],[.07,wh+.1,win.x0-.03,cy],[.07,wh+.1,win.x1+.03,cy]])box(a,b,.05,fr,c,d,ZB+.012,{rad:.006});
  box(.035,wh,.04,fr,cx,cy,ZB-.05);box(ww,.028,.036,fr,cx,cy+.2,ZB-.05);box(ww+.2,.026,.15,fr,cx,win.y0-.055,ZB+.07,{rad:.006});
  for(const[a,b,c,d]of[[ww,.02,cx,win.y1],[ww,.02,cx,win.y0],[.02,wh,win.x0,cy],[.02,wh,win.x1,cy]])box(a,b,.12,fr,c,d,ZB-.06);
  const out=canvas(1024,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#040a1c');g.addColorStop(.45,'#0e1e42');g.addColorStop(.7,'#33406a');g.addColorStop(1,'#5a5876');x.fillStyle=g;x.fillRect(0,0,w,h);
   for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${rnd(.1,.7)})`;x.fillRect(rnd(w),rnd(h*.4),1.6,1.6)}
   x.fillStyle='#131a33';x.beginPath();x.moveTo(0,h*.66);for(let i=0;i<=w;i+=16)x.lineTo(i,h*.62-Math.sin(i/160)*34-Math.sin(i/47)*9-rnd(16));x.lineTo(w,h);x.lineTo(0,h);x.fill();
   const blk=(bx,by,bw,bh,cols,rows)=>{x.fillStyle='#0d1226';x.fillRect(bx,by,bw,bh);x.fillStyle='#b9c4e2';x.fillRect(bx-4,by-7,bw+8,8);for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const on=rnd()<.36,X=bx+14+c*(bw-20)/cols,Y=by+16+r*(bh-16)/rows,ww=(bw-20)/cols-13,hh=(bh-16)/rows-16;x.fillStyle=on?['#ffce7a','#ffb65a','#ffe0a8','#7fa8ff'][rnd(4)|0]:'#1a2140';if(on){x.shadowColor='#ffb050';x.shadowBlur=14}x.fillRect(X,Y,ww,hh);x.shadowBlur=0;x.fillStyle='#0d1226';x.fillRect(X+ww/2-1,Y,2,hh)}};
   blk(560,390,400,360,7,6);blk(60,470,260,290,4,5);
   const s=x.createLinearGradient(0,h*.7,0,h);s.addColorStop(0,'#7480ab');s.addColorStop(1,'#a8aecb');x.fillStyle=s;x.beginPath();x.moveTo(0,h*.76);x.bezierCurveTo(w*.3,h*.7,w*.6,h*.79,w,h*.73);x.lineTo(w,h);x.lineTo(0,h);x.fill();
   const gran=(tx,ty,s)=>{for(let k=0;k<7;k++){const y=ty-s+k*s/7,ww=s*.07+k*s*.055;x.fillStyle='#0a1420';x.beginPath();x.moveTo(tx,y-s*.12);x.lineTo(tx+ww,y+s*.17);x.lineTo(tx-ww,y+s*.17);x.fill();x.fillStyle='rgba(205,216,242,.78)';x.beginPath();x.moveTo(tx,y-s*.12);x.lineTo(tx+ww*.62,y+s*.09);x.lineTo(tx+ww*.1,y+s*.05);x.lineTo(tx-ww*.55,y+s*.1);x.fill()}};
   gran(420,810,270);gran(505,840,190);gran(30,850,330);
   x.strokeStyle='#0a0d18';x.lineWidth=7;x.beginPath();x.moveTo(350,850);x.lineTo(350,520);x.quadraticCurveTo(350,490,392,492);x.stroke();const l=x.createRadialGradient(400,500,0,400,500,230);l.addColorStop(0,'rgba(255,214,140,1)');l.addColorStop(.06,'rgba(255,180,90,.75)');l.addColorStop(.35,'rgba(255,150,60,.2)');l.addColorStop(1,'rgba(255,140,50,0)');x.fillStyle=l;x.fillRect(150,260,500,520);x.fillStyle='rgba(255,190,110,.24)';x.beginPath();x.ellipse(390,850,190,32,0,0,7);x.fill()});
  const o=add(new THREE.PlaneGeometry(4.2,4.2),new THREE.MeshBasicMaterial({map:tex(out),color:0xd5d8ea}),cx-.45,cy+.05,ZB-2.1,{cast:false,recv:false});o.userData.noPick=1;
  // snø
  const n=mobile?320:700,p=new Float32Array(n*3),sd=new Float32Array(n);for(let i=0;i<n;i++){p.set([rnd(-2.6,1),rnd(2.6),rnd(-1.95,-.16)],i*3);sd[i]=rnd()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('sd',new THREE.BufferAttribute(sd,1));
  const sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},px:{value:1}},vertexShader:`uniform float t,px;attribute float sd;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*(.14+sd*.2),2.6);p.x+=sin(t*.5+sd*40.)*.09+sin(t*.17)*.12;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(7.+sd*11.)/-v.z;a=.35+.6*sd;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.8,.87,1.,a*smoothstep(.5,.08,d));}`});
  const sn=new THREE.Points(g,sm);sn.position.set(cx-.0,.55,ZB);sn.frustumCulled=false;S.add(sn);anim.push(t=>sm.uniforms.t.value=t);R.snow=sm;
  // glass med rim i hjørnene
  const ice=canvas(512,512,x=>{for(const[a,b,r]of[[0,512,210],[512,512,180],[0,0,90],[512,0,80],[250,512,110]]){const q=x.createRadialGradient(a,b,0,a,b,r);q.addColorStop(0,'rgba(215,228,255,.62)');q.addColorStop(1,'rgba(200,220,255,0)');x.fillStyle=q;x.fillRect(0,0,512,512)}x.strokeStyle='rgba(235,243,255,.28)';for(let i=0;i<260;i++){let X=rnd()<.5?rnd(90):512-rnd(90),Y=512-rnd(140),a=rnd(6.28);x.lineWidth=rnd(.5,1.6);x.beginPath();x.moveTo(X,Y);for(let k=0;k<5;k++){a+=rnd(-.5,.5);X+=Math.cos(a)*9;Y+=Math.sin(a)*9;x.lineTo(X,Y)}x.stroke()}});
  add(new THREE.PlaneGeometry(ww,wh),new THREE.MeshPhysicalMaterial({map:tex(ice),transparent:true,roughness:.12,metalness:0,depthWrite:false}),cx,cy,ZB-.045,{cast:false,recv:false});
  const snowM=mat(0xcfdcff,.95);for(let i=0;i<9;i++)add(new THREE.SphereGeometry(.09,14,10),snowM,win.x0+.06+i*.115,win.y0+.002,ZB-.1,{s:[1,.34+rnd(.25),.6],cast:false});
  // gardiner
  const cur=tex(canvas(256,512,(x,w,h)=>{x.fillStyle='#24306a';x.fillRect(0,0,w,h);for(let i=0;i<34;i++){x.save();x.translate(rnd(w),rnd(h));x.rotate(rnd(6));x.fillStyle=['#d8447e','#22a6a0','#e8b53a','#5866c8'][i%4];i%3?(x.beginPath(),x.moveTo(-16,12),x.lineTo(16,12),x.lineTo(0,-16),x.fill()):x.fillRect(-20,-3,40,6);x.restore()}}),{rep:[1.4,2]});
  const cm=mat(0xffffff,.92,{map:cur,side:THREE.DoubleSide});for(const sx of[win.x0-.1,win.x1+.09]){const gg=new THREE.PlaneGeometry(.3,1.3,60,12),q=gg.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i);q.setZ(i,Math.sin(X*92+Y*1.4)*.02*(1-.25*Y)+Math.sin(X*41)*.012);q.setX(i,X*(1-.14*Math.cos(Y*2.2)))}gg.computeVertexNormals();add(gg,cm,sx,1.5,ZB+.09)}
  cyl(.011,.011,1.55,chrome,cx,2.155,ZB+.09,{r:[0,0,Math.PI/2]});
  // panelovn
  const ov=group(cx,.52,ZB+.05);box(.95,.34,.06,white,0,0,0,{to:ov,rad:.01});for(let i=0;i<30;i++)box(.018,.008,.004,grey,-.43+i*.03,.13,.031,{to:ov,cast:false});
  const pg=group(cx,1.5,ZB,0,'vindu');add(new THREE.PlaneGeometry(ww,wh),new THREE.MeshBasicMaterial({visible:false}),0,0,.03,{to:pg,cast:false})}

 // ---------- skrivebord
 const DY=.74;{const d=group(.12,0,-.57);box(1.86,.034,.82,deskM,0,DY-.017,0,{to:d,rad:.006});const fp=mat(0xffffff,.55,{map:woodM.map});
  box(.03,DY-.034,.76,fp,-.9,(DY-.034)/2,0,{to:d});for(let i=0;i<3;i++){box(.42,.19,.7,fp,.69,.6-i*.2,0,{to:d});box(.395,.18,.018,woodM,.69,.6-i*.2,.358,{to:d,rad:.005});cyl(.013,.016,.024,chrome,.69,.6-i*.2,.378,{to:d,r:[Math.PI/2,0,0]})}
  box(.42,.1,.68,fp,.69,.05,0,{to:d});ao(.12,.003,-.5,2.2,1.1,.75);ao(.12,DY-.1,ZB+.004,2.2,.5,.35,{r:[0,0,0]})}

 // ---------- PC (liggende kabinett)
 const PC=group(-.02,DY,-.665,0,'pc');{const w=.43,h=.135,d=.42;add(loft([{z:-d/2,w,h,r:.006},{z:d/2-.03,w,h,r:.006}],3),beige,0,h/2+.008,0,{to:PC});add(loft([{z:d/2-.03,w:w+.006,h:h+.004,r:.008},{z:d/2-.006,w:w+.006,h:h+.004,r:.01},{z:d/2,w:w-.006,h:h-.008,r:.01}],4),beige2,0,h/2+.008,0,{to:PC});
  for(const x of[-.18,.18])for(const z of[-.17,.17])cyl(.012,.012,.008,black,x,.004,z,{to:PC});
  const f=d/2,y=h/2+.008;box(.15,.043,.006,beige,.12,y+.032,f,{to:PC,rad:.002});box(.142,.0025,.003,dark,.12,y+.036,f+.003,{to:PC});box(.018,.006,.005,beige2,.178,y+.018,f+.003,{to:PC});
  cyl(.0025,.0025,.003,grey,.056,y+.018,f+.003,{to:PC,r:[Math.PI/2,0,0]});
  box(.103,.026,.005,beige,.12,y-.02,f,{to:PC,rad:.002});box(.092,.0035,.003,black,.12,y-.017,f+.0025,{to:PC});box(.014,.006,.006,beige2,.158,y-.027,f+.003,{to:PC});
  // fartsdisplay, knapper, luftespalter
  box(.034,.02,.004,black,-.02,y+.034,f,{to:PC,rad:.002});const seg=canvas(96,56,x=>{x.fillStyle='#0a0202';x.fillRect(0,0,96,56);x.strokeStyle='#ff2a1a';x.lineWidth=6;x.lineCap='round';for(const o of[14,56]){x.beginPath();x.moveTo(o+24,10);x.lineTo(o+2,10);x.lineTo(o,46);x.lineTo(o+22,46);x.lineTo(o+23,29);x.lineTo(o+2,28);x.stroke()}});face(seg,.03,.0165,-.02,y+.034,f+.0025,{to:PC,em:2.2});
  for(let i=0;i<3;i++)box(.019,.01,.007,i?beige:grey,-.044+i*.026,y+.008,f,{to:PC,rad:.002});const pw=box(.03,.022,.01,beige,-.02,y-.03,f,{to:PC,rad:.004});
  for(let i=0;i<11;i++)box(.1,.0032,.002,dark,-.135,y-.045+i*.009,f+.0002,{to:PC,cast:false});
  const lm=c=>new THREE.MeshStandardMaterial({color:0x111111,emissive:c,emissiveIntensity:3});R.pcLed=add(new THREE.SphereGeometry(.0026,10,8),lm(0x2bff5a),.016,y+.009,f+.004,{to:PC,cast:false});R.hdLed=add(new THREE.SphereGeometry(.0026,10,8),lm(0xff6a00),.026,y+.009,f+.004,{to:PC,cast:false});
  face(canvas(256,64,x=>{x.clearRect(0,0,256,64);x.fillStyle='#3a3527';x.font='italic 700 38px Arial';x.fillText('486 DX2',10,44)}),.05,.0125,-.155,y+.054,f+.0008,{to:PC,alpha:1});
  ao(-.02,DY+.0012,-.655,.56,.55,.8)}

 // ---------- CRT
 const MY=DY+.146,M=group(-.02,MY,-.67,0,'skjerm');{const sw=.284,sh=.213,w=.372,h=.338;
  add(loft([{z:-.13,w:.2,h:.2,r:.1},{z:.1,w:.24,h:.24,r:.12}],10),beige2,0,0,0,{to:M,r:[-Math.PI/2,0,0],s:[1,1,.085]});cyl(.075,.1,.03,beige2,0,.018,-.02,{to:M});
  const H=new THREE.Group();H.position.set(0,.2,.0);H.rotation.x=-.045;M.add(H);R.head=H;
  add(loft([{z:-.2,w:.2,h:.19,r:.02,y:.004},{z:-.19,w:.215,h:.2,r:.022,y:.004},{z:-.06,w:.275,h:.255,r:.024,y:.002},{z:-.045,w:.34,h:.312,r:.018},{z:.09,w:w-.006,h:h-.006,r:.013},{z:.1,w:w-.012,h:h-.012,r:.012}],5,1),beige,0,0,0,{to:H});
  for(let i=0;i<16;i++)box(.17,.0016,.0032,dark,0,.1455+.0092,-.028+i*.0068,{to:H,cast:false,r:[.045,0,0]});
  // front med hull
  const rr=(P,w,h,r,b=0)=>{const a=w/2,c=h/2;P.moveTo(-a+r,-c);P.quadraticCurveTo(0,-c-b,a-r,-c);P.quadraticCurveTo(a,-c,a,-c+r);P.quadraticCurveTo(a+b,0,a,c-r);P.quadraticCurveTo(a,c,a-r,c);P.quadraticCurveTo(0,c+b,-a+r,c);P.quadraticCurveTo(-a,c,-a,c-r);P.quadraticCurveTo(-a-b,0,-a,-c+r);P.quadraticCurveTo(-a,-c,-a+r,-c);return P};
  const oy=.0155,fs=rr(new THREE.Shape(),w-.008,h-.008,.012),hole=rr(new THREE.Path(),sw+.02,sh+.02,.016,.004);hole.curves.forEach(c=>['v0','v1','v2'].forEach(k=>c[k]&&(c[k].y+=oy)));hole.currentPoint.y+=0;fs.holes.push(hole);
  add(new THREE.ExtrudeGeometry(fs,{depth:.016,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:4,curveSegments:14}),beige,0,0,.1,{to:H});
  // indre skrå ramme
  const inner=loft([{z:.12,w:sw+.05,h:sh+.05,r:.02,y:oy},{z:.1032,w:sw-.004,h:sh-.004,r:.015,y:oy}],8,0);add(inner,new THREE.MeshStandardMaterial({color:0x2c2a26,roughness:.42,side:THREE.DoubleSide}),0,0,0,{to:H,cast:false});
  // rør
  const NX=48,NY=36,p=[],uv=[],ix=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX*2-1,v=j/NY*2-1;const X=u*(sw/2+.003)*(1+.012*(1-v*v)),Y=v*(sh/2+.003)*(1+.014*(1-u*u));p.push(X,Y+oy,.1125-.0085*(u*u*.62+v*v*.38));uv.push((u+1)/2,(v+1)/2)}
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;ix.push(a,a+1,a+NX+2,a,a+NX+2,a+NX+1)}const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));tg.setIndex(ix);tg.computeVertexNormals();
  const st=new THREE.CanvasTexture(term.canvas);st.colorSpace=THREE.SRGBColorSpace;st.minFilter=THREE.LinearMipmapLinearFilter;st.magFilter=THREE.LinearFilter;st.anisotropy=8;R.screenTex=st;
  const sm=R.screen=new THREE.ShaderMaterial({uniforms:{map:{value:st},t:{value:0},on:{value:1},near:{value:0},gain:{value:1.5}},vertexShader:`varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-v.xyz);gl_Position=projectionMatrix*v;}`,
   fragmentShader:`uniform sampler2D map;uniform float t,on,near,gain;varying vec2 u;varying vec3 n,e;
   vec3 px(vec2 p){vec2 s=vec2(720.,400.),q=p*s,f=fract(q-.5),i=floor(q-.5);vec2 w=fwidth(q);vec2 k=clamp((f-.5)/max(w*.8,vec2(.26))+.5,0.,1.);return texture2D(map,(i+.5+k)/s,-.35).rgb;}
   void main(){vec2 p=(u-.5)*1.055+.5;float z=on;p.y=(p.y-.5)/max(.004,smoothstep(.0,.7,z))+.5;p.x=(p.x-.5)/max(.02,smoothstep(-.2,.35,z))+.5;
    vec2 c=smoothstep(vec2(0.),vec2(.0015),p)*smoothstep(vec2(0.),vec2(.0015),1.-p);float in_=c.x*c.y;
    vec3 a=px(p);a.r=mix(a.r,px(p+vec2(.0005,0.)).r,.5);a.b=mix(a.b,px(p-vec2(.0005,0.)).b,.5);
    vec3 b=(texture2D(map,p+vec2(.004,.0),2.6).rgb+texture2D(map,p-vec2(.004,.0),2.6).rgb+texture2D(map,p,4.).rgb)*.333;
    float ly=p.y*400.,fw=fwidth(ly),sl=mix(1.,.72+.28*cos((ly-.5)*6.28318)*-1.,clamp(1.-fw*1.25,0.,1.));sl=mix(sl,1.,.35*dot(a,vec3(.33)));
    float mx=gl_FragCoord.x;vec3 m=mix(vec3(1.),.86+.24*vec3(step(mod(mx,3.),.99),step(abs(mod(mx,3.)-1.5),.51),step(2.,mod(mx,3.))),near*.8);
    vec3 col=(a*sl*m*1.12+b*.26)*in_;col=max(vec3(0.),mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.42));float roll=smoothstep(.16,0.,abs(fract(p.y+t*.06)-.5))*.035;col*=1.+roll;col*=.985+.015*sin(t*340.);
    float fr=dot(n,e);vec2 q=u-.5;float vg=1.-dot(q,q)*.62;col*=vg*gain*(z<.99?1.+3.*(1.-z):1.)*step(.01,z);
    col+=vec3(.007,.0085,.0095);
    float gl=pow(1.-clamp(fr,0.,1.),3.)*.09;vec2 g=(u-vec2(.2,.86))*vec2(1.,1.7);gl+=smoothstep(.2,.0,length(g))*.012;col+=gl*vec3(.75,.85,1.);vec2 wv=(u-vec2(.135,.8))*vec2(1.,1.)+vec2(0.,(u.x-.135)*.16);vec2 wa=abs(wv);float wn=smoothstep(.062,.054,wa.x)*smoothstep(.095,.085,wa.y)*smoothstep(.002,.006,wa.x)*smoothstep(.002,.007,abs(wv.y-.03));col+=wn*vec3(.10,.15,.32)*.1;
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});R.tube=add(tg,sm,0,0,0,{to:H,cast:false,recv:false});R.tubeSize=[sw+.004,sh+.004,oy];
  // knapper
  const by=-h/2+.0225;for(let i=0;i<4;i++)cyl(.0052,.0056,.006,beige2,-.03+i*.018,by,.121,{to:H,r:[Math.PI/2,0,0],n:18});box(.024,.012,.008,beige2,.15,by,.12,{to:H,rad:.003});R.monLed=add(new THREE.BoxGeometry(.007,.0032,.003),new THREE.MeshStandardMaterial({color:0x112211,emissive:0x37ff62,emissiveIntensity:3}),.126,by,.1205,{to:H,cast:false});
  face(canvas(256,48,x=>{x.fillStyle='#4a4433';x.font='700 32px Arial';x.fillText('SVGA  14"',6,36)}),.05,.0094,-.14,by,.1202,{to:H,alpha:1});
  R.glow=glow(0x88aaff,.95,0,oy,.16,.0,H)}

 // ---------- tastatur og mus
 const KB=group(-.03,DY,-.31,.02,'tastatur');{add(loft([{z:-.084,w:.462,h:.03,r:.006,y:.017},{z:.0,w:.466,h:.024,r:.006,y:.013},{z:.084,w:.462,h:.016,r:.006,y:.009}],4),beige,0,0,0,{to:KB});
  const rows=[[-.066,[[1],[-1],[1],[1],[1],[1],[-.5],[1],[1],[1],[1],[-.5],[1],[1],[1],[1],[-.25],[1],[1],[1]]],[-.038,[..."1".repeat(13)].map(()=>[1]).concat([[2],[-.25],[1],[1],[1],[-.25],[1],[1],[1],[1]])],[-.019,[[1.5],...Array(12).fill([1]),[1.5],[-.25],[1],[1],[1],[-.25],[1],[1],[1],[1]]],[0,[[1.75],...Array(11).fill([1]),[2.25],[-3.5],[1],[1],[1],[1]]],[.019,[[2.25],...Array(10).fill([1]),[2.75],[-1.25],[1],[-1.25],[1],[1],[1],[1]]],[.038,[[1.5],[-1],[1.5],[7],[1.5],[-1],[1.5],[-.25],[1],[1],[1],[-.25],[2],[1],[1]]]];
  const kg=loft([{z:0,w:.0182,h:.0182,r:.0016},{z:.0075,w:.0135,h:.0145,r:.0022},{z:.0079,w:.0118,h:.0128,r:.002}],2,2);kg.rotateX(-Math.PI/2);const L=[];for(const[z,ks]of rows){let x=-.2145;ks.forEach(([w],i)=>{if(w<0){x-=w*.019;return}L.push([x+w*.0095,z*.98+.012,w,(w>1&&w<7)||z<-.05&&i%1===0&&(i===0||(i>6&&i<12))||x>.075&&x<.13]);x+=w*.019})}
  const im=new THREE.InstancedMesh(kg,mat(0xffffff,.55),L.length),o=new THREE.Object3D(),c=new THREE.Color();L.forEach(([x,z,w,g],i)=>{o.position.set(x,.0225-z*.083+(-.001),z);o.rotation.x=.075;o.scale.set(w*1.02-(w>1?.06*(w-1)*.1:0),1,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(g?0xa39c86:0xd8cfb4))});im.castShadow=im.receiveShadow=true;KB.add(im);R.keys={im,L,o,down:new Map()};
  // bokstaver
  const lc=canvas(1880,680,x=>{x.fillStyle='#26221a';x.font='600 26px Arial';const T=['Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Prt Scr Brk','| 1 2 3 4 5 6 7 8 9 0 + \\ ← Ins Hm PU Num / * -','Tab Q W E R T Y U I O P Å ¨ ↵ Del End PD 7 8 9 +','Caps A S D F G H J K L Ø Æ Enter 4 5 6','⇧ Z X C V B N M , . - ⇧ ↑ 1 2 3','Ctrl Alt  AltGr Ctrl ← ↓ → 0 , ↵'].map(s=>s.split(' '));const by={};L.forEach(l=>(by[l[1]]||=[]).push(l));Object.keys(by).map(Number).sort((a,b)=>a-b).forEach((z,r)=>by[z].forEach(([X,,w],i)=>{const s=T[r]?.[i];if(s)x.fillText(s,(X-w*.0095+.0045+.235)*4000,(z+.085)*4000+2)}))});
  const lp=face(lc,.47,.17,0,.0312,.0,{to:KB,alpha:1,r:[-Math.PI/2+.0828,0,0],recv:false});lp.material.depthWrite=false;
  for(let i=0;i<3;i++)add(new THREE.SphereGeometry(.0016,8,6),new THREE.MeshStandardMaterial({color:0x113311,emissive:0x3cff66,emissiveIntensity:i?.0:2.5}),.15+i*.014,.0295,-.063,{to:KB,cast:false});
  ao(-.03,DY+.0012,-.31,.56,.25,.7);add(tube([[-.05,DY+.02,-.39],[-.09,DY+.006,-.42],[-.2,DY+.006,-.44],[-.27,DY+.006,-.55],[-.25,DY+.02,-.9]],.0024),beige2);
  const mp=group(.4,DY,-.305,-.08);const pad=canvas(512,420,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#101a4c');g.addColorStop(.55,'#5b2a86');g.addColorStop(1,'#d14b6a');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,240,255,.55)';x.lineWidth=2;for(let i=-9;i<=9;i++){x.beginPath();x.moveTo(256+i*16,230);x.lineTo(256+i*110,h);x.stroke()}for(let k=0;k<9;k++){const y=230+k*k*2.6;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}x.fillStyle='#ffd35c';x.beginPath();x.arc(256,205,74,Math.PI,0);x.fill()});
  box(.235,.005,.195,dark,0,.0025,0,{to:mp,rad:.002});face(pad,.23,.19,0,.0053,0,{to:mp,r:[-Math.PI/2,0,0],rough:.85});
  const ms=new THREE.SphereGeometry(1,32,20,0,6.3,0,Math.PI/2);add(ms,beige,.01,.006,.0,{to:mp,s:[.031,.03,.055],r:[0,.2,0]});box(.0012,.016,.045,grey,.0,.026,-.025,{to:mp,r:[.42,.2,0],cast:false});add(tube([[.4,DY+.018,-.36],[.39,DY+.007,-.42],[.31,DY+.007,-.47],[.212,DY+.007,-.54],[.206,DY+.02,-.92]],.002),beige2);ao(.41,DY+.0066,-.3,.1,.15,.6)}

 // ---------- 14.4k-modem
 const MO=group(.42,DY,-.565,-.16,'modem');MO.scale.setScalar(1.22);{add(loft([{z:-.115,w:.17,h:.034,r:.005},{z:.1,w:.17,h:.034,r:.005},{z:.112,w:.166,h:.03,r:.005}],4),dark,0,.022,0,{to:MO});for(const x of[-.07,.07])for(const z of[-.09,.09])cyl(.007,.007,.006,black,x,.003,z,{to:MO});
  for(let i=0;i<14;i++)box(.1,.0007,.004,black,0,.0392,-.08+i*.0095,{to:MO,cast:false});
  const N=['MR','TR','SD','RD','OH','CD','AA','HS'];face(canvas(1024,184,x=>{x.fillStyle='#0c0c10';x.fillRect(0,0,1024,184);x.fillStyle='#e9e6da';x.font='italic 800 50px Arial';x.fillText('FAXMODEM 14.4',34,78);x.font='500 27px Arial';x.fillStyle='#a5a292';x.fillText('V.32bis   V.42bis   MNP 5',36,132);x.font='700 27px Arial';x.fillStyle='#d8d4c4';N.forEach((n,i)=>x.fillText(n,540+i*57,140))}),.158,.0268,0,.022,.1125,{to:MO,rough:.35,em:.35});
  R.leds={};N.forEach((n,i)=>{const m=new THREE.MeshStandardMaterial({color:0x2a0505,emissive:0xff1c10,emissiveIntensity:0});const x=-.079+(556+i*57)/1024*.158;const e=add(new THREE.BoxGeometry(.0042,.0026,.002),m,x,.0265,.1132,{to:MO,cast:false});R.leds[n]={m,g:glow(0xff2a14,.022,x,.0265,.1245,0,MO)}});
  ao(.42,DY+.0012,-.565,.32,.4,.8,{a:-.16});add(tube([[.44,DY+.02,-.71],[.47,DY+.006,-.79],[.4,DY+.006,-.88],[.28,DY+.01,-.93]],.003),dark);add(tube([[.4,DY+.02,-.71],[.42,DY+.006,-.8],[.6,DY+.006,-.86],[.75,DY+.01,-.93]],.0022),beige2)}

 // ---------- telefon
 const TE=group(.73,DY,-.42,-.42,'telefon');{const cr=mat(0xa4202a,.4);add(loft([{z:-.1,w:.17,h:.06,r:.016,y:.03},{z:-.02,w:.172,h:.052,r:.016,y:.026},{z:.09,w:.166,h:.028,r:.012,y:.014}],6),cr,0,0,0,{to:TE});
  box(.075,.004,.086,black,.03,.043,.03,{to:TE,r:[.22,0,0],rad:.0018});const T=['1','2','3','4','5','6','7','8','9','*','0','#'];T.forEach((s,i)=>{const x=.009+(i%3)*.021,z=-.001+(i/3|0)*.02;box(.015,.007,.013,white,x,.0475-z*.22+.0055*.4,z,{to:TE,r:[.22,0,0],rad:.0025})});
  const hs=new THREE.Group();hs.position.set(-.055,.066,-.004);hs.rotation.x=.17;TE.add(hs);add(loft([{z:-.1,w:.036,h:.024,r:.012},{z:-.05,w:.03,h:.022,r:.011,y:.012},{z:.05,w:.03,h:.022,r:.011,y:.012},{z:.1,w:.036,h:.024,r:.012}],6),cr,0,.012,0,{to:hs});for(const z of[-.085,.085])add(loft([{z:0,w:.044,h:.044,r:.022},{z:.022,w:.04,h:.04,r:.02}],8),cr,0,.022,z,{to:hs,r:[Math.PI/2,0,0]});
  const c=[];for(let i=0;i<=260;i++){const u=i/260,a=u*Math.PI*2*24,x=-.055-.05*Math.sin(u*Math.PI)-.02*u,z=.11+.1*Math.sin(u*Math.PI*.98)-.09*u;c.push([x+Math.cos(a)*.0055,.0085+Math.sin(a)*.0055+.02*(1-u)*(1-u),z])}add(tube(c,.0014,700),mat(0x7c151d,.5),0,0,0,{to:TE});ao(.73,DY+.0012,-.42,.3,.32,.75)}

 // ---------- høyttalere
 for(const[x,ry,n]of[[-.345,.2,'høyttaler'],[.235+.03,-.12,'høyttaler']]){const g=group(x,DY,-.73+(x>0?-.06:0),ry,n);box(.092,.2,.1,beige,0,.1,0,{to:g,rad:.007});box(.08,.186,.004,dark,0,.1,.05,{to:g,rad:.0018});const con=mat(0x17171a,.7);for(const[y,r]of[[.075,.034],[.15,.015]]){add(new THREE.TorusGeometry(r,.0035,10,32),grey,0,y,.0525,{to:g});const k=add(new THREE.ConeGeometry(r,.012,32,1,true),new THREE.MeshStandardMaterial({color:0x202024,roughness:.75,side:THREE.DoubleSide}),0,y,.05,{to:g,r:[-Math.PI/2,0,0],cast:false});const d=add(new THREE.SphereGeometry(r*.36,16,10),con,0,y,.047,{to:g,s:[1,1,.5],cast:false});(R.cones||=[]).push(k,d)}
  ao(x,DY+.0012,g.position.z,.17,.18,.75);R.spLed||=add(new THREE.SphereGeometry(.0018,8,6),new THREE.MeshStandardMaterial({emissive:0xff3010,emissiveIntensity:3}),.032,.016,.053,{to:g,cast:false})}

 // ---------- arkitektlampe
 const LA=group(-.6,DY,-.78,0,'lampe');{const lm=mat(0xb01f1a,.35,{metalness:.2});cyl(.07,.078,.022,lm,0,.011,0,{to:LA});cyl(.008,.008,.04,chrome,0,.04,0,{to:LA});
  const A=V(0,.055,0),B=V(-.13,.35,.02),C=V(.075,.585,.14);const arm=(a,b)=>{const d=b.clone().sub(a),m=a.clone().add(b).multiplyScalar(.5);for(const s of[-.009,.009]){const e=cyl(.0035,.0035,d.length(),chrome,m.x,m.y,m.z+s,{to:LA});e.quaternion.setFromUnitVectors(V(0,1,0),d.normalize().clone());d.setLength(b.distanceTo(a))}};arm(A,B);arm(B,C);for(const p of[B,C])cyl(.013,.013,.03,lm,p.x,p.y,p.z,{to:LA,r:[Math.PI/2,0,0]});
  const h=new THREE.Group();h.position.copy(C);h.rotation.set(.34,0,.42);LA.add(h);const pr=[[.018,.03],[.026,.025],[.03,0],[.05,-.04],[.08,-.1],[.083,-.104]].map(p=>new THREE.Vector2(...p));add(new THREE.LatheGeometry(pr,40),new THREE.MeshStandardMaterial({color:0xb01f1a,roughness:.35,metalness:.2}),0,0,0,{to:h,cast:false});
  const inn=R.shade=add(new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(p.x-.0015,p.y)),40),new THREE.MeshStandardMaterial({color:0xfff2da,side:THREE.BackSide,emissive:0xffb060,emissiveIntensity:1.4}),0,0,0,{to:h,cast:false});R.bulb=add(new THREE.SphereGeometry(.026,20,14),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffc37a,emissiveIntensity:9}),0,-.055,0,{to:h,cast:false,recv:false});
  const sp=R.lamp=new THREE.SpotLight(0xffa552,3.4,3.4,1.02,.75,1.7);sp.position.set(0,-.05,0);sp.target.position.set(0,-1,0);h.add(sp,sp.target);sp.castShadow=true;sp.shadow.mapSize.setScalar(mobile?1024:2048);sp.shadow.bias=-.0004;sp.shadow.normalBias=.004;sp.shadow.radius=5;sp.shadow.camera.near=.05;
  R.lampFill=new THREE.PointLight(0xff9a48,.2,3.4,1.7);R.lampFill.position.set(.05,.52,.32);LA.add(R.lampFill);
  R.cone=add(new THREE.CylinderGeometry(.075,.5,.62,48,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{k:{value:1}},vertexShader:`varying vec2 u;varying float f;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform float k;varying vec2 u;varying float f;void main(){gl_FragColor=vec4(vec3(1.,.62,.3)*pow(clamp(u.y,0.,1.),2.2)*pow(clamp(f,0.,1.),1.6)*.16*k,1.);}`}),0,-.41,0,{to:h,cast:false,recv:false});R.cone.userData.noPick=1;R.cone.raycast=()=>{};
  R.lampGlow=glow(0xffa050,.5,0,-.075,0,.32,h);ao(-.6,DY+.0012,-.78,.24,.24,.6)}

 // ---------- telefonregningen, oppå konvolutten den kom i
 {const g=group(.925,DY,-.5,-.3,'regning');box(.162,.0015,.114,mat(0xe6e2d6,.9),.012,.001,-.05,{to:g,r:[0,.22,0]});face(canvas(600,840,(x,w,H)=>{x.fillStyle='#f1eee4';x.fillRect(0,0,w,H);x.fillStyle='#1c3f8f';x.fillRect(0,0,w,92);x.fillStyle='#fff';x.font='800 46px Arial';x.fillText('TELEFONREGNING',34,62);x.font='600 21px "Courier New",monospace';x.fillStyle='#23252b';x.fillText('Utenlandssamtaler',36,140);for(let i=0;i<17;i++){const y=182+i*29,k=(i*37+11)%60,m=(i*53+47)%180+61;x.fillText(`USA    ${String((22+i%7)%24).padStart(2,'0')}:${String(k).padStart(2,'0')}   ${String(m).padStart(3)} min`,36,y);x.fillStyle='#8a8d95';x.fillRect(430,y-13,60+(i*29)%70,12);x.fillStyle='#23252b'}x.fillRect(34,694,w-68,3);x.font='800 34px Arial';x.fillText('Å BETALE',36,752);x.fillRect(300,722,240,36);x.strokeStyle='#d21f26';x.lineWidth=7;x.beginPath();x.ellipse(420,740,158,48,-.05,0,6.6);x.stroke();x.fillStyle='#d21f26';x.font='800 92px "Bradley Hand","Segoe Print",cursive';x.save();x.translate(425,660);x.rotate(-.14);x.fillText('!!!',0,0);x.restore()}),.135,.189,-.004,.0032,.004,{to:g,r:[-Math.PI/2,0,.06],rough:.85});ao(.925,DY+.0011,-.5,.22,.26,.4)}

 // ---------- lavalampe
 const LV=group(.98,DY,-.8,0,'lavalampe');{const mt=mat(0x8b8f98,.25,{metalness:.95});add(new THREE.LatheGeometry([[0,0],[.052,0],[.05,.006],[.026,.05],[.036,.092],[.038,.094]].map(p=>new THREE.Vector2(...p)),36),mt,0,0,0,{to:LV});add(new THREE.LatheGeometry([[.021,.285],[.018,.33],[.012,.335],[0,.335]].map(p=>new THREE.Vector2(...p)),36),mt,0,0,0,{to:LV});
  const lm=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`varying vec3 p,c;void main(){p=position;c=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float t;varying vec3 p,c;float R(float y){return mix(.036,.021,clamp((y-.093)/.19,0.,1.));}float F(vec3 q){float s=0.;for(int i=0;i<6;i++){float k=float(i),h=.5+.5*sin(t*(.11+k*.023)+k*2.1);vec3 b=vec3(sin(t*.13+k*1.9)*.009,.1+h*.175,cos(t*.1+k*2.7)*.009);float r=.0085+.0035*sin(k*3.1);vec3 d=q-b;d.y*=.72;s+=r*r/dot(d,d);}s+=.00016/pow(max(q.y-.088,.002),2.);return s;}
   void main(){vec3 d=normalize(p-c),q=p;float g=0.,hit=0.;vec3 h=p;for(int i=0;i<26;i++){q+=d*.0028;if(length(q.xz)>R(q.y))break;float f=F(q);if(f>1.15){hit=1.;h=q;break;}g+=f*.012;}
    float y=(p.y-.093)/.19;vec3 liq=mix(vec3(.85,.09,.32),vec3(.22,.02,.3),y);vec3 col=liq*(.42+g);if(hit>.5){vec3 e=vec3(.0015,0.,0.);vec3 n=-normalize(vec3(1e-5)+vec3(F(h+e.xyy)-F(h-e.xyy),F(h+e.yxy)-F(h-e.yxy),F(h+e.yyx)-F(h-e.yyx)));col=mix(vec3(2.6,.95,.22),vec3(1.7,.28,.12),y)*(.62+.38*max(0.,dot(n,vec3(0.,-.8,.6)))+.2*pow(max(0.,1.-abs(dot(n,d))),2.));}
    float rim=pow(max(0.,1.-abs(dot(normalize(vec3(p.x,.15*length(p.xz),p.z)),-d))),3.);col+=rim*.18;gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});add(new THREE.CylinderGeometry(.021,.036,.192,40,1),lm,0,.189,0,{to:LV,cast:false,recv:false}).geometry.translate(0,.189,0);LV.children.at(-1).position.y=0;anim.push(t=>lm.uniforms.t.value=t+40);
  R.lava=new THREE.PointLight(0xff4a5c,.07,1.7,1.8);R.lava.position.set(-.02,.2,.08);LV.add(R.lava);glow(0xff4a60,.5,0,.19,0,.2,LV);ao(.98,DY+.0012,-.8,.16,.16,.7)}

 // ---------- disketter
 const labels=['ACiD','.XM','.ANS','PPE','PCB','MODS','DM BBS','pHluid','art','BACKUP','Leisure Suit|Larry Laffer 1'],cols=[0x15161a,0x1c3f8f,0x15161a,0xa52025,0x2a7a4a,0xc9b22e,0x15161a,0x5a2e88];
 const dg=new RoundedBoxGeometry(.09,.0034,.094,2,.0012);const shut=mat(0x8f939b,.5,{metalness:.55});const disk=(to,x,y,z,ry,i,r)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(r||0,ry,0);to.add(g);add(dg,mat(cols[i%cols.length],.5),0,0,0,{to:g});box(.048,.0037,.026,shut,.004,.0001,-.034,{to:g,cast:false});
  face(canvas(280,220,x=>{x.fillStyle=['#f3efdf','#f3e88a','#e8f0f6'][i%3];x.fillRect(0,0,280,220);x.fillStyle='#b8362e';x.fillRect(0,0,280,22);x.strokeStyle='rgba(60,90,160,.35)';for(let k=70;k<220;k+=40){x.beginPath();x.moveTo(10,k);x.lineTo(270,k);x.stroke()}x.fillStyle='#1c2350';x.font=`${labels[i%10].length>5?46:62}px "Bradley Hand","Segoe Print","Comic Sans MS",cursive`;x.save();x.translate(24,108);x.rotate(-.05);if(i===10){x.font='600 41px "Bradley Hand","Segoe Print","Comic Sans MS",cursive';labels[10].split('|').forEach((s,k)=>x.fillText(s,-10,-14+k*52,252))}else x.fillText(labels[i%10],0,0);x.restore()}),.07,.053,0,.0019,.0165,{to:g,r:[-Math.PI/2,0,0]});return g};
 const FD=group(-.5,DY,-.44,.35,'disketter');{for(let i=0;i<5;i++)disk(FD,rnd(-.006,.006),.0019+i*.0036,rnd(-.006,.006),rnd(-.25,.25),i+3);disk(FD,.125,.0019,.055,-.5,0);disk(FD,.085,.0056,.02,.35,1);disk(FD,-.1,.0019,.082,-.1,10);ao(-.47,DY+.0011,-.42,.4,.3,.55);
  const bx=new THREE.Group();bx.position.set(-.06,0,-.15);bx.rotation.y=.05;FD.add(bx);box(.118,.06,.13,mat(0x24262c,.5),0,.03,0,{to:bx,rad:.005});for(let i=0;i<10;i++){disk(bx,0,.07,-.046+i*.0105,0,i,Math.PI/2-.14)}
  add(new RoundedBoxGeometry(.12,.062,.134,2,.006),new THREE.MeshPhysicalMaterial({color:0x5a5148,transparent:true,opacity:.28,roughness:.12,depthWrite:false}),0,.105,-.085,{to:bx,r:[-1.0,0,0],cast:false})}

 // ---------- boks, kopp, blokk, blyant
 {const cola=canvas(512,256,(x,w,h)=>{x.fillStyle='#b3121c';x.fillRect(0,0,w,h);x.fillStyle='#f2f0ea';x.beginPath();x.moveTo(0,170);x.bezierCurveTo(150,90,330,240,512,150);x.lineTo(512,176);x.bezierCurveTo(330,266,150,116,0,196);x.fill();x.font='italic 900 92px Georgia';x.fillText('Cola',60,124);x.fillText('Cola',320,124)});
  const c=(x,z,ry,r)=>{const g=group(x,DY,z,ry);const b=new THREE.Group();g.add(b);if(r){b.rotation.z=Math.PI/2;b.position.y=.033}const al=mat(0xc8ccd2,.28,{metalness:.95});add(new THREE.LatheGeometry([[0,.004],[.022,.002],[.026,.006],[.033,.014]].map(p=>new THREE.Vector2(...p)),36),al,0,0,0,{to:b});add(new THREE.CylinderGeometry(.033,.033,.092,40,1,true),mat(0xffffff,.32,{map:tex(cola),metalness:.35}),0,.06,0,{to:b});add(new THREE.LatheGeometry([[.033,.106],[.027,.116],[.027,.119],[.024,.118],[.023,.114],[0,.114]].map(p=>new THREE.Vector2(...p)),36),al,0,0,0,{to:b});cyl(.008,.008,.001,al,.004,.1155,0,{to:b});ao(x,DY+.0012,z,.12,.12,.75)};c(-.335,-.4,1.9);c(.6,-.29,2.6);
  const mug=group(-.69,DY,-.34,-.5);const mm=mat(0x1f4f8c,.3);add(new THREE.LatheGeometry([[0,0],[.036,0],[.039,.004],[.039,.09],[.0375,.092],[.036,.09],[.036,.01],[0,.01]].map(p=>new THREE.Vector2(...p)),40),mm,0,0,0,{to:mug});add(new THREE.TorusGeometry(.026,.0055,12,28,Math.PI*1.15),mm,.037,.048,0,{to:mug,r:[0,0,-Math.PI/2-.2]});for(let i=0;i<4;i++)cyl(.0036,.0036,.17,mat([0xe0a11b,0xb3282d,0x1d1d22,0x2c7a4b][i],.5),-.012+i*.008,.1,i%2?.012:-.01,{to:mug,r:[(i%2?.16:-.13),0,.14-i*.11],n:6});ao(-.69,DY+.0012,-.34,.14,.14,.7);
  const nb=group(-.27,DY,-.225,.16);face(canvas(512,700,(x,w,h)=>{x.fillStyle='#ece7d4';x.fillRect(0,0,w,h);x.strokeStyle='rgba(70,110,190,.3)';x.lineWidth=2;for(let i=28;i<w;i+=28){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let i=28;i<h;i+=28){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}x.fillStyle='#28305e';x.font='44px "Bradley Hand","Segoe Print","Comic Sans MS",cursive';['ATS0=1','','logo til DM','eternal → pHluid','acid people → TLY','','pakke til ACiD',''].forEach((s,i)=>x.fillText(s,40,82+i*66));x.strokeStyle='#28305e';x.lineWidth=3;x.strokeRect(300,470,140,84);x.strokeRect(312,484,116,56)}),.105,.143,0,.0065,0,{to:nb,r:[-Math.PI/2,0,0],rough:.9});nb.scale.setScalar(.8);box(.107,.006,.146,white,0,.003,0,{to:nb});ao(-.27,DY+.0011,-.225,.13,.16,.4)}

 // ---------- hylle
 {const y=1.52,g=group(.52,y,ZB+.125);box(1.5,.024,.24,woodM,0,0,0,{to:g,rad:.004});for(const x of[-.6,.6])box(.02,.16,.2,chrome,x,-.09,-.01,{to:g,s:[.25,1,1]});ao(.52,y-.14,ZB+.005,1.7,.34,.55,{r:[0,0,0]});
  let x=-.73;const T=['TURBO PASCAL 7.0','ASSEMBLER','DOS 6','LEKSIKON A-F','LEKSIKON G-K','LEKSIKON L-R','LEKSIKON S-Å','PCBOARD SYSOP','C++','ATLAS'];T.forEach((s,i)=>{const w=rnd(.022,.042),h=i>2&&i<7?.225:rnd(.17,.23),d=rnd(.13,.17),c=i>2&&i<7?'#4a1620':['#1d3f7a','#c5a23a','#24594a','#b8b2a0','#7c2222'][i%5];box(w,h,d,mat(c,.62),x+w/2,h/2+.012,-.015,{to:g,rad:.003});face(canvas(400,64,q=>{q.fillStyle=c;q.fillRect(0,0,400,64);q.fillStyle=i%5===3?'#222':'#efe3b8';q.font='700 32px Georgia';q.fillText(s,24,43)}),h*.96,w*.86,x+w/2,h/2+.012,-.015+d/2+.0008,{to:g,r:[0,0,-Math.PI/2]});x+=w+.0015});
  // boomblaster
  const b=new THREE.Group();b.position.set(.04,.012,.0);g.add(b);box(.44,.17,.13,dark,0,.095,0,{to:b,rad:.02,seg:5});for(const s of[-.145,.145]){add(new THREE.CylinderGeometry(.062,.062,.006,40),mat(0x26262b,.8),s,.085,.066,{to:b,r:[Math.PI/2,0,0]});add(new THREE.TorusGeometry(.062,.004,10,40),chrome,s,.085,.068,{to:b});add(new THREE.SphereGeometry(.018,18,12),grey,s,.085,.068,{to:b,s:[1,1,.4]})}
  box(.125,.075,.006,black,0,.068,.065,{to:b,rad:.002});for(const s of[-.026,.026])cyl(.014,.014,.004,white,s,.068,.069,{to:b,r:[Math.PI/2,0,0],n:12});for(let i=0;i<6;i++)box(.017,.008,.012,chrome,-.05+i*.02,.117,.064,{to:b,rad:.002});face(canvas(300,50,q=>{q.fillStyle='#0c1a12';q.fillRect(0,0,300,50);q.fillStyle='#7dffb0';q.font='600 20px Arial';q.fillText('88  92  96  100  104  108',14,22);q.fillStyle='#ff5030';q.fillRect(172,26,3,20)}),.2,.02,0,.153,.0655,{to:b,em:.55});add(new THREE.TorusGeometry(.17,.008,10,40,Math.PI),grey,0,.165,-.02,{to:b,s:[1,.36,1]});cyl(.0018,.0018,.36,chrome,.15,.34,-.05,{to:b,r:[0,0,-.35]});
  // kassetter + CD-er
  for(let i=0;i<9;i++)box(.108,.0165,.068,mat([0x2b2d35,0xc9c4b4,0x7a2430,0x274a7c][i%4],.35),.36+rnd(-.004,.004),.0205+i*.017,.02,{to:g,r:[0,rnd(-.06,.06),0],rad:.002});
  for(let i=0;i<13;i++)box(.0102,.125,.142,mat(['#d8d6d0','#17181c','#8a2a36','#2a5a8e','#d2a63a','#386848'][rnd(6)|0],.3),.445+i*.0109,.075,.0,{to:g});
  // rubiks kube
  const q=new THREE.Group();q.position.set(.655,.041,.045);q.rotation.y=.6;g.add(q);const rc=[0xc41e3a,0xf2f2ee,0x0051ba,0xffd500,0x009e60,0xff5800];box(.056,.056,.056,black,0,0,0,{to:q,rad:.003});const sg=new RoundedBoxGeometry(.0168,.0168,.0012,2,.0005);for(let f=0;f<5;f++)for(let i=0;i<9;i++){const h=new THREE.Group();h.rotation.set(f===4?-Math.PI/2:0,f<4?f*Math.PI/2:0,0);q.add(h);add(sg,mat(rc[rnd(6)|0],.35),(i%3-1)*.0182,((i/3|0)-1)*.0182,.0283,{to:h,cast:false})}}

 // ---------- plakater
 buildOslo({group,add,box,cyl,ao,canvas,tex,mat,tube,chrome,W,ZB});
 // høyden er fast; bredden følger bildet som lastes
 const TL=new THREE.TextureLoader(),poster=(P,h,x,y,rz,name,o={})=>{const g=new THREE.PlaneGeometry(1,h,24,24),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)*2,v=q.getY(i)/h*2;q.setZ(i,.003+Math.pow(Math.max(0,Math.abs(u)*.5+Math.abs(v)*.5-.7),2)*.16+Math.sin(u*2+v*3+x)*.0012)}g.computeVertexNormals();
  const G=group(x,y,o.z??ZB,o.ry||0,name),m=new THREE.MeshPhysicalMaterial({color:0x8a8680,emissive:0,emissiveIntensity:.06,roughness:.5,clearcoat:.3,clearcoatRoughness:.35,side:THREE.DoubleSide}),e=add(g,m,0,0,.003,{to:G,r:[0,0,rz]}),pins=[[-1,1,0],[1,1,1],[-1,-1,2],[1,-1,3]].map(([a,b,k])=>{const p=add(new THREE.SphereGeometry(.0062,12,8),mat([0xd62a2a,0xe8c22e,0x2a6ad6,0x2aa05a][k],.35),0,b*(h/2-.014),.012,{to:G,s:[1,1,.7]});p.userData.a=a;return p});
  const fit=w=>{e.scale.x=w;for(const p of pins)p.position.x=p.userData.a*(w/2-.014)};fit(h*.67);
  const show=t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;m.map=m.emissiveMap=t;m.color.set(0xffffff);m.emissive.set(0xffffff);m.needsUpdate=true;fit(h*t.image.width/t.image.height);R.redraw?.()},gone=()=>{S.remove(G);pick.splice(pick.indexOf(G),1);R.redraw?.()};
  TL.load(P.egen,show,undefined,()=>P.reserve?TL.load(P.reserve,show,undefined,gone):gone());return G};
 poster(POSTERS.nas,.5,.62,1.215,-.012,'nas');poster(POSTERS.burton1,.47,.52,2.075,.014,'snowboard');poster(POSTERS.burton2,.64,1.5,1.9,-.02,'snowboard');poster(POSTERS.cindy,1.1,-W,1.47,.008,'cindy',{z:-.2,ry:Math.PI/2});poster(POSTERS.hyperstate,.84,W,1.56,-.01,'hyperstate',{z:.26,ry:-Math.PI/2});
 // ACiD-plakat, tegnet i tekstblokker
 {const c=canvas(640,900,(x,w,h)=>{x.fillStyle='#08080b';x.fillRect(0,0,w,h);const f=['.###...####..##..####..','##.##.##..##.....##..##.','##.##.##......##.##..##.','#####.##......##.##..##.','##.##.##..##..##.##..##.','##.##..####...##.####...'];const u=22,v=44,col=['#ffffff','#8afcfd','#55ffff','#00aaaa','#5555ff','#0000aa'];f.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='#')return;x.fillStyle='#003c44';x.fillRect(66+i*u+8,270+j*v+10,u,v);x.fillStyle=col[j];x.fillRect(66+i*u,270+j*v,u,v);if(j<5){x.fillStyle=col[j+1];for(let a=0;a<v;a+=4)for(let b=(a/4%2)*4;b<u;b+=8)if(a>v*.45)x.fillRect(66+i*u+b,270+j*v+a,4,4)}}));x.imageSmoothingEnabled=false;const t=dosText('ANSI  ASCII  MODULES','#55ffff');x.drawImage(t,(w-t.width*2.6)/2,620,t.width*2.6,42);const t2=dosText('░▒▓█████████████████▓▒░','#00aaaa');x.drawImage(t2,(w-t2.width*2.6)/2,180,t2.width*2.6,42);x.drawImage(t2,(w-t2.width*2.6)/2,740,t2.width*2.6,42)});
  const e=add(new THREE.PlaneGeometry(.46,.647),new THREE.MeshStandardMaterial({map:tex(c),roughness:.4,emissive:0xffffff,emissiveMap:tex(c),emissiveIntensity:.3}),W-.006,1.55,-.45,{r:[0,-Math.PI/2,.01]});e.userData.name='acid';pick.push(e)}

 // ---------- seng, stol, høyre side
 {const b=group(-1.5,0,.55);box(.92,.24,2.0,woodM,0,.2,0,{to:b,rad:.01});box(.88,.2,1.96,white,0,.4,0,{to:b,rad:.06,seg:5});box(.94,.62,.04,woodM,0,.4,-1.0,{to:b,rad:.01});
  const dt=tex(canvas(512,512,(x,w,h)=>{x.fillStyle='#1b2a5e';x.fillRect(0,0,w,h);const P=['#e0457b','#1fb5ad','#f0b93b','#7a4bc4'];for(let i=0;i<46;i++){x.save();x.translate(rnd(w),rnd(h));x.rotate(rnd(6.3));x.fillStyle=x.strokeStyle=P[i%4];x.lineWidth=7;const k=i%4;if(k===0){x.beginPath();x.moveTo(-34,0);for(let q=0;q<6;q++)x.lineTo(-24+q*12,q%2?12:-12);x.stroke()}else if(k===1){x.beginPath();x.arc(0,0,17,0,7);x.stroke()}else if(k===2){x.beginPath();x.moveTo(-18,15);x.lineTo(18,15);x.lineTo(0,-18);x.fill()}else for(let q=0;q<9;q++)x.fillRect((q%3)*12-16,(q/3|0)*12-16,6,6);x.restore()}}),{rep:[1.6,2.6]});
  const g=new THREE.PlaneGeometry(1.12,1.5,60,80);g.rotateX(-Math.PI/2);const q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),e=Math.max(0,Math.abs(x)-.42);q.setY(i,.05+.028*Math.sin(x*9+z*4)+.02*Math.sin(z*13-x*6)+.014*Math.sin(x*23+z*9)-e*e*22*(e<.14?1:1));if(e>0)q.setX(i,Math.sign(x)*(.42+e*.42))}g.computeVertexNormals();add(g,mat(0xffffff,.88,{map:dt,side:THREE.DoubleSide}),0,.51,.28,{to:b});add(new RoundedBoxGeometry(.6,.15,.38,6,.07),mat(0xffffff,.88,{map:dt}),0,.56,-.74,{to:b,r:[.16,.1,0]});ao(-1.5,.003,.55,1.4,2.5,.8)}
 {const c=group(-.52,0,.42,.75);const cm=mat(0x232a3d,.9);for(let i=0;i<5;i++){const a=i*Math.PI*.4;box(.29,.022,.04,black,Math.cos(a)*.15,.075,-Math.sin(a)*.15,{to:c,r:[0,a,0],rad:.008});add(new THREE.SphereGeometry(.026,14,10),black,Math.cos(a)*.28,.027,-Math.sin(a)*.28,{to:c})}cyl(.026,.026,.3,chrome,0,.23,0,{to:c});add(new RoundedBoxGeometry(.46,.075,.44,6,.034),cm,0,.42,0,{to:c});add(new RoundedBoxGeometry(.4,.4,.06,6,.028),cm,0,.75,.21,{to:c,r:[.12,0,0]});box(.05,.3,.02,black,0,.52,.235,{to:c,r:[.1,0,0]});ao(-.52,.003,.42,.95,.95,.7)}
 {const r=group(1.66,0,.84,-1.45);box(.62,.62,.44,woodM,0,.31,0,{to:r,rad:.006});box(.56,.54,.02,dark,0,.32,.212,{to:r});box(.56,.02,.4,woodM,0,.32,.03,{to:r});for(let i=0;i<24;i++)box(.006,.21,.2,mat(['#c9c4b4','#8a2a36','#2a5a8e','#d2a63a','#386848','#1d1e24'][rnd(6)|0],.5),-.25+i*.0115,.165,.125,{to:r});
  // liten TV + konsoll
  const tv=new THREE.Group();tv.position.set(-.02,.62,-.02);r.add(tv);add(loft([{z:-.2,w:.24,h:.22,r:.03,y:.17},{z:-.04,w:.4,h:.34,r:.02,y:.185},{z:.15,w:.44,h:.37,r:.02,y:.19},{z:.165,w:.43,h:.36,r:.02,y:.19}],5),dark,0,0,0,{to:tv});add(new RoundedBoxGeometry(.32,.245,.02,6,.009),new THREE.MeshPhysicalMaterial({color:0x07090c,roughness:.06,clearcoat:1,envMapIntensity:1.3}),-.035,.205,.16,{to:tv});for(let i=0;i<2;i++)cyl(.013,.013,.012,grey,.17,.31-i*.045,.17,{to:tv,r:[Math.PI/2,0,0]});for(let i=0;i<8;i++)box(.045,.003,.002,black,.17,.12+i*.009,.1665,{to:tv,cast:false});
  box(.21,.045,.15,white,-.05,.405,.1,{to:tv,rad:.008});box(.09,.022,.02,mat(0x4d4a63,.5),-.05,.432,.09,{to:tv,rad:.003});ao(1.66,.003,.84,.85,1.0,.8)}
 buildDJ({R,group,add,box,cyl,face,ao,canvas,tex,mat,tube,M:{woodM,black,grey,chrome,dark}});
 // skateboard mot veggen
 {const g=group(1.13,0,-.9,0);g.rotation.set(-.12,.0,.07);const s=new THREE.Shape();s.absarc(0,.13,.1,Math.PI,0);s.absarc(0,.67,.1,0,Math.PI);const gt=tex(canvas(256,1024,(x,w,h)=>{x.fillStyle='#121216';x.fillRect(0,0,w,h);const a=x.createLinearGradient(0,0,0,h);a.addColorStop(0,'#ff3f7f');a.addColorStop(.5,'#ffb02e');a.addColorStop(1,'#1fc7bd');x.fillStyle=a;for(let i=0;i<7;i++){x.beginPath();x.moveTo(0,i*160);x.lineTo(256,i*160-120);x.lineTo(256,i*160-50);x.lineTo(0,i*160+70);x.fill()}}));gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(5,1.25);gt.offset.x=.5;add(new THREE.ExtrudeGeometry(s,{depth:.01,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,curveSegments:24}),mat(0xffffff,.45,{map:gt}),0,.02,0,{to:g});for(const y of[.2,.62]){box(.1,.03,.03,chrome,0,y+.02,.03,{to:g,rad:.006});for(const x of[-.075,.075])cyl(.026,.026,.032,mat(0xe9e2c8,.5),x,y+.02,.045,{to:g,r:[0,0,Math.PI/2]})}ao(1.13,.003,-.86,.36,.26,.7)}

 // ---------- lys
 const amb=new THREE.HemisphereLight(0x6b78a8,0x4a3a30,.5);S.add(amb);
 const moon=new THREE.SpotLight(0x6f94ff,26,8,.42,.35,1.6);moon.position.set(-2.35,3.25,-3.0);moon.target.position.set(-.62,.5,.55);moon.castShadow=true;moon.shadow.mapSize.setScalar(mobile?1024:2048);moon.shadow.bias=-.0005;moon.shadow.radius=4;moon.shadow.camera.near=.8;S.add(moon,moon.target);
 const ceil=new THREE.PointLight(0xffd9ae,1.75,5,1.6);ceil.position.set(.75,2.05,.35);S.add(ceil);
 const wl=new THREE.PointLight(0x5a7dff,.42,2.8,1.8);wl.position.set(-1.2,1.5,ZB+.35);S.add(wl);
 const crt=R.crt=new THREE.SpotLight(0x88aaff,1.6,3.4,1.25,.9,1.6);crt.position.set(0,.02,.135);crt.target.position.set(0,-.12,1);R.head.add(crt,crt.target);crt.castShadow=true;crt.shadow.mapSize.setScalar(1024);crt.shadow.bias=-.001;crt.shadow.normalBias=.01;crt.shadow.radius=6;crt.shadow.camera.near=.03;
 const crt2=R.crt2=new THREE.PointLight(0x88aaff,.12,1.5,1.7);crt2.position.set(0,.0,.3);R.head.add(crt2);
 R.lights=[R.lamp,moon,crt];

 // ---------- støv i lufta
 {const n=mobile?110:260,p=new Float32Array(n*3),sd=new Float32Array(n);for(let i=0;i<n;i++){p.set([rnd(-1.1,1.2),rnd(.78,1.75),rnd(-.8,.7)],i*3);sd[i]=rnd()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('sd',new THREE.BufferAttribute(sd,1));
  const m=R.dust=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},px:{value:1},lamp:{value:1},crt:{value:new THREE.Color()}},vertexShader:`uniform float t,px,lamp;uniform vec3 crt;attribute float sd;varying vec3 c;void main(){vec3 p=position;float s=sd*60.;p+=vec3(sin(t*.09+s)*.1,sin(t*.07+s*1.7)*.09,cos(t*.08+s*.7)*.1);vec3 a=p-vec3(-.45,1.05,-.6),b=p-vec3(-.02,1.1,-.35);c=lamp*vec3(1.,.66,.36)*exp(-dot(a,a)*7.)*.9+crt*exp(-dot(b,b)*8.)*.8;c*=.5+.5*sin(t*(.4+sd)+s);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(2.2+sd*3.4)/-v.z;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.0,d)*.55,1.);}`});
  const e=new THREE.Points(g,m);e.frustumCulled=false;S.add(e);anim.push(t=>m.uniforms.t.value=t)}
 // nullnormaler gir NaN i lyssettingen
 S.traverse(o=>{const n=o.geometry?.attributes.normal;if(!n||n.ok)return;n.ok=1;const a=n.array;for(let i=0;i<a.length;i+=3)if(!(a[i]*a[i]+a[i+1]*a[i+1]+a[i+2]*a[i+2]>.2)){a[i]=0;a[i+1]=1;a[i+2]=0}});
 return R}

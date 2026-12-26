import * as THREE from 'three';
import {EffectComposer} from '../vendor/addons/postprocessing/EffectComposer.js';
import {RenderPass} from '../vendor/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from '../vendor/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from '../vendor/addons/postprocessing/OutputPass.js';
import {ShaderPass} from '../vendor/addons/postprocessing/ShaderPass.js';
import {Term} from './term.js';import {BBS} from './bbs.js';import {Audio,SONGS} from './audio.js';import {buildRoom} from './room.js';import {lang,t,setLang} from './lang.js';

const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,mobile=matchMedia('(pointer: coarse)').matches;
const term=new Term(),audio=new Audio(),leds={};
const ui={hints(h){$('#keys').replaceChildren(...h.map(([t,k])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{b.blur();audio.click();term.press(k)};return b}))},led(n,v){leds[n]=v}};
const bbs=new BBS(term,audio,ui);

/* ===== Tekstene til tingene i rommet: rediger fritt ===== */
const THINGS={
 modem:{en:["14.4k modem", "14,400 bits per second. An ansi rolled in within seconds, a 300 kB song took about three minutes. On node 2, my parents' line, one lifted receiver was enough to kill the connection."],t:'14.4k-modem',p:'14 400 bit i sekundet. Én ansi rullet inn på noen sekunder, en låt på 300 kB tok rundt tre minutter. På node 2, linja til mutter og fatter, var forbindelsen borte om noen løftet av røret.',at:[.43,.92,-.16],to:[.4,.765,-.55],act:()=>audio.dial('22259784')},
 pc:{en:["486 DX2", "It was on around the clock. This was the board: when somebody called, this is what answered."],t:'486 DX2',p:'Maskinen sto på døgnet rundt. Den var basen: når noen ringte, var det denne som svarte.',at:[.1,.98,-.02],to:[.03,.82,-.5],act:()=>audio.disk(14)},
 tastatur:{en:["The keyboard", "F1 to F10 were the brush: ░ ▒ ▓ █ ▄ ▀ ▌ ▐. A picture was drawn one character at a time."],t:'Tastaturet',p:'F1 til F10 var penselen: ░ ▒ ▓ █ ▄ ▀ ▌ ▐. Et bilde ble tegnet ett tegn om gangen.',at:[-.05,1.12,.0],to:[-.03,.75,-.32],act:()=>{for(let i=0;i<7;i++)setTimeout(()=>audio.click(),i*95)}},
 disketter:{en:["Floppies", "1.44 MB each. Packs from the groups, modules and ansis, carried by hand when the phone line was too slow. And one with Leisure Suit Larry."],t:'Disketter',p:'1,44 MB hver. Pakker fra gruppene, moduler og ansier, flyttet for hånd når telefonlinja var for treg. Og én med Leisure Suit Larry.',at:[-.44,1.06,.0],to:[-.5,.77,-.41]},
 telefon:{en:["The phone", "My parents' line, and often node 2 on the board. Call for a chat and you could get a modem in your ear."],t:'Telefonen',p:'Linja til mutter og fatter, og ofte node 2 på basen. Ringte noen for å prate, kunne de få et modem i øret.',at:[.66,.98,.0],to:[.72,.77,-.43],act:()=>{for(let i=0;i<2;i++)setTimeout(()=>{for(let k=0;k<14;k++)setTimeout(()=>audio.beep(k%2?1320:1060,.045),k*50)},i*1100)}},
 tbane:{en:["The metro map", "The Oslo metro as it ended in 1996. Skullerud was the last stop; Mortensrud opened the year after."],t:'T-banekartet',p:'T-banen i Oslo slik den endte i 1996. Skullerud var siste stopp, Mortensrud åpnet året etter.',at:[-.2,1.92,.02],to:[-.285,2.03,-1]},
 graffiti:{en:["Graffiti", "Trains, walls and black books. Letters were the point here too."],t:'Graffiti',p:'Tog, vegger og skissebøker. Også her handlet det om bokstavene.',at:[.13,1.95,.02],to:[.105,2.04,-1]},
 flyere:{en:["Flyers", "Jungle, trance, ambient and hip hop. The night was advertised on paper, and the paper ended up on the wall."],t:'Flyere',p:'Jungle, trance, ambient og hiphop. Kvelden ble annonsert på papir, og papiret havnet på veggen.',at:[.96,1.95,.08],to:[1.0,2.02,-1]},
 smiley:{en:["The smiley", "Acid house brought it, rave kept it."],t:'Smileyen',p:'Acid house tok den med seg, raven beholdt den.',at:[.45,1.55,.85],to:[2,1.6,.95]},
 skjerf:{en:["USA 94", "Norway’s first World Cup since 1938. They beat Mexico 1–0, finished level on points with all three others in the group, and went home."],t:'VM i USA 94',p:'Norges første VM siden 1938. 1–0 over Mexico, poenglikt med alle de tre andre i gruppa, og så hjem.',at:[-.1,1.62,.75],to:[-2,1.68,.93]},
 basket:{en:["Streetball", "NBA on TV, a hoop on the bedroom wall and a ball on the floor."],t:'Streetball',p:'NBA på TV, kurv på gutterommet og ball på gulvet.',at:[1.12,1.45,.0],to:[1.37,1.24,-1],act:()=>[0,430,760,1000,1170].forEach((d,i)=>setTimeout(()=>audio.thunk(),d))},
 nas:{en:["Illmatic", "Nas, 1994. It went well with long nights at the screen."],t:'Illmatic',p:'Nas, 1994. Den gikk godt sammen med lange kvelder foran skjermen.',at:[.56,1.32,.2],to:[.62,1.21,-1]},
 cindy:{en:["The big poster", "Cindy Crawford, from an H&M campaign in the nineties. It hung in my room too."],t:'Den store plakaten',p:'Cindy Crawford, fra en H&M-kampanje på nittitallet. Den hang på rommet mitt også.',at:[.5,1.52,.1],to:[-2,1.5,-.2]},
 hyperstate:{en:["Hyperstate", "Oslo Spektrum, the night before 1 May 1995. The Prodigy, Chemical Bros. and Drum Club on the same poster."],t:'Hyperstate',p:'Oslo Spektrum, natt til 1. mai 1995. The Prodigy, Chemical Bros. og Drum Club på samme plakat.',at:[.02,1.55,.12],to:[2,1.57,.26]},
 regning:{en:["The phone bill", "Long distance to boards in the US. One bill in the nineties was indecently high, and my parents were the ones who got it."],t:'Telefonregningen',p:'Utenlandssamtaler til baser i USA. Én regning på nittitallet ble uanstendig høy, og det var mutter og fatter som fikk den.',at:[.87,1.12,-.2],to:[.925,.745,-.5]},
 snowboard:{en:["Snowboarding", "In the mid-nineties the board was almost as important as the modem."],t:'Snowboard',p:'Midt på nittitallet var brettet nesten like viktig som modemet.',at:[.98,1.86,.95],to:[1.05,1.98,-1]},
 acid:{en:["ACiD", "The ANSI group founded in 1990. Its music came out as pHluid, and that is where “eternal” sits, signed Rexazy.ACiD."],t:'ACiD',p:'ANSI-gruppa startet i 1990. Musikken deres kom ut som pHluid, og der ligger «eternal», signert Rexazy.ACiD.',at:[.95,1.5,-.35],to:[2,1.52,-.45]},
 platespillere:{en:["The turntables", "Two Technics SL-1210s and a mixer. “eternal” is on the left, “acid people” on the right. Drag the crossfader to mix, or press a record to switch."],t:'Platespillerne',p:'To Technics SL-1210 og en mikser. «eternal» ligger til venstre, «acid people» til høyre. Dra i crossfaderen for å mikse, eller trykk på en plate for å bytte.',at:[.92,1.5,-.27],to:[1.76,.84,-.3],act:()=>{audio.playing||audio.play();audio.decks.forEach(d=>d.load())}},
 kube:{en:['Rubik’s Cube','Drag a square to twist it. Drag beside the cube to turn it around. Can you solve it without cheating?'],t:'Rubiks kube',p:'Dra i en rute for å vri. Dra ved siden av for å snu kuben. Klarer du den uten å jukse?',at:[1.03,1.76,-.13],to:[1.1,1.68,-.42],btns:[['Bland','Shuffle',()=>{won=0;R.cube.shuffle();card('kube')}],['Løs den','Solve it',()=>R.cube.solve()]]},
 tv:{get en(){return['The TV',R?.tv?.on?['“Sunset Rescue”. Everybody runs in slow motion, and somehow they always make it.','“My Uncle From Space”. He moved in for a weekend. That was three seasons ago.'][R.tv.ch]:'Press to switch it on.']},t:'TV-en',get p(){return R?.tv?.on?['«Sunset Rescue». Alle løper i sakte film, og rekker det likevel hver gang.','«My Uncle From Space». Han skulle bare bli en helg. Det er tre sesonger siden.'][R.tv.ch]:'Trykk for å slå den på.'},at:[.8,.93,.888],to:[1.504,.835,.803],act:()=>{audio.click();R.tv.on&&focus==='tv'?R.tv.zap():R.tv.power(true)},btns:[['Bytt kanal','Change channel',()=>{audio.click();R.tv.on?R.tv.zap():R.tv.power(true);card('tv')}],['Av / på','On / off',()=>{audio.click();R.tv.power(!R.tv.on);card('tv')}]]},
 vindu:{en:["Winter night", "Calls were cheapest at night. Most people rang after dark."],t:'Vinterkveld',p:'Nattlinja var billigst. De fleste ringte etter at det var blitt mørkt.',at:[-.95,1.5,.12],to:[-1.24,1.48,-1.3]},
 lavalampe:{en:["The lava lamp", "Needed an hour to wake up. So did the board, if the power went."],t:'Lavalampa',p:'Trengte en time på å våkne. Det gjorde basen også, om strømmen gikk.',at:[.86,.99,-.25],to:[.97,.92,-.8]},
 lampe:{en:["The desk lamp", "Press to switch it on and off. The screen looks best in the dark."],t:'Skrivebordslampa',p:'Trykk for å slå den av og på. Skjermen er finest i mørket.',act:()=>{lamp=!lamp;audio.click()}},
 'høyttaler':{en:["The speakers", ""],t:'Høyttalerne',act:()=>{audio.playing?audio.stop():audio.play()}}
};

function labels(){document.documentElement.lang=t('nb','en');const S={'#lede':t('Gutterommet, 1996. Herfra gikk det en BBS, noen ansier og et par låter ut i verden.','My bedroom, 1996. A BBS, some ansis and a couple of songs went out into the world from here.'),'#sit':t('Sett deg ved maskinen','Sit down at the machine'),'#music':audio.playing?t('Stopp musikken','Stop the music'):t(`Spill «${SONGS[audio.idx].title}»`,`Play “${SONGS[audio.idx].title}”`),'#mute':audio.muted?t('Lyd av','Sound off'):t('Lyd på','Sound on'),'#back':t('Reis deg','Stand up'),'#close':t('Tilbake','Back'),'#lang':t('English','Norsk'),'#wait':t('Tenner lampa …','Switching on the lamp …')};for(const k in S){const e=$(k);if(e)e.textContent=S[k]}$('#lang').lang=t('en','nb');$('#music').setAttribute('aria-pressed',audio.playing);$('#mute').setAttribute('aria-pressed',!audio.muted);$('#gl').setAttribute('aria-label',t('Et mørkt gutterom i 1996 med en lysende dataskjerm på pulten','A dark teenage bedroom in 1996 with a glowing computer screen on the desk'));$('#keys').setAttribute('aria-label',t('Taster','Keys'))}
labels();$('#lang').onclick=e=>{setLang(t('en','no'));labels();if(!$('#card').hidden&&shown)card(shown);if(DEBUG.sat||document.body.classList.contains('flat'))bbs.session(true);e.currentTarget.blur()};

let lamp=true,mode='room',R,renderer,scene,camera,comp,bloom,film;
const DEBUG=window.dm={term,audio,bbs};

function flat(){document.body.classList.add('flat','at-screen');$('#load').remove();$('#stage').append(term.canvas);const f=t=>{const d=Math.min(.1,(t-(f.l||t))/1e3);f.l=t;term.tick(d);audio.tick(d);term.render();requestAnimationFrame(f)};requestAnimationFrame(f);mode='screen';bbs.session()}

function init(){
 try{renderer=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:false,powerPreference:'high-performance'})}catch{flat();return}
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x030408);camera=new THREE.PerspectiveCamera(40,1,.02,20);
 // refleksjonsmiljø: et mørkt rom med varm lampe, blått vindu og skjerm
 {const e=new THREE.Scene(),b=(c,i,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=new THREE.Color(0x05060a);b(0xffa050,9,.8,.5,-2,2.2,1);b(0x5d86ff,3.5,1.6,1.6,-3,1,-2);b(0x5d86ff,1.1,3,1.4,3,1.5,3);b(0xff5060,1.5,.5,1,3,.2,-1);b(0x6b3f1c,.5,8,4,0,-3,0);const g=new THREE.PMREMGenerator(renderer);scene.environment=g.fromScene(e,.03).texture;scene.environmentIntensity=.42}
 R=buildRoom(term,{mobile});scene.add(R.group);
 comp=new EffectComposer(renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:mobile?2:4}));comp.addPass(new RenderPass(scene,camera));bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.5,.75,.82);{const h=bloom.materialHighPassFilter;h.fragmentShader=h.fragmentShader.replace(/vec4 texel = texture2D\( tDiffuse, vUv \);/,'vec4 texel = texture2D( tDiffuse, vUv ); if(!(texel.r>=0.&&texel.g>=0.&&texel.b>=0.&&texel.r+texel.g+texel.b<1e4)) texel=vec4(0.,0.,0.,1.); texel.rgb=min(texel.rgb,vec3(12.));');if(!h.fragmentShader.includes('1e4'))console.warn('bloom-vern mangler')}comp.addPass(bloom);comp.addPass(new OutputPass());
 film=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t,k;varying vec2 u;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){vec2 q=u-.5;float r=dot(q,q);vec2 o=q*r*.006*k;vec3 c=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);c*=1.-smoothstep(.12,.72,r)*.75*k;float g=h(gl_FragCoord.xy+fract(t)*91.)-.5;c+=g*(.042-.024*dot(c,vec3(.333)))*(.35+.65*k);gl_FragColor=vec4(c,1.);}`});comp.addPass(film);
 size();addEventListener('resize',size);events();
 if(R.tv)R.tv.onshow=ch=>audio.tv(ch);
 if(R.cube){R.cube.onturn=()=>{audio.click();if(won){won=0;if(focus==='kube')card('kube')}};R.cube.onsolve=n=>{won=n;card('kube');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>audio.beep(f,.12),i*110))}}
 bbs.attract();audio.onDisk=k=>hd=k*.05;audio.onplay=labels;
 renderer.shadowMap.needsUpdate=true;requestAnimationFrame(()=>{frame(performance.now());setTimeout(()=>{$('#load').classList.add('gone');document.body.classList.add('ready');setTimeout(()=>$('#load').remove(),1200)},250)})}

let ratio=Math.min(devicePixelRatio||1,2),hd=0;
function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);comp.setPixelRatio(ratio);comp.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();const px=h*ratio/900;R.snow.uniforms.px.value=px*2.1;R.dust.uniforms.px.value=px*2.6;if(!tw)snap()}

// ---------- kamera
const cur={p:new THREE.Vector3(),l:new THREE.Vector3(),f:40},from={p:new THREE.Vector3(),l:new THREE.Vector3(),f:40};let tw=null,focus=null,yaw=0,pit=0,yT=0,pT=0,zoom=0,mx=0,my=0;
function goal(){const a=innerWidth/innerHeight;
 if(mode==='screen'){R.tube.updateWorldMatrix(true,false);const[w,h,oy]=R.tubeSize,c=new THREE.Vector3(0,oy,.112).applyMatrix4(R.tube.matrixWorld),n=new THREE.Vector3(0,0,1).transformDirection(R.tube.matrixWorld),f=a<.8?46:34,t=Math.tan(f*Math.PI/360),bar=(document.querySelector('#keys').offsetHeight+34)/innerHeight,vh=Math.max(.45,1-bar);const d=Math.max(h/2/t/(vh*.965),w/2/(t*a*.965));const up=new THREE.Vector3(0,1,0).transformDirection(R.tube.matrixWorld),sh=a<.8?-.12*d*t:-(1-vh)*d*t*.86;const l=c.clone().addScaledVector(up,sh);return{p:l.clone().addScaledVector(n,d),l,f}}
 if(focus&&THINGS[focus]?.at){const v=THINGS[focus],p=new THREE.Vector3(...v.at),l=new THREE.Vector3(...v.to);if(a<.8)p.sub(l).multiplyScalar(1.45).add(l);l.y-=p.distanceTo(l)*.13;return{p,l,f:38}}
 return a<.8?{p:new THREE.Vector3(.22,1.42,2.15),l:new THREE.Vector3(.02,1.13,-.8),f:50}:{p:new THREE.Vector3(.5,1.4,1.76),l:new THREE.Vector3(.03,1.25,-.8),f:a<1.3?53:49}}
function snap(){const g=goal();cur.p.copy(g.p);cur.l.copy(g.l);cur.f=g.f}
function fly(s=1.7){from.p.copy(cur.p);from.l.copy(cur.l);from.f=cur.f;tw={k:0,s:calm?.01:s,g:goal()};yT=pT=0;zoom=0}
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;

function sit(){if(mode==='screen')return;mode='screen';card();audio.init();document.body.classList.add('at-screen');audio.near_(1);if(!DEBUG.sat){DEBUG.sat=1;power();bbs.session()}fly(2)}
function stand(){focus=null;mode='room';card();document.body.classList.remove('at-screen');audio.near_(0);fly(1.6)}
let on=1;function power(){on=0;audio.thunk()}
let won=0,shown=null;function card(n){const c=$('#card'),v=THINGS[n];if(!v?.p){c.hidden=true;return}$('#ct').textContent=t(v.t,v.en[0]);$('#cp').textContent=n==='kube'&&won?t(`Løst på ${won} ${won===1?'vridning':'vridninger'}. Uten å ta av klistremerkene!`,`Solved in ${won} ${won===1?'turn':'turns'}. No stickers were peeled!`):t(v.p,v.en[1]);$('#extra').replaceChildren(...(v.btns||[]).map(([a,b,f])=>{const e=document.createElement('button');e.textContent=t(a,b);e.onclick=()=>{e.blur();f()};return e}));shown=n;c.hidden=false}
function use(n){$('#tip').hidden=true;audio.init();if(n==='skjerm')return sit();const v=THINGS[n];if(!v)return;v.act?.();if(v.at){focus=n;fly(1.4)}card(n)}
DEBUG.use=use;Object.defineProperty(DEBUG,'cube',{get:()=>R.cube});Object.defineProperty(DEBUG,'tv',{get:()=>R.tv});DEBUG.sit=sit;DEBUG.stand=stand;

function events(){const el=$('#gl'),ray=new THREE.Raycaster(),m=new THREE.Vector2();let d=null,moved=0,hov=null;
 const hit=e=>{m.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m,camera);const h=ray.intersectObjects(R.pick,true)[0];let o=h?.object;while(o&&!o.userData.name)o=o.parent;return o?.userData.name};
 // mikseren: dra crossfaderen, eller trykk på en plate
 const DJ='platespillere',pl=new THREE.Plane(),q=new THREE.Vector3(),n0=new THREE.Vector3(),aim=e=>{m.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m,camera);const F=R.fader;F.m.updateWorldMatrix(true,false);pl.setFromNormalAndCoplanarPoint(n0.set(0,1,0),q.set(0,F.y,0).applyMatrix4(F.m.matrixWorld));return ray.ray.intersectPlane(pl,q)&&F.m.worldToLocal(q)},
  onFader=e=>{if(mode!=='room'||focus!==DJ||tw)return false;const p=aim(e);return!!p&&Math.abs(p.x)<.095&&Math.abs(p.z-R.fader.z)<.034},slide=e=>{const p=aim(e);if(p)audio.fade(p.x/R.fader.w/2+.5)};let fading=false;
 // kuben: dra i en rute for å vri laget, ved siden av for å snu hele kuben
 let kd=null;const rayAt=e=>{m.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m,camera);return ray.ray};
 el.addEventListener('pointerdown',e=>{if(focus==='kube'&&mode==='room'&&!tw){if(kd)return;kd={id:e.pointerId,x:e.clientX,y:e.clientY,mv:0,on:R.cube.grab(rayAt(e))};el.setPointerCapture(e.pointerId);return}if(onFader(e)){fading=true;el.setPointerCapture(e.pointerId);audio.init();slide(e);return}d=[e.clientX,e.clientY,yT,pT];moved=0;el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointermove',e=>{if(kd){if(e.pointerId!==kd.id)return;const dx=e.clientX-kd.x,dy=e.clientY-kd.y;kd.mv+=Math.hypot(dx,dy);kd.x=e.clientX;kd.y=e.clientY;if(kd.on)R.cube.drag(rayAt(e));else if(kd.mv>4)R.cube.spin(dx,dy,camera);return}if(fading){slide(e);return}mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;if(d){const dx=e.clientX-d[0],dy=e.clientY-d[1];moved=Math.max(moved,Math.hypot(dx,dy));if(mode==='room'){yT=THREE.MathUtils.clamp(d[2]+dx*.0022,-.62,.62);pT=THREE.MathUtils.clamp(d[3]+dy*.0016,-.2,.28)}return}
  if(e.pointerType==='mouse'&&onFader(e)){$('#tip').hidden=true;hov=null;el.style.cursor='ew-resize';return}
  if(focus==='kube'&&mode==='room'&&e.pointerType==='mouse'&&hit(e)==='kube'){$('#tip').hidden=true;hov=null;el.style.cursor='grab';return}
  if(mode==='room'&&e.pointerType==='mouse'){const n=hit(e);if(n!==hov){hov=n;el.style.cursor=n?'pointer':'grab'}const tip=$('#tip');if(n){tip.textContent=n==='skjerm'?t('Sett deg ved maskinen','Sit down at the machine'):t(THINGS[n].t,THINGS[n].en[0]);tip.style.transform=`translate(${Math.min(e.clientX+16,innerWidth-190)}px,${e.clientY+18}px)`;tip.hidden=false}else tip.hidden=true}else{$('#tip').hidden=true;el.style.cursor=''}});
 el.addEventListener('pointerup',e=>{if(kd){if(e.pointerId!==kd.id)return;const k=kd;kd=null;R.cube.drop();if(k.mv>7||k.on)return;const n=hit(e);if(n==='kube')return;n?use(n):stand();return}if(fading){fading=false;return}const c=d&&moved<7;d=null;if(!c)return;if(mode==='screen'){audio.click();term.press('Enter');return}const n=hit(e);$('#tip').hidden=true;if(n===DJ&&focus===DJ){const p=aim(e);if(p&&Math.abs(p.x)>.16&&Math.abs(p.z)<.2){const i=p.x<0?0:1;audio.idx===i&&audio.playing?audio.stop():audio.play(i)}return}if(n)use(n);else if(focus)stand()});
 el.addEventListener('pointercancel',()=>{d=null;fading=false;kd=null;R.cube.drop()});
 el.addEventListener('wheel',e=>{e.preventDefault();if(mode==='screen'){if(Math.abs(e.deltaY)>4&&performance.now()-(d0||0)>70){d0=performance.now();term.keyw&&term.press(e.deltaY>0?'ArrowDown':'ArrowUp')}}else zoom=THREE.MathUtils.clamp(zoom+e.deltaY*-.0006,-.12,.5)},{passive:false});let d0=0;
 addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.key==='Tab')return;if(e.key==='Escape'){if(mode==='screen'||focus)stand();return}
  if(e.target.closest?.('button')&&(e.key==='Enter'||e.key===' '))return;
  if(mode!=='screen'){if(focus===DJ&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();audio.fade(audio.xf+(e.key==='ArrowLeft'?-.05:.05));return}if(e.key==='Enter')sit();return}if(e.key.length===1||/^(Enter|Backspace|Arrow|Page)/.test(e.key)){e.preventDefault();if(!e.repeat)audio.click();term.press(e.key)}});
 $('#sit').onclick=e=>{e.currentTarget.blur();sit()};$('#back').onclick=e=>{e.currentTarget.blur();stand()};$('#close').onclick=()=>stand();
 $('#music').onclick=e=>{e.currentTarget.blur();audio.init();audio.playing?audio.stop():audio.play()};
 $('#mute').onclick=e=>{const v=!audio.muted;audio.init();audio.mute(v);labels();e.currentTarget.blur()}}

// ---------- hovedløkke
const col=new THREE.Color(),tgt=new THREE.Color(),av=[0,0,0],tmp=new THREE.Vector3(),ax=new THREE.Vector3(),sph=new THREE.Spherical();let last=0,T=0,near=0,lampK=1,slow=0,frames=0,avT=0,lampS=true;
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1e3||.016,dt=Math.min(raw,.05);last=now;T+=dt;
 // tilpass oppløsningen til maskinen
 if(++frames>40&&raw<.25){slow+=raw-slow*.03;if(frames%90===0){const ms=slow*.03*1e3;const min=ms>27?.8:1.3;if(ms>21&&ratio>min){ratio=Math.max(min,ratio*.85);size();slow=0;frames=0}}}
 term.tick(Math.min(raw,.1));if(term.render())R.screenTex.needsUpdate=true;
 if((avT+=dt)>.08){avT=0;term.avg(av);tgt.setRGB(...av,THREE.SRGBColorSpace)}col.lerp(tgt,1-Math.exp(-dt*7));
 on=Math.min(1,on+dt*.75);const lum=Math.max(col.r,col.g,col.b,.001),fl=(.98+.02*Math.sin(T*61))*(on<1?on*on:1),pw=(.32+Math.pow(lum,.6)*2.1)*fl;
 tmp.set(col.r,col.g,col.b).divideScalar(lum);const cc=R.crt.color.setRGB(.25+.75*tmp.x,.28+.72*tmp.y,.36+.64*tmp.z);R.crt.intensity=pw*1.15;R.crt2.color.copy(cc);R.crt2.intensity=pw*.1;R.glow.material.color.copy(cc);R.glow.material.opacity=Math.min(.09,pw*.05)*(1-near);R.dust.uniforms.crt.value.copy(cc).multiplyScalar(pw*.5);
 near+=((mode==='screen'?1:0)-near)*(1-Math.exp(-dt*2.6));const su=R.screen.uniforms;su.t.value=calm?0:T;su.on.value=on;su.near.value=near;su.gain.value=1.0+.08*near;
 lampK+=((lamp?1:0)-lampK)*(1-Math.exp(-dt*14));R.lamp.intensity=3.4*lampK;R.lampFill.intensity=.2*lampK;R.bulb.material.emissiveIntensity=9*lampK;R.shade.material.emissiveIntensity=1.4*lampK;R.cone.material.uniforms.k.value=lampK;R.lampGlow.material.opacity=.32*lampK;R.dust.uniforms.lamp.value=lampK;
 const act=term.activity,bl=Math.sin(T*57)*Math.sin(T*23)>-.2;for(const n in R.leds){const L=R.leds[n];const v=n==='MR'||n==='TR'||n==='HS'?1:n==='RD'?(leds.CD&&act>.2&&bl?1:0):n==='SD'?(leds.CD&&act>.2&&!bl?1:0):n==='AA'?(leds.OH?0:1):leds[n]?1:0;L.m.emissiveIntensity=v*5.5;L.g.material.opacity=v*.6}
 hd=Math.max(0,hd-dt);R.hdLed.material.emissiveIntensity=(hd>0||act>.5)&&bl?4:.05;
 if(R.cube){R.cube.hold(focus==='kube'&&mode==='room');R.cube.tick(dt)}
 R.tv?.tick(dt);
 audio.tick(dt);R.xfade.position.x=(audio.xf-.5)*2*R.fader.w;const lv=audio.level();R.cones.forEach((c,i)=>c.scale.z=(i%2?.5:1)*(1+lv*.35*Math.sin(T*70)));
 R.decks.forEach((d,i)=>{const A=audio.decks[i],s=A.on,g=s&&A.song?A.pos().ord/A.song.order.length:0;d.v=(d.v||0)+((s?1:0)-(d.v||0))*(1-Math.exp(-dt*3));d.p.rotation.y-=dt*3.49*d.v;d.a=(d.a||0)+((s?-.523-.4*g:0)-(d.a||0))*(1-Math.exp(-dt*2.2));d.A.rotation.y=d.a});
 R.vu.forEach((e,i)=>{e.material.emissiveIntensity=i%10<Math.round(audio.m[i>9?1:0]*10)?.85:.05});
 for(const f of R.anim)f(calm?T*.25:T);
 // kamera
 if(tw){tw.k=Math.min(1,tw.k+dt/tw.s);const e=ease(tw.k);cur.p.lerpVectors(from.p,tw.g.p,e);cur.l.lerpVectors(from.l,tw.g.l,e);cur.f=from.f+(tw.g.f-from.f)*e;if(tw.k>=1)tw=null}
 else if(mode==='screen'){const g=goal();cur.p.lerp(g.p,.12);cur.l.lerp(g.l,.12);cur.f+=(g.f-cur.f)*.12}
 yaw+=(yT-yaw)*(1-Math.exp(-dt*6));pit+=(pT-pit)*(1-Math.exp(-dt*6));camera.position.copy(cur.p);
 const k=1-near,sw=calm?0:k*(focus?.35:1);tmp.copy(cur.l);tmp.x-=yaw*2.3*k;tmp.y+=pit*2*k;camera.position.x+=(Math.sin(T*.21)*.02+mx*.055)*sw+yaw*.5*k;camera.position.y+=(Math.sin(T*.29)*.011-my*.03)*sw;camera.position.lerp(tmp,Math.max(-.12,zoom)*k*.8);
 camera.lookAt(tmp);if(Math.abs(camera.fov-cur.f)>.01){camera.fov=cur.f;camera.updateProjectionMatrix()}
 bloom.strength=.42-.24*near;film.uniforms.t.value=T;film.uniforms.k.value=1-.65*near;
 comp.render()}
setTimeout(init,30);

// The Light. Plain JavaScript, no dependencies.
{
document.documentElement.classList.add('js');
// ---------- The series, in order. To reorder, remove or add a photo, edit this list.
// f: file number (img/ and video/), w/h: video size, x/y: where the light is (0-1), a: description for screen readers
const S=[
{f:'07',w:1080,h:1440,x:.336,y:.630,a:"A snowy plain with a lone pine"},
{f:'25',w:1080,h:1440,x:0.566,y:0.503,a:"A cliff, with a person standing in a gap at the top"},
{f:'19',w:1080,h:1440,x:.213,y:.579,a:"A snowy, forested hill"},
{f:'14',w:1080,h:1440,x:.354,y:.456,a:"A mountain ridge with the first snow"},
{f:'28',w:1080,h:1440,x:0.333,y:0.486,a:"A round hill above a stream covered in snow"},
{f:'22',w:1080,h:1440,x:.612,y:.580,a:"A deep mountain valley"},
{f:'17',w:1080,h:1440,x:.797,y:.654,a:"Autumn forest below a mountain and heavy clouds"},
{f:'02',w:1080,h:1440,x:.432,y:.544,a:"Snowy peaks above a forest with cabins"},
{f:'24',w:1080,h:1440,x:0.508,y:0.517,a:"A path towards a mountain lake"},
{f:'03',w:1440,h:1088,x:.472,y:.782,a:"Two snowy mountains with a dip between them"},
{f:'08',w:1440,h:1080,x:.800,y:.591,a:"Rounded snowy hills in drifting mist"},
{f:'12',w:1080,h:1440,x:.341,y:.450,a:"A steep granite spire"},
{f:'10',w:1080,h:1440,x:.582,y:.496,a:"A glacier under dark clouds"},
{f:'09',w:1440,h:1080,x:.606,y:.466,a:"A wide lake with layers of hazy mountains"},
{f:'32',w:1440,h:1080,x:0.467,y:0.487,a:"A dark lake below mountains with patches of snow"},
{f:'05',w:1080,h:1440,x:.582,y:.524,a:"A long lake between two mountainsides"},
{f:'27',w:1080,h:1440,x:0.534,y:0.434,a:"A river bend in autumn"},
{f:'06',w:1080,h:1440,x:.448,y:.418,a:"A lake in autumn, below dark mountains"},
{f:'33',w:1080,h:1440,x:0.497,y:0.442,a:"A dark lake with a lamp by a house"},
{f:'13',w:1080,h:1440,x:.177,y:.403,a:"A still forest lake that mirrors the sky"},
{f:'18',w:1080,h:1440,x:.599,y:.433,a:"Tall pines in front of a small bog lake"},
{f:'29',w:1080,h:1080,x:0.653,y:0.374,a:"An old house with spruces growing on the roof"},
{f:'20',w:1080,h:1440,x:.577,y:.613,a:"An old log cabin in deep snow"},
{f:'26',w:1080,h:1440,x:0.429,y:0.505,a:"A narrow gap between two rock faces"},
{f:'04',w:1080,h:1350,x:.596,y:.590,a:"Mossy rocks and a lake in thick fog"},
{f:'30',w:1080,h:1440,x:0.423,y:0.57,a:"A gravel road that disappears into fog"},
{f:'16',w:1080,h:1440,x:.512,y:.457,a:"A waterfall wrapped in mist"},
{f:'21',w:1080,h:1440,x:.513,y:.558,a:"A path across a misty field"},
{f:'31',w:1080,h:1440,x:0.462,y:0.536,a:"A small stone hut in fog"},
{f:'23',w:1440,h:1080,x:.610,y:.461,a:"A snowy ridge that disappears into fog"},
{f:'15',w:1080,h:1440,x:.491,y:.536,a:"A person on a summit, facing the horizon"},
{f:'01',w:1080,h:1440,x:.507,y:.578,end:true,a:"Snowy mountains at dusk. The light shoots up into the sky"}
];
const $=q=>document.querySelector(q),N=S.length,LOOP=12;
const track=$('#track'),stage=$('#stage'),light=$('#light'),glow=$('#glow'),intro=$('#intro'),snd=$('#snd'),bar=$('#bar');
const still=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
// The same uneven heartbeat as in the videos: a strong beat, then a weaker one, every six seconds.
const pulse=t=>[[1.3,.62,1],[4.2,.75,.72]].reduce((s,[c,w,a])=>{const d=((t-c+3)%6+6)%6-3;return s+a*Math.exp(-((d/(w*(d<0?.7:1.35)))**2))},0);

// ---------- Build
const STEP=1.35; // screens of scrolling per photo
track.style.height=`calc(100lvh + ${N*STEP*100}svh)`;
for(let i=0;i<=N;i++){const s=document.createElement('i');s.className='snap';s.id=i?'no-'+i:'start';s.style.top=i*STEP*100+'svh';track.append(s)}
S.forEach((s,i)=>{
  s.el=document.createElement('div');s.el.className='shot';$('#shots').append(s.el);
  const li=document.createElement('li');li.style.setProperty('--a',(s.w/s.h).toFixed(4));
  li.innerHTML=`<a href="#no-${i+1}"><img src="img/${s.f}-s.jpg" alt="${s.a}" loading="lazy"></a>`;
  li.firstChild.onclick=e=>{e.preventDefault();jump(i+1)};
  $('#sheet').append(li);
});

// ---------- Fit: fill the screen where that keeps the picture whole enough, otherwise let the edges go dark
let vw,vh,step;
function layout(){
  vw=stage.clientWidth;vh=stage.clientHeight;step=(track.offsetHeight-vh)/N;
  for(const s of S){
    const con=Math.min(vw/s.w,vh/s.h),cov=Math.max(vw/s.w,vh/s.h),k=Math.min(cov,con*(vw<vh?1.7:s.w<s.h?1.22:1.08));
    s.dw=s.w*k;s.dh=s.h*k;s.u=s.dw/s.w;
    const at=(v,d,f)=>d>v+1?clamp(v*(.5+(f-.5)*.5)-f*d,v-d,0):(v-d)/2;
    s.px=at(vw,s.dw,s.x);s.py=at(vh,s.dh,s.y);
    s.lx=s.px+s.x*s.dw;s.ly=s.py+s.y*s.dh;
    s.el.style.cssText=`width:${s.dw}px;height:${s.dh}px;transform:translate(${s.px}px,${s.py}px)`;
    s.el.classList.toggle('fx',s.dw<vw-2);s.el.classList.toggle('fy',s.dh<vh-2);s.vis=-1;
  }
}

// ---------- Only the photos next to you are loaded. The rest stay away.
function mount(s){
  if(s.on)return;s.on=true;
  const im=new Image();im.alt='';im.src=`img/${s.f}.jpg`;s.el.append(im);
  if(still.matches)return;
  const v=s.v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');
  v.preload='auto';v.loop=!s.end;v.src=`video/${s.f}.mp4`;v.onplaying=()=>v.classList.add('on');s.el.append(v);
}
function unmount(s){
  if(!s.on)return;s.on=false;
  if(s.v){s.v.pause();s.v.removeAttribute('src');s.v.load();s.v=null}
  s.el.replaceChildren();
}
function run(s,on){
  const v=s.v;if(!v)return;
  if(on&&v.paused&&!v.ended&&!s.ask){
    if(!s.end&&v.readyState>0&&Math.abs(v.currentTime-clock()%LOOP)>.3)v.currentTime=clock()%LOOP;
    s.ask=true;v.play().catch(()=>{}).finally(()=>{setTimeout(()=>s.ask=false,400)});
  }else if(!on&&!v.paused)v.pause();
}

// ---------- One clock for everything, so the light keeps its beat when it moves on
let t0=performance.now();
const clock=()=>(performance.now()-t0)/1000;

let pos=0,last=0,idle=0,born=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const target=clamp(scrollY/step,0,N),gap=target-pos;
  if(still.matches||Math.abs(gap)>2.2)pos=target;                       // long jumps cut straight there
  else pos+=clamp(gap*(1-Math.exp(-dt*5)),-dt*1.15,dt*1.15);              // short ones glide
  if(Math.abs(target-pos)<.0005)pos=target;
  const off=scrollY>track.offsetHeight-vh*.1;                             // past the last photo
  const i=Math.round(pos),d=Math.abs(pos-i),near=S[i-1];
  const see=i?1-ease((d-.14)/.26):0;

  S.forEach((s,k)=>{
    const a=Math.abs(k+1-pos),v=off?0:k+1===i?see:0;
    if(a<1.3&&!off)mount(s);else if(a>1.9||off)unmount(s);
    if(v!==s.vis){s.vis=v;s.el.style.opacity=v;s.el.style.visibility=v?'visible':'hidden'}
    if(s.end&&a>.6&&s.v&&s.v.currentTime>0){s.v.pause();s.v.currentTime=0;s.v.classList.remove('on')}
    run(s,s.end?v>.6||(v>0&&s.v&&s.v.currentTime>0):v>0);
  });

  // Follow the video exactly while one is playing
  const nv=near&&near.v;
  if(nv&&!nv.paused&&!near.end&&see>.5){const e=((nv.currentTime-clock())%LOOP+LOOP*1.5)%LOOP-LOOP/2;if(Math.abs(e)>.04)t0-=e*1000*.1}
  const lastPlay=near&&near.end&&nv&&nv.currentTime>0,gone=near&&near.end&&nv&&(nv.currentTime>8.6||nv.ended);
  const beat=still.matches?.5:pulse(lastPlay?Math.min(nv.currentTime,6.6):clock());

  // Where is it? At rest it sits exactly on the light in the photo. In between it crosses the dark.
  const home={lx:vw/2,ly:vh*.4,u:Math.min(1,vw/900+.35)};
  const lo=Math.floor(pos),A=lo?S[lo-1]:home,B=S[Math.min(lo,N-1)]||home,go=lo>=N?0:ease((pos-lo-.36)/.28);
  const arc=Math.sin(go*Math.PI)*-vh*.035;
  const x=mix(A.lx,B.lx,go),y=mix(A.ly,B.ly,go)+arc,u=mix(A.u,B.u,go);
  const live=nv&&nv.classList.contains('on'),born01=ease((now-born-700)/2600);
  let o=(1-see*(live?1:.55))*(.42+.55*beat)*born01;if(gone||(lastPlay&&see>.5))o=0;
  light.style.transform=`translate(${x}px,${y}px) scale(${u*(1+.1*beat)})`;light.style.opacity=o;
  glow.style.transform=`translate(${x}px,${y}px) scale(${Math.max(vw,vh)/1000})`;
  glow.style.opacity=(gone?0:(.3+.6*beat)*born01*(1-.45*see));

  // Words
  const it=clamp(1-pos*4);intro.style.opacity=it;intro.style.visibility=it?'visible':'hidden';
  bar.classList.toggle('quiet',off?scrollY>track.offsetHeight+vh*.25:pos>.6&&now-idle>2600);
  hum(off||gone?0:beat,lastPlay?nv.currentTime:0,pos-target,off);
}

// ---------- Moving around
function jump(n){const far=Math.abs(scrollY/step-n)>2.2;scrollTo({top:Math.round(n*step),behavior:far||still.matches?'instant':'smooth'})}
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,a')&&e.key===' ')return;
  const dir={ArrowDown:1,ArrowRight:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(!dir)return;
  const at=scrollY/step;if(at>N+.02||(dir>0&&at>N-.02))return;
  e.preventDefault();jump(clamp(Math.round(at)+dir,0,N));
});
for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,()=>idle=performance.now(),{passive:true});
$('#again').onclick=()=>{jump(0);born=performance.now()};
const fromHash=()=>{const m=/^#no-(\d+)$/.exec(location.hash);if(m&&+m[1]<=N)scrollTo({top:Math.round(m[1]*step),behavior:'instant'})};
addEventListener('hashchange',fromHash);

// ---------- Sound, off until asked for: a low hum that breathes with the light, and wind while you move
let ac=null;
function makeSound(){
  const c=new(window.AudioContext||window.webkitAudioContext)(),out=c.createGain();out.gain.value=0;out.connect(c.destination);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const hg=c.createGain();hg.gain.value=.1;lp.connect(hg).connect(out);
  const osc=[[55,.5],[82.6,.3],[110.4,.34],[164.6,.13]].map(([f,g])=>{const o=c.createOscillator(),a=c.createGain();o.type='triangle';o.frequency.value=f;a.gain.value=g;o.connect(a).connect(lp);o.start();return[o,f]});
  const len=c.sampleRate*4,buf=c.createBuffer(1,len,c.sampleRate),b=buf.getChannelData(0);let l=0;
  for(let i=0;i<len;i++){l=l*.97+(Math.random()*2-1)*.03;b[i]=l*7}
  for(let i=0;i<8000;i++){const k=i/8000;b[i]=b[i]*k+b[len-8000+i]*(1-k)}
  const w=c.createBufferSource();w.buffer=buf;w.loop=true;w.loopEnd=(len-8000)/c.sampleRate;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=340;bp.Q.value=.6;const wg=c.createGain();wg.gain.value=.03;
  w.connect(bp).connect(wg).connect(out);w.start();
  return{c,out,lp,hg,osc,bp,wg};
}
function hum(beat,t,move,off){
  if(!ac||!ac.wanted)return;const n=ac.c.currentTime,set=(p,v,k=.12)=>p.setTargetAtTime(v,n,k);
  const up=t>6?ease((t-6)/2.6):0,over=t>8.6;                             // the last video: it gathers, rises and is gone
  set(ac.hg.gain,over||off?0:.09+.26*beat+.22*up,over?.35:.12);set(ac.lp.frequency,220+260*beat+1500*up);
  ac.osc.forEach(([o,f])=>set(o.frequency,f*(1+up*1.6),.05));
  set(ac.wg.gain,off?.012:.035+Math.min(.11,Math.abs(move)*.3)+.12*up*(over?0:1),.35);set(ac.bp.frequency,320+Math.min(500,Math.abs(move)*900)+900*up*(over?0:1),.3);
}
snd.onclick=()=>{
  try{ac=ac||makeSound()}catch{return}
  ac.wanted=!ac.wanted;ac.c.resume();ac.out.gain.setTargetAtTime(ac.wanted?.8:0,ac.c.currentTime,.5);
  snd.setAttribute('aria-pressed',ac.wanted);
};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.c.suspend():ac.wanted&&ac.c.resume()});

// ---------- Film grain, so the dark parts don't show bands
{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),d=x.createImageData(160,160);
for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
x.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${c.toDataURL()})`}

// ---------- Go
layout();let ow=vw;
addEventListener('resize',()=>{const k=scrollY/step;layout();if(vw!==ow&&k<=N){ow=vw;scrollTo({top:k*step,behavior:'instant'})}});
fromHash();pos=clamp(scrollY/step,0,N);idle=performance.now();
requestAnimationFrame(frame);
}

// The Light. Plain JavaScript, no dependencies.
// A small film in photographs, cut to a piece of music: you follow a light from place to place, it comes closer, and then it leaves.
// Left alone it plays by itself. You can also pull the light, tap, swipe, use the wheel or the arrow keys, and the music follows.
{
// ---------- The film, in order.
// f: file number (img/ and video/), w/h: size, x/y: where the light is (0-1), a: description for screen readers
// c: the second in the music where the photo arrives, z: how far the camera drifts towards the light
// near: how close the light comes to you on its way here, end: the light leaves
const S=[
{f:'07',w:1080,h:1440,x:.336,y:.630,c:0.0,z:0.05,a:"A snowy plain with a lone pine"},
{f:'25',w:1080,h:1440,x:0.566,y:0.503,c:8.2,z:0.051,a:"A cliff, with a person standing in a gap at the top"},
{f:'19',w:1080,h:1440,x:.213,y:.579,c:16.3,z:0.053,a:"A snowy, forested hill"},
{f:'14',w:1080,h:1440,x:.354,y:.456,c:23.4,z:0.054,a:"A mountain ridge with the first snow"},
{f:'28',w:1080,h:1440,x:0.333,y:0.486,c:30.5,z:0.055,a:"A round hill above a stream covered in snow"},
{f:'22',w:1080,h:1440,x:.612,y:.580,c:37.6,z:0.057,a:"A deep mountain valley"},
{f:'17',w:1080,h:1440,x:.797,y:.654,c:44.7,z:0.058,a:"Autumn forest below a mountain and heavy clouds"},
{f:'02',w:1080,h:1440,x:.432,y:.544,c:51.7,z:0.059,a:"Snowy peaks above a forest with cabins"},
{f:'47',w:1080,h:1440,x:0.5886,y:0.4901,c:58.8,z:0.06,a:"The same lake with its island, frozen and white"},
{f:'24',w:1080,h:1440,x:0.508,y:0.517,c:65.9,z:0.063,a:"A path towards a mountain lake"},
{f:'03',w:1440,h:1088,x:.472,y:.782,c:70.6,z:0.064,a:"Two snowy mountains with a dip between them"},
{f:'08',w:1440,h:1080,x:.800,y:.591,c:75.4,z:0.066,near:0.15,a:"Rounded snowy hills in drifting mist"},
{f:'12',w:1080,h:1440,x:.341,y:.450,c:80.1,z:0.067,near:0.15,a:"A steep granite spire"},
{f:'10',w:1080,h:1440,x:.582,y:.496,c:84.9,z:0.068,near:0.16,a:"A glacier under dark clouds"},
{f:'36',w:1080,h:1440,x:0.6269,y:0.5461,c:89.6,z:0.07,near:0.18,a:"Dark spruces in front of distant hills"},
{f:'09',w:1440,h:1080,x:.606,y:.466,c:94.2,z:0.071,near:0.19,a:"A wide lake with layers of hazy mountains"},
{f:'32',w:1440,h:1080,x:0.467,y:0.487,c:98.9,z:0.072,near:0.2,a:"A dark lake below mountains with patches of snow"},
{f:'05',w:1080,h:1440,x:.582,y:.524,c:103.5,z:0.073,near:0.22,a:"A long lake between two mountainsides"},
{f:'40',w:1080,h:1440,x:0.334,y:0.5546,c:108.8,z:0.075,near:0.24,a:"A fjord seen between tall pines"},
{f:'27',w:1080,h:1440,x:0.534,y:0.434,c:114.1,z:0.076,near:0.26,a:"A river bend in autumn"},
{f:'06',w:1080,h:1440,x:0.4266,y:0.4613,c:119.4,z:0.077,near:0.28,a:"A lake in autumn, below dark mountains"},
{f:'33',w:1080,h:1440,x:0.497,y:0.442,c:125.0,z:0.079,near:0.3,a:"A dark lake with a lamp by a house"},
{f:'48',w:1080,h:1080,x:0.5098,y:0.2346,c:130.6,z:0.08,near:0.33,a:"Snow-covered forest disappearing into fog"},
{f:'13',w:1080,h:1440,x:.177,y:.403,c:136.2,z:0.081,near:0.35,a:"A still forest lake that mirrors the sky"},
{f:'18',w:1080,h:1440,x:.599,y:.433,c:141.9,z:0.083,near:0.38,a:"Tall pines in front of a small bog lake"},
{f:'29',w:1080,h:1080,x:0.653,y:0.374,c:147.5,z:0.085,near:0.43,a:"An old house with spruces growing on the roof"},
{f:'20',w:1080,h:1440,x:.577,y:.613,c:153.1,z:0.087,near:0.46,a:"An old log cabin in deep snow"},
{f:'34',w:1080,h:1440,x:0.6005,y:0.6037,c:158.1,z:0.088,near:0.49,a:"A frosty gravel road winding through spruce forest"},
{f:'39',w:1080,h:1440,x:0.1356,y:0.4306,c:163.2,z:0.09,near:0.55,a:"A young spruce in a misty clearing"},
{f:'45',w:1168,h:1080,x:0.523,y:0.4725,c:168.2,z:0.092,near:0.58,a:"Mossy ground between straight spruce trunks"},
{f:'44',w:1616,h:1080,x:0.5926,y:0.5576,c:172.3,z:0.093,near:0.61,a:"Tall spruces and a sunken path"},
{f:'46',w:1616,h:1080,x:0.493,y:0.4082,c:178.0,z:0.094,near:0.65,a:"A fallen log by a dark forest stream"},
{f:'49',w:1080,h:1080,x:0.4483,y:0.3397,c:183.7,z:0.096,near:0.68,a:"A stream under fallen trees at night"},
{f:'42',w:1552,h:1080,x:0.687,y:0.261,c:189.3,z:0.098,near:0.75,a:"The trunk of an old pine, mist among the trees behind it"},
{f:'26',w:1080,h:1440,x:0.429,y:0.505,c:195.0,z:0.1,near:0.79,a:"A narrow gap between two rock faces"},
{f:'04',w:1080,h:1350,x:.596,y:.590,c:200.7,z:0.101,near:0.83,a:"Mossy rocks and a lake in thick fog"},
{f:'16',w:1080,h:1440,x:0.5787,y:0.486,c:205.6,z:0.102,near:0.87,a:"A waterfall wrapped in mist"},
{f:'21',w:1080,h:1440,x:.513,y:.558,c:210.6,z:0.103,near:0.9,a:"A path across a misty field"},
{f:'31',w:1080,h:1440,x:0.5053,y:0.5278,c:215.5,z:0.105,near:0.94,a:"A small stone hut in fog"},
{f:'23',w:1440,h:1080,x:0.5588,y:0.4545,c:222.3,z:0.106,near:0.98,a:"A snowy ridge that disappears into fog"},
{f:'51',w:1080,h:1440,x:0.5278,y:0.6429,c:229.2,z:0.107,near:1.02,a:"An avenue of old trees in fog, with someone walking in it"},
{f:'15',w:1080,h:1440,x:.491,y:.536,c:236.3,z:0.109,near:1.07,a:"A person on a summit, facing the horizon"},
{f:'01',w:1080,h:1440,x:.507,y:.578,c:244.3,z:0.03,near:1.11,end:true,a:"Snowy mountains at dusk. The light shoots up into the sky"}
];
const N=S.length,E=N,LOOP=12,OVER=258.5,START=0;
const $=q=>document.querySelector(q);
const stage=$('#stage'),light=$('#light'),glow=$('#glow'),intro=$('#intro'),veil=$('#veil'),mist=$('#mist'),credits=$('#credits'),snd=$('#snd'),bar=$('#bar'),after=$('#after'),hold=$('#hold'),say=$('#say');
const still=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
// The same uneven heartbeat as in the videos: a strong beat, then a weaker one, every six seconds.
const pulse=t=>[[1.3,.62,1],[4.2,.75,.72]].reduce((s,[c,w,a])=>{const d=((t-c+3)%6+6)%6-3;return s+a*Math.exp(-((d/(w*(d<0?.7:1.35)))**2))},0);

// ---------- Build
S.forEach((s,i)=>{
  s.el=document.createElement('div');s.el.className='shot';
  s.cam=document.createElement('div');s.cam.className='cam';s.cam.style.transformOrigin=`${s.x*100}% ${s.y*100}%`;
  s.el.append(s.cam);$('#shots').append(s.el);s.age=0;s.scale=1;
  const li=document.createElement('li');li.style.setProperty('--a',(s.w/s.h).toFixed(4));
  li.innerHTML=`<a href="#no-${i+1}"><img src="img/${s.f}-s.jpg?v=17" alt="${s.a}" loading="lazy"></a>`;
  li.firstChild.onclick=e=>{e.preventDefault();sheet(false);roll(false);wake();go(i+1)};
  $('#sheet').append(li);
});

// ---------- Fit: fill the screen where that keeps the picture whole enough, otherwise let the edges go dark
let vw,vh;
const place=(s,x,y,k)=>s.el.style.transform=`translate(${(x-s.mx).toFixed(2)}px,${(y-s.my).toFixed(2)}px) scale(${k.toFixed(4)})`;
function layout(){
  vw=stage.clientWidth;vh=stage.clientHeight;
  for(const s of S){
    const con=Math.min(vw/s.w,vh/s.h),cov=Math.max(vw/s.w,vh/s.h),k=vw<vh*.7?cov:Math.min(cov,con*(vw<vh?1.7:s.w<s.h?1.22:1.08)); // on a phone held upright, always the whole screen
    s.dw=Math.ceil(s.w*k);s.dh=Math.ceil(s.h*k);s.u=s.dw/s.w; // whole pixels, or a hairline shows at the edges
    const put=(v,d,f)=>d>v+1?clamp(v*(.5+(f-.5)*.5)-f*d,v-d,0):(v-d)/2;
    s.px=Math.round(put(vw,s.dw,s.x));s.py=Math.round(put(vh,s.dh,s.y));
    s.lx=s.px+s.x*s.dw;s.ly=s.py+s.y*s.dh;
    s.mx=s.dw<vw-2?Math.ceil(s.dw*.16):0;s.my=s.dh<vh-2?Math.ceil(s.dh*.16):0;
    s.el.style.cssText=`width:${s.dw+2*s.mx}px;height:${s.dh+2*s.my}px;transform-origin:${s.mx+s.x*s.dw}px ${s.my+s.y*s.dh}px;--mx:${s.mx}px;--my:${s.my}px;--w:${s.dw}px;--h:${s.dh}px`;place(s,s.px,s.py,1);
    s.el.classList.toggle('fx',s.mx>0);s.el.classList.toggle('fy',s.my>0);s.vis=-1;
  }
  const k=Math.sqrt(15000/(vw*vh));mw=Math.max(8,Math.round(vw*k));mh=Math.max(8,Math.round(vh*k));mist.width=mw;mist.height=mh;mg=mist.getContext('2d');mi=mg.createImageData(mw,mh);
}

// ---------- The mist, behind the title and the credits. Drawn small and stretched, lit by the light like the haze in the videos.
let mw,mh,mg,mi;
const NS=256,noise=(()=>{
  const out=new Float32Array(NS*NS);let sum=0;
  for(const[n,a]of[[4,1],[8,.6],[16,.34],[32,.17]]){
    const g=Float32Array.from({length:n*n},()=>Math.random()*2-1),c=NS/n;sum+=a;
    for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){
      const X=x/c,Y=y/c,x0=X|0,y0=Y|0,fx=ease(X-x0),fy=ease(Y-y0),x1=(x0+1)%n,y1=(y0+1)%n;
      out[y*NS+x]+=a*mix(mix(g[y0*n+x0],g[y0*n+x1],fx),mix(g[y1*n+x0],g[y1*n+x1],fx),fy);
    }
  }
  return out.map(v=>v/sum*1.9);
})();
const tone=Uint8ClampedArray.from({length:1025},(_,i)=>255*Math.pow(1-Math.exp(-1.25*i/512),1/2.2));
function drawMist(amount,lx,ly,u,power,t){
  mist.style.opacity=amount<.01?0:1;if(amount<.01)return;
  const D=mi.data,sx=vw/mw,sy=vh/mh,z=NS/Math.max(vw,vh)*.62,a1=t*3.1,a2=-t*2.2,b2=t*.5,r1=1/(74*u),r2=1/(215*u);
  for(let y=0,p=0;y<mh;y++){
    const Y=y*sy,low=.62+.38*ease((Y-ly)/(vh*.35)+.75),v1=((Y*z*1.7)|0)&255,v2=((Y*z*2.9+90+b2)|0)&255;
    for(let x=0;x<mw;x++,p+=4){
      const X=x*sx,n=noise[v1*NS+(((X*z+a1)|0)&255)]*.62+noise[v2*NS+(((X*z*1.9+a2)|0)&255)]*.42;
      const d=clamp((.6+.5*n)*low,.12,1.25),q=Math.hypot(X-lx,Y-ly),li=power*(1.1*Math.exp(-q*r1)+.42*Math.exp(-q*r2)),j=Math.random()*2.4-1.2;
      D[p]=tone[Math.min(1024,512*d*(.021+li*.85))|0]+j;D[p+1]=tone[Math.min(1024,512*d*(.030+li*.022))|0]+j;D[p+2]=tone[Math.min(1024,512*d*(.050+li*.036))|0]+j;
      D[p+3]=255*Math.min(1,amount*(.8+.35*d));
    }
  }
  mg.putImageData(mi,0,0);
}

// ---------- Only the photos next to you are loaded
function mount(s){
  if(s.on)return;s.on=true;
  const pic=(src,c)=>{const im=new Image();im.alt='';im.src=src;im.draggable=false;if(c)im.className=c;return im};
  s.cam.append(pic(`img/${s.f}.jpg?v=17`));
  if(!still.matches){
    const v=s.v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');
    v.preload='auto';v.loop=!s.end;v.src=`video/${s.f}.mp4?v=17`;v.onplaying=()=>v.classList.add('on');s.cam.append(v);
  }
}
function unmount(s){
  if(!s.on)return;s.on=false;
  if(s.v){s.v.pause();s.v.removeAttribute('src');s.v.load();s.v=null}
  s.cam.replaceChildren();
}
function run(s,on){
  const v=s.v;if(!v)return;
  if(on&&v.paused&&!v.ended&&!s.ask){
    if(!s.end&&v.readyState>0&&Math.abs(v.currentTime-clock()%LOOP)>.3)v.currentTime=clock()%LOOP;
    s.ask=true;v.play().catch(()=>{}).finally(()=>{setTimeout(()=>s.ask=false,400)});
  }else if(!on&&!v.paused)v.pause();
}

// ---------- Two clocks. clock() keeps the pulse, st is where we are in the story, which is the same as where we are in the music.
let t0=performance.now(),st=0;
const clock=()=>(performance.now()-t0)/1000;

// ---------- The music
let au=null,ac=null,gain=null,want=true,vol=-1,seek=0,song='sound/distant-signal.mp3?v=19';
// Fetched whole while the opening is on screen, so that it can jump to any second at once
fetch(song).then(r=>r.ok?r.blob():0).then(b=>{if(b&&!au)song=URL.createObjectURL(b)}).catch(()=>{});
function wake(){
  if(!au){
    au=new Audio(song);au.preload='auto';
    try{
      if(navigator.audioSession)navigator.audioSession.type='playback';
      ac=new(window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();gain.gain.value=0;
      ac.createMediaElementSource(au).connect(gain).connect(ac.destination);
    }catch{gain=null}
  }
  if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
  if(!credit&&!held&&!open&&au.paused&&!au.ended){if(at<=E&&Math.abs(au.currentTime-st)>.5)au.currentTime=st;au.play().then(sign).catch(sign)}
}
const sounding=()=>au&&!au.paused&&!au.seeking&&au.readyState>2&&!seek;
function sign(){snd.setAttribute('aria-pressed',!!(want&&au&&(!au.paused||credit)))}
function level(){
  if(!au)return;let v=want&&!held&&!open&&!seek?1:0;
  if(Math.abs(v-vol)<.004)return;const fast=v<vol?.16:.6;vol=v;
  if(gain)gain.gain.setTargetAtTime(v*.9,ac.currentTime,fast);else au.volume=v*.9;
}
function cue(t){st=t;if(au&&!au.paused)seek=performance.now()+650} // duck, jump, come back
snd.onclick=()=>{if(want&&au&&(!au.paused||credit))want=false;else{want=true;wake()}sign();snd.setAttribute('aria-pressed',want)};
document.addEventListener('visibilitychange',()=>{if(!au)return;if(document.hidden)au.pause();else if(at)wake()});

// ---------- Where we are. 0 is the opening, 1 to E is the story, the rest are the other photos. pos is what you see, at is where it is going.
let pos=0,at=0,from=0,tw=1,dur=1,last=0,idle=0,born=performance.now(),held=false,open=false,said=0,left=0,leaving=0,credit=false,cr=0;
let jump=null; // on the way to a photo that is not next door: slot is the neighbour whose place the photo you leave has taken
const shot=k=>jump&&k===jump.slot?(jump.from?S[jump.from-1]:null):S[k-1];
let pull=null,ox=0,oy=0; // the pull: how far the light has been drawn away from its place
function go(n,byItself){
  if(n===E+1&&at===E){leave(0);return}
  if(n>N){sheet(true);return}
  n=clamp(n,0,N);if(n===at&&!pull)return;
  if(at===0&&n===1){st=START;if(au){au.pause();au.currentTime=START}wake()}
  else if(n&&n<=E&&!byItself)cue(S[n-1].c);
  if(still.matches){pos=from=n;tw=1;jump=null}
  else{
    const cur=Math.round(pos),away=Math.abs(n-cur)>1,moving=tw<1;
    if(away||jump){const j=jump&&cur===jump.slot?jump.from:cur;jump=null;pos=n>j?n-1:n+1;if(pos!==j)jump={slot:pos,from:j}}
    from=pos;tw=0;const prev=S[n-2];
    dur=mix(.9,byItself?Math.min(3.2,prev?(S[n-1].c-prev.c)*.72:3):2,clamp(Math.abs(n-pos)))*(moving?.8:1);
  }
  at=n;left=0;if(n&&S[n-1])S[n-1].age=0;
}
// Out through the dark, and back to the beginning
function leave(n){if(leaving)return;leaving=performance.now()+1500;veil.classList.add('on');leave.to=n}
// The last words, whispered into the dark when the beam has gone. Goes through the same volume as the music, and only if the sound is on.
let shown=0,fa=0; // since when the credits are up, and how much of the light far off there is
// Fl(2) R 6s, as on a chart: two flashes, red, every six seconds
const flash=t=>[.8,2.1].reduce((v,c)=>{const d=t%6-c;return v+Math.exp(-((d/(d<0?.16:.42))**2))},0);
let words=null,whisper=null,wait=0,spoken=false;
fetch('sound/credits.mp3?v=19').then(r=>r.ok?r.arrayBuffer():0).then(b=>{words=b||null}).catch(()=>{});
const hush=()=>{clearTimeout(wait);spoken=false;if(whisper){try{whisper.stop()}catch{}whisper=null}};
async function speak(){
  if(spoken)return;spoken=true;
  try{
    if(!ac||!gain||!want||!words)return;
    const b=await ac.decodeAudioData(words.slice(0));if(!credit&&at!==E)return;
    whisper=ac.createBufferSource();whisper.buffer=b;whisper.connect(gain);whisper.start();
  }catch{}
}
// The credits, over cold mist. A tap, and the light is back.
function roll(on){
  if(on)wait=setTimeout(speak,900);else hush(); // for those who skipped ahead
  credit=on;shown=performance.now();credits.classList.toggle('open',on);credits.inert=!on;if(!on)born=performance.now()-300;
}
const step=d=>{if(open||leaving)return;if(credit){roll(false);return}wake();go(at+d)};
function sheet(on){
  if(on===open)return;open=on;after.inert=!on;after.classList.toggle('open',on);stage.inert=on;
  if(on)after.scrollTop=0;else if(at)wake();
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(leaving&&now>leaving){
    leaving=0;const n=leave.to;pos=at=from=n;tw=1;st=0;cr=1;jump=null;roll(true);veil.classList.remove('on');
    if(au){au.pause();au.currentTime=0;sign()}
  }
  // The story clock follows the music when it sounds, and keeps its own time when it does not
  const telling=at&&at<=E&&!held&&!open&&!document.hidden&&!still.matches;
  if(telling){if(sounding())st=au.currentTime;else st+=dt}
  if(seek&&now>seek){seek=0;if(au){au.currentTime=st;if(au.paused&&!held)au.play().catch(()=>{})}}
  if(au&&(held||open)&&!au.paused&&vol===0){if(!left)left=now;if(now-left>900){au.pause();left=0}}else left=0;
  level();

  if(pull){pos=clamp(at+pull.dir*pull.k*.4,0,N)}
  else if(tw<1){tw=Math.min(1,tw+dt/dur);const e=tw<.5?2*tw*tw:1-2*(1-tw)*(1-tw);pos=mix(from,at,e);if(tw>=1)jump=null}
  if(!pull){const k=Math.exp(-dt*3.4);ox*=k;oy*=k}
  // Between two photos the next place grows out of the light. A is the place you are leaving, B the one that spreads from it.
  const i=Math.round(pos),near=i?shot(i):null,lo=Math.min(Math.floor(pos),N-1),A=lo?shot(lo):null,B=shot(lo+1)||null;
  const part=clamp(pos-lo),grow=ease(part*1.06-.03),seeA=A?1-ease((grow-.5)/.5):0;

  S.forEach((s,k)=>{
    const b=s===B&&grow>0,v=s===A?seeA:b?grow:0,a=s===A||s===B?Math.abs((s===A?lo:lo+1)-pos):Math.abs(k+1-(jump?at:pos))+.01;
    if(a<1.3||k+1===at)mount(s);else if(a>1.9)unmount(s);
    if(v!==s.vis){
      s.vis=v;s.el.style.opacity=s===A?v:v?1:0;s.el.style.visibility=v?'visible':'hidden';s.el.style.zIndex=b?1:0;
      let m='';
      if(b&&grow<1){ // a soft edge, more than half as wide as the picture
        const X=Math.max(s.x,1-s.x)*s.dw,Y=Math.max(s.y,1-s.y)*s.dh,far=Math.hypot(X,Y),f=far*.62,r=Math.pow(grow,1.25)*(far+f),al=q=>clamp((r-q)/f),sm=q=>ease(al(q)).toFixed(3);
        m='radial-gradient(circle at '+(s.x*100).toFixed(2)+'% '+(s.y*100).toFixed(2)+'%,'+[0,.2,.4,.6,.8,1].map(q=>`rgba(0,0,0,${sm(q*r)}) ${(q*r).toFixed(1)}px`).join()+')';
      }
      s.cam.style.webkitMaskImage=s.cam.style.maskImage=m;
    }
    if(v&&!still.matches){ // the camera is never quite still
      if(!held)s.age+=dt;const g=clamp(s.age/15),m=(1-(1-g)*(1-g))*.75+clamp(s.age/40)*.25;
      s.scale=1+s.z*m;s.cam.style.transform=`scale(${s.scale.toFixed(5)})`;
    }
    if(s.end){
      if(s.v&&a>.6&&s.v.currentTime>0){s.v.pause();s.v.currentTime=0;s.v.classList.remove('on')}
      if(s.v&&(s.v.currentTime>8.6||s.v.ended))s.gone=true;else if(at<=k+1&&a>.6)s.gone=false;
    }
    run(s,!open&&!(s.end&&held)&&(s.end?v>.6||(v>0&&s.v&&s.v.currentTime>0):v>0));
  });

  const see=i?(A?1:grow):0; // is there a photo under the light?
  // Follow the video exactly while one is playing
  const nv=near&&near.v;
  if(nv&&!nv.paused&&!near.end&&see>.5){const e=((nv.currentTime-clock())%LOOP+LOOP*1.5)%LOOP-LOOP/2;if(Math.abs(e)>.04)t0-=e*1000*.1}
  const lastPlay=near&&near.end&&nv&&nv.currentTime>0;
  const beat=still.matches?.5:pulse(lastPlay?Math.min(nv.currentTime,6.6):clock());

  // Where is it? The light glides slowly from its place in one photo to its place in the next, and both photos move with it,
  // so there is only ever one light, and it never leaves the land.
  const home={lx:vw/2,ly:vh*.4,u:Math.min(1,vw/900+.35),scale:1};
  const a=A||home,b=B||a,cross=ease(part),bow=Math.sin(cross*Math.PI),close=(b.near||0)*bow*bow;
  cr+=clamp((credit?1:0)-cr,-dt/1.2,dt/2);
  const there=mix(A&&A.end&&A.gone?0:1,B&&B.end&&B.gone?0:1,cross)*(1-cr);
  // Pulled towards an edge it slows down, and never leaves the screen
  const lean=(p,o,max)=>{const room=o>0?max-44-p:p-44;return room<=0?p:p+Math.sign(o)*room*(1-Math.exp(-Math.abs(o)/room))};
  const bx=mix(a.lx,b.lx,cross),by=mix(a.ly,b.ly,cross);
  const x=ox?lean(bx,ox*.6,vw):bx,y=oy?lean(by,oy*.6,vh):by,u=mix(a.u*a.scale,b.u*b.scale,cross)*(1+close*.6);
  for(const s of new Set([A,B]))if(s&&s.vis){
    const dx=x-s.lx,dy=y-s.ly;let k=1; // grow just enough to keep the edges out of sight
    if(s.dw>=vw)k=Math.max(k,1+(s.px+dx)/(s.x*s.dw),1+(vw-s.px-dx-s.dw)/((1-s.x)*s.dw));
    if(s.dh>=vh)k=Math.max(k,1+(s.py+dy)/(s.y*s.dh),1+(vh-s.py-dy-s.dh)/((1-s.y)*s.dh));
    place(s,s.px+dx,s.py+dy,Math.min(k,2.6));
  }
  const live=nv&&nv.classList.contains('on'),born01=ease((now-born-500)/2200);
  // On the way it burns a little stronger: it is the light that uncovers the next place
  let o=Math.max(1-see*(live?1:.55),.75*bow)*(.42+.55*Math.max(beat,.7*bow))*born01*there,big=(1+.1*beat+(pull?.12*pull.k:0))*(1+.25*bow);
  if(lastPlay&&part<.5)o=0;
  // Those who stay with the credits see it once more, very far away, in the rhythm the chart says
  const since=(now-shown)/1000-14;
  fa+=clamp((credit&&since>0?1:0)-fa,-dt/.3,dt/3);
  if(fa>.005){
    const b=(still.matches?.35:.04+flash(Math.max(0,since)))*fa,fx=vw*(vw<vh?.72:.66),fy=vh*.2;
    drawMist(.62,fx,fy,.26,.17*b,(now/1000)%4000);
    light.style.transform=`translate(${fx}px,${fy}px) scale(.2)`;light.style.opacity=.42*b;glow.style.opacity=0;
  }else{
    drawMist(A?0:.62*(1-grow),x,y,u*1.15,(.16+.5*beat)*born01*there,(now/1000)%4000);
    light.style.transform=`translate(${x}px,${y}px) scale(${u*big})`;light.style.opacity=o;
    glow.style.transform=`translate(${x}px,${y}px) scale(${Math.max(vw,vh)/1000*(1+close*.35)})`;
    glow.style.opacity=(.3+.6*Math.max(beat,.6*bow)+.2*close)*born01*(A?.55+.3*bow:mix(.35,.55,grow))*there;
  }

  const it=clamp(1-pos*4)*(1-cr);intro.style.opacity=it;intro.style.visibility=it?'visible':'hidden';
  bar.classList.toggle('quiet',!open&&(pos>.4||credit)&&now-idle>2600);
  stage.classList.toggle('quiet',!pull&&now-idle>2600);
  if(at!==said&&tw>=1){said=at;say.textContent=at?S[at-1].a:''}

  if(at===E&&lastPlay&&nv.currentTime>10.1)speak();else if(spoken&&at!==E&&!credit)hush();

  // Left alone, the story goes on
  if(telling&&!pull&&tw>=1&&!seek&&!leaving){
    if(at<E){const n=S[at];if(st>=n.c-.55*Math.min(3.2,at?(n.c-S[at-1].c)*.72:3))go(at+1,true)}
    else if(st>=OVER)leave(0);
  }
}

// ---------- Hands: pull the light, tap or swipe. Forward is left or up, as when you turn a page.
stage.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary||open||leaving)return;
  if(credit){roll(false);return}
  pull={x:e.clientX,y:e.clientY,t:performance.now(),k:0,dir:1,far:0};
  if(tw<1){from=pos=at;tw=1;jump=null}
  try{stage.setPointerCapture(e.pointerId)}catch{}
});
stage.addEventListener('pointermove',e=>{
  if(!pull||!e.isPrimary)return;
  const dx=e.clientX-pull.x,dy=e.clientY-pull.y,far=Math.hypot(dx,dy);pull.far=Math.max(pull.far,far);
  if(far<6)return;
  const back=Math.abs(dx)>Math.abs(dy)?dx>0:dy>0;
  pull.dir=back&&at>0?-1:1;pull.k=clamp((far-6)/Math.min(260,Math.min(vw,vh)*.55));
  ox=dx;oy=dy;
});
function release(e){
  if(!pull||!e.isPrimary)return;
  const p=pull,quick=performance.now()-p.t<350,x=e.clientX;pull=null;
  if(e.type==='pointercancel'){back();return}
  if(p.far<8){if(quick||p.far<4)step(x<vw*.25&&at>0?-1:1);return}
  if(p.k>.42||(quick&&p.far>28)){const n=at+p.dir;wake();if(n>N||(n===E+1&&at===E)){back();go(n)}else go(n)}
  else back();
}
function back(){from=pos;tw=0;dur=.7}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);

// One turn of the wheel or one flick on a trackpad is one step, however long it keeps rolling
let wt=0,sum=0,used=false;
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;e.preventDefault();
  const now=performance.now(),v=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
  if(now-wt>170){sum=0;used=false}
  wt=now;if(used)return;sum+=v*(e.deltaMode?30:1);
  if(Math.abs(sum)>26){used=true;step(sum>0?1:-1)}
},{passive:false});
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){sheet(!open);return}
  if(open||(e.target.closest&&e.target.closest('button,a')&&(e.key===' '||e.key==='Enter')))return;
  const dir={ArrowDown:1,ArrowRight:1,PageDown:1,Enter:1,' ':e.shiftKey?-1:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];
  if(dir){e.preventDefault();if(!e.repeat)step(dir)}
});
for(const e of['pointermove','pointerdown','keydown','wheel'])addEventListener(e,()=>idle=performance.now(),{passive:true});
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);
hold.onclick=()=>{held=!held;hold.setAttribute('aria-pressed',held);if(!held&&at)wake()};
$('#all').onclick=()=>sheet(!open);
$('#again').onclick=()=>{sheet(false);roll(false);if(au){au.pause();sign()}pos=at=from=0;tw=1;jump=null;st=0;born=performance.now();};


// ---------- Film grain, so the dark parts don't show bands
{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),d=x.createImageData(160,160);
for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
x.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${c.toDataURL()})`}

// ---------- The words at the end, in Norwegian for those who use the site in Norwegian
{
  let l='';try{l=localStorage.getItem('lang')||''}catch{}
  if(l?/^(no|nb|nn)/.test(l):/^(no|nb|nn)\b/i.test(navigator.language||''))document.querySelectorAll('[data-no]').forEach(e=>{e.textContent=e.dataset.no;e.lang='nb'});
  const c=credits.firstElementChild.cloneNode(true);c.classList.add('small');$('#again').before(c);
}

// ---------- Go
if(still.matches)hold.hidden=true;
layout();
// An iPhone can give a height that is too small while the page loads, and does not always say so when it changes. So watch the stage itself.
const refit=()=>{if(stage.clientWidth!==vw||stage.clientHeight!==vh)layout()};
addEventListener('resize',refit);addEventListener('orientationchange',()=>setTimeout(refit,300));addEventListener('pageshow',refit);
if(window.visualViewport)visualViewport.addEventListener('resize',refit);
if(window.ResizeObserver)new ResizeObserver(refit).observe(stage);
for(const t of[100,400,1200,3000])setTimeout(refit,t);
// Always from the beginning, also after a reload
if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
idle=performance.now();requestAnimationFrame(frame);
}

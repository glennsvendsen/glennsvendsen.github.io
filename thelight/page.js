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
{f:'25',w:1080,h:1440,x:0.566,y:0.503,c:8.2,z:0.052,a:"A cliff, with a person standing in a gap at the top"},
{f:'19',w:1080,h:1440,x:.213,y:.579,c:16.3,z:0.054,a:"A snowy, forested hill"},
{f:'14',w:1080,h:1440,x:.354,y:.456,c:23.4,z:0.056,a:"A mountain ridge with the first snow"},
{f:'28',w:1080,h:1440,x:0.333,y:0.486,c:30.5,z:0.058,a:"A round hill above a stream covered in snow"},
{f:'22',w:1080,h:1440,x:.612,y:.580,c:39.2,z:0.06,a:"A deep mountain valley"},
{f:'17',w:1080,h:1440,x:.797,y:.654,c:48.0,z:0.062,a:"Autumn forest below a mountain and heavy clouds"},
{f:'02',w:1080,h:1440,x:.432,y:.544,c:57.0,z:0.064,a:"Snowy peaks above a forest with cabins"},
{f:'24',w:1080,h:1440,x:0.508,y:0.517,c:65.9,z:0.065,near:0.35,a:"A path towards a mountain lake"},
{f:'03',w:1440,h:1088,x:.472,y:.782,c:73.7,z:0.067,near:0.37,a:"Two snowy mountains with a dip between them"},
{f:'08',w:1440,h:1080,x:.800,y:.591,c:81.7,z:0.069,near:0.42,a:"Rounded snowy hills in drifting mist"},
{f:'12',w:1080,h:1440,x:.341,y:.450,c:89.6,z:0.071,near:0.47,a:"A steep granite spire"},
{f:'10',w:1080,h:1440,x:.582,y:.496,c:96.5,z:0.073,near:0.54,a:"A glacier under dark clouds"},
{f:'09',w:1440,h:1080,x:.606,y:.466,c:103.5,z:0.075,near:0.61,a:"A wide lake with layers of hazy mountains"},
{f:'32',w:1440,h:1080,x:0.467,y:0.487,c:111.5,z:0.077,near:0.7,a:"A dark lake below mountains with patches of snow"},
{f:'05',w:1080,h:1440,x:.582,y:.524,c:119.4,z:0.079,near:0.79,a:"A long lake between two mountainsides"},
{f:'27',w:1080,h:1440,x:0.534,y:0.434,c:127.0,z:0.081,near:0.88,a:"A river bend in autumn"},
{f:'06',w:1080,h:1440,x:.448,y:.418,c:134.6,z:0.083,near:0.99,a:"A lake in autumn, below dark mountains"},
{f:'33',w:1080,h:1440,x:0.497,y:0.442,c:142.2,z:0.085,near:1.1,a:"A dark lake with a lamp by a house"},
{f:'13',w:1080,h:1440,x:.177,y:.403,c:153.1,z:0.087,near:1.21,a:"A still forest lake that mirrors the sky"},
{f:'18',w:1080,h:1440,x:.599,y:.433,c:160.6,z:0.089,near:1.33,a:"Tall pines in front of a small bog lake"},
{f:'29',w:1080,h:1080,x:0.653,y:0.374,c:168.2,z:0.091,near:1.45,a:"An old house with spruces growing on the roof"},
{f:'20',w:1080,h:1440,x:.577,y:.613,c:176.5,z:0.093,near:1.58,a:"An old log cabin in deep snow"},
{f:'26',w:1080,h:1440,x:0.429,y:0.505,c:184.8,z:0.095,near:1.72,a:"A narrow gap between two rock faces"},
{f:'04',w:1080,h:1350,x:.596,y:.590,c:192.8,z:0.096,near:1.86,a:"Mossy rocks and a lake in thick fog"},
{f:'30',w:1080,h:1440,x:0.423,y:0.57,c:200.7,z:0.098,near:2.0,a:"A gravel road that disappears into fog"},
{f:'16',w:1080,h:1440,x:.512,y:.457,c:208.1,z:0.1,near:2.15,a:"A waterfall wrapped in mist"},
{f:'21',w:1080,h:1440,x:.513,y:.558,c:215.5,z:0.102,near:2.3,a:"A path across a misty field"},
{f:'31',w:1080,h:1440,x:0.462,y:0.536,c:222.3,z:0.104,near:2.46,a:"A small stone hut in fog"},
{f:'23',w:1440,h:1080,x:.610,y:.461,c:229.2,z:0.106,near:2.62,a:"A snowy ridge that disappears into fog"},
{f:'15',w:1080,h:1440,x:.491,y:.536,c:236.3,z:0.108,near:2.78,a:"A person on a summit, facing the horizon"},
{f:'01',w:1080,h:1440,x:.507,y:.578,c:244.3,z:0.03,near:2.95,end:true,a:"Snowy mountains at dusk. The light shoots up into the sky"}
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
  li.innerHTML=`<a href="#no-${i+1}"><img src="img/${s.f}-s.jpg" alt="${s.a}" loading="lazy"></a>`;
  li.firstChild.onclick=e=>{e.preventDefault();sheet(false);roll(false);wake();go(i+1)};
  $('#sheet').append(li);
});

// ---------- Fit: fill the screen where that keeps the picture whole enough, otherwise let the edges go dark
let vw,vh;
function layout(){
  vw=stage.clientWidth;vh=stage.clientHeight;
  for(const s of S){
    const con=Math.min(vw/s.w,vh/s.h),cov=Math.max(vw/s.w,vh/s.h),k=Math.min(cov,con*(vw<vh?1.7:s.w<s.h?1.22:1.08));
    s.dw=Math.ceil(s.w*k);s.dh=Math.ceil(s.h*k);s.u=s.dw/s.w; // whole pixels, or a hairline shows at the edges
    const put=(v,d,f)=>d>v+1?clamp(v*(.5+(f-.5)*.5)-f*d,v-d,0):(v-d)/2;
    s.px=Math.round(put(vw,s.dw,s.x));s.py=Math.round(put(vh,s.dh,s.y));
    s.lx=s.px+s.x*s.dw;s.ly=s.py+s.y*s.dh;
    s.el.style.cssText=`width:${s.dw}px;height:${s.dh}px;transform:translate(${s.px}px,${s.py}px);transform-origin:${s.x*100}% ${s.y*100}%`;
    s.el.classList.toggle('fx',s.dw<vw-2);s.el.classList.toggle('fy',s.dh<vh-2);s.vis=-1;
  }
  const k=Math.sqrt(15000/(vw*vh));mw=Math.max(8,Math.round(vw*k));mh=Math.max(8,Math.round(vh*k));mist.width=mw;mist.height=mh;mg=mist.getContext('2d');mi=mg.createImageData(mw,mh);
}

// ---------- The mist. Drawn small and stretched, lit by the light the same way as the haze in the videos.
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
  s.cam.append(pic(`img/${s.f}.jpg`));
  if(!still.matches){
    const v=s.v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');
    v.preload='auto';v.loop=!s.end;v.src=`video/${s.f}.mp4`;v.onplaying=()=>v.classList.add('on');s.cam.append(v);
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
let au=null,ac=null,gain=null,want=true,vol=-1,seek=0,song='sound/distant-signal.mp3';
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
  if(!held&&!open&&au.paused&&!au.ended){if(at<=E&&Math.abs(au.currentTime-st)>.5)au.currentTime=st;au.play().then(sign).catch(sign)}
}
const sounding=()=>au&&!au.paused&&!au.seeking&&au.readyState>2&&!seek;
function sign(){snd.setAttribute('aria-pressed',!!(want&&au&&!au.paused))}
function level(){
  if(!au)return;let v=want&&!held&&!open&&!seek?1:0;
  if(Math.abs(v-vol)<.004)return;const fast=v<vol?.16:.6;vol=v;
  if(gain)gain.gain.setTargetAtTime(v*.9,ac.currentTime,fast);else au.volume=v*.9;
}
function cue(t){st=t;if(au&&!au.paused)seek=performance.now()+650} // duck, jump, come back
snd.onclick=()=>{if(want&&au&&!au.paused)want=false;else{want=true;wake()}sign();snd.setAttribute('aria-pressed',want)};
document.addEventListener('visibilitychange',()=>{if(!au)return;if(document.hidden)au.pause();else if(at)wake()});

// ---------- Where we are. 0 is the opening, 1 to E is the story, the rest are the other photos. pos is what you see, at is where it is going.
let pos=0,at=0,from=0,tw=1,dur=1,last=0,idle=0,born=performance.now(),held=false,open=false,said=0,left=0,leaving=0,credit=false,cr=0;
let pull=null,ox=0,oy=0; // the pull: how far the light has been drawn away from its place
function go(n,byItself){
  if(n===E+1&&at===E){leave(0);return}
  if(n>N){sheet(true);return}
  n=clamp(n,0,N);if(n===at&&!pull)return;
  if(at===0&&n===1){st=START;if(au){au.pause();au.currentTime=START}wake()}
  else if(n&&n<=E&&!byItself)cue(S[n-1].c);
  if(still.matches){pos=from=n;tw=1}
  else{
    if(Math.abs(n-pos)>1.6){pos=n>pos?n-.5:n+.5}          // far away: go dark, and arrive from there
    const moving=tw<1;from=pos;tw=0;dur=mix(1.15,byItself?3:2.3,clamp(Math.abs(n-pos)))*(moving?.7:1);
    if(n<=E&&n&&S[n-1].near)dur+=Math.min(.9,S[n-1].near*.3);
  }
  at=n;left=0;if(n&&S[n-1])S[n-1].age=0;
}
// Out through the dark, and back to the beginning
function leave(n){if(leaving)return;leaving=performance.now()+1500;veil.classList.add('on');leave.to=n}
// The credits, over cold mist. A tap, and the light is back.
function roll(on){credit=on;credits.classList.toggle('open',on);credits.inert=!on;if(!on)born=performance.now()-300}
const step=d=>{if(open||leaving)return;if(credit){roll(false);return}wake();go(at+d)};
function sheet(on){
  if(on===open)return;open=on;after.inert=!on;after.classList.toggle('open',on);stage.inert=on;
  if(on)after.scrollTop=0;else if(at)wake();
}
// How much of the light there is: all of it, until it has gone
const lit=k=>S[k-1]&&S[k-1].end&&S[k-1].gone?0:1;

function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(leaving&&now>leaving){
    leaving=0;const n=leave.to;pos=at=from=n;tw=1;st=0;cr=1;roll(true);veil.classList.remove('on');
    if(au){au.pause();au.currentTime=0;sign()}
  }
  // The story clock follows the music when it sounds, and keeps its own time when it does not
  const telling=at&&at<=E&&!held&&!open&&!document.hidden&&!still.matches;
  if(telling){if(sounding())st=au.currentTime;else st+=dt}
  if(seek&&now>seek){seek=0;if(au){au.currentTime=st;if(au.paused&&!held)au.play().catch(()=>{})}}
  if(au&&(held||open)&&!au.paused&&vol===0){if(!left)left=now;if(now-left>900){au.pause();left=0}}else left=0;
  level();

  if(pull){pos=clamp(at+pull.dir*pull.k*.4,0,N)}
  else if(tw<1){tw=Math.min(1,tw+dt/dur);const e=tw<.5?2*tw*tw:1-2*(1-tw)*(1-tw);pos=mix(from,at,e)}
  if(!pull){const k=Math.exp(-dt*3.4);ox*=k;oy*=k}
  const i=Math.round(pos),d=Math.abs(pos-i),near=S[i-1];
  const see=i?1-ease((d-.13)/.35):0;

  S.forEach((s,k)=>{
    const a=Math.abs(k+1-pos),v=k+1===i?see:0;
    if(a<1.3||(k+1===at))mount(s);else if(a>1.9)unmount(s);
    if(v!==s.vis){s.vis=v;s.el.style.opacity=v;s.el.style.visibility=v?'visible':'hidden'}
    if(v&&!still.matches){ // the camera is never quite still
      if(!held)s.age+=dt;const g=clamp(s.age/15),m=(1-(1-g)*(1-g))*.75+clamp(s.age/40)*.25;
      s.scale=s.z<0?1-s.z*(1-m):1+s.z*m;s.cam.style.transform=`scale(${s.scale.toFixed(5)})`;
    }
    if(s.end){
      if(s.v&&a>.6&&s.v.currentTime>0){s.v.pause();s.v.currentTime=0;s.v.classList.remove('on')}
      if(s.v&&(s.v.currentTime>8.6||s.v.ended))s.gone=true;else if(at<=k+1&&a>.6)s.gone=false;
    }
    run(s,!open&&!(s.end&&held)&&(s.end?v>.6||(v>0&&s.v&&s.v.currentTime>0):v>0));
  });

  // Follow the video exactly while one is playing
  const nv=near&&near.v;
  if(nv&&!nv.paused&&!near.end&&see>.5){const e=((nv.currentTime-clock())%LOOP+LOOP*1.5)%LOOP-LOOP/2;if(Math.abs(e)>.04)t0-=e*1000*.1}
  const lastPlay=near&&near.end&&nv&&nv.currentTime>0;
  const beat=still.matches?.5:pulse(lastPlay?Math.min(nv.currentTime,6.6):clock());

  // Where is it? The light glides slowly from its place in one photo to its place in the next, and the photos move with it.
  // So it never leaves its landscape: one place dissolves around it, and another takes shape.
  const home={lx:vw/2,ly:vh*.4,u:Math.min(1,vw/900+.35),scale:1};
  const lo=Math.floor(pos),A=lo?S[lo-1]:home,B=S[Math.min(lo,N-1)]||home,cross=lo>=N?0:ease(pos-lo);
  const bow=Math.sin(cross*Math.PI),close=(B.near||0)*bow*bow;
  cr+=clamp((credit?1:0)-cr,-dt/1.2,dt/2);
  const there=mix(lit(lo),lit(Math.min(lo+1,N)),cross)*(1-cr);
  // Pulled towards an edge it slows down, and never leaves the screen
  const lean=(p,o,max)=>{const room=o>0?max-44-p:p-44;return room<=0?p:p+Math.sign(o)*room*(1-Math.exp(-Math.abs(o)/room))};
  const bx=mix(mix(A.lx,B.lx,cross),vw/2,clamp(close*.25)*bow),by=mix(A.ly,B.ly,cross);
  const x=ox?lean(bx,ox*.6,vw):bx,y=oy?lean(by,oy*.6,vh):by,u=mix(A.u,B.u,cross)*(1+close)*(near&&see?mix(1,near.scale,see):1);
  if(near&&see>0){
    const dx=x-near.lx,dy=y-near.ly,m=1-2/Math.max(vw,vh);let k=1; // grow just enough to keep the edges out of sight
    if(near.dw>=vw)k=Math.max(k,1+(near.px+dx)/(near.x*near.dw),1+(vw-near.px-dx-near.dw)/((1-near.x)*near.dw));
    if(near.dh>=vh)k=Math.max(k,1+(near.py+dy)/(near.y*near.dh),1+(vh-near.py-dy-near.dh)/((1-near.y)*near.dh));
    near.el.style.transform=`translate(${(near.px+dx).toFixed(2)}px,${(near.py+dy).toFixed(2)}px) scale(${Math.min(k,1.6).toFixed(4)})`;
  }
  const live=nv&&nv.classList.contains('on'),born01=ease((now-born-500)/2200);
  const fog=i?ease((d-.02)/.4):Math.max(.62,ease(d/.4));
  // In the mist it is a lamp far off, not a dot: larger, softer, and it lights the air around it
  let o=(1-see*(live?1:.55))*(.42+.55*Math.max(beat,close?.6*bow:0))*born01*there*mix(1,.82,fog),big=(1+.1*beat+(pull?.12*pull.k:0))*mix(1,1.3,fog);
  if(lastPlay&&see>.5)o=0;
  drawMist(fog*(still.matches&&see===1?0:1),x,y,u*1.15,(.16+.5*beat+.14*Math.min(1,close))*born01*there,(now/1000)%4000);
  light.style.transform=`translate(${x}px,${y}px) scale(${u*big})`;light.style.opacity=o;
  glow.style.transform=`translate(${x}px,${y}px) scale(${Math.max(vw,vh)/1000*(1+close*.35)})`;
  glow.style.opacity=(.3+.6*beat+.25*Math.min(1,close))*born01*(1-.45*see)*mix(1,.35,fog)*there;

  const it=clamp(1-pos*4)*(1-cr);intro.style.opacity=it;intro.style.visibility=it?'visible':'hidden';
  bar.classList.toggle('quiet',!open&&(pos>.4||credit)&&now-idle>2600);
  stage.classList.toggle('quiet',!pull&&now-idle>2600);
  if(at!==said&&tw>=1){said=at;say.textContent=at?S[at-1].a:''}

  // Left alone, the story goes on
  if(telling&&!pull&&tw>=1&&!seek&&!leaving){
    if(at<E){const n=S[at];if(st>=n.c-1.7-Math.min(.6,(n.near||0)*.2))go(at+1,true)}
    else if(st>=OVER)leave(0);
  }
}

// ---------- Hands: pull the light, tap or swipe. Forward is left or up, as when you turn a page.
stage.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary||open||leaving)return;
  if(credit){roll(false);return}
  pull={x:e.clientX,y:e.clientY,t:performance.now(),k:0,dir:1,far:0};
  if(tw<1){from=pos=at;tw=1}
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
$('#again').onclick=()=>{sheet(false);roll(false);if(au){au.pause();sign()}pos=at=from=0;tw=1;st=0;born=performance.now();};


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
layout();addEventListener('resize',layout);
// Always from the beginning, also after a reload
if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
idle=performance.now();requestAnimationFrame(frame);
}

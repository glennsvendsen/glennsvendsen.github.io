// All romlyd syntetiseres i nettleseren. Musikken er originale .XM-filer spilt med libopenmpt.
/* Legg til flere låter her. Filene i music/ er originalmodulen som base64. */
export const SONGS=[
 {key:'1',file:'RXY-ETRN.XM',title:'eternal',size:311256,desc:'rexazy / ACiD, pHluid. November 1996',en:'rexazy / ACiD, pHluid. November 1996',load:()=>import('../music/eternal.js')},
 {key:'2',file:'ACIDPEOP.XM',title:'acid people',size:582766,desc:'rexazy / Triloxy, TLY Musax 1996',en:'rexazy / Triloxy, TLY Musax 1996',load:()=>import('../music/acid-people.js')}
];

export class Audio{
 constructor(){this.idx=0;this.xf=0;this.xt=null;this.solo=true;this.m=[0,0];this.sl=[0,0];this.buf=new Float32Array(1024);this.decks=SONGS.slice(0,2).map((_,i)=>new Deck(this,i));this.muted=false;this.near=0;this.ctx=null;this.v=new Float32Array(32);this.modem=[]}
 init(){if(this.ctx){this.ctx.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=this.ctx=new AC();
  this.master=c.createGain();this.master.gain.value=this.muted?0:.8;const comp=c.createDynamicsCompressor();this.master.connect(comp).connect(c.destination);
  // romklang
  const L=c.sampleRate*1.1|0,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,4)}
  this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.22;this.rev.connect(rg).connect(this.master);
  this.room=c.createBiquadFilter();this.room.type='lowpass';this.room.frequency.value=5200;this.room.connect(this.master);this.room.connect(this.rev);
  this.mus=c.createGain();this.mus.gain.value=.55;this.mus.connect(this.room);const sp=c.createChannelSplitter(2);this.mix=c.createGain();this.mix.connect(this.mus);this.mix.connect(sp);this.an=[0,1].map(k=>{const a=c.createAnalyser();a.fftSize=1024;sp.connect(a,k);return a});for(const d of this.decks){d.g=c.createGain();d.g.gain.value=0;d.g.connect(this.mix)}this.#gains();this.fx=c.createGain();this.fx.gain.value=.5;this.fx.connect(this.room);
  this.noise=this.#buf(2,(i,s)=>Math.random()*2-1);this.#ambience();this.near_(this.near)}
 #buf(sec,f){const c=this.ctx,b=c.createBuffer(1,c.sampleRate*sec|0,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=f(i,i/c.sampleRate);return b}
 mute(m){this.muted=m;if(this.ctx)this.master.gain.setTargetAtTime(m?0:.8,this.ctx.currentTime,.05)}
 near_(v){this.near=v;if(!this.ctx)return;const t=this.ctx.currentTime;this.room.frequency.setTargetAtTime(4200+v*9000,t,.4);this.fan.gain.setTargetAtTime(.035+.035*v,t,.4);this.wind.gain.setTargetAtTime(.06-.03*v,t,.4)}
 #src(b,o){const s=this.ctx.createBufferSource();s.buffer=b;if(o?.loop)s.loop=true;if(o?.playbackRate)s.playbackRate.value=o.playbackRate;return s}
 #ambience(){const c=this.ctx;
  const f=this.#src(this.noise,{loop:true}),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;this.fan=c.createGain();f.connect(lp).connect(this.fan).connect(this.master);f.start();
  const h=c.createOscillator(),hg=c.createGain();h.type='triangle';h.frequency.value=118;hg.gain.value=.12;h.connect(hg).connect(this.fan);h.start();
  const w=this.#src(this.noise,{loop:true,playbackRate:.6}),bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=2.4;bp.frequency.value=430;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.07;lg.gain.value=190;lfo.connect(lg).connect(bp.frequency);lfo.start();this.wind=c.createGain();w.connect(bp).connect(this.wind).connect(this.master);this.wind.connect(this.rev);w.start();
  const hd=()=>{if(c.state==='running'&&Math.random()<.6)this.disk(3+Math.random()*9|0);setTimeout(hd,2500+Math.random()*7000)};setTimeout(hd,2500)}
 #hit(b,t,g,rate=1,type,fr,q=1){const c=this.ctx,s=this.#src(b),v=c.createGain();s.playbackRate.value=rate;v.gain.setValueAtTime(g,t);if(type){const f=c.createBiquadFilter();f.type=type;f.frequency.value=fr;f.Q.value=q;s.connect(f).connect(v)}else s.connect(v);v.connect(this.fx);return[s,v]}
 #burst(t,len,g,fr,q=1){const[s,v]=this.#hit(this.noise,t,g,1,'bandpass',fr,q);v.gain.exponentialRampToValueAtTime(.0004,t+len);s.start(t,Math.random());s.stop(t+len+.02)}
 disk(k=6){if(!this.ctx)return;let t=this.ctx.currentTime;for(let i=0;i<k;i++){this.#burst(t,.018,.16,900+Math.random()*900,3);t+=.02+Math.random()*.07}this.onDisk?.(k)}
 click(){if(!this.ctx)return;const t=this.ctx.currentTime;this.#burst(t,.022,.32,2300+Math.random()*900,1.2);this.#burst(t+.035,.016,.12,1500,1.5)}
 thunk(){if(!this.ctx)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(96,t);o.frequency.exponentialRampToValueAtTime(46,t+.35);g.gain.setValueAtTime(.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(this.fx);o.start(t);o.stop(t+.55);this.#burst(t,.05,.4,1800)}
 beep(f=880,l=.1){this.#tone([f],this.ctx?.currentTime,l,.1,'square')}
 #tone(fs,t,len,g=.1,type='sine',list){const c=this.ctx;if(!c)return;const v=c.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.004);v.gain.setValueAtTime(g,t+Math.max(.005,len-.006));v.gain.linearRampToValueAtTime(0,t+len);v.connect(list?this.mdm:this.fx);for(const f of fs){const o=c.createOscillator();o.type=type;o.frequency.value=f;o.connect(v);o.start(t);o.stop(t+len+.01);list?.push(o)}return v}
 /** Ringetone, siffer, svar og V.32bis-håndtrykk. Returnerer lengden i sekunder. */
 dial(num){const TOTAL=11.4;if(!this.ctx)return TOTAL;const c=this.ctx;this.stopModem();const m=this.modem,T0=c.currentTime+.05;let t=T0;
  this.mdm=c.createGain();this.mdm.gain.value=.75;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=.45;this.mdm.connect(bp).connect(this.fx);const tone=(f,a,l,g=.13,ty)=>this.#tone(f,a,l,g,ty,m);
  this.#burst(t,.03,.4,1200);tone([425],t+.05,.95);t+=1.1;const R=[697,770,852,941],K=[1209,1336,1477],pos='123456789*0#';
  for(const d of num){const i=pos.indexOf(d);tone([R[i/3|0],K[i%3]],t,.085,.12);t+=.125}
  t=T0+3.05;tone([425],t,1);t=T0+4.9;
  const an=(a,l,g)=>tone([2100],a,l,g);an(t,.45,.12);an(t+.46,.45,.12);an(t+.92,.4,.12);tone([1800],t+.7,.6,.07);t+=1.36;
  tone([600,3000],t,.22,.1);tone([1200],t+.24,.3,.1);tone([600,3000],t+.55,.12,.1);tone([1800],t+.7,.22,.12);t+=.95;
  const nz=(a,l,g,fr,q,am)=>{const s=this.#src(this.noise,{loop:true}),f=c.createBiquadFilter(),v=c.createGain();f.type='bandpass';f.frequency.value=fr;f.Q.value=q;v.gain.setValueAtTime(g,a);v.gain.setValueAtTime(0,a+l);s.connect(f).connect(v).connect(this.mdm);if(am){const o=c.createOscillator(),og=c.createGain();o.type='square';o.frequency.value=am;og.gain.value=g*.6;o.connect(og).connect(v.gain);o.start(a);o.stop(a+l);m.push(o)}s.start(a,Math.random());s.stop(a+l);m.push(s)};
  nz(t,.7,.34,1800,1.1,75);tone([1800,1200],t,.7,.05);t+=.74;nz(t,.42,.26,2300,1.6);t+=.45;tone([1800],t,.14,.12);nz(t+.15,T0+TOTAL-t-.2,.4,1750,.6);
  return TOTAL}
 stopModem(){if(this.mdm){const g=this.mdm.gain;g.cancelScheduledValues(0);g.setTargetAtTime(0,this.ctx.currentTime,.012)}this.modem.forEach(o=>{try{o.stop(this.ctx.currentTime+.08)}catch{}});this.modem=[]}
 // --- lyden fra TV-en: egne små vignetter gjennom en liten høyttaler. ch null = av
 tv(ch){if(!this.ctx)return;const c=this.ctx;clearTimeout(this.tvT);if(this.tvg){const g=this.tvg;g.gain.setTargetAtTime(0,c.currentTime,.03);setTimeout(()=>g.disconnect(),300);this.tvg=null}if(ch===null)return;
  const out=this.tvg=c.createGain(),bp=c.createBiquadFilter();out.gain.value=.5;bp.type='bandpass';bp.frequency.value=1150;bp.Q.value=.45;out.connect(bp).connect(this.fx);
  const note=(m,t,len,g,ty)=>{const o=c.createOscillator(),v=c.createGain();o.type=ty;o.frequency.value=440*2**((m-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(v).connect(out);o.start(t);o.stop(t+len+.02)},
   noise=(t,len,g,fr,q=1,ty='bandpass')=>{const s=this.#src(this.noise,{loop:true}),f=c.createBiquadFilter(),v=c.createGain();f.type=ty;f.frequency.value=fr;f.Q.value=q;v.gain.setValueAtTime(.0005,t);v.gain.linearRampToValueAtTime(g,t+Math.min(.01,len/4));v.gain.exponentialRampToValueAtTime(.0005,t+len);s.connect(f).connect(v).connect(out);s.start(t,Math.random());s.stop(t+len+.02)},
   laugh=(t,len,g)=>{for(let p=0;p<9;p++){const r=.17+Math.random()*.05,f=[620,760,900,1080][p%4]*(.9+Math.random()*.25);for(let x=Math.random()*.25;x<len;x+=r)noise(t+x,.12,g*Math.sin(Math.PI*Math.min(1,(x+.15)/len))*(.6+Math.random()*.6),f*(1-x*.04),5)}};
  const beach=t=>{const b=60/92,ch=[[50,57,62,66],[45,57,61,64],[47,59,62,66],[43,55,59,62]];for(let i=0;i<4;i++){const s=t+i*4*b;for(const n of ch[i])note(n,s,4*b,.05,'sawtooth');for(let k=0;k<8;k++)note(ch[i][1+k%3]+12,s+k*b/2,b*.8,.05,'square');for(let k=0;k<4;k++){if(k%2)noise(s+k*b,.22,.32,1700,.6);else{note(36,s+k*b,.2,.5,'sine')}}}
    [[0,78,1.5],[1.5,76,.5],[2,74,2],[4,76,1.5],[5.5,74,.5],[6,73,2],[8,74,1.5],[9.5,76,.5],[10,78,2],[12,79,1.5],[13.5,78,.5],[14,76,2]].forEach(([x,m,l])=>{note(m,t+x*b,l*b*1.1,.13,'sawtooth');note(m+.09,t+x*b,l*b*1.1,.09,'sawtooth')});for(let i=0;i<3;i++)noise(t+i*3.7,3.4,.1,700,.4);return 11.5},
   sit=t=>{laugh(t+.95,1.1,.16);laugh(t+4.5,.5,.1);noise(t+4.85,.4,.5,220,3);note(38,t+4.85,.42,.4,'sawtooth');note(88,t+5.05,.5,.22,'triangle');laugh(t+5.2,1,.2);laugh(t+7,1.1,.26);
    for(const[a,l,m]of[[2.6,1.95,49],[6.1,1.1,47]])for(let x=0;x<l;x+=.15)note(m+Math.sin(x*9)*4+Math.random()*3,t+a+x,.13,.2,'sawtooth');
    const s=t+7.5,b=.2;[36,,43,,45,46,47,,48,,43,,41,43,,36].forEach((m,i)=>m&&note(m+12,s+i*b,.17,.34,'square'));[60,64,67,,69,,67,64,65,,62,,67,,72,72].forEach((m,i)=>m&&note(m+12,s+i*b,.2,.13,'square'));for(let i=0;i<16;i+=2)noise(s+i*b,.07,i%4?.36:.14,2300,.7);return 11};
  noise(c.currentTime,.5,.5,2400,.3);const loop=t=>{const n=(ch?sit:beach)(t);this.tvT=setTimeout(()=>loop(t+n),Math.max(50,(t+n-c.currentTime-.25)*1e3))};loop(c.currentTime+.56)}
 hangup(){if(this.ctx){const t=this.ctx.currentTime;this.#burst(t,.05,.5,1100);this.#burst(t+.12,.03,.25,1600)}}

 // --- to deck og en crossfader. idx er decket crossfaderen heller mot; det er det trackeren i BBS-en viser.
 get song(){return this.decks[this.idx].song}
 get playing(){return this.decks.some(d=>d.on)}
 pos(){return this.decks[this.idx].pos()}
 jump(d){this.decks[this.idx].jump(d)}
 /** Spill låt i alene: crossfaderen glir over, og det andre decket stopper når den er framme. */
 play(i=this.idx){this.init();if(!this.ctx)return;const d=this.decks[i];if(!d.on)d.start(i!==this.idx&&this.playing);this.idx=i;this.xt=i;this.solo=true;this.onplay?.(true)}
 stop(){if(!this.playing)return;this.decks.forEach(d=>d.stop());this.onplay?.(false)}
 /** Dra crossfaderen for hånd, 0 = venstre deck, 1 = høyre. Går det musikk, får begge deck snurre. */
 fade(x){this.xt=null;this.solo=false;this.xf=Math.min(1,Math.max(0,x));const i=this.xf<.5?0:1,sw=i!==this.idx;this.idx=i;this.#gains();if(this.playing)this.decks.forEach(d=>d.on||d.start());if(sw)this.onplay?.(true)}
 #gains(){if(!this.ctx)return;const a=this.xf*Math.PI/2,t=this.ctx.currentTime;this.decks[0].g.gain.setTargetAtTime(this.xf>=1?0:Math.cos(a),t,.015);this.decks[1].g.gain.setTargetAtTime(Math.sin(a),t,.015)}
 /** Kalles én gang per bilde: crossfaderens gli og måleren (lydnivået etter crossfaderen, venstre og høyre, med slagene fremhevet mot snittet sl). */
 tick(dt){if(this.xt!==null){const d=this.xt-this.xf,s=dt/.7;if(Math.abs(d)<=s){this.xf=this.xt;this.xt=null;if(this.solo)this.decks[1-this.idx].stop()}else this.xf+=Math.sign(d)*s;this.#gains()}
  this.decks.forEach(d=>d.on&&d.pos());for(let k=0;k<2;k++){let v=0;if(this.an&&this.playing){this.an[k].getFloatTimeDomainData(this.buf);let q=0;for(const x of this.buf)q+=x*x;const db=10*Math.log10(q/this.buf.length+1e-9);const r=Math.min(1,Math.max(0,(db+27)/21));this.sl[k]+=(r-this.sl[k])*(1-Math.exp(-dt*1.2));v=Math.min(1,Math.max(0,r+(r-this.sl[k])*3))}this.m[k]=Math.max(v,this.m[k]-dt*2.2)}}
 vu(c){const d=this.decks[this.idx],t=d.on?Math.min(1,(d.cur?.vu[c]||0)*1.6):0;return this.v[c]=Math.max(t,this.v[c]*.88)}
 level(){return(this.m[0]+this.m[1])/2}
}

/** Ett deck: egen modulspiller i egen tråd, og eget volum inn i crossfaderen. */
class Deck{
 constructor(a,i){this.a=a;this.i=i;this.on=false;this.song=null;this.gen=0;this.next=0;this.srcs=[];this.hist=[]}
 async load(){if(this.song||this.loading)return;this.loading=true;const err=e=>{this.loading=false;this.a.onerr?.(e)};
  if(!this.w){this.w=new Worker(new URL('./player.worker.js',import.meta.url),{type:'module'});this.w.onerror=e=>err(e.message||'spilleren startet ikke');
   this.w.onmessage=({data:m})=>{if(m.cmd==='meta'){this.song={...m,title:SONGS[this.i].title};this.loading=false;if(this.on){this.next=0;this.#pump()}}else if(m.cmd==='audio'){if(m.gen!==this.gen)return;this.asked=false;if(this.on)this.#queue(m)}else if(m.cmd==='err')err(m.msg)}}
  try{this.w.postMessage({cmd:'load',id:this.i,data:(await SONGS[this.i].load()).default})}catch{err('fant ikke låten')}}
 start(top){if(this.on)return;this.on=true;this.next=0;if(!this.song)this.load();else{if(top){this.w.postMessage({cmd:'seek',ord:0});this.cur=null}this.#pump()}}
 stop(){if(!this.on)return;const p=this.pos();this.on=false;clearTimeout(this.tm);this.#seek(p.ord)}
 jump(d){if(!this.song)return;const n=this.song.order.length,o=(this.pos().ord+d+n)%n;this.#seek(o);this.cur={ord:o,row:0,vu:[]};this.#pump()}
 #seek(ord){this.gen++;this.asked=false;this.srcs.forEach(s=>{try{s.stop()}catch{}});this.srcs=[];this.hist=[];this.next=0;if(this.song)this.w.postMessage({cmd:'seek',ord})}
 #queue(m){const c=this.a.ctx,n=m.A.length,b=c.createBuffer(2,n,c.sampleRate);b.copyToChannel(m.A,0);b.copyToChannel(m.B,1);const s=c.createBufferSource();s.buffer=b;s.connect(this.g);
  if(this.next<c.currentTime+.02)this.next=c.currentTime+.08;s.start(this.next);this.srcs.push(s);s.onended=()=>{this.srcs=this.srcs.filter(x=>x!==s)};
  const step=n/m.info.length/c.sampleRate;m.info.forEach((x,i)=>this.hist.push({t:this.next+i*step,...x}));this.next+=n/c.sampleRate;this.#pump()}
 #pump(){clearTimeout(this.tm);if(!this.on)return;const c=this.a.ctx;if(this.song&&!this.asked&&this.next<c.currentTime+1.3){this.asked=true;this.w.postMessage({cmd:'render',sr:c.sampleRate,blocks:16,gen:this.gen})}this.tm=setTimeout(()=>this.#pump(),120)}
 pos(){const c=this.a.ctx,now=c?c.currentTime-(c.outputLatency||0):0;while(this.hist.length&&this.hist[0].t<=now)this.cur=this.hist.shift();return this.cur||{ord:0,row:0,vu:[]}}
}

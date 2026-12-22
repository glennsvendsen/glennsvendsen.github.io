// Digital Motion BBS: DOS -> oppringing -> PCBoard-aktig hovedmeny.
import {ART} from './art.js';import {ABORT,decode} from './term.js';import {SONGS} from './audio.js';import {t as L} from './lang.js';import {Dos} from './dos.js';
const DESC_EN={'DM-JODA.ANS':'Logo for Digital Motion','DM-FISH.ANS':'The fish. Greets: vermin, tektronix, pyx, id X','DM-DRKL.ASC':'ASCII logo, "i\'m just norwegian"','DM-TX.ANS':'Logo in cyan, white and green','DM-HEAD.ANS':'Two heads and a sun. "-hm!"','DM-SKEL.ANS':'100% original ansis, 1996','RX-DRKL.ASC':'ASCII collab, +o falcon'};
const NUMBER='22259784';                       // nummeret slik det står i ansiene
const line=(c='─',n=78)=>c.repeat(n),pad=(s,n)=>(s+' '.repeat(n)).slice(0,n);
const num=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');

/* ===== TEKSTENE: rediger fritt. Maks 76 tegn per linje. @X0B = lys cyan osv. (@X<bakgrunn><farge>) ===== */
export const BULLETINS=[
 ['Om Digital Motion',[
  '@X0FDigital Motion@X07 var en BBS: en datamaskin andre ringte til med modem.',
  'Node 1 hadde egen linje. Node 2 var ofte telefonen til mutter og fatter.',
  '',
  'Basen kjørte fra gutterommet mitt. Jeg var sysop under navnet @X0Brexazy@X07.',
  '',
  'Her ble det delt ansi, ascii og musikk, lenge før noen av oss hadde nettside.',
  'Logoene du ser, er tegnet for basen av folk i scenen den gangen.']],
 ['Telefonregningen',[
  'Jeg ringte baser i USA. Fra Norge. Ofte, og lenge.',
  '',
  'En gang på nittitallet kom regningen. @X0CDen var uanstendig høy.@X07',
  'Mutter og fatter eide linja, så de fikk konvolutten også.',
  '',
  'Unnskyld. Og takk for lånet av node 2.']],
 ['ANSI, ASCII og ACiD',[
  'En ansi er et bilde laget av tekst: 80 tegn i bredden, @X0C1@X0E6@X07 farger og en',
  'håndfull blokker, @X0B░▒▓█▄▀▌▐@X07. Alt annet måtte du få til selv.',
  '',
  'Gruppene samlet arbeidene i pakker som gikk fra base til base over modem.',
  '@X0FACiD@X07, startet i 1990, ble en av de mest kjente. Jeg var medlem der og i',
  'noen av de andre store gruppene.']],
 ['Tracking',[
  'Jeg laget også musikk i tracker. Notene ruller nedover skjermen, én kolonne',
  'per kanal, og hver lyd er et lite opptak som spilles av i ulik tonehøyde.',
  '',
  '@X0Eeternal@X07      laget som Rexazy.ACiD for pHluid, november 1996. 16 kanaler.',
  '@X0Eacid people@X07  utgitt under Triloxy, TLY Musax 1996. 18 kanaler.',
  '',
  'Instrumentlista var stedet for beskjeder. I eternal står det:',
  '@X0B"call +4722259784 (data) for music,ppe\'s etc..."@X07',
  '',
  'Tast @X0EM@X07 i hovedmenyen for å høre dem.']],
 ['Det som ble igjen',[
  'Jeg tror de årene har formet meg en del.',
  '',
  'Å lage noe innenfor trange rammer. Å dele det før det var perfekt.',
  'Å lære av folk du bare kjente ved et kallenavn. Å holde noe i gang fordi',
  'noen kanskje ringer i kveld.',
  '',
  'Takk for at du ringte.   @X0B-rexazy']]
];
export const BULLETINS_EN=[
 ['About Digital Motion',[
  '@X0FDigital Motion@X07 was a BBS: a computer that other people called by modem.',
  'Node 1 had its own line. Node 2 was often my parents\' phone.',
  '',
  'It ran from my bedroom. I was the sysop, under the name @X0Brexazy@X07.',
  '',
  'Ansi, ascii and music were traded here long before any of us had a website.',
  'The logos you see were drawn for the board by people in the scene.']],
 ['The phone bill',[
  'I called boards in the US. From Norway. Often, and for hours.',
  '',
  'Once in the nineties, the bill arrived. @X0CIt was indecently high.@X07',
  'My parents owned the line, so they got the envelope too.',
  '',
  'Sorry. And thanks for the loan of node 2.']],
 ['ANSI, ASCII and ACiD',[
  'An ansi is a picture made of text: 80 characters wide, @X0C1@X0E6@X07 colours and a',
  'handful of blocks, @X0B░▒▓█▄▀▌▐@X07. Everything else was up to you.',
  '',
  'Groups collected the work in packs that travelled from board to board.',
  '@X0FACiD@X07, founded in 1990, became one of the best known. I was a member',
  'there and in a few of the other big groups.']],
 ['Tracking',[
  'I also made music in a tracker. The notes scroll down the screen, one',
  'column per channel, and each sound is a tiny sample played at many pitches.',
  '',
  '@X0Eeternal@X07      made as Rexazy.ACiD for pHluid, November 1996. 16 channels.',
  '@X0Eacid people@X07  released under Triloxy, TLY Musax 1996. 18 channels.',
  '',
  'The instrument list was where you left messages. In eternal it says:',
  '@X0B"call +4722259784 (data) for music,ppe\'s etc..."@X07',
  '',
  'Press @X0EM@X07 in the main menu to hear them.']],
 ['What stayed with me',[
  'I think those years shaped me quite a bit.',
  '',
  'Making something within tight limits. Sharing it before it was perfect.',
  'Learning from people you only knew by a handle. Keeping something running',
  'because somebody might call tonight.',
  '',
  'Thanks for calling.   @X0B-rexazy']]
];

export class BBS{
 constructor(term,audio,ui){this.t=term;this.a=audio;this.ui=ui;this.user='';this.online=false;this.run=0;this.pc=new Dos(this)}
 hints(...h){this.ui.hints(h)}
 async start(fn){const id=++this.run;this.t.abort();this.a.stopModem();try{await fn.call(this)}catch(e){if(e!==ABORT)throw e}return id===this.run}
 // --- mens ingen sitter ved skjermen: ansiene ruller
 attract(){return this.start(async()=>{const t=this.t;this.online=false;this.ui.led('CD',false);t.cursor=false;t.cps=3000;for(let i=0;;i=(i+1)%ART.length){t.clear();await t.art(ART[i]);await t.sleep(5.5)}})}
 /** resume: tegn på nytt etter språkbytte uten å ringe opp igjen */
 session(resume){return this.start(async()=>{const t=this.t;t.cursor=true;t.cps=3600;for(;;){const r=resume&&this.online;resume=false;if(!r)await this.dos();await this.board(r)}})}

 async dos(){const t=this.t;this.online=false;this.ui.led('CD',false);this.ui.led('OH',false);t.clear();
  const keys=()=>this.hints([L('Ring opp','Dial'),L('cmd:RING','cmd:DIAL')],['Tracker','cmd:TRACKER'],['HELP','cmd:HELP'],['DIR','cmd:DIR'],['TREE','cmd:TREE']);keys();this.pc.cwd=['DM'];
  await t.ln(L('@X07Starter MS-DOS...\n','@X07Starting MS-DOS...\n'));await t.sleep(.35);
  await t.ln('C:\\>cd dm\n');
  await t.ln('@X0B  D@X03igital Motion   @X08▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄\n');
  await t.ln(L('@X0F  RING    @X07  Ring opp basen, 14 400 bit/s','@X0F  DIAL    @X07  Call the board, 14,400 bit/s'));
  await t.ln(L('@X0F  TRACKER @X07  Åpne trackeren','@X0F  TRACKER @X07  Open the tracker'));
  await t.ln(L('@X0F  HELP    @X07  Flere kommandoer\n','@X0F  HELP    @X07  More commands\n'));
  for(let first=true;;first=false){keys();await t.out('@X07'+this.pc.prompt);const c=await t.line(56,this.pc.old);
   if(first&&!c.trim()||await this.pc.run(c)==='dial'){await this.dial();return}}}

 async dial(){const t=this.t;this.hints([L('Hopp over','Skip'),'Enter']);t.clear();
  await t.ln('@X1F'+pad(' TERMINAL   COM2  14400-8-N-1   ANSI-BBS',80).slice(0,79)+'@X07\n');
  await t.ln('ATZ');await t.sleep(.3);await t.ln('OK');await t.sleep(.2);
  this.ui.led('OH',true);const len=this.a.dial(NUMBER);await t.out('ATDT ');
  await t.sleep(.9);for(const d of NUMBER){await t.out(d);await t.sleep(.115)}await t.ln();
  await t.sleep(1.6);await t.ln('@X08RINGING@X07');await t.sleep(Math.max(2,len-3.9));this.a.stopModem();
  await t.ln('@X0FCONNECT 14400/ARQ/V32BIS/LAPM/V42BIS@X07\n');this.ui.led('CD',true);this.online=true;this.t0=Date.now();await t.sleep(.5)}

 async board(resume){const t=this.t;if(!resume){
  await t.ln('@X0FPCBoard (R)  -  Digital Motion  -  Node 1@X07\n');
  await t.ln('@X07Do you want graphics (Enter)=yes? @X0Fyes@X07');await t.sleep(.25);
  this.hints(['Enter','Enter']);
  await t.out(`@X0EWhat is your handle (Enter)=${L('GJEST','GUEST')}? @X0F`);const n=(await t.line(20)).trim();this.user=n||L('GJEST','GUEST');
  await t.ln(`\n@X0AWelcome to Digital Motion, @X0F${this.user}@X0A. Sysop is rexazy.@X07\n`);await t.sleep(.8);
  t.clear();await t.art(ART[0]);await this.more()}
  let ok=await this.menu();
  for(;;){if(ok==='bye')return;ok=await this.menu()}}
 async more(){const t=this.t;this.hints(['Enter','Enter']);await t.out('@X0EPress (Enter) to continue? @X07');t.keys=[];await t.key();await t.ln()}
 left(){return Math.max(1,60-((Date.now()-this.t0)/6e4|0))}

 async menu(){const t=this.t;t.bottom=25;t.cursor=true;t.clear();
  this.hints([L('Ansier','Ansis'),'v'],[L('Filer','Files'),'f'],[L('Bulletiner','Bulletins'),'b'],[L('Musikk','Music'),'m'],[L('Pålogget','Online'),'w'],['Sysop','o'],[L('Legg på','Hang up'),'g']);
  const I=72,len=x=>x.replace(/@X[0-9A-F]{2}/g,'').length,fit=(x,at)=>x+at+' '.repeat(Math.max(0,I-len(x)));
  const wall=(x,at='@X07')=>t.ln(`  @X04▐@X0C▌${at}${fit(x,at)}@X0C▐@X04▌`),edge=c=>t.ln(`  @X04${c.repeat(3)}@X0C${c.repeat(9)}@X0F${c.repeat(c==='▄'?5:1)}@X0C${c.repeat(c==='▄'?47:51)}@X04${c.repeat(12)}`);
  const row=(k,a,k2,b)=>wall(`   @X08[@X0F${k}@X08] @X07${pad(a,31)}@X08[@X0F${k2}@X08] @X07${b}`);
  await t.ln();await edge('▄');
  await wall(`@X4F   D i g i t a l   M o t i o n   @X4C▓▓▒▒░░@X4F            +47 ${NUMBER}`,'@X4F');
  await t.ln('  @X04▐@X0C▌@X04'+'▀'.repeat(I)+'@X0C▐@X04▌');
  await wall('');
  await row('V',L('Vis ansi og ascii','View ansi and ascii'),'M',L('Musikk: åpne trackeren','Music: open the tracker'));
  await row('F',L('Filområder','File areas'),'W',L('Hvem er pålogget','Who is online'));
  await row('B',L('Bulletiner','Bulletins'),'O',L('Tilkall sysop','Page the sysop'));
  await row('J',L('Bytt konferanse','Join conference'),'G',L('Legg på røret','Goodbye, hang up'));
  await wall('');await edge('▀');
  await t.ln('@X08   "more affils than you can imagine"\n');
  for(;;){await t.out(`@X0E(${this.left()} min. left) Main Board Command? @X0F`);const k=(await t.key()).toLowerCase();
   if(k.length>1&&k!=='enter')continue;await t.ln(k==='enter'?'':k);
   switch(k){
    case'v':await this.gallery(0);return;
    case'f':await this.files();return;
    case'b':await this.bulletins();return;
    case'm':await this.tracker();return;
    case'w':await this.who();break;
    case'o':await this.page();break;
    case'j':await t.ln(L('\n@X07Du er i konferanse @X0F0, Main Board@X07. Det er den eneste.\n','\n@X07You are in conference @X0F0, Main Board@X07. It is the only one.\n'));break;
    case'g':await this.bye();return'bye';
    case'enter':case'h':case'?':return;
    default:await t.ln('@X0CInvalid entry, please try again...@X07\n')}}}

 async who(){const t=this.t;await t.ln(L('\n@X0B Node  Status                Bruker','\n@X0B Node  Status                User'));await t.ln('@X03 ────  ────────────────────  ────────────────────────');await t.ln(`@X0F    1  @X0AAvailable for CHAT@X07    @X0F${this.user}@X07`);await t.ln(L('@X0F    2  @X0CUnavailable@X07           @X08mutter snakker i telefonen@X07','@X0F    2  @X0CUnavailable@X07           @X08mum is on the phone@X07'));await t.ln()}
 async page(){const t=this.t;await t.out(L('\n@X0ETilkaller rexazy (Ctrl-K stopper) @X0F','\n@X0EPaging rexazy (Ctrl-K stops) @X0F'));for(let i=0;i<6;i++){this.a.beep(880,.11);await t.out('·');await t.sleep(.28)}
  await t.ln(L('\n@X07Sysop svarer ikke. Klokka er mye, og det er skole i morgen.\n','\n@X07The sysop does not answer. It is late, and there is school tomorrow.\n'))}
 async bye(){const t=this.t;this.hints();await t.ln(`\n@X0AThanks for calling Digital Motion, @X0F${this.user}@X0A!@X07\n`);await t.sleep(.8);this.a.hangup();this.ui.led('CD',false);this.ui.led('OH',false);this.online=false;await t.ln('@X07NO CARRIER');await t.sleep(1.6)}

 async bulletins(){const t=this.t,B=L(BULLETINS,BULLETINS_EN);for(;;){t.clear();this.hints(...B.map((b,i)=>[b[0],String(i+1)]),[L('Meny','Menu'),'q']);
   await t.ln(L('\n@X0B  Bulletiner','\n@X0B  Bulletins'));await t.ln('@X03  '+line('─',74)+'\n');for(let i=0;i<B.length;i++)await t.ln(`@X0F   ${i+1}  @X07${B[i][0]}`);
   await t.out(L(`\n@X0E  Nummer (1-${B.length}), Q = meny? @X0F`,`\n@X0E  Number (1-${B.length}), Q = menu? @X0F`));const k=(await t.key()).toLowerCase();if(k==='q'||k==='enter'||k==='escape')return;const b=B[k-1];if(!b)continue;
   t.clear();await t.ln('\n@X0F  '+b[0]);await t.ln('@X03  '+line('▀',b[0].length)+'\n');const c=t.cps;t.cps=900;for(const l of b[1])await t.ln('@X07  '+l);t.cps=c;await t.out('\n  ');await this.more()}}

 async files(){const t=this.t;for(;;){t.clear();this.hints(...ART.map((a,i)=>[a.name,String(i+1)]),...SONGS.map((s,i)=>[s.file,String(ART.length+i+1)]),[L('Meny','Menu'),'q']);
   await t.ln(L('\n@X0F  Filområde 1: ANSI og ASCII','\n@X0F  File area 1: ANSI and ASCII'));await t.ln('@X03  '+line('─',74));
   for(let i=0;i<ART.length;i++){const a=ART[i];await t.ln(`@X0F  ${i+1} @X0E${pad(a.name,13)}@X0A${num(a.size).padStart(7)} @X07  ${L(a.desc,DESC_EN[a.name]).slice(0,48)}`);if(a.by)await t.ln(`@X08                           ${L('av','by')} @X0B${a.by}`)}
   await t.ln(L('\n@X0F  Filområde 2: Moduler','\n@X0F  File area 2: Modules'));await t.ln('@X03  '+line('─',74));for(let i=0;i<SONGS.length;i++){const m=SONGS[i];await t.ln(`@X0F  ${ART.length+i+1} @X0E${pad(m.file,13)}@X0A${num(m.size).padStart(7)} @X07  ${m.title}. ${L(m.desc,m.en)}`)}
   await t.out(L(`\n@X0E  Åpne nummer (1-${ART.length+SONGS.length}), Q = meny? @X0F`,`\n@X0E  Open number (1-${ART.length+SONGS.length}), Q = menu? @X0F`));const k=(await t.key()).toLowerCase();if(k==='q'||k==='enter'||k==='escape')return;if(ART[k-1])await this.gallery(k-1);else if(SONGS[k-1-ART.length])await this.tracker(k-1-ART.length)}}

 async gallery(i){const t=this.t;const bar=(a,s)=>{const m=a.rows>24?L('  ↑↓ rull','  ↑↓ scroll'):'';t.str(0,24,pad(` ${i+1}/${ART.length}  ${a.name}${a.by?L('  av ','  by ')+a.by:''}`,46)+pad(L(`${m}  ←→ bla  Q meny`,`${m}  ←→ browse  Q menu`),34),0x70)};
  for(;;){const a=ART[i],d=decode(a);t.bottom=25;t.cls();t.bottom=24;t.cursor=false;this.hints([L('◀ Forrige','◀ Previous'),'ArrowLeft'],[L('Neste ▶','Next ▶'),'ArrowRight'],...(a.rows>24?[['▲','ArrowUp'],['▼','ArrowDown']]:[]),[L('Meny','Menu'),'q']);bar(a);
   t.fast=false;await t.art(a);
   let top=Math.max(0,a.rows-23);const paint=()=>{for(let y=0;y<24;y++)for(let x=0;x<80;x++){const o=((y+top)*80+x)*2;y+top<a.rows?t.set(x,y,d[o],d[o+1]):t.set(x,y,32,7)}};
   for(;;){const k=await t.key();const mx=Math.max(0,a.rows-24);
    if(k==='ArrowDown'||k==='PageDown'){top=Math.min(mx,top+(k[0]==='P'?20:3));paint();continue}
    if(k==='ArrowUp'||k==='PageUp'){top=Math.max(0,top-(k[0]==='P'?20:3));paint();continue}
    if(k==='ArrowRight'||k===' '||k==='Enter'){i=(i+1)%ART.length;break}
    if(k==='ArrowLeft'){i=(i+ART.length-1)%ART.length;break}
    if(k==='q'||k==='Q'||k==='Escape'){t.bottom=25;t.cursor=true;return}}}}

 // --- tracker i tekstmodus, i Fasttracker-ånd
 async tracker(sel){const t=this.t,A=this.a;t.bottom=25;t.cls();t.cursor=false;
  this.hints([L('Spill / stopp','Play / stop'),' '],...SONGS.map(s=>[s.title,s.key]),[L('◀ Kanaler','◀ Channels'),'ArrowLeft'],[L('Kanaler ▶','Channels ▶'),'ArrowRight'],[L('Forrige del','Previous part'),'PageUp'],[L('Neste del','Next part'),'PageDown'],[L('Avslutt','Quit'),'q']);
  if(sel!==undefined&&(sel!==A.idx||!A.playing)){A.play(sel)}else if(!A.playing)A.play();
  let live=true,off=0,ins=0,insT=performance.now(),err='';A.onerr=m=>err=m;const NN=['C-','C#','D-','D#','E-','F-','F#','G-','G#','A-','A#','B-'],VIS=7,W=11,hx=n=>n.toString(16).toUpperCase(),p2=n=>String(n).padStart(2,'0');
  const box=(x,y,w,h)=>{t.fill(x,y,w,h,32,0x70);for(let i=0;i<w;i++){t.set(x+i,y,0xdf,0x7f);t.set(x+i,y+h-1,0xdc,0x78)}};
  t.fill(0,0,80,25,32,0x07);box(0,0,27,10);box(27,0,53,10);
  const draw=()=>{const S=A.song,p=A.pos(),me=SONGS[A.idx];
   t.str(2,1,pad(me.title,23),0x74);t.str(2,2,pad(me.file+'  '+num(me.size),23),0x78);
   if(!S){t.str(2,4,pad(err?L('Feil: ','Error: ')+err:L('Leser modul...','Loading module...'),23),0x74);t.fill(28,1,51,8,32,0x70);t.fill(0,10,80,15,32,7);return}
   const pat=S.patterns[S.order[p.ord]],row=(y,a,b)=>{t.str(2,y,pad(a,11),0x70);t.str(13,y,pad(b,12),0x71)};
   row(4,L('Posisjon','Position'),`${p2(p.ord)} / ${p2(S.order.length)}`);row(5,L('Mønster','Pattern'),p2(S.order[p.ord]??0));row(6,L('Rad','Row'),p2(p.row));row(7,L('Kanaler','Channels'),`${S.ch}  (${off+1}-${Math.min(S.ch,off+VIS)})`);t.str(2,8,A.playing?L('► spiller ','► playing '):L('■ stoppet ','■ stopped '),0x74);
   // instrumentnavnene var stedet for beskjeder
   const last=S.names.reduce((m,n,i)=>n.trim()?i+1:m,0),pages=[];for(let i=0;i<last;i+=16)if(S.names.slice(i,i+16).some(n=>n.trim()))pages.push(i);
   if(performance.now()-insT>9000){ins++;insT=performance.now()}const base=pages[ins%pages.length]||0;
   for(let i=0;i<16;i++){const x=28+(i>>3)*26,y=1+i%8,k=base+i;k<S.names.length?t.str(x,y,`@X78${p2(k+1)} @X70${pad(S.names[k].replace(/@X/g,'@ X'),22)}`):t.str(x,y,pad('',25),0x70)}
   // VU
   t.fill(0,10,80,2,32,7);for(let c=0;c<S.ch;c++){const v=A.vu(c),w=Math.floor(76/S.ch),n=Math.round(v*4),x=3+c*w;for(let k=0;k<w-1;k++){t.set(x+k,11,n>1?0xdb:n?0xdc:0xc4,n?0x0a:0x08);t.set(x+k,10,n>3?0xdb:n>2?0xdc:32,n>3?0x0e:0x0a)}}
   for(let y=12;y<25;y++){const r=p.row+y-18,on=y===18,bg=on?0x10:0;t.fill(0,y,80,1,32,bg|7);if(!pat||r<0||r>=pat.rows)continue;t.str(0,y,p2(r),bg|(on||r%4===0?14:6));
    for(let v=0;v<VIS;v++){const c=v+off,x=3+v*W;t.set(x-1,y,0xb3,bg|(on?9:8));if(c>=S.ch)continue;const o=(r*S.ch+c)*6,n=pat.d[o],i=pat.d[o+1],ve=pat.d[o+2],e=pat.d[o+3],vo=pat.d[o+4],pr=pat.d[o+5];
     t.str(x,y,n===0?'···':n>120?'===':NN[(n-1)%12]+((n-1)/12|0),bg|(n?15:8));t.set(x+3,y,32,bg|7);t.str(x+4,y,i?p2(i):' ·',bg|(i?11:8));
     const s=e||pr?String.fromCharCode(e||48)+hx(pr>>4)+hx(pr&15):ve?'v'+p2(vo):'···';t.str(x+7,y,s,bg|(e||pr?13:ve?10:8))}}};
  const loop=()=>{if(!live)return;draw();setTimeout(loop,33)};loop();
  try{for(;;){const k=await t.key(),S=A.song;if(k===' '||k==='Enter')A.playing?A.stop():A.play();else if(k==='ArrowRight')off=Math.min(Math.max(0,(S?.ch||8)-VIS),off+1);else if(k==='ArrowLeft')off=Math.max(0,off-1);
   else if(k==='PageDown')A.jump(1);else if(k==='PageUp')A.jump(-1);else if(k==='ArrowDown'||k==='ArrowUp'){ins+=1;insT=performance.now()}
   else if(k==='q'||k==='Q'||k==='Escape')break;else{const i=SONGS.findIndex(s=>s.key===k);if(i>=0&&(i!==A.idx||!A.playing)){err='';off=0;ins=0;insT=performance.now();A.play(i)}}}}finally{live=false;t.cursor=true}
  t.cls()}
}

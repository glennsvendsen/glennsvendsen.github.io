// En liten DOS for moro skyld. Alt skjer i minnet: slettede filer er tilbake når siden lastes på nytt.
import {ART} from './art.js';import {SONGS} from './audio.js';import {t as L} from './lang.js';
const pad=(s,n)=>(s+' '.repeat(n)).slice(0,n),num=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');
const F=(size,x={})=>({size,...x}),T=f=>({get size(){return f().join('\r\n').length},text:f}),D=(o={})=>({dir:o});

/* ===== FILENE: rediger fritt. T(...) er tekstfiler, maks 78 tegn per linje. ===== */
const make=()=>D({
 DOS:D({'EDIT.COM':F(413),'FORMAT.COM':F(22974),'MEM.EXE':F(32502),'QBASIC.EXE':F(194309),'TREE.COM':F(6945),'UNDELETE.EXE':F(26416)}),
 DM:D({...Object.fromEntries(ART.map(a=>[a.name,F(a.size,{art:a})])),...Object.fromEntries(SONGS.map((s,i)=>[s.file,F(s.size,{song:i})])),
  'RING.EXE':F(48212,{run:'dial'}),'TRACKER.EXE':F(131584,{run:'tracker'}),
  'README.TXT':T(()=>L(['Digital Motion','','RING ringer opp basen. TRACKER spiller musikken.','TYPE DM-JODA.ANS viser en ansi rett på skjermen.','','Ikke skriv FORMAT C:'],['Digital Motion','','DIAL calls the board. TRACKER plays the music.','TYPE DM-JODA.ANS shows an ansi right on the screen.','','Do not type FORMAT C:']))}),
 'REGNING.TXT':T(()=>L(['TELEFONREGNING','','Samtaler til USA ........ altfor mange','Tid på døgnet ........... natt','Beløp ................... uanstendig','','Betales av: mutter og fatter','Skyldig:    rexazy'],['PHONE BILL','','Calls to the USA ........ far too many','Time of day ............. night','Amount .................. indecent','','Paid by:  my parents','Guilty:   rexazy'])),
 'COMMAND.COM':F(54645),
 'AUTOEXEC.BAT':T(()=>['@ECHO OFF','PROMPT $P$G','PATH C:\\DOS;C:\\DM','SET BLASTER=A220 I5 D1 T4','LH C:\\DOS\\MOUSE.COM','CD DM']),
 'CONFIG.SYS':T(()=>['DEVICE=C:\\DOS\\HIMEM.SYS','DEVICE=C:\\DOS\\EMM386.EXE NOEMS','DOS=HIGH,UMB','FILES=40','BUFFERS=20'])
});

export class Dos{
 constructor(bbs){this.b=bbs;this.root=make();this.cwd=['DM'];this.gone=[];this.old=[]}
 get prompt(){return'C:\\'+this.cwd.join('\\')+'>'}
 parts(p){p=p.toUpperCase().replace(/\//g,'\\').replace(/^C:/,'');const o=p[0]==='\\'?[]:[...this.cwd];for(const s of p.split('\\')){if(!s||s==='.')continue;if(s==='..')o.pop();else o.push(s)}return o}
 at(o){let n=this.root;for(const s of o){n=n?.dir&&Object.hasOwn(n.dir,s)?n.dir[s]:undefined;if(!n)return}return n}
 /** mappe + treff for et mønster som *.ANS */
 match(p){const o=this.parts(p),n=this.at(o);if(n?.dir)return{path:o,dir:n.dir,names:Object.keys(n.dir),whole:true};const pat=o.pop()||'*',d=this.at(o)?.dir;if(!d)return;
  const re=new RegExp('^'+(pat==='*.*'?'*':pat).replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$');return{path:o,dir:d,names:Object.keys(d).filter(k=>re.test(k))}}

 /** Kjører én linje. Returnerer 'dial' når basen skal ringes opp. */
 async run(raw){
  const t=this.b.t,a=this.b.a,say=(...x)=>t.ln('@X07'+x.join('\n')),missing=()=>say(L('Finner ikke filen\n','File not found\n'));
  const s=raw.trim().replace(/@X/gi,'@ X');if(!s)return;
  let[,c,r]=/^([^\s\\/.]+|\S+)\s*(.*)$/.exec(s);c=c.toLowerCase();
  if(/^[a-z]:$/i.test(s)){if(c==='c:')return;
   for(;;){a.disk(6);await t.sleep(.7);await say(L(`\nIkke klar ved lesing av stasjon ${c[0].toUpperCase()}`,`\nNot ready reading drive ${c[0].toUpperCase()}`));await t.out(L('Avbryt, Prøv igjen, Ignorer? ','Abort, Retry, Fail? '));const k=(await t.key()).toLowerCase();await t.ln(k.length===1?k:'');if(k!==L('p','r'))break}
   return say('')}
  const args=r.split(/\s+/).filter(x=>x&&x[0]!=='/'),wide=/\/w/i.test(r),p=args[0];
  switch(c){
   case'help':case'?':case L('hjelp','help'):return say('',
    L('@X0FRING@X07      ring opp basen           @X0FTYPE@X07 fil    vis en fil, også ansi','@X0FDIAL@X07      call the board           @X0FTYPE@X07 file   show a file, ansi too'),
    L('@X0FTRACKER@X07   åpne trackeren           @X0FTREE@X07        vis mappene','@X0FTRACKER@X07   open the tracker         @X0FTREE@X07        show the folders'),
    L('@X0FDIR@X07       vis filene               @X0FDEL@X07 fil     slett en fil','@X0FDIR@X07       list the files           @X0FDEL@X07 file    delete a file'),
    L('@X0FCD@X07 mappe  bytt mappe               @X0FUNDELETE@X07    angre slettingen','@X0FCD@X07 dir    change folder            @X0FUNDELETE@X07    bring it back'),
    L('@X0FMEM@X07       hvor mye minne er igjen  @X0FCLS@X07         tøm skjermen','@X0FMEM@X07       how much memory is left  @X0FCLS@X07         clear the screen'),
    L('\nOgså: VER, VOL, DATE, TIME, ECHO, MD, REN. Noen flere finner du selv.\n','\nAlso: VER, VOL, DATE, TIME, ECHO, MD, REN. A few more are yours to find.\n'));
   case'cls':t.clear();return;
   case'ver':return say(L('\nMS-DOS versjon 6.22\n','\nMS-DOS Version 6.22\n'));
   case'vol':return say(L('\n Volumet i stasjon C er DIGITAL\n','\n Volume in drive C is DIGITAL\n'));
   case'date':case'time':{const d=new Date();if(c==='time')return say(L('Klokka er ','Current time is ')+d.toTimeString().slice(0,8)+'\n');d.setFullYear(1996);return say(L('Dagens dato er ','Current date is ')+d.toLocaleDateString(L('nb','en-US'),{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'})+'\n')}
   case'echo':return say(r?r+'\n':L('ECHO er på\n','ECHO is on\n'));
   case'cd':case'chdir':{if(!p&&!/^cd[\\/.]/i.test(s))return say(this.prompt.slice(0,-1)+'\n');const o=this.parts(p||s.slice(c.length));if(!this.at(o)?.dir)return say(L('Ugyldig mappe\n','Invalid directory\n'));this.cwd=o;return say('')}
   case'dir':case'ls':{const m=this.match(p||'.');a.disk(4);await say(L('\n Volumet i stasjon C er DIGITAL','\n Volume in drive C is DIGITAL'),L(' Innhold i ',' Directory of ')+'C:\\'+(m?.path||[]).join('\\')+'\n');if(!m?.names.length)return missing();
    const line=k=>{const i=k.lastIndexOf('.'),n=m.dir[k];return' '+pad(i<0?k:k.slice(0,i),9)+pad(i<0?'':k.slice(i+1),4)+(n.dir?' <DIR>     ':num(n.size).padStart(11))};
    if(wide)for(let i=0;i<m.names.length;i+=5)await say(m.names.slice(i,i+5).map(k=>pad(m.dir[k].dir?`[${k}]`:k,15)).join(''));else for(const k of m.names)await say(line(k));
    const f=m.names.map(k=>m.dir[k]).filter(n=>!n.dir);return say(`${String(f.length).padStart(9)} ${L('fil(er)','file(s)')}  ${num(f.reduce((x,n)=>x+n.size,0)).padStart(11)} byte`+L('','s'),L('                    11 640 832 byte ledig\n','                    11 640 832 bytes free\n'))}
   case'tree':{await say('C:\\');const w=async(n,q)=>{const e=Object.keys(n.dir).filter(k=>n.dir[k].dir);for(let i=0;i<e.length;i++){const z=i===e.length-1;await say(q+(z?'└───':'├───')+e[i]);await w(n.dir[e[i]],q+(z?'    ':'│   '))}};await w(this.root,'');return say('')}
   case'type':case'more':case'edit':{if(!p)return say(L('Mangler filnavn\n','Required parameter missing\n'));const n=this.at(this.parts(p));if(!n||n.dir)return missing();a.disk(5);
    if(n.art){await t.art(n.art);return say('')}if(n.text)return say(...n.text().map(x=>x.replace(/@X/g,'@ X')),'');
    const G='☺♥♪♫►◄↕▲▼░▒▓│┤╣║╗╝└┴┬├─┼╚╔╩╦╠═╬█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±MZ!?$%&#';let x='MZ';for(let i=0;i<420;i++)x+=Math.random()<.2?' ':[...G][Math.random()*[...G].length|0];a.beep(880,.12);await say(x);a.beep(880,.12);return say(L('\nDet der var ikke tekst.\n','\nThat was not text.\n'))}
   case'del':case'erase':case'deltree':{if(!p)return say(L('Mangler filnavn\n','Required parameter missing\n'));const m=this.match(p),f=m?.names.filter(k=>!m.dir[k].dir)||[];if(!f.length)return missing();
    if(f.length>1){await say(L('Alle disse filene blir slettet!','All these files will be deleted!'));if(!await this.yes(L('Er du sikker (J/N)? ','Are you sure (Y/N)? ')))return say('')}
    a.disk(8);this.gone=f.map(k=>[m.dir,k,m.dir[k]]);for(const k of f)delete m.dir[k];return say(L(`${f.length} slettet. UNDELETE henter tilbake.\n`,`${f.length} deleted. UNDELETE brings it back.\n`))}
   case'undelete':{const g=this.gone;if(!g.length)return say(L('Ingenting å hente tilbake\n','Nothing to bring back\n'));a.disk(8);for(const[d,k,n]of g)if(!Object.hasOwn(d,k))d[k]=n;this.gone=[];return say(L(`${g.length} fil(er) er tilbake. Puh.\n`,`${g.length} file(s) are back. Phew.\n`))}
   case'md':case'mkdir':{const o=this.parts(p||''),k=o.pop(),d=this.at(o)?.dir;if(!k||!d||!/^[^\s.*?"|<>:]{1,8}(\.[^\s.*?"|<>:]{1,3})?$/.test(k)||Object.hasOwn(d,k))return say(L('Kan ikke lage mappen\n','Unable to create directory\n'));d[k]=D();return say('')}
   case'rd':case'rmdir':{const o=this.parts(p||''),n=this.at(o),k=o.pop();if(!k||!n?.dir||Object.keys(n.dir).length||this.prompt.startsWith('C:\\'+[...o,k].join('\\')))return say(L('Ugyldig mappe, eller mappen er ikke tom\n','Invalid path, or directory not empty\n'));delete this.at(o).dir[k];return say('')}
   case'ren':case'rename':{const o=this.parts(p||''),k=o.pop(),d=this.at(o)?.dir,n=(args[1]||'').toUpperCase();if(!k||!d||!Object.hasOwn(d,k))return missing();if(!/^[^\s.*?"|<>:\\]{1,8}(\.[^\s.*?"|<>:\\]{1,3})?$/.test(n)||Object.hasOwn(d,n))return say(L('Ugyldig filnavn, eller filen finnes\n','Invalid file name, or file exists\n'));d[n]=d[k];delete d[k];return say('')}
   case'mem':return say(L('\nMinnetype           Totalt    Brukt    Ledig','\nMemory Type          Total     Used     Free'),'────────────────  ────────  ───────  ───────',L('Vanlig                640K      58K     582K','Conventional          640K      58K     582K'),L('Øvre                  155K     112K      43K','Upper                 155K     112K      43K'),L('XMS                 7 397K   2 112K   5 285K','XMS                 7,397K   2,112K   5,285K'),L('\n640K burde holde for de fleste.\n','\n640K ought to be enough for most people.\n'));
   case'format':{if(!/^c:/i.test(p||''))return say(L('Skriv hvilken stasjon\n','Required parameter missing\n'));
    await say(L('\nADVARSEL: ALLE DATA PÅ HARDDISKEN C: GÅR TAPT!','\nWARNING: ALL DATA ON NON-REMOVABLE DISK\nDRIVE C: WILL BE LOST!'));if(!await this.yes(L('Vil du formatere (J/N)? ','Proceed with Format (Y/N)? ')))return say(L('Klokt valg.\n','Wise choice.\n'));
    await say('');for(let i=1;i<=4;i++){a.disk(9);await say(L(`${i} prosent ferdig`,`${i} percent completed`));await t.sleep(.8)}a.beep(440,.3);return say(L('\nNei. Her ligger Digital Motion. Ingenting ble slettet.\n','\nNo. Digital Motion lives here. Nothing was erased.\n'))}
   case'win':await t.sleep(.6);return say(L('\nFor lite minne til å starte Windows. Digital Motion bruker det.\n','\nNot enough memory to start Windows. Digital Motion is using it.\n'));
   case'larry':case'lsl':case'sierra':return say(L('\nSett inn disketten merket LEISURE SUIT LARRY i stasjon A:\nDen ligger på pulten.\n','\nInsert the disk labelled LEISURE SUIT LARRY in drive A:\nIt is on the desk.\n'));
   case'exit':return say(L('Det finnes ingenting utenfor DOS.\n','There is nothing outside DOS.\n'));
   case'ring':case'dial':case'r':return'dial';
   case'tracker':case't':case'play':case'ft2':await this.b.tracker();t.clear();return}
  // filnavn: moduler åpnes i trackeren, programmer kjøres
  const w=s.split(/\s+/)[0],n=this.at(this.parts(w))||this.at(this.parts(w+'.exe'));
  if(n?.song!==undefined){await this.b.tracker(n.song);t.clear();return}
  if(n?.run==='dial')return'dial';if(n?.run==='tracker'){await this.b.tracker();t.clear();return}
  return say(L('Ugyldig kommando eller filnavn. Skriv HELP.\n','Bad command or file name. Type HELP.\n'))}

 async yes(q){const t=this.b.t;await t.out(q);const k=(await t.key()).toLowerCase();await t.ln(k.length===1?k:'');return k===L('j','y')}
}

// Spiller .XM/.MOD/.S3M/.IT med libopenmpt i egen tråd. Leverer lydbiter + posisjon + VU.
import lib from '../vendor/openmpt/libopenmpt.js';
const ready=lib();let L,mod=0,l=0,r=0,ch=0;const BLOCK=1024;
const str=p=>L.UTF8ToString(p);
async function load(b64){L=await ready;if(mod){L._openmpt_module_destroy(mod);mod=0}
 const s=self.atob(b64),n=s.length,p=L._malloc(n);for(let i=0;i<n;i++)L.HEAPU8[p+i]=s.charCodeAt(i);
 mod=L._openmpt_module_create_from_memory(p,n,0,0,0);L._free(p);if(!mod)throw Error('kunne ikke lese modulen');
 if(!l){l=L._malloc(BLOCK*4);r=L._malloc(BLOCK*4)}
 L._openmpt_module_set_repeat_count(mod,-1);L._openmpt_module_set_render_param(mod,2,70);
 ch=L._openmpt_module_get_num_channels(mod);const fx={},names=[],order=[],patterns=[];
 for(let i=0,e=L._openmpt_module_get_num_instruments(mod);i<e;i++)names.push(str(L._openmpt_module_get_instrument_name(mod,i)));
 for(let i=0,e=L._openmpt_module_get_num_orders(mod);i<e;i++)order.push(L._openmpt_module_get_order_pattern(mod,i));
 for(let q=0,e=L._openmpt_module_get_num_patterns(mod);q<e;q++){const rows=L._openmpt_module_get_pattern_num_rows(mod,q),d=new Uint8Array(rows*ch*6);let o=0;for(let y=0;y<rows;y++)for(let c=0;c<ch;c++)for(let k=0;k<6;k++){let v=L._openmpt_module_get_pattern_row_channel_command(mod,q,y,c,k);if(k===3){if(!(v in fx)){const p=L._openmpt_module_format_pattern_row_channel_command(mod,q,y,c,3);fx[v]=str(p).charCodeAt(0)||46;L._openmpt_free_string(p)}v=v?fx[v]:0}d[o++]=v}patterns.push({rows,d})}
 return{ch,names,order,patterns,dur:L._openmpt_module_get_duration_seconds(mod)}}
self.onmessage=async({data:m})=>{try{
 if(m.cmd==='load')self.postMessage({cmd:'meta',id:m.id,...await load(m.data)});
 if(m.cmd==='seek'&&mod)L._openmpt_module_set_position_order_row(mod,m.ord,0);
 if(m.cmd==='render'&&mod){const N=m.blocks,A=new Float32Array(N*BLOCK),B=new Float32Array(N*BLOCK),info=[];
  for(let i=0;i<N;i++){const n=L._openmpt_module_read_float_stereo(mod,m.sr,BLOCK,l,r);A.set(L.HEAPF32.subarray(l>>2,(l>>2)+n),i*BLOCK);B.set(L.HEAPF32.subarray(r>>2,(r>>2)+n),i*BLOCK);
   const vu=[];for(let c=0;c<ch;c++)vu.push(Math.max(L._openmpt_module_get_current_channel_vu_left(mod,c),L._openmpt_module_get_current_channel_vu_right(mod,c)));
   info.push({ord:L._openmpt_module_get_current_order(mod),row:L._openmpt_module_get_current_row(mod),bpm:L._openmpt_module_get_current_tempo?.(mod)||0,vu})}
  self.postMessage({cmd:'audio',gen:m.gen,A,B,info},[A.buffer,B.buffer])}
}catch(e){self.postMessage({cmd:'err',msg:String(e?.message||e)})}};

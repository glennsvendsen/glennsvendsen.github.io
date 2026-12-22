// En ekte Rubiks kube: 26 biter som kan vris med fingeren, blandes og løses.
import * as THREE from 'three';
import {mergeGeometries} from '../vendor/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from '../vendor/addons/geometries/RoundedBoxGeometry.js';
const S=.0187,H=S*1.5,Q=Math.PI/2,AX=['x','y','z'],FACES=[[0,1,0xb7142e],[0,-1,0xff5a00],[1,1,0xf4f4ef],[1,-1,0xffd200],[2,1,0x00954f],[2,-1,0x0046ad]];
const unit=(a,s=1)=>new THREE.Vector3().setComponent(a,s),ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;

/** g er gruppa kuben ligger i, hold er stedet den løftes til når man tar den opp. */
export function buildCube({g,hold,aoBlob}){
 const rest=g.position.clone(),body=new THREE.Group();g.add(body);const restQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,.6,0)),heldQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(.5,-.92,0));body.quaternion.copy(restQ);
 const paint=(geo,c)=>{const n=geo.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)k.toArray(a,i*3);geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo};
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.36}),bits=[];
 for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){if(!x&&!y&&!z)continue;const at=[x,y,z],parts=[paint(new RoundedBoxGeometry(S*.985,S*.985,S*.985,2,.0016),0x0b0b0d)],st=[];
  for(const[a,s,c]of FACES)if(at[a]===s){const t=new RoundedBoxGeometry(S*.86,S*.86,.0011,2,.0005);if(a===0)t.rotateY(Q);if(a===1)t.rotateX(Q);t.translate(...unit(a,s*S*.5).toArray());parts.push(paint(t,c));st.push({n:unit(a,s),c})}
  const e=new THREE.Mesh(mergeGeometries(parts),m);e.position.set(x,y,z).multiplyScalar(S);e.receiveShadow=true;body.add(e);bits.push({e,at:new THREE.Vector3(x,y,z),q:new THREE.Quaternion(),st})}
 // ---------- vridninger: akse 0-2, lag -1..1, k kvarte omdreininger
 let turn=null,queue=[],hist=[],moves=0,auto=false,k=0,held=false,back=null;const rq=new THREE.Quaternion(),v=new THREE.Vector3();
 const layer=(a,l)=>bits.filter(b=>Math.round(b.at.getComponent(a))===l);
 const pose=(t,ang)=>{t.ang=ang;rq.setFromAxisAngle(unit(t.a),ang);for(const b of t.set){b.e.position.copy(b.at).multiplyScalar(S).applyQuaternion(rq);b.e.quaternion.copy(b.q).premultiply(rq)}};
 const commit=(t,n)=>{pose(t,n*Q);for(const b of t.set){b.at.applyQuaternion(rq).round();b.q.premultiply(rq).normalize();b.e.position.copy(b.at).multiplyScalar(S);b.e.quaternion.copy(b.q)}};
 const log=(a,l,n)=>{const p=hist.at(-1);if(p&&p[0]===a&&p[1]===l){p[2]=((p[2]+n)%4+4)%4;if(!p[2])hist.pop()}else hist.push([a,l,n])};
 const solved=()=>{const f={};for(const b of bits)for(const s of b.st){v.copy(s.n).applyQuaternion(b.q).round();const id=v.toArray().map(n=>n+0).join();if((f[id]??=s.c)!==s.c)return false}return true};
 const pick=(n=20)=>{const o=[];while(o.length<n){const a=Math.random()*3|0,l=Math.random()<.5?-1:1,p=o.at(-1);if(p&&p[0]===a&&p[1]===l)continue;o.push([a,l,Math.random()<.5?1:-1])}return o};
 const reset=()=>{if(solved())hist=[]};
 for(const[a,l,n]of pick()){commit({a,set:layer(a,l)},n);log(a,l,n)}
 const C={
  onturn:null,onsolve:null,solved,get busy(){return!!turn||queue.length>0},
  shuffle(){if(C.busy)return;moves=0;auto=true;queue=pick().map(q=>[...q,.085])},
  solve(){if(C.busy||!hist.length)return;auto=true;const d=Math.min(.17,Math.max(.045,7/hist.length));queue=hist.slice().reverse().map(([a,l,n])=>[a,l,n===3?1:n===2?2:-n,d]);hist=[]; C.undoing=true},
  hold(on){if(on===held)return;held=on;back=body.quaternion.clone();C.drop()},
  // ---------- finger og mus. r er en stråle i verden.
  grab(r){if(C.busy||k<1)return false;const l=r.clone().applyMatrix4(body.matrixWorld.clone().invert()),p=l.intersectBox(new THREE.Box3(unit(0,-H).add(unit(1,-H)).add(unit(2,-H)),unit(0,H).add(unit(1,H)).add(unit(2,H))),new THREE.Vector3());if(!p)return false;
   let a=0;for(let i=1;i<3;i++)if(Math.abs(p.getComponent(i))>Math.abs(p.getComponent(a)))a=i;const s=Math.sign(p.getComponent(a));C.g={p,a,s,pl:new THREE.Plane(unit(a,s),-H),cell:p.toArray().map(c=>Math.max(-1,Math.min(1,Math.round(c/S))))};return true},
  drag(r){const g=C.g;if(!g)return;const l=r.clone().applyMatrix4(body.matrixWorld.clone().invert()),p=l.intersectPlane(g.pl,new THREE.Vector3());if(!p)return;p.sub(g.p);
   if(!turn){const[i,j]=[0,1,2].filter(i=>i!==g.a),t=Math.abs(p.getComponent(i))>Math.abs(p.getComponent(j))?i:j;if(Math.abs(p.getComponent(t))<S*.16)return;const ax=unit(g.a,g.s).cross(unit(t)),a=[0,1,2].find(i=>Math.abs(ax.getComponent(i))>.5);g.t=t;g.sg=ax.getComponent(a);turn={a,l:g.cell[a],set:layer(a,g.cell[a]),user:true,ang:0}}
   pose(turn,THREE.MathUtils.clamp(p.getComponent(g.t)/H,-Math.PI,Math.PI)*g.sg)},
  drop(){if(!C.g)return;C.g=null;if(!turn?.user)return;let n=Math.round(turn.ang/Q);if(!n&&Math.abs(turn.ang)>.3)n=Math.sign(turn.ang);turn={...turn,n,from:turn.ang,t:0,d:.13}},
  spin(dx,dy,cam){const e=cam.matrixWorld.elements;body.quaternion.premultiply(rq.setFromAxisAngle(v.set(e[4],e[5],e[6]).normalize(),dx*.009)).premultiply(rq.setFromAxisAngle(v.set(e[0],e[1],e[2]).normalize(),dy*.009)).normalize()},
  tick(dt){
   const was=k;k=Math.min(1,Math.max(0,k+(held?dt:-dt)/.9));if(k!==was){const e=ease(k);g.position.lerpVectors(rest,hold,e);g.position.y+=Math.sin(e*Math.PI)*.03;const w=held?ease(k):ease(1-k);body.quaternion.slerpQuaternions(back,held?heldQ:restQ,w);aoBlob.material.opacity=.6*(1-e)}
   if(!turn&&queue.length){const[a,l,n,d]=queue.shift();turn={a,l,set:layer(a,l),n,from:0,t:0,d:d*(Math.abs(n)>1?1.6:1)}}
   if(turn&&turn.n!==undefined){turn.t=Math.min(1,turn.t+dt/turn.d);pose(turn,turn.from+(turn.n*Q-turn.from)*ease(turn.t));
    if(turn.t>=1){const t=turn;turn=null;commit(t,t.n);if(t.n)C.onturn?.();if(t.user){if(((t.n%4)+4)%4){log(t.a,t.l,t.n);moves++;if(solved()){hist=[];C.onsolve?.(moves);moves=0}}}else{if(!C.undoing)log(t.a,t.l,t.n);if(!queue.length){auto=false;C.undoing=false;reset();moves=0}}}}}
 };
 return C}

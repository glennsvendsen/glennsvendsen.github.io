// TV-en på benken: av/på, to kanaler, snø mellom dem og et slitt bilderør.
import * as THREE from 'three';
import {W,H,sunset,uncle} from './shows.js';
const SHOWS=[sunset,uncle];
export function buildTV({tv,glow,calm}){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;
 const u={map:{value:tex},t:{value:0},on:{value:0},snow:{value:0}},m=new THREE.ShaderMaterial({uniforms:u,transparent:true,vertexShader:'varying vec2 u;void main(){u=uv;vec3 p=position;vec2 q=uv*2.-1.;p.z+=.006*(1.-dot(q,q)*.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:`
uniform sampler2D map;uniform float t,on,snow;varying vec2 u;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 g(vec2 p){return texture2D(map,p).rgb;}
void main(){vec2 q=u*2.-1.;vec2 e=max(abs(q)-vec2(.88,.85),0.)/vec2(.12,.15);float edge=1.-smoothstep(.82,1.,length(e));
 vec2 p=q*(1.+.045*dot(q.yx,q.yx)*vec2(1.));
 // bildet foldes ut fra en strek når den slås på
 float oy=smoothstep(.12,.75,on),ox=smoothstep(0.,.22,on);p/=vec2(max(ox,.002),max(oy,.008));float inside=step(abs(p.x),1.)*step(abs(p.y),1.);
 p=p*.5+.5;float ln=floor(p.y*240.);float tr=smoothstep(.035,0.,abs(p.y-fract(t*.07)*1.3+.12));p.x+=(h(vec2(ln,floor(t*24.)))-.5)*(.0022+.02*tr+.05*snow);
 vec3 a=g(p),s=(g(p-vec2(.007,0.))+g(p+vec2(.005,0.))+g(p-vec2(.013,0.))+g(p+vec2(.011,.002)))*.25;float y=dot(a,vec3(.3,.59,.11)),ys=dot(s,vec3(.3,.59,.11));
 // skarp lyshet, utflytende farge, som på en VHS
 vec3 k=max(mix(s,a,.45)+(y-ys)*.75,0.);k+=max(y-dot(g(p-vec2(.009,0.)),vec3(.3,.59,.11)),0.)*.14;
 float n=h(floor(p*vec2(320.,240.))+fract(t*7.3)*91.);k+=(n-.5)*(.035+.3*tr)*(.3+y);k=mix(k,vec3(.02+n*n*.8),snow);
 k*=.8+.2*cos(p.y*240.*6.28318);float tri=fract(p.x*160.);k*=mix(vec3(1.),vec3(step(tri,.34)+.72,step(abs(tri-.5),.17)+.72,step(.66,tri)+.72)*.93,.55);
 k*=1.-.42*dot(q*q,q*q);k=pow(max(k,vec3(0.)),vec3(1.12));k*=1.12*inside*(1.+3.*(1.-oy));k+=vec3(.05,.06,.08)*smoothstep(.5,0.,length(q-vec2(-.55,.62))*1.5);
 gl_FragColor=vec4(k,edge*smoothstep(0.,.05,on));}`});
 const e=new THREE.Mesh(new THREE.PlaneGeometry(.3,.225,16,12),m);e.position.set(-.035,.205,.1712);e.visible=false;tv.add(e);
 const halo=glow(0xffffff,.95,-.035,.21,.24,0,tv),led=new THREE.MeshStandardMaterial({color:0x220404,emissive:0xff2a18,emissiveIntensity:.15});const l=new THREE.Mesh(new THREE.SphereGeometry(.0035,10,8),led);l.position.set(.17,.095,.167);tv.add(l);
 const TINT=[new THREE.Color(0xff8a55),new THREE.Color(0xffc98a)],white=new THREE.Color(0xaebfe0);let on=false,k=0,sn=0,T=0,acc=1,ch=0;
 const V={get on(){return on},get ch(){return ch},get time(){return T},onshow:null,
  power(v){if(v===on)return;on=v;if(on){T=0;sn=1;acc=1}V.onshow?.(on?ch:null)},
  zap(){ch=(ch+1)%SHOWS.length;T=0;sn=1;acc=1;V.onshow?.(ch)},
  tick(dt){k=Math.min(1,Math.max(0,k+(on?dt/.7:-dt/.35)));e.visible=k>0;led.emissiveIntensity=on?4:.15;if(!e.visible){halo.material.opacity=0;return}
   if(sn>0){sn=Math.max(0,sn-dt/.55)}else T+=dt;u.on.value=k;u.snow.value=calm?0:Math.min(1,sn*3);u.t.value=calm?0:performance.now()/1e3%600;
   acc+=dt;if(acc>1/25){acc=0;c.setTransform(1,0,0,1,0,0);SHOWS[ch](c,T);tex.needsUpdate=true}
   halo.material.color.copy(sn>.3?white:TINT[ch]);halo.material.opacity=.13*k*(calm?1:.94+.06*Math.sin(T*9+Math.sin(T*5.3)*2))}};
 return V}

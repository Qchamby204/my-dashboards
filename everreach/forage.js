// What a hero can gather: dewleaf, and ore in a broken stone. One merged shape each, drawn in one go.
import * as T from './three.js'
const {sin,cos,PI,hypot}=Math,TAU=PI*2
let seed=5
const rnd=()=>(seed=seed*48271%2147483647)/2147483647
const tone=(hex,k=1)=>{const c=new T.Color(hex);return [c.r*k,c.g*k,c.b*k]}
function shape(){
 const p=[],c=[],u=[]
 const tri=(a,b,d,ca,cb=ca,cd=ca,glow=0)=>{p.push(...a,...b,...d);c.push(...ca,...cb,...cd);u.push(glow,glow,glow)}
 return {tri,
  // Faces keep their own edge, so stone and gem look cut.
  build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('lit',new T.Float32BufferAttribute(u,1));g.computeVertexNormals();g.computeBoundingSphere();return g}}
}
// A broad leaf that arches up and out, folded along its rib.
function leaf(s,a,lean,len,wide,dark,light){
 const n=6,side=[cos(a),0,-sin(a)],at=t=>{const out=.05+len*(.18*t+.62*t*t)*lean,y=len*(1.05*t-.62*t*t*lean);return [sin(a)*out,y,cos(a)*out]}
 for(let i=0;i<n;i++){
  const t=i/n,q=(i+1)/n,w=x=>wide*Math.pow(sin(PI*Math.min(1,x*.93+.06)),.75),A=at(t),B=at(q),wa=w(t),wb=i===n-1?0:w(q),mix=k=>dark.map((v,j)=>v+(light[j]-v)*k)
  for(const h of [-1,1]){
   const e=(P,W)=>[P[0]+side[0]*W*h,P[1]+W*.42,P[2]+side[2]*W*h],Ae=e(A,wa),Be=e(B,wb),r=mix(.25+t*.5),r2=mix(.3+q*.5),o=mix(.55+t*.55),o2=mix(.6+q*.6)
   if(h>0){s.tri(A,Ae,Be,r,o,o2);s.tri(A,Be,B,r,o2,r2)}else{s.tri(A,Be,Ae,r,o2,o);s.tri(A,B,Be,r,r2,o2)}
  }
 }
 return at(.97)
}
function gem(s,o,d,r,len,col,glow,sides=6){
 const l=hypot(...d),y=d.map(v=>v/l),x=Math.abs(y[1])>.9?[1,0,0]:[y[2]/hypot(y[0],y[2]),0,-y[0]/hypot(y[0],y[2])],z=[y[1]*x[2]-y[2]*x[1],y[2]*x[0]-y[0]*x[2],y[0]*x[1]-y[1]*x[0]]
 const at=(a,R,h)=>[0,1,2].map(k=>o[k]+y[k]*h+(x[k]*cos(a)+z[k]*sin(a))*R),tip=[0,1,2].map(k=>o[k]+y[k]*len)
 for(let i=0;i<sides;i++){const a=-i*TAU/sides,b=-(i+1)*TAU/sides,k=.7+.6*rnd(),c=col.map(v=>v*k),e=col.map(v=>Math.min(1,v*k*1.25+.12));s.tri(at(a,r*.7,0),at(b,r*.7,0),at(b,r,len*.62),c,c,c,glow);s.tri(at(a,r*.7,0),at(b,r,len*.62),at(a,r,len*.62),c,c,c,glow);s.tri(at(a,r,len*.62),at(b,r,len*.62),tip,c,c,e,glow*1.4)}
}
function stone(s,x,y,z,R,col,squash=.8){
 const g=new T.IcosahedronGeometry(1,1),v=g.attributes.position,seen=new Map(),spin=rnd()*9
 const P=i=>{const a=[v.getX(i),v.getY(i),v.getZ(i)],k=a.map(n=>n.toFixed(2)).join();if(!seen.has(k))seen.set(k,.78+.36*rnd());const m=seen.get(k)*R,c=cos(spin),d=sin(spin);return [x+(a[0]*c-a[2]*d)*m,y+Math.max(-.6,a[1])*m*squash,z+(a[0]*d+a[2]*c)*m]}
 for(let i=0;i<v.count;i+=3){const A=P(i),B=P(i+1),C=P(i+2),up=v.getY(i)+v.getY(i+1)+v.getY(i+2),k=.62+.13*up+.22*rnd();const c=col.map((n,j)=>n*k*(j===2&&up<0?1.15:1));s.tri(A,B,C,c)}
 g.dispose()
}
// The stone of each land, and the metal in it.
const rock=['#a59a8c','#a5867a','#a9bdd0','#8f86b8','#d59a72','#8aa596','#6a5a66','#c4d4de'],vein=['#ff9d3c','#e0564a','#7fe0ff','#d07bff','#ffd23c','#57e39a','#ff5426','#ff3b55']
const green=[['#1f6b3a','#8fe05a'],['#7a4a16','#ffc24a'],['#2c6f80','#b8f4ff'],['#4a2c86','#e69bff'],['#7a7418','#f4e25a'],['#0f5c3c','#6cf08c'],['#6e1a1c','#ff8a4a'],['#1f7c7c','#b4ffe2']],dew=['#c8fff0','#fff0b0','#ffffff','#ffd6ff','#fff6b8','#d8ffb0','#ffd0a0','#ffffff']
const made=new Map();let coat
function geometry(kind,i){
 const key=kind+i;if(made.has(key))return made.get(key)
 seed=17+i*31+(kind==='ore'?7:0);const s=shape()
 if(kind==='ore'){
  const c=tone(rock[i]),v=tone(vein[i])
  stone(s,0,.34,0,.66,c,.95);stone(s,.58,.16,.22,.36,c);stone(s,-.52,.18,.26,.40,c);stone(s,-.18,.12,.62,.27,c);stone(s,.22,.12,-.55,.34,c)
  for(const [x,y,z,a,b,d,r,l] of [[.12,.72,.30,.25,1,.55,.13,.52],[-.16,.70,.22,-.5,1,.35,.11,.42],[.36,.52,.36,.9,.75,.7,.10,.36],[-.40,.44,.40,-.8,.6,.9,.10,.34],[.02,.46,.58,.05,.45,1,.11,.32],[.60,.36,.42,.7,.9,.7,.07,.24],[-.06,.86,-.12,-.1,1,-.3,.10,.36]])gem(s,[x,y,z],[a,b,d],r,l,v,.45)
 }else{
  const [d,l]=green[i].map(h=>tone(h)),n=11
  for(let k=0;k<n;k++){const inner=k>6,a=k*2.4,tip=leaf(s,a,inner?.55:1.05,inner?.98:.92+.16*rnd(),inner?.13:.17,d,l);if(k%2===0||inner)gem(s,[tip[0],tip[1]-.10,tip[2]],[0,1,0],.042,.13,tone(dew[i]),1.1,5)}
  for(let k=0;k<3;k++){const a=k*2.1+.5,x=sin(a)*.12,z=cos(a)*.12,h=.95+.14*k;gem(s,[x*.4,0,z*.4],[x*.6,h,z*.6],.018,h,d,0,4);for(let j=0;j<5;j++){const b=j*TAU/5;gem(s,[x,h-.02,z],[sin(b)*.8,.55,cos(b)*.8],.045,.17,tone(dew[i],.95),.35,4)}}
 }
 const g=s.build();made.set(key,g);return g
}
export function forage(kind,i=0){
 if(!coat){
  coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide})
  coat.onBeforeCompile=s=>{s.vertexShader='attribute float lit;varying float vLit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLit=lit;');s.fragmentShader='varying float vLit;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vLit*.8;')}
  coat.customProgramCacheKey=()=>'forage';coat.dispose=()=>{}
 }
 const m=new T.Mesh(geometry(kind==='ore'?'ore':'leaf',i),coat);m.geometry.dispose=()=>{}
 const o=new T.Group();o.add(m);return o
}

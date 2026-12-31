// Emberhold, the town of the Ashen Rift. Dark basalt halls under ember tiles,
// a furnace with a face, tusks for a gate and the sword that split the ground.
// Walls and roofs are Quaternius kit pieces (CC0). The rest is carved here.
// towns.js keeps the colliders and the plain version that shows until this loads.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {Joiner,thin,openKit,dressMaterial,breeze} from './joiner.js'
import {TOWN,house,stack,forge} from './hamlet.js'
import {layouts} from './towns.js'
const {PI,sin,cos,max,min,abs,hypot,atan2}=Math,TAU=PI*2
const CX=90,CZ=90,rock='#8d7f96',dark='#5d5266',wood='#7b5a5c',tile='#a8483c',plaster='#a98476'
export const GATE=[1.6,36]

// A curved, tapering horn along a path of points. bands adds raised rings.
function horn(points,r0,r1,{rings=14,sides=8,bands=0,flat=1}={}){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),frames=path.computeFrenetFrames(rings,false),p=[],i=[]
 for(let k=0;k<=rings;k++){
  const t=k/rings,at=path.getPoint(t),r=(r0+(r1-r0)*t**.8)*(bands&&k%bands===0&&k<rings-2?1.16:1),N=frames.normals[k],B=frames.binormals[k]
  for(let s=0;s<sides;s++){const a=s*TAU/sides,u=cos(a)*r,v=sin(a)*r*flat;p.push(at.x+N.x*u+B.x*v,at.y+N.y*u+B.y*v,at.z+N.z*u+B.z*v)}
  if(k)for(let s=0;s<sides;s++){const a=(k-1)*sides+s,b=(k-1)*sides+(s+1)%sides,c=a+sides,d=b+sides;i.push(a,b,c,b,d,c)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();return g
}
function slab(points,depth,bevel=.12){
 const s=new T.Shape(points.map(p=>new T.Vector2(...p)))
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel*1.6,bevelSegments:1,curveSegments:5});g.translate(0,0,-depth/2);return g
}
// Adds a carved piece to the kit. Its texture is laid on from the side each face looks at.
function carve(kit,name,list){
 kit.parts.set(name,list.map(([g,m,tile=3])=>{
  const q=g.index?g:g,p=q.attributes.position.array,n=q.attributes.normal.array,c=p.length/3,u=new Float32Array(c*2)
  for(let k=0;k<c;k++){const [x,y,z]=[p[k*3],p[k*3+1],p[k*3+2]],[a,b,d]=[abs(n[k*3]),abs(n[k*3+1]),abs(n[k*3+2])];u[k*2]=(a>b&&a>d?z:x)/tile;u[k*2+1]=-(b>a&&b>d?z:y)/tile}
  return {p:new Float32Array(p),n:new Float32Array(n),u,c:null,i:q.index?Uint32Array.from(q.index.array):Uint32Array.from({length:c},(_,i)=>i),m}
 }))
}
function smithy(kit){
 const iron=new T.MeshStandardMaterial({color:0x3f3a40,name:'Iron'}),steel=new T.MeshStandardMaterial({color:0x9b93a0,name:'Steel'}),lava=new T.MeshStandardMaterial({color:0xff5a14,name:'Lava',emissive:0xff3a05,emissiveIntensity:1.5})
 iron.onBeforeCompile=steel.onBeforeCompile=s=>lightShader(s,'0.')
 lava.onBeforeCompile=s=>{
  lightShader(s,'1.');s.uniforms.breeze=breeze
  s.vertexShader='varying vec3 vMelt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMelt=position;')
  s.fragmentShader='varying vec3 vMelt;uniform float breeze;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   {vec3 q=vMelt*1.1+vec3(0.,-breeze*.35,0.);float n=sin(q.x*1.7+sin(q.y*1.3+q.z))+sin(q.y*2.1+sin(q.x*1.9-q.z*1.4))+sin(q.z*1.6+q.y*.7);
   float hot=smoothstep(-1.2,2.2,n);totalEmissiveRadiance=mix(vec3(.85,.09,.0),vec3(2.1,.95,.16),hot);diffuseColor.rgb*=.25;}`)
 }
 for(const m of [iron,steel,lava]){m.customProgramCacheKey=()=>'smithy'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
 iron.metalness=.5;iron.roughness=.46;iron.envMapIntensity=1.1;steel.metalness=.6;steel.roughness=.34;steel.envMapIntensity=1.4
 carve(kit,'Tusk',[[horn([[0,-1,0],[1.5,3.2,0],[1.7,7.4,0],[-.2,11.4,0],[-4.6,14,0]],1.35,.09,{rings:18,sides:9,bands:3}),'RockTrim',2.2]])
 carve(kit,'Horn',[[horn([[0,0,0],[2.6,.7,.3],[4.6,3,.6],[4.5,6.4,.4],[2.9,8.8,-.2]],1.25,.07,{rings:16,sides:8,bands:3}),'RockTrim',2.2]])
 carve(kit,'Fang',[[horn([[0,0,0],[0,.5,.16],[0,1,.12]],.24,.02,{rings:4,sides:5}),'RockTrim',1.5]])
 carve(kit,'Rib',[[slab([[-.3,0],[.3,0],[.22,5.6],[.6,7.1],[-.1,8.6],[-.24,6.4]],.34,.08),'Iron']])
 // The sword: a broken-edged blade with a molten heart, a winged guard and a ring for a pommel.
 carve(kit,'Sword',[
  [slab([[-1.7,-4],[1.7,-4],[1.75,4],[1.35,4.6],[1.8,5.5],[1.85,13],[1.45,13.7],[1.9,14.6],[2.1,18],[-2.1,18],[-1.85,9.4],[-1.5,8.8],[-1.85,8]],.2,.3),'Steel'],
  [slab([[-.8,-4],[.8,-4],[.9,8],[1,17.6],[-1,17.6],[-.9,8]],1.2,.1),'Iron'],
  [slab([[-.34,-4],[.34,-4],[.44,5],[.2,8],[.5,11],[.42,17.4],[-.42,17.4],[-.5,12],[-.16,9],[-.46,6]],1.62,.03),'Lava'],
  [horn([[0,18.2,0],[2.6,18,0],[4.6,17,0],[5.6,15,0]],.95,.1,{rings:10,sides:7,bands:3}),'Gold'],[horn([[0,18.2,0],[-2.6,18,0],[-4.6,17,0],[-5.6,15,0]],.95,.1,{rings:10,sides:7,bands:3}),'Gold'],
  [slab([[-1.5,17.4],[0,16.2],[1.5,17.4],[1.3,19.6],[0,20.4],[-1.3,19.6]],1.5,.16),'Gold'],
  [horn([[0,19.5,0],[0,22,0],[0,25,0]],.5,.42,{rings:12,sides:8,bands:2}),'Iron'],
  [new T.TorusGeometry(1.05,.32,6,14).translate(0,26.1,0),'Gold'],[new T.OctahedronGeometry(.72,0).translate(0,26.1,0),'Lava'],[new T.OctahedronGeometry(.8,0).scale(.8,1,1).translate(0,18.3,.75),'Lava'],[new T.OctahedronGeometry(.8,0).scale(.8,1,1).translate(0,18.3,-.75),'Lava']])
 carve(kit,'Maw',[[slab([[-2.5,0],[2.5,0],[2.6,2.6],[1.8,4.4],[0,5.3],[-1.8,4.4],[-2.6,2.6]],.2,.02),'Lava']])
 carve(kit,'Brow',[[slab([[-3.4,2.1],[-.3,0],[.3,0],[3.4,2.1],[3.1,3],[0,1.5],[-3.1,3]],1.1,.2),'RockTrim',2.4]])
 carve(kit,'Eye',[[slab([[-.85,.35],[.75,-.3],[.6,.35],[-.5,.72]],.3,.02),'Lava']])
}
// A round stack with hoops of iron and fire at the lip.
function flue(j,x,y,z,r,h){
 j.lathe('UnevenBrick',x,y,z,[[0,r*1.25,.8],[h*.45,r*.95],[h*.92,r*.72]],{sides:10,tile:2.6,tint:rock})
 for(const t of [.24,.55,.8])j.lathe('Iron',x,y+h*t,z,[[0,r*(1.1-.42*t)],[.06,r*(1.32-.46*t)],[.42,r*(1.32-.46*t)],[.48,r*(1.08-.42*t)]],{sides:10})
 j.lathe('RockTrim',x,y+h*.9,z,[[0,r*.72],[.2,r*1.05],[.8,r*1.12],[1,r*.95]],{sides:10,tile:1.6,tint:dark});j.lathe('Lava',x,y+h*.9+.7,z,[[0,r*.94],[.22,r*.8],[.23,0]],{sides:10})
}
// A square hall with ember tiles, iron ribs up its corners and a hot chimney.
function hall(j,h,x,z,a,s,o={}){
 const W=o.W||6,D=6,S=s*1.08,f=o.floors||2
 const q=house(j,h,x,z,a,{W,D,s:S,floors:f,stone:o.stone??1,ridge:o.ridge||'z',door:1,rock,wall:plaster,roofTint:tile,shutter:'#7d3a34',leaf:'Door_8_Round',doorTint:'#8a4a3c',chimney:null,vines:0,plain:true})
 j.frame(x,q.y,z,a,S)
 for(const u of [-1,1])for(const v of [-1,1])j.put('Rib',u*(W/2+.12),-.6,v*(D/2+.12),atan2(-v,u)+(u*v>0?0:0),{s:[1,.82*f/2+.12,1]})
 flue(j,(o.side||1)*(W/2-.9),f*3-.4,-1.5,.72,6.2)
 for(const u of [-1,1]){j.put('Eye',u*.75,3.05,D/2+.16,0,{s:[u*.8,.7,1]})}
 j.lathe('Gold',0,f*3+3.9,D/2+.35,[[0,.12],[.3,.2],[1.3,0]],{sides:5})
}
// A drum of basalt with a tall ember cap.
function drum(j,h,x,z,a,s){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,a,s)
 j.lathe('UnevenBrick',0,-1,0,[[0,4.1,.7],[1.6,3.8,.95],[4.8,3.3]],{sides:14,tile:2.6,tint:rock})
 j.lathe('RockTrim',0,3.7,0,[[0,3.3],[.06,3.72],[.5,3.72],[.56,3.2]],{sides:14,tile:1.6,tint:dark});j.lathe('Lava',0,4.24,0,[[0,3.12],[.34,3.08]],{sides:14})
 j.lathe('RockTrim',0,4.55,0,[[0,3.1],[.06,4.15,.8],[.3,4.2],[.36,3.9]],{sides:14,tile:1.6,tint:dark})
 j.lathe('RoundTilesGold',0,4.88,0,[[0,4.05],[1.1,2.7],[2.9,1.35],[4.6,.7]],{sides:14,tile:1.9,tint:tile});flue(j,0,8.6,0,.72,3.2)
 for(let i=0;i<7;i++){const t=(i+.5)*TAU/7;if(cos(t)>.9)continue;j.put('Rib',sin(t)*3.72,-.7,cos(t)*3.72,t-PI/2,{s:[.95,.72,1]})}
 j.put('DoorFrame_Round_Brick',0,-.1,3.46,0,{s:1.2,tint:dark});j.put('Door_1_Round',-.6,0,3.5,0,{s:1.2,tint:'#8a4a3c'})
 for(const t of [-.95,.95])j.put('Eye',sin(t)*3.5,2.2,cos(t)*3.5,t,{s:[t<0?-.9:.9,.9,1]})
}
// The Great Furnace. It has a face, and it is always hungry.
function furnace(j,h,x,z,a){
 const y=h(x,z)-.2;j.eave=null;j.frame(x,y,z,a)
 const eight={sides:8,from:PI/8,tile:3}
 j.lathe('UnevenBrick',0,-1,-.6,[[0,7.5,.7],[1.4,7.1,.9],[8,6.1]],{...eight,tint:rock});j.lathe('RockTrim',0,6.9,-.6,[[0,6.1],[.1,6.9],[.9,6.9],[1,6]],{...eight,tint:dark})
 j.lathe('UnevenBrick',0,7.8,-.6,[[0,5.7],[5.2,4.3]],{...eight,tint:rock});j.lathe('Lava',0,12.9,-.6,[[0,4.2],[.5,4.1]],eight);j.lathe('RockTrim',0,13.3,-.6,[[0,4.2],[.1,5],[1,5.1],[1.1,3.6]],{...eight,tint:dark})
 j.lathe('UnevenBrick',0,14.3,-.6,[[0,3.5],[6.5,2.3]],{...eight,tint:rock});j.lathe('Iron',0,17,-.6,[[0,2.9],[.1,3.3],[.6,3.25],[.7,2.8]],eight)
 j.lathe('RockTrim',0,20.5,-.6,[[0,2.4],[.3,3.2],[1.3,3.4],[1.5,2.9]],{...eight,tint:dark});j.lathe('Lava',0,21.6,-.6,[[0,2.9],[.5,2.4],[.51,0]],eight)
 for(let i=0;i<8;i++){const t=i*TAU/8;if(i)j.put('Rib',sin(t)*6.75,-.4,cos(t)*6.75-.6,t-PI/2,{s:[1.7,1.02,1.6]});j.put('Fang',sin(t)*4.9,14.2,cos(t)*4.9-.6,t,{s:[2.4,2.6,2.4],tint:'#cbb8a0'})}
 // The face: brow, burning eyes, horns, a mouth of fire and teeth.
 j.put('Maw',0,.1,5.92,0,{s:[1.12,1.02,1]});j.put('DoorFrame_Round_Brick',0,-.35,5.75,0,{s:[4.2,2.32,3.6],tint:dark})
 for(let i=0;i<6;i++){const u=-2.25+i*.9;j.put('Fang',u,5.5-abs(u)*.55-abs(u)**2*.1,6.5,0,{s:[1.5,-1.35-.5*(i%2),1.5],tint:'#e3cfb0'});if(i!==2&&i!==3)j.put('Fang',u,-.1,6.6,0,{s:[1.6,1.25+.5*(i%2),1.6],tint:'#e3cfb0'})}
 j.put('Brow',0,8.5,5.35,0,{s:[1.2,1.2,1],rx:-.12,tint:dark});for(const u of [-1,1]){j.put('Eye',u*2.05,9.15,5.05,0,{s:[-u*1.75,1.7,1.6]});j.put('Horn',u*4.6,8.6,1.8,u>0?-.35:PI+.35,{s:[1.35,1.2,1.35],tint:'#d8c3a6'})}
 for(const u of [-1,1])flue(j,u*7.4,-.6,-2.4,1.75,15+u*1.2)
 // Slag runs from the mouth into a stone trough.
 for(let i=0;i<4;i++)j.put('Stairs_Exterior_Straight_Center',(i-1.5)*1.75,-.25,8,0,{s:[1,.5,.9],tint:dark})
}
// The sword that split the ground here. Molten rock still wells up around it.
function sword(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,.22,1.02);j.put('Sword',0,-1.2,0,0,{s:[1,1,1.35],rz:.13,rx:-.05})
 j.frame(x,y,z,0);j.lathe('Lava',0,-.5,0,[[0,2.6],[.75,2.2],[.76,0]],{sides:11})
 for(let i=0;i<11;i++){const t=i*TAU/11+.2,r=2.75+.35*sin(i*5),q=1+.45*sin(i*3.7);j.put('Prop_Brick'+(1+i%4),sin(t)*r,.15,cos(t)*r,t,{s:[5.4*q,7*q,5],rx:-.45,rz:.3*sin(i*2),tint:dark});j.put('Rib',sin(t)*(r+.2),-1.1,cos(t)*(r+.2),t-PI/2,{s:[1.6,.3+.1*q,2.4],rz:-.5,tint:'#8b8094'})}
}
function gate(j,h){
 const [x,z]=[CX+GATE[0],CZ+GATE[1]];j.eave=null
 for(const u of [-1,1]){
  const X=x+u*6.1;j.frame(X,h(X,z),z,0);j.lathe('UnevenBrick',0,-1,0,[[0,2.5,.7],[2.6,2.1],[2.7,2.3],[3.2,2.25],[3.3,1.5]],{sides:8,from:PI/8,tile:2.6,tint:rock});j.lathe('Lava',0,1.9,0,[[0,2.2],[.24,2.18]],{sides:8,from:PI/8})
  j.put('Tusk',0,1.5,0,u>0?0:PI,{s:[1.05,1,1.05],tint:'#e6d2b2'})
  for(const t of [3.2,6.4])j.lathe('Gold',(t===3.2?1.05:1.62)*u*1.05,t+.9,0,[[0,1.05],[.05,1.32],[.4,1.3],[.45,1]],{sides:9})
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;j.put('Rib',sin(a)*2.15,-.5,cos(a)*2.15,a-PI/2,{s:[1.2,.52,1.3]})}
  // Low curtain walls run out from the gate.
  for(let i=0;i<4;i++){const q=X+u*(3.2+i*2.3),Z=z-i*.5;j.frame(q,h(q,Z)-.3,Z,-u*.2);for(const d of [0,PI])j.put('Wall_UnevenBrick_Straight',0,0,d?-.42:.42,d,{s:[1.18,1.02-i*.13,1],skip:'WoodTrim',tint:rock});j.put('Prop_ExteriorBorder_Straight1',0,3.04-i*.39,-.64,0,{s:[1.15,1.7,1.85],tint:dark});j.put('Rib',0,1.6-i*.35,0,0,{s:[.9,.36,.9]})}
 }
 // A caged fire hangs from the crossed tips.
 const y=h(x,z);j.frame(x,y,z,0);j.lathe('Iron',0,10.9,0,[[0,.07],[4.2,.07]],{sides:4});j.lathe('Iron',0,10.6,0,[[0,1],[.12,1.05],[.5,.3],[.7,0]],{sides:8});j.lathe('Lava',0,9.1,0,[[0,.35],[.3,.72],[1.3,.6],[1.5,.2]],{sides:8});j.lathe('Iron',0,8.5,0,[[0,0],[.3,.5],[.7,.95],[.85,.98]],{sides:8})
 for(let i=0;i<8;i++){const a=i*TAU/8;j.lathe('Iron',sin(a)*.92,9.2,cos(a)*.92,[[0,.05],[1.45,.05]],{sides:3})}
}
function crucible(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0);j.lathe('UnevenBrick',0,-.8,0,[[0,3.3,.7],[1.5,3],[1.6,3.2],[2,3.1],[2.05,2.5]],{sides:12,tile:2.6,tint:rock});j.lathe('Lava',0,.8,0,[[0,2.6],[.25,2.5],[.26,0]],{sides:12})
 for(const u of [-1,1])j.put('Horn',u*3.4,-.4,0,u>0?PI/2:-PI/2,{s:[.8,1.02,.8],rx:0,tint:'#d8c3a6'})
 for(const u of [-1,1])j.put('Rib',u*3,0,0,u>0?0:PI,{s:[1.5,.98,1.6]});j.frame(x,y,z,0);j.put('Corner_Exterior_Wood',4,8,0,0,{rz:PI/2,s:[1.6,2.65,1.6],tint:wood})
 j.lathe('Iron',0,5,0,[[0,.08],[3,.08]],{sides:4});j.lathe('Iron',0,3,0,[[0,.4],[.4,1.1],[1.7,1.45],[1.8,1.7],[2.1,1.65],[2.15,1.35]],{sides:12});j.lathe('Lava',0,4.9,0,[[0,1.4],[.2,1.2],[.21,0]],{sides:12})
}
// Fire bowls held up by three horns light the streets.
function brazier(j,h,x,z,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,.4,s)
 j.lathe('UnevenBrick',0,-.4,0,[[0,1,.7],[.8,.86],[.85,1],[1.1,.95],[1.12,.3]],{sides:6,tile:2,tint:rock});j.lathe('Iron',0,.6,0,[[0,.34],[2.9,.2]],{sides:6});j.lathe('Gold',0,1.7,0,[[0,.26],[.05,.36],[.2,.36],[.25,.26]],{sides:6})
 for(let i=0;i<3;i++){const a=i*TAU/3;j.put('Horn',sin(a)*.1,2.5,cos(a)*.1,a-PI/2,{s:[.17,.24,.17],tint:'#d8c3a6'})}
 j.lathe('Iron',0,3.2,0,[[0,.2],[.3,.75],[.7,1],[.8,1.06],[.95,1]],{sides:9});j.lathe('Lava',0,4,0,[[0,.94],[.2,.78],[.32,.4],[.36,0]],{sides:9});for(let i=0;i<5;i++)j.lathe('Lava',sin(i*1.26)*.42,4.1,cos(i*1.26)*.42,[[0,.3],[.35,.26],[.8+.25*(i%3),0]],{sides:5})
}
// How much basalt lies underfoot, 0 to 1.
export function slabs(x,z,road){
 const u=x-CX,v=z-CZ;if(abs(u)>44||v>54||v<-40)return 0
 const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)},rough=.5*sin(x*1.7+sin(z*1.1)*2)*sin(z*1.9+x*.6)+.2*sin(x*4.1+z*3.3)
 return max(ease((12.6-hypot(u,v)+rough)/1.2),ease((3.2-road(x,z)+rough)/1.2)*(1-ease((v-40)/12))*(1-ease((abs(u)-26)/14))*ease((v+38)/5))
}
function pave(kit,h,road){
 const p=[],c=[],idx=[],ids=new Map(),q=.8,X0=CX-45,Z0=CZ-41,at=(i,k)=>slabs(X0+i*q,Z0+k*q,road),vert=(i,k)=>{const id=i+k*400;if(!ids.has(id)){const x=X0+i*q,z=Z0+k*q;ids.set(id,p.length/3);p.push(x,h(x,z)+.035,z);c.push(at(i,k))}return ids.get(id)}
 for(let i=0;i<112;i++)for(let k=0;k<120;k++){if(at(i,k)+at(i+1,k)+at(i,k+1)+at(i+1,k+1)<=0)continue;const a=vert(i,k),b=vert(i,k+1),d=vert(i+1,k),e=vert(i+1,k+1);idx.push(a,b,d,b,e,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('paved',new T.Float32BufferAttribute(c,1));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({roughness:.7,metalness:0,envMapIntensity:.7,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 m.onBeforeCompile=s=>{
  lightShader(s,'0.');s.uniforms.grain={value:kit.materials.get('RockTrim').map};s.uniforms.breeze=breeze
  s.vertexShader='attribute float paved;varying float vPaved;varying vec2 vLay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPaved=paved;vLay=position.xz;')
  s.fragmentShader='varying float vPaved;varying vec2 vLay;uniform sampler2D grain;uniform float breeze;float joint,fire;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   // Six-sided basalt columns, worn level. Some joints still glow.
   vec2 w=vLay/1.25,k=vec2(1.,1.7320508),A=mod(w,k)-k*.5,B=mod(w-k*.5,k)-k*.5,c=dot(A,A)<dot(B,B)?A:B,id=w-c;
   vec2 f=abs(c);float edge=.5-max(dot(f,normalize(k)),f.x);
   float luck=fract(sin(dot(floor(id*4.+.5),vec2(12.99,78.23)))*43758.5),r=length(vLay-vec2(${CX}.,${CZ}.));
   joint=smoothstep(.015,.055,edge);float bevel=smoothstep(.05,.14,edge);
   vec3 g=texture2D(grain,vLay/3.4+luck).rgb;
   vec3 dye=mix(vec3(.15,.125,.17),vec3(.27,.205,.225),luck);
   float ring=smoothstep(.5,.4,abs(r-9.6))+smoothstep(.4,.3,abs(r-3.6));dye=mix(dye,vec3(.62,.24,.13),min(1.,ring)*.75);
   diffuseColor.rgb=(.35+g*.9)*dye*mix(.72,1.08,bevel)*mix(.16,1.,joint);
   fire=(1.-joint)*smoothstep(.35,1.,sin(vLay.x*.33+sin(vLay.y*.27)*1.7)*sin(vLay.y*.31+1.)+.75*smoothstep(13.,3.,r))*(.75+.25*sin(breeze*1.4+vLay.x+vLay.y));
   diffuseColor.a=smoothstep(0.,.14,vPaved*1.1-luck*.5-.05);
   if(diffuseColor.a<.01)discard;`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.9,.42,.04)*fire;')
 }
 m.customProgramCacheKey=()=>'basalt'
 const mesh=new T.Mesh(g,m);mesh.name='Paving';mesh.renderOrder=-1;return mesh
}
export async function raiseEmberhold(scene,{height:h,road}){
 const a=await request(TOWN);if(!a)return null
 const kit=openKit(a),group=new T.Group();group.name='Emberhold'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 forge(kit);smithy(kit)
 const j=new Joiner(kit,h);let n=0
 for(const [kind,u,v,s=1,tu=0,tv=0] of layouts[6]){
  const x=CX+u,z=CZ+v,a=atan2(tu-u,tv-v)
  if(kind==='basalt'){n%3===1?drum(j,h,x,z,a,s):hall(j,h,x,z,a,s,{floors:n===0?3:2,ridge:n%2?'x':'z',side:n%2?1:-1,stone:n%2?2:1});n++
   stack(j,h,x,z,a,[['Barrel',3.7*s,2.6*s,.4,{s:1.1}],['Crate_Wooden',3.9*s,1.3*s,.2],['Bag',-3.7*s,2.8*s,.6,{s:1.2}]])}
  else if(kind==='forge'){furnace(j,h,x,z,-.42)
   stack(j,h,x,z,-.42,[['Anvil_Log',-5.5,8.5,.4,{s:1.5}],['Workbench',6,8.2,-.3,{s:1.2}],['WeaponStand',8,6.6,-.6,{s:1.3}],['Whetstone',-7.6,7,.7,{s:1.3}]])}
  else if(kind==='anvil')sword(j,h,x,z)
  else if(kind==='crucible')crucible(j,h,x,z)
 }
 gate(j,h);for(const d of [-1,1]){brazier(j,h,CX+4.7*d,CZ+15,.92);brazier(j,h,CX+22.5*d,CZ-4.3,.85)}
 group.add(pave(kit,h,road))
 const street=j.raise(group);scene.add(group)
 return {group,tick(time,camera,level){breeze.value=time;thin(street,camera.position,level)}}
}

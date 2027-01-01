// Whalesend, the town of Frostmere. Boat people live under their upturned
// longships, and the road in runs through the bones of a sea dragon.
// Kit textures are by Quaternius (CC0). towns.js keeps the colliders and the
// plain version that shows until this loads.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {Joiner,thin,openKit,dressMaterial,breeze,breath,unveil} from './joiner.js'
import {horn,slab,beam,sheet,carve,lay,yard} from './carve.js'
import {monument,abodes} from './wares.js'
import {TOWN,stack,forge,glow} from './hamlet.js'
import {layouts} from './towns.js'
import {raiseLair} from './lairs.js'
const {PI,sin,cos,max,min,abs,hypot,atan2}=Math,TAU=PI*2
const CX=-270,CZ=-90,ice='#b4d2e6',slate='#7f9bb4',bone='#f2ecd8'

// The turtled hull: t runs from bow to stern, a from gunwale to keel.
const wide=t=>3.45*(1-max(0,-t)**3*.9)*(1-max(0,t-.4)*.1),high=t=>5.5+.7*t*t+(t<0?1.3*t*t:0)
function timbers(kit){
 const snow=new T.MeshStandardMaterial({color:0xf4faff,name:'Snow',roughness:.8}),frost=new T.MeshStandardMaterial({color:0x7fdcff,name:'Ice',emissive:0x1a8fd0,emissiveIntensity:.55})
 snow.onBeforeCompile=s=>lightShader(s,'0.')
 frost.onBeforeCompile=s=>{lightShader(s,'0.');s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);totalEmissiveRadiance=totalEmissiveRadiance*(.55+1.5*nightGlow)+vec3(.25,.6,.75)*rim;')}
 for(const m of [snow,frost]){m.customProgramCacheKey=()=>'winter'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
 snow.roughness=.8;snow.envMapIntensity=.6;frost.roughness=.12;frost.envMapIntensity=1.5
 const prow=high(1)
 // A carved dragon rears over the door.
 const head=slab([[-.5,-.3],[.5,-.5],[1.5,-.15],[2.7,-.35],[2.85,.05],[1.9,.35],[2.8,.5],[2.75,.95],[1.5,1.15],[.9,1.75],[-.2,1.3],[-1.6,1.75],[-.7,.8]],.62,.2);head.rotateY(-PI/2);head.translate(0,prow+3,6.5)
 carve(kit,'Prow',[[horn([[0,prow-.4,4.2],[0,prow+.3,5.6],[0,prow+1.6,6.4],[0,prow+3.3,6.3]],.46,.42,{rings:9,sides:7,bands:3}),'WoodTrim',3,'#a8683f'],[head,'Gold'],...[-1,1].flatMap(e=>[[horn([[e*.3,prow+4.3,6.2],[e*.75,prow+5,5.4],[e*.7,prow+5.9,5]],.17,.03,{rings:6,sides:5}),'RockTrim',3,bone],[new T.OctahedronGeometry(.17).translate(e*.36,prow+3.95,7.4),'Ice']]),
  [horn([[0,high(-1),-4.4],[0,high(-1)+.8,-5.7],[0,high(-1)+2.3,-6],[0,high(-1)+3,-5.2],[0,high(-1)+2.4,-4.7]],.36,.1,{rings:12,sides:6}),'WoodTrim',3,'#a8683f']])
 carve(kit,'Mound',[[sheet((r,c)=>{const a=r*TAU,d=1-c;return [sin(a)*d*(1+.14*sin(a*3)),.8*(1-d*d)-.12,cos(a)*d*(1+.12*cos(a*2+1))]},12,4,{flip:true}),'Snow']])
 carve(kit,'Shard',[[new T.ConeGeometry(.5,3,5,1).toNonIndexed().translate(0,1.2,0),'Ice'],[new T.ConeGeometry(.3,1.7,5,1).toNonIndexed().rotateZ(-.4).translate(.55,.6,.1),'Ice']])
 carve(kit,'RibBone',[[horn([[6,-1.3,0],[7,2.6,.2],[6.1,6.6,.5],[3.2,9.3,.3],[.5,9.9,0]],.36,.52,{rings:14,sides:7}),'RockTrim'],[horn([[6.2,-1,0],[6.05,-.2,0],[6.3,.5,0]],.62,.4,{rings:3,sides:7}),'RockTrim']])
 carve(kit,'Vertebra',[[new T.CylinderGeometry(.75,.9,1.5,8).rotateX(PI/2).translate(0,10.1,0),'RockTrim',5],[horn([[0,10.6,.2],[0,12,-.1],[0,13.3,-1]],.42,.06,{rings:6,sides:5,flat:.6}),'RockTrim'],...[-1,1].map(e=>[horn([[e*.6,10.2,0],[e*1.7,10.7,-.2],[e*2.4,10.5,-.5]],.3,.08,{rings:4,sides:5}),'RockTrim'])])
}
const seeded=n=>abs(sin(n*127.1+3.7)*43758.5)%1
function mounds(j,h,x,z,r,n,s=1){for(let k=0;k<n;k++){const a=k*TAU/n+seeded(k+x)*.8,q=r+seeded(k*3+z)*.6,X=x+sin(a)*q,Z=z+cos(a)*q,w=(.9+seeded(k*7+x)*1.1)*s;j.frame(X,h(X,Z)-.05,Z,a);j.put('Mound',0,0,0,0,{s:[w*1.3,w*.55,w]})}}
// The skull lies west of the road. Its ribs still stand over the way.
export const SKULL=[-14,50]
function dragon(j,h){
 // Ribs line the road behind the skull.
 const z0=CZ+31;j.eave=null
 for(let i=0;i<5;i++){const z=z0-11+i*4.6,s=.9+.06*i;for(const e of [-1,1]){j.frame(CX,h(CX+e*5.6,z),z,0,s);j.put('RibBone',0,0,0,0,{s:[e*5.6/6/s,1,1],rx:(i%2?.05:-.04),tint:bone})}
  j.frame(CX,h(CX,z)+.3*i,z,0,s);j.put('Vertebra',0,-.25,0,0,{tint:bone});j.put('Vertebra',0,-.12,2.5,0,{s:[.9,1,.9],tint:bone})
  if(i%2===0){j.put('Lantern_Wall',0,6.6,-.95,0,{s:1.5});glow(j,0,7.05,.5,.2);j.lathe('Trim_Metal',0,7.4,.45,[[0,.03],[2.2,.03]],{sides:4})}}
 const x=CX+SKULL[0],z=CZ+SKULL[1]
 for(const [u,v,s,a] of [[-10.6,3.5,1.5,.3],[9.6,5,1.3,2],[-10,-6.5,1.2,1]]){const X=x+u,Z=z+v;j.frame(X,h(X,Z)-.2,Z,a);j.put('Shard',0,0,0,0,{s,rz:.12})}
 for(const e of [-1,1])for(const v of [-5.5,4]){const X=x+e*9.2,Z=z+v;j.frame(X,h(X,Z)-.15,Z,v);j.put('Mound',0,0,0,0,{s:[1.7,.8,2.3]})}
}
// The bell light. A cold fire burns on top, for boats that never came home.
function beacon(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0,1.25)
 j.lathe('UnevenBrick',0,-1,0,[[0,2.4,.7],[1.8,2.1],[11,1.45]],{sides:12,tile:2.7,tint:ice});for(const t of [3.6,7.6])j.lathe('RockTrim',0,t,0,[[0,1.7],[.05,2.25-t*.05],[.4,2.2-t*.05],[.45,1.6]],{sides:12,tile:1.6,tint:slate}),j.lathe('Snow',0,t+.4,0,[[0,2.25-t*.05],[.16,2.1-t*.05],[.2,1.5]],{sides:12})
 j.lathe('WoodTrim',0,10,0,[[0,1.5],[.4,2.5,.7],[.75,2.6],[.8,0]],{sides:12});for(let i=0;i<8;i++){const a=i*TAU/8;j.put('Corner_Exterior_Wood',sin(a)*2.3,10.7,cos(a)*2.3,a,{s:[1,.98,1]});j.lathe('Ice',sin(a+.4)*2.5,9.2,cos(a+.4)*2.5,[[0,0],[.95,.12]],{sides:5})}
 j.put('Shard',-.2,10.8,0,0,{s:[2.2,.95,2.2]});j.put('Shard',.2,10.8,0,2.4,{s:[1.8,.8,1.8]})
 j.lathe('RoundTilesBlue',0,13.55,0,[[0,3.1],[1.2,1.9],[3.6,.3]],{sides:12,tile:1.8});j.lathe('Snow',0,14.7,0,[[0,2.05],[.25,1.9],[2.7,.36],[2.9,0]],{sides:12});j.lathe('Gold',0,17.3,0,[[0,.2],[.3,.3],[.6,.1],[1.8,0]],{sides:7})
 j.put('DoorFrame_Round_Brick',0,-.1,1.95,0,{tint:ice});j.put('Door_8_Round',-.52,0,1.95,0,{tint:'#7fb4d8'});for(const [a,q] of [[.5,3],[2.2,5],[-1.2,6]])j.put('Window_Thin_Round1',sin(a)*1.78,q,cos(a)*1.78,a,{s:.9})
 mounds(j,h,x,z,3.4,6)
}
// Whale-rib lamp posts.
function lamp(j,h,x,z,e,s=1){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,e>0?0:PI,s);j.lathe('UnevenBrick',0,-.4,0,[[0,.85,.7],[.9,.7],[.95,.85],[1.15,.8],[1.17,.2]],{sides:8,tile:2,tint:ice});j.lathe('Snow',0,.74,0,[[0,.84],[.12,.7],[.16,0]],{sides:8})
 j.put('RibBone',-3.6,1.1,0,0,{s:[.55,.48,.9],tint:bone});j.lathe('Trim_Metal',-2.6,4.55,.12,[[0,.03],[1.15,.03]],{sides:4});j.lathe('Gold',-2.6,4.3,.12,[[0,.34],[.08,.36],[.32,.08],[.34,0]],{sides:6});j.lathe('Ice',-2.6,3.55,.12,[[0,.14],[.08,.24],[.74,.3],[.76,0]],{sides:6});j.lathe('Gold',-2.6,3.36,.12,[[0,0],[.05,.1],[.17,.28],[.21,.2]],{sides:6})
}
export const flags=yard([CX,CZ])
const cobbled={key:'whalesend',map:'UnevenBrick',paint:`
   // Old harbour stones, swept clear down the middle and drifted over at the edges.
   vec3 g=texture2D(grain,vLay/3.2).rgb;float gap=smoothstep(.14,.34,dot(g,vec3(.3,.5,.2))),r=length(vLay-vec2(${CX}.,${CZ}.));
   float ring=smoothstep(.55,.45,abs(r-9.2))+smoothstep(.45,.35,abs(r-3.4));
   vec3 dye=mix(vec3(.62,.86,1.12),vec3(.86,1.0,1.12),.5+.5*sin(vLay.x*.4+sin(vLay.y*.3)*2.));dye=mix(dye,vec3(.28,.75,1.25),min(1.,ring)*.8);
   float drift=smoothstep(.25,.95,1.-vPaved+.35*sin(vLay.x*.8+sin(vLay.y*1.1))*sin(vLay.y*.7)+.3*(1.-gap));
   diffuseColor.rgb=mix(g*dye*1.25,vec3(.86,.93,1.),drift*.9);
   diffuseColor.a=smoothstep(.05,.4,vPaved);`}
export async function raiseFrostmere(scene,{height:h,road}){
 const group=new T.Group(),[a,home]=await Promise.all([request(TOWN),abodes(group,h,'frostmere',2)]);if(!a||!home)return null
 await breath();const kit=openKit(a);group.name='Whalesend'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 await breath();forge(kit);await breath();timbers(kit)
 const j=new Joiner(kit,h);let n=0
 for(const {0:kind,1:u,2:v,3:s=1,4:tu=0,5:tv=0} of layouts[2]){await breath()
  const x=CX+u,z=CZ+v
  if(kind==='hull'){const a=atan2(tu-u,tv-v);home(x,z,a,s);stack(j,h,x,z,a,[['Barrel',2.9*s,5.5*s,.4,{s:1.1}],['Crate_Wooden',-3*s,5.5*s,.2],['Barrel',-3.8*s,5.2*s,1,{s:1}]]);mounds(j,h,x,z,4.7*s,7)}
  else if(kind==='ribs')dragon(j,h)
  else if(kind==='bell')beacon(j,h,x,z)
 }
 for(const d of [-1,1]){lamp(j,h,CX+4.5*d,CZ+15,d,1.1);lamp(j,h,CX+22.5*d,CZ-4.3,d,.9)}
 await monument(group,h,'frostmere',CX+SKULL[0],CZ+SKULL[1],.5,2.1)
 await breath();group.add(lay(kit,h,[CX,CZ],(x,z)=>flags(x,z,road),cobbled))
 await breath();const lair=await raiseLair(2,kit,j,h,[CX,CZ],group);await breath();const street=await j.raiseSlowly(group);await unveil(scene,group)
 return {group,tick(time,camera,level){breeze.value=time;lair(time,camera);thin(street,camera,level)}}
}

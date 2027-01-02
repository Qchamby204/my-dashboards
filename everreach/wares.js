// Sculpted street furniture. The plain box version from props.js stands first,
// and stays if the model cannot be fetched.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {CASTER} from './sun.js'
import {clearView,centres} from './world.js'
import {inns} from './towns.js'
const sheets=['./models/house-ashenrift.glb?v=4c818dc57012','./models/house-copperwood.glb?v=41e198aa9d5a','./models/house-dawnspire.glb?v=e76f2ac4ac14','./models/house-frostmere.glb?v=521b99c3551e','./models/house-goldsteppe.glb?v=8bf77a0450d2','./models/house-starfall.glb?v=c727d7c727af','./models/house-sunvale.glb?v=e30a496a0d66','./models/house-thornwild.glb?v=5a0dc6ade5bf','./models/inn-ashenrift.glb?v=ee2cb8c77e51','./models/inn-copperwood.glb?v=8b85e920fd21','./models/inn-dawnspire.glb?v=52e7d572bcee','./models/inn-frostmere.glb?v=36da457f6003','./models/inn-goldsteppe.glb?v=356f1aaf2bff','./models/inn-starfall.glb?v=1c3ca755ea21','./models/inn-sunvale.glb?v=4d9c9f599968','./models/inn-thornwild.glb?v=0d692fad7898','./models/landmark-ashenrift.glb?v=b6e92a1c1389','./models/landmark-copperwood.glb?v=e4893623aa59','./models/landmark-dawnspire.glb?v=961f040b9a9c','./models/landmark-frostmere.glb?v=620ecf32d869','./models/landmark-goldsteppe.glb?v=063ce6fd9f87','./models/landmark-starfall.glb?v=47f35ebd7f8a','./models/landmark-sunvale.glb?v=aea27273bd21','./models/landmark-thornwild.glb?v=eabc1316a82f','./models/prop-bench.glb?v=3ba3d055f47a','./models/prop-cart.glb?v=ffea810e7d39','./models/prop-lamp.glb?v=969da2f67109','./models/prop-smithy.glb?v=11ff67bff9d0','./models/prop-stall.glb?v=400583746b6f','./models/prop-well.glb?v=a630e091e8e1']
const file=n=>sheets.find(s=>s.includes('/'+n+'.'))
// What stands at each place: [model, x, z, turn, size].
const files={stall:[['prop-stall',0,0,0,1.12]],well:[['prop-well',0,0,0,1]],forge:[['prop-smithy',0,0,0,1.15]],bench:[['prop-bench',0,0,0,1.05],['prop-lamp',1.55,-.15,0,1]],cart:[['prop-cart',0,0,Math.PI/2,1]]}
// Cloth is painted white in the model and dyed here, one colour for each town.
const dyes=['#2867b8','#c8482c','#3fa3bd','#7c55c4','#cf4a2a','#2f9a7a','#a8302c','#2f8fc4']
const dressed=new Map()
// frame carries packed points back to metres from the foot of the piece.
const glowing='step(.05,dot(totalEmissiveRadiance,vec3(1.)))'
function dress(m,kind,i,frame){
 const key=kind+i+frame.elements.map(v=>v.toFixed(3));if(dressed.has(key))return dressed.get(key)
 const c=m.clone();c.userData={shared:true};c.metalness=0;c.roughness=.85;c.envMapIntensity=.5
 clearView(c,1.5);const cut=c.onBeforeCompile
 c.onBeforeCompile=s=>{
  cut(s);lightShader(s,glowing);s.uniforms.dye={value:new T.Color(dyes[i])};s.uniforms.frame={value:frame}
  s.vertexShader='uniform mat4 frame;varying vec3 vStand;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStand=(frame*vec4(transformed,1.)).xyz;')
  s.fragmentShader='uniform vec3 dye;varying vec3 vStand;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {float hi=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),lo=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
   float white=smoothstep(.30,.48,lo)*(1.-smoothstep(.22,.42,(hi-lo)/max(hi,.01)))*smoothstep(1.5,1.75,vStand.y);
   float band=smoothstep(.46,.5,abs(fract(vStand.x*.9)-.5)*2.);
   vec3 bare=diffuseColor.rgb*mix(vec3(.62,.52,.44),vec3(.85),smoothstep(.35,.7,(hi-lo)/max(hi,.01)));
   diffuseColor.rgb=mix(bare,diffuseColor.rgb*mix(vec3(.92,.80,.60),dye*.95,band),white);}`)
 }
 c.customProgramCacheKey=()=>'wares';dressed.set(key,c);return c
}
// One copy with its lighter versions, each a single draw.
export function stand(asset,paint,steps){
 const lod=new T.LOD();asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{
  if(!o.isMesh)return;o.geometry.userData.shared=true
  const m=new T.Mesh(o.geometry,paint(o.material,o.matrixWorld.clone()));o.matrixWorld.decompose(m.position,m.quaternion,m.scale)
  m.castShadow=m.receiveShadow=true;m.layers.enable(CASTER);lod.addLevel(m,steps[o.userData.lod||0]??steps.at(-1))
 })
 return lod
}
// Swaps the boxes inside root for the sculpted piece once it arrives.
export async function refine(root,kind,i){
 if(!files[kind])return
 const list=files[kind],assets=await Promise.all(list.map(q=>request(file(q[0]))));if(!assets.every(Boolean))return
 root.clear()
 list.forEach(([name,x,z,turn,size],k)=>{const m=stand(assets[k],(o,at)=>dress(o,name,i,at),[0,20]);m.position.set(x,0,z);m.rotation.y=turn;m.scale.setScalar(size);root.add(m)})
}
// A house, an inn or the landmark of a land on its own, for places that are not a town.
export async function lone(kind,i){
 const name=['sunvale','copperwood','frostmere','starfall','goldsteppe','thornwild','ashenrift','dawnspire'][i],n=kind+'-'+name,a=await request(file(n)||'./models/'+n+'.glb');if(!a)return null
 return kind==='landmark'?stand(a,o=>paint(o,name,mood[name]),[0,34]):stand(a,(o,at)=>dress(o,n,i,at),[0,26])
}
// Each town's great landmark. Fire, stars and hearts burn low by day and bright after dark.
const mood={sunvale:[1.12,1.15],copperwood:[1.35,1.4],frostmere:[1.05,1.1],starfall:[1.35,1.25],goldsteppe:[1.1,1.15],thornwild:[1.3,1.3],ashenrift:[1.45,1.2],dawnspire:[1.05,1.1]}
const painted=new Map()
export function paint(o,name,[light,rich]){
 if(painted.has(name))return painted.get(name)
 const c=o.clone();c.userData={shared:true};c.metalness=0;c.roughness=.8;c.envMapIntensity=.6;c.side=T.FrontSide
 clearView(c,1.5);const cut=c.onBeforeCompile
 c.onBeforeCompile=s=>{
  cut(s);lightShader(s,glowing);s.uniforms.lift={value:new T.Vector2(light,rich)}
  s.fragmentShader='uniform vec2 lift;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb=max(mix(vec3(dot(diffuseColor.rgb,vec3(.3,.58,.12))),diffuseColor.rgb,lift.y),0.)*lift.x;`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=.75+1.8*nightGlow;')
 }
 c.customProgramCacheKey=()=>'monument';painted.set(name,c);return c
}
// Rests a piece on the lowest ground under its base, so no corner hangs in the air.
export function rest(m,h,x,z,r,sink,turn,size){
 let y=9e9;for(let k=0;k<8;k++)y=Math.min(y,h(x+Math.sin(k*.785)*r,z+Math.cos(k*.785)*r))
 m.position.set(x,Math.max(y,h(x,z)-sink),z);m.rotation.y=turn;m.scale.setScalar(size);return m
}
export async function monument(group,h,town,x,z,turn,size){
 const asset=await request(file('landmark-'+town));if(!asset)return null
 const m=rest(stand(asset,o=>paint(o,town,mood[town]),[0,26,60]),h,x,z,2.4*size,.12*size,turn,size)
 m.name='Landmark';group.add(m);return m
}
// A town's own house and inn. Returns a function that builds one on a lot, or null if a model is missing.
// tone: brightness and richness of the paint.
const tone={ashenrift:[1.5,1.2],frostmere:[1.25,1.1],thornwild:[1.2,1.15]}
export async function abodes(group,h,town,k){
 const [house,inn]=await Promise.all(['house-','inn-'].map(n=>request(file(n+town))));if(!house||!inn)return null
 const [CX,CZ]=centres[k]
 return (x,z,turn,s)=>{
  const great=Math.hypot(x-CX-inns[k][0],z-CZ-inns[k][1])<.5,name=(great?'inn-':'house-')+town
  const m=rest(stand(great?inn:house,o=>paint(o,name,tone[town]||[1.1,1.1]),[0,27,48]),h,x,z,3.4*s,.25,turn,great&&k?1:s)
  m.name=great?'Inn':'House';group.add(m)
 }
}

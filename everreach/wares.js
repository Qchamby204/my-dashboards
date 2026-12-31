// Sculpted street furniture. The plain box version from props.js stands first,
// and stays if the model cannot be fetched.
import * as T from './three.js'
import {request} from './sculpt.js'
import {lightShader} from './light.js'
import {CASTER} from './sun.js'
const files={stall:'./models/prop-stall.glb'}
// Cloth is painted white in the model and dyed here, one colour for each town.
const dyes=['#2867b8','#c8482c','#3fa3bd','#7c55c4','#cf4a2a','#2f9a7a','#a8302c','#2f8fc4']
const dressed=new Map()
// frame carries packed points back to metres from the foot of the piece.
function dress(m,kind,i,frame){
 const key=kind+i+frame.elements.map(v=>v.toFixed(3));if(dressed.has(key))return dressed.get(key)
 const c=m.clone();c.userData={shared:true};c.metalness=0;c.roughness=.85;c.envMapIntensity=.5
 c.onBeforeCompile=s=>{
  lightShader(s,'0.');s.uniforms.dye={value:new T.Color(dyes[i])};s.uniforms.frame={value:frame}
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
// Swaps the boxes inside root for the sculpted piece once it arrives.
export async function refine(root,kind,i){
 if(!files[kind])return
 const asset=await request(files[kind]);if(!asset)return
 const old=[...root.children],copy=new T.LOD()
 asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{
  if(!o.isMesh)return
  const m=new T.Mesh(o.geometry,dress(o.material,kind,i,o.matrixWorld.clone()));o.matrixWorld.decompose(m.position,m.quaternion,m.scale)
  m.castShadow=m.receiveShadow=true;m.layers.enable(CASTER);copy.addLevel(m,o.userData.lod?22:0)
 })
 for(const o of old)root.remove(o);copy.scale.setScalar(1.12);root.add(copy)
}

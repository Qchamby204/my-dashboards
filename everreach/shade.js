// Living shadows, for chapter nine. Any creature or person can be drawn as one: the shape stays, the
// surface becomes night with a cold edge of light, so it reads against dark ground as well as bright.
import * as T from './three.js'
const skin=(body,edge)=>{
 const m=new T.MeshBasicMaterial({color:body});m.userData.shade=true;m.userData.shared=true
 m.onBeforeCompile=s=>{
  s.uniforms.edge={value:new T.Color(edge)}
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSee,vFace;')
   .replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )','#if 1')
   .replace('#include <project_vertex>','#include <project_vertex>\nvSee=-mvPosition.xyz;vFace=transformedNormal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 edge;varying vec3 vSee,vFace;').replace('#include <opaque_fragment>','float rim=pow(1.-abs(dot(normalize(vFace+1e-5),normalize(vSee))),2.6);outgoingLight+=edge*rim;\n#include <opaque_fragment>')
 }
 m.customProgramCacheKey=()=>'shade';return m
}
let foe=null,friend=null,ghost=null,stone=null
// Call each frame: parts that load or change detail later are caught as they appear.
export function darken(model,kind=true){
 if(!model)return
 if(kind==='stone'){
  // A statue: one pale stone for everything, lit like the town around it. Glows and cloth light are left out.
  if(!stone){stone=new T.MeshStandardMaterial({color:'#b5b1a6',roughness:.92,flatShading:false});stone.userData.shade=true;stone.userData.shared=true}
  model.traverse(o=>{if(o.isSprite)o.visible=false;else if(o.isMesh&&o.material!==stone&&!o.userData.shadow&&!o.userData.plinth){if([].concat(o.material).some(m=>m?.transparent))o.visible=false;else o.material=stone}});return
 }
 const m=kind==='friend'?friend??=skin('#151030','#8fb4ff'):kind==='ghost'?ghost??=skin('#3f8f86','#d6fff2'):foe??=skin('#0a0616','#a06cff')
 model.traverse(o=>{if(o.isMesh&&!o.material?.userData?.shade&&!o.userData.shadow&&!o.material?.transparent)o.material=m})
}

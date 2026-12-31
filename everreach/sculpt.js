// Sculpted models: compressed .glb files with skeletons, painted textures and
// lighter versions for distance. The parser is fetched only when the first
// model is asked for, so the title screen pays nothing for it.
//
//  request(url)   starts a load and resolves to an asset, or null if it failed
//  ready(url)     the asset if it is here now, otherwise null
//  spawn(asset)   a copy to put in a scene, sharing shapes and textures
//  tend(...)      once a frame, sends new textures to the graphics chip in turn
//
// A copy answers through root.userData.sculpt:
//  play(name,{fade,once,speed,at})   step(dt)   joint(name)   far(metres,level)
import * as T from './three.js'
import {lightShader} from './light.js'
import {CASTER} from './sun.js'

const assets=new Map(),here=new Map(),queue=[]
let tools=null
async function parser(){
 const {GLTFLoader,swift,plain}=await import('./gltf.js')
 // Some pages may not compile WebAssembly. The plain decoder is slower and works anywhere.
 let decoder=plain
 try{if(swift.supported){await swift.ready;decoder=swift}}catch{}
 const loader=new GLTFLoader()
 loader.setMeshoptDecoder(decoder)
 // Pictures are decoded straight from the file, off the main thread, with no address of their own.
 loader.register(p=>{
  const usual=p.loadImageSource.bind(p)
  p.loadImageSource=async(i,l)=>{
   const def=p.json.images[i]
   if(def.bufferView===undefined||typeof createImageBitmap==='undefined')return usual(i,l)
   const bytes=await p.getDependency('bufferView',def.bufferView)
   const tex=new T.Texture(await createImageBitmap(new Blob([bytes],{type:def.mimeType}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}))
   tex.flipY=false;tex.needsUpdate=true;tex.userData.mimeType=def.mimeType
   return tex
  }
  return {name:'EVERREACH_direct_images'}
 })
 return loader
}

export function request(url){
 if(!assets.has(url))assets.set(url,load(url).then(a=>{here.set(url,a);return a}).catch(e=>{
  // Leave the door open for another try after a dropped connection.
  console.warn('Model unavailable: '+url+' '+e.message);setTimeout(()=>assets.delete(url),8000);return null
 }))
 return assets.get(url)
}
export const ready=url=>here.get(url)||null

async function load(url){
 const [loader,res]=await Promise.all([tools??=parser().catch(e=>{tools=null;throw e}),fetch(url)])
 if(!res.ok)throw new Error('status '+res.status)
 const file=await loader.parseAsync(await res.arrayBuffer(),'')
 return prepare(file,url)
}

// Exported so that a test can hand in a parsed file.
export function prepare(file,url=''){
 const scene=file.scene,dressed=new Map(),steps=[0]
 scene.updateMatrixWorld(true)
 const box=new T.Box3()
 scene.traverse(o=>{
  if(!o.isMesh)return
  o.geometry.userData.shared=true
  if(!dressed.has(o.material))dressed.set(o.material,finish(o.material))
  o.material=dressed.get(o.material)
  o.layers.enable(CASTER)
  // Lighter copies are named after the full one: Body, Body_lod1, Body_lod2.
  o.userData.lod=+(o.userData.lod??o.name.match(/_lod(\d)$/i)?.[1]??0)
  if(!steps.includes(o.userData.lod))steps.push(o.userData.lod)
  if(o.isSkinnedMesh){
   // Measured once, with room for a raised weapon or a lunge.
   o.skeleton.update();o.computeBoundingSphere();o.boundingSphere.radius*=1.6
   o.computeBoundingBox();box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld))
  }else{o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}
 })
 const clips=new Map(file.animations.map(c=>[c.name.toLowerCase(),c]))
 return {url,scene,clips,steps:steps.sort(),box,height:box.max.y-box.min.y,info:file.scene.userData}
}

// Painted surfaces take the same daylight, lamps, spells and hit flash as the rest of the world.
function finish(m){
 m.userData.shared=true
 for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap']){
  const tex=m[k];if(!tex||queue.includes(tex))continue
  tex.anisotropy=k==='map'?4:2;queue.push(tex)
 }
 const jolt={value:new T.Vector4(1,.86,.68,0)}
 m.userData.jolt=jolt
 m.onBeforeCompile=shader=>{
  lightShader(shader,m.emissiveMap||m.emissive?.getHex()?'step(.05,dot(totalEmissiveRadiance,vec3(1.)))':'0.')
  shader.uniforms.jolt=jolt
  shader.fragmentShader='uniform vec4 jolt;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,jolt.rgb*1.5,jolt.w*.8);\n#include <opaque_fragment>')
 }
 const lit=!!(m.emissiveMap||m.emissive?.getHex())
 m.customProgramCacheKey=()=>'sculpt-1'+lit
 return m
}
const heated=new Map()
function hot(m){
 let h=heated.get(m)
 if(!h){
  h=m.clone();h.userData={shared:true};const jolt=h.userData.jolt={value:new T.Vector4(1,.86,.68,0)},base=m.onBeforeCompile
  h.onBeforeCompile=(s,r)=>{base(s,r);s.uniforms.jolt=jolt};h.customProgramCacheKey=m.customProgramCacheKey
  heated.set(m,h)
 }
 return h
}

function copy(source){
 const twin=new Map(),root=source.clone(),pair=(a,b)=>{twin.set(a,b);a.children.forEach((c,i)=>pair(c,b.children[i]))}
 pair(source,root)
 const frames=new Map()
 source.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const mesh=twin.get(o)
  // Every level of detail moves on one skeleton, so bones are worked out once.
  if(!frames.has(o.skeleton.uuid))frames.set(o.skeleton.uuid,new T.Skeleton(o.skeleton.bones.map(b=>twin.get(b)),o.skeleton.boneInverses))
  mesh.bindMatrix.copy(o.bindMatrix);mesh.bind(frames.get(o.skeleton.uuid),mesh.bindMatrix)
  mesh.boundingSphere=o.boundingSphere.clone()
 })
 return root
}

export function spawn(asset,{scale=1,height=0}={}){
 const body=copy(asset.scene),root=new T.Group(),meshes=[],joints=new Map()
 root.add(body);body.scale.multiplyScalar(height?height/asset.height:scale)
 body.traverse(o=>{if(o.isMesh)meshes.push(o);if(o.name)joints.set(o.name.toLowerCase(),o)})
 const mixer=asset.clips.size?new T.AnimationMixer(body):null,actions=new Map()
 let now=null,shown=-1
 const self={
  asset,body,meshes,mixer,
  get playing(){return now?.getClip().name.toLowerCase()||''},
  joint:n=>joints.get(n.toLowerCase())||null,
  has:n=>asset.clips.has(n.toLowerCase()),
  play(name,{fade=.18,once=false,speed=1,at=0,restart=false}={}){
   const clip=asset.clips.get(name.toLowerCase());if(!clip)return null
   let a=actions.get(clip);if(!a)actions.set(clip,a=mixer.clipAction(clip))
   a.setEffectiveTimeScale(speed)
   if(a===now&&!restart)return a
   a.reset();a.time=at;a.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once
   a.setEffectiveTimeScale(speed);a.setEffectiveWeight(1);a.play()
   if(now&&now!==a){if(fade)now.crossFadeTo(a,fade,false);else now.stop()}
   now=a;return a
  },
  step(dt){mixer?.update(dt)},
  // Choose the version that suits the distance. level is the picture quality, 0 to 2.
  far(metres,level=2){
   const want=(metres>[9,14,20][level]?1:0)+(metres>[22,32,46][level]?1:0),top=asset.steps[asset.steps.length-1],k=Math.min(top,want+(level?0:1))
   if(k===shown)return;shown=k
   for(const m of meshes)m.visible=m.userData.lod===k||!asset.steps.includes(k)&&m.userData.lod===0
  },
  dispose(){mixer?.stopAllAction();for(const m of meshes)m.skeleton?.dispose()}
 }
 self.far(0,2)
 let lit=false
 root.userData.sculpt=self
 root.userData.flash=v=>{
  if(v>.004){for(const m of meshes){const cool=m.userData.cool??=m.material,h=hot(cool);h.userData.jolt.value.w=v;m.material=h}lit=true}
  else if(lit){for(const m of meshes)if(m.userData.cool)m.material=m.userData.cool;lit=false}
 }
 return root
}

// One picture a frame, so a new arrival never causes a stutter.
export function tend(renderer){
 if(!queue.length||!renderer.initTexture)return
 renderer.initTexture(queue.shift())
}

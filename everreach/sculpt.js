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
//  wear(slot,asset,{joint,hide})     puts on armour made for the same skeleton,
//                                    or holds a rigid piece at a joint. null takes it off.
// spawn(asset,{moves}) borrows the clips of another file with the same bones, so
// one set of animations serves every character.
import * as T from './three.js'
import {lightShader} from './light.js'
import {CASTER} from './sun.js'
import {lighten} from './thrift.js'
import {tidy,remember} from './tidy.js'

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
   const as={colorSpaceConversion:'none',premultiplyAlpha:'none'};let image=await createImageBitmap(new Blob([bytes],{type:def.mimeType}),as)
   // On a phone the pictures that only say what glows are kept at half size. They are a quarter of all the memory.
   if(image.width>512&&/_e(_|$)/.test(def.name||'')&&globalThis.matchMedia?.('(pointer:coarse)').matches)try{const small=await createImageBitmap(image,{...as,resizeWidth:512,resizeHeight:Math.round(512*image.height/image.width),resizeQuality:'high'});image.close();image=small}catch{}
   const tex=new T.Texture(image)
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
// Called while playing. What has been let go is fetched again from this device when it is next needed.
export const settleDown=(roots,now)=>tidy(roots,now,here,url=>{here.delete(url);assets.delete(url)})

// A few files at a time, people and what they wear before the scenery. All at once, a slow connection
// would share itself between forty models and finish none of them for minutes.
const line=[[],[]];let busy=0
function bring(url){
 const first=/models\/(recruit|head|arms|set|leather|hood)/.test(url)
 return new Promise((done,fail)=>{line[first?0:1].push(()=>fetch(url,{priority:first?'high':'low'}).then(async r=>{const body=r.ok?await r.arrayBuffer():null;return {ok:r.ok,status:r.status,arrayBuffer:async()=>body}}).then(done,fail).finally(()=>{busy--;next()}));next()})
}
function next(){while(busy<5){const go=line[0].shift()||line[1].shift();if(!go)return;busy++;go()}}
async function load(url){
 const [loader,res]=await Promise.all([tools??=parser().catch(e=>{tools=null;throw e}),bring(url)])
 if(!res.ok)throw new Error('status '+res.status)
 const file=await loader.parseAsync(await res.arrayBuffer(),''),old=new Set(queue),asset=prepare(file,url)
 // Let the graphics chip take it in before anyone wears it. Nobody waits long: the frames may be stopped.
 // What has just been asked for goes ahead of the scenery.
 if(tending){
  const own=queue.filter(q=>!old.has(q)),rest=jobs.splice(0);queue.splice(0,queue.length,...own,...queue.filter(q=>old.has(q)))
  // A box of parts is never drawn as it comes: whoever builds from it readies what they build.
  const parts=/models\/(town|wild|tree-)/.test(url);if(!parts)warm(asset.scene)
  await Promise.race([new Promise(done=>{jobs.push(()=>own.some(q=>queue.includes(q))||done(),...rest)}),new Promise(done=>setTimeout(done,350))])
 }
 return asset
}

// Exported so that a test can hand in a parsed file.
export function prepare(file,url=''){
 const scene=file.scene,dressed=new Map(),steps=[0]
 // tools/shrink.mjs keeps places in 12 bits. Widened once here, so that everyone else sees what was sculpted.
 const widen=file.asset?.extras?.drop,wide=new Set()
 if(widen)scene.traverse(o=>{const at=o.isMesh&&o.geometry.attributes.position,list=at&&(at.data||at).array;if(list&&!wide.has(list)){wide.add(list);for(let i=0;i<list.length;i++)list[i]=Math.max(-32767,Math.min(32767,list[i]*(1<<widen)))}})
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
export function finish(m){
 m.userData.shared=true
 for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap']){
  const tex=m[k];if(!tex||queue.includes(tex))continue
  tex.anisotropy=k==='map'?4:2;queue.push(tex)
 }
 const jolt={value:new T.Vector4(1,.86,.68,0)}
 m.userData.jolt=jolt
 m.onBeforeCompile=shader=>{
  lightShader(shader,m.emissiveMap||m.emissive?.getHex()?'step(.05,dot(totalEmissiveRadiance,vec3(1.)))':'0.',false,true)
  shader.uniforms.jolt=jolt
  shader.fragmentShader='uniform vec4 jolt;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,jolt.rgb*1.5,jolt.w*.8);\n#include <opaque_fragment>')
 }
 const lit=!!(m.emissiveMap||m.emissive?.getHex())
 m.customProgramCacheKey=()=>'sculpt-2'+lit
 return m
}
const heated=remember(new Map())
export function hot(m){
 let h=heated.get(m)
 if(!h){
  h=m.clone();h.userData={shared:true};const jolt=h.userData.jolt={value:new T.Vector4(1,.86,.68,0)},base=m.onBeforeCompile
  h.onBeforeCompile=(s,r)=>{base(s,r);s.uniforms.jolt=jolt};h.customProgramCacheKey=m.customProgramCacheKey
  heated.set(m,h)
 }
 return h
}

// Rigging tools name the same bone Hips, mixamorig:Hips or hips_01. Compare what they share.
export const bone=n=>n.toLowerCase().replace(/^.*[:|]/,'').replace(/^mixamorig\d*/,'').replace(/[^a-z0-9]/g,'')
function borrow(clip,joints,lender,asset){
 const root=lender.scene,own=asset.scene,hipA=find(root),hipB=find(own),k=hipA&&hipB&&Math.abs(hipA.position.y)>.001?hipB.position.y/hipA.position.y:1
 const tracks=[]
 for(const t of clip.tracks){
  const dot=t.name.lastIndexOf('.'),name=t.name.slice(0,dot),kind=t.name.slice(dot),b=joints.get(bone(name));if(!b)continue
  // Bodies differ in build. Take turns from the lender, and travel only from the hips.
  if(kind==='.scale'||kind==='.position'&&bone(name)!=='hips')continue
  const c=t.clone();c.name=b.name+kind;if(kind==='.position')c.values=c.values.map(v=>v*k)
  tracks.push(c)
 }
 return new T.AnimationClip(clip.name,clip.duration,tracks)
}
function find(root){let h=null;root.traverse(o=>{if(!h&&bone(o.name)==='hips')h=o});return h}
const lent=new WeakMap()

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

export function spawn(asset,{scale=1,height=0,moves=null}={}){
 const body=copy(asset.scene),root=new T.Group(),meshes=[],joints=new Map()
 root.add(body);body.scale.multiplyScalar(height?height/asset.height:scale)
 body.traverse(o=>{if(o.isMesh)meshes.push(o);if(o.name){joints.set(o.name.toLowerCase(),o);if(!joints.has(bone(o.name)))joints.set(bone(o.name),o)}})
 let clips=asset.clips
 if(moves){
  // Worked out once for each pair of files, then shared by every copy.
  if(!lent.has(asset))lent.set(asset,new Map())
  const known=lent.get(asset);if(!known.has(moves))known.set(moves,new Map([...moves.clips].map(([n,c])=>[n,borrow(c,joints,moves,asset)])))
  clips=new Map([...known.get(moves),...asset.clips])
 }
 const worn=new Map(),mixer=clips.size?new T.AnimationMixer(body):null,actions=new Map()
 let now=null,shown=-1,thinned=false
 const self={
  asset,body,meshes,mixer,
  get playing(){return now?.getClip().name.toLowerCase()||''},
  joint:n=>joints.get(n.toLowerCase())||joints.get(bone(n))||null,
  has:n=>clips.has(n.toLowerCase()),
  wear(slot,piece,{joint=null,hide=[]}={}){
   const old=worn.get(slot)
   if(old){for(const m of old.added){m.removeFromParent();const i=meshes.indexOf(m);if(i>=0)meshes.splice(i,1);if(m.isSkinnedMesh)m.skeleton.dispose()}for(const m of old.hidden)if(![...worn].some(([k,w])=>k!==slot&&w.hidden.includes(m)))m.userData.covered=false;worn.delete(slot)}
   if(piece){
    const added=[],hidden=meshes.filter(m=>hide.some(h=>m.name.toLowerCase().startsWith(h.toLowerCase())))
    for(const m of hidden)m.userData.covered=true
    if(joint){
     const at=self.joint(joint);if(!at)return false
     const thing=piece.scene.clone();at.add(thing);added.push(thing);thing.traverse(o=>{if(o.isMesh){o.name=slot+' '+o.name;added.push(o)}})
    }else piece.scene.traverse(o=>{
     if(!o.isSkinnedMesh)return
     const bones=o.skeleton.bones.map(b=>joints.get(bone(b.name)))
     if(bones.some(b=>!b)){console.warn('Armour bone missing on the body: '+o.skeleton.bones.filter((b,i)=>!bones[i]).map(b=>b.name).join(', '));return}
     const m=new T.SkinnedMesh(o.geometry,o.material);m.name=slot+' '+o.name;m.userData.lod=o.userData.lod;m.layers.mask=o.layers.mask
     m.bind(new T.Skeleton(bones,o.skeleton.boneInverses),o.bindMatrix);m.boundingSphere=(meshes.find(q=>q.isSkinnedMesh)||o).boundingSphere.clone()
     body.add(m);added.push(m)
    })
    for(const m of added)if(m.isMesh)meshes.push(m)
    worn.set(slot,{added,hidden,steps:piece.steps})
   }
   const k=shown;shown=-1;settle(Math.max(0,k));return true
  },
  play(name,{fade=.18,once=false,speed=1,at=0,restart=false}={}){
   const clip=clips.get(name.toLowerCase());if(!clip)return null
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
   const want=(metres>[9,14,20][level]?1:0)+(metres>[22,32,46][level]?1:0),k=Math.min(2,want+(level?0:1))
   if(k!==shown)settle(k)
   const slim=!level&&metres>14;if(slim!==thinned){thinned=slim;for(const m of meshes)if(m.userData.lod===2)lighten(m,slim)}
  },
  dispose(){mixer?.stopAllAction();for(const m of meshes)m.skeleton?.dispose()}
 }
 // Each file may offer a different number of lighter copies, so each mesh family picks its own nearest.
 function settle(k){
  shown=k;const best=new Map(),family=m=>m.name.replace(/_lod\d$/i,'')
  for(const m of meshes){const f=family(m),l=m.userData.lod||0;if(l<=k&&!(best.get(f)>=l))best.set(f,l)}
  for(const m of meshes)m.visible=!m.userData.covered&&(m.userData.lod||0)===best.get(family(m))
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

// Pictures are sent and materials made ready a little each frame, before they are seen,
// so a new arrival never causes a stutter.
const jobs=[],known=new WeakMap();let tending=false
export function warm(root){
 root.traverse(o=>{
  if(!o.material||!o.isMesh&&!o.isPoints||!(o.layers.mask&1))return
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   const kind=(o.isSkinnedMesh?1:0)+(o.isInstancedMesh?2:0)+(o.instanceColor?4:0),had=known.get(m)??new Set();if(had.has(kind))continue
   had.add(kind);known.set(m,had);jobs.push(o)
  }
 })
}
export function tend(renderer,scene,camera){
 tending=true
 if(queue.length&&renderer.initTexture)renderer.initTexture(queue.shift())
 if(!jobs.length)return
 const from=performance.now()
 do{
  const o=jobs[0]
  // Whoever waits for a model waits for its pictures too.
  if(typeof o==='function'){if(o()===true)return;jobs.shift();continue}
  jobs.shift()
  if(renderer.compile&&camera&&o.material&&!o.material.isShaderMaterial){const kids=o.children;o.children=[];try{renderer.compile(o,camera,scene)}finally{o.children=kids}}
 }while(jobs.length&&performance.now()-from<1.5)
}

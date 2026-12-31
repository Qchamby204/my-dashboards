// Sculpted bodies on the joints the game already moves. A model file carries its own
// skeleton with the same names. Its rest pose is lined up with our joints, so every
// attack, spell, stance and idle in motion.js drives it without new clips.
import * as T from './three.js'
import {request,ready} from './sculpt.js'
import {regalia} from './regalia.js'

const side=['R','L']                       // limbs[0] is the hero's right
export const bodies={
 'warrior-starter':'models/warrior-starter.glb?v=1be04faa041a',
 'warrior-plate':'models/warrior-plate.glb?v=33d349c9b7d8',
 'warrior-sunlion':'models/warrior-sunlion.glb?v=e17d1bc1bda6',
 'arms-sunlion':'models/arms-sunlion.glb?v=9224a13dc1ce'
}

// Which sculpted body suits this hero, or nothing while there is none for them yet.
export function bodyFor({race=0,cls=0,gear={}}){
 // Everyone who fights in plate shares one body. regalia.js gives each class and set its colours.
 if(![0,1,8].includes(cls)||race!==0)return ''
 const chest=gear.chest
 if(chest?.tier===5)return 'warrior-sunlion'
 return chest&&(chest.tier||chest.rarity>1)?'warrior-plate':'warrior-starter'
}

// The sword and shield that belong to a set, for the hands that hold them.
export const armsFor=({cls=0,gear={}})=>cls===0&&gear.weapon?.tier===5?'arms-sunlion':''

export function sculpted(model,name,{size=1.2,arms='',who,shown=()=>true}={}){
 const url=bodies[name];if(!url||!model?.userData.rig?.limbs)return model
 const put=asset=>{if(asset&&shown()&&!model.userData.figure){fit(model,asset,size);if(who)regalia(model,name,who)}}
 const now=ready(url);if(now)put(now);else request(url).then(put)
 if(bodies[arms]){
  const give=asset=>{if(asset&&shown()&&!model.userData.arms)arm(model,asset)}
  const got=ready(bodies[arms]);if(got)give(got);else request(bodies[arms]).then(give)
 }
 return model
}

function fit(model,asset,size){
 const f=model.userData.rig,rig=f.rig,at=new Map(),meshes=[]
 asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{if(o.isBone)at.set(o.name.toLowerCase(),new T.Vector3().setFromMatrixPosition(o.matrixWorld));if(o.isSkinnedMesh)meshes.push(o)})
 if(!meshes.length)return
 const P=n=>at.get(n.toLowerCase()),len=(a,b)=>P(a).distanceTo(P(b))
 // Yesterday's shapes step aside; what the hero carries stays.
 const held=new Set();for(const l of f.limbs)l.weapon?.traverse(o=>held.add(o))
 rig.traverse(o=>{if((o.isMesh||o.isSprite)&&!held.has(o)&&o.name!=='relic'&&!o.userData.sculpted){o.visible=false;o.userData.replaced=true}})
 rig.scale.setScalar(size)
 const hips=new T.Group();hips.name='hips';hips.position.copy(P('hips'));rig.add(hips)
 f.body.position.copy(P('torso'))
 const from=(node,n,base)=>node.position.copy(P(n)).sub(P(base))
 from(f.head,'head','torso');f.head.scale.setScalar(1);if(f.cape)from(f.cape,'cape','torso')
 const joint=new Map([['hips',hips],['torso',f.body],['head',f.head],['cape',f.cape||f.body]])
 f.limbs.forEach((l,i)=>{
  const s=side[i]
  from(l.arm,'arm'+s,'torso');l.elbow.position.set(0,-len('arm'+s,'elbow'+s),0)
  const hand=new T.Group();hand.name='hand'+s;hand.position.set(0,-len('elbow'+s,'hand'+s),0);l.elbow.add(hand)
  if(l.weapon){
   const holder=l.weapon.parent;if(holder!==l.elbow){holder.position.set(0,0,0);holder.scale.setScalar(1)}
   l.weapon.position.set(0,-len('elbow'+s,'hand'+s)-.085,.035);l.weapon.scale.multiplyScalar(1/size)
  }
  l.leg.position.copy(P('leg'+s));l.leg.scale.setScalar(1);l.shin.position.set(0,-len('leg'+s,'shin'+s),0);l.ankle.position.set(0,-len('shin'+s,'ankle'+s),0)
  joint.set('arm'+s.toLowerCase(),l.arm).set('elbow'+s.toLowerCase(),l.elbow).set('hand'+s.toLowerCase(),hand).set('leg'+s.toLowerCase(),l.leg).set('shin'+s.toLowerCase(),l.shin).set('ankle'+s.toLowerCase(),l.ankle)
 })
 const worn=[]
 for(const m of meshes){
  const bones=m.skeleton.bones.map(b=>joint.get(b.name.toLowerCase())||f.body)
  tide(m.material)
  const g=new T.SkinnedMesh(m.geometry,m.material);g.name=m.name;g.userData.lod=m.userData.lod||0;g.castShadow=g.receiveShadow=true
  g.boundingSphere=m.boundingSphere.clone();rig.add(g)
  g.bind(new T.Skeleton(bones,m.skeleton.boneInverses),new T.Matrix4());g.frustumCulled=false;g.onBeforeRender=tick
  g.visible=!g.userData.lod;worn.push(g)
 }
 model.userData.figure={asset,meshes:worn,far(k){for(const m of worn)m.visible=m.userData.lod===Math.min(k,asset.steps[asset.steps.length-1])}}
 model.userData.dressed?.(model)
}

// Fire in the eyes, stones and cloak rolls slowly upward instead of sitting still.
const clock={value:0}
function tide(m){
 if(!m.emissiveMap||m.userData.tide)return
 m.userData.tide=true
 const base=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{
  base(s,r);s.uniforms.tide=clock
  s.fragmentShader='uniform float tide;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.62+.5*sin(tide*2.1+vViewPosition.y*7.)*sin(tide*1.3+vViewPosition.x*4.+vViewPosition.y*3.);')
 }
 m.customProgramCacheKey=()=>key+'-tide'
}
const tick=()=>{clock.value=performance.now()/1000%600}

// A set's weapons share one file: the sword on the right-hand joint, the shield on the left.
function arm(model,asset){
 const l=model.userData.rig.limbs,hold={handr:l[0].weapon,handl:l[1].weapon}
 if(!hold.handr)return
 for(const w of [hold.handr,hold.handl])w?.traverse(o=>{if(o!==w)o.visible=false})
 asset.scene.updateMatrixWorld(true)
 const list=[]
 asset.scene.traverse(o=>{if(o.isSkinnedMesh)list.push(o)})
 for(const m of list){
  tide(m.material)
  const g=new T.SkinnedMesh(m.geometry,m.material);g.name=m.name;g.userData.lod=m.userData.lod||0;g.castShadow=g.receiveShadow=true
  g.onBeforeRender=tick;g.userData.sculpted=true;model.userData.rig.rig.add(g)
  g.bind(new T.Skeleton(m.skeleton.bones.map(b=>hold[b.name.toLowerCase()]||hold.handr),m.skeleton.boneInverses),new T.Matrix4());g.frustumCulled=false;g.visible=!g.userData.lod
 }
 model.userData.arms=asset
}

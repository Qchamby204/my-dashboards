// Sculpted bodies on the joints the game already moves. A model file carries its own
// skeleton with the same names. Its rest pose is lined up with our joints, so every
// attack, spell, stance and idle in motion.js drives it without new clips.
import * as T from './three.js'
import {request,ready} from './sculpt.js'
import {lighten} from './thrift.js'
import {regalia} from './regalia.js'
import {wearFor,isShe,dyed,hatStand,crop} from './townwear.js'

const side=['R','L']                       // limbs[0] is the hero's right
export const bodies={
 'warrior-starter':'models/warrior-starter.glb?v=e724c83fa7b5',
 'warrior-plate':'models/warrior-plate.glb?v=1e1ee9ecfba7',
 'warrior-sunlion':'models/warrior-sunlion.glb?v=2b25abe40f61',
 'warrior-cinder':'models/warrior-cinder.glb?v=9e53707facda',
 'mage-winterglass':'models/mage-winterglass.glb?v=f4fd12f910e2',
 'robe-starter':'models/robe-starter.glb?v=695dbe9c3b4a',
 'robe-fine':'models/robe-fine.glb?v=e593670c4608',
 'leather-fine':'models/leather-fine.glb?v=a621d8ecd70a',
 'set-wayfarer':'models/set-wayfarer.glb?v=6fc0b52717a4',
 'set-copperthorn':'models/set-copperthorn.glb?v=f7b5c23cdf39',
 'set-wildroot':'models/set-wildroot.glb?v=623928e0db86',
 'head-human':'models/head-human.glb?v=cca5a31c24a1',
 'head-highelf':'models/head-highelf.glb?v=b29b649a57d1',
 'head-darkelf':'models/head-darkelf.glb?v=6bc9ed9705d5',
 'head-dwarf':'models/head-dwarf.glb?v=3cbcb98cb0d1',
 'head-orc':'models/head-orc.glb?v=d0b8e6e9a48d',
 'head-undead':'models/head-undead.glb?v=6731d15ee689',
 'head-dragonkin':'models/head-dragonkin.glb?v=a7367b471a49',
 'head-fellborn':'models/head-fellborn.glb?v=b52d0e16d864',
 'head-auralin':'models/head-auralin.glb?v=ba72f5c62f1e',
 'folk-work':'models/folk-work.glb?v=1737aa001061',
 'folk-coat':'models/folk-coat.glb?v=9ea7e14ef27c',
 'folk-gown':'models/folk-gown.glb?v=d3ce89320e84',
 'folk-guard':'models/folk-guard.glb?v=09a78ff7f32b',
 'folk-work-w':'models/folk-work-w.glb?v=02efbb229ef1',
 'folk-coat-w':'models/folk-coat-w.glb?v=03c49c434667',
 'folk-gown-w':'models/folk-gown-w.glb?v=590cd81e01fe',
 'folk-guard-w':'models/folk-guard-w.glb?v=4b7c2e330777',
 'folk-hats':'models/folk-hats.glb?v=61fea460eba7',
 // The same outfits and ancestries on a woman's body.
 'warrior-starter-w':'models/warrior-starter-w.glb?v=ad3476d196f3',
 'warrior-plate-w':'models/warrior-plate-w.glb?v=280a9db56ec5',
 'warrior-sunlion-w':'models/warrior-sunlion-w.glb?v=0ae77d8d03e3',
 'warrior-cinder-w':'models/warrior-cinder-w.glb?v=44909b86d11d',
 'mage-winterglass-w':'models/mage-winterglass-w.glb?v=4c466b0e80d0',
 'robe-starter-w':'models/robe-starter-w.glb?v=bcf21393673b',
 'robe-fine-w':'models/robe-fine-w.glb?v=453d2de929c3',
 'leather-fine-w':'models/leather-fine-w.glb?v=41ac6dc243a0',
 'head-human-w':'models/head-human-w.glb?v=ecb453bc8333',
 'head-highelf-w':'models/head-highelf-w.glb?v=4e75d33bbc02',
 'head-darkelf-w':'models/head-darkelf-w.glb?v=6fe52e41c6b6',
 'head-dwarf-w':'models/head-dwarf-w.glb?v=5503c1a7cd15',
 'head-orc-w':'models/head-orc-w.glb?v=31ceaa4de848',
 'head-undead-w':'models/head-undead-w.glb?v=50434ebd1582',
 'head-dragonkin-w':'models/head-dragonkin-w.glb?v=b72fc5f592e4',
 'head-fellborn-w':'models/head-fellborn-w.glb?v=d86e9217856f',
 'head-auralin-w':'models/head-auralin-w.glb?v=115003b063ce',
 'set-wayfarer-w':'models/set-wayfarer-w.glb?v=a5587f65dc40',
 'set-copperthorn-w':'models/set-copperthorn-w.glb?v=e8d2c3cc4f49',
 'set-wildroot-w':'models/set-wildroot-w.glb?v=4c210ca402a3',
 'set-astral':'models/set-astral.glb?v=ff5fd48827c1',
 'set-astral-w':'models/set-astral-w.glb?v=06a02fa63e13',
 'set-firstlight':'models/set-firstlight.glb?v=b72cf8560972',
 'set-firstlight-w':'models/set-firstlight-w.glb?v=a08ad2cd7106',
 'arms-sunlion':'models/arms-sunlion.glb?v=9224a13dc1ce',
 // One weapon for each way of fighting. Hammers and axes bring the shield of their set.
 'arms-cinder-blade':'models/arms-cinder-blade.glb?v=34deb23667f9',
 'arms-cinder-hammer':'models/arms-cinder-hammer.glb?v=9bdab78b3d4e',
 'arms-cinder-bow':'models/arms-cinder-bow.glb?v=8d2a7b75c82c',
 'arms-cinder-knives':'models/arms-cinder-knives.glb?v=6aaf16441935',
 'arms-cinder-staff':'models/arms-cinder-staff.glb?v=acd57d7eebef',
 'arms-cinder-axe':'models/arms-cinder-axe.glb?v=4740ffef5af4',
 'arms-astral-blade':'models/arms-astral-blade.glb?v=9ce4094c0be9',
 'arms-astral-hammer':'models/arms-astral-hammer.glb?v=189250cd516f',
 'arms-astral-bow':'models/arms-astral-bow.glb?v=1404c00913ef',
 'arms-astral-knives':'models/arms-astral-knives.glb?v=5c302e17c29a',
 'arms-astral-staff':'models/arms-astral-staff.glb?v=a9630bc23c3b',
 'arms-astral-axe':'models/arms-astral-axe.glb?v=8a093f391f44',
 'arms-firstlight-blade':'models/arms-firstlight-blade.glb?v=6e5e11adeb48',
 'arms-firstlight-hammer':'models/arms-firstlight-hammer.glb?v=1644470c2a79',
 'arms-firstlight-bow':'models/arms-firstlight-bow.glb?v=05812d433f12',
 'arms-firstlight-knives':'models/arms-firstlight-knives.glb?v=d85aa8cdf9fb',
 'arms-firstlight-staff':'models/arms-firstlight-staff.glb?v=dea7c868dd1c',
 'arms-firstlight-axe':'models/arms-firstlight-axe.glb?v=5985c616dbb0'
}

// Ancestry: its face, its build, and the skin that shows on bare hands and chest.
const folk=[['human',1,1,1,'#e2a077'],['highelf',.93,1.03,.96,'#f0c39c'],['darkelf',.93,1.03,.96,'#7a68a8'],['dwarf',1.13,.82,1.1,'#df9068'],['orc',1.12,1.05,1.1,'#6f9444'],['undead',.95,1,.92,'#93a392'],['dragonkin',1.12,1.06,1.1,'#a8402e'],['fellborn',1.03,1.02,1.02,'#b4483e'],['auralin',.93,1.03,.96,'#8fb4e6']]
export const faceFor=({race=0})=>'head-'+(folk[race]||folk[0])[0]
const cut=(name,she)=>bodies[she&&name+'-w']||bodies[name]
// A closed helm hides hair, ears and horns.
const helmed=new Set(['warrior-sunlion','warrior-cinder','mage-winterglass','set-wayfarer','set-copperthorn','set-wildroot','set-astral','set-firstlight'])
// A full mask covers the face as well, beard and all.
const masked=new Set(['set-copperthorn','set-astral','set-firstlight'])

// Which sculpted body suits this hero, or nothing while there is none for them yet.
// Everyone of a trade shares one cut. regalia.js gives each class and set its colours.
const plated=new Set([0,1,8]),robed=new Set([4,5,6])          // the rest wear leather
// These orders have one sculpt so far, and every trade wears it until it has a cut of its own.
const shared={1:'set-wayfarer',2:'set-copperthorn',4:'set-astral',6:'set-wildroot',8:'set-firstlight'}
export function bodyFor({cls=0,gear={}}){
 const chest=gear.chest,fine=chest&&(chest.tier||chest.rarity>1)
 if(shared[chest?.tier])return shared[chest.tier]
 if(robed.has(cls))return chest?.tier===3?'mage-winterglass':fine?'robe-fine':'robe-starter'
 if(plated.has(cls)&&chest?.tier===5)return 'warrior-sunlion'
 if(plated.has(cls)&&chest?.tier===7)return 'warrior-cinder'
 return fine?plated.has(cls)?'warrior-plate':'leather-fine':'warrior-starter'
}

// The weapons that belong to a set, for the hands that hold them. The rest carry the painted ones.
const kinds=['blade','hammer','bow','knives','staff','staff','staff','staff','axe'],armoury={4:'astral',7:'cinder',8:'firstlight'}
export const armsFor=({cls=0,gear={}})=>{
 const tier=gear.weapon?.tier
 return cls===0&&tier===5?'arms-sunlion':armoury[tier]?'arms-'+armoury[tier]+'-'+kinds[cls]:''
}

// A person of the town in the clothes of their trade and region.
export function townsperson(model,{race=0,...who}){
 const wear=wearFor(who)
 return wear?sculpted(model,wear.body,{race,wear,size:wear.child?1.1:wear.chief?1.24:1.17}):model
}
// Travellers, companions and anyone else who fights: a hero's own armour.
export const adventurer=(model,q)=>sculpted(model,bodyFor(q),{race:q.race,arms:armsFor(q),who:{...q,she:q.she??isShe(q.name)},size:1.17})

export function sculpted(model,name,{size=1.2,race=0,arms='',who,wear=null,she=who?.she??wear?.she,shown=()=>true}={}){
 const url=cut(name,she);if(!url||!model?.userData.rig?.limbs)return model
 // Body and face arrive together, so nobody stands about without a head.
 const face=cut(faceFor({race}),she),files=[url,face];if(wear?.hat)files.push(bodies['folk-hats'])
 const put=([body,head,hats])=>{if(body&&head&&shown()&&!model.userData.figure){fit(model,body,head,{size,race,she,bare:!helmed.has(name),hidden:masked.has(name),wear,hats,simple:who?.simple});if(who&&!wear)regalia(model,name,who)}}
 if(files.every(ready))put(files.map(ready));else Promise.all(files.map(request)).then(put)
 if(bodies[arms]){
  const give=asset=>{if(asset&&shown()&&!model.userData.arms)arm(model,asset)}
  const got=ready(bodies[arms]);if(got)give(got);else request(bodies[arms]).then(give)
 }
 return model
}

// Skin is marked in the shine picture, so one body serves every ancestry.
const skins=new Map()
function skinned(m,race){
 if(!race||!m.roughnessMap)return m
 const key=m.uuid+race;if(skins.has(key))return skins.get(key)
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey(),tint={value:new T.Color(folk[race][4])},own=new T.Color(folk[0][4])
 tint.value.r/=own.r;tint.value.g/=own.g;tint.value.b/=own.b
 c.userData={...m.userData};c.onBeforeCompile=(s,r)=>{base(s,r);s.uniforms.skinTint=tint;s.fragmentShader='uniform vec3 skinTint;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\ndiffuseColor.rgb*=mix(skinTint,vec3(1.),smoothstep(.1,.24,texelRoughness.r));')}
 c.customProgramCacheKey=()=>name+'-skin';skins.set(key,c);return c
}

function fit(model,asset,head,{size,race,she,bare,hidden,wear,hats,simple}){
 const f=model.userData.rig,rig=f.rig,at=new Map(),meshes=[]
 asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{if(o.isBone)at.set(o.name.toLowerCase(),new T.Vector3().setFromMatrixPosition(o.matrixWorld));if(o.isSkinnedMesh&&(!wear||wear.apron||!/^apron/i.test(o.name)))meshes.push(o)})
 if(!meshes.length)return
 const worn_=hats&&wear?.hat?'hat_'+wear.hat:''
 if(worn_)hats.scene.traverse(o=>{if(o.isSkinnedMesh&&o.name.replace(/_lod\d$/,'')===worn_){o.userData.hat=true;meshes.push(o)}})
 if(!hidden)head.scene.traverse(o=>{if(o.isSkinnedMesh&&(bare||!/^crown/i.test(o.name))){o.userData.face=true;meshes.push(o)}})
 const P=n=>at.get(n.toLowerCase()),len=(a,b)=>P(a).distanceTo(P(b))
 // Yesterday's shapes step aside; what the hero carries stays.
 const held=new Set();for(const l of f.limbs)l.weapon?.traverse(o=>held.add(o))
 rig.traverse(o=>{if((o.isMesh||o.isSprite)&&!held.has(o)&&o.name!=='relic'&&!o.userData.sculpted){o.visible=false;o.userData.replaced=true}})
 {const [,x,y,z]=folk[race]||folk[0];const w=she?[.92,.985,.95]:[1,1,1];rig.scale.set(size*x*w[0],size*y*w[1],size*z*w[2])}
 const hips=new T.Group();hips.name='hips';hips.position.copy(P('hips'));rig.add(hips)
 f.body.position.copy(P('torso'))
 const from=(node,n,base)=>node.position.copy(P(n)).sub(P(base))
 from(f.head,'head','torso');f.head.scale.setScalar(1);if(f.cape)from(f.cape,'cape','torso')
 const joint=new Map([['hips',hips],['torso',f.body],['head',f.head],['cape',f.cape||f.body]])
 f.limbs.forEach((l,i)=>{
  const s=side[i]
  // Simple people are made without elbows and knees. They get them here.
  if(!l.elbow){l.elbow=new T.Group();l.arm.add(l.elbow);if(l.weapon)l.elbow.add(l.weapon)}
  if(!l.shin){l.shin=new T.Group();l.leg.add(l.shin)}
  if(!l.ankle){l.ankle=new T.Group();l.shin.add(l.ankle)}
  from(l.arm,'arm'+s,'torso');l.elbow.position.set(0,-len('arm'+s,'elbow'+s),0)
  const hand=new T.Group();hand.name='hand'+s;hand.position.set(0,-len('elbow'+s,'hand'+s),0);l.elbow.add(hand)
  if(l.weapon){
   const holder=l.weapon.parent;if(holder!==l.elbow){holder.position.set(0,0,0);holder.scale.setScalar(1)}
   l.weapon.position.set(0,-len('elbow'+s,'hand'+s)-.085,.035);l.weapon.scale.multiplyScalar(1/size)
  }
  l.leg.position.copy(P('leg'+s));l.leg.scale.setScalar(1);l.shin.position.set(0,-len('leg'+s,'shin'+s),0);l.ankle.position.set(0,-len('shin'+s,'ankle'+s),0)
  joint.set('arm'+s.toLowerCase(),l.arm).set('elbow'+s.toLowerCase(),l.elbow).set('hand'+s.toLowerCase(),hand).set('leg'+s.toLowerCase(),l.leg).set('shin'+s.toLowerCase(),l.shin).set('ankle'+s.toLowerCase(),l.ankle)
 })
 const worn=[],stand=worn_?hatStand(f.head,(folk[race]||folk[0])[0]):null
 if(wear?.child)f.head.scale.setScalar(1.22)
 // The simple face underneath no longer needs to come alive up close.
 delete model.userData.meet;f.face=null
 for(const m of meshes){
  const bones=m.skeleton.bones.map(b=>m.userData.hat&&b.name.toLowerCase()==='head'?stand:joint.get(b.name.toLowerCase())||f.body)
  tide(m.material)
  const g=new T.SkinnedMesh(worn_&&/^crown/i.test(m.name)?crop(m,wear.hat):m.geometry,wear&&!m.userData.face?dyed(skinned(m.material,m.userData.hat?0:race),wear.a,wear.b):skinned(m.material,m.userData.face?0:race));g.name=m.name;g.userData.lod=m.userData.lod||0;g.userData.face=!!m.userData.face;g.castShadow=g.receiveShadow=true
  if(wear&&(g.userData.face&&(worn_||!/^crown/i.test(m.name))||/^apron/i.test(m.name)))g.castShadow=false
  // From far off the soft patch under the feet is shadow enough.
  if(g.userData.lod>1)g.castShadow=false
  g.boundingSphere=m.boundingSphere.clone();rig.add(g)
  g.bind(new T.Skeleton(bones,m.skeleton.boneInverses),new T.Matrix4());g.frustumCulled=false;g.onBeforeRender=tick
  g.visible=!g.userData.lod;worn.push(g)
 }
 model.userData.figure={asset,meshes:worn,folk:!!wear,far(k){
  // Step 3 is the far shape with fewer triangles still. Only the lowest picture setting asks for it.
  const top=asset.steps[asset.steps.length-1]
  for(const m of worn){m.visible=m.userData.lod===Math.min(k,top);if(m.visible&&m.userData.lod===2)lighten(m,k>2)}
  if(this.slim!==k>2){this.slim=k>2;for(const l of f.limbs)l.weapon?.traverse(o=>{if(o.isMesh)lighten(o,k>2)})}}}
 // Others arrive in their lightest shape. The next frame looks at how near they are.
 if(wear||simple)model.userData.figure.far(2)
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
 // A bow keeps its string, which each archer draws for themselves.
 for(const w of [hold.handr,hold.handl]){let some=false;w?.traverse(o=>{if(o.userData.forged){o.visible=false;some=true}});if(!some)w?.traverse(o=>{if(o!==w)o.visible=false})}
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

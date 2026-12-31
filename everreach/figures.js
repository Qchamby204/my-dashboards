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
 'recruit-rogue':'models/recruit-rogue.glb?v=b30bdbbcc526',
 'recruit-shaman-w':'models/recruit-shaman-w.glb?v=47eae34aa305',
 'recruit-shaman':'models/recruit-shaman.glb?v=026734f3df9f',
 'recruit-druid-w':'models/recruit-druid-w.glb?v=b40790773590',
 'recruit-druid':'models/recruit-druid.glb?v=dc40298253bd',
 'recruit-priest-w':'models/recruit-priest-w.glb?v=73a18cef9c3c',
 'recruit-priest':'models/recruit-priest.glb?v=72afc0505e09',
 'recruit-warlock-w':'models/recruit-warlock-w.glb?v=c8dbf273c3a9',
 'recruit-warlock':'models/recruit-warlock.glb?v=1920c1243215',
 'recruit-mage-w':'models/recruit-mage-w.glb?v=c9a3e4d68095',
 'recruit-mage':'models/recruit-mage.glb?v=5f843fec78d0',
 'recruit-rogue-w':'models/recruit-rogue-w.glb?v=ed84fcca506c',
 'recruit-hunter-w':'models/recruit-hunter-w.glb?v=35348f17d7e1',
 'recruit-hunter':'models/recruit-hunter.glb?v=288ab9bf5480',
 'recruit-paladin-w':'models/recruit-paladin-w.glb?v=85f8d8fa8955',
 'recruit-paladin':'models/recruit-paladin.glb?v=907751652ff5',
 'recruit-warrior-w':'models/recruit-warrior-w.glb?v=214f1d3e8100',
 'recruit-warrior':'models/recruit-warrior.glb?v=13252bc9fbba',
 'warrior-plate':'models/warrior-plate.glb?v=897085f8661a',
 'warrior-plate-w':'models/warrior-plate-w.glb?v=87d9ea5ce8c6',
 'warrior-sunlion':'models/warrior-sunlion.glb?v=5111b34ef4dd',
 'warrior-sunlion-w':'models/warrior-sunlion-w.glb?v=6c121c2ba897',
 'warrior-cinder':'models/warrior-cinder.glb?v=740759a67c4c',
 'warrior-cinder-w':'models/warrior-cinder-w.glb?v=f8dd3f46e282',
 'mage-winterglass':'models/mage-winterglass.glb?v=1daea679cc02',
 'mage-winterglass-w':'models/mage-winterglass-w.glb?v=9adad57bd1f3',
 'robe-fine':'models/robe-fine.glb?v=57e318ffa373',
 'robe-fine-w':'models/robe-fine-w.glb?v=77a3af4521c2',
 'leather-fine':'models/leather-fine.glb?v=8178028ed97a',
 'leather-fine-w':'models/leather-fine-w.glb?v=051d2e4f4cdd',
 'set-wayfarer':'models/set-wayfarer.glb?v=814e398d15a5',
 'set-wayfarer-w':'models/set-wayfarer-w.glb?v=28869ee343e3',
 'set-copperthorn':'models/set-copperthorn.glb?v=a95d40cdcef8',
 'set-copperthorn-w':'models/set-copperthorn-w.glb?v=691d3926e651',
 'set-wildroot':'models/set-wildroot.glb?v=0e04de21e893',
 'set-wildroot-w':'models/set-wildroot-w.glb?v=4878aac07f15',
 'head-human':'models/head-human.glb?v=36f2484568a9',
 'head-highelf':'models/head-highelf.glb?v=8d8c31a370c8',
 'head-darkelf':'models/head-darkelf.glb?v=254aef876cc6',
 'head-dwarf':'models/head-dwarf.glb?v=1d0bcb027567',
 'head-orc':'models/head-orc.glb?v=315599de4ddc',
 'head-undead':'models/head-undead.glb?v=dc31a5d3215f',
 'head-dragonkin':'models/head-dragonkin.glb?v=bd92559fb0b4',
 'head-fellborn':'models/head-fellborn.glb?v=9df7cf5f3e3e',
 'head-auralin':'models/head-auralin.glb?v=24419687e914',
 'folk-work':'models/folk-work.glb?v=f7ab9c0e0536',
 'folk-coat':'models/folk-coat.glb?v=5a56c1f281e8',
 'folk-gown':'models/folk-gown.glb?v=e416c8989062',
 'folk-guard':'models/folk-guard.glb?v=abae8035058e',
 'folk-work-w':'models/folk-work-w.glb?v=7b69fd94d595',
 'folk-coat-w':'models/folk-coat-w.glb?v=c95ad559181f',
 'folk-gown-w':'models/folk-gown-w.glb?v=e1a4c6bb80ea',
 'folk-guard-w':'models/folk-guard-w.glb?v=4f7cfba82d43',
 'folk-apron':'models/folk-apron.glb?v=e2233cb387fb',
 'folk-apron-w':'models/folk-apron-w.glb?v=d41ecc565657',
 'folk-hats':'models/folk-hats.glb?v=90c64104ff46',
 // The same outfits and ancestries on a woman's body.
 'head-human-w':'models/head-human-w.glb?v=832befb73cd5',
 'head-highelf-w':'models/head-highelf-w.glb?v=a584182941a6',
 'head-darkelf-w':'models/head-darkelf-w.glb?v=a9961e869c8f',
 'head-dwarf-w':'models/head-dwarf-w.glb?v=159ec577407a',
 'head-orc-w':'models/head-orc-w.glb?v=adfc205872f0',
 'head-undead-w':'models/head-undead-w.glb?v=2bac3a15e1c3',
 'head-dragonkin-w':'models/head-dragonkin-w.glb?v=85b898325c35',
 'head-fellborn-w':'models/head-fellborn-w.glb?v=a815c9210538',
 'head-auralin-w':'models/head-auralin-w.glb?v=07bb04c14950',
 'set-astral':'models/set-astral.glb?v=1b0b62586194',
 'set-astral-w':'models/set-astral-w.glb?v=107a431b6265',
 'set-firstlight':'models/set-firstlight.glb?v=ec8c67af53e9',
 'set-firstlight-w':'models/set-firstlight-w.glb?v=f8ba9767b749',
 'set-sunlion-robe':'models/set-sunlion-robe.glb?v=514eb3f6e4c8',
 'set-sunlion-robe-w':'models/set-sunlion-robe-w.glb?v=3a635661425c',
 'set-sunlion-leather':'models/set-sunlion-leather.glb?v=25ca3bb0812a',
 'set-sunlion-leather-w':'models/set-sunlion-leather-w.glb?v=dbbc43e27c28',
 'set-cinder-robe':'models/set-cinder-robe.glb?v=88bd5cb0f848',
 'set-cinder-robe-w':'models/set-cinder-robe-w.glb?v=80d2530fd410',
 'set-cinder-leather':'models/set-cinder-leather.glb?v=ace87aa8f3ad',
 'set-cinder-leather-w':'models/set-cinder-leather-w.glb?v=114040ce9708',
 'set-winterglass-plate':'models/set-winterglass-plate.glb?v=b4a11ed2c802',
 'set-winterglass-plate-w':'models/set-winterglass-plate-w.glb?v=34b8f0b461df',
 'set-winterglass-leather':'models/set-winterglass-leather.glb?v=2078048098af',
 'set-winterglass-leather-w':'models/set-winterglass-leather-w.glb?v=63804b2d26fd',
 // Each class sets out with arms of its own.
 'arms-recruit-warrior':'models/arms-recruit-warrior.glb?v=b31e75e43952',
 'arms-recruit-paladin':'models/arms-recruit-paladin.glb?v=9746da48bb04',
 'arms-recruit-hunter':'models/arms-recruit-hunter.glb?v=3f86ead43570',
 'arms-recruit-rogue':'models/arms-recruit-rogue.glb?v=4348fd66c5c5',
 'arms-recruit-mage':'models/arms-recruit-mage.glb?v=bca9af4966f4',
 'arms-recruit-warlock':'models/arms-recruit-warlock.glb?v=85de78d9436e',
 'arms-recruit-priest':'models/arms-recruit-priest.glb?v=83de3aaa2096',
 'arms-recruit-druid':'models/arms-recruit-druid.glb?v=1a018763ac12',
 'arms-recruit-shaman':'models/arms-recruit-shaman.glb?v=4b5439d60046',
 'arms-sunlion':'models/arms-sunlion.glb?v=3e115ce1bdbe',
 // One weapon for each way of fighting. Hammers and axes bring the shield of their set.
 'arms-wayfarer-blade':'models/arms-wayfarer-blade.glb?v=c8b7a8bc167f',
 'arms-wayfarer-hammer':'models/arms-wayfarer-hammer.glb?v=921bae19af80',
 'arms-wayfarer-bow':'models/arms-wayfarer-bow.glb?v=8e57205b3edc',
 'arms-wayfarer-knives':'models/arms-wayfarer-knives.glb?v=2b2caa851549',
 'arms-wayfarer-staff':'models/arms-wayfarer-staff.glb?v=95eb34fc3a16',
 'arms-wayfarer-axe':'models/arms-wayfarer-axe.glb?v=fc67086a1527',
 'arms-copperthorn-blade':'models/arms-copperthorn-blade.glb?v=24bc3085dfbd',
 'arms-copperthorn-hammer':'models/arms-copperthorn-hammer.glb?v=aff275459945',
 'arms-copperthorn-bow':'models/arms-copperthorn-bow.glb?v=e17fbc3272e5',
 'arms-copperthorn-knives':'models/arms-copperthorn-knives.glb?v=7dbf3b4a2da1',
 'arms-copperthorn-staff':'models/arms-copperthorn-staff.glb?v=db417a1a3ad7',
 'arms-copperthorn-axe':'models/arms-copperthorn-axe.glb?v=ad222ccd6933',
 'arms-winterglass-blade':'models/arms-winterglass-blade.glb?v=2f1dd7a1a585',
 'arms-winterglass-hammer':'models/arms-winterglass-hammer.glb?v=01a90311e364',
 'arms-winterglass-bow':'models/arms-winterglass-bow.glb?v=094fdf0e4432',
 'arms-winterglass-knives':'models/arms-winterglass-knives.glb?v=da329e51aa0b',
 'arms-winterglass-staff':'models/arms-winterglass-staff.glb?v=30ce31b84e90',
 'arms-winterglass-axe':'models/arms-winterglass-axe.glb?v=82e5a4f40170',
 'arms-sunlion-hammer':'models/arms-sunlion-hammer.glb?v=fe582f4e12a3',
 'arms-sunlion-bow':'models/arms-sunlion-bow.glb?v=c82e50d128d4',
 'arms-sunlion-knives':'models/arms-sunlion-knives.glb?v=58bc0f840de5',
 'arms-sunlion-staff':'models/arms-sunlion-staff.glb?v=11b375eca5cb',
 'arms-sunlion-axe':'models/arms-sunlion-axe.glb?v=60b5dca68d98',
 'arms-wildroot-blade':'models/arms-wildroot-blade.glb?v=09eeda301af8',
 'arms-wildroot-hammer':'models/arms-wildroot-hammer.glb?v=335b5152238b',
 'arms-wildroot-bow':'models/arms-wildroot-bow.glb?v=e9ff48181eda',
 'arms-wildroot-knives':'models/arms-wildroot-knives.glb?v=63eac8746508',
 'arms-wildroot-staff':'models/arms-wildroot-staff.glb?v=53e4a9003627',
 'arms-wildroot-axe':'models/arms-wildroot-axe.glb?v=8d73175194d5',
 'arms-cinder-blade':'models/arms-cinder-blade.glb?v=0041b69a69cf',
 'arms-cinder-hammer':'models/arms-cinder-hammer.glb?v=116b7e7611be',
 'arms-cinder-bow':'models/arms-cinder-bow.glb?v=2b46d56252c3',
 'arms-cinder-knives':'models/arms-cinder-knives.glb?v=c8f37e42c830',
 'arms-cinder-staff':'models/arms-cinder-staff.glb?v=2606b5df6f03',
 'arms-cinder-axe':'models/arms-cinder-axe.glb?v=b4727c27058e',
 'arms-astral-blade':'models/arms-astral-blade.glb?v=7502d08c5304',
 'arms-astral-hammer':'models/arms-astral-hammer.glb?v=8f98d5288e4f',
 'arms-astral-bow':'models/arms-astral-bow.glb?v=859236d0925c',
 'arms-astral-knives':'models/arms-astral-knives.glb?v=6a3274338749',
 'arms-astral-staff':'models/arms-astral-staff.glb?v=cd739883dee2',
 'arms-astral-axe':'models/arms-astral-axe.glb?v=d330ceceb9a5',
 'arms-firstlight-blade':'models/arms-firstlight-blade.glb?v=8c02ef988ec4',
 'arms-firstlight-hammer':'models/arms-firstlight-hammer.glb?v=7566729f6437',
 'arms-firstlight-bow':'models/arms-firstlight-bow.glb?v=c6af413bec4d',
 'arms-firstlight-knives':'models/arms-firstlight-knives.glb?v=4a802d82a9a8',
 'arms-firstlight-staff':'models/arms-firstlight-staff.glb?v=c1183f6ab5ad',
 'arms-firstlight-axe':'models/arms-firstlight-axe.glb?v=44c9bd0b66f8'
}

// Ancestry: its face, its build, and the skin that shows on bare hands and chest.
const folk=[['human',1,1,1,'#d49173'],['highelf',.93,1.03,.96,'#f0c39c'],['darkelf',.93,1.03,.96,'#7a68a8'],['dwarf',1.13,.82,1.1,'#df9068'],['orc',1.12,1.05,1.1,'#6f9444'],['undead',.95,1,.92,'#93a392'],['dragonkin',1.12,1.06,1.1,'#a8402e'],['fellborn',1.03,1.02,1.02,'#b4483e'],['auralin',.93,1.03,.96,'#8fb4e6']]
export const faceFor=({race=0})=>'head-'+(folk[race]||folk[0])[0]
const cut=(name,she)=>bodies[she&&name+'-w']||bodies[name]
// A closed helm hides hair, ears and horns.
const helmed=new Set(['warrior-sunlion','warrior-cinder','mage-winterglass','set-wayfarer','set-copperthorn','set-wildroot','set-astral','set-firstlight','set-sunlion-robe','set-sunlion-leather','set-cinder-robe','set-cinder-leather','set-winterglass-plate','set-winterglass-leather'])
// A full mask covers the face as well, beard and all.
const masked=new Set(['set-wayfarer','set-copperthorn','set-astral','set-firstlight','set-wildroot','set-winterglass-plate','mage-winterglass','set-winterglass-leather','warrior-sunlion','set-sunlion-robe','set-sunlion-leather','warrior-cinder','set-cinder-robe','set-cinder-leather'])

// Which sculpted body suits this hero, or nothing while there is none for them yet.
// Everyone of a trade shares one cut. regalia.js gives each class and set its colours.
const plated=new Set([0,1,8]),robed=new Set([4,5,6])          // the rest wear leather
// These orders have one sculpt that every trade wears.
const shared={1:'set-wayfarer',2:'set-copperthorn',4:'set-astral',6:'set-wildroot',8:'set-firstlight'}
// These orders are cut three ways: plate, robe, leather.
const tailored={3:['set-winterglass-plate','mage-winterglass','set-winterglass-leather'],5:['warrior-sunlion','set-sunlion-robe','set-sunlion-leather'],7:['warrior-cinder','set-cinder-robe','set-cinder-leather']}
// What each class wears on its first day.
const recruits=['warrior','paladin','hunter','rogue','mage','warlock','priest','druid','shaman']
export function bodyFor({cls=0,gear={}}){
 const chest=gear.chest,fine=chest&&(chest.tier||chest.rarity>1)
 if(shared[chest?.tier])return shared[chest.tier]
 const cut=plated.has(cls)?0:robed.has(cls)?1:2
 if(tailored[chest?.tier])return tailored[chest.tier][cut]
 return fine?['warrior-plate','robe-fine','leather-fine'][cut]:'recruit-'+(recruits[cls]||recruits[0])
}

// The weapons that belong to a set, for the hands that hold them.
const kinds=['blade','hammer','bow','knives','staff','staff','staff','staff','axe'],armoury=['','wayfarer','copperthorn','winterglass','astral','sunlion','wildroot','cinder','firstlight']
const callings=['warrior','paladin','hunter','rogue','mage','warlock','priest','druid','shaman']
export const armsFor=({cls=0,gear={}})=>{
 const tier=gear.weapon?.tier
 return cls===0&&tier===5?'arms-sunlion':armoury[tier]?'arms-'+armoury[tier]+'-'+kinds[cls]:gear.weapon&&callings[cls]?'arms-recruit-'+callings[cls]:''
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
 if(files.every(ready))put(files.map(ready))
 else{
  // The old plain shapes wait out of sight. They come forward only if the files are lost or very late.
  const rig=model.userData.rig.rig,show=()=>{rig.visible=true};rig.visible=false
  const late=setTimeout(show,6000);late.unref?.()
  Promise.all(files.map(request)).then(put).finally(()=>{clearTimeout(late);show()})
 }
 if(bodies[arms]){
  const give=asset=>{if(asset&&shown()&&!model.userData.arms)arm(model,asset)}
  const got=ready(bodies[arms]);if(got)give(got);else request(bodies[arms]).then(give)
 }
 return model
}

// Skin is marked in the shine picture, so one body serves every ancestry.
const skins=new Map()
// What each ancestry's own face is painted with, a touch brighter, so arms and hands match it.
const flesh=['#d08a70','#b98660','#5a5170','#a3512f','#8f8145','#85827a','#a1483a','#9c302c','#6f88a8']
function skinned(m,race){
 if(!m.roughnessMap)return m
 const key=m.uuid+race;if(skins.has(key))return skins.get(key)
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey(),tint={value:new T.Color(flesh[race])},own=new T.Color('#e2a077')   // the skin every body is painted with
 tint.value.r/=own.r;tint.value.g/=own.g;tint.value.b/=own.b
 c.userData={...m.userData};c.onBeforeCompile=(s,r)=>{base(s,r);s.uniforms.skinTint=tint;s.fragmentShader='uniform vec3 skinTint;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\ndiffuseColor.rgb*=mix(skinTint,vec3(1.),smoothstep(.1,.24,texelRoughness.r));')}
 c.customProgramCacheKey=()=>name+'-skin';skins.set(key,c);return c
}

// Blades, hammers and shields were drawn for broader hands.
const heavy=new Set([0,1,8])
function fit(model,asset,head,{size,race,she,bare,hidden,wear,hats,simple}){
 const f=model.userData.rig,rig=f.rig,at=new Map(),grips=new Map(),meshes=[]
 asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{if(o.isBone&&/^grip/i.test(o.name))grips.set(o.name.toLowerCase(),o.position);if(o.isBone)at.set(o.name.toLowerCase(),new T.Vector3().setFromMatrixPosition(o.matrixWorld));if(o.isSkinnedMesh)meshes.push(o)})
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
 from(f.head,'head','torso');f.head.scale.setScalar(1.07);if(f.cape)from(f.cape,'cape','torso')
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
   const grip=grips.get('grip'+s.toLowerCase());l.weapon.position.set(0,-len('elbow'+s,'hand'+s),0);if(grip)l.weapon.position.add(grip);else l.weapon.position.add(new T.Vector3(0,-.085,.035));l.weapon.scale.multiplyScalar((heavy.has(f.cls)?.86:1)/size)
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
  tide(m.material);if(m.userData.face)m.material.color.setScalar(.84)   // faces sit in full sun
  const g=new T.SkinnedMesh(worn_&&/^crown/i.test(m.name)?crop(m,wear.hat):m.geometry,wear&&!m.userData.face?dyed(m.userData.hat?m.material:skinned(m.material,race),wear.a,wear.b):m.userData.face?m.material:skinned(m.material,race));g.name=m.name;g.userData.lod=m.userData.lod||0;g.userData.face=!!m.userData.face;g.castShadow=g.receiveShadow=true
  if(wear&&g.userData.face&&(worn_||!/^crown/i.test(m.name)))g.castShadow=false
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
  this.step=k;model.userData.wield?.(k)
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
 const list=[],held=[]
 asset.scene.traverse(o=>{if(o.isSkinnedMesh)list.push(o)})
 for(const m of list){
  tide(m.material)
  const g=new T.SkinnedMesh(m.geometry,m.material);g.name=m.name;g.userData.lod=m.userData.lod||0;g.castShadow=g.receiveShadow=true
  g.onBeforeRender=tick;g.userData.sculpted=true;model.userData.rig.rig.add(g)
  g.bind(new T.Skeleton(m.skeleton.bones.map(b=>hold[b.name.toLowerCase()]||hold.handr),m.skeleton.boneInverses),new T.Matrix4());g.frustumCulled=false;g.visible=!g.userData.lod;held.push(g)
 }
 model.userData.arms=asset
 // Weapons step down with the body that carries them.
 const steps=Math.max(...held.map(g=>g.userData.lod))
 model.userData.wield=k=>{for(const g of held)g.visible=g.userData.lod===Math.min(k,steps)}
 if(model.userData.figure?.step)model.userData.wield(model.userData.figure.step)
}

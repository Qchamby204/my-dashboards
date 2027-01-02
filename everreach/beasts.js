// Sculpted creatures on the joints the game already moves. A file brings more joints
// than the old shapes had: knees, hocks and a second length of tail. They follow the
// leg and tail they hang from, so stride, charge, bite and death need no new clips.
//   fleshed(model,who)   dresses a creature from makeBeast() when its file is here
import * as T from './three.js'
import {request,ready,hot} from './sculpt.js'
import {lend} from './tidy.js'
import {seconds,secondKinds,rare} from './lore.js'

const FILES={
 Briarwolf:{url:'models/briarwolf.glb?v=35f8eadcac1c'},
 Thornboar:{url:'models/thornboar.glb?v=935c89e7768a'},
 Iceclaw:{url:'models/iceclaw.glb?v=3ae30195f252'},
 Shardling:{url:'models/shardling.glb?v=d1848b1331b8'},
 Goldmane:{url:'models/goldmane.glb?v=79d82ca2a867'},
 Vinefang:{url:'models/vinefang.glb?v=98ae1c6a6011'},
 Coalhide:{url:'models/coalhide.glb?v=c65587d5bffd'},
 Sunscale:{url:'models/sunscale.glb?v=b1c679f5535d'},
 Cairnmaw:{url:'models/cairnmaw.glb?v=830fd1a7c8c5',size:2.36},
 'The Copper Hart':{url:'models/hart.glb?v=118ef9c95a17',size:2.3},
 'Skeld the Pale':{url:'models/skeld.glb?v=8c38307a4bf2',size:2.2},
 'Vesper':{url:'models/vesper.glb?v=a8c1718a6b6a',size:2.2},
 'Aurum':{url:'models/aurum.glb?v=3fb576a04823',size:2.5},
 'Mother Thorn':{url:'models/thorn.glb?v=41357d562dfd',size:2.1},
 'The Bellows':{url:'models/bellows.glb?v=273ecc842dfc',size:2.35},
 'Asterion':{url:'models/asterion.glb?v=073ce4944b4f',size:2.25},
 // The Hall of Echoes. They stand on the frame of the bull of the last tower.
 'Orra, the Footfall':{url:'models/orra.glb?v=56b3e03e476a',size:2.3},
 'Cantor Venn':{url:'models/venn.glb?v=fc52f42e82fc',size:2.0},
 'Mara of the Chorus':{url:'models/mara.glb?v=a12f5ce7d367',size:2.05},
 'The Borrowed King':{url:'models/king.glb?v=98d2923bb96a',size:2.15},
 'Loose Voice':{url:'models/voice.glb?v=91b04f7ba69a',size:1.35},
 // The second creature of each land. Keep new files at the end: faceOf() counts on the order.
 Bramblekin:{url:'models/bramblekin.glb?v=81c1f927d731'},
 Kilnling:{url:'models/kilnling.glb?v=31f67e3ae83f'},
 Rimeward:{url:'models/rimeward.glb?v=39139acdf89b'},
 Gloamcaller:{url:'models/gloamcaller.glb?v=b37ed17b89ac'},
 Gildback:{url:'models/gildback.glb?v=c11be7c03a8d'},
 Sporeling:{url:'models/sporeling.glb?v=ddc336792d7f'},
 Cinderling:{url:'models/cinderling.glb?v=6c0808a390de'},
 Halowarden:{url:'models/halowarden.glb?v=0fc20e5b1805'},
 // The rare champion of each land, in the order of `rare` in lore.js.
 'Palestride':{url:'models/palestride.glb?v=b11cb7ba3139',size:1.25},
 'Redtusk':{url:'models/redtusk.glb?v=211df5a84c2e',size:1.7},
 'Glacierwing':{url:'models/glacierwing.glb?v=278ec52ce5ce',size:1.4},
 'Hollowstar':{url:'models/hollowstar.glb?v=e8012d55706d',size:1.6},
 'Sablesnout':{url:'models/sablesnout.glb?v=7f3724aee5f4',size:1.6},
 'Bluecrest':{url:'models/bluecrest.glb?v=93d7c7b9b950',size:1.6},
 'Cinderjaw':{url:'models/cinderjaw.glb?v=f4077d85546f',size:1.5},
 'The Glass Drake':{url:'models/glassdrake.glb?v=93e3749e3e4d',size:1.45},
 // The warlock's servants, on two legs.
 Wisp:{url:'models/wisp.glb?v=512cc141ee69'},
 Wraith:{url:'models/wraith.glb?v=00c41ab7b392'},
 // Seen only under a saddle.
 Gravemane:{url:'models/m-steed.glb?v=872a53363390'},
 Emberwing:{url:'models/m-drake.glb?v=98f90045e45c'},
 Marrowfang:{url:'models/m-bonewolf.glb?v=0091e44b5eba'}
}
lend(Object.values(FILES).map(f=>f.url))
// The beast of each land, and what stands in for a kind seen away from home.
const native=['Briarwolf','Thornboar','Iceclaw','Shardling','Goldmane','Vinefang','Coalhide','Sunscale'],kinds=[0,1,2,3,0,2,1,3]
export function fileFor({name='',kind=0,i=0,boss=false}){
 if(boss||FILES[name])return FILES[name]
 if(kinds[i]===kind&&FILES[native[i]])return FILES[native[i]]
 return FILES[native[kinds.indexOf(kind)]]
}
// Where a creature's face sits in foes-2.webp, seven across, in the order of FILES. Drawn from the
// sculpts by likeness() in studio.js, so a portrait always shows what stands in front of you.
const faces=Object.values(FILES)
export function faceOf(e){
 const n=e.kind==null?-1:faces.indexOf(fileFor(e))
 return n<0?'':'background:url(foes-2.webp?v=99b5796c4b1f) '+n%7*100/6+'% '+Math.floor(n/7)*20+'%/700% 600%'
}
// Fetch a land's creatures on arrival, so none changes shape in front of you.
const lords=['Cairnmaw','The Copper Hart','Skeld the Pale','Vesper','Aurum','Mother Thorn','The Bellows','Asterion']
let primed=-1
export function prime(i){
 if(i===primed)return;primed=i
 const common=[fileFor({kind:kinds[i],i}),fileFor({name:seconds[i],kind:secondKinds[i],i})],lord=FILES[lords[i]]
 for(const def of new Set(common))if(def)request(def.url)
 // The land's keeper stands in its dungeon, so it can follow once the road is walkable.
 setTimeout(()=>{if(primed===i)request(FILES[rare[i]].url)},6000)?.unref?.()
 if(lord)setTimeout(()=>{if(primed===i)request(lord.url)},20000)?.unref?.()
}
// The raid's five are fetched as the party gathers.
export const summon=()=>{for(const n of ['Orra, the Footfall','Cantor Venn','Mara of the Chorus','The Borrowed King','Loose Voice'])request(FILES[n].url)}
export function fleshed(model,who){
 const def=fileFor(who);if(!def||!model?.userData.rig?.beast)return model
 const put=asset=>{if(asset&&!model.userData.figure)fit(model,asset,def)}
 const now=ready(def.url);if(now)put(now);else request(def.url).then(put)
 return model
}
// Every joint by the name the sculptor gave it.
const LEGS=['hindN','foreN','hindP','foreP']
function read(asset){
 if(asset.joints)return asset.joints
 asset.scene.updateMatrixWorld(true)
 const at=new Map(),up=new Map(),list=[]
 asset.scene.traverse(o=>{
  if(o.isBone){at.set(o.name,new T.Vector3().setFromMatrixPosition(o.matrixWorld));up.set(o.name,o.parent?.isBone?o.parent.name:'')}
  if(o.isSkinnedMesh){
   // The file's bones may lean any way. Ours start upright, so carry the difference in the binding.
   const inv=o.skeleton.bones.map((b,i)=>new T.Matrix4().makeTranslation(at0(b).negate()).multiply(b.matrixWorld).multiply(o.skeleton.boneInverses[i]))
   list.push({mesh:o,inv,names:o.skeleton.bones.map(b=>b.name)})
  }
 })
 const s=asset.box.getBoundingSphere(new T.Sphere());s.radius*=1.25
 return asset.joints={at,up,list,sphere:s}
}
const at0=b=>new T.Vector3().setFromMatrixPosition(b.matrixWorld)
function fit(model,asset,def){
 const f=model.userData.rig,rig=f.rig,{at,up,list,sphere}=read(asset),node=new Map()
 rig.traverse(o=>{if(o.isMesh||o.isSprite)o.visible=false})
 if(def.size)rig.scale.setScalar(def.size);else rig.scale.setScalar(1)
 const known={body:f.body,head:f.head,jaw:f.jaw,tail:f.tail};LEGS.forEach((n,i)=>known[n]=f.legs?.[i])
 f.limbs?.forEach((l,i)=>{const s='NP'[i];known['leg'+s]=l.leg;known['arm'+s]=l.arm});f.wings?.forEach((w,i)=>known['wing'+'NP'[i]]=w)
 f.head.scale.setScalar(1)
 const place=n=>{
  if(node.has(n))return node.get(n)
  const above=up.get(n),parent=above?place(above):rig,o=known[n]||new T.Group();o.name=n
  if(o.parent!==parent)parent.add(o)
  o.position.copy(at.get(n));if(above)o.position.sub(at.get(above))
  node.set(n,o);return o
 }
 for(const n of at.keys())place(n)
 if(!f.jaw&&node.has('jaw'))f.jaw=node.get('jaw')
 const worn=list.map(({mesh,inv,names})=>{
  const g=new T.SkinnedMesh(mesh.geometry,mesh.material);g.name=mesh.name;g.userData.lod=mesh.userData.lod||0;g.layers.mask=mesh.layers.mask
  rig.add(g);g.bind(new T.Skeleton(names.map(n=>node.get(n)),inv),new T.Matrix4());g.boundingSphere=sphere;g.boundingBox=asset.box
  g.visible=!g.userData.lod;return g
 })
 const steps=asset.steps,knees=LEGS.map((n,i)=>({leg:node.get(n),shin:node.get(n.slice(0,4)+'shin'+n[4]),foot:node.get(n.slice(0,4)+'foot'+n[4]),fore:i%2,base:at.get(n)?.y-at.get('body').y})).filter(k=>k.shin)
 const tails=[];for(let i=2;node.has('tail'+i);i++)tails.push(node.get('tail'+i))
 // Upright keepers bend at the knee and elbow. Great wings trail at the wrist.
 const stood=f.limbs?.map((l,i)=>({leg:l.leg,arm:l.arm,shin:node.get('shin'+'NP'[i]),hand:node.get('hand'+'NP'[i]),was:0,bend:0})).filter(k=>k.shin)
 const tips=['wingN2','wingP2'].map(n=>node.get(n))
 f.flex=time=>{
  if(stood)for(const k of stood){
   const r=k.leg.rotation.x,on=r<k.was-.002?Math.min(1,(k.was-r)*14):0;k.was=r;k.bend+=(on-k.bend)*.3
   k.shin.rotation.x=.06+.5*Math.max(0,r)+.55*k.bend
   k.hand.rotation.x=-.22-.42*Math.max(0,Math.min(1.4,-k.arm.rotation.x))
  }
  if(tips[0])f.wings.forEach((w,i)=>{const s=i?1:-1;tips[i].rotation.z=s*(.12+.2*Math.sin(time*3.166-.95));tips[i].rotation.y=w.rotation.y*.6})
  for(const k of knees){
   const lift=Math.max(0,Math.min(1.2,(k.leg.position.y-f.body.position.y-k.base)/.115)),r=k.leg.rotation.x
   if(k.fore){k.shin.rotation.x=-.62*lift+.16*Math.max(0,-r);k.foot.rotation.x=1.25*lift-.45*(r+k.shin.rotation.x)}
   else{k.shin.rotation.x=.72*lift-.18*Math.min(0,r);k.foot.rotation.x=-.8*lift-.4*(r+k.shin.rotation.x)*(1-lift*.6);k.leg.rotation.x-=.3*lift}
  }
  tails.forEach((t,i)=>{t.rotation.y=f.tail.rotation.y*.9+.16*Math.sin(time*4.12-1.1*(i+1));t.rotation.x=f.tail.rotation.x*.7+.07*Math.sin(time*2.91-.9*(i+1))})
 }
 let lit=false,shown=0
 model.userData.flash=v=>{
  if(v>.004){for(const m of worn){const cool=m.userData.cool??=m.material,h=hot(cool);h.userData.jolt.value.w=v;m.material=h}lit=true}
  else if(lit){for(const m of worn)m.material=m.userData.cool;lit=false}
 }
 model.userData.figure={asset,meshes:worn,size:def.size||1,far(k){k=Math.min(k,steps[steps.length-1]);if(k===shown)return;shown=k;for(const m of worn)m.visible=m.userData.lod===k}}
 model.userData.dressed?.(model)
}

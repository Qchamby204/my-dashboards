// What the townspeople wear. Five sculpted cuts of clothing are shared by everyone,
// painted pale so the game can dye them, and each of the eight regions has its own
// colours and its own hat. villagers.js still draws the tools they carry, and stands
// in with simpler people until the sculpted files arrive.
import * as T from './three.js'
import {bright} from './folk.js'
import {remember} from './tidy.js'

// Coat and trimming, three pairs for each region, in map order. Guards wear the first.
const colours=[
 [['#a8402c','#f0be4a'],['#4d7a3c','#eed9a0'],['#356e92','#f0cd70']],     // Sunvale: harvest red, meadow and sky
 [['#a3541f','#35877a'],['#5d4630','#e09a42'],['#28695f','#e8b468']],     // Copperwood: copper and verdigris
 [['#33699a','#e8f1f4'],['#7d3546','#eadfcd'],['#42567e','#a6dcf0']],     // Frostmere: deep ice and berry
 [['#4a3896','#efcb62'],['#263e80','#c2abf8'],['#7d3b8e','#d6defa']],     // Starfall: night sky and gold
 [['#1c8088','#f4d68c'],['#d0902c','#b2382b'],['#b84f28','#f6d070']],     // Goldsteppe: turquoise and saffron
 [['#38602f','#c96ea8'],['#66512f','#b4cc60'],['#2a5d52','#e4b566']],     // Thornwild: moss and foxglove
 [['#7e251d','#4a4044'],['#443b42','#f0702e'],['#6b5b54','#f6a748']],     // Ashen Rift: ember and soot
 [['#ece3cc','#4a9fd8'],['#dcb95e','#fbf3de'],['#6aa9d2','#f8e4a4']]      // Dawnspire: ivory, gold and morning blue
]
const local=['straw','lamp','fur','star','wrap','leaf','ash','veil']
// Trade: the cut, then a hat of its own ('local' for the region's, blank for bare hair).
const trades={
 warden:['guard','kettle'],courier:['coat','cap'],scribe:['gown',''],miner:['work','lamp'],fisher:['work','fur'],lenser:['coat','star'],drover:['coat','wrap'],
 herbalist:['gown','leaf'],smith:['apron','ash'],keeper:['gown','veil'],farmer:['work','local'],child:['work',''],baker:['apron','local'],
 trader:['coat','local'],singer:['coat','cap'],bearer:['work','local']
}
const boys=new Set(['Pip','Snorri','Rafi','Tam','Cinder'])
const sum=s=>{let n=7;for(const c of String(s))n=(n*31+c.charCodeAt(0))>>>0;return n}
export const isShe=name=>bright.has(name)||['Bryn','Eira','Kora','Ysra','Dessa','Edda','Maren','Nyra','Cedra','Talvi','Marit','Wren','Lark','Juno','Bea'].includes(String(name||'').split(' ')[0])

// Everything figures.js needs to dress one person, or nothing if they are not a townsperson.
export function wearFor({trade,town=0,name='',child=false,chief=false,bare=false}={}){
 const t=trades[trade];if(!t)return null
 const i=Math.max(0,Math.min(7,town|0)),n=sum(name),she=isShe(name),[a,b]=colours[i][trade==='warden'||chief?0:n%3]
 let hat=t[1]==='local'?local[i]:t[1]
 if(hat==='veil'&&!she)hat='cap'
 // Not everyone feels the cold or the sun. Only Frostmere and Goldsteppe never go bareheaded.
 if(t[1]==='local'&&n%4===0&&i!==2&&i!==4)hat=''
 if(child)hat=i===2?'fur':''
 if(bare)hat=''
 return {body:'folk-'+t[0],a,b,hat,child,chief,she:she||child,boy:boys.has(name)}
}

// The red of the shine picture says which cloth takes which colour: about a third for
// the coat, two thirds for the trimming. Skin is near nothing and all else is full.
const vats=remember(new Map())
export function dyed(m,a,b){
 if(!m.roughnessMap)return m
 const key=m.uuid+a+b;if(vats.has(key))return vats.get(key)
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey(),coat={value:new T.Color(a)},trim={value:new T.Color(b)}
 c.userData={...m.userData}
 c.onBeforeCompile=(s,r)=>{
  base.call(m,s,r);Object.assign(s.uniforms,{coat,trim})
  s.fragmentShader='uniform vec3 coat,trim;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   {float zone=texelRoughness.r,ca=1.-smoothstep(.09,.15,abs(zone-.35)),cb=1.-smoothstep(.09,.15,abs(zone-.65)),shade=min(1.5,dot(diffuseColor.rgb,vec3(.3,.55,.15))/.56);
   diffuseColor.rgb=mix(diffuseColor.rgb,coat*shade,ca);diffuseColor.rgb=mix(diffuseColor.rgb,trim*shade,cb);}`)
 }
 c.customProgramCacheKey=()=>name+'-dyed';vats.set(key,c);return c
}

// Where a hat sits, measured from the joint at the top of the neck.
const brow=new T.Vector3(0,.149,.029),fits={dragonkin:1.12,orc:1.05,dwarf:1.04},open=new Set(['leaf'])
export function hatStand(head,race){
 const g=new T.Group(),k=fits[race]||1;g.name='hat';g.scale.setScalar(k);g.position.copy(brow).multiplyScalar(1-k);head.add(g);return g
}
// Hair under a hat is left out of the shape, so nothing pokes through the cloth.
const cropped=new Map()
export function crop(mesh,hat){
 if(open.has(hat))return mesh.geometry
 const g=mesh.geometry;if(cropped.has(g))return cropped.get(g)
 const at=mesh.skeleton.bones.findIndex(b=>b.name.toLowerCase()==='head'),p=g.attributes.position,v=new T.Vector3(),hid=new Uint8Array(p.count),keep=[]
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(mesh.skeleton.boneInverses[at]);hid[i]=v.y>brow.y-.004&&Math.hypot(v.x/.165,(v.z-brow.z)/.19)<1?1:0}
 const ix=g.index.array;for(let i=0;i<ix.length;i+=3)if(!hid[ix[i]]&&!hid[ix[i+1]]&&!hid[ix[i+2]])keep.push(ix[i],ix[i+1],ix[i+2])
 const out=new T.BufferGeometry();for(const n in g.attributes)out.setAttribute(n,g.attributes[n])
 out.setIndex(keep);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox;out.userData.shared=true;cropped.set(g,out);return out
}

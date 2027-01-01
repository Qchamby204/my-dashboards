// Which part of a sculpted suit belongs to which slot. Every suit was sculpted on one template, so
// the same few lines cut all of them, and pieces of different suits fit each other.
import * as T from './three.js'
export const parts=['head','shoulders','chest','hands','waist','legs','feet','back']
const HEAD=0,SHOULDERS=1,CHEST=2,HANDS=3,WAIST=4,LEGS=5,FEET=6,BACK=7,TAILS=8,LINING=9
// Metres in the rest pose. `glove` runs along the arm: 1 is the elbow, 2 the wrist. What stands
// further back than `pack`, above the belt, is a cloak, a pack or wings. Coat tails count apart, as
// they go with the cloak if there is one and with the trousers if not. `cloak` is for a wide one that hangs to
// the knees over a whole coat: how far back it starts and how it leans, where its sides start and flare,
// and how far back a shoulder piece may reach.
const usual={neck:1.67,chin:1.6,brow:.17,pad:1.46,inner:.2,glove:1.12,belt:1.29,hem:1.13,boot:.46,calf:.145,tail:-.07,pack:-.4,rise:0,halo:-9,wide:.27,robe:false,cape:0}
const robe={robe:true},short={calf:.22}
const own={
 'recruit-mage':robe,'recruit-warlock':robe,'recruit-priest':robe,'robe-fine':robe,'set-sunlion-robe':robe,
 'set-cinder-robe':{...robe,pack:-.17},'mage-winterglass':{...robe,pack:-.17,cape:.6},
 'recruit-hunter':short,'recruit-rogue':short,'recruit-druid':short,'recruit-shaman':short,'leather-fine':short,'set-winterglass-leather':short,'set-cinder-leather':short,
 'set-sunlion-leather':{...short,boot:.36,pack:-.17},'set-wayfarer':{...short,pack:-.23,nape:-.05,side:.165},'set-firstlight':{halo:-.17},
 'set-hollowchoir':{...robe,pack:-.155,rise:1.44,pad:1.42,inner:.16,tail:-9},'set-hollowchoir-w':{pack:-.118},
 'set-eclipse':{...robe,pad:1.5,inner:.165,tail:-9,cloak:[-.135,.1,.28,.13,-.212]},'set-eclipse-w':{pad:1.52,inner:.14,cloak:[-.14,.1,.27,.13,-.115]},
 'set-gravetoll':{pad:1.5,inner:.21,tail:-9,cloak:[-.135,.1,.27,.03,-.5]},
 'set-drownedking':{pad:1.5,inner:.2,tail:-9,cloak:[-.135,.1,.27,.03,-.5]},
 'set-stormshard':{pad:1.5,inner:.2,tail:-9,cloak:[-.135,.1,.27,.03,-.5]},'set-stormshard-w':{cloak:[-.11,.1,.26,.03,-.5]},
 'set-duskwing':{pad:1.5,inner:.17,tail:-9,cloak:[-.135,.1,.26,.03,-.25]},
 'set-lasthour':{...robe,pad:1.5,inner:.17,pack:-.2,rise:1.35},'set-lasthour-w':{pack:-.13,rise:1.2},
 'set-warhorn':{pad:1.5,inner:.2,tail:-9,cloak:[-.135,.1,.27,.03,-.5]},
 'set-ashenmaw':{...robe,pad:1.5,inner:.17},
 'set-gravebloom':{...robe,pad:1.5,inner:.17},
 'set-galetyrant':{pad:1.5,inner:.17,tail:-9,cloak:[-.135,.1,.27,.06,-.212]}
}
const bare=/^recruit|fine|warrior-plate/                       // these leave the head to the hero's own face
const along=(v,a,b)=>{const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;return((v.x-a.x)*x+(v.y-a.y)*y+(v.z-a.z)*z)/(x*x+y*y+z*z)}
function slotOf(v,bone,at,q,crowned){
 // Spikes and wing roots beside the neck go with the shoulders.
 const s=v.x>0?'l':'r',x=Math.abs(v.x),inside=v.y>1.58?Math.min(q.inner,.135):q.inner
 if(q.cloak){
  const [far,lean,side,flare,lid]=q.cloak,low=Math.max(0,1.35-v.y),arm=/^(elbow|hand|arm)/.test(bone)
  if(v.y>q.pad&&x>inside&&v.z>lid)return SHOULDERS
  if(v.z<(v.y>q.pad?Math.max(far,lid):far-low*lean)&&!(bone==='head'&&v.z>lid)||!arm&&low&&x>side+low*flare)return BACK
 }
 if(q.side&&v.y>1.6&&v.z<q.nape)return x>q.side?SHOULDERS:BACK
 if(bone==='head'&&v.y>1.6&&v.z>(q.nape||q.pack-.12))return crowned?HEAD:CHEST
 if(v.y>Math.max(q.hem,q.rise)&&v.z<q.pack)return BACK
 if(crowned&&v.y>1.6&&v.z<q.halo&&Math.hypot(v.x,v.y-1.825)<.42)return HEAD
 if(/^(elbow|hand|arm)/.test(bone)){
  const e=at['elbow'+s],t=bone[0]==='h'?2:bone[0]==='e'?1+along(v,e,at['hand'+s]):along(v,at['arm'+s],e)
  return t>q.glove?HANDS:v.y>q.pad&&x>inside?SHOULDERS:CHEST
 }
 if(bone==='head')return crowned?HEAD:CHEST
 if(v.y>q.hem){
  if(crowned&&x<q.brow&&v.y>(v.z>.1?q.chin:q.neck))return HEAD
  if(v.y>q.pad&&x>inside)return SHOULDERS
  return v.y<q.belt&&x<q.wide?WAIST:CHEST
 }
 const a=at['shin'+s],b=at['ankle'+s],t=Math.max(0,Math.min(1.2,along(v,a,b))),d=Math.hypot(v.x-a.x-(b.x-a.x)*t,v.z-a.z-(b.z-a.z)*t)
 if(q.robe?/ankle/.test(bone)&&v.y<.3:v.y<.2&&/ankle/.test(bone)||v.y<q.boot&&d<q.calf)return FEET
 // A long cape hangs clear of the coat tails.
 if(q.cape&&v.y>q.cape&&v.z<-.19-(q.hem-v.y)*.2)return BACK
 const c=at['leg'+s],u=Math.max(0,Math.min(1,along(v,c,a))),d2=Math.hypot(v.x-c.x-(a.x-c.x)*u,v.z-c.z-(a.z-c.z)*u)
 return v.z<q.tail&&(v.y>.85||d2>.12)?TAILS:LEGS
}
// These were sculpted with something large on the back. Without it the chest or the helm is open behind.
export const open=new Set(['set-hollowchoir','set-hollowchoir-w','set-eclipse','set-eclipse-w','set-lasthour','set-lasthour-w','set-gravetoll','set-gravetoll-w','set-drownedking','set-drownedking-w','set-stormshard','set-stormshard-w','set-duskwing','set-duskwing-w','set-warhorn','set-warhorn-w','set-galetyrant','set-galetyrant-w','mage-winterglass','set-sunlion-leather','set-wayfarer']),hollow=new Set([...open,'set-cinder-robe'])
// Nothing below the belt belongs to these backs, so the coat tails stay with the trousers.
export const tailless=new Set(['set-hollowchoir','set-eclipse','set-gravetoll','set-drownedking','set-stormshard','set-duskwing','set-warhorn','set-galetyrant'])
// Each corner of a suit: the slot it belongs to, and whether the chest or the legs also run on
// underneath there, so that no gap opens where another suit's piece begins.
const maps=new Map()
export function label(mesh,name){
 const g=mesh.geometry;if(maps.has(g))return maps.get(g)
 const plain=name.replace(/-w$/,''),q={...usual,...own[plain],...own[name]},crowned=!bare.test(plain),P=g.attributes.position,B=g.attributes.skinIndex,W=g.attributes.skinWeight,n=P.count,slot=new Uint8Array(n),under=new Uint16Array(n),v=new T.Vector3(),at={}
 const names=mesh.skeleton.bones.map(b=>{const k=b.name.toLowerCase();at[k]=new T.Vector3().setFromMatrixPosition(b.matrixWorld);return k})
 // The file stores positions packed. This opens them out into metres.
 const flat=new T.Matrix4().multiplyMatrices(mesh.skeleton.bones[0].matrixWorld,mesh.skeleton.boneInverses[0])
 const shirt={...q,neck:q.neck+.05,chin:q.chin+.02,pad:q.pad+.09,inner:q.inner+.05,glove:q.glove+.3,belt:q.belt-.08},trousers={...q,hem:q.hem+.08,boot:q.robe?q.boot:.2,tail:q.tail-.05}
 for(let i=0;i<n;i++){
  v.fromBufferAttribute(P,i).applyMatrix4(flat)
  let k=0;for(let j=1;j<4;j++)if(W.getComponent(i,j)>W.getComponent(i,k))k=j
  const bone=names[B.getComponent(i,k)];slot[i]=slotOf(v,bone,at,q,crowned)
  under[i]=(slotOf(v,bone,at,shirt,crowned)===CHEST?1<<CHEST:0)|(slotOf(v,bone,at,trousers,crowned)===LEGS?1<<LEGS:0)|(slot[i]===CHEST&&Math.abs(v.x)<.22&&!/^(arm|elbow|hand)/.test(bone)?1<<LINING:0)
 }
 const map={slot,under,flat,size:flat.getMaxScaleOnAxis()};maps.set(g,map);return map
}
// Leftovers of a neighbour's spike or feather, cut off from the piece they grew on, are dropped.
function tidy(g,out,share){
 const P=g.attributes.position,ids=new Map(),of=new Int32Array(P.count).fill(-1),up=[]
 const root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i}
 for(const i of out)if(of[i]<0){const k=P.getX(i).toFixed(4)+P.getY(i).toFixed(4)+P.getZ(i).toFixed(4);let id=ids.get(k);if(id===undefined){id=up.length;up.push(id);ids.set(k,id)}of[i]=id}
 for(let i=0;i<out.length;i+=3){const a=root(of[out[i]]);up[root(of[out[i+1]])]=a;up[root(of[out[i+2]])]=a}
 const size=new Map();for(let i=0;i<out.length;i+=3){const a=root(of[out[i]]);size.set(a,(size.get(a)||0)+1)}
 const least=g.index.count/3*share;return out.filter((v,i)=>size.get(root(of[out[i-i%3]]))>least)
}
// The shape left when only some slots of a suit are worn. `worn` has one bit for each slot, a ninth
// for the coat tails and a tenth for a plain shirt under somebody else's chest piece.
const shapes=new Map()
export function piece(mesh,name,worn){
 const g=mesh.geometry,key=g.uuid+worn;if(shapes.has(key))return shapes.get(key)
 const {slot,under,size}=label(mesh,name),X=g.index.array,P=g.attributes.position,N=g.attributes.normal,used=new Uint8Array(P.count);let out=[]
 for(let i=0;i<X.length;i+=3){
  const a=X[i],b=X[i+1],c=X[i+2],s=slot[a]===slot[b]||slot[a]===slot[c]?slot[a]:slot[b]===slot[c]?slot[b]:slot[a]
  if(worn>>s&1||under[a]&under[b]&under[c]&worn){out.push(a,b,c);used[a]=used[b]=used[c]=1}
 }
 const pos=new Float32Array(P.count*3)
 for(let i=0;i<P.count;i++){
  // What runs on underneath is drawn in a little, so that it stays underneath.
  const k=used[i]&&!(worn>>slot[i]&1)?.022/size:0
  pos[i*3]=P.getX(i)-N.getX(i)*k;pos[i*3+1]=P.getY(i)-N.getY(i)*k;pos[i*3+2]=P.getZ(i)-N.getZ(i)*k
 }
 out=tidy(g,out,/firstlight/.test(name)?.012:.004)
 const h=new T.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k])
 h.setAttribute('position',new T.BufferAttribute(pos,3));h.setIndex(new T.BufferAttribute(P.count>65535?new Uint32Array(out):new Uint16Array(out),1));h.userData.shared=true
 if(shapes.size>120){const [old,s]=shapes.entries().next().value;s.dispose();shapes.delete(old)}
 shapes.set(key,h);return h
}

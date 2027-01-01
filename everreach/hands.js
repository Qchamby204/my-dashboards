// Hands that hold things. Sculpted bodies come with a stiff mitten at the end of each arm, so it is
// tucked into the cuff and one of these takes its place: closed round a haft, or open. The wrist
// turns to follow whatever is carried, and what is carried sits in the palm.
import * as T from './three.js'
import shapes from './handshapes.js'
import {finish} from './sculpt.js'
import {CASTER} from './sun.js'

// What covers the hand on each body: colour and polish. Bodies not named here have bare hands.
const plate=(c,metal=.45,rough=.42)=>['gauntlet',c,metal,rough],cloth=(c,rough=.82)=>['glove',c,0,rough]
const covers={
 'recruit-warrior':plate('#85808f'),'recruit-paladin':cloth('#6b4a36'),'recruit-rogue':cloth('#594653'),'recruit-shaman':cloth('#6d4c38'),
 'warrior-plate':plate('#8f8a98'),'robe-fine':cloth('#b9ab9a'),'leather-fine':cloth('#6e4833'),
 'warrior-sunlion':plate('#cf9d4e',.55,.36),'set-sunlion-robe':cloth('#a5743c',.6),'set-sunlion-leather':plate('#c0934c',.5,.4),
 'warrior-cinder':plate('#5a5160'),'set-cinder-robe':cloth('#4a3639'),'set-cinder-leather':plate('#4d4552',.35,.5),
 'mage-winterglass':cloth('#39476b'),'set-winterglass-plate':plate('#6d7ba8',.5,.34),'set-winterglass-leather':plate('#8fb2cf',.3,.34),
 'set-wayfarer':cloth('#6b4636'),'set-copperthorn':plate('#93604c',.5,.42),'set-wildroot':cloth('#6f5a3a'),
 'set-astral':plate('#5d5a86',.5,.36),'set-firstlight':plate('#d8c9a8',.4,.34),'set-hollowchoir':plate('#5f6370',.45,.4),'set-eclipse':plate('#2b2838',.4,.4),
 'set-gravetoll':plate('#3a3b43',.45,.4),'set-drownedking':plate('#2e3a3b',.45,.4),'set-stormshard':plate('#343a52',.45,.4),'set-duskwing':plate('#2f2c3a',.45,.4),'set-lasthour':plate('#3a3d48',.45,.4),'set-warhorn':plate('#33343e',.45,.4),'set-ashenmaw':plate('#3a3236',.45,.4),'set-gravebloom':cloth('#5a4c3a'),'set-galetyrant':plate('#303a56',.45,.4)
}
const holes={fist:[.034,-.092],broad:[.0435,-.0985]},slim=new Set([0,3])            // swords and knives have thin grips
const read=(s,Kind)=>new Kind(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
const cut=new Map(),coats=new Map(),dyed=new Map()
function shape(kind,far,left){
 const key=kind+far+left;if(cut.has(key))return cut.get(key)
 const [p,n,c,x]=shapes[kind][far],P=Float32Array.from(read(p,Int16Array),v=>v/1e5),N=Float32Array.from(read(n,Int8Array),v=>v/127),X=read(x,Uint16Array).slice()
 if(left){for(let i=0;i<P.length;i+=3){P[i]*=-1;N[i]*=-1}for(let i=0;i<X.length;i+=3)[X[i+1],X[i+2]]=[X[i+2],X[i+1]]}
 const it={P:new T.BufferAttribute(P,3),N:new T.BufferAttribute(N,3),X:new T.BufferAttribute(X,1),C:read(c,Uint8Array)};cut.set(key,it);return it
}
function made(style,kind,far,left,colour){
 const key=[style,kind,far,left,colour].join();if(dyed.has(key))return dyed.get(key)
 const s=shape(style+'-'+kind,far,left),g=new T.BufferGeometry(),c=new T.Color(colour),C=new Float32Array(s.C.length/2*3)
 for(let i=0;i<s.C.length/2;i++){const k=(s.C[i*2]/255)*(style==='gauntlet'&&s.C[i*2+1]<128?.34:1);C.set([c.r*k,c.g*k*(style==='bare'?.55+.45*k:1),c.b*k*(style==='bare'?.5+.5*k:1)],i*3)}
 g.setAttribute('position',s.P);g.setAttribute('normal',s.N);g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(s.X);g.computeBoundingSphere();g.userData.shared=true
 dyed.set(key,g);return g
}
function coat(metal,rough){
 const key=metal+'/'+rough;if(!coats.has(key))coats.set(key,finish(new T.MeshStandardMaterial({vertexColors:true,metalness:metal,roughness:rough})))
 return coats.get(key)
}
// Fits both hands. Returns their meshes, so that they thin out with the body at a distance.
export function fitHands(f,name,skin,{size=1}={}){
 const [style,colour,metal,rough]=covers[name]||['bare',skin,0,.62],list=[]
 f.limbs.forEach((l,i)=>{
  const hand=l.elbow.getObjectByName(i?'handL':'handR'),kind=i===0||l.weapon&&f.cls===3?(slim.has(f.cls)?'fist':'broad'):l.weapon||f.cls===2?'fist':'open'
  l.palm={hand,left:i,size,hole:holes[kind],coat:[style,colour,metal,rough]}
  // An archer's hands rest open, and close on the bow and the string.
  const shapes_=f.cls===2?[kind,'open']:[kind];l.palm.kinds=shapes_.map(()=>new T.Group())
  shapes_.forEach((kind,n)=>{for(const far of [0,1]){
   const m=new T.Mesh(made(style,kind,far,i,colour),coat(metal,rough));m.name='palm';m.userData.lod=far;m.castShadow=m.receiveShadow=true;m.layers.enable(CASTER);m.scale.setScalar(size);m.visible=!far
   l.palm.kinds[n].add(m);list.push(m)
  }})
  hand.add(...l.palm.kinds)
 })
 return list
}
const g=new T.Vector3(),u=new T.Vector3(),l_=new T.Vector3(),x=new T.Vector3(),m=new T.Matrix4(),e=new T.Vector3(0,-1,0),fore=new T.Vector3(0,0,1),up=new T.Vector3(),haft=new T.Vector3(),aim=new T.Quaternion()
// Turns a wrist so that the closed fingers run round the haft, as far as a wrist can.
function turnTo(hand,axis,dt){
 const c=axis.dot(e);u.copy(axis).addScaledVector(e,-c);const s=u.length();if(s<.02)u.copy(fore);else u.multiplyScalar(1/s)
 const a=Math.max(-.95,Math.min(.75,Math.atan2(-c,Math.max(s,.02)))),ca=Math.cos(a),sa=Math.sin(a)
 l_.copy(e).multiplyScalar(ca).addScaledVector(u,sa);g.copy(u).multiplyScalar(ca).addScaledVector(e,-sa)
 up.copy(l_).negate();x.crossVectors(up,g);aim.setFromRotationMatrix(m.makeBasis(x,up,g))
 // As a blade sweeps past the line of the arm, the wrist rolls over quickly but never in one jump.
 if(dt>0&&dt<.2)hand.quaternion.rotateTowards(aim,dt*20);else hand.quaternion.copy(aim)
}
// Which way a forearm is turned, seen from the hips.
const bow=new T.Quaternion(),own=new T.Quaternion()
const world=(f,l,to)=>to.copy(f.body.quaternion).multiply(l.arm.quaternion).multiply(l.elbow.quaternion)
// Where the closed fingers of a hand are, seen from another hand's weapon.
const turn=new T.Quaternion()
export function fingers(f,l,weapon,to=new T.Vector3()){
 const p=l.palm;if(!p)return null
 to.set(p.left?-p.hole[0]:p.hole[0],p.hole[1],0).multiplyScalar(p.size).applyQuaternion(p.hand.quaternion).add(p.hand.position)
 to.applyQuaternion(l.elbow.quaternion).add(l.elbow.position).applyQuaternion(l.arm.quaternion).add(l.arm.position)
 const h=f.limbs[0];to.sub(h.arm.position).applyQuaternion(turn.copy(h.arm.quaternion).invert()).sub(h.elbow.position).applyQuaternion(turn.copy(h.elbow.quaternion).invert())
 return to.sub(weapon.position).applyQuaternion(turn.copy(weapon.quaternion).invert()).divide(weapon.scale)
}
// A fist cannot point a blade straight on from the forearm. What is carried keeps at least the angle
// a wrist allows, leaning over the thumb as it passes the line of the arm.
const least=.74,near=1.05,lean=new T.Vector3(),thumb=new T.Vector3()
function settle(f,l){
 haft.set(0,1,0).applyQuaternion(l.weapon.quaternion);const c=haft.dot(e),a=Math.acos(Math.max(-1,Math.min(1,c)));if(a>=near)return
 const k=1-a/near
 thumb.set(0,1,0).applyQuaternion(world(f,l,own).invert());thumb.addScaledVector(e,-thumb.dot(e))
 lean.copy(haft).addScaledVector(e,-c).addScaledVector(thumb,k*1.6);if(lean.lengthSq()<1e-6)lean.copy(fore)
 lean.normalize();const b=least+(near-least)*(a/near)**2
 aim.setFromUnitVectors(haft,lean.multiplyScalar(Math.sin(b)).addScaledVector(e,Math.cos(b)));l.weapon.quaternion.premultiply(aim)
}
// A bow away from a fight lies across the back, its curve towards the bow arm.
const mount=new T.Vector3(),pose_=new T.Quaternion(),slant=new T.Vector3(-.471,.882,0),belly=new T.Vector3(-.882,-.471,0)
const lying=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(slant,belly),slant,belly))
function sling(f,l,p){
 const k=f.slung||0,t=Math.max(0,Math.min(1,(k-.35)/.3)),w=t*t*(3-2*t),away=w>.5
 p.kinds[0].visible=!away;p.kinds[1].visible=away;if(!w)return
 if(away)p.hand.rotation.set(-.12,0,0)
 mount.set(-.15,.24,-(f.spine??.26)).sub(l.arm.position).applyQuaternion(turn.copy(l.arm.quaternion).invert()).sub(l.elbow.position).applyQuaternion(turn.copy(l.elbow.quaternion).invert())
 l.weapon.position.lerp(mount,w);l.weapon.quaternion.slerp(pose_.copy(world(f,l,own)).invert().multiply(lying),w)
}
// Once the arms are where they should be, close the hands on what they carry.
export function grasp(f){
 if(!f?.limbs)return
 const dt=f.lastTime-(f.grasped??-1);f.grasped=f.lastTime
 for(const l of f.limbs){
  const p=l.palm;if(!p)continue
  if(l.weapon){
   if(!p.left||f.cls===3)settle(f,l)
   turnTo(p.hand,haft.set(0,1,0).applyQuaternion(l.weapon.quaternion),dt)
   l.weapon.position.set(p.left?-p.hole[0]:p.hole[0],p.hole[1],0).multiplyScalar(p.size).applyQuaternion(p.hand.quaternion).add(p.hand.position)
   // A shield sits close against the knuckles.
   if(p.kinds[1])sling(f,l,p)
   if(p.left&&f.cls!==3)l.weapon.position.addScaledVector(up.set(0,0,-1).applyQuaternion(l.weapon.quaternion),.05)
  }else if(p.kinds[1]){
   const drawing=(f.pulling||0)>.02;p.kinds[0].visible=drawing;p.kinds[1].visible=!drawing
   if(drawing)turnTo(p.hand,haft.set(0,1,0).applyQuaternion(world(f,f.limbs[0],bow).multiply(f.limbs[0].weapon.quaternion)).applyQuaternion(world(f,l,own).invert()),dt)
   else p.hand.rotation.set(-.12,0,0)
  }else p.hand.rotation.set(-.12,0,0)
 }
 labour(f)
}
// Hands at work with a tool. motion.js settles the arms first, one hand at a time: `palmAt` closes a hand
// round a haft that runs along `axis` and answers where the haft then lies, both seen from the hips.
export function palmAt(f,l,axis,to){
 const p=l.palm;turnTo(p.hand,haft.copy(axis).applyQuaternion(world(f,l,own).invert()),0)
 const h=holes.fist;to.set(p.left?-h[0]:h[0],h[1],0).multiplyScalar(p.size).applyQuaternion(p.hand.quaternion).add(p.hand.position)
 return to.applyQuaternion(l.elbow.quaternion).add(l.elbow.position).applyQuaternion(l.arm.quaternion).add(l.arm.position).applyQuaternion(f.body.quaternion)
}
function gloved(p,i){
 if(p.work)return p.work
 const [style,colour,metal,rough]=p.coat
 p.work=['fist','open'].map(kind=>{const m=new T.Mesh(made(style,kind,0,i,colour),coat(metal,rough));m.name='palm';m.castShadow=m.receiveShadow=true;m.layers.enable(CASTER);m.scale.setScalar(p.size);p.hand.add(m);return m})
 return p.work
}
// `f.using` is how far the arms have gone over to the work, and `f.tool` how the tool lies. What is usually
// carried is left as it was; `l.held` is where the tool goes, seen from the right forearm.
function labour(f){
 const w=f.using||0,on=w>.5
 f.limbs.forEach((l,i)=>{
  const p=l.palm;if(!p||!on&&!p.busy)return
  if(w&&p.turned)p.hand.quaternion.slerp(p.turned,w)
  p.busy=on;const q=gloved(p,i);q[0].visible=on&&!p.loose;q[1].visible=on&&!!p.loose
  if(on)for(const k of p.kinds)k.visible=false;else if(!p.kinds[1])p.kinds[0].visible=true
 })
 const l=f.limbs[0],p=l.palm;if(!p||!on||!f.tool){l.held=null;return}
 const h=l.held||={position:new T.Vector3(),quaternion:new T.Quaternion()}
 h.quaternion.copy(world(f,l,own)).invert().multiply(f.tool.turn)
 h.position.set(0,-f.tool.at,0).applyQuaternion(h.quaternion).add(up.set(holes.fist[0],holes.fist[1],0).multiplyScalar(p.size).applyQuaternion(p.hand.quaternion)).add(p.hand.position)
}
// One arrow, point forward, with the nock at the origin.
let quill=null
export function fletch(){
 if(!quill){
  const P=[],N=[],C=[],add=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=new T.Color(c);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(k.r,k.g,k.b)}
  add(new T.CylinderGeometry(.0075,.0075,.80,6,1,true).rotateX(Math.PI/2).translate(0,0,.40),'#b98d5a')
  add(new T.ConeGeometry(.026,.10,4).rotateX(Math.PI/2).translate(0,0,.84),'#cfd8e2')
  for(let i=0;i<3;i++)add(new T.BoxGeometry(.004,.052,.15).translate(0,.028,.10).rotateZ(i*2.094),i?'#e9e2cf':'#b4483a')
  quill=new T.BufferGeometry();for(const [n,v] of [['position',P],['normal',N],['color',C]])quill.setAttribute(n,new T.Float32BufferAttribute(v,3));quill.computeBoundingSphere();quill.userData.shared=true
 }
 const a=new T.Mesh(quill,coat(.1,.6));a.name='arrow';a.castShadow=true;return a
}

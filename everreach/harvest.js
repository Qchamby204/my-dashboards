// Gathering in the open world. The groves, seams and herb beds beside each town, the tools in the
// hero's hands, and the work itself: one try each beat until the tree falls or the hero walks off.
// The rules are in skills.js. main.js lends the scene, the sound and the hero.
import * as T from './three.js'
import {request} from './sculpt.js'
import {stand,paint} from './wares.js'
import {forage} from './forage.js'
import {plots} from './trades.js'
import {build} from './storyprops.js'
import {skills,goods,gates,level,tryGather,beat,regrow,tier,chance,worthOf,baitAt} from './skills.js'
import {poolAt,height} from './world.js'
import {toolModel} from './tools.js'

const {sin,cos,PI,min,max,hypot,atan2}=Math
// Two groves for each land, in metres from the town centre. tests/skills.mjs walks to every tree.
export const groves=[
 [[29,8.5],[30,4],[33.5,8],[29,13],[-10,-28],[-6,-30.5],[-11.5,-32],[-14.5,-27]],
 [[30,28.5],[29,24],[34.5,28],[30,33],[37.5,-17.5],[35,-21],[40,-13.5],[41,-21]],
 [[28.5,27.5],[26,24],[31,31.5],[32,24],[40,-16],[38,-20],[43,-19.5],[43,-12.5]],
 [[-33,15.5],[-32,11],[-28.5,15],[-38,11],[30,25.5],[34.5,25],[25.5,25],[30,30]],
 [[3,-36],[3,-31.5],[7,-38.5],[1.5,-40],[39,-5.5],[43,-9.5],[39,-1],[43,-2.5]],
 [[37,9],[40,12.5],[41,6.5],[35.5,5],[-39,-6.5],[-43,-10],[-39,-2],[-43,-3.5]],
 [[-33,15.5],[-32,11],[-28.5,15],[-38,11],[40,-6],[43,-9.5],[39,-1],[43,-2.5]],
 [[33,15],[33,19.5],[37,12.5],[31.5,11],[-39,-8],[-39,-3.5],[-43.5,-7],[-41,-13.5]]
]
const around=[[0,0],[2.7,1.2],[-2.3,2]]
// Where the fish gather in a pool, from its middle. They move on to another of these after a while.
const schools=[[1.5,1.7],[2.9,.5],[-2.9,.5],[-1.5,1.7]]
const settle=(e,k)=>{const c=poolAt.centre(e.i),{0:x,1:z}=schools[k];e.school=k;e.x=e.baseX=c[0]+x;e.z=e.baseZ=c[1]+z}
// Adds every spot of one land. `use` starts the work there.
export function raiseNodes(p,i,add,spot,use){
 const put=(skill,x,z)=>{
  const s=skills[skill],e=add({...spot(i,x,z),i,poi:'supply',skill,kindTrade:s.kind,name:goods[s.kind][i],use:()=>use(e)})
  // A lower level sees what it takes, not a button that refuses.
  Object.defineProperty(e,'prompt',{get:()=>level(p,skill)>=gates[i]?s.verb+' '+e.name:e.name+' · '+s.n+' '+gates[i],enumerable:true,configurable:true})
  return e
 }
 for(const [x,z] of groves[i])put('wood',x,z)
 const fish=add({x:0,z:0,i,poi:'shoal',skill:'fish',name:goods.fish[i],use:()=>use(fish)});settle(fish,i%schools.length)
 plots[i].forEach(([x,z],j)=>{for(const [a,b] of around)put(j%2?'mine':'herb',x+a,z+b)})
}

// A tree of the land, small enough to fell. The file is the one groves.js already uses there.
const trees=['models/tree-sunvale-a.glb?v=363a09ace175','models/tree-copperwood-a.glb?v=d21c63795f8c','models/tree-frostmere-b.glb?v=09273f84fdeb','models/tree-starfall-a.glb?v=97a0a31ea801','models/tree-goldsteppe-a.glb?v=c3d892baea39','models/tree-thornwild-a.glb?v=7b14a2c28b38','models/tree-ashenrift-a.glb?v=82ecec0f61bf','models/tree-dawnspire-a.glb?v=c53814865cc2']
const lifts=[1.25,1.35,1.15,1.7,1.4,1.5,1.7,1.25],heart=['#e0b070','#d98a4a','#cfd3d0','#c79ad8','#e6c060','#b98a58','#8a4a3a','#e8d6a0'],bark=['#6a4a30','#7a4226','#5a5a60','#54407a','#8a6a34','#4a4a34','#3a2a2c','#8a8478']
export const treeTall=6.4
function tree(i,turn){
 const m=new T.Group();m.name='chop'
 request(trees[i]).then(asset=>{
  if(!asset||m.userData.gone)return
  const box=new T.Box3().setFromObject(asset.scene),size=treeTall*(.92+.16*((turn*7)%1))/(box.max.y-box.min.y)
  const lod=stand(asset,o=>paint(o,'chop'+i+o.name,[lifts[i],1.05]),[0,20,42]);lod.scale.setScalar(size);lod.rotation.y=turn*6;lod.position.y=-box.min.y*size-.08;m.add(lod)
 })
 return m
}
const stumps=[]
function stump(i){
 const g=stumps[i]??=build([['rod',bark[i],0,.2,0,.3,.46],['rod',heart[i],0,.435,0,.25,.02],['rod',bark[i],0,.445,0,.13,.012],['rod',heart[i],0,.45,0,.1,.012],...[0,1,2,3,4].map(k=>['cone',bark[i],sin(k*1.26)*.3,.06,cos(k*1.26)*.3,.13,.36,.13,cos(k*1.26)*1.1,0,-sin(k*1.26)*1.1])]).geometry
 const o=new T.Mesh(g,build([['box','#fff',0,0,0,.01]]).material);g.userData.shared=true;g.dispose=()=>{};o.receiveShadow=true
 const m=new T.Group();m.add(o);return m
}
// A standing tree keeps its roots. One that has been felled ends in a clean cut, so everything below the
// cut is drawn in to the width of the trunk. Answers that width, which is also the width of the stump.
const CUT=.5,at=new T.Vector3()
function sever(m,i){
 const lod=m.children.find(o=>o.isLOD);if(!lod)return .4
 const mesh=lod.levels[0].object;for(const l of lod.levels)if(l.object!==mesh)lod.remove(l.object)
 lod.levels.length=1;lod.autoUpdate=false;mesh.visible=true;lod.updateMatrix();mesh.updateMatrix()
 const to=lod.matrix.clone().multiply(mesh.matrix),from=to.clone().invert(),old=mesh.geometry.attributes.position,put=new Float32Array(old.count*3),near=[]
 for(let k=0;k<old.count;k++){at.fromBufferAttribute(old,k).applyMatrix4(to);if(at.y>CUT&&at.y<CUT+.5)near.push([hypot(at.x,at.z),at.x,at.z])}
 near.sort((a,b)=>a[0]-b[0]);const wide=near.length?min(.5,near[near.length>>1][0]):.4
 for(let k=0;k<old.count;k++){
  at.fromBufferAttribute(old,k).applyMatrix4(to)
  if(at.y<CUT+.25){const s=min(1,wide/max(.01,hypot(at.x,at.z)));at.x*=s;at.z*=s;at.y=max(CUT,at.y)}
  at.applyMatrix4(from).toArray(put,k*3)
 }
 const g=new T.BufferGeometry();g.setIndex(mesh.geometry.index);for(const n in mesh.geometry.attributes)g.setAttribute(n,mesh.geometry.attributes[n]);g.setAttribute('position',new T.BufferAttribute(put,3));mesh.geometry=g
 const end=new T.Mesh(new T.CircleGeometry(wide*.98,14),new T.MeshLambertMaterial({color:heart[i],side:T.DoubleSide}));end.rotation.x=PI/2;end.position.y=CUT-.01;m.add(end)
 return wide
}
// A worked-out seam or bed: what is left is low and dull.
function bare(e){
 const m=forage(e.kindTrade,e.i);m.scale.set(.7,.22,.7);return m
}
// Rings that widen on the water, and fish leaping from it.
let rippleShape,ripplePaint,finPaint,finShape
function shoal(e){
 rippleShape??=new T.RingGeometry(.8,1,36).rotateX(-PI/2)
 const m=new T.Group(),y=2.4-height(e.x,e.z);rippleShape.userData.shared=true;rippleShape.dispose=()=>{}
 ripplePaint??=new T.MeshBasicMaterial({color:'#e8fbff',transparent:true,depthWrite:false})
 const rings=[0,1,2].map(k=>{const o=new T.Mesh(rippleShape,ripplePaint.clone());o.position.y=y+.01*k;o.renderOrder=4;m.add(o);return o})
 if(!finShape){finShape=build([['stone','#ffd08a',0,0,0,.27,.12,.08],['cone','#ff8f4a',-.3,0,0,.13,.22,.03,0,0,-1.57]]).geometry;finShape.userData.shared=true;finShape.dispose=()=>{}}
 finPaint??=new T.MeshLambertMaterial({color:'#fff',vertexColors:true,emissive:'#4a2c12'})
 const fins=[0,1,2].map(k=>{const o=new T.Mesh(finShape,finPaint);o.scale.setScalar(1.5);o.userData.k=k;m.add(o);return o})
 m.userData.ripple=t=>{
  rings.forEach((o,k)=>{const q=(t*.42+k/3)%1;o.scale.setScalar(.25+1.15*q);o.material.opacity=.95*(1-q)*min(1,q*6)})
  // One fish leaps clear of the water every few seconds, high enough to be seen over the rocks.
  fins.forEach((o,k)=>{const s=t*.36+k/3,q=(s%1)*3.2,a=Math.floor(s)*2.4+k*2.1,up=q<1?4*q*(1-q):-1;o.visible=up>0;o.position.set(sin(a)*.5+cos(a)*(q-.5)*1.5,y-.1+1.6*up,cos(a)*.5-sin(a)*(q-.5)*1.5);o.rotation.set(0,a,1.25-2.5*q)})
 }
 m.userData.ripple(0);return m
}
export function nodeModel(e){
 if(e.poi==='shoal')return shoal(e)
 if(e.skill==='wood'&&e.spent){const m=stump(e.i),w=(e.girth||.4)/.3;m.scale.set(w,1.1,w);return m}
 if(e.skill==='wood')return tree(e.i,(Math.abs(e.x*3.7+e.z*1.3))%1)
 return e.spent?bare(e):forage(e.kindTrade,e.i)
}

const metal=['#eab070','#b9c2cc','#a9dcf0','#d3c8ee','#ffcc4a','#58c98a','#ff6a34','#ff5a68']
const thread=new T.LineBasicMaterial({color:'#eef6ff',transparent:true,opacity:.6});thread.userData.shared=true

// Chips of bark, sparks of ore and torn leaves, all in one draw.
const COUNT=28,spot_=new T.Object3D()
class Chips{
 constructor(){
  this.mesh=new T.InstancedMesh(new T.TetrahedronGeometry(.075),new T.MeshLambertMaterial({color:'#fff'}),COUNT);this.mesh.frustumCulled=false
  this.list=Array.from({length:COUNT},()=>({life:0}));this.at=0
  for(let i=0;i<COUNT;i++){this.mesh.setColorAt(i,new T.Color('#fff'));spot_.scale.setScalar(0);spot_.updateMatrix();this.mesh.setMatrixAt(i,spot_.matrix)}
 }
 burst(x,y,z,dir,hue,n){
  const c=new T.Color(hue)
  for(let k=0;k<n;k++){const i=this.at=(this.at+1)%COUNT,a=dir+PI+(Math.random()-.5)*2.2,v=1.2+Math.random()*2;Object.assign(this.list[i],{life:.8,x,y,z,u:sin(a)*v,v:1.4+Math.random()*2.2,w:cos(a)*v,s:.5+Math.random(),spin:Math.random()*9});this.mesh.setColorAt(i,c.clone().multiplyScalar(.7+Math.random()*.5))}
  this.mesh.instanceColor.needsUpdate=true
 }
 step(dt){
  let live=false
  this.list.forEach((q,i)=>{if(q.life<=0)return;live=true;q.life-=dt;q.v-=9*dt;q.x+=q.u*dt;q.y+=q.v*dt;q.z+=q.w*dt;spot_.position.set(q.x,q.y,q.z);spot_.rotation.set(q.spin+q.life*9,q.life*7,0);spot_.scale.setScalar(max(0,min(1,q.life*3))*q.s);spot_.updateMatrix();this.mesh.setMatrixAt(i,spot_.matrix)})
  this.mesh.visible=live;if(live)this.mesh.instanceMatrix.needsUpdate=true
 }
}

// How each kind of work looks and sounds. `hit` is the share of a beat at which the tool lands.
const ways={wood:{kind:'chop',near:1.55,hits:2,sound:'chop',chip:heart},mine:{kind:'mine',near:1.75,hits:2,sound:'pick',chip:metal},herb:{kind:'forage',near:1.25,hits:1,sound:'snip',chip:['#7fd06a','#ffb02e','#b8f4ff','#e69bff','#f4e25a','#6cf08c','#ff8a4a','#b4ffe2']},fish:{kind:'fish',near:0,hits:0,sound:'plop'}}
export const landing=.46

// What the menu calls each kind of work, and how far to look for the next of its kind.
const does={wood:'Chop down',mine:'Mine',herb:'Pick',fish:'Cast for'},keeps={wood:'Keep chopping',mine:'Keep mining',herb:'Keep picking',fish:'Keep fishing'}
const NEXT=17,REST=300
export const isNode=e=>e.poi==='supply'||e.poi==='shoal'
// host: p, t, scene, model, ground, shore(p), busy(), say(msg), sound(name,at), on(result,job), show(e), walk, remove,
// near() for the next tree, start(job) for the card
export class Harvest{
 constructor(host){this.h=host;this.nodes=[];this.falling=[];this.job=null;this.idle=-9}
 reset(){this.stop();for(const q of this.falling)this.h.remove(q.m);this.falling=[];this.nodes=[];this.chips&&(this.chips.mesh.visible=false)}
 // Why this cannot be worked now, or nothing. Said before the walk, not after it.
 refuse(e,method=''){
  const h=this.h,s=skills[e.skill],at=method==='bait'?baitAt(e.i):gates[e.i]
  if(h.busy())return 'Finish the fight first.'
  if(e.spent)return this.examine(e)
  if(level(h.p,e.skill)<at)return (method==='bait'?'Bait':e.name)+' needs '+s.n+' '+at+'. You are at '+level(h.p,e.skill)+'.'
  return ''
 }
 // method: 'bait' for the second way to fish. keep: when this one is used up, go on to the next nearby.
 begin(e,{method='',keep=0}={}){
  const h=this.h,no=this.refuse(e,method);if(no)return h.say(no)
  const fresh=!keep||keep===true
  this.stop();this.job={e,skill:e.skill,g:e.i,method,keep:keep===true?h.t+REST:keep,start:0,next:0,hits:0,way:ways[e.skill],found:0};this.tried=h.t
  if(fresh)h.start?.(this.job)
 }
 // The nearest of the same kind that still stands.
 next(e){
  const d=q=>hypot(q.x-e.x,q.z-e.z)
  return this.h.near().filter(q=>isNode(q)&&q.skill===e.skill&&q.i===e.i&&!q.spent&&q.m&&d(q)<NEXT).sort((a,b)=>d(a)-d(b))[0]
 }
 // What a look at it tells: the skill, what one is worth, and how often a try finds one.
 examine(e){
  const p=this.h.p,s=skills[e.skill],l=level(p,e.skill),at=gates[e.i]
  if(e.spent)return (e.skill==='wood'?'Only a stump. It grows back':'Nothing left here. It comes back')+' in '+Math.ceil(e.spent-this.h.t)+' s.'
  if(l<at)return e.name+' needs '+s.n+' '+at+'. You are at '+l+'.'
  return e.name+': '+worthOf(e.i)+' XP each. '+Math.round(chance(p,e.skill,e.i)*10)+' in 10 tries find one.'
 }
 // The menu for one spot, best first. Each: what to do, to what, and the options for begin().
 choices(e){
  const big=e.skill==='fish'?[['Bait for big',e.name,{method:'bait',keep:true}]]:[]
  return e.spent?[]:[[does[e.skill],e.name,{}],[keeps[e.skill],'nearby',{keep:true}],...big]
 }
 stop(){
  const j=this.job;this.job=null;if(!j)return
  this.drop();this.idle=this.h.t;const m=this.h.model;if(m)m.userData.toil=null
 }
 drop(){
  const q=this.held;this.held=null;if(!q)return
  q.tool.parent?.remove(q.tool);q.tool.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})
  for(const [w,s] of q.away)w.scale.copy(s)
 }
 // The weapon is put away for as long as the tool is out. Called after the hero is posed.
 carry(){
  const h=this.h,j=this.job,f=h.model?.userData.rig,l=f?.limbs[0]
  if(!j?.start||!l?.weapon?.parent){this.drop();return}
  if(this.held&&(this.held.model!==h.model||this.held.skill!==j.skill||this.held.tier!==tier(h.p,j.skill)))this.drop()
  if(!this.held){
   const t=toolModel(j.skill,tier(h.p,j.skill));if(j.skill==='fish'){const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),thread);line.frustumCulled=false;t.add(line);t.userData.line=line;const cork=build([['stone','#e0482e',0,0,0,.07],['stone','#fff4dc',0,-.05,0,.06]]);t.add(cork);t.userData.cork=cork}
   l.weapon.parent.add(t);this.held={tool:t,model:h.model,skill:j.skill,tier:tier(h.p,j.skill),away:f.limbs.filter(q=>q.weapon).map(q=>[q.weapon,q.weapon.scale.clone()])}
  }
  const {tool:t,away}=this.held
  t.position.copy(l.weapon.position);t.quaternion.copy(l.weapon.quaternion);t.scale.setScalar(.92)
  for(const [w] of away)w.scale.setScalar(1e-4)
  if(t.userData.line){
   // The line runs from the tip of the rod to the cork on the water.
   h.model.updateMatrixWorld(true)
   const a=h.p.angle,bob=.05*sin(h.t*2.3)-(j.tug>h.t?.16*sin((j.tug-h.t)*22)+.1:0),reach=max(2.6,min(7,hypot(j.e.x-h.p.x,j.e.z-h.p.z))),to=new T.Vector3(h.p.x+sin(a)*reach,2.36+bob,h.p.z+cos(a)*reach);t.worldToLocal(to)
   const q=t.userData.line.geometry.attributes.position;q.setXYZ(0,0,1.92,.02);q.setXYZ(1,to.x,to.y,to.z);q.needsUpdate=true;t.userData.cork.position.copy(to)
   t.userData.cork.quaternion.copy(t.getWorldQuaternion(new T.Quaternion())).invert()
  }
 }
 // `walking` is true while the player steers. Answers true while the hero is walking to the work.
 step(dt,walking){
  const h=this.h,t=h.t;this.regrow(t);this.fell(dt);for(const e of h.near())if(e.poi==='shoal')e.m?.userData.ripple?.(t)
  if(this.chips?.mesh.visible)this.chips.step(dt)
  const j=this.job;if(!j)return false
  if(walking||h.busy()||j.e.spent&&!j.ended){this.stop();return false}
  if(j.ended){
   if(t<=j.ended)return false
   const on=j.keep>t&&this.next(j.e);this.stop()
   if(on)this.begin(on,{method:j.method,keep:j.keep});else if(j.keep)h.say(j.keep>t?'Nothing left to work here for now.':'You stop for a rest.')
   return false
  }
  const d=hypot(j.e.x-h.p.x,j.e.z-h.p.z),to=atan2(j.e.x-h.p.x,j.e.z-h.p.z)
  if(!j.start){
   // Anglers stop at the edge of the water, everyone else within reach of the work.
   if(t-this.tried<6&&(j.skill==='fish'?!h.shore(h.p):d>j.way.near+.12)&&h.walk(j.e,dt,j.way.near||3.5))return true
   this.swing(j,t)
  }
  h.p.angle=to
  const {hits}=j.way,pace=j.beat/(hits||1),n=Math.floor((t-j.start)/pace+1-landing)
  if(hits&&n>j.landed){
   j.landed=n;h.sound(j.way.sound,j.e)
   if(!this.chips){this.chips=new Chips();h.scene.add(this.chips.mesh)}else if(this.chips.mesh.parent!==h.scene)h.scene.add(this.chips.mesh)
   this.chips.mesh.visible=true;const k=max(0,d-.45)
   this.chips.burst(h.p.x+sin(to)*k,h.ground(j.e.x,j.e.z)+(j.skill==='wood'?1.05:j.skill==='mine'?.75:.35),h.p.z+cos(to)*k,to,j.way.chip[j.e.i],j.skill==='herb'?3:5)
   if(j.e.m&&j.skill==='wood')j.e.jolt=t
  }
  if(j.e.m&&j.skill==='wood'){const q=max(0,1-(t-(j.e.jolt??-9))/.35);j.e.m.rotation.z=.018*q*sin(q*26)*cos(to);j.e.m.rotation.x=-.018*q*sin(q*26)*sin(to)}
  if(t>=j.next){
   j.next+=j.beat
   const r=tryGather(h.p,j.skill,j.g,Math.random,j.method)
   if(r?.n){
    j.found+=r.n;if(j.skill==='fish'){j.tug=t+.7;h.sound('plop',j.e)}
    if(r.done){
     if(j.e.poi==='supply')this.spend(j.e,to)
     else{settle(j.e,(j.e.school+1+Math.floor(Math.random()*(schools.length-1)))%schools.length);h.show(j.e);if(!j.keep)h.say('The fish have moved. Look for the ripples.')}
     j.ended=t+(j.skill==='wood'?.9:.35)
    }
    h.on(r,j)
    // A new tool is in the hands at once, and sets its own pace.
    if(r.up&&!j.ended&&beat(h.p,j.skill)!==j.beat)this.swing(j,t)
   }
  }
  return false
 }
 // A run of strokes at the pace of the tool in hand.
 swing(j,t){
  j.beat=beat(this.h.p,j.skill);j.start=t;j.next=t+j.beat;j.landed=0
  this.h.model.userData.toil={kind:j.way.kind,start:t,pace:j.beat/(j.way.hits||1),turn:sin(j.e.x)>0?1:-1}
 }
 spend(e,to){
  const h=this.h;e.spent=h.t+regrow[e.skill];e.mute=true;this.nodes.push(e)
  if(e.skill==='wood'&&e.m){e.girth=sever(e.m,e.i);this.falling.push({m:e.m,at:h.t,to,x:e.x,z:e.z});e.m.rotation.set(0,0,0);e.m=null;h.sound('timber',e)}
  h.show(e)
 }
 regrow(t){for(let i=this.nodes.length;i--;){const e=this.nodes[i];if(t>e.spent){e.spent=0;e.mute=false;this.nodes.splice(i,1);this.h.show(e)}}}
 // A felled tree goes over away from the hero, rests, and sinks out of sight.
 fell(){
  for(let i=this.falling.length;i--;){
   const q=this.falling[i],s=this.h.t-q.at,a=min(1.5,1.5*(s/1.25)**2.4),b=s>1.25?.05*sin((s-1.25)*14)*Math.exp(-(s-1.25)*6):0
   q.m.quaternion.setFromAxisAngle(new T.Vector3(cos(q.to),0,-sin(q.to)),a-b)
   if(s>1.25&&!q.hit){q.hit=true;this.h.sound('stomp',q);this.h.dust?.(q.x+sin(q.to)*3,q.z+cos(q.to)*3)}
   if(s>2.2)q.m.position.y-=.02+.02*(s-2.2)
   if(s>4){q.m.userData.gone=true;this.h.remove(q.m);this.falling.splice(i,1)}
  }
 }
}

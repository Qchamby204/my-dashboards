// The hero at work on the five crafts, and the skinning of a beast: hands stay on the tools, the tools meet the
// work, the hammer lands as each piece is made, and nothing holds the player up.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {makeHero} from '../models.js'
import {pose} from '../motion.js'
import {fitHands} from '../hands.js'
import {mend} from '../saves.js'
import {initGear} from '../gear.js'
import {Pace,Worker} from '../bench.js'
import {station,crafts} from '../stations.js'
import {Harvest} from '../harvest.js'
import {edgeOf} from '../tools.js'
import {makes} from '../skills.js'
assert.deepEqual([...crafts].sort(),[...makes].sort())

// One hammer blow for every piece, at the moment the piece is done, also when the phone stutters.
for(const jolt of [0,.07]){
 const p=new Pace('smith');let t=5;const blows=[];const step=dt=>{const was=p.phase;p.step(t+=dt,dt);if(Math.floor(p.phase-.46+1e-6)>Math.floor(was-.46+1e-6))blows.push(t)}
 const dues=[];for(let k=0;k<5;k++){p.beat(t,.62);const due=t+.62;dues.push(due);let n=0;while(t<due-1e-6)step(Math.min(due-t,1/60+(n++%7===3?jolt:0)));step(1/240)}
 assert.equal(blows.length,5);blows.forEach((b,i)=>assert.ok(Math.abs(b-dues[i])<.05,'blow '+i+' at '+(b-dues[i])))
 p.stop();for(let i=0;i<200;i++)step(1/60);assert.ok(Math.abs(p.phase%1-.5)<1e-4,'the hammer rests on the anvil');const at=p.phase;step(1);assert.equal(p.phase,at)
}
// A single piece still shows a whole stroke, and then the hands wait. A spoon keeps turning slowly.
for(const k of ['carve','sew','brew']){const p=new Pace(k);let t=1;p.beat(t,.62);for(let i=0;i<38;i++)p.step(t+=1/60,1/60);p.stop();for(let i=0;i<300;i++)p.step(t+=1/60,1/60);assert.ok(Number.isInteger(+p.phase.toFixed(6))&&p.phase>=1&&p.phase<=2,k+' '+p.phase)}
{const p=new Pace('cook');let t=1;for(let i=0;i<600;i++)p.step(t+=1/60,1/60);assert.ok(p.phase>1&&p.phase<5)}

const built=(cls,tall)=>{
 const model=makeHero({cls,race:0,name:'A',gear:{}}),f=model.userData.rig;model.userData.figure={};f.rig.scale.set(1.2,1.2*tall,1.2);f.body.position.y=1.16
 f.limbs.forEach((l,i)=>{l.arm.position.set(i?.25:-.25,.53,-.01);l.elbow.position.set(0,-.3,0);const hand=new T.Group();hand.name=i?'handL':'handR';hand.position.set(0,-.27,0);l.elbow.add(hand)});fitHands(f,'recruit-warrior','#c98');return model
}
const palm=(l,i)=>l.palm.hand.localToWorld(new T.Vector3(i?-.034:.034,-.092,0))
for(let cls=0;cls<9;cls++)for(const tall of [.82,1,1.1])for(const k of crafts)for(const tier of [0,7]){
 const model=built(cls,tall),f=model.userData.rig,w=new Worker(model,k,{tier,grade:tier}),name=[cls,tall,k,tier].join(' ');let phase=0,t=1,low=9,seen=0
 w.pace={busy:true,keep:0,step:()=>phase}
 for(let n=0;n<200;n++){
  w.tick(t,1/60);pose(model,t,false);w.after();t+=1/60;if(n<50)continue
  phase+=1/60;const q=phase%1,tool=w.hand?.tool;assert.ok(tool,name+' has no tool in hand');model.updateMatrixWorld(true);seen++
  const at=tool.worldToLocal(palm(f.limbs[0],0));assert.ok(Math.hypot(at.x,at.y,at.z)<.13,name+' right hand off the tool '+at.toArray())
  const own=w.stand.group,put=(x,y,z)=>own.worldToLocal(tool.localToWorld(new T.Vector3(x,y,z))),left=own.worldToLocal(palm(f.limbs[1],1))
  if(k==='smith'){const E=edgeOf(k,tier),hit=put(-E[0],E[1],0);if(q>.47&&q<.58)low=Math.min(low,Math.hypot(hit.x+.02,hit.y-1.025,(hit.z-.62)*.6));assert.ok(hit.y>.93,name+' through the anvil '+hit.y);assert.ok(left.distanceTo(new T.Vector3(.27,1.1,.455))<.16,name+' tongs '+left.toArray())}
  if(k==='carve'){const nose=put(-.38,-.17,0),heel=put(.1,-.17,0);assert.ok(Math.min(nose.y,heel.y)>1.06,name+' plane in the plank');if(q>.15&&q<.5)assert.ok(Math.max(nose.y,heel.y)<1.15,name+' plane off the plank '+nose.y)}
  if(k==='cook'){const bowl=put(0,-.6,0);assert.ok(Math.hypot(bowl.x,bowl.z-.66)<.27&&bowl.y<.95,name+' spoon out of the pot '+bowl.toArray())}
  if(k==='brew'){const mouth=put(0,.2,0);if(q>.42&&q<.58)assert.ok(Math.hypot(mouth.x-.1,mouth.z-.53)<.05&&mouth.y>1.46,name+' pours beside the flask '+mouth.toArray());assert.ok(left.distanceTo(new T.Vector3(.1,1.35,.53))<.13,name+' neck '+left.toArray())}
  if(k==='sew'&&q>.14&&q<.18)low=Math.min(low,Math.abs(put(0,.2,0).y-1.07))
  if(cls===2)assert.ok(f.slung===1&&f.limbs[0].weapon.scale.x>.1,'the bow is on the back')
 }
 if(k==='smith')assert.ok(low<.09,name+' misses the bar by '+low);if(k==='sew')assert.ok(low<.05,name+' needle '+low)
 w.drop();assert.ok(!model.getObjectByName('station')&&!model.userData.toil&&f.limbs[0].weapon.scale.x>.1,'all is put back');assert.ok(seen>100)
}
// Cheap enough to show beside the page.
for(const k of crafts)for(let g=0;g<8;g++){let n=0;const s=station(k,g);s.group.traverse(o=>{const q=o.geometry;if(q){n+=(q.index?q.index.count:q.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);for(const v of q.attributes.position.array)assert.ok(Number.isFinite(v))}});assert.ok(n<5000,k+' has '+n+' triangles');s.drop()}

// Skinning: a walk over, a few strokes and done. Steering or a foe ends it at once, and it never starts in a fight.
{
 const p=mend(initGear({cls:0,level:60,x:0,z:3})),model=built(0,1);let t=1,foe=false
 const h=new Harvest({p,get t(){return t},scene:new T.Scene(),model,ground:()=>0,remove(){},near:()=>[],shore:()=>true,busy:()=>foe,say(){},sound(){},on(){throw Error('skinning gives nothing of its own')},show(){},walk:(q,dt,stop)=>{if(p.z<=stop)return false;p.z=Math.max(stop,p.z-.1);return true}})
 const beast=()=>({x:0,z:0,i:0,points:Array.from({length:60},(_,i)=>new T.Vector3(Math.sin(i)*1.1,.1+.7*(i%5)/5,Math.cos(i)*.6))})
 const run=(n,steer=false)=>{for(let k=0;k<n;k++){h.step(1/60,steer);model.position.set(p.x,0,p.z);model.rotation.y=p.angle;pose(model,t,false);h.carry();t+=1/60}}
 let b=beast();h.skin(b);run(90);assert.ok(h.job?.start&&h.held?.skill==='hunt','the knife is out');assert.ok(p.z>.6&&p.z<1.6,'beside it, not in it: '+p.z)
 run(200);assert.ok(!h.job&&b.done&&!h.held);h.skin(b);assert.ok(!h.job,'only once')
 b=beast();h.skin(b);run(40);run(1,true);assert.ok(!h.job&&!b.done);h.skin(b);run(40);foe=true;run(1);assert.ok(!h.job);h.skin(b);assert.ok(!h.job)
}
console.log('bench: five crafts for every class and height, a hammer on the beat, and a beast skinned')

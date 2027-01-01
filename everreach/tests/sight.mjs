import assert from 'node:assert/strict'
import {beside,astray,turnTo} from '../sight.js'
import {faceOf} from '../beasts.js'
// Seen from the camera, the enemy must land well to one side of the hero.
for(const reach of [6,8,11])for(const d of [1.6,2.3,4,8,14])for(const off of [-.2,-.03,0,.03,.2]){
 const [swing,side]=beside(off,d,reach);if(!side)continue
 const a=off-swing,x=Math.sin(a)*d,seen=x/(reach+Math.cos(a)*d)*reach
 assert.ok(Math.sign(x)===side&&Math.abs(seen)>.62,`hidden at ${d} m: ${seen.toFixed(2)}`)
}
assert.equal(beside(.02,2,7,-1)[1],-1,'it keeps the side it chose')
assert.deepEqual(beside(1.5,3,7),[0,0],'nothing moves for an enemy already in the clear')
assert.ok(Math.abs(beside(0,.1,7)[0])<=.72)
// A press turns the view to an enemy that is behind, far to the side, or between the camera and the hero.
const half=Math.atan(Math.tan(.471)*.46)
for(const d of [1.5,3,8,20]){
 assert.ok(astray(Math.PI,d,7,half)&&astray(-2,d,7,half)&&astray(1.2,d,7,half))
 assert.ok(!astray(0,d,7,half)&&!astray(.1,d,7,half),'an enemy in plain view leaves the camera alone')
}
for(const dt of [1/120,1/60,1/30,.1])for(const from of [Math.PI,-2,.6]){
 let left=from,speed=0,time=0,over=0
 while(Math.abs(left)>.03&&time<3){let step;[step,speed]=turnTo(left,speed,dt);left-=step;time+=dt;over=Math.max(over,-left*Math.sign(from))}
 assert.ok(time<1.1,`the turn took ${time.toFixed(2)} s`);assert.ok(over<.12,`it swung ${over.toFixed(2)} too far`)
}
// Every land's beast and every boss has a portrait of its own.
const kinds=[0,1,2,3,0,2,1,3],lords=['Cairnmaw','The Copper Hart','Skeld the Pale','Vesper','Aurum','Mother Thorn','The Bellows','Asterion']
const all=[...kinds.map((kind,i)=>faceOf({kind,i})),...lords.map((name,i)=>faceOf({name,kind:4,i,boss:true}))]
assert.ok(all.every(Boolean));assert.equal(new Set(all).size,16)
assert.equal(faceOf({cls:3}),'')
console.log('ok sight')

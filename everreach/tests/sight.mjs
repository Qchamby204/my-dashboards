import assert from 'node:assert/strict'
import {beside} from '../sight.js'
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
// Every land's beast and every boss has a portrait of its own.
const kinds=[0,1,2,3,0,2,1,3],lords=['Cairnmaw','The Copper Hart','Skeld the Pale','Vesper','Aurum','Mother Thorn','The Bellows','Asterion']
const all=[...kinds.map((kind,i)=>faceOf({kind,i})),...lords.map((name,i)=>faceOf({name,kind:4,i,boss:true}))]
assert.ok(all.every(Boolean));assert.equal(new Set(all).size,16)
assert.equal(faceOf({cls:3}),'')
console.log('ok sight')

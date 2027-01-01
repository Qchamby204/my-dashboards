// Footsteps of a complete set: whose steps count, when they show, and that they go out again.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {feel} from '../feel.js'
import {Treads,complete} from '../treads.js'
import {troves} from '../troves.js'
const slots=['head','shoulders','chest','hands','waist','legs','feet','back','weapon'],wear=(tier,n)=>Object.fromEntries(slots.map((s,i)=>[s,{slot:s,tier:i<n?tier:0}]))
assert.equal(complete(wear(3,9)),3);assert.equal(complete(wear(3,8)),3,'eight pieces earn the last bonus, and the steps')
assert.equal(complete(wear(3,7)),0);assert.equal(complete({}),0);assert.equal(complete(undefined),0)
const choir=n=>Object.fromEntries(slots.map((s,i)=>[s,i<n?{slot:s,tier:0,suit:'hollowchoir'}:{slot:s,tier:0}]))
assert.equal(complete(choir(8)),9,'a set without a tier goes by its name');assert.equal(complete(choir(7)),0)
const seen=new Set(Object.keys(troves).map(id=>complete(Object.fromEntries(troves[id].slots.map(slot=>[slot,{slot,tier:0,suit:id}])))));assert(!seen.has(0)&&seen.size===Object.keys(troves).length,'every set has a mark of its own')
let tier=3;const hero=new T.Group(),other=new T.Group(),scene=new T.Scene(),hall=new T.Scene(),marks=new Treads({hero:()=>hero,tier:()=>tier,slope:()=>null})
const walk=(model=hero)=>feel.emit('step',{model,x:1,y:0,z:2,foot:0,run:true,heavy:false})
walk();marks.update(scene,1,true,false);assert(!marks.mesh.visible,'nothing is marked before play starts')
walk(other);marks.update(scene,1.1,true,false);assert(!marks.mesh.visible,'only the hero leaves marks')
walk();marks.update(scene,1.2,true,false);assert(marks.mesh.visible&&marks.mesh.parent===scene)
marks.update(hall,1.3,true,true);assert.equal(marks.mesh.parent,hall,'the marks follow the hero indoors');assert.equal(marks.u.bits.value,0,'calm motion keeps the mark and drops what flies')
marks.update(hall,6,true,false);assert(!marks.mesh.visible,'a mark goes out');tier=0;walk();marks.update(hall,6.1,true,false);assert(!marks.mesh.visible,'a mixed outfit leaves none')
for(tier=1;tier<20;tier++){marks.update(hall,10+tier,true,false);walk();marks.update(hall,10+tier,true,false);assert(marks.mesh.visible,'set '+tier+' has a mark')}
console.log('treads ok')

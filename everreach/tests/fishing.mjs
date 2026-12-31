import assert from 'node:assert/strict'
import {catches,record,bank,canCast,fishingGoal,day,bite,feeding,fishList} from '../fishing.js'
import {Climate} from '../weather.js'
import {mend} from '../saves.js'
import {allowed,buildWorld} from '../world.js'
import {Scene} from '../three.js'
buildWorld(new Scene())
assert.equal(day(6),'Day')
assert.equal(day(19),'Night')
assert.equal(new Set(fishList.map(f=>f.name)).size,32)
const p=mend({cls:0,fishing:{records:'bad'}})
assert.equal(fishingGoal(p),undefined)
for(let i=0;i<8;i++){
 const bankPoint=bank(i)
 assert.ok(allowed(bankPoint.x,bankPoint.z)&&canCast(bankPoint,i))
 p.fishing.track=i
 assert.deepEqual(fishingGoal(p)[2],bankPoint)
 const available=new Set()
 for(let x=0;x<100;x++){
  const kind=new Climate(()=>x/100).pick(i)
  for(const hour of [9,22])for(let j=0;j<22;j++){
   const c={hour,kind},f=bite(i,c,()=>j/22)
   assert.ok(feeding(f,c)&&f.i===i)
   available.add(f)
  }
 }
 assert.equal(available.size,4)
 assert.equal([...available].filter(f=>f.rank===3).length,1)
 for(const f of available){
  record(p,f,()=>.9)
  const best=catches(p)[f.id].best
  record(p,f,()=>.2)
  assert.deepEqual(catches(mend(p))[f.id],{count:2,best})
 }
}
console.log('32 trophy records, local weather, day and night pools and reachable banks passed')

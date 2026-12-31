// Run with node tests/motion.mjs. No browser, scene loop or game save needed.
import assert from 'node:assert/strict'
import {Vector3,Box3} from '../three.js'
import {makeHero,makeBeast} from '../models.js'
import {pose} from '../motion.js'

let samples=0
function verify(model,label){
  const f=model.userData.rig
  const nodes=[]
  f.rig.traverse(n=>{if(n.isGroup)nodes.push(n)})
  const prev=nodes.map(n=>n.quaternion.clone())
  const snapshot=()=>nodes.flatMap(n=>[...n.position.toArray(),...n.quaternion.toArray()])
  const check=(a,b,msg)=>assert.ok(a.every((v,i)=>Math.abs(v-b[i])<1e-6),label+' '+msg)
  const bow=f.cls===2?f.limbs[0].weapon.children.find(n=>n.isMesh).geometry.attributes.position:null
  const original=bow?.array.slice()
  const base=()=>{pose(model,8,false);return snapshot()}
  const start=base()
  for(const variant of [0,1])for(const action of (f.beast?[0]:[0,1,2,3,4])){
    for(let frame=0;frame<=100;frame++){
      const p=frame/100
      pose(model,9+p,false,p,action,0,0,variant)
      samples++
      for(let j=0;j<nodes.length;j++){
        const bone=nodes[j]
        assert.ok(Number.isFinite(bone.position.lengthSq()))
        assert.ok(Math.abs(bone.quaternion.lengthSq()-1)<.0001)
        if(frame>0)assert.ok(prev[j].angleTo(bone.quaternion)<.82,
          [label,variant,action,frame,bone.name,'rotation discontinuity'].join(' '))
        prev[j].copy(bone.quaternion)
      }
      if(!f.beast&&f.limbs[0].ankle&&frame%4===0){
        model.updateMatrixWorld()
        const ground=Math.min(...f.limbs.map(l=>new Box3().setFromObject(l.ankle,true).min.y))
        assert.ok(Math.abs(ground)<.025,label+' lost foot contact '+ground)
      }
      if(bow&&action===0&&frame===40)assert.ok(original.some((v,i)=>v-bow.array[i]>.32))
      if(!action&&frame===48&&[0,1,3,8].includes(f.cls)){
        model.updateMatrixWorld()
        const hand=f.limbs[f.cls===3?variant:0].weapon
        const tip=new Vector3(0,f.cls===0?1.25:.671,0).applyMatrix4(hand.matrixWorld)
        assert.ok(tip.z>1.12&&Math.abs(tip.x)<.29&&tip.y>.65,label+' contact')
      }
    }
    if(bow)assert.deepEqual(bow.array,original,'release must restore bow geometry')
  }
  // Repeated poses should not integrate into the next, even after an
  // interruption, reaction, collapse or an abrupt transition to idle.
  const impact=()=>{pose(model,12,false,.412,1,.36,0,1);return snapshot()}
  check(impact(),impact(),'pose accumulated')
  for(const progress of [.03,.19,.4,.65,.83,1])pose(model,13+progress,false,0,-1,0,progress,1)
  model.updateMatrixWorld()
  const box=new Box3()
  f.rig.traverse(o=>{
    if(o.isMesh&&o.parent.name!=='cape')box.expandByObject(o,true)
  })
  assert.ok(Math.abs(box.min.y)<.01,label+' floating after fall '+box.min.y)
  check(start,base(),'baseline after fall')
  pose(model,14,true,.337,0,.211,0)
  pose(model,14.08,true,.344,2,0,0,1)
  check(start,base(),'baseline after interruption')
  assert.equal(model.position.lengthSq(),0)
  assert.equal(model.quaternion.w,1)
}

for(const simple of [false,true]){
  for(let cls=0;cls<9;cls++){
    const gear={chest:{tier:5},weapon:{rarity:4},back:{tier:5},shoulders:{tier:5}}
    verify(makeHero({race:cls,cls,simple,gear}),'class '+cls+' simple '+simple)
  }
  for(let kind=0;kind<5;kind++)verify(makeBeast(kind,kind,!simple),'beast '+kind+' boss '+!simple)
}
console.log('Motion passed for 9 classes and 5 creature types at both detail levels,',samples,'attack frames')

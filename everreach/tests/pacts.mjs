import assert from 'node:assert/strict'
import {stories} from '../bondtext.js'
import {moves} from '../bondmoves.js'
import {rovers} from '../folk.js'
import {bondGoal,introduce,opinion,resolveBond,trackBond,bondsPanel} from '../pacts.js'
import {mend} from '../saves.js'

assert.deepEqual(stories.map(s=>s.name),['Caspian','Eira','Kora','Renn','Ysra',...rovers.map(r=>r.name),'Bramble','Wisp'])
assert.equal(moves.length,13)
const entities=Array.from({length:8},(_,i)=>['guide','camp','scout','rescue','vault'].map((poi,k)=>({i,poi,x:i*180,z:k*40,name:poi}))).flat()
let p=mend({cls:4,pacts:{active:66,paths:null}})
for(const [i,s] of stories.entries()){
 assert.equal(trackBond(p,i),false)
 const f={name:s.name}
 introduce(p,f);assert.equal(f.bond,i)
 assert.equal(s.steps.length,3)
 for(let j=0;j<3;j++){
  assert.ok(trackBond(p,i))
  const goal=bondGoal(p,entities)[2]
  p.x=2000
  assert.equal(resolveBond(p,i,entities),'')
  Object.assign(p,{x:goal.x,z:goal.z})
  assert.ok(resolveBond(p,i,entities))
  assert.equal(resolveBond(p,i,entities),'')
  p=mend(p)
  introduce(p,f)
  assert.equal(p.pacts.paths[i],j+1)
 }
 assert.equal(trackBond(p,i),false)
 assert.notEqual(s.opinions[0],s.opinions[1])
 for(const a of [0,1]){
  p.requests={answers:{[s.request]:a}}
  assert.ok(opinion(p,i))
  assert.equal(opinion(p,i),s.opinions[a])
 }
}
const pane={addEventListener(){},removeEventListener(){}}
bondsPanel({p,pane,entities})()
assert.ok(pane.innerHTML.includes('Story complete'))
console.log('All 39 companion steps, introductions, repeat visits, opinions and saves passed')
{
 // The adventurers' tales keep their own record in p.bonds. Company requests must never touch it.
 const {bondOf,names}=await import('../bonds.js'),{introduce:meet}=await import('../pacts.js')
 const hero={bonds:[3,2,0,1,0,0]};meet(hero,{name:names[0]})
 assert.deepEqual(hero.bonds,[3,2,0,1,0,0],'saved friendships were overwritten');assert.equal(bondOf(hero,names[0]),3);assert.ok(hero.pacts)
}

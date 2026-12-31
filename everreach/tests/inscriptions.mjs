import assert from 'node:assert/strict'
import {inscriptions,readings,discoveryNote,lootNote} from '../inscriptions.js'
import {initGear,give,classes} from '../gear.js?v=692ad1b5d300'
import {catalog} from '../collections.js'
import {mend} from '../saves.js'

assert.equal(inscriptions.length,9)
for(const key of ['name','engraving','discovery']){
 const all=inscriptions.flat().map(r=>r[key])
 assert.ok(all.every(x=>x?.length>3))
 assert.equal(new Set(all).size,81)
}
for(const cls of classes.keys()){
 const p=mend(initGear({cls,level:60}))
 const blank=readings(p)
 assert.ok(blank.every(r=>!r.done))
 for(let k=0;k<9;k++){
  const r=inscriptions[k][cls]
  const item=give(p,r.weapon?{rarity:4}:{tier:k+1,slot:'waist'})
  assert.ok(item.name.startsWith(r.name))
  assert.ok(lootNote(p,item).includes('Lore'))
  const partial=readings(p)[k]
  assert.ok(partial.detail.includes(r.engraving)&&!partial.detail.includes(r.discovery))
  if(r.weapon)p.scouted.push('scout'+r.i)
  else p.far.push(r.i)
  assert.ok(discoveryNote(p,r.i,r.weapon?'scout':'wonder').includes(r.name))
  assert.ok(readings(p)[k].detail.includes(r.discovery))
 }
 p.inventory=[]
 const saved=mend(p),before=JSON.stringify(saved)
 assert.ok(readings(saved).every(r=>r.done))
 assert.equal(JSON.stringify(saved),before)
 assert.ok(catalog(saved).Lore.every(r=>r.done))
}
console.log('All 72 armour stories and nine legendary weapon stories matched the item factory and saved discoveries')

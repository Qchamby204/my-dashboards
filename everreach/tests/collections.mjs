import assert from 'node:assert/strict'
import {catalog,encounter,equipAward} from '../collections.js'
import {initGear,give,slots,stats,classes} from '../gear.js?v=692ad1b5d300'
import {mend} from '../saves.js'
import {beasts} from '../lore.js'
import {fishList,record} from '../fishing.js'
import {recipes,stock} from '../trades.js'

const complete=rows=>rows.filter(row=>row.done).length
const p=mend(initGear({cls:0,level:60}))
assert.equal(p.book,undefined)
const before=stats(p),empty=catalog(p)
for(const section of ['Creatures','Landmarks','Fish','Recipes','Armour','Feats']){
 assert.ok(empty[section].length,section)
 for(const row of empty[section])assert.ok(row.name&&row.detail,section)
}
assert.equal(empty.Fish.length,fishList.length)
assert.equal(empty.Recipes.length,recipes.length)
assert.equal(empty.Feats[0].done,false)
assert.equal(equipAward(p,0),false)
assert.equal(equipAward(p,999),false)

// Repeated encounters count once. The book also recognises discoveries made
// by earlier versions, before any book data was saved.
for(let n=0;n<2;n++)encounter(p,{i:0,name:beasts[0]})
const seen=catalog(mend(p)).Creatures
assert.equal(complete(seen),complete(empty.Creatures)+1)
assert.ok(seen.some(row=>row.name===beasts[0]&&row.done))
const old=mend({...p,book:undefined,far:[0]})
record(old,fishList[0],()=>.5)
const recipe=recipes.find(r=>r.region===0)
stock(old).made[recipe.id]=true
const found=catalog(mend(old))
assert.equal(complete(found.Landmarks),1)
assert.equal(complete(found.Fish),1)
assert.ok(found.Recipes.some(row=>row.name===recipe.name&&row.done))
assert.equal(found.Feats[0].done,true)
assert.equal(equipAward(old,0),true)
const saved=mend(JSON.parse(JSON.stringify(old)))
assert.equal(saved.book.award,0)
assert.deepEqual(stats(saved),before)

// A repeated slot cannot complete a set. Selling the pieces keeps the looks.
for(let cls=0;cls<classes.length;cls++){
 const hero=initGear({cls,level:60}),tier=1+cls%8
 assert.equal(catalog(hero).Armour.length,19)
 for(const slot of slots.slice(0,7))give(hero,{slot,tier})
 give(hero,{slot:'head',tier})
 assert.equal(complete(catalog(hero).Armour),0)
 give(hero,{slot:'back',tier})
 hero.inventory=[]
 const rows=catalog(mend(hero)).Armour
 assert.equal(complete(rows),1)
 assert.ok(rows[tier-1].done)
}
console.log('Collections passed for legacy discoveries, cosmetic rewards and all nine classes')

import assert from 'node:assert/strict'
import {stock,dose,ration,finishTrade,recipes,learnedRecipe,tradeGoal,trains} from '../trades.js'
import {level} from '../skills.js'
import {mend} from '../saves.js'
const hero=()=>mend({cls:1,level:12})
const p=hero(),s=stock(p)
assert.equal(stock(mend({cls:0,trades:{ore:-4,practice:null,until:'x'}})).ore,0)
assert.equal(dose(p),0)
assert.equal(ration(p),0)
// Pelts kept for the old skinning game come back as hides, once.
const worn=mend({cls:1,level:12,trades:{pelts:3,hides:1}});stock(worn);stock(worn)
assert.equal(worn.trades.hides,7);assert.equal(worn.trades.pelts,0)
for(const kind of ['herbs','ore','wood']){
 const node={kindTrade:kind,name:'x',prompt:'Work it'};s.track=kind
 assert.equal(tradeGoal(p,0,[node],arr=>arr[0])[2],node)
 assert.equal(tradeGoal(p,0,[{...node,spent:9}],arr=>arr[0]),undefined)
}
assert.equal(recipes.length,11)
for(const r of recipes){
 const h=hero(),bag=stock(h),item=h.gear.head={name:'Hood',level:12,ilvl:15,slot:'head',rarity:1}
 const a={recipe:r.id,kind:r.kind,item}
 assert.equal(finishTrade(h,a,2),'')
 Object.assign(bag,{ore:9,herbs:9,hides:9})
 if(r.region>=0){
  assert.equal(learnedRecipe(h,r),false)
  assert.equal(finishTrade(h,a,2),'')
  h.far=[r.region]
  assert.ok(learnedRecipe(mend(h),r))
 }
 assert.ok(finishTrade(h,a,2))
 assert.ok(level(h,trains[r.kind])>1,'an old recipe trains its skill')
 assert.equal(stock(mend(h)).made[r.id],true)
 if(r.kind==='smithing'){
  assert.ok(item.ilvl>15&&item.ilvl<22)
  assert.equal(finishTrade(h,a,2),'')
  item.boundTrade=false;item.rarity=2
  assert.equal(finishTrade(h,a,2),'')
 }else if(r.kind==='alchemy'){
  assert.equal(dose(h),.06);assert.equal(bag.tonic,r.power)
 }else{
  assert.equal(ration(h),.035);h.played=200;assert.equal(ration(h),0)
 }
}

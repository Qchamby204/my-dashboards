import assert from 'node:assert/strict'
import {stock,dose,ration,pelt,finishTrade,recipes,learnedRecipe,supplies,tradeGoal} from '../trades.js'
import {mend} from '../saves.js'
const hero=()=>mend({cls:1,level:12})
const p=hero(),s=stock(p)
assert.equal(stock(mend({cls:0,trades:{ore:-4,practice:null,until:'x'}})).ore,0)
assert.equal(dose(p),0)
assert.equal(ration(p),0)
const nodes=[]
for(let i=0;i<8;i++)supplies(p,i,e=>(nodes.push(e),e),()=>({}),()=>{},0)
assert.equal(nodes.length,32)
for(const node of nodes){
 const a={kind:node.kindTrade,node}
 s.track=a.kind
 assert.equal(tradeGoal(p,node.i,[node],arr=>arr[0])[2],node)
 assert.equal(finishTrade(p,a,0),'')
 assert.ok(finishTrade(p,a,2))
 assert.equal(finishTrade(mend(p),a,1),'')
}
p.played+=46
assert.ok(finishTrade(p,{node:nodes[0],kind:'herbs'},1))
assert.equal(finishTrade(p,{kind:'hides'},1),'')
pelt(p)
assert.ok(finishTrade(p,{kind:'hides'},1))
assert.equal(s.hides,2)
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

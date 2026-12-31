import assert from 'node:assert/strict'
import {credit,standing,townPrice,townAction,townUse,townGoal} from '../standing.js'
import {jobs} from '../townjobs.js'
import {mend} from '../saves.js'
import {stock} from '../trades.js'
import {dispatch} from '../requests.js'
import {placesOf,setPlaces} from '../townsfolk.js'
import {townPlaces} from '../towns.js'
import {centres} from '../world.js'
assert.equal(jobs.length,8)
for(let i=0;i<8;i++){
 if(i)setPlaces(i,townPlaces(i,centres[i]),false)
 const j=jobs[i],p=mend({cls:0,standing:{[i]:{credit:'invalid'}}})
 const home=k=>placesOf(k).find(q=>q.kind==='home')
 const entities=[{i,poi:j.site,x:30,z:30},{i,poi:'guide',x:0,z:0}]
 let lifts=0,rests=0
 const ctx={p,i,entities,home,lift:()=>lifts++,rest:()=>rests++}
 const act=key=>townAction(ctx,key)
 assert.equal(standing(p,i).rank,1)
 assert.equal(act('job'),'')
 assert.equal(act('home'),'')
 credit(p,i);credit(p,i);credit(p,i)
 assert.equal(standing(p,i).rank,2)
 assert.equal(townPrice(p,i),7)
 assert.equal(townPrice(p,(i+1)%8),8)
 p.completed.push(i)
 assert.equal(standing(p,i).rank,3)
 assert.ok(home(i))
 assert.equal(act('home'),'go')
 const goal=townGoal(p,entities,home)
 Object.assign(p,{x:goal[2].x,z:goal[2].z})
 assert.ok(townUse(p,goal,()=>{}))
 assert.equal(act('home'),j.home)
 act('rest');assert.equal(rests,1)
 p.far.push(i);p.scouted=['camp'+i,'scout'+i]
 assert.equal(standing(mend(p),i).rank,4)
 assert.equal(act('job'),'go')
 p.x=p.z=30
 assert.ok(act('job').includes('Bring'))
 stock(p)[j.stock]=j.cost
 assert.ok(act('job').includes(j.result))
 assert.equal(stock(p)[j.stock],0)
 assert.equal(act('job'),'')
 assert.equal(p.gold,45)
 assert.equal(act('lead'),'')
 credit(p,i);credit(p,i)
 assert.equal(standing(p,i).rank,5)
 ctx.fest={i,basket:{x:0,z:0}}
 assert.equal(act('lead'),'go')
 p.x=p.z=0
 assert.equal(act('lead'),j.dedication)
 act('lead');assert.equal(lifts,1)
 const n=i*2
 p.requests={answers:{[n]:0},visits:{[n]:true}}
 assert.ok(dispatch(ctx,'buy',n))
 assert.equal(p.gold,40)
 assert.equal(mend(p).standing[i].led,true)
}
console.log('Five ranks, housing, commissions, festival duty and discounts in eight towns passed')

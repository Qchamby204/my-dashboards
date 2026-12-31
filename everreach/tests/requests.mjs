import assert from 'node:assert/strict'
import {requests} from '../requesttext.js'
import {ledger,choice,errand,requestUse,dispatch,requestsPanel} from '../requests.js'
import {mend} from '../saves.js'
assert.equal(requests.length,16)
assert.equal(new Set(requests.map(q=>q.title)).size,16)
assert.equal(ledger(mend({cls:3,requests:{active:'3',answers:[]}})).active,-1)
for(const [n,q] of requests.entries())for(const path of [0,1]){
 const i=n>>1
 assert.ok(['camp','scout','rescue','vault'].includes(q.site))
 assert.notEqual(q.choices[0].stock,q.choices[1].stock)
 const entities=[{i,poi:q.site,name:q.site,x:25,z:0},{i,poi:'guide',x:0,z:0}]
 let xp=0
 const c={p:mend({cls:1,x:0,z:0}),entities,i,earn:(v,g)=>{xp+=v;c.p.gold+=g}}
 const send=id=>dispatch(c,id,n)
 assert.equal(errand(c.p,entities),null)
 assert.equal(send('accept'),'go')
 assert.equal(errand(c.p,entities)[2],entities[0])
 assert.equal(send(String(path)),'')
 c.p.x=25
 assert.ok(requestUse(c.p,entities,()=>{}))
 assert.equal(send(String(path)),'go')
 assert.equal(send(String(1-path)),'')
 c.p=mend(c.p)
 assert.equal(choice(c.p,n),q.choices[path])
 assert.equal(send('hear'),'')
 assert.equal(send('buy'),'')
 c.p.x=0
 assert.ok(send('hear'))
 assert.ok(xp>0)
 assert.equal(send('hear'),'')
 const gold=c.p.gold
 assert.ok(send('buy'))
 assert.equal(c.p.gold,gold-8)
 assert.equal(c.p.trades[q.choices[path].stock],1)
 const pane={addEventListener(){},removeEventListener(){}}
 requestsPanel({...c,pane})()
 assert.ok(pane.innerHTML.includes(q.choices[path].reply))
 c.p.gold=0
 assert.equal(send('buy'),'')
 assert.equal(send('accept'),'')
}
console.log('16 requests, both decisions, town stock, rewards and return visits passed')

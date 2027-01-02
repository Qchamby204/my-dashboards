// Run with node tests/update.mjs. A dropped connection in the middle of an update must never
// hand a new page an old script (that stopped the live game on 2026-12-31).
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash,webcrypto} from 'node:crypto'
const home='https://game.test/everreach/',stores=new Map(),on={};let online=true,net=new Map(),asked=0
const res=body=>({ok:true,status:200,body,clone(){return res(body)},arrayBuffer:async()=>new TextEncoder().encode(body)})
const v=body=>'?v='+createHash('sha256').update(body).digest('hex').slice(0,12),key=r=>typeof r==='string'?r:r.url
const open=async n=>{if(!stores.has(n))stores.set(n,new Map());const s=stores.get(n);return {put:async(k,r)=>{s.set(key(k),r)},match:async k=>s.get(key(k)),keys:async()=>[...s.keys()].map(url=>({url})),delete:async k=>s.delete(key(k))}}
const self={registration:{scope:home},addEventListener:(n,f)=>on[n]=f,skipWaiting(){},clients:{claim(){}}},caches={open,keys:async()=>[...stores.keys()],delete:async n=>stores.delete(n)}
const fetch=async url=>{asked++;if(!online||!net.has(url.split('?')[0]))throw new TypeError('offline');return res(net.get(url.split('?')[0]))}
new Function('self','caches','fetch','crypto',readFileSync(new URL('../sw.js',import.meta.url),'utf8'))(self,caches,fetch,webcrypto)
const ask=path=>{let out;on.fetch({request:{url:home+path,method:'GET',headers:{has:()=>false}},respondWith:p=>out=p,waitUntil(){}});return out.then(r=>r.body)}
const wait=async(n,e={})=>{let w;on[n]({...e,waitUntil:p=>w=p});await w},serve=o=>{net=new Map(Object.entries(o).map(([k,b])=>[home+k,b]))},kept=f=>[...stores.values()].flatMap(s=>[...s.keys()]).filter(k=>k.includes(f))
// What the worker before this one kept: one script under its own stamp, and one that arrived in the middle of a release.
const was=await open('everreach:shelf-1');await was.put(home+'kept.js'+v('k1'),res('k1'));await was.put(home+'mixed.js'+v('m2'),res('m1'));await was.put(home+'old.glb'+v('g'),res('g'));await wait('activate')
serve({'mixed.js':'m2'});asked=0;assert.equal(await ask('kept.js'+v('k1')),'k1');assert.equal(asked,0,'a script kept before is not fetched again')
assert.equal(await ask('mixed.js'+v('m2')),'m2','a script that does not match its stamp is not trusted');assert.equal(kept('old.glb').length,1,'models stay where they are')
serve({'':'page 1','a.js':'a1','hero.webp':'hero'})
assert.equal(await ask(''),'page 1');assert.equal(await ask('a.js'+v('a1')),'a1');assert.equal(await ask('hero.webp'),'hero')
asked=0;assert.equal(await ask('a.js'+v('a1')),'a1');assert.equal(asked,0,'a kept script opens without asking the server')
online=false
assert.equal(await ask(''),'page 1','plays without a connection');assert.equal(await ask('a.js'+v('a1')),'a1');assert.equal(await ask('hero.webp'),'hero')
await assert.rejects(ask('a.js'+v('a2')),'an older script never stands in for a newer one')
// The new page is out before its script: what comes back is used once and never kept.
online=true;serve({'':'page 2','a.js':'a1'});await ask('a.js'+v('a2'));assert.equal(kept('a.js'+v('a2')).length,0,'the wrong contents are never kept under a stamp')
serve({'':'page 2','a.js':'a2'});assert.equal(await ask('a.js'+v('a2')),'a2')
await wait('message',{data:{shelve:[home+'a.js'+v('a2')]}});assert.deepEqual(kept('a.js'),[home+'a.js'+v('a2')],'older copies are thrown away')
// A picture with a stamp is never swapped for the one before it. One without a stamp still opens at once.
serve({'foes.webp':'seven by five'});assert.equal(await ask('foes.webp'+v('seven by five')),'seven by five')
serve({'foes.webp':'seven by six'});assert.equal(await ask('foes.webp'+v('seven by six')),'seven by six');await wait('message',{data:{shelve:[home+'foes.webp'+v('seven by six')]}});assert.equal(kept('foes').length,1)
console.log('Update passed: no script of an older release is ever mixed in')

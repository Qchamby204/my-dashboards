// Run with node tests/update.mjs. A dropped connection in the middle of an update must never
// hand a new page an old script (that stopped the live game on 2026-12-31).
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const home='https://game.test/everreach/',store=new Map(),on={};let online=true,net=new Map()
const res=body=>({ok:true,status:200,body,clone(){return res(body)}})
const key=r=>typeof r==='string'?r:r.url
const cache={put:async(k,v)=>{store.set(key(k),v)},match:async k=>store.get(key(k)),keys:async()=>[...store.keys()].map(url=>({url})),delete:async k=>store.delete(key(k))}
const self={registration:{scope:home},addEventListener:(n,f)=>on[n]=f,skipWaiting(){},clients:{claim(){}}}
const caches={open:async()=>cache,keys:async()=>['everreach:shelf-1'],delete(){}}
const fetch=async url=>{if(!online||!net.has(url.split('?')[0]))throw new TypeError('offline');return res(net.get(url.split('?')[0]))}
new Function('self','caches','fetch',readFileSync(new URL('../sw.js',import.meta.url),'utf8'))(self,caches,fetch)
const ask=path=>{let out;on.fetch({request:{url:home+path,method:'GET',headers:{has:()=>false}},respondWith:p=>out=p,waitUntil(){}});return out.then(r=>r.body)}
const serve=o=>{net=new Map(Object.entries(o).map(([k,v])=>[home+k,v]))}
serve({'':'page 1','a.js':'a1','hero.webp':'hero'})
assert.equal(await ask(''),'page 1');assert.equal(await ask('a.js?v=1'),'a1');assert.equal(await ask('hero.webp'),'hero')
online=false
assert.equal(await ask(''),'page 1','plays without a connection');assert.equal(await ask('a.js?v=1'),'a1');assert.equal(await ask('hero.webp'),'hero')
await assert.rejects(ask('a.js?v=2'),'an older script never stands in for a newer one')
online=true;serve({'':'page 2','a.js':'a2'})
assert.equal(await ask('a.js?v=2'),'a2');assert.equal([...store.keys()].filter(k=>k.includes('a.js')).length,1,'older copies are thrown away')
// A picture with a stamp is never swapped for the one before it. One without a stamp still opens at once.
serve({'':'page 2','a.js':'a2','foes.webp':'seven by five'});assert.equal(await ask('foes.webp?v=1'),'seven by five')
serve({'':'page 3','a.js':'a2','foes.webp':'seven by six'});assert.equal(await ask('foes.webp?v=2'),'seven by six');assert.equal([...store.keys()].filter(k=>k.includes('foes')).length,1)
console.log('Update passed: no script of an older release is ever mixed in')

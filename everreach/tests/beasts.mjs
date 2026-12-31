// Sculpted creatures sit on the joints the game moves, and bend at the knee.
import * as T from '../three.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileFor} from '../beasts.js'
assert.match(fileFor({kind:0,i:0,name:'Palestride'}).url,/briarwolf/,'a rare wolf wears the wolf')
assert.match(fileFor({kind:0,i:5,name:'Stray'}).url,/briarwolf/,'a wolf away from home is still a wolf')
assert.match(fileFor({boss:true,kind:0,i:0,name:'Cairnmaw'}).url,/cairnmaw/)
assert.equal(fileFor({boss:true,kind:0,i:0,name:'Nobody yet'}),undefined)
// Every joint a file carries must be one the loader knows how to place.
const known=/^(body|head|jaw|shard|tail\d?|wing[NP]\d?|(fore|hind)(shin|foot)?[NP]|(arm|hand|leg|shin|foot)[NP])$/
const seen=new Set([...readFileSync(new URL('../beasts.js',import.meta.url),'utf8').matchAll(/models\/[\w-]+\.glb/g)].map(m=>m[0]))
for(const f of seen){
 const b=readFileSync(new URL('../'+f,import.meta.url)),json=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
 const bones=json.skins[0].joints.map(i=>json.nodes[i].name);for(const n of bones)assert.match(n,known,f+' '+n)
 assert.ok(bones.includes('body')&&bones.includes('head'),f)
 const tris=n=>json.meshes.find(m=>m.name===n).primitives.reduce((s,p)=>s+json.accessors[p.indices].count/3,0)
 assert.ok(tris('Body')<13500,f+' has '+tris('Body')+' triangles');assert.ok(tris('Body_lod2')<tris('Body')*.3,f+' is light far away')
 assert.ok(b.length<1.05e6,f+' is '+b.length+' bytes')
}
console.log('Beasts passed:',seen.size,'files')

// Sculpted heroes keep the joints, sizes and budgets the game counts on, and dress by what is worn.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {bodies,bodyFor,armsFor} from '../figures.js'
const root=new URL('../',import.meta.url),JOINTS=['hips','torso','head','cape',...['L','R'].flatMap(s=>['arm','elbow','hand','leg','shin','ankle'].map(n=>n+s))]
for(const [name,url] of Object.entries(bodies)){
 const file=new URL(url.split('?')[0],root),b=readFileSync(file),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString())
 const arms=name.startsWith('arms'),names=g.skins[0].joints.map(i=>g.nodes[i].name)
 assert.deepEqual([...names].sort(),(arms?['handL','handR']:JOINTS).sort(),name+' joints')
 assert.equal(g.materials.length,1,name+' is one draw')
 const tris=g.meshes.map(m=>m.primitives.reduce((n,p)=>n+g.accessors[p.indices].count/3,0))
 assert.ok(tris[0]<=(arms?7500:25000),name+' has '+tris[0]+' triangles');assert.ok(tris.length===3&&tris[1]<tris[0]*.6,name+' has lighter copies')
 assert.ok(statSync(file).size<1.25e6,name+' download')
}
const wear=(tier,rarity=1)=>({chest:{tier,rarity},weapon:{tier,rarity}})
assert.equal(bodyFor({gear:wear(0)}),'warrior-starter');assert.equal(bodyFor({gear:{}}),'warrior-starter')
assert.equal(bodyFor({gear:wear(3)}),'warrior-plate');assert.equal(bodyFor({gear:wear(5)}),'warrior-sunlion')
assert.equal(bodyFor({race:4,gear:wear(5)}),'','other ancestries keep their present bodies for now');assert.equal(bodyFor({cls:3,gear:wear(5)}),'')
assert.equal(bodyFor({cls:4,gear:wear(3)}),'mage-winterglass')
assert.equal(armsFor({gear:wear(5)}),'arms-sunlion');assert.equal(armsFor({gear:wear(1)}),'')
console.log('Figures passed:',Object.keys(bodies).length,'files')

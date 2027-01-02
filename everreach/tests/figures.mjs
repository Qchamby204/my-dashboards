// Sculpted heroes keep the joints, sizes and budgets the game counts on, and dress by what is worn.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {bodies,bodyFor,armsFor,faceFor} from '../figures.js'
const root=new URL('../',import.meta.url),JOINTS=['hips','torso','head','cape',...['L','R'].flatMap(s=>['arm','elbow','hand','leg','shin','ankle'].map(n=>n+s))]
for(const [name,url] of Object.entries(bodies)){
 const file=new URL(url.split('?')[0],root),b=readFileSync(file),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString())
 const arms=name.startsWith('arms'),head=name.startsWith('head'),names=g.skins[0].joints.map(i=>g.nodes[i].name)
 assert.deepEqual(names.filter(n=>!/^grip[LR]$/.test(n)).sort(),(arms?['handL','handR']:JOINTS).sort(),name+' joints')
 const grips=names.filter(n=>/^grip/.test(n)).length;assert.ok(grips===0||grips===2&&!arms&&!head,name+' grips with both hands')
 assert.equal(g.materials.length,1,name+' is one draw')
 const tris=[0,1,2].map(k=>g.meshes.filter(m=>k?m.name.endsWith('_lod'+k):!/_lod/.test(m.name)).reduce((n,m)=>n+m.primitives.reduce((n,p)=>n+g.accessors[p.indices].count/3,0),0))
 assert.ok(tris[0]<=(arms?7500:head?6000:22000),name+' has '+tris[0]+' triangles');assert.ok(tris[1]>0&&tris[1]<tris[0]*.85,name+' has lighter copies')
 assert.ok(statSync(file).size<1.25e6,name+' download')
}
const wear=(tier,rarity=1)=>({chest:{tier,rarity},weapon:{tier,rarity}})
assert.equal(bodyFor({gear:wear(0)}),'recruit-warrior');assert.equal(bodyFor({gear:{}}),'recruit-warrior')
assert.equal(new Set([0,1,2,3,4,5,6,7,8].map(cls=>bodyFor({cls,gear:wear(0)}))).size,9,'every class starts in clothes of its own')
assert.equal(bodyFor({gear:wear(3)}),'set-winterglass-plate');assert.equal(bodyFor({gear:wear(5)}),'warrior-sunlion')
assert.equal(bodyFor({gear:wear(7)}),'warrior-cinder')
for(let race=0;race<9;race++)assert.ok(bodies[faceFor({race})],'a face for ancestry '+race);for(let cls=0;cls<9;cls++)for(let tier=0;tier<9;tier++)assert.ok(bodies[bodyFor({cls,gear:wear(tier)})],'a body for class '+cls+' in tier '+tier)
assert.equal(bodyFor({cls:4,gear:wear(3)}),'mage-winterglass')
assert.equal(armsFor({gear:wear(5)}),'arms-sunlion');assert.equal(armsFor({gear:wear(0)}),'arms-recruit-warrior');assert.equal(armsFor({gear:{}}),'');for(let cls=0;cls<9;cls++)for(let r=2;r<5;r++)assert.ok(bodies[armsFor({cls,gear:wear(0,r)})],'a weapon of rank '+r+' for class '+cls);assert.equal(new Set([0,1,2,3,4,5,6,7,8].map(cls=>armsFor({cls,gear:wear(0)}))).size,9,'every class starts with arms of its own')
for(let cls=0;cls<9;cls++)for(let tier=1;tier<9;tier++)assert.ok(bodies[armsFor({cls,gear:wear(tier)})],'a weapon for class '+cls+' in set '+tier)
for(const name of Object.keys(bodies))if(!name.endsWith('-w')&&!name.startsWith('arms')&&name!=='folk-hats'&&!name.startsWith('hood')&&name!=='long-shadow')assert.ok(bodies[name+'-w'],name+' for a woman')
// Every region dresses its people its own way, and one set of hats fits everyone.
{const {wearFor}=await import('../townwear.js'),seen=new Set(),hats=new Set()
for(let town=0;town<8;town++){const w=wearFor({trade:'farmer',name:'Runa',town});seen.add(w.a+w.b);for(const n of ['Runa','Ilar','Noor','Sable'])hats.add(wearFor({trade:'farmer',name:n,town}).hat);for(const trade of ['warden','courier','scribe','miner','fisher','lenser','drover','herbalist','smith','keeper','farmer','baker','child'])assert.ok(bodies[wearFor({trade,town}).body],trade+' has clothes')}
assert.equal(seen.size,8,'eight regional colours');assert.ok(hats.size>=8,'a hat for each region');assert.equal(wearFor({trade:''}),null)}
// The lowest setting borrows a cheaper shape and gives the first one back untouched.
{const T=await import('../three.js'),{lighten}=await import('../thrift.js'),g=new T.SphereGeometry(.9,48,32),m=new T.Mesh(g),full=g.index.count
lighten(m,true);assert.notEqual(m.geometry,g);const n=m.geometry.index.count;assert.ok(n>300&&n<full*.5,'cheaper: '+n/3+' of '+full/3);m.geometry.computeBoundingBox();assert.ok(m.geometry.boundingBox.max.y>.8)
assert.equal(m.geometry.attributes.position,g.attributes.position);lighten(m,false);assert.equal(m.geometry,g);assert.equal(g.index.count,full)
const loose=new T.Mesh(g.toNonIndexed());lighten(loose,true,{cell:.2});assert.ok(loose.geometry.index.count<full*.5)}
console.log('Figures passed:',Object.keys(bodies).length,'files')

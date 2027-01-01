// Sculpted creatures sit on the joints the game moves, and bend at the knee.
import * as T from '../three.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rare} from '../lore.js'
import {fileFor} from '../beasts.js'
assert.equal(new Set([...rare,'Wisp','Wraith'].map((name,i)=>fileFor({kind:4,i:i%8,name}).url)).size,10,'every rare champion and servant has a shape of its own')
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
// A sculpted body stores its points as packed whole numbers. Defeated, it must
// come to rest on the ground, and not be thrown into the sky by reading them raw.
{
 const {pose}=await import('../motion.js'),{makeBeast}=await import('../models.js')
 const m=makeBeast(0,0),{rig,body}=m.userData.rig
 rig.traverse(o=>{if(o.isMesh)o.visible=false})
 const g=new T.BufferGeometry(),pts=[];for(let i=0;i<400;i++)pts.push(((i%7)/3-1)*9000,((i%11)/10)*20000,((i%13)/6-1)*20000)
 g.setAttribute('position',new T.BufferAttribute(new Int16Array(pts),3,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(1600),4));g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from({length:1600},(_,i)=>i%4?0:1),4))
 const s=new T.SkinnedMesh(g,new T.MeshBasicMaterial());rig.add(s);m.updateMatrixWorld(true);s.bind(new T.Skeleton([body]))
 m.position.set(40,7,-12)
 for(let i=0;i<40;i++)pose(m,20+i/30,false,0,-1,0,Math.min(1,i/36),0)
 m.updateMatrixWorld(true);let low=1e9;const v=new T.Vector3()
 for(let j=0;j<400;j++){s.getVertexPosition(j,v).applyMatrix4(s.matrixWorld);low=Math.min(low,v.y)}
 assert.ok(Math.abs(low-7)<.3,'a defeated creature rests '+(low-7).toFixed(2)+' m from the ground')
}
console.log('Defeated creatures stay on the ground')

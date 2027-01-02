// Run with node tests/castings.mjs. Shadows stay the size of what throws them, and no ground is sculpted under a tree.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import '../world.js'
import {attachShadow} from '../shadows.js'
import {sinkPlate} from '../groves.js'
// A packed piece: whole numbers, four to a point, the fourth unused. Read raw it was eighteen kilometres wide.
const reach=packed=>{
 const model=new T.Group(),rig=new T.Group();model.add(rig);model.userData.rig={rig};rig.userData={}
 const g=new T.BoxGeometry(1,1,1),at=g.attributes.position
 if(packed){const a=new Int16Array(at.count*4);for(let i=0;i<at.count;i++){for(let k=0;k<3;k++)a[i*4+k]=at.array[i*3+k]*32767;a[i*4+3]=32767};g.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),3,0,true))}
 const m=new T.Mesh(g,new T.MeshBasicMaterial());m.position.y=1;rig.add(m);model.updateMatrixWorld(true)
 const cast=attachShadow(model,.74,()=>0);cast(0);const s=model.getObjectByName('Cast shadow')||rig.getObjectByName('Cast shadow');let far=0
 const p=s.geometry.attributes.position.array;for(let i=0;i<p.length;i++)far=Math.max(far,Math.abs(p[i]));return far
}
const plain=reach(false),packed=reach(true)
assert.ok(plain>.3&&plain<6,'a plain box throws '+plain+' m');assert.ok(Math.abs(plain-packed)<.05,'a packed box throws '+packed+' m, a plain one '+plain)
// A trunk standing on a slab: the slab goes down, the trunk stays. A tree without one is left as it is.
const slab=[-1,.3,-1,1,.3,-1,1,.3,1,-1,.3,1],trunk=[-.1,.5,0,.1,.5,0,0,9,0],i=[0,2,1,0,3,2,4,5,6]
const out=sinkPlate({p:[...slab,...trunk],i})
for(const k of [1,4,7,10])assert.ok(out[k]<-.5,'the slab still shows at '+out[k]);for(const k of [13,16,19])assert.equal(out[k],[...slab,...trunk][k])
const bare={p:trunk,i:[0,1,2]};assert.equal([...sinkPlate(bare)].join(),trunk.join())
console.log('Castings passed: shadows are true to size and trees stand on the real ground')

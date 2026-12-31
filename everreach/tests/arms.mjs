// The painted weapons: every shape is whole, fits the hand and stays light.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {relief,adorn} from '../arms.js'
import {castSun} from '../sun.js'
import {sunlight} from '../light.js'
const names=['sword','hammer','bow','dagger','crystal staff','horned staff','sun staff','axe','shield']
names.forEach((name,n)=>{
 const g=relief(n),at=g.attributes.position,index=g.index.array;g.computeBoundingBox();const {min,max}=g.boundingBox
 assert.ok(index.length/3<3000,name+' has '+index.length/3+' triangles')
 for(const i of index)assert.ok(i<at.count,name+' points outside its own list')
 for(const v of at.array)assert.ok(Number.isFinite(v),name+' has a broken point')
 for(const v of g.attributes.uv.array)assert.ok(v>=-.001&&v<=1.001,name+' reads outside its painting')
 assert.ok(min.y<-.1&&max.y>.4,name+' is not gripped along its length: '+min.y+' to '+max.y)
 assert.ok(max.y-min.y<2.6,name+' is too long')
 assert.equal(relief(n),g,name+' is rebuilt instead of shared')
})
for(let tier=1;tier<9;tier++)names.forEach((name,n)=>{const g=adorn(n,tier);assert.ok(g.index.count/3<900,name+' tier '+tier+' ornaments are heavy');for(const v of g.attributes.position.array)assert.ok(Math.abs(v)<2,name+' tier '+tier+' ornament flew off')})
// At the lowest picture quality the sun casts nothing, yet lit shaders still need a map to read.
castSun({isWebGLRenderer:true,initRenderTarget(){}},new T.Scene(),new T.PerspectiveCamera(),new T.Vector3(),{level:0})
assert.ok(sunlight.map.value,'the world is invisible at the lowest quality')
console.log('Arms passed: '+names.length+' shapes, '+names.reduce((s,_,n)=>s+relief(n).index.count/3,0)+' triangles in all')

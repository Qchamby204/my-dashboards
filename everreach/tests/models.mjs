// Run with node tests/models.mjs. Every model has been through tools/shrink.mjs, and its places are widened as it loads.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import * as T from '../three.js'
import {prepare} from '../sculpt.js'
const at=new URL('../models/',import.meta.url),left=[];let all=0
for(const f of readdirSync(at).filter(f=>f.endsWith('.glb'))){const b=readFileSync(new URL(f,at));all+=b.length;if(!JSON.parse(b.subarray(20,20+b.readUInt32LE(12))).asset.extras?.shrunk)left.push(f)}
assert.equal(left.join(),'','not shrunk yet, run tools/shrink.mjs on them')
const scene=new T.Group(),g=new T.BufferGeometry(),list=new Int16Array([2047,-2048,5,0,100,0,-100,0]),data=new T.InterleavedBuffer(list,4)
g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0,true));scene.add(new T.Mesh(g,new T.MeshStandardMaterial()),new T.Mesh(g,new T.MeshStandardMaterial()))
prepare({scene,animations:[],asset:{extras:{drop:4}}})
assert.deepEqual([...list.slice(0,3)],[32752,-32767,80],'places are widened once, and never past the end');assert.equal(list[4],1600)
console.log('Models passed: '+Math.round(all/1e6)+' MB, all shrunk')

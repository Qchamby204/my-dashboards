// Run with node tests/visuals.mjs. Check the actual low-power renderer and
// the shared world geometry without requiring a display or a live save.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {makeHero,animateModel,makeBeast} from '../models.js'
import {slots,classes,races} from '../gear.js'
import {buildWorld,height,centres} from '../world.js'
import {raiseCourt,openCourt,within,names} from '../courts.js'
import {attachShadow} from '../shadows.js'
import {dressScene,artSamples} from '../paint.js'
import {SoftwareRenderer} from '../software.js'
import {readFileSync,readdirSync} from 'node:fs'

for(const f of readdirSync('.').filter(f=>/\.(js|html|css)$/.test(f))){
 for(const match of readFileSync('./'+f,'utf8').matchAll(/\b([a-zA-Z0-9-]+\.webp)\b/g)){
  assert.equal(readFileSync('./'+match[1]).toString('ascii',8,12),'WEBP')
 }
}
globalThis.Image=class {}
const surface=artSamples()
surface.maps=[0,1,2,3].map(()=>new Float32Array(65536).fill(1))
surface.sky=new Uint32Array(1536*512).fill(0xffffc088)
const context={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
const render=new SoftwareRenderer({getContext:()=>context})
render.setPixelRatio(1);render.setSize(550,264)
const camera=new T.PerspectiveCamera(54,550/264,.11,420)
const scene=new T.Scene(),tick=buildWorld(scene)
dressScene(scene)
const check=(s)=>{
 render.render(s,camera)
 assert.ok(render.depth.every(x=>x>=0&&Number.isFinite(x)))
 assert.ok(render.depth.some(x=>x>.045))
 assert.ok(new Set(render.pixels).size>400)
 const ref=render.pixels.slice()
 render.render(s,camera)
 assert.deepEqual(render.pixels,ref,'Rendering a cached frame should preserve colours')
}
const hero=makeHero({cls:4,race:1}),cast=attachShadow(hero,.74,height)
scene.add(hero)
for(let i=0;i<8;i++){
 const [x,b]=centres[i],z=b+30,y=height(x,z)
 camera.position.set(x,y+3.3,z+6.8);camera.lookAt(x,y+1.6,z-1.9)
 hero.position.set(x,y,z);hero.rotation.y=Math.PI
 animateModel(hero,1+i,true,0);cast(1+i)
 tick(1+i,camera);check(scene)
}
console.log('8 field views and their cached frames passed')
for(let n=0;n<names.length;n++){
 // Nothing a hero could walk into stands inside the fight, and no room costs more than it may.
 const h=await raiseCourt(n,{hue:'#68c5ff',tier:4,region:n%8});let triangles=0,draws=0;h.group.updateMatrixWorld(true)
 h.group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.name==='heaven')return;draws++;const g=o.geometry,r=g.drawRange,P=g.attributes.position,v=new T.Vector3();triangles+=Math.min(r.count,g.index?.count??P.count)/3
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);assert.ok([v.x,v.y,v.z].every(Number.isFinite));assert.ok(v.y<.35||v.y>4.5||Math.hypot(v.x,v.z)>16.3,names[n]+' blocks the floor at '+v.toArray().map(e=>e.toFixed(1)))}})
 assert.ok(draws<=120&&triangles<=150000,names[n]+' costs '+draws+' draws, '+triangles+' triangles');h.clear()
}
{const stage=new T.Scene(),step=openCourt(stage,8,{hue:'#68c5ff',tier:1,region:0,hero:()=>({x:0,z:9}),detail:()=>1});for(let i=0;i<400&&!stage.children.some(o=>o.name==='court 8');i++)await new Promise(r=>setTimeout(r,5))
 dressScene(stage,false);const monster=makeBeast(3,0,true);stage.add(monster);camera.position.set(0,3.3,15);camera.lookAt(0,1.6,7);step(1,camera);check(stage)}
assert.equal(within({x:0,z:9},0,16),1);assert.ok(within({x:0,z:16},0,40)<.5)
console.log('10 great rooms passed')
for(let cls=0;cls<classes.length;cls++)for(let i=1;i<=8;i++){
 const gear=Object.fromEntries(slots.map(s=>[s,{tier:s==='weapon'?0:i,rarity:s==='weapon'?4:3,level:60}]))
 const unit=makeHero({cls,race:(i+cls)%races.length,gear})
 const draw=attachShadow(unit,.76,()=>0)
 animateModel(unit,i,true,.6);draw(i)
 const extents=new T.Box3().setFromObject(unit,true)
 assert.ok(extents.max.y>1.2&&extents.max.y<5)
 unit.traverse(o=>{
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
}
console.log('72 armour rigs, motion and cast shadow checks passed')

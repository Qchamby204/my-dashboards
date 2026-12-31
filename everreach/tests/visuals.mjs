// Run with node tests/visuals.mjs. Check the actual low-power renderer and
// the shared world geometry without requiring a display or a live save.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {makeHero,animateModel,makeBeast} from '../models.js'
import {slots,classes,races} from '../gear.js'
import {buildWorld,height,centres} from '../world.js'
import {buildArena} from '../arena.js'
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
for(const mode of ['Dungeon','Heroic','Tower','Raid','Battleground']){
 const stage=new T.Scene(),step=buildArena(stage,0,mode,1)
 dressScene(stage,false)
 const monster=makeBeast(3,0,true)
 stage.add(monster);camera.position.set(0,3.3,15);camera.lookAt(0,1.6,7)
 step(1,camera);check(stage)
}
console.log('5 arena environments and their cached frames passed')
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

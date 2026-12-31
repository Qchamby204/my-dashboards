// Frame-pressure policy, combat batch bounds, and an outdoor fly-through.
// Counts measure submitted work. They do not predict an actual phone's FPS.
import {FrameBudget,frameGap,stickPush} from '../performance.js'
import {SpellBatch} from '../spells.js'
import {buildWorld,height,centres} from '../world.js'
import {makeHero,makeBeast} from '../models.js'
import {pose} from '../motion.js'
import {dressScene} from '../paint.js'
import {SoftwareRenderer} from '../software.js'
import * as T from '../three.js'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
// Turning the camera, zooming and tapping an enemy all begin on #view, so no style may let touches fall through it.
for(const f of readdirSync(new URL('..',import.meta.url)).filter(f=>f.endsWith('.css')))for(const [,who,body] of readFileSync(new URL('../'+f,import.meta.url),'utf8').matchAll(/([^{}]*)\{([^{}]*)\}/g))assert(!(/#view(?![\w-])/.test(who)&&/pointer-events:\s*none/.test(body)),f+' stops touches on the view')
const b=new FrameBudget()
for(let k=0;k<100;k++)b.sample(16.6)
assert.equal(b.level,0)
for(let k=0;k<210;k++)b.sample(34)
assert.equal(b.level,3)
assert.equal(b.detail(1),0)
assert.ok(b.resolution(852,393,3,1,false)<1.1)
for(let k=0;k<1600;k++)b.sample(16.6)
assert.equal(b.level,0)
assert.equal(b.detail(2),2)
for(let k=0;k<300;k++)b.sample(33.3)
assert.equal(b.level,3)
// Low power mode holds 30 FPS at every resolution. Return to the sharp picture.
b.reset()
for(let k=0;k<700;k++)b.sample(33.3)
assert.equal(b.level,0);assert.ok(b.held)
// A phone that then falls behind steps down for good.
for(let k=0;k<900;k++)b.sample(b.level<3?44:33.3)
assert.equal(b.level,3);assert.equal(b.held,0)
// Battery saver aims for 30, so 30 is not a reason to blur.
b.target=30;b.reset()
for(let k=0;k<700;k++)b.sample(33.3)
assert.equal(b.level,0);assert.equal(b.held,0)
b.target=60
// 60, 90, 120 and 144 Hz panels all stay above 59 frames a second.
for(const [hz,want] of [[60,60],[90,90],[120,60],[144,72]]){
 let last=0,n=0
 for(let k=1;k<=hz*2;k++){const now=k*1000/hz;if(now-last<frameGap(false))continue;last=now;n++}
 assert.ok(Math.abs(n/2-want)<2,hz+' Hz '+n/2)
}
b.reset()
console.log('Adaptive resolution, sustained recovery and reset passed')

const batch=new SpellBatch(),cam=new T.PerspectiveCamera(54,852/393,.11,420)
const trial=new T.Scene()
cam.position.set(0,3,7);cam.lookAt(0,1,-1)
for(let hue=0;hue<14;hue++){
 batch.reset()
 const cls=hue%9,m=makeHero({cls});trial.add(m)
 const p=m.userData.rig.limbs[0].weapon
 for(let action=0;action<=4;action++){
  batch.event({origin:new T.Vector3(0,1.15,0),target:new T.Vector3(1,1,-5),height:.85,action,weapon:p,support:action>=3,variant:action%2,start:action,land:action+.42,end:action+1,hue,flight:[2,4,5,6,8,9,13].includes(hue)?.2:0,scale:1})
 }
 let peak=0
 for(let i=0;i<=340;i++){
  let time=i/60
  pose(m,time,false,time%1,time|0,0,0,i%2)
  batch.update(trial,cam,time,2,[],time>3?m:null)
  peak=Math.max(peak,batch.total)
  assert.ok(batch.p.subarray(0,batch.total*12).every(Number.isFinite))
  assert.ok(batch.dye.subarray(0,batch.total*16).every(Number.isFinite))
  assert.equal(batch.mesh.geometry.drawRange.count,6*batch.total)
 }
 assert.ok(peak>10);trial.remove(m)
}
batch.reset();assert.equal(batch.events.length,0)
console.log('14 effect palettes at 60 time samples per second passed')
globalThis.Image=class {}
const field=new T.Scene(),start=performance.now(),tick=buildWorld(field)
dressScene(field)
const hero=makeHero({cls:2});field.add(hero)
const others=[]
for(let i=0;i<8;i++){
 const npc=i>4?makeHero({cls:i,simple:true}):makeBeast(i%4,0,i===3)
 others.push(npc);field.add(npc)
}
const frustum=new T.Frustum(),mat=new T.Matrix4()
const context={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
const cpu=new SoftwareRenderer({getContext:()=>context})
cpu.setPixelRatio(1);cpu.setSize(632,298)
console.log('Outdoor scene and nine characters built in',Math.round(performance.now()-start),'ms')
let totals=[]
for(let q=0;q<3;q++){
 let tri=0,calls=0,n=0,peak=0
 for(const [x,z] of centres)for(const bearing of [0,.75,2.1,4,5.1]){
  const f=z+30,h=height(x,f)
  hero.position.set(x,h,f);hero.rotation.y=Math.PI-bearing
  for(let j=0;j<8;j++){
   const X=x+Math.cos(j)*6,Z=f+Math.sin(j)*7
   others[j].position.set(X,height(X,Z),Z)
  }
  cam.position.set(x-Math.sin(bearing)*6.7,h+3.47,f+Math.cos(bearing)*6.7);cam.lookAt(x,h+1.67,f)
  tick(n*.02,cam,q);cam.updateMatrixWorld();field.updateMatrixWorld()
  frustum.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  let count=0
  field.traverseVisible(o=>{
   if(!o.isMesh||o.frustumCulled&&!frustum.intersectsObject(o))return
   count+=Math.min(o.geometry.drawRange.count,o.geometry.index?.count??o.geometry.attributes.position.count)*(o.count||1)/3
   calls++
  })
  peak=Math.max(count,peak);tri+=count;n++
 }
 totals.push(tri)
 console.log(['Low','Balanced','High'][q],Math.round(tri/n),'triangles on average, peak',peak,Math.round(calls/n),'mesh calls')
}
assert.ok(totals[0]<totals[1]&&totals[1]<totals[2])
const runs=[]
for(let i=0;i<16;i++){
 const t=i*.016
 const x=-270,z=120-Math.min(7,i)*.14,y=height(x,z)
 hero.position.set(x,y,z);pose(hero,t,true,t*3,1,0,0)
 cam.position.set(x,y+3.39,z+6.7);cam.lookAt(x,y+1.67,z-1.9)
 const a=performance.now()
 tick(t,cam,0);cpu.render(field,cam)
 runs.push(Math.round(performance.now()-a))
}
console.log('Software fallback 632 × 298, moving then still, render times in ms',runs.join(', '))

// A small slip stands still, a half push is already a full run, and speed never falls as the thumb goes further.
assert.equal(stickPush(.1),0);assert(stickPush(.2)>.3);assert.equal(stickPush(.6),1)
for(let d=0,was=0;d<1.4;d+=.02){assert(stickPush(d)>=was);was=stickPush(d)}
// A phone that can hold 60 only at the second level must not swing back and forth for ever.
{const f=new FrameBudget();let changes=0,late=0;for(let k=0;k<60*240;k++){if(f.sample(f.level?16.6:30)){changes++;if(k>60*120)late++}}
assert(changes>=2&&changes<=9,'the picture changed '+changes+' times');assert(late<=2,late+' late changes')}

// Several simulated days in every region: bounded values, a full cycle, rest.
import assert from 'node:assert/strict'
import {Climate,applyLight,weatherName} from '../weather.js'
import {dayTint,skyMood,lampSpots} from '../light.js'
import {PerspectiveCamera} from '../three.js'
let s=11;const rnd=()=>((s=Math.imul(s,16807)>>>0)/4294967296),cam=new PerspectiveCamera(54,2,.1,400)
for(let zone=0;zone<8;zone++){
 const c=new Climate(rnd),seen=new Set();let dark=9,bright=0,turns=0,last=c.hour
 for(let i=0;i<3*1500*5;i++){
  c.update(.2,zone);applyLight(c,cam,{x:0,y:0,z:0},[[2,3,1,1],[60,3,0,1]])
  assert(c.hour>=0&&c.hour<24);if(c.hour<last)turns++;last=c.hour;seen.add(c.kind)
  for(const [k,v] of Object.entries(c.now))assert(v>=0&&(k==='bolts'||v<=1.001),k)
  const v=(dayTint.x+dayTint.y+dayTint.z)/3;assert(v>.2&&v<1.6,'tint '+v);dark=Math.min(dark,v);bright=Math.max(bright,v)
  assert(lampSpots.every(l=>Number.isFinite(l.x+l.w)&&l.w<=1));assert(skyMood.stars>=0&&skyMood.stars<=1)
 }
 assert(turns>=3&&dark<.6&&bright>.9);assert(seen.size>=3);assert([...seen].every(k=>weatherName[k]))
 c.passUntil(7.2);for(let i=0;i<60;i++)c.update(.1,zone);assert(Math.abs(c.hour-7.2)<.3,'rest ended at '+c.hour)
}
applyLight(null);assert.equal(dayTint.x,1)
console.log('Three days of weather in eight regions passed')

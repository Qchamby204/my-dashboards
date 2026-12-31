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
// Specks follow the hour and the weather. Rain that clears by day leaves a rainbow for a while.
{
 const T=await import('../three.js'),{Motes,specks}=await import('../motes.js'),scene=new T.Scene(),m=new Motes(scene),camera={position:new T.Vector3()},hero=new T.Vector3()
 const c={now:{rain:0,snow:0,ash:0,dust:0,wind:.2,cover:0},night:0,light:1};let t=0;const run=(s,zone=0)=>{for(let k=0;k<s*20;k++){t+=.05;m.update(.05,t,c,camera,hero,zone,2)}}
 assert.equal(specks.length,8);run(6);assert(m.mesh.visible&&!m.bow.visible);const day=m.u.hue.value.getHex();c.night=1;c.light=0;run(8);assert(m.mesh.visible&&m.u.hue.value.getHex()!==day,'the day specks stay out at night')
 c.night=0;c.light=1;c.now.rain=.8;run(8);assert(!m.mesh.visible&&!m.bow.visible,'specks fly in the rain');c.now.rain=0;run(12);assert(m.bow.visible,'no rainbow after rain');run(90);assert(!m.bow.visible,'the rainbow never fades')
 c.now.rain=.8;run(4);c.now.rain=0;c.light=0;c.night=1;run(12);assert(!m.bow.visible,'a rainbow at night');c.light=1;c.night=0;run(5,3);assert(!m.bow.visible,'a rainbow followed the hero')
}

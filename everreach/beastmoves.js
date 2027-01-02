// How ordinary enemies fight. Each beast has one signature move, painted on the
// ground before it lands, and each land has a second creature that shoots, heals
// or shields. The moves run on the same stage as the keepers' (keeperfights.js).
//   beastFight(e,g)   the script for one enemy, or null when it has no move
//   lingering(g)      call every frame: death bursts and shields
import * as T from './three.js'
import {keeperFight,paint,inside,at,aim,charge,under,dot,wedge,lane} from './keeperfights.js'
const {sin,cos,atan2,hypot}=Math
const red=0xff4a28,gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const dash=(warn,force,len,w)=>at(0,warn,force,(e,p)=>[lane(e.x,e.z,aim(e,p),len,w)],{dash:true})
// n: name, say: what to do, reach: how near the hero must be, first and rest: seconds
// before and between uses, wind: how long it stands open afterwards.
const move=(n,say,o,beats)=>({hue:10,color:red,reach:9,first:2.2,rest:6,...o,moves:[{n,say,pose:'brace',wind:o.wind,beats}]})
const moves={
 Briarwolf:move('Lunge','Step aside',{circle:1.1,first:1.6,rest:5,wind:1.1},()=>[dash(.85,1.3,7,.85)]),
 Thornboar:move('Charge','Step out of its path',{reach:10,rest:6.5,wind:1.7},()=>[dash(1.1,1.7,10.5,1.1)]),
 Iceclaw:move('Frost spit','Leave the mark',{hue:9,rest:5.5},()=>[under(0,1,1.9,1.1,{linger:2.6})]),
 Shardling:move('Stone fist','Step back',{reach:4.4,wind:1.2},()=>[at(0,1.1,1.5,e=>[dot(e.x,e.z,3.4)])]),
 Goldmane:move('Pounce','Leave the mark',{hue:8,circle:.8,wind:1.2},()=>[at(0,1,1.5,(e,p)=>[dot(p.x,p.z,2.3)],{dash:true})]),
 Vinefang:move('Venom spray','Move to its side',{hue:7,reach:6,wind:1},()=>[at(0,1.05,1.4,(e,p)=>[wedge(e.x,e.z,aim(e,p),.55,6.5)])]),
 Coalhide:move('Burning rush','Step aside, then stay off the fire',{rest:7,wind:1.5},()=>[at(0,1.1,1.6,(e,p)=>[lane(e.x,e.z,aim(e,p),9,1,{linger:2.8})],{dash:true})]),
 Sunscale:move('Sunflare','Stand between the beams',{hue:8,rest:6.5,wind:1.2},()=>[at(0,1.15,1.6,(e,p)=>[-.5,0,.5].map(q=>lane(e.x,e.z,aim(e,p)+q,11,.6)))]),
 // The second creature of each land.
 Bramblekin:move('Thorn volley','Leave the mark',{hue:7,shoots:8.5,reach:11,rest:5},()=>[0,.5].map(q=>under(q,1,1.5,1))),
 Kilnling:move('Ember burst','Step back',{reach:4,rest:8,chant:'heal'},()=>[at(0,1.1,1.2,e=>[dot(e.x,e.z,3)])]),
 Rimeward:move('Shield slam','Move to its side',{hue:9,reach:4.6,rest:7,wind:1.3,chant:'shield'},()=>[at(0,1.15,1.4,(e,p)=>[wedge(e.x,e.z,aim(e,p),.7,5)])]),
 Gloamcaller:move('Falling star','Step aside',{hue:4,shoots:9,reach:12,rest:5},()=>[at(0,1.05,1.4,(e,p)=>[lane(e.x,e.z,aim(e,p),12,.7)])]),
 Gildback:move('Rolling guard','Step out of its path',{hue:8,rest:8,wind:1.4,chant:'shield'},()=>[dash(1.1,1.3,8,1)]),
 Sporeling:move('Spore cloud','Leave the cloud',{hue:7,rest:7.5,chant:'heal'},()=>[under(0,1.1,2.1,.8,{linger:3})]),
 Cinderling:move('Hot coals','Stay off the coals',{shoots:8.5,reach:11,rest:5.5},()=>[0,.6].map(q=>under(q,1.05,1.5,1,{linger:2.4}))),
 Halowarden:move('Dawn ring','Step back',{hue:8,reach:4.6,rest:7.5,wind:1.3,chant:'shield'},()=>[at(0,1.15,1.4,e=>[dot(e.x,e.z,3.7)])]),
 // The great rare beasts.
 drake:move('Wingbeat','Move to its side',{reach:8,rest:6,wind:1.6},()=>[at(0,1.3,1.8,(e,p)=>[wedge(e.x,e.z,aim(e,p),.7,8.5)])])
}
// Anything without a move of its own fights like the beast it is shaped like.
const shaped=['Briarwolf','Thornboar','Iceclaw','Shardling','drake']
export const styleOf=e=>e.calm||e.boss||e.elite||e.rival||e.ally||e.kind==null?null:moves[e.as||e.name]||moves[shaped[e.kind]]
export const styles=moves
const chants={
 heal:{n:'Mending',say:'Hit it to stop the healing',color:0x54f29a,length:2.2,every:8},
 shield:{n:'Guarding',say:'Hit it to stop the shield',color:0x63c8ff,length:1.8,every:9}
}
export const wallFor=6,wallShare=.5,mendShare=.24
// A warning in words helps the first two times. After that the ground says it.
const told=new Map(),tell=n=>{const k=told.get(n)||0;told.set(n,k+1);return k<2}
// How many of a crowd may use a move at once.
const crowd=(e,g)=>g.foes().filter(o=>o!==e&&o.minor&&o.zone&&!o.chant&&gap(o,e)<16).length
export function beastFight(e,g){
 const style=styleOf(e);if(!style)return null
 e.minor=true;if(style.shoots)e.shoots=style.shoots
 let circling=0,side=1,chant=null,chantAt=0
 // It aims at whoever it is fighting. The ground hurts everyone who stands on it.
 const host=Object.create(g,{p:{get:()=>e.foe||g.p},hero:{get:()=>g.p}})
 const own={...style,tell:m=>tell(m.n),ready(){
  if(crowd(e,g)>=(e.level<20?1:2))return false
  if(!style.circle||circling<0){circling=0;return true}
  if(!circling){circling=g.t+style.circle;side=g.random()<.5?-1:1}
  return false
 }}
 const stage=keeperFight(e,host,0,own)
 const hush=()=>{if(e.zone&&chant)g.remove(e.zone);if(chant)e.zone=e.cast=null;chant=null;e.chant=false;e.warn=null;if(e.m)e.m.userData.stance=null}
 const mates=()=>g.foes().filter(o=>o!==e&&o.active&&!o.boss&&!o.elite&&gap(o,e)<12)
 const inNeed=()=>style.chant==='heal'?mates().filter(o=>o.hp<o.max*.75):mates().filter(o=>!(o.wall>g.t))
 function sing(){
  const {t}=g,k=chants[style.chant]
  if(chant){
   if(!e.zone||e.afraid>t||g.over()){hush();chantAt=t+k.every;return}
   if(chant.hp-e.hp>=e.max*.12){hush();chantAt=t+k.every*.7;g.float('Stopped','#ffe9a0',e);e.next=t+.9;return}
   if(t<chant.until)return false
   hush();chantAt=t+k.every
   for(const o of inNeed()){if(style.chant==='heal'){const n=Math.round(Math.min(o.max-o.hp,o.max*mendShare));o.hp+=n;g.float('+'+n,'#83ff9e',o)}else shield(o,g);g.glow(o,k.color)}
   return
  }
  chantAt||=t+3
  if(t<chantAt||e.zone||e.winded>t||e.afraid>t||!inNeed().length)return
  e.zone=g.circle(e,1.7,k.color);e.pattern=1;e.chant=true
  e.warn=tell(k.n)?k.n+' · '+k.say:'';chant={until:t+k.length,hp:e.hp}
  e.cast={n:k.n,say:k.say,from:t,to:chant.until}
  if(e.m)e.m.userData.stance={kind:'roar',start:t,length:k.length};g.windup(e,2,k.length)
  return false
 }
 const script=(self,dt)=>{
  if(!e.active){if(chant)hush();chantAt=circling=0;return stage(self,dt)}
  if(style.chant){const s=sing();if(s!==undefined)return s}
  const s=stage(self,dt)
  if(s!==undefined){circling=0;return s}
  if(!circling||circling<0||e.afraid>g.t)return
  const q=e.foe||g.p,d=gap(e,q)||1
  if(g.t>=circling||d>style.reach){circling=d>style.reach?0:-1;return false}
  // Prowl round the hero, easing out to a lunge's length.
  const u=(e.x-q.x)/d,v=(e.z-q.z)/d,out=Math.max(-1,Math.min(1,(4.6-d)*1.2))
  g.move(e,(u*out*3+v*side*4)*dt,(v*out*3-u*side*4)*dt)
  if(e.m)e.m.rotation.y=atan2(q.x-e.x,q.z-e.z)+side*-.5
  return true
 }
 script.beats=stage.beats;script.since=stage.since;script.pools=stage.pools
 if(shaped[e.kind]==='Shardling'&&!style.chant&&!style.shoots)e.last=()=>burst(e,g)
 return script
}
// What outlives the beast that made it.
let bursts=[],walls=[]
export function lull(){bursts=[];walls=[]}
function burst(e,g){
 const s=dot(e.x,e.z,2.8),m=paint(s,0xb25cff,g.ground);g.scene.add(m)
 bursts.push({s,m,e,start:g.t,warn:1.1});if(tell('burst'))g.announce(e.name,'It bursts when it falls. Step back.',1800)
}
function shield(e,g){
 e.wall=g.t+wallFor
 if(!e.m||walls.some(w=>w.e===e&&w.body===e.m))return
 const m=new T.Mesh(dome??=new T.SphereGeometry(1,14,10),new T.MeshBasicMaterial({color:0x63c8ff,transparent:true,opacity:.2,depthWrite:false}))
 m.scale.setScalar(1.25);m.position.y=.8;m.userData.noShadow=true;e.m.add(m);walls.push({e,m,body:e.m})
}
let dome
export function lingering(g){
 const {t}=g
 if(bursts.length){
  const due=bursts;bursts=[]
  for(const b of due){
   const q=(t-b.start)/b.warn
   if(q<1){b.m.fill(q);bursts.push(b);continue}
   g.remove(b.m);g.burst(b.s.x,b.s.z,1.1,9);g.shake(b.s,.15)
   if(inside(b.s,g.p.x,g.p.z)){if(g.evading())g.float('Dodged','#9df0ff');else g.damage(b.e,b.e.dmg*1.3,true);if(g.over()){for(const o of due)g.remove(o.m);bursts=[];return}}
  }
 }
 if(walls.length)walls=walls.filter(w=>{if(w.e.wall>t&&w.e.m===w.body)return true;w.m.parent?.remove(w.m);w.m.material.dispose();return false})
}

// The Long Night: twenty-four waves, alone, in the Ashen Rift. The light goes as you fight, and the last enemy
// comes in near darkness. Winning gives a cloak nothing else in the realm gives. Every wave is saved, so a
// phone call never ends a run. main.js lends the running game as `g`.
//   p.night = {at, hard, best, wins, dark, falls}
//   at: the next wave, 0..23. hard: the longest night is under way. wins and dark: how often each was won.
import * as T from './three.js'
import {beasts,kinds,seconds,secondKinds,keepers,rare} from './lore.js'
import {champions} from './raid.js'
const {sin,cos,PI,min,max,floor,hypot}=Math
export const nightLevel=45,total=24,fires=[0,8,16]
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
export const nightOf=p=>p.night=dict(p.night)
const whole=(n,a,b)=>Number.isFinite(n)?min(b,max(a,floor(n))):a
export function mendNight(h){
 if(h.night==null)return
 const q=dict(h.night);h.night={at:whole(q.at,0,total-1),hard:q.hard?1:0,best:whole(q.best,0,total),wins:whole(q.wins,0,1e5),dark:whole(q.dark,0,1e5),falls:whole(q.falls,0,1e5)}
}
// The last fire at or before a wave. The longest night has only the first.
export const fireAt=(n,hard)=>hard?0:fires.filter(f=>f<=n).at(-1)
export const gloom=n=>min(1,max(0,n/(total-1)))
const ring=(n,r,turn=0)=>Array.from({length:n},(_,k)=>({x:sin(k*2*PI/n+turn)*r,z:cos(k*2*PI/n+turn)*r}))
// Who comes in each wave. x and z are steps from where the wave gathers.
export function nightWave(n){
 const i=n%8,kin={i,kind:kinds[i],name:beasts[i]},other={i,kind:secondKinds[i],name:seconds[i]},grow=1+n*.018
 if(n===3)return {title:rare[3],sub:'Something has smelled the fire',foes:[{i:3,kind:4,name:rare[3],elite:true,x:0,z:0,factor:3,force:1}]}
 if(n===7)return {title:champions[4].name,sub:'The dark sent somebody clever',foes:[{i:4,boss:true,duel:champions[4],name:champions[4].name,x:0,z:0,factor:4.6,force:.95}]}
 if(n===11)return {title:rare[6],sub:'And it brought friends',foes:[{i:6,kind:4,name:rare[6],elite:true,x:0,z:0,factor:3.2,force:1.05},...ring(3,3,.5).map(o=>({...o,i:6,kind:secondKinds[6],name:seconds[6],factor:.75,force:.44}))]}
 if(n===15)return {title:keepers[6],sub:'It was never really gone',foes:[{i:6,boss:true,kind:4,name:keepers[6],x:0,z:0,factor:7.5,force:1.15}]}
 if(n===19)return {title:champions[6].name+' and '+champions[2].name,sub:'They have put aside their differences',foes:[champions[6],champions[2]].map((c,k)=>({i:6,boss:true,duel:c,name:c.name,x:k?3.4:-3.4,z:0,factor:3.4,force:.85}))}
 if(n===23)return {title:'What the Night Kept',sub:'It was behind the fire the whole time',foes:[{i:6,grand:true,self:1,shade:1,bg:true,rival:true,name:'What the Night Kept',x:0,z:0,factor:13,force:1.25}]}
 const size=min(6,3+floor(n/6)),foes=ring(size-1,2.8,n).map((o,k)=>({...o,...k%3===1||k===size-2?other:kin,factor:.72*grow,force:.4*grow,mates:'night'+n}))
 return {title:n?'Wave '+(n+1):'The Long Night',sub:n?'':'Keep the dark off until morning',foes:[{...kin,x:0,z:0,leader:true,factor:1.2*grow,force:.62*grow,mates:'night'+n},...foes]}
}
export const capeIds=['ember','ash']
export const nightCapes=p=>[...(p.night?.wins?['ember']:[]),...(p.night?.dark?['ash']:[])]
export const canDark=p=>p.level===60&&!!p.night?.wins
// Falling goes back to the last fire. Returns the wave the next try starts at.
export function nightFall(p){const q=nightOf(p);q.falls=(q.falls||0)+1;q.at=fireAt(q.at||0,q.hard);return q.at}
export function nightWon(p){
 const q=nightOf(p),hard=!!q.hard,k=hard?'dark':'wins',first=!q[k]
 q[k]=(q[k]||0)+1;q.at=0;q.hard=0;q.best=total
 const gold=(hard?1600:900)+(first?1500:0),marks=p.level===60?(hard?10:6):0
 p.gold+=gold;return {hard,first,gold,marks,cape:hard?'ash':'ember'}
}
export function nightCard(p,btn,names){
 const q=dict(p.night),n=q.at||0,hard=!!q.hard
 if(p.level<nightLevel)return '<div class="tile nightCard"><span class="eyebrow">Opens at level '+nightLevel+'</span><b>The Long Night</b><p>Twenty-four waves alone in the dark, for a cloak nothing else gives.</p></div>'
 const state=n?'You are at wave '+(n+1)+' of '+total+'.':q.wins?'You have seen the morning '+q.wins+(q.wins>1?' times.':' time.'):q.best?'Your best so far is wave '+q.best+'.':'Nobody has seen the morning yet.'
 return '<div class="tile nightCard"><span class="eyebrow">Alone · '+total+' waves</span><b>'+(hard?'The Longest Night':'The Long Night')+'</b><p>Keep a fire alive in the Ashen Rift until morning. It gets darker as you go. '+(hard?'There is only one fire, so a fall starts the night again.':'Fires burn at waves 1, 9 and 17, and a fall takes you back to the last one.')+' You can leave after any wave and come back to it.</p><p>'+state+' The prize is the '+names[hard?'ash':'ember']+'.</p><div class="row">'+btn('night-go',n?'Carry on from wave '+(n+1):'Light the fire','btn')+(n?btn('night-new','Start again'):'')+(!n&&canDark(p)?btn('night-dark','The Longest Night'):'')+'</div></div>'
}
const glowMap=()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');if(!x)return null;const f=x.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.3,'#ffb45ab0');f.addColorStop(1,'#ff5a1000');x.fillStyle=f;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
// Turns an already built court into night. Lights, fog and everything painted bright go down together,
// and a lantern stays with the hero.
export class NightSky{
 constructor(scene,plain){
  this.scene=scene;this.level=0;this.night={value:0};this.lantern={value:new T.Vector3()};this.seen=new WeakSet();this.cold=new T.Color('#05050b');this.base={fog:scene.fog?.color.clone(),back:scene.background?.clone?.()}
  this.lamp=new T.PointLight(0xffb060,0,15,1.5);this.lamp.position.set(0,2.6,0);scene.add(this.lamp);this.dim=[]
  if(plain||typeof document==='undefined')return
  const n=90,at=new Float32Array(n*3);this.sparks=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:.16,map:glowMap(),color:'#ff9a3c',transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
  this.seeds=Array.from({length:n},()=>[Math.random()*2*PI,2+Math.random()*15,Math.random()*7,.3+Math.random()*.9]);this.sparks.geometry.setAttribute('position',new T.BufferAttribute(at,3));this.sparks.frustumCulled=false;this.sparks.userData.shadow=true;scene.add(this.sparks)
 }
 // The court arrives a moment after the scene, so anything new is taken in once. Its stone is painted with its
 // own light, so each surface learns to go dark everywhere except around the lantern.
 gather(){
  for(const o of this.scene.children)if(o.isLight&&o!==this.lamp&&!this.seen.has(o)){this.seen.add(o);this.dim.push({o,v:o.intensity,least:.1})}
  const court=this.scene.children.find(o=>o.name?.startsWith?.('court'));if(!court)return
  court.traverse(o=>{
   if(this.seen.has(o))return;this.seen.add(o)
   if(o.isLight)this.dim.push({o,v:o.intensity,least:.25})
   else for(const m of [o.material].flat())if(m&&!this.seen.has(m)){this.seen.add(m);this.shroud(m,!!m.transparent)}
  })
 }
 shroud(m,keep){
  const {night,lantern}=this,least=keep?'.3':'.07'
  if(m.isShaderMaterial){
   m.uniforms.nightfall=night;m.fragmentShader='uniform float nightfall;\n'+m.fragmentShader.replace(/\}\s*$/,'\n gl_FragColor.rgb*=mix(1.,'+least+',nightfall);}');m.needsUpdate=true;return
  }
  const was=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m)
  m.onBeforeCompile=(s,r)=>{
   was?.call(m,s,r);s.uniforms.nightfall=night;s.uniforms.lantern=lantern
   s.vertexShader='varying vec3 nightAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n {vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n q=instanceMatrix*q;\n#endif\n nightAt=(modelMatrix*q).xyz;}')
   s.fragmentShader='uniform float nightfall;uniform vec3 lantern;varying vec3 nightAt;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=mix(vec3(1.),mix(vec3('+least+'),vec3(1.,.8,.56),smoothstep(11.,1.5,distance(nightAt,lantern))),nightfall);\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey=()=>(key?.()||'')+'night'+least;m.needsUpdate=true
 }
 tick(t,dt,hero,to){
  this.gather();this.level+=(to-this.level)*(1-Math.exp(-dt*.8));const q=this.level,left=1-q
  this.night.value=q;this.lantern.value.set(hero.x,1,hero.z)
  for(const d of this.dim)d.o.intensity=d.v*(d.least+(1-d.least)*left)
  if(this.base.fog){this.scene.fog.color.copy(this.base.fog).lerp(this.cold,.35+.63*q);this.scene.fog.density=.008+.03*q*q}
  if(this.base.back)this.scene.background.copy(this.base.back).lerp(this.cold,.35+.63*q)
  this.lamp.position.set(hero.x,2.7,hero.z);this.lamp.intensity=(6+30*q)*(.93+.07*sin(t*11)*sin(t*5.3))
  if(this.sparks){const a=this.sparks.geometry.attributes.position;this.seeds.forEach(({0:w,1:r,2:y,3:v},k)=>{a.setXYZ(k,sin(w+t*.05*v)*r,(y+t*v)%7,cos(w+t*.05*v)*r)});a.needsUpdate=true}
 }
}
export function nightRun(g){
 const {p,run}=g,q=nightOf(p),hard=!!q.hard;q.at=whole(q.at,0,total-1);run.wave=q.at;run.total=total;run.omen=0
 let dawn=false
 const tier=1+(p.maxTier>1&&p.level===60?p.maxTier-1:0)*.175,tough=tier*(hard?1.5:1),hit=(1+(tier-1)*.9)*(hard?1.35:1)
 return {position:()=>undefined,focus:()=>null,warning:()=>'',
  hard,get dark(){return dawn?0:.12+.88*gloom(run.wave)},
  spawn(){
   const n=run.wave,w=nightWave(n),d=hypot(p.x,p.z),c=n===q.at&&!this.met||d<2?{x:0,z:-7}:{x:-p.x/d*8,z:-p.z/d*8};this.met=true
   if(fires.includes(n)&&n&&!hard){g.heal(g.max());g.announce('The fire holds','A fall brings you back here now.',3000)}
   for(const f of w.foes){const look=f.duel?.cls!=null?f.duel:null,x=c.x+f.x,z=c.z+f.z,r=max(1,hypot(x,z)/15.5);const e=g.unit({...f,...look&&{cls:look.cls,race:look.race,build:()=>g.hunter({cls:look.cls,race:look.race,she:look.she,name:look.name,tier:5})},...f.self&&{kind:null,cls:p.cls,race:p.race,she:p.she},x:x/r,z:z/r,enemy:true,level:p.level,factor:f.factor*tough,force:f.force*hit});e.grip=1;e.active=true}
   run.between=0;g.update()
   if(!(fires.includes(n)&&n&&!hard))g.announce(w.title,w.sub||(n+1)+' of '+total,2400)
  },
  // A wave is down: saved at once, with a breath before the next.
  checkpoint(){const n=run.wave;q.best=max(q.best||0,n);if(n<total){q.at=n;g.heal(g.max()*.14)}else{dawn=true;q.at=total-1}g.save()},
  objective(){const n=min(run.wave+1,total),next=hard?0:fires.find(f=>f>=run.wave+1);return [hard?'The Longest Night':'The Long Night',run.between?run.wave>=total?'Morning':'Quiet, for a moment':'Wave '+n+' of '+total+(next?' · Next fire at '+(next+1):''),null]}
 }
}

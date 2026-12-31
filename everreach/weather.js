// The hour, the sky and the weather. Climate holds the numbers. Showers draws
// what falls. Both feed one daylight tint in light.js, shared by every surface.
import * as T from './three.js'
import {dayTint,skyMood,lampSpots,nightGlow} from './light.js'
import {height} from './world.js'
const {sin,cos,min,max,floor,round,random,PI}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
// [hour, surface tint, sky tint]. The noon row leaves the painted world as it is.
const hours=[
 [0,[.24,.33,.62],[.075,.11,.27]],[4.6,[.26,.34,.62],[.09,.12,.28]],[5.8,[.70,.60,.76],[.62,.42,.50]],[7,[1,.87,.80],[1.02,.86,.78]],[8.6,[1,1,1],[1,1,1]],
 [16.6,[1,1,1],[1,1,1]],[18.3,[1.07,.90,.70],[1.12,.84,.60]],[19.5,[.85,.60,.62],[.86,.44,.42]],[20.7,[.34,.38,.64],[.17,.17,.36]],[24,[.24,.33,.62],[.075,.11,.27]]]
const kinds={
 clear:{wind:.22},breeze:{wind:.62,cover:.1},rain:{wind:.42,cover:.72,rain:.62},storm:{wind:.92,cover:.95,rain:1,fog:.25,bolts:9},mist:{wind:.08,cover:.42,fog:1},
 snow:{wind:.3,cover:.45,snow:.55},blizzard:{wind:1,cover:.85,snow:1,fog:.85},ash:{wind:.34,cover:.5,ash:.8},firestorm:{wind:.8,cover:.8,ash:1,fog:.3,bolts:6},dust:{wind:1,cover:.4,dust:1,fog:.7}
}
export const weatherName={clear:'Clear',breeze:'Breezy',rain:'Rain',storm:'Thunderstorm',mist:'Mist',snow:'Snow',blizzard:'Blizzard',ash:'Ashfall',firestorm:'Dry lightning',dust:'Dust storm'}
// Chances per region, in map order.
const seasons=[
 {clear:5,breeze:3,rain:2,mist:1},{clear:3,breeze:4,rain:2,mist:2,storm:1},{snow:5,clear:3,blizzard:2},{clear:5,mist:3,storm:1},
 {clear:4,breeze:3,dust:2,storm:1},{rain:4,mist:3,clear:3,storm:2},{ash:5,firestorm:2,clear:2},{clear:5,breeze:3,rain:1,mist:1}]
const blank={wind:.22,cover:0,rain:0,snow:0,ash:0,dust:0,fog:0,bolts:0}
export class Climate{
 constructor(rnd=random){this.random=rnd;this.reset()}
 reset(hour=8.5){
  this.hour=hour;this.now={...blank};this.local=[];this.zone=-1;this.kind='clear';this.age=0;this.flash=0;this.bolt=20;this.skip=0
 }
 pick(zone){
  const table=Object.entries(seasons[zone]);let n=this.random()*table.reduce((s,[,w])=>s+w,0)
  for(const [name,w] of table){n-=w;if(n<=0)return name}
  return 'clear'
 }
 get light(){return clamp(this.hour<12?(this.hour-4.8)/2.2:(21-this.hour)/2.4)}
 get night(){return 1-this.light}
 // Resting moves the clock on. The sky still travels through the hours between.
 passUntil(hour){this.skip=(hour-this.hour+24)%24}
 update(dt,zone,settled=true){
  // One minute is one hour by day. Nights pass a little faster.
  const pace=this.night>.6?1/42:1/60,turn=this.skip>0?min(this.skip,dt*4.5):0
  this.skip-=turn;this.hour=(this.hour+dt*pace+turn)%24;this.age+=dt
  for(let i=0;i<8;i++){
   const w=this.local[i]??={kind:i?this.pick(i):'clear',left:i?90+this.random()*200:300}
   w.left-=dt+turn*40
   if(w.left<=0){const next=this.pick(i);w.kind=next===w.kind?'clear':next;w.left=150+this.random()*210}
  }
  const quick=zone!==this.zone&&settled===false;this.zone=zone;this.kind=this.local[zone].kind
  const goal=kinds[this.kind],rate=quick?1:1-Math.exp(-dt*(turn?1.6:.16))
  for(const k in blank)this.now[k]=mix(this.now[k],goal[k]??0,rate)
  this.flash=max(0,this.flash-dt*3.4)
  if(goal.bolts&&this.now.cover>.5&&(this.bolt-=dt)<=0){this.flash=.55+this.random()*.45;this.bolt=60/goal.bolts*(.5+this.random())}
  return this
 }
 force(kind,zone=this.zone){this.local[zone]={kind,left:400}}
 // What the sound and the townsfolk want to know.
 get report(){const {rain,snow,wind,cover}=this.now;return {hour:this.hour,light:this.light,rain,snow,wind,cover,flash:this.flash,kind:this.kind}}
 tint(){
  let i=1;while(hours[i][0]<this.hour)i++
  const [a,A,S]=hours[i-1],[b,B,R]=hours[i],u=ease(clamp((this.hour-a)/(b-a)))
  return [A.map((v,k)=>mix(v,B[k],u)),S.map((v,k)=>mix(v,R[k],u))]
 }
}
const smokey=[.80,.86,.95],lamps=[],spot=new T.Vector3(),hearth=[1,.62,.27]
// Push the climate into the shared shading values. Pass null for indoor scenes
// and menus, which keep their own light.
export function applyLight(climate,camera,hero,lights,calm=false){
 if(!climate){dayTint.set(1,1,1);skyMood.tint.set(1,1,1);skyMood.stars=skyMood.cover=skyMood.aurora=skyMood.meteors=skyMood.flash=skyMood.fog=0;nightGlow.value=0;return}
 const [surface,sky]=climate.tint(),{cover,fog,dust,ash}=climate.now,flash=calm?climate.flash*.12:climate.flash,night=climate.night
 const dim=k=>mix(1,smokey[k]*.86,cover)*mix(1,[1.06,.88,.66][k],dust*.8)*mix(1,[1.02,.88,.84][k],ash*.6)
 dayTint.set(...surface.map((v,k)=>v*dim(k)+flash*.5))
 skyMood.tint.set(...sky.map((v,k)=>v*mix(1,smokey[k]*.68,cover)+flash*.16))
 skyMood.cover=cover*.82;skyMood.stars=ease(clamp(night*1.4-.4))*(1-cover);skyMood.flash=flash;skyMood.fog=fog
 skyMood.aurora=climate.zone===2?skyMood.stars:0;skyMood.meteors=climate.zone===3?skyMood.stars:skyMood.stars*.2
 const glow=clamp(night*1.25+cover*.22);nightGlow.value=glow
 lampSpots.forEach(v=>v.w=0)
 if(glow<.02||!camera)return
 camera.updateMatrixWorld()
 // The hero carries a faint light, so the ground ahead stays readable.
 spot.set(hero.x,hero.y+2.3,hero.z).applyMatrix4(camera.matrixWorldInverse);lampSpots[0].set(spot.x,spot.y,spot.z,.34*glow)
 lamps.length=0
 for(const l of lights||[]){const d=(l[0]-hero.x)**2+(l[2]-hero.z)**2;if(d<1100)lamps.push([d,l])}
 lamps.sort((a,b)=>a[0]-b[0])
 for(let i=0;i<min(4,lamps.length);i++){
  const [d,l]=lamps[i];spot.set(l[0],l[1],l[2]).applyMatrix4(camera.matrixWorldInverse)
  // Fade with distance so a lamp never switches on or off in view.
  lampSpots[i+1].set(spot.x,spot.y,spot.z,(l[3]??1)*.95*glow*(1-ease(clamp((Math.sqrt(d)-15)/17))))
 }
}
export const lampColour=hearth
const COUNT=1100,BOX=[20,12,20]
export class Showers{
 constructor(scene){
  const g=new T.BufferGeometry(),seed=new Float32Array(COUNT*12),corner=new Float32Array(COUNT*8),index=new Uint16Array(COUNT*6)
  let s=9127;const rnd=()=>((s=Math.imul(s,16807)>>>0)/4294967296)
  for(let i=0;i<COUNT;i++){
   const p=[rnd(),rnd(),rnd()]
   for(let k=0;k<4;k++){seed.set(p,(i*4+k)*3);corner.set([k&1?1:-1,k&2?1:-1],(i*4+k)*2)}
   index.set([0,1,2,2,1,3].map(n=>n+i*4),i*6)
  }
  g.setAttribute('position',new T.BufferAttribute(seed,3));g.setAttribute('corner',new T.BufferAttribute(corner,2));g.setIndex(new T.BufferAttribute(index,1))
  this.offset=new T.Vector3()
  this.u={offset:{value:this.offset},box:{value:new T.Vector3(...BOX)},eye:{value:new T.Vector3()},fall:{value:new T.Vector3(0,-1,0)},size:{value:new T.Vector2(.01,.4)},hue:{value:new T.Color()},alpha:{value:0},soft:{value:0},clock:{value:0}}
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`
   attribute vec2 corner;uniform vec3 offset,box,eye,fall;uniform vec2 size;uniform float soft,clock;varying vec2 at;varying float fade;
   void main(){
    vec3 p=fract(position+offset/box-eye/box)*box-box*.5;
    // Flakes drift from side to side. Drops fall straight.
    p.xz+=soft*.55*vec2(sin(clock*1.3+position.x*40.),cos(clock*1.1+position.z*40.));
    float d=length(p);fade=smoothstep(.9,3.4,d)*(1.-smoothstep(8.,10.,length(p.xz)));
    vec4 v=viewMatrix*vec4(p+eye,1.);
    vec2 along=normalize((viewMatrix*vec4(fall,0.)).xy+vec2(.0001,0.)),side=vec2(-along.y,along.x);
    v.xy+=side*corner.x*size.x+along*corner.y*size.y;at=corner;gl_Position=projectionMatrix*v;
   }`,fragmentShader:`
   uniform vec3 hue;uniform float alpha,soft;varying vec2 at;varying float fade;
   void main(){
    float a=soft>.5?1.-smoothstep(.2,1.,dot(at,at)):(1.-abs(at.x))*(1.-at.y*at.y);
    gl_FragColor=vec4(hue,a*alpha*fade);
    #include <colorspace_fragment>
   }`}))
  this.mesh.frustumCulled=false;this.mesh.visible=false;this.mesh.renderOrder=6;scene.add(this.mesh)
  // Rain meets the ground as short rings near the hero.
  this.rings=new T.InstancedMesh(new T.RingGeometry(.72,1,14).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xd8ecf8,transparent:true,opacity:.34,depthWrite:false}),44)
  this.rings.frustumCulled=false;this.rings.visible=false;scene.add(this.rings);this.drops=Array.from({length:44},(_,i)=>({born:-i*.013,x:0,z:0,y:-9}))
  this.m=new T.Matrix4()
 }
 update(dt,t,climate,camera,hero,level){
  const {rain,snow,ash,dust,wind}=climate.now
  const [kind,amount]=[['rain',rain],['snow',snow],['ash',ash],['dust',dust]].reduce((a,b)=>b[1]>a[1]?b:a)
  this.mesh.visible=amount>.03
  this.rings.visible=kind==='rain'&&rain>.15&&level>0
  if(!this.mesh.visible)return
  const look={rain:[[.021,.62],[.80,.90,1],.6,0,[wind*4.2,-17,wind*1.5]],snow:[[.062,.062],[.95,.98,1],.92,1,[.4+wind*5.5,-1.5-wind*1.9,wind*2]],
   ash:[[.056,.044],[.66,.55,.52],.7,1,[.3+wind*2.2,-.9,wind]],dust:[[.02,.62],[.88,.68,.42],.26,0,[15,-.7,4]]}[kind]
  const [size,hue,alpha,soft,v]=look,bright=max(.42,(dayTint.x+dayTint.y+dayTint.z)/3)
  this.offset.x=(this.offset.x+v[0]*dt)%(BOX[0]*64);this.offset.y=(this.offset.y+v[1]*dt)%(BOX[1]*64);this.offset.z=(this.offset.z+v[2]*dt)%(BOX[2]*64)
  this.u.eye.value.copy(camera.position);this.u.fall.value.set(...v).normalize();this.u.size.value.set(...size);this.u.hue.value.setRGB(...hue.map(c=>c*bright));this.u.alpha.value=alpha;this.u.soft.value=soft;this.u.clock.value=t
  this.mesh.geometry.setDrawRange(0,6*round(COUNT*min(1,amount*1.05)*[.6,.8,1][level]))
  if(!this.rings.visible)return
  for(let i=0;i<this.drops.length;i++){
   const d=this.drops[i];let age=t-d.born
   if(age>.42||age<0){const a=random()*6.283,r=1+random()**.6*11;d.x=hero.x+cos(a)*r;d.z=hero.z+sin(a)*r;d.y=height(d.x,d.z)+.045;d.born=t-(age>9||age<0?random()*.4:0);age=t-d.born}
   const k=.03+age*.42;this.m.makeScale(i<44*rain?k:0,1,k).setPosition(d.x,d.y,d.z);this.rings.setMatrixAt(i,this.m)
  }
  this.rings.instanceMatrix.needsUpdate=true
 }
}

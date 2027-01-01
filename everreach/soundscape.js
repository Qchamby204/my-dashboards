// What the world sounds like from where the hero stands: regional beds, wild
// voices, footsteps, creature calls and the choice of music.
import {audio,castSound} from './audio.js'
import {feel} from './feel.js'
import {centres,road,poolAt} from './world.js'
import {keepers} from './lore.js'
const {abs,min,max,hypot,random,floor}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),any=a=>a[floor(random()*a.length)]
// Beds by region, then wild voices as [name, calls per minute, 'day' or 'night' or 'any'].
const regions=[
 {beds:{breeze:.7,leaves:.35},wild:[['bird0',9,'day'],['bird3',6,'day'],['bird1',4,'day'],['owl',3,'night'],['windchime',.8,'any']],foot:'grass'},
 {beds:{breeze:.4,leaves:.95},wild:[['crow',2.2,'day'],['bird2',4,'day'],['bird1',3,'day'],['owl',4,'night']],foot:'grass'},
 {beds:{gale:.85},wild:[['iceCreak',3,'any'],['bird2',.8,'day'],['howl',1.3,'night'],['windchime',1.4,'any']],foot:'snow'},
 {beds:{breeze:.4,hum:.8},wild:[['crystal',7,'any'],['bird2',1.2,'day'],['owl',2,'night']],foot:'grass'},
 {beds:{breeze:.9},wild:[['insect',7,'day'],['bird3',2,'day'],['cattle',1.5,'day'],['howl',.7,'night']],foot:'sand'},
 {beds:{leaves:.6,breeze:.3,water:.18},wild:[['bird1',8,'day'],['bird2',5,'day'],['frog',9,'night'],['owl',3,'night'],['frog',1.5,'day']],foot:'grass'},
 {beds:{lava:.85,gale:.3},wild:[['ember',9,'any'],['rumble',1.6,'any'],['crow',.8,'day']],foot:'ash'},
 {beds:{breeze:.6,hum:.4},wild:[['bird0',5,'day'],['gull',2,'day'],['windchime',2,'any'],['owl',1.4,'night']],foot:'grass'}]
// Boss and dungeon music moves to suit the region.
const shift=[0,0,-2,0,2,-1,0,2]
const plate=[0,1,8]
// What stirs in each region's dungeon: name, times a minute, level, pitch.
const below=[[['rumble',2,.4,1]],[['ember',7,.7,1],['anvil',2,.22,.6],['beamCrack',1.2,.3,.8]],[['iceCreak',4,.6,.8],['bell',.7,.12,.7]],[['crystal',9,.9,.8],['windchime',2,.8,.7]],[['dustfall',4,.6,.8],['coin',1,.2,.6]],[['doorCreak',2,.4,.7],['leavesStir',6,.7,1],['owl',1.2,.7,.7]],[['ember',10,1,.8],['rumble',3,.6,.8],['anvil',2.4,.24,.5]],[['windchime',3,.9,1],['bell',1,.14,1.2],['flutter',1.5,.5,.8]]]
const voiceOf=name=>{const k=keepers.indexOf(name);return k>0?'keep'+k:'roar'}
// What a keeper's blow sounds like when it lands.
const blows=[['stone',1],['stone',.8],['frost',.7],['arcane',.6],['fire',.8],['nature',.75],['fire',.62],['stone',.62],['arcane',.45]]
export class Soundscape{
 constructor(){
  this.timers=new Map();this.voiced=new WeakSet();this.hour=null;this.pulse=0;this.view=null
  feel.on('step',e=>this.step(e));feel.on('swing',e=>this.swing(e));feel.on('contact',e=>this.contact(e))
  feel.on('guard',e=>{this.guarded=audio.time;audio.play('guard',{gain:.9})})
  feel.on('roll',e=>{audio.play('swing',{x:e.x,z:e.z,gain:.8,pitch:.72});audio.play(this.surface(e.x,e.z),{x:e.x,z:e.z,gain:1.5,pitch:.8,delay:.2})})
  feel.on('windup',e=>{
   audio.play('warn',{gain:e.boss?1:.75,priority:true})
   if(e.boss)audio.play(e.pattern===1||e.pattern===3?voiceOf(e.name):'growlBig',{x:e.x,z:e.z,reach:22,priority:true})
  })
  feel.on('blast',e=>{
   const [name,pitch]=blows[e.keeper]??blows[0]
   audio.play(name,{x:e.x,z:e.z,pitch,gain:1.1,reach:14,priority:true});audio.play('stomp',{x:e.x,z:e.z,pitch:.85,gain:e.dash?1.3:.9,reach:14})
  })
  feel.on('fall',e=>{
   audio.play(e.boss?'fallBig':'fall',{x:e.x,z:e.z,gain:e.boss?1:.8,priority:e.boss,delay:e.boss?.25:.32})
   if(e.beast)audio.play('pain'+(e.kind??0),{x:e.x,z:e.z,pitch:e.boss?.5:.84,reach:e.boss?22:9})
  })
 }
 surface(x,z){
  const v=this.view
  if(v?.run)return v.run.scape==='cellar'?'cobble':v.run.mode==='Dungeon'&&v.run.i===2?'snow':'cobble'
  if(abs(x)<18.6)return 'plank'
  if(poolAt(x,z)<1.5)return 'wade'
  const way=road(x,z)
  if(way<2.3){const [a,b]=centres[v?.zone??0];return hypot(x-a,z-b)<27?'cobble':'dirt'}
  return regions[v?.zone??0].foot
 }
 step({model,x,z,foot,heavy}){
  const v=this.view
  if(!v)return
  const own=model===v.model,far=hypot(x-v.x,z-v.z)
  if(!own&&far>(heavy?30:11))return
  if(heavy){audio.play('stomp',{x,z,reach:14});return}
  if(model.userData.rig?.beast){audio.play('paw',{x,z});return}
  const pitch=foot?1.05:.97
  audio.play(this.surface(x,z),{x,z,gain:own?1:.5,pitch})
  if(own&&plate.includes(v.cls))audio.play('mail',{gain:.8,pitch})
 }
 swing({model,x,z,cls,action,combo,beast,boss}){
  const own=model===this.view?.model,gain=own?1:.42
  if(beast){
   audio.play(boss?'swingHeavy':'swing',{x,z,gain:.6,pitch:boss?.7:.9})
   if(random()<.45)audio.play('call'+(model.userData.rig?.kind??0),{x,z,gain:.6,pitch:boss?.55:1.12,reach:boss?20:9})
   return
  }
  const pitch=1+(combo||0)*.07
  if(action>0)audio.play(castSound[cls]??'swing',{x,z,gain:gain*(action===2?1.2:.9),pitch:action===2?.86:1})
  if([0,1,7].includes(cls))audio.play(action?'swingHeavy':'swing',{x,z,gain,pitch,delay:.12})
  else if(cls===3)audio.play('stab',{x,z,gain,pitch,delay:.08})
  else if(cls===2)audio.play('bow',{x,z,gain,pitch,delay:.2})
  else if(!action)audio.play(castSound[cls],{x,z,gain:gain*.42,pitch:1.18,delay:.1})
 }
 contact({x,z,cls,action,crit,heavy,material,own}){
  const gain=own?1:.45
  if(cls==null){audio.play('flesh',{x,z,gain:.6,pitch:heavy?.7:.95});return}
  if([4,5,6,8].includes(cls)){
   audio.play('flesh',{x,z,gain:gain*.5})
   audio.play(action===2?'burst':castSound[cls],{x,z,gain:gain*(action===2?1:.5),pitch:action===2?1:1.35})
  }else{
   audio.play(cls===2?'arrowHit':material,{x,z,gain,pitch:heavy?.86:1})
   if(action===2)audio.play(cls===2?'arrowHit':'burst',{x,z,gain:gain*.7,delay:.04})
  }
  if(crit)audio.play('crit',{x,z,gain:.9})
 }
 every(id,perMinute,dt,fn){
  // Exponential waiting times keep wildlife from sounding like a clock.
  let left=this.timers.get(id)??-Math.log(1-random())*60/perMinute
  left-=dt;if(left<=0){fn();left=max(.7,-Math.log(1-random())*60/perMinute)}
  this.timers.set(id,left)
 }
 around(name,near=9,far=26,options={}){
  const a=random()*6.283,r=near+random()*(far-near);audio.play(name,{x:audio.ear.x+Math.cos(a)*r,z:audio.ear.z+Math.sin(a)*r,reach:20,bus:'ambience',pitch:.92+random()*.16,...options})
 }
 // view: ui, menu, x, z, yaw, zone, run, model, cls, near, hurt (0..1), sky
 update(dt,view){
  this.view=view
  if(!audio.live)return
  const {ui,x=0,z=0,yaw=0,zone=0,run,near=[],sky={}}=view,field=ui==='play'||ui==='movie'
  audio.ear.x=x;audio.ear.z=z;audio.ear.yaw=yaw
  let boss=null,fighting=0
  for(const e of near)if(e.enemy&&!e.wait&&!e.dead){
   if(e.active){
    if(e.boss)boss=e
    fighting=max(fighting,e.boss?1:e.elite||e.rare?.95:.7)
    if(!this.voiced.has(e)){this.voiced.add(e);this.call(e)}
   }else this.voiced.delete(e)
  }
  if(field&&view.fighting)fighting=max(fighting,.6)
  const day=clamp(sky.light??1),night=1-day
  if(!field)audio.music('title',{rest:false})
  else if(boss){
   const k=keepers.indexOf(boss.name)
   audio.music(k>0?'b'+k:'boss',{transpose:k>0?0:shift[zone],fade:1.1,rest:false})
  }
  else if(run){
   const tune=run.mode==='Tower'?'tower':run.mode==='Battleground'?'siege':run.scape!=='cellar'&&zone?'d'+zone:'depths'
   audio.music(tune,{transpose:tune==='depths'?shift[zone]:0,rest:false,fade:2})
  }
  else if(audio.performing&&!fighting)audio.music(null,{fade:1.6})
  else{
   // A town keeps its tune until the hero is well outside, so a walk along the edge does not swap music.
   const [a,b]=centres[zone],d=hypot(x-a,z-b)
   if(this.home!==zone&&d<26||this.home===zone&&d>44||this.home!=null&&this.home!==zone)this.home=d<26?zone:null
   // The region changes to its second piece after dark, and back at first light.
   if(night>.7)this.dusk=true;else if(night<.35)this.dusk=false
   audio.music((this.home===zone?'t':this.dusk?'n':'r')+zone,{night:night>.6,fade:3})
  }
  audio.update(dt,{menu:view.menu,hold:!!view.talk,fighting:run||field?fighting:0,fury:boss&&boss.hp<boss.max*.5?1:0,space:run?.34:.05})
  if(!field)return
  if(ui==='play'&&view.hurt<.26&&view.hurt>0&&!view.menu)this.every('heart',74,dt,()=>audio.play('heart',{priority:true}))
  if(run){this.depths(dt,run,zone);return}
  const place=regions[zone],wet=sky.rain??0,wind=sky.wind??.3,[a,b]=centres[zone],town=hypot(x-a,z-b)
  for(const [name,level] of Object.entries(place.beds))audio.bed(name,level*(name==='hum'?.7+.5*night:.55+wind*.9))
  // Regions with their own gale already rise with the wind.
  if(wind>.55&&!('gale' in place.beds))audio.bed('gale',(wind-.55)*2)
  if(wet>.03)audio.bed('rain',wet)
  if(night>.35&&zone!==2&&zone!==6)audio.bed('night',(night-.35)*1.5*(1-wet*.8))
  const coast=max(0,min(abs(abs(x)-13),360-abs(x),180-abs(z)))
  if(coast<48)audio.bed('sea',(1-coast/48)**1.5*(zone===2?.5:1))
  const [px,pz]=poolAt.centre(zone),fall=hypot(px-x,pz-7-z)
  if(fall<62)audio.bed(zone===6?'lava':'falls',1/(1+(fall/15)**2),this.pan(px,pz-7),zone===6?'lava-here':'falls-here')
  const camp=near.find(e=>e.poi==='camp')
  if(camp)audio.bed('hearth',1/(1+(hypot(camp.x-x,camp.z-z)/7)**2),this.pan(camp.x,camp.z),'camp-fire')
  if(town<44)audio.bed('crowd',(1-town/44)*day*(1-wet*.6)*.9)
  // Wildlife hushes for rain and for fights.
  const calm=(1-wet*.85)*(1-audio.battle*.8)
  if(calm>.1)for(const [name,rate,when] of place.wild){
   const k=when==='day'?day:when==='night'?night:1
   if(k>.15)this.every(zone+name+when,rate*k*calm,dt,()=>this.around(name))
  }
  if(coast<40&&day>.4)this.every('gull',2.4,dt,()=>this.around('gull'))
  if(sky.flash&&!this.flashed){this.flashed=true;const close=sky.flash>.8;audio.play(close?'thunderNear':'thunder',{delay:close?.25:1+random()*2.4,bus:'ambience',priority:true,gain:close?.9:.8})}
  if(!sky.flash)this.flashed=false
  // A creature that hasn't noticed the hero still makes itself known.
  this.every('idle',11,dt,()=>{const e=any(near.filter(e=>e.enemy&&!e.active&&!e.wait&&e.kind!=null&&hypot(e.x-x,e.z-z)<22));if(e)this.call(e,.45)})
  if(sky.hour!=null){
   const h=floor(sky.hour)
   if(this.hour!==null&&h!==this.hour&&[6,12,18,0].includes(h)&&town<70)for(let i=0;i<3;i++)audio.play('bell',{x:a,z:b-14,reach:40,delay:i*2.1,bus:'ambience',pitch:[1,.94,1.12,1.33,.84,.89,.75,1.19][zone]})
   this.hour=h
  }
 }
 pan(x,z){const {ear}=audio,dx=x-ear.x,dz=z-ear.z;return (dx*Math.cos(ear.yaw)+dz*Math.sin(ear.yaw))/max(5,hypot(dx,dz))*.8}
 call(e,gain=1){
  if(e.kind==null)return
  if(e.boss)audio.play(voiceOf(e.name),{x:e.x,z:e.z,reach:26,priority:true,pitch:voiceOf(e.name)==='roar'?e.kind===3?.7:.9:1})
  else audio.play('call'+e.kind,{x:e.x,z:e.z,gain,pitch:e.elite?.68:e.rare?1.18:1})
 }
 depths(dt,run,zone){
  if(run.mode==='Raid'||run.mode==='Battleground'){audio.bed('gale',.6);return}
  audio.bed('cave',.9)
  if(run.scape!=='cellar'&&run.mode!=='Tower')for(const [name,rate,gain,pitch] of below[zone])this.every('below'+name,rate,dt,()=>this.around(name,8,20,{gain,pitch:pitch*(.9+random()*.2)}))
  if(zone===6)audio.bed('lava',.7);else if(zone!==4)this.every('drip',run.scape==='cellar'?34:18,dt,()=>this.around('drip',5,16,{gain:.5,reach:9}))
  if(run.scape==='cellar')audio.bed('water',.2)
  this.every('deep',2,dt,()=>this.around(zone===2?'iceCreak':run.scape==='cellar'?'doorCreak':'rumble',12,24,{gain:.5}))
 }
}

// The physical side of a hit: a held frame, a white flash, a shove and a
// camera that flinches in the direction of the blow.
import {feel} from './feel.js'

const {sin,exp,min,max}=Math
const lengths=[.62,.76,.7,.46,.7,.7,.7,.6,.72]
export const swingLength=(cls,action,combo)=>
  action===2?.96:action===1?.84:lengths[cls]*(combo===2?1.32:1)

// Frames held at contact. Heavy weapons bite longer than quick ones.
const weight=[.085,.115,.04,.045,.04,.04,.04,.07,.105]
export const heldFor=(cls,action,combo,crit)=>
  (cls==null?.045:weight[cls])*(action||combo===2?1.5:1)*(crit?1.35:1)

// Phase of a swing with its held frame removed. The rules never see this.
export function swingPhase(dance,t){
  let age=t-dance.start
  if(age<0)return 0
  if(dance.stop!=null&&t>dance.stop)age=t-dance.start-min(dance.hold,t-dance.stop)
  return age<dance.length?age/dance.length:0
}
export function hold(actor,t,time){
  const d=actor?.userData.dance
  if(d&&t-d.start<d.length)Object.assign(d,{stop:t,hold:time})
}
export function wound(actor,t,power=1,time=.05){
  const u=actor.userData
  u.flinch=t;u.flinchPower=power;u.flinchHold=time
}
export function reaction(u,t){
  if(u.flinch==null)return 0
  const held=u.flinchHold||0,age=t-u.flinch
  // Snap to the first jolt, stay on it for the held frame, then ride it out.
  const q=age<held?.13*age/(held||1):.13+.87*(age-held)/.34
  return q>=1?0:max(.0001,q)
}
export function flashAt(u,t){
  if(!u.flash)return
  const age=u.flinch==null?9:t-u.flinch
  u.flash(age>=0&&age<.16?.62*min(1.2,u.flinchPower||1)*(1-age/.16)**1.5:0)
}

export class Tremor{
  constructor(){this.reset()}
  reset(){this.power=0;this.x=this.z=0;this.at=-9}
  // Direction is where the blow travels. Small hits nudge, heavy ones rattle.
  add(t,power,x=0,z=0){
    this.power=min(1,this.left(t)+power);this.at=t
    const d=Math.hypot(x,z)||1;this.x=x/d;this.z=z/d
  }
  left(t){return this.power*exp(-(t-this.at)*9.5)}
  apply(camera,t){
    const k=this.left(t)
    if(k<.01)return
    const push=k*.21*exp(-(t-this.at)*7),shake=k*k*.085
    camera.position.x+=this.x*push+shake*sin(t*71);camera.position.z+=this.z*push+shake*sin(t*83+1)
    camera.position.y+=shake*sin(t*97+2)
  }
}
export function watchImpacts(tremor,clock,player,enabled){
  feel.on('contact',e=>{
    if(!enabled()||!e.own&&!e.hitPlayer)return
    const p=player(),x=e.x-p.x,z=e.z-p.z
    if(e.own)tremor.add(clock(),(e.crit?.5:.16)+(e.heavy||e.combo===2?.3:0),x,z)
    else tremor.add(clock(),e.heavy?.72:.34,-x,-z)
  })
  feel.on('step',e=>{
    if(!e.heavy||!enabled())return
    const p=player(),d=Math.hypot(e.x-p.x,e.z-p.z)
    if(d<16)tremor.add(clock(),.2*(1-d/16))
  })
}

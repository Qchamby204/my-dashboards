// Road events without a fight: a herd to round up and a race to a flag.
import {allowed} from './world.js'
import {makeGoat,posePet} from './pets.js'
import {makeHero} from './models.js'
import {adventurer} from './figures.js'
const {sin,cos,atan2,hypot,min,max,random,PI,floor}=Math,any=a=>a[floor(random()*a.length)]
export const GOATS=4,PEN=3.4
const free=(x,z)=>allowed(x,z)&&allowed(x+.4,z)&&allowed(x-.4,z)
export const diversions={
 // Goats walk away from whoever comes close. Come at them from the far side.
 strays:{
  goal:n=>'Walk the goats to the pen · '+n+'/'+GOATS,
  begin(w,ev,{thing,settle}){
   const {g}=w,at=ev;ev.home=0;ev.goal=this.goal(0);ev.until+=60;thing('pen',{name:'Goat pen'})
   const s=settle(at.x+4.4,at.z-1),m=g.unit({...s,i:ev.i,name:any(['Old Perrin','Dilly','Wat the Drover','Maud']),cls:6,race:0,folk:'stranded',far:44});m.build=()=>w.dress(m);m.pause=1e9;m.lines=['Get behind them and walk. Slowly does it.'];ev.units.push(m);ev.saved=m
   w.say(m,'The gate blew open and off they went!',8)
   ev.herd=Array.from({length:GOATS},(_,k)=>{
    let q=null;for(let n=0;n<30&&!q;n++){const a=random()*PI*2,r=10+random()*6,x=at.x+sin(a)*r,z=at.z+cos(a)*r;if(free(x,z))q={x,z}}
    const e=g.unit({...(q||settle(at.x+9,at.z+k)),i:ev.i,name:'',folk:'prop',far:44});Object.assign(e,{prop:true,goat:true,yaw:random()*6,next:0,low:1.1,build:()=>makeGoat(k)});ev.units.push(e);return e
   })
  },
  drive(w,e,dt){
   const {g}=w,ev=w.event,{p}=g,now=g.time();if(!ev?.herd)return
   const dx=e.x-p.x,dz=e.z-p.z,d=hypot(dx,dz),hx=ev.x-e.x,hz=ev.z-e.z,h=hypot(hx,hz);let speed=0,mood='walk'
   if(e.penned){
    if(now>e.next){e.next=now+3+random()*5;const a=random()*6.28;e.aim={x:ev.x+sin(a)*1.6,z:ev.z+cos(a)*1.6}}
    const a=e.aim,r=a?hypot(a.x-e.x,a.z-e.z):0;if(r>.3){speed=1.1;e.yaw=atan2(a.x-e.x,a.z-e.z)}else mood='sit'
   }else if(d<6){
    // Mostly away from the hero, and a little toward the others and the open gate.
    const pull=h<9?.55:.22;speed=2.2+2.6*(1-d/6);e.yaw=atan2(dx/max(d,.1)+hx/max(h,.1)*pull,dz/max(d,.1)+hz/max(h,.1)*pull)
    if((e.bleat??0)<now){e.bleat=now+3+random()*4;g.play('bleat',{x:e.x,z:e.z})}
   }else{
    if(now>e.next){e.next=now+2+random()*3;e.yaw+=(random()-.5)*2;e.amble=random()<.4?.8:0}
    // They never stray far from the pen, so nobody has to chase them across the region.
    if(h>19){e.yaw=atan2(hx,hz);e.amble=1}
    speed=e.amble;if(!speed)mood='graze'
   }
   if(speed){let ok=false;for(const o of [0,.6,-.6,1.2,-1.2,1.9,-1.9]){const x=e.x+sin(e.yaw+o)*speed*dt,z=e.z+cos(e.yaw+o)*speed*dt;if(free(x,z)){e.x=x;e.z=z;if(o)e.yaw+=o*min(1,dt*8);ok=true;break}}if(!ok){speed=0;e.yaw+=PI*.6}}
   if(!e.penned&&h<PEN-.4){e.penned=true;ev.home++;ev.goal=this.goal(ev.home);g.play('bleat',{x:e.x,z:e.z,pitch:1.15});g.sound('gather');if(ev.home===GOATS)w.finish('Four goats, one gate, firmly shut.')}
   e.turnTo=e.yaw;w.turn(e,dt);posePet(e.m,dt,now,mood,speed)
  }
 },
 // First to touch the flag. The rival keeps to the road and never quite sprints.
 race:{
  begin(w,ev,{thing,settle,route,rovers}){
   const {g}=w,path=route(),n=path.length;let from=0,best=1e9
   path.forEach((q,k)=>{const d=hypot(q.x-ev.x,q.z-ev.z);if(d<best){best=d;from=k}})
   const dir=[1,-1].find(s=>g.zone(path[(from+s*17+n)%n].x,path[(from+s*17+n)%n].z)===ev.i)||1
   ev.track=Array.from({length:18},(_,k)=>path[(from+dir*k+n)%n]);const who=any(rovers.filter(r=>r!==w.guest?.who)),s=settle(ev.track[0].x+1.2,ev.track[0].z+1)
   ev.x=s.x;ev.z=s.z;ev.goal='Speak to '+who.name.split(' ')[0]
   const m=g.unit({...s,i:ev.i,name:who.name,cls:who.cls,race:who.race,folk:'rover',far:130});Object.assign(m,{poi:'folk',verb:'Race ',pause:1e9,lines:['Last one to the flag buys supper.'],leg:1,racer:true,build:()=>{const q={cls:who.cls,race:who.race,simple:true,gear:{chest:{tier:3,rarity:2}}};return adventurer(makeHero(q),q)}})
   ev.units.push(m);ev.rival=m;w.say(m,'You look quick. Race me?',9)
   m.use=()=>{
    const end=ev.track.at(-1);m.poi=null;ev.start=g.time()+3.2;ev.count=4;ev.until=g.time()+60;const f=thing('flag',{name:'Finish'});f.x=end.x;f.z=end.z;f.far=110;ev.flag=f;ev.x=end.x;ev.z=end.z;ev.goal='Get ready'
   }
  },
  drive(w,e,dt){
   const {g}=w,ev=w.event,now=g.time();if(!ev?.start||now<ev.start||ev.done)return false
   const q=ev.track[min(e.leg,ev.track.length-1)];if(hypot(q.x-e.x,q.z-e.z)<1.3&&e.leg<ev.track.length-1)e.leg++
   return w.walk(e,q,6.7,dt,.3)
  },
  step(w,ev){
   const {g}=w,{p}=g,now=g.time();if(!ev.start||ev.done)return
   const left=Math.ceil(ev.start-now)
   if(left<ev.count&&left>=0){ev.count=left;g.sound(left?'tap':'gather');g.notify(left?String(left):'Go!',800);if(!left)ev.goal='Run to the flag'}
   if(left>0&&hypot(p.x-ev.track[0].x,p.z-ev.track[0].z)>8){ev.start=now+3.2;ev.count=4;ev.goal='Wait by '+ev.rival.name.split(' ')[0]+' for the start'}
   if(now<ev.start)return
   const mine=hypot(p.x-ev.x,p.z-ev.z)<2.6,theirs=hypot(ev.rival.x-ev.x,ev.rival.z-ev.z)<1.8
   if(mine){w.say(ev.rival,'Those boots are cheating. Well run!',5);w.finish('First to the flag, by a stride or two.')}
   else if(theirs){w.say(ev.rival,'Supper is on you. Again some time?',5);g.announce('Second place','They will be on the road if you want another try.',3000);ev.done=true;ev.until=now+6}
  }
 }
}

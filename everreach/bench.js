// The hero at work, shown at the top of each crafting page: the anvil rings once for every piece made.
// One picture stays on the page for as long as crafting is open; only the stand and the tool change.
import {makeHero} from './models.js'
import {sculpted,bodyFor,armsFor} from './figures.js'
import {wearRelics} from './relicwear.js'
import {look} from './gear.js'
import {canBorrow,exhibit} from './studio.js'
import {calm} from './settings.js'
import {station} from './stations.js'
import {toolModel,edgeOf,takeUp,settleTool,putBack} from './tools.js'
import {skills} from './skills.js'
const {sin,cos,PI,floor,max,min,exp}=Math
// turns: strokes for each piece made. rest: the part of a stroke at which the hands wait. yaw, near, up: the view.
const ways={
 smith:{turns:1,rest:.5,yaw:.86,near:1.06,up:.63},carve:{turns:.5,rest:0,yaw:.5,near:1,up:.6},sew:{turns:.5,rest:0,yaw:.62,near:.96,up:.61},
 cook:{turns:.5,rest:null,yaw:.7,near:1.04,up:.57},brew:{turns:1/3,rest:0,yaw:.5,near:.92,up:.63}
}
const HIT=.46
// How far the strokes have come. `beat` says when the next piece will be ready, and a hammer lands just then.
export class Pace{
 constructor(kind){this.way=ways[kind];this.kind=kind;this.phase=this.way.rest??0;this.due=this.keep=-1;this.speed=0;this.goal=0}
 get busy(){return this.due>=0}
 beat(now,wait){
  if(!this.busy)this.keep=now+1.5
  this.due=now+wait;this.wait=wait;this.goal=floor(this.phase+.3-HIT)+1+HIT
 }
 stop(){this.due=-1}
 step(now,dt){
  const {turns,rest}=this.way,wait=this.wait||.62
  if(this.busy&&now>this.due+.5)this.stop()
  const on=this.busy||now<this.keep,nominal=turns/wait
  if(this.kind==='smith'&&this.busy){this.phase+=min(max(0,this.goal-this.phase),now>=this.due?9:(this.goal-this.phase)*dt/max(dt,this.due-now));return this.phase}
  // A spoon never quite stops. Everything else finishes the stroke and waits.
  if(rest==null){this.speed+=((on?nominal:nominal*.3)-this.speed)*(1-exp(-dt*4));return this.phase+=this.speed*dt}
  const was=this.phase,end=floor(was-rest+1e-6)+1+rest
  if(!on&&was-rest-floor(was-rest+1e-6)<1e-5)return was
  this.phase+=nominal*(this.kind==='smith'?.9:1)*dt;if(!on&&this.phase>=end)this.phase=end
  return this.phase
 }
}
// Puts `model` to work at a stand. `tick` comes before the pose and `after` follows it.
export class Worker{
 constructor(model,kind,{tier=0,grade=0}={}){
  this.model=model;this.kind=kind;this.tier=tier;this.pace=new Pace(kind);this.stand=station(kind,grade);model.add(this.stand.group)
  model.userData.toil=this.job={kind,start:-9,pace:1,phase:this.pace.phase,edge:edgeOf(kind,tier),aside:0};this.fit()
 }
 // The sculpted body can arrive after the stand, and it is taller.
 fit(){const {x,y,z}=this.model.userData.rig.rig.scale;this.stand.group.scale.set(x,y,z);this.job.gap=.57*z;this.job.high=(1.03-.06)*y}
 tick(t,dt){
  this.fit()
  this.job.phase=this.pace.step(t,dt);this.stand.step(t,this.job.phase,this.pace.busy||t<this.pace.keep,dt)
 }
 after(){
  const f=this.model.userData.rig,l=f.limbs[0]
  if(f.using>.5&&l.held){this.hand??=takeUp(this.model,toolModel(this.kind,this.tier));settleTool(this.hand)}else this.lay()
  this.stand.after(this.hand?.tool,this.stand.group,this.job.phase)
 }
 lay(){if(this.hand)putBack(this.hand);this.hand=null}
 drop(){this.lay();this.stand.drop();this.model.userData.toil=null}
}
// Where to look from, so that the face, both hands and the work are all in the picture.
export function aim(camera,ratio,kind,height,size){
 const {yaw,near,up}=ways[kind],tall=max(height*.99*near,2.5*near/ratio*size/1.2),far=tall/2/Math.tan(23*PI/360),ahead=.36*size
 const x=sin(yaw)*ahead,z=cos(yaw)*ahead,y=height*up
 camera.aspect=ratio;camera.position.set(x*.9,y+far*.2,z+far*.98);camera.lookAt(x*.9,y,z);camera.updateProjectionMatrix()
}
export const facing=kind=>ways[kind].yaw
export function bench(p){
 if(!canBorrow())return null
 const canvas=document.createElement('canvas'),still=calm(),state={yaw:0,flare:0};canvas.className='sk-view';canvas.setAttribute('role','img')
 const gear=look(p),who={race:p.race,she:p.she,cls:p.cls,gear},figure=sculpted(makeHero(who),bodyFor(who),{race:p.race,arms:armsFor(who),who});wearRelics(figure,gear)
 let man=null,key='',last=0,clock=0,live=null,asked=0
 const tall=figure.userData.rig.rig.scale
 const view={
  canvas,gone:false,
  show(kind,tier,grade){
   const k=[kind,tier,grade].join();if(k===key)return
   const pace=man?.kind===kind&&man.pace;key=k;man?.drop();man=new Worker(figure,kind,{tier,grade});if(pace)man.pace=pace
   state.yaw=ways[kind].yaw;state.tint=skills[kind].tint;canvas.setAttribute('aria-label','Your hero at work: '+skills[kind].n);live?.draw()
  },
  // A piece will be ready in so many milliseconds.
  beat(ms){asked=ms/1000},
  stop(){asked=-1}
 }
 state.bare=true
 // With reduced motion there is one still picture, with the tool already in hand.
 state.before=t=>{const f=figure.userData.rig;if(still){f.toiling=1;if(f.slung!=null)f.slung=1}const dt=max(0,min(.1,t-last));last=t;if(!man)return;if(asked>0)man.pace.beat(t,asked);else if(asked<0)man.pace.stop();asked=0;man.tick(t,dt);state.flare=(man.pace.busy||t<man.pace.keep)?man.stand.flare(man.job.phase)*.22:0}
 state.after=()=>man?.after()
 state.view=(camera,ratio,height)=>man&&aim(camera,ratio,man.kind,tall.y*1.93,tall.y)
 state.over=()=>{view.gone=true;man?.drop()}
 view.start=()=>{live=exhibit(canvas,figure,state,{still});if(still)for(const ms of [300,1200,3000])setTimeout(()=>canvas.isConnected&&!view.gone&&live.draw(),ms)}
 return view
}

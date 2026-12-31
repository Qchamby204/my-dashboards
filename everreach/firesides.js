// After dark, travellers stop at the road camp in each region. One of them has a story worth hearing.
import {allowed,height} from './world.js'
import {makeHero} from './models.js'
import {townsperson} from './figures.js'
import {logs} from './props.js'
const {sin,cos,atan2,hypot,random,floor,abs}=Math,any=a=>a[floor(random()*a.length)]
// Where the flames are, measured from the camp's marker, and where people sit around them.
export const hearth=[1.655,-.646],seats=[.72,2.35,3.55].map(a=>[a,1.95])
export const tales=[
 {who:'Old Perrin',cls:3,race:2,trade:'drover',name:'The dog who carried the mail',lines:[
  'Before Pell there was Annick, and before Annick there was a dog. No name. It turned up with the bag one winter, and the letters were dry.',
  'Nobody hired it. Nobody could stop it either. For six years it ran Sunvale to the bridge, and it never once lost a letter.',
  'One day the bag came back on its own, hung on the mill gate. We searched for a month.',
  'Every few years a pup is born here with one white ear, and it will not stay off the road. Biscuit has a white ear. I just thought you should know.']},
 {who:'Marrow Jan',cls:7,race:3,trade:'miner',name:'The kiln that would not cool',lines:[
  'My grandmother fired the third kiln. One autumn she raked it out, shut the door and went to bed. In the morning it was hot.',
  'She raked it again. Hot again. On the ninth night she sat up to catch whoever was lighting it.',
  'Around three she heard somebody inside, humming. It was the tune she hummed to her children.',
  'So she hummed the second half back. The kiln went cold, and it has worked ever since. But nobody whistles in the Red Kilns. Not even me.']},
 {who:'Sigga of the Nets',cls:6,race:0,trade:'fisher',name:'The boat under the ice',lines:[
  'You can see it on a clear night. Forty feet down, upright, with the lamp still lit.',
  'My father cut a hole and lowered a line. Something tied a fish to it. A good one, gutted and salted.',
  'He sent down bread. Up came a coin. He sent down a scarf. Up came the same scarf, mended.',
  'We have traded with them for thirty years. Nobody has ever sent down a question. You do not want to be the one who spoils it.']},
 {who:'Brother Amis',cls:4,race:8,trade:'scribe',name:'The star nobody claimed',lines:[
  'Every star that falls here is written down. Where, when, how bright. The first keeper made that rule.',
  'Page two hundred and six is in a child’s hand. It says: this one is mine, please leave it.',
  'We did. There is a fence around the place, and the grass inside grows in rings.',
  'Last spring somebody very old came to the gate and asked if the star was still there. I gave them the key. I did not write that down.']},
 {who:'Yusra Two-Wells',cls:2,race:1,trade:'drover',name:'The well that moves',lines:[
  'There are nine wells on the map and ten on the steppe. The tenth has a blue rim and no rope.',
  'It is never where you left it. My uncle found it dying of thirst, and drank, and lived. He went back to thank it and found sand.',
  'He dug there for a year. He never found water. He found the other people who had come back to say thank you.',
  'That was the first caravan. So if you see a blue rim, drink, and then keep walking. It knows.']},
 {who:'Hob Underleaf',cls:5,race:2,trade:'herbalist',name:'The tree that married',lines:[
  'There was a woodcutter who apologised to every tree. Out loud, by name, hat off. People laughed.',
  'One spring he fell ill, and the path to his door grew shut. Nobody could reach him.',
  'When it opened he was well, and rather embarrassed, and there was a ring of green wood on his finger that would not come off.',
  'He lived to a hundred and nine. There are two trees at his gate now. Ask Rook why the path never moves there.']},
 {who:'Ember Tolley',cls:0,race:4,trade:'smith',name:'The hammer in the deep',lines:[
  'When the forge was lit you could set your heart by it. One blow, one breath. Whole town slept to it.',
  'The night it stopped, nobody woke. That was the horror of it. We all just stopped dreaming.',
  'But if you lie down on the bare rock, right here, and hold your breath, there is still a hammer. Very slow. One blow a night.',
  'My mother says it is only the mountain settling. My mother has never slept a night away from this camp.']},
 {who:'Sir Aldous',cls:1,race:0,trade:'warden',name:'The knight at the top of the stair',lines:[
  'I have climbed to the last door four times. I have never knocked.',
  'The first time I was too tired. The second time, too frightened. The third time I heard someone on the other side, crying, very quietly.',
  'The fourth time I sat down with my back against the door and talked until morning. About bread, mostly.',
  'When I left, a voice said: come again. So I am going up tomorrow, with bread. You may borrow the stair after me.']}]
const mutters=[['Go on. What happened then?','You always stop there.'],['That is not how my aunt tells it.','Your aunt was not there.'],['Somebody put another log on.','You are nearest.'],['Did you hear that?','It was my stomach.'],['I could sleep right here.','You did, last night.'],['How far to the next town?','Further than yesterday. I am older.']]
// Tools stay on the pack while people eat.
const unarmed=m=>{for(const l of m.userData.rig.limbs)if(l.weapon){l.weapon.traverse(o=>o.geometry?.dispose());l.weapon.removeFromParent();l.weapon=null}return m}
const dark=h=>h>=19.4||h<5.4
export class Fireside{
 constructor(world){this.w=world;this.now=this.wood=null}
 clear(){this.now=this.wood=null}
 step(dt){
  const {g}=this.w,{p}=g,h=g.hour(),wet=g.sky().rain>.35||g.sky().kind==='blizzard',time=g.time()
  const camp=g.near().find(e=>e.poi==='camp')
  // The logs stay out all day. Only the company changes.
  if(this.wood&&hypot(p.x-this.wood.x,p.z-this.wood.z)>66){g.drop(this.wood);this.wood=null}
  if(!this.wood&&camp){const e=this.wood=g.unit({x:camp.x+hearth[0],z:camp.z+hearth[1],i:camp.i,name:'',folk:'prop',far:62});Object.assign(e,{prop:true,poi:null,build:()=>logs(seats)})}
  if(this.now){
   const n=this.now,d=hypot(p.x-n.x,p.z-n.z)
   // At dawn they pack up and walk off. Nobody vanishes in front of the hero.
   if(!n.leaving&&(!dark(h)||wet)){n.leaving=time;this.w.say(n.crew[0],wet?'That is us rained off. Safe roads.':'There’s the sun. Safe roads, friend.',4);for(const e of n.crew){e.poi=null;e.use=null}}
   if(n.leaving){n.crew=n.crew.filter(e=>{if(hypot(e.x-p.x,e.z-p.z)<38&&time<n.leaving+45)return true;g.drop(e);return false});if(!n.crew.length)this.now=null}
   else if(d>62){for(const e of n.crew)g.drop(e);this.now=null}
   else if(!n.leaving&&d<11&&g.calm()&&time>n.next&&(this.w.hushed??0)<time){
    if(n.reply){this.w.say(n.crew[2],n.reply,3.6);n.reply=null;n.next=time+17+random()*16}
    else{const [a,b]=any(mutters.filter(m=>m!==n.last))
     n.last=mutters.find(m=>m[0]===a);this.w.say(n.crew[1],a,3.6);n.reply=b;n.next=time+3.9}
    this.w.hushed=time+4
   }
   return
  }
  if(!dark(h)||wet||!g.calm())return
  if(!camp)return
  const d=hypot(camp.x-p.x,camp.z-p.z);if(d<=46)this.gather(camp,d<30)
 }
 gather(camp,watched){
  const {g}=this.w,i=camp.i,[fx,fz]=[camp.x+hearth[0],camp.z+hearth[1]],tale=tales[i]
  const crew=seats.map(([a,r],k)=>{
   const e=g.unit({x:fx+sin(a)*r,z:fz+cos(a)*r,i,folk:'camper',name:k?'Traveller':tale.who,cls:k?3:tale.cls,race:k?(i*2+k*3)%9:tale.race,far:50})
   Object.assign(e,{seat:true,fire:{x:fx,z:fz},yaw:a+Math.PI,by:g.time()+16,lines:[],build:()=>{const q={race:e.race,name:e.name,trade:k?['drover','farmer'][k-1]:tale.trade,town:i};return townsperson(unarmed(makeHero(q)),q)}})
   // Company that arrives while the hero is watching walks in from the road.
   if(watched){e.seat=false;e.chair={x:e.x,z:e.z};const s=this.away(e,a,24);e.x=s.x;e.z=s.z}
   return e})
  const [first]=crew;first.poi='folk';first.verb='Listen to ';first.use=()=>this.tell(first)
  this.now={x:fx,z:fz,i,crew,next:g.time()+(watched?18:5)}
 }
 tell(e){
  const {g}=this.w,{p}=g,i=e.i,tale=tales[i],done=()=>{
   p.fires??=[];if(p.fires.includes(i))return
   p.fires.push(i);g.earn(g.need()*.03,2);g.sound('discover');g.save()
   const all=p.fires.length===tales.length;if(all)g.earn(g.need()*.12,60)
   g.later(()=>g.announce(all?'Every fire on the road':tale.name,all?'You have heard all eight tales. Experience and gold earned.':'Fireside tales heard: '+p.fires.length+' of '+tales.length+'.',3800),500)
  }
  g.speak(e,{name:tale.who,face:null,lines:tale.lines,choices:[['Thank you for the story',()=>{}]]},done)
 }
 // Open ground some way out from the fire, near the wanted direction.
 away(e,a,far){for(let k=0;k<14;k++){const b=a+(k%2?1:-1)*k*.22,x=e.x+sin(b)*far,z=e.z+cos(b)*far;if(allowed(x,z))return {x,z}}return {x:e.x,z:e.z}}
 // Seated people only turn their heads. Afterwards they walk away from the fire.
 drive(e,dt){
  const n=this.now
  if(!n)return false
  if(e.chair&&!n.leaving){
   if(hypot(e.x-e.chair.x,e.z-e.chair.z)>.7&&this.w.g.time()<e.by&&this.w.walk(e,e.chair,2.6,dt,.6))return true
   e.x=e.chair.x;e.z=e.chair.z;e.chair=null;e.seat=true
  }
  if(!n.leaving)return false
  e.seat=false
  e.off??=this.away(e,atan2(e.x-n.x,e.z-n.z),56)
  return this.w.walk(e,e.off,2.2,dt,.6)
 }
 pose(e,time,talking){
  const f=e.m.userData.rig,q=time*.9+e.x
  if(!e.seat)return
  if(!talking)e.m.rotation.y=e.yaw
  e.m.position.y=height(e.fire.x,e.fire.z)-.36*e.m.scale.y
  f.limbs.forEach((l,k)=>{l.leg.rotation.x=-1.42;if(l.shin)l.shin.rotation.x=1.3;if(l.ankle)l.ankle.rotation.x=.1;l.arm.rotation.set(-.62+.05*sin(q+k),0,k?-.12:.12)})
  // The storyteller talks with their hands.
  if(e.speechUntil>time||e.poi&&(talking||sin(time*.31)>0))f.limbs[1].arm.rotation.set(-1.0+.35*sin(time*2.3),0,-.25+.2*sin(time*1.7))
  f.body.rotation.x=.08+.02*sin(q)
 }
}

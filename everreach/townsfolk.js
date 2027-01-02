// A world that carries on without the hero. Townsfolk keep hours, a pedlar and
// six adventurers walk the roads, and trouble finds travellers near the player.
import {centres,allowed,road,height,block} from './world.js'
import {props,lantern,lute,broom,basket,pack} from './props.js'
import {refine} from './wares.js'
import {makeHero,makeBeast} from './models.js'
import {townsperson,adventurer} from './figures.js'
const roamer=q=>adventurer(makeHero(q),q)
import {pets,makePet,posePet} from './pets.js'
import {diversions} from './diversions.js'
import {Fireside} from './firesides.js'
import {Bond,bondOf,bonds,hail} from './bonds.js'
import {places as sunvale} from './sunvale.js'
import {placed,way} from './places.js'
import {recall,welcome} from './memory.js'
import {slip} from './secrets.js'
import {doorSlip} from './talkdoors.js'
import {dined,gossip,coachLand} from './masks.js'
import {people,remarks,rovers,pedlar,bright,strings,caravans,after,banter,callings,lanterns} from './folk.js'
const {sin,cos,hypot,atan2,min,max,abs,floor,PI,random}=Math,any=a=>a[floor(random()*a.length)],wrap=a=>atan2(sin(a),cos(a))
const between=(h,a,b)=>a<b?h>=a&&h<b:h>=a||h<b
// Places relative to a town's centre. A module that rebuilds a town can
// replace its list with world positions through setPlaces.
const common=[['forge',-9.5,5],['stall',8.4,12.6],['well',8,-5.5],['bench',-8,-5.4],['inn',11.6,8.4],['home',-11.6,9.6],['home',-15.4,-3.6],['home',17,-2.8],['home',7.3,24.4],['square',3.4,5],['square',-4,-3.2],['square',5,-2.6],['post',3.9,17],['post',-24,3],['post',24,2.6]]
const facing={forge:.2,stall:0,well:0,bench:.5},own=new Map()
export function setPlaces(i,list,bare=true){own.set(i,{list:list.map(q=>({...q})),bare})}
const settle=(x,z)=>{
 if(allowed(x,z))return {x,z}
 for(let r=.8;r<8;r+=.8)for(let a=0;a<6.28;a+=.5)if(allowed(x+r*cos(a),z+r*sin(a)))return {x:x+r*cos(a),z:z+r*sin(a)}
 return {x,z}
}
// Sunvale is built by its own module. Homes and gathering spots are added here.
setPlaces(0,[...sunvale,...[['home',-15,3],['home',14,-3],['home',9,27],['home',-13,26],['square',3.6,5],['square',-3.8,3.4],['square',4.4,-5],['post',2,29],['post',-25,2],['post',25,2.6]].map(([kind,x,z])=>({kind,x:centres[0][0]+x,z:centres[0][1]+z}))])
const built=new Set()
export function placesOf(i){
 if(own.has(i))return own.get(i).list
 const [a,b]=centres[i],list=common.map(([kind,x,z])=>({kind,x:a+x,z:b+z}));own.set(i,{list,bare:false});return list
}
// The pedlar's round crosses both bridges and visits every town.
const round=[0,1,6,7,5,4,3,2]
function leg(from,to){
 const [ax,az]=centres[from],[bx,bz]=centres[to],out=[],n=45
 for(let k=0;k<n;k++){
  const u=k/n,x=ax+(bx-ax)*u,z=az+(bz-az)*u
  let best=null
  // Follow the painted road, whichever way it bends.
  for(let o=-6;o<=6;o+=.5){const X=az===bz?x:x+o,Z=az===bz?z+o:z,c=road(X,Z)+(abs(o)*.02)+(hypot(X-ax,Z-az)<4||hypot(X-bx,Z-bz)<4?9-min(hypot(X-ax,Z-az),hypot(X-bx,Z-bz)):0);if(allowed(X,Z)&&(!best||c<best.c))best={c,x:X,z:Z}}
  if(best)out.push(best)
 }
 return out
}
let circuit=null
function route(){
 if(circuit)return circuit
 circuit=[];round.forEach((t,k)=>{circuit.push(...leg(t,round[(k+1)%8]).map((q,j)=>({x:q.x,z:q.z,town:j===0?t:-1})))})
 return circuit
}
const eventNames={ambush:'Caravan under attack',star:'A star has fallen',lost:'Lost on the road',frenzy:'Frenzied beast',wisp:'A light in the dark',duel:'A friendly challenge',stand:'Outnumbered',strays:'Goats on the loose',race:'A race to the flag'}

const sellers=['baker','miner','fisher','scribe','drover','herbalist','miner','lenser']

// The driver walks between the shafts, so they point ahead.
const wagon=i=>{const m=props.cart(i);refine(m,'cart',i);return m}
export class LivingWorld{
 // game is a bridge to the running world, supplied by main.js.
 constructor(game){this.g=game;this.fireside=new Fireside(this);this.bond=new Bond(this);this.reset()}
 reset(){this.hushed=0;this.nextEvent=95+random()*40;this.rolled=this.resume=null;this.praise=0;this.carry=null;this.fest=null;this.renew(false)}
 // Units are rebuilt after travel or a dungeon. Plans and companions carry over.
 renew(keep=true){
  // A festival cut short by travel or a dungeon may start again the same evening.
  this.fireside.clear();this.exchange=null;if(this.fest){this.rolled=null;this.resume=this.fest.i}this.fest=null;this.g.festival?.()?.stop()
  // An abandoned event still earns the usual quiet spell.
  if(keep&&this.event){this.kind=this.event.kind;this.nextEvent=135+random()*125}
  if(!keep){this.kind=null;this.goods=this.stockDay=null}
  if(keep&&this.guest)this.carry={who:this.guest.who,leaveAt:this.guest.leaveAt}
  this.event=null;this.travellers=[];this.folk=[];this.guest=null;this.clock=0
 }
 furnish(scene,i){
  if(built.has(i))return
  built.add(i);const list=placesOf(i)
  if(own.get(i).bare)return
  for(const q of list)if(props[q.kind]&&facing[q.kind]!=null){
   const m=props[q.kind](i),turn=facing[q.kind];m.position.set(q.x,height(q.x,q.z),q.z);m.rotation.y=turn;m.updateMatrixWorld();scene.add(m)
   block(q.x,q.z,{forge:1.55,stall:1.5,well:1.15,bench:.95}[q.kind]);this.scenery??=[];this.scenery.push(m)
   refine(m,q.kind,i)
  }
 }
 populate(i){
  const list=placesOf(i),homes=list.filter(q=>q.kind==='home'||q.kind==='inn'),{g}=this
  people[i].forEach(([name,trade,cls,race,lines],k)=>{
   const home=settle((homes[k%homes.length]||list[k%list.length]).x,(homes[k%homes.length]||list[k%list.length]).z)
   const e=g.unit({x:home.x,z:home.z,i,name,cls,race,folk:trade,far:30})
   e.home=home;e.lines=lines.map(l=>placed(i,l));e.turn=floor(random()*2);e.key=i+'/'+k;e.poi='folk';e.verb=this.trades(e)?'Trade with ':'Talk to ';e.use=()=>{const line=this.talk(e);if(this.trades(e))g.market?.(e,line)};e.v=k*1.7;e.pause=0
   e.build=()=>this.dress(e)
   // Start where the hour says they should be.
   const goal=this.goalFor(e);if(goal){const s=settle(goal.x,goal.z);e.x=s.x;e.z=s.z;e.arrived=goal}
   e.away=!goal;this.folk.push(e)
  })
  const spot=any(list.filter(q=>q.kind==='square'))||list[0],at=settle(spot.x+1.5,spot.z+1.5),pet=g.unit({...at,i,name:pets[i].name,folk:'prop',far:34})
  Object.assign(pet,{prop:true,paws:true,low:.95,poi:'folk',verb:'Greet ',use:()=>this.greetPet(pet),build:()=>makePet(i),spot:at,rest:0,mood:'sit'})
 }
 // Called once after every region has been populated.
 roam(){
  const {g}=this,path=route(),n=path.length
  const add=(who,at,dir,speed,extra)=>{const q=path[at%n],e=g.unit({x:q.x,z:q.z,i:g.zone(q.x,q.z),name:who.name,cls:who.cls,race:who.race,far:36,...extra});Object.assign(e,{step:at%n,dir,speed,road:true,poi:'folk',lines:who.lines||who.hail,turn:0,who,v:at});this.travellers.push(e);return e}
  const seed=(g.p.id||1)%n
  const m=add(pedlar,floor(seed+n*.2),1,1.9,{folk:'pedlar'});m.verb='Trade with ';m.use=()=>this.trade(m);m.build=()=>this.dress(m)
  rovers.forEach((who,k)=>{const e=add(who,floor(seed+n*(k+.5)/rovers.length),k%2?1:-1,2.5,{folk:'rover'});e.verb='Speak with ';e.use=()=>this.meet(e);e.build=()=>roamer({cls:who.cls,race:who.race,name:who.name,simple:true,gear:{shoulders:{tier:2+k,rarity:3},chest:{tier:2+k,rarity:3},weapon:{rarity:2+k%2}}})})
  caravans.forEach((c,k)=>{
   const lead=add(c.driver,floor(seed+n*(k?.7:.35)),k?-1:1,1.5,{folk:'carter'});lead.stay=50;lead.wheels=true;const back=k=>(lead.step-lead.dir*k+n)%n
   const cart=add({name:c.cart,lines:[]},back(1),0,0,{folk:'prop'}),guard=add(c.guard,back(2),0,0,{folk:'escort'})
   cart.prop=true;cart.poi=null;cart.leader=lead;cart.gap=2.7;cart.build=()=>wagon(k?1:2);guard.leader=cart;cart.behind=1;guard.behind=2;cart.head=guard.head=lead;lead.cart=cart;guard.gap=2.9
   for(const e of [lead,guard]){e.verb='Talk to ';e.use=()=>this.chat(e);e.build=()=>this.dress(e)}
  })
  if(this.carry&&g.p.fieldParty)this.carry=null
  if(this.carry){const e=this.travellers.find(e=>e.who===this.carry.who),at=settle(g.p.x+2,g.p.z+1);e.x=at.x;e.z=at.z;this.enlist(e,this.carry.leaveAt);if(this.bond.e)this.bond.e=e;this.carry=null}
 }
 enlist(e,until){this.guest=e;e.guest=true;e.ally=e.cls===6?'Healer':e.cls<2?'Tank':'Damage';e.poi=null;e.field=true;e.leaveAt=until;this.g.befriend(e,true)}
 dress(e){
  const trade={smith:'smith',guard:'warden',keeper:'keeper',child:e.i%2?'farmer':'courier',pedlar:'drover',carter:'drover',escort:'warden',seller:sellers[e.i],stranded:any(['farmer','scribe','baker'])}[e.folk]||(e.folk==='bard'?'keeper':'farmer')
  const m=makeHero({race:e.race,name:e.name,trade,town:e.i}),{limbs,body}=m.userData.rig,held=[]
  // Trade tools come with the clothes. Some hands need something else, or nothing.
  if(['keeper','child','pedlar','stranded','bard','carter'].includes(e.folk)||e.folk==='seller'&&!['baker','herbalist'].includes(sellers[e.i]))for(const l of limbs)if(l.weapon){l.weapon.traverse(o=>o.geometry?.dispose());l.weapon.removeFromParent();l.weapon=null}
  // Whatever they carry stays when the sculpted clothes arrive, and moves to the new hand or back.
  const own=(thing,node,place)=>{thing.traverse(o=>{o.userData.sculpted=true});node.add(thing);held.push([thing,place]);return thing}
  const hold=(thing,hand=0,y=-.55,z=.16)=>{thing.position.set(0,y,z);return own(thing,limbs[hand].arm,'hand'+(hand?'L':'R'))}
  m.userData.dressed=()=>{for(const [thing,place] of held){if(place!=='back'&&place!=='front'){const hand=limbs[place==='handL'?1:0].elbow.getObjectByName(place);hand.add(thing);thing.position.set(0,-.085,.035)}else if(place==='front')thing.position.set(.02,.13,-.31*-1);else thing.position.z-=.06}}
  if(e.folk==='child')m.scale.setScalar(.64)
  if(e.folk==='keeper')hold(broom())
  if(e.folk==='bard'){const l=lute();l.position.set(.02,.2,.33);l.rotation.z=-1.05;own(l,body,'front');m.userData.lute=l}
  if(e.folk==='seller'&&sellers[e.i]!=='herbalist')hold(basket(),1)
  if(e.folk==='guard'||e.folk==='pedlar'){
   const l=m.userData.lantern=hold(lantern(),1);l.visible=this.g.night()>.35
   if(e.folk==='pedlar')own(pack(),body,'back')
  }
  const line={bard:'singer',seller:'trader',pedlar:'trader',carter:'bearer',child:'child'}[e.folk]
  townsperson(m,{race:e.race,name:e.name,trade:e.folk==='seller'&&['baker','herbalist'].includes(sellers[e.i])?sellers[e.i]:line||trade,town:e.i,child:e.folk==='child'})
  return m
 }
 goalFor(e){
  const {g}=this,h=g.hour(),list=placesOf(e.i),party=this.fest?.i===e.i&&!['guard','bard'].includes(e.folk),find=k=>list.filter(q=>q.kind===k),wet=g.sky().rain>.35||g.sky().kind==='blizzard'||g.sky().kind==='dust'
  const spot=(k,n=0)=>find(k)[n%max(1,find(k).length)]||find('square')[0]||list[0]
  if(party)return e.audience??={kind:'song',x:spot('bench').x,z:spot('bench').z}
  if(e.folk==='guard'){const posts=[...find('post'),...find('square')];return posts[floor((h*60/26+e.i)%posts.length)]||list[0]}
  if(e.folk==='child')return wet||!between(h,8,20)?null:h>18.3?(e.audience??={kind:'song',x:spot('bench').x,z:spot('bench').z}):find('square')[floor((h*60/9)%max(1,find('square').length))]||spot('well')
  // Songs by the bench from late afternoon. Whoever has finished work comes to listen.
  const stage=spot('bench'),song=between(h,17.4,this.fest?.i===e.i?23.2:22.4)&&!wet
  if(e.folk==='bard')return song?stage:wet||!between(h,10.5,17.4)?null:h<14?spot('square',1):spot('well')
  const [open,close]={smith:[6.6,18],seller:[6,17.5],keeper:[8,20.8]}[e.folk]
  if(between(h,open,close)){
   if(wet)return e.folk==='keeper'?null:spot('inn')
   return e.folk==='smith'?spot('forge'):e.folk==='seller'?spot('stall'):h<11?spot('square'):h<14?spot('well'):h<17.5?spot('bench'):spot('square',1)
  }
  if(song&&between(h,close,21.4))return e.audience??={kind:'song',x:stage.x,z:stage.z}
  if(!wet&&between(h,close,e.folk==='keeper'?21:21.6))return e.folk==='smith'?spot('well'):spot('square',2)
  return null
 }
 // Beside a workplace, on the side the tool faces.
 stand(q,e){
  const off={forge:[1.05,1.75],stall:[0,-1.9],well:[1.7,1],bench:[.4,1.5],inn:[0,0],square:[0,0],post:[0,0]}[q.kind]||[0,0]
  // Listeners make a half circle in front of the bard.
  if(q.kind==='song'){const at=settle(q.x+.4,q.z+1.5),a=atan2(centres[e.i][0]-at.x,centres[e.i][1]-at.z)+({smith:-.9,seller:-.3,keeper:.85,child:.3}[e.folk]??0);return settle(at.x+3.1*sin(a),at.z+3.1*cos(a))}
  // People who share a spot stand around it, never inside each other.
  const own={smith:0,seller:1.26,keeper:2.51,child:3.77,guard:5.03,bard:.6}[e.folk]??0,shared=['square','post','inn'].includes(q.kind)||q.kind==='well'&&e.folk==='smith'
  return settle(q.x+off[0]+(shared?1.25*sin(own):0),q.z+off[1]+(shared?1.25*cos(own):0))
 }
 say(e,line,seconds=4.6){e.speech=line;e.speechUntil=this.g.time()+seconds;if(e.label)e.label.said=null;if(!e.prop)this.voice(e,line)}
 // The voice suits the speaker. The line sets how long the mouth keeps moving.
 voice(e,line=''){
  if(!e.m)return
  const n=e.folk==='child'||/^(Little|Young)/.test(e.name)?3:bright.has(e.name.split(',')[0])?2:e.race===3||e.race===4?0:1,long=min(3.6,.7+line.length*.032)
  const pitch=.93+(e.name.length*7+e.name.charCodeAt(0))%9*.018
  for(let k=0;k*1.25<long-.5;k++)this.g.play('talk'+n,{x:e.x,z:e.z,pitch,delay:k*1.3,reach:9})
  // The pose clock runs ahead by e.v, so people never move in step.
  e.m.userData.talk=this.g.time()+(e.v||0)+long
 }
 remark(e){
  const {g}=this,{kind,rain}=g.sky(),h=g.hour(),p=g.p,pool=[]
  if(p.hp<g.health()*.4)return any(remarks.hurt)
  // People who live here talk about what the hero did here.
  if(!e.road&&e.key&&random()<.45){const own=recall(p,e.i,e);if(own.length)return any(own)}
  if(this.praise>g.time())pool.push(...remarks.saved,...remarks.saved)
  if(kind==='storm')pool.push(...remarks.storm);else if(rain>.3)pool.push(...remarks.rain)
  if(kind==='snow'||kind==='blizzard')pool.push(...remarks.snow)
  if(kind==='dust')pool.push(...remarks.dust)
  if(kind==='ash'||kind==='firestorm')pool.push(...remarks.ash)
  if(h>5&&h<7.6)pool.push(...remarks.dawn);if(h>17.8&&h<20)pool.push(...remarks.dusk);if(h>21||h<5)pool.push(...remarks.night)
  if(this.fest?.i===e.i)return any(lanterns)
  if(callings[p.cls]&&random()<.4)pool.push(...callings[p.cls])
  if(p.level<4)pool.push(remarks.low[0],remarks.low[1]);if(p.level>=45)pool.push(...remarks.high)
  return pool.length?any(pool):null
 }
 // A word on the road.
 chat(e){
  const {g}=this;this.face(e,g.p);e.pause=g.time()+4.5;if(e.leader?.leader)e.leader.leader.pause=e.pause
  this.say(e,random()<.35&&this.rumour(g.zone(e.x,e.z))||e.lines[e.turn++%e.lines.length],5);g.sound('page')
 }
 // Hold the line against event foes, close to one spot.
 spar(e,dt){
  const {g}=this,foe=this.event?.foes.filter(f=>f.active&&!f.wait&&!f.dead&&f.hp>0).sort((a,b)=>hypot(a.x-e.x,a.z-e.z)-hypot(b.x-e.x,b.z-e.z))[0]
  if(!foe){this.face(e,g.p);return false}
  return this.brawl(e,foe,dt,4)
 }
 // Helpers wear a foe down but leave the last third to the hero.
 brawl(e,foe,dt,pace){
  const {g}=this,reach=[2,4,5,6,8].includes(e.cls)?7:2.3
  if(hypot(foe.x-e.x,foe.z-e.z)>reach)return this.walk(e,foe,pace,dt,reach-.1)
  this.face(e,foe)
  if(g.time()>(e.next||0)){e.next=g.time()+1.8;g.attack(e,foe,0,()=>{if(foe.hp>foe.max*.35)foe.hp-=foe.max*.06})}
  return false
 }
 trades(e){return e.folk==='smith'||e.folk==='seller'}
 talk(e){
  const {g}=this,{p}=g
  if(this.exchange?.pair.includes(e))this.exchange=null
  this.face(e,p);e.pause=g.time()+5
  let line=welcome(p,e.key)||(random()<.42?this.remark(e):null)
  if(!line&&p.completed?.includes(e.i)&&random()<.4)line=any(after[e.i])
  if(!line&&random()<.3)line=this.rumour(e.i)
  line??=e.lines[e.turn++%e.lines.length]
  this.say(e,line,5.4);g.sound('page')
  p.met??=[]
  if(!p.met.includes(e.key)){
   p.met.push(e.key);g.earn(g.need()*.02,1)
   const here=p.met.filter(k=>k.startsWith(e.i+'/')).length
   if(here===people[e.i].length){g.earn(g.need()*.1,12+g.levelOf(e.i)*2);g.sound('discover');g.later(()=>g.announce('Friend of '+g.land(e.i),'You have met everyone who lives here. Experience and gold earned.',4200),4700)}
  }
  g.save();return line
 }
 rumour(i){
  const {p}=this.g,m=this.travellers.find(e=>e.folk==='pedlar'),list=[]
  if(this.event)list.push('Did you hear? '+eventNames[this.event.kind]+', not far from here.')
  if(!p.found.includes(i))list.push('A coffer went missing '+way(i,'chest')+' of town. Finders keepers, I say.')
  if(!p.rares.includes(i))list.push('Something rare hunts '+way(i,'rare')+' of here. It carries a key.')
  if(m&&!m.m)list.push('Marlo the Pedlar? Last I heard, on the road near '+this.g.land(this.g.zone(m.x,m.z))+'.')
  const hint=slip(p,i);if(hint)list.push(hint,hint)
  const door=doorSlip(p,i);if(door)list.push(door)
  if(i===coachLand&&dined(p))list.push(...gossip(p.dinner))
  return list.length?any(list):null
 }
 face(e,o){if(e.m)e.turnTo=atan2(o.x-e.x,o.z-e.z)}
 // Walk toward a point and slide around whatever is in the way.
 walk(e,to,speed,dt,stop=.3){
  const d=hypot(to.x-e.x,to.z-e.z)
  if(d<=stop)return false
  const straight=atan2(to.x-e.x,to.z-e.z),reach=min(1.3,d),{p}=this.g,gap=hypot(p.x-e.x,p.z-e.z)
  // Step around walls, and around the hero.
  const ok=a=>allowed(e.x+sin(a)*reach,e.z+cos(a)*reach)&&allowed(e.x+sin(a)*.45,e.z+cos(a)*.45)&&(to===p||gap>2.2||hypot(p.x-e.x-sin(a)*.5,p.z-e.z-cos(a)*.5)>min(1.1,gap-.02))
  let a=straight
  if(!ok(a)){
   e.side??=random()<.5?1:-1;let found=false
   for(const o of [.5,1,1.5,2,2.5])for(const s of [e.side,-e.side])if(!found&&ok(straight+o*s)){a=straight+o*s;e.side=s;found=true}
   if(!found)return false
   e.detour=this.g.time()+.7
  }else if((e.detour??0)<this.g.time())e.side=undefined
  const n=min(speed*dt,d);e.x+=sin(a)*n;e.z+=cos(a)*n;e.turnTo=a
  return true
 }
 turn(e,dt){if(e.m&&e.turnTo!=null)e.m.rotation.y+=wrap(e.turnTo-e.m.rotation.y)*min(1,dt*7)}
 // One frame for a visible person. Returns true while walking.
 drive(e,dt){
  if(e.paws)return this.pet(e,dt)
  if(e.goat){diversions.strays.drive(this,e,dt);return false}
  if(e.folk==='camper'){const moving=this.fireside.drive(e,dt);if(!e.seat)this.turn(e,dt);return moving}
  const moving=this.act(e,dt);this.turn(e,dt)
  if(e.folk==='bard'){
   const h=this.g.hour(),c=this.goalFor(e)
   e.playing=!moving&&!!c&&between(h,17.4,this.fest?.i===e.i?23.2:22.4)&&e.arrived===c&&!this.g.near().some(b=>b.enemy&&b.active&&hypot(b.x-e.x,b.z-e.z)<14)
   if(e.playing){const fest=this.fest?.i===e.i;this.g.perform(fest?'t'+e.i:['r'+e.i,'t'+e.i],strings[e.i],e.x,e.z,fest)}
  }
  const lamp=e.m?.userData.lantern;if(lamp)lamp.visible=this.g.night()>.35
  return moving
 }
 // --- Neighbours talking to each other ---
 chatter(){
  const {g}=this,{p}=g,now=g.time(),c=this.exchange
  if(c){
   // Stop if either walks off or the hero has something more pressing to do.
   if(!c.pair.every(e=>e.m&&!e.away)||!g.calm()||hypot(c.pair[0].x-c.pair[1].x,c.pair[0].z-c.pair[1].z)>7){this.exchange=null;return}
   if(now<c.next)return
   if(c.turn>=c.lines.length){this.exchange=null;return}
   const e=c.pair[c.turn%2],line=c.lines[c.turn++],wait=1.5+line.length*.055
   for(const f of c.pair)f.pause=now+wait+.6;this.say(e,line,wait+.5);this.hushed=now+wait+1;c.next=now+wait;return
  }
  if(now<(this.nextChatter??0)||this.hushed>now||!g.calm())return
  this.nextChatter=now+2;const i=g.zone(p.x,p.z),here=this.folk.filter(e=>e.i===i&&e.m&&!e.away&&!e.playing&&!(e.pause>now)&&hypot(e.x-p.x,e.z-p.z)<13)
  const list=banter[i].filter(b=>b!==this.lastBanter).map(b=>({b,pair:[here.find(e=>e.folk===b[0]),here.find(e=>e.folk===b[1])]})).filter(({pair:{0:a,1:b}})=>a&&b&&hypot(a.x-b.x,a.z-b.z)<5.5&&min(hypot(a.x-p.x,a.z-p.z),hypot(b.x-p.x,b.z-p.z))>2.4)
  if(!list.length)return
  const {b,pair}=any(list);this.lastBanter=b;this.exchange={pair,lines:b.slice(2),turn:0,next:now};this.nextChatter=now+38+random()*40
 }
 // --- Cats and dogs ---
 pet(e,dt){
  const {g}=this,now=g.time(),{p}=g,[a,b]=centres[e.i],d=hypot(p.x-e.x,p.z-e.z),dog=pets[e.i].kind==='dog',night=between(g.hour(),21.5,6),home=hypot(p.x-a,p.z-b)<36
  let speed=0,mood='sit'
  const go=(to,pace,stop)=>{const x=e.x,z=e.z;if(this.walk(e,to,pace,dt,stop)){speed=hypot(e.x-x,e.z-z)/max(dt,.001);mood='walk';return true}}
  if(e.happy>now){mood='happy';this.face(e,p)}
  else if(e.friend>now&&home){if(d>2.4)go(p,d>6?6:3.6,2);else this.face(e,p)}
  else if(night)mood='nap'
  // A dog trots over to see who has arrived. A cat only watches.
  else if(dog&&d<11&&d>2.6&&(e.met??0)<now){if(!go(p,3.4,2.5))e.met=now+40}
  else if(d<2.8&&dog&&(e.met??0)<now){e.met=now+70+random()*50;e.rest=now+5;this.face(e,p);g.play('bark',{x:e.x,z:e.z,reach:8})}
  else if(now>e.rest){
   if(!go(e.spot,1.3,.4)){const q=any(placesOf(e.i).filter(q=>['square','well','bench','stall','home'].includes(q.kind)));e.spot=settle(q.x+(random()-.5)*5,q.z+(random()-.5)*5);e.rest=now+9+random()*16}
  }else if(d<6)this.face(e,p)
  this.turn(e,dt);posePet(e.m,dt,now,mood,speed);return false
 }
 greetPet(e){
  const {g}=this,{p}=g,now=g.time(),{name,kind}=pets[e.i]
  if(e.happy>now)return
  e.happy=now+2.6;e.friend=now+50;this.say(e,'♥ ♥ ♥',2.4)
  g.play(kind==='dog'?'bark':'meow',{x:e.x,z:e.z});if(kind==='cat')g.play('purr',{x:e.x,z:e.z,delay:.7})
  p.pets??=[]
  // From level 3 one that likes you can come along for good.
  if(!p.pal&&!p.trial&&p.level>=3)g.later(()=>g.adopt?.(e),1900)
  if(p.pets.includes(e.i))return
  p.pets.push(e.i);g.earn(g.need()*.02,1);g.save()
  const all=p.pets.length===pets.length
  if(all)g.earn(g.need()*.12,60)
  g.later(()=>g.announce(all?'Friend to every paw':name+' likes you',all?'You have greeted the cat or dog of all eight towns. Experience and gold earned.':'Towns with a new friend: '+p.pets.length+' of '+pets.length+'.',3600),all?2600:1500)
 }
 // Small gestures laid over the walk and idle poses.
 pose(e,time,talking){
  const f=e.m?.userData.rig,arm=k=>f.limbs[k].arm.rotation
  if(!f)return
  if(e.folk==='camper')this.fireside.pose(e,time,talking)
  else if(e.folk==='bard'){
   const play=e.playing?1:0,q=time*7.4
   arm(0).set(-.95+play*.1*sin(q),0,.62+play*.08*sin(q*.5));arm(1).set(-1.25,0,-.42-play*.06*sin(q*.25))
   if(play)f.body.rotation.z=.05*sin(time*2.1)
  }else if(this.fest?.i===e.i&&e.arrived?.kind==='song'&&!(e.speechUntil>time)){
   // Dancing: a step on every beat, with a clap or raised arms by turns.
   const q=time*6.4+(e.v||0),bar=floor(q/12.57)%3
   e.m.position.y+=.09*abs(sin(q));f.body.rotation.y+=.2*sin(q*.5);f.body.rotation.z=.09*sin(q)
   if(bar===0){arm(0).set(-1.35,0,.35+.3*abs(sin(q)));arm(1).set(-1.35,0,-.35-.3*abs(sin(q)))}else if(bar===1){arm(0).set(-.3,0,-2.5+.25*sin(q));arm(1).set(-.3,0,2.5+.25*sin(q))}else{arm(0).x=.7*sin(q);arm(1).x=-.7*sin(q)}
  }else if(e.wave>time)arm(1).set(-.25,0,2.35+.3*sin(time*11))
  else if(e.playful>time)f.body.rotation.z=.12*sin(time*7)
 }
 act(e,dt){
  const {g}=this,now=g.time(),{p}=g,near=hypot(p.x-e.x,p.z-e.z)
  if(e.leader){
   const d=hypot(e.leader.x-e.x,e.leader.z-e.z)
   // Far from the hero, a cart that falls behind catches up at once.
   if(d>9&&near>30){const s=settle(e.leader.x,e.leader.z-1.5);e.x=s.x;e.z=s.z;return false}
   if(e.pause>now){this.face(e,p);return false}
   const pace=d>e.gap+1.2?3.4:1.8
   if(this.walk(e,e.leader,pace,dt,e.gap)){e.jam=0;return true}
   if(d<=e.gap+.6)return false
   // Wedged against something. Squeeze past it in a straight line.
   if((e.jam=(e.jam||0)+dt)<3)return false
   const a=atan2(e.leader.x-e.x,e.leader.z-e.z);e.x+=sin(a)*pace*dt;e.z+=cos(a)*pace*dt;e.turnTo=a;return true
  }
  if(e.prop)return false
  if(e.racer)return diversions.race.drive(this,e,dt)
  if(e.hold)return this.spar(e,dt)
  if(e.escort)return this.follow(e,dt)
  // Danger first. Townsfolk run home and guards hold their ground.
  const foe=g.near().find(b=>b.enemy&&b.active&&!b.wait&&hypot(b.x-e.x,b.z-e.z)<8)
  if(foe&&!['guard','rover','carter'].includes(e.folk)){
   if(!e.scared){e.scared=true;this.say(e,any(['Look out!','Not again!','Help!']),2.2)}
   const a=atan2(e.x-foe.x,e.z-foe.z);return this.walk(e,settle(e.x+sin(a)*5,e.z+cos(a)*5),4.4,dt)
  }
  e.scared=false
  if(e.folk==='guard'){
   // The watch leaves its post for common beasts that follow the hero to town. Named foes are the hero's fight.
   const [a,b]=centres[e.i],threat=g.near().filter(f=>f.enemy&&f.active&&!f.wait&&!f.dead&&f.hp>0&&!f.boss&&!f.elite&&!f.rare&&!f.rival&&!f.champion&&!f.duel&&hypot(f.x-a,f.z-b)<34&&hypot(f.x-e.x,f.z-e.z)<38).sort((m,n)=>hypot(m.x-e.x,m.z-e.z)-hypot(n.x-e.x,n.z-e.z))[0]
   if(threat){
    if(!e.duty){e.duty=true;e.pause=0;this.say(e,any(remarks.alarm),2.6)}
    e.arrived=null;return this.brawl(e,threat,dt,5.6)
   }
   if(e.duty){e.duty=false;if(near<16)this.say(e,any(remarks.relief),3.4)}
  }
  if(e.pause>now){const c=this.exchange?.pair;this.face(e,c?.includes(e)?c[c[0]===e?1:0]:p);return false}
  // A passer-by greets the hero now and then.
  if(near<5.5&&(e.greet??0)<now&&(this.hushed??0)<now&&g.calm()){
   e.greet=now+50+random()*70
   // One voice at a time, so greetings never pile up on a small screen.
   if(random()<.7){this.hushed=now+5.2;this.say(e,e.folk==='pedlar'?any(e.lines):this.remark(e)||e.lines[e.turn++%e.lines.length]);e.pause=now+(e.road?2.4:1.6);if(e.folk!=='bard')e.wave=now+1.5;this.face(e,p);return false}
  }
  if(e.road)return this.travel(e,dt)
  if(e.folk==='stranded')return false
  const goal=this.goalFor(e)
  if(!goal){
   if(this.walk(e,e.home,2,dt,.5))return true
   e.away=true;return false
  }
  if(e.arrived!==goal||hypot(e.x-this.spotOf(e,goal).x,e.z-this.spotOf(e,goal).z)>3.2){
   const to=this.spotOf(e,goal)
   if(this.walk(e,to,e.folk==='child'?3.8:e.folk==='guard'?1.6:1.9,dt,.4))return true
   e.arrived=goal
  }
  return this.work(e,goal,now)
 }
 spotOf(e,goal){if(e.spotFor!==goal){e.spotFor=goal;e.spot=this.stand(goal,e)}return e.spot}
 work(e,goal,now){
  const {g}=this
  if(goal.kind==='song'){
   const b=this.folk.find(f=>f.i===e.i&&f.folk==='bard');if(b)this.face(e,b)
   if((e.beat??0)<now){e.beat=now+6+random()*16;if(b?.playing&&random()<.3&&this.hushed<now){this.hushed=now+4;this.say(e,any(remarks.song),3)}}
   return false
  }
  if(e.folk==='bard'&&e.playing){this.face(e,{x:centres[e.i][0],z:centres[e.i][1]});return false}
  if(goal.kind==='forge'||goal.kind==='stall'||goal.kind==='well'||goal.kind==='bench')this.face(e,goal.kind==='stall'?{x:e.x,z:e.z+4}:goal)
  if((e.beat??0)>now)return false
  const job=e.folk==='smith'&&goal.kind==='forge'?['anvil',1.05,0,1.5]:e.folk==='keeper'&&['square','well'].includes(goal.kind)?['broom',.9,0,1.7]:null
  if(job){const [name,length,action,gap]=job;g.cue(e.m,action,length);g.play(name,{x:e.x,z:e.z,delay:length*.48,bus:'ambience',reach:13});e.beat=now+gap+(random()<.14?4:0)}
  else{e.beat=now+3+random()*5;if(e.folk==='seller'&&goal.kind==='stall')g.cue(e.m,4,1.3);else e.turnTo=(e.turnTo??0)+(random()-.5)*1.4}
  return false
 }
 travel(e,dt){
  const path=route(),n=path.length,{g}=this
  if(e.wheels&&(e.creak??0)<g.time()&&!(e.rest>g.time())&&!(e.pause>g.time())){e.creak=g.time()+1.15;g.play('wagon',{x:e.x,z:e.z,bus:'ambience',reach:10,gain:.7})}
  if(e.folk==='rover'){
   const foe=g.near().find(b=>b.enemy&&!b.wait&&!b.boss&&!b.elite&&!b.rare&&!b.event&&hypot(b.x-e.x,b.z-e.z)<6)
   if(foe){
    const reach=[2,4,5,6,8].includes(e.cls)?5:2.3
    if(hypot(foe.x-e.x,foe.z-e.z)>reach)return this.walk(e,foe,3.4,dt,reach-.1)
    this.face(e,foe)
    if(g.time()>(e.next||0)){e.next=g.time()+1.9;g.attack(e,foe,0,()=>{if(foe.active&&foe.hp>foe.max*.2)foe.hp-=foe.max*.05})}
    return false
   }
  }
  const q=path[e.step]
  if(e.rest>g.time())return false
  // A driver waits for the cart, and stops when something is on the road.
  if(e.wheels&&e.cart?.m&&hypot(e.cart.x-e.x,e.cart.z-e.z)>5.5)return false
  if(e.wheels&&g.near().some(b=>b.enemy&&b.active&&hypot(b.x-e.x,b.z-e.z)<9))return false
  if(this.walk(e,q,e.speed,dt,.8)){e.stuck=0;return true}
  if(hypot(q.x-e.x,q.z-e.z)>1.2&&(e.stuck=(e.stuck||0)+dt)<2)return false
  e.stuck=0
  if(q.town>=0)e.rest=g.time()+(e.stay||(e.folk==='pedlar'?75:18))
  e.step=(e.step+e.dir+n)%n;return true
 }
 // Everyone out of sight moves by arithmetic.
 distant(dt){
  const {g}=this,path=route(),n=path.length
  for(const e of this.travellers){
   if(e.m||e.guest)continue
   if(e.leader){const q=path[(e.head.step-e.head.dir*e.behind+n)%n];e.x=q.x;e.z=q.z;e.i=g.zone(q.x,q.z);continue}
   if(e.rest>g.time())continue
   e.progress=(e.progress||0)+dt*e.speed
   while(e.progress>3.9){e.progress-=3.9;e.step=(e.step+e.dir+n)%n;const q=path[e.step];e.x=q.x;e.z=q.z;if(q.town>=0){e.rest=g.time()+(e.stay||(e.folk==='pedlar'?75:18));break}}
   e.i=g.zone(e.x,e.z)
  }
  for(const e of this.folk){
   const goal=this.goalFor(e)
   if(e.away&&goal){e.away=false;e.arrived=null;if(!e.m){e.x=e.home.x;e.z=e.home.z}}
   if(!e.m&&!e.away){if(goal){const s=this.spotOf(e,goal);e.x=s.x;e.z=s.z;e.arrived=goal}else{e.away=true}}
  }
 }

 // --- Adventurers ---
 meet(e){
  const {g}=this;this.face(e,g.p);e.pause=g.time()+7
  const line=e.turn++%2===0&&hail(g.p,e.name)||e.lines[e.turn%e.lines.length],known=bondOf(g.p,e.name),all=bonds[e.name]?.length;this.say(e,line,6)
  const can=!g.p.fieldParty&&!this.guest
  g.dialog(e.name,'<p>'+line+'</p><p class="tile">'+(this.guest?this.guest.name+' already travels with you.':g.p.fieldParty?'Your field companions already travel with you.':'Adventurers fight beside you for a while, then return to their own road.')+(all?known>=all?' You are true friends.':' They have '+(known?'more of ':'')+'a story to tell on the way.':'')+'</p><div class="row">'+(can?g.button('folk-join','Travel together'):'')+g.button('close','Farewell')+'</div>')
  this.speaking=e
 }
 join(){
  const e=this.speaking,{g}=this
  if(!e||this.guest||g.p.fieldParty)return g.close()
  const friend=bondOf(g.p,e.name)>=bonds[e.name]?.length;this.enlist(e,g.time()+(friend?600:420));this.bond.start(e);this.say(e,e.who.join,5);g.close();g.sting('event');g.announce(e.name+' joins you','Your companion for the next '+(friend?'ten':'seven')+' minutes in the open world.',3400)
 }
 part(){
  const e=this.guest,{g}=this
  if(!e)return
  g.befriend(e,false);e.guest=false;e.down=0;e.hp=e.max;e.ally=undefined;e.field=false;e.poi='folk';this.guest=null
  let best=0,d=1e9;route().forEach((q,k)=>{const r=hypot(q.x-e.x,q.z-e.z);if(r<d){d=r;best=k}});e.step=best
  this.say(e,any(['This is my turning. Good hunting.','We should do that again.','Keep the ears as a souvenir.']),6)
 }

 // --- The pedlar ---
 stock(){
  const {g}=this,day=floor((g.p.played||0)/1440)+'/'+floor(g.p.level/2)
  if(this.stockDay!==day){this.stockDay=day;this.goods=g.goods()}
  return this.goods
 }
 trade(e){
  const {g}=this;this.face(e,g.p);e.pause=g.time()+20;this.speaking=e
  const goods=this.stock(),off=this.praise>g.time()?.8:1
  g.dialog(e.name,'<p>'+any(e.lines)+(off<1?' For the hero of the road, a fifth off.':'')+'</p>'+goods.map((o,k)=>'<div class="tile ware"><b style="color:'+o.colour+'">'+o.item.name+'</b><small>'+o.note+'</small>'+(o.sold?'<span>Sold</span>':g.button('folk-buy'+k,Math.ceil(o.price*off)+' gold',g.p.gold<Math.ceil(o.price*off)))+'</div>').join('')+'<p>You carry '+g.p.gold+' gold. New stock every few minutes and at each new level.</p><div class="row">'+g.button('close','Leave')+'</div>')
 }
 buy(k){
  const o=this.goods?.[k],{g}=this,cost=o&&Math.ceil(o.price*(this.praise>g.time()?.8:1))
  if(!o||o.sold||g.p.gold<cost)return
  g.p.gold-=cost;o.sold=true;g.receive(o.item);g.sound('coin');g.save();this.trade(this.speaking)
 }
 action(name){if(name==='join')this.join();else if(name.startsWith('buy'))this.buy(+name.slice(3))}

 // --- Lantern night ---
 festivity(dt){
  const {g}=this,{p}=g,h=g.hour(),i=g.zone(p.x,p.z),[a,b]=centres[i],near=hypot(p.x-a,p.z-b),show=g.festival?.(),wet=g.sky().rain>.3||['blizzard','dust','firestorm'].includes(g.sky().kind)
  if(this.fest){
   const f=this.fest
   if(!between(h,18.4,23)||wet||f.i!==i||near>75){
    show?.stop();g.drop(f.basket);this.fest=null;if(near<60)g.announce('The lanterns burn low',wet?'Rain has sent everyone home.':'Good night, '+g.land(i)+'.',2600);return
   }
   // Neighbours send up lanterns of their own.
   if((f.next-=dt)<0){f.next=3+random()*5;const e=any(this.folk.filter(e=>e.i===i&&e.m&&!e.away));if(e)show?.release(e.x,e.z)}
   return
  }
  if(!show||wet||near>34||!between(h,18.6,21.4)||!g.calm()||this.event)return
  // One roll per town each evening. A hero's first evening in a town is always lucky.
  const key=i+'/'+floor((p.played||0)/1440);if(this.rolled===key)return
  this.rolled=key;const back=this.resume===i;this.resume=null;if(!back&&p.fests?.includes(i)&&random()>.4)return
  this.celebrate(i)
 }
 celebrate(i){
  const {g}=this,[a,b]=centres[i],list=placesOf(i),q=list.find(q=>q.kind==='bench')||list[0],at=this.stand(q,{folk:'bard',i}),s=settle(at.x+(a-at.x)*.35+2.2,at.z+(b-at.z)*.35+1)
  const basket=g.unit({...s,i,name:'Paper lanterns',folk:'prop',far:50});Object.assign(basket,{prop:true,low:1.7,poi:'folk',verb:'Light one of the ',build:()=>props.paper(),use:()=>this.lift(basket)})
  this.fest={i,basket,next:2};g.festival()?.start(at,{x:a,z:b});g.sting('region');g.announce('Lantern night in '+g.land(i),'Music, lights and fireworks. Send up a lantern of your own.',4200)
 }
 lift(e){
  const {g}=this,{p}=g,now=g.time();if((e.again??0)>now)return
  e.again=now+1.6;g.festival()?.release(p.x,p.z);g.sound('heal');p.fests??=[]
  if(!p.fests.includes(e.i)){p.fests.push(e.i);g.earn(g.need()*.03,5);g.save();g.notify('Your lantern joins the others. Lantern nights: '+p.fests.length+' of 8.',3200)}
 }
 // --- Events ---
 begin(kind,at){
  const {g}=this,{p}=g,i=g.zone(at.x,at.z),level=g.fieldLevel(i),ev={kind,x:at.x,z:at.z,i,until:g.time()+170,units:[],foes:[]}
  this.event=ev
  const thing=(name,extra={})=>{const e=g.unit({x:at.x,z:at.z,i,name:extra.name||'',far:60,folk:'prop',...extra});e.prop=true;e.build=()=>name==='cart'?wagon(i):props[name](i);ev.units.push(e);return e}
  const foe=(n,opts)=>{for(let k=0;k<n;k++){const a=k*2.2+random(),s=settle(at.x+sin(a)*3.4,at.z+cos(a)*3.4),e=g.unit({...s,i,enemy:true,level,event:true,...opts(k)});ev.units.push(e);ev.foes.push(e)}}
  if(diversions[kind])diversions[kind].begin(this,ev,{thing,settle,route,rovers})
  else if(kind==='ambush'){
   ev.goal='Defend the cart';thing('cart',{name:'Merchant cart'})
   const s=settle(at.x+1.9,at.z),m=g.unit({...s,i,name:any(['Bettany','Joss','Old Rennick','Farida']),cls:7,race:0,folk:'stranded',far:40});m.build=()=>this.dress(m);m.pause=1e9;m.lines=['You came out of nowhere!'];ev.units.push(m);ev.saved=m;this.say(m,'Over here! Help!',12)
   foe(3,k=>({name:'Road prowler',kind:g.beast(i,k),factor:1.05,force:.8}))
  }else if(kind==='stand'){
   const who=any(rovers.filter(r=>r!==this.guest?.who)),s=settle(at.x,at.z),m=g.unit({...s,i,name:who.name,cls:who.cls,race:who.race,folk:'rover',far:44})
   ev.goal='Fight beside '+(who.name.startsWith('Ser ')?who.name.split(' ').slice(0,2).join(' '):who.name.split(' ')[0]);m.hold=true;m.lines=who.lines;m.build=()=>roamer({cls:who.cls,race:who.race,name:who.name,simple:true,gear:{shoulders:{tier:3,rarity:3},chest:{tier:3,rarity:3},weapon:{rarity:3}}});ev.units.push(m);ev.saved=m
   this.say(m,'A little help? There were only two a minute ago.',9)
   foe(4,k=>({name:'Road prowler',kind:g.beast(i,k),factor:1.15,force:.7}))
  }else if(kind==='star'){
   ev.goal='Reach the star before it cools';const s=thing('star',{name:'Fallen star'});s.poi='folk';s.verb='Touch the ';s.use=()=>ev.foes.some(e=>!e.wait)?g.notify('The Shardlings guard it. Defeat them first.'):this.finish('The star gives up its light.')
   foe(2,()=>({name:'Starborn Shardling',kind:3,factor:1.25,force:.9}));g.play('star',{x:at.x,z:at.z,reach:60,priority:true})
  }else if(kind==='lost'){
   const [a,b]=centres[i];ev.goal='Bring them to town';ev.until+=140
   const m=g.unit({x:at.x,z:at.z,i,name:any(['Little Ansel','Grandmother Ivy','Tilda','Young Marek']),cls:6,race:0,folk:'stranded',far:60});m.build=()=>this.dress(m);m.poi='folk';m.verb='Help ';m.lines=['Which way is town?'];ev.units.push(m)
   m.use=()=>{m.escort=true;m.poi=null;ev.x=a;ev.z=b;ev.town=true;this.say(m,'Thank you. Not too fast, please.',5);g.announce(m.name,'Lead the way to town and stay close.',3200)}
   this.say(m,'Hello? Is anyone there?',12)
  }else if(kind==='frenzy'){ev.goal='Bring it down';foe(1,()=>({name:'Frenzied '+g.beastName(i),kind:g.beast(i,0),factor:4.4,force:1.35,elite:true}))}
  else if(kind==='wisp'){
   ev.goal='Follow the light';ev.hops=4;const w=thing('wisp',{name:'Will-o’-wisp'});w.wisp=true;ev.wisp=w;ev.until+=60
  }else if(kind==='duel'){
   const who=any(rovers.filter(r=>r!==this.guest?.who));ev.goal='Speak to '+who.name.split(' ')[0]
   const s=settle(at.x,at.z),m=g.unit({...s,i,name:who.name+', challenger',cls:who.cls,race:who.race,folk:'rover',far:44});m.poi='folk';m.verb='Duel ';m.pause=1e9;m.build=()=>roamer({cls:who.cls,race:who.race,name:who.name,simple:true,gear:{shoulders:{tier:4,rarity:3},weapon:{rarity:3}}});ev.units.push(m);m.lines=who.lines
   this.say(m,'You there! Care to test that arm?',9)
   m.use=()=>{
    g.drop(m);const e=g.unit({x:m.x,z:m.z,i,enemy:true,name:who.name,level,bg:true,cls:who.cls,race:who.race,factor:2.3,force:.72,event:true});e.duel=true;e.active=true;ev.units.push(e);ev.foes.push(e);ev.goal='Win the duel';ev.until=g.time()+100;g.sting('event')
   }
  }
  g.sting('event');g.announce(eventNames[kind],ev.goal,3400)
 }
 choose(){
  const {g}=this,night=g.night()>.6,i=g.zone(g.p.x,g.p.z),pool=[['ambush',3.4],['stand',2.6],['lost',2.4],['frenzy',2.4],['duel',g.p.level>=4?1.6:0],['strays',night||i===2||i===6?0:2.2],['race',1.7],['wisp',night?3.4:0],['star',night?(i===3?6:2.4):0]].filter(([k,w])=>w&&k!==this.kind)
  let n=random()*pool.reduce((s,{1:w})=>s+w,0);for(const [k,w] of pool){n-=w;if(n<=0)return k}
  return 'ambush'
 }
 // A clear, reachable spot near a road, out of town and ahead of the hero.
 site(){
  const {p}=this.g,i=this.g.zone(p.x,p.z),[a,b]=centres[i];let best=null
  for(let k=0;k<70;k++){
   const t=random()*6.283,r=30+random()*26,x=p.x+sin(t)*r,z=p.z+cos(t)*r
   if(this.g.zone(x,z)!==i||hypot(x-a,z-b)<31||hypot(x-(a+46),z-(b-40))<17||hypot(x-(a-46),z-(b-40))<17||abs(x)<24)continue
   let clear=true;for(let q=0;q<6.2&&clear;q+=.9)clear=allowed(x+3*sin(q),z+3*cos(q))
   if(!clear)continue
   const cost=max(0,road(x,z)-4)+random()*4;if(!best||cost<best.cost)best={x,z,cost}
  }
  return best
 }
 finish(line){
  const ev=this.event,{g}=this
  if(!ev||ev.done)return
  ev.done=true;ev.until=g.time()+9;this.kind=ev.kind
  const cap=min(g.p.level,g.levelOf(ev.i+1)-1);g.earn(g.needAt(cap)*.045,8+g.levelOf(ev.i)*2)
  g.loot({level:min(g.p.level+1,g.levelOf(ev.i+1)),rarity:random()<.2?2:1})
  g.p.deeds=(g.p.deeds||0)+1;this.praise=g.time()+420;g.helped?.(ev.i,ev.kind)
  g.sting('chapter');g.announce(eventNames[ev.kind]+' · Complete',line,3800)
  if(ev.saved){ev.saved.pause=1e9;ev.until+=4;const thanks=ev.kind==='strays'?'Look at that. They never listen to me.':ev.kind==='stand'?'Four! I told you it was four. Next drink is mine.':'I owe you more than I can carry. Take what I can.'
   // The thanks wait for the banner to clear.
   g.later(()=>{if(this.event===ev)this.say(ev.saved,thanks,6)},4000)}
  g.save()
 }
 end(quiet=false){
  const ev=this.event,{g}=this
  if(!ev)return
  if(!ev.done&&!quiet)g.announce(eventNames[ev.kind],{ambush:'The cart escaped without you.',star:'The star has gone cold.',lost:'They found another guide.',frenzy:'The beast has moved on.',wisp:'The light went out.',duel:'The challenger moved on.',stand:'They fought their way out alone.',strays:'The drover found them in the end.',race:'The runner went on alone.'}[ev.kind],2600)
  for(const e of ev.units)g.drop(e)
  this.event=null;this.kind=ev.kind;this.nextEvent=135+random()*125
 }
 // A fallen enemy may close the event.
 slain(e){
  const ev=this.event
  if(!ev||!e.event)return
  if(e.duel){this.finish('A fair fight. They clap you on the shoulder.');return}
  if(ev.foes.every(f=>f.wait||f.dead||f.hp<=0)&&['ambush','frenzy','stand'].includes(ev.kind))this.finish(ev.kind==='stand'?'Back to back, and still standing.':ev.kind==='ambush'?'The road is safe again.':'The herd settles.')
 }
 // The loser of a duel yields. Nobody falls.
 yielded(){
  const {g}=this;g.p.hp=max(g.p.hp,g.health()*.3);g.announce('Duel lost','“Well fought. Come and find me again.”',3200);this.event.done=true;this.end(true)
 }
 follow(e,dt){
  const {p}=this.g,ev=this.event,d=hypot(p.x-e.x,p.z-e.z)
  if(ev&&hypot(e.x-centres[e.i][0],e.z-centres[e.i][1])<15&&!ev.done){e.escort=false;e.pause=1e9;this.say(e,'I can see my own door. Thank you!',7);this.finish('Everyone is home tonight.');return false}
  if(d>19&&(e.call??0)<this.g.time()){e.call=this.g.time()+7;this.say(e,any(['Wait for me!','Slow down, please!']),3)}
  return this.walk(e,p,d>7?6.6:4.6,dt,2.1)
 }
 // Every frame in the open world, whether or not anything is visible.
 step(dt){
  const {g}=this,{p}=g,now=g.time();this.clock+=dt
  if(this.clock>.5){this.distant(this.clock);this.clock=0}
  this.festivity(dt);this.chatter();this.fireside.step(dt);this.bond.step(dt)
  if(this.scenery)for(const m of this.scenery)m.visible=hypot(m.position.x-p.x,m.position.z-p.z)<62
  if(this.guest&&(now>this.guest.leaveAt&&g.calm()))this.part()
  const ev=this.event
  if(!ev){
   // The first lessons and hunts stay free of interruptions.
   if(g.calm()&&p.level>=3&&!this.fest)this.nextEvent-=dt
   if(this.nextEvent<=0){const at=this.site();if(at)this.begin(this.choose(),at);else this.nextEvent=12}
   return
  }
  // Raiders notice the hero on arrival. Any earlier and they would give up the chase.
  if(['ambush','stand'].includes(ev.kind)&&!ev.roused&&hypot(p.x-ev.x,p.z-ev.z)<19){ev.roused=true;for(const f of ev.foes)f.active=true}
  diversions[ev.kind]?.step?.(this,ev)
  if(ev.wisp?.m&&!ev.done){
   const w=ev.wisp,d=hypot(p.x-w.x,p.z-w.z)
   if(w.to&&hypot(w.to.x-w.x,w.to.z-w.z)>.4){const a=atan2(w.to.x-w.x,w.to.z-w.z),s=min(8*dt,hypot(w.to.x-w.x,w.to.z-w.z));w.x+=sin(a)*s;w.z+=cos(a)*s}
   else if(d<4.5){
    g.play('crystal',{x:w.x,z:w.z,gain:1.4})
    if(--ev.hops<=0){g.drop(w);ev.wisp=null;const c=g.unit({x:w.x,z:w.z,i:ev.i,name:'hidden cache',far:60,folk:'prop'});c.prop=true;c.poi='folk';c.verb='Open the ';c.build=()=>props.cache();c.use=()=>{g.sound('chest');c.use=null;c.poi=null;this.finish('Someone hid this well, a long time ago.')};ev.units.push(c);ev.goal='Open the cache'}
    else for(let k=0;k<40;k++){const a=random()*6.283,x=w.x+sin(a)*13,z=w.z+cos(a)*13;if(allowed(x,z)&&g.zone(x,z)===ev.i&&hypot(x-p.x,z-p.z)>9){w.to={x,z};break}}
   }
   if(ev.wisp){ev.x=w.x;ev.z=w.z}
  }
  if(now>ev.until||hypot(p.x-ev.x,p.z-ev.z)>150)this.end(ev.done)
 }
 // For the banner: name, instruction, metres and a bearing from the camera.
 banner(yaw){
  const ev=this.event,{p}=this.g
  if(!ev||ev.done)return null
  return {name:eventNames[ev.kind],goal:ev.goal,metres:Math.round(hypot(p.x-ev.x,p.z-ev.z)),turn:atan2(ev.x-p.x,p.z-ev.z)-yaw,seconds:Math.ceil(ev.until-this.g.time())}
 }
}

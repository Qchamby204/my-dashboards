// A pet of your own. One of the town cats and dogs comes along for good, and very rarely a beaten keeper leaves a
// small one behind. They keep out of fights. What they are good for is their nose: they stop and point at treasure,
// clues and hidden places, and they hear people who mean you harm.
//   p.pal = {id: 't0'..'t7' a town pet, 'k0'..'k7' a keeper's young, out: 1 walking along}
//   p.palNames = {id: name}   p.young = [keeper, ...]   p.youngDry = {keeper: wins without one}
import {pets,makePet,posePet} from './pets.js'
import {land,keepers} from './lore.js'
import {heading} from './places.js'
import {littleDoor} from './talkdoors.js'
const {min,max,floor,hypot,atan2,sin,cos,PI}=Math
export const palLevel=3
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},whole=(v,a,b)=>min(b,max(a,floor(Number(v)||0)))
export const young=['Pebble','Penny','Flurry','Twilight','Nugget','Nettle','Puff','Little Noon']
const townId=i=>'t'+i,youngId=i=>'k'+i
export const palIds=p=>[...pets.map((_,i)=>i).filter(i=>p.pets?.includes(i)).map(townId),...(p.young||[]).map(youngId),...p.doors?.took?.length===8?['d0']:[]]
export const isYoung=id=>id?.[0]==='k'
// The very small door that follows whoever emptied all eight rooms.
export const isDoor=id=>id==='d0'
export const palKind=id=>isDoor(id)?'very small door':isYoung(id)?'young '+keepers[+id[1]].replace(/^The /,''):pets[+id[1]].kind
export const palName=(p,id=p.pal?.id)=>id?p.palNames?.[id]||(isDoor(id)?['Latch']:isYoung(id)?young:pets.map(q=>q.name))[+id[1]]:''
export const tidy=s=>String(s).replace(/[^\p{L}\p{N} '’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14)
export function mendPal(h){
 if(h.young!=null)h.young=(Array.isArray(h.young)?h.young:[]).filter((k,j,a)=>Number.isInteger(k)&&k>=0&&k<8&&a.indexOf(k)===j)
 if(h.youngDry!=null){const o=obj(h.youngDry);h.youngDry={};for(const k in o)if(/^[0-7]$/.test(k))h.youngDry[k]=whole(o[k],0,1e5)}
 if(h.palNames!=null){const o=obj(h.palNames);h.palNames={};for(const k in o)if(/^([tk][0-7]|d0)$/.test(k)&&tidy(o[k]))h.palNames[k]=tidy(o[k])}
 if(h.pal!=null){const q=obj(h.pal);if(palIds(h).includes(q.id))h.pal={id:q.id,out:q.out?1:0};else delete h.pal}
}
export function takePal(p,id){if(!palIds(p).includes(id))return false;p.pal={id,out:1};return true}
export function callPal(p,id,name){const s=tidy(name);p.palNames=obj(p.palNames);if(s)p.palNames[id]=s;else delete p.palNames[id];return palName(p,id)}
// About one win in a hundred, and a little likelier after every win without one.
export const youngOdds=dry=>.005+.00015*dry
export function findYoung(p,i,rnd=Math.random){
 if(p.young?.includes(i))return false
 const d=p.youngDry=obj(p.youngDry),n=whole(d[i],0,1e5)
 if(rnd()>=youngOdds(n)){d[i]=n+1;return false}
 delete d[i];(p.young??=[]).push(i);if(!p.pal)p.pal={id:youngId(i),out:1};return true
}
// What a nose can find from here, the most wanted first.
export const scents=[
 {is:e=>e.poi==='dig',far:60,say:'The clue is close.'},
 {is:e=>e.secret&&!e.found,far:34,say:'Something is hidden out there.'},
 {is:e=>e.poi==='chest',far:30,say:'It smells like a coffer somebody lost.'}]
export function sniff(p,list){
 for(const s of scents){let best=null,near=s.far;for(const e of list)if(!e.dead&&!e.wait&&!e.away&&s.is(e)){const d=hypot(e.x-p.x,e.z-p.z);if(d<near){near=d;best=e}}if(best)return {e:best,d:near,say:s.say}}
 return null
}
export const danger=(p,list)=>list.find(e=>e.enemy&&e.stalker&&!e.dead&&!e.wait&&hypot(e.x-p.x,e.z-p.z)<42)||null
export class Pals{
 // g: p, time, here, entities, near, valid, unit, arrive, remove, chase, ground, beast(i), fighting, riding, quiet, remark, play, float
 constructor(g){this.g=g;this.told=new WeakSet();this.next=0}
 find(){return this.g.entities().find(e=>e.pal)}
 // Ahead of the hero and to the left of the picture, where neither the hero nor the buttons cover it.
 spot(far=1){
  const {g}=this,{p}=g,all=[.95,-.95,2.2,-2.2].map(k=>{const a=g.ahead()+k;return {x:p.x+1.9*far*sin(a),z:p.z+1.9*far*cos(a)}})
  return all.find(q=>g.free(q.x,q.z))||{x:p.x,z:p.z}
 }
 beside(){return this.g.valid(this.spot())}
 watch(){
  const {g}=this,{p}=g,q=p.pal,want=q?.out&&palIds(p).includes(q.id)?q.id:null
  let e=this.find()
  // The one that left with the hero is not also in town.
  for(const o of g.entities())if(o.paws){const gone=want===townId(o.i);if(!!o.away!==gone)o.away=gone}
  if(e&&(e.pal!==want||e.called!==palName(p,want))){g.remove(e);e=null}
  if(!want)return
  if(!e){
   const i=+want[1],own=want[0]==='t';e=g.unit({...this.beside(),i:g.here(),pal:want,called:palName(p,want),name:palName(p,want),poi:'pal',mute:true,prop:own,far:40,low:own?.95:1.25,idle:0,build:()=>own?makePet(i):isDoor(want)?littleDoor():g.beast(i),use:()=>this.stroke(),stroll:(e,dt)=>this.step(e,dt)})
   e.at=g.time();g.arrive()
  }
  const foe=danger(p,g.near())
  if(foe&&!this.told.has(foe)){this.told.add(foe);e.alarm=g.time()+3;g.play(this.voice(want),e);g.remark('',palName(p)+' stops and growls at the '+heading(foe.x-p.x,foe.z-p.z)+'. Somebody is out there.',4200);return}
  const s=sniff(p,g.entities());e.scent=s&&s.d>4?s.e:null
  if(s&&s.d>7&&!this.told.has(s.e)&&g.quiet()&&g.time()>this.next){this.told.add(s.e);this.next=g.time()+20;g.play(this.voice(want),e);g.remark('',palName(p)+' points '+heading(s.e.x-p.x,s.e.z-p.z)+'. '+s.say,4600)}
 }
 voice(id){return isDoor(id)?'plop':isYoung(id)||pets[+id[1]].kind==='dog'?'bark':'meow'}
 stroke(){
  const {g}=this,e=this.find();if(!e||e.happy>g.time())return
  e.happy=g.time()+2.6;g.float(e,'♥ ♥ ♥','#ffb3c4');const v=this.voice(e.pal);g.play(v,e);if(v==='meow')g.play('purr',e,.7)
 }
 step(e,dt){
  const {g}=this,{p}=g,now=g.time(),own=e.pal[0]==='t',ride=g.riding(),x=e.x,z=e.z;let d=hypot(p.x-e.x,p.z-e.z),mood='walk',walk=false
  const face=(o,k=7)=>{if(!e.m)return;const a=atan2(o.x-e.x,o.z-e.z),r=e.m.rotation.y;e.m.rotation.y=r+atan2(sin(a-r),cos(a-r))*min(1,dt*k)}
  const go=(to,speed,stop)=>{const r=e.m?.rotation.y;walk=g.chase(e,to,speed,dt,stop);if(walk&&e.m&&r!=null){const a=e.m.rotation.y;e.m.rotation.y=r+atan2(sin(a-r),cos(a-r))*min(1,dt*10)}return walk}
  if(d>26){const q=this.beside();e.x=q.x;e.z=q.z;d=2}
  if(e.happy>now){mood='happy';face(p)}
  else if(g.fighting()){if(d<4.5){const a=atan2(e.x-p.x,e.z-p.z);go({x:p.x+7*sin(a),z:p.z+7*cos(a)},5.5,.5)}else if(d>9)go(p,8,7);else face(p);if(!walk)mood='point'}
  else if(e.alarm>now){mood='point';const f=danger(p,g.near());if(f)face(f)}
  else if(e.scent&&!ride&&d<9){
   // A few steps out towards what it smells, and never straight in front of the hero, where nobody would see it.
   const to=atan2(e.scent.x-p.x,e.scent.z-p.z),a=to+(cos(to-g.ahead())>.3?.75:0),at={x:p.x+3*sin(a),z:p.z+3*cos(a)}
   if(hypot(at.x-e.x,at.z-e.z)>(e.still?2.2:.5)){e.still=false;go(at,7.4,.35)}
   if(!walk){e.still=true;mood='point';face(e.scent)}
  }else{
   const at=this.spot(ride?1.6:1),off=hypot(at.x-e.x,at.z-e.z)
   if(off>(e.still?2.4:.35)||d<.7){e.still=false;go(at,ride?13:off>5?9:6.9,.3)}
   if(!walk){e.still=true;face(p,2)}
  }
  const speed=hypot(e.x-x,e.z-z)/max(dt,.001)
  if(walk)e.idle=now;else if(mood==='walk')mood=now-e.idle>45?'nap':now-e.idle>1.5?'sit':'walk'
  if(own)posePet(e.m,dt,now,mood,speed)
  // A door has no legs. It hops, and leans toward whatever it has noticed.
  else if(isDoor(e.pal)&&e.m){const b=e.m.children[0],s=Math.abs(sin(now*(walk?9:3)));b.position.y=walk?.34*s:mood==='happy'?.2*s:0;b.rotation.x=mood==='point'?.28:0;b.rotation.z=walk?.12*sin(now*9):0}
  return walk
 }
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
// The page beside the stable.
export function palHTML(p,face=()=>''){
 const ids=palIds(p),on=p.pal?.id,left=keepers.filter((_,i)=>!p.young?.includes(i)).length
 if(p.level<palLevel)return '<h3>A pet of your own</h3><p>At level '+palLevel+' one of the town cats and dogs can come with you.</p>'
 return '<h3>A pet of your own</h3><p>'+(ids.length?'It keeps out of fights, and it points its nose at treasure, clues and hidden places. Press and hold on it to pet it.':'Say hello to the cat or dog in any town and it can come with you.')+'</p>'+
  (on?'<div class="tile chosen palNow"><label for="palName">Its name</label><div class="row"><input id="palName" maxlength="14" autocomplete="off" autocapitalize="words" value="'+esc(palName(p))+'"><button type="button" class="edge" data-pal="name">Save name</button></div><button type="button" class="edge" data-pal="out">'+(p.pal.out?'Send '+esc(palName(p))+' home':'Call '+esc(palName(p)))+'</button></div>':'')+
  (ids.length?'<div class="herd">'+ids.map(id=>'<div class="tile'+(id===on?' chosen':'')+'"><div class="lead">'+face(id)+'<div><b>'+esc(palName(p,id))+'</b><small>'+(isYoung(id)?'Left behind by '+keepers[+id[1]]:isDoor(id)?'Followed you out of the eighth room':'The '+palKind(id)+' from '+land[+id[1]])+'</small></div></div>'+(id===on&&p.pal.out?'':'<button type="button" class="edge" data-pal="'+id+'">Bring along</button>')+'</div>').join('')+'</div>':'')+
  (left?'<p>Beaten keepers leave a small one behind about one time in a hundred. '+(8-left?'You have '+(8-left)+' of 8.':'')+'</p>':'')
}

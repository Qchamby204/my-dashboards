// Puts the talking doors, the strange things and the dead into the world, and keeps count of what they ask for.
// main.js lends the running game as `g`. Rules and words are in talkdoors.js and oddities.js.
import {opensAt} from './opens.js'
import {block} from './world.js'
import {land,finding} from './lore.js'
import {casket} from './secretprops.js'
import {tints,grantTint} from './tints.js'
import {doors,doorLevel,meals,hushFor,flattery,doorsOf,opened,emptied,allDoors,enough,pleased,openDoor,handOver,takeBack,doorHint,doorModel,walls,inside} from './talkdoors.js'
import {oddities,oddLevel,oddOf,oddState,begun,progress,ripeFor,carried,beginOdd,favour,decide,wearOdd,feedPrice,leaveGold,oddText,oddHint,oddDone,dark,dead,ghostDye,oddModel,markModel} from './oddities.js'
const {hypot,atan2,floor,min,max}=Math
const facing=at=>atan2(-at[0],-at[1])
export class Strange{
 // g is the host of byways.js with: friend, meals, eat, loot, weakest, quake, speaking, riding, travel, pin, fighting, goldText
 constructor(g){this.g=g;this.solid=false;this.slide={};this.hush=null;this.kills=[];this.from=null}
 populate(i){
  const {g}=this,d=doors[i],at=g.pos(i,...d.at),a=facing(d.at)
  if(!this.solid)for(const w of walls(at.x,at.z,a))block(...w)
  if(i===7)this.solid=true
  const e=g.unit({...at,i,poi:'door',door:i,name:d.n,prompt:'Talk to the door',far:78,turned:a,mute:opened(g.p,i),use:()=>this.talk(i),
   build:()=>doorModel(i,{shown:()=>this.shown(i),talking:()=>g.speaking(e),seen:()=>{const q=inside(e.x,e.z,a,g.p);return hypot(q.x,q.z)<22?q:null}}),stroll:(e,dt)=>{if(this.hush?.i===i)this.listen(dt);return false}})
  this.gift(i);this.thing(i);this.ghost(i)
  const m=g.p.odd?.mark;if(m&&i===g.zone(m.x,m.z))this.milestone()
 }
 find(k,v){return this.g.entities().find(e=>e[k]===v)}
 swap(k,v,make){const e=this.find(k,v);if(e)this.g.remove(e);make();this.g.arrive()}
 // --- The doors ---
 shown(i){if(!opened(this.g.p,i))return 1;const at=this.slide[i];return at==null?0:max(0,1-(this.g.time()-at)/1.9)}
 shut(e,x,z){return e.door!=null&&this.shown(e.door)>.35&&(({x:u,z:v})=>Math.abs(u)<1.7&&v>-1.1&&v<.95)(inside(e.x,e.z,e.turned,{x,z}))}
 talk(i){
  const {g}=this,{p}=g,d=doors[i],e=this.find('door',i),b=doorsOf(p)
  if(p.level<opensAt(p,'door'))return g.remark(d.n,'“Too small. Come back when you reach the handle.”',4200)
  const first=!b.met.includes(i);if(first){b.met.push(i);g.save()}
  const say=(lines,choices,name=d.n)=>g.speak(e||p,{name,lines,choices}),bye=['Not today',()=>{}]
  if(pleased(p,i,{friend:g.friend(),hour:g.hour()}))return say([...first?d.hail:[],...d.yes],[['Go in',()=>this.open(i)]])
  if(i===7)return this.honest(0,first?d.hail:[])
  const choices=[]
  if(i===2){const n=min(meals-(b.fed||0),g.meals());if(n>0)choices.push(['Give it '+n+(n>1?' meals':' meal'),()=>{g.eat(n);b.fed=(b.fed||0)+n;g.sound('equip');g.save();g.later(()=>b.fed>=meals?say(d.yes,[['Go in',()=>this.open(i)]]):g.remark(d.n,'“Mm. That was '+b.fed+'. I said '+meals+'. I was very clear.”',4200),90)}])}
  if(i===3)choices.push(['Stand still',()=>{this.hush={i,x:p.x,z:p.z,for:0,told:0};g.remark('','You let go of the breath you were holding.',2600)}])
  if(i===4&&enough(p))choices.push(['Hand over all '+g.goldText(p.gold),()=>g.later(()=>{handOver(p);g.sound('coin');g.save();say(d.yes,[['Go in',()=>this.open(i)]])},90)])
  say([...first?[...d.hail,d.ask]:[i===3||i===4&&enough(p)||choices.length?d.ask:d.no,d.want]],[...choices,bye])
 }
 honest(n,before=[]){
  const {g}=this,{p}=g,d=doors[7],e=this.find('door',7),q=flattery[n]
  const next=k=>()=>g.later(()=>{
   if(k!==q.true)return g.remark(d.n,d.no,4200)
   if(n<2)return this.honest(n+1,[q.hear])
   g.speak(e||p,{name:d.n,lines:d.yes,choices:[['Go in',()=>this.open(7)]]})
  },90)
  g.speak(e||p,{name:d.n,lines:[...before,q.q],choices:q.say.map((t,k)=>['“'+t+'”',next(k)])})
 }
 // The quiet one counts for as long as the hero stands where they stood.
 listen(dt){
  const {g}=this,{p}=g,h=this.hush
  if(hypot(p.x-h.x,p.z-h.z)>.3||g.fighting()){this.hush=null;return g.remark(doors[h.i].n,'“I heard that.”',3200)}
  h.for+=dt;if(h.for>h.told+5&&h.for<hushFor){h.told+=5;g.float(p,['…','… …','… … …'][h.told/5-1]||'…','#cfc6ff')}
  if(h.for<hushFor)return
  this.hush=null;g.speak(this.find('door',h.i)||p,{name:doors[h.i].n,lines:doors[h.i].yes,choices:[['Go in',()=>this.open(h.i)]]})
 }
 open(i){
  const {g}=this,{p}=g;if(!openDoor(p,i))return
  const e=this.find('door',i);if(e)e.mute=true
  this.slide[i]=g.time();this.gift(i);g.arrive();g.quake(.5);g.sound('timber');g.save()
  g.later(()=>{g.sting('discover');g.announce(doors[i].n+' is open',p.doors.open.length+' of 8 talking doors. Walk in and look around.',4200)},1500)
 }
 gift(i){
  const {g}=this,d=doors[i];if(!opened(g.p,i)||emptied(g.p,i))return
  const at=g.pos(i,...d.at),a=facing(d.at),k=3.7
  g.unit({x:at.x-k*Math.sin(a),z:at.z-k*Math.cos(a),i,poi:'gift',gift:i,name:'The room behind '+d.n,prompt:'See what is here',far:60,turned:a,build:()=>{const m=casket();m.children[0].scale.setScalar(.62);m.children[0].position.y=.62;return m},use:()=>this.take(i)})
 }
 take(i){
  const {g}=this,{p}=g,d=doors[i],b=doorsOf(p);if(b.took.includes(i)||!b.open.includes(i))return
  b.took.push(i);const e=this.find('gift',i);if(e)g.remove(e)
  g.sound('chest');g.remark('',d.room,6000)
  let got='';if(d.gift==='dye'){const fresh=grantTint(p,d.dye);p.gold+=12*p.level;got=(fresh?'The '+tints[d.dye].name+' dye and ':'')+g.goldText(12*p.level)}
  else if(d.gift==='stock'){for(const k of ['ore','herbs','hides'])g.stock(k,i,12);got='Twelve each of the ore, herbs and hides of '+land[i]}
  else if(d.gift==='gold')got=g.goldText(takeBack(p))+', with a little extra'
  else got=(({name})=>name)(g.loot({rarity:3,level:p.level,slot:g.weakest()}))
  got+=g.explore?.(i,finding.door)||'';g.save();g.later(()=>{g.sting('chapter');g.announce('Behind the door',got,4200)},2600)
  if(b.took.length===8)g.later(()=>{p.pal={id:'d0',out:1};g.save();g.shine();g.announce('Something is knocking at your ankle','A very small door has decided to come with you. Its name is Latch. Find it in More, under Stable, Pets.',6500)},8200)
 }
 // --- The strange things ---
 thing(i){
  const {g}=this,o=oddities[i],there=oddState(g.p,o.id)!==1
  g.unit({...g.pos(i,...o.at),i,poi:'odd',odd:o.id,name:o.n,prompt:'Look at '+o.n.replace(/^The /,'the '),mute:!there,far:56,turned:facing(o.at),build:()=>oddModel(o.id,there),use:()=>this.ask(i)})
 }
 ask(i){
  const {g}=this,{p}=g,o=oddities[i],e=this.find('odd',o.id),say=(lines,choices)=>g.speak(e||p,{name:o.n,lines,choices}),not=['Not today',()=>{}]
  if(oddState(p,o.id)===1)return
  if(p.level<opensAt(p,'odd'))return g.remark('',o.ask[0]+' It has nothing to say to you yet. Come back at level '+oddLevel+'.',5200)
  if(oddState(p,o.id)===2){const back=p.odd.paid[o.id]||0;return say(['“Changed your mind?” it says. “People do.”',oddText(o)+(back?' You would have to give back the '+g.goldText(back)+'.':'')],[...p.gold>=back?[[o.take[0],()=>this.settle(i,true)]]:[],['Leave it be',()=>{}]])}
  if(ripeFor(p,o))return say([...o.done,oddText(o)],[[o.take[0],()=>this.settle(i,true)],[o.leave[0]+' · '+g.goldText(leaveGold(p)),()=>this.settle(i,false)],['Think about it',()=>{}]])
  if(o.kind==='feed'){const n=feedPrice(p);return say(begun(p,o.id)?[progress(p,o)>1?'“One more,” it says. “I’m nearly full. I’m not, but I’ll say so.”':'“More,” it says.']:o.ask,p.gold>=n?[['Give it '+g.goldText(n),()=>{beginOdd(p,o.id);p.gold-=n;favour(p,'feed');g.sound('coin');g.save();g.later(()=>this.ask(i),90)}],not]:[['You are out of coins',()=>{}]])}
  if(begun(p,o.id))return say(['“Well?” it says.',o.task+(o.need>1?' '+floor(progress(p,o))+' of '+o.need+' so far.':'')],[['I am working on it',()=>{}]])
  say([...o.ask,o.task],[['All right',()=>{beginOdd(p,o.id);this.kills=[];this.from=null;g.save();g.announce(o.n,o.task,4200)}],not])
 }
 settle(i,take){
  const {g}=this,{p}=g,o=oddities[i],first=!(oddState(p,o.id)>0),n=decide(p,o.id,take);if(n==null)return
  const learned=first&&g.explore?.(i,finding.odd)||''
  this.swap('odd',o.id,()=>this.thing(i));g.restat();g.sound(take?'equip':'coin');g.remark('',(take?o.take:o.leave)[1],6000);this.haunt();g.save()
  g.later(()=>{g.sting('chapter');g.announce(take?'You carry '+o.n.replace(/^The /,'the '):'You let it go',take?oddText(o)+learned:g.goldText(n)+learned+'. It will still be there if you change your mind.',take?6500:4200)},5600)
 }
 moved(list){
  const {g}=this;for(const {o,done} of list){if(done){g.save();g.later(()=>{g.sting('discover');g.announce(o.n,'That is what it wanted. Go back and tell it.',4200)},1200)}else if(['dark','rest','talk','fast'].includes(o.kind))g.notify(o.n+': '+floor(progress(g.p,o))+' of '+o.need,2400)}
 }
 slain(e){
  const {g}=this,{p}=g;if(!p.odd)return
  if(dark(g.hour()))this.moved(favour(p,'dark'))
  if(g.health()<.5)this.moved(favour(p,'hurt'))
  const o=oddities[6];if(begun(p,o.id)&&!ripeFor(p,o)){const now=p.played||0;this.kills=[...this.kills.filter(s=>now-s<90),now];p.odd.at[o.id]=this.kills.length-1;this.moved(favour(p,'fast'))}
 }
 rested(){if(this.g.p.odd)this.moved(favour(this.g.p,'rest'))}
 // Somebody in Dawnspire was asked how they are.
 heard(e){
  const {p}=this.g,o=oddities[7];if(e.i!==7||!(e.folk||e.poi==='guide')||e.prop||!begun(p,o.id)||ripeFor(p,o))return
  const q=oddOf(p),k=String(e.key||e.name);q.heard??=[];if(q.heard.includes(k))return;q.heard.push(k);this.moved(favour(p,'talk'))
 }
 act(way){
  const {g}=this,{p}=g,o=oddOf(p),n=way.replace(/\d/,''),k=way.replace(/\D/g,'')
  if(n==='carry'){wearOdd(p,oddities[+k]?.id);g.restat();this.haunt();g.save();g.sound('equip');return true}
  if(n==='door'||n==='thing'){const i=g.here(),q=(n==='door'?doors:oddities)[i],at=g.pos(i,...q.at);g.pin({x:at.x,z:at.z,n:q.n,say:n==='door'?'A door that talks':'Something strange'});g.close();return false}
  if(carried(p,g.inRun())!==({turn:'glass',set:'stone',back:'stone'})[n])return true
  if(g.fighting()){g.notify('Not in the middle of a fight.');return true}
  if(n==='turn'){g.close();g.pass(6);g.sting('discover');g.remark('','The sand runs up. Six hours go by as if they had somewhere to be.',4200)}
  if(n==='set'){const m=this.find('mark',true);if(m)g.remove(m);o.mark={x:p.x,z:p.z};this.milestone();g.arrive();g.close();g.sound('equip');g.save();g.announce('The milestone stands here','Come back to it from the map or the journal, wherever you are.',4200)}
  if(n==='back'&&o.mark)g.travel(o.mark)
  return false
 }
 milestone(){const {g}=this,m=g.p.odd?.mark;if(m&&!this.find('mark',true))g.unit({x:m.x+.9,z:m.z,i:g.zone(m.x,m.z),poi:'mark',mark:true,mute:true,name:'Your milestone',far:50,turned:0,build:markModel})}
 // --- The dead ---
 ghost(i){
  const {g}=this,d=dead[i],c=g.camp(i);if(g.p.odd?.dead?.includes(i)||oddState(g.p,'lantern')!==1)return
  g.unit({...g.valid({x:c.x+4.5,z:c.z+3}),i,poi:'ghost',ghost:i,cls:d.cls,race:d.race,name:d.n,shade:'ghost',prompt:'Talk to '+d.n,far:46,away:!this.haunted(),turned:atan2(-4.5,-3),use:()=>this.comfort(i)})
 }
 haunted(){const {g}=this;return carried(g.p,g.inRun())==='lantern'&&dark(g.hour())}
 haunt(){
  const {g}=this,on=this.haunted();if(on)for(let i=0;i<8;i++)if(!this.find('ghost',i))this.ghost(i)
  let changed=false;for(const e of g.entities())if(e.ghost!=null&&!!e.away===on){e.away=!on;changed=true}
  if(changed)g.arrive()
 }
 comfort(i){
  const {g}=this,{p}=g,d=dead[i],e=this.find('ghost',i),n=10*(2+p.level)
  g.speak(e||p,{name:d.n,lines:[...d.lines,'“Here. Take this. My hand goes through it.”'],choices:[[d.say||'Rest well',()=>{
   const o=oddOf(p);if(o.dead.includes(i))return;o.dead.push(i);p.gold+=n;g.stock('herbs',i,6);if(e){g.glow(e,0xb8fff0);g.remove(e)}
   const all=o.dead.length===8&&grantTint(p,ghostDye);g.sting('discover');g.save();g.announce(d.n+' can rest now',g.goldText(n)+' and herbs · '+o.dead.length+' of 8'+(all?' · You earned the '+tints[ghostDye].name+' dye':''),4800)}]]})
 }
 // Once a second.
 watch(){
  const {g}=this,{p}=g,was=this.from;this.from={x:p.x,z:p.z}
  if(p.odd){
   if(was&&!g.riding()){const d=hypot(p.x-was.x,p.z-was.z);if(d>.2&&d<12)this.moved(favour(p,'walk',d))}
   if(!g.fighting()&&g.near().some(e=>e.enemy&&!e.active&&!e.wait&&!e.dead&&e.m&&hypot(e.x-p.x,e.z-p.z)<5))this.moved(favour(p,'near',.8))
   this.haunt()
  }
  if(!g.calm())return
  for(const e of g.near()){
   const what=e.door!=null&&!opened(p,e.door)&&p.level>=opensAt(p,'door')&&!p.doors?.met?.includes(e.door)?'“YOU there. Yes. I can see you pretending to look at the view.”':e.odd&&!oddState(p,e.odd)&&!begun(p,e.odd)&&p.level>=opensAt(p,'odd')?oddities.find(o=>o.id===e.odd).glimpse:''
   if(what&&!e.told&&hypot(e.x-p.x,e.z-p.z)<(e.door!=null?24:26)){e.told=true;if(e.door==null&&this.told?.has(e.odd))continue;(this.told??=new Set()).add(e.odd??e.door);g.remark(e.door!=null?'A door':'',what,4800);return}
  }
 }
 card(){
  const {g}=this,{p}=g,i=g.here(),out=[],q=p.odd||{},on=oddities.find(o=>o.id===q.on),mine=oddities.filter(o=>oddState(p,o.id)===1),b=(a,n)=>g.button('odd-'+a,n)
  const door=doorHint(p,i),odd=oddHint(p,i),n=p.doors?.open?.length||0
  if(door)out.push('<div class="tile trail" style="--tone:#c9b48a"><b>Talking doors · '+n+' of 8 open</b><p>'+door+'</p>'+b('door','Lead me there')+'</div>')
  if(odd)out.push('<div class="tile trail" style="--tone:'+oddities[i].tint+'"><b>Strange things · '+oddDone(p)+' of 8 settled</b><p>'+odd+'</p>'+b('thing','Lead me there')+'</div>')
  if(mine.length)out.push('<div class="tile trail" style="--tone:'+(on?.tint||'#9fb4cc')+'"><b>'+(on?'You carry '+on.n.replace(/^The /,'the '):'You carry nothing strange')+'</b>'+(on?'<p>'+oddText(on)+'</p>':'')+'<div class="row">'+(on?.use?b(on.use[0],on.use[1]):'')+(on?.id==='stone'&&q.mark?b('back','Go back to it'):'')+mine.map(o=>b('carry'+oddities.indexOf(o),o===on?'Put it away':'Carry '+o.n.replace(/^The /,'the '))).join('')+'</div><small>One at a time. They fall asleep in contests and raids.</small></div>')
  return out.join('')
 }
}

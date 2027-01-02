import {ninth,ninthSteps,ninthName,ninthAt,ninthFits,ninthOpen,settle} from './ninth.js'
import {encores,againBook,againOpen,againDone} from './encores.js'
// Chapters two to eight. Each has its own shape: a trail, a sequence, a search, a rescue, a duel, a choice.
// p.progress[i] keeps its old meaning for every other system (7 opens the cave, 8 is finished).
// p.story[i]={s:step,n:count,c:choice} holds the detail. Chapter one still runs on p.progress alone.
//
// A step: [type, line, options]. `at` lists places as metres from the town centre. Types:
//  talk   speak to the guide            kill   defeat ordinary beasts
//  gather collect every piece           trail  each find reveals the next
//  listen search by sound               order  repeat the sequence you were shown
//  align  turn mirrors, pass the light  race   reach every place before time runs out
//  defend keep something standing       hold   stand your ground in a circle
//  escort walk someone home             carry  bring a flame before it dies
//  duel   one named opponent            choice two answers, remembered later
//  delve  the Warden or the dungeon
export const tales=[null,
{steps:[
 ['talk','Ask Sera about the bent seams',{say:'“Copper lies flat, love. It does not turn its head. This morning every seam in the wood was pointing at the kilns. Follow the one behind the smithy and tell me I am wrong.”'}],
 ['trail','Follow the bent seam',{at:[[-19,16],[-31,2],[-23,-15],[-38,-22]],look:'seam',verb:'Touch',name:'Bent seam',lines:['The copper is warm. It leans west.','It hums against your palm, then leans again.','Boot marks beside it. Someone followed this before you.','The seam dives under a ring of stone vents.']}],
 ['order','Watch the vents breathe, then wake them in the same order',{at:[[-33,-22],[-27,-28],[-36,-31],[-26,-20]],count:3,look:'vent',verb:'Open',name:'Kiln vent',done:'All three vents breathe together. Far below, something breathes back.'}],
 ['defend','Hold the vent stone while the hill settles',{at:[[-31,-25]],look:'stone',name:'Vent stone',waves:[2,2,3],foe:'Kilnling',kind:3,ready:'Brace the stone',done:'The ground stops shaking. Every seam in the wood bows once and lies flat.'}],
 ['talk','Bring the news to Sera',{say:'“Breathing. Under my wood.” She sets down her hammer. “Then the kilns are not a ruin. They are a chest, and something is asleep in it. The door is on the west ridge. Wake it on your terms.”'}],
 ['delve','Defeat the Shard Warden or clear The Red Kilns']
]},
{steps:[
 ['kill','Drive the Iceclaws off the frozen boats',{goal:4}],
 ['listen','Listen for the voice under the ice',{at:[[32,-18],[-10,-46],[-36,14]],look:'crack',name:'Singing crack',lines:['“…ninety. Eighty nine.” The voice belongs to a child.','“…sixty two.” It is counting faster here.','“…thirty. Nym said to count when I was frightened.”']}],
 ['talk','Tell Nym what the voice said',{say:'Nym goes pale. “My sister counted like that, the winter the ice took her boat. I was nine.” She pushes four flares into your hands. “When she reaches nothing, the lake breaks. Get those crews ashore.”'}],
 ['race','Light the shore flares before the count ends',{at:[[21,20],[44,-6],[32,-24],[-14,-44]],secs:55,look:'flare',verb:'Light',name:'Shore flare',clock:'The ice breaks in',done:'Four red lights. Men run for the shore as the lake splits behind them.',fail:'The count reached nothing. The ice groans, then holds. She is starting again.'}],
 ['duel','Face what climbed out of the ice',{at:[[22,34]],name:'The Drowned Helmsman',cls:0,race:3,factor:3.4,done:'He falls to one knee and smiles. “Tell the small one she can stop counting.”'}],
 ['talk','Return to Nym',{say:'“She stopped,” Nym says. For a while neither of you speaks. “The vault sits where her boat went down. Whatever used her voice is still inside.”'}],
 ['delve','Defeat the Shard Warden or clear Stillwater Vault']
]},
{steps:[
 ['gather','Recover the scattered lens',{at:[[-12,20],[26,12],[31,-17]],look:'shard',verb:'Take',name:'Lens fragment',foe:'Shardling',lines:['A curved edge, still cold from the sky.','The glass shows a coast that is not this one.','The last piece. Your reflection blinks a moment late.']}],
 ['align','Turn each mirror until the light reaches the next',{at:[[-36,18],[-36,30],[-24,30]],end:[-24,18],look:'mirror',verb:'Turn',name:'Keeper’s mirror',done:'The beam lands. Three letters burn into the stone, written by the keeper.'}],
 ['trail','Read what the keeper left behind',{at:[[-19,38],[2,43],[22,46]],look:'page',verb:'Read',name:'Keeper’s letter',lines:['“First night. A torch on the far shore. I waved my lamp and it waved back.”','“Ninth night. It knows my name now. I never told it my name.”','“If you find this, the lens is still aimed. Do not leave it that way.”']}],
 ['choice','Decide what becomes of the great lens',{at:[[31,46]],look:'lens',verb:'Approach',name:'The great lens',ask:'The lens is still aimed at the far shore. A torch burns there. It lifts, slowly, as if in greeting.',picks:[
  {b:'Turn it to the harbour',t:'Every ship on this coast will find its way in. Corin’s navigators will pay well.',gold:1,end:'You turned the lens to the harbour. Forty ships came home that winter.'},
  {b:'Break it',t:'Nothing will ever look back through it. The frame is keeper steel, and it is yours.',gear:'head',end:'You broke the lens. The torch across the water went out the same night.'}]}],
 ['delve','Clear the Observatory of Glass',{only:'dungeon'}]
]},
{steps:[
 ['trail','Follow the footprints from the bridge',{at:[[-20,16],[-32,24],[-14,36],[4,44]],look:'print',verb:'Examine',name:'Footprints',lines:['Three drivers. One of them was limping.','A dropped glove. The fingers are stained gold.','Here they stopped, and turned to look at something.','Two sets of prints go on. The third belongs to someone hiding nearby.']}],
 ['escort','Bring Osric and his wagon home',{at:[[15,50],[26,36],[27,6],[10,2]],name:'Osric',foe:'Gold thief',kind:0,ready:'Speak to Osric',say:'“You are not one of them? Good. My leg is bad and the wagon is worse. Walk ahead of me and I might live to complain about it.”',done:'Osric kisses the town gate. “I am never leaving a kitchen again.”',fail:'Osric dives under the wagon. “Give me a moment,” says a muffled voice.'}],
 ['choice','Settle the matter of the gold',{guide:1,ask:'Fen weighs the strongbox. “Drivers’ pay. Two of them will not be collecting. Osric says you should have it. Their families do not know it exists.”',picks:[
  {b:'Send it to the families',t:'No reward. Fen will remember, and so will the town.',xp:.45,end:'You sent the gold on. There is a loaf on Fen’s step every morning, and no one admits to it.'},
  {b:'Take your share',t:'You did the work. Nobody will say otherwise.',gold:2.2,end:'You took your share. Fen counted it twice and did not look up.'}]}],
 ['duel','Find the one who opened the gate to the thieves',{at:[[-34,-18]],name:'Paymaster Vane',cls:3,race:4,factor:3.2,done:'Vane’s ledger lists a price beside each driver. Beside the last name it says “the Well”.'}],
 ['talk','Show Fen the ledger',{say:'Fen reads it once, closes it, and puts it in the fire. “The Gilded Well. My grandmother filled it in with her own hands.” The fire spits. “Dig it out again. Then fill it properly.”'}],
 ['delve','Defeat the Shard Warden or clear The Gilded Well']
]},
{steps:[
 ['listen','Search for the second heartbeat',{at:[[-20,26],[35,-12]],look:'root',name:'Beating root',beat:1,lines:['One beat of yours, then one of its own.','It has matched your pulse. It is learning you.']}],
 ['defend','Guard the first root while Ashra’s salt burns the rot',{at:[[35,-10]],look:'root',name:'First root',waves:[2,3],foe:'Rotling',kind:2,ready:'Pour the salt',done:'The rot curls away. The root is green underneath.'}],
 ['defend','Guard the second root',{at:[[-31,-18]],look:'root',name:'Second root',waves:[3,3],foe:'Rotling',kind:2,ready:'Pour the salt',done:'Two roots lift out of the earth like a gate, and something steps through.'}],
 ['duel','Defeat the thing that guards the cradle',{at:[[-36,-24]],name:'Briar Warden Hollin',cls:7,race:5,factor:3.6,done:'The thorns fall away. Behind them a man is sleeping in a cradle of roots. He has Ashra’s face.'}],
 ['choice','Free Ashra’s brother',{at:[[-39,-19]],look:'cradle',verb:'Kneel by',name:'The cradle',ask:'The roots hold him gently. A spark glows between his hands, and the whole wood beats in time with it.',picks:[
  {b:'Ask the wood to let go',t:'It takes until dawn. The wood gives him back, and a gift with him.',gear:'hands',end:'You asked the wood, and it listened. Ashra’s brother still hums when it rains.'},
  {b:'Cut him free',t:'It is quick. The wood will not forget it. Neither will he.',xp:.45,end:'You cut him free. He woke screaming, and thanked you, and has never slept outdoors since.'}]}],
 ['talk','Bring Ashra the news',{say:'She does not cry. She laughs, once, with her hand over her mouth. “He kept the spark. That idiot. That wonderful idiot.” Then she looks toward the court. “Mother Thorn will want it back. Go before she wakes.”'}],
 ['delve','Defeat the Shard Warden or clear Briar Court']
]},
{steps:[
 ['kill','Hunt the Coalhides that ate the forge fires',{goal:5}],
 ['carry','Carry a living flame to the dead forge',{at:[[40,28],[14,21],[-20,24],[-40,6]],to:[-38,-17],secs:12,look:'brazier',name:'The first flame',goal:'The dead forge',done:'The flame leaps from your hands into the hearth. For a moment the whole rift is gold.',fail:'The flame gutters out. The first brazier is still burning.'}],
 ['order','Pump the bellows in the rhythm of the old smiths',{at:[[-31,-18],[-37,-24],[-44,-18],[-38,-11]],count:4,look:'bellows',verb:'Pump',name:'Bellows',done:'Four beats. The forge catches, and roars.'}],
 ['defend','Keep the forge alight',{at:[[-38,-17]],look:'forge',name:'The forge',waves:[2,3,3],foe:'Ash husk',kind:1,ready:'Stoke the fire',done:'The husks crumble. Bryn’s crew walk out of the smoke, one after another, blinking.'}],
 ['talk','Speak to Bryn',{say:'Bryn has soot to the elbows and is grinning. “A thousand years and it only wanted asking.” The grin fades. “Hear that? Under the hammering. Something down there is breathing in time with it.”'}],
 ['delve','Clear Furnace Below',{only:'dungeon'}]
]},
{steps:[
 ['talk','Ask Miriel what the last keeper wants',{recall:1,say:'“He wants what every keeper wanted. To not be the last.” Miriel studies you. “I know what you carry with you.”'}],
 ['hold','Hold the three dawn beacons',{at:[[30,18],[-22,30],[-35,-9]],look:'beacon',name:'Dawn beacon',secs:14,foe:'Sun shade',kind:3,done:'Three lines of light meet above the tower. It has been waiting for this.'}],
 ['align','Pass the dawn from mirror to mirror',{at:[[-39,19],[-27,19],[-27,31],[-15,31]],end:[-15,19],look:'mirror',verb:'Turn',name:'Dawn mirror',done:'The light strikes the tower door. Three shadows stand up from the stones. All of them are yours.'}],
 ['duel','Defeat your first shadow',{at:[[-24,40]],name:'The one who was afraid',self:1,factor:2.4,done:'It fought the way you did in Sunvale, all elbows and luck.'}],
 ['duel','Defeat your second shadow',{at:[[-6,40]],name:'The one who was angry',self:1,factor:3,done:'It never once raised its guard.'}],
 ['duel','Defeat your last shadow',{at:[[12,34]],name:'The one who kept going',self:1,factor:3.8,done:'It bows before it fades. You find that you have bowed too.'}],
 ['choice','Answer Miriel',{guide:1,ask:'“The shadow inside the sun is not evil,” Miriel says. “It is lonely, and very large. When the eighth light rises you will have one breath to speak to it. What will you say?”',picks:[
  {b:'“You can stay.”',t:'She closes her eyes. “I hoped someone would.”',gear:'chest',end:'You told the shadow it could stay. Some evenings the dark is oddly warm.'},
  {b:'“You have to go.”',t:'She nods slowly. “Then be quick, and be kind.”',gold:2.2,end:'You told the shadow to go. It went. It left its tracks where you could follow.'}]}],
 ['delve','Clear Crown of Morning',{only:'dungeon'}]
]}]

tales[ninth]={steps:ninthSteps}
encores.forEach((e,i)=>{tales[againBook+i]=e})
// Chapter nine and the second chapters are played at the hero's own level and never touch the old counter.
const later=b=>b>=ninth

const deed=(p,i)=>{const c=p.story?.[i]?.c;return c==null?'':tales[i].steps.find(s=>s[0]==='choice')?.[2].picks[c]?.end||''}
export const remembered=deed
// The share of the old counter each finished step is worth, so that 7 always means "only the cave is left".
const markAt=(i,s)=>{const n=tales[i].steps.length-1;return s>n?8:s===n?7:Math.min(6,Math.floor(s*7/n))}
export function chapterState(p,i){
 if(!tales[i])return null
 if(!Array.isArray(p.story))p.story=[]
 const steps=tales[i].steps,was=later(i)?0:p.progress[i]||0
 let q=p.story[i]
 if(!q||typeof q!=='object'||!Number.isInteger(q.s)||q.s<0||q.s>steps.length){
  // A hero from before these chapters resumes at the matching point.
  let s=0;while(s<steps.length&&markAt(i,s+1)<=was)s++
  q=p.story[i]={s:later(i)?0:was>=8?steps.length:Math.min(s,steps.length-1),n:0}
 }
 if(was>=8)q.s=steps.length
 if(i===ninth)settle(p,q)
 q.n=Math.max(0,Math.floor(+q.n||0))
 return q
}
export const chapterSteps=(p,i)=>{const q=chapterState(p,i);return tales[i].steps.map((s,j)=>({text:s[1],done:j<q.s,now:j===q.s})).filter((_,j)=>i!==ninth||ninthFits(p,tales[i].steps[j]))}

const warmth=['Silence','A whisper','A voice, faint','Close now','Right under you']
export class Tale{
 // host: p t here() unit(o) drop(e) spot(i,x,z) beasts near() dist reward(share,o) say(title,line) speak(who,name,pages,picks)
 //       chime(name,options) pulse(o,colour,r) finish(i) guide(i) name(i) level(i) torch(on) save()
 constructor(host){this.h=host;this.clear()}
 clear(){this.i=this.book=-1;this.props=[];this.foes=[];this.on=null;this.mood='';this.zone?.remove();this.zone=null;this.fill=0;this.h.torch?.(0)}
 // The chapter a region is in. Its own comes first, then chapter nine when the trail has reached it, then its second.
 bookAt(i){const p=this.h.p;if(tales[i]&&(p.progress[i]||0)<8)return i;if(ninthAt(p)===i)return ninth;return againOpen(p,i)&&!againDone(p,i)?againBook+i:tales[i]?i:-1}
 get title(){return this.book===ninth?ninthName:tales[this.book]?.name||this.h.name(this.i)}
 get q(){return this.book<0?null:chapterState(this.h.p,this.book)}
 get step(){return this.book<0?null:tales[this.book].steps[this.q.s]||null}
 // Put the current step of a region into the world. Called whenever the hero arrives.
 place(i){
  // Enemies still fighting are left to be beaten. They fade once the hero is well away.
  const loose=this.foes.filter(f=>f.enemy&&!f.rival&&!f.dead&&!f.wait)
  for(const e of [...this.props,...this.foes])if(!loose.includes(e))this.h.drop(e)
  this.clear();this.loose=[...(this.loose||[]),...loose]
  const book=this.bookAt(i);if(book<0||this.h.p.trial)return
  this.i=i;this.book=book;chapterState(this.h.p,book)
  const step=this.step;if(!step)return
  const {0:type,2:o={}}=step,q=this.q;this.since=this.h.t
  const prop=(at,j,more={})=>{const e=this.h.unit({...this.h.spot(i,...at),i,poi:'tale',j,look:o.look,name:o.name,verb:o.verb||'Use',...more});this.props.push(e);return e}
  if(type==='gather')o.at.forEach((a,j)=>{if(!(q.n>>j&1))prop(a,j)})
  if(type==='trail'&&o.at[q.n])prop(o.at[q.n],q.n)
  if(type==='order'){o.at.slice(0,o.count).forEach((a,j)=>prop(a,j));this.order(o)}
  if(type==='align'){
   const list=o.at.map((a,j)=>prop(a,j,{len:12}));const end=prop(o.end,9,{look:'prism',mute:1,name:'Prism'})
   list.forEach((e,j)=>{const to=list[j+1]||end;e.answer=Math.atan2(to.x-e.x,to.z-e.z);e.len=Math.hypot(to.x-e.x,to.z-e.z);e.turn=1+(j*2+i)%3;e.face=e.answer+e.turn*Math.PI/2})
  }
  if(type==='race')o.at.forEach((a,j)=>prop(a,j))
  if(type==='defend')prop(o.at[0],0,{verb:o.ready,name:o.figure?o.name:'',ready:1,...this.figure(o)})
  if(type==='hold'&&o.at[q.n]){const e=prop(o.at[q.n],q.n,{mute:1});this.zone=this.h.ring(e,6.5,'#ffe08a')}
  if(type==='escort')prop(o.at[0],0,{verb:o.ready,name:'',ready:1,look:'wagon'})
  if(type==='carry'){o.at.forEach((a,j)=>prop(a,j,{verb:'Take',name:j?'Way brazier':o.name,mute:j>0}));prop(o.to,9,{look:'forge',mute:1,name:o.goal})}
  if(type==='choice'&&o.at)prop(o.at[0],0)
  if(type==='duel')this.duel(o)
 }
 // The shadow itself: the hero's own shape.
 figure(o){const p=this.h.p;return o.figure?{look:undefined,cls:p.cls,race:p.race,she:p.she,shade:'friend',self:1}:null}
 foe(o,at,more={}){
  this.foes=this.foes.filter(f=>!f.dead&&!f.wait||f.rival)
  const e=this.h.unit({...this.h.spot(this.i,...at),i:this.i,enemy:true,tale:true,level:this.h.level(this.i,later(this.book)),kind:o.kind??0,name:o.foe,factor:.72,force:.8,shade:o.shade,...more})
  e.active=true;this.foes.push(e);return e
 }
 duel(o){
  const p=this.h.p,e=this.foe(o,o.at[0],{kind:null,cls:o.self?p.cls:o.cls,race:o.self?p.race:o.race,name:o.name,factor:o.factor*(o.grand?this.h.grand?.()||1:1),force:1.2,rival:true,bg:true,...o.grand?{grand:true,self:1,she:p.she}:null})
  e.active=false
 }
 order(o){this.on={type:'order',seq:Array.from({length:o.count},(_,j)=>j).sort(()=>this.h.random()-.5),got:0,show:this.h.t+1.2,beat:0}}
 // Finish the step, or record one part of it.
 part(line,goal){
  const q=this.q;q.n++
  if(line)this.h.say(this.title,line)
  if(q.n>=goal)return this.next()
  this.h.reward(.03,{},later(this.book));this.place(this.i);this.h.save()
 }
 next(line){
  const i=this.i,p=this.h.p,q=this.q,late=later(this.book),name=this.title,steps=tales[this.book].steps;if(q.s>=steps.length)return
  q.s++;q.n=0;if(this.book===ninth)settle(p,q);else if(!late)p.progress[i]=Math.max(p.progress[i],Math.min(7,markAt(i,q.s)))
  this.h.chime('discover');if(line)this.h.say(name,line)
  this.h.reward(this.book>=againBook?.04:late?.08:.85/(steps.length-1),{},late);this.place(i);this.h.save()
  if(late&&q.s>=steps.length)this.h.finale(name,i)
 }
 // The Warden and the dungeon end a chapter. `how` is 'elite' or 'dungeon'. True when it counts.
 ends(i,how){
  if(!tales[i])return true
  const q=chapterState(this.h.p,i),last=tales[i].steps.length-1
  if(q.s!==last||(tales[i].steps[last][2]?.only||how)!==how)return false
  q.s++;return true
 }
 talk(i,e){
  if(i!==this.i||!this.step)return false
  const {0:type,2:o={}}=this.step
  if(type==='talk'){
   const told=o.recall?[3,4,5].map(j=>deed(this.h.p,j)).filter(Boolean):[]
   this.next();this.h.speak(e,this.h.guide(i),[...pages(o.say),...told]);return true
  }
  if(type==='choice'&&o.guide){this.h.speak(e,this.h.guide(i),pages(o.ask),o.picks);return true}
  return false
 }
 pick(k){
  const {0:type,2:o}=this.step||[];if(type!=='choice'||!o.picks[k])return
  const c=o.picks[k];this.q.c=k
  this.h.reward(c.xp||0,{gold:c.gold,gear:c.gear},later(this.book));this.next(c.end)
 }
 use(e){
  const {0:type,2:o={}}=this.step||[],t=this.h.t;if(!type||e.mute||!this.props.includes(e))return
  if(type==='gather'){
   const q=this.q,line=o.lines[bits(q.n)];q.n|=1<<e.j;this.h.chime('gather');this.h.pulse(e,'#bfe9ff',2);this.gone(e)
   if(bits(q.n)>=o.at.length)return this.next(line)
   this.h.say(this.title,line);this.h.reward(.03,{},later(this.book));this.foe(o,this.beside(e,5),{});this.h.save();return
  }
  if(type==='trail'){this.h.chime('page');this.h.pulse(e,'#ffd58a',2);return this.part(o.lines[this.q.n],o.at.length)}
  if(type==='order'){
   const on=this.on;if(!on)return
   // Answering early cuts the demonstration short.
   if(on.beat){on.beat=0;on.got=0}
   if(on.seq[on.got]===e.j){
    on.got++;this.h.chime('bell',{pitch:.8+.18*e.j});this.h.pulse(e,'#9dffc0',2.4);on.show=t+9
    if(on.got>=o.count)this.next(o.done)
   }else{
    this.h.chime('deny');this.h.pulse(e,'#ff7b62',3);on.got=0;on.beat=0;on.show=t+1.6;this.h.say(this.title,'Not that one. Watch again.')
    if(this.foes.filter(f=>!f.dead&&!f.wait).length<2)this.foe({foe:this.h.beast(this.i),kind:this.h.kind(this.i)},this.beside(e,6))
   }
   return
  }
  if(type==='align'){e.turn=(e.turn+3)%4;e.face=e.answer+e.turn*Math.PI/2;this.h.chime('stone');if(this.lit()>=o.at.length)this.next(o.done);return}
  if(type==='race'){
   this.on??={type:'race',end:t+o.secs};this.h.chime('gather');this.h.pulse(e,'#ff7b62',4);this.gone(e)
   if(!this.props.length)return this.next(o.done)
   if(this.props.length%2)this.foe({foe:this.h.beast(this.i),kind:this.h.kind(this.i)},this.beside(e,7));return
  }
  if(type==='defend'){this.gone(e);const w=this.ward({x:e.x,z:e.z},{still:1,look:o.look,name:o.name,sturdy:2.4,...this.figure(o)});this.on={type:'defend',w,wave:0,next:t+1.5};return}
  if(type==='escort'){this.gone(e);const w=this.ward({x:e.x,z:e.z},{cls:3,race:2,tow:'wagon',trade:'drover',name:o.name,sturdy:1.7,...o.who});this.on={type:'escort',w,to:1};this.h.speak(w,o.name,pages(o.say));return}
  if(type==='carry'){this.on={type:'carry',end:t+o.secs,secs:o.secs,chase:t+4};this.h.torch(1);this.h.chime('gather');e.mute=1;return}
  if(type==='choice')this.h.speak(e,o.name,pages(o.ask),o.picks)
 }
 ward(at,o){const w=this.h.unit({...at,i:this.i,ally:'Ward',tale:true,...o});this.foes.push(w);return w}
 // Open ground r away with nothing solid in between, so whatever arrives there can always reach its goal.
 beside(e,r){
  const c=this.h.centre(this.i),turn=this.h.random()*6.28;let at
  for(let k=0;k<24;k++){const a=turn+k*.785,d=r*(1-Math.floor(k/8)*.25);at={x:e.x+Math.sin(a)*d,z:e.z+Math.cos(a)*d};if(this.h.clear(at,e))break}
  return [at.x-c.x,at.z-c.z]
 }
 // A foe that has not moved for a while is caught on something. Bring it to the fight.
 unstick(e){
  const goal=e.foe||e.prey||this.h.p,t=this.h.t,was=e.stood
  // Only a foe that stands still counts. One that is being led away is doing its job.
  if(!was||!e.active||e.dead||e.wait||e.zone||e.afraid>t||this.h.dist(e,goal)<5.5||this.h.dist(e,was)>1.5){e.stood={x:e.x,z:e.z,t};return}
  if(t<was.t+5)return
  const v=this.h.spot(this.i,...this.beside(goal,5));e.x=v.x;e.z=v.z;e.stood=null;this.h.pulse(e,'#ff9a6b',2.5)
 }
 gone(e){this.h.drop(e);this.props=this.props.filter(a=>a!==e)}
 lit(){let n=0;for(const e of this.props)if(e.j<9&&e.j===n&&e.turn===0)n++;return n}
 retry(line){this.h.chime('deny');this.h.say(this.title,line);this.place(this.i)}
 fell(w){
  if(w.ally!=='Ward'||!this.on)return
  this.retry(this.step[2].fail||w.name+' is overrun. Catch your breath and try again.')
 }
 killed(e){
  if(this.i<0||e.i!==this.i||!this.step)return
  const {0:type,2:o={}}=this.step
  if(type==='kill'&&e.name===this.h.beast(this.i)){const q=this.q;if(++q.n>=o.goal)this.next();return}
  if(type==='duel'&&e.rival&&e.tale)this.next(o.done)
 }
 hurt(){if(this.on?.type==='carry')this.on.end-=.8}
 // The hero fell or left the area. Timed steps start over.
 leave(){if(this.on&&this.on.type!=='order')this.place(this.i)}
 walk(w,dt){
  const on=this.on;if(!on||on.w!==w||on.type!=='escort'||w.still)return false
  const p=this.h.p,busy=this.foes.some(f=>f.enemy&&!f.dead&&!f.wait)
  if(busy||this.h.dist(p,w)>11)return false
  const o=this.step[2],c=this.h.centre(this.i),a=o.at[on.to],to={x:c.x+a[0],z:c.z+a[1]},d=Math.hypot(to.x-w.x,to.z-w.z),s=Math.min(d,dt*3.4)
  if(d<.6){
   if(++on.to>=o.at.length){this.next(o.done);return false}
   for(let j=0;j<on.to;j++)this.foe(o,this.beside(w,8)).prey=w
   this.h.say(o.name,o.cries?o.cries[Math.min(on.to-2,o.cries.length-1)]:on.to===2?'“Thieves! I told you there would be thieves!”':'“More of them. Of course there are more of them.”');return false
  }
  w.x+=(to.x-w.x)/d*s;w.z+=(to.z-w.z)/d*s;w.face=Math.atan2(to.x-w.x,to.z-w.z);return true
 }
 tick(dt){
  if(this.loose?.length)this.loose=this.loose.filter(e=>{if(e.dead||e.wait)return false;if(this.h.dist(this.h.p,e)<27)return true;this.h.drop(e);return false})
  if(this.i<0||!this.step)return
  const {0:type,2:o={}}=this.step,h=this.h,p=h.p,t=h.t,q=this.q,on=this.on
  if(type==='listen'){
   const a=o.at[q.n],s=h.spot(this.i,...a),d=h.dist(p,s),k=d<3.4?4:d<9?3:d<17?2:d<30?1:0
   this.mood=warmth[k]
   if(t>=(this.beat||0)&&k){this.beat=t+(o.beat?.3:.25)+d*.045;h.chime(o.beat?'heart':'crystal',{gain:1-d/40,pitch:.7+k*.1});h.pulse(p,['#6f8fc0','#7fb0e8','#a8dcff','#ffe3a0','#ffb35c'][k],1.1+k*.45)}
   if(k===4){const e=h.unit({...s,i:this.i,poi:'tale',mute:1,look:o.look,name:o.name});(this.loose??=[]).push(e);h.chime('gather');h.pulse(e,'#ffe3a0',4);const line=o.lines[q.n];this.part(line,o.at.length)}
   return
  }
  if(type==='order'&&on&&t>=on.show){
   if(!on.beat)on.got=0
   const e=this.props[on.seq[on.beat]];if(e){h.pulse(e,'#ffd070',2.6);h.chime('bell',{x:e.x,z:e.z,pitch:.8+.18*on.seq[on.beat]})}
   if(++on.beat>=o.count){on.beat=0;on.show=t+5}else on.show=t+.75
  }
  if(type==='align'){const n=this.lit();for(const e of this.props)if(e.j<9){e.lit=e.j<=n;h.face(e,e.face,e.lit)}else h.face(e,0,n>=o.at.length)}
  if(on?.type==='race'&&t>on.end)return this.retry(o.fail)
  for(const f of this.foes)if(f.enemy&&!f.rival)this.unstick(f)
  // A foe that yields is never killed. It stops at a share of its health.
  if(type==='duel'&&o.yields){const f=this.foes.find(f=>f.rival&&!f.dead);if(f&&!f.wait&&f.hp<=f.max*o.yields){this.h.drop(f);this.foes=this.foes.filter(a=>a!==f);return this.next(o.done)}}
  if(on?.type==='defend'){
   if(h.dist(p,on.w)>34)return this.retry('You left '+on.w.name.toLowerCase()+' behind. Try again.')
   const left=this.foes.some(f=>f.enemy&&!f.dead&&!f.wait)
   if(!left&&!on.next){if(on.wave>=o.waves.length)return this.next(o.done);on.next=t+1.8}
   if(on.next&&t>=on.next){on.next=0;for(let j=0;j<o.waves[on.wave];j++)this.foe(o,this.beside(on.w,11)).prey=on.w;on.wave++}
  }
  if(on?.type==='escort'&&h.dist(p,on.w)>40)return this.retry(o.fail)
  if(on?.type==='carry'){
   const goal=this.props.find(e=>e.j===9),hearth=this.props.find(e=>e.j>0&&e.j<9&&!e.spent&&h.dist(p,e)<3.6)
   if(hearth){hearth.spent=true;on.end=t+o.secs;h.chime('gather');h.pulse(hearth,'#ffb35c',3)}
   if(h.dist(p,goal)<4.2){h.torch(0);return this.next(o.done)}
   if(t>=on.chase){on.chase=t+7;this.foe({foe:'Cinder wisp',kind:3},this.beside(p,9),{factor:.45})}
   h.torch(Math.max(.15,(on.end-t)/o.secs))
   if(t>on.end)return this.retry(o.fail)
  }
  if(type==='hold'){
   const e=this.props[0];if(!e)return
   const inside=h.dist(p,e)<6.5;this.fill=Math.max(0,Math.min(o.secs,(this.fill||0)+(inside?dt:-dt*.5)))
   if(this.at!==e){this.at=e;this.fill=0;this.wave=0}
   if(inside&&t>=(this.wave||0)&&this.foes.filter(f=>!f.dead&&!f.wait).length<2){this.wave=t+5;this.foe(o,this.beside(e,10))}
   if(this.fill>=o.secs){this.fill=0;h.pulse(e,'#fff0a8',7);const last=q.n+1>=o.at.length;if(last)this.next(o.done);else this.part('',o.at.length)}
  }
 }
 // Objective line and where the marker points. Searches and trails are left to the player for a while.
 task(i){
  const book=this.bookAt(i);if(book<0)return null
  const q=chapterState(this.h.p,book),step=tales[book].steps[q.s];if(!step)return null
  const {0:type,1:text,2:o={}}=step,h=this.h,p=h.p,on=this.i===i?this.on:null,near=list=>list.sort((a,b)=>h.dist(p,a)-h.dist(p,b))[0]
  let line=text,to=null
  if(type==='kill'){line+=' · '+q.n+'/'+o.goal;to='beast'}
  else if(type==='talk'||type==='choice'&&o.guide)to='guide'
  else if(type==='delve')to='cave'
  else if(this.i===i){
   const open=this.props.filter(e=>!e.mute)
   to=near(open)||near(this.props.slice())||null
   if(type==='gather')line+=' · '+bits(q.n)+'/'+o.at.length
   if(type==='trail'){line+=' · '+q.n+'/'+o.at.length;if(to&&q.n&&h.t-this.since<14&&h.dist(p,to)<30)to=null}
   if(type==='order'){line+=' · '+(on?.got||0)+'/'+o.count;if(to&&h.dist(p,to)<14)to=null}
   if(type==='align'){line+=' · '+this.lit()+'/'+o.at.length;to=this.props.find(e=>e.j<9&&e.turn)||to}
   if(type==='listen'){const s=h.spot(i,...o.at[q.n]);line=text+' · '+q.n+'/'+o.at.length+' · '+this.mood;to=h.dist(p,s)>34?s:null}
   if(type==='race')line=on?o.clock+' '+Math.max(0,Math.ceil(on.end-h.t))+' s · '+this.props.length+' left':text
   if(type==='defend'&&on){line=text+' · Wave '+Math.max(1,on.wave)+'/'+o.waves.length;to=on.w}
   if(type==='escort'&&on){line=h.dist(p,on.w)>11?o.name+' is waiting for you':'Walk with '+o.name+' · '+(on.to-1)+'/'+(o.at.length-1);to=h.dist(p,on.w)>11?on.w:null}
   if(type==='carry'&&on){line='Reach a brazier or the forge · '+Math.max(0,Math.ceil(on.end-h.t))+' s';const goal=this.props.find(e=>e.j===9),next=near(this.props.filter(e=>e.j>0&&e.j<9&&!e.spent));to=next&&h.dist(p,goal)>h.dist(p,next)+8?next:goal}
   if(type==='hold')line+=' · '+q.n+'/'+o.at.length+(this.fill>0?' · '+Math.round(this.fill/o.secs*100)+'%':'')
   if(on&&['defend','escort'].includes(type)){const foe=near(this.foes.filter(f=>f.enemy&&!f.dead&&!f.wait));if(foe&&h.dist(p,foe)>9)to=foe}
   if(type==='duel')to=this.foes.find(f=>f.rival&&!f.dead)||null
  }
  return {line,to}
 }
}
// Long speeches turn over a page at a time.
const pages=words=>{const out=[];for(const part of words.match(/[^.?!]+[.?!]+[”]?\s*/g)||[words]){if(out.length&&(out.at(-1)+part).length<125)out[out.length-1]+=part;else out.push(part)}return out.map(a=>a.trim())}
const bits=n=>{let c=0;while(n){c+=n&1;n>>=1}return c}

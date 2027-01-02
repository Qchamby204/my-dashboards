// Hunters for hire. You pick a name, go about your day, and they find you. Three times they strike, lose some
// blood and slip away. Then you know where they camp. Each wears a famous set of armour, has one dirty trick
// and remembers how the last meeting went. main.js lends the running game as `g`.
//   p.stalk = {who, met:0..3, wait:seconds, purse, last:'won'|'lost'|'ran'}
//   p.stalked = {who: {won, lost}}
import {gate,opensAt} from './opens.js'
import {land} from './lore.js'
import {troves} from './troves.js'
import {finds} from './trails.js'
import {build} from './props.js'
import {blade,bow,spell,knife} from './raid.js'
import {track,untrack} from './trail.js'
const {sin,cos,PI,hypot,min,max}=Math
export const stalkLevel=gate.stalk,meetings=3,looksEach=2
// How much health is left when they have had enough of each meeting.
export const quits=[.58,.48,.38]
export const hunters=[
 {id:'gaunt',n:'Sexton Gaunt',level:15,set:'gravetoll',cls:1,race:5,moves:blade,hue:0,color:0xff9440,fury:'Gaunt stops smiling.',trick:'dead',warn:'Plays dead.',
  about:'Buries people for a living. Prefers to start early.',first:'I’ve dug yours already. Lovely view.',again:['Hold still. I only measured you once.','Third time. I’m running out of hymns.'],camp:'You followed me home? Nobody visits me at home.',
  won:'Back from the grave. Professionally, I’m embarrassed.',lost:'You again. I’d already carved the name.',ran:'Running won’t help. I bury runners too.',end:'Put me somewhere with a view.'},
 {id:'nerys',n:'Nerys Undertow',level:15,set:'drownedking',cls:8,race:1,she:1,moves:spell,hue:4,color:0x46dcc0,fury:'The water is rising.',trick:'net',warn:'Throws a net.',
  about:'Was a fisher, until somebody paid better for people.',first:'Don’t thrash. It only tightens the net.',again:['You’re bigger than they said. Extra, then.','I always land them on the third cast.'],camp:'Mind the nets. Oh, you won’t be needing to.',
  won:'The one that got away. I’ve told everyone you were larger.',lost:'I threw you back once. That was a mistake.',ran:'Slippery. I like slippery.',end:'Fine. Cut the line.'},
 {id:'corin',n:'Corin Crackle',level:19,set:'stormshard',cls:4,race:0,moves:spell,hue:4,color:0x5cc4ff,fury:'Corin’s hair stands straight up.',trick:'copies',warn:'Makes copies of himself.',
  about:'Expelled from three schools. Two of them are still standing.',first:'This is a practical exam. You’re the practical.',again:['I’ve revised since last time!','If this fails I have to write it all up again.'],camp:'You can’t be here, this is a laboratory. It’s a tent, but still.',
  won:'I have adjusted the theory. The theory was you.',lost:'You’re back! I had so many follow-up questions.',ran:'Please stop leaving in the middle of my results.',end:'Write down… that it was… nearly perfect.'},
 {id:'vane',n:'Mistress Vane',level:24,set:'duskwing',cls:3,race:2,she:1,moves:knife,hue:9,color:0xb48cff,fury:'You lose sight of Vane’s hands.',trick:'purse',warn:'Steals from your purse.',
  about:'Takes your life last. There is an order to these things.',first:'Nice boots. I’ll have them cleaned before I sell them.',again:['I came back for the other half.','You should see what I got for your buttons.'],camp:'You want it back? It’s all around you, darling. Most of it’s yours.',
  won:'You had your hand in my pocket. I was almost flattered.',lost:'I kept something of yours. Guess what.',ran:'Leaving so soon? I hadn’t finished shopping.',end:'Take it, then. It never suited me.'},
 {id:'brakka',n:'Brakka Two-Horns',level:30,set:'warhorn',cls:0,race:4,moves:blade,hue:0,color:0xff5038,fury:'Brakka blows the second horn.',trick:'beasts',warn:'Whistles for help.',
  about:'Has never fought alone. Says it’s about friendship.',first:'You! Good! I was getting BORED!',again:['I brought the same friends! They like you!','My mother asks about you!'],camp:'A GUEST! Somebody put the kettle on!',
  won:'You beat me! I told EVERYONE!',lost:'You’re alive! Good! We go again!',ran:'Come back! I wasn’t angry, I was just LOUD!',end:'Best one yet. Same time next week?'},
 {id:'nettle',n:'Old Hob Nettle',level:37,set:'gravebloom',cls:7,race:8,moves:spell,hue:7,color:0x7ce08a,fury:'Something green is moving under his coat.',trick:'brew',warn:'Drinks a healing brew.',
  about:'Sells cures on market day. Causes the rest of the week.',first:'You look pale. You’ll look paler.',again:['Still up? I must write to the apothecary.','Third dose usually does it.'],camp:'Don’t touch the jars. Don’t smell the jars. Don’t look at that jar.',
  won:'I’ve changed the recipe. You won’t taste it.',lost:'Back on your feet! I do good work, don’t I?',ran:'Side effects may include running.',end:'Water me… now and then.'},
 {id:'tally',n:'The Tallyman',level:44,set:'lasthour',cls:6,race:6,moves:spell,hue:1,color:0x58b4ff,fury:'The Tallyman turns the glass over.',trick:'clock',warn:'Takes the time off your skills.',
  about:'Keeps a list of hours. Yours has a line through it.',first:'You are eleven minutes late.',again:['We are behind schedule. Yours, not mine.','I have moved two other deaths for this.'],camp:'Visiting hours are over.',
  won:'I have had to rewrite the whole page.',lost:'You were crossed out. This is most irregular.',ran:'You cannot run out on a clock.',end:'Ah. So that is what… the time is.'},
 {id:'ilya',n:'Ilya Half-Light',level:51,set:'eclipse',cls:2,race:2,she:1,moves:bow,hue:9,color:0xffc860,fury:'Ilya looses two arrows with one breath.',trick:'dark',warn:'Puts the light out.',
  about:'You won’t see her. That’s the whole of the description.',first:'I have been behind you since breakfast.',again:['You hum when you walk. Did you know?','You checked behind every tree but one.'],camp:'You found me. Nobody’s found me. Sit down a moment. No? No.',
  won:'I let you look at me. It won’t happen twice.',lost:'I watched you get up. It took a while.',ran:'You were faster this morning.',end:'Leave the lamp on.'}]
export const hunterOf=id=>hunters.find(h=>h.id===id)||null
const rec=(p,id)=>(p.stalked??={})[id]??={won:0,lost:0}
export const beaten=p=>hunters.filter(h=>p.stalked?.[h.id]?.won).length
export const pays=p=>120+p.level*14
// The looks of the set that are still to win, the shoulders first.
export const unwon=(p,h)=>troves[h.set].slots.filter(s=>!p.collection?.[s+'-3-0-'+h.set])
export function hire(p,id,rnd=Math.random){
 const h=hunterOf(id);if(!h||p.level<h.level)return null
 p.stalk={who:id,met:0,wait:60+rnd()*60};const r=p.stalked?.[id];if(r?.won||r?.lost)p.stalk.last=r.won?'won':'lost'
 return h
}
export function greeting(p){
 const s=p.stalk,h=hunterOf(s?.who);if(!h)return ''
 if(s.met>=meetings)return h.camp
 return s.last&&(s.last!=='won'||!s.met)?h[s.last]:s.met?h.again[s.met-1]:h.first
}
// The meeting ends with the hunter slipping away. True when their camp is known now.
export function slipped(p,rnd=Math.random){const s=p.stalk;s.met++;delete s.last;s.wait=120+rnd()*120;return s.met>=meetings}
export function missed(p,how,rnd=Math.random){const s=p.stalk;if(!s)return;s.last=how;s.wait=(how==='lost'?150:90)+rnd()*60;if(how==='lost')rec(p,s.who).lost++}
export function bagged(p){
 const s=p.stalk,h=hunterOf(s?.who);if(!h)return null
 const gold=pays(p)+(s.purse||0);p.gold+=gold;rec(p,h.id).won++;delete p.stalk
 return {h,gold,looks:unwon(p,h).slice(0,looksEach)}
}
// Something off a saved page that makes no sense is dropped.
export function mendStalk(h){
 const s=h.stalk;if(s!=null){if(typeof s!=='object'||!hunterOf(s.who))delete h.stalk;else{s.met=Number.isInteger(s.met)?min(meetings,max(0,s.met)):0;s.wait=Number.isFinite(s.wait)?min(400,max(0,s.wait)):60;if(s.purse!=null)s.purse=Number.isFinite(s.purse)?max(0,Math.floor(s.purse)):0;if(!['won','lost','ran'].includes(s.last))delete s.last}}
 if(h.stalked!=null){if(typeof h.stalked!=='object'||Array.isArray(h.stalked))delete h.stalked;else for(const k in h.stalked){const r=h.stalked[k];if(!hunterOf(k)||!r||typeof r!=='object'){delete h.stalked[k];continue}for(const q of ['won','lost'])r[q]=Number.isFinite(r[q])?max(0,Math.floor(r[q])):0}}
}
const camp=()=>build([...[-.7,.7].flatMap(z=>[['box','#4d2f22',-.55,.95,z,.09,2.3,.09,0,0,-.5],['box','#4d2f22',.55,.95,z,.09,2.3,.09,0,0,.5]]),['box','#3a3244',-.56,.95,0,.06,2.2,1.7,0,0,-.5],['box','#463c54',.56,.95,0,.06,2.2,1.7,0,0,.5],
 ...Array.from({length:8},(_,k)=>['nut','#79808e',1.9+.62*sin(k*PI/4),.1,1.1+.62*cos(k*PI/4),.3,.24,.3,k,k]),['tube','#4d2f22',1.9,.16,1.1,.14,.9,.14,1.4,.5],['tube','#4d2f22',1.9,.18,1.1,.14,.9,.14,1.4,2],['gem','#ff8a1c',1.9,.46,1.1,.42,.8,.42],['gem','#ffd35a',1.96,.4,1.16,.24,.5,.24],
 ['box','#7c4a2c',-1.5,.24,1,.7,.46,.5,0,.4],['box','#c99340',-1.5,.38,1.02,.72,.07,.52,0,.4],['box','#fff3d6',-1.45,.49,1.02,.34,.02,.28,0,.7]])
// --- Dirty tricks. Each is used once in a meeting, when the hunter starts to lose. ---
const tricks={
 dead(e,g){e.locked=e.limp=true;e.fell=g.time();e.down=e.fell+2.6;g.select(null);g.remark(e.name,'…',2400);return ()=>{if(g.time()<e.down)return false;e.locked=e.limp=false;e.down=0;e.hp=min(e.max,e.hp+e.max*.14);g.remark(e.name,'You stopped. They always stop.',3600);g.select(e);g.glow(e,0xff9440);return true}},
 net(e,g){g.float(e,'Throws a net','#9df0ff');if(!g.evading()){g.snare(1.9);g.notify('A net! You are held for a moment.',1900)}},
 copies(e,g){for(const s of [-1,1]){const q=g.valid({x:e.x+3*s,z:e.z+1.5});g.rouse({...q,i:e.i,cls:e.cls,race:e.race,name:e.name,build:e.build,factor:.05,force:.25,share:.1,echo:true,ambush:false})}g.remark(e.name,'Two of us agree with me.',2800)},
 purse(e,g){const n=Math.floor(min(g.p.gold*.1,60+g.p.level*6));g.p.gold-=n;g.p.stalk.purse=(g.p.stalk.purse||0)+n;g.sound('chest');g.notify(n?e.name+' took '+n+' gold. Win it back at the end.':e.name+' found your purse empty. It is a little embarrassing.',3000)},
 beasts(e,g){for(const s of [-1,1]){const q=g.valid({x:e.x+3.4*s,z:e.z});g.rouse({...q,i:e.i,...g.beast(e.i),factor:.55,force:.4,ambush:false})}g.sound('roar');g.remark(e.name,'FRIENDS! Over here!',2600)},
 brew(e,g){const from=e.hp,end=g.time()+3.2;let tick=0;g.remark(e.name,'Bottoms up.',2400);return ()=>{if(from-e.hp>e.max*.07){g.float(e,'The bottle breaks','#ffe9a0');return true}if(g.time()>tick){tick=g.time()+.5;e.hp=min(e.max,e.hp+e.max*.028);g.float(e,'+','#9dffb0')}return g.time()>end}},
 clock(e,g){g.delay(4);g.notify('Your skills need four more seconds.',2400);g.glow(g.p,0x58b4ff)},
 dark(e,g){g.blind(2600);g.remark(e.name,'Shh.',2000)}
}
export class Stalkers{
 constructor(g){this.g=g;this.foe=null;this.done=null}
 // Only out on the road, with nothing else going on.
 watch(dt=.8){
  const {g}=this,{p}=g,s=p.stalk,e=this.foe
  if(e){if(!g.entities().includes(e))this.foe=null;else if(!e.wait&&!e.camped&&(e.met&&!e.active||hypot(e.x-p.x,e.z-p.z)>38))this.lose('ran');return}
  if(!s||!g.calm()||g.safe())return
  if(s.met>=meetings){if(!g.entities().some(q=>q.hideout))this.settle();return}
  s.wait-=dt;if(s.wait<=0)this.strike()
 }
 body(h){return ()=>this.g.hunter({cls:h.cls,race:h.race,she:h.she,name:h.n,gear:Object.fromEntries([...troves[h.set].slots.map(k=>[k,{slot:k,suit:h.set,tier:0,rarity:3,level:60}]),['weapon',{slot:'weapon',arm:h.set,tier:0,rarity:3,level:60}]])})}
 make(h,q,o){
  const {g}=this,won=min(5,g.p.stalked?.[h.id]?.won||0)
  const e=g.rouse({...q,i:g.here(),name:h.n,cls:h.cls,race:h.race,bg:true,build:this.body(h),duel:{moves:h.moves,hue:h.hue,color:h.color,fury:h.fury},stalker:h.id,ambush:false,share:2.5,force:.95+won*.03,...o,factor:o.factor*(1+won*.08)})
  const fight=e.script;let busy=null,used=false
  e.script=(f,dt)=>{
   e.met=true
   if(busy){if(busy())busy=null;if(e.locked)return false}
   if(!used&&e.hp<e.max*(e.camped?.5:.82)){used=true;busy=tricks[h.trick](e,g)||null;if(e.locked){g.wipe(e);return false}}
   return fight?.(f,dt)
  }
  this.foe=e;return e
 }
 strike(){
  const {g}=this,{p}=g,h=hunterOf(p.stalk.who),a=g.ahead(),n=p.stalk.met
  const e=this.make(h,g.valid({x:p.x+7*sin(a),z:p.z+7*cos(a)}),{factor:4.2})
  e.slips=()=>this.slip(e);e.least=quits[n]
  g.sting('discover');g.smoke(e);g.announce(h.n,n?'Ambush '+(n+1)+' of '+meetings:'Somebody has found you first',3000);g.later(()=>g.remark(h.n,greeting(p),4600),500)
 }
 slip(e){
  const {g}=this,{p}=g,h=hunterOf(e.stalker);this.clear(e)
  const known=slipped(p);g.save()
  g.announce(known?'You know where '+h.n+' sleeps':h.n+' slips away',known?'Follow the gold marker and finish it.':(meetings-p.stalk.met)+' more '+(meetings-p.stalk.met>1?'times':'time')+', then you will find the camp.',3600)
  if(known)this.settle(true)
 }
 clear(e){const {g}=this;g.smoke(e);g.remove(e);this.foe=null;for(const q of [...g.entities()])if(q.echo&&!q.wait)g.remove(q)}
 lose(how){const e=this.foe;if(!e)return;if(!e.camped)this.clear(e);else this.foe=null;missed(this.g.p,how);this.g.save()}
 // The hero went down. A hunter at camp simply waits there for the next try.
 fallen(){if(this.foe)this.lose('lost')}
 place(){const {g}=this,i=g.p.stalk.i??=g.here(),q=finds[i][(hunters.findIndex(h=>h.id===g.p.stalk.who)*2+(g.p.stalked?.[g.p.stalk.who]?.won||0))%finds[i].length];return {...g.pos(i,q[0],q[1]),i}}
 settle(lead=false){
  const {g}=this,{p}=g,h=hunterOf(p.stalk.who),q=this.place()
  if(!g.entities().some(e=>e.hideout))g.unit({x:q.x-1.6,z:q.z-1.6,i:q.i,poi:'camp site',prop:true,hideout:true,mute:true,name:h.n+'’s camp',far:58,build:camp})
  if(lead){this.point();g.arrive()}
 }
 point(){const {g}=this,{p}=g,h=hunterOf(p.stalk.who),q=this.place();track(p,'pin',{x:q.x,z:q.z,n:h.n,say:'Finish it at the camp in '+land[q.i]});g.save()}
 // At the camp they get up from the fire. No slipping away this time.
 near(){
  const {g}=this,{p}=g,s=p.stalk;if(!s||s.met<meetings||this.foe||!g.calm())return
  const q=this.place();if(hypot(q.x-p.x,q.z-p.z)>11)return
  const h=hunterOf(s.who),e=this.make(h,g.valid({x:q.x,z:q.z}),{factor:6.6})
  e.camped=true;g.sting('discover');g.announce(h.n,'No running this time',2800);g.later(()=>g.remark(h.n,s.last?h[s.last]:h.camp,4600),500)
 }
 slain(e){
  if(!e.stalker)return
  const {g}=this,{p}=g,won=bagged(p);this.foe=null;if(!won)return
  const names=won.looks.map(slot=>{const item={slot,suit:won.h.set,tier:0,rarity:3,level:p.level,ilvl:1,name:troves[won.h.set].n+' '+slot,shown:true};p.collection[slot+'-3-0-'+won.h.set]=item;return slot})
  if(p.pin?.n===won.h.n)untrack(p)
  for(const q of [...g.entities()])if(q.hideout||q.echo&&!q.wait)g.remove(q)
  if(p.level===60)g.marks(3);g.save();g.remark(won.h.n,won.h.end,4200)
  g.later(()=>{g.sting('chapter');g.announce(won.h.n+' is beaten',won.gold+' gold'+(names.length?' · New looks: '+troves[won.h.set].n+' '+names.join(' and ')+'. Wear them from My look.':' · You have every piece of '+troves[won.h.set].n+'.'),5600)},4400)
 }
 // --- In the journal ---
 card(){
  const {g}=this,{p}=g,s=p.stalk,h=hunterOf(s?.who);if(p.level<opensAt(p,'stalk'))return ''
  if(!h)return '<div class="tile trail"><b>Hunters for hire</b><p>Eight hunters in famous armour will take money to find you. Pick one and win the look of what they wear.</p>'+g.button('stalk-list','See who is out there')+'</div>'
  return '<div class="tile trail"><b>'+h.n+' is hunting you</b><p>'+(s.met<meetings?(s.met?'You have met '+(s.met>1?'twice':'once')+'. ':'')+'Go about your day. They will find you on the road, never in town.':'You know where the camp is, in '+land[s.i??g.here()]+'.')+'</p><div class="row">'+(s.met>=meetings?g.button('stalk-go','Show me'):'')+g.button('stalk-list','About the hunters')+'</div></div>'
 }
 list(){
  const {g}=this,{p}=g
  g.dialog('Hunters for hire','<p>Pick one. They strike three times when you least expect it, then you learn where they camp. Beat them there for gold and '+looksEach+' pieces of their armour to wear as your look.</p><div class="list hunters">'+hunters.map(h=>{const r=p.stalked?.[h.id],left=unwon(p,h).length,on=p.stalk?.who===h.id,open=p.level>=h.level,t=troves[h.set]
   return '<div class="tile'+(on?' active':'')+'" style="--tone:'+t.tint+'"><small>'+t.n+' · '+(8-left)+' of 8 looks'+(r?.won?' · Beaten '+r.won+(r.won>1?' times':' time'):'')+'</small><b>'+h.n+'</b><p>'+h.about+' '+h.warn+'</p>'+(on?g.button('stalk-off','Call it off'):open?g.button('stalk-'+h.id,p.stalk?'Pick this one instead':'Let them come'):'<small>Level '+h.level+'</small>')+'</div>'}).join('')+'</div>')
 }
 act(n){
  const {g}=this,{p}=g
  if(n==='list')return this.list()
  if(n==='go'){if(p.stalk?.met>=meetings)this.point();return g.close()}
  const drop=()=>{const h=hunterOf(p.stalk?.who);if(h&&p.pin?.n===h.n)untrack(p);if(p.stalk?.purse){p.gold+=p.stalk.purse}if(this.foe)this.clear(this.foe);for(const q of [...g.entities()])if(q.hideout)g.remove(q);delete p.stalk}
  if(n==='off'){drop();g.save();return this.list()}
  const now=hunterOf(n);if(!now||p.level<now.level)return
  drop();hire(p,n);g.save();g.close();g.announce(now.n+' has your name','Go about your day. They will find you.',3600)
 }
}

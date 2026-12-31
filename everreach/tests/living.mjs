// Runs the townsfolk, travellers and road events against a small stand-in for the game.
import assert from 'node:assert/strict'
globalThis.document??={createElement:()=>({getContext:()=>null,style:{}})}
const {LivingWorld,placesOf,setPlaces}=await import('../townsfolk.js')
const {allowed,centres}=await import('../world.js')
const {people,rovers,caravans,after}=await import('../folk.js')
const zone=(x,z)=>centres.reduce((b,c,i)=>Math.hypot(x-c[0],z-c[1])<Math.hypot(x-centres[b][0],z-centres[b][1])?i:b,0)
function make(){
 const units=[],log=[],sky={rain:0,kind:'clear'}
 const g={p:{x:centres[0][0],z:centres[0][1]+20,level:12,hp:100,gold:500,found:[],rares:[],played:0,id:7},t:0,h:9,shown:null,panel:'',earned:0,
  time:()=>g.t,hour:()=>g.h,night:()=>g.h>20||g.h<5?1:0,sky:()=>sky,near:()=>units.filter(e=>!e.dead&&Math.hypot(e.x-g.p.x,e.z-g.p.z)<60),zone,calm:()=>true,health:()=>100,
  unit:a=>{const e={hp:100,max:100,...a};units.push(e);return e},drop:e=>{e.dead=true;const n=units.indexOf(e);if(n>=0)units.splice(n,1)},
  announce:(...a)=>log.push(a),notify:(...a)=>log.push(a),need:()=>1000,needAt:()=>1000,levelOf:i=>1+i*7,fieldLevel:()=>12,land:i=>'Region '+i,beast:()=>0,beastName:()=>'Beast',
  earn:(xp,gold)=>{g.earned+=xp;g.p.gold+=gold},loot:o=>log.push(['loot',o]),dialog:(a,b)=>g.panel=b,button:(a,n,off)=>`<button ${a}${off?' disabled':''}>${n}</button>`,close:()=>g.panel='',
  sound(){},sting(){},play(){},perform(){},cue(){},attack(){},befriend(){},save(){},goods:()=>[{item:{name:'Ring'},price:40,note:'',colour:''}],receive:i=>log.push(['got',i]),later:f=>f()}
 const w=new LivingWorld(g);w.reset();for(let i=0;i<8;i++)w.populate(i);w.roam();w.nextEvent=1e9
 return {g,w,units,log,sky}
}
// Every home, workplace and post can be stood on.
{
 const {w,units}=make()
 assert.equal(w.folk.length,people.flat().length);assert.equal(w.travellers.length,rovers.length+1+caravans.length*3)
 for(const e of units)assert(allowed(e.x,e.z),e.name+' starts on blocked ground')
 for(const e of w.folk)for(const q of placesOf(e.i)){const s=w.stand(q,e);assert(allowed(s.x,s.z),e.name+' cannot stand at '+q.kind)}
}
// A full day with everyone visible: they work, move, go home, and never enter a wall.
{
 const {g,w,sky}=make(),seen=new Map(w.folk.map(e=>[e,new Set()]));for(const e of w.folk)e.m={rotation:{y:0},userData:{}}
 g.p.x=9e3
 let stuck=0,checks=0
 for(let s=0;s<26*60*6;s++){
  g.h=(6+s/360)%24;g.t+=1/6;sky.rain=g.h>12&&g.h<13?.6:0
  for(const e of w.folk){if(e.away)continue;w.drive(e,1/6);if(s%12===0)assert(allowed(e.x,e.z),e.name+' walked into something')}
  if(s%60===0){w.distant(.5);for(const e of w.folk){if(e.folk==='guard'||e.folk==='child'){seen.get(e).add(w.goalFor(e)?.kind+w.goalFor(e)?.x);continue}const goal=w.goalFor(e);seen.get(e).add(goal?.kind||'home');if(goal&&e.arrived===goal)checks++;else if(goal)stuck++}}
 }
 for(const [e,kinds] of seen)assert(kinds.size>=2,e.name+' never changes place')
 console.log('Townsfolk at their place in',Math.round(checks/(checks+stuck)*100)+'% of samples')
 assert(checks/(checks+stuck)>.8)
 g.h=2;g.t+=9e3;for(let s=0;s<600;s++){g.t+=.1;for(const e of w.folk)if(!e.away)w.drive(e,.1)}
 for(const e of w.folk)assert(e.folk==='guard'||e.away,e.name+' is still out at 2 a.m.')
 // An evening song draws a crowd to the bard, and nobody shares a spot.
 g.h=19;for(const e of w.folk){e.away=false;e.x=e.home.x;e.z=e.home.z}
 for(let s=0;s<700;s++){g.t+=.1;for(const e of w.folk)w.drive(e,.1)}
 for(let i=0;i<8;i++){
  const town=w.folk.filter(e=>e.i===i),bard=town.find(e=>e.folk==='bard'),crowd=town.filter(e=>w.goalFor(e)?.kind==='song')
  assert(bard.playing,bard.name+' is not playing');assert(crowd.length>=2)
  for(const e of crowd){const d=Math.hypot(e.x-bard.x,e.z-bard.z);assert(d>1&&d<6.5,e.name+' stands '+d.toFixed(1)+' m from the bard')}
 }
 // A storm over the square sends the children in.
 g.h=10;sky.rain=.8;assert.equal(w.goalFor(w.folk.find(e=>e.folk==='child')),null)
}
// The pedlar visits every town.
{
 const {g,w}=make(),m=w.travellers[0],towns=new Set();g.p.x=9e3
 for(let s=0;s<9000;s++){g.t+=.5;w.distant(.5);assert(allowed(m.x,m.z));if(m.rest>g.t)towns.add(zone(m.x,m.z))}
 assert.equal(towns.size,8)
 w.trade(m);const gold=g.p.gold;assert(g.panel.includes('Ring'));w.buy(0);assert.equal(g.p.gold,gold-40);w.buy(0);assert.equal(g.p.gold,gold-40)
}
// A caravan stays together on the road, and a freed town has something new to say.
{
 const {g,w}=make(),cart=w.travellers.find(e=>e.name==='Salt cart'),lead=cart.leader,guard=w.travellers.find(e=>e.leader===cart);for(const e of [cart,lead,guard])e.m={rotation:{y:0},userData:{}}
 g.p.x=9e3;const from={x:lead.x,z:lead.z}
 for(let s=0;s<2400;s++){g.t+=.05;for(const e of [lead,cart,guard])w.drive(e,.05);assert(allowed(cart.x,cart.z));if(s>200)assert(Math.hypot(cart.x-lead.x,cart.z-lead.z)<9.5&&Math.hypot(guard.x-cart.x,guard.z-cart.z)<9.5)}
 // Out of sight they keep their order too, even while resting in town.
 for(const e of [lead,cart,guard])e.m=null;for(let s=0;s<400;s++){g.t+=.5;w.distant(.5)}
 assert(Math.hypot(cart.x-lead.x,cart.z-lead.z)>1.5);assert(Math.hypot(guard.x-cart.x,guard.z-cart.z)>1.5)
 assert(!('tow' in cart),'main.js uses tow for story props')
 assert(Math.hypot(lead.x-from.x,lead.z-from.z)>20,'the caravan never left')
 assert.equal(after.length,8);g.p.completed=[2];const e=w.folk.find(e=>e.i===2);let fresh=0;for(let k=0;k<60;k++){w.talk(e);if(after[2].includes(e.speech))fresh++}
 assert(fresh>10)
}
// Adventurers join once, stay through a rebuild and leave on time.
{
 const {g,w}=make(),e=w.travellers[1];w.meet(e);w.join();assert.equal(w.guest,e);assert(e.ally)
 w.renew();for(let i=0;i<8;i++)w.populate(i);w.roam();assert.equal(w.guest.who,e.who);assert(Math.hypot(w.guest.x-g.p.x,w.guest.z-g.p.z)<9)
 g.t=1e3;w.step(.1);assert.equal(w.guest,null)
 // Leaving an event behind never starts the next one at once, and a new hero sees new stock.
 w.nextEvent=0;w.begin('ambush',{x:g.p.x+45,z:g.p.z});assert(!w.event.foes[0].active);w.renew();assert(w.nextEvent>100)
 w.stock();w.reset();assert(!w.goods)
}
// Every event can be finished, can expire, and leaves nothing behind.
for(const kind of ['ambush','star','lost','frenzy','wisp','duel','stand','strays','race'])for(const win of [true,false]){
 const {g,w,units}=make(),before=units.length;let at=null;g.p.z+=28
 for(let k=0;k<40&&!at;k++)at=w.site();assert(at,'no site');w.begin(kind,at);const ev=w.event
 assert(w.banner(0).metres>=0);assert(units.length>before)
 if(win){
  const kill=()=>{for(const f of ev.foes){f.hp=0;f.dead=true;w.slain(f)}}
  if(kind==='star'){const s=ev.units.find(e=>e.use);s.use();assert(!ev.done);for(const f of ev.foes)f.wait=9;s.use()}
  else if(kind==='lost'){
   const m=ev.units[0];m.m={rotation:{y:0},userData:{}};m.use()
   for(let s=0;s<3000&&!ev.done;s++){g.t+=.05;const a=Math.atan2(centres[ev.i][0]-g.p.x,centres[ev.i][1]-g.p.z);if(Math.hypot(m.x-g.p.x,m.z-g.p.z)<4){g.p.x+=Math.sin(a)*.2;g.p.z+=Math.cos(a)*.2}w.drive(m,.05)}
  }else if(kind==='wisp'){for(let s=0;s<4000&&ev.wisp;s++){g.t+=.05;ev.wisp.m={position:{y:0}};if(!ev.wisp.to||Math.hypot(ev.wisp.to.x-ev.wisp.x,ev.wisp.to.z-ev.wisp.z)<.5){g.p.x=ev.wisp.x+1;g.p.z=ev.wisp.z}w.step(.05)}ev.units.at(-1).use()}
  else if(kind==='strays'){
   // A patient drover: walk round behind each goat, then toward the pen.
   for(let s=0;s<9000&&!ev.done;s++){
    g.t+=.05;const e=ev.herd.find(e=>!e.penned);if(!e)break
    const a=Math.atan2(e.x-ev.x,e.z-ev.z),x=e.x+Math.sin(a)*3.4,z=e.z+Math.cos(a)*3.4,d=Math.hypot(x-g.p.x,z-g.p.z),n=Math.min(d,.36);if(d>.01){g.p.x+=(x-g.p.x)/d*n;g.p.z+=(z-g.p.z)/d*n}
    for(const e of ev.herd){w.drive(e,.05);assert(allowed(e.x,e.z),'a goat is inside something')}w.step(.05)
   }
  }else if(kind==='race'){
   const r=ev.rival;r.m={rotation:{y:0},userData:{}};g.p.x=r.x+1;g.p.z=r.z;r.use();let s=0
   for(;s<200&&g.t<ev.start;s++){g.t+=.05;w.drive(r,.05);w.step(.05)}
   const from=Math.hypot(r.x-ev.x,r.z-ev.z);assert(from>25,'the race is too short');const line=[r.x,r.z];for(let k=0;k<60;k++){g.t+=.05;w.drive(r,.05);w.step(.05)}
   /* A bend in the road can keep the flag as far off as before. */assert(Math.hypot(r.x-line[0],r.z-line[1])>8,'the rival does not run');g.p.x=ev.x;g.p.z=ev.z;w.step(.05)
  }
  else{if(kind==='duel')ev.units[0].use();kill()}
  assert(ev.done,kind+' did not complete');assert(g.earned>0);g.t=ev.until+1;w.step(.1)
 }else{g.t+=400;w.step(.1)}
 assert.equal(w.event,null);assert.equal(units.length,before,kind+' left units behind')
}
// Losing a duel never kills.
{const {g,w}=make();w.begin('duel',w.site()||{x:g.p.x,z:g.p.z});w.event.units[0].use();g.p.hp=3;w.yielded();assert(g.p.hp>=30);assert.equal(w.event,null)}
// The rival can win a race, and that ends it without a reward.
{const {g,w}=make();g.p.z+=28;let at=null;for(let k=0;k<40&&!at;k++)at=w.site();w.begin('race',at);const ev=w.event,r=ev.rival;r.m={rotation:{y:0},userData:{}};g.p.x=r.x;g.p.z=r.z;r.use();for(let k=0;k<900&&!ev.done;k++){g.t+=.05;w.drive(r,.05);w.step(.05)}assert(ev.done,'the rival never arrives');assert(g.t<ev.start+16,'too slow to be a race');assert(!g.p.deeds)}
 // Neighbours who stand together talk by turns, and stop when the hero needs them.
{
 const {banter,callings}=await import('../folk.js');assert.equal(callings.length,9)
 for(let i=0;i<8;i++)for(const [a,b,...lines] of banter[i]){
  const {g,w}=make(),pick=t=>w.folk.find(e=>e.i===i&&e.folk===t),x=pick(a),y=pick(b);assert(x&&y&&lines.length>1,'banter names someone who is not there')
  const at={x:centres[i][0],z:centres[i][1]};for(const e of w.folk){e.m=null}for(const [k,e] of [x,y].entries()){e.m={rotation:{y:0},userData:{}};e.away=false;e.x=at.x+k*2;e.z=at.z}
  g.p.x=at.x;g.p.z=at.z+6;const said=[];w.nextEvent=1e9;for(let k=0;k<700;k++){g.t+=.05;w.chatter();const s=[x,y].find(e=>e.speech&&said.at(-1)!==e.speech&&e.speechUntil>g.t);if(s&&!said.includes(s.speech))said.push(s.speech)}
  assert(said.length>=2);assert(!w.exchange)
  w.nextChatter=0;w.hushed=0;w.lastBanter=null;g.t+=99;w.chatter();assert(w.exchange);w.talk(x);assert(!w.exchange)
 }
}
// Lantern night comes to every town, gathers its people and ends by itself.
for(let i=0;i<8;i++){
 const {g,w,units}=make(),calls=[];g.festival=()=>({at:null,start:()=>calls.push('start'),stop:()=>calls.push('stop'),release:()=>calls.push('up')});const before=units.length
 g.p.x=centres[i][0];g.p.z=centres[i][1]+4;g.h=17;w.step(.1);assert(!w.fest);g.h=19;w.step(.1);assert.equal(w.fest?.i,i);assert(allowed(w.fest.basket.x,w.fest.basket.z))
 for(const e of w.folk.filter(e=>e.i===i&&!['guard','bard'].includes(e.folk)))assert.equal(w.goalFor(e)?.kind,'song')
 w.fest.basket.use();w.fest.basket.use();assert.deepEqual(g.p.fests,[i]);assert.equal(calls.filter(c=>c==='up').length,1)
 g.h=23.5;w.step(.1);assert(!w.fest);assert.equal(units.length,before);assert.equal(calls.at(-1),'stop')
 // Leaving a dungeon the same evening brings the lights back. Another hero starts without them.
 {const {g,w}=make();g.festival=()=>({at:null,start(){},stop(){},release(){}});g.p.x=centres[i][0];g.p.z=centres[i][1]+4;g.h=19;w.step(.1);assert(w.fest);w.fest.basket.use();w.renew();w.populate(i);assert(!w.fest);w.step(.1);assert.equal(w.fest?.i,i,'the festival did not resume');w.reset();assert(!w.fest&&w.resume==null)}
}
// A guard leaves the post for a foe near town, wears it down without the kill, then goes back.
for(let i=0;i<8;i++){
 const {g,w,units}=make(),e=w.folk.find(e=>e.i===i&&e.folk==='guard'),[x,z]=centres[i];e.m={rotation:{y:0},userData:{}};g.attack=(a,b,n,hit)=>hit();g.p.x=x;g.p.z=z+6
 const foe=g.unit({x,z:z+12,i,enemy:true,active:true,hp:100,max:100});e.x=x+2;e.z=z+4
 for(let k=0;k<900;k++){g.t+=.05;w.drive(e,.05);assert(allowed(e.x,e.z))}
 assert(e.duty,'the guard of region '+i+' did nothing');assert(foe.hp>28&&foe.hp<=36,'guard left the foe at '+foe.hp);foe.hp=0;foe.dead=true
 for(let k=0;k<20;k++){g.t+=.05;w.drive(e,.05)}assert(!e.duty)
 foe.dead=false;foe.hp=100;foe.boss=true;for(let k=0;k<200;k++){g.t+=.05;w.drive(e,.05)}assert.equal(foe.hp,100,'the watch fought a keeper');foe.boss=false;foe.z=z+60;for(let k=0;k<20;k++){g.t+=.05;w.drive(e,.05)}assert(!e.duty,'the guard wandered off after a distant foe')
}
// Travellers gather at each camp after dark, tell their tale once for a reward, and leave at dawn.
{
 const {tales}=await import('../firesides.js');assert.equal(tales.length,8);assert.equal(new Set(tales.map(t=>t.who)).size,8);for(const t of tales)assert(t.lines.length>=4&&t.lines.every(l=>l.length<190),t.name)
 const {g,w,units,sky}=make();let told=0;g.speak=(e,s,after)=>{told++;assert(s.lines.length&&s.choices.length===1);after()};g.p.fires=undefined
 for(let i=0;i<8;i++){
  const camp=g.unit({x:centres[i][0]+53,z:centres[i][1]+11,i,poi:'camp'}),before=units.length;g.p.x=camp.x+3;g.p.z=camp.z+4
  g.h=14;w.step(.1);assert(!w.fireside.now);sky.rain=1;g.h=22;w.step(.1);assert(!w.fireside.now,'a fire in the rain');sky.rain=0;w.step(.1);assert(w.fireside.now)
  const crew=[...w.fireside.now.crew],earned=g.earned;crew[0].use();assert(g.earned>earned);const paid=g.earned;crew[0].use();assert.equal(g.earned,paid,'a tale paid twice');assert.deepEqual(g.p.fires.at(-1),i)
  assert(crew.every(e=>!e.seat&&Math.hypot(e.x-g.p.x,e.z-g.p.z)>9),'company appeared beside the hero');for(let k=0;k<1200;k++){g.t+=.05;w.step(.05);for(const e of crew)w.drive(e,.05)}assert(crew.every(e=>e.seat))
  g.h=6;for(let k=0;k<1000;k++){g.t+=.05;w.step(.05);for(const e of crew)if(!e.dead)w.drive(e,.05)}
  assert(!w.fireside.now);assert.equal(units.length,before+1,'campers stayed behind')
  g.h=22;w.step(.1);assert(w.fireside.now);w.renew();assert(!w.fireside.now);for(const e of units.filter(e=>e.folk==='camper'||e.name===''))g.drop(e);g.drop(camp)
 }
 assert.equal(told,16);assert.equal(g.p.fires.length,8)
}
// Each journey with an adventurer tells one part of a story, once, and never during a fight.
{
 const {bonds,names,hail}=await import('../bonds.js');assert.deepEqual(names,rovers.map(r=>r.name));for(const parts of Object.values(bonds)){assert.equal(parts.length,3);assert(parts.flat().every(l=>l.length<115),'a line is too long for a bubble')}
 const {g,w,log}=make();g.p.bonds=undefined
 for(const who of rovers)for(let n=0;n<4;n++){
  const e=w.travellers.find(e=>e.who===who);w.speaking=e;assert(!!hail(g.p,who.name)===n>0);w.join();assert.equal(w.guest,e);e.x=g.p.x+1;e.z=g.p.z+1
  assert.equal(Math.round(e.leaveAt-g.t),n>=3?600:420)
  let calm=false;g.calm=()=>calm;for(let k=0;k<1200;k++){g.t+=.05;w.step(.05)}assert.equal(g.p.bonds?.[names.indexOf(who.name)]||0,Math.min(3,n),'a story was told in a fight')
  calm=true;const paid=g.earned;for(let k=0;k<1600;k++){g.t+=.05;w.step(.05)}assert.equal(g.p.bonds[names.indexOf(who.name)],Math.min(3,n+1));assert.equal(g.earned>paid,n<3);w.part();g.calm=()=>true
 }
}
console.log('Routines, routes, trade, companions, lantern nights and nine events passed')

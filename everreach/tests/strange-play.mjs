// Talk every door open, do every favour for a strange thing, and try what each of them does.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const source=readFileSync('./tests/adventure.mjs','utf8')
const stubs=source.split('const tests=`')[1].split('`')[0]
const setup=source.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const base=pathToFileURL(resolve('.')).href+'/'
const code=readFileSync('./main.js','utf8').split('function updateStick(')[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
const harness=stubs+`
import {mend as readCheckpoint} from '${base}saves.js'
let nightClick
document.addEventListener=(type,fn)=>{if(type==='click')nightClick=fn}
`
function exercise(){
 const press=act=>nightClick({target:{closest:()=>({dataset:{act}})}})
 const pass=(n,until)=>{for(let j=0;j<n&&!until?.();j++){step();if(!run&&j%8===0)strange.watch()}}
 globalThis.setTimeout=(fn,ms)=>{if(ms<12000&&ms>0)queue.push(fn);return 0};const queue=[],flush=()=>{while(queue.length)queue.shift()()}
 openPanel=()=>{};let said;speak=(e,w)=>{said=w};const pick=word=>{const c=said.choices.find(c=>c[0].includes(word));assert(c,'no choice says '+word+': '+said.choices.map(c=>c[0]));c[1]();flush()}
 const at=(e,d=2.6)=>{const a=e.turned||0;p.x=e.x+d*Math.sin(a);p.z=e.z+d*Math.cos(a);aggro=0;select(null);updateNear()}
 const door=i=>entities.find(e=>e.door===i),thing=i=>entities.find(e=>e.odd===oddities[i].id),gift=i=>entities.find(e=>e.gift===i)
 const enter=(i,k)=>{at(door(i));const e=door(i),a=e.turned;assert(e.m,'no door to see');
  if(!p.doors?.open?.includes(i)){for(let j=0;j<40;j++)glide(p,-.15*Math.sin(a),-.15*Math.cos(a));assert(Math.hypot(p.x-e.x,p.z-e.z)>.8&&(p.x-e.x)*Math.sin(a)+(p.z-e.z)*Math.cos(a)>.5,'the hero walks through a shut door');at(e)}
  k?.();assert(p.doors.open.includes(i),talkers[i].n+' stays shut');pass(40);at(e);for(let j=0;j<40;j++)glide(p,-.15*Math.sin(a),-.15*Math.cos(a));updateNear();const g=gift(i);assert(g&&dist(p,g)<4.8,'the room cannot be entered');offerUse();assert.equal(looting,g,'the gift is not offered');interact();flush();assert(!gift(i)&&p.doors.took.includes(i))}
 // --- The doors, one after another ---
 player(1);p.level=32;p.gold=4000;p.zones=[0,1,2,3,4,5,6,7];populate();restat()
 for(const s of Object.keys(p.gear))if(p.gear[s])p.gear[s].rarity=1;p.gear.head=roll({...p,collection:{}},{slot:'head',rarity:0});p.gear.feet=roll({...p,collection:{}},{slot:'feet',rarity:3});const bag=p.inventory.length
 enter(0,()=>{door(0).use();assert(said.lines.length>2);pick('Go in')});assert(p.inventory.length>bag)
 at(door(1));door(1).use();assert(!said.choices.some(c=>c[0]==='Go in'));defeat();death=false;ui='play';enter(1,()=>{door(1).use();pick('Go in')});assert(p.tints.includes(40))
 addGoods(p,'meal',0,4);addGoods(p,'meal',3,5);enter(2,()=>{door(2).use();pick('Give it 6');pick('Go in')});assert.equal(have(p,'meal',0)+have(p,'meal',3),3)
 enter(3,()=>{door(3).use();pick('Stand still');pass(40);p.x+=1;pass(3);assert(!strange.hush,'it did not hear the step');at(door(3));door(3).use();pick('Stand still');said=null;pass(1400,()=>said);pick('Go in')})
 const rich=p.gold;enter(4,()=>{door(4).use();pick('Hand over');assert.equal(p.gold,0);pick('Go in')});assert.equal(p.gold,rich+40*p.level)
 enter(5,()=>{for(const f of [...friends])drop(f);friends.length=0;door(5).use();assert(!said.choices.some(c=>c[0]==='Go in'));p.pets=[0];p.pal={id:'t0',out:1};pals.watch();door(5).use();pick('Go in')})
 climate.hour=12;enter(6,()=>{door(6).use();assert(!said.choices.some(c=>c[0]==='Go in'));climate.hour=23;door(6).use();pick('Go in')})
 enter(7,()=>{door(7).use();pick('You are a door');pick('moss');pick('too kind');pick('Go in')})
 assert.equal(p.pal.id,'d0');pals.watch();pass(30);assert(entities.find(e=>e.pal==='d0')?.m,'the small door does not come');populate();assert(!gift(3)&&door(3).mute)
 // --- The strange things ---
 p.pal=null;const begin=i=>{at(thing(i));thing(i).use();pick('All right')},end=(i,take=true)=>{assert(ripe(i),oddities[i].id+' is not done');at(thing(i));thing(i).use();pick(oddities[i][take?'take':'leave'][0]);assert.equal(thing(i).mute,take)},ripe=i=>p.odd.at[oddities[i].id]>=oddities[i].need
 const prey=(i=here())=>entities.find(e=>e.enemy&&e.i===i&&e.name===beasts[i]&&!e.wait&&!e.dead)
 begin(0);{const e=prey(0);at(e,2);pass(140,()=>ripe(0))}end(0)
 {const e=prey(0);at(e,2);e.hp=e.max=1e6;const hit=()=>{const a=e.hp;fight.host.hurt(e,100,{});return a-e.hp};e.active=false;const one=hit(),two=hit();assert(Math.abs(one/two-1.6)<.05,'the first blow is not harder: '+one+' '+two)
  const w=entities.find(e=>e.elite&&e.i===0&&!e.wait);w.active=false;at(w,3);enemyAI(w,.05);assert(!w.active,'the warden sees the mask');p.odd.on=null;enemyAI(w,.05);assert(w.active)}
 populate();begin(1);climate.hour=23;for(let j=0;j<6;j++){const e=prey(1)||entities.find(e=>e.enemy&&e.i===1&&!e.boss&&!e.wait&&!e.dead);kill(e)}flush();end(1)
 pass(20);const g=entities.find(e=>e.ghost===1);assert(g&&!g.away,'nobody is there');at(g,2);assert(g.m);g.use();said.choices[0][1]();assert(p.odd.dead.includes(1)&&!entities.includes(g));climate.hour=12;strange.watch();assert(entities.filter(e=>e.ghost!=null).every(e=>e.away),'the dead walk by day')
 begin(2);for(let j=0;j<2;j++){const c=entities.find(e=>e.poi==='camp'&&e.i===2);at(c,2);looting=c;interact()}flush();end(2);climate.skip=0;climate.hour=10;press('odd-turn');assert.equal(climate.skip,6)
 assert(mapPins().find(q=>q.k==='camp'&&q.trip),'a camp cannot be travelled to');const camp=mapPins().find(q=>q.trip);p.x=0;p.z=0;travelTo(camp);assert(dist(p,camp)<12)
 begin(3);for(let j=0;j<260&&!ripe(3);j++){p.x+=(j%40<20?5:-5);strange.watch()}flush();end(3);p.x=pos(3).x;p.z=pos(3).z+14;press('odd-set');const mark={...p.odd.mark};teleport(0);assert(here()===0);assert(entities.find(e=>e.mark)?.i===3);press('odd-back');assert(Math.hypot(p.x-mark.x,p.z-mark.z)<4&&here()===3)
 p.gold=1e5;at(thing(4));thing(4).use();pick('Give it');pick('Give it');pick('Give it');end(4,false);const gold=p.gold;at(thing(4));thing(4).use();pick('Take the purse');assert(p.gold<gold)
 {const n=p.inventory.length,c=p.gold;for(const s of slots)p.gear[s]??=roll({...p,collection:{}},{slot:s,rarity:3});for(const s of slots)p.gear[s].ilvl=200;loot({rarity:0,level:5});assert(p.inventory.length===n&&p.gold>c,'the purse is not hungry');loot({rarity:3,level:5});assert.equal(p.inventory.length,n+1)}
 begin(5);p.hp=1;kill(entities.find(e=>e.enemy&&e.i===5&&!e.boss&&!e.wait&&!e.dead));flush();end(5);p.hp=st.maxHp
 {const e=entities.find(e=>e.enemy&&e.i===5&&!e.boss&&!e.wait&&!e.dead);at(e,2);assert(e.m);e.hp=e.max=1e6;later=[];fight.host.hurt(e,100,{skill:1});assert.equal(later.length,1);const a=e.hp;t+=1;oddFight();assert(Math.abs(a-e.hp-15)<3&&!later.length)}
 begin(6);for(let j=0;j<5;j++){p.played+=j===1?200:5;kill(entities.find(e=>e.enemy&&e.i===6&&!e.boss&&!e.wait&&!e.dead))}assert(!ripe(6),'a slow hunt counted');p.played+=5;for(let j=0;j<2&&!ripe(6);j++)kill(entities.find(e=>e.enemy&&!e.boss&&!e.wait&&!e.dead));flush();end(6)
 {populate();const e=entities.find(e=>e.enemy&&e.i===6&&!e.boss&&!e.wait&&!e.dead);at(e,2);e.hp=e.max=1e6;e.active=true;aggro=t+4;burnAt=0;oddFight();assert(e.hp<e.max,'the coal is cold');const full=st.maxHp;press('odd-carry6');assert(st.maxHp>full)}
 populate();begin(7);const folk=entities.filter(e=>e.folk&&e.i===7&&!e.prop);assert(folk.length>2);strange.heard(folk[0]);strange.heard(folk[0]);assert.equal(p.odd.at.page,1);strange.heard(folk[1]);strange.heard(folk[2]);flush();end(7)
 {turned=0;for(let k=0;k<4;k++){cooldown[2]=t+9;turnLeaf(2)}assert(cooldown[2]>t+8);const h=p.hp=st.maxHp;turnLeaf(2);assert(cooldown[2]<t+1&&p.hp<h);cooldown[7]=t+90;for(let k=0;k<9;k++)turnLeaf(7);assert(cooldown[7]>t+80)}
 assert(strange.card().includes('You carry the page'.slice(0,9)));assert(oddities.every(o=>p.odd.got[o.id]===1))
 console.log('Eight doors, eight strange things, the dead and the milestone pass when played through')
 process.exit(0)
}
const moduleText=code.slice(0,start)+harness+code.slice(start)+setup+'\n('+exercise.toString()+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-950));process.exitCode=1}

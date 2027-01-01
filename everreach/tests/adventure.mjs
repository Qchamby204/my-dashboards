// Headless regression checks for game state only. No DOM, GPU or browser needed.
// Run with Node 24 from the everreach directory.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const tests=`
import assert from 'node:assert/strict'
const noop=()=>{}
const list={add:noop,remove:noop,toggle:noop,contains:()=>false}
const stub=()=>({classList:list,innerHTML:'',textContent:'',style:{},hidden:true,childNodes:[],getContext:noop,append:noop,remove:noop,insertAdjacentHTML:noop})
function fakedoc(){return {createElement:stub,querySelector:stub}}
var document=fakedoc();globalThis.document=document;globalThis.innerHeight=390;globalThis.innerWidth=844
`
const start=code.indexOf('const $=')
const run=`
const herald=announce;muted=true;notify=noop;announce=noop;uiTick=noop;results=noop;save=noop;dialog=noop;refreshUI=()=>{restat()};floatAt=noop;flash=noop
worldScene=new T.Scene();stepWorld=buildWorld(worldScene);camera=new T.PerspectiveCamera(54,2,.11,420);scene=worldScene
let seed=823
Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
function player(cls,level=60){
 stopScene()
 p=initGear({cls,level,spec:0,race:0,name:'Test',x:-270,z:120,angle:Math.PI,trial:level===60,timers:{},found:[],picked:[],progress:Array(8).fill(0),zones:[0],rares:[],bosses:[],completed:[],wins:{},gold:0,xp:0,kills:0,played:0,floors:0,legend:0,scouted:[]})
 fight.reset();restat();p.hp=st.maxHp;makePlayer();populate();setUI('play');selectedMap=0;screen='';death=false;frame=0;auto=0;castLock=0;cooldown.fill(0)
}
function step(){frame++;t+=.1;stepPlay(.1);assert(Number.isFinite(p.hp));assert(Number.isFinite(p.x+p.z))}
// Walk out of a marked circle, as a player would.
function sidestep(){
 const e=near.find(e=>e.zone)
 if(!e||fight.ready(6)&&target===e)return false
 const z=e.zone.position,d=Math.max(.01,dist(p,z)),safe=e.pattern===2
 if(safe?d<2:d>=(e.pattern===1?6.2:e.pattern===3?4.8:4.1))return false
 const s=(safe?-1:1)*.7;move(p,(p.x-z.x)/d*s+(d<.1?s:0),(p.z-z.z)/d*s);return true
}
function play(){
 sidestep()
 const k=target?fight.suggest():0
 if(k&&t>=castLock)cast(k);else if(!target)cast(0)
 step()
}
player(0,1)
for(let i=0;i<550&&p.progress[0]<3;i++)play()
assert.equal(p.progress[0],3);assert.equal(contract(p,0).step,1)
launch('Dungeon',true);assert(!run,'the cellar opened before the story')
const visit=type=>{const e=markers.find(e=>e.i===0&&e.poi===type&&!e.dead);p.x=e.x;p.z=e.z+2;updateNear();looting=e;interact()}
const reply=n=>{for(let i=0;i<9&&talking();i++){answer('next');if(i>4)answer(n)}}
for(let j=0;j<3;j++)visit('find')
assert.equal(p.progress[0],6);assert.equal(nextTask()[2].poi,'guide')
visit('guide');if(!talking())visit('guide')
assert(talking());const stood={x:p.x,z:p.z};stick.z=-1;step();assert.deepEqual({x:p.x,z:p.z},stood);stick.z=0
reply(1);assert.equal(p.progress[0],7);assert.equal(p.vale.path,'drain');assert.equal(nextTask()[2].poi,'rescue')
// Odile comes out in person, and a title raised while she talks waits its turn.
visit('rescue');const her=entities.find(e=>e.who==='odile');assert(talking()&&her?.roadside&&chat.e===her,'Odile should do her own talking')
herald('Held back');assert.equal(waiting[0],'Held back');waiting=null
reply(0);assert(p.vale.writer);assert.equal(nextTask()[2].poi,'drain')
{const keep={x:p.x,z:p.z};p.x=centres[1][0];p.z=centres[1][1];updateNear();assert(!her.roadside&&dist(her,pos(0,...desk))<6,'Odile should be at her desk');Object.assign(p,keep);updateNear()}
// Walking into the side of a well leads around it. Only a dead straight line stops.
{const keep={x:p.x,z:p.z};let stuck=0
 for(let k=0;k<16;k++){brush.end=0;const q={x:-277.804,z:86.978},a=k*Math.PI/8;for(let i=0;i<45;i++)glide(q,Math.sin(a)*.25,Math.cos(a)*.25);if(Math.hypot(q.x+277.804,q.z-86.978)<1)stuck++}
 assert(stuck<=1,'the hero sticks to the well in '+stuck+' of 16 directions');Object.assign(p,keep)}
visit('guide');reply(1);assert.equal(p.vale.path,'door');assert.equal(nextTask()[2].poi,'cave')
// The other dungeons are walked through to the end in tests/delve.mjs. Here: enter one, and leave it.
teleport(1);if(ui==='movie')movieEnd()
launch('Dungeon',false);assert.equal(friends.length,2)
assert(run.crawl);for(let i=0;i<60&&!death;i++)play()
assert(run.crawl.objective)
leaveRun(false);assert.equal(run,null)
console.log('Opening hunt, trail, both of Talan\u2019s routes, dungeon and return passed')
// The Tower and the Battleground are played to the end in tests/spire.mjs and tests/strife.mjs. Here: the rooms fought in waves.
for(const cls of [0,1,2,3,4,5,6,7,8]){
 player(cls)
 launch('Heroic',true)
 for(let i=0;i<1500&&!run.done&&!death;i++)play()
 assert(run.done||death,'encounter hung')
 console.log(classes[cls],'solo Heroic',run.done?'won':'fell','wave',run.wave,'loot',p.inventory.length)
 leaveRun(false)
}
for(let tier=1;tier<=8;tier++){
 player(0)
 p.maxTier=tier;selectedTier=tier
 if(tier>1)for(let slot of slots.slice(0,8))p.gear[slot]=give(p,{slot,tier:tier-1})
 p.talents=[5,5,5,5,5,1,1,0,3,0,0,0,0];restat();p.hp=st.maxHp
 launch('Heroic',true)
 for(let i=0;i<2200&&!run.done&&!death;i++)play()
 console.log('Tier',tier,run.done?'won':'fell',p.hp,st.maxHp)
 leaveRun(false)
}
for(const m of ['Heroic','Raid','Vault']){
 player(4)
 launch(m,m==='Vault')
 for(let i=0;i<2400&&!run.done&&!death;i++)play()
 assert(run.done||death,'encounter hung')
 console.log(m,run.done?'won':'fell','wave',run.wave)
 leaveRun(false);assert(!run&&!screen)
}
player(0)
for(let i=0;i<8;i++){
 teleport(i)
 if(ui==='movie')movieEnd()
 assert.equal(here(),i)
 for(const entry of markers.filter(e=>e.i===i)){
  // A hidden place can be solid itself. Then the hero must be able to stand right beside it.
  assert(allowed(entry.x,entry.z)||(entry.secret||entry.poi==='stone'||entry.poi==='word')&&[0,1,2,3].some(k=>allowed(entry.x+2.5*Math.sin(k*1.57),entry.z+2.5*Math.cos(k*1.57))),entry.name)
  p.x=entry.x;p.z=entry.z;updateNear();assert(entry.m)
 }
}
console.log('All regions and interactable locations passed')
player(0,1)
const victim=nearestEnemy()
let contacts=0
p.x=victim.x+1.2;p.z=victim.z
attack(p,victim,1,()=>contacts++)
const due=impacts[0].event.land
t=due-.01;advanceCombat();assert.equal(contacts,0)
t=due+.01;advanceCombat();assert.equal(contacts,1)
advanceCombat();assert.equal(contacts,1)
attack(p,victim,2,()=>contacts++)
p.x+=9;t+=.62;advanceCombat();assert.equal(contacts,1)
player(4,1);attack(p,nearestEnemy(),1,()=>contacts++)
assert(impacts[0].event.flight>0)
teleport(1);t+=1;advanceCombat();assert.equal(contacts,1)
if(ui==='movie')movieEnd()
assert.equal(impacts.length+fallen.length+spells.events.length,0)
let dialogName=''
dialog=name=>{dialogName=name;screen='dialog'}
p.hp=0;defeat();step();assert.equal(dialogName,'')
for(let i=0;i<10;i++)step()
assert.equal(dialogName,'Fallen')
p.hp=st.maxHp;death=false;teleport(here());step();assert(!screen&&!death&&p.hp>0)
player(0,1)
{
 // A roll covers ground, abandons an unlanded swing, slips a blow and then rests.
 const wolf=nearestEnemy();p.x=wolf.x+1.5;p.z=wolf.z;t+=5
 attack(p,wolf,1,()=>contacts++);const x0=p.x,z0=p.z,seen=contacts
 stick.x=1;dodge();stick.x=0;assert.equal(impacts.filter(i=>i.source===p).length,0)
 const hp=p.hp;damage(wolf,50);assert.equal(p.hp,hp)
 for(let i=0;i<8;i++)step()
 assert(Math.hypot(p.x-x0,p.z-z0)>2);assert.equal(contacts,seen)
 const at=rollAt;dodge();assert.equal(rollAt,at)
 damage(wolf,5);assert(p.hp<hp)
 t+=5
 // Bystanders in the line of sight step out of the picture. Enemies never do.
 camera.position.set(p.x,3,p.z+7)
 const by=near.find(e=>e.wander&&e.m),old=[by.x,by.z];by.x=p.x+.1;by.z=p.z+3;clearSight();assert.equal(by.m.visible,false)
 by.x=p.x+3;clearSight();assert.equal(by.m.visible,true);[by.x,by.z]=old
 // Buildings bring the camera forward. Open ground leaves it alone.
 let close=0,open=0
 for(let x=-30;x<30;x+=1.5)for(let z=-24;z<24;z+=1.5){const a=centres[0][0]+x,b=centres[0][1]+z;if(!allowed(a,b))continue;for(let k=0;k<8;k++){const d=clearance(a,b,Math.sin(k*.785),Math.cos(k*.785),7);assert(d>=0&&d<=7);d<7?close++:open++}}
 assert(close>40&&open>close)
 // A skill lost to a roll is ready again, and one asked for mid-roll follows it.
 p.level=60;p.hp=st.maxHp;wolf.hp=wolf.max=1e6;p.x=wolf.x+2;p.z=wolf.z;select(wolf);castLock=0;cooldown.fill(0)
 cast(1);assert(cooldown[1]>t);rollAt=-9;dodge();assert.equal(cooldown[1],0)
 p.x=wolf.x+2;p.z=wolf.z;cast(1);assert.equal(cooldown[1],0);assert.equal(rollCast,1)
 for(let i=0;i<40&&t-rollAt<rollTime;i++){step();p.x=wolf.x+2;p.z=wolf.z}
 step();assert.equal(rollCast,0);assert(cooldown[1]>t)
 // A heavy blow never knocks its victim out of the hero's reach.
 // A press a moment early follows by itself. One far too early does not, and a roll forgets it.
 rollAt=-9;rollCast=0;impacts.length=0;castLock=0;cooldown.fill(0);p.x=wolf.x+2;p.z=wolf.z
 cast(1);cast(8);assert.equal(cooldown[8],0);assert.equal(early,null);castLock=t+.3;cast(8);assert.equal(early.k,8)
 for(let i=0;i<30&&!cooldown[8];i++)step();assert(cooldown[8]>t,'the early press was lost')
 cooldown[1]=t+2;cast(1);assert.equal(early,null);cooldown[1]=t+.3;cast(1);rollAt=-9;dodge();assert.equal(early,null);rollAt=-9;t+=2
 select(null);impacts.length=shoves.length=0;p.x=wolf.x+2.8;p.z=wolf.z
 attack(p,wolf,2,()=>{});for(let i=0;i<60;i++){t+=1/60;advanceCombat()}
 assert(dist(p,wolf)<=range());impacts.length=shoves.length=0;t+=5
 // Three basic swings chain and the counter stays out of the save.
 const chain=[0,1,2,3].map(()=>{attack(p,wolf,0,()=>{});t+=1.4;impacts.length=0;return p.combo})
 assert.deepEqual(chain,[0,1,2,0]);assert(!('combo' in JSON.parse(JSON.stringify(p))))
 t+=4;attack(p,wolf,0,()=>{});assert.equal(p.combo,0);impacts.length=0;p.hp=st.maxHp
}
console.log('Impact timing, dodges, travel cancellation, fall and recovery passed')
stopScene();p=null;rotation=-.37;ui='create'
globalThis.innerHeight=390;globalThis.innerWidth=844
for(let i=0;i<9;i++){
 preview={cls:i,spec:i%2,race:i,level:60,tier:8}
 showPreview()
 for(let k=1;k<=2;k++){
  previewAttack();assert.equal(spells.events.length,1)
  assert.equal(spells.events[0].action,k)
  let peak=0
  for(let j=0;j<91;j++){
   t+=1/60;animatePreview(1/60);spells.update(scene,camera,t,1,[],null)
   peak=Math.max(peak,spells.total)
   assert(spells.p.subarray(0,spells.total*12).every(Number.isFinite))
  }
  assert(peak>5);assert(!spells.events.length);assert(!impacts.length)
 }
}
console.log('All 18 hero attack previews passed, combat state unchanged')
`
const moduleText=code.slice(0,start)+tests+code.slice(start)+run
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}catch(err){console.error(err.name,err.message,err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}

// Companions, threat, protection and the exploits a review once found. Runs the real game without a browser.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./tests/adventure.mjs','utf8'),base=pathToFileURL(resolve('.')).href+'/'
const tests=src.split('const tests=`')[1].split('`')[0],setup=src.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const code=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
const run='const keepNow=save\n'+setup+`
const settle=()=>{for(const e of [...entities])if(e.enemy)drop(e);near=near.filter(e=>!e.enemy)}
const foeAt=(x,z,o={})=>{const e=unit({x:p.x+x,z:p.z+z,i:here(),enemy:true,level:p.level,kind:0,name:'Dummy',factor:20,...o});e.active=true;updateNear();return e}
// Blows reach a companion however far away the hero stands.
player(6,30);p.trial=false;settle()
let mate=unit({x:p.x+9,z:p.z,i:here(),ally:'Damage',field:true,name:'Mate',cls:3,race:0});updateNear()
let foe=foeAt(10,0);addThreat(foe,mate,500);const full=mate.hp
attack(foe,mate,0,()=>hurtAlly(foe,mate,50));t+=1.2;advanceCombat();assert(mate.hp<full)
// A taunt wins even over someone the enemy came for, and repeats do not pile up.
foe.prey=mate;taunt(foe,p,5,t);assert.equal(chooseFoe(foe,p,friends,t),p)
const other={};friends.push(other);foe.threat=new Map([[other,100]]);for(let i=0;i<8;i++)taunt(foe,p,5,t);assert(foe.threat.get(p)<=126);friends.pop()
// Healing moves on when the chosen companion is gone.
const second=unit({x:p.x+1,z:p.z,i:here(),ally:'Tank',field:true,name:'Second',cls:0,race:0});updateNear()
ward=mate;mate.hp=5;dismiss(mate);assert.equal(ward,null);second.hp=5;mendAlly(100);assert(second.hp>50)
// A companion falls, is ignored, and gets up again.
hurtAlly(foe,second,1e6);assert(second.down);assert.equal(chooseFoe(foe,p,friends,t),p);settle();aggro=0
for(let i=0;i<60;i++)step();assert(!second.down&&second.hp>0)
befriend({name:'nobody'},false);assert(friends.includes(second))
// Orders trade one danger for another, and a tank can step in for a friend.
player(0,60);settle();second.down=0;const pal=unit({x:p.x+12,z:p.z,i:here(),ally:'Damage',field:true,name:'Pal',cls:4,race:0});updateNear();foe=foeAt(14,0);foe.foe=pal
const blow=o=>{plan=o;pal.hp=pal.max;hurtAlly(foe,pal,100);return pal.max-pal.hp}
assert(blow('Gather')<blow('Focus'));const mendBy=o=>{plan=o;pal.hp=1;mendAlly(100,false,pal);return pal.hp};assert(mendBy('Gather')>mendBy('Focus'))
plan='Focus';ui='play';castLock=0;rescueAt=0;rescue(pal);assert.equal(chooseFoe(foe,p,friends,t),p);assert(blow('Focus')<=50)
for(let i=0;i<10;i++)step();assert(dist(p,pal)<6,'the tank did not arrive');const at=rescueAt;rescue(pal);assert.equal(rescueAt,at)
for(const o of ['Spread','Gather','Focus']){plan=o;for(let i=0;i<25;i++){pal.hp=pal.max;p.hp=st.maxHp;step()}assert(!pal.down)}
// Relics that look after others.
fight.load([relics.choir,relics.oath,relics.lantern]);pal.hp=pal.max*.3;plan='Focus';fight.fire('guard');assert(pal.hp>pal.max*.45);fight.shield=0;p.x=pal.x+1;p.z=pal.z;rescueAt=0;rescue(pal);assert(fight.shield>0);assert(Math.abs(rescueAt-t-9)<.01)
restat();dismiss(pal);settle()
// In an arena every roar follows its warning, stunned or not, and Spread gives everyone a place.
for(const c of [0,4])for(const mode of ['Heroic','Raid']){
 player(c,60);launch(mode,false);for(const e of near.filter(e=>e.enemy))drop(e);run.wave=run.total-1;spawnWave()
 const boss=near.find(e=>e.boss&&!e.wait);if(!boss)throw Error('no keeper in '+mode)
 plan='Spread';boss.active=true;boss.hp=boss.max=1e9;select(boss);let began=null,roars=0,still=0
 for(let i=0;i<500;i++){
  p.hp=st.maxHp;for(const f of friends){f.hp=f.max;f.down=0}if(i%130===60)boss.afraid=t+3
  const before=boss.roarAt,breath=boss.breath,places=friends.map(f=>[f.x,f.z]);step()
  if(boss.breath&&!breath||boss.breath&&boss.roarAt!==before)began=t
  if(breath&&!boss.breath&&boss.roarAt>t+9){roars++;assert(Math.abs(t-began-2.6)<.35,mode+' roar came '+(t-began)+' s after its warning')}
  friends.forEach((f,k)=>assert(dist(f,{x:places[k][0],z:places[k][1]})<3,'a companion jumped'))
 }
 assert(roars>1,'only '+roars+' roars in '+mode);const healer=friends.find(f=>f.ally==='Healer');if(healer)assert(healer.post&&dist(healer,p)<16)
 leaveRun(false)
}
plan='Focus'
// Leading a story enemy away does not bring it back in a blink, but a stuck one is freed.
{const foe={x:20,z:0,active:true,enemy:true},hero={x:0,z:0},h={p:hero,t:0,dist,spot:(i,x,z)=>({x,z}),centre:()=>({x:0,z:0}),random:()=>.5,clear:()=>true,pulse:noop},u={h,i:1,beside:tale.beside}
for(let k=0;k<100;k++){h.t+=.1;foe.x+=.3;hero.x+=.3;const x=foe.x;tale.unstick.call(u,foe);assert.equal(foe.x,x)}
for(let k=0;k<60;k++){h.t+=.1;tale.unstick.call(u,foe)}assert(dist(foe,hero)<6)}
// Gear changes keep summoned allies. A new specialization starts clean.
player(2,60);settle();fight.host.summon('Packmate',2,20);const wolves=friends.filter(f=>f.leaves).length;assert.equal(wolves,2);gearChanged();assert.equal(friends.filter(f=>f.leaves).length,2)
fight.free[2]=true;fight.addBuff('x','haste',.3,20);p.spec=1;gearChanged();assert(!fight.free[2]&&!fight.buffs.length&&!friends.some(f=>f.leaves))
// Rolling out of a blow gives back exactly what the skill granted, for every skill of every build.
let rolled=0
for(let c=0;c<9;c++)for(let s=0;s<2;s++)for(const k of [1,2,5,6,7]){
 player(c);p.spec=s;p.talents=[5,5,0,0,0,1,1,0,5,1,0,3,1];gearChanged();settle();foe=foeAt(2,0)
 if(fight.skill(k).self)continue
 p.hp=st.maxHp*.4;fight.res=fight.max;cooldown.fill(0);cooldown[7]=k===7?0:t+60;select(foe)
 const was=[p.hp,fight.res,fight.shield,fight.buffs.length,fight.hots.length,cooldown[7]];rollAt=-9
 castLock=0;cast(k);if(!impacts.length)continue
 dodge();const now=[p.hp,fight.res,fight.shield,fight.buffs.length,fight.hots.length,cooldown[7]]
 if(impacts.length)continue
 rolled++
 assert.deepEqual(now.map(n=>+n.toFixed(3)),was.map(n=>+n.toFixed(3)),classes[c]+' '+s+' skill '+k)
}
assert(rolled>25,'only '+rolled+' rolls checked')
// The parcel for Talan arrives, and a champion's replacement exists.
player(0,12);p.trial=false;p.zones=[0,1];p.bounties=[[],[{type:'parcel',goal:1,count:0,i:1,to:0}]];speak=noop
const talanHere=entities.find(e=>e.i===0&&e.poi==='guide');p.x=talanHere.x;p.z=talanHere.z+1;updateNear();looting=talanHere;interact();assert(!p.bounties[1].some(b=>b.type==='parcel'))
for(let n=0;n<40;n++){
 for(const e of entities.filter(e=>e.champion))drop(e)
 p.bounties[0]=[{type:'champion',goal:1,count:0,i:0,name:'Old '+n,affix:0,spot:n%6}];placeBounties(0);const c=entities.find(e=>e.champion&&!e.dead&&e.i===0);kill(c)
 for(const b of p.bounties[0])if(b.type==='champion')assert(entities.some(e=>e.champion&&!e.dead&&e.name===b.name),'no champion for its bounty')
}
p.bounties=[[null,{type:'x'},7]];assert.equal(bounties(p,0).length,3)
// A keeper finished by its own heavy blow ends cleanly.
player(0);settle();foe=foeAt(2,0,{boss:true});foe.zone=ring(0xff0000,4);foe.zone.position.set(p.x,0,p.z);scene.add(foe.zone);foe.pattern=0;foe.resolve=t;foe.hp=1
fight.rules=[{on:'struck',do:{hit:5}}];step();assert(foe.wait)
// Protecting someone still works after stepping away from the fight.
player(4,33);p.trial=false;p.zones=[0,1,2,3,4,5,6,7];p.story=[];p.story[4]={s:1,n:0};p.progress=[8,8,8,8,1,0,0,0];teleport(4);if(ui==='movie')movieEnd()
let cart=tale.props[0];p.x=cart.x+2;p.z=cart.z;updateNear();tale.use(cart);const osric=tale.on.w
for(let i=0;i<400&&tale.on.to<2;i++){p.x=osric.x+2;p.z=osric.z;step()}
assert(tale.foes.some(f=>f.enemy));p.x=osric.x-30;for(let i=0;i<30&&tale.on?.w===osric;i++){p.hp=st.maxHp;step()}
if(tale.on?.w===osric)assert(tale.foes.filter(f=>f.enemy&&!f.wait&&!f.dead).every(f=>f.active))
// Making a backup in the middle of play leaves the hero being played in the list that is saved.
globalThis.matchMedia??=()=>({matches:false});p.id??=7;heroes=[p];persist=true;save=keepNow;p.gold=10;await backup();assert(heroes.includes(p),'the live hero left the list');p.gold=777;save();assert.equal(loadHeroes(store).heroes.find(h=>h.id===p.id).gold,777,'progress after a backup was not saved');save=noop
// Shared kills never pay part of a coin.
p.gold=10;earn(0,20.55);assert.equal(p.gold,31)
// A figure that cannot be made is left out and tried again. The game goes on.
console.warn=noop;settle();let slips=3;const shy=unit({x:p.x+3,z:p.z,i:here(),poi:'folk',name:'Shy',build:()=>{if(slips-->0)throw new TypeError('undefined is not a function');return makeHero({simple:true})}})
updateNear();assert(!shy.m&&!near.includes(shy));updateNear();assert.equal(slips,1,'it waits before trying again');t+=5;updateNear();assert(shy.m&&near.includes(shy))
// The fourth piece of a set opens the next tier from the reveal screen as well as from the bag.
player(0);p.maxTier=1;for(const k of ['head','chest','legs'])p.gear[k]={...p.gear[k],tier:1};for(const k of ['shoulders','hands','waist','feet','back','weapon'])p.gear[k]={...p.gear[k],tier:0}
{const e=entities.find(e=>e.boss&&e.i===1);if(e)e.locked=true;const last={...p.gear.feet,tier:1};p.inventory.push(last);offer=last;wearOffer();assert.equal(p.maxTier,2);if(e)assert(!e.locked)}
// A scene never plays with the hero sunk into a mount, and news for one hero is not told to the next.
steed=makeMount(0);scene.add(steed);cinematic(2,false);assert.equal(steed,null);movieEnd()
init3d=()=>true;gifts.push(['x','y']);startHero(p);assert.equal(gifts.length,0)
console.log('Threat, healing, summons, rolls, bounties and escorts passed')
`
const shelf=new Map();globalThis.localStorage={getItem:k=>shelf.get(k)??null,setItem:(k,v)=>void shelf.set(k,v),removeItem:k=>void shelf.delete(k)}
const moduleText=code.slice(0,start)+tests+code.slice(start)+run
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}catch(err){console.error(err.name,err.message,err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}

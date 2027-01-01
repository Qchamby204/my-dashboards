// Relics, set powers, marks, bounties and the saved-hero changes that came with them.
import {wrought,pictured} from '../wrought.js'
import assert from 'node:assert/strict'
import {relics,keeperTable,trophy,relicDrop,gearPowers,piecePrice,crownPowers,orderPowers,seekSun,sunChance,sunMissed,sunText,sunWins} from '../rewards.js'
import {bounties,bountyEvent,bountyText,bountyShare} from '../bounties.js'
import {need,keepProgress,skillNames} from '../lore.js'
import {initGear,give,gearPanel,stats,slots,look} from '../gear.js'
import {upgradeTalents,gather} from '../kit.js'

let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
Math.random=rnd
const hero=(o={})=>initGear({cls:0,spec:0,race:0,level:30,gold:0,name:'Test',...o})
for(let i=0;i<8;i++){assert.equal(keeperTable(i).length,2);assert(trophy(i));for(const r of [...keeperTable(i),trophy(i)])assert(slots.includes(r.slot)&&r.slot!=='weapon'&&r.t)}
{// First victory always pays. Relics never repeat while the hero still owns them.
 const p=hero(),first=relicDrop(p,2,'keeper',0);assert.equal(first.id,'skeld')
 const item=give(p,{relic:first.id,level:22});assert.equal(item.relic,'skeld');assert.equal(item.ilvl,38)
 assert.equal(relicDrop(p,2,'keeper',0),null);assert.equal(relicDrop(p,2,'keeper',1,()=>.1).id,'still')
 give(p,{relic:'still'});assert.equal(relicDrop(p,2,'keeper',1,()=>.1),null)
 p.gear.back=item;assert(gearPowers(p).includes(relics.skeld));assert(gather(p,gearPowers(p)).rules.includes(relics.skeld.on[0]))
}
const root={children:[],firstElementChild:{querySelector:()=>null}}
globalThis.document={createElement:()=>root}
const press=gearAction=>root.onclick({target:{closest:()=>({dataset:{gearAction}})}})
{// Tempering raises a relic to the hero's level once, for gold.
 const p=hero({level:40});const item=give(p,{relic:'pale',level:7});p.gold=5000
 gearPanel({replaceChildren(){}},p,'Gear',()=>{});press('temper');assert.equal(p.gold,5000);press('temper')
 assert.equal(item.ilvl,56);assert.equal(p.gold,3800);press('temper');press('temper');assert.equal(p.gold,3800)
}
{// Four matching pieces lend the weapon their look, without changing the weapon itself.
 const p=hero({level:60}),wear=(n,tier)=>{for(const slot of slots.slice(0,n))p.gear[slot]=give(p,{slot,tier})}
 p.gear.weapon=give(p,{slot:'weapon',rarity:3});wear(3,6);assert(!look(p).weapon.tier);wear(4,6);assert.equal(look(p).weapon.tier,6);assert(!p.gear.weapon.tier)
 const own=give(p,{slot:'weapon',rarity:2});p.collection.mine=own;p.transmog={weapon:'mine'};assert(!look(p).weapon.tier)
}
{// Ten marks forge exactly the missing piece, and only for an order the hero has reached.
 const p=hero({level:60});p.marks=piecePrice+3
 gearPanel({replaceChildren(){}},p,'Sets',()=>{});press('forge:head');press('forge:head')
 assert.equal(p.marks,3);assert.equal(p.inventory.length,1);assert.equal(p.inventory[0].tier,1);assert.equal(p.inventory[0].slot,'head')
 press('forge:chest');press('forge:chest');assert.equal(p.inventory.length,1)
 p.marks=99;press('tier:4');press('forge:head');press('forge:head');assert.equal(p.inventory.length,1)
 // Melting a duplicate pays two marks. The last copy pays none.
 give(p,{tier:1,slot:'head'});p.marks=0;gearPanel({replaceChildren(){}},p,'Gear',()=>{});press('sell');press('sell');assert.equal(p.marks,2)
 press('sell');press('sell');assert.equal(p.marks,2)
}
{// Set powers follow the four and eight piece thresholds.
 const p=hero({level:60});const wear=n=>{for(const s of slots.slice(0,n))p.gear[s]=give(p,{tier:3,slot:s})}
 wear(3);const three=gearPowers(p).length;wear(4);assert.equal(gearPowers(p).length,three+1);wear(8);assert.equal(gearPowers(p).length,three+3);assert(stats(p).score>800)
}
{// Eight pieces of every order finish with a power of their own.
 const seen=new Set();for(let t=1;t<=8;t++){const p=hero({level:60});for(const s of slots.slice(0,8))p.gear[s]=give(p,{tier:t,slot:s});const a=gearPowers(p);assert(a.includes(orderPowers[t-1])&&a.includes(crownPowers[t-1]));seen.add(JSON.stringify(a.at(-1)))}
 assert.equal(seen.size,8)
}
{// The legendary: the chance climbs with every win, and the 25th is certain.
 for(let n=1;n<sunWins;n++)assert(sunChance(n)>sunChance(n-1))
 const p={wins:{}};let n=1;while(!seekSun(p,()=>.999))n++;assert.equal(n,sunWins);assert.equal(p.sun,undefined)
 let total=0,half=0;for(let k=0;k<4000;k++){const q={sun:0};let w=1;while(!seekSun(q,rnd))w++;total+=w;if(w<=11)half++}
 assert(total/4000>8&&total/4000<14,'average '+total/4000);assert(half>1600&&half<2600)
 assert.equal(sunMissed({wins:{Raid:6,Tower:3}}),9);assert.equal(sunMissed({wins:{Raid:90}}),24);assert.match(sunText(24),/certain/);assert.match(sunText(0),/2%.*25 wins/)
}
{// Bounties: three at a time, never two alike, replaced on completion, a cache every third.
 const w={beasts:[...Array(8)].map(()=>'Wolf'),plural:()=>'Wolves',land:Array(8).fill('Land'),courier:Array(8).fill('Sera'),ruins:Array(8).fill('Vault')}
 for(const level of [1,6,20,60])for(let i=0;i<8;i++){const p=hero({level});for(let k=0;k<30;k++){
  const list=bounties(p,i);assert.equal(new Set(list.map(b=>b.type)).size,3)
  for(const b of list){assert(bountyShare[b.type]);assert(!bountyText(b,w).join().includes('undefined'));if(level<20)assert(b.type!=='break')}
  const b=list[k%3];let done=[]
  for(let n=0;n<b.goal;n++)done=bountyEvent(p,{type:b.type,name:b.name},b.type==='parcel'?b.to:i)
  assert.equal(done.length,1);assert.equal(done[0].cache,p.bountyDone%3===0)
 }}
 const p=hero();p.bounties=[[{type:'spree',goal:5,count:4,i:0}]];bountyEvent(p,{type:'spree',reset:true},0);assert.equal(p.bounties[0][0].count,0)
}
{// A hero saved before this release: same level, same share of the bar, every point back, no lost gear.
 const old=JSON.parse('{"id":1,"name":"Aren","race":0,"cls":4,"spec":1,"level":30,"xp":5574,"gold":40,"talents":[5,5,5,0,0,0,0,0],"gear":{"chest":{"tier":0,"level":28,"rarity":2,"slot":"chest","name":"Wolfstar Raiment","ilvl":38}},"inventory":[],"collection":{},"transmog":{},"maxTier":1,"progress":[8,8,4,0,0,0,0,0]}')
 assert(upgradeTalents(old));keepProgress(old)
 assert(Math.abs(old.xp/need(30)-.5)<.01);const xp=old.xp;keepProgress(old);assert.equal(old.xp,xp)
 assert.equal(old.gear.chest.ilvl,38);assert.equal(skillNames(old)[1],'Ice Lance');assert.deepEqual(gearPowers(old),[]);assert(stats(old).maxHp>300)
}
for(let l=2;l<60;l++)assert(need(l)>need(l-1))
{const {shown,wearRelics}=await import('../relicwear.js'),{makeHero}=await import('../models.js'),{relics:all}=await import('../rewards.js')
// Crowns and cloaks can be seen on the hero. The other relics leave the armour as it was sculpted.
assert.deepEqual([...shown].sort(),Object.values(all).filter(r=>['head','back'].includes(r.slot)).map(r=>r.id).sort())
for(const r of Object.values(all)){const gear={[r.slot]:{relic:r.id,slot:r.slot,level:60,rarity:3}},m=makeHero({cls:0,race:0,gear});let n=0;wearRelics(m,gear);m.traverse(o=>{if(o.name==='relic')n++});assert.equal(n,['head','back'].includes(r.slot)?1:0,r.n)}}
// Omen relics: one for each rank they name, in order, and a sold one comes back.
{const {omenRelic,omenTable}=await import('../rewards.js'),q={gear:{},inventory:[]},got=[]
assert.equal(omenRelic(q,1),null);for(let n=1;n<=12;n++){const r=omenRelic(q,n);if(r){assert.equal(r.omen,n);got.push(r.id);q.inventory.push({relic:r.id})}}
assert.equal(got.length,omenTable.length);q.inventory.shift();assert.equal(omenRelic(q,12).id,got[0]);assert.equal(new Set(omenTable.map(r=>r.slot)).size,6)}
console.log('Relics, tempering, marks, set powers, bounties and saved heroes passed')

// The bag draws the armour the hero will wear.
{
 const {sheetFor}=await import('../itemart.js'),{bodyFor}=await import('../figures.js'),{existsSync}=await import('node:fs')
 const drawn={'warrior-plate':'items-plate','robe-fine':'items-robe','leather-fine':'items-leather','mage-winterglass':'items-winterglass','warrior-sunlion':'items-sunlion','warrior-cinder':'items-cinder','set-sunlion-robe':'items-sunlion-robe','set-sunlion-leather':'items-sunlion-leather','set-cinder-robe':'items-cinder-robe','set-cinder-leather':'items-cinder-leather','set-winterglass-plate':'items-winterglass-plate','set-winterglass-leather':'items-winterglass-leather','set-astral':'items-astral','set-firstlight':'items-firstlight','set-wayfarer':'items-wayfarer','set-copperthorn':'items-copperthorn','set-wildroot':'items-wildroot'}
 for(let cls=0;cls<9;cls++)for(let tier=0;tier<9;tier++)for(let rarity=0;rarity<5;rarity++){
  const body=bodyFor({cls,gear:{chest:{tier,rarity}}}),name=sheetFor(cls,2,tier,rarity)
  assert.equal(name,drawn[body]||'items-'+body,`class ${cls} in set ${tier} wears ${body} and is drawn from ${name}`)
  assert.ok(existsSync(new URL('../'+name+'.webp',import.meta.url)),name+' is missing')
 }
 for(let cls=0;cls<9;cls++){assert.match(sheetFor(cls,8+cls%8,0,1),/^items-recruit-/);assert.equal(sheetFor(cls,8,5,3),'items');for(let r=2;r<5;r++){assert.equal(sheetFor(cls,8,0,r),'arms-wrought');assert(pictured.includes(wrought(cls,r)))}}
 console.log('Item pictures match the armour of all nine classes')
}

// Ordinary pieces of one level differ. Set pieces and old items carry no lean.
{const {leanText,leanSwap,leanPowers}=await import('../gear.js')
 const p=initGear({cls:0,race:0,level:30,spec:0,talents:[]}),seen=new Set();for(const s in p.gear)assert(!p.gear[s].lean)
 for(let k=0;k<200;k++){const i=give(p,{slot:'chest',rarity:1+k%3,level:30});assert(i.lean.length>=1&&i.lean.length<=2);assert(leanText(p,i));seen.add(leanText(p,i))}
 assert(seen.size>15);assert(!give(p,{slot:'chest',tier:2}).lean)
 const base=stats(p),was=p.gear.chest;p.gear.chest={...was,lean:[['pow',.1],['hp',-.1]]};assert(stats(p).power>base.power&&stats(p).maxHp<base.maxHp)
 p.gear.chest={...was,lean:[['d1',.05]]};assert.deepEqual(leanPowers(p),[{m:{d1:.05}}]);assert.equal(leanSwap(p,p.gear.chest,was).length,1)
 p.gear.chest={...was,lean:'x'};assert.equal(stats(p).power,base.power)
 console.log('Leans on ordinary gear passed')}

// A set that is not a tier: every piece arrives once before any comes twice, and its powers switch on in turn.
{const {troves,nextPiece,wornOf,gradeOf}=await import('../troves.js'),{sheetFor}=await import('../itemart.js')
 const p=initGear({cls:4,race:0,level:60,spec:0,talents:[]}),id='hollowchoir',bare=gearPowers(p).length,won=[]
 for(let k=0;k<8;k++){const slot=nextPiece(p,id,85),item=give(p,{suit:id,slot,ilvl:85});won.push(slot);p.gear[slot]=item;p.inventory=p.inventory.filter(i=>i!==item)
  assert.equal(gearPowers(p).length-bare,(k>6)+(k>2));assert.equal(wornOf(p,id),k+1);assert.equal(item.tier,0)}
 assert.equal(won[0],'shoulders');assert.equal(new Set(won).size,8);assert.equal(nextPiece(p,id,85),null);assert(nextPiece(p,id,95))
 const low=stats(p);for(const s of troves[id].slots)p.gear[s]={...p.gear[s],ilvl:155};assert.equal(gradeOf(p,id),8);assert(stats(p).power>low.power)
 const tiered=initGear({cls:4,race:0,level:60,spec:0,talents:[]});tiered.gear.weapon=p.gear.weapon;for(const s of troves[id].slots)tiered.gear[s]=give(tiered,{slot:s,tier:8})
 assert.equal(stats(p).power,stats(tiered).power,'as strong as the matching tier, not stronger')
 for(const s of troves[id].slots)assert.equal(sheetFor(4,0,0,3,id),'items-hollowchoir');console.log('Hollow Choir passed')}

// The sets for the road to 60, and those with a place of their own at 60.
{const {troves,regional,ofMode,roadPiece,luckyPiece,wornOf}=await import('../troves.js'),{levels}=await import('../lore.js'),{existsSync}=await import('node:fs'),{bodies}=await import('../figures.js')
 assert.equal(Object.keys(troves).length,11)
 for(const [id,s] of Object.entries(troves)){
  assert.equal(new Set(s.slots).size,8);assert.match(s.where,/\S{4}/);assert(s.powers[4].t&&s.powers[8].t&&s.powers[4].on.length&&s.powers[8].on.length,id)
  for(const f of ['items-'+id+'.webp',...['','-w'].map(w=>bodies['set-'+id+w].split('?')[0])])assert(existsSync(new URL('../'+f,import.meta.url)),f)
 }
 for(const i of [1,2,4,5]){
  const level=levels[i]+2,p=initGear({cls:3,race:0,level,spec:0,talents:[]}),id=regional(i);p.gear.weapon.ilvl=level
  for(const s of troves[id].slots)p.gear[s]={slot:s,tier:0,rarity:3,level,ilvl:level+16}
  const plain=stats(p);let n=0
  for(let o;o=roadPiece(p,i);n++){assert(n<8);const item=give(p,o);assert.equal(item.ilvl,level+16);assert.equal(item.level,level);p.gear[item.slot]=item;p.inventory=[]}
  assert.equal(n,8);assert.equal(wornOf(p,id),8)
  const gain=stats(p).power/plain.power;assert(gain>1.02&&gain<1.13,id+' adds '+gain)
  p.level=60;assert.equal(give(p,{suit:id,slot:'head',level:levels[i+1]-1,ilvl:levels[i+1]+15}).level,levels[i+1]-1)
 }
 for(const m of ['Tower','Battleground','Raid','Heroic']){
  const p=initGear({cls:0,race:0,level:60,spec:0,talents:[]}),id=ofMode(m),never=()=>.99
  assert.equal(luckyPiece(p,id,85,never),null);assert.equal(luckyPiece(p,id,85,never),null);assert(luckyPiece(p,id,85,never).slot);assert.equal(luckyPiece(p,id,85,never),null,'the count starts again')
 }
 assert.equal(roadPiece(initGear({cls:0,race:0,level:5,spec:0,talents:[]}),0),null);console.log('Ten more sets passed')}

// Named weapons: every class has one in every family, each with a model, a picture, a power and a place.
{const {arsenal,families,landArm,armOfMode,roadArm,luckyArm,armWhere,armPlace,hasArm}=await import('../families.js'),{armsFor,bodies}=await import('../figures.js'),{sheetFor}=await import('../itemart.js'),{levels}=await import('../lore.js'),{existsSync}=await import('node:fs'),{mend}=await import('../saves.js')
 assert.equal(families.length,15);assert.equal(new Set(families.flatMap(f=>arsenal[f].names)).size,135);const seen=new Set()
 for(const id of families){
  assert.match(armWhere(id),/\S{4}/);assert.match(armPlace(id),/level \d/);assert(existsSync(new URL('../arms-'+id+'.webp',import.meta.url)),id)
  for(let cls=0;cls<9;cls++){
   const p=initGear({cls,race:0,level:60,spec:0,talents:[]}),bare=gearPowers(p).length,item=give(p,{arm:id,level:60,ilvl:85});assert(hasArm(p,id));assert.equal(item.slot,'weapon');assert.equal(item.rarity,3)
   p.gear.weapon=item;assert.equal(gearPowers(p).length,bare+1);const model=armsFor({cls,gear:p.gear});seen.add(model)
   assert(existsSync(new URL('../'+bodies[model].split('?')[0],import.meta.url)),model);assert.equal(sheetFor(cls,8,0,3,id),'arms-'+id)
   // Four pieces of a tier lend their look to a plain weapon, never to a named one.
   for(const s of ['head','chest','legs','feet'])p.gear[s]=give(p,{tier:3,slot:s});assert.equal(look(p).weapon.arm,id);assert(!look(p).weapon.tier)
   const back=mend(JSON.parse(JSON.stringify({...p,name:'Aren',armless:{[id]:9,nope:1}})));assert.equal(back.gear.weapon.arm,id);assert.deepEqual(back.armless,{[id]:3})
  }
 }
 assert.equal(seen.size,90)
 for(let i=0;i<8;i++){
  const level=levels[i]+2,p=initGear({cls:2,race:0,level,spec:0,talents:[]}),never=()=>.99,o=roadArm(p,i,1,never);assert.equal(o.arm,landArm(i));assert.equal(o.ilvl,level+16)
  p.gear.weapon=give(p,o);assert.equal(roadArm(p,i,1,()=>0),null,'no weaker or equal copy');p.level++;assert.equal(roadArm(p,i,1,never),null);assert(roadArm(p,i,1,()=>0));if(i<7)assert.equal(roadArm({...p,level:1},i+1),null)
 }
 for(const m of ['Tower','Battleground','Raid','Heroic']){const p=initGear({cls:0,race:0,level:60,spec:0,talents:[]}),id=armOfMode(m),never=()=>.99;for(let k=0;k<3;k++)assert.equal(luckyArm(p,id,85,never),null);assert(luckyArm(p,id,85,never).arm)}
 console.log('Named weapons passed')}

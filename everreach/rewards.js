// Powers carried by equipment: keeper relics, class legendaries and set bonuses.
// Each power uses the same rule language as classes.js, so one engine runs them all.

import {trovePowers} from './troves.js'
import {armPowers} from './families.js'
import {stonePowers} from './rifts.js'

export const relics={
 // Keepers. Two each: the first falls on the first victory.
 cairn:{keeper:0,slot:'shoulders',n:'Cairnmaw’s Mantle',t:'Breaking or perfectly blocking a heavy attack makes your level 10 skill free and 50% stronger.',on:[{on:'break',do:{free:5,boost:[5,.5]}},{on:'block',do:{free:5,boost:[5,.5]}}]},
 cellar:{keeper:0,slot:'feet',n:'Cellar Runners',t:'Falling below half health gives 25% haste for 6 seconds. Once every 20 seconds.',on:[{on:'low',icd:20,do:{buff:['haste',.25,6]}}]},
 antler:{keeper:1,slot:'head',n:'Copper Hart’s Crown',t:'Every fifth attack strikes again for 150% damage.',on:[{on:'attack',every:5,do:{hit:1.5}}]},
 seam:{keeper:1,slot:'hands',n:'Seamfinder Grips',t:'Critical strikes have a 25% chance to return a fifth of your resource.',on:[{on:'crit',chance:.25,do:{charge:.2}}]},
 skeld:{keeper:2,slot:'back',n:'Skeld’s Shroud',t:'Raising your guard slows every foe within 7 metres by 50% for 4 seconds.',on:[{on:'guard',do:{areaSlow:[7,.5,4]}}]},
 still:{keeper:2,slot:'chest',n:'Stillwater Plate',t:'Slowed and stunned foes take 10% more damage from you.',m:{slowPow:.1}},
 vesper:{keeper:3,slot:'head',n:'Vesper’s Far Lens',t:'Your level 20 skill recharges 4 seconds sooner and marks its target: 10% more damage for 6 seconds.',m:{cd6:-4},on:[{on:'hit',k:6,do:{mark:[.1,6]}}]},
 tide:{keeper:3,slot:'waist',n:'Sash of the Last Crossing',t:'Using three skills within a fight grants a shield worth 8% of your health.',on:[{on:'cast',every:3,do:{shield:.08}}]},
 aurum:{keeper:4,slot:'chest',n:'Aurum’s Gilded Hide',t:'Each kill grants a shield worth 10% of your health.',on:[{on:'kill',do:{shield:.1}}]},
 coin:{keeper:4,slot:'waist',n:'Paymaster’s Belt',t:'Drinking a potion gives 25% more damage for 10 seconds.',on:[{on:'potion',do:{buff:['pow',.25,10]}}]},
 thorn:{keeper:5,slot:'shoulders',n:'Mother Thorn’s Embrace',t:'Attackers bleed for 45% damage a second over 4 seconds.',on:[{on:'struck',do:{dot:[.45,4]}}]},
 briar:{keeper:5,slot:'legs',n:'Briar Court Greaves',t:'Your second skill leaves a ring of thorns for 5 seconds.',on:[{on:'cast',k:2,do:{field:[4.5,.45,5]}}]},
 bellows:{keeper:6,slot:'hands',n:'Hands of the Bellows',t:'Your level 10 skill sets foes alight for 50% damage a second over 4 seconds.',on:[{on:'hit',k:5,do:{dot:[.5,4]}},{on:'cast',k:5,if:'self',do:{area:[6,1]}}]},
 forge:{keeper:6,slot:'legs',n:'Forgewalkers',t:'Your level 35 skill recharges 20 seconds sooner.',m:{cd7:-20}},
 asterion:{keeper:7,slot:'head',n:'Asterion’s Diadem',t:'Your level 35 skill fills your resource and readies every other skill.',on:[{on:'cast',k:7,do:{charge:1,reset:[1,2,3,5,6,8]}}]},
 eighth:{keeper:7,slot:'back',n:'Cloak of the Eighth Light',t:'A blow that would kill you leaves you at 25% health. Once every 3 minutes.',m:{cheat:.25}},
 // Rare creatures. One trophy each.
 pale:{rare:0,slot:'feet',n:'Palestride’s Shoes',t:'A kill gives 15% haste for 5 seconds.',on:[{on:'kill',do:{buff:['haste',.15,5]}}]},
 tusk:{rare:1,slot:'waist',n:'Redtusk Girdle',t:'Critical strikes bleed for 30% damage a second over 4 seconds.',on:[{on:'crit',do:{dot:[.3,4]}}]},
 wing:{rare:2,slot:'back',n:'Glacierwing Cape',t:'Stunning a foe grants a shield worth 7% of your health.',on:[{on:'stun',icd:3,do:{shield:.07}}]},
 hollow:{rare:3,slot:'hands',n:'Hollowstar Wraps',t:'At full resource, your critical chance rises by 12%.',m:{fullCrit:.12}},
 sable:{rare:4,slot:'legs',n:'Sablesnout Leggings',t:'You heal for 4% of your damage.',m:{leech:.04}},
 crest:{rare:5,slot:'shoulders',n:'Bluecrest Plumes',t:'Healing from your skills is 20% stronger.',m:{heal:.2}},
 jaw:{rare:6,slot:'chest',n:'Cinderjaw Scale',t:'Foes below 35% health take 12% more damage from you.',m:{exec:.12}},
 glass:{rare:7,slot:'feet',n:'Drakeglass Treads',t:'Your level 20 skill gives 20% more damage for 6 seconds.',on:[{on:'cast',k:6,do:{buff:['pow',.2,6]}}]},
 // The end of chapter nine, whichever way it ends.
 longshadow:{story:9,slot:'back',n:'The Long Shadow’s Cloak',t:'Falling below half health wraps you in shadow: a 20% shield, and 20% haste for 6 seconds. Once every 20 seconds.',on:[{on:'low',icd:20,do:{shield:.2,buff:['haste',.2,6]}}]},
 // Omens. Each is certain the first time its rank is beaten. They reward looking after others.
 choir:{omen:2,slot:'chest',n:'Choirwarden’s Vestment',t:'Raising your guard mends every companion for 20% of their health.',on:[{on:'guard',do:{mend:.2}}]},
 oath:{omen:4,slot:'hands',n:'Oathbearer’s Grip',t:'A perfect block grants a 12% shield. As a tank you can step in for a companion 5 seconds sooner, and doing so grants the same shield.',m:{rescue:-5},on:[{on:'block',do:{shield:.12}},{on:'rescue',do:{shield:.12}}]},
 lantern:{omen:6,slot:'feet',n:'Lanternbearer’s Boots',t:'Every third skill restores 3% of your health and mends companions for 8%.',on:[{on:'cast',every:3,do:{heal:.03,mend:.08}}]},
 muster:{omen:8,slot:'back',n:'Banner of the Muster',t:'Your level 35 skill mends companions for half their health and gives you 15% haste for 10 seconds.',on:[{on:'cast',k:7,do:{mend:.5,buff:['haste',.15,10]}}]},
 vow:{omen:10,slot:'waist',n:'Girdle of the Long Vow',t:'Raising your guard also gives 10% resistance for 14 seconds.',on:[{on:'guard',do:{buff:['def',.1,14]}}]},
 mornings:{omen:12,slot:'head',n:'Crown of Eight Mornings',t:'Breaking a heavy attack or killing a foe readies your level 10 skill. Once every 6 seconds.',on:[{on:'break',id:'mornings',icd:6,do:{reset:5}},{on:'kill',id:'mornings',icd:6,do:{reset:5}}]}
}
for(const id in relics)relics[id].id=id
export const keeperTable=i=>Object.values(relics).filter(r=>r.keeper===i)
// The lowest omen relic this rank has earned that the hero does not hold. A lost one can be won back.
export const omenTable=Object.values(relics).filter(r=>r.omen)
export const omenRelic=(p,n)=>omenTable.find(r=>r.omen<=n&&![...Object.values(p.gear),...p.inventory].some(g=>g.relic===r.id))||null
// Any keeper's relic the hero lacks. It leaves the certain first drop of each keeper alone.
export function strayRelic(p,chance,rnd=Math.random){
 if(rnd()>=chance)return null
 const own=new Set([...Object.values(p.gear),...p.inventory].map(g=>g.relic)),open=Object.values(relics).filter(r=>r.keeper!=null&&p.relics?.includes(keeperTable(r.keeper)[0].id)&&!own.has(r.id))
 return open[Math.floor(rnd()*open.length)]||null
}
export const trophy=i=>Object.values(relics).find(r=>r.rare===i)

// One legendary weapon for each class.
export const legendPowers=[
 {t:'Every heavy attack you block or break resets your first skill and grants a 10% shield.',on:[{on:'block',do:{reset:1,shield:.1}},{on:'break',do:{reset:1,shield:.1}}]},
 {t:'Every fourth attack calls down light: 200% damage around your target and 3% health.',on:[{on:'attack',every:4,do:{area:[4,2],heal:.03}}]},
 {t:'Critical strikes loose a ghost arrow for 90% damage. A second foe bleeds for as much.',on:[{on:'crit',do:{hit:.9,chainDot:[9,.45,2]}}]},
 {t:'Killing a foe, or striking one below 20% health with a skill, resets your third skill.',on:[{on:'kill',do:{reset:3}},{on:'hit',if:'dying',icd:8,do:{reset:3}}]},
 {t:'Every third skill readies a free one: your next skill costs nothing.',on:[{on:'cast',every:3,do:{free:'next'}}]},
 {t:'Curses and wounds have a 12% chance each second to return a fifth of your resource.',on:[{on:'tick',chance:.12,do:{charge:.2}}]},
 {t:'Healing past full health becomes a shield, and shielded you deal 15% more damage.',m:{over:1,shieldPow:.15}},
 {t:'Raising your guard also heals 5% a second for 8 seconds.',on:[{on:'guard',do:{hot:[.05,8]}}]},
 {t:'Every six seconds in combat, a storm pulse hits all nearby foes for 150% damage.',on:[{on:'second',every:6,do:{area:[8,1.5]}}]}
]

// Four matching pieces: the order's own power.
export const orderPowers=[
 {n:'Open road',t:'Every fourth use of your first skill makes your level 10 skill free.',on:[{on:'cast',k:1,every:4,do:{free:5}}]},
 {n:'Barbed seam',t:'Attackers take 60% damage.',on:[{on:'struck',do:{hit:.6}}]},
 {n:'Thin ice',t:'Your second skill slows by 50% and marks: 8% more damage for 5 seconds.',on:[{on:'hit',k:2,do:{slow:[.5,5],mark:[.08,5]}}]},
 {n:'Constellation',t:'Critical strikes cut 1 second from your level 10 skill.',on:[{on:'crit',do:{cut:[5,1]}}]},
 {n:'Pride',t:'A kill grants an 8% shield and 10% haste for 6 seconds.',on:[{on:'kill',do:{shield:.08,buff:['haste',.1,6]}}]},
 {n:'Deep sap',t:'Your level 10 skill restores 6% of your health.',on:[{on:'cast',k:5,do:{heal:.06}}]},
 {n:'Afterburn',t:'Your first skill burns for 40% damage a second over 5 seconds.',on:[{on:'hit',k:1,do:{dot:[.4,5]}}]},
 {n:'Second sunrise',t:'Your level 35 skill recharges 20 seconds sooner and gives 20% more damage for 12 seconds.',m:{cd7:-20},on:[{on:'cast',k:7,do:{buff:['pow',.2,12]}}]}
]
// Eight matching pieces: the class at its best.
export const classPowers=[
 {t:'Blocking or breaking a heavy attack gives 30% more damage for 8 seconds.',on:[{on:'block',do:{buff:['pow',.3,8]}},{on:'break',do:{buff:['pow',.3,8]}}]},
 {t:'Your level 10 skill also bursts for 120% damage around you.',on:[{on:'cast',k:5,do:{burst:[5.5,1.2]}}]},
 {t:'Every fourth attack marks its target: 20% more damage for 5 seconds.',on:[{on:'attack',every:4,do:{mark:[.2,5]}}]},
 {t:'Your level 10 skill at full Edge resets your first skill and gives 12% haste for 5 seconds.',on:[{on:'cast',k:5,if:'fullspend',do:{reset:1,buff:['haste',.12,5]}}]},
 {t:'Your second skill makes your level 10 skill 40% stronger.',on:[{on:'cast',k:2,do:{boost:[5,.4]}}]},
 {t:'Curses have a 10% chance each second to grant a 6% shield.',on:[{on:'tick',chance:.1,do:{shield:.06}}]},
 {t:'Your level 10 skill makes your second skill free and 50% stronger.',on:[{on:'cast',k:5,do:{free:2,boost:[2,.5]}}]},
 {t:'Your third skill also heals 4% a second for 6 seconds.',on:[{on:'guard',do:{hot:[.04,6]}}]},
 {t:'Every five seconds in combat, thunder rolls out from you for 110% damage.',on:[{on:'second',every:5,do:{burst:[7,1.1]}}]}
]

// Eight matching pieces also finish what the order started, so each tier plays differently at the top.
export const crownPowers=[
 {n:'Long stride',t:'Every third skill gives 10% haste and 10% more damage for 6 seconds.',on:[{on:'cast',every:3,do:{buff:['haste',.1,6]}},{on:'cast',every:3,do:{buff:['pow',.1,6]}}]},
 {n:'Full bramble',t:'Raising your guard throws out thorns: 150% damage within 6 metres, and attackers bleed for 30% a second over 4 seconds.',on:[{on:'guard',do:{burst:[6,1.5]}},{on:'struck',if:'guard',do:{dot:[.3,4]}}]},
 {n:'Shatter',t:'Slowed and stunned foes take 12% more damage. Killing one chills everything within 7 metres.',m:{slowPow:.12},on:[{on:'kill',do:{areaSlow:[7,.5,4]}}]},
 {n:'Falling sky',t:'Every fourth critical strike brings down a star: 180% damage around your target.',on:[{on:'crit',every:4,do:{area:[4,1.8]}}]},
 {n:'The long roar',t:'Your level 20 skill gives 18% more damage for 8 seconds. A kill readies it again.',on:[{on:'cast',k:6,do:{buff:['pow',.18,8]}},{on:'kill',icd:6,do:{reset:6}}]},
 {n:'Heartwood',t:'Falling below half health heals 6% a second for 5 seconds and grants a 15% shield. Once every 20 seconds.',on:[{on:'low',icd:20,do:{hot:[.06,5],shield:.15}}]},
 {n:'Wildfire',t:'Burns, curses and wounds have a 12% chance each second to burst for 120% damage around their target.',on:[{on:'tick',chance:.12,icd:1,do:{area:[4,1.2]}}]},
 {n:'High noon',t:'Your level 35 skill grants a 20% shield and readies every other skill. While it lasts, every third attack strikes again for 180% damage.',on:[{on:'cast',k:7,do:{shield:.2,reset:[1,2,3,5,6,8]}},{on:'attack',if:'seven',every:3,do:{hit:1.8}}]}
]

// The sun fragment, the last step to a legendary. Each Raid or Tower win without it adds one part in a
// hundred to the next chance, and the 25th win is certain.
export const sunWins=25
export const sunChance=missed=>missed>=sunWins-1?1:.02+.01*Math.max(0,missed)
// Heroes who were already searching before this was counted keep the wins they have.
export const sunMissed=p=>p.sun??Math.min(sunWins-1,(p.wins?.Raid||0)+(p.wins?.Tower||0))
// Counts one win.
export function seekSun(p,rnd=Math.random){
 const missed=sunMissed(p)
 if(rnd()<sunChance(missed)){delete p.sun;return true}
 p.sun=missed+1;return false
}
export const sunText=missed=>{const left=sunWins-missed;return left===1?'Your next Raid or Tower win is certain to drop it.':'The next win has a '+Math.round(sunChance(missed)*100)+'% chance. It is certain within '+left+' wins.'}

// Every power the hero is wearing, for the combat rules.
export function gearPowers(p){
 const worn=Object.values(p.gear||{}),a=[]
 for(const i of worn){
  if(i.relic&&relics[i.relic])a.push(relics[i.relic])
  if(i.rarity===4)a.push(legendPowers[p.cls])
 }
 for(let t=1;t<=8;t++){
  const n=worn.filter(i=>i.tier===t).length
  if(n>=4)a.push(orderPowers[t-1])
  if(n>=8)a.push(classPowers[p.cls],crownPowers[t-1])
 }
 return [...a,...trovePowers(p),...armPowers(p),...stonePowers(p)]
}
// The relic a boss gives up. The first victory is certain. After that, missing ones come first.
export function relicDrop(p,i,kind,chance,rnd=Math.random){
 const own=new Set([...Object.values(p.gear),...p.inventory].map(g=>g.relic))
 const table=kind==='rare'?[trophy(i)]:keeperTable(i)
 const first=!p.relics?.some(id=>table.some(r=>r.id===id))
 if(!first&&rnd()>=chance)return null
 const open=table.filter(r=>!own.has(r.id))
 return first?table[0]:open[Math.floor(rnd()*open.length)]||null
}
// Marks are earned at level 60 and buy a chosen armour piece.
export const markGain={Tower:1,Battleground:1,Heroic:2,Raid:3,World:2}
export const piecePrice=10

// Armour sets that are not tiers. Each is won in one place, and an item says which it belongs to
// with `suit`. Wearing one never unlocks a tier.
import {levels} from './lore.js'
export const troves={
 hollowchoir:{n:'Hollow Choir',tint:'#5ff0dc',colours:['#2b2a33','#5d1f36','#c9ced8','#4fe8d2'],where:'Win a piece each time you finish the Hall of Echoes raid. A higher tier or Hard gives stronger pieces.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Three-part harmony',t:'Every third skill sings out and strikes every foe within 7 metres for 140% damage.',on:[{on:'cast',every:3,do:{burst:[7,1.4]}}]},
   8:{n:'The full choir',t:'Your level 35 skill readies your other skills and makes the next one free.',on:[{on:'cast',k:7,do:{reset:[1,2,3,5,6,8],free:'next'}}]}}},
 gravetoll:{n:'Gravetoll',tint:'#ff9440',colours:['#2c2d33','#3a3634','#8a5a3a','#ff8a34'],region:1,where:'Found in Copperwood from level 8. Beating its keeper, its dungeon or a hidden Vault there always gives a piece, and rare creatures often do.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'The slow bell',t:'Every eight seconds in combat the bell tolls and strikes every foe within 6 metres for 130% damage.',on:[{on:'second',every:8,do:{burst:[6,1.3]}}]},
   8:{n:'Last call',t:'Each kill restores 6% of your health and readies your third skill.',on:[{on:'kill',do:{heal:.06,reset:3}}]}}},
 drownedking:{n:'Drowned King',tint:'#46dcc0',colours:['#24302f','#2f5a5c','#6f8a86','#46dcc0'],region:2,where:'Found in Frostmere from level 16. Beating its keeper, its dungeon or a hidden Vault there always gives a piece, and rare creatures often do.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Undertow',t:'Your second skill slows its target by 40% for 4 seconds.',on:[{on:'hit',k:2,do:{slow:[.4,4]}}]},
   8:{n:'The tide turns',t:'Falling below half health grants an 18% shield and slows every foe within 7 metres by 50% for 4 seconds. Once every 20 seconds.',on:[{on:'low',icd:20,do:{shield:.18,areaSlow:[7,.5,4]}}]}}},
 stormshard:{n:'Stormshard',tint:'#5cc4ff',colours:['#2a2f45','#39457a','#8fa0c0','#5cc4ff'],region:4,where:'Found in Goldsteppe from level 31. Beating its keeper, its dungeon or a hidden Vault there always gives a piece, and rare creatures often do.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Static',t:'Every fifth attack strikes again for 120% damage.',on:[{on:'attack',every:5,do:{hit:1.2}}]},
   8:{n:'Shatterbolt',t:'Your level 20 skill strikes every foe within 7 metres for 160% damage and gives 12% haste for 6 seconds.',on:[{on:'cast',k:6,do:{burst:[7,1.6],buff:['haste',.12,6]}}]}}},
 duskwing:{n:'Duskwing',tint:'#b48cff',colours:['#26242f','#43345c','#8b7fa6','#b48cff'],region:5,where:'Found in Thornwild from level 38. Beating its keeper, its dungeon or a hidden Vault there always gives a piece, and rare creatures often do.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Night flight',t:'Each kill gives 15% haste for 5 seconds.',on:[{on:'kill',do:{buff:['haste',.15,5]}}]},
   8:{n:'From above',t:'Your level 10 skill marks its target for 12% more damage over 6 seconds and makes your next skill free.',on:[{on:'hit',k:5,do:{mark:[.12,6]}},{on:'cast',k:5,do:{free:'next'}}]}}},
 lasthour:{n:'Last Hour',tint:'#58b4ff',colours:['#2b2d36','#3b4560','#b9c0cc','#58b4ff'],mode:'Tower',where:'Win Tower climbs. A piece drops about one time in three, and always by the third win.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Borrowed time',t:'Critical strikes bring your level 35 skill back 1.5 seconds sooner.',on:[{on:'crit',do:{cut:[7,1.5]}}]},
   8:{n:'One more hour',t:'Falling below half health readies every skill and gives 25% haste for 8 seconds. Once a minute.',on:[{on:'low',icd:60,do:{reset:[1,2,3,5,6,7,8],buff:['haste',.25,8]}}]}}},
 warhorn:{n:'Warhorn',tint:'#ff5038',colours:['#2a2b33','#8f1f1f','#6c7080','#ff5038'],mode:'Battleground',where:'Win Battlegrounds. A piece drops about one time in three, and always by the third win.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Sound the charge',t:'Your third skill gives 12% more damage for 6 seconds.',on:[{on:'cast',k:3,do:{buff:['pow',.12,6]}}]},
   8:{n:'The field is ours',t:'Each kill gives 10% haste for 8 seconds. Your level 20 skill strikes every foe within 7 metres for 200% damage.',on:[{on:'kill',do:{buff:['haste',.1,8]}},{on:'cast',k:6,do:{burst:[7,2]}}]}}},
 ashenmaw:{n:'Ashen Maw',tint:'#ff8a2c',colours:['#2b2628','#6a2226','#cdb89a','#ff8a2c'],mode:'Raid',where:'Win Raids. A piece drops about one time in three, and always by the third win.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Smoulder',t:'Your first skill burns for 50% damage a second over 4 seconds.',on:[{on:'hit',k:1,do:{dot:[.5,4]}}]},
   8:{n:'Second jaw',t:'Every sixth attack bites again for 220% damage.',on:[{on:'attack',every:6,do:{hit:2.2}}]}}},
 gravebloom:{n:'Gravebloom',tint:'#6cff4a',colours:['#3a3228','#4c5230','#d8cdb0','#6cff4a'],mode:'Heroic',where:'Win Heroics. A piece drops about one time in three, and always by the third win.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Root and bone',t:'Your level 10 skill heals 2% a second for 5 seconds.',on:[{on:'cast',k:5,do:{hot:[.02,5]}}]},
   8:{n:'What grows after',t:'Each kill blooms: 150% damage to every foe within 5 metres of it and 4% of your health back.',on:[{on:'kill',do:{area:[5,1.5],heal:.04}}]}}},
 galetyrant:{n:'Gale Tyrant',tint:'#b06cff',colours:['#26304a','#2f4f8a','#a8b4c8','#b06cff'],where:'Break an omen for the first time, or finish all three weekly goals.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Eye of the storm',t:'Every five seconds in combat, lightning strikes every foe within 6 metres for 110% damage.',on:[{on:'second',every:5,do:{burst:[6,1.1]}}]},
   8:{n:'The tyrant wakes',t:'Your level 35 skill gives 25% haste for 10 seconds. Every fourth critical strike calls lightning: 200% damage around your target.',on:[{on:'cast',k:7,do:{buff:['haste',.25,10]}},{on:'crit',every:4,do:{area:[5,2]}}]}}},
 eclipse:{n:'Eclipse',tint:'#ffc860',colours:['#1b1826','#4a2a68','#e9dfcf','#ffc860'],where:'The Long Shadow leaves you the shoulders. After that, world bosses drop the rest: about one time in three, and always by the third win.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'First contact',t:'Raising your guard grants a 10% shield.',on:[{on:'guard',do:{shield:.1}}]},
   8:{n:'Totality',t:'Your level 35 skill grants a 15% shield and 25% more damage for 12 seconds. While it lasts, every second attack strikes again for 150% damage.',on:[{on:'cast',k:7,do:{shield:.15,buff:['pow',.25,12]}},{on:'attack',if:'seven',every:2,do:{hit:1.5}}]}}}
}
// The sets for the road to 60 belong to a land. Their bonuses are half as strong, so the road keeps its length.
export const regional=i=>Object.keys(troves).find(id=>troves[id].region===i)
export const ofMode=m=>Object.keys(troves).find(id=>troves[id].mode===m)
export const roadFirst=[...Object.keys(troves)].sort((a,b)=>(troves[a].region??9)-(troves[b].region??9))
export const share=id=>troves[id].region==null?1:.5
const worn=(p,id)=>Object.values(p.gear||{}).filter(i=>i.suit===id)
export const wornOf=(p,id)=>worn(p,id).length
// Its bonuses are those of the armour tier its weakest worn piece matches.
export const gradeOf=(p,id)=>Math.max(1,Math.min(8,Math.floor((Math.min(155,...worn(p,id).map(i=>i.ilvl))-75)/10)))
// The next piece: the shoulders first, then whatever is missing, then a better copy of a weaker one.
export function nextPiece(p,id,ilvl,rnd=Math.random){
 const own=[...Object.values(p.gear||{}),...p.inventory||[]].filter(i=>i.suit===id),best=s=>Math.max(0,...own.filter(i=>i.slot===s).map(i=>i.ilvl)),{slots}=troves[id]
 const gaps=slots.filter(s=>!best(s)),from=gaps.length?gaps:slots.filter(s=>best(s)<ilvl)
 return gaps[0]==='shoulders'?'shoulders':from[Math.floor(rnd()*from.length)]||null
}
export const trovePowers=p=>Object.keys(troves).flatMap(id=>Object.entries(troves[id].powers).filter(([n])=>wornOf(p,id)>=n).map(e=>e[1]))
// What a land's set gives for a win there: never stronger than an epic find of that land.
export function roadPiece(p,i,rnd=Math.random){
 const id=regional(i);if(!id)return null
 const level=Math.min(p.level,levels[i+1]-1),ilvl=level+16,slot=nextPiece(p,id,ilvl,rnd)
 return slot&&{suit:id,slot,level,ilvl}
}
// One win in three gives a piece of a level 60 set, and the third win without one always does.
export function luckyPiece(p,id,ilvl,rnd=Math.random){
 const slot=nextPiece(p,id,ilvl,rnd);if(!slot)return null
 const missed=(p.missed??={})[id]||0
 if(missed<2&&rnd()>=1/3){p.missed[id]=missed+1;return null}
 delete p.missed[id];return {suit:id,slot,ilvl}
}

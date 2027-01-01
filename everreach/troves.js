// Armour sets that are not tiers. Each is won in one place, and an item says which it belongs to
// with `suit`. Wearing one never unlocks a tier.
export const troves={
 hollowchoir:{n:'Hollow Choir',tint:'#5ff0dc',colours:['#2b2a33','#5d1f36','#c9ced8','#4fe8d2'],where:'Win a piece each time you finish the Hall of Echoes raid. A higher tier or Hard gives stronger pieces.',
  slots:['shoulders','head','chest','back','hands','legs','waist','feet'],
  powers:{4:{n:'Three-part harmony',t:'Every third skill sings out and strikes every foe within 7 metres for 140% damage.',on:[{on:'cast',every:3,do:{burst:[7,1.4]}}]},
   8:{n:'The full choir',t:'Your level 35 skill readies your other skills and makes the next one free.',on:[{on:'cast',k:7,do:{reset:[1,2,3,5,6],free:'next'}}]}}}
}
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

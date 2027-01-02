// How a hero chooses to look, apart from what the gear does.
//   p.transmog = {slot: style}   a key of p.collection, 'own' for the weapon as it is, or
//                                'set-<tier or suit>' for the weapon that goes with an armour set
//   p.unseen   = {slot: true}    pieces that are worn but not drawn
import {troves} from './troves.js'
import {arsenal} from './families.js'
export const hideable=['back','head','shoulders']
export const isHidden=(p,s)=>hideable.includes(s)&&!!p.unseen?.[s]
export function setHidden(p,s,on){
 if(!hideable.includes(s))return
 if(on)(p.unseen??={})[s]=true;else if(p.unseen)delete p.unseen[s]
}
const places=['head','shoulders','chest','hands','waist','legs','feet','back']
// Every set that has a weapon to go with it: the eight tiers by number, the others by name.
export const armedSets=[1,2,3,4,5,6,7,8,...Object.keys(troves).filter(id=>arsenal[id])]
const keyOf=(s,set)=>s+'-3-'+(troves[set]?'0-'+set:set)
export const foundOf=(p,set)=>places.filter(s=>p.collection?.[keyOf(s,set)])
// Every piece found of a set, and the weapon that goes with it, as if somebody wore them.
export const gearOf=(p,set)=>({...Object.fromEntries(foundOf(p,set).map(s=>[s,p.collection[keyOf(s,set)]])),...(armedSets.includes(set)?{weapon:setWeapon(set)}:{})})
// Four pieces of a set, worn or only found, are enough to use the weapon look that goes with it.
export const weaponSets=p=>armedSets.filter(set=>foundOf(p,set).length>=4)
export const setWeapon=set=>troves[set]?{slot:'weapon',tier:0,rarity:3,level:60,arm:set}:{slot:'weapon',tier:+set,rarity:3,level:60}
// What a chosen style looks like, or nothing when the hero has not earned it.
export function styled(p,slot,key){
 const set=slot==='weapon'&&/^set-(\w+)$/.exec(key)?.[1]
 return set?weaponSets(p).some(k=>String(k)===set)?setWeapon(set):undefined:p.collection[key]
}
// The set whose look the weapon takes on: four pieces of it on show.
export const lender=gear=>armedSets.find(set=>places.filter(s=>troves[set]?gear[s]?.suit===set:gear[s]?.tier===set).length>=4)
// Puts on the look of every piece found of one set. Returns how many slots changed hands.
export function wearLook(p,set){
 let n=0
 for(const s of foundOf(p,set)){
  const own=p.gear[s];if(!own)continue
  n++;setHidden(p,s,false)
  if(troves[set]?own.suit===set:own.tier===set)delete p.transmog[s];else p.transmog[s]=keyOf(s,set)
 }
 if(p.gear.weapon&&weaponSets(p).includes(set))p.transmog.weapon='set-'+set
 else if(p.gear.weapon&&p.collection['weapon-3-0-'+set])p.transmog.weapon='weapon-3-0-'+set
 return n
}
// Something new and proud on the back is never left hidden behind an older choice.
export function showCape(p){setHidden(p,'back',false);if(p.transmog)delete p.transmog.back}

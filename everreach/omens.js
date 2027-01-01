// Omens: an open ladder for level 60 heroes. Each rank makes the Tower, a Heroic or a Raid harder and pays more.
// Which two traits the enemies carry changes every Monday, so the best way to climb changes too.
import {affixes} from './bounties.js'
export const ladders=['Tower','Heroic','Raid'],topOmen=20
export const week=(now=Date.now())=>Math.floor((now/864e5+3)/7)
export function omenTraits(now){
 const w=week(now),guard=w%4;return {guard,keeper:(guard+1+Math.floor(w/4)%3)%4}
}
export const bestOmen=(p,mode)=>mode?p.omens?.[mode]||0:Math.max(0,...ladders.map(m=>p.omens?.[m]||0))
// The ladder is climbed one rank at a time, on the highest armour tier only.
export const openOmen=(p,mode,tier)=>p.level===60&&ladders.includes(mode)&&tier===p.maxTier?Math.min(topOmen,bestOmen(p,mode)+1):0
export const omenScale=n=>({hp:1+.08*n,hit:1+.045*n,drop:Math.min(.3,.025*n),marks:Math.ceil(n/3),relic:n?.05+.01*n:0})
export function omenText(n,now){
 if(!n)return 'The usual fight.'
 const {guard,keeper}=omenTraits(now),s=omenScale(n)
 return 'Enemies have '+Math.round(s.hp*100-100)+'% more health and hit '+Math.round(s.hit*100-100)+'% harder. Guards are '+affixes[guard].n.toLowerCase()+(n>3?' and the keeper is '+affixes[keeper].n.toLowerCase():'')+' this week. Pays '+s.marks+' more mark'+(s.marks>1?'s':'')+' and drops better loot.'
}
// Returns true the first time a rank is beaten.
export function clearOmen(p,mode,n){
 if(!n||n<=bestOmen(p,mode))return false
 p.omens={...p.omens,[mode]:n};return true
}

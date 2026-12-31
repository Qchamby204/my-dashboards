import {west} from './inscriptionswest.js'
import {east} from './inscriptionseast.js'
import {dawn} from './inscriptionsdawn.js'
import {roll} from './gear.js?v=692ad1b5d300'
import {land} from './lore.js'
import {wonders} from './wonders.js'

// Ask the existing item factory for canonical names using a scratch collection.
// These fixed rolls never enter a hero's bag or consume a random loot roll.
export const inscriptions=[...west,...east,...dawn].map((tier,k)=>tier.map(([engraving,discovery],cls)=>{
 const weapon=k===8,i=weapon?cls%8:k
 const specimen=roll({cls,level:60,collection:{}},weapon?{rarity:4}:{tier:k+1,slot:'head'})
 const name=weapon?specimen.name:specimen.name.replace(/ Crown$/,'')
 return {name,engraving,discovery,weapon,i,site:weapon?land[i]+' lookout':wonders[i].name}
}))
export function readings(p){
 const items=[...Object.values(p.gear||{}),...p.inventory||[],...Object.values(p.collection||{})]
 return inscriptions.map((tier,k)=>{
  const r=tier[p.cls]
  const held=items.some(it=>r.weapon?it?.rarity===4&&it.slot==='weapon':it?.tier===k+1)
  const found=r.weapon?p.scouted?.includes('scout'+r.i):p.far?.includes(r.i)
  const source=held?'“'+r.engraving+'”':r.weapon?'Find your legendary weapon.':'Collect any piece from tier '+(k+1)+'.'
  return {name:(r.weapon?'Legendary':'T'+(k+1))+' · '+r.name,done:!!(held&&found),
    detail:source+'<br><br><b>'+r.site+'</b><br>'+(found?r.discovery:'Visit this site to uncover the story.')}
 })
}
export function discoveryNote(p,i,kind){
 const k=kind==='scout'?8:i
 const entry=inscriptions[k]?.[p.cls]
 if(!entry||entry.i!==i)return ''
 return entry.name+' · New story in Field notes → Lore'
}
export function lootNote(p,item){
 const k=item.rarity===4?8:item.tier-1
 return inscriptions[k]?.[p.cls]?' · Inscription in Field notes → Lore':' · Open Gear to compare'
}

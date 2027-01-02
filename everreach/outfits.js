// Three saved outfits. Each keeps the pieces worn, the specialization and its talents, and how it all looks,
// so changing role takes one tap.
//   p.outfits = [o, o, o]   o = {gear:{slot: id}, names:{slot: name}, spec, talents, transmog, unseen, dyed, cape}
// Pieces carry a number, `oid`, from the first time an outfit holds them. `kept:2` is a lock an outfit put on.
import {earned} from './kit.js'
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const slots=['head','shoulders','chest','hands','waist','legs','feet','back','weapon']
export const spaces=3
const all=p=>[...Object.values(p.gear||{}),...p.inventory||[]].filter(Boolean)
export const outfitAt=(p,n)=>Array.isArray(p.outfits)&&obj(p.outfits[n])?p.outfits[n]:null
const same=(a,b)=>{const keys=o=>Object.keys(o||{}).filter(k=>o[k]!=null&&o[k]!==false);return keys(a).length===keys(b).length&&keys(a).every(k=>a[k]===b?.[k])}
const clean=o=>{const out={};for(const k in obj(o)?o:{})if(o[k]!=null&&o[k]!==false)out[k]=o[k];return out}
// Locks follow the outfits. A lock the player set by hand is never touched.
function relock(p){
 const ids=new Set();for(let n=0;n<spaces;n++)for(const id of Object.values(outfitAt(p,n)?.gear||{}))ids.add(id)
 for(const i of all(p)){if(i.oid&&ids.has(i.oid)){if(!i.kept)i.kept=2}else if(i.kept===2)delete i.kept}
}
export function saveOutfit(p,n){
 if(!(n>=0&&n<spaces))return null
 let next=1+Math.max(0,...all(p).map(i=>i.oid||0),...[0,1,2].flatMap(k=>Object.values(outfitAt(p,k)?.gear||{})))
 const o={gear:{},names:{},spec:p.spec||0,talents:[...p.talents],transmog:clean(p.transmog),unseen:clean(p.unseen),dyed:clean(p.dyed)}
 for(const s of slots){const i=p.gear[s];if(!i)continue;i.oid||=next++;o.gear[s]=i.oid;o.names[s]=i.name}
 if(p.craft?.cape!=null)o.cape=p.craft.cape
 p.outfits=Array.from({length:spaces},(_,k)=>k===n?o:outfitAt(p,k));relock(p);return o
}
export function clearOutfit(p,n){if(!outfitAt(p,n))return;p.outfits[n]=null;relock(p)}
// Pieces that are no longer anywhere on the hero or in the bag.
export function lacking(p,n){const o=outfitAt(p,n);if(!o)return [];const have=new Set(all(p).map(i=>i.oid));return Object.keys(o.gear).filter(s=>!have.has(o.gear[s]))}
// Nothing about the hero differs from what was saved, apart from pieces that are gone.
export function wearing(p,n){
 const o=outfitAt(p,n);if(!o)return false;const gone=lacking(p,n)
 return o.spec===p.spec&&o.talents.every((v,i)=>v===(p.talents[i]||0))&&slots.every(s=>!o.gear[s]||gone.includes(s)||p.gear[s]?.oid===o.gear[s])&&same(o.transmog,p.transmog)&&same(o.unseen,p.unseen)&&same(o.dyed,p.dyed)&&(o.cape??null)===(p.craft?.cape??null)
}
// Puts an outfit on. A piece that is gone leaves what is worn now in its place. Answers what was missing.
export function wearOutfit(p,n){
 const o=outfitAt(p,n);if(!o)return null
 const gone=lacking(p,n)
 for(const s of slots){
  if(!o.gear[s]||gone.includes(s)||p.gear[s]?.oid===o.gear[s])continue
  const j=p.inventory.findIndex(i=>i.oid===o.gear[s]&&i.slot===s);if(j<0)continue
  const i=p.inventory[j],worn=p.gear[s];if(worn)p.inventory.splice(j,1,worn);else p.inventory.splice(j,1)
  p.gear[s]=i;delete i.fresh
 }
 p.spec=o.spec;p.talents=Array.from({length:13},(_,i)=>o.talents[i]||0)
 if(p.talents.reduce((a,b)=>a+b,0)>earned(p))p.talents.fill(0)
 p.transmog={...o.transmog};p.dyed={...o.dyed};p.unseen={...o.unseen}
 if(p.craft){if(o.cape!=null)p.craft.cape=o.cape;else delete p.craft.cape}
 return gone
}
export function mendOutfits(h){
 if(h.outfits==null)return
 const list=Array.isArray(h.outfits)?h.outfits:[],short=o=>{const out={};for(const k in obj(o)?o:{})if(['string','number','boolean'].includes(typeof o[k]))out[k]=o[k];return out}
 h.outfits=Array.from({length:spaces},(_,n)=>{const o=list[n];if(!obj(o)||!obj(o.gear)||![0,1].includes(o.spec))return null
  const gear={},names={},dyed={};for(const s of slots)if(Number.isInteger(o.gear[s])&&o.gear[s]>0){gear[s]=o.gear[s];names[s]=String(o.names?.[s]||s)}
  for(const k in obj(o.dyed)?o.dyed:{})if(Number.isInteger(o.dyed[k])&&o.dyed[k]>=0&&o.dyed[k]<44)dyed[k]=o.dyed[k]
  return {gear,names,spec:o.spec,talents:Array.from({length:13},(_,i)=>Math.max(0,Math.floor(Number(o.talents?.[i])||0))),transmog:short(o.transmog),unseen:short(o.unseen),dyed,...typeof o.cape==='string'||typeof o.cape==='number'?{cape:o.cape}:null}})
}

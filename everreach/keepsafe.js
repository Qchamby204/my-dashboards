// When each hero last went into a backup file, and when it is time to ask again. Kept with the device settings, because
// it says what this browser still holds and nobody else. Trial heroes are never asked about.
import {opts,keepOptions} from './settings.js'
export const askEvery=5
const at=(list,h)=>Math.max(0,+list?.[h.id]||0)
// Levels a hero would lose if this browser cleared its saves today.
export const atRisk=h=>h.trial?0:Math.max(0,h.level-at(opts.safe,h))
export const shouldAsk=h=>!h.trial&&h.level-Math.max(at(opts.safe,h),at(opts.asked,h))>=askEvery
export function asked(h){opts.asked={...opts.asked,[h.id]:h.level};keepOptions()}
export function kept(list,now=Date.now()){opts.safe=Object.fromEntries(list.map(h=>[h.id,h.level]));opts.kept=now;keepOptions()}
const day=864e5
export function keptText(list,now=Date.now()){
 const n=Math.max(0,...list.map(atRisk))
 if(!opts.kept)return n?'No backup yet':''
 const d=Math.floor((now-opts.kept)/day),when=d<1?'today':d<2?'yesterday':d<60?d+' days ago':Math.floor(d/30)+' months ago'
 return 'Last backup '+when+(n>0?' · '+n+(n===1?' level':' levels')+' since':'')
}

// Models a Classic campaign from the real XP tables and prints where the time goes.
// Fight lengths come from simulated fights. Travel and pauses are assumptions, so treat
// the total as a design check. Only timed play sessions can confirm it.
import assert from 'node:assert/strict'
import {need,xpKill,levels,oneOff} from '../lore.js'
import {bountyShare,dungeonShare} from '../bounties.js'
const fightSeconds=l=>(3.2+2.4*Math.min(1,l/22))*1.3+4.8   // a careful player, plus walking and looting
const rows=[],by={}
let minutes=0,longest=0,kills=0
const spend=(k,m)=>{by[k]=(by[k]||0)+m;minutes+=m}
let pool=0
for(let l=1;l<60;l++){
 const from=minutes,region=levels.findIndex((_,i)=>l<levels[i+1]),n=need(l);let xp=0,k0=kills
 // On reaching a region, its story, side quest and discoveries become available and are played over its first levels.
 if(l===levels[region])pool=oneOff
 const span=levels[region+1]-levels[region],share=Math.min(pool,oneOff/Math.max(1,span*.75))
 pool-=share;xp+=share*n;spend('story and exploration',share*27)   // about 80 minutes a region
 let step=0
 while(xp<n){
  if(step%9===8){xp+=n*dungeonShare(l);spend('dungeons',3.2+region*.25)}
  else{
   const c=9;kills+=c;xp+=c*xpKill(l);spend('hunting',c*fightSeconds(l)/60)
   // Three bounties run side by side. Nine kills finish about one.
   xp+=n*bountyShare.cull;if(step%3===2){xp+=n*bountyShare.champion;spend('champions and errands',1.8)}
  }
  step++
 }
 longest=Math.max(longest,minutes-from)
 if([1,2,5,10,15,20,30,40,50,59].includes(l))rows.push(l+': '+(minutes-from).toFixed(0)+' min, '+(kills-k0)+' kills, grind alone '+Math.round(n/xpKill(l)))
}
spend('bag, talents, map and recovery',minutes*.12)
console.log(rows.join('\n'))
console.log('Total',(minutes/60).toFixed(1),'hours,',kills,'kills, longest level',longest.toFixed(0),'min')
for(const k in by)console.log(' ',k,(by[k]/60).toFixed(1)+' h')
assert(minutes/60>=30&&minutes/60<=50,'outside the 30 to 50 hour brief')
assert(longest<=55,'a level takes too long')

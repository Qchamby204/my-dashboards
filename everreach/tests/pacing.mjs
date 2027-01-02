// Models a Classic campaign from the real XP tables and prints where the time goes.
// Fight lengths come from simulated fights. Travel and pauses are assumptions, so treat
// the total as a design check. Only timed play sessions can confirm it.
import assert from 'node:assert/strict'
import {need,xpKill,levels,oneOff,finding} from '../lore.js'
import {bountyShare,dungeonShare} from '../bounties.js'
// Beasts hunt in packs of three to five. tests/beastmoves.mjs measures the fights. A pack of four is
// worth 3.75 single beasts, three of its four count for a cull, and the walk to the next takes a while.
const packOf=4,packWorth=3.75
const packSeconds=l=>(11+7*Math.min(1,l/24))*1.3+13
const rows=[],by={}
let minutes=0,longest=0,kills=0
const spend=(k,m)=>{by[k]=(by[k]||0)+m;minutes+=m}
let pool=0,walks=0
// A land's second chapter opens four levels in: seven scenes, a choice and a duel, about thirteen minutes.
const again=.28+.18+.1+.12,againMinutes=13
// Three secret places, a door, a strange thing and one treasure trail a region: about 27 minutes of walking and looking.
const looks=3*finding.secret+finding.door+finding.odd+finding.trail,lookMinutes=27
for(let l=1;l<60;l++){
 const from=minutes,region=levels.findIndex((_,i)=>l<levels[i+1]),n=need(l);let xp=0,k0=kills
 // On reaching a region, its story, side quest and discoveries become available and are played over its first levels.
 if(l===levels[region]){pool=oneOff;walks=looks}
 const span=levels[region+1]-levels[region],share=Math.min(pool,oneOff/Math.max(1,span*.75))
 pool-=share;xp+=share*n;spend('story and exploration',share*27)   // about 80 minutes a region
 const look=Math.min(walks,looks/Math.max(1,span*.75));walks-=look;xp+=look*n;spend('looking around',look/looks*lookMinutes)
 if(l===levels[region]+4){xp+=again*n;spend('second chapters',againMinutes)}
 // Twenty-seven ranked bouts between level 10 and 60, two and a half minutes each with the walk in.
 if(l>=10){xp+=n*finding.bout*27/50;spend('the Arena',2.5*27/50)}
 let step=0
 while(xp<n){
  if(step%6===5){xp+=n*dungeonShare(l);spend('dungeons',4.4+region*.25)}
  else{
   const c=3*packOf;kills+=c;xp+=3*packWorth*xpKill(l);spend('hunting',3*packSeconds(l)/60)
   // Three bounties run side by side. Three packs, nine of them the land's own beast, finish about one.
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

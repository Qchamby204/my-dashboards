// Keeps words off the screen until they matter. A card opens when it has something new to say,
// folds itself into a small badge a few seconds later, and folds at once when tapped away.
// Tapping the badge opens it again. The menu can keep every card open instead.
// Countdowns, distances and percentages run all the time, so they never count as news.
const news=s=>String(s).replace(/ · [^·\d]*[\d.,]+ ?(s|m|%)(?![a-z])/gi,'').replace(/[\d.,]+ ?(s|m|%)(?![a-z])/gi,'')
// A card tapped away stays away for that task, also while its count goes up.
const task=s=>news(s).replace(/\d+/g,'')
export class Quiet{
 constructor(){this.cards={}}
 card(id){return this.cards[id]??={key:null,until:0,away:new Set()}}
 // key: what the card says. It opens again only when that changes. Returns whether to show it in full.
 open(id,key,t,{always=false,stay=7}={}){
  const c=this.card(id);key=news(key)
  if(key!==c.key){c.key=key;c.until=t+stay}
  // The clock starts again with each hero.
  if(c.until>t+60)c.until=t+stay
  return !c.away.has(task(key))&&(always||t<c.until)
 }
 fold(id){const c=this.card(id);c.until=0;c.away.add(task(c.key))}
 unfold(id,t,stay=12){const c=this.card(id);c.until=t+stay;c.away.delete(task(c.key))}
 // What the card was about is over, or the player asked for something else: the next words are news.
 renew(id){delete this.cards[id]}
}
// Companions show themselves in a fight or when someone is hurt. Tapped away, they stay away
// until called back, and the badge glows if one of them needs help.
export const partyOpen=(list,{fight=false,run=false,away=false,always=false,asked=false}={})=>!!list.length&&!away&&(always||asked||fight||run||needy(list,.7))
export const needy=(list,below=.35)=>list.some(f=>f.down||f.hp/f.max<below)
// The potion, the interrupt and the long cooldown wait out of sight until they would do some good.
// The interrupt stays through a whole fight, also while it recharges: nobody finds a button that shows for one second.
// Every button keeps its own place, so a thumb never has to look for one.
export function tucked(k,{all=false,health=1,breakable=false,fight=false,ready=true,chosen=false}={}){
 if(all||chosen||k<4||k===5||k===8)return false
 return k===4?health>=.7:k===6?!(breakable||fight):!(fight&&ready)
}

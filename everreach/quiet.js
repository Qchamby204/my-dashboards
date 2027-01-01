// Keeps words off the screen until they matter. A card opens when it has something new to say,
// folds itself into a small badge a few seconds later, and folds at once when tapped away.
// Tapping the badge opens it again. The menu can keep every card open instead.
export class Quiet{
 constructor(){this.cards={}}
 // key: what the card says. It opens again only when that changes. Returns whether to show it in full.
 open(id,key,t,{always=false,stay=7}={}){
  const c=this.cards[id]??={key:null,until:0}
  if(key!==c.key){c.key=key;c.until=t+stay}
  // The clock starts again with each hero.
  if(c.until>t+60)c.until=t+stay
  return always?c.shut!==key:t<c.until
 }
 fold(id){const c=this.cards[id]??={key:null,until:0};c.until=0;c.shut=c.key}
 unfold(id,t,stay=12){const c=this.cards[id]??={key:null,until:0};c.until=t+stay;c.shut=undefined}
}
// Companions show themselves in a fight or when someone is hurt. Tapped away, they stay away
// until called back, and the badge glows if one of them needs help.
export const partyOpen=(list,{fight=false,run=false,away=false,always=false,asked=false}={})=>!!list.length&&!away&&(always||asked||fight||run||needy(list,.7))
export const needy=(list,below=.35)=>list.some(f=>f.down||f.hp/f.max<below)
// The potion, the interrupt and the long cooldown wait out of sight until they would do some good.
// Every button keeps its own place, so a thumb never has to look for one.
export function tucked(k,{all=false,health=1,breakable=false,fight=false,ready=true,chosen=false}={}){
 if(all||chosen||k<4||k===5||k===8)return false
 return k===4?health>=.7:k===6?!breakable:!(fight&&ready)
}

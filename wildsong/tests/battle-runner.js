const through=(pick=0)=>{let n=0;while(reel){if(++n>22)throw Error('stuck at '+reel.n);const opt=reel.rows[reel.n][2];nextLine(opt?.answer??pick)}}
const fm=finish;let outcome;
finish=(r)=>{outcome=r;fm(r);while(evolutionNext)evolutionNext();
 while(review){
  const {m,k}=review.list[0],prior=m.skills.findIndex(v=>/^s[0-9]/.test(v));
  const slot=k.startsWith('s')?prior:k[0]==='v'?2:['a','b','c'].includes(k[0])?(moves[k].t===affinity[m.id]?2:1):-1;
  if(slot>=0)showOffer(slot);
  resolveOffer(slot>=0)
 }
 if(r!=='run')nextScene();through();closeUI()}
function start(s){choice=s;newAdventure();through();assert.equal(objective(),'friend')}
async function simulate(){
 let cnt=0;
 while(B){
 if(++cnt>125)throw Error('battle stuck');
 if(!ally().hp&&!S.veteran){await turn('swap',party().findIndex(m=>m.hp));continue}
 if(!ally().hp){let rank=m=>Math.max(...m.skills.filter(k=>useLeft(m,k)>0&&moves[k].p).map(k=>damage(m,opponent(),moves[k],side(),B.them)),1)/strong(affinity[opponent().id],affinity[m.id]);let best=party().filter(m=>m.hp).sort((a,b)=>rank(b)-rank(a))[0];await turn('swap',party().indexOf(best));continue}
 if(S.veteran&&B.kind==='choir'&&S.choir===3&&ally().hp<maxhp(ally())*.35&&(B.itemsUsed||0)<2&&S.items.brew){await turn('item','brew',B.ally);continue}
 if(heavyTurn()&&!B.them.stun&&!(B.turn<B.restUntil)){await turn('guard');continue}
 let m=ally();let opts=m.skills.filter(k=>useLeft(m,k)>0&&moves[k].p&&k!=='soft');
 let score=k=>damage(m,opponent(),moves[k],B.us,B.them)*((B.last!==k&&B.h<4)?1.12:1);
 let k=opts.sort((a,b)=>score(b)-score(a))[0]||'last';
 await turn('move',k)
 }
 hits+=cnt;
 return outcome
}

'use strict';
// A hall's 35% defence breaks once for the entire team. Each new opponent
// also brings back its local hazard. Its response lives on B.them so swaps
// and reloads cannot refresh it, and nextFoe() clears it automatically.
const keeperCounters=[
 ['Tailwind', 'Your lead gains Tailwind for 20% more speed until it switches.'],
 ['Tide diverted', 'Recover 10% HP and stop this foe from healing at high tide.'],
 ['Fireproof', 'Clear burn. This foe can no longer burn you or hit harder below half HP.'],
 ['Roots cleared', 'You can repeat attacks at full strength. Your foe still loses half damage on repeats.'],
 ['Wire grounded', 'Fill your charge meter and stop this foe from draining it.'],
 ['Ice broken', 'Clear slow and keep your team safe from this foe’s slowing moves.'],
 ['Veil lifted', 'Bypass the first-hit penalty. A support move lifts the veil before your first attack.'],
 ['Sun shield', 'Remove the foe’s attack boost. Your lead takes 30% less damage on the next hit.']
];
function keeperDuel(){return B.kind==='gym'||B.kind==='returnHall'}
// The trial on the trail takes place outside the hall, on the current
// island. Exhibition rematches use the invited Keeper's home field.
function keeperAnswer(action,m,powered){
 const i=fieldId(),hit=action==='move',guard=action==='guard',swap=action==='swap',prior=moves[B.us.prior];
 if(guard&&heavyTurn()&&keeperFallback(i))return true;
 switch(i){
  case 0:return guard&&heavyTurn()||swap&&windBeat()==='gust'&&!B.them.stun;
  case 1:return hit&&m.p>0&&(strong(m.t,affinity[opponent().id])>1||!!prior&&prior.t!==m.t);
  case 2:return hit&&powered||guard&&opponent().hp*2<maxhp(opponent());
  case 3:return hit&&!!prior&&prior.key!==m.key;
  case 4:return guard&&heavyTurn();
  case 5:return swap||hit&&['slow','trail'].includes(m.fx);
  case 6:return hit&&(!m.p||m.fx==='swift');
  case 7:return hit&&(powered||['purge','hook','invert'].includes(m.fx))
 }
}
function keeperOptions(){
 return moveChoices().filter(k=>useLeft(ally(),k)>0).map(k=>moves[k])
}
// A custom moveset, spent moves or a solo run can leave no way to
// answer the pattern. A well-timed Guard is always available then.
function keeperFallback(i){
 if(![1,3,5,6].includes(i))return false;
 const options=keeperOptions();
 if(options.some(m=>keeperAnswer('move',m,false)))return false;
 if(i===1)return !options.some(m=>m.p&&options.some(other=>other.t!==m.t));
 if(i===3)return options.length<2;
 if(i===5)return !party().some(m=>m!==ally()&&m.hp);
 return true
}
function resolveKeeperCounter(){
 B.them.countered=true;
 switch(fieldId()){
  case 0:B.us.tailwind=true;break;
  case 1:B.them.tideCredit=true;break;
  case 2:B.us.burn=0;break;
  case 4:B.h=4;break;
  case 5:B.us.slow=false;break;
  case 6:B.them.fresh=false;break;
  case 7:B.them.atk=Math.min(0,B.them.atk);shieldLead(.3);break
 }
}
function afterKeeperHit(own,effect){
 // A tide refund before damage calculation would erase a low-HP bonus
 // already included in the player's move preview.
 if(B.them.tideCredit){
  delete B.them.tideCredit;
  perkHeal(ally(),maxhp(ally())*.1,'Tide')
 }
 if(own)return effect;
 if(fieldId()===2&&B.us.burn){B.us.burn=0;return ' Burn blocked.'}
 if(fieldId()===5&&B.us.slow){B.us.slow=false;return ' Slow blocked.'}
 return effect
}
// Hints use the same test as the hit. No roll, status change or extra
// move is committed by opening Battle plan or previewing a move.
function keeperHint(){
 const i=fieldId();
 if(B.them.countered){
  if(i===0&&!B.us.tailwind)return 'Wind turned';
  if(i===7&&!B.us.screen)return 'Sun shield spent';
  return keeperCounters[i][0]
 }
 if(!ally().hp)return 'Choose a lead';
 const guard=!B.them.stun&&moves[B.intent]?.p&&!(B.turn<B.restUntil)&&keeperAnswer('guard');
 if(guard)return windBeat()==='gust'&&party().some(m=>m!==ally()&&m.hp)?'Guard or switch':'Guard now';
 if(i===0||i===4||keeperFallback(i)){
  if(heavyTurn())return B.them.stun?'Foe dazed':'Guard resting';
  if(B.them.arrival!=null)return windBeat()==='fold'?'Guard next turn':'Guard a heavy hit';
  const left=turnsToHeavy();
  return left===1?'Guard next turn':'Guard in '+left+' turns'
 }
 if(!B.us.stun){
  const options=keeperOptions().filter(m=>keeperAnswer('move',m,releaseReady()&&m.p));
  const rank=m=>m.fx==='mercy'?-1:previewDamage(true,m.key)[0];
  const best=options.sort((a,b)=>rank(b)-rank(a))[0];
  if(best&&best.name.length<=18)return (best.name.length<=14?'Use ':'')+best.name
 }
 if(i===5&&party().some(m=>m!==ally()&&m.hp))return 'Switch partners';
 if(B.us.stun)return 'Lead dazed';
 if(i===2||i===7)return B.h===4?(B.finaleId?'Charged hit':'Use Surge'):'Build charge';
 return keeperLessons[i][1]
}
function keeperInstruction(){
 const i=fieldId();
 if(i===0&&B.them.arrival==null)return 'Guard a heavy hit.';
 return keeperFallback(i)?'Guard a heavy hit with this moveset.':keeperLessons[i][0]
}
function keeperPlan(){
 if(!keeperDuel())return '';
 const i=fieldId();
 const action=B.kind==='gym'&&!B.lessonDone?'':keeperInstruction()+' ';
 return ' '+(B.them.countered?'Counter complete. ':action+'Once per foe. ')+keeperCounters[i][1]
}

// Detect costly victories, which the full campaign's between-match rests hide.
// Hold XP constant. Take a lead one level above each local team, use a strong
// available attack and swap only on fainting. No items, Bursts or Finales.
choice=1;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
quick=true;motionLow=true;
save=()=>{};rewardXP=()=>{};hud=()=>{};showRival=()=>{};
finish=result=>{
 trailRecovery(result);
 B=S.battle=null;mode='map';busy=false
};
const totals={};
function lineUp(lv){
 S.team=[S.starter,10,12,14,16,18].map(id=>{
  while(ev[id]&&ev[id]<=lv)id++;
  return make(id,lv)
 });
 restoreCrew(S);S.charm='';S.hold=false
}
async function measure(group,kind,ids,level,n,guard=true){
 seed=41+S.starter*678+S.i*2763+n*2147;
 const before=S.team.filter(m=>!m.hp).length;
 assert(before<S.team.length,'Wild run wiped the party');
 startBattle(kind,ids,level,'Training');
 let actions=0;
 while(B){
  assert(++actions<=130,'Battle stalled');
  if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}
  if(guard&&!wild()&&heavyTurn()&&!B.them.stun&&!(B.turn<B.restUntil)){await turn('guard');continue}
  const a=ally(),keys=a.skills.filter(k=>moves[k].p&&k!=='soft'&&useLeft(a,k)>0);
  const score=k=>damage(a,opponent(),moves[k],B.us,B.them)*(B.last!==k&&B.h<4?1.12:1);
  keys.sort((x,y)=>score(y)-score(x));
  await turn('move',keys[0]||'last')
 }
 const lost=S.team.filter(m=>!m.hp).length-before;
 const row=totals[group]??={fights:0,withKO:0,faints:0};
 row.fights++;row.withKO+=Number(lost>0);row.faints+=lost
}
for(let i=0;i<8;i++){
 S.crests=i;travel(i);closeUI();const a=areas[i];
 for(const starter of [1,4,7])for(let k=0;k<3;k++){
  S.starter=starter;
  for(const group of ['fresh','trail']){
   lineUp(a.l+1);
   for(let j=0;j<6;j++){
    if(group==='fresh')lineUp(a.l+1);
    await measure(group,'wild',[a.w[(i+k*3+j)%a.w.length]],Math.max(2,a.l-2+(k+j)%4),k*6+j)
   }
  }
  for(const guard of [false,true])for(let c=0;c<5;c++){
   chapterState().challenger=c;
   const lv=a.l+[1,0,1,2,3][c];lineUp(lv+1);
   await measure(guard?'road':'unguarded','road',trainerData(c).ids,lv,k*5+c,guard)
  }
  lineUp(a.l+4);await measure('keeper','gym',a.team,a.l+3,k)
 }
}
const rate=group=>totals[group].withKO/totals[group].fights;
console.log('Story attrition',JSON.stringify(totals));
assert(rate('fresh')<.10&&rate('trail')<.22);
assert(rate('road')<.32&&rate('unguarded')<.48);
assert(rate('road')<rate('unguarded'));
const keeperLoss=totals.keeper.faints/totals.keeper.fights;
assert(keeperLoss>.7&&keeperLoss<2.2,'Keepers should still test the party');

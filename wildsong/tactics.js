'use strict';
const fields=['Updraft','High tide','Heat haze','Thick roots','Live wire','First snow','Long dusk','Daybreak'];
areas.forEach((a,i)=>{a.l=5+6*i});
function arenaText(i){return fields[i]+' raises '+types[areas[i].t]+' damage by 25% for both teams. '+fieldRules[i]}
const gauntlet=()=>!!B.event||['seedkeeper','road','trailCaptain','gym','choir','warden','deep','trial','rail','echo','watch'].includes(B.kind);
// Keep the first tell predictable, then give each leader a distinct rhythm.
const rhythms=[[3],[3,4],[3,2,4],[4,2],[2,3,2,4],[4,3,2],[3,2,2,4],[2,4,3,2]];
function turnsToHeavy(){
 const beats=rhythms[fieldId()];
 let n=(B.turn-1)%beats.reduce((a,b)=>a+b,0)+1;
 for(const beat of beats){n-=beat;if(n<=0)return -n}
}
function heavyTurn(){
 if(B.them.arrival!=null)return windBeat()==='gust';
 if(legendFight())return B.turn%legendById(opponent().id).beat===0;
 if(wild())return false;
 if(!gauntlet())return B.turn%3===0;
 return turnsToHeavy()===0
}
// Explain each battle tool once, on the first turn it matters.
function battleTip(){
 if(!B||S.i||S.crests||wild()||learningFight())return '';
 const once=(k,text)=>S.flags[k]?'':(S.flags[k]=1,text);
 if(heavyTurn()&&!B.them.stun)return once('tipGuard','Heavy hit coming! Guard blocks most of it and stuns your rival.');
 if(B.turn===1)return ally().skills.some(k=>moves[k].p&&strong(moves[k].t,affinity[opponent().id])>1)?once('tipStrong','Green numbers mark a strong hit.'):'';
 return B.h>0?once('tipCharge','Moves build Charge. Use a different move each turn to fill it faster.'):''
}
const fieldRules=[
 'Quick moves hit 40% harder. Try Quickstep.',
 'Every third turn, Tide wildlings recover 10% HP.',
 'A wildling under half HP deals 25% more damage.',
 'Repeat an attack and the roots absorb half its damage.',
 'An unguarded heavy hit drains 2 charge.',
 'Slowed wildlings take 30% more damage.',
 'The first hit on each new arrival deals half damage.',
 'A charged attack heals its user for 15% HP. Each foe starts with +1 attack.'
];
const fieldId=()=>B?.event||B?.kind==='echo'?B.field:B?.kind==='choir'?[2,1,6,7][S.choir]??7:S.i;
const fieldLabel=()=>fields[fieldId()]+' • '+types[areas[fieldId()].t]+' +25%';
function nextFoe(){
 B.them=side();B.them.fresh=true;portNext();
 if(B.kind==='gym'&&S.i===0&&opponent().id>=146&&opponent().id<=149)B.them.arrival=B.turn+(B.index?1:0);
 if(gauntlet()&&fieldId()===7)B.them.atk=1;
 if(B.kind==='choir'&&S.choir===3&&(B.veteran||opponent().ace))B.them.def=1
}
function arenaHit(own,dmg,powered,m,preview=false){
 if(!gauntlet())return dmg;
 const n=fieldId(),f=own?ally():opponent(),v=own?B.them:B.us;
 if(m.t===areas[n].t)dmg*=1.25;
 if(n===0&&m.fx==='swift')dmg*=1.4;
 if(n===2&&f.hp<maxhp(f)*.5&&(own||!B.them.countered))dmg*=1.25;
 if(n===3&&(own?B.us:B.them).prior===m.key&&(!own||!B.them.countered))dmg*=.5;
 if(!preview&&n===4&&!own&&heavyTurn()&&!B.guarding&&!B.them.countered)B.h=Math.max(0,B.h-2);
 if(n===5&&v.slow)dmg*=1.3;
 if(n===6&&v.fresh&&!(own&&keeperDuel()&&m.fx==='swift'))dmg*=.5;
 if(!preview&&n===7&&powered)f.hp=Math.min(maxhp(f),f.hp+Math.ceil(maxhp(f)*.15));
 if(own&&!preview)v.fresh=false;
 return dmg
}
function tideHeal(){
 if(!gauntlet()||fieldId()!==1||B.turn%3)return;
 for(let m of [ally(),opponent()]){
 if(affinity[m.id]!==3||!m.hp||m===opponent()&&B.them.countered)continue;
 let gain=Math.min(maxhp(m)-m.hp,Math.ceil(maxhp(m)*.1));m.hp+=gain;
 if(gain)popup('+'+gain,m===ally(),'#54ffcc')
 }
}
function predict(){
 if(B.intent&&useLeft(opponent(),B.intent)>0)return;
 kitForecast(); B.intent=enemyMove()
}
function practiceHint(){
 if(B.switchTo!=null)return '<span class="intent">Switch · '+name(B.foes[B.switchTo])+'</span>';
 const a=ally(),m=moves[B.intent],heavy=heavyTurn()&&m?.p>0;
 if(B.them.reversed===B.turn)return '<span class="intent">Clear skies</span>';
 const guard=heavy?'Heavy • ':'';
 const risk=m?.p&&!B.them.stun?knockoutRisk(m.key):'';
 return m?'<span class="intent '+(risk?'danger lethal':heavy?'danger':'')+'">'+(B.them.stun?'Dazed':guard+m.name+(m.p?'\u00a0· <span class="hpRange">'+damageLabel(false,m.key)+risk+'</span>':''))+'</span>':''
}
// Story tips everyday fights towards the player. Keep special matches, bosses
// and higher difficulties on their own rules, including on a resumed turn.
const storyWild={dealt:1.12,taken:.70,recovery:.15};
const storyTrainer={dealt:1.08,taken:.80};
function storyBalance(){
 if(S.standard||S.veteran||B.standard||B.veteran||B.event)return;
 if(B.kind==='wild'){
  // The two ancient wildlings use the wild encounter screen.
  const id=opponent().id;
  if(id!==49&&id!==50&&!secretId(id))return storyWild;
 }else if(['guard','road','trailCaptain','extra','trial','warden','nix','tavi','jun','linn'].includes(B.kind)||
          (B.kind==='rail'&&!S.flags.lastRun))return storyTrainer
}
function startTactics(){
 B=S.battle;
 // Missing HP stays comparable when an XP gain changes a partner's max HP.
 if(storyBalance()?.recovery)B.entryMissing=party().map(m=>maxhp(m)-m.hp);
 if(B.kind==='road'){B.routeId=chapterState().challenger;B.coach=trainerData(B.routeId).actor}
 prepareRival(); coachRivals();if(B.starTide)tuneStarTide();
 if(S.veteran&&(!wild()||legendFight())){
 B.veteran=true;
 for(let enemy of B.foes){enemy.veteran=true;enemy.hp=maxhp(enemy)}
 }
 if((B.event||B.kind==='gym'||B.kind==='choir'||B.kind==='rail'&&S.flags.lastRun)&&S.i>0){
 const anchor=B.foes.at(-1);anchor.ace=true;anchor.hp=maxhp(anchor)
 }
 if(legendFight()){const m=opponent();m.boss=true;m.hp=maxhp(m)}
 if(B.kind==='deep'){
 let m=opponent();m.boss=true;m.hp=maxhp(m);B.barrier=true
 }
 B.h=S.charm===1?1:0;B.us.fresh=true;nextFoe();
 if(B.kind!=='echo'&&gauntlet()&&chapterState().choice===0)B.us.def=1;
 if(B.kind!=='echo'&&gauntlet()&&chapterState().choice===1)B.h++;
 if(B.kind==='watch'){
  if(S.watch?.share)B.us.atk=1;else B.h=Math.min(4,B.h+1);
  const last=B.foes.at(-1);last.ace=true;last.hp=maxhp(last);
  if(S.i===7){last.nick='Wick';last.glow=true}
 }
 if(ally().redKnot||ally().starTide)B.h=Math.min(4,B.h+1);
 if(B.kind==='choir'&&S.choir===3&&!B.veteran&&S.flags.miraRehearsals>=2){
  B.h=4;B.log='The dock crew cheer. Your charge is full!';tone(460,.07)
 }
 if(B.kind==='choir'&&S.choir===3&&S.flags.coda)for(let f of B.foes){f.lv=peerLevel();f.hp=maxhp(f)}
 portFight();keyFight();coalFight();forestBattle();familySupport();predict();
 if(learningFight())B.log=keeperPrompt()
}
// The trail match teaches one action. In the hall the same action
// takes down the keeper’s resistance for the rest of that battle.
// Preview and combat must test the same pre-hit state.
const keeperLessons=[
 ['Guard a heavy hit or switch into a gust.', 'Guard or turn gust'],
 ['Use a strong matchup or change your move’s type.', 'Change attack type'],
 ['Hit with full charge or Guard a foe below half HP.', 'Land a charged hit'],
 ['Use two different moves in a row.', 'Change moves'],
 ['Guard a heavy hit before it drains your charge.', 'Guard a heavy hit'],
 ['Slow a rival or switch to a healthy partner.', 'Slow or switch'],
 ['Use a quick move or build up with a support move.', 'Quick or support'],
 ['Clear a boost or land a charged hit.', 'Clear or charge']
];
function learningFight(){return B.kind==='guard'||B.kind==='gym'}
function keeperLabel(){
 return keeperDuel()?keeperHint():fieldLabel()
}
function keeperPrompt(){
 if(!learningFight()||B.lessonDone)return '';
 return (B.kind==='guard'?'Practice · ':'Break defence · ')+keeperInstruction()
}
function answersKeeper(action,m,powered){
 return (B.kind==='guard'?!B.lessonDone:keeperDuel()&&!B.them.countered)&&keeperAnswer(action,m,powered)
}
function answerKeeper(action,m,powered){
 if(!answersKeeper(action,m,powered))return;
 if(keeperDuel())resolveKeeperCounter();
 if(!learningFight()||B.lessonDone)return;
 B.lessonDone=true;
 const practice=B.kind==='guard';
 if(practice)B.h=Math.min(4,B.h+1);
 popup(practice?'Good timing!':'Defence down!',practice,'#abeeda');
 tone(560,.07)
}
function tacticsMenu(){
 if(busy||!B)return;
 const ability=legendFight()?'<p>'+legendById(opponent().id).power+' Guard a heavy attack to unlock Befriend at any HP. At half HP, you can also use an item.</p>':gauntlet()?'<p><b>'+fields[fieldId()]+'</b> • '+arenaText(fieldId())+keeperPlan()+'</p>':'';
 const lesson=keeperPrompt();
 modal('Battle plan',`<div class="stack">
 ${lesson?'<p><b>'+lesson+'</b> '+(B.kind==='gym'?'Until then, the keeper’s team takes 35% less damage.':'Earn +1 charge for practising. The keeper will test you on this.')+'</p>':''}
 ${B.kind==='trailCaptain'?trailCircuit.objective():''}
 ${windPlan()}${scout()}${switchPlan()}
 ${B.barrier?'<p>Break the shield by guarding a heavy hit or landing a charged attack.</p>':''}
 ${B.kind==='undertow'?btn('Tavi’s tide valve','valvePanel()','sea small'):''}${ability}${B.squall?btn('Change the weather','eraDesk()','sea small'):''}${B.boiler?steamRules():''}${B.current?waveRule():''}${B.shower?'<p>Rain strengthens both teams’ Tide attacks by 12%.</p>':''}${B.veteran?'<p><b>Veteran</b> • Rivals have 28% more HP and hit 22% harder.</p>':''}
 ${mateNotice()}
 ${S.charm!==''&&charms[S.charm]?'<p class="sub">'+charms[S.charm].join(' • ')+'</p>':''}
 ${btn('Charge · '+B.h+'/4','harmonyMenu()','sea')}
 ${legendFight()?btn('Leave battle',"turn('run')",'small'):''}
 ${btn('Back','closeUI()','small')}</div>`)
}
function harmonyMenu(){
 if(!B||busy||!ally().hp)return;
 const heal=rallyCost(),swap=relayCost(),power=bursts[affinity[ally().id]];
 const canSwap=party().some(m=>m!==ally()&&m.hp);
 modal('Charge · '+B.h+'/4','<div class="stack spendNotes">'+
  '<p>'+(S.hold?'Hold is on. Ordinary attacks keep your charge.':'At full charge, your next attack spends 4 charge for 65% more damage.')+'</p>'+
  btn(S.hold?'Use charge on hits':'Hold charge','toggleNotes(false);harmonyMenu()','small')+
  finaleLink()+
  btn('Heal · '+heal+' charge',"turn('rally')",'sea',B.h<heal)+
  '<small>Restore 45% HP and clear burn, slow and daze before your rival moves.</small>'+
  (canSwap?btn('Switch · '+swap+' charge','relayUI()','sea',B.h<swap)+'<small>Keep your boosts and take your turn with another partner.</small>':'')+
  (isGrown(ally().id)&&!B.burstUsed?btn(power[0]+' · 2 charge','useBurst()','sea',B.h<2)+'<small>'+power[1]+' Free action, once per team.</small>'+
   (canWake(ally())?btn('Awaken · 4 charge','wakeStarter()','sea',B.h<4)+'<small>For three turns deal 35% more damage and take 20% less. Replaces '+power[0]+'.</small>':''):'')+
  btn('Battle plan','tacticsMenu()','small')+'</div>')
}
function relayCost(){return S.charm===6?1:2}
function relayUI(){
 modal('Switch · Keep boosts','<div class="teamRows">'+party().map((m,i)=>teamRow(m,i,"turn('relay',"+i+")",!m.hp||i===B.ally)).join('')+'</div>',harmonyMenu,true)
}
function extraCommand(action,idx){
 if(action==='relay'){
 let old=B.us;B.h-=relayCost();swapTo(idx);B.us.def=Math.min(2,B.us.def+Math.max(0,old.def));B.us.atk=old.atk;B.us.fresh=true;
 busy=false;updateBattle();save();return true
 }
 if(action==='guard'){
 B.guarding=true;let actor=$('friend').querySelector('.actor');if(actor?.classList){actor.classList.toggle('braced',true);setTimeout(()=>actor.classList.toggle('braced',false),quick?440:1280)}B.restUntil=B.turn+2;B.h=Math.min(4,B.h+(heavyTurn()||S.charm===4?2:1));
 tell(name(ally())+' braced for impact!');tone(165,.073);
 }
 if(action==='rally'){
 B.h-=rallyCost();once('trust');B.us.burn=0;B.us.stun=false;B.us.slow=false;
 let m=ally(),g=Math.min(maxhp(m)-m.hp,Math.ceil(maxhp(m)*.45));m.hp+=g;popup('+'+g,true,'#87ffca');tell(name(m)+' rallied!');tone(450,.068)
 }
 return false
}
function tacticalDamage(own,dmg,powered,m,preview=false){
 let target=own?opponent():ally();
 if(own&&B.kind==='gym'&&!B.lessonDone&&!answersKeeper('move',m,powered))dmg*=.65;
 dmg=arenaHit(own,dmg,powered,m,preview);
 if(own){
 if(S.charm===2&&ally().hp<maxhp(ally())/2)dmg*=1.2;
 if(!preview&&powered&&S.charm===3)ally().hp=Math.min(maxhp(ally()),ally().hp+Math.ceil(maxhp(ally())*.06));
 if(powered&&B.barrier&&!preview){B.barrier=false;B.shattered=true}
 if(B.barrier&&!powered)dmg*=.46;
 }else{
 if(B.veteran)dmg*=1.22;
 if(B.kind==='gym'||B.kind==='returnHall')dmg*=1+(opponent().trained||0)*.62;
 if(heavyTurn())dmg*=1.65;
 if(B.us.fresh&&S.charm===0)dmg*=.7;if(!preview)B.us.fresh=false;
 if(B.guarding&&!preview){
 dmg*=.2;answerKeeper('guard');
 if(heavyTurn()){
 if(!B.them.staggered||B.barrier){B.them.stun=true;B.them.staggered=true;B.shattered=true}B.barrier=false;
 popup('Perfect!',true,'#85fffa');tone(130,.11,.025,'sawtooth')
 }
 }
 }
 if(isAscended(ally()))dmg*=own?1.35:.8;
 if(B.standard&&!own)dmg*=1.1;
 if(inSquall())dmg*=1.35;
 if(B.boiler)dmg=steamHit(own,dmg,m,preview);
 if(B.current&&m.t===waveType())dmg*=1.3;
 if(!own&&B.kind==='undertow'&&opponent().id===122&&m.t===5&&waveType()===3)dmg*=1.25;
 if(B.shower&&m.t===3)dmg*=1.12;
 if(!own&&B.them.reversed===B.turn)return 0;
 dmg=techniqueDamage(own,dmg,m,preview);
 // Forecasts and real hits share this path. Apply before lethal-hit gear.
 const balance=storyBalance();
 if(balance&&m.fx!=='mercy')dmg*=own?balance.dealt:balance.taken;
 dmg=partnersHit(own,dmg,m,preview);
 const threshold=own&&legendFight()&&target.id>=276&&!B.descent?1:0;
 return Math.min((preview&&!own&&forecastOpen?Infinity:target.hp)-Math.max(threshold,m.fx==='mercy'?1:0),Math.max(1,Math.round(dmg)))
}

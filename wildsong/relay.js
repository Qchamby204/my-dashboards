'use strict';

// A Cup leg is one continuous match. Only this object holds the six
// fighters. Even a team with the same species as a saved party is separate.
function cupBattle({team,rivals,i,round,back,finish}={}){
 const valid=ids=>Array.isArray(ids)&&ids.length===3&&new Set(ids).size===3&&
  Array.from(ids).every(n=>Number.isInteger(n)&&n>=1&&n<=speciesTotal);
 if(!valid(team)||!valid(rivals)||!Number.isInteger(i)||i<0||i>=islandTrials.length||
    ![1,2,3].includes(round)||typeof back!=='function'||typeof finish!=='function')return;
 const relay=relayState(team,rivals,i,round);
 islandTour(i,{id:relay.id,foe:relay.foe,relay,back,finish})
}
function relayState(team,rivals,i,leg){
 const max=[108,126,144][leg-1];
 const cup={leg,team:[...team],rivals:[...rivals],hp:[120,120,120],forms:[false,false,false],
  active:0,opponent:0,beat:0,swapped:false};
 return {...exhibitionState(i,team[0],rivals[0]),max,hp:120,rival:max,cup}
}
// The rival keeps its place in its pattern even when it knocks out the
// active fighter. Switching cannot reroll an incoming attack.
// Each opponent favours its own rhythm. Nyxara and Umbrelune keep
// theirs when you meet them again in the other Cup.
const relayPatterns={
 278:'qqhwqh',279:'qwqhqh',277:'qhqqwh',280:'qhqhwq',281:'wqhqqh',282:'hqqwhq',
 276:'qhqqhw',49:'hqqqwh',50:'qqhqhq',52:'qhwqqh',51:'wqqhqh',54:'qhhqwq',
 53:'qqhqwq',132:'hqqhwq',141:'qwqqhh',123:'qqqhwh'
};
function relayIntent(s,id=s.id){
 const {leg,beat}=s.cup,cycle=relayPatterns[s.foe]||'qqhwqh';
 const move=cycle[beat%cycle.length],heavy=move==='h',ward=move==='w';
 const damage=ward?0:heavy?36+6*leg+exhibitionBonus(s.foe,id):12+4*leg;
 return {heavy,ward,damage,heal:ward?6+2*leg:0}
}
function relayCanSwitch(s){
 return !s.lock&&!s.cup.swapped&&s.cup.hp.some((hp,k)=>hp&&k!==s.cup.active)
}
// The panel displays live HP during a hit. Transfer it back to the bench
// only at the turn boundary, after wards and counters have resolved.
function relayAdvance(s){
 const c=s.cup;
 c.swapped=false;c.beat++;
 c.hp[c.active]=s.hp;c.forms[c.active]=!!s.usRaised;
 if(s.hp&&s.rival)return;
 const remaining=c.hp.filter(Boolean).length,kos=c.opponent+Number(!s.rival);
 if(!remaining||kos===3){
  return {won:kos===3,turns:s.round,remaining,hp:[...c.hp],kos}
 }
 if(!s.rival){
  c.opponent++;c.beat=0;
  s.foe=c.rivals[c.opponent];s.rival=s.max;s.themRaised=false
 }
 // Always let the player choose a replacement. If the current fighter is
 // the last one standing, keep the battle moving when a new rival enters.
 return remaining===1&&s.hp?'continue':'choose'
}
function relayTake(s,k){
 const c=s.cup;
 if(!Number.isInteger(k)||!c.hp[k]||c.swapped)return false;
 c.swapped=k!==c.active;
 c.active=k;s.id=c.team[k];s.hp=c.hp[k];s.usRaised=c.forms[k];
 return true
}
function relayForm(id,raised){
 return raised?(mythicArt(id)?'Crowned':'Awakened'):types[affinity[id]]
}
function relayLabel(s,own){
 const c=s.cup,n=own?c.hp.filter(Boolean).length:3-c.opponent;
 const id=own?s.id:s.foe,form=relayForm(id,own?s.usRaised:s.themRaised);
 return (own?'You':'Rival')+' · '+form+' · '+n+'/3'
}
function relayHUD(s){
 const c=s.cup,btn=$('relaySwap');
 $('trialRound').textContent='Match '+c.leg+' · Turn '+(s.round+1);
 $('trialEnergy').setAttribute('aria-label',s.sparks+' of 3 team sparks');
 for(const own of [true,false]){
  $('trialTag'+(own?'Us':'Them')).textContent=relayLabel(s,own)
 }
 const reserve=c.team.map((id,k)=>k!==c.active&&c.hp[k]?id:0).filter(Boolean);
 btn.innerHTML=reserve.length?'<span>'+reserve.map(id=>'<img alt="" src="'+wildlingThumb(id)+'">').join('')+'</span>Switch':'No reserves';
 btn.disabled=!relayCanSwitch(s);
 btn.setAttribute('aria-label',reserve.length?'Switch to '+reserve.map(id=>names[id]).join(' or '):'No reserves');
 const adv=exhibitionBonus(s.id,s.foe);
 if(s.sparks>=2&&adv){
  const hint=$('trialHint2');
  hint.textContent=trialOutcome(s,2).dealt+' dmg '+(adv>0?'↑':'↓');
  hint.setAttribute('aria-label',trialOutcome(s,2).dealt+' damage, '+(adv>0?'type advantage':'resisted'))
 }else $('trialHint2').setAttribute('aria-label',$('trialHint2').textContent)
}
// A separate view reuses the island focus trap. The battle cannot receive
// a background click or run a turn while a replacement is being selected.
function relayChoice(s,{put,menu,leave,begin,portrait}){
 const c=s.cup,forced=!s.hp,fresh=c.opponent>0&&c.beat===0;
 const cancel=forced?leave:()=>begin(s.id);
 const hint=forced?names[s.id]+' is out. Choose a replacement.':
  fresh?names[c.rivals[c.opponent-1]]+' is out. Stay or switch.':'Switch before your move';
 const cards=c.team.map((id,k)=>{
  const hp=c.hp[k],active=k===c.active,ready=s.sparks>=2;
  const bonus=exhibitionBonus(id,s.foe);
  const dmg=48+(s.sparks===3?18:0)+bonus;
  const intent=relayIntent(s,id);
  const incoming=intent.ward?'Ward':(intent.heavy?'Heavy ':'Quick ')+intent.damage;
  return `<button id="relayPick${k}" class="relayPick" style="--gem:${accents[affinity[id]]}" ${hp?'':'disabled'}>
   <span class="relayPickType">${relayForm(id,c.forms[k])}</span>
   ${portrait(id,c.forms[k])}<b>${names[id]}</b>
   <span class="relayHP"><i style="width:${hp/1.2}%"></i></span><span>${hp} / 120 HP</span>
   ${hp?`<span class="relayPower ${bonus>0?'edge':bonus<0?'weak':''}">${ready?'Signature':'At 2 sparks'} ${dmg}${bonus>0?' ↑':bonus<0?' ↓':''}</span>
   <span class="relayIncoming">${incoming}</span>`:'<span class="relayFainted">Knocked out</span>'}
   <span class="relayTake">${!hp?'Out':active?'Stay':'Send in'}</span>
   </button>`
 }).join('');
 const first=c.hp.findIndex((hp,k)=>hp&&k!==c.active);
 put('relay',`<div class="isleView" style="background-image:url(${islandArena(s.i)})"></div>
  <div class="trialCentre relayCentre"><article class="islePanel relayPanel">
   <header>${menu(forced?'Leave Cup battle':'Keep current wildling')}<span class="isleCode">Crown Cup · ${s.sparks}/3 sparks</span></header>
   <h2>${hint}</h2>
   <div class="relayNext"><img src="${wildlingThumb(s.foe)}" alt="">
    <span>${fresh?'Next rival':'Rival'} <b>${names[s.foe]}</b> · ${types[affinity[s.foe]]} · ${s.rival} HP</span>
   </div>
   <div class="trialPicks relayPicks">${cards}</div>
   <small>Switching keeps your turn and team sparks. Compare signature damage and the incoming hit.</small>
  </article></div>`,cancel,'relayPick'+first);
 const root=$('isleRoot');
 for(let k=0;k<3;k++)$('relayPick'+k).onclick=()=>{
  if(!root.isConnected||!relayTake(s,k))return;
  if(c.swapped)battleSfx.settle();
  begin(s.id)
 }
}

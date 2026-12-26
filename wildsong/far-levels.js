'use strict';
// Growing past sixty. The cap itself lives in data.js (levelGates). This file
// holds what a crew earns on the way up: a crossing move at 66, a sharper
// signature at 70, a calling at 74 and the finished crossing at 80.
const farMoves=['','Long summer|94|drain','Signal fire|98|burn','Homeward tide|92|mend','Lee wind|90|duet','Landfall|96|stun','Ballast|92|guard','Winter road|94|slow','Dark water|94|hex','Lamp answer|96|purge'];
farMoves.forEach((row,t)=>{if(row){const [name,p,fx]=row.split('|');skill('w'+t,name,t,+p,5,fx)}});
const isFarMove=k=>/^w[1-9]$/.test(k);
const farMarks=[
 [64,'Weathered','The first burn, slow or daze in each battle washes off.','drop'],
 [66,'Crossing move','A new move, chosen by your wildling’s element.','star'],
 [70,'Signature rings','Its own signature move hits 15% harder.','bell'],
 [74,'A calling','Pick Pilot, Breakwater or Stormrunner. Change it whenever you like.','crest'],
 [80,'Finished crossing','5% more HP, Attack, Defence and Speed.','sun']
];
const callings=[
 ['Pilot','Brings 1 extra Charge the first time it enters a battle.','map'],
 ['Breakwater','Takes 12% less damage.','stone'],
 ['Stormrunner','Deals 12% more damage.','wind']
];
const callingOf=m=>m?.lv>=74&&callings[m.calling]?m.calling:-1;
(()=>{
 const lessons=learn;
 learn=function(m){
  const list=lessons(m);
  if(m?.lv>=61||levelCap()>60)list.push(['w'+affinity[m.id],66]);
  return list
 };
 const plain=stats;
 stats=function(id,lv){
  const s=plain(id,lv);
  if(lv>=80)for(const k in s)s[k]=Math.round(s[k]*1.05);
  return s
 };

 // ---- saves ----
 // A stored wildling lists only moves every version knows. The new ones sit
 // beside them in "wide", which an older copy of the game carries untouched.
 const older=(k,list)=>['o','c','b','a','v'].map(c=>c+k[1]).find(v=>!list.includes(v));
 savePacker=(key,m)=>{
  if(!m||!Array.isArray(m.skills)||!m.skills.some(isFarMove))return m;
  const skills=m.skills.slice(),wide=[];
  skills.forEach((k,j)=>{if(isFarMove(k)){skills[j]=older(k,skills);wide.push([j,k,skills[j]])}});
  return {...m,skills,wide}
 };
 function open(m){
  if(!m||!Array.isArray(m.wide)||!Array.isArray(m.skills))return;
  for(const row of m.wide)if(Array.isArray(row)){
   // If the slot was changed in the meantime, that choice stands.
   const [j,k,stand]=row;
   if(Number.isInteger(j)&&j>=0&&j<4&&m.skills[j]===stand&&isFarMove(k)&&k==='w'+affinity[m.id]&&m.lv>=66&&!m.skills.includes(k))m.skills[j]=k
  }
  delete m.wide
 }
 const lift=upgrade;
 upgrade=function(d){
  if(!d)return lift(d);
  const crews=[d.team,d.reserve,d.battle?.foes,d.battle?.squad,...(Array.isArray(d.fleet)?d.fleet:[])];
  for(const crew of crews)if(Array.isArray(crew))crew.forEach(open);
  for(const m of [...(d.team||[]),...(d.reserve||[])])if(m.calling!==undefined&&!callings[m.calling])delete m.calling;
  return lift(d)
 };

 // ---- battle ----
 const technique=techniqueDamage;
 techniqueDamage=function(own,dmg,m,preview){
  dmg=technique(own,dmg,m,preview);
  const a=ally();
  if(!a||B.squad)return dmg;
  if(own){
   if(a.lv>=70&&m.key==='s'+a.id)dmg*=1.15;
   if(callingOf(a)===2)dmg*=1.12
  }else if(callingOf(a)===1)dmg*=.88;
  return dmg
 };
 function pilot(){
  if(!B||B.squad||callingOf(ally())!==0||!once('pilot'))return;
  if(B.h<4){B.h++;popup('Pilot · +1 Charge',true,'#ffe28a')}
 }
 const settle=onSwitch;
 onSwitch=function(i){settle(i);pilot()};
 const brief=startTactics;
 startTactics=function(){brief();pilot()};
 const strike=attack;
 attack=async function(own,k,closing){
  const s=B.us,was=own||B.squad||!(ally()?.lv>=64)?null:{burn:s.burn,slow:s.slow,stun:s.stun};
  await strike(own,k,closing);
  if(!was||!B||B.us!==s||!ally().hp)return;
  const fresh=['burn','slow','stun'].filter(f=>s[f]&&!was[f]);
  if(!fresh.length||!once('weathered'))return;
  for(const f of fresh)s[f]=was[f]||(f==='burn'?0:false);
  popup('Weathered',true,'#bff4ff');updateBattle()
 };

 // ---- the partner page ----
 const page=detail;
 detail=function(i){
  page(i);
  const m=S.team[i];
  if(levelCap()<=60&&m.lv<=60)return;
  const stack=over.querySelector?.('.modal .scroll .stack');if(!stack?.insertBefore)return;
  const next=farMarks.find(([l])=>m.lv<l),call=callings[callingOf(m)];
  const el=document.createElement('div');el.className='farMarks';
  el.innerHTML='<div class="farLadder" role="img" aria-label="Level '+m.lv+' of '+levelCap()+'"><i style="width:'+lim((m.lv-60)*5,0,100)+'%"></i>'+
   farMarks.map(([l,n])=>'<span class="'+(m.lv>=l?'lit':'')+'" style="left:'+(l-60)*5+'%" title="'+n+'">'+l+'</span>').join('')+'</div>'+
   '<small>'+(next?'Lv. '+next[0]+' · <b>'+next[1]+'</b> '+next[2]:'<b>Finished crossing.</b> There is nowhere further to grow. Yet.')+'</small>'+
   (m.lv>=74?btn(call?ico(call[2])+' '+call[0]+' · '+call[1]:ico('crest')+' Choose a calling','chooseCalling('+i+')','small '+(call?'sea':'primary')):'');
  const line=[...stack.children].find(e=>e.matches?.('.sub'));
  stack.insertBefore(el,line||null)
 }
})();
function chooseCalling(i){
 const m=S.team[i];
 if(B||mode!=='map'||!m||m.lv<74)return;
 modal('A calling for '+name(m),'<div class="stack"><div class="dialogue">'+img(m.id)+'<p>'+name(m)+' has been further than most ships. What does it want to be good at?</p></div>'+
  callings.map(([n,t,k],j)=>'<button class="row left" onclick="setCalling('+i+','+j+')"><b>'+ico(k)+' '+(m.calling===j?'✓ ':'')+n+'</b><small>'+t+'</small></button>').join('')+'</div>',()=>detail(i))
}
function setCalling(i,j){
 const m=S.team[i];
 if(B||mode!=='map'||!m||m.lv<74||!callings[j])return;
 m.calling=j;save();cry(m.id);detail(i);toast(name(m)+' · '+callings[j][0])
}

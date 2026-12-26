'use strict';
// Follow the individual through nicknames, sorting, evolution and save reloads.
// No selection is implied for older adventures or for a newly caught wildling.
function trainingPartner(){
 if(Number.isSafeInteger(S.trainee)&&S.trainee>0)
  return S.reserve.find(m=>m.heart?.id===S.trainee)
}
function trainingLink(){
 if(!S.reserve.length)return '';
 const m=trainingPartner();
 return btn(m?'Training · '+name(m)+' · Lv. '+m.lv:'Train a reserve partner','trainingRoster()','small sea')
}
function trainingRoster(){
 if(B||mode!=='map'||busy)return;
 const current=trainingPartner(),cap=lead().lv;
 const eligible=reserveMatches().filter(i=>{
  const m=S.reserve[i];
  return m!==current&&m.lv<cap
 });
 const rows=eligible.map(i=>teamRow(S.reserve[i],i,'chooseTrainee('+i+')')).join('');
 const progress=current?(current.lv>=cap?'Caught up with your lead.':(100-current.xp)+' XP to level up.'):'';
 const leave=()=>reserveUI(true);
 modal('Reserve training','<div class="stack"><p>Choose one partner to earn bonus XP when you win a battle or make a catch. Your party keeps all its XP. Training pauses at your lead’s level (Lv. '+cap+').</p>'+
  (current?'<small>'+name(current)+' · Lv. '+current.lv+' · '+progress+'</small>'+
   (current.pending?.length?btn('Choose moves · '+current.pending.length,'reviewTraining()','small sea'):'')+
   btn('Stop training '+name(current),'chooseTrainee(null)','small'):'')+
  (current&&rows?'<b>Train someone else</b>':'')+
  (boxName.trim()||boxType?btn('Clear reserve filters','reserveUI();trainingRoster()','small'):'')+
  (rows?'<div class="teamRows">'+rows+'</div>':'<small>No other matching partners below Lv. '+cap+'.</small>')+
  btn('Back to reserve','reserveUI(true)','small')+'</div>',leave,true)
}
function chooseTrainee(i){
 if(B||mode!=='map'||busy||saveChangedElsewhere)return;
 if(i===null)delete S.trainee;
 else{
  if(!Number.isInteger(i)||!S.reserve[i]||S.reserve[i].lv>=lead().lv)return;
  S.trainee=heartOf(S.reserve[i]).id
 }
 save();reserveUI(true)
}
function reviewTraining(){
 const m=trainingPartner();
 if(!B&&mode==='map'&&!busy&&m)reviewUnlocks(trainingRoster,m)
}
// Resolve once at settlement, never on an intermediate KO. Scale down easy
// wins, and allow a partner far behind the opposition to catch up faster.
function reserveLesson(result){
 if(!['win','caught'].includes(result)||B.kind==='echo'||B.squad)return;
 const m=trainingPartner(),cap=Math.min(levelCap(),lead().lv);
 if(!m||m.lv>=cap)return;
 const rate=result==='caught'?20:wild()?25:40;
 const earned=B.foes.reduce((sum,e)=>sum+Math.round(rate*lim(1+(e.lv-m.lv)*.15,.1,2)/xpSpan(m.lv)),0);
 const gain=Math.min(earned,100*(cap-m.lv)-m.xp);
 if(gain<=0)return;
 const before=m.pending?.length||0;
 m.xp+=gain;
 while(m.xp>=100){
  m.xp-=100;
  growOne(m,B.rewards)
 }
 const text='<div class="bondUp">Reserve · '+name(m)+' +'+gain+' XP'+(m.lv===cap?' · Caught up with your lead':'')+'</div>';
 return {text,review:m.pending?.length>before?m:null}
}

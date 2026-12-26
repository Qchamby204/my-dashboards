'use strict';
// Match metadata lives on the saved battle, including which bracket round was entered.
const inPavilion=()=>onSounding()&&S.soundings.index===3&&!S.soundings.floor&&mode==='map'&&!B&&!busy;
const medalTotal=()=>areas.filter((_,i)=>S.soundings.medals&1<<i).length;
const cupRounds=['Quarterfinal','Semifinal','Final'];
const frontierHosts=[
 ['The naturalist',21,5,[166,29,41,47]],
 ['Tide runners',7,1,[44,9,21,43,48]],
 ['Night patrol',26,6,[215,33,211,49,47]],
 ['Glassguard',4,7,[48,218,45,267,50]],
 ['Fast friends',18,0,[11,13,136,35,46,45]],
 ['Kiln crew',10,2,[23,39,6,19,37,48]],
 ['The orchard',27,3,[3,31,15,42,27,33]],
 ['Switchyard',12,4,[46,35,13,25,45,49]]
];
function pavilion(){
 if(!inPavilion())return;
 const s=S.soundings;
 modal('Battle Pavilion',`<div class="stack">${surveyBanner(3,'The open season','Stillwater · Champion league')}
 <p>Pick a challenge. Your team rests before every match. Your record travels with you.</p>
 ${[['crest','Keeper rematches',medalTotal()+' of 8 seals · Lv. '+peerLevel(),'keeperList()'],['star','Battle Frontier','Streak '+s.streak+' · Best '+s.best+' · No bag',"matchCard('frontier')"],['team','Stillwater Cup',cupRounds[s.round]+' · '+s.cups+' titles',"matchCard('cup')"]].map(([icon,title,n,action])=>`<button class="northEntry" onclick="${action}">${ico(icon)}<span><b>${title}</b><small>${n}</small></span>${ico('arrow')}</button>`).join('')}
 ${btn('Explore Stillwater','closeUI()','small')}</div>`)
}
function keeperList(){
 if(!inPavilion())return;
 modal('Keeper rematches',`<div class="stack"><p>Win all eight seals to earn the Keeper purse. Fight in any order.</p><div class="grid">${areas.map((a,i)=>`<button class="northEntry" onclick="matchCard('returnHall',${i})"><img src="${crestArt(i)}" alt=""><span><b>${a.keeper}</b><small>${S.soundings.medals&1<<i?'Won ✓':a.crest}</small></span></button>`).join('')}</div>
 ${btn('Pavilion','pavilion()','small')}</div>`,pavilion)
}
function exhibition(event,i){
 const s=S.soundings;
 if(event==='frontier'){
  const [title,face,field,ids]=frontierHosts[s.streak%frontierHosts.length];
  return {event,title,face,field,ids,lv:Math.min(peerLevel(),peerLevel()-4+s.streak),label:'Battle Frontier · Match '+(s.streak+1),note:'No bag items. A loss ends the streak. Win a Prism crystal after every third match.'}
 }
 if(event==='returnHall'&&Number.isInteger(i)&&areas[i]){
  const encore=keeperEncore(i,peerLevel()),ace=encore.pop(),ids=[...new Set([...encore,...frontierHosts.find(a=>a[2]===i)[3]])].filter(n=>n!==ace).slice(0,5);
  ids.push(ace);
  return {event,field:i,face:i+8,ids,title:'Keeper '+areas[i].keeper,label:areas[i].crest+' seal',lv:peerLevel(),note:keeperAdvice(i)}
 }
 if(event==='cup'){
  const r=(s.round+s.cups)%3,ids=rivalRoster(r).ids.map(id=>{while(ev[id]&&ev[id]<=peerLevel())id++;return id});
  const last=rivalRecord(r).last;
  return {event,field:[0,3,6][r],r,ids,lv:peerLevel()-2+s.round,label:'Stillwater Cup · '+cupRounds[s.round],title:rivals[r].name,note:'“'+(last==='win'?rivals[r].lost:last==='loss'?rivals[r].won:rivals[r].opener)+'” '+rivals[r].plan}
 }
}
function matchCard(event,i=-1){
 if(!inPavilion())return;
 const a=exhibition(event,i),s=S.soundings;if(!a)return;
 const bracket=event==='cup'?`<div class="northDial">${cupRounds.map((t,j)=>`<span class="${j<=s.round?'right':''}">${j<s.round?'✓ ':''}${rivals[(j+s.cups)%3].name}</span>`).join('')}</div><small>Win all three matches to take the cup. A loss sends you back to the quarterfinal.</small>`:'';
 modal(a.label,`<div class="stack">${bracket}<div class="dialogue">${a.r!=null?rivalImage(a.r):person(a.face)}<p><b>${a.title}</b><br>${a.note}</p></div>
 <div class="rivalTeam">${a.ids.map(id=>img(id,'',names[id])).join('')}</div>
 <small>${arenaText(a.field)}</small>${btn('Battle · Lv. '+a.lv,`startExhibition('${event}',${i})`,'primary')}
 ${btn('Pavilion','pavilion()','small')}</div>`,pavilion)
}
function startExhibition(event,i){
 if(!inPavilion())return;
 const a=exhibition(event,i);if(!a)return;
 closeUI();healAll();
 startBattle(a.r!=null?rivals[a.r].kind:event,a.ids,a.lv,a.title,false,null,{event:a.event,field:a.field,face:a.face})
}
function settleExhibition(result){
 const s=S.soundings,win=result==='win',event=B.event;
 if(event==='frontier'){
  if(!win){s.streak=0;return 'Your streak ends here. Your best run was '+s.best+'.'}
  s.best=Math.max(++s.streak,s.best);
  if(s.streak%3===0)S.items.prism++;
  return 'Frontier streak · '+s.streak+(s.streak%3===0?' · +1 Prism crystal':'')
 }
 if(event==='cup'){
  if(!win){s.round=0;return 'The cup run ends here. Enter again at the quarterfinal.'}
  if(++s.round<3)return cupRounds[s.round-1]+' won. '+rivals[(s.round+s.cups)%3].name+' waits in the '+cupRounds[s.round].toLowerCase()+'.';
  s.round=0;s.cups++;S.coins+=1800;S.items.prism+=4;
  return 'Stillwater Champion · Title '+s.cups+'! +1,800 coins and 4 Prism crystals. Next season opens with '+rivals[s.cups%3].name+'.'
 }
 if(!win||s.medals&1<<B.field)return 'Keeper seals · '+medalTotal()+'/8';
 s.medals|=1<<B.field;S.items.prism++;
 if(s.medals===255){S.coins+=3000;return 'All eight seals! +3,000 coins and a Prism crystal.'}
 return areas[B.field].crest+' seal · '+medalTotal()+'/8 · +1 Prism crystal'
}
function callStarTide(){
 if(!onSounding()||S.soundings.index!==3||S.soundings.floor!==2||notebook().pact||B)return;
 closeUI();startBattle('legend',[49],60,'Star tide',true,null,{starTide:true})
}
function tuneStarTide(){
 const m=opponent();
 m.glow=true;m.starTide=true;
 m.skills=['s49','v8','b3','chorus'];
 B.log='Star tide · Guard on turn three, then use Surge.'
}

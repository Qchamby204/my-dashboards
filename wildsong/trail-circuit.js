'use strict';
// The campaign uses the existing road win flags. Practice bouts only keep a
// session score, even if the active slot is suspended in a campaign battle.
const trailCircuit=(()=>{
 const portraits=["captains/0.webp?v=ebd6f1589469","captains/1.webp?v=21119b5d841d","captains/2.webp?v=a9eaaed40d50","captains/3.webp?v=0296e1c73fc7","captains/4.webp?v=cd93f2146377","captains/5.webp?v=61f443e238c5","captains/6.webp?v=13516d0335ae","captains/7.webp?v=73be90e99c6f"];
 const captains=[
  ['Taviya','Kite courier',7,[14,58],'I once outran a gale carrying a letter to that lighthouse. Let’s see if you can keep up.','The wind changed and you changed with it. That’s good flying.','Land two different attacks.','qhqqw'],
  ['Keanu','Reef diver',14,[19,20],'A wave always tells you when it’s about to break. Look at my partner’s feet.','You saw the wave coming before I did.','Land a strong type matchup.','qwhqh'],
  ['Torren','Glass smith',20,[39,23],'Hot glass gives you a moment to get the shape right. I’m giving you the same chance.','You waited for just the right heat.','Land a charged attack.','hqwqh'],
  ['Ivara','Canopy guide',26,[25,15,31],'The roots remember every footstep. Take the same path twice and they’ll catch you.','Three paths through the grove, and you found a fourth.','Use three different moves.','qwqhq'],
  ['Reika','Storm runner',32,[37,13,46],'Count the gap between the flash and the thunder. Now try it while we run.','Good timing. The whole ridge heard that one.','Guard a heavy hit.','hhqwq'],
  ['Osric','Ice navigator',38,[21,27,29],'I cross this glacier in pairs. When one of us loses footing, the other takes the lead.','You could lead a crossing tomorrow.','Land attacks with two partners.','qhwqq'],
  ['Sylvan','Night watch',44,[41,17,33],'Out here the shadows move first. Save your best trick until you see the real thing.','You saw right through the mist.','Land two different attack types.','whqqh'],
  ['Zahra','Sunspire marshal',50,[44,45,42],'The whole valley can see this terrace. Give them a finish they’ll talk about all winter.','Listen to that crowd. They’ll be cheering long after sunset.','Knock out a rival with a charged attack.','hqqhwq']
 ].map(([name,role,level,ids,line,reply,goal,pattern],i)=>({name,role,level,ids,line,reply,goal,pattern,actor:84+i}));
 const data=(i=S.i)=>captains[i],portrait=i=>portraits[i];
 const cleared=(i=S.i)=>!!S?.flags&&has('trailCaptain',i);
 const mastered=(i=S.i)=>!!S?.flags&&has('trailMaster-',i);
 const unlocked=(i=S.i)=>!!S?.flags&&(cleared(i)||roadPatrol.count(i)>=3);
 const count=()=>captains.filter((_,i)=>cleared(i)).length;
 const practiceWins=new Set();
 const gem=i=>'<img class="tcGem" alt="" src="enamel/'+areas[i].t+'.webp">';
 const face=i=>'<img class="tcFace" alt="'+data(i).name+'" src="'+portrait(i)+'">';
 const summary=i=>cleared(i)?mastered(i)?'Gold pennant':'Pennant earned':unlocked(i)?'Challenge ready':roadPatrol.count(i)+'/3 route wins';
 const link=()=>btn(ico('crest')+' Trail captain · '+summary(S.i),'trailCircuit.journal()','small sea');
 const ready=()=>!!S&&mode==='map'&&onMainland()&&!B&&!S.battle&&!busy&&!reel&&!S.intro&&
  !S.chapter?.[S.i]?.pendingPatrol&&!(S.i===1&&S.coral?.dive?.active)&&!(S.i===2&&S.cinder?.run)&&!(S.i===3&&S.fern?.aloft)&&S.team.some(m=>m.hp>0);
 function hero(i){
  const d=data(i);
  return '<div class="tcHero">'+face(i)+'<div class="tcName"><span>'+gem(i)+areas[i].n+'</span><h3>'+d.name+'</h3><b>'+d.role+'</b></div></div>'
 }
 function squad(i){
  const d=data(i);
  return '<div class="tcTeam">'+d.ids.map((id,j)=>'<div><img alt="" src="'+wildlingThumb(id)+'"><span>'+names[id]+'<small>'+types[affinity[id]]+' · Lv. '+(d.level-Number(j<d.ids.length-1))+'</small></span></div>').join('')+'</div>'
 }
 function progress(i){
  const d=data(i);
  return '<div class="tcNotes"><b>'+summary(i)+'</b><span>'+(mastered(i)?'Gold objective complete':('Gold objective · '+d.goal))+'</span></div>'
 }
 // One route search covers all nearby posts. A closed crossing never attracts
 // a navigation button and choosing a trainer still uses normal map movement.
 function posts(){
  const field=expeditionMap.search(W,H,S.x,S.y,passable,terrain,false);
  return landmarks.filter(p=>p.roadWatch&&!has('trainer'+p.trainer+'-')).map(p=>{
   const path=field.plan(p.x,p.y,true);
   return path?{p,steps:path.steps.length}:null
  }).filter(Boolean).sort((a,b)=>a.steps-b.steps||a.p.trainer-b.p.trainer)
 }
 function board(){
  if(!S||mode!=='map'||B||busy||!onMainland()&&!isPassage())return;
  const i=S.i,d=data(i),open=unlocked(i),gold=mastered(i),nearby=posts().slice(0,3);
  const action=open?(isPassage()?'<p>Meet '+d.name+' back on the coast.</p>':ready()?btn((cleared(i)?'Rematch ':'Challenge ')+d.name,'trailCircuit.challenge()','primary wide'):'<p>Finish your current activity to face the captain.</p>'):'<p>Beat three different route trainers on '+areas[i].n+' to earn a match. Rematches don’t count.</p>';
  const routes=nearby.length?'<div class="tcPosts"><b>Nearest unbeaten trainers</b>'+nearby.map(({p,steps})=>{
   const t=roadPatrol.data(p.trainer);
   return '<button onclick="go(\''+p.id+'\')"><img alt="" src="'+wildlingThumb(t.ids[0])+'"><span>'+p.label+'<small>Lv. '+t.level+' · '+(steps?'At least '+steps+' step'+(steps===1?'':'s'):'Within reach')+'</small></span>'+ico('arrow')+'</button>'
  }).join('')+'</div>':'';
  const collection='<div class="tcCollection"><b>Pennants · '+count()+'/8</b><div class="tcFlagRow">'+captains.map((_,j)=>'<span class="'+(mastered(j)?'goldWin':cleared(j)?'won':'')+'" title="'+areas[j].n+' · '+summary(j)+'" aria-label="'+areas[j].n+' · '+summary(j)+'">'+gem(j)+'</span>').join('')+'</div></div>';
  modal('Trail captains','<div class="tcBoard"><div>'+hero(i)+'</div><div class="tcInfo">'+progress(i)+squad(i)+action+
   (gold?'':'<small>'+(cleared(i)?'':'First win earns 2 Prism crystals. ')+'Win with the gold objective for a gold pennant and 1 Moon nectar.</small>')+
   '<details><summary>Field rules</summary><p>'+arenaText(i)+'</p></details></div>'+collection+routes+
   btn('All route trainers · '+roadPatrol.count()+'/'+roadPatrol.COUNT,'roadPatrol.journal()','small sea wide')+'</div>',journalBack,true)
 }
 function journalBack(){if(isPassage())windJournal();else journal()}
 function challenge(){
  if(!ready()||!unlocked())return false;
  const owner=S,i=S.i,d=data(i);
  let fight=false;
  reelStart(areas[i].n+' / Trail captain',portrait(i),[
   [d.name,d.line,{choices:[['Start battle',()=>{fight=true}],['Back',()=>{}]]}]
  ],()=>{
   if(S!==owner||S.i!==i||!ready()||!unlocked(i))return;
   if(!fight)return board();
   startBattle('trailCaptain',d.ids,d.level,d.name,false,null,{coach:d.actor})
  },{exit:board});
  $('scriptStage').dataset.captain='true';
  return true
 }
 function objective(){
  if(B?.kind!=='trailCaptain')return '';
  return '<p><b>'+data().name+' · '+(mastered()?'Gold pennant earned':B.goldGoal?'Objective met · Win to claim gold':'Gold objective')+'</b><br>'+data().goal+'</p>'
 }
 // Only committed actions count, never forecasts or moves lost to a stun.
 function observe(own,m,powered,damage){
  if(B.kind!=='trailCaptain'||mastered()||B.goldGoal)return;
  const n=S.i,hit=own&&damage>0;
  const mark=(key,value,needed)=>{
   const seen=B[key]??=[];if(!seen.includes(value))seen.push(value);
   return seen.length>=needed
  };
  let met=false;
  if(n===0&&hit)met=mark('tcHits',m.key,2);
  if(n===1&&hit)met=strong(m.t,affinity[opponent().id])>1;
  if(n===2&&hit)met=!!powered;
  if(n===3&&own)met=mark('tcMoves',m.key,3);
  if(n===4&&!own&&damage>0)met=B.guarding&&heavyTurn();
  if(n===5&&hit)met=mark('tcPartners',B.ally,2);
  if(n===6&&hit)met=mark('tcTypes',m.t,2);
  if(n===7&&hit)met=!!powered&&opponent().hp<=0;
  if(met){B.goldGoal=true;popup('Goal met',true,'#ffdb88')}
 }
 function settle(first){
  const i=S.i,d=data(),gold=!!B.goldGoal&&!mastered(i);
  if(first)S.items.prism+=2;
  if(gold){flag('trailMaster-');S.items.brew++}
  const title=gold?'Gold pennant':first?areas[i].n+' pennant':'Rematch won';
  const note=(first?' +2 Prism crystals.':'')+(gold?' +1 Moon nectar.':'')+
    (first&&count()===8?' You’ve earned every trail pennant.':'');
  return {title,note,extra:'<div class="tcFinish">'+face(i)+'<span><b>'+d.name+'</b>“'+d.reply+'”</span></div>'}
 }
 // The standalone version has its own single-partner battles and forecasts.
 // Neither its decisions nor its win list can see or spend campaign resources.
 function intent(s){
  const pattern=data(s.i).pattern,k=pattern[s.round%pattern.length];
  const ward=k==='w',heavy=k==='h';
  return {ward,heavy,damage:ward?0:heavy?48+exhibitionBonus(s.foe,s.id):21,heal:ward?10:0}
 }
 function practice(i,id,back){
  if(mode!=='title'||!captains[i]||![3,6,9].includes(id))return;
  islandTour(i,{id,foe:data(i).ids[0],captain:true,back:()=>gallery(i,back),complete:s=>{
   if(!s.rival){practiceWins.add(i);battleSfx.rise()}
   gallery(i,back,{won:!s.rival,id,turns:s.round})
  }})
 }
 function gallery(i=0,back=closeUI,result=null){
  if(mode!=='title'||!Number.isInteger(i)||!captains[i])return;
  const d=data(i),foe=d.ids[0],lead=names[foe];
  const list=captains.map((a,j)=>'<button id="tcSelect'+j+'" aria-label="'+a.name+', '+areas[j].n+(practiceWins.has(j)?', beaten':'')+'" aria-pressed="'+(i===j)+'">'+face(j)+(practiceWins.has(j)?'<i>✓</i>':'')+'</button>').join('');
  const picks=[3,6,9].map(id=>'<button id="tcPick'+id+'" aria-label="Practise with '+names[id]+'"><img alt="" src="'+wildlingSrc(id)+'"><b>'+names[id]+'</b></button>').join('');
  const toast=result?'<p role="status" class="tcResult">'+(result.won?names[result.id]+' wins in '+result.turns+' rounds!':lead+' won. Guard heavy hits to counter.')+'</p>':'';
  const next=result?.won&&practiceWins.size<8?Array.from({length:8},(_,j)=>(i+j+1)%8).find(j=>!practiceWins.has(j)):null;
  modal('Trail captains','<div class="tcGallery">'+hero(i)+'<div class="tcBio"><div class="tcTaunt">“'+d.line+'”</div><div class="tcRival"><img src="'+wildlingSrc(foe)+'" alt=""><span><small>Practice opponent</small><b>'+lead+'</b><small>'+types[affinity[foe]]+' · '+moves['s'+foe].name+'</small></span></div>'+toast+
   '<b>Choose your partner</b><div class="tcPicks">'+picks+'</div><small>Practice wins · '+practiceWins.size+'/8 this session. Your save stays unchanged.</small>'+
   (next!==null?'<button class="btn primary" id="tcNext">Next captain · '+data(next).name+'</button>':'')+'</div><nav class="tcStrip" aria-label="Captains">'+list+'</nav></div>',back,true);
  captains.forEach((_,j)=>{$('tcSelect'+j).onclick=()=>{gallery(j,back);$('tcSelect'+j).focus?.({preventScroll:true})}});
  for(const id of [3,6,9])$('tcPick'+id).onclick=()=>practice(i,id,back);
  if(next!==null)$('tcNext').onclick=()=>gallery(next,back);
  const selected=$('tcSelect'+i),strip=selected.parentElement;
  if(strip&&strip.scrollWidth>strip.clientWidth)strip.scrollLeft=selected.offsetLeft-(strip.clientWidth-selected.offsetWidth)/2
 }
 return {data,portrait,cleared,mastered,unlocked,count,link,journal:board,challenge,objective,observe,settle,intent,gallery,posts}
})();

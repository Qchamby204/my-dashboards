'use strict';
// The choice belongs to this encounter. Never rearrange the traveller's party.
const routeReady=(()=>{
 function tip(m,foe){
  const keys=m.skills.filter(k=>moves[k]?.p&&useLeft(m,k)>0);
  const best=keys.map(k=>moves[k]).sort((a,b)=>strong(b.t,affinity[foe])-strong(a.t,affinity[foe])||b.p-a.p)[0];
  if(!best)return 'No damaging moves left';
  const factor=strong(best.t,affinity[foe]);
  return best.name+(factor>1?' · Strong hit':factor<1?' · Resisted':' · Neutral')
 }
 function show(r,pick){
  const {n,again}=pick,d=pick.advanced?routeRematch.data(n):roadPatrol.data(n);
  const leader=d.ids[0],members=S.team;
  const squad=d.ids.map((id,k)=>'<span><img src="'+wildlingThumb(id)+'" alt=""><span>'+names[id]+'<small>'+types[affinity[id]]+' · Lv. '+(d.level-Number(k<d.ids.length-1))+'</small></span></span>').join('');
  const choices=members.map((m,k)=>'<button id="rrSlot'+k+'" '+(!m.hp?'disabled':'')+' aria-pressed="'+(k===pick.slot)+'"><img alt="" src="'+wildlingThumb(m.id)+'"><span>'+safeText(name(m))+'<small>'+(m.hp?'Lv. '+m.lv+' · '+m.hp+'/'+maxhp(m)+' HP':'Knocked out')+'</small></span></button>').join('');
  const tiers=again?'<div class="rrModes"><button id="rrBase" aria-pressed="'+!pick.advanced+'">Standard</button><button id="rrElite" aria-pressed="'+pick.advanced+'">Advanced '+(routeRematch.won(n)?'✓':'')+'</button></div>':'';
  const headline=again?'Rematch':pick.spotted?'Spotted on the trail':'Route challenge';
  modal(headline,'<div class="rrPane"><section class="rrSide" style="--view:url(bg/'+(S.i+1)+'.webp)"><div class="rrPaint">'+versusArt(d.actor)+'<img class="rrAce" alt="" src="'+wildlingSrc(leader)+'"></div><div class="rrLabel"><small>'+areas[S.i].n+' · '+(pick.advanced?'Advanced':'Route trainer')+'</small><h3>'+d.title+'</h3></div></section><div class="rrDeck">'+tiers+
    '<div class="rrTeam">'+squad+'</div>'+(pick.advanced?'<small class="rrTip">'+d.line+'</small>':'')+'<div class="rrPrompt">Choose your lead</div><div class="rrSlots">'+choices+'</div><div id="rrHint" aria-live="polite"></div><button class="btn primary wide" id="rrFight"></button>'+
    (again?'<button id="rrLeave">Keep travelling</button>':'')+'</div></div>',again?exitReel:null,true);
  const valid=()=>r===reel&&mode==='map'&&S.team===members&&!busy;
  const select=k=>{
   if(!valid()||!members[k]?.hp)return;
   pick.slot=k;
   members.forEach((_,j)=>$('rrSlot'+j).setAttribute('aria-pressed',String(j===k)));
   $('rrHint').textContent='Against '+names[leader]+' · '+tip(members[k],leader);
   $('rrFight').textContent='Lead with '+name(members[k])
  };
  members.forEach((m,k)=>{$('rrSlot'+k).onclick=()=>select(k)});
  if(again){
   $('rrLeave').onclick=()=>{if(valid())exitReel()};
   for(const [id,advanced] of [['rrBase',false],['rrElite',true]])$(id).onclick=()=>{
    if(!valid()||advanced===pick.advanced)return;
    pick.advanced=advanced;show(r,pick);$(id).focus?.({preventScroll:true})
   }
  }
  select(pick.slot);
  $('rrFight').onclick=()=>{if(valid()&&members[pick.slot]?.hp)nextLine()};
  $('rrFight').focus?.({preventScroll:true})
 }
 function start(n,spotted,again,begin){
  const d=roadPatrol.data(n),owner=S,island=S.i;
  const pick={n,spotted,again,advanced:false,slot:S.team.indexOf(lead())};
  const intro=again?'You know my usual team. I’ve also been training a tougher squad. Which one do you want to face?':d.line;
  sceneOnTrail([[d.actor,intro,{by:d.title,mood:1,ok:'See matchup'}],[d.title,'',{routePrep:pick}]],()=>{
   if(owner!==S||S.i!==island||mode!=='map'||B||S.battle)return;
   const advanced=again&&pick.advanced&&has('trainer'+n+'-');
   begin(advanced?routeRematch.data(n):d,{openingSlot:pick.slot,advanced:!!advanced})
  },'Start battle',again)
 }
 return {start,show,tip}
})();

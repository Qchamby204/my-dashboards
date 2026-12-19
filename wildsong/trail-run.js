'use strict';
// Three single-partner bouts, a choice of two roads and a captain at the end.
// Runs live only on the title screen. An open campaign slot is never touched.
const trailRun=(()=>{
 const best=Array(8).fill(0),trio=[3,6,9];
 let current=null;
 function choice(run,hard){
  const {i,round,seed}=run;
  if(round===2){
   const d=trailCircuit.data(i);
   return {title:d.name,foe:d.ids[0],src:trailCircuit.portrait(i),stars:1,hp:120,captain:true,label:'Captain'}
  }
  const n=20+(seed*5+i*3+round*13+(hard?7:0))%26;
  const d=hard?routeRematch.data(n,i):roadPatrol.data(n,i);
  return {title:d.title,foe:d.ids[0],src:wildfrontVisual.personUrl(d.actor),stars:hard?2:1,hp:hard?90:150,captain:false,label:hard?'High road':'Low road'}
 }
 function open(i=0,leave=closeUI,seed=0){
  if(mode!=='title'||!Number.isInteger(i)||i<0||i>7)return;
  current={i,round:0,used:[],stars:0,leave,seed,hard:false,turns:0};
  board(current)
 }
 function intent(s){
  if(s.runCaptain)return trailCircuit.intent(s);
  const cycle=s.runHard?['hqwqh','qhqwh','whqhq','hqhqw'][s.i%4]:['qqhqw','qwhqq','qhqwq','qqwhq'][s.i%4];
  const k=cycle[(s.round+s.runRound)%cycle.length],ward=k==='w',heavy=k==='h';
  return {ward,heavy,damage:ward?0:heavy?48+exhibitionBonus(s.foe,s.id):21,heal:ward?10:0}
 }
 const stars=n=>'★'.repeat(n);
 const valid=r=>mode==='title'&&current===r;
 function card(r,hard){
  const t=choice(r,hard);
  return '<button class="trPath" id="trRoad'+Number(hard)+'" aria-pressed="'+(r.hard===hard)+'" style="--lane:url(bg/'+(r.i+1)+'.webp)">'+
   '<span class="trPict"><img class="trHost" src="'+t.src+'" alt=""><img class="trFoe" src="'+wildlingSrc(t.foe)+'" alt=""></span>'+
   '<span class="trRank">'+t.label+' <b>'+stars(t.stars)+'</b></span><span class="trBio"><b>'+t.title+'</b><small>'+names[t.foe]+' · '+types[affinity[t.foe]]+'</small></span></button>'
 }
 function board(r){
  if(!valid(r))return;
  const {round,i,used}=r,t=choice(r,r.hard),final=round===2;
  const slide=!round?'<button id="trPrev" aria-label="Previous island">‹</button>':'';
  const nav='<div class="trNav">'+slide+'<div><small>'+(used.length?'Match '+(round+1)+' of 3 · '+r.stars+(r.stars===1?' star':' stars'):'Island '+(i+1)+' of 8 · Best '+best[i]+'/5')+'</small><h3>'+areas[i].n+'</h3></div>'+(!round?'<button id="trNext" aria-label="Next island">›</button>':'')+'</div>';
  const trail='<div class="trTrack">'+['Coast','Pass','Captain'].map((v,k)=>'<span class="'+(k<round?'trWon':k===round?'trNow':'')+'">'+(k<round?'✓ ':'')+v+'</span>').join('')+'</div>';
  const lead=trio.map(id=>{
   const played=used.includes(id),adv=exhibitionBonus(id,t.foe);
   return '<button id="trPick'+id+'" '+(played?'disabled':'')+'><img src="'+wildlingSrc(id)+'" alt=""><b>'+names[id]+'</b><small>'+(played?'Finished':adv===0?'48 damage':adv>0?'54 damage':'42 damage')+'</small></button>'
  }).join('');
  const win=r.last?'<p class="trMessage" role="status">'+safeText(r.last)+'</p>':'';
  const leave=()=>{if(valid(r)){current=null;r.leave()}};
  modal('Trail Run','<div class="runPane">'+nav+trail+win+
    '<div class="trPaths '+(final?'trFinal':'')+'">'+card(r,false)+(final?'':card(r,true))+'</div>'+
    '<div class="trBrief"><b id="trSelected">'+t.label+' · Start with '+t.hp+' HP</b><small>'+(final?'Beat '+t.title+' to finish the run.':'Choose a road. The high road gives an extra star, but you start with less health.')+'</small></div>'+
    '<div class="trChoose">Pick a partner <small>Use each once</small></div><div class="trLeads">'+lead+'</div>'+
    '<small class="trFoot">Damage shown is for a two-spark signature. Your save stays unchanged.</small></div>',leave,true);
  if(!round){
   $('trPrev').onclick=()=>{if(valid(r))open((i+7)%8,r.leave,r.seed)};
   $('trNext').onclick=()=>{if(valid(r))open((i+1)%8,r.leave,r.seed)}
  }
  if(!final)for(const lane of [0,1])$('trRoad'+lane).onclick=()=>{
   if(!valid(r)||r.busy||r.hard===!!lane)return;
   r.hard=!!lane;const scroll=over.querySelector('.scroll')?.scrollTop||0;
   board(r);const body=over.querySelector('.scroll');if(body)body.scrollTop=scroll;
   $('trRoad'+lane).focus?.({preventScroll:true})
  };
  else $('trRoad0').disabled=true;
  for(const id of trio)$('trPick'+id).onclick=()=>start(r,id)
 }
 function start(r,id){
  if(!valid(r)||r.busy||r.round>2||!trio.includes(id)||r.used.includes(id))return;
  const t=choice(r,r.hard),token={};
  r.busy=token;
  const ready=()=>valid(r)&&r.busy===token;
  islandTour(r.i,{id,foe:t.foe,run:{runTitle:t.title,runCaptain:t.captain,runRound:r.round,runHard:r.hard,hp:t.hp},
   back:()=>{if(ready()){r.busy=null;board(r)}},
   complete:s=>{
    if(!ready())return;
    r.busy=null;
    if(s.rival){r.last='Try again. Guard heavy hits and use your signature to break a ward.';return board(r)}
    battleSfx.rise();r.turns+=s.round;r.stars+=t.stars;r.used.push(id);r.round++;r.hard=false;
    r.last=names[id]+' won in '+s.round+' rounds. +'+t.stars+(t.stars===1?' star':' stars');
    if(r.round===3)medal(r);else board(r)
   }})
 }
 function medal(r){
  const {i,stars:n}=r;best[i]=Math.max(best[i],n);
  modal('Trail Run complete','<div class="runPane trFinish" style="--lane:url(bg/'+(i+1)+'.webp)"><div class="trTrio">'+r.used.map(id=>'<img src="'+wildlingSrc(id)+'" alt="'+names[id]+'">').join('')+'</div>'+
    '<div class="trScore" aria-label="'+n+' of 5 stars">'+stars(n)+'☆'.repeat(5-n)+'</div><h3>'+areas[i].n+' · '+(n===5?'Perfect run':'Trail cleared')+'</h3>'+
    '<p>Three wins in '+r.turns+' rounds · '+best.filter(Boolean).length+' of 8 islands cleared this session</p>'+
    '<button class="btn primary wide" id="trContinue">Next island · '+areas[(i+1)%8].n+'</button><button id="trAgain">Run again with new opponents</button></div>',()=>{if(valid(r)){current=null;r.leave()}},true);
  $('trContinue').onclick=()=>{if(valid(r))open((i+1)%8,r.leave)};
  $('trAgain').onclick=()=>{if(valid(r))open(i,r.leave,r.seed+1)}
 }
 return {open,choice,intent}
})();

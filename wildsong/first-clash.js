'use strict';
// A short spar before picking a partner. Forecast, damage, recoil and controls
// are the same ones used by the Arena. There is no campaign battle or save.
function sparIntent(s){
 const pattern={1:'whqqh',4:'qhwqh',7:'wqhqh'}[s.id];
 const next=pattern[s.round%pattern.length],heavy=next==='h',ward=next==='w';
 return {heavy,ward,damage:ward?0:heavy?48+exhibitionBonus(s.foe,s.id):21,heal:ward?10:0}
}
function sparHint(s){
 const {heavy,ward,damage}=sparIntent(s);
 const finish=s.sparks>=2&&trialOutcome(s,2).enemy===0;
 const action=finish?2:heavy?1:s.sparks>=2?2:ward?1:0;
 const technique=moves['s'+s.id].name;
 $('trialTell').textContent=heavy?'Heavy hit · '+damage+' HP. '+(finish?'Finish with Signature.':'Guard to counter.'):
   ward?'Ward · '+(s.sparks>=2?'Signature breaks through.':'Guard for a spark.'):
   'Quick hit · 21 HP. '+(action===2?'Try '+technique+'!':'Strike for a spark.');
 $('trialTagThem').textContent='Mira · '+types[affinity[s.foe]];
 for(let k=0;k<3;k++)$('trialAction'+k).classList.toggle('sparGuide',k===action)
}
function firstClash(start=4,returnTo=null){
 const origin=document.activeElement,book=new Set();
 const beach={1:3,4:0,7:1};
 const tips={
  1:'Those shoots grew right under his feet. He’s picking leaves out of his feathers!',
  4:'That kick! Chirrup’s checking both his tail feathers.',
  7:'I told him to watch the tail. Now we’re both soaked.'
 };
 const leave=()=>{
  if(returnTo)return returnTo();
  closeUI();origin?.focus?.({preventScroll:true})
 };
 function spar(id){
  const back=()=>show(id);
  islandTour(beach[id],{id,foe:10,practice:true,back,complete:s=>{
   const won=s.rival===0;
   if(won){
    book.add(id);song(book.size===3?[392,494,587,784,988,1175]:[392,494,587,784])
   }
   show(won?starters.find(k=>!book.has(k))||id:id,{won,id,turns:s.round,used:s.usedSignature})
  }})
 }
 function show(preferred,result=null){
  focusOverlay(true);esc=leave;
  const finished=book.size===3,won=result?.won;
  const title=!result?'First Clash':!won?'One more round?':finished?'Three for three!':names[result.id]+' wins!';
  const words=!result?'“Chirrup thinks he can beat all three. Pick a partner and prove him wrong.”':
   !won?'“His wings dip just before a heavy hit. Guard then, and you’ll earn two sparks.”':
   finished?'“And that’s three! Look at him. He’s already flapping his way back for a rematch.”':
   !result.used?'“You beat him without using your signature? He’ll never see it coming next time.”':'“'+tips[result.id]+'”';
  const step=!result?'Start with two sparks. Tap Signature to use them.':
   names[result.id]+' · '+result.turns+' rounds · '+book.size+' of 3 wins';
  const cards=starters.map(id=>{
   const t=affinity[id],cleared=book.has(id);
   firstStrikes.warm(id);
   return `<button class="sparCard" id="spar${id}" style="--home:url(${islandArena(beach[id])});--glint:${accents[t]}" aria-label="Spar with ${names[id]}${cleared?', won':''}">
    <span class="sparPlace">${areas[beach[id]].n}</span>
    <span class="sparPet trialPortrait celHost" aria-hidden="true">
     <img class="trialStill" src="${wildlingSrc(id)}" alt="">${battlePresence.cels(id,false)}
    </span>
    <span class="sparName"><b>${names[id]}</b><span>${moves['s'+id].name}</span></span>
    <span class="sparGem">${cleared?ico('check'):'<img src="enamel/'+t+'.webp" alt="">'}</span>
   </button>`
  }).join('');
  over.innerHTML=`<section class="fill" id="sparCove" role="dialog" aria-label="First Clash" aria-modal="true">
   <div class="sparStage">
    <header><span>${ico('crest')} Mira’s challenge</span>
     <button id="sparClose" aria-label="Leave First Clash">${ico('close')}</button>
    </header>
    <div class="sparCoach">
     <div class="sparPair">${versusArt(4)}<img alt="" src="${wildlingSrc(10)}"></div>
     <div><h1>${title}</h1><p>${words}</p></div>
    </div>
    <div class="sparBody">
     <div class="sparLine">${step}</div>
     <div class="sparTrio">${cards}</div>
     <div class="sparLine sparNote">Practice only · Your adventure stays as it is.</div>
    </div>
   </div>
  </section>`;
  $('sparClose').onclick=leave;
  for(const id of starters)$('spar'+id).onclick=()=>spar(id);
  $('spar'+preferred).focus({preventScroll:true})
 }
 show(starters.includes(start)?start:4)
}

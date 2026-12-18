'use strict';

// Matchmaking is local to the title overlay. Reuse the gallery's roster and
// filters so the catalogue and the arena can never disagree about a species.
function arenaDesk(lead=276,returnTo=null){
 const origin=document.activeElement;
 let id=lead,foe=lead===282?276:282,i=7;
 function leave(){
  if(returnTo)returnTo();
  else{closeUI();origin?.focus?.({preventScroll:true})}
 }
 function pick(own){
  const focus=own?'matchLead':'matchFoe';
  wildlingGallery(false,0,{
   title:own?'Choose your wildling':'Choose a rival',
   cancel:()=>draw(focus),select:n=>{if(own)id=n;else foe=n;draw(focus)}
  })
 }
 function fighter(n,other,own){
  const t=affinity[n],bonus=exhibitionBonus(n,other);
  const status=bonus>0?'+6':bonus<0?'−6':'';
  return `<button id="${own?'matchLead':'matchFoe'}" class="matchPick" style="--light:${accents[t]};--tone:${cols[t]}" aria-label="Change ${own?'your wildling':'rival'}, ${names[n]}">
   <span class="matchSide">${own?'Your wildling':'Rival'}</span>
   <span class="matchCanvas"><span class="trialPortrait celHost" style="--phase:-${own?0:1140}ms">
    <img class="trialStill" alt="" src="${wildlingSrc(n)}">${battlePresence.cels(n,false)}
   </span></span>
   <span class="matchInfo"><strong>${names[n]}</strong>
    <span class="matchType"><img src="enamel/${t}.webp" alt="">${types[t]}</span>
    <span class="matchMove">${moves['s'+n].name}${status?' <b>'+status+'</b>':''}</span>
    <span class="matchChange">Change ${ico('arrow')}</span>
   </span>
  </button>`
 }
 function help(){
  const done=()=>draw('matchHelp');
  modal('How to battle',`<div class="stack matchNotes">
    <p>Choose any two wildlings. Each starts with 150 HP. Island choice changes the scenery. No levels, items or campaign progress carry over.</p>
    <p><b>Strike</b> to deal 21 damage and earn a spark. A ward blocks a normal strike.</p>
    <p><b>Guard</b> when you see a heavy hit. You block it, deal 12 damage in return and earn two sparks.</p>
    <p><b>Signature</b> attacks pierce wards. Spend two sparks for 48 damage or three for 66. A type advantage adds 6 damage and a resistance takes 6 away.</p>
    <p>The first signature transforms the 16 featured wildlings into their Crowned forms and the three final starters into their Awakened forms. The rival’s heavy hit counts as its signature.</p>
    <button class="btn primary" id="matchDone">Back to the arena</button></div>`,done);
  $('matchDone').onclick=done;$('matchDone').focus()
 }
 function changeVenue(step){
  i=(i+8+step)%8;
  $('matchGround').style.backgroundImage='url('+islandArena(i)+')';
  $('matchCrest').src=crestArt(i);
  $('matchPlace').textContent=areas[i].n
 }
 function switchPair(){
  [id,foe]=[foe,id];draw('matchSwap')
 }
 function draw(focus='matchPlay'){
  focusOverlay(true);esc=leave;
  const hint=hasCoilPose(id)?'Use a signature to change form.':hasCoilPose(foe)?'Your rival changes form on its first heavy hit.':'Strike or guard to earn sparks.';
  over.innerHTML=`<section id="matchDesk" class="fill" role="dialog" aria-modal="true" aria-label="Wildfront Arena">
   <div id="matchGround" aria-hidden="true" style="background-image:url(${islandArena(i)})"></div>
   <header class="matchTop">
    <button id="matchHelp" aria-label="How to battle">${ico('help')}</button>
    <div class="matchModes"><h1>Wildfront Arena</h1>
     <div class="matchExtras"><button id="matchShowdown">${ico('volt')} Showdown</button>
     <button id="matchCup"><img src="dawn/crown-cup.webp" alt=""> Crown Cup <b>3v3</b></button></div></div>
    <button id="matchClose" aria-label="${returnTo?'Return to wildling':'Return to title'}">${ico('close')}</button>
   </header>
   <div class="matchPair">
    ${fighter(id,foe,true)}
    <button id="matchSwap" aria-label="Swap sides" title="Swap sides"><span>VS</span>
     <svg aria-hidden="true" viewBox="0 0 32 20"><path d="M3 6h24l-5-5M29 14H5l5 5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/></svg></button>
    ${fighter(foe,id,false)}
   </div>
   <footer class="matchFoot">
    <nav aria-label="Choose an island" class="matchVenue">
     <button id="matchPrev" aria-label="Previous island">${ico('arrow')}</button>
     <img id="matchCrest" src="${crestArt(i)}" alt=""><span id="matchPlace" aria-live="polite">${areas[i].n}</span>
     <button id="matchNext" aria-label="Next island">${ico('arrow')}</button>
    </nav>
    <p>${hint}</p>
    <button id="matchPlay">${flare} Start battle ${flare}</button>
    <small>150 HP each · Campaign save unaffected</small>
   </footer>
  </section>`;
  $('matchClose').onclick=leave;$('matchHelp').onclick=help;
  $('matchLead').onclick=()=>pick(true);$('matchFoe').onclick=()=>pick(false);
  $('matchSwap').onclick=switchPair;
  $('matchPrev').onclick=()=>changeVenue(-1);$('matchNext').onclick=()=>changeVenue(1);
  $('matchShowdown').onclick=()=>openShowdown(()=>draw('matchShowdown'));
  $('matchCup').onclick=()=>crownCup.open(id,()=>draw('matchCup'));
  $('matchPlay').onclick=()=>exhibitionBattle({id,foe,i,back:()=>draw()});
  $('matchDesk').onkeydown=e=>{
   if(e.metaKey||e.altKey||e.ctrlKey)return;
   if(e.key==='Escape'){e.stopPropagation();e.preventDefault();leave()}
   else if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();changeVenue(e.key==='ArrowLeft'?-1:1)
   }else if(e.key==='Tab'){
    const first=$('matchHelp'),last=$('matchPlay');
    if(document.activeElement===(e.shiftKey?first:last)){
     e.preventDefault();(e.shiftKey?last:first).focus()
    }
   }
  };
  $(focus).focus({preventScroll:true})
 }
 draw()
}

'use strict';
// A short selection of hand-paired Arena matches. The set of wins belongs to
// this visit, even when a battle is replayed with the two roles reversed.
const showdownDuels=[
 [6,281,2,'Fire on the ice'],
 [3,280,4,'The lightning oak'],
 [9,278,1,'Boiling point'],
 [276,282,7,'The eclipse'],
 [2,141,3,'The hidden orchard'],
 [5,52,2,'Into the forge'],
 [8,51,1,'The pearl race'],
 [277,54,0,'Landfall'],
 [279,53,5,'Frost in bloom'],
 [123,132,6,'A sky full of stars'],
 [49,50,7,'The last crossing']
];
function openShowdown(returnTo=null){
 const origin=document.activeElement,wins=new Set(),total=showdownDuels.length;
 let index=0,reverse=false,result=null;
 const pair=()=>reverse?[showdownDuels[index][1],showdownDuels[index][0]]:showdownDuels[index];
 function leave(){
  if(returnTo)return returnTo();
  closeUI();origin?.focus?.({preventScroll:true})
 }
 function pick(n,focus){
  index=(n+total)%total;reverse=false;result=null;draw(focus)
 }
 function advance(){
  let next=(index+1)%total;
  while(wins.size<total&&wins.has(next))next=(next+1)%total;
  pick(next)
 }
 function play(){
  const [id,foe]=pair(),i=showdownDuels[index][2];
  result=null;
  islandTour(i,{id,foe,showdown:true,back:()=>draw(),complete:s=>{
   const won=s.rival===0;
   result={won,round:s.round};
   if(won){
    wins.add(index);song(wins.size===total?[392,494,587,784,988,1175]:[392,494,587,784])
   }
   draw()
  }})
 }
 function list(){
  const rows=showdownDuels.map(([lead,foe,i,title],n)=>
   `<button id="duelPick${n}" class="duelChoice" aria-pressed="${index===n}">
    <img alt="" src="${wildlingThumb(lead)}">
    <span><b>${title} ${wins.has(n)?'<span aria-label="Won">✓</span>':''}</b>
    <small>${names[lead]} vs ${names[foe]}</small></span>
    <img alt="" src="${wildlingThumb(foe)}">
   </button>`).join('');
  modal('Choose a duel',`<div class="duelChoices"><p>${wins.size} of ${total} won this visit. Leaving Showdown resets the tally.</p>${rows}</div>`,()=>draw('duelList'));
  for(let n=0;n<total;n++)$('duelPick'+n).onclick=()=>pick(n);
  $('duelPick'+index).focus()
 }
 function portrait(id,own){
  const t=affinity[id];
  return `<div class="duelSide${own?' duelYou':' duelRival'}" style="--glint:${accents[t]}">
   <div class="duelFigure" aria-hidden="true">
    <div class="trialPortrait celHost" style="--phase:-${id*227%2670}ms">
     <img class="trialStill" src="${wildlingSrc(id)}" alt="">${battlePresence.cels(id,false)}
    </div>
   </div>
   <div class="duelName">
    <span><img src="enamel/${t}.webp" alt="">${own?'You':'Rival'} · ${types[t]}</span>
    <strong>${names[id]}</strong>
    <small>${moves['s'+id].name}</small>
   </div>
  </div>`
 }
 function draw(focus='duelGo'){
  const [id,foe]=pair(),[,,i,title]=showdownDuels[index],won=result?.won,more=won&&wins.size<total;
  for(const n of [id,foe])wildRush.warm(n,hasCoilPose(n));
  const line=!result?'Both sides start charged. Tap Signature to attack.':
   !won?names[foe]+' won. Guard the first hit for a counter.':
   more?names[id]+' won in '+result.round+' rounds!':'All eleven duels won! Try switching sides.';
  const titleText=wins.has(index)?title+' ✓':title;
  focusOverlay(true);esc=leave;
  over.innerHTML=`<section id="duelDesk" class="fill${motionLow||quick?' duelStill':''}" role="dialog" aria-label="Showdown" aria-modal="true"
    style="--duelView:url(${islandArena(i)})">
    <header>
     <button id="duelList" aria-label="Choose a duel, ${wins.size} of ${total} won">${ico('menu')} ${wins.size}/${total}</button>
     <h1>Showdown</h1>
     <button id="duelClose" aria-label="Leave Showdown">${ico('close')}</button>
    </header>
    <div class="duelPair" id="duelPair" aria-live="polite">
     ${portrait(id,true)}${portrait(foe,false)}
     <button id="duelSwap" aria-label="Swap sides" title="Swap sides">
      <svg viewBox="0 0 40 24" aria-hidden="true"><path d="M4 7h31l-6-5M36 17H5l6 5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" fill="none"/></svg>
      Swap
     </button>
    </div>
    <footer>
     <nav aria-label="Choose a matchup">
      <button id="duelPrev" aria-label="Previous duel">${ico('arrow')}</button>
      <div aria-live="polite"><small>${areas[i].n} · ${index+1} / ${total}</small><b>${titleText}</b></div>
      <button id="duelNext" aria-label="Next duel">${ico('arrow')}</button>
     </nav>
     <p role="status">${line}</p>
     <div class="duelActions">
      ${more?'<button id="duelRetry">Rematch</button>':''}
      <button id="duelGo">${flare} ${more?'Next duel':result?'Rematch':'Start duel'} ${flare}</button>
     </div>
    </footer>
   </section>`;
  $('duelClose').onclick=leave;
  $('duelList').onclick=list;
  $('duelPrev').onclick=()=>pick(index-1,'duelPrev');
  $('duelNext').onclick=()=>pick(index+1,'duelNext');
  $('duelSwap').onclick=()=>{reverse=!reverse;result=null;draw('duelSwap')};
  $('duelGo').onclick=more?advance:play;
  if(more)$('duelRetry').onclick=play;
  // Accept a deliberate sideways swipe on either illustration. Keep vertical
  // scrolling and the standalone swap button independent of this gesture.
  let touch;
  $('duelPair').ontouchstart=e=>{
   touch=e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null
  };
  $('duelPair').ontouchcancel=()=>{touch=null};
  $('duelPair').ontouchend=e=>{
   if(!touch)return;
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
   touch=null;
   if(Math.abs(dx)>Math.max(52,Math.abs(dy)*1.5))pick(index+(dx<0?1:-1))
  };
  $('duelDesk').onkeydown=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();leave()}
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();$(e.key==='ArrowLeft'?'duelPrev':'duelNext').onclick()
   }else if(e.key==='Tab'&&document.activeElement===$(e.shiftKey?'duelList':'duelGo')){
    e.preventDefault();$(e.shiftKey?'duelGo':'duelList').focus()
   }
  };
  $(focus).focus({preventScroll:true})
 }
 draw()
}

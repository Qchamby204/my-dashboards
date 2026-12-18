'use strict';

// An opt-in art book on the title screen. Keep the selection and filters local
// to this dialog. Neither the field guide nor a save is needed to browse it.
function wildlingGallery(legendsOnly=false){
 const origin=document.activeElement;
 const roster=Array.from({length:speciesTotal},(_,i)=>i+1);
 const elements=types.slice(1).map((name,i)=>`<option value="${i+1}">${name}</option>`).join('');
 modal('Wildlings',`<div id="wildGallery">
  <section id="wildBrowse" aria-label="Browse wildlings">
   <div class="firstTabs" role="group" aria-label="Collection">
    <button id="wildAll" aria-pressed="true">All ${speciesTotal}</button>
    <button id="wildLegends" aria-pressed="false">${ico('star')} Legends + Orison</button>
   </div>
   <form id="wildFilters" role="search">
    <input type="search" id="wildSearch" aria-label="Search by name or number" placeholder="Name or number" enterkeyhint="search" autocomplete="off" spellcheck="false">
    <select id="wildType" aria-label="Element"><option value="">All types</option>${elements}</select>
   </form>
   <output id="wildCount" aria-live="polite"></output>
   <div id="wildGrid"></div>
  </section>
  <article id="wildDetail" aria-label="Wildling portrait" hidden></article>
 </div>`,()=>{closeUI();origin?.focus({preventScroll:true})},true);

 const root=$('wildGallery'),browse=$('wildBrowse'),grid=$('wildGrid'),detail=$('wildDetail');
 const search=$('wildSearch'),element=$('wildType'),all=$('wildAll'),legends=$('wildLegends');
 root.closest('.modal').classList.add('wildBook');
 let featured=false,ids=[],index=-1;

 function refresh(){
  const query=search.value.trim().toLowerCase();
  const number=/^#?\d+$/.test(query)?Number(query.replace('#','')):null;
  ids=roster.filter(id=>(!featured||mythicArt(id))&&(!element.value||affinity[id]===+element.value)
   &&(number===null?names[id].toLowerCase().includes(query):id===number));
  $('wildCount').textContent=ids.length===1?'One match':ids.length+' matches';
  grid.innerHTML=ids.length?ids.map((id,i)=>{
   const t=affinity[id];
   return `<button data-index="${i}" id="wildCard${id}" class="wildCard${mythicArt(id)?' wildRare':''}" style="--tone:${cols[t]};--shine:${accents[t]}">
    <span>${bookId(id)}${ico(jewelIcons[t])}</span>
    <img src="${wildlingThumb(id)}" loading="lazy" decoding="async" alt=""><b>${names[id]}</b>
   </button>`
  }).join(''):`<div class="wildEmpty"><p>No matching wildlings</p><button class="btn small" id="wildClear">Clear filters</button></div>`;
  grid.scrollTop=0
 }
 function collection(next){
  featured=next;
  all.setAttribute('aria-pressed',String(!next));legends.setAttribute('aria-pressed',String(next));
  search.value=element.value='';
  refresh()
 }
 all.onclick=()=>collection(false);
 legends.onclick=()=>collection(true);
 search.oninput=element.onchange=refresh;
 $('wildFilters').onsubmit=e=>{e.preventDefault();if(ids.length)show(0)};
 grid.onclick=e=>{
  const card=e.target.closest('button');
  if(card?.id==='wildClear')collection(false);
  else if(card)show(+card.dataset.index)
 };
 function toGrid(){
  // Detach the scene immediately so a pending decode or strike cancels.
  detail.hidden=true;detail.innerHTML='';browse.hidden=false;
  const card=$('wildCard'+ids[index]);
  index=-1;
  card.focus({preventScroll:true});card.scrollIntoView({block:'nearest'})
 }
 function show(n,alternate=false,focus='wildPlay'){
  index=(n+ids.length)%ids.length;
  const id=ids[index],t=affinity[id],rare=mythicArt(id);
  const other=rare?radianceArt(id):finalStarter(id)?awakeImg(id):null;
  const label=rare?'Crowned':'Awakened',title=alternate&&finalStarter(id)?awakenedTitle(id):names[id];
  const bg=secretId(id)?lairArt(id):guideBackdrop(id);
  const coil=hasCoilPose(id)?`<img class="firstCoil" src="${coilArt(id)}" alt="">`:'';
  const form=other?`<button id="wildForm" aria-pressed="${alternate}">${ico('star')}${label}</button>`:'';
  function neighbor(delta){
   if(ids.length===1)return '';
   const k=ids[(index+delta+ids.length)%ids.length],prev=delta<0;
   return `<button id="${prev?'wildPrev':'wildNext'}" class="wildNeighbor" aria-label="${prev?'Previous':'Next'} wildling, ${names[k]}">
    ${ico('arrow')}<img src="${wildlingThumb(k)}" alt=""><b>${names[k]}</b>
   </button>`
  }
  browse.hidden=true;detail.hidden=false;
  detail.innerHTML=`<section class="firstScene" id="wildScene" style="--shine:${accents[t]};--vista:url(${bg})">
   <div class="firstMist"></div>${alternate&&rare?mythicHalo(id):''}
   <img class="firstPortrait" src="${alternate?other:wildlingSrc(id)}" alt="${title}"${alternate?'':voiceTag(id)}>
   ${coil}<img class="firstStrike" src="${attackArt(id)}" alt="">
   <canvas class="firstSpark" aria-hidden="true"></canvas>
   <div class="wildCaption" aria-live="polite">
    <div><h2>${title}</h2><small>${bookId(id)} · ${moves['s'+id].name}</small></div>${type(t)}
   </div>
  </section>
  <div class="wildActions">
   <button id="wildPlay" class="btn primary" ${motionLow?'aria-pressed="false"':''}>${ico('volt')}${motionLow?'Attack pose':'Play attack'}</button>
   ${form}<button id="wildCall" aria-label="Hear ${names[id]} call">${ico('sound')}</button>
  </div>
  <nav class="wildPages" aria-label="Browse results">
   ${neighbor(-1)}
   <button id="wildBack">Gallery<small>${index+1} of ${ids.length}</small></button>
   ${neighbor(1)}
  </nav>`;
  const scene=$('wildScene'),play=$('wildPlay');
  play.onclick=()=>{
   if(!motionLow)return trialStrike(scene,play,id);
   const pose=scene.classList.toggle('striking');
   play.setAttribute('aria-pressed',String(pose))
  };
  if(other)$('wildForm').onclick=()=>show(index,!alternate,'wildForm');
  $('wildCall').onclick=()=>cry(id,true);
  if(ids.length>1){
   $('wildPrev').onclick=()=>show(index-1,false,'wildPrev');
   $('wildNext').onclick=()=>show(index+1,false,'wildNext')
  }
  $('wildBack').onclick=toGrid;
  $(focus).focus({preventScroll:true})
 }
 root.onkeydown=e=>{
  if(index<0||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation();toGrid()
  }else if(ids.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();
   const dir=e.key==='ArrowLeft'?-1:1;
   show(index+dir,false,dir<0?'wildPrev':'wildNext')
  }
 };
 collection(legendsOnly);(legendsOnly?legends:all).focus({preventScroll:true})
}

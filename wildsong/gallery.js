'use strict';

// An opt-in art book on the title screen. Keep the selection and filters local
// to this dialog. Neither the field guide nor a save is needed to browse it.
function wildlingGallery(legendsOnly=false,initialId=0,picker=null){
 const origin=document.activeElement;
 const playback={paused:motionLow,pose:0};
 let stopPlayback;
 const roster=Array.from({length:speciesTotal},(_,i)=>i+1);
 const elements=types.slice(1).map((name,i)=>`<option value="${i+1}">${name}</option>`).join('');
 modal(picker?.title||'Wildlings',`<div id="wildGallery">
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
 </div>`,()=>{stopPlayback?.();if(picker)return picker.cancel();closeUI();origin?.focus({preventScroll:true})},true);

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
  stopPlayback?.();stopPlayback=null;
  detail.hidden=true;detail.innerHTML='';browse.hidden=false;
  const card=$('wildCard'+ids[index]);
  index=-1;
  card.focus({preventScroll:true});card.scrollIntoView({block:'nearest'})
 }
 function show(n,alternate=false,focus='wildPlay'){
  if(picker)return picker.select(ids[n]);
  stopPlayback?.();
  if(n!==index||!playback.paused)playback.pose=0;
  index=(n+ids.length)%ids.length;
  const id=ids[index],t=affinity[id],rare=mythicArt(id);
  wildRush.warm(id,alternate);
  const other=rare?radianceArt(id):finalStarter(id)?awakeImg(id):null;
  const label=rare?'Crowned':'Awakened',title=alternate&&finalStarter(id)?awakenedTitle(id):names[id];
  const bg=secretId(id)?lairArt(id):guideBackdrop(id);
  const coil=hasWindupArt(id)?`<img class="firstCoil" src="${coilArt(id,alternate)}" alt="">`:'';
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
   <img class="firstPortrait" src="${alternate?other:wildlingSrc(id)}" alt="${title}">
   <canvas id="wildPainting" aria-hidden="true"></canvas>
   ${coil}<img class="firstStrike" src="${attackArt(id,alternate)}" alt="">
   <canvas class="firstSpark" aria-hidden="true"></canvas>
   <button id="wildPet" aria-label="Play with ${names[id]}">${ico('heart')} Play</button>
   <button id="wildFight" aria-label="Battle with ${names[id]}">${ico('crest')} Battle</button>
   <div class="wildCaption" aria-live="polite">
    <div><h2>${title}</h2><small>${bookId(id)} · ${moves['s'+id].name}</small></div>${type(t)}
   </div>
  </section>
  <div class="wildPlayback">
   <img id="wildSheet" src="presence/${id}${alternate?'-crown':''}.webp" alt="" decoding="async" hidden>
   <div id="wildPoses" role="group" aria-label="${title} poses" style="--tone:${cols[t]};--shine:${accents[t]}">
    ${motionLow?'<span>Poses</span>':'<button id="wildPause"></button>'}
    ${[0,1,2,3].map(k=>`<button id="wildPose${k}" aria-label="${ascendantArt.has(id)?['Ready stance','Relaxed stance','Wind-up','Attack'][k]:'View pose '+(k+1)+' of 4'}" aria-pressed="false"><canvas width="128" height="128" aria-hidden="true"></canvas></button>`).join('')}
   </div>
   <div class="wildActions">
    <button id="wildPlay" class="btn primary" ${motionLow?'aria-pressed="false"':''}>${ico('volt')}${motionLow?'Attack pose':'Play attack'}</button>
    ${form}<button id="wildCall" aria-label="Hear ${names[id]} in the wild">${ico('sound')}</button>
   </div>
  </div>
  <nav class="wildPages" aria-label="Browse results">
   ${neighbor(-1)}
   <button id="wildBack">Gallery<small>${index+1} of ${ids.length}</small></button>
   ${neighbor(1)}
  </nav>`;
  const scene=$('wildScene'),play=$('wildPlay');
  stopPlayback=galleryPoses(id,alternate,playback);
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
  $('wildPet').onclick=()=>visit('wildPet',wildPlaytime);
  $('wildFight').onclick=()=>visit('wildFight',arenaDesk);
  function visit(button,open){
   // Restore the exact search, paused pose and chosen form after an exhibition.
   const book=root.closest('.modal'),leave=esc;
   stopPlayback?.();stopPlayback=null;
   open(id,()=>{
    over.replaceChildren(book);esc=leave;focusOverlay(true);
    show(index,alternate,button)
   })
  };
  $(focus).focus({preventScroll:true})
 }
 root.onkeydown=e=>{
  if(picker&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();picker.cancel();return
  }
  if(index<0||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation();toGrid()
  }else if(ids.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();
   const dir=e.key==='ArrowLeft'?-1:1;
   show(index+dir,false,dir<0?'wildPrev':'wildNext')
  }
 };
 collection(legendsOnly);
 if(initialId&&ids.includes(initialId))show(ids.indexOf(initialId));
 else (legendsOnly?legends:all).focus({preventScroll:true})
}

// Decode only the selected wildling. One transparent sheet supplies both the
// large painting and the four stills. Keep the original portrait if offline.
function galleryPoses(id,alternate,state){
 const sheet=$('wildSheet'),stage=$('wildScene'),canvas=$('wildPainting');
 const group=$('wildPoses'),pause=motionLow?null:$('wildPause'),attack=$('wildPlay');
 const choices=[0,1,2,3].map(k=>$('wildPose'+k));
 const stills=choices.map(choice=>choice.querySelector('canvas'));
 const order=[0,1,2,3,2,1,0];
 const period=battlePresence.period(id,alternate),ends=battlePresence.thresholds(id);
 let timer,stopped=false,step=state.pose,held=false;
 function paint(target,k){
  const size=sheet.naturalWidth/2,ctx=target.getContext('2d');
  ctx.clearRect(0,0,target.width,target.height);
  ctx.drawImage(sheet,(k%2)*size,(k>>1)*size,size,size,0,0,target.width,target.height)
 }
 function display(){
  if(stopped||!stage.isConnected)return;
  state.pose=order[step];
  paint(canvas,held?1:state.pose);
  for(const [i,choice] of choices.entries()){
   choice.setAttribute('aria-pressed',String(state.paused&&state.pose===i));
   choice.dataset.current=String(i===state.pose)
  }
  if(!state.paused&&!motionLow){
   const ms=(ends[step]-(ends[step-1]||0))*period/100;
   timer=setTimeout(()=>{step=(step+1)%order.length;display()},ms)
  }
 }
 function select(held,next){
  clearTimeout(timer);
  state.paused=held||motionLow;
  step=next;
  stage.dataset.paused=String(state.paused);
  if(pause){
   pause.textContent=state.paused?'Resume':'Pause';
   pause.setAttribute('aria-label',pause.textContent+' poses');
   pause.dataset.paused=String(state.paused)
  }
  display()
 }
 function ready(){
  if(stopped||!stage.isConnected)return;
  sheet.onload=sheet.onerror=null;
  const w=sheet.naturalWidth;
  if(!w||w!==sheet.naturalHeight||w%2){group.hidden=true;return}
  canvas.width=canvas.height=w/2;
  if(![canvas,...stills].every(target=>target.getContext('2d'))){group.hidden=true;return}
  for(const [i,choice] of choices.entries()){
   paint(stills[i],i);
   choice.onclick=()=>{
    if(motionLow){
     stage.classList.remove('striking');
     attack.setAttribute('aria-pressed','false')
    }
    select(true,i)
   }
  }
  if(pause)pause.onclick=()=>select(!state.paused,step);
  if(!hasWindupArt(id)){
   stage.holdPose=on=>{
    if(stopped||held===on)return;
    held=on;paint(canvas,held?1:state.pose)
   };
   held=stage.classList.contains('winding')
  }
  select(state.paused,step);
  stage.classList.add('hasPainting');
  group.classList.add('ready')
 }
 sheet.onload=sheet.onerror=ready;
 if(sheet.complete)ready();
 return ()=>{
  stopped=true;clearTimeout(timer);stage.holdPose=null;
  sheet.onload=sheet.onerror=null;
  // Release the canvas backing stores before allocating the next page on iOS.
  for(const target of [canvas,...stills])target.width=target.height=0
 }
}

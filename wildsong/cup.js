'use strict';

// A cup is a three-match run. Checkpoint between matches, never during a
// turn. Neither starting a run nor changing its lineup calls campaign save.
const crownCup=(()=>{
 const circuits=[
  {name:'Sun',legs:[
   [2,'Ember Court',[278,279,277]],
   [4,'Storm Guard',[280,281,282]],
   [7,'The Last Crossing',[276,49,50]]
  ]},
  {name:'Moon',legs:[
   [1,'Reef Watch',[52,51,54]],
   [5,'The Aurora',[53,132,141]],
   [6,'Eclipse',[123,282,49]]
  ]}
 ];
 const trophy='<img src="dawn/crown-cup.webp" alt="" class="cupPrize">';
 const records=[],runs=[];
 function read(key,local){
  try{return JSON.parse((local?localStorage:sessionStorage).getItem(key))}catch{return null}
 }
 function write(key,value,local){
  try{(local?localStorage:sessionStorage).setItem(key,JSON.stringify(value))}catch{}
 }
 const validTeam=t=>Array.isArray(t)&&t.length===3&&new Set(t).size===3&&t.every(n=>Number.isInteger(n)&&n>0&&n<=speciesTotal);
 const validTimes=t=>Array.isArray(t)&&t.length<=3&&t.every(n=>Number.isInteger(n)&&n>0&&n<10000);
 const starter=lead=>[...new Set([lead,9,6,3])].slice(0,3);
 const fieldKey=k=>'wildfront.cup.v1.'+k;
 function best(k){
  const old=read(fieldKey(k)+'.best',true);
  return Math.min(records[k]||Infinity,Number.isInteger(old)&&old>0&&old<30000?old:Infinity)
 }
 function resume(k,lead){
  const run=runs[k]||read(fieldKey(k));
  if(validTeam(run?.team)&&validTimes(run?.times)&&run.times.length<3)return run;
  return {team:starter(lead),times:[]}
 }
 function open(lead=3,backTo=null){
  const origin=document.activeElement;
  const leave=()=>{if(backTo)backTo();else{closeUI();origin?.focus?.({preventScroll:true})}};
  let k=read('wildfront.cup.choice')===1?1:0,run=resume(k,lead),loss=null,busyTurn=false;
  const course=()=>circuits[k],leg=()=>course().legs[run.times.length];
  function checkpoint(){
   runs[k]={team:run.team.slice(),times:run.times.slice()};
   write(fieldKey(k),runs[k]);write('wildfront.cup.choice',k)
  }
  function podium(focus,html,exit=leave){
   focusOverlay(true);esc=exit;
   over.innerHTML='<section id="cupHall" class="fill" role="dialog" aria-label="Crown Cup" aria-modal="true">'+html+'</section>';
   $('cupHall').onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();exit();return}
    if(e.key!=='Tab')return;
    const all=$('cupHall').querySelectorAll('button:not(:disabled)');
    if(all.length&&all[e.shiftKey?0:all.length-1]===document.activeElement){
     e.preventDefault();all[e.shiftKey?all.length-1:0].focus()
    }
   };
   $('cupExit').onclick=exit;
   $(focus).focus({preventScroll:true})
  }
  function audioButton(){
   return '<button id="cupSound" aria-label="'+(sound?'Mute sound':'Enable sound')+'">'+ico(sound?'sound':'mute')+'</button>'
  }
  const header=(title,other)=>`<header class="cupHead"><button id="cupExit" aria-label="${backTo?'Back to Arena':'Return to title'}">${ico('close')}</button>
   <h1>${trophy}${title}</h1>${other}</header>`;
  function art(id){
   return `<span class="trialPortrait celHost" style="--phase:-${id*107%1900}ms" aria-hidden="true">
    <img class="trialStill" alt="" src="${wildlingSrc(id)}">${battlePresence.cels(id,false)}</span>`
  }
  function group(ids,pick=false){
   return ids.map((id,j)=>{
    const t=affinity[id],tag=pick?'button':'div';
    const item=pick?'id="cupPick'+j+'" aria-label="Change '+(j?'reserve '+j:'leader')+', '+names[id]+'"':'';
    return `<${tag} class="cupMember" ${item} style="--spark:${accents[t]}">
     <span class="cupSilhouette">${art(id)}</span>
     <strong>${names[id]}</strong><span class="cupType"><img alt="" src="enamel/${t}.webp">${types[t]}</span>
    </${tag}>`
   }).join('')
  }
  function pick(j){
   const done=()=>draw('cupPick'+j);
   wildlingGallery(false,0,{title:j?'Choose reserve '+j:'Choose a leader',cancel:done,select:id=>{
    const t=run.team,existing=t.indexOf(id);
    if(existing!==-1)t[existing]=t[j];
    t[j]=id;checkpoint();done()
   }})
  }
  function help(){
   const close=()=>draw('cupHelp');
   modal('Crown Cup',`<div class="stack matchNotes">
    <p>Win three team battles. Sun and Moon have different rivals and keep separate progress. Pick any three wildlings. Choosing a teammate again swaps their places.</p>
    <p>Everyone starts each match at full health. You can change the lineup between matches or after a loss. Your first wildling leads.</p>
    <p>Switch once before choosing a move. When either side loses a fighter, choose who goes out next. Your team shares sparks, and each wildling keeps its health and form.</p>
    <p><b>Strike</b> builds a spark. <b>Guard</b> a heavy hit to counter and gain two sparks. A <b>Signature</b> breaks through a ward. Save three sparks for a stronger hit.</p>
    <p>Team choices and cleared matches last in this tab. Leaving a battle restarts that match. Your best turn count stays on this device when storage is available. Campaign saves stay separate.</p>
    <button class="btn primary" id="cupDone">Back to the Cup</button></div>`,close);
   $('cupDone').onclick=close;$('cupDone').focus()
  }
  function start(){
   if(busyTurn)return;
   busyTurn=true;loss=null;
   const [i,,rivals]=leg();
   let active=true;
   function release(){
    if(!active)return false;
    active=busyTurn=false;return true
   }
   cupBattle({team:run.team.slice(),rivals:rivals.slice(),round:run.times.length+1,i,
    back:()=>{if(release())draw()},
    finish:r=>{
     if(!release())return;
     if(!r.won){loss=r;draw();return}
     run.times.push(r.turns);
     if(run.times.length===3){champions();return}
     song([392,494,587,784]);checkpoint();draw()
    }
   })
  }
  function champions(){
   const wins=run.times.slice(),team=run.team.slice(),time=wins.reduce((a,b)=>a+b),old=best(k);
   const record=time<old;
   if(record){records[k]=time;write(fieldKey(k)+'.best',time,true)}
   run={team,times:[]};checkpoint();
   song([392,523,659,784,1047]);
   const summary=course().legs.map(([i],n)=>`<li><img src="${crestArt(i)}" alt="">${areas[i].n}<strong>${wins[n]} turns</strong></li>`).join('');
   const sparks=motionLow?'':Array.from({length:30},(_,j)=>`<i style="left:${(j*43+8)%100}%;animation-delay:-${j*137%3400}ms;animation-duration:${2900+(j*13%17)*100}ms"></i>`).join('');
   podium('cupAgain',`<div class="cupVista" style="background-image:url(${islandArena(course().legs[2][0])})"></div>
    <div class="cupRain" aria-hidden="true">${sparks}</div>
    <div class="cupPage cupWin">
    ${header(course().name+' champions','<span></span>')}
    <div class="cupParade">${trophy}<div class="cupThree">${group(team)}</div></div>
    <div class="cupFinish"><h2>${time} turns · ${record?'New best':'Best '+old}</h2>
     <ol>${summary}</ol>
     <button id="cupAgain" class="cupGo">Enter the ${circuits[1-k].name} Cup ${ico('arrow')}</button>
     <button id="cupSame">Replay the ${course().name} Cup</button>
    </div></div>`);
   $('cupAgain').onclick=()=>switchCourse(true);
   $('cupSame').onclick=()=>draw()
  }
  function switchCourse(fromWin=false){
   k=1-k;loss=null;
   run=resume(k,lead);checkpoint();draw(fromWin?'cupPlay':'cupRoute'+k)
  }
  function draw(focus='cupPlay'){
   const n=run.times.length,[i,name,ids]=leg();
   const steps=course().legs.map(([venue],j)=>`<li ${j===n?'aria-current="step"':''} class="${j<n?'cleared':''}">
    <img src="${crestArt(venue)}" alt=""><span>${areas[venue].n}<small>${j<n?run.times[j]+' turns':j===2?'Final':'Match '+(j+1)}</small></span></li>`).join('');
   const buttons=circuits.map((t,r)=>`<button id="cupRoute${r}" aria-pressed="${r===k}">${t.name} Cup</button>`).join('');
   const pb=best(k),hint=loss?'Defeat · '+loss.kos+' of 3 rivals down. Try again with a fresh team.':
    n?course().legs[n-1][1]+' beaten in '+run.times[n-1]+' turns. Your team is fully healed.':'Choose your trio. Tap any teammate to change the lineup.';
   const act=loss?'Retry match':n===2?'Start the final':'Start match '+(n+1);
   podium(focus,`<div class="cupVista" style="background-image:url(${islandArena(i)})"></div>
    <div class="cupPage">
     ${header('Crown Cup','<div class="cupOptions">'+audioButton()+'<button id="cupHelp" aria-label="Cup rules">'+ico('help')+'</button></div>')}
     <div class="cupNav"><div class="cupSwitch" role="group" aria-label="Choose a tournament">${buttons}</div><ol>${steps}</ol></div>
     <div class="cupMeet">
      <section class="cupSquad cupMine"><h2>Your team ${ico('arrow')}</h2><div class="cupThree">${group(run.team,true)}</div></section>
      <div class="cupVersus" aria-label="versus"><span>VS</span></div>
      <section class="cupSquad cupRival"><h2>${name}</h2><div class="cupThree">${group(ids)}</div></section>
     </div>
     <footer class="cupFoot"><p role="status">${hint}</p>
      <button class="cupGo" id="cupPlay">${act} ${ico('arrow')}</button>
      <small>${Number.isFinite(pb)?course().name+' Cup best · '+pb+' turns':'Three team battles · Campaign save unaffected'}</small>
     </footer>
    </div>`);
   $('cupSound').onclick=()=>{
    toggleSound();
    $('cupSound').innerHTML=ico(sound?'sound':'mute');
    $('cupSound').setAttribute('aria-label',sound?'Mute sound':'Enable sound')
   };
   $('cupHelp').onclick=help;
   for(let j=0;j<3;j++)$('cupPick'+j).onclick=()=>pick(j);
   for(let j=0;j<2;j++)$('cupRoute'+j).onclick=()=>{if(j!==k)switchCourse()};
   $('cupPlay').onclick=()=>{checkpoint();start()}
  }
  draw()
 }
 return {open,circuits}
})();

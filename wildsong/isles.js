'use strict';

// A self-contained exhibition circuit. The campaign stays on the title screen
// so no trial, even a retreat during a cut-in, can overwrite a suspended fight.
const islandTrials=[
 [54,108,'qhqqh','The lighthouse casts two shadows when Aeralith banks over the cliffs.','Guard my heavy gusts. A clean block earns two sparks.'],
 [51,119,'qwqhq','Divers follow the glow of coral arches down to the drowned streets.','The tide restores 12 HP on a ward. Your signature breaks through.'],
 [278,135,'hqqhw','Furnaces burn through the night, fed by crystal seams beneath the crater.','Heat builds with each round. My hits gain 2 damage a turn.'],
 [141,144,'qhwqh','Follow the lanterns into a tree that remembers everyone who climbed it.','Roots heal us both for 8 after a ward. Break it to stop my healing.'],
 [280,154,'hhqwq','A storm races the cable cars to the top of Copper Heights.','Watch for two heavy hits in a row. They start at 52 damage.'],
 [281,163,'qwhqh','When the northern lights touch the ice, a second palace opens underfoot.','My quick strikes steal a spark unless you guard.'],
 [282,171,'hwqqh','Under a violet moon, foxfire leads travellers across the old stone causeway.','My quick strikes drain 8 HP. Block them to stop the healing.'],
 [276,197,'qhwhqqh','Eight roads meet above the clouds at the gates of the Crest League.','Once crowned, I hit 10 harder. Save a full charge for the end.']
];
const circuitWins=new Set();
function circuitState(i,id){
 const [foe,max]=islandTrials[i];
 return {i,id,foe,max,hp:100,rival:max,round:0,sparks:id===9?1:0}
}
// Free matches share the Keeper stage and controls, but neither its rewards
// nor its island rules. A type edge only changes signature damage.
function exhibitionBonus(id,foe){
 return 6*Math.sign(strong(affinity[id],affinity[foe])-1)
}
function exhibitionState(i,id,foe){
 const max=150;
 return {custom:true,i,id,foe,max,hp:max,rival:max,round:0,sparks:0}
}
function exhibitionBattle({id,foe,i,back}){
 if(![id,foe].every(n=>Number.isInteger(n)&&n>=1&&n<=speciesTotal)||
    !Number.isInteger(i)||i<0||i>=islandTrials.length||typeof back!=='function')return;
 islandTour(i,{id,foe,back})
}
function exhibitionIntent({id,foe,round}){
 // The first heavy arrives on turn three, so either side can transform
 // first. Defensive rivals ward sooner and aggressive ones strike more.
 const fx=moves['s'+foe].fx;
 const cycle=['guard','mend','drain'].includes(fx)?'qwhqwqh':
  ['swift','burn','stun'].includes(fx)?'qqhqqhw':'qqhwqh';
 const move=cycle[round%cycle.length],heavy=move==='h',ward=move==='w';
 const damage=ward?0:heavy?48+exhibitionBonus(foe,id):21;
 return {heavy,ward,damage,heal:ward?10:0}
}
function trialIntent(s){
 if(s.runTitle)return trailRun.intent(s);
 if(s.captain)return trailCircuit.intent(s);
 if(s.cup)return relayIntent(s);
 if(s.practice)return sparIntent(s);
 if(s.showdown&&!s.round)return {heavy:true,ward:false,heal:0,damage:48+exhibitionBonus(s.foe,s.id)};
 if(s.custom)return exhibitionIntent(s);
 const {i,round,rival,max}=s,cycle=islandTrials[i][2],move=cycle[round%cycle.length];
 const heavy=move==='h',ward=move==='w',awake=rival*2<=max;
 const damage=ward?0:(heavy?(i===4?52:38):13)+Math.floor(i/2)+(i===2?2*round:0)+(awake?(i===7?10:3):0);
 const heal=ward?(i===1?12:8):0;
 return {heavy,ward,awake,damage,heal}
}
// The commands and the simulation read the same deterministic forecast.
function trialOutcome(s,action){
 const {i,id,rival,hp,sparks}=s,{heavy,ward,damage,heal}=trialIntent(s);
 const guard=action===1,burst=action===2,counter=guard&&heavy;
 const force=s.custom?(burst?48+exhibitionBonus(id,s.foe)+(sparks===3?18:0):21)
                     :(burst?54+(sparks===3?21:0):21+(id===6?4:0));
 const dealt=guard?(counter?12:0):ward&&!burst?0:force;
 let charge=burst?0:Math.min(3,sparks+(counter?2:1));
 const enemy=Math.max(0,rival-dealt);
 const taken=enemy===0?0:guard?(heavy||ward?0:3):damage;
 if(s.custom)return {dealt,taken,enemy,hp:Math.max(0,hp-taken),
  rival:Math.min(s.max,enemy+(ward&&!burst?heal:0)),sparks:charge,counter,guard,burst};
 const steal=!guard&&enemy&&!ward&&!heavy;
 if(steal&&i===5)charge=Math.max(0,charge-1);
 const recovered=(ward&&!burst?heal:0)+(steal&&i===6?8:0);
 const restored=(id===3&&burst?14:0)+(i===3&&ward?8:0);
 return {dealt,taken,enemy,hp:Math.max(0,Math.min(100,hp+restored)-taken),
  rival:Math.min(s.max,enemy+recovered),sparks:charge,counter,guard,burst}
}
// Apply a timed strike or parry to an exchange that is already forecast.
function timedOutcome(s,out,own,grade,heavy=false){
 if(!grade||grade==='early')return;
 const before=out.hp>0?out.hp+out.taken:s.hp;
 if(own){
  const bonus=Math.round(out.dealt*(pulse.boost(grade)-1));
  out.enemy=Math.max(0,out.enemy-bonus);out.rival=Math.max(0,out.rival-bonus);
  // A finishing strike lands before the rival can answer.
  if(!out.enemy){out.rival=0;out.hp=before;out.taken=0}
 }else{
  out.taken=Math.round(out.taken*pulse.shield(grade));out.hp=Math.max(0,before-out.taken);
  if(grade==='perfect'&&heavy)out.sparks=Math.min(3,out.sparks+1)
 }
}
function islandTour(start=0,match=null){
 const origin=document.activeElement,cup=match?.relay;
 let current=null,i=start,view='chart',touch,press,forecast;
 const commands=['Strike','Guard','Signature'];
 const jewel=t=>`<img class="trialGem" src="enamel/${t}.webp" alt="">`;
 const face=m=>storyPortrait(8+i,'',{expression:m},i);
 const scene=()=>`<div class="isleView" style="background-image:url(bg/${i+1}.webp);background-position:${[63,51,47,61,49,53,62,59][i]}% 50%"></div>`;
 const dust=()=>motionLow?'':`<div class="isleDrift" aria-hidden="true">${Array.from({length:16},(_,k)=>`<i style="left:${(k*37+5)%100}%;top:${(k*23+11)%83}%;animation-delay:-${k*1.7}s;animation-duration:${5+k%7}s"></i>`).join('')}</div>`;
 const menu=(label='Close')=>`<button id="isleExit" aria-label="${label}">${ico('close')}</button>`;
 const usable=s=>current===s&&s.stage.isConnected;
 function leaveMatch(){
  clearPreview();current=null;esc=null;match.back()
 }
 function put(name,html,leave,focus){
  clearPreview();current=null;view=name;esc=leave;focusOverlay(true);
  over.innerHTML=`<section class="isleRoot fill ${motionLow?'still':''}" id="isleRoot" role="dialog" aria-modal="true" aria-label="${cup?'Crown Cup battle':match?.showdown?'Showdown battle':match?'Exhibition battle':'Keeper trials'}" style="--light:${accents[areas[i].t]}">${html}</section>`;
  $('isleExit').onclick=leave;
  $('isleRoot').onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
   if(e.repeat&&['Enter',' ','Escape'].includes(e.key)){e.preventDefault();e.stopPropagation();return}
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();leave();return}
   if(view==='fight'&&fightKey(e))return;
   if(view==='chart'&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();e.stopPropagation();go(i+(e.key==='ArrowLeft'?-1:1))
   }
   if(e.key==='Tab'){
    const all=Array.from($('isleRoot').querySelectorAll('button:not(:disabled)'));
    if(all.length&&document.activeElement===all[e.shiftKey?0:all.length-1]){
     e.preventDefault();all[e.shiftKey?all.length-1:0].focus()
    }
   }
  };
  $(focus).focus({preventScroll:true})
 }
 function finish(){
  current=null;closeUI();origin?.focus?.({preventScroll:true})
 }
 function go(k){
  i=(k+8)%8;
  const a=areas[i],[id,,,story]=islandTrials[i];
  const tabs=areas.slice(0,8).map((area,n)=>`<button id="isle${n}" aria-pressed="${i===n}" aria-label="${area.n}${circuitWins.has(n)?', cleared':''}">
   <img src="${islandArt(n)}" alt=""><span>${area.n}</span>${circuitWins.has(n)?'<img class="wonIsland" src="'+crestArt(n)+'" alt="">':''}</button>`).join('');
  put('chart',`<div class="islePage">${scene()}${dust()}
   <header class="isleHead">${jewel(11)}<div><b>The Wildfront Isles</b><small>${circuitWins.size===8?'All eight trials won':circuitWins.size+' / 8 trials won this session'}</small></div>${menu()}</header>
   <div class="isleBody" id="isleBody">
    <img class="isleHost" src="${face('open')}" alt="Keeper ${a.keeper}">
    <div class="isleWords">
     <div class="isleCode">${jewel(a.t)} Island 0${i+1}  <i></i> ${a.route}</div>
     <h1>${a.n}</h1>
     <p>${story}</p>
     <button class="isleGold" id="islePlay"><img src="${crestArt(i)}" alt="">${circuitWins.has(i)?'Rematch':'Challenge'} ${a.keeper}</button>
     <small>Exhibition with ${names[id]} · Save unaffected</small><div class="tcLinks"><button class="wayhousePreviewLink" id="trPreview">Trail Run</button><button class="wayhousePreviewLink" id="captainPreview">Trail captains</button><button class="wayhousePreviewLink" id="wayhousePreview">View local lodge</button></div>
    </div>
   </div>
   <nav class="isleTabs" aria-label="Choose island">
    <button id="islePrev" aria-label="Previous island">‹</button><div class="isleStrip">${tabs}</div><button id="isleNext" aria-label="Next island">›</button>
   </nav></div>`,finish,'islePlay');
  $('islePlay').onclick=choosePartner;
  $('trPreview').onclick=()=>trailRun.open(i,()=>go(i));
  $('captainPreview').onclick=()=>trailCircuit.gallery(i,()=>go(i));
  $('wayhousePreview').onclick=()=>frontierLife.gallery(i,()=>islandTour(i,match));
  $('islePrev').onclick=()=>go(i-1);
  $('isleNext').onclick=()=>go(i+1);
  for(let j=0;j<8;j++)$('isle'+j).onclick=()=>go(j);
  $('isle'+i).scrollIntoView?.({inline:'center',block:'nearest'});
  $('isleBody').ontouchstart=e=>{
   touch=e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null
  };
  $('isleBody').ontouchcancel=()=>{touch=null};
  $('isleBody').ontouchend=e=>{
   const a=touch,b=e.changedTouches[0];touch=null;
   if(!a||a.identifier!==b.identifier||e.touches.length)return;
   const dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;
   if(Math.abs(dx)>Math.max(55,Math.abs(dy)*1.25))go(i-Math.sign(dx))
  }
 }
 // Preview the same illustrations used in combat. The static portrait stays
 // in place until the entire sequence arrives, including on a cold launch.
 function trialPortrait(id,alternate=false){
  const src=alternate?(mythicArt(id)?radianceArt(id):awakeImg(id)):wildlingSrc(id);
  return `<span class="trialPortrait celHost" aria-hidden="true" style="--phase:-${id*293%2610}ms"><img class="trialStill" src="${src}" alt="">${battlePresence.cels(id,false,alternate)}</span>`
 }
 function choosePartner(){
  const [id,,,,line]=islandTrials[i];
  put('select',`${scene()}<div class="trialCentre"><article class="islePanel">
   <header>${menu('Back to islands')}<span class="isleCode">${areas[i].n} · Keeper trial</span></header>
   <div class="trialPair"><img src="${face('resolved')}" alt=""><div><strong>${areas[i].keeper} &amp; ${names[id]}</strong><p>“${line}”</p></div>${trialPortrait(id)}</div>
   <h2>Choose your partner</h2>
   <div class="trialPicks">${[3,6,9].map((n,k)=>`<button style="--gem:${accents[affinity[n]]}" id="trial${n}">${trialPortrait(n)}<b>${names[n]}</b><span>${['Heal 14 on signature','+4 strike damage','Start with 1 spark'][k]}</span></button>`).join('')}</div>
   <small>Strike or guard to earn sparks. Spend two on a signature or save three for extra power.</small>
   </article></div>`,()=>go(i),'trial3');
  for(const n of [3,6,9])$('trial'+n).onclick=()=>begin(n)
 }
 function meter(id,own){
  const key=own?'Us':'Them';
  const tag=match?`<span class="trialTag" id="trialTag${key}">${own?'You':'Rival'} · ${types[affinity[id]]}</span>`:'';
  return `<div class="trialLife ${own?'trialLeft':'trialRight'}">${jewel(affinity[id])}<div>${tag}<b>${names[id]}</b><small id="trialNum${key}"></small><div class="trialTrack"><i id="trialHP${key}"></i></div></div></div>`
 }
 function warmForms(s){
  // Load just these alternates in the background. A slow connection must
  // never postpone a turn or hold up the initial pair of fighters.
  if(typeof Image==='undefined')return;
  s.preload=[];
  for(const id of new Set([s.id,s.foe])){
   if(!mythicArt(id)&&!finalStarter(id))continue;
   const files=[mythicArt(id)?radianceArt(id):awakeImg(id)];
   if(!motionLow)files.push('presence/'+id+'-crown.webp',coilArt(id,true),attackArt(id,true));
   for(const src of files){
    const img=new Image();img.fetchPriority='low';img.src=src;s.preload.push(img)
   }
  }
 }
 function bench(s){
  relayChoice(s,{put,menu,leave:leaveMatch,begin,portrait:trialPortrait})
 }
 function fightKey(e){
  const k=e.key;
  if(e.shiftKey||!['ArrowLeft','ArrowRight','1','2','3'].includes(k)&&!(cup&&k==='4'))return false;
  e.preventDefault();e.stopPropagation();
  if(!current||current.lock||e.repeat)return true;
  const buttons=commands.map((_,n)=>$('trialAction'+n));
  if(k.startsWith('Arrow')){
   const choices=buttons.filter(b=>!b.disabled);
   const last=choices.indexOf(document.activeElement);
   const index=last===-1?0:(last+(k==='ArrowLeft'?-1:1)+choices.length)%choices.length;
   choices[index].focus({preventScroll:true})
  }else{
   const b=k==='4'?$('relaySwap'):buttons[Number(k)-1];
   if(!b.disabled){b.focus({preventScroll:true});b.click()}
  }
  return true
 }
 // Forecast the actual end of the round, including wards, counters and
 // healing. A long press can never commit the move on release.
 function clearPreview(){
  if(press){
   clearTimeout(press.timer);press.button.dataset.miss='1';press=null
  }
  if(forecast){
   const {timer,box,label,style,button}=forecast;
   clearTimeout(timer);box.textContent=label;box.className=style;
   button.classList.remove('trialMarked');forecast=null
  }
 }
 function commandButton(s,k){
  const button=$('trialAction'+k);
  function inside(e){
   const {left,top,right,bottom}=button.getBoundingClientRect();
   return e.clientX>=left&&e.clientX<right&&e.clientY>=top&&e.clientY<bottom
  }
  button.oncontextmenu=e=>e.preventDefault();
  button.onpointerdown=e=>{
   if(!usable(s)||s.lock||button.disabled||e.button!==0||e.isPrimary===false)return;
   clearPreview();delete button.dataset.miss;
   button.setPointerCapture?.(e.pointerId);
   const p=press={id:e.pointerId,button};
   p.timer=setTimeout(()=>{
    if(press!==p||!usable(s)||s.lock||!button.isConnected)return;
    const box=$('trialTell'),{hp,rival,sparks}=trialOutcome(s,k);
    forecast={box,button,label:box.textContent,style:box.className};
    button.dataset.miss='1';button.classList.add('trialMarked');
    box.className='trialTell trialForecast';
    box.textContent=`You ${hp} HP · Rival ${rival} HP · ${sparks} spark${sparks===1?'':'s'}`
   },360)
  };
  button.onpointermove=e=>{if(press?.id===e.pointerId&&!inside(e))clearPreview()};
  button.onpointercancel=button.onlostpointercapture=e=>{if(press?.id===e.pointerId)clearPreview()};
  button.onpointerup=e=>{
   if(press?.id!==e.pointerId)return;
   if(!inside(e))return clearPreview();
   clearTimeout(press.timer);press=null;
   if(forecast)forecast.timer=setTimeout(clearPreview,2300)
  };
  button.onclick=e=>{
   if(!button.isConnected||button.disabled||e?.detail&&button.dataset.miss)return;
   clearPreview();return turn(s,k)
  }
 }
 function begin(id){
  const s=cup||(match?exhibitionState(i,id,match.foe):circuitState(i,id));
  if(match?.run)Object.assign(s,match.run);
  if(match?.captain)s.captain=true;
  if(match?.practice)Object.assign(s,{practice:true,max:108,hp:108,rival:108,sparks:2});
  if(cup)s.lock=false;
  if(match?.showdown)Object.assign(s,{showdown:true,sparks:2});
  for(const n of [s.id,s.foe])wildRush.warm(n,!!match&&hasCoilPose(n));
  const actor=(n,own)=>match?exhibitionFigure(n,own,own?s.usRaised:s.themRaised):figure({id:n},own);
  put('fight',`<div class="fight fill trialFight${match?' freeFight':''}${cup?' relayFight':''}">
   <div id="field" class="arenaPreview ${motionLow?'stageStill':''}" style="background-image:url(${islandArena(i)})">
    ${arenaScenery(i)}<div class="trialBoard">${meter(id,true)}${menu(cup?'Leave Cup battle':match?.showdown?'Return to Showdown':match?'Return to matchup':'Leave trial')}${meter(s.foe,false)}</div>
    <div id="duelPlane"><div class="fighter" id="enemy">${actor(s.foe,false)}</div><div class="fighter" id="friend">${actor(id,true)}</div><div id="vfx"></div></div>
    <div class="trialTell" id="trialTell" aria-live="polite"></div>
   </div>
   <footer class="trialMenu">
    <div class="trialRow"><b id="trialRound"></b>${cup?'<button id="relaySwap" aria-keyshortcuts="4">Switch</button>':'<span class="trialTip">Hold to preview</span>'}<span id="trialEnergy"></span></div>
    <div class="trialButtons">${commands.map((label,k)=>`<button id="trialAction${k}" aria-keyshortcuts="${k+1}"><kbd aria-hidden="true">${k+1}</kbd>${jewel([0,7,affinity[id]][k])}<div><b>${label}</b><small id="trialHint${k}"></small></div></button>`).join('')}</div>
   </footer>
  </div>`,match?leaveMatch:()=>go(i),'trialAction0');
  current=s;s.stage=$('field');
  if(typeof heft!=='undefined')heft.size(s.id,s.foe);
  $('isleRoot').tabIndex=-1;
  for(let k=0;k<3;k++)commandButton(s,k);
  if(cup)$('relaySwap').onclick=()=>{if(usable(s)&&relayCanSwitch(s))bench(s)};
  if(match)warmForms(s);
  update(s)
 }
 function health(s){
  for(const [key,n,max] of [['Us',s.hp,cup?120:s.custom?s.max:100],['Them',s.rival,s.max]]){
   $('trialNum'+key).textContent=n+' / '+max;
   const hp=$('trialHP'+key).style;
   hp.width=n*100/max+'%';hp.backgroundColor=n*4<=max?'#ff765a':n*2<=max?'#ffc362':'#5be4b8'
  }
 }
 function update(s){
  const {heavy,ward,awake,damage,heal}=trialIntent(s);
  // Ward and drain can lift the opponent back above half health.
  if(!s.custom)s.stage.classList.toggle('mythAwake',awake);
  health(s);
  const hazard=s.custom?'':i===5?' & spark theft':i===6?' & drain':'';
  $('trialTell').textContent=`${awake?'Crowned · ':''}${ward?'Ward · Blocks strikes & heals '+heal:heavy?'Heavy hit · '+damage+' damage':'Quick hit · '+damage+' damage'+hazard}`;
  $('trialTell').className='trialTell'+(heavy?' trialDanger':'');
  $('trialRound').textContent=areas[i].n+' · Round '+(s.round+1);
  $('trialEnergy').innerHTML=`Sparks ${s.sparks}/3 ${[1,2,3].map(n=>`<i class="${n<=s.sparks?'lit':''}"></i>`).join('')}`;
  $('trialHint0').textContent=ward?'Blocked':trialOutcome(s,0).dealt+' damage';
  $('trialHint1').textContent=heavy?'Counter 12':ward?s.sparks===3?'At full charge':'+1 spark':'Lose 3 HP';
  $('trialHint2').textContent=s.sparks<2?s.sparks===1?'Need 1 spark':'Need 2 sparks':trialOutcome(s,2).dealt+' damage';
  for(let k=0;k<3;k++)$('trialAction'+k).disabled=k===2&&s.sparks<2;
  if(s.runTitle)$('trialTagThem').textContent=s.runTitle+' · '+types[affinity[s.foe]];
  if(s.captain)$('trialTagThem').textContent=trailCircuit.data(i).name+' · '+types[affinity[s.foe]];
  if(s.practice)sparHint(s);
  if(s.showdown&&!s.round){
   $('trialTell').textContent='Heavy hit · '+damage+' damage. Guard or trade signatures.';
   $('trialAction2').classList.add('sparGuide')
  }else if(s.showdown)$('trialAction2').classList.remove('sparGuide');
  if(cup)relayHUD(s)
 }
 async function transformFighter(s,own,id,src){
  const key=own?'usRaised':'themRaised',form=mythicArt(id)?'Crowned':'Awakened';
  s[key]=true;
  $('trialTag'+(own?'Us':'Them')).textContent=cup?relayLabel(s,own):(own?'You':'Rival')+' · '+form;
  $('trialTell').textContent=names[id]+' takes its '+form+' form!';
  src.innerHTML=exhibitionFigure(id,own,true);
  if(!quick&&!motionLow){
   src.style.setProperty('--formInk',accents[affinity[id]]);
   src.classList.add('trialRise')
  }
  battleSfx.rise();
  await wait(motionLow?380:680);
  src.classList.remove('trialRise')
 }
 async function hit(s,own,burst,block,change,out=null){
  const src=$(own?'friend':'enemy'),dst=$(own?'enemy':'friend');
  const id=own?s.id:s.foe,targetId=own?s.foe:s.id;
  if(s.custom&&burst&&!(own?s.usRaised:s.themRaised)&&(mythicArt(id)||finalStarter(id))){
   await transformFighter(s,own,id,src);
   if(!usable(s))return
  }
  const m={...(burst?moves['s'+id]:moves.tap),key:burst?'s'+id:'tap',t:affinity[id],p:burst?78:40};
  const big=burst&&!quick&&!motionLow&&typeof requestAnimationFrame==='function'&&src.getBoundingClientRect;
  const guard=block&&dst.querySelector('.actor');
  if(guard)guard.classList.add('braced');
  if(s.custom)$('trialTell').className='trialTell';
  $('trialTell').textContent=(s.custom?(own?'You':'Rival'):names[id])+' · '+(burst?(m.name||'Signature'):'Strike');
  // Counters are automatic. Every other unblocked exchange can be timed.
  const ring=out&&!block&&typeof pulse!=='undefined'?pulse.open({own,type:m.t,tempo:pulse.rhythm(own,m,id,burst),hit:big?pulse.contact(own,m,id,true,false,true):battleMotion.hit}):null;
  if(ring){await ring.lead;if(!usable(s))return}
  const special=big&&wildRush.play(own,id,targetId,block,true);
  if(special)await special;
  else if(big){
   battleMotion.pose(src,305,844,id);
   await playFinale(own,m,block,{id,targetId})
  }else{
   const plan=battleMotion.windup(src,dst,id,m,own,burst,block);
   fieldEffect(src,dst,m.t,burst,false,false,burst?id:0,plan);
   battleSfx.launch(m.t,burst,plan?.melee);
   await wait(battleMotion.hit);
   if(!usable(s))return;
   if(plan)battleMotion.respond(dst,targetId,plan)
  }
  if(!usable(s))return;
  if(ring)timedOutcome(s,out,own,pulse.land(ring),burst);
  const prev=own?s.rival:s.hp;
  change();health(s);
  if(!(own?s.rival:s.hp)){battleCoda.down(!own,targetId,m.t);dst.classList.add("ko")}
  const delta=prev-(own?s.rival:s.hp);
  const pop=document.createElement('div');pop.className='trialPop';pop.textContent=block&&!delta?'Guard':delta>0?'−'+delta:'+'+(-delta);
  dst.append(pop);if(!big)battleSfx.impact(m.t,burst,block);
  await wait(big?555:battleMotion.duration-battleMotion.hit+115);
  pop.remove();if(guard)guard.classList.remove('braced')
 }
 async function turn(s,k){
  if(!usable(s)||s.lock||k===2&&s.sparks<2)return;
  s.lock=true;
  if(cup)$('relaySwap').disabled=true;
  const root=$('isleRoot'),restoreFocus=document.activeElement===$('trialAction'+k);
  if(restoreFocus)root.focus({preventScroll:true});
  for(let n=0;n<3;n++)$('trialAction'+n).disabled=true;
  const {ward,heavy,awake}=trialIntent(s),out=trialOutcome(s,k);
  if(s.practice&&out.burst)s.usedSignature=true;
  if(!out.guard){
   await hit(s,true,out.burst,ward&&!out.burst,()=>{s.rival=out.enemy},out);
   if(!usable(s))return
  }
  // The rival still hits the guard before a finishing counter lands.
  if((out.enemy||out.counter)&&!ward){
   await hit(s,false,heavy,out.guard,()=>{s.hp=out.hp},out);
   if(!usable(s))return
  }
  if(out.counter){
   await hit(s,true,false,false,()=>{s.rival=out.enemy});
   if(!usable(s))return
  }
  if(ward&&!out.burst){
   $('trialTell').textContent=names[s.foe]+' · Ward restored HP';
   const actor=$('enemy').querySelector('.actor');
   actor.classList.add('braced');battleSfx.settle();
   s.rival=out.rival;health(s);await wait(550);
   if(!usable(s))return;
   actor.classList.remove('braced')
  }
  s.round++;s.sparks=out.sparks;s.rival=out.rival;s.hp=out.hp;health(s);
  if(cup){
   const next=relayAdvance(s);
   if(next==='choose')return bench(s);
   if(next==='continue')return begin(s.id);
   if(next){current=null;esc=null;return match.finish(next)}
  }else if(!s.rival||!s.hp)return result(s);
  if(!s.custom&&!awake&&trialIntent(s).awake){
   s.stage.classList.add('mythAwake');
   $('trialTell').textContent=names[s.foe]+' takes its Crowned form!';
   battleSfx.rise();await wait(1050);
   if(!usable(s))return
  }
  s.lock=false;update(s);
  if(restoreFocus&&[document.body,root].includes(document.activeElement))$('trialAction'+(k===2?0:k)).focus({preventScroll:true})
 }
 function exhibitionResult(s){
  const won=s.rival===0,winner=won?s.id:s.foe,remaining=won?s.hp:s.rival;
  if(won)battleSfx.rise();
  const summary=(won?'Your ':'Rival ')+names[winner]+' finished with '+remaining+' HP after '+s.round+' rounds.';
  put('result',`${scene()}${dust()}<div class="trialCentre"><article class="islePanel trialEnd freeResult">
   <header>${menu('Return to matchup')}<span class="isleCode">${areas[i].n} · Exhibition</span></header>
   ${trialPortrait(winner,won?s.usRaised:s.themRaised)}
   <h2>${won?'Victory':'Defeat'}</h2>
   <p>${summary}</p>
   ${won?'':'<small>Guard heavy hits to counter and earn two sparks. A signature breaks through a ward.</small>'}
   <button id="trialContinue" class="isleGold">Rematch</button>
   <button id="trialOther">Change matchup</button>
  </article></div>`,leaveMatch,'trialContinue');
  $('trialContinue').onclick=()=>begin(s.id);
  $('trialOther').onclick=leaveMatch
 }
 function result(s){
  if(s.practice||s.showdown||s.captain||s.runTitle){current=null;esc=null;return match.complete(s)}
  if(s.custom)return exhibitionResult(s);
  const won=s.rival===0;
  if(won)circuitWins.add(i);
  if(won)battleSfx.rise();
  put('result',`${scene()}<div class="trialCentre"><article class="islePanel trialEnd">
   <header>${menu('Back to islands')}<span class="isleCode">${areas[i].n} · Keeper trial</span></header>
   <img src="${face(won?'laughing':'resolved')}" alt="${areas[i].keeper}">
   <h2>${won?circuitWins.size===8?'Eight islands conquered':'Trial cleared':'Try another tactic'}</h2>
   <p>${won?names[s.id]+' beat '+names[s.foe]+' in '+s.round+' rounds with '+s.hp+' HP left.':islandTrials[i][4]}</p>
   <button id="trialContinue" class="isleGold">${won?'Next island':'Rematch'}</button>
   <button id="trialOther">Change partner</button>
  </article></div>`,()=>go(i),'trialContinue');
  $('trialContinue').onclick=()=>won?go(i+1):begin(s.id);
  $('trialOther').onclick=choosePartner
 }
 if(match)begin(match.id);
 else go(start)
}

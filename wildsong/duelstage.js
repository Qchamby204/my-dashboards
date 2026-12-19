'use strict';

// Visuals for a real encounter belong to the current screen. Never enqueue a
// turn, hold input during an entrance, or persist an animation in the battle.
const duelStageArt=(()=>{
 const card=t=>`--tech:url(battle/${t}.webp);--tone:${cols[t]};--flare:${accents[t]}`;
 const gem=t=>`<img class="stageGem" src="enamel/${t}.webp" alt="">`;
 function heading(e){
  const place=fieldId(),weather=B.current?(waveType()===3?'Tide ↑':'Gale ↑'):B.shower?'Tide ↑':'';
  const line=[B.veteran?'Vet':B.standard?'Std':'','Turn '+B.turn,weather,
   wild()?S.caught.includes(e.id)?'Recorded':'New species':''].filter(Boolean).join(' · ');
  const partyMark=wild()?'':`<span class="stagePips" aria-label="${B.foes.filter(f=>f.hp).length} of ${B.foes.length} remaining">${B.foes.map(f=>'<i class="'+(f.hp?'active':'')+'"></i>').join('')}</span>`;
  return `<img class="stageSeal${B.kind==='trailCaptain'?' tcSeal':''}" alt="" src="${B.kind==='trailCaptain'?trailCircuit.portrait(place):crestArt(place)}"><div class="stageMeet"><strong>${B.title}</strong><div>${line}${partyMark}</div></div>`
 }
 function life(m,own){
  const t=affinity[m.id];
  return `<div class="box life" style="--affinity:${cols[t]};--aura:${accents[t]}">
   <div class="stageVitals">${gem(t)}<b>${name(m)}</b><span class="lv">Lv. ${m.lv}</span></div>
   ${reportHP(m,own)}
   <div class="stageNumbers"><span>${types[t]}</span><span class="num">${m.hp} / ${maxhp(m)} HP</span></div>
   ${own?'<div class="exp"><i style="width:'+m.xp+'%"></i></div>':''}</div>`
 }
 function outlook(){
  const warning=windTell(),relay=livePass(),intent=practiceHint();
  return `<div class="stageOutlook">
   <button class="forecast" title="See battle plan" aria-label="Battle plan and damage estimates" onclick="tacticsMenu()">${intent||'Battle plan'}${ico('arrow')}</button>
   ${warning?'<button class="windTell" onclick="tacticsMenu()">'+warning+'</button>':''}
   ${relay?'<button class="windTell passReady" onclick="teamUI()">'+passNames[relay]+' · Switch now</button>':''}
  </div>`
 }
 // The world has just been hidden by playMode. Project the last frame
 // at the original position before following the hero into the field.
 // A short independent dissolve lets the move buttons work from frame one.
 function approach(field,el,grass){
  const world=$('world'),w=field.clientWidth,h=field.clientHeight;
  if(!el?.isConnected||!world?.width||!world.height||!(w>0&&h>0)||!onMainland())return;
  const fullHeight=w*world.height/world.width;
  if(fullHeight<h-1)return;
  const ratio=Math.min(1,Math.sqrt(570000/(w*fullHeight)),world.width/w);
  const shot=document.createElement('canvas');
  shot.width=Math.max(1,Math.round(w*ratio));shot.height=Math.max(1,Math.round(fullHeight*ratio));
  const z=shot.getContext('2d');
  if(!z?.drawImage)return;
  shot.style.setProperty('--track-y',((h-fullHeight)*.55).toFixed(2)+'px');
  // Keep the hero in view on phones, where the commands take up much of
  // the lower half. A failed canvas copy must never affect an encounter.
  try{
   z.drawImage(world,0,0,world.width,world.height,0,0,shot.width,shot.height)
  }catch{return}
  shot.className='arrivalWorld';el.classList.add('fromCoast');
  el.append(shot);
  const blades=grass&&harbourIllustrations.get('architecture/'+S.i+'-grass.webp');
  if(blades?.naturalWidth){
   for(const side of ['West','East']){
    const stand=blades.cloneNode();
    stand.alt='';stand.className='arrivalGrass drift'+side;el.append(stand)
   }
  }
  const breeze=document.createElement('div');breeze.className='arrivalBreeze';
  breeze.innerHTML=Array.from({length:8},(_,i)=>{
   const sign=i%2?-1:1;
   return '<i style="--dx:'+sign*(24+(i*17)%32)+'%;--rise:'+((i*31)%72-36)+'%;--turn:'+sign*(84+i*28)+'deg;--lag:'+(i*23)+'ms"></i>'
  }).join('');
  el.append(breeze)
 }
 // Upgrade one visible portrait only when the replacement has decoded.
 // Neither a failed request nor a stale callback can clear a good frame.
 function portraits(host,artwork){
  if(!host?.isConnected)return;
  const battle=B,token=seq;
  let top=-1;
  for(const [rank,im] of artwork.entries()){
   if(!im)continue;
   const show=()=>{
    if(!host.isConnected||battle!==B||seq!==token||rank<=top||!im.naturalWidth||motionLow||quick)return;
    top=rank;host.dataset.portrait=String(rank)
   };
   if(im.complete&&im.naturalWidth)show();
   else if(im.decode)im.decode().then(show,()=>{});
   else im.addEventListener?.('load',show,{once:true})
  }
 }
 function leadIn(field,el,id,grass){
  if(!el?.isConnected||!el.classList?.contains?.('versus'))return;
  el.setAttribute('aria-hidden','true');
  approach(field,el,grass);
  const rush=el.querySelector('.wildRush');
  if(rush)portraits(rush,[rush.querySelector('.arrivalThumb'),rush.querySelector('.arrivalStrike')]);
  else{
   // A challenger with a slow-loading portrait can still introduce
   // their lead. The complete character takes over as soon as it loads.
   const rival=el.querySelector('.duelFaces.other'),face=rival?.querySelector('img');
   if(rival&&!face?.naturalWidth){
    const lead=document.createElement('img');
    lead.alt='';lead.className='arrivalRival';lead.src=wildlingThumb(id);
    rival.append(lead);portraits(rival,[lead,face])
   }
  }
  // The thumbnail can outlive the banner if the larger battle art takes
  // longer to arrive. Its lifetime follows this actor, even on a swap.
  const actor=$('enemy')?.querySelector?.('.actor'),still=actor?.querySelector?.('.idle');
  if(still&&!still.naturalWidth&&!actor.classList.contains('restDrawn')){
   const stand=document.createElement('img');
   stand.className='arrivalStand';stand.alt='';stand.src=wildlingThumb(id);
   actor.prepend(stand);
   still.addEventListener('load',()=>stand.remove(),{once:true})
  }
 }
 function enter(kind){
  if(motionLow||quick||!B)return;
  const field=$('field'),t=affinity[opponent().id],a=affinity[ally().id];
  if(!wild()){
   field.style.setProperty('--left-art','url(battle/'+a+'.webp)');
   field.style.setProperty('--right-art','url(battle/'+t+'.webp)');
   showRival(kind);
   leadIn(field,field.querySelector?.('.versus'),opponent().id,false);return
  }
  const el=document.createElement('div'),enemy=opponent();
  el.className='versus stageWild'+(legendFight()?' grand':'');
  el.setAttribute('aria-hidden','true');
  el.innerHTML=`<div class="wildSlice" style="${card(t)}">
   <div class="wildCall"><small>${legendFight()?'Legendary':enemy.glow?'Glowing':B.rare?'Rare encounter':'Wild encounter'}</small>
   <strong>${name(enemy)}</strong><span>${gem(t)}${types[t]} · Lv. ${enemy.lv}</span></div>
   <span class="wildRush"><span class="arrivalSeal">${ico(jewelIcons[t])}</span>
    <img class="arrivalThumb" src="${wildlingThumb(enemy.id)}" alt="">
    <img class="arrivalStrike" src="${attackArt(enemy.id)}" alt=""></span></div>`;
  field.append(el);leadIn(field,el,enemy.id,kind==='wild'&&!legendFight());
  setTimeout(()=>el.remove(),legendFight()?1550:960)
 }
 // As a move launches, the inactive command bank becomes a live move card.
 // It stays above the commands through the hit redraw. Only the source
 // that created this card can dismiss it, even if the arena changes.
 function cast(own,actor,m){
  if(!busy||quick||motionLow||!B||typeof requestAnimationFrame!=='function')return;
  const strip=document.createElement('div'),t=m.t??affinity[actor.id];
  // cast runs just before fx applies the signature's Crowned state.
  const alternate=mythicArt(actor.id)?(own?!!m.finale||mythicRaised(actor.id,m.key):!!B.lowCall):own&&isAscended(actor);
  strip.className='stageCast '+(own?'fromUs':'fromThem');
  strip.setAttribute('aria-hidden','true');
  strip.innerHTML=`<div class="stagePlate" style="${card(t)}">
   <img class="stageCut" src="${attackArt(actor.id,alternate)}" alt="">
   <div class="stageTechnique"><span>${gem(t)}${name(actor)}${m.finale?' · Surge':''}</span>
   <strong>${m.name}</strong></div></div>`;
  $('stageBank').append(strip);return strip
 }
 return {card,heading,life,outlook,enter,cast}
})();

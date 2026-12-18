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
  return `<img class="stageSeal" alt="" src="${crestArt(place)}"><div class="stageMeet"><strong>${B.title}</strong><div>${line}${partyMark}</div></div>`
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
 function enter(kind){
  if(motionLow||quick||!B)return;
  const field=$('field'),t=affinity[opponent().id],a=affinity[ally().id];
  if(!wild()){
   field.style.setProperty('--left-art','url(battle/'+a+'.webp)');
   field.style.setProperty('--right-art','url(battle/'+t+'.webp)');
   showRival(kind);return
  }
  const el=document.createElement('div'),enemy=opponent();
  el.className='versus stageWild'+(legendFight()?' grand':'');
  el.setAttribute('aria-hidden','true');
  el.innerHTML=`<div class="wildSlice" style="${card(t)}">
   <div class="wildCall"><small>${legendFight()?'Legendary':enemy.glow?'Glowing':B.rare?'Rare encounter':'Wild encounter'}</small>
   <strong>${name(enemy)}</strong><span>${gem(t)}${types[t]} · Lv. ${enemy.lv}</span></div>
   <img class="wildRush" src="${attackArt(enemy.id)}" alt=""></div>`;
  field.append(el);setTimeout(()=>el.remove(),legendFight()?1550:960)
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
   <div class="stageTechnique"><span>${gem(t)}${name(actor)}${m.finale?' · Finale':''}</span>
   <strong>${m.name}</strong></div></div>`;
  $('stageBank').append(strip);return strip
 }
 return {card,heading,life,outlook,enter,cast}
})();

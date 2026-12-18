'use strict';
let stick=null,stickDirection=-1;
function stopStick(){
 if(stick?.ring)stick.ring.remove();
 stick=null;stickDirection=-1
}
function bindStick(){
 canvas.addEventListener('pointerdown',e=>{
 if(mode!=='map'||over.innerHTML||busy||stick||e.button!==0)return;
 canvas.setPointerCapture?.(e.pointerId);
 stick={x:e.clientX,y:e.clientY,id:e.pointerId};path=[];targetTile=null;onArrival=null;routeFeedback()
 });
 canvas.addEventListener('pointermove',e=>{
 if(!stick||stick.id!==e.pointerId)return;
 if(over.innerHTML||mode!=='map'||busy)return stopStick();
 const dx=e.clientX-stick.x,dy=e.clientY-stick.y,d=Math.hypot(dx,dy);
 if(!stick.ring&&d<11)return;
 if(!stick.ring){
 const el=stick.ring=document.createElement('div');el.className='steer';el.innerHTML='<i></i>';
 el.style.left=stick.x+'px';el.style.top=stick.y+'px';$('sparks').append(el)
 }
 stickDirection=d<10?-1:Math.abs(dx)>Math.abs(dy)?dx>0?3:1:dy>0?0:2;
 const f=Math.min(1,32/(d||1));stick.ring.firstChild.style.transform='translate('+dx*f+'px,'+dy*f+'px)'
 });
 canvas.addEventListener('pointerup',e=>{if(stick?.id!==e.pointerId)return;let tap=!stick.ring;stopStick();if(tap)mapTap(e)});
 canvas.addEventListener('pointercancel',stopStick);canvas.addEventListener('lostpointercapture',stopStick);window.addEventListener('blur',stopStick)
}
function railWeather(t,X,Y,u){
 c.save();
 for(let j=0;j<6;j++){
 const age=(t/1900+j/6)%1;
 c.fillStyle='rgba(255,252,221,'+(.62*(1-age))+')';c.beginPath();c.arc(X(22+.56*age+Math.sin(age*8)*.07),Y(22.45-2.55*age),u*(.06+age*.33),0,Math.PI*2);c.fill()
 }
 c.restore()
}
function ticketButton(){return '<button class="ticketLink" onclick="starMap()">'+ico('train')+'<span>The Starline<small>'+(S.flags.mailbag?stamps()+' of 8 letters delivered':'A mailbag from the Great Squall')+'</small></span>'+ico('arrow')+'</button>'}
function heroTools(){
 if(onSounding()||onMainland()&&S.i>=5&&canSurvey(S.i-5))return surveyBadge();
 if(vaultMode||isPassage()||onVoltridgeRoute()||!railMode()&&!S.flags.taught&&!S.crests)return '';
 return '<button class="railPass dark" onclick="starMap()">'+ico('train')+' Starline'+(!S.flags.mailbag?'<i></i>':'')+'</button>'
}
let filter='all',guideY=0,findWord='',findType=0,findIsland=-1;
const bookId=id=>'#'+String(id).padStart(3,'0');
const bookSeen=id=>S.seen.includes(id),bookOwn=id=>S.caught.includes(id)||id===50&&!!S.flags.orisonFreed;
const guideCount=()=>S.caught.length+Number(!!S.flags.orisonFreed&&!S.caught.includes(50));
function ancestry(id){
 if(id===110||id===111)return [109,id];
 let a=id;while(ev[a-1])a--;
 const ids=[a];while(ev[a])ids.push(++a);
 return ids
}
function regionsOf(id){
 if(id>=142)return [freshDex[id-142].isle,...(S?.flags?.coda?areas.flatMap((_,i)=>migratingGuest(i)===id?[i]:[]):[])];
 if(id>=133)return [3];
 if(id>=124)return [2];
 if(id>=115)return [1];
 if(id>=109)return [0];
 let base=ancestry(id)[0];
 if(family(id))return [family(id)[0]];
 if(secretId(id))return [legendById(id).isle];
 if(id===50)return [7];
 return areas.flatMap((a,i)=>a.w.includes(id)||a.rare===id||a.w.includes(base)||a.rare===base?[i]:[])
}
function trackable(id){
 if(onMainland()&&id>0&&id===migratingGuest())return true;
 if(id>=142)return onMainland()&&freshDex[id-142].isle===S.i&&(id>=276?eligible(legendById(id))&&!pact(id):bloomIndex[id].first===id);
 if(id>=133)return atFern()&&(id===141?canMeetStag():id%2===1||!!S.fern?.ending&&S.crests>=4);
 if(id>=124)return cinderCoast()&&(id===132?!!S.cinder?.ending&&S.crests>=3&&!bookOwn(id)&&hasGlassNotes():id%2===0||!!S.cinder?.ending&&S.crests>=3);
 if(id===123)return keyCoast()&&S.crests>=2&&S.coral?.ending&&starCount()===3&&!bookOwn(id);
 if(id>=115)return keyCoast()&&(id%2===1||[116,118,120,122].includes(id)&&S.crests>=2);
 if(id>=109)return bellCoast()&&![110,111].includes(id);
 if(isPassage()||vaultMode)return false;
 if(railMode())return starBases(S.i).includes(id);
 return starBases(S.i).includes(id)||locationData().w.includes(id)||locationData().rare===id||(has('lantern')&&shoals[S.i].includes(id)&&(shoals[S.i][0]===id||S.crests>S.i))
}
function guideUI(restore=false){
 if(!restore){filter='all';findWord='';findType=0;findIsland=-1;guideY=0}
 let menu='<div class="catalogue"><div class="line"><h3>'+guideCount()+' / '+speciesTotal+' recorded</h3><small>'+S.seen.length+' seen</small></div><div class="bookProgress"><i style="width:'+(guideCount()/speciesTotal*100)+'%"></i></div><div class="indexTools"><input type="search" id="guideFind" value="'+safeText(findWord)+'" placeholder="Search by name or number" aria-label="Search guide" oninput="findWord=this.value;drawIndex()">'+
 '<select aria-label="Type" onchange="findType=+this.value;drawIndex()">'+types.map((t,j)=>'<option value="'+j+'" '+(j===findType?'selected':'')+'>'+(j?t:'All types')+'</option>').join('')+'</select>'+
 '<select aria-label="Island" onchange="findIsland=+this.value;drawIndex()"><option value="-1">All islands</option>'+areas.map((a,j)=>'<option '+(j===findIsland?'selected':'')+' value="'+j+'">'+a.n+'</option>').join('')+'</select></div><div class="bookTabs" id="bookTabs"></div></div>';
 modal('Field guide',menu+'<div class="stack"><div class="line"><small id="nFound"></small><button class="txtLink" onclick="tales()">'+ico('star')+' Legends '+legendTotal()+'/14</button><button class="txtLink" onclick="matchups(()=>guideUI(true))">Types</button></div><button class="ccLink" onclick="familyGuide()"><b>Families</b><span>38 new paths • 3 &amp; 4 stages</span></button><div class="entries" id="guideGrid"></div><div id="emptyGuide"></div></div>',closeUI,true);
 drawIndex();if(restore)over.querySelector('.scroll').scrollTop=guideY
}
function setFilter(f){filter=f;drawIndex()}
function drawIndex(){
 const q=findWord.trim().toLowerCase().replace(/^#/,'');
 const ids=names.map((_,i)=>i).slice(1).filter(id=>(filter==='all'||(filter==='here'?trackable(id):filter==='own'?bookOwn(id):!bookOwn(id)))&&(!findType||affinity[id]===findType)&&(findIsland===-1||regionsOf(id).includes(findIsland))&&(!q||bookId(id).includes(q)||(bookSeen(id)&&names[id].toLowerCase().includes(q))));
 $('bookTabs').innerHTML=['All','Recorded','Missing','Nearby'].map((n,j)=>'<button class="'+(filter===['all','own','miss','here'][j]?'selected':'')+'" onclick="setFilter(\''+['all','own','miss','here'][j]+'\')">'+n+'</button>').join('');
 $('nFound').innerHTML=grassStatus()||ids.length+' shown';
 $('guideGrid').innerHTML=ids.map(id=>`<button onclick="entry(${id})" class="entry ${bookSeen(id)?'':'unknown'} ${bookOwn(id)?'owned':''}" style="--tone:${cols[affinity[id]]}"><div class="line"><small>${bookId(id)}</small>${bookOwn(id)?ico('check'):''}</div><img src="${wildlingThumb(id)}" alt="" loading="lazy"><div>${bookSeen(id)?names[id]:'???'}</div></button>`).join('');
 $('emptyGuide').innerHTML=ids.length?'':'<p class="center">'+(filter==='here'&&vaultMode?'Return to the coast to look for wildlings.':'No matches in this view.')+'</p>'+btn('Clear filters','guideUI()','small wide mt');
 over.querySelector('.scroll').scrollTop=0
}
function lineageStrip(id,clickable=true){
 if(bloomIndex[id])return longStrip(id,clickable);
 if(id>=109&&id<=111)return owlLine(id,clickable);
 let ids=ancestry(id);if(ids.length===1)return '';
 return '<div class="lineage">'+ids.map((k,j)=>(j?'<span>Lv. '+ev[k-1]+ico('arrow')+'</span>':'')+'<button '+(clickable?'onclick="entry('+k+',true)"':'tabindex="-1"')+' class="'+(id===k?'current ':'')+(bookSeen(k)?'':'unknown')+'">'+img(k,'','')+'<small>'+(bookSeen(k)?names[k]:bookId(k))+'</small></button>').join('')+'</div>'
}
function entry(id,keep=false){
 if(!keep)guideY=over.querySelector('.scroll').scrollTop;
 const seen=bookSeen(id),t=affinity[id],s=moves['s'+id],f=family(id),i=regionsOf(id)[0],native=Number.isInteger(i);
 const bg=f?stopArt(i):secretId(id)&&seen?lairArt(id):guideBackdrop(id);
 const jump=id>=276?btn('Seven Crowns','crownPage('+id+')','sea'):id>=142?btn('Find family','familyGuide('+i+','+id+')','sea'):id>=133?(atFern()?btn('Fernwild grove','fernBook()','sea'):''):id>=124?(cinderCoast()?btn('Glassbird Express','cinderBook()','sea'):''):id>=115?(keyCoast()?btn('Coral Key','keyBook()','sea'):''):id>=109&&bellCoast()?btn('Bellhaven','portBoard()','sea'):isPassage()?btn('Trail map','islandMap()','small'):!vaultMode&&!railMode()&&shoals[S.i].includes(id)?btn('Lantern Run','coveIntro()','small sea'):!vaultMode&&!railMode()&&locationData().w.includes(id)?btn('Track on coast','trackShore('+id+')','small sea'):!vaultMode&&!railMode()&&locationData().rare===id?btn('Echo stone',"go('stone')",'small sea'):f&&i<=S.crests&&!vaultMode?railMode()&&S.i===i?btn('Track '+(bookSeen(familyStart(id))?names[familyStart(id)]:'the first form'),'trackLocal('+familyStart(id)+')','sea small'):btn(ico('train')+' '+stops[i].name,'boardFromBook('+i+')','sea small'):secretId(id)?btn('Legend clues','tale('+id+')','small'):'';
 openFolio({id,seen,t,s,f,i,bg,jump:grassLink(id)+jump})
}
function boardFromBook(i){if(!S.flags.mailbag)return starMap();travelRail(i)}
function bestMatchup(m){
 const target=affinity[opponent().id];
 return Math.max(0,...m.skills.filter(k=>moves[k].p&&useLeft(m,k)>0).map(k=>strong(moves[k].t,target)))
}
// The saved handoff flag lasts until a choice is made, including across a reload.
function promptLead(){
 if(!ally().hp)return teamUI();
 if(!swapFree())return;
 const foe=opponent(),lead=B.ally;
 const row=(m,i)=>{
  const keep=i===lead,eff=bestMatchup(m);
  const hint=eff>1?'Strong move':eff===0?'No attacks':eff<1?'Resisted':'Neutral';
  return `<button class="leadOption ${keep?'stay':''}" onclick="chooseLead(${i})">
   ${img(m.id)}<div class="leadData">
    <div class="line"><b>${name(m)}</b><small>Lv. ${m.lv}</small></div>
    ${hpbar(m)}<div class="line">${type(affinity[m.id])}<small>${m.hp}/${maxhp(m)} HP</small></div>
    ${switchReadout(m)}
   </div>
   <div class="leadAction"><b>${keep?'Keep':'Switch'}${ico('arrow')}</b><small class="${eff>1?'strongMove':''}">${hint}</small></div>
  </button>`
 };
 const options=party().map((m,i)=>i!==lead&&m.hp?row(m,i):'').join('');
 modal('Choose your lead',`<div class="handoff">
  <div class="nextFoe">${img(foe.id)}<div><small>Up next · Lv. ${foe.lv}</small><h3>${name(foe)}</h3></div>${type(affinity[foe.id])}</div>
  ${B.kind==='undertow'||B.kind==='spectre'?'<small>'+safeText(B.log)+'</small>':''}
  ${row(ally(),lead)}
  <div class="freeChoice">Switch for free</div>
  ${options}
 </div>`,()=>chooseLead(lead));
 over.querySelector('.leadOption.stay')?.focus?.({preventScroll:true})
}
async function chooseLead(i){
 if(!B||busy||!swapFree()||!ally().hp||!party()[i]?.hp)return;
 if(i===B.ally){
  B.handoff=false;closeUI();updateBattle();save()
 }else await turn('swap',i);
 if(B.index===B.foes.length-1)lastPartner()
}
function teamUI(){
 if(busy)return;
 let forced=B&&!ally().hp;
 const intro=B?(forced?'Choose a replacement. Your rival waits.':swapFree()?'You can switch for free before the next move.':'Switching takes a turn. Harmony carries over.'):'Choose a wildling to change its moves or make it your lead.';
 const cards=party().map((m,i)=>{
 const active=B?B.ally===i:m===lead(),disabled=B&&(!m.hp||active),t=affinity[m.id];
 const effect=B?bestMatchup(m):1;
 return `<button class="companion ${m.glow?'glow':''} ${active?'active':''}" style="--tone:${cols[t]}" onclick="${B?"turn('swap',"+i+")":"detail("+i+")"}" ${disabled?'disabled':''}><div class="partnerArt">${img(m.id)}${active?'<span>Lead</span>':''}</div><div class="grow"><div class="line"><b>${name(m)}</b><small>Lv. ${m.lv}</small></div>${hpbar(m)}<div class="line">${type(t)}<small>${m.hp?m.hp+' / '+maxhp(m):'Fainted'}</small></div>
 ${B?'<small>'+(effect>1?'Has a strong move':effect===0?'Out of attacks':effect<1?'Attacks resisted':'Neutral matchup')+'</small>'+switchReadout(m):'<div class="partnerXP"><i style="width:'+m.xp+'%"></i></div><small>'+(m.lv===60?'Max level':(100-m.xp)+' XP to level up')+(ev[m.id]?' • Evolves at '+ev[m.id]:'')+'</small><small class="infoTag">'+(m.nick?names[m.id]+' • ':'')+(instincts[m.instinct]?.[0]||'')+(keepsakes[m.relic]?' • '+keepsakes[m.relic][0]:'')+'</small>'}</div></button>`
 }).join('');
 modal(forced?'Next wildling':'Party • '+party().length+(B?.squad?'/3':'/6'),'<div class="stack"><small>'+intro+'</small>'+(B&&!forced?switchPlan():'')+'<div class="teamRows">'+cards+'</div>'+(B?'':btn(ico('heart')+' Companions','companions()','small sea')+'<div class="grid partyActions">'+btn('Reserve • '+S.reserve.length,'reserveUI()','small sea',!S.reserve.length)+btn(ico('note')+' Whistle','composer()','small')+'</div>')+'</div>',forced?null:closeUI,true)
}

// A short call in the species' family key. Successive forms answer in a lower octave.
function cry(id,sample=false){
 const base=ancestry(id)[0],keys=typeof familyCall==='function'?familyCall(id):tunes[base%3];
 const voice=['marimba','flute','reed','bell','whistle','harp','felt','bell','voices','flute'][affinity[id]]||'marimba';
 const gap=sample?.19:.112,depth=tier(id)>=2 ? .5 : 1;
 if(sample)showPitch(keys,gap);
 if(sound)keys.forEach((k,j)=>{
  const freq=pipes[k]*depth,last=j===keys.length-1;
  // Keep the family's sung contour, even as its voice matures.
  seaScore.fx(voice,freq,last?.39:gap*1.51,.104,j*gap,last?(base%5-2)*.37:.18);
  if(last)seaScore.fx('marimba',freq*.5,.29,.053,j*gap+.022)
 });
 if(sample&&!motionLow)over.querySelector('.entryScene:not(.showPose) .resting,.entryScene.showPose .displayPose')?.animate?.([{translate:'0 0'},{translate:'0 -12px',rotate:'-5deg'},{translate:'0 0'},{translate:'0 -5px',rotate:'2deg'},{translate:'0 0'}],{duration:445})
}
function gainBars(gains){
 if(!gains?.some(Boolean))return '';
 return '<div class="expWrap">'+gains.map((xp,i)=>{
 const m=party()[i];
 return '<div class="expBit" title="'+name(m)+'">'+img(m.id)+'<div class="partnerXP"><i style="width:'+(m.lv===60?100:m.xp)+'%"></i></div><small>'+(xp?'+'+xp:'MAX')+'</small></div>'
 }).join('')+'</div><small>Party XP</small>'
}
function ringOption(k){
 const odds=chance(k);
 return btn('<div class="chimeOdds"><span>'+ico('chime')+things[k][0]+' ×'+S.items[k]+'</span><b>'+odds+'%</b></div><div class="oddsBar"><i style="width:'+odds+'%"></i></div>',"turn('catch','"+k+"')",k==='chime'?'primary':'',!S.items[k])
}
function reportHP(m,own){
 let key=own?'leadGauge':'rivalGauge',last=B[key],ratio=m.hp/maxhp(m)*100;
 const slot=own?B.ally:B.index;
 B[key]={id:m.id,ratio,slot};
 let prev=last?.id===m.id&&last.slot===slot?last.ratio:ratio;
 return hpbar(m).replace('<i style="','<i class="'+(prev===ratio?'':'shiftHP')+'" style="--old:'+prev+'%;')
}

art.wider='M16 16l6 6 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M6 10h8';
art.closer=art.wider+' M10 6v8';
let wideView=false;
function changeLens(){
 wideView=!wideView;
 try{localStorage.setItem('ws.wide',wideView?'on':'off')}catch{}
 sizeMap();hud();renderMap(performance.now());tone(wideView?330:440)
}

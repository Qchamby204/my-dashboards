'use strict';
function money(){return '<div class="money flex">'+ico('coin')+S.coins+' coins</div>'}
function teamRow(m,i,fn,disabled=false){
 return `<button class="row flex left ${m.glow?'glow':''}" onclick="${fn}" ${disabled?'disabled':''}>${img(m.id)}<div class="grow"><div class="line"><b>${name(m)}</b><small>Lv. ${m.lv}</small></div>${hpbar(m)}<div class="line">${type(affinity[m.id])}<small>${m.hp}/${maxhp(m)} HP</small></div></div></button>`
}
function detail(i){
 let m=S.team[i],st=stats(m.id,m.lv);
 modal(name(m),`<div class="stack"><div class="flex profile">${img(m.id)}<div class="grow"><div class="line">${type(affinity[m.id])}<b>Lv. ${m.lv}</b></div>
 ${m.nick?'<b>'+names[m.id]+'</b>':''}${hpbar(m)}<small>HP ${m.hp}/${maxhp(m)} • XP ${m.lv===levelCap()?'MAX':m.xp+'/100'}</small><div class="exp"><i style="width:${m.xp}%"></i></div>
 <div class="statline">Attack ${st.atk} &nbsp; Defence ${st.def} &nbsp; Speed ${st.spd}</div></div></div>${m.starTide?'<div class="legendBadge">Star tide · +1 starting Charge</div>':''}${secretId(m.id)?'<div class="legendBadge">'+ico('star')+' Legendary • '+legendById(m.id).place+'</div>':''}<p class="sub">${lore[m.id]} ${ev[m.id]?'Evolves at Lv. '+ev[m.id]+'.':''}</p>
 <div class="grid">${btn(i?'Make lead':'Lead','makeLead('+i+')','primary small',!i||!m.hp)}${btn('To reserve','storeMon('+i+')','small',!S.team.some((s,j)=>j!==i&&s.hp))}</div>
 ${lessonSummary(m,i)}${bellGrowth(m,i)}${pendingButton(i)}${bondSummary(i)}${lineageStrip(m.id,false)}<div class="line"><h3>Active moves</h3><small>Tap a slot to replace it</small></div>
 ${m.skills.map((k,j)=>moveRow(m,k,'learnUI('+i+','+j+')')).join('')}${btn('Party','teamUI()','small')}`+'</div>',teamUI)
}
function moveRow(m,k,fn,disabled=false){
 let a=moves[k];return `<button class="row line left" onclick="${fn}" ${disabled?'disabled':''}><div><b>${a.name}</b><small>${a.p?a.p+' power • ':''}${fxInfo[a.fx]||'Direct damage'} • ${useLeft(m,k)}/${a.pp}</small></div>${type(a.t)}</button>`
}
function learnUI(i,j){
 let m=party()[i],possible=learn(m).filter(([k,l])=>l<=m.lv&&!m.skills.includes(k));
 modal('Replace '+moves[m.skills[j]].name,'<div class="stack">'+(possible.length?possible.map(([k])=>moveRow(m,k,"equip("+i+","+j+",'"+k+"')")).join(''):'<p>No spare moves yet. Train to unlock more.</p>')+'<small>Choose a move to equip it. Your old move stays here. Swapping preserves remaining uses.</small>'+learn(m).filter(([k,l])=>l>m.lv).map(([k,l])=>'<small>Lv. '+l+' • '+moves[k].name+'</small>').join('')+btn('Cancel','detail('+i+')','small')+'</div>',()=>detail(i))
}
function equip(i,j,k){
 const m=S.team[i];
 if(B||mode!=='map'||!m||!Number.isInteger(j)||j<0||j>=4||m.skills.includes(k)||!learn(m).some(([v,l])=>v===k&&m.lv>=l))return;
 m.skills[j]=k;m.pending=m.pending?.filter(v=>v!==k);m.custom=true;save();detail(i)
}
function makeLead(i){
 if(B||mode!=='map'||!Number.isInteger(i)||!S.team[i]?.hp||!i)return;
 S.team.unshift(S.team.splice(i,1)[0]);save();hud();teamUI()
}
function storeMon(i){
 if(B||mode!=='map'||!Number.isInteger(i)||!S.team[i]||!S.team.some((s,j)=>j!==i&&s.hp))return;
 S.reserve.push(S.team.splice(i,1)[0]);save();hud();teamUI()
}
function withdraw(i,j){
 if(B||mode!=='map'||!Number.isInteger(i)||!S.reserve[i])return;
 let m=S.reserve[i];if(party().length===6&&j===undefined){
 modal('Swap with '+names[m.id],'<div class="teamRows">'+party().map((u,n)=>teamRow(u,n,'withdraw('+i+','+n+')',!m.hp&&!party().some((z,v)=>v!==n&&z.hp))).join('')+'</div>',()=>reserveUI(true),true);return}
 if(j!==undefined&&(!Number.isInteger(j)||!S.team[j]||!m.hp&&!S.team.some((s,n)=>n!==j&&s.hp)))return;
 if(m===trainingPartner())delete S.trainee;
 if(j===undefined)S.team.push(S.reserve.splice(i,1)[0]);else{S.reserve[i]=S.team[j];S.team[j]=m}
 save();hud();teamUI()
}
function shopUI(){bagUI(true)}
function bagUI(shop=false){
 if(busy)return;
 if(B?.kind==='frontier')return toast('Battle Frontier · No bag items');
 if(B?.kind==='echo')return echoRules();
 if(B?.veteran&&B.itemsUsed>=2)return toast('Veteran • Both items used');
 modal(shop?'Island shop':'Bag',`<div class="stack"><div class="line">${money()}<small>${shop?'Tap a price to buy one':B?.veteran?(2-(B.itemsUsed||0))+' items left this battle':S.quiet?'Quiet for '+S.quiet+' steps':'Supplies'}</small></div>
 ${shop?btn(ico('star')+' Ribbon maker','tailors()','small sea'):''}
 ${Object.entries(things).map(([k,[label,price,desc,icon]])=>{
 let cost=shop?ico('coin')+price:'Use',catcher=k==='chime'||k==='prism',dis=shop?S.coins<price:!S.items[k]||(catcher&&(!B||!wild()))||(B&&(k==='lure'||k==='repel'));
 return `<div class="row flex thing">${ico(icon)}<div class="grow"><b>${label} ×${S.items[k]}</b><small>${desc}</small></div>${btn(cost,shop?"buy('"+k+"')":"useItem('"+k+"')",'small '+(shop?'primary':''),dis)}</div>`
 }).join('')}${!B&&!shop&&!vaultMode&&(!onSounding()||thingsMap.has('shop'))?btn('Walk to shop',"go('shop')",'small'):''}</div>`,closeUI)
}
function buy(k){let cost=things[k][1];if(S.coins>=cost){let y=over.querySelector('.scroll').scrollTop;S.coins-=cost;S.items[k]++;save();shopUI();over.querySelector('.scroll').scrollTop=y;tone(780)}}
function useItem(k){
 if(!S.items[k])return;
 if(k==='chime'||k==='prism'){captureUI();return}
 if(k==='lure'||k==='repel'){
 if(B)return;S.items[k]--;closeUI();if(k==='lure')encounter();else{S.quiet=60;toast('Scent veil active for 60 steps.');save()}return
 }
 modal(things[k][0],'<div class="stack">'+party().map((m,i)=>teamRow(m,i,B?"turn('item','"+k+"',"+i+")":"fieldItem('"+k+"',"+i+")",k==='seed'?m.hp>0:!m.hp||(m.hp===maxhp(m)&&!(B&&k==='brew'&&i===B.ally)))).join('')+'</div>',()=>bagUI())
}
function applyItem(k,i){
 let m=S.team[i];if(!S.items[k])return;
 S.items[k]--;m.hp=k==='seed'?Math.ceil(maxhp(m)/2):k==='brew'?maxhp(m):Math.min(maxhp(m),m.hp+40);if(B&&k==='brew'&&i===B.ally)B.us=side();fieldCue('water')
}
function fieldItem(k,i){applyItem(k,i);save();closeUI();hud();toast(name(party()[i])+' recovered.')}
function habitat(id){
 if(id>=276)return legendHabitat(id);
 if(id>=142){const f=bloomIndex[id];return areas[f.isle].n+' • '+(id===f.first?linePlace(f):'Evolve '+names[id-1]+' at Lv. '+ev[id-1])}
 if(id>=133)return fernHomes[id-133];
 if(id>=124)return coalHabitats[id-124];
 if(id>=115)return keyHabitats[id-115];
 if(id>=109)return bellHabitat[id-109];
 if(secretId(id))return legendHabitat(id);
 let list=[];areas.forEach(a=>{if(a.w.includes(id))list.push(a.n+' grass');if(a.rare===id)list.push(a.n+' echo stone')});
 if(family(id)&&familyStart(id)===id){
  const i=family(id)[0];list.push(stops[i].name+' • Starline');for(let j of [2,3,4,5])if(nativePool(i,j).includes(id))list.push(wardNames(i)[j]+' grass')
 }
 shoals.forEach((pair,i)=>{if(pair.includes(id))list.push(tideNames[i]+' • Lantern Run at '+(pair[0]===id?'dawn':'dusk'))});
 if(ev[id-1])list.push('Evolve '+names[id-1]+' at Lv. '+ev[id-1]);
 if(id===50)list.push('Call Orison at Sunspire lighthouse after the Crest League and Vale.');return list.join(' • ')
}
function matchups(leave=menu){modal('Type matchups','<div class="stack"><p>Match the move on the left to a target on the right for 1.6× damage. Same-type moves gain a 14% bonus from the user.</p>'+types.slice(1).map((n,j)=>'<div class="line">'+type(j+1)+'<span>'+wins[j+1].map(type).join(' ')+'</span></div>').join('')+'<small>Plain moves deal neutral damage. Same-element targets resist attacks. A move is also resisted if the target is strong against its type, except when both have an advantage.</small></div>',leave)}
function menu(){
 if(busy||B)return;
 if(mode!=='map')return gameOptions();
 const n=guideCount();
 const actions=[['book','Journal','journal()'],['map','Map','mapUI()'],['team','Party','teamUI()'],['bag','Bag','bagUI()'],['heart','Companions','companions()'],['leaf','Field guide','guideUI()'],['crest','Records','voyageRecords()'],['tune','Settings','gameOptions()']];
 modal('Wildfront',`<div class="stack shorePage">
 <div class="flex">${img(lead().id,'mini')}<div class="grow"><h3>${onSounding()?survey().name:locationData().n}</h3><small>${S.crests} crests · ${n}/${speciesTotal} found · ${S.won} wins</small>${storyReturn()}</div></div>
 <div class="grid shoreMenu">${actions.map(([i,t,a])=>btn(ico(i)+t,a,'small')).join('')}</div>
 ${btn(ico('tune')+' Controls','fieldHands.options(menu)','small')}
 <div class="line"><small>${canSave?'Autosaved here':'Storage unavailable'}</small>${btn('Save and quit','quitGame()','small primary')}</div></div>`)
}
function voyageRecords(){
 modal('Voyage records','<div class="stack">'+linkCrests()+'<div class="grid">'+btn('Rivals','rivalBoard()','small')+btn('Charms','charmUI()','small')+'</div>'+roadLogButton()+albumLink()+btn('Type matchups','matchups()','small')+'</div>',menu)
}
function gameOptions(){
 const map=mode==='map';
 modal('Settings and saves',`<div class="stack">
 ${map?btn('Difficulty · '+(S.veteran?'Veteran':S.standard?'Standard':'Story'),'difficultyMenu()','small'):btn('Save files','slotMenu()','small primary')}
 <div class="grid">${btn(ico(sound?'sound':'mute')+(sound?'Sound on':'Quiet'),'toggleSound();gameOptions()','small')}${btn(musicOnlyOff?'Music off':'Music on','toggleMusic();gameOptions()','small')}</div>
 ${btn('Movement controls','fieldHands.options(gameOptions)','small')}
 ${btn('Battle pace · '+(quick?'Fast':'Normal'),'speedChange();gameOptions()','small')}
 ${btn('Timed hits · '+(pulse.on?'On':'Off'),'pulse.toggle();gameOptions()','small')}
 ${map&&document.fullscreenEnabled?btn('Fullscreen','fullscreen()','small'):''}
 <div class="grid">${btn('How to play','instructions()','small')}${map?btn('Stuck?','progressHelp()','small'):btn('Type matchups','matchups()','small')}</div>
 ${S&&!S.battle?btn('Export save','backup()','small'):''}${priorButton()+btn('Load save file',"$('loadFile').click()",'small')}<input type="file" id="loadFile" accept=".json,application/json" hidden onchange="restoreFile(this.files[0])">
 ${typeof gameVersion==='function'?gameVersion():''}${globalThis.speedNotes?speedNotes.text():''}${stageNotes()}
 ${!map&&S?btn('New game','newStory()','small'):''}</div>`,map?menu:closeUI)
}
// If a battle scene ever had to recover, say when. Nothing leaves the phone.
function stageNotes(){try{const a=JSON.parse(localStorage.getItem('ws.stageNotes')||'[]');return a.length?'<details class="stageNotes"><summary>Battle graphics recovered '+a.length+(a.length>1?' times':' time')+'</summary>'+a.map(n=>'<p>'+String(n).replace(/[<&]/g,'')+'</p>').join('')+'</details>':''}catch{return ''}}
function instructions(){
 modal('Traveller’s notes','<div class="stack"><p>Reopen the island crossings and earn eight crests. Reach Orison at Sunspire. Tap the gold star to read the journal, follow a trail or walk to the next objective. Explore beyond town on foot to unlock Go. Map opens a local chart. Choose Sea chart on the coast to sail between islands.</p><p>Tap Ride or press V to mount Rimefang. The Breeze Crest unlocks swimming and the Forge Crest unlocks flight. Return to the Windways to find tide pools and cloud nests.</p><p>Tap Starline to carry eight letters across the islands. The train returns to your previous spot on the coast. At each stop, check the journal to track wandering wildlings.</p><p>When you wake the last vault seal, guide a stranded family for a head start against the guardian. Visit the vault journal to resume or pause. In Party, open Reserve to train one partner on wins and catches.</p><p>Walk in tall grass to meet wildlings. Choose a missing species in Field guide → Nearby and use Search grass to find it within three eligible encounters. Choose Befriend and watch how the wildling reacts. Pick an action that helps it feel safe. You can also weaken it and use a Trail or Prism crystal. Gentle tap leaves at least 1 HP. Echo stones attract rare species. Glistening wildlings marked ✦ are rare colour variants.</p><p>Each wildling has its own instinct. Pick a partner in Party to give it a nickname, see your memories or equip a keepsake. On the coast, open Map and choose Lantern Run to find gear and special wildlings.</p><p>On Cinder Cay, tap Express to find Jun at the clock station. You can stop at each railway switch or play in real time. Pick a track with the three route buttons or keys 1 to 3.</p><p>On Coral Key, tap Dive to meet Tavi. Swim by tapping the water, dragging or pressing the arrow keys. Open the reef chart with M, use E to interact, or press Escape to surface. Follow the gold marker, collect pearls and swim through bubbles to refill air.</p><p>Tap your partner on the trail to check in and scout nearby discoveries. Tap your party to swap leads, change moves or visit your reserve. Guard heavy attacks to break a shield. Spend Charge to rally or switch. Fill all four segments to unleash a Surge. Your whole party earns XP. Fainted wildlings earn less. A red roof restores HP and move uses for free.</p><p>In battle, a ring closes on the target. Tap when the rings meet for a stronger hit, or to parry an attack. Perfect timing adds Charge. You can switch Timed hits off in Settings.</p><p>Tap a spot to walk there. Tap Stop to cancel a route. Hold and slide to aim through scenery. In Auto, drag to steer. Choose Tap only for drag-to-aim, or use WASD and arrow keys. Use the action button or E to interact. Change sides and speed in Controls. P opens Party, B Bag, M Map and G Guide. Z changes the zoom. R opens the Starline outside vaults. Use 1 to 4 for moves.</p><small>Progress saves on this browser. Export a save from the menu to move devices.</small></div>',menu)
}
function difficultyMenu(){
 modal('Battle difficulty','<div class="stack"><p><b>Story</b> • Your team hits harder and takes less damage in everyday battles. Defeat or catch a wildling to recover HP lost in that fight, up to 15% of max HP. No item limit.</p><p><b>Standard</b> • Rivals have 12% more HP, hit 10% harder and choose their next partner by matchup.</p><p><b>Veteran</b> • Trainers and vault guardians have 28% more HP and hit 22% harder. Two items per fight. The same wildlings can be caught in every mode.</p><small>Switch between battles. Your journey and party stay intact.</small>'+btn('Choose Story','setDifficulty(false)',S.veteran||S.standard?'':'primary')+btn('Choose Standard',"setDifficulty('standard')",S.standard?'primary':'')+btn('Choose Veteran','setDifficulty(true)',S.veteran?'primary':'')+'</div>',menu)
}
function setDifficulty(v){S.standard=v==='standard';S.veteran=v===true;save();closeUI();toast((S.veteran?'Veteran':S.standard?'Standard':'Story')+' difficulty selected')}
function speedChange(){quick=!quick;try{localStorage.setItem('ws.fast',quick?'on':'off')}catch{}menu()}
function quitGame(){save();if(!canSave){toast('Export your save before quitting.');return}titleScreen()}
function downloadJourney(raw,tag){
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download='Wildfront-'+tag+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function backup(data=S,tag='Save-'+(slot+1)){downloadJourney(packSave(data),tag+'-'+data.crests+'-crests')}
async function restoreFile(file,n=slot){
 if(!file)return;
 try{
 if(file.size>2e6)throw Error();
 const d=JSON.parse(await file.text()),num=(n,max=999999)=>Number.isInteger(n)&&n>=0&&n<=max;
 function valid(m){return num(m.id,speciesTotal)&&m.id>0&&num(m.lv,levelCap(d))&&m.lv>0&&num(m.hp,maxhp(m))&&num(m.xp,99)&&typeof m.used==='object'&&typeof m.glow==='boolean'&&Array.isArray(m.skills)&&Object.values(m.used).every(n=>num(n,50))&&m.skills.length===4&&m.skills.every(k=>typeof k==='string'&&Object.hasOwn(moves,k))}
 if(d.team?.some?.(m=>m?.boss||m?.ace||m?.veteran)||d.reserve?.some?.(m=>m?.boss||m?.ace||m?.veteran)||!Array.isArray(d.reserve)||!num(d.steps,1e9)||!num(d.quiet,60)||!num(d.safe,9)||d.v!==1||!num(d.i,7)||!num(d.crests,8)||!num(d.choir,4)||d.i>d.crests||!num(d.coins)||!num(d.won)||!num(d.x,d.area==='passage'?108:d.area==='vault'?caveW-1:d.area==='rail'?66:coastW-1)||!num(d.y,d.area==='passage'?64:d.area==='vault'?caveH-1:d.area==='rail'?52:coastH-1)||!starters.includes(d.starter)||!Array.isArray(d.team)||!d.team.length||d.team.length>6||!d.team.some(m=>m.hp)||!d.team.concat(d.reserve).every(valid)||!Object.keys(things).every(k=>num(d.items[k]))||![d.caught,d.seen].every(a=>Array.isArray(a)&&a.every(v=>num(v,speciesTotal)&&v>0))||!d.flags||typeof d.flags!=='object'||d.battle||d.atlas&&(!Array.isArray(d.charms)||!d.charms.every(n=>num(n,7))||!(d.charm===''||num(d.charm,7))||!d.chapter||typeof d.chapter!=='object'||Object.values(d.chapter).some(v=>!v||typeof v!=='object')))throw Error();
 offerImport(d,n);
 }catch{toast('Choose a valid save exported from the island menu.')}
}


'use strict';
// Two independent browser slots. Each has one reversible replacement, separate
// from the protected migration copy made when an older journey is first read.
const saveKey=n=>'wildsong.sea.v1'+(n?'.second':''),undoKey=n=>saveKey(n)+'.recovery';
let departure=null,savePrompt=null;
function readJourney(k){
 try{
  const raw=localStorage.getItem(k);
  if(raw==null)return {raw:null};
  const d=JSON.parse(raw);
  if(d?.v===1&&Array.isArray(d.team)&&d.team.length&&areas[d.i]&&Array.isArray(d.caught)&&d.team.every(m=>Number.isInteger(m.id)&&names[m.id]))return {raw,d};
  return {raw,bad:true}
 }catch(err){
  try{return {raw:localStorage.getItem(k),bad:true}}catch{return {offline:true}}
 }
}
function cancelDeparture(){
 if(!departure)return;
 reel=null;chapterSound=false;titleScreen()
}
function saveDuration(d){
 const m=Math.max(0,Math.floor((Number(d.timePlayed)||0)/60));
 return m>=60?Math.floor(m/60)+' h '+m%60+' min':m?m+' min':'<1 min'
}
function savePlace(d){
 if(completedTrainerWin(d))return 'Victory ready';
 return d.battle?'In battle':d.area==='soundings'&&surveys[d.soundings?.index]?surveys[d.soundings.index].name:d.area==='rail'?stops[d.i].name:areas[d.i].n
}
function saveRibbon(d,n){
 const m=d.team.find(u=>u.hp>0)||d.team[0];
 return `<div class="logHero">${img(m.id,'','')}<span><b>${safeText(d.hero||'Rowan')}</b><small>Save ${n+1} · ${savePlace(d)}</small></span><div class="logCounts"><span aria-label="Crests">${ico('crest')}${+d.crests||0}/8</span><span aria-label="Caught">${ico('team')}${d.caught.length}</span></div></div>`
}
function saveCard(n){
 const {d,raw,bad,offline}=readJourney(saveKey(n)),prior=readJourney(undoKey(n));
 const here=n===slot,free=readJourney(saveKey(1-n)).raw===null,empty=raw===null;
 const stamp=d?.lastPlayed?new Date(d.lastPlayed):null;
 const date=stamp&&!isNaN(stamp)?stamp.toLocaleDateString('en-CA',{month:'short',day:'numeric'})+' · '+stamp.toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit',hour12:true}):'';
 const tag=d?(d.veteran?'Veteran':d.standard?'Standard':'Story'):bad?'Unreadable':offline?'Unavailable':'Empty';
 const head=`<header><strong>Save ${n+1}</strong>${here?'<span>Selected</span>':''}<small>${tag}</small></header>`;
 if(offline)return '<section class="logCard">'+head+'<p>Browser storage is unavailable.</p></section>';
 const stripe=d?`<div class="logBody"><div class="logDetail"><b>${safeText(d.hero||'Rowan')}</b><span>${savePlace(d)}</span></div><div class="logTeam">${d.team.map(m=>img(m.id,'',names[m.id])).join('')}</div>
 <div class="logBadge">${ico('crest')} ${+d.crests||0}/8 crests <i></i>${ico('team')} ${d.caught.length} caught <i></i>${saveDuration(d)}</div>
 ${date?'<small>Last played '+date+'</small>':''}</div>`:bad?'<p>This file could not be read. Download it before replacing it.</p>':'';
 const play=d?btn('Continue','playSlot('+n+')','small primary'):empty?btn('New game','startSlot('+n+')','small primary'):'';
 const file=btn(ico('receive')+' Import','importSlot('+n+')','small')+`<input id="importSlot${n}" type="file" accept=".json,application/json" hidden onchange="restoreFile(this.files[0],${n})">`;
 const tools=raw?`<div class="logTools">${!d?.battle?btn(ico('sendFile')+' Export','exportSlot('+n+')','small'):''}${free&&d?btn(ico('clone')+' Copy','copySlot('+n+')','small'):''}${file}</div>
 <div class="logTools logEdit">${btn(ico('restart')+' Reset game','askSave('+n+',0)','small')}${btn(ico('trash')+' Delete save','askSave('+n+',1)','small')}</div>`:'';
 const undo=prior.d?`<button class="logUndo" onclick="askSave(${n},2)">${ico('undo')} <span>Restore backup <small>${safeText(prior.d.hero||'Rowan')} · ${areas[prior.d.i].n} · ${prior.d.caught.length} caught</small></span></button>`:'';
 const migration=readJourney(saveKey(n)+'.previous').d;
 const checkpoint=bad?readJourney(checkpointKey(n)).d:null;
 return `<section class="logCard${here?' logActive':''}">${head}${stripe}<div class="logTools">${play}${empty?file:''}</div>${tools}${d?.battle?'<small>Finish the battle to export a file.</small>':''}${undo}${checkpointButton(n,checkpoint)}${migration?btn('Export pre-update backup','exportSlot('+n+',true)','small wide'):''}</section>`
}
function slotMenu(){
 if(mode!=='title')return;
 savePrompt=null;
 modal('Save files',`<div class="logFiles">${saveCard(0)}${saveCard(1)}</div><div class="logBottom"><small>Saves stay here. Use Export and Import to move your game between Safari, the Home Screen and other devices.</small>${S?btn('Replay prologue','opening(true)','small'):''}</div>${typeof offlineControls==='function'?offlineControls():''}`,closeUI,true)
}
function exportSlot(n,old=false){
 const file=readJourney(saveKey(n)+(old?'.previous':''));
 if(!file.raw||file.d?.battle)return;
 if(file.d)return backup(file.d,'Save-'+(n+1)+(old?'-previous':''));
 downloadJourney(file.raw,'Save-'+(n+1)+'-unreadable')
}
function importSlot(n){
 const el=$('importSlot'+n);el.value='';el.click()
}
function playSlot(n){
 if(mode!=='title')return;
 selectSlot(n);if(S)resume();else slotMenu()
}
function newStory(){
 const free=[slot,1-slot].find(n=>readJourney(saveKey(n)).raw===null);
 if(free!=null)return startSlot(free);
 if(readJourney(key).offline)return opening();
 modal('Both saves are in use','<div class="stack"><p>Choose the adventure to restart. Your other save will stay as it is.</p>'+[0,1].map(n=>{
  const d=readJourney(saveKey(n)).d;
  return '<button class="logChoice" onclick="askSave('+n+',0)">'+(d?saveRibbon(d,n):'Save '+(n+1))+'</button>'
 }).join('')+btn('Manage saves','slotMenu()','sea')+btn('Cancel','closeUI()')+'</div>')
}
function titleAction(){
 if(S)return playSlot(slot);
 const state=readJourney(key);
 if(state.bad)return slotMenu();
 if(state.offline)return opening();
 startSlot(slot)
}
function startSlot(n,expected=null){
 if(mode!=='title'||![0,1].includes(n))return;
 const before=readJourney(saveKey(n));
 if(before.raw!==expected)return changedFile();
 selectSlot(n);departure={n,before:expected};S=null;opening()
}
function changedFile(){
 titleScreen();slotMenu();toast('This save changed. Check the latest copy before trying again.')
}
function saveError(){
 toast('Could not update browser storage. Your original save is intact.')
}
// Keep a fallback before changing a populated slot. Never clear all storage.
function writeJourney(n,before,next,restore=false){
 const keyName=saveKey(n),recovery=undoKey(n);
 if(![0,1].includes(n))return false;
 try{
  if(localStorage.getItem(keyName)!==before||(restore&&localStorage.getItem(recovery)!==next)){changedFile();return false}
  const older=localStorage.getItem(recovery);
  if(before)localStorage.setItem(recovery,before);
  try{
   if(next===null)localStorage.removeItem(keyName);
   else localStorage.setItem(keyName,next)
  }catch(err){
   if(before){if(older===null)localStorage.removeItem(recovery);else localStorage.setItem(recovery,older)}
   throw err
  }
  try{
   // A fresh, copied or imported journey needs protection before its first step.
   localStorage.removeItem(checkpointKey(n));
   if(next!==null){
    const written=readJourney(keyName).d;
    if(written&&!written.battle)localStorage.setItem(checkpointKey(n),next)
   }
   if(restore&&!before)localStorage.removeItem(recovery)
  }catch{}
  return true
 }catch{saveError();return false}
}
function beginAtPier(){
 if(!departure){save();return true}
 const {n,before}=departure;
 S.lastPlayed=Date.now();
 if(n!==slot||key!==saveKey(n)||!writeJourney(n,before,JSON.stringify(S))){
  titleScreen();saveError();return false
 }
 departure=null;canSave=true;return true
}
function copySlot(n){
 if(mode!=='title')return;
 const source=readJourney(saveKey(n));
 if(!source.d||!writeJourney(1-n,null,source.raw))return;
 slotMenu();toast('Copied to save '+(2-n))
}
function askSave(n,action){
 if(mode!=='title'||![0,1].includes(n))return;
 const file=readJourney(saveKey(n)),prior=readJourney(undoKey(n)),restore=action===2,forget=action===3;
 const marked=restore||forget?prior:file;
 if(!marked.raw)return slotMenu();
 savePrompt={n,action,before:file.raw,prior:prior.raw};
 const title=['Reset game','Delete save','Restore backup','Delete backup'][action];
 const data=marked.d,card=data?'<div class="logChoice">'+saveRibbon(data,n)+'</div>':'';
 const copy=[
  'Start over in save '+(n+1)+'? Your current game stays intact until you pick a new starter.',
  'Remove save '+(n+1)+' from this browser?',
  'Put this backup in save '+(n+1)+'?'+(file.raw?' The current game will become the backup.':''),
  'Permanently erase this recovery copy? Your active saves will stay intact. This cannot be undone.'
 ][action];
 const note=action<2?'<small>Save '+(2-n)+' stays untouched. '+(prior.raw?'This will replace the older recovery copy for save '+(n+1)+'.':'You can undo this from Save files.')+'</small>':'';
 const alt=action<2&&!data?.battle?btn(ico('sendFile')+' Export first','exportSlot('+n+')','small sea'):'';
 const erase=restore?btn('Delete backup…','askSave('+n+',3)','small logClear'):'';
 const ok=btn(['Start over','Delete save '+(n+1),'Restore save '+(n+1),'Delete permanently'][action],'confirmSaveAction()',action===1||forget?'logDanger':'primary');
 modal(title+'?','<div class="stack">'+card+'<p>'+copy+'</p>'+note+alt+'<div class="logDecision">'+btn('Cancel','cancelSaveAction()')+ok+'</div>'+erase+'</div>',cancelSaveAction)
}
function cancelSaveAction(){savePrompt=null;closeUI()}
function confirmSaveAction(){
 if(!savePrompt||mode!=='title')return;
 const {n,action,before,prior}=savePrompt;
 if(readJourney(saveKey(n)).raw!==before||readJourney(undoKey(n)).raw!==prior)return changedFile();
 if(action===0)return startSlot(n,before);
 if(action===3){
  try{localStorage.removeItem(undoKey(n))}catch{saveError();return}
 }else if(!writeJourney(n,before,action===1?null:prior,action===2))return;
 if(action===2)selectSlot(n);else titleScreen();
 if(action!==2)slotMenu();
 toast(action===1?'Save '+(n+1)+' removed. Backup available.':action===2?'Save '+(n+1)+' restored':'Backup deleted')
}
function offerImport(d,n){
 const expected=readJourney(saveKey(n)).raw;
 if(expected===undefined)return saveError();
 const inMenu=mode==='title';
 const text='Save '+(n+1)+' · '+savePlace(d)+' · '+d.crests+' crests · '+d.caught.length+' caught.'+(expected?' Replaces this save and keeps the current game as its recovery copy.':'');
 msg('Load this adventure?',text+btn('Cancel',inMenu?'slotMenu()':'menu()','wide mt'),()=>{
  if(!writeJourney(n,expected,JSON.stringify(d)))return;
  selectSlot(n);resume()
 },'Load save')
}

// Do not let a suspended tab recreate a game that another tab just removed.
let saveChangedElsewhere=false;
function syncVoyage(event){
 if(event.key!==null&&event.key!==key)return;
 if(mode==='title'&&!reel){titleScreen();return}
 if(mode==='choose'||departure)return;
 saveChangedElsewhere=true;canSave=false;
 toast('This save changed in another tab. Autosave paused.')
}

'use strict';
// Infer only milestones proved by downstream chapter state. Never grant crests,
// replay rewards, or turn Starline stamps into Windway rescues.
function repairProgress(d){
 if(!d.flags||typeof d.flags!=='object'||Array.isArray(d.flags))d.flags={};
 const f=d.flags;
 for(let i=0;i<8;i++){
  const complete=d.crests>i;
  if(f['warden'+i]||f['deep'+i]||complete){
   for(const n of chapterSeals(i))f['seal'+n+'-'+i]=1;
  }
  if(f['deep'+i]||complete)f['warden'+i]=1;
  if(f['warden'+i]||f['rescue'+i]||complete||i===4&&f.voltEvidence4){
   if(f['warden'+i]&&!f['rescue'+i]&&i!==4)f['legacyRoad'+i]=1;
   f['span'+i]=1
  }
  if(f['span'+i])f['guard'+i]=1;
  // Older slots had a fixed sequence. New visits can win a match or
  // inspect a site before meeting the local witness.
  if(f['span'+i]||!f['freeTrail'+i]){
   if(f['guard'+i])f['trace'+i]=1;
   if(f['trace'+i])f['meet'+i]=1
  }
  if(complete){f['gym'+i]=1;f['deep'+i]=1;f['tune'+i]=1}
  else if(f['gym'+i])delete f['gym'+i];
  if(f['lookout'+i]||f['pupil'+i]||f['signalA'+i]||f['signalB'+i]||f['rescue'+i]){
   f['fork'+i]=1;f['trailHelp'+i]=1
  }
  if(f['signalB'+i]||f['rescue'+i])f['signalA'+i]=1;
  if(f['signalA'+i]){f['lookout'+i]=1;f['pupil'+i]=1}
 }
 if(f.voltEvidence4){f.voltArchive4=1;f.voltSignal4=1;f.voltGuide4=1}
 if(f.voltArchive4){f.voltSignal4=1;f.voltGuide4=1;f.voltEvidence4=1}
 if(f.voltSignal4)f.voltGuide4=1;
 if(d.area==='voltridge'&&(d.i!==4||voltridgeChoice(d)===null))d.area='coast';
 restoreSurveys(d);
 return d
}
const checkpointKey=n=>saveKey(n)+'.checkpoint';
const checkpointId=d=>JSON.stringify([
 d.i,d.area,d.crests,d.choir,d.intro,voltridgeChoice(d),d.soundings,d.patrolRoute,
 Object.keys(d.flags).filter(k=>/^(meet|trace|guard|span|deep|warden|seal|gym|tune|fork|trailHelp|lookout|pupil|signal[A-B]|rescue|family|volt|coda)/.test(k)&&d.flags[k]).sort()
]);
let lastCheckpointOwner=null,lastCheckpointId='';
function recordCheckpoint(d,raw){
 if(d.battle||saveChangedElsewhere)return;
 const id=checkpointId(d);
 if(lastCheckpointOwner===d&&lastCheckpointId===id)return;
 try{
  localStorage.setItem(checkpointKey(slot),raw);
  lastCheckpointOwner=d;lastCheckpointId=id
 }catch{}
}
function checkpointDescription(d){
 if(d.area==='soundings'&&surveys[d.soundings?.index])return surveys[d.soundings.index].levels[d.soundings.floor]+' · Expedition';
 if(d.area==='voltridge')return d.flags.voltEvidence4?'Voltridge evidence secured':d.flags.voltSignal4?'Voltridge route challenge solved':d.flags.voltGuide4?'Voltridge guide met':'Voltridge route entered';
 if(d.area==='vault'){
  if(d.flags['familyGuide'+d.i])return 'Guiding '+names[familyRoutes[d.i].id]+' · '+(d.flags['familyFound'+d.i]?2:1)+'/2';
  const seals=chapterSeals(d.i),lit=seals.filter(n=>d.flags['seal'+n+'-'+d.i]).length;
  return d.flags['deep'+d.i]?'Guardian calmed':d.flags['warden'+d.i]?'Vault warden defeated':lit+' of '+seals.length+' vault seals awake'
 }
 if(d.area==='passage')return d.flags['rescue'+d.i]?'Windways rescue complete':'Windways trail';
 if(d.area==='rail')return 'Starline platform';
 if(d.crests>d.i)return areas[d.i].crest+' Crest earned';
 if(d.flags['deep'+d.i])return 'Crossing secured';
 if(d.flags['span'+d.i])return 'Crossing open';
 if(d.flags['guard'+d.i])return 'Trail match won';
 if(d.flags['trace'+d.i])return 'Evidence collected';
 if(d.flags['meet'+d.i])return 'Guide met';
 return 'Island arrival'
}
function checkpointButton(n,d){
 if(!d)return '';
 return btn('Restore automatic checkpoint','askCheckpoint('+n+')','small wide')+'<small>'+savePlace(d)+' · '+checkpointDescription(d)+'</small>'
}
function askCheckpoint(n){
 if(mode!=='title'||![0,1].includes(n))return;
 const backup=readJourney(checkpointKey(n)),current=readJourney(saveKey(n));
 if(!backup.d||!current.bad)return slotMenu();
 msg('Recover save '+(n+1),'Return to '+savePlace(backup.d)+' · '+checkpointDescription(backup.d)+'. This replaces the unreadable file with that checkpoint.'+
  btn('Cancel','slotMenu()','wide mt'),()=>{
  if(readJourney(checkpointKey(n)).raw!==backup.raw)return changedFile();
  if(writeJourney(n,current.raw,backup.raw))playSlot(n)
 },'Restore checkpoint')
}
function progressHelp(){
 if(mode!=='map'||B||busy)return;
 modal('Stuck?','<div class="stack"><p>The journal is currently pointing to <b>'+taskName()+'</b>.</p><p>Reset your route to get back to a safe starting point for your current chapter. Your choices, badges, quest milestones, items and party stay with you.</p>'+
  (firstWalk()?'<small>Tap the ground to follow the gold trail out of town. If steering is difficult, turn on automatic walking for this island.</small>'+btn('Assist my walk','assistFirstWalk()','sea'):'')+
  btn('Reset my route','resetQuestRoute()','primary')+btn('Return to journal','journal()','small')+'</div>',menu)
}
function resetQuestRoute(){
 if(mode!=='map'||B||busy||saveChangedElsewhere)return;
 repairProgress(S);
 delete S.platform;delete S.flags['fieldTrail'+S.i];delete S.flags['familyGuide'+S.i];if(S.haven)delete S.haven.bearing;
 S.ride='';guiding=false;
 if(onSounding()){
  [S.x,S.y]=surveyStart(S.soundings.floor)
 }else if(onVoltridgeRoute()){
  const powered=voltridgeChoice()===1,upper=powered&&has('voltSignal',4)&&!has('voltArchive',4);
  [S.x,S.y]=upper?[29,8]:[powered?7:28,22]
 }else if(S.area==='vault'&&bridgeOpen()&&routeClear()){
  [S.x,S.y]=[17,23]
 }else if(isPassage()&&bridgeOpen()&&!routeClear()){
  resetTrailPosition()
 }else{
  S.area='coast';
  // A completed crossing should bring the player to the objective's bank.
  const harbour=S.crests>S.i&&S.i<7||!bridgeOpen();
  [S.x,S.y]=harbour?[south(),42]:S.i===4&&has('guard')&&!routeClear()?[114,30]:[layouts[S.i][3],19]
 }
 S.safe=7;showMap();save();
 toast('Route reset • '+taskName())
}

'use strict';
const onVoltridgeRoute=()=>S?.i===4&&S.area==='voltridge';
const voltridgeChoice=(d=S)=>[0,1].includes(d?.chapter?.[4]?.choice)?d.chapter[4].choice:null;
const darkVoltridge=()=>S?.i===4&&!farSkin&&voltridgeChoice()===0&&!railMode();
const voltComplete=()=>has('voltEvidence',4);
const voltSteps=[
 [
  ['voltGuide','Meet Oda','Oda is lighting the entrance to the old service tunnels.'],
  ['voltSignal','Free Flicket','Follow the two quick blue flashes. A wildling is caught under the floodgate.'],
  ['voltArchive','Read the buried ledger','Go down to the archive. Look for an entry stamped before the storm.']
 ],
 [
  ['voltGuide','Meet Ivo','Ivo is by the illuminated lift station. Ask him to take you up the mountain.'],
  ['voltSignal','Run the mountain lift','Set the brakes and motor in a safe order before calling the car.'],
  ['voltArchive','Rebuild the recording','Find the workshop’s three copies and assemble the words in the right order.']
 ]
];
const voltLandmarks=[
 [[24,18],[16,14],[8,6]],
 [[12,19],[23,15],[27,6]]
];
function voltGoal(){
 const pending=voltSteps[voltridgeChoice()??0].find(([id])=>!has(id,4));
 if(voltridgeChoice()===1&&has('voltSignal',4)&&(pending?S.y>11:S.y<11))return pending?['voltSignal','Ride to the workshop','The lift is running. Ride it to the workshop.']:['voltUpperLift','Take the lift down','Return to the lower station to reach the coast.'];
 return pending||['voltExit','Return to Voltridge','You can come back to meet more wildlings. Take the evidence to the Copper engine.'];
}
function openVoltridge(){
 if(S.i!==4||!onMainland()||voltridgeChoice()===null||!bridgeOpen())return;
 const powered=voltridgeChoice()===1;
 S.area='voltridge';S.x=powered?7:28;S.y=22;S.safe=5;guiding=false;
 showMap();save();
}
function exitVoltridge(){
 const north=voltComplete()||S.crests>4||has('deep',4);
 S.area='coast';
 [S.x,S.y]=north?[layouts[4][3],19]:[114,30];
 S.safe=6;guiding=false;showMap();save();
}
function buildVoltridge(){
 const branch=voltridgeChoice()??0;
 vaultMode=false;W=35;H=26;landmarks=[];trees=[];thingsMap=new Map();water=[];near=null;
 map=Array.from({length:H},()=>Array(W).fill('~'));
 const halls=branch?[[4,18,15,23],[18,13,28,20],[19,4,31,10]]:[[20,17,30,23],[12,11,24,16],[4,4,15,9]];
 const paths=branch?[[[7,22],[19,22],[19,17],[25,17]]]:[[[28,22],[27,15],[17,15]],[[17,15],[9,15],[9,8]]];
 for(const [left,top,right,bottom] of halls)for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)setCell(x,y,':');
 for(const points of paths){
  let [x,y]=points[0];
  for(const [a,b] of points)for(;;){
   for(const [dx,dy] of [[0,0],[1,0],[0,1]])setCell(x+dx,y+dy,branch?'=':':');
   if(x===a&&y===b)break;
   if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y)
  }
 }
 const add=(id,label,x,y,obj,who=false,mon=null)=>{
  const p={id,x,y,obj,label,who,mon,radius:0,w:who||mon?1.75:2.7,h:who||mon?1.9:2.8};
  landmarks.push(p);thingsMap.set(id,p)
 };
 voltSteps[branch].forEach(([id,label],n)=>add(id,label,...voltLandmarks[branch][n],[branch?12:31,branch?52:150,branch?41:26][n],n===0,n===1&&!branch?150:null));
 add('voltExit','Return to coast',branch?7:28,23,19);
 if(branch)add('voltUpperLift','Upper lift',29,9,52);
 add('voltHabitat',branch?'Live-wire habitat':'Glowworm pool',branch?21:6,branch?6:9,branch?21:20);
 for(const [x,y] of branch?[[9,19],[14,21],[19,15],[30,5],[22,7]]:[[29,18],[21,19],[14,13],[6,6],[14,6]])trees.push({x,y,obj:branch?14:29,w:1.1,h:1.5});
 if(!Number.isInteger(S.x)||!Number.isInteger(S.y)||![':', '='].includes(terrain(S.x,S.y))){[S.x,S.y]=[branch?7:28,22]}
 ground=paint(4);trailCache=null;hitSigns=[];
}
function voltJournal(){
 const [id,label,help]=voltGoal(),powered=voltridgeChoice()===1;
 modal(powered?'The light above':'The voice below',`<div class="stack"><div class="journalArt" style="background-image:linear-gradient(0deg,#07172bed,transparent),url(${routeArt(4)})"><h2>${label}</h2></div><p>${help}</p>
 <div class="questList">${voltSteps[+powered].map(([k,t])=>'<div class="'+(has(k,4)?'done':'')+'">'+ico(has(k,4)?'check':'star')+t+'</div>').join('')}</div>
 ${btn('Walk there',"go('"+id+"')",'primary')}${btn('Route map','islandMap()','small')}${btn('Stuck?','progressHelp()','small')}${btn('Back to the coast','exitVoltridge()','small sea')}</div>`,closeUI,true)
}
function markVolt(flagName){
 flag(flagName);save();hud();fieldCue('metal')
}
function voltPuzzle(id,step=0){
 if(!onVoltridgeRoute()||voltGoal()[0]!==id)return;
 const powered=voltridgeChoice()===1;
 const puzzle=powered?id==='voltSignal'?[
  ['The platform is empty. What do we test before energizing the car?',['Main brake','Traction motor','Departure bell'],0],
  ['The brake holds. What powers the climb?',['Emergency bell','Traction motor','Open the doors'],1],
  ['The motor answers. How do we call the car?',['Open the brake housing','Kill the main power','Departure bell'],2]
 ]:[
  ['Which fragment opens Ada’s warning?',['…tell Mira I found the red scarf.','Tower, this is Ada. Hold the test.','…waves are running north.'],1],
  ['Which fragment explains why she called?',['…waves are running north.','Tower, this is Ada. Hold the test.','…tell Mira I found the red scarf.'],0],
  ['Which line did Ada leave for home?',['Bring the lift down.','The test is ready.','…tell Mira I found the red scarf.'],2]
 ]:[
  ['Flicket is caught under the gate. Its body flashes twice whenever the wheel turns. What should you do?',['Ring the warning bell','Chock the wheel','Pull Flicket free'],1],
  ['The wheel holds. A bypass lever opens the side channel. Where should the water go?',['Into the archive','Down the spillway','Through the wildling nest'],1],
  ['Flicket is safe. It gives one short flash and waits.',['Answer with one flash','Strike the floodgate','Douse the lantern'],0]
 ];
 const [prompt,options,answer]=puzzle[step];
 modal(powered?(id==='voltSignal'?'Mountain lift controls':'The workshop cylinder'):'The old floodgate','<div class="stack"><small>Step '+(step+1)+' of '+puzzle.length+'</small><p>'+prompt+'</p>'+options.map((o,n)=>btn(o,'voltAnswer(\''+id+'\','+step+','+(n===answer)+','+puzzle.length+')')).join('')+'</div>',voltJournal)
}
function voltAnswer(id,step,correct,total){
 if(!onVoltridgeRoute()||voltGoal()[0]!==id)return;
 if(!correct)return msg('Try that step again','<p>Check the evidence and choose another option.</p>',()=>voltPuzzle(id,step),'Try again');
 if(step+1<total)return voltPuzzle(id,step+1);
 if(id==='voltArchive'){flag(id);finishVolt();return}
 markVolt(id);
 if(voltridgeChoice()===1){
  [S.x,S.y]=[29,8];S.safe=5;showMap();save();toast('The car arrives at the upper workshop.')
 }else msg('A light in the tunnel','<p>Flicket clings to your lantern, then points its beam down a stair cut into the rock.</p>',voltJournal,'Follow the light');
}
function finishVolt(){
 if(!voltComplete()){
  flag('voltEvidence');S.items.prism+=2;save();hud()
 }
 const powered=voltridgeChoice()===1;
 msg(powered?'Ada’s voice restored':'Beneath the floodgate',powered?
 '<p>Three wax fragments join into one voice. Ada warned the tower before it began the test. Ivo sends a copy to Snowcap on the next supply lift.</p>':
 '<p>The original copper carries Ada’s voice and a second signal the tower never logged. Beneath it, Oda finds the names of villagers who kept a rescue line open in secret. Nell sends the ledger to Snowcap.</p>',
 voltJournal,'Keep the evidence');
}
function voltAction(id){
 if(!onVoltridgeRoute())return;
 const [goal]=voltGoal(),powered=voltridgeChoice()===1;
 if(id==='voltExit')return exitVoltridge();
 if(powered&&has('voltSignal',4)&&['voltUpperLift','voltSignal'].includes(id)){
  [S.x,S.y]=id==='voltUpperLift'?[24,17]:[29,8];S.safe=5;showMap();save();return
 }
 if(id==='voltHabitat'){
  const pool=powered?[151,152,250]:[150,32,47];
  const rare=pool[Math.floor(Math.random()*pool.length)];
  return talk(powered?'Live-wire habitat':'Glowworm pool',img(rare,'mini'),powered?'Wildlings are feeding on the induction coils.':'Something lights up beneath the still water.','Approach '+names[rare],()=>encounter(rare),closeUI)
 }
 if(id!==goal){
  if(id==='voltArchive'&&has(id,4))return finishVolt();
  return voltJournal()
 }
 if(id==='voltGuide')return talk(powered?'Ivo, lift mechanic':'Oda, tunnel keeper',powered?12:31,powered?
  'The lights are holding. I can get you to the workshop, but check the brake before you send power to the motor.':
  'Follow the blue lights down. Flicket flashes twice when it’s in trouble. If it’s the old floodgate again, stop the wheel before you touch it.',
  'Take the route',()=>markVolt(id),closeUI);
 if(id==='voltArchive'&&!powered){
  return talk('The underground archive',31,'Three lines survive in the buried ledger. Look for proof that Ada was heard before the test.',
   'Read the entries',()=>{
    modal('The buried ledger','<div class="stack"><p>Which entry proves the tower received Ada’s warning before it began?</p>'+
     btn('00:00 · Rescue boat reported lost',"voltLedger(false)")+
     btn('17:52 · Ada’s warning acknowledged. Test starts at 18:00.',"voltLedger(true)",'primary')+
     btn('18:09 · The west floodgate closed.',"voltLedger(false)")+'</div>',voltJournal)
   },closeUI)
 }
 if(id==='voltSignal'||id==='voltArchive')return voltPuzzle(id)
}
function voltLedger(correct){
 if(!onVoltridgeRoute()||voltGoal()[0]!=='voltArchive')return;
 if(!correct)return msg('Check the times','<p>Find the entry showing the tower heard Ada before 18:00.</p>',()=>voltAction('voltArchive'),'Read again');
 flag('voltArchive');finishVolt()
}
function voltAftermath(i=S.i){
 const choice=voltridgeChoice();
 if(choice===null||!voltComplete())return '';
 if(i===5)return choice===0?
  'Oda’s ledger names a rescue line under the ice. Wren brings you a rubbing from the shelter and recognizes Ada’s unedited signal.':
  'Ivo’s repaired cylinder was on the first supply lift north. Wren has set it beside the frozen spring, ready to play in reverse.';
 if(i===6)return choice===0?
  'A keeper on Oda’s list reached Gloam with the original signal. Rhea recognizes a pause the tower’s version left out.':
  'One of Ivo’s wax copies came from Rhea. She remembers Ada recording the missing words again on the morning she sailed.';
 if(i===7)return choice===0?
  'The old rescue ledger is open on Vale’s desk. He has underlined the minute his crew acknowledged Ada’s warning.':
  'Ivo’s reconstructed cylinder keeps playing on the maintenance desk. Vale hears the warning again as the lift doors open.';
 return ''
}
function voltWitness(){
 const powered=voltridgeChoice()===1,fresh=!has('voltWitness');
 talk(powered?'Ivo, lift mechanic':'Oda, tunnel keeper',powered?12:31,powered?
  'The first lift north carried new coils for the spring. Take these moon nectars. The crew brewed them during the ride.':
  'We brought up a crate the rescue crew buried in the snow. The crystals inside still glow. Take them, and tell Mira their names are back in the ledger.',
  fresh?(powered?'Take two moon nectars':'Take two Prism crystals'):'See you',()=>{
   if(!has('voltWitness')){S.items[powered?'brew':'prism']+=2;flag('voltWitness');save();hud()}
  },closeUI)
}
function voltLight(t,X,Y,u){
 if(S.i!==4||farSkin||voltridgeChoice()===null||railMode()||vaultMode)return;
 const dark=darkVoltridge(),w=innerWidth,h=innerHeight;
 if(dark){c.fillStyle=onVoltridgeRoute()?'#020929ad':'#06122a88';c.fillRect(0,0,w,h)}
 c.save();c.globalCompositeOperation='screen';
 const lights=onVoltridgeRoute()?landmarks:dark?landmarks.filter(p=>p.mon&&!p.buddy):[...landmarks.filter(p=>['friend','worksite','inn','gym','bridge','studio','home'].includes(p.id)),...trees.filter(p=>p.dressing==='lamp')];
 if(dark&&onVoltridgeRoute())lights.push({x:tx,y:ty});
 for(const p of lights){
  const x=X(p.x,p.y),y=Y(p.y-.4);if(x< -u*4||x>w+u*4||y< -u*4||y>h+u*4)continue;
  const r=u*(dark?2.1:2.7),g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,dark?'#43edbc98':'#ffcb6eae');g.addColorStop(1,'#0000');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.restore()
}

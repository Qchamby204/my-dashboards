'use strict';
const portGoals=[
 ['stage','A light for every boat','Meet Lumi at the red pavilion on Lantern Walk. Help her light the festival lanterns.'],
 ['racer','A race for the light','Nix has two wildlings. Bring a second partner from the grass or the belfry nest, then meet her on Lantern Walk.'],
 ['studio','Three witnesses','Look through the telescope above Kip’s bakery.'],
 ['cider','The orchard thief','Find Bea’s missing lamb at the cider farm south of Orchard Row.'],
 ['anglers','The drowned bell','Fish with Sal on the pier west of the ferry.'],
 ['belfry','The fourth bell','Climb the belfry east of Bell Square. Return the three brass tags to their bells.'],
 ['lark','Into the squall','Board the wreck west of Sal’s pier. Get below deck and bring back the missing light.'],
 ['stage','A light in the window','Take the little lantern back to Lumi on the stage.'],
 ['duets','The Crest Cup','Face the harbour champions at the fountain. Earn Piper’s Breeze Crest to enter.']
];
function festivalProgress(){
 const s=portState();
 if(!s.beat)return 0;if(!s.race)return 1;
 return !s.star?2:!s.farm?3:!s.hook?4:!s.tower?5:!s.choice?6:!s.ending?7:8
}
function portLink(){
 const n=festivalProgress();
 return '<button class="fieldLink portLink" onclick="portBoard()"><img src="haven/p1.webp" alt=""><span><b>The Last Lantern</b><small>'+portGoals[n][1]+'</small></span><strong>'+n+'/8</strong></button>'
}
function pathCall(id){go(id)}
function portBoard(){
 if(!bellCoast())return;
 const s=portState(),n=festivalProgress(),[id,title,hint]=portGoals[n];
 const picks=[['stage','Festival',s.beat?'More fireflies':'Light the lanterns',1],['studio','Bakery',s.star?'Loft & journal':'Find the attic',-1],['cider','Orchard',s.egg?(S.steps>=s.egg.ready?'Egg ready':'Egg • '+(s.egg.ready-S.steps)+' steps'):'Barn & nursery',2],['anglers','Fishing pier','Cast a line',5],['belfry','Belfry','Fit the tags',0],['lark','The Lark',s.tower?'Board the wreck':'A light offshore',4],['dig','Amber ruins',bridgeOpen()?'Dig for fossils':'Across the river',7],['duets','Doubles court','Pair battles',8],['games','Prize cart','Festival shop',6],['racer','Nix',s.race?'Rematch • '+s.race+' won':'First challenge',-2]];
 const list=picks.map(([dest,label,note,pic])=>'<button class="portTile" onclick="pathCall(\''+dest+'\')" '+(dest==='dig'&&!bridgeOpen()?'disabled':'')+'><img alt="" src="'+(pic===-1?'surge/captain.webp':pic===-2?portrait(48):portPic(pic))+'"><span>'+label+'<small>'+note+'</small></span></button>').join('');
 const clue=n===6?(s.boss?'Choose where to hang the lantern in the captain’s cabin.':s.defended?'Enter the cabin from the hold. Face Veilray in the mirror.':s.hold?'Find Nix in the hold and challenge the Collectors together.':s.deck?'Climb through the hatch and reach the bilge pump.':hint):hint;
 const state=s.storm?'Squall • Break the spell at the wreck':tideHours[portTime()]+' · '+ferryLeft()+' steps to '+tideHours[(portTime()+1)%5].toLowerCase();
 modal('Lantern festival','<div class="harbourBook"><div class="billPage"><header class="playbill"><small>Bellhaven • '+n+' / 8</small><h2>The Last Lantern</h2></header><div class="stack bellClue"><h3>'+title+'</h3><p>'+clue+'</p>'+
 (n>=2&&n<6?'<div class="witness">'+clueStamps()+'</div>':'')+
 btn((s.explore?'Show direction':'Walk')+' • '+(thingsMap.get(id)?.label||title),"portGo('"+id+"')",'primary wide')+
 '<button class="portWeather" onclick="tidePanel()">'+ico(s.storm?'volt':festivalNight()?'moon':'sun')+state+ico('tune')+'</button>'+ferryLink()+'</div></div><div class="stack"><div class="line"><h3>Places</h3><small>'+ (s.tokens||0)+' tickets</small></div><div class="portIndex">'+list+'</div>'+
 btn('Explorer mode • '+(s.explore?'On':'Off'),'explorerInfo()','small sea')+btn('Bellhaven map','coastChart()','small')+'</div></div>',closeUI,true)
}
function clueStamps(){
 let s=portState();
 return [['star','Telescope','Sun','studio'],['farm','Cider press','Leaf','cider'],['hook','Fishhook','Moon','anglers']].map(([key,title,answer,dest])=>'<button onclick="portGo(\''+dest+'\')" class="'+(s[key]?'done':'')+'">'+ico(s[key]?answer.toLowerCase():'help')+'<small>'+title+'</small><b>'+(s[key]?answer:'?')+'</b></button>').join('')
}
function tidePanel(){
 const s=portState();
 modal('Time & weather','<div class="stack"><p>The tide turns every 165 steps in Bellhaven. Rest here to choose the light and change what comes out in the grass.</p>'+(s.storm?'<b>The squall will last until you rescue the ship’s lantern.</b>':'')+
 ferryLink()+tideHours.map((v,n)=>'<button class="caseLine" onclick="setTide('+n+')">'+ico(['sun','sun','drop','moon','moon'][n])+'<span>'+v+'<small>'+['Petip and Chirrup • Dawn evolution','Orchard flocks • Dawn evolution','Pipplash and Bubbler • Tide boost','Tollit leaves the nest • Dusk evolution','More Duskit and Tollit • Dusk evolution'][n]+'</small></span>'+(n===portTime()?ico('check'):'')+'</button>').join('')+'</div>',portBoard)
}
function explorerInfo(){
 const s=portState();
 modal('Explorer mode','<div class="stack"><p>Leave some of Bellhaven a mystery. Unvisited districts are hidden on the chart. The compass gives a bearing and distance in place of walking straight to your goal.</p><p>Tap the ground or drag to steer. You can still ride, visit unlocked air stops and turn guidance back on here.</p>'+btn(s.explore?'Restore guided travel':'Explore on my own','toggleExplorer()','primary')+'</div>',portBoard)
}
function toggleExplorer(){
 const s=portState();s.explore=!s.explore;delete s.bearing;s.visits=(s.visits||1)|(1<<wardAt());guiding=false;save();closeUI();hud();toast(s.explore?'Explorer mode • Follow your compass':'Guided travel restored')
}
function hiddenWard(j){
 return bellCoast()&&S.haven?.explore&&!openStop(j)&&!(portState().visits&(1<<j))
}
const portBearing=()=>bellCoast()&&S.haven?.explore&&S.haven?.bearing?thingsMap.get(S.haven.bearing):null;
function portGo(id){
 const p=thingsMap.get(id);
 if(!bellCoast()||!p)return;
 if(!S.haven?.explore||Math.hypot(p.x-S.x,p.y-S.y)<4)return go(id);
 portState().bearing=id;save();hud();
 const x=p.x-S.x,y=p.y-S.y;
 const d=['east','southeast','south','southwest','west','northwest','north','northeast'][(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8];
 closeUI();toast((p.label||'Trail')+' • '+Math.round(Math.hypot(x,y))+' paces '+d)
}
function giveTickets(n){
 const s=portState();s.tokens=(s.tokens||0)+n;save();song([494,587,740])
}
function festivalSceneAt(n,rows,end=portBoard,label='Continue'){
 reelStart('Bellhaven   /   The Last Lantern',roomPic(n),rows,end,{ok:label,exit:closeUI})
}
// Keep the command area steady when a tap changes the state of a puzzle or doubles battle.
function festivalPanel(title,html,leave=closeUI,big=false){
 const pane=over.querySelector('.modal .scroll');
 if(pane?.querySelectorAll&&over.querySelector('.modalHead h2')?.textContent===title){
  const pos=pane.scrollTop,buttons=[...pane.querySelectorAll('button')],focus=buttons.indexOf(document.activeElement);
  pane.innerHTML=html;esc=leave;pane.scrollTop=pos;
  if(focus>=0)pane.querySelectorAll('button')[focus]?.focus({preventScroll:true});
  return
 }
 modal(title,html,leave,big)
}
function playStage(){
 const s=portState();
 if(!s.beat)return festivalSceneAt(7,[
 [54,'Mind the fireflies! Every family lights a lantern for somebody out at sea. We let them go together.'],
 [48,'I put my brother’s on the front step. He hates heights.'],
 [54,'Nix, that’s a paper bag with a hole in it.'],
 [48,'Then you’d better lend me a lantern. Last one down to the water buys breakfast!']
 ],()=>lanternFair(),'Light the lanterns');
 if(s.choice&&!s.ending)return returnLight();
 modal('Lantern stage','<div class="stack"><header class="playbill"><h2>'+ (s.ending?'A harbour of stars':'The night watch')+'</h2></header><p>'+(s.ending?(s.choice===1?'Ivo’s little bell rings whenever a fishing boat comes in.':'The lights under the pier lead the last boat home each night.'):portGoals[festivalProgress()][2])+'</p>'+btn('More fireflies • Win tickets','lanternFair()','primary')+btn(s.ending?'Replay the finale':'Festival journal',s.ending?'returnLight(true)':'portBoard()','sea')+btn('Visit the fountain',"go('duets')",'small')+'</div>')
}
// Keep the original completion flag so all festival progress survives.
let fairBoard=null;
function lanternFair(){
 const repeat=!!portState().beat;
 fairBoard={width:repeat?4:3,torn:repeat?[0,1,6,7,10,11,12,13]:[1,3,8],lit:[]};
 showFair()
}
function showFair(hint='Tap a lit lantern to take its firefly back.'){
 const {width:w,torn,lit}=fairBoard;
 const cells=Array.from({length:w*w},(_,k)=>{
  const broken=torn.includes(k),on=lit.includes(k);
  const label='Row '+(Math.floor(k/w)+1)+', column '+(k%w+1)+(broken?', torn':on?', lit':', unlit');
  return '<button aria-label="'+label+'" aria-pressed="'+on+'" '+(broken?'disabled':'onclick="placeFirefly('+k+')"')+'><span>'+ico(broken?'close':on?'sun':'star')+'</span></button>'
 }).join('');
 festivalPanel('Lantern Walk','<div class="stack"><div class="line"><b>Set the fireflies free</b><small>'+lit.length+' / '+w+'</small></div>'+
  '<p>Light one lantern in each row and column. Skip the torn ones marked ×.</p>'+
  '<div class="fairGrid" style="--across:'+w+'">'+cells+'</div><small role="status">'+hint+'</small>'+
  btn('Start over','lanternFair()','small')+'</div>',()=>{fairBoard=null;closeUI()})
}
function placeFirefly(k){
 if(!fairBoard||!Number.isInteger(k))return;
 const {width:w,torn,lit}=fairBoard;
 if(k<0||k>=w*w||torn.includes(k))return;
 if(lit.includes(k)){lit.splice(lit.indexOf(k),1);return showFair()}
 if(lit.some(v=>Math.floor(k/w)===Math.floor(v/w)))return showFair('This row is already lit. Tap its firefly to move it.');
 if(lit.some(v=>k%w===v%w))return showFair('This column is already lit. Tap its firefly to move it.');
 lit.push(k);
 if(lit.length<w)return showFair();
 fairBoard=null;const s=portState(),first=!s.beat;s.beat=true;giveTickets(first?5:s.crestPin?4:2);flash();
 if(!first)return msg('Perfect finish',s.crestPin?'You earned four festival tickets.':'You earned two festival tickets.',playStage,'Back to the stage');
 festivalSceneAt(7,[['A sudden hush','The lanterns lift. One dives straight into the water. A wet trail of tiny footprints leads back across the stage.'],[53,'You missed a name.'],[48,'I know that voice. You! Meet me by the fountain. Bring your best partner.'],[54,'Five tickets for our lamplighter. And take my coat, will you? Look at the sky.']],portBoard,'Find Nix')
}
function meetNix(){
 const s=portState();
 if(!s.beat)return msg('Nix','Save your breath. Lumi needs help with those lanterns. Then we’ll see which of us has the quicker partner.',()=>go('stage'),'Visit the stage');
 const again=s.race;
 festivalSceneAt(7,again?[[48,s.race>=3?'You’ve earned your spot at the fireworks. But I’m ready for '+names[s.lastLead||lead().id]+' this time. Care to go again?':'I remember who led your last match. I’ve been working on a new opening. Three wins gets you the front row at the fireworks.']]:
 [[48,'Ivo was my little brother. He used to steal the last lantern so the festival couldn’t end. Twelve years later, and he’s still doing it.'],
 [48,'There’s a ship on the reef that only comes in during storms. I’m going aboard. Before you offer to come, show me how you keep a partner safe.']],
 ()=>startHavenDuel('nix'),again?'Rematch':'Battle Nix')
}
function giveClue(key,rows,n){
 const s=portState();if(!s.race)return msg('The lantern festival','Meet Lumi and Nix on Lantern Walk first.',portBoard,'Festival journal');
 if(s[key])return portBoard();
 festivalSceneAt(n,rows,()=>{s[key]=1;giveTickets(3);portBoard()},'Record clue')
}
function returnLight(replay=false){
 const s=portState();if(!s.choice)return;
 if(!replay){s.offset=(660-S.steps%825+825)%825;s.ending=1;giveTickets(12);hud();renderMap(performance.now())}
 festivalSceneAt(7,[
 [54,'The town ledger says eight names. Look at the gap between the lines. There’s room for a child.'],
 [48,'I used to make him go to bed before the fireworks. I thought he was scared of the noise.'],
 [53,'I hated the bit afterwards. Everybody going home.'],
 [48,s.choice===1?'Then come home with me. I live in the bakery attic now. Fair warning, the roof leaks.':'I’ll light your lantern every evening. If you’re keeping watch, somebody ought to keep watch with you.'],
 ['The ninth lantern',s.choice===1?'A second shadow joins Nix at the attic window. Across the harbour, every other window lights up in reply.':'A pale fin lifts the lantern out of the water. Nine sparks fly up from the ship. The last hangs in the air until Nix waves back.',{notes:[392,494,587,784,988]}],
 [54,'Look at your partner’s eyes. When a starter reaches its final form, take it into battle at full Charge. You can wake the light inside it.']
 ],()=>{if(replay)return playStage();msg('The Last Lantern','Starter awakening unlocked. You won 12 tickets. Return to the wreck for Veilray, or take on the Crest Cup after your first crest.',closeUI,'Watch the fireworks')},'Light the sky')
}
function havenAction(id){
 const s=portState();
 switch(id){
  case 'stage':case 'drummer':playStage();break;
  case 'studio':visitRoom(0);break;
  case 'belfry':visitRoom(3);break;
  case 'racer':meetNix();break;
  case 'games':prizeCart();break;
  case 'proctor':case 'duets':duetDesk();break;
  case 'press':case 'rancher':case 'cider':visitRoom(2);break;
  case 'anglers':case 'angler':fishingDock();break;
  case 'dig':digAmber();break;
  case 'lark':if(s.tower)visitRoom(4);else msg('On the reef','Through the mist you can just make out a name. The Lark. Someone has hung a little red lantern from its broken mast. Restore the tags in the belfry to bring her in.',portBoard,'Follow the lantern');break;
  default:return false
 }
 return true
}

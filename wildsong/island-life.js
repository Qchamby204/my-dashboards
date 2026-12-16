'use strict';
// A choice resettles a visitor on the waterfront. Their song calls one
// family into the harbour grass as well as leaving a guaranteed sighting.
const pierStories=[
 [[48,146,'Paper flotilla','Mira taught us to fold her rubbing. Mine is on its third crossing.','flowers'],
  [51,154,'Bell foundry','Nell let the smallest one tap the stamp. It rang every bell in town.','barrels']],
 [[57,162,'Spare uniforms','Kit gave me his second coat. I unpicked the lining. Listen to it now.','barrels'],
  [60,158,'Glass garden','We planted the empty bottles neck up. At low tide the whole beach sings.','flowers']],
 [[28,22,'Birthday kiln','Lio stamped two little suns on every cup that came out of the kiln today.','barrels'],
  [66,36,'Ledger room','Bram left the ledger open. The whole street has brought their receipts.','lamp']],
 [[75,30,'Earring post','Kit’s badge keeps picking up our kettle. Today someone at the other end put the milk in.','flowers'],
  [11,14,'Ring garden','We laid Yara’s map over the roots. The smaller ring had a front door.','bloom']],
 [[31,26,'Night school','Nobody could read the blackboard. Now the letters light up if we sing them.','lamp'],
  [12,150,'Lift repairs','I ran the lift all night. Most passengers got in for a second ride.','barrels']],
 [[13,28,'Warm benches','Mira stayed so long that we put out chairs. Nobody has asked what she heard.','camp'],
  [5,40,'Thread line','That red thread ran all the way to my door. I’ll say it to her face this time.','lamp']],
 [[54,32,'Moon singers','Mira left us a rest in the middle of each verse. Something sings from under the floor.','lamp'],
  [38,16,'Quiet steps','When you played the low part a second set of feet joined the dance. I’ve left them my shoes.','flowers']],
 [[23,45,'Orange fleet','Mira called for one spare pair of hands. I had to send a second boat.','barrels'],
  [16,34,'Spring workshop','Kit opened the lock. Now we’re making sure it can never be shut again.','lamp']]
];
function harbourChoice(){
 const n=S.chapter?.[S.i]?.choice;
 return has('trace')&&(n===0||n===1)?n:null
}
function harbourGuest(){return pierStories[S.i]?.[harbourChoice()]}
function townNews(p=harbourGuest()){
 return p?p[2]+' • '+castNames[p[0]]+' and '+names[p[1]]+' have moved to the ferry landing.':''
}
function populatePier(add){
 const v=thingsMap.get('villager'),p=thingsMap.get('port'),choice=harbourChoice(),g=harbourGuest();
 const reserved=new Set();
 const free=(x,y)=>!reserved.has(posKey(x,y))&&!['X','~','^'].includes(terrain(x,y))&&landmarks.every(q=>q===v||Math.hypot(q.x-x,q.y-y)>1);
 function space(x,y){
  for(let d=0;d<12;d++)for(let j=-d;j<=d;j++)for(let k of [-1,1]){
   const a=x+j,b=y+k*(d-Math.abs(j));
   if(!free(a,b)||!route(south(),42,a,b))continue;
   reserved.add(posKey(a,b));return [a,b]
  }
  return [south(),42]
 }
 if(g){
  const [actor,mon,story,,dress]=g,side=choice?-1:1;
  const [x,y]=space(p.x+side,p.y-3);
  add('pierGuest',x,y,castNames[actor],actor,1.5,1.75,{who:true});
  trees.push({x:x+.94*side,y:y-.16,obj:9,dressing:dress,w:1.17,h:1.37});
  const place=space(p.x-2*side,p.y-2);
  add('roamerPier'+choice,...place,story,0,1.62,1.6,{mon})
 }
 const stop=(id,dx,dy)=>{const q=thingsMap.get(id);return space(q.x+dx,q.y+dy)};
 v.stops=[space(v.x,v.y),stop('shop',1,1),stop('heal',-1,1),stop('port',0,-2),space(south()+(S.i%2?2:-2),44)];
 [v.x,v.y]=v.stops[0]
}
function talkAtPier(){
 const g=harbourGuest();if(!g)return;
 const [actor,mon,title,line]=g,first=!has('pierGift');
 fieldScene([[actor,line,{partner:mon,notes:sealSong[S.i].slice(harbourChoice(),harbourChoice()+3)}],
  [title,names[mon]+' is nesting by the landing. Listen for its song in the grass around '+localNames[S.i]+'.'+(first?' You found a prism chime in the nest.':'')]],
  ()=>{if(!has('pierGift')){flag('pierGift');S.items.prism++;save()}closeUI()},'Back to the pier')
}
// The first trip into the countryside is player-led. The path still lights
// up, and direct taps on visible scenery and local services always work.
function firstWalk(){
 return onMainland()&&!has('assistedTravel')&&!has('walked')&&!has('guard')&&!bridgeOpen()&&!fieldTracking()
}
function discoverTrail(){
 if(!firstWalk()||onArrival||mount()==='fly'||Math.hypot(S.x-south(),S.y-42)<15)return;
 flag('walked');routeFeedback();toast('Trail charted • Go now walks to your goal')
}
function pointToGoal(){
 guiding=true;hud();pointGuide();
 toast('Tap the path to walk. Go unlocks beyond town.')
}

// The three coastal objectives are independent save flags. On some islands
// people meet you after you have evidence or after a challenge on the road.
const harbourOrders=[
 ['meet','trace','guard'],['trace','meet','guard'],['meet','guard','trace'],['trace','guard','meet'],
 ['meet','trace','guard'],['guard','trace','meet'],['guard','meet','trace'],['meet','trace','guard']
];
function harbourTestimony(){
 if(!has('trace'))return ch().first[1];
 switch(S.i){
 case 1:return 'So that was Kit shouting from the crane. I’ll go down to the crossing. Follow the jars. The ones that are still singing float the wrong way.';
 case 3:return 'The deep ring belongs to the roots. When a branch reaches out over the water, send a root up to meet it. I’ll hold this end.';
 case 5:return 'The spring gives you the end of the tune first. Turn it round at the crossing and the ice should remember how to join up.';
 default:return ch().first[1]
 }
}
function trailChallenge(){
 if(has('trace'))return ch().duel;
 if(S.i===2)return 'The kiln door is too hot to touch. If you can get past me, I’ll lend you my gloves. I stitched them myself. Try not to laugh.';
 return ch().duel
}
function bridgeClue(){
 return ['Answer the bell rope with Ada’s three notes.','Turn the sluices to carry the jars inland.','Set Bram’s kiln clock to the hour of the first test.','Weave the roots and branches together.','Follow the blue signal at the crossing.','Turn the tune in the ice around.','Conduct the spaces in Mira’s part.','Turn the prisms to free the moonlight.'][S.i]
}
const bridgeActs=[
 {title:'Ada’s whistle',line:'A skiff is caught under the bridge. Play the three notes down the rope so the pilot knows to duck.',keys:['A','E','G⁺'],pitches:[1,4,5],phrase:[2,1,0],success:'The pilot ducks. The pulley rattles and her little skiff slips through.'},
 {title:'The inland tide',line:'Each tap turns one sluice a quarter turn. Line up all three currents toward the beach ↑.',keys:['Reef','Strand','Pier'],start:[2,1,3],target:[0,0,0],symbols:['↑','→','↓','←'],success:'The empty jars run uphill, necks clinking like a pocketful of change.'},
 {title:'Bram’s kiln clock',line:'The ledger marks the first test at sunset. Wind the clock there and pull the drain.',keys:['−1 hour','+1 hour','Drain'],start:[1],target:[4],symbols:['Dawn','Morning','Noon','Afternoon','Sunset','Midnight'],success:'The shadow of the hand touches the little sun. The channel runs dry.'},
 {title:'Living bridge',line:'The boughs reach high, low, low, high. Match each with a root from the opposite side.',keys:['Low root','High root'],pitches:[0,5],phrase:[0,1,1,0],success:'Each new leaf has a footprint on it. One of them fits the sole of your shoe.'},
 null, // Voltridge has two playable routes in place of the bridge.
 {title:'The ice reel',line:'The spring played A, G⁺, E, E. Start at the end and play the whole phrase backwards.',keys:['A','E','G⁺'],pitches:[1,4,5],phrase:[1,1,2,0],success:'The ice splits. The two halves turn in the current and lock together.'},
 {title:'Leave a little dark',line:'Mira’s lanterns go on, off, off, on, off. Raise your lamp only in the dark. Rest when hers shines.',keys:['Rest','Raise'],pitches:[null,3],phrase:[0,1,1,0,1],success:'Two sets of lanterns make one unbroken path over the water.'},
 {title:'Moon in the glass',line:'Turn the three prisms until they all face the moon ☾. Each one also turns the prism to its right.',keys:['West','Crown','East'],start:[1,0,2],target:[2,2,2],symbols:['☀','✦','☾'],success:'A crescent of cold light passes through the lock. Kit puts his spring back in his pocket.'}
];
let bridgeRun=null;
function crossing(){
 const i=S.i,q=bridgeActs[i];
 if(!onMainland()||!q||bridgeOpen()||stage()!=='span')return;
 bridgeRun={i,owner:S,steps:[],v:q.start?.slice(),message:''};
 drawCrossing();
 if(i===0||i===5)playCrossing()
}
function atBridge(){
 return !!(bridgeRun&&bridgeRun.owner===S&&bridgeRun.i===S.i&&onMainland()&&mode==='map'&&!bridgeOpen()&&over.innerHTML.includes('id="spanAct"'))
}
function playCrossing(){
 if(!atBridge())return;
 const q=bridgeActs[S.i];if(!q.phrase)return;
 const seq=S.i===5?[...q.phrase].reverse():q.phrase;
 const d=bridgeRun;
 seq.forEach((k,j)=>{
  if(q.pitches[k]!==null)whistle([q.pitches[k]],false,j*.4);
  setTimeout(()=>{
   if(d!==bridgeRun||!atBridge()||motionLow)return;
   const e=$('spanAct').querySelector?.('[data-key="'+k+'"]');
   e?.animate?.([{backgroundColor:'#e49646',color:'#181d35'},{backgroundColor:'#e49646',color:'#181d35'},{}],{duration:380})
  },j*400)
 })
}
function bridgeAssist(){
 const d=bridgeRun,q=bridgeActs[d.i];
 if(q.phrase)return q.phrase[d.steps.length];
 if(d.i===2)return d.v[0]===4?2:d.v[0]===5?0:1;
 return d.v.findIndex((k,j)=>k!==q.target[j])
}
function bridgeHint(){
 if(!atBridge())return;
 bridgeRun.message='Next move • '+bridgeActs[S.i].keys[bridgeAssist()];drawCrossing()
}
function drawCrossing(){
 const d=bridgeRun,i=d.i,q=bridgeActs[i];
 const display=q.phrase?q.phrase.map((k,n)=>n<d.steps.length?q.keys[k]:i===0?q.keys[k]:i===3?(k?'Low':'High'):i===6?(k?'Dark':'Light'):'?'):d.v.map(k=>q.symbols[k]);
 const row=display.map((v,n)=>{
  const state=q.phrase?n<d.steps.length?'set':n===d.steps.length?'next':'':d.v[n]===q.target[n]?'set':'';
  return '<span class="'+state+'">'+v+'</span>'
 }).join('');
 const keys=q.keys.map((name,n)=>'<button data-key="'+n+'" onclick="tryBridge('+n+')">'+(q.pitches&&q.pitches[n]!=null?ico('note'):'')+name+'</button>').join('');
 festivalPanel(q.title,'<div class="stack" id="spanAct"><div class="spanVista" style="--land:url('+bgLocal()+')"><b>'+areas[i].n+' • Crossing</b><div class="spanMarks">'+row+'</div></div><p>'+q.line+'</p><div class="spanPads">'+keys+'</div><small role="status">'+(d.message||q.phrase&&d.steps.length+' of '+q.phrase.length+' beats'||'Move the controls to release the bridge.')+'</small><div class="grid">'+(i===0||i===5?btn('Replay call','playCrossing()','small sea'):btn('Reset','crossing()','small'))+btn('Hint','bridgeHint()','small')+'</div></div>',()=>{bridgeRun=null;closeUI()})
}
function tryBridge(j){
 if(!atBridge())return;
 const d=bridgeRun,i=d.i,q=bridgeActs[i];
 if(!Number.isInteger(j)||j<0||j>=q.keys.length)return;
 let done=false;d.message='';
 if(q.phrase){
  if(q.pitches[j]!=null)whistle([q.pitches[j]]);
  if(q.phrase[d.steps.length]!==j)d.message='Try this beat again. Your earlier beats still count.';
  else{d.steps.push(j);done=d.steps.length===q.phrase.length}
 }else{
  tone(pipes[j],.18);
  if(i===2){
   if(j===2){
    done=d.v[0]===4;
    if(!done)d.message='The channel is still hot. Wind to sunset first.'
   }else d.v[0]=(d.v[0]+(j?1:5))%6
  }else{
   d.v[j]=(d.v[j]+1)%q.symbols.length;
   if(i===7&&j<2)d.v[j+1]=(d.v[j+1]+1)%q.symbols.length;
   done=d.v.every((v,n)=>v===q.target[n])
  }
 }
 if(!done)return drawCrossing();
 bridgeRun=null;
 const v=ch().bridge;
 fieldScene([[v[0],q.success+(i===0?' I saw a Collector carrying a lamp into the caves.':'')]],()=>{flag('span');save();flash();showMap();toast('Crossing open • '+taskName())},'Cross the river',bgLocal(),false)
}

// A distant silhouette stays in the bearing of the actual landmark. Keep
// clear of the compass, the minimap and the buttons along the bottom.
function coastBearing(p,X,Y,u){
 if(!onMainland()||!p||!active(p)||innerHeight<470||bellCoast()&&S.haven?.explore||!firstWalk()&&!guiding)return;
 const cx=innerWidth*.5,cy=innerHeight*.5,dx=X(p.x)-cx,dy=Y(p.y)-cy;
 if(Math.abs(dx)<cx+u*.4&&Math.abs(dy)<cy+u*.4)return;
 const asset=coastalSprite(p)||(p.landmark?landmarkArt[S.i]:p.who?folk[p.obj]:p.mon?wildArt[p.mon]:objs[p.obj]);
 if(!asset?.naturalWidth)return;
 const limit=Math.min((cx-34)/Math.max(1,Math.abs(dx)),(cy-(dy<0?193:145))/Math.max(1,Math.abs(dy)));
 if(limit<=0)return;
 const x=cx+dx*limit,y=cy+dy*limit;
 c.save();c.translate(x,y);c.lineWidth=2;
 c.strokeStyle='#f6d07c';c.fillStyle='#0a203eea';
 c.beginPath();c.arc(0,0,19,0,2*Math.PI);c.fill();c.stroke();
 const scale=32/Math.max(asset.naturalHeight,asset.naturalWidth),w=scale*asset.naturalWidth,h=scale*asset.naturalHeight;
 c.drawImage(asset,-w/2,-h/2,w,h);
 c.rotate(Math.atan2(dy,dx));c.fillStyle='#ffe59c';c.strokeStyle='#603022';
 c.beginPath();c.moveTo(20,-6);c.lineTo(30,0);c.lineTo(20,6);c.closePath();c.fill();c.stroke();c.restore()
}
function assistFirstWalk(){
 if(!firstWalk()||mode!=='map'||busy||B)return;
 flag('assistedTravel');save();hud();go(taskId())
}

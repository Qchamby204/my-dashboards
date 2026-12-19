'use strict';
// Fishing is turn based so the same rules work with touch, a keyboard or reduced motion.
let fishing;
function fishingDock(){
 const s=portState();fishing=null;
 modal('Sal’s pier','<div class="stack"><div class="dockVista">'+roomFigure(s.choice===2?53:55)+'<img src="haven/p5.webp" alt=""></div><p>'+(s.choice===2?'Ivo has tied a lantern to each post. He points out a shadow just beneath the waves.':s.hook?'Sal has fresh bait. A silver ripple cuts through the shallows.':'“You see that bit of brass under the pier? Something’s made off with the third bell tag.”')+'</p>'+
 btn('Cast a line','castLine()','primary')+(s.choice===2?btn('Talk to Ivo','pierStory()','sea'):'')+btn('Festival journal','portBoard()','small')+'</div>')
}
function pierStory(){festivalSceneAt(4,[[53,'My sister reads to me from the pier now. She thinks I can’t tell when she’s skipping the boring bits.'],[53,'Do me a favour? Tell her I like hearing about the weather.']],fishingDock,'Sit with Ivo')}
function castLine(){
 fishing={fish:Math.floor(Math.random()*3),pull:0,depth:6,step:0,pattern:[0,2,1,0,2,1,2,0,0]};fishView()
}
function fishView(){
 const f=fishing,p=f.pattern[(f.step+f.fish)%9];
 festivalPanel('Line in the water','<div class="stack"><div class="dockVista fishSea"><div class="floatTip" style="left:'+(13+f.depth*11)+'%">'+ico('drop')+'</div><img src="haven/p5.webp" alt=""></div><div class="line"><b>'+['Slack','Tug','Big pull'][p]+' • +'+p+' tension</b><small>'+f.depth+' m to shore</small></div><div class="tension">'+[1,2,3,4,5].map(n=>'<i class="'+(n<=f.pull?'full':n<=f.pull+p?'next':'')+'"></i>').join('')+'</div><small>The line snaps above 5. The next pull is included in the preview.</small><div class="grid">'+btn('Reel 2 m • +1','fishTurn(1)','primary')+btn('Give slack • −3','fishTurn(0)','sea')+'</div><small>Reel now for '+(f.pull+p+1)+' tension or ease off for '+Math.max(0,f.pull+p-3)+'.</small></div>',fishingDock)
}
function fishTurn(reelIn){
 const f=fishing;if(!f)return;
 f.pull=Math.max(0,f.pull+f.pattern[(f.step++ + f.fish)%9]+(reelIn?1:-3));
 if(f.pull>5){fishing=null;return msg('The line snapped','Sal hands you a fresh hook. Give slack before a strong pull.',castLine,'Cast again')}
 if(reelIn)f.depth-=2;
 tone(330+f.pull*66,.16,.05,'sine');
 if(f.depth>0)return fishView();
 fishing=null;const s=portState();s.fish=(s.fish||0)+1;giveTickets(1);
 if(s.race&&!s.hook)return giveClue('hook',[[55,'Look at that. A brass crescent with three little dents. That’s a moon if ever I saw one.'],[53,'Sal? I tried to tie her up like you showed me. The rope went right through my fingers.'],[55,'Easy, lad. You were eight. That was never your job.']],4);
 const id=(s.choice&&festivalNight()?[20,21,114]:[20,12,7])[f.fish];
 msg('A bite!','You earned a ticket. '+names[id]+' is circling the pier.',()=>portWild(id),'Meet '+names[id])
}
const cartStock=[['tonic',1],['seed',3],['prism',4],['brew',3]];
function prizeCart(){
 const s=portState(),tokens=s.tokens||0;
 festivalPanel('Prize cart','<div class="stack"><div class="line"><h3>Lantern fair</h3><b>'+tokens+' tickets</b></div><p>Earn tickets on Lantern Walk, at the pier or in doubles battles.</p>'+cartStock.map(([id,cost],n)=>'<button class="caseLine" onclick="buyPrize('+n+')" '+(tokens<cost?'disabled':'')+'>'+ico(things[id][3])+'<span>'+things[id][0]+'<small>'+things[id][2]+' • Own '+S.items[id]+'</small></span><b>'+cost+'</b></button>').join('')+
 btn(s.crestPin?'Golden bell • Worn':'Golden bell • 15 tickets','buyPrize(4)','primary',s.crestPin||tokens<15)+'<small>The golden bell adds a gold trim to your festival button and doubles tickets won on Lantern Walk.</small>'+btn('Light the lanterns',"go('stage')",'small')+'</div>')
}
function buyPrize(n){
 const s=portState(),[id,cost]=cartStock[n]||['bell',15];if(!(s.tokens>=cost)||n===4&&s.crestPin)return;
 s.tokens-=cost;if(n===4)s.crestPin=true;else S.items[id]++;save();hud();song([494,659]);prizeCart()
}
let excavation;
function digAmber(reset=false){
 if(!bridgeOpen())return;
 if(!excavation||reset){
  const k=Math.floor(Math.random()*16);
  excavation={at:k,tried:[],found:false}
 }
 const d=excavation;
 const stones=Array.from({length:16},(_,j)=>{
  const known=d.tried.includes(j),dist=Math.abs(j%4-d.at%4)+Math.abs((j>>2)-(d.at>>2));
  return '<button onclick="dustAmber('+j+')" '+(known?'disabled class="dug"':'')+' aria-label="Dig plot '+(j+1)+'">'+(known?dist||img(112):ico('stone'))+'</button>'
 }).join('');
 festivalPanel('Amber ruins','<div class="stack"><div class="line"><b>The sleeping herd</b><small>'+(6-d.tried.length)+' digs left</small></div><div class="puzzleTiles amber">'+stones+'</div><p>Find the fossil. Each number tells you how many squares away it is, counting across and down. Diagonals count as two.</p>'+btn('Survey a new patch','digAmber(true)','small')+'</div>')
}
function dustAmber(k){
 const d=excavation;if(!d||d.tried.includes(k))return;
 d.tried.push(k);tone(262+d.tried.length*60,.17,.04,'triangle');
 if(k===d.at){
  excavation=null;portState().fossils=(portState().fossils||0)+1;giveTickets(3);
  return festivalSceneAt(3,[['Back at the belfry','Tolliver turns your find over in his hand. The three amber points begin to glow.'],[51,'Something’s moving in this stone. Here, hold it against the bronze.'],['Under the amber','The bell answers. A tiny hoof strikes the stone from inside. A second tap and the whole hillside rattles.',{partner:112,shake:true,notes:[196,294,392]}]],()=>portWild(112),'Meet Amberhorn')
 }
 if(d.tried.length>=6){excavation=null;return msg('The light fades','The survey team has marked out a fresh patch of amber.',digAmber,'Try again')}
 digAmber()
}
function wreckAction(n,j){
 const s=portState();
 if(n===4){
  if(j===0){
   s.log=true;save();
   return festivalSceneAt(4,[['Ship’s log • Last entry','Eight crew aboard. One boy found asleep under the flour sacks. Kept him close when the deck went under.'],[48,'He drew a little map of the locks. Left, right, right, left. He was always drawing on things. Even Mum’s passport.']],()=>visitRoom(4),'Go to the wheel')
  }
  if(j===1)return helm();
  if(!s.deck)return roomMsg(4,'A rusted hatch','An iron chain runs from the hatch to the wheel. Check the logbook and turn the helm.');
  return visitRoom(5)
 }
 if(n===5){
  if(!j)return s.hold?roomMsg(5,'Dry boards','Fresh boot prints lead to the cabin.'):pumpGame();
  if(j===1){
   if(!s.hold)return roomMsg(5,'Out of reach','The Collectors are on the far side of the flood. Find a path to the bilge pump.');
   if(s.defended)return roomMsg(5,'No one left','Rusk’s coat hangs on a nail. In the pocket is a list of names. Beside every one is a price.');
   if(s.pair?.kind==='wreck')return duetBoard();
   return festivalSceneAt(5,[[52,'One little flame can keep every lighthouse on this coast burning. Do you understand what that’s worth?'],[48,'His name is Ivo. Say it.'],[56,'Captain, the glass is cracking.'],[48,'You and me. Two partners. Pick a target and I’ll follow your lead.']],()=>duetSetup('wreck'),'Team up with Nix')
  }
  if(!s.defended)return roomMsg(5,'Barricade','The Collectors are guarding the cabin. Clear the flood and face them with Nix.');
  return visitRoom(6)
 }
 if(j===0)return festivalSceneAt(6,[['The ledger','Passage paid in full. One small passenger, two apples. Below the entry there is a drawing of a woman with a red flying scarf.'],[48,'He drew my scarf longer than the whole ship. Look at that. He got the little tear right.']],()=>visitRoom(6),'Close the ledger');
 if(s.choice)return j===1?portWild(114,6):roomMsg(6,'Safe passage','A little brass bell hangs where the lantern used to be.');
 if(s.boss)return chooseLantern();
 if(j===2)return roomMsg(6,'Sea glass','A fin curls around the lantern. Look in the mirror to meet its guardian.');
 festivalSceneAt(6,[[53,'She kept the water off me for twelve years. I think she’s tired.'],[48,'Break the reflection first. Guard when she dives, then use Surge. I’ll keep the lantern steady.'],['Veilray','Two fins close around the cabin. The nails pull free of the boards.',{partner:114,shake:true}]],()=>startHavenDuel('spectre'),'Face Veilray')
}
function helm(seq=''){
 const s=portState();if(s.deck)return visitRoom(5);
 if(seq==='0110'){s.deck=true;giveTickets(2);return msg('The chain slips','The hatch comes free. Someone is arguing down below.',()=>visitRoom(5),'Climb down')}
 const fail=seq.length===4;
 festivalPanel('The wheel','<div class="stack"><div class="wheelArt"><img alt="" src="haven/p4.webp"></div><p>'+(fail?'The chain pulls tight. Try another sequence.':s.log?'Ivo drew four turns. Left, right, right, left.':'Four brass locks. The ship’s log might hold a clue.')+'</p><h2 class="center">'+[0,1,2,3].map(k=>['←','→'][seq[k]]||'○').join(' · ')+'</h2><div class="grid">'+[0,1].map(n=>btn(n?'Right →':'← Left',"helm('"+(fail?'':seq)+n+"')",'sea')).join('')+'</div>'+btn('Check the log','wreckAction(4,0)','small')+'</div>',()=>visitRoom(4))
}
let bilge;
const flooded=(k,t)=>[5,12,19,3,21,14].includes(k)&&t%2===1||[6,10,7,17,9,23].includes(k)&&t%2===0;
function pumpGame(k=null){
 if(k===null)bilge={at:20,t:0};const h=bilge,walls=[1,8,11,13,16,24];
 if(k!==null){
  if(!h||walls.includes(k)||h.at!==k&&!nearCell(h.at,k,5)||flooded(k,h.t+1))return;
  h.t++;h.at=k;tone(294+h.t%2*98,.15,.04,'sine');
  if(k===4){bilge=null;portState().hold=true;giveTickets(4);return msg('The pump catches','The bilge drains. You hear Nix on the far side of the hold.',()=>visitRoom(5),'Find Nix')}
 }
 const tiles=Array.from({length:25},(_,n)=>{
  const wall=walls.includes(n),wet=flooded(n,h.t+1),go=!wall&&!wet&&nearCell(n,h.at,5);
  return '<button class="'+(go?'open ': '')+(wet?'wet':'')+'" '+(go?'onclick="pumpGame('+n+')"':'disabled')+' aria-label="Plank '+(n+1)+'">'+(n===h.at?'<img src="walk/1.webp" alt="You">':wall?ico('stone'):n===4?ico('volt'):wet?ico('drop'):go?'•':'')+'</button>'
 }).join('');
 festivalPanel('Flooded hold','<div class="stack"><div class="line"><b>Reach the pump</b><small>Turn '+(h.t+1)+'</small></div><div class="puzzleTiles bilge">'+tiles+'</div><p>Blue boards will flood on your next step. Tap an open board or wait for the water to turn. Reach the gold bolt.</p><div class="grid">'+btn('Wait a turn','pumpGame('+h.at+')','sea',flooded(h.at,h.t+1))+btn('Reset','pumpGame()','small')+'</div></div>',()=>visitRoom(5))
}
function chooseLantern(){
 const s=portState();if(!s.boss||s.choice)return;
 const choose=k=>{s.choice=k;s.storm=false;save();hud()};
 festivalSceneAt(6,[[48,'You can come home, Ivo. I still have your blanket. It’s in the bottom drawer.'],[53,'Sometimes the boats can’t see the pier in the fog. I could be a light for them.'],[53,'Where should we hang my lantern?',{choices:[['At the attic window',()=>choose(1)],['On the pier',()=>choose(2)]]}]],()=>go('stage'),'Light the lantern')
}


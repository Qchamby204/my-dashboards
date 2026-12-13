'use strict';
// Surface and deep-water battles share the same two-turn cycle and damage preview.
const waveType=()=>((B.turn-1+(B.ebb?2:0))%4)<2?3:4;
const waveRule=()=>'<p><b>'+ (waveType()===3?'Flood • Tide':'Ebb • Gale')+' +30%</b> for both sides. The current changes every two turns. '+(B.turn%2?'One more turn after this one.':'It turns after this move.')+'</p>';
function keyFight(){
 if(!keyCoast())return;
 if(B.kind==='road'&&B.routeId>=14)B.reefView=[1,2,3][B.routeId-14];
 if(B.kind==='gym')B.reefView=3;
 const dive=S.coral?.dive;
 if(dive?.active){
  B.under=true;B.reefView=B.kind==='undertow'||opponent().id===123?7:5;
  B.resumeWalk=null
 }
 if(B.kind==='tavi')B.reefView=0;
 if(!B.under&&B.kind!=='tavi')return;
 B.current=true;B.ebb=tideTurn()===0;
 if(B.kind==='undertow'){
  B.barrier=true;B.log='Guard a heavy hit or use Harmony to shatter the glass.';
  const last=B.foes.at(-1);last.ace=true;last.hp=maxhp(last)
 }else if(!legendFight())B.log=(B.ebb?'Ebb • Gale':'Flood • Tide')+' hits 30% harder for two turns.'
}
function surfWild(id,n){
 closeUI();encounter(id);
 if(B){B.reefView=n;save();$('field').style.backgroundImage='url('+keyArt(n,'r')+')'}
}
function keyDuel(kind){
 const s=reefState(),top=Math.max(...S.team.map(m=>m.lv));
 if(kind==='tavi'){
  const ids=s.permit?[118,120,116]:[117,115];
  startBattle('tavi',ids,s.permit?lim(top+1,14,60):lim(top-2,9,42),'Tavi')
 }else if(kind==='undertow'){
  startBattle(kind,[120,122,116],lim(top-1,13,59),'Admiral Venn')
 }else if(kind==='astrava'&&s.ending&&S.crests>=2&&starCount()===3&&!bookOwn(123)){
  startBattle('legend',[123],lim(top,20,60),'Astrava',true)
 }
}
function taviWin(){
 const s=reefState();s.drills=(s.drills||0)+1;
 const first=!s.permit;s.permit=true;s.pearls=(s.pearls||0)+3;
 if(first){S.items.chime+=4;S.items.brew+=2}
 return {title:first?'Diving licence':'Tavi’s rematch',text:first?'Four chimes, two moon nectars and three pearls. The Glassfin dock is open.':'You earned three more pearls.'}
}
function taviTalk(){
 const s=reefState();healAll();
 if(s.drills>1)return reefStory(0,[[57,'You caught the change of tide before I did. Give me a day. I’ll have something new for you.']],keyBook,'Dive journal');
 reefStory(0,[[57,'I’ve patched up your crew. This is your diving licence. The shallow reef is yours to explore.'],[17,'The light went out the night Sol vanished. He’d split his prism into three pieces, in case the Collectors came for it.'],[57,'Miss Pearl, Koa and Odette each have one. We can visit them in any order. Then we switch on the light and see what’s down there.'],[17,has('trace')?(chapterState().choice===0?'Kit saved his badge. If the archive is locked, he knows the code.':'Kit saw a second line of bottles when you cut the net. Follow them down. Those are the old charts.'):'If you meet a boy named Kit at the salvage crane, be kind to him. He signed on with the wrong crew.']],keyBook,'Chart the coast')
}


function raceMenu(){
 const s=reefState(),d=s.dive;
 modal('Jet stream','<div class="stack"><div class="waterBanner"><img src="coral/a3.webp" alt=""><b>Seven rings</b></div>'+
 (d.race?'<p>Paused at '+d.race.time.toFixed(1)+' seconds. Swim through the gold ring to advance. Your air is safe.</p>'+btn('Keep racing','openDive()','primary')+btn('Retire from race','raceEnd()','small'):'<p>Steer through seven gold rings. Blue currents speed you up. Tap the wind button to dash. There’s no air limit on the course.</p><small>'+(s.bestRace?'Personal best • '+s.bestRace.toFixed(1)+' s':'Earn three pearls for your first finish.')+' • Beat 15 seconds for a bonus.</small>'+btn('Start race','raceStart()','primary')+btn('Keep exploring','openDive()','small'))+'</div>',openDive)
}
function raceStart(){
 const d=reefState().dive;delete d.dest;
 [d.x,d.y]=reefSites[5];d.race={time:0,at:0};save();openDive()
}
function raceEnd(){reefState().dive.race=null;save();openDive()}
function raceFinish(){
 const s=reefState(),d=s.dive,t=d.race.time,best=!s.bestRace||t<s.bestRace,n=(s.bestRace?1:3)+(t<15?2:0);
 if(best)s.bestRace=t;
 d.race=null;pearls(n);
 modal(best?'Personal best!':'Across the line','<div class="stack"><h2>'+t.toFixed(1)+' seconds</h2><p>Seven rings • '+n+' pearls earned</p>'+btn('Race again','raceStart()','primary')+btn('Explore','openDive()','sea')+'</div>',openDive)
}
function visitDiveSite(j){
 const s=reefState(),d=s.dive;
 if(!d?.active||!reefSites[j]||seaDistance(d,reefSites[j])>82)return;
 delete d.dest;save();
 if(j===0){
  healAll();d.air=diveMax();save();
  const to=diveGoal();
  return modal('Sun dial','<div class="stack"><p>Your whole team is rested and your air is full.</p>'+
   (to?btn('Swim to '+reefSites[to][2],'reefAim('+to+')','primary'):btn('Surface and open journal','returnKeyBook()','primary'))+
   btn('Reef chart','reefChart()','sea')+btn('Keep swimming','openDive()','small')+'</div>',openDive)
 }
 if(j===5)return raceMenu();
 if(j>=6&&j<=9){closeUI();return startBattle('wild',[deepId(j)],s.grownReef&&S.crests>=2?20:12,reefSites[j][2])}
 if(j>=10){
  const mask=1<<(j-10);
  if(s.stars&mask)return msg('A pocket of light','You already found the star here.',openDive,'Back to the reef');
  s.stars=(s.stars||0)|mask;pearls(2);
  return msg(reefSites[j][2]+' • '+starCount()+'/3',['A light uncurls from inside an old turtle shell.','The warm sand rises. A star nestles into your palm.','A spark flits out of a tiny china cup.'][j-10]+' '+(starCount()===3?'A great shadow passes under the northern arch.':'Two pearls drift free.'),openDive,'Keep swimming')
 }
 if(j===4)return starGate();
 if(!s.lit)return msg('A lock made of light','Find the three lenses and repair the lighthouse on shore. Its light opens the ruins.',openDive,'Keep exploring');
 if(j===1){
  d.air=diveMax();
  if(s.sub)return diveGear();
  s.sub=true;s.skiff=true;d.mode='sub';pearls(3);
  return reefStory(5,[
   [64,'I knew that was our flag. I stitched that patch on after Sol caught it in the hatch.'],
   ['Inside the Glassfin','A second yellow scarf is tied to the wheel. A turning spool plays the same two clicks over and over.',{notes:[440,440]}],
   [58,'If anyone finds this, please take my sub. Venn’s got the people who went down in the Squall. Their voices, anyway.'],
   [58,'I followed one to the old archive. It was singing the tune Mum used to hum when she cut my hair.'],
   [64,'He wears it long now. He says he likes it like that.'],
   [64,'I’ll read the chart. You steer. Southwest, where the bottles grow like fruit.']
  ],openDive,'Pilot the Glassfin',openDive)
 }
 if(!s.sub)return msg('A brass keyhole','A tiny submarine is engraved in the brass. Look west for the Glassfin.',openDive,'Follow the light');
 if(j===2){
  if(s.archive)return msg('The bottle garden','A little voice in the cork counts the steps to the orrery. It loses count at eleven and starts again.',openDive,'Keep swimming');
  if(s.pair)return duetBoard();
  return reefStory(6,[
   ['The archive','A thousand glass stoppers tremble at once. Under the lowest shelf hangs a coat with one sleeve torn off.'],
   [62,'Careful with the bottom row. That’s the last winter my daughter played the piano. She couldn’t reach the pedals.'],
   [64,'Sol had a coat like that. Where is he?'],
   [62,'At the orrery. He’s trying to send the voices home. A week in open water and there’ll be nothing left of her.'],
   [63,'Admiral, the gauge is red. If we keep them bottled much longer, the whole reef goes with them.'],
   [62,'Seal it. I can buy another ship.'],
   [64,'We have to get past them together. I’ve got Marisail. Who have you got?',{partner:118}]
  ],()=>duetSetup('archive'),'Choose a partner',openDive)
 }
 if(!s.archive)return msg('Frosted glass','Someone knocks twice behind the glass. A line of blue bottles winds southwest to the archive.',openDive,'Follow the bottles');
 if(s.choice)return msg('The quiet room','Tavi and Sol are waiting at the shell theatre.',returnKeyBook,'Return to shore');
 if(s.boss)return saveSol();
 reefStory(7,[
  ['The orrery','The planets tick like clocks. Each time they meet, a hundred voices cry out in the same breath.'],
  [58,'Tav! Wait for the little red planet to go by. That gives you two beats before the next wave.'],
  [62,'I built this room so no one ever had to forget a voice. I won’t let you empty it.'],
  [64,'You sold me three words from my own brother. He gets to decide what he says next.'],
  [58,'His glass shield will crack if you guard a heavy hit. Or break it with Harmony.'],
  [64,'I can turn the tide valve once for each of his three partners. Tap it under his health bar. Call me if you need the current to change.']
 ],()=>keyDuel('undertow'),'Challenge Venn',openDive)
}
function freeArchive(){
 const s=reefState();s.archive=true;s.dive.air=diveMax();healAll();pearls(6);
 reefStory(6,[
  [63,'Take my cylinder. Yours is running low. I’ll get those bottles off the shelf.'],
  [64,'Someone’s scratched a map in the salt. That’s Sol’s compass in the corner.'],
  [63,has('trace')?(chapterState().choice===0?'Kit slipped me the code on a scrap of his badge. Try it on the upper lock.':'See the cut in that net? Follow the loose thread. It goes all the way to the orrery.'):'Five turns to the left and the big lock opens. Don’t tell him I told you.'],
  [64,'The chart points northeast. You’ve got a full tank and a rested crew. Let’s get him out.']
 ],openDive,'Follow Sol’s map',openDive)
}
function saveSol(){
 const s=reefState();let plan;
 reefStory(7,[
  ['Two knocks','You tap the glass twice. A hand on the other side taps back. The door swings open.',{notes:[440,440,659,659]}],
  [65,'I came all the way down here to tell you off. Now I can’t remember what I was going to say.'],
  [58,'You’re wearing my good helmet.'],
  [65,'I’m keeping it.'],
  [62,'Listen. She always missed that note on the way down. Every time.'],
  [58,'The seals are giving way. I can send each voice home on its own current. I’d stay at the club and map the routes.'],
  [58,'Or open the roof and let them all sing together, once. I could teach the choir at the theatre to remember the parts.'],
  [64,'The little red planet is coming round again. We have to choose.',{choices:[['Send them home',()=>{plan=1}],['One last chorus',()=>{plan=2}]]}]
 ],()=>{
  if(!plan)return openDive();
  s.choice=plan;healAll();surfaceKey();go('shellstage')
 },'To the surface',openDive)
}
function reefFinal(replay=false){
 const s=reefState();if(!s.choice)return;
 const home=s.choice===1;
 reefStory(3,[
  ['Opening night','Two places are set in the front row. Tavi’s diving helmet has a chair of its own.'],
  [61,home?'Someone opened a kitchen window at six this morning and heard her father asking where she kept the tea. They’re reaching shore.':'For one minute every open window on the island sang in a different voice. My singers learned as much as they could.'],
  [58,home?'I’ve drawn the first twelve currents. The walls of the dive club are going to be a sea of blue ink.':'The children asked if they could keep the wrong note in the piano part. I said yes.'],
  [62,home?'A bottle came to my door this morning. One bar of music, then that little laugh. I gave the diver the keys. All of them.':'I heard my girl laugh at the end. I’d forgotten that part. Can I sit here a while?'],
  [57,'I bought you a mango. One. I know about the other one.'],
  [58,'Fair enough. Did you know your helmet whistles when you cry?'],
  [57,'That wasn’t me. Look under the stage.'],
  [9,'Three stars have fallen into the reef. Find them and bring my Shell Crest to the northern arch. You might hear that whistle again.',{notes:[330,440,659,880]}]
 ],()=>{
  if(!s.ending){s.ending=s.choice;S.items.prism+=3;s.phase=(270-S.steps%405+405)%405;pearls(10);hud();return msg('The Borrowed Sea','Ten pearls and three prism chimes. Sol is waiting at the '+(home?'dive club':'theatre')+'. Visit the northern arch to search for Astrava.',keyBook,'Dive journal')}
  keyBook()
 },replay?'Close the playbill':'Take a bow')
}
function talkSol(){
 const s=reefState(),home=s.ending===1;
 reefStory(home?0:3,[[58,home?'Tav has my spare pen. I know because she drew a moustache on the compass rose.':'We put a chair in the front row for the Admiral. He’s early every night.'],[58,bookOwn(123)?'Astrava is the blank space between the islands on my first chart. I’ve left it blank. I think I like knowing.':'Check northwest of Turtle shelf, south of the Jet stream and north of Tea garden for fallen stars. Koa sells a compass if you get lost.']],()=>visitKeyRoom(home?0:3),'See you soon')
}
function starGate(){
 const s=reefState();
 if(bookOwn(123))return msg('Astrava’s arch','The tides carry the sound of your crew back to you. A familiar whistle answers.',openDive,'Swim on');
 if(!s.ending||S.crests<2||starCount()<3){
  const clues=['Northwest of Turtle shelf','Southeast of Jet stream','North of Tea garden'];
  return modal('Star gate','<div class="stack"><div class="waterBanner"><img src="coral/a8.webp" alt=""><b>'+starCount()+' / 3 stars</b></div><p>Finish the rescue, earn Neri’s Shell Crest and bring three fallen stars here.</p>'+['Rescue Sol','Shell Crest',...clues].map((c,i)=>'<b>'+ico([s.ending,S.crests>=2,s.stars&1,s.stars&2,s.stars&4][i]?'check':'pin')+' '+c+'</b>').join('')+btn('Return to the reef','openDive()','sea')+'</div>',openDive)
 }
 reefStory(7,[
  ['Midnight vault','Three small lights take their places in a sky below the water. Then the entire sky moves.',{notes:[262,330,523,659]}],
  [64,'Those aren’t constellations. They’re the marks on its back.',{partner:123}],
  [58,'Every third beat is a heavy hit. Guard it. Bring Astrava down to half health, then use a chime with full Harmony.',{partner:123}]
 ],()=>keyDuel('astrava'),'Meet Astrava',openDive)
}
function starAfter(){
 reefStory(7,[[58,'I always thought the ninth bell came from a ship. Listen to that note. It’s coming from under us.',{partner:123,notes:[262,330,523,659]}],[64,'Two knocks for the door, one whistle for home. Race you to the surface.']],openDive,'Ride the current',openDive)
}


function reefLegendPage(){
 const s=S.coral;
 if(!s?.permit)return '';
 const held=bookOwn(123),count=starCount();
 const title=held?'Astrava':'A sky beneath us';
 const note=held?'Caught • Midnight vault':!s.ending?'Complete The Borrowed Sea at the shell theatre.':S.crests<2?'Earn the Shell Crest on Coral Key.':count<3?count+'/3 stars • Ask Sol about the lost stars.':'Dive under Coral Key’s northern arch.';
 const action=keyCoast()?'keyBook()':'entry(123,true)';
 return '<h3>Coral Key</h3><button class="row taleRow" onclick="'+action+'" style="--gem:#aaddff"><span class="rune">'+(bookSeen(123)?img(123):ico('moon'))+'</span><span><b>'+title+'</b><small>'+note+'</small></span>'+ico(held?'check':'arrow')+'</button>'
}


// Tavi can throw the valve once for each of Venn's partners. Reversing it costs no turn.
function valveButton(){
 const used=B.valve===B.index;
 const text=used?(B.barrier?'Shield • Valve used':'Valve used'):B.barrier?'Shield • Tide valve':'Tavi • Tide valve';
 return '<button class="statusPill tideValve" onclick="valvePanel()">'+ico('tune')+' '+text+'</button>'
}
function valvePanel(){
 if(!B||busy||B.kind!=='undertow')return;
 const flood=waveType()===3,ready=B.valve!==B.index;
 const hints=[B.barrier?'Guard a heavy hit or strike with Harmony to break the glass shield.':'The glass is broken. Save a note for the next wave.','Fulminara charges in the flood. Its Volt attacks deal 25% extra damage while the tide is high.','Atollion’s island shell restores 8% of its health at the end of every flood turn.'];
 modal('The tide valve','<div class="stack"><div class="valvePanel">'+person(64)+'<div><small>Venn • '+(B.index+1)+' / 3</small><h3>'+(flood?'Flood':'Ebb')+' • '+types[waveType()]+' +30%</h3><p>'+hints[[120,122,116].indexOf(opponent().id)]+'</p></div></div>'+
 '<p>Once per rival, Tavi can reverse the current without spending your turn. The new current helps both sides.</p>'+waveRule()+
 btn(ready?'Switch to '+(flood?'ebb • Gale':'flood • Tide'):'Valve used this round','flipValve()','primary',!ready)+btn('Leave the current','closeUI()','sea')+'</div>')
}
function flipValve(){
 if(!B||busy||B.kind!=='undertow'||B.valve===B.index)return;
 closeUI();B.valve=B.index;B.ebb=!B.ebb;
 const flood=waveType()===3;
 song(flood?[330,494,659]:[659,494,330]);tell('Tavi turns the valve! '+types[waveType()]+' moves hit 30% harder.');save();
 if(motionLow||!$('vfx').append)return;
 const wash=document.createElement('div');wash.className='valveWave'+(flood?' flood':'');$('vfx').append(wash);setTimeout(()=>wash.remove(),920)
}
function orreryTurn(){
 if(B.kind!=='undertow'||opponent().id!==116||waveType()!==3)return;
 const m=opponent(),amount=Math.min(maxhp(m)-m.hp,Math.ceil(maxhp(m)*.08));
 if(m.hp&&amount){m.hp+=amount;popup('+'+amount,false,'#75ffdb');tell('Atollion draws strength from the flood.')}
}


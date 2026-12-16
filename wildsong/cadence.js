'use strict';
function coalDuel(kind){
 const f=coals(),top=Math.max(...S.team.map(m=>m.lv));
 if(!cinderCoast()||B)return;
 if(kind==='jun')return startBattle('jun',f.jun?[129,131,125]:[128,124],f.jun?lim(top+1,24,60):lim(top-1,15,50),'Jun');
 if(kind==='silas'&&f.third&&!f.boss)return startBattle('silas',[127,129,125],lim(top,20,60),'Silas');
 if(kind==='cantara'&&f.ending&&hasGlassNotes()&&S.crests>=3&&!bookOwn(132))startBattle('legend',[132],lim(top+1,27,60),'Cantara',true)
}
function coalFight(){
 if(!cinderCoast())return;
 if(B.kind==='road'&&B.routeId>=14)B.coalView=coalTrainer(B.routeId).room;
 if(B.kind==='gym')B.coalView=1;
 if(legendFight()&&opponent().id===132)B.coalView=7;
 if(!['jun','silas'].includes(B.kind))return;
 B.coalView=B.kind==='jun'?0:7;
 B.boiler={heat:0,last:-1,boost:''};
 if(B.kind==='silas'){
  const ace=B.foes.at(-1);ace.ace=true;ace.hp=maxhp(ace);
  B.log='Vary attack types. Silas dulls repeated types by half.'
 }else B.log='Build heat with attacks. Change types for extra heat.'
}
function steamHit(own,dmg,m,preview){
 const g=B.boiler;
 if(own){
  if(g.last===m.t&&B.kind==='silas'&&g.boost!=='drive')dmg*=.5;
  if(g.boost==='drive')dmg*=1.45;
  if(!preview){
   if(g.boost==='drive')g.boost='';
   g.heat=Math.min(3,g.heat+(g.last!==-1&&g.last!==m.t?2:1));g.last=m.t
  }
 }else if(g.boost==='screen'){
  dmg*=.32;if(!preview)g.boost=''
 }
 return dmg
}
function steamButton(){
 const g=B.boiler,ready=g.heat===3&&!g.boost;
 return '<button class="statusPill steamCall '+(ready?'primed':'')+'" onclick="steamDesk()">'+ico('fire')+' '+(g.boost==='drive'?'Drive ready':g.boost==='screen'?'Shield ready':ready?'Spend heat':'Heat '+g.heat+'/3')+'</button>'
}
function steamRules(){
 const g=B.boiler;
 return '<p>Attacks build one heat. Changing attack type builds two. At three, spend heat on a free boost.</p>'+(B.kind==='silas'?'<p>Silas halves damage for repeats. '+(g.last<0?'His cylinder is empty.':'The last attack was <b>'+types[g.last]+'</b>. Try another type or use Overdrive.')+'</p>':'')
}
function steamDesk(){
 if(!B?.boiler||busy)return;
 const g=B.boiler,locked=!!g.boost||g.heat<3;
 modal('Boiler room','<div class="stack"><div class="boilerHead">'+person(66)+'<span><small>Steam pressure</small><h2>'+g.heat+' / 3 heat</h2></span></div>'+steamRules()+
 '<p><b>Overdrive</b> raises your next hit by 45% and ignores recorded types. <b>Steam veil</b> blocks 68% of the next hit on you.</p>'+
 (g.boost?'<small>'+(g.boost==='drive'?'Overdrive':'Steam veil')+' is already primed.</small>':'')+
 '<div class="grid">'+btn('Overdrive','fireSteam(1)','primary',locked)+btn('Steam veil','fireSteam(2)','sea',locked)+'</div>'+btn('Back to battle','closeUI()','small')+'</div>')
}
function fireSteam(n){
 const g=B?.boiler;
 if(!g||g.heat!==3||g.boost||busy)return;
 g.heat=0;g.boost=n===1?'drive':'screen';closeUI();song([392,587,784]);tell(n===1?'Overdrive! Your next hit breaks the recording.':'Steam veil! Your crew is protected for one hit.');save()
}
function coachRaid(){
 if(coals().pair)return duetBoard();
 coalScene(6,[
  [71,'Take a seat. I’ve booked the whole carriage, but I can make an exception for the family.'],
  [66,'That cylinder on your lap belongs to us.'],
  [71,'It belongs to the tower. Oren signed it over on the night of the storm.'],
  [67,'The bridge was coming down. Vale offered us enough power to get the train across for one song. I’d have given him every song I knew.'],
  [73,'And you never told me?'],
  [71,'The rest of this trip is for Collectors only. Gentlemen, show them the door.'],
  [66,'We’re staying. My Hearthound and your partner, together.',{partner:125}]
 ],()=>duetSetup('coach'),'Pick a partner')
}
function diningVictory(){
 const f=coals();if(f.duo)return cinderBook();
 f.duo=true;healAll();brass(7);
 coalScene(6,[
  ['Empty seats','The Collectors climb out at the next signal. A little glass cylinder rolls into the aisle.'],
  [73,'It’s empty. He’s got the real one up front.'],
  [67,'Your gran handed him the song herself. She made me promise never to play a copy of it in the house.'],
  [66,'You kept that promise. I never heard you play anything again.'],
  [67,'I thought that was what she meant.'],
  [66,'Come on. I saved you the seat by the window.']
 ],cinderBook,'Next departure • 7 brass')
}
function silenceFight(){
 coalScene(7,[
  [71,'A perfect performance. Every night at six, the same breath, the same notes. Not a single goodbye.'],
  [66,'She always sneezed halfway through. Where’s the sneeze?'],
  [71,'I fixed it.'],
  [67,'You took the part that made the baby laugh.'],
  [66,'His cylinder copies the last type you hit him with. Switch types or use Overdrive when the boiler fills. I’ll keep the fire up.']
 ],()=>coalDuel('silas'),'Challenge Silas')
}
function silasAfter(){
 healAll();save();
 coalScene(7,[
  [71,'I have spent twelve years getting rid of the cracks in that song.'],
  [67,'I spent twelve years listening for one.'],
  ['The last groove','Under a long hiss of steam, a woman sneezes. A baby shrieks with laughter.'],
  [73,'That’s me. Grandad, that’s me.'],
  [67,'I know a little girl on the bellows who lost a song too. Let’s bring this back to Bram’s family.'],
  [72,'There’s a piano in the opera house. Will you help us finish it?']
 ],()=>visitStop(4),'To the opera house')
}
const coalKeys=[392,440,494,523,587,659,740,784];
let finalDraft;
function pianoAudio(){
 toggleSound();
 const b=$('pianoAudio');b.innerHTML=ico(sound?'sound':'mute')+(sound?' Mute':' Listen');
 b.setAttribute('aria-label',sound?'Mute sound':'Enable sound')
}
function playFinalTune(tune=coals().tune,show=false){
 if(!Array.isArray(tune)||tune.length!==4)return;
 const keys=[0,2,4,3,...tune];
 const board=show&&over.querySelector('.pianoKeys');
 if(show&&!sound)pianoAudio();
 if(board?.getAnimations)for(const anim of board.getAnimations({subtree:true}))anim.cancel();
 keys.forEach((n,i)=>{
  tone(coalKeys[n],.48,.056,'triangle',i*.27);
  tone(coalKeys[n]*2,.32,.013,'sine',i*.27);
  if(board?.children?.[n])board.children[n].animate([{background:'#f7c44f'},{background:'#fff8da'}],{duration:258,delay:i*270})
 })
}
function pianoDesk(){
 finalDraft=[...(coals().tune||[])];pianoView()
}
function pianoView(){
 const g=coals(),unlocked=g.boss,slots=[0,2,4,3,...Array.from({length:4},(_,i)=>finalDraft[i])];
 festivalPanel('The last four notes','<div class="stack"><div class="songPaper">'+slots.map((n,j)=>'<i class="'+(j>3?'mine':'')+'" style="--keypos:'+(n??-1)+'">'+(n===undefined?'·':ico('note'))+'</i>').join('')+'</div>'+
 '<p>'+(unlocked?'Oren wrote the opening. Play any four notes to finish the tune.':'Try the keys. Bring the lost pages back on the Express to finish the score.')+'</p><div class="pianoKeys">'+Array.from('GABCDEFG',(key,j)=>'<button onclick="newNote('+j+')">'+key+'</button>').join('')+'</div>'+
 '<div class="shTools">'+btn('Undo','newNote(-1)','small',!finalDraft.length)+'<button class="btn small" id="pianoAudio" onclick="pianoAudio()" aria-label="'+(sound?'Mute sound':'Enable sound')+'">'+ico(sound?'sound':'mute')+(sound?' Mute':' Listen')+'</button>'+btn('Play back','playFinalTune(finalDraft,true)','small sea',finalDraft.length!==4)+'</div>'+
 (unlocked?btn(g.ending?'Keep changes':'Perform with Jun','keepFinalTune()','primary',finalDraft.length!==4):btn('Express journal','cinderBook()','primary'))+'</div>',()=>coalRoom(4))
}
function newNote(n){
 if(n<0)finalDraft.pop();else{
  if(finalDraft.length===4)finalDraft.length=0;
  finalDraft.push(n);tone(coalKeys[n],.42,.08,'triangle')
 }
 pianoView()
}
function keepFinalTune(){
 const f=coals();if(!f.boss||finalDraft.length!==4)return;
 f.tune=[...finalDraft];save();playFinalTune();
 if(f.ending)return coalRoom(4);
 chooseLine()
}
function curtain(){
 if(coals().tune)return chooseLine();
 coalScene(4,[
  ['The opera house','Oren has dragged a second stool up to the piano. A whole row of Pomice sits on the lid.'],
  [19,S.crests>=3?'Dad and I saved you the front row. I brought a pencil. Write the last four notes yourself.':'Dad won’t come in. He says he can hear fine from the steps. He’s right. The steps are humming.'],
  [67,'Here’s how she used to start. You take it from there.',{notes:[392,494,587,523]}]
 ],pianoDesk,'Take the other stool')
}
function chooseLine(){
 const f=coals();let result;
 coalScene(4,[
  [72,'I like that bit at the end. Do it again.'],
  [67,'We’ve got enough steam for one regular service. Where do you think the Express belongs?'],
  [66,'A school run through the villages would give every kid a seat. Or we could take the night shift and carry wildlings across the lava.',{choices:[['School run • Extra brass',()=>{result=1}],['Night rescue • Extra heart',()=>{result=2}]]}]
 ],()=>{
  if(!result||f.ending)return cinderBook();
  f.ending=result;f.dusk=true;S.items.prism+=4;brass(12);hud();playFinalTune();
  coalScene(4,[[67,result===1?'The first passenger on Monday was a small boy with no shoes and a bucket of frogs. He asked for a window seat.':'We pulled up by the orchard at midnight. Forty pairs of eyes were waiting. Some of them had little suitcases.'],[72,'Grandad plays every night now. He sneezes in the middle. Every single time.'],[68,'Look at the bird in the window. Three empty spaces. A glass note on each run will fill them. Bring Bram’s Forge Crest and we’ll see what sings.']],cinderBook,'Night mail unlocked')
 })
}
function callCantara(){
 const f=coals();if(bookOwn(132))return coalScene(4,[[72,'Listen to the whistle. You can hear Cantara above it, a whole octave up.',{partner:132}],[67,'I keep the last seat empty for her.']],pianoDesk,'Play the piano');
 if(!f.ending||S.crests<3||!hasGlassNotes()){
  return modal('The glassbird','<div class="stack"><div class="songBird">'+img(132)+'</div><p>Carry a violet note to the end of each daytime route. Return here with the Forge Crest.</p>'+
  [...dispatchPlans.slice(0,3).map(row=>row[0]),'Bram’s Forge Crest'].map((t,i)=>'<b>'+ico((i===3?S.crests>=3:f.notes&(1<<i))?'check':'pin')+' '+t+'</b>').join('')+
  btn('Timetable','lineDesk()','primary')+'</div>',()=>coalRoom(4))
 }
 playFinalTune();
 coalScene(7,[['Above Songspire','Your tune comes back down from the summit. The last note lasts so long that you can see it.'],[68,'I always thought the window was a picture. It was a nest.',{partner:132}],[72,'Cantara comes down hard on every third beat. Guard that beat. When she stops to listen, sing her own song back.',{partner:132}]],()=>coalDuel('cantara'),'Meet Cantara')
}
function cantaraCoda(){
 playFinalTune();
 coalScene(7,[[72,'She answered your four notes. Did you hear what she added?',{partner:132}],[67,'Bless you, old girl.']],cinderBook,'Back to the line')
}

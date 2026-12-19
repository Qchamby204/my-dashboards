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
 if(B.kind==='road'&&B.routeId>=14&&B.routeId<20)B.coalView=coalTrainer(B.routeId).room;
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
 g.heat=0;g.boost=n===1?'drive':'screen';closeUI();tone(175,.07,.048);tell(n===1?'Overdrive! Your next hit breaks the recording.':'Steam veil! Your crew is protected for one hit.');save()
}
function coachRaid(){
 if(coals().pair)return duetBoard();
 coalScene(6,[
  [71,'Take a seat. I’ve booked the whole carriage, but I can make an exception for the family.'],
  [66,'That cylinder on your lap belongs to us.'],
  [71,'It belongs to the tower. Oren signed it over on the night of the storm.'],
  [67,'The bridge was coming down. Vale wanted the master cylinder in exchange for enough steam to cross. I had forty people on that train.'],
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
  [67,'Your gran gave him the original. She made me promise I’d never run a copy of that route.'],
  [66,'You kept that promise. You never drove again.'],
  [67,'I thought that was what she meant.'],
  [66,'Come on. I saved you the seat by the window.']
 ],cinderBook,'Next departure • 7 brass')
}
function silenceFight(){
 coalScene(7,[
  [71,'Every night at six, her voice calls out the stops. Every night the train arrives on time. To the second.'],
  [66,'She always sneezed halfway through. Where’s the sneeze?'],
  [71,'I fixed it.'],
  [67,'You took the part that made the baby laugh.'],
  [66,'His cylinder copies the last type you hit him with. Switch types or use Overdrive when the boiler fills. I’ll keep the fire up.']
 ],()=>coalDuel('silas'),'Challenge Silas')
}
function silasAfter(){
 healAll();save();
 coalScene(7,[
  [71,'I spent twelve years cleaning up that recording.'],
  [67,'I spent twelve years waiting for the bit you cut.'],
  ['The last groove','Under a long hiss of steam, a woman sneezes. A baby shrieks with laughter.'],
  [73,'That’s me. Grandad, that’s me.'],
  [67,'We’ve got her voice back. Let’s go find the places she asked us to stop.'],
  [72,'There’s a map table in the Guild Hall. Will you sit next to me?']
 ],()=>visitStop(4),'To the Guild Hall')
}
// Each valley has two possible stops. Earlier saves stored four choices
// from 0–7. Map their parity to the branches so a finished run stays valid.
const serviceStops=[
 ['Ridge','stone'],['Quarry','pin'],['Gorge','drop'],['Mine','stone'],
 ['Orchard','leaf'],['Kiln','fire'],['Market','bag'],['Wharf','wind']
];
function savedStops(f=coals()){
 const path=f.stops??f.tune;
 if(!Array.isArray(path)||path.length!==4||!path.every(n=>Number.isInteger(n)&&n>=0&&n<8))return [];
 return path.map((n,j)=>2*j+n%2)
}
const serviceLine=path=>path.map(n=>serviceStops[n][0]).join(' → ');
let serviceDraft=[];
function serviceDesk(){
 serviceDraft=savedStops();
 if(!serviceDraft.length)serviceDraft=Array(4).fill(null);
 drawService()
}
function drawService(){
 const f=coals(),done=serviceDraft.filter(n=>n!=null).length;
 const links=[];
 for(let i=0;i<3;i++)for(let p=0;p<2;p++)for(let q=0;q<2;q++){
  const on=serviceDraft[i]===i*2+p&&serviceDraft[i+1]===i*2+2+q;
  const x=12.5+25*i,y=25+p*50,z=25+q*50;
  links.push('<path class="'+(on?'connected':'')+'" d="M'+x+' '+y+' C'+(x+13)+' '+y+' '+(x+12)+' '+z+' '+(x+25)+' '+z+'"/>')
 }
 const stops=serviceStops.map(([label,icon],n)=>{
  const leg=n>>1,on=serviceDraft[leg]===n;
  return '<button aria-label="Stop '+(leg+1)+', '+label+'" aria-pressed="'+on+'" onclick="setStop('+n+')">'+ico(on?'check':icon)+label+'</button>'
 }).join('');
 const preview=serviceDraft.map((n,j)=>n==null?'Stop '+(j+1):serviceStops[n][0]).join(' → ');
 festivalPanel('The mountain line','<div class="stack center"><p>'+(f.boss?'Choose one stop in each column. Tap the other station to change your route.':'Try the switches here. Bring back the master cylinder to reopen the line.')+'</p>'+
  '<div class="serviceMap"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+links.join('')+'</svg>'+stops+'</div>'+
  '<b class="serviceTicket" role="status">'+preview+'</b>'+
  (f.boss?btn(done<4?done+' / 4 stops':f.ending?'Save route':'Open the line','saveService()','primary',done<4):btn('Express journal','cinderBook()','primary'))+
  btn('Back to the Guild Hall','coalRoom(4)','small')+'</div>',()=>coalRoom(4))
}
function setStop(n){
 if(!Number.isInteger(n)||n<0||n>=8||serviceDraft.length!==4)return;
 serviceDraft[n>>1]=n;tone(226,.057,.031);
 drawService();
}
function saveService(){
 const f=coals();
 if(!f.boss||serviceDraft.length!==4||!serviceDraft.every((n,i)=>Number.isInteger(n)&&Math.floor(n/2)===i))return;
 f.stops=serviceDraft.slice();save();
 if(f.ending)return coalRoom(4);
 chooseLine()
}
function curtain(){
 if(savedStops().length)return chooseLine();
 coalScene(4,[
  ['The Guild Hall','Oren slides a second stool up to the map table. Four brass switches stick up through the paper.'],
  [19,S.crests>=3?'Dad and I walked the low road. Half the village wants to know if you can stop by the market.':'Dad says he’ll wait on the steps. I can see his nose pressed against the glass.'],
  [67,'Look out there. Every light in that valley is someone hoping you’ll stop. We can reach four tonight.']
 ],serviceDesk,'Mark the stops')
}
function chooseLine(){
 const f=coals();let result;
 const route=savedStops();
 if(route.length!==4)return serviceDesk();
 coalScene(4,[
  ['Jun’s timetable',serviceLine(route)],
  [67,'We’ve got enough steam for one regular service. Who do we take first?'],
  [66,'The school run would give every kid a seat. Or we could take the night shift and carry wildlings across the lava.',{choices:[['School run • Extra brass',()=>{result=1}],['Night rescue • Extra heart',()=>{result=2}]]}]
 ],()=>{
  if(!result||f.ending)return cinderBook();
  f.ending=result;f.dusk=true;S.items.prism+=4;brass(12);hud();
  const station=serviceStops[route[0]][0];
  coalScene(4,[[67,result===1?'First aboard at '+station+' was a boy with no shoes and a bucket of frogs. He asked for a window seat.':'We pulled into '+station+' at midnight. Forty pairs of eyes were waiting. Some of them had little suitcases.'],[72,'Grandad calls out the stops now. He sneezes in the middle. Every single time.'],[68,'Look at the bird in the window. Three empty spaces. There’s a glass feather on each daytime run. Bring them back with Bram’s Forge Crest.']],cinderBook,'Night mail unlocked')
 })
}
function callCantara(){
 const f=coals();if(bookOwn(132))return coalScene(4,[[72,'Guess who flies beside the last carriage all the way home?',{partner:132}],[67,'I keep the last seat empty for her.']],serviceDesk,'Check the route');
 if(!f.ending||S.crests<3||!hasGlassNotes()){
  return modal('The glassbird','<div class="stack"><div class="songBird">'+img(132)+'</div><p>Carry a violet feather to the end of each daytime route. Return here with the Forge Crest.</p>'+
  [...dispatchPlans.slice(0,3).map(row=>row[0]),'Bram’s Forge Crest'].map((t,i)=>'<b>'+ico((i===3?S.crests>=3:f.notes&(1<<i))?'check':'pin')+' '+t+'</b>').join('')+
  btn('Timetable','lineDesk()','primary')+'</div>',()=>coalRoom(4))
 }
 coalScene(7,[['Above Ashspire','As you fit the last feather into the window, a shadow sweeps across the summit. The glass folds outward, one wing at a time.'],[68,'I always thought the window was a picture. It was a nest.',{partner:132}],[72,'Cantara dives every third turn. Guard the dive, then choose Befriend.',{partner:132}]],()=>coalDuel('cantara'),'Meet Cantara')
}
function cantaraCoda(){
 coalScene(7,[[72,'She’s left a feather on the map. Right where Gran used to wait.',{partner:132}],[67,'Get my coat, Jun. We’re making one more stop.']],cinderBook,'Back to the line')
}

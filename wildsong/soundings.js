'use strict';
// Each expedition has a surface, a site below it and a final chamber.
// The ninth island shares Sunspire's combat index, never a ninth crest.
const surveys=[
 {name:'Snowcap',title:'The winter post',icon:'ice',face:21,host:'Wren',levels:['Frostpost','Blue Ice Caves','The thaw room'],
  sky:['Whiteout','Aurora'],gate:'Ice chimney',engine:'Frozen postmarks',end:'Last mailbag',wild:[41,166,29],young:28,
  intro:'The postman went south thirty winters ago. This morning a letter slid under my door. The ink was still wet.',
  finds:[['Empty school','Four coats hang low enough for a child to reach. A chalk arrow points down through the ice. Someone drew a bell at the tail.'],['Sorting house','The floor is furred with frost except for a line of warm paw prints. The last stamp shows a star.']],
  depth:'The sorter coughs up a parcel. Inside is a class photo. Each child has written the name of the wildling that carried their winter mail.',
  ask:'A deep tremor shakes the mailbag loose. A nest is riding it across the meltwater. Where should Wren anchor the rope?',
  choices:['Pull the nest up to town','Guide the nest to warm springs'],
  results:['A young Chillip curls up in the postbox. By morning a new letter sticks out of its mouth. It is addressed to Gloam Isle.','Below the springs, Chillip pecks a new tunnel into the rock. Warm water begins to run towards Gloam Isle.'],
  clue:'One pace above the middle stone. Look due north.',dig:1,treasure:'The postmaster’s stamp',inscription:'A wildling’s paw fits the handle. They wrote the first letters.'},
 {name:'Gloam Isle',title:'A street of ghosts',icon:'moon',face:14,host:'Senna',levels:['Wick Row','The drowned street','Lantern crypt'],
  sky:['Salt fog','Moonrise'],gate:'Tide door',engine:'Watch lamps',end:'Ferryman’s lamp',wild:[47,215,211],young:16,
  intro:'At moonrise I can hear a supper bell in the old village. The water has covered those kitchen tables for a hundred years.',
  finds:[['Clockmaker','All the clocks stopped at supper. Someone scratched out the hours and marked the first and fourth lamps instead.'],['Flooded inn','A plate for each guest, a little saucer below each chair. A strip of paper says “Leave a dark place for those still crossing.”']],
  depth:'A dark lamp makes a path of silver in the water. The old boats carried their passengers between the lights.',
  ask:'The last ferryman left a match in a wax envelope. His instructions have washed away. Which light do you trust?',
  choices:['Light the homeward pier','Send the lamp out to sea'],
  results:['One by one, the windows of Wick Row fill with light. A small boat bumps the pier. Inside is a lens from Sunspire.','A string of dark fins follows the lamp out of the bay. The last one tilts a mirror towards Sunspire.'],
  clue:'Start in the middle. Go down one stone, then left one.',dig:6,treasure:'A pair of clay bowls',inscription:'Two names are pressed into the clay, one each side of a handprint.'},
 {name:'Sunspire',title:'The glass orchard',icon:'sun',face:26,host:'Sable',levels:['Prism terraces','The glassworks','Seed vault'],
  sky:['Sun glare','Eclipse'],gate:'Shadow well',engine:'Heliostat',end:'The last seed',wild:[48,267,273],young:26,
  intro:'They grew glass here. A bell on every branch. Vale bought the whole harvest, but one seed fell through a grate.',
  finds:[['Glass nursery','The rows are numbered like seats at the Crest League. Every ninth pot is empty. The brass dial is stamped with a rising sun.'],['Kiln ruins','Beneath a layer of ash you find a lens. The words “noon” and “dusk” are etched on opposite sides.']],
  depth:'The kiln holds the hollow shell of an enormous seed. Tiny holes in the glass project a map of the sea.',
  ask:'A single seed is still alive. The glass crackles in your hand. It will take root wherever the first light hits it.',
  choices:['Plant it above the harbour','Give it to the wildlings'],
  results:['A bell grows over the pier. Each night its shadow marks a place beyond the chart.','The flock takes it out to sea. In the morning, green shoots trail across the water like a dotted line.'],
  clue:'Find the top row. Dig at its eastern end.',dig:2,treasure:'A cracked glass negative',inscription:'The sun projects a ninth coastline onto your palm.'},
 {name:'Stillwater',title:'Before the first bell',icon:'drop',face:4,host:'Mira',levels:['The ninth shore','The sounding caves','Tideglass basin'],
  sky:['High water','Star tide'],gate:'Moonwell',engine:'The shell crossing',end:'Umbrelune',wild:[45,47,48],
  intro:'The chart ends here. Mum drew the rest on the back of her hand. When she closed her fingers the islands touched.',
  finds:[['Shell beds','Flat shells bridge the tide pools. A paw print marks the second shell. The third lies in pieces.'],['Stone circle','Eight seats face out to sea. In the middle, a tiny paw print rests inside a much larger one. On the last two stones, the prints are two paces apart.']],
  depth:'In the first layer of stone, fins and feet run side by side. The tide rises in a ring around you. The two sets of tracks stop side by side at the water’s edge.',
  ask:'Umbrelune lowers its head. Its reflection is a young wildling standing alone on a sandbar. The tide is rising. How will you reach it?',
  choices:['Send your partner across','Wade out with a lantern'],
  results:['Your partner steps onto the sandbar and lies down. The little one climbs onto its back.','You hold your lantern above the waves. The little one follows the light into your arms.'],
  clue:'Directly east of the middle stone, level with the horizon.',dig:5,treasure:'The ninth bell’s clapper',inscription:'The soft wood is lined with tiny tooth marks. The first bell was a toy.'}
];
const onSounding=()=>S?.area==='soundings';
const canSurvey=(k,d=S)=>Number.isInteger(k)&&!!surveys[k]&&(k===3?d.crests>=8&&(d.choir>=4||d.flags.coda):d.crests>=k+5);
const survey=()=>surveys[S.soundings.index];
const notebook=()=>S.soundings.books[S.soundings.index];
const surveyPlace=()=>survey().levels[S.soundings.floor];
const finishedSurvey=b=>b?.choice===0||b?.choice===1;
function restoreSurveys(d){
 if(!d.soundings&&d.area!=='soundings')return;
 const raw=d.soundings||{},count=v=>Number.isSafeInteger(v)&&v>0?v:0;
 const books=surveys.map((_,k)=>{
  const b=raw.books?.[k]||{},done=finishedSurvey(b),tuned=!!(done||b.tuned||k===3&&b.pact);
  const found=tuned?3:count(b.found)&3;
  return {met:!!(found||b.met),found,sky:found===3&&(b.sky===1||d.area==='soundings'&&raw.index===k&&raw.floor>=1)?1:0,tuned,
   trial:tuned&&(done||!!b.trial),choice:done?b.choice:null,cache:done&&!!b.cache,pact:k===3&&(done||!!b.pact)}
 });
 const index=canSurvey(raw.index,d)?raw.index:null,b=books[index];
 const floor=raw.floor===2&&b?.tuned?2:raw.floor>=1&&b?.sky===1?1:0;
 d.soundings={books,index,floor,port:Number.isInteger(raw.port)&&areas[raw.port]&&raw.port<=d.crests?raw.port:d.i,
  medals:count(raw.medals)&255,streak:count(raw.streak),best:Math.max(count(raw.best),count(raw.streak)),cups:count(raw.cups),round:[1,2].includes(raw.round)?raw.round:0};
 if(d.area==='soundings'){
  if(index===null||d.i!==Math.min(7,index+5)){d.area='coast';d.x=hubs[d.i];d.y=42;d.ride=''}
  else if(floor||!finishedSurvey(b)||d.crests<Math.min(index+6,8))d.ride=''
 }
}
function surveyLink(k){
 if(!onMainland()||!canSurvey(k))return '';
 const q=surveys[k],b=S.soundings?.books?.[k];
 return btn(ico(q.icon)+' '+(k===3?'Island IX · Stillwater':q.title)+(b?.cache?' ✓':''),'surveyBrief('+k+')','small sea wide')
}
function surveyBadge(){
 const k=onSounding()?S.soundings.index:S.i-5,q=surveys[k];
 return '<button class="railPass dark'+(onSounding()?'':' northDeparture')+'" onclick="'+(onSounding()?'soundJournal()':'surveyBrief('+k+')')+'">'+'<img class="dockGem" alt="" src="enamel/'+({ice:7,moon:8}[q.icon]??9)+'.webp">'+(onSounding()?S.soundings.floor?'Log':q.sky[notebook().sky]:['Frostpost','Wick Row','Orchard'][k])+'</button>'
}
function surveyBanner(k,heading,sub){
 const q=surveys[k];
 return `<div class="northArt north${k}" style="--view:url(${k===3?'stillwater.svg':routeArt(5+k)})"><span>${ico(q.icon)} ${sub}</span><h2>${heading}</h2></div>`
}
function surveyBrief(k){
 if(!onMainland()||!canSurvey(k)||B)return;
 const q=surveys[k],b=S.soundings?.books?.[k];
 modal(k===3?'The lost island':'Expedition',`<div class="stack">${surveyBanner(k,q.title,(k===3?'IX · ': '')+q.name)}
 <div class="dialogue">${person(q.face)}<p><b>${q.host}</b><br>${finishedSurvey(b)?q.results[b.choice]:q.intro}</p></div>
 <small>${k===3?'Seek the star-tide form of Umbrelune or visit the Battle Pavilion.':'Explore the settlement, descend two floors and recover a treasure map.'} Your main quest will wait.</small>
 ${btn(b?.met?'Return to '+q.levels[0]:'Set out for '+q.levels[0],'sailSurvey('+k+')','primary')}
 ${k===2?surveyLink(3):''}${btn('Stay here','closeUI()','small')}</div>`,closeUI)
}
function sailSurvey(k){
 if(mode!=='map'||!onMainland()||!canSurvey(k)||busy||B)return;
 S.soundings??={};restoreSurveys(S);
 Object.assign(S.soundings,{index:k,port:S.i});delete S.platform;
 S.i=Math.min(k+5,7);S.area='soundings';surveyFloor(0);toast(survey().name+' · '+surveyPlace())
}
function surveyFloor(f){
 if(!onSounding()||B)return;
 const b=notebook();
 if(![0,1,2].includes(f)||f===1&&!b.sky||f===2&&!b.tuned)return;
 const back=S.soundings.floor>f&&f!==0;
 S.soundings.floor=f;S.ride='';S.safe=6;guiding=false;
 [S.x,S.y]=back?[31,8]:surveyStart(f);
 showMap();save()
}
function leaveSurvey(){
 if(!onSounding()||B)return;
 S.ride='';travel(S.soundings.port)
}
function soundGoal(){
 const q=survey(),b=notebook(),s=S.soundings;
 if(!s.floor){
  if(!b.met)return ['guide',s.index===0?'Wren’s letter':'Meet '+q.host,q.intro];
  for(let j=0;j<2;j++)if(!(b.found&1<<j))return ['trace'+j,q.finds[j][0],'Search both ruins in either order. '+(j?q.finds[0][1]:q.intro)];
  if(!b.sky&&!finishedSurvey(b))return ['weather','Wait for '+q.sky[1],'At the lookout, wait for '+q.sky[1].toLowerCase()+' to reveal the entrance.'];
  if(finishedSurvey(b)){
   if(!b.cache&&S.crests>=Math.min(8,s.index+6))return ['relicBay','Follow the treasure map',q.clue+' Use '+(s.index===1?'Tidalis to swim':'Redgale to fly')+' to the outcrop.'];
   return ['homeDock','Return to the coast',b.cache?'Your finds are safe in the expedition log.':'Return after earning the '+areas[S.i].crest+' Crest to reach the hidden outcrop.']
  }
  return ['hole','Enter '+q.gate,q.sky[1]+' has opened a path below the surface.']
 }
 if(finishedSurvey(b))return ['up','Back upstairs','Take the stairs up. Your treasure map marks a hidden outcrop.'];
 if(s.floor===1)return b.tuned?['down','Descend to floor II',q.depth]:['device',q.engine,'Study the mechanism and recover the next part of the story.'];
 if(s.index<3&&!b.trial)return ['heart',chamberTests[s.index],['Follow a little Chillip to the edge of the ice. A bundle is drifting away.','Four passengers need to cross the channel before the lantern fades.','Find Sable by the glass tree. Rest at the spring before the match.'][s.index]];
 return ['heart',s.index===3?(b.pact?'Cross the sandbar':'Find Umbrelune'):q.end,s.index===3&&!b.pact?'Guard a heavy hit, then choose Befriend.':q.ask]
}
function soundJournal(){
 if(!onSounding()||B)return;
 const q=survey(),b=notebook(),s=S.soundings,[id,title,help]=soundGoal();
 const step=(ok,t)=>`<div class="${ok?'done':''}">${ico(ok?'check':'star')}${t}</div>`;
 modal(q.name,`<div class="stack">${surveyBanner(s.index,title,surveyPlace()+' · '+(s.floor?'B'+s.floor:q.sky[b.sky]))}
 <p>${help}</p>${btn(id==='relicBay'?'Ride there':'Walk there','go(taskId())','primary')}
 <div class="grid">${btn('Route map','islandMap()','small')}${btn('Field notes','surveyNotes()','small')}</div>
 ${s.index===3&&!s.floor?btn('Battle Pavilion',"go('pavilion')",'small sea'):''}
 <div class="questList">${step(b.met,q.host)}${q.finds.map(([n],j)=>step(b.found&1<<j,n)).join('')}${step(b.tuned,q.engine)}${step(finishedSurvey(b),q.end)}${step(b.cache,'Hidden outcrop')}</div>
 <div class="grid">${btn('Stuck?','progressHelp()','small')}${btn('Leave expedition','leaveSurvey()','small')}</div></div>`,closeUI)
}
function surveyNotes(){
 const q=survey(),b=notebook(),s=S.soundings;
 modal('Field notes',`<div class="stack">${q.finds.map(([n,t],j)=>b.found&1<<j?`<div><b>${n}</b><p>${t}</p></div>`:'<small>Undiscovered site</small>').join('')}
 ${b.tuned?'<p>'+q.depth+'</p>':''}${finishedSurvey(b)?'<b>'+q.choices[b.choice]+'</b><p>'+q.results[b.choice]+'</p><b>Treasure map</b><p>'+q.clue+'</p>':''}
 ${b.cache?`<p>${q.treasure} · ${q.inscription}</p>`:''}
 ${s.index===3&&finishedSurvey(b)?btn('Revisit the first crossing','firstCrossingEnding()','small sea'):''}
 ${btn('Back to expedition log','soundJournal()','small')}</div>`,soundJournal)
}
const surveyStart=f=>[[16,22],[6,21],[19,22]][f];
const canReachOutcrop=()=>onSounding()&&!S.soundings.floor&&finishedSurvey(notebook())&&S.crests>=Math.min(8,6+S.soundings.index);
function buildSounding(){
 const q=survey(),b=notebook(),s=S.soundings,k=s.index,f=s.floor;
 vaultMode=false;W=42;H=30;landmarks=[];trees=[];thingsMap=new Map();water=[];near=null;flyOver=new Set();
 map=Array.from({length:H},()=>Array(W).fill('~'));
 function land(x,y,a,r){
  for(let i=-a;i<=a;i++)for(let j=-r;j<=r;j++){
   if(i*i/(a*a)+j*j/(r*r)<.87+.28*rd(x+i,y+j+k))setCell(x+i,y+j,'.')
  }
 }
 function trail(points,bridge=false){
  let [x,y]=points[0];
  for(const [a,b] of points)for(;;){
   for(let u=0;u<2;u++)for(let v=0;v<2;v++){
    const wet='~='.includes(terrain(x+u,y+v));
    setCell(x+u,y+v,bridge&&wet?'=':':')
   }
   if(x===a&&y===b)break;
   if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y)
  }
 }
 function add(id,label,x,y,obj,w=2.65,extras={}){
  const p={id,label,x,y,obj,w,h:w*1.06,radius:0,...extras};
  landmarks.push(p);thingsMap.set(id,p);
  if(!p.mon)setCell(x,y,'X')
 }
 const mon=(id,n,x,y)=>add(id,names[n],x,y,n,1.83,{mon:n,ox:x,oy:y});
 if(!f){
  const left=[[6,16],[7,9],[6,13],[8,14]][k],right=[[24,9],[28,18],[26,14],[26,12]][k],top=[[13,6],[19,6],[8,5],[18,5]][k];
  for(const [x,y,a,r] of [[16,22,8,6],[...left,5,4],[...right,6,5],[...top,5,4],[17,14,5,5],[37,5,3,3]])land(x,y,a,r);
  trail([[16,25],[16,14],left,top,[17,14]],true);
  trail([top,right,[17,14],[16,22]],true);
  if(k===1||k===3)trail([right,[25,22],[16,22]],true);
  add('homeDock','Return ferry',16,27,12,3.2);
  add('guide',q.host,13,20,q.face,1.9,{who:true});
  add('heal','Rest lodge',11,24,0,3.4);
  add('shop','Outfitter',21,24,1,3.25);
  if(k===3){land(29,22,5,4);trail([[23,22],[29,22]],true);add('pavilion','Battle Pavilion',29,22,2,4.8)}
  add('trace0',q.finds[0][0],...left,[3,0,2,13][k],3.65);
  add('trace1',q.finds[1][0],...right,[1,3,3,26][k],3.88);
  add('weather',q.sky[b.sky],17,14,15,3.2);
  if(b.sky)add('hole',q.gate,...top,26,3.6);
  if(canReachOutcrop())add('relicBay',b.cache?'Awakening stone':'Dig site',37,5,b.cache?13:11,2.2,{special:k===1?'swim':'fly'});
  mon('wanderer',q.wild[b.sky],19,19)
 }else if(f===1){
  const pit=[[15,8],[22,16],[18,7],[15,15]][k];
  const rooms=[[6,22],[7,8],pit,[29,20],[31,7]];
  for(const [x,y] of rooms)land(x,y,5,4);
  for(const route of [[[0,1,2,3,4]],[[0,3,2,1],[2,4]],[[0,1,2,4],[0,3,4]],[[0,2,1],[2,3,4]]][k])trail(route.map(i=>rooms[i]),k%2);
  add('up','To the surface',5,25,19);
  add('device',q.engine,...pit,[13,14,15,26][k],3);
  add('down','Floor II',31,7,26,3.6);
  add('etching','Wall carving',7,7,13);
  mon('wanderer',q.wild[2],29,20)
 }else{
  land(19,23,6,4);land(19,8,k===1?5:8,k===3?7:5);land(8,15,4,4);land(30,15,4,4);
  if(k===0){land(14,18,9,5);land(24,12,10,6);trail([[19,20],[15,20],[15,13],[23,13],[23,8],[19,8]])}
  if(k===2){land(19,16,7,5);trail([[19,21],[19,8]])}
  if(k===3)trail([[8,15],[30,15]],true);
  trail([[19,24],[19,20],[8,20],[8,12],[19,12],[19,8]],true);
  trail([[19,20],[30,20],[30,12],[19,12]],true);
  add('up','To floor I',19,25,19);
  if(k===2&&!b.trial)add('heart','Sable',19,8,26,1.98,{who:true});
  else add('heart',k===3&&b.pact?'The first crossing':q.end,19,8,k===3&&!b.pact?49:[11,14,6,15][k],3.6,k===3&&!b.pact?{mon:49}:{});
  add('heal','Warm spring',8,15,20);
  if(q.young)mon('hatchling',q.young,30,15);
  else add('shop','Crystal seller',30,15,7,1.85,{who:true})
 }
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(terrain(x,y)!=='.'||rd(x+k+2,y)<.68||landmarks.some(p=>Math.hypot(p.x-x,p.y-y)<2.45)||!dirs.some(([a,b])=>terrain(x+a,y+b)==='~'))continue;
  const obj=(f?[13,14,29]:[[5,5,14],[6,14,5],[7,6,9],[6,14,9]][k])[Math.floor(rd(x*2,y)*3)];
  const w=1.14+rd(x+1,y+3);
  trees.push({x,y,obj,w,h:w*1.36})
 }
 if(!Number.isInteger(S.x)||!Number.isInteger(S.y)||!passable(S.x,S.y)||(!canReachOutcrop()&&S.x>=34&&S.y<9))[S.x,S.y]=surveyStart(f);
 if(finishedSurvey(b)&&!f){
  const x=b.choice?23:12;
  if(k===0)mon('postRunner',28,x,21);
  if(k===1)for(let i=0;i<3;i++)trees.push({x:x+i-1,y:19+Math.sin(i),obj:14,w:1.3,h:2.1});
  if(k===2)for(let i=0;i<4;i++)trees.push({x:x+i-2,y:20+(i%2),obj:i%2?6:9,w:2.1,h:2.5})
 }
 if(!f&&S.x>=34&&S.y<9&&canReachOutcrop()&&mount()!=='fly')S.ride=k===1?'swim':'fly';
 ground=paint(S.i);trailCache=null;hitSigns=[]
}
function driftWildling(){
 const p=thingsMap.get('wanderer');
 if(!p||S.steps%3||onArrival===p.id||Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<3)return;
 for(let i=0;i<4;i++){
  const [dx,dy]=dirs[(Math.floor(S.steps/9)+i)%4],x=p.x+dx,y=p.y+dy;
  if(Math.hypot(p.ox-x,p.oy-y)>3||!'.:='.includes(terrain(x,y))||Math.hypot(S.x-x,S.y-y)<1.5)continue;
  p.x=x;p.y=y;trailCache=null;break
 }
}
function surveyLight(t,X,Y,u){
 const {index:k,floor:f}=S.soundings,w=innerWidth,h=innerHeight,b=notebook(),lit=b.sky;
 const ink=['#62ffec','#ffc965','#ffae66','#7fffe4'][k];
 c.save();
 c.fillStyle=f?['#0314496e','#160b3f77','#42154b65','#00163980'][k]:lit?['#0b235e59','#17053740','#39105985','#0526507a'][k]:['#e6f6ff30','#261b5880','#ffe29d30','#133e575e'][k];
 const view=typeof coastlineCamera!=='undefined'?coastlineCamera.active:null;
 // The painted chambers carry their own dark. The shore keeps its weather.
 if(!view||!f)c.fillRect(0,0,w,h);
 const roof=view?view.edge*1.25:h*.37;
 if(!f&&lit&&(k===0||k===3)){
  for(let j=0;j<2;j++){
   c.beginPath();
   for(let x=-4;x<=w+8;x+=8)c.lineTo(x,roof*(.62+j*.2+.18*Math.sin(x*.012+t*.00031+j)));
   c.lineTo(w,0);c.lineTo(0,0);c.closePath();
   const g=c.createLinearGradient(0,0,0,roof);
   g.addColorStop(0,'#73cfff00');g.addColorStop(.36,j?'#89a4ff58':'#40ffdc70');g.addColorStop(.6,ink+'00');c.fillStyle=g;c.fill()
  }
 }
 for(const p of landmarks){
  if(p.who||p.id==='homeDock')continue;
  if(view&&!view.visible(p.y))continue;
  const x=X(p.x,p.y),y=Y(p.y-.6),r=(view?view.scale(p.y)*.8:u)*(p.mon?1.5:2.35+.12*Math.sin(t*.004+p.x));
  if(x< -r||x>w+r||y< -r||y>h+r)continue;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,ink+'68');g.addColorStop(1,ink+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.globalCompositeOperation='source-over';
 const snow=!f&&!k&&!lit;
 for(let j=0;j<(snow?125:38);j++){
  const x=(rd(j,4)*w+t*(snow?.084:.014))%w,y=(rd(j,16)*h+t*(snow?.12:.009))%h;
  c.globalAlpha=.48+.35*Math.sin(j+t*.004);c.fillStyle=snow?'white':ink;c.beginPath();c.arc(x,y,.7+rd(j,25)*1.6,0,7);c.fill()
 }
 c.restore()
}
function surveyEcho(){
 const a=S.soundings.books;
 switch(S.soundings.index){
  case 0:return ['Oda found the same stamp in the buried ledger. The bell was on the left.','Ivo thawed a stack of envelopes. A paw print sits in the middle of every stamp.'][voltridgeChoice()]||'The sorting wheels turn in pairs.';
  case 1:return ['A little post carrier brings you Wren’s diagram. The first lamp is already burning.','Warm water has freed the last lamp. It is already burning.'][a[0].choice]||'The two end lamps once guided a ferry.';
  case 2:return ['A boat from Wick Row brought a polished lens. The first dial is set.','A moving light at sea holds the last dial in place.'][a[1].choice]||'Three dials track the course of the sun.';
  default:return ['The shadow of the glass bell marks a safe landing. You’re already on the second shell.','A green shoot steadies the second shell. Your partner carries you to it.'][a[2].choice]||'The marks in the shell beds start two paces from shore.'
 }
}
function soundAction(id){
 const q=survey(),b=notebook(),s=S.soundings,k=s.index,p=thingsMap.get(id);if(!p)return;
 if(id==='homeDock')return leaveSurvey();
 if(id==='pavilion')return pavilion();
 if(id==='heal'){healAll();return msg(p.label,'Your team is warm and rested. All HP and moves restored.')}
 if(id==='shop')return shopUI();
 if(id==='guide'){
  if(!b.met){b.met=true;save();hud()}
  return modal(q.host,`<div class="stack"><div class="dialogue">${person(q.face)}<p>${finishedSurvey(b)?q.results[b.choice]:q.intro}</p></div><p>${surveyEcho()}</p>${btn('Open expedition log','soundJournal()','primary')}</div>`)
 }
 if(id==='postRunner')return msg('A letter for you',b.choice?'Warm spring water has blurred the ink. Only the last line is clear. “I made it home.”':'The courier has drawn a heart where the stamp should be. The postbox smells of snow.');
 if(id==='wanderer'||id==='hatchling')return startBattle('wild',[p.mon],id==='hatchling'?8:k===3?56:areas[S.i].l+4,id==='hatchling'?'A young '+names[p.mon]:q.levels[s.floor],true);
 if(id==='trace0'||id==='trace1'){
  const j=+(id==='trace1');b.met=true;b.found|=1<<j;save();hud();
  return msg(q.finds[j][0],'<p>'+q.finds[j][1]+'</p><small>'+(b.found===3?'Both sites recorded · '+q.sky[1]+' forecast':'One site recorded · Search the other ruin')+'</small>',soundJournal,'Field log')
 }
 if(id==='weather'){
  if(b.found!==3)return msg(q.sky[0],'The forecast is missing two bearings. Search both ruins first.',soundJournal,'Check log');
  if(b.sky)return modal('Lookout',`<div class="stack"><p>${q.gate} is open. The next change will close it until you return to the lookout.</p>${btn('Walk to the entrance',"go('hole')",'primary')}${btn('Wait for '+q.sky[0],'turnSky()','small')}</div>`);
  return modal('Lookout',`<div class="stack">${surveyBanner(k,q.sky[0],q.levels[0])}<p>${['The wind scours the ridge. The glow of the aurora will show you where the ice is thin.','Fog covers the stairs. At moonrise the water will drop below the threshold.','The well is too bright to see. During the eclipse a shadow points down the steps.','The water covers the entrance. When the stars come out, the island rises.'][k]}</p><small>Different wildlings roam after the change.</small>${btn('Wait for '+q.sky[1],'turnSky()','primary')}${btn('Keep exploring','closeUI()','small')}</div>`)
 }
 if(id==='hole')return surveyFloor(1);
 if(id==='up')return surveyFloor(s.floor-1);
 if(id==='down')return b.tuned?surveyFloor(2):msg('Sealed stair','Restore the '+q.engine.toLowerCase()+' first.',()=>go('device'),'Walk there');
 if(id==='etching')return msg('A message in the wall',q.young?'A young '+names[q.young]+' grows in the light of a hidden stone. The carving shows eight hearts and a mount.':'The carving shows a child and a wildling sharing a raft.');
 if(id==='device')return b.tuned?msg(q.engine,q.depth,()=>go('down'),'Go downstairs'):surveyPuzzle();
 if(id==='heart'){
  if(finishedSurvey(b))return k===3?firstCrossingEnding():msg(q.end,q.results[b.choice],()=>go('up'),'Return upstairs');
  if(k===3&&!b.pact)return modal('Star-tide Umbrelune',`<div class="stack">${surveyBanner(3,'A shape in the tide','Legendary expedition')}<div class="dialogue">${img(49)}<p>Guard on turn three, then choose Befriend. Crystals also work at half HP.</p></div><small>${S.items.chime} Trail crystals · ${S.items.prism} Prism crystals. You can retry here.</small>${btn('Meet Umbrelune · Lv. 60','callStarTide()','primary')}${btn('Find crystals',"go('shop')",'small')}</div>`);
  if(k<3&&!b.trial)return chamberTrial();
  return surveyChoice()
 }
 if(id==='relicBay'&&canReachOutcrop())return b.cache?outcropStone():digChart()
}
function turnSky(){
 if(!onSounding()||S.soundings.floor||notebook().found!==3)return;
 notebook().sky=1-notebook().sky;showMap();save();fieldCue('water');
 toast(survey().sky[notebook().sky]+' · '+survey().gate+(notebook().sky?' opened':' closed'))
}
function surveyChoice(){
 const q=survey(),k=S.soundings.index;
 modal(q.end,`<div class="stack">${surveyBanner(k,q.title,'A choice to keep')}<p>${q.ask}</p>${q.choices.map((t,j)=>btn(t,'finishSurvey('+j+')','sea')).join('')}<small>This choice stays with this save.</small>${btn('Decide later','closeUI()','small')}</div>`)
}
function finishSurvey(j){
 if(!onSounding()||S.soundings.floor!==2||![0,1].includes(j))return;
 const q=survey(),b=notebook(),k=S.soundings.index;
 if(finishedSurvey(b)||!b.tuned||(k===3?!b.pact:!b.trial))return;
 b.choice=j;S.items.prism+=2;growBond(lead(),4);save();hud();fieldCue('water');
 if(k===3)return firstCrossingEnding();
 msg(q.title,'<p>'+q.results[j]+'</p><small>+2 Prism crystals · +4 bond · Treasure map added to Field notes</small>',()=>go('up'),'Head upstairs')
}
function firstCrossingEnding(){
 if(!onSounding()||S.soundings.index!==3||!finishedSurvey(notebook()))return;
 const a=S.soundings.books,m=name(lead());
 reelStart('Before the first bell','stillwater.svg',[
  [4,survey().results[a[3].choice],{partner:lead().id}],
  ['The first crossing','An island breaks apart. A child ties a rope around a wildling’s waist. Together they swim the gap. Hand over hand, the whole village follows.',{partner:49}],
  [4,'Look at the loop in the rope. That’s the little rabbit. Mum taught me that knot when I was five.'],
  [4,(finishedSurvey(a[0])?['Wren’s little post carrier brings us a letter.','A warm current brings us a letter.'][a[0].choice]:'A letter floats up in a glass jar.')+' Mum’s handwriting. “When you find this, make up your own ending.”'],
  ['Stillwater',(finishedSurvey(a[1])?['The lights of Wick Row','A lamp far out at sea'][a[1].choice]:'The old lamps')+' shine all the way to '+(finishedSurvey(a[2])?['the new bell at Sunspire.','the seedlings on the water.'][a[2].choice]:'a distant bell.')+' '+m+' drops a piece of red thread into your hand.',{partner:lead().id}],
  [4,'Help me tie this to the letter. I want her to know we made it.']
 ],()=>{save();hud();soundJournal()},{ok:'Keep exploring'})
}
// Progress inside a puzzle is local. The game records each solved device once.
const surveyTargets=[[0,1,2],[1,0,0,1],[0,1,2]];
// The broken shells remain visible. A missed jump leaves both feet on
// the last safe shell, even if the previous expedition gave a head start.
const shellCrossing=['Shore','Water','Shell','Water','Water','Shell','Water','Shell','Water','Bank'];
function startingDials(){
 const {books,index:k}=S.soundings,prev=books[k-1]?.choice;
 return [[2,1,0],[+(prev===0),0,0,+(prev===1)],[prev===0?0:2,0,prev===1?2:1],[prev==null?0:2]][k]
}
function surveyPuzzle(dials=startingDials(),hint=false,miss=false){
 if(!onSounding()||S.soundings.floor!==1||notebook().tuned)return;
 const k=S.soundings.index,q=survey();
 const instructions=['Sort the frozen stamps from left to right. Put the bell first, the paw in the middle and the star last. Swap two neighbours at a time.','Each switch flips its lamp and the lamp to its right. Leave only the two end lamps lit.','Turn each lens to follow the sun from morning to evening. The middle lens also turns the last.','Get your partner to the far bank. Jump two or three spaces at a time. Land on shells and avoid open water.'][k];
 const labels=[['Swap left pair','Swap right pair'],['I','II','III','IV'],['Turn 1','Turn 2','Turn 3'],['Jump 2','Jump 3']][k];
 const code=JSON.stringify(dials),list=labels.map((t,i)=>btn(t,`tapDial(${code},${i},${hint})`,'small')).join('');
 const tips=['Move the bell left until it reaches the first spot. Then move the star to the right.','Work left to right. Once a lamp matches the target, leave its switch alone.','Set the left lens to Dawn, the middle to Noon, then the right to Dusk.',dials[0]===2?'Jump three spaces to shell 5.':'The next safe landing is two spaces away.'];
 const display=k===3?'<div class="shellRoute" aria-live="polite">'+shellCrossing.map((t,i)=>'<span role="img" class="'+(dials[0]===i?'here':t==='Water'?'water':'land')+'" aria-label="'+(dials[0]===i?'You on ':'')+t+' '+i+'">'+(dials[0]===i?ico('team'):t==='Water'?ico('drop'):i===9?ico('star'):i)+'</span>').join('')+'</div>':
  '<div class="northDial" aria-live="polite">'+dials.map((v,i)=>'<span class="'+(surveyTargets[k][i]===v?'right':'')+'">'+[['Bell','Paw','Star'],['Off','On'],['Dawn','Noon','Dusk']][k][v]+'</span>').join('')+'</div>';
 modal(q.engine,`<div class="stack"><p>${instructions}</p><small>${surveyEcho()}</small>
 ${display}<div class="northKeys">${list}</div>
 ${k===3?'<b role="status">'+(miss?'No footing there. ':'')+'You’re on space '+dials[0]+' of 9.</b>':''}${hint?'<small>'+tips[k]+'</small>':''}
 <div class="grid">${btn('Reset','surveyPuzzle()','small')}${btn('Hint',`surveyPuzzle(${code},true)`,'small')}</div></div>`)
}
function tapDial(d,j,hint){
 if(!onSounding()||S.soundings.floor!==1||notebook().tuned)return;
 const k=S.soundings.index,b=notebook(),q=survey();
 if(!Number.isInteger(j)||j<0||j>=[2,4,3,2][k])return;
 if(k===0)[d[j],d[j+1]]=[d[j+1],d[j]];
 else if(k===1){d[j]^=1;if(j<3)d[j+1]^=1}
 else if(k===2){d[j]=(d[j]+1)%3;if(j===1)d[2]=(d[2]+1)%3}
 else{
  const next=d[0]+2+j;
  if(!shellCrossing[next]||shellCrossing[next]==='Water')return surveyPuzzle(d,hint,true);
  d[0]=next
 }
 tone(250,.07,.02);
 if(k===3?d[0]!==9:d.join('')!==surveyTargets[k].join(''))return surveyPuzzle(d,hint);
 b.tuned=true;if(k===3)S.items.prism+=3;save();hud();fieldCue('water');
 msg(q.engine,'<p>'+q.depth+'</p>'+(k===3?'<small>Mira gives you three Prism crystals.</small>':''),()=>go('down'),'Find the stairs')
}
function digChart(n=-1){
 if(!canReachOutcrop()||notebook().cache)return;
 const q=survey();
 if(n===q.dig){
  notebook().cache=true;S.coins+=400;S.items.prism+=2;save();showMap();
  return msg(q.treasure,'<p>'+q.inscription+'</p><small>+400 coins · +2 Prism crystals</small>',outcropStone,'Inspect the stone')
 }
 modal('Treasure map',`<div class="stack"><p>${q.clue}</p><div class="northDig">${['NW','N','NE','W','Centre','E','SW','S','SE'].map((t,i)=>btn(t,'digChart('+i+')',i===n?'dug':'',i===n)).join('')}</div><small>${n<0?'Pick a stone to dig under.':'Just sand. Try another stone.'}</small></div>`)
}
function outcropStone(){
 if(!canReachOutcrop()||!notebook().cache)return;
 const young=survey().young;
 if(!young)return firstCrossingEnding();
 modal('Awakening stone',`<div class="stack"><div class="dialogue">${img(young)}<p>Bring a ${names[young]} from floor II and reach 8 bond. Here it can evolve early into a shining ${names[young+1]}.</p></div>
 ${S.team.map((m,i)=>m.id===young?btn('Evolve '+name(m)+' · '+(m.bond||0)+' bond','stoneChange('+i+')','primary',!(m.bond>=8)):'').join('')}
 <small>Evolution is permanent. A wildling that has already grown can’t change here.</small>${btn('Back to the expedition','soundJournal()','small')}</div>`)
}
function stoneChange(i){
 if(!canReachOutcrop()||!notebook().cache||B)return;
 const m=S.team[i],id=survey().young;
 if(!m||!id||m.id!==id||!(m.bond>=8))return;
 const hp=maxhp(m);m.id++;m.glow=true;m.metAs??=id;if(m.hp)m.hp+=maxhp(m)-hp;
 register(m.id);offerMove(m,'s'+m.id);save();hud();
 showEvolution({from:id,id:m.id,nick:m.nick,origin:m.origin,memory:evolutionLine(m)},()=>reviewUnlocks(()=>detail(i),i))
}
// Three different ways to reach the last keepsake. Leave and retry without
// spending supplies. A completed rescue survives closing the choice window.
const chamberTests=['Across the ice','The last crossing','Seed guardian'];
function trialOpen(k){
 return onSounding()&&S.soundings.index===k&&S.soundings.floor===2&&!notebook().trial&&!B
}
function chamberTrial(){
 const k=S.soundings.index;
 if(k===0)return iceBoard();
 if(k===1)return nightBoat();
 if(k===2)return modal('Seed guardian',`<div class="stack">${surveyBanner(2,'A promise to keep','Sable · Lv. 51')}
 <div class="dialogue">${person(26)}<p>“I promised Vale nobody would ever take another seed. Let me see how you protect a partner when the light fades.”</p></div>
 <small>${arenaText(7)} You can rest at the warm spring before trying again.</small>${btn('Challenge Sable','seedGuardian()','primary')}</div>`)
}
function seedGuardian(){
 if(!trialOpen(2))return;
 closeUI();startBattle('seedkeeper',[27,42,267,48],51,'Sable')
}
function chamberClear(k){
 if(!trialOpen(k))return;
 notebook().trial=true;save();hud();fieldCue('water');
 msg(chamberTests[k],k?'The little lamps bob into the harbour. A ferryman’s lantern still hangs on the empty boat.':'The sled catches the cord. Something inside the mailbag is shivering.',surveyChoice,'Look closer')
}
const iceRocks=[2,6,13,16,23,12];
function iceBoard(pos=20,hint=false){
 if(!trialOpen(0))return;
 if(pos===8)return chamberClear(0);
 const board=Array.from({length:25},(_,n)=>`<span class="${iceRocks.includes(n)?'rock':pos===n?'sled':n===8?'mail':''}">${iceRocks.includes(n)?ico('stone'):pos===n?img(28):n===8?ico('book'):''}</span>`).join('');
 const buttons=['Up','Left','Down','Right'].map((label,i)=>{
  const [dx,dy]=[[0,-1],[-1,0],[0,1],[1,0]][i];
  let x=pos%5,y=Math.floor(pos/5);
  while(x+dx>=0&&y+dy>=0&&x+dx<5&&y+dy<5&&!iceRocks.includes(x+dx+5*(y+dy))){
   x+=dx;y+=dy;if(x+5*y===8)break
  }
  return btn(label,`iceBoard(${x+y*5},${hint})`,'small',x+y*5===pos)
 }).join('');
 modal(chamberTests[0],`<div class="stack"><p>Guide Chillip to the golden book. The sled stops at a rock, the rim or the book.</p>
 <div class="iceBoard" role="img" aria-label="Chillip in row ${Math.floor(pos/5)+1}, column ${pos%5+1}. Book in row two, column four.">${board}</div>
 <div class="northKeys">${buttons}</div>${hint?'<small>From the start, slide right, up, right, up, left, then down.</small>':''}
 <div class="grid">${btn('Reset','iceBoard()','small')}${btn('Hint',`iceBoard(${pos},true)`,'small')}</div></div>`)
}
function nightBoat(across=0,east=false,oil=14,load=0,hint=false){
 if(!trialOpen(1))return;
 if(across===15)return chamberClear(1);
 const ids=[16,32,33,47],costs=[1,2,4,7];
 const seats=ids.filter((_,i)=>load&1<<i).length,cost=Math.max(...costs.filter((_,i)=>load&1<<i),0);
 const cards=ids.map((n,i)=>{
  const far=!!(across&1<<i),picked=!!(load&1<<i);
  return `<button class="northEntry" ${far!==east||!picked&&seats===2?'disabled':''} aria-pressed="${picked}" onclick="nightBoat(${across},${east},${oil},${load^1<<i},${hint})">${img(n)}<span><b>${picked?'✓ ':''}${names[n]}</b><small>${far?'Pier':'Crypt'} · ${costs[i]} oil</small></span></button>`
 }).join('');
 const exhausted=oil<Math.min(...costs.filter((_,i)=>!!(across&1<<i)===east));
 modal(chamberTests[1],`<div class="stack"><p>Ferry all four wildlings from the crypt to the pier. Take one or two each trip, even on the way back. The slower rider sets the oil cost.</p>
 <b>At the ${east?'pier':'crypt'} · ${oil} oil left</b><div class="grid">${cards}</div>
 ${exhausted?'<b>The lamp has gone out. Refill and try again.</b>':''}
 ${btn((east?'Return':'Cross')+' · '+cost+' oil',`nightBoat(${across^load},${!east},${oil-cost},0,${hint})`,'primary',!seats||cost>oil)}
 ${hint?'<small>Start with 1 and 2. Bring 1 back. Send 4 and 7 over together, then bring 2 back for 1.</small>':''}
 <div class="grid">${btn('Refill and restart','nightBoat()','small')}${btn('Hint',`nightBoat(${across},${east},${oil},${load},true)`,'small')}</div></div>`)
}
// Backlight the cave walls once in the terrain canvas. Opaque bedrock
// replaces the offshore waves, while openings retain the water underneath.
function carveChamber(z,k){
 z.save();z.globalCompositeOperation='destination-over';
 const deep=['#0d294c','#170e3c','#371b39','#041e39'][k],ink=['#8cecff','#d8a6ff','#ffc785','#81fff4'][k];
 z.fillStyle=deep;z.fillRect(0,0,W*R,H*R);
 z.globalCompositeOperation='source-over';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(terrain(x,y)!=='~')continue;
  const n=rd(x+1,y+k),rim=dirs.some(([a,b])=>!['~','='].includes(terrain(x+a,y+b)));
  z.save();z.translate((x+.5)*R,(y+.5)*R);
  if(!rim){
   z.fillStyle=ink+'18';z.beginPath();z.arc(0,0,1.6*n,0,7);z.fill();
   if(n>.78){z.fillStyle=ink+'0b';z.beginPath();z.ellipse(0,0,9+n*13,3+n*5,-.33,0,7);z.fill()}
  }else{
   z.rotate((n-.5)*.95);const r=R*(.32+n*.71);
   z.fillStyle=ink+'52';z.beginPath();z.moveTo(-r*.42,r*.31);z.lineTo(0,-r);z.lineTo(r*.39,r*.31);z.lineTo(0,r*.54);z.fill();
   z.fillStyle=ink+'92';z.beginPath();z.moveTo(-r*.42,r*.31);z.lineTo(0,-r);z.lineTo(0,r*.54);z.fill()
  }
  z.restore()
 }
 z.restore()
}

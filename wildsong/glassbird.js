'use strict';
const coalParts=['lens','apples','axle'];
const coalJobs=[
 ['A ticket for yesterday','The station clock has started again. Meet Jun at the clock station and pass her driver’s test.',0],
 ['A light for the engine','Shape a headlamp in Saffron’s glass studio. The kiln has a mind of its own.',1],
 ['A carriage full of windfalls','Help Pip gather apples for the passengers in the cider orchard.',2],
 ['Under pressure','Move the ore carts onto the brass plates in Della’s copper mine.',3],
 ['The missing platform','Take the Express across Lantern Gorge. Carry the station lamps up to the workers.',0],
 ['A whistle in the dark','Rescue the wildlings stranded on the Ash Switchbacks.',0],
 ['Inspect the last coach','Join Jun in a doubles battle against the Collectors in the dining car.',0],
 ['Outrun the dawn','Collect eight pages of the railway atlas on the climb to Ashspire.',0],
 ['A perfect copy','Face Silas at Ashspire. Take back the cylinder that keeps the train in motion.',0],
 ['The way home','Meet Oren at the Guild Hall. Mark four stops on the railway map and choose the next service.',4],
 ['The glassbird','Collect one glass feather on each of the three mountain routes. Bring the Forge Crest to the Guild Hall.',4]
];
const coalProgress=()=>{
 const f=coals();if(!f.jun)return 0;
 const missing=coalParts.findIndex(k=>!f[k]);if(missing>=0)return missing+1;
 return !f.first?4:!f.second?5:!f.duo?6:!f.third?7:!f.boss?8:!f.ending?9:10
};
const hasGlassNotes=()=>((S.cinder?.notes||0)&7)===7;
const noteTally=()=>[1,2,4].filter(v=>S.cinder?.notes&v).length;
function coalLegend(){
 if(!S.cinder?.jun)return '';
 const got=bookOwn(132);
 return '<h3>Cinder Cay</h3><button class="row taleRow" onclick="'+(cinderCoast()?'cinderBook()':'entry(132,true)')+'" style="--gem:#ffb94a"><span class="rune">'+(bookSeen(132)?img(132):ico('leaf'))+'</span><span><b>'+(bookSeen(132)?'Cantara':'A bird of glass')+'</b><small>'+(got?'Caught • Ashspire':noteTally()+'/3 glass feathers • Guild Hall')+'</small></span>'+ico(got?'check':'arrow')+'</button>'
}
function cinderBook(){
 if(!cinderCoast())return;
 const f=coals(),j=coalProgress(),[title,hint,k]=coalJobs[j],ride=j>=4&&j<9,parts=j>0&&j<=3,done=j===10;
 const tissue=coalParts.map((field,n)=>'<button class="'+(f[field]?'made':'')+'" onclick="visitStop('+(n+1)+')"><img src="'+coalArt(n+1)+'" alt=""><span>'+['Lamp','Apples','Axle'][n]+'</span>'+ico(f[field]?'check':'pin')+'</button>').join('');
 const stops=coalStops.map(([id,label],n)=>'<button onclick="visitStop('+n+')" class="keyPlace"><img alt="" src="'+coalArt(n)+'"><span>'+label+'</span>'+(f.visited&(1<<n)?ico('check'):'')+'</button>').join('');
 const lead=f.run?'Resume journey':j===6?'Inspect coach':j===8?'Challenge Silas':j>=4&&j<8?'Board the Express':(f.first&&f.visited&(1<<k)?'Ride':'Walk')+' • '+coalStops[k][1];
 const caption=done&&bookOwn(132)?'Cantara has joined your team. Ride the night mail, change your stops or race for a perfect run.':hint;
 modal('Cinder Cay','<div class="keyBook coalBook"><article class="seaStory"><header><small>Mountain line &nbsp; • &nbsp; '+j+' / 10</small><h2>Glassbird Express</h2><img alt="" src="cinder/t0.webp"></header><div class="stack"><h3>'+title+'</h3><p>'+caption+'</p>'+
 (parts?'<div class="research">'+tissue+'</div><small>Make the three stops in any order.</small>':'')+
 btn(lead,f.run?'resumeExpress()':ride?'lineMission()':'visitStop('+k+')','primary')+
 (f.first?'<small>Travel instantly between stops you’ve visited.</small>':'')+
 (j>=4?btn('Timetable • '+noteTally()+'/3 glass feathers','lineDesk()','small sea'):'')+'</div></article>'+
 '<section class="stack keyTravel"><div class="line"><h3>Island stops</h3><b>'+ico('coin')+' '+(f.brass||0)+' brass</b></div><div class="keyPlaces">'+stops+'</div>'+
 btn('Railway trainers • '+lineWins()+'/4','railFriends()','small')+
 '<div class="grid">'+btn('Token shop','coalStore()','small sea')+btn('Map','coastChart()','small sea')+'</div>'+
 (f.ending?btn((f.dusk??true)?'Wait until sunrise':'Wait for the lights','coalRest()','small'):'')+'</section></div>',closeUI,true)
}
function coalRest(){const f=coals();f.dusk=!(f.dusk??true);healAll();save();closeUI();showMap();toast(f.dusk?'Lanterns lit • Party rested':'Sunrise • Party rested')}
function visitStop(k){
 const f=coals(),[id,,x,y]=coalStops[k];
 if(!cinderCoast())return;
 if(!f.first||!(f.visited&(1<<k)))return go(id);
 S.x=x;S.y=y+2;S.safe=4;save();showMap();coalRoom(k)
}
function railFriends(){
 modal('Railway trainers','<div class="stack"><p>Win all four matches for two prism crystals and a reinforced boiler. Your train starts every run with an extra heart.</p>'+[14,15,16,17].map(n=>{
  const d=coalTrainer(n);return '<button class="caseLine" onclick="go(\'coach'+n+'\')">'+person(d.actor)+'<span>'+d.title+'<small>'+d.ids.map(id=>names[id]).join(' • ')+'</small></span>'+ico(has('trainer'+n+'-')?'check':'pin')+'</button>'
 }).join('')+'</div>',cinderBook)
}
const coalGoods=[
 ['prism',3,'Prism crystal','Better odds with elusive wildlings.','chime'],['brew',2,'Moon nectar','Restore a partner’s health.','vial'],
 ['bunker',9,'Copper tank','Start every run with one extra heart.','heart'],['magnet',12,'Brass magnet','Collect tokens from neighbouring tracks.','coin'],
 ['fireflies',6,'Firefly lamp','A shower of fireflies trails the train.','star'],['varnish',8,'Kingfisher paint','Repaint the train in turquoise and gold.','wind']
];
function coalStore(){
 const f=coals();
 festivalPanel('Station kiosk','<div class="stack"><div class="line"><h3>Jun’s workshop</h3><b>'+ico('coin')+' '+(f.brass||0)+' brass</b></div>'+coalGoods.map(([k,price,name,desc,icon],n)=>{
  const owned=n>=2&&f[k],toggle=n>3&&owned;
  return '<button class="caseLine" onclick="buyCoal('+n+')" '+(!toggle&&(owned||!(f.brass>=price))?'disabled':'')+'>'+ico(icon)+'<span>'+name+'<small>'+desc+'</small></span><b>'+(toggle?(f[k]===2?'Equip':'Remove'):owned?'Owned':price)+'</b></button>'
 }).join('')+'<small>Earn brass from the railway, workshops and trainers.</small></div>',cinderBook)
}
function buyCoal(n){
 const f=coals(),[k,price]=coalGoods[n];
 if(n>3&&f[k]){f[k]=f[k]===2?1:2;save();return coalStore()}
 if(!(f.brass>=price)||n>=2&&f[k])return;
 if(n<2)S.items[k]++;else f[k]=1;
 brass(-price);tone(659,.28,.05);coalStore()
}
rooms.push(
 ['Clock station',66,[[16,36,'Engine'],[52,20,'Jun'],[84,38,'Kiosk']]],
 ['Glass studio',68,[[14,37,'Shelves'],[43,34,'Kiln'],[82,31,'Birds']]],
 ['Cider orchard',69,[[13,38,'Fruit'],[47,25,'Harvest'],[83,39,'Barn']]],
 ['Copper mine',70,[[18,44,'Ore'],[50,34,'Carts'],[84,41,'Tunnel']]],
 ['Guild Hall',67,[[16,39,'Oren'],[50,21,'Window'],[83,39,'Route map']]],
 ['Noodle bar',74,[[17,37,'Menu'],[52,26,'Chef An'],[84,40,'Table']]]
);
function coalRoom(k){
 if(!cinderCoast()||!rooms[12+k])return;
 const f=coals(),[label,actor,spots]=rooms[k+12],j=coalProgress();
 f.visited=(f.visited||0)|(1<<k);save();
 const tip=[
  !f.jun?'Jun has a ticket dated twelve years ago. Ask her why the clock is running backwards.':j<4?'Jun is fixing the old engine. Visit the glass studio, orchard and mine for parts.':'Talk to Jun to ride the line. You can replay any open route.',
  f.lens?'The new headlamp throws a beam all the way across the valley. Try a harder commission at the kiln.':'Saffron can teach you to shape a glass lamp in the heat of her kiln.',
  f.apples?'The apple thieves have come back for seconds.':'Pip has been saving the best fruit for the last train. Help with the harvest.',
  f.axle?'The mine is open again. Try a second shift or look in the tunnel.':'Della needs two carts of ore on the brass plates. Take the handle.',
  j<9?'The seats are spotless. Someone is expecting a full house.':j===9?'Oren has the old railway atlas. Meet him by the window or open the route map.':'Visit the window to find the glassbird. Use the map to change your stops.',
  'Chef An keeps a bowl warm for the driver of the last train. Sit down for a meal.'
 ][k];
 inside={n:12+k,x:45,y:88};
 const portraitId=k===0&&f.ending?72:actor;
 modal(label,'<div class="roomGrid coalRoom"><div class="chamber" id="chamber" style="background-image:url('+coalArt(k,'r')+')" onclick="roomPoint(event)"><button class="hostFig" aria-label="'+castNames[actor]+'" onclick="event.stopPropagation();walkSpot(1)">'+roomFigure(portraitId)+'</button><img id="insideHero" src="walk/1.webp" alt="You">'+spots.map(([x,y,t],n)=>'<button class="brassPin" style="left:'+x+'%;top:'+y+'%" aria-label="'+t+'" onclick="event.stopPropagation();walkSpot('+n+')">'+(n+1)+'</button>').join('')+'</div><div class="stack roomActs"><p>'+tip+'</p><div class="roomKeys">'+spots.map(([x,y,t],n)=>'<button onclick="walkSpot('+n+')"><i>'+(n+1)+'</i>'+t+'</button>').join('')+'</div>'+btn('Express journal','cinderBook()','small')+btn('Return outside','closeUI()','sea small')+'</div></div>',closeUI,true)
}
function coalSpot(k,j){
 const f=coals(),stage=coalProgress(),home=()=>coalRoom(k);
 if(k===5)return j===1?chefTable():j===0?noodleMenu():mealBreak();
 if(k===0&&j===2)return coalStore();
 if(k<4&&!j){
  if(f.ending&&S.crests>=3)return modal('The night shift','<div class="stack"><p>Older wildlings return to the valley once the train starts running again.</p>'+btn('Seek young wildlings','meetCoal('+k+')','primary')+btn('Seek evolved wildlings','meetCoal('+k+',true)','sea')+'</div>',home);
  return meetCoal(k)
 }
 if(k===4){
  if(!j)return coalScene(4,[[67,f.ending?(f.ending===1?'Every market day Jun takes me up to hear the children try the whistle. I pretend I’m checking the brakes.':'At night I ride up with the little ones. They leave seeds on the seats for the morning crew.'):'Twelve years ago I drove the Express into a cloud. I came out the other side with every passenger and half a map.'],[67,'I’d check the signals. My wife checked the windows. If she saw a little face, she made a stop.']],home,'Back to the hall');
  if(j===2)return serviceDesk();
  if(stage<9)return msg('The window is dark','Jun needs a second driver at the clock station. Bring the last coach home to open the Guild Hall.',cinderBook,'Read the journal');
  return f.ending?callCantara():curtain()
 }
 if(k===0){
  if(!f.jun)return junOpening();
  if(stage<4)return cinderBook();
  if(f.ending)return modal('Jun’s timetable','<div class="stack">'+btn('Board the Express','lineDesk()','primary')+btn('Rematch with Jun','coalDuel(\'jun\')','sea')+btn('Visit the Guild Hall','visitStop(4)','small')+'</div>',home);
  return lineMission()
 }
 if(j===2){
  const [who,text]=[[68,'I blew twelve glass birds. In the morning, eleven were on the windowsill. The other had melted a little doorway through the pane.'],[69,'A passenger booked every seat in the last carriage. The name on the slip was Silas. The return address was just a drawing of a tower.'],[70,'There’s a siding up the mountain that doesn’t show on any map. At six every evening an empty carriage goes up it. Someone always draws a heart in the steam.']][k-1];
  return coalScene(k,[[who,text]],home,'Back')
 }
 if(!f.jun)return msg('Waiting for the whistle','Talk to Jun at the clock station before starting work. You can still meet wildlings here.',()=>go('clockhouse'),'Find Jun');
 if(f[coalParts[k-1]])return beginWork(k);
 const lines=[
  [[68,'Your lamp has to bend the light just enough to show a railway that isn’t there.'],[68,'Turn the glass as it heats. Too much fire and you’ll be sweeping it off the floor.']],
  [[69,'Don’t tell Jun, but half her passengers have tails. Pomice loves the warm seats.',{partner:130}],[69,'Pick a path through the trees. The apples have to last all the way up the mountain.']],
  [[70,'The old axle cracked the day Oren stopped the train. All the way through, like a piece of chalk.'],[70,'Get both carts to the press and I’ll make you a new one. Don’t get them jammed in the corners.']]
 ][k-1];
 coalScene(k,lines,()=>beginWork(k),'Get to work')
}
function meetCoal(k,grown=false){
 const id=[124,126,130,128][k]+Number(grown);
 closeUI();startBattle('wild',[id],grown?25:17,coalStops[k][1]);B.coalView=k;$('field').style.backgroundImage='url('+coalArt(k,'r')+')';save()
}
function junOpening(){
 coalScene(0,[
  ['Platform zero','A clock strikes six. Its minute hand takes one slow step backwards.',{notes:[523,494,440,392]}],
  [66,'There you are. One ticket, paid in full. Watch your step.'],
  [0,'This ticket is twelve years old.'],
  [66,'And you’re still the first one here.'],
  [67,'Jun, that line closed the night of the Squall. I put the engine to bed myself.'],
  [66,'Grandad, you left the fire going. Coalpup’s kept it warm every winter since.',{partner:124}],
  [67,'Then why is it calling us now?'],
  [66,'Because somebody just bought the last carriage. The second the coins dropped, I heard Gran shout “All aboard” through the ticket window.'],
  [66,'I need a second driver. We’ll test you on the platform. Change the type of your attacks to build heat, then spend it on a boost.']
 ],()=>coalDuel('jun'),'Take the test')
}
function junAfter(){
 const f=coals();healAll();save();
 if(f.jun>1)return msg('Clean run','Jun hands you four brass tokens. The whole team has rested.',cinderBook,'Back to the line');
 coalScene(0,[[72,'Here’s your punch. Go on, try it on my ticket.'],['The ticket','The hole is shaped like a bird. A little curl of steam escapes from its beak.'],[67,'You’ll need a glass headlamp, a new axle and enough apples for a hungry carriage. Go in any order.'],[66,'I’ll get the engine ready. If you see Chef An, tell him I’m eating properly.']],cinderBook,'Check the stops')
}
function workshopEnd(k){
 const f=coals(),key=coalParts[k-1];
 if(f[key]){brass(3);return msg('Another shift','Three more brass tokens. The crew can always use another pair of hands.',()=>coalRoom(k),'Back')}
 f[key]=1;brass(5);
 const lines=[
  [[68,'There’s a feather trapped in the lamp. See those little lines near the tip?'],[66,'That’s Gran’s mark. Two short strokes for a request stop. She put one by our front gate.']],
  [[69,'I counted forty apples into the basket. When I turned around there were forty-one.'],[66,'Leave the little one in there. He can pay his fare in pips.',{partner:130}]],
  [[70,'Here. A new axle. The crack in the old one was on the inside. Something kept driving that train against the brakes.'],[67,'I took every passenger down the mountain that night. I should’ve gone back for the cylinder.']]
 ][k-1];
 coalScene(k,lines,cinderBook,'Collect • 5 brass')
}

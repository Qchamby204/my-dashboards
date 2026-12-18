'use strict';
function fernBadge(){return '<button id="festivalKey" class="fernBadge" aria-label="Fernwild grove" onclick="fernBook()"><img alt="" src="fern/p8.webp"><span>Grove</span></button>'}
function fernLink(){return '<button class="fieldLink portLink fernLink" onclick="fernBook()"><img alt="" src="fern/p0.webp"><span>Fernwild<small>The House That Walked</small></span><strong>'+fernProgress()+'/10</strong></button>'}
const fernCount=(bits=0)=>[1,2,4,8,16].filter(i=>bits&i).length;
function fernProgress(){
 const f=grove();return +!!f.linn+fernCount(f.jobs)+fernCount((f.clear||0)&15)+Number(!!f.proof)+Number(!!f.ending)
}

const woodChores=['The missing spoon','A seed in the floor','The boat in the rafters'];
const fernClues=['silver spoon','oak seed','toy boat'];
function groveTask(){
 const f=grove();
 const walk=(k,title,line)=>[title,line,(f.clear&&f.visited&(1<<k)?'Ride':'Walk')+' • '+groves[k][1],'toFern('+k+')'];
 if(!f.linn)return walk(0,'An upside-down address','Find Linn at Kettle House. Her little brother swears their house used to be across the river.');
 if(f.route)return ['Above the trees',skyNames[f.route.k]+' • Your last landing is saved. You can also start a different trail below.','Continue trail','openSky()'];
 for(let k=0;k<3;k++)if(!(f.clear&1<<k)){
  if(f.jobs&1<<k)return [skyNames[k],'Follow the two echoes through the treetops. Look for a pink petal along the way.','Climb • '+skyNames[k],'startSky('+k+')'];
  return walk(k+1,woodChores[k],['Guide Marla’s Bumblet through the flower beds.','Help Sorrel wake the sleeping ferns in his glasshouse.','Set Etta’s waterwheel turning at the mill.'][k])
 }
 if(!f.proof)return walk(4,'Three things left behind','Pipkin found three prints in the earth. Match them with the keepsakes in your bag.');
 if(!(f.clear&8))return f.gate?['Cross the river','Follow the old foundations to the end of the storm.','Climb • '+skyNames[3],'startSky(3)']:walk(5,'The fourth footprint','Carry the map to Penn at the Hollow Crown.');
 if(!f.penn)return ['A question of trust','Show Penn you can keep your balance in both versions of the wood.','Challenge Penn','pennTrial()'];
 if(!f.ending)return ['The new address','Linn and Kit are waiting at the kitchen door. Decide who gets a key.','Return to Linn','toFern(0)'];
 if(bookOwn(141))return ['Home again','Revisit the house, try the night trails or test your team against Linn again.','Back to Kettle House','toFern(0)'];
 if((f.petals&15)!==15)return ['The flowering crown','One pink petal grows on each story trail. Bring all four to the Hollow Crown.','Look for petals','skyList()'];
 if(S.crests<4)return ['The last bloom','The petals need Yara’s Grove Crest. Follow the gold star to complete the island story.','Island journal','journal()'];
 return walk(5,'The last bloom','Offer four petals to the tree at the Hollow Crown.')
}
function fernBook(){
 if(!atFern())return;
 const f=grove(),[title,text,lead,cmd]=groveTask();
 const stops=groves.map(([id,name],i)=>'<button class="keyPlace" onclick="toFern('+i+')"><img alt="" src="fern/p'+i+'.webp"><span>'+name+'</span>'+(f.visited&1<<i?ico('check'):'')+'</button>').join('');
 const traces=[0,1,2].map(j=>'<button onclick="'+(f.jobs&1<<j?'startSky('+j+')':'toFern('+(j+1)+')')+'" class="'+(f.clear&1<<j?'found':'')+'"><img alt="" src="fern/p'+(j+1)+'.webp">'+(f.clear&1<<j?'Revisit':f.jobs&1<<j?'Climb':['Apiary','Nursery','Mill'][j])+ico(f.clear&1<<j?'check':f.jobs&1<<j?'leaf':'pin')+'</button>').join('');
 modal('Fernwild','<div class="keyBook fernBook"><article class="seaStory"><header><small>Whispering Wood &nbsp; • &nbsp; '+fernProgress()+' / 10</small><h2>The House That Walked</h2><img alt="" src="fern/p0.webp"></header><div class="stack"><h3>'+title+'</h3><p>'+text+'</p>'+
 btn(lead,cmd,'primary')+(f.linn&&!f.proof?'<div class="research">'+traces+'</div><small>Explore the three trails in any order.</small>':'')+
 (f.jobs||f.medal?btn('Treetop trails • '+fernCount(f.petals)+' / 4 petals','skyList()','sea small'):'')+'</div></article>'+
 '<section class="stack keyTravel"><div class="line"><h3>Grove stops</h3><b>'+ico('sun')+' '+(f.seeds||0)+' sunseeds</b></div><div class="keyPlaces">'+stops+'</div>'+
 (f.clear?'<small>Ride straight to any stop with a check mark.</small>':'')+
 '<div class="grid">'+btn('Trainers • '+fernWins()+'/5','fernTrainers()','small')+btn('Seed shop','fernShop()','small sea')+'</div>'+
 (f.linn?btn('Memory book • '+fernCount(f.clear&7)+'/3','fernAlbum()','small'):'')+
 (f.ending?btn(f.evening?'Wake at sunrise':'Stay until dusk','fernRest(true)','small sea'):'')+'</section></div>',closeUI,true)
}
function toFern(k){
 if(!atFern())return;
 const f=grove(),[id,,x,y]=groves[k];
 if(!f.clear||!(f.visited&1<<k))return go(id);
 S.x=x;S.y=y+2;S.safe=4;save();showMap();whistle();fernRoom(k)
}
function fernTrainers(){
 modal('Woodland trainers','<div class="stack"><p>Beat all five to open the hidden fifth trail. Walk between the groves to meet trainers along the way.</p>'+[14,15,16,17,18].map(n=>{
  const d=fernCoach(n);
  return '<button class="caseLine" onclick="go(\'coach'+n+'\')">'+person(d.actor)+'<span>'+d.title+'<small>'+d.ids.map(id=>names[id]).join(' • ')+'</small></span>'+ico(has('trainer'+n+'-')?'check':'pin')+'</button>'
 }).join('')+'</div>',fernBook)
}
function addSun(n){const f=grove();f.seeds=(f.seeds||0)+n;save();if(n>0)song([392,494,587])}
const fernItems=[
 ['prism',3,'Prism chime','A stronger chime for wild encounters.','chime'],
 ['seed',3,'Wake seed','Bring back a fallen partner.','leaf'],
 ['honey',6,'Honey cake','Rest the party. Gain a Harmony note in your next forest duel with Linn or Penn.','heart'],
 ['compass',8,'Brass compass','Shows how many steps remain on the shortest route through a trail.','map'],
 ['wisp',9,'Firefly jar','A trail of fireflies follows you in the canopy.','sun'],
 ['pink',12,'Petal whistle','Attract a glowing wildling at any of the four habitats. One call.','star']
];
function fernShop(){
 const f=grove();
 festivalPanel('Sunseed shop','<div class="stack"><div class="line"><h3>Marla’s counter</h3><b>'+ico('sun')+' '+(f.seeds||0)+' sunseeds</b></div>'+fernItems.map(([id,cost,n,desc,icon],k)=>{
  const held=k>=2&&f[id];
  return '<button class="caseLine" '+(held||!(f.seeds>=cost)?'disabled':'onclick="buyFern('+k+')"')+'>'+ico(icon)+'<span>'+n+'<small>'+desc+'</small></span><b>'+(held?'Held':cost)+'</b></button>'
 }).join('')+'<small>Earn sunseeds on the trails, from local jobs and by beating woodland trainers.</small></div>',fernBook)
}
function buyFern(k){
 const f=grove(),[id,cost]=fernItems[k];
 if(!(f.seeds>=cost)||k>=2&&f[id])return;
 if(k<2)S.items[id]++;else f[id]=true;
 if(id==='honey')healAll();addSun(-cost);tone(740);fernShop()
}
function fernRest(dusk=false){
 const f=grove();healAll();song([440,523,659,784]);if(dusk)f.evening=!f.evening;
 save();if(dusk){showMap();toast(f.evening?'Fireflies out • Crew rested':'Sunrise • Crew rested');return}
 msg('A pot for the table','<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Your team is fully rested. '+(f.ending===1?'Kit has put fresh socks by the door for the next traveller.':f.ending===2?'A family of Ottle have taken the best seats.':'The spoons rattle in their drawer. For a moment the house seems to breathe.')+'</p>',()=>fernRoom(0),'Back to Linn')
}
const forestPins=[
 [[26,35,'Tea'],[55,29,'Linn'],[83,42,'Hearth']],
 [[31,34,'Hives'],[57,48,'Marla'],[83,37,'Shop']],
 [[17,38,'Ferns'],[54,36,'Sorrel'],[83,31,'Loft']],
 [[20,39,'Falls'],[51,45,'Etta'],[76,32,'Wheel']],
 [[15,38,'Caps'],[51,42,'Pipkin'],[84,37,'Lantern']],
 [[17,38,'Bark'],[51,42,'Gate'],[83,31,'Petals']]
];
groves.forEach((g,i)=>rooms.push([g[1],g[6],forestPins[i]]));
function fernRoom(k){
 if(!atFern())return;
 const f=grove(),[label,man,spots]=rooms[k+18],actor=k===0&&f.ending?83:man;
 f.visited=(f.visited||0)|(1<<k);save();
 const hint=[!f.linn?'A girl in a green cloak is steaming two envelopes over a kettle.':f.penn&&!f.ending?'Kit is here. Talk to Linn about the new address.':'Linn has a table ready. The pot is always hot.',
 'Marla’s bees are circling the meadow. They need a path through every flower.',
 'Sorrel is trying to grow the tree that once stood in Linn’s kitchen.',
 'Etta can hear something knocking inside the waterwheel.',
 'Pipkin can tell a Niblit’s tracks from a falling acorn. She says a whole house passed through here.',
 f.ending?'The last petals belong at the gate. Listen closely for footsteps.':'Penn has marked the old river crossing with a red cross.'][k];
 inside={n:18+k,x:44,y:87};
 modal(label,'<div class="roomGrid fernRoom"><div class="chamber" id="chamber" style="background-image:url('+canopyArt(k)+')" onclick="roomPoint(event)"><button class="hostFig" aria-label="'+castNames[actor]+'" onclick="event.stopPropagation();walkSpot(1)">'+roomFigure(actor)+'</button><img alt="You" id="insideHero" src="walk/1.webp">'+spots.map(([x,y,name],j)=>'<button class="brassPin" style="left:'+x+'%;top:'+y+'%" aria-label="'+name+'" onclick="event.stopPropagation();walkSpot('+j+')">'+(j+1)+'</button>').join('')+'</div><div class="stack roomActs"><p>'+hint+'</p><div class="roomKeys">'+spots.map(([x,y,name],j)=>'<button onclick="walkSpot('+j+')"><i>'+(j+1)+'</i>'+name+'</button>').join('')+'</div>'+
 (k>0&&k<4&&f.jobs&1<<(k-1)?btn('Climb • '+skyNames[k-1],'startSky('+(k-1)+')','primary'):'')+
 btn('Grove journal','fernBook()','small')+btn('Return outside','closeUI()','small sea')+'</div></div>',closeUI,true)
}
function fernSpot(k,j){
 const f=grove(),home=()=>fernRoom(k);
 if(k===0){
  if(!j)return fernRest();
  if(j===2)return fernStory(0,[[75,'There are two heights scratched in that post. Kit’s is higher. He was standing on a dictionary.'],[0,'Did you tell on him?'],[75,'No. I’d hidden the second volume under my socks.']],home,'Back to the fire',home);
  if(!f.linn)return linnIntro();
  if(f.penn&&!f.ending)return familyTable();
  if(f.ending)return modal('Linn’s house','<div class="stack"><p>'+(f.ending===1?'Fresh names fill the visitors’ book. A damp pair of socks hangs from every chair.':'Four nests among the rafters, six by the hearth. An Ottle appears to have paid in shells.')+'</p>'+btn('Rematch with Linn','forestDuel(0)','primary')+btn('Read the memories','fernAlbum()','sea')+btn('Call Kit','fernSiblings()','small')+'</div>',home);
  return fernBook()
 }
 if(k===5){
  if(!j)return fernStory(5,[[20,'The marks at the foot of this tree are older than the ferry. Someone has carved the same small house on both sides.'],[80,'I measured the distance myself. Two banks, two doorsteps. Only one front door.']],home,'Step back',home);
  if(j===2||f.ending)return stagCall();
  if(!f.proof)return msg('Penn’s survey','The map is missing three landmarks. Pipkin in Caplight knows what the marks mean.',fernBook,'Check the grove');
  if(!(f.clear&8))return f.gate?startSky(3):pennIntro();
  if(!f.penn)return pennTrial();
  return toFern(0)
 }
 if(!j)return fernHabitat(k);
 if(k===4)return j===2?fernAlbum():f.proof?fernBook():sortTracks();
 if(j===2){
  if(k===1)return fernShop();
  return fernStory(k,k===2?[[77,'That vine came from a crack in the kitchen floor. You can tell how old it is from the things it’s wrapped around.'],[77,'Marbles. A shoe. Half a maths test.']]:[[78,'There was a little wooden boat caught between the paddles for twelve years. Last Tuesday it started knocking from the inside.']],home,'Step back',home)
 }
 if(!f.linn)return msg('The spare key','Linn at Kettle House has the other half of this map. Meet her before you start work.',()=>toFern(0),'Walk to Kettle House');
 if(f.jobs&1<<(k-1))return beginGlade(k-1);
 const tip=[
  [[76,'Your friend Linn left a silver spoon in my hive. Ask her how it got here. She says she was eight at the time.'],[76,'Take Bumblet through every flower once. I’ll ask the bees to show us what they saw.',{partner:135}]],
  [[77,'This seed is from a tree that grows only on the east bank. I found it under a house on the west bank.'],[77,'Touch a leaf and its neighbours turn over too. Wake them all and we’ll get a look at the roots.']],
  [[78,'This boat has Kit’s name under the paint. He used to send it down the gutter when the rain got bad.'],[78,'Slide the tiles until the river joins up. The wheel will do the rest.']]
 ][k-1];
 fernStory(k,tip,()=>beginGlade(k-1),'Lend a hand',home)
}
function fernHabitat(k){
 const f=grove(),id=[0,135,133,137,139][k],grown=f.ending&&S.crests>=4;
 const choice=(n,glow)=>btn((glow?'Glowing ':'')+names[n],'callFern('+k+','+n+','+glow+')',glow?'primary':'sea');
 modal(groves[k][1],'<div class="stack"><div class="fernHab" style="--wood:url('+canopyArt(k)+')">'+img(id)+(grown?img(id+1):'')+'</div><p>Wait quietly and a wildling will approach.'+(f.pink?' Your petal whistle has one call left.':'')+'</p>'+choice(id,false)+(grown?choice(id+1,false):'')+(f.pink?choice(id,true)+(grown?choice(id+1,true):''):'')+'</div>',()=>fernRoom(k))
}
function callFern(k,id,glow=false){
 const f=grove();if(!atFern()||B||glow&&!f.pink)return;
 closeUI();startBattle('wild',[id],id%2?23:31,groves[k][1]);B.fernView=k;
 if(glow){delete f.pink;opponent().glow=true;showBattle()}
 $('field').style.backgroundImage='url('+canopyArt(k)+')';save()
}

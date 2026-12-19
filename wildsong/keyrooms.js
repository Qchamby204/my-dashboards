'use strict';
const reefTasks=[
 ['divers','The empty scarf','Find Tavi at the dive club. Pass her rescue drill to earn your diving licence.'],
 ['nursery','The wrong way home','Help Miss Pearl guide her hatchlings to the sea at Turtle Banks.'],
 ['spices','Sol’s order','Help Koa fill a secret order at the floating market.'],
 ['shellstage','Caught in the shallows','Free a trapped Flitfin from the net at Shell lookout.'],
 ['beamlamp','Bend the daylight','Repair the prism at the lighthouse to open the underwater gate.'],
 ['bathys','Below the blue','Dive from Glassfin dock. Follow the gold beacon west to the missing submarine.'],
 ['bathys','Bottled thunder','Bring Tavi to the sunken archive in the southwest and face Admiral Venn.'],
 ['bathys','One last breath','Swim northeast to the orrery. Rescue Sol and decide where the bottled memories go.'],
 ['shellstage','The homecoming','Meet Tavi and Sol at Shell lookout. Check the rescue line.'],
 ['bathys','A sky beneath us','Find three lost stars beneath the reef. Earn Neri’s Shell Crest and visit the northern arch to call Astrava.']
];
// Keep the legacy third-lens flag so existing visitors keep their progress.
const research=[['nest','Turtles','nursery',115],['trade','Market','spices',119],['song','Lookout','shellstage',117]];
const keyProgress=()=>{
 const s=reefState();if(!s.permit)return 0;
 return !s.nest?1:!s.trade?2:!s.song?3:!s.lit?4:!s.sub?5:!s.archive?6:!s.choice?7:!s.ending?8:9
};
const freeKey=()=>reefState().permit&&!reefState().lit;
function keyBook(){
 if(!keyCoast())return;
 const s=reefState(),j=keyProgress(),[id,title,hint]=reefTasks[j],d=s.dive,post=j===9,stamps=research.map(([k,t,dest,animal])=>'<button onclick="go(\''+dest+'\')" class="'+(s[k]?'found':'')+'">'+img(animal)+'<span>'+t+'</span>'+(s[k]?ico('check'):'')+'</button>').join('');
 const listings=reefLandmarks.map(([id,label,k])=>'<button class="keyPlace" onclick="go(\''+id+'\')"><img src="'+keyArt(k)+'" alt=""><span>'+label+'</span></button>').join('');
 const destination=post&&bookOwn(123)?'Chart the reef, challenge the current race or try a rematch with Tavi.':hint;
 modal('Coral Key','<div class="keyBook"><div class="seaStory"><header style="--plate:url('+keyArt(post?7:j>=5?5:3,'r')+')"><small>Reef journal &nbsp; • &nbsp; '+j+' / 9</small><h2>The Borrowed Sea</h2></header><div class="stack"><h3>'+title+'</h3><p>'+destination+'</p>'+
 (freeKey()?'<div class="research">'+stamps+'</div><small>Visit the three witnesses in any order.</small>':'')+
 (s.permit&&id==='bathys'?btn(d?.active?'Resume dive':'Dive into the reef','launchDive()','primary'):btn('Walk • '+thingsMap.get(id).label,"go('"+id+"')",'primary'))+
 '<button class="tidePick" onclick="keyRest()">'+ico(['sun','drop','moon'][tideTurn()])+keyWaters[tideTurn()]+'<span>Change tide</span></button></div></div>'+
 '<div class="stack keyTravel"><div class="line"><h3>Island stops</h3><b>'+ (s.pearls||0)+' pearls</b></div><div class="keyPlaces">'+listings+'<button class="keyPlace" onclick="reefStore()">'+img(119)+'<span>Pearl stall</span></button></div>'+
 (s.permit?btn('Dive dock • '+starCount()+'/3 stars','diveDesk()','sea'):'')+
 btn('Reef trainers • '+reefWins()+'/3','reefCoaches()','small')+btn('Island map','coastChart()','small')+'</div></div>',closeUI,true)
}
function keyRest(){
 modal('The changing tide','<div class="stack"><p>The tide changes every 135 steps on Coral Key. Rest until the light changes to discover different wildlings and secrets.</p>'+keyWaters.map((t,i)=>'<button class="caseLine" onclick="setKeyTide('+i+')">'+ico(['sun','drop','moon'][i])+'<span>'+t+'<small>'+['Cupkin in the pools • Open the shell bed','Flitfin riding the spray • Dive with the current','Jellume in the shallows • Trace the stars'][i]+'</small></span>'+(i===tideTurn()?ico('check'):'')+'</button>').join('')+'</div>',keyBook)
}
function setKeyTide(j){
 reefState().phase=(j*135-S.steps%405+405)%405;save();hud();song([330,494,659]);keyBook()
}
function reefCoaches(){
 modal('Reef trainers','<div class="stack"><p>Find three local trainers on the coastal paths. Win every match to earn silver fins and move 25% faster on a dive.</p>'+[14,15,16].map(n=>{
  const d=pearlTrainer(n);return '<button class="caseLine" onclick="go(\'coach'+n+'\')">'+person(d.actor)+'<span>'+d.title+'<small>'+d.ids.map(id=>names[id]).join(' • ')+'</small></span>'+ico(has('trainer'+n+'-')?'check':'pin')+'</button>'
 }).join('')+'</div>',keyBook)
}
function reefStory(n,rows,after=keyBook,label='Continue',leave=closeUI){
 reelStart('Coral Key   /   The Borrowed Sea',keyArt(n,'r'),rows,after,{ok:label,exit:leave})
}
function pearls(n){
 const s=reefState();s.pearls=(s.pearls||0)+n;save();if(n>0)song([440,659,880])
}
function reefStore(){
 const s=reefState(),items=[['prism','Prism crystal','A better chance to befriend wildlings.',3],['brew','Moon nectar','Restore one partner’s health.',2],['tank','Brass cylinder','Permanent • 50% more air per dive.',12],['sight','Star compass','Permanent • Lost stars appear on the chart.',9],['ribbon','Pearl streamers','Permanent • A silver wake when riding the current.',6]];
 festivalPanel('Pearl stall','<div class="stack"><div class="line"><h3>Koa’s treasures</h3><b>'+(s.pearls||0)+' pearls</b></div>'+items.map(([k,t,h,c],j)=>{
  const taken=j>1&&s[k];return '<button class="caseLine" onclick="spendPearls('+j+')" '+(taken||!(s.pearls>=c)?'disabled':'')+'>'+ico(['chime','vial','drop','star','wind'][j])+'<span>'+t+'<small>'+h+'</small></span><b>'+(taken?'Owned':c)+'</b></button>'
 }).join('')+'<small>Swim over pearls on the reef or help the locals on shore. Pearls return on each new dive.</small></div>',keyBook)
}
function spendPearls(j){
 const s=reefState(),k=['prism','brew','tank','sight','ribbon'][j],price=[3,2,12,9,6][j];
 if(!(s.pearls>=price)||j>1&&s[k])return;
 if(j>1)s[k]=true;else S.items[k]++;
 pearls(-price);song([494,587]);reefStore()
}
function keyRoomMessage(k,title,text){msg(title,text,()=>visitKeyRoom(k),'Back')}
rooms.push(
 ['Glassfin dive club',57,[[16,37,'Gear'],[55,22,'Tavi'],[84,30,'Charts']]],
 ['Turtle nursery',59,[[16,42,'Nest'],[49,37,'Beach'],[83,41,'Miss Pearl']]],
 ['Floating market',60,[[15,40,'Fruit'],[51,36,'Harbour'],[84,40,'Pearl stall']]],
 ['Shell lookout',61,[[19,31,'Bench'],[50,29,'Rescue line'],[80,31,'Odette']]],
 ['Prism light',63,[[16,39,'Logbook'],[50,21,'Lens'],[85,38,'Lookout']]]
);
function visitKeyRoom(k){
 if(!keyCoast()||!rooms[7+k])return;
 const s=reefState(),[title,n,spots]=rooms[7+k],who=s.ending&&((s.ending===1&&k===0)||(s.ending===2&&k===3))?58:n;
 inside={n:k+7,x:46,y:88};
 const tips=[s.permit?'Inspect the gear to dive or visit Tavi for a rematch.':'Tavi keeps glancing at the door. Speak to her to begin the rescue drill.',s.nest?'The hatchlings have found the sea. A small one still follows you.':'The newest hatchlings are heading inland. Guide them from the nest.',s.trade?'Koa has a fresh order every time you visit.':'The fruit on the left belongs to a customer who never came to collect it.',s.choice?'Everyone’s waiting by the rescue line.':s.song?'Odette has a practice net ready if you want to try again.':'A Flitfin is tangled in the shallows. Take the rescue line.',s.lit?'A bright path runs all the way out to the sunken gate.':'Three coloured lenses are missing from the main lamp.'];
 const call=s.ending&&who===58?'talkSol()':'walkSpot('+[1,2,0,2,0][k]+')';
 modal(title,'<div class="roomGrid"><div id="chamber" class="chamber" style="background-image:url('+keyArt(k,'r')+')" onclick="roomPoint(event)"><button class="hostFig" aria-label="'+castNames[who]+'" onclick="event.stopPropagation();'+call+'">'+roomFigure(who)+'</button><img alt="You" id="insideHero" src="walk/1.webp">'+spots.map(([x,y,label],j)=>'<button class="brassPin" aria-label="'+label+'" style="left:'+x+'%;top:'+y+'%" onclick="event.stopPropagation();walkSpot('+j+')">'+(j+1)+'</button>').join('')+
 '</div><section class="stack roomActs"><p>'+tips[k]+'</p><div class="roomKeys">'+spots.map(([x,y,label],j)=>'<button onclick="walkSpot('+j+')"><i>'+(j+1)+'</i>'+label+'</button>').join('')+'</div>'+btn(who===58?'Talk to Sol':'Dive journal',who===58?'talkSol()':'keyBook()','small')+btn('Return outside','closeUI()','sea small')+'</section></div>',closeUI,true)
}
function keySpot(k,j){
 const s=reefState();
 if(k===0){
  if(!j)return diveDesk();
  if(j===2)return keyBook();
  if(s.permit)return reefStory(0,[[57,s.ending?'Race you to the arch? Or we could stay dry and try another match. I brought the whole crew this time.':'I’m training too. Give me a chance to show you what I’ve been working on.']],()=>keyDuel('tavi'),'Rematch');
  return reefStory(0,[[57,'Sorry. I thought you were my brother. He always knocks twice and then comes in before I can say anything.'],
   ['The scarf','A yellow scarf lies across two chairs. The ends have been stitched together with fishing line.'],
   [57,'Sol was mapping the reef when the tide turned. His chart case washed up empty. This morning I bought his last dive in a jar. Three coins.'],
   [17,'Three? Tavi, I told Koa to take those jars off his stall.'],
   [57,'I need someone who can stay calm when the current changes. My last partner tried to punch a wave.'],
   [64,'When the tide rises, water moves hit harder. On the ebb, the wind takes over. Watch the tide before you choose.']
  ],()=>keyDuel('tavi'),'Rescue drill')
 }
 if(k===1&&j===1)return surfWild(115,1);
 if(k===2&&j===2)return reefStore();
 if(k===2&&j===1)return tidePools();
 if(k===3&&j===0)return s.ending?reefFinal(true):keyRoomMessage(3,'Two seats','Sol painted two names on the bench. Tavi gets the left side. Her diving helmet gets the right.');
 if(k===4&&!j)return reefStory(4,[['Light keeper’s notes','Glassfin passed the light at 06:14. All clear. At 06:15, a second Glassfin appeared in the spray. Same dent. Same yellow scarf.'],[63,'I put my head under the water. I heard somebody knocking on glass. Twice.']],()=>visitKeyRoom(4),'Put it back');
 if(k===4&&j===2)return keyRest();
 if(k===1&&j===2)return reefStory(1,[[59,'Little ones steer by the brightest horizon. Sol hung his yellow scarf on the rail so they’d follow it out.'],[59,'These days the water’s bright on the wrong side of the beach. Turn the painted currents to send the turtles home.']],()=>visitKeyRoom(1),'Back');
 if(k===3&&j===2)return reefStory(3,[[61,'Sol kept a little knife here for cutting drift nets. A Flitfin can snag its wings on a single thread.'],[61,'I’ll hold this end of the line. Work your way along the knots. If you get tangled, I can pull you back.']],()=>visitKeyRoom(3),'Back');
 if(!s.permit)return msg('A yellow scarf','A diver at the Glassfin club is looking for a partner. Meet Tavi to begin The Borrowed Sea.',()=>go('divers'),'Go to the dive club');
 if(k===1)return s.nest?surfWild(115,1):startHatch();
 if(k===2)return marketGame();
 if(k===3)return s.choice?reefFinal(!!s.ending):startRescueLine();
 if(s.lit)return diveDesk();
 if(!research.every(([k])=>s[k]))return msg('The empty lamp','Collect a green lens from the nursery, a gold one from Koa and a rose one at Shell lookout.',keyBook,'Find the lenses');
 startPrism()
}
function finishLens(k){
 const s=reefState(),key=research[k][0];
 if(s[key]){pearls(1);return keyRoomMessage(k+1,'Local help','One pearl for helping out again.')}
 s[key]=1;pearls(4);
 const rows=[
  [[59,'One, two, three… She’s back! I was counting her shadow. Here, take this green glass. I fished it out of the sand.',{partner:115}],[57,'Look at that scratch in the corner. Sol puts a little compass on everything he makes. Even toast.']],
  [[60,'That was Sol’s order. Two mangoes, always. One for him and one he claimed was for his sister.'],[57,'I’m allergic to mangoes.'],[60,'Rascal. He left you the gold lens, anyway. And he paid in advance for a boat ride home. Two passengers.']],
  [[61,'Look what was caught in the net with him. Sol’s rose lens! Hold it up to the sun.',{partner:117}],['Through the glass','A yellow submarine rolls onto its side. Sol leans close enough to fog the glass.'],[58,'Tav? If that’s you, the ship’s stuck under the west arch. Don’t come alone.'],[64,'Still telling me what to do. That’s him. That’s my brother.']]
 ][k];
 reefStory(k+1,rows,keyBook,'Keep lens • 4 pearls')
}
function tidePools(){
 const t=tideTurn(),id=[119,117,121][t];
 modal('Tide pools','<div class="stack"><div class="poolAnimal">'+img(id)+'</div><h3>'+keyWaters[t]+' • '+names[id]+'</h3><p>'+['The reef has drained into a scattering of mirrors. A blue teacup scuttles sideways.','A shoal catches the breeze in its fins. Each one flies a little farther than the last.','Small lamps blink in the shallows. When you shade one with your hand, the others scoot closer.'][t]+'</p>'+btn('Meet '+names[id],'surfWild('+id+',5)','primary')+btn('Wait for another tide','keyRest()','small')+'</div>')
}


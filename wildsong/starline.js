'use strict';
castNames.push('Arin','Jo','Tam','Lin','Rue','Otis','Vesper','Elian','Milo','Bay','Cleo','Auntie Su','Tobin','Fen','Sonata','Hal');
art.train='M5 16V6q0-3 7-3t7 3v10q0 2-2 2H7q-2 0-2-2zM5 11h14M12 4v7m-4 4h.1m7.9 0h.1M8 18l-3 4m11-4 3 4M6 21h12';
art.post='M3 5h18v14H3z M3 6l9 7 9-7';
const railMode=()=>S?.area==='rail',stopArt=i=>'stops/'+(i+1)+'.webp';
const stops=[
 {name:'Honeybell Downs',title:'A letter to the wind',kind:'dial',
 hello:'I keep a list of all the people who write to the wind. This one sent it a sandwich. Can you smell mustard?',
 clue:'The lock on the brass case follows the tracks. Light each piece of rail once. Start at the gold lamp.',
 to:'To the wind, care of the last train',body:'Please blow hard tonight. My brother left his coat in the meadow. He never looks back when he’s driving, so you’ll have to catch him.',
 reply:'Gran wrote this to her brother Elian. She always said the train never left. So why is there a ticket for a trip home tucked inside?',
 aside:'Gran wants to pack another sandwich. I told her the wind might like a different filling this time.',
 duel:'My flock comes home at the sound of the whistle. Well, except for the one eating your boot.',team:[55,58]},
 {name:'Rosewater Pier',title:'The island on the back',kind:'find',want:67,
 hello:'I charted these waters when my eyes were good. A little stowaway has been carrying my missing island around on its back.',
 clue:'Find the little crawler with a ridged fossil shell. Meet it in the wild to copy the pattern on its shell. Your guide remembers past sightings.',
 to:'Jo, my favourite cartographer',body:'Turn the chart over. I drew the emergency siding in the white space. There’s room for one engine out there, if you can stand the drop.',
 reply:'An old driver’s joke. I turned every map in the office over for years. Now look. There’s a pencil line straight off the pier.',
 aside:'I’ve marked the siding on the new charts. In ink. My hands were steady enough for that.',
 duel:'Bet you my last dry sock that I can read your opening move.',team:[64,70,67]},
 {name:'Saffron Cut',title:'Three small blows',kind:'code',
 hello:'I was up to my neck in boiling water when a hammer started knocking under the trestle. I’d know that rhythm in my sleep.',
 clue:'Tam taps the counter. “Two quick taps to call the driver. A long one for the brakes. Finish with one quick tap to let go.”',
 options:['Short · Long · Short · Short','Short · Short · Long · Short','Long · Short · Short · Long'],answer:1,
 to:'Tam, night shift',body:'I took your spare brake shoes. Charge them to me. If you hear the old signal from below the bridge, open the sluice and run.',
 reply:'I did run. All these years I thought I’d left a man under that bridge. He was telling me to get clear of the water.',
 aside:'It’s a good sound, that hammer. I can work nights again.',
 duel:'Pretty bit of quartz you’ve got there. Oh! That’s a chime. Care to put it to use?',team:[76,73,68]},
 {name:'Lotuswater',title:'The floating nursery',kind:'dial',
 hello:'When the sea came over the bank, I put the seedlings on the seats. Seventeen years of cuttings, each in a paper cup.',
 clue:'Follow the glowing rails on the case. Every rail needs one pass. You can visit the same light more than once.',
 to:'Lin, at the nursery',body:'You have a passenger in cup seventeen. Little girl. Yellow boots. Told me very firmly she is a tree and I should take her uphill with the others.',
 reply:'Vesper. We went to school together. All this time she’s been putting flowers on an empty platform. She ought to read this.',
 aside:'Cup seventeen is a whole grove now. Vesper gets a cutting every spring.',
 duel:'Tea needs three minutes to steep. Reckon we can finish a match in three?',team:[83,85,75]},
 {name:'Thunder Prairie',title:'The sky wire',kind:'code',
 hello:'I used to fly messages to the driver by kite. On the last night I got an answer. Somebody else was holding the line.',
 clue:'Rue shows you the kite code. “Blue for sky. Gold for the lightning that follows. Repeat the first colour, then red for home.”',
 options:['Blue · Gold · Red · Blue','Gold · Blue · Gold · Red','Blue · Gold · Blue · Red'],answer:2,
 to:'Rue, end of the wire',body:'Dad says to stay on the hill. He says the train has to look empty when it comes past the tower. Does that mean we have to hide my boots too?',
 reply:'The Collectors were counting heads at every window. The stationmaster had one chance to get those families past them.',
 aside:'Here. Hold the string for a second. Feels like somebody holding your hand, doesn’t it?',
 duel:'I fly above the storm for a living. Trust me, the air’s just as wild up there.',team:[91,89,78,86]},
 {name:'Frostglass Bay',title:'The lantern keeper',kind:'find',want:94,
 hello:'You wouldn’t think a bird could keep a light burning through a blizzard. I suppose it helps to have a face like a lantern.',
 clue:'Look for the round white owl with frosted feathers. Meet it in the wild or check your earlier sightings to trace the ice on the lock.',
 to:'Otis, at the north light',body:'Keep the lamp dark until you see the girl in yellow boots. When she reaches the quay, count eight families. Cross their names off the passenger list.',
 reply:'I counted eight. I crossed them off. The driver stayed to lead the Collectors away. That last stroke of the pen cost him his job.',
 aside:'If I had to do it again, I’d cross out the names twice.',
 duel:'You ever try to knead dough with a seal on the bench? This’ll be a doddle.',team:[97,95,87,92]},
 {name:'Wicklight Junction',title:'A pair of yellow boots',kind:'dial',
 hello:'Arin brought me a letter about a girl hiding in a nursery. I still have the boots. My dad never told me how he got me out.',
 clue:'Follow the rails that vanished from the old timetable. Use every connection exactly once. Tap a lit neighbour to move.',
 to:'Vesper, for your first day as conductor',body:'If anyone asks, I cancelled the train and stayed in the office. You know better. I’m trusting you with my whistle. Blow it when you’re ready to come home.',
 reply:'He left a whistle in the envelope. I’ve got three just like it. None of those have my teeth marks on the end.',
 aside:'Dad used to let me call the stops. I made up one called Pudding. He always slowed down for it.',
 duel:'Hear that high note in the rails? Match its pitch and the whole platform vibrates.',team:[80,100,93,96]},
 {name:'Astral Terminal',title:'A seat by the window',kind:'code',
 hello:'Elian, formerly of the Starline. If the board has sent you about the missing train, I’ll tell you what I told them twelve years ago. It never left.',
 clue:'A child’s timetable is wedged into the lock. “Leave the sky wire. Stop at the ice. Pick up the conductor. Home in time for tea.”',
 options:['Prairie · Bay · Junction · Terminal','Junction · Bay · Prairie · Terminal','Bay · Prairie · Terminal · Junction'],answer:0,
 to:'Dad, by the station clock',body:'When you get home I’ll be up late. I’ve planted my boots in the garden so that when you come back you’ll know where to find me.',
 reply:'I kept that timetable in my cap for twelve years. I thought if I went home the board would follow me. I never asked her what she wanted.',
 aside:'It’s strange. After all those years I still reach down for her hand when we cross the tracks.',
 duel:'There’s a wildling in every constellation. I’ve been waiting for somebody else who can see them.',team:[104,99,102,107]}
];
const stamps=()=>stops.filter((_,i)=>has('posted',i)).length;
const nextStop=()=>stops.findIndex((_,i)=>!has('posted',i)&&i<=S.crests);
function railObjective(){
 return !has('dispatch')?'contact':!has('opened')?'case':!has('posted')?'post':stamps()===8&&!S.flags.lastRun?'contact':'station'
}
function railTask(i=S.i){
 return {contact:has('posted')?'Bring the letters home':'Meet '+castNames[i+32],case:'Open the mail case',post:'Deliver the letter',station:'Choose a destination'}[railObjective()]
}
function railHint(){
 const i=S.i;
 return {contact:has('posted')?'Take the eight stamps to the platform for the last run.':'Find '+castNames[i+32]+' near the old line. Ask about the night of the Great Squall.',case:stops[i].clue,post:'Put the letter in the red postbox. Stay a moment to see who comes to collect it.',station:nextStop()>=0?'Another letter is waiting at '+stops[nextStop()].name+'. You can also challenge '+castNames[i+40]+' here.':stamps()<8?'Earn the next crest on the coast to open another stretch of line.':'All eight letters have reached their homes. Try the platform challenges or find the remaining wildlings.'}[railObjective()]
}
function starMap(){
 if(vaultMode||onVoltridgeRoute()||onSounding()){toast('Return to the coast to catch the train.');return}
 if(!S.flags.mailbag){
 reelStart('The Starline   /   A late delivery',stopArt(0),[
 [32,'Hang on! Is this yours? A little mouse dragged it up the steps. It’s got the same ribbon as you.'],
 ['A canvas mailbag','Eight envelopes lie inside. Each bears a date from twelve years ago. A ninth, still blank, is pinned to the lining.'],
 [32,'The last Starline train was cancelled the night of the Great Squall. At least, that’s what the timetable says. So how did these get postmarked?'],
 [4,'I know that mark. Mum used to bring me tickets with the little star punched out. I kept the stars.'],
 [32,'I’ve got the little maintenance engine going. You take the bag. Look for the brass cases along the tracks. Each one holds a forwarding address.',{notes:[330,494,659,784]}]
 ],()=>{S.flags.mailbag=1;save();starMap()},{ok:'See the line',exit:closeUI});return
 }
 let count=stamps(),next=nextStop(),focus=next<0?S.i:next;
 modal('The Starline',`<div class="stack">
 <div class="ticket" style="background-image:linear-gradient(0deg,#081b36f5,transparent 96%),url(${stopArt(focus)})">
 <div class="railCount">${ico('post')} ${count} / 8 delivered</div>
 <h2>${next>=0?stops[next].name:count===8?S.flags.lastRun?'The homeward train':'The ninth envelope':'Beyond the crossing'}</h2>
 <span>${next>=0?stops[next].title:count===8?'All eight letters found a home.':'Earn the '+areas[S.crests].crest+' Crest for the next stop.'}</span></div>
 ${S.flags.lastRun?expressTicket():''}
 ${count===8&&!S.flags.lastRun?btn(ico('star')+' The last run','lastRun()','primary'):''}
 <div class="line"><h3>All stops</h3>${railMode()?btn('Return to coast','returnCoast()','small sea'):btn('My letters','postBook()','small')}</div>
 <div class="stopGrid">${stops.map((st,i)=>`<button class="stop ${railMode()&&S.i===i?'current':''}" style="background-image:linear-gradient(90deg,#091930e8,#09193019),url(${stopArt(i)})" onclick="travelRail(${i})" ${i>S.crests?'disabled':''}>
 <small>${i>S.crests?ico('crest')+' '+areas[i-1].crest+' Crest':(has('express',i)?ico('star')+' Gold ticket':has('posted',i)?ico('check')+' Delivered':railMode()&&S.i===i?'Here • Journal':'0'+(i+1)+'  /  '+areas[i].n)}</small>
 <b>${st.name}</b>${i<=S.crests?img(starBases(i)[0],'',''):''}</button>`).join('')}</div>
 ${railMode()?btn('My letters','postBook()','small'):''}
 <small>Free travel • Each keeper’s crest opens a new stop.</small></div>`,closeUI,true)
}
function postBook(){
 modal('Letters from the Squall','<div class="stack">'+(stamps()?stops.map((s,i)=>has('posted',i)?'<details class="posted"><summary>'+ico('post')+' '+s.to+'</summary><p>'+s.body+'</p><small>'+castNames[i+32]+' • '+s.reply+'</small></details>':'').join(''):'<p>Meet your first contact along the Starline to start filling this album.</p>')+(S.flags.lastRun?btn('Replay the last run','lastRun(true)','small'):'')+btn('Starline','starMap()','primary')+'</div>',starMap)
}
function railJournal(){
 let i=S.i,s=stops[i];
 modal(s.name,'<div class="stack"><div class="ticket" style="background-image:linear-gradient(0deg,#0a1b32e8,transparent),url('+stopArt(i)+')"><div class="railCount">'+ico('post')+' '+stamps()+' / 8 delivered</div><h2>'+s.title+'</h2></div><h3>'+railTask()+'</h3><p>'+railHint()+'</p>'+btn(ico('star')+' '+railTask(),'go(taskId())','primary')+'<div class="grid">'+btn(ico('train')+' Stops','starMap()','sea small')+btn('Return to coast','returnCoast()','small')+'</div><div class="line"><h3>Along the line</h3>'+btn('Letters','postBook()','small')+'</div><div class="railLinks">'+starBases(i).map(id=>'<button onclick="trackLocal('+id+')">'+img(id,'','')+(S.caught.includes(id)?ico('check'):'')+'</button>').join('')+'</div><small>Choose a wildling to look for it on the trail.</small>'+btn((has('rail')?'Rematch ':'Challenge ')+castNames[40+i],"go('racer')",'small')+btn('Rest at the picnic table',"go('heal')",'small')+'</div>')
}
function trackLocal(id){
 let p=landmarks.find(p=>p.mon===id&&active(p));
 if(p)return go(p.id);
 toast('Roaming again soon. Try the tall grass nearby.')
}
function travelRail(i){
 if(mode!=='map'||vaultMode||i<0||i>S.crests||i>=8)return;
 if(railMode()&&S.i===i)return railJournal();
 if(!railMode())S.platform={i:S.i,x:S.x,y:S.y,passage:isPassage()};
 S.i=i;S.area='rail';S.x=20;S.y=26;S.safe=5;guiding=false;save();showMap();
 song([392,494,587,784,740,784],.046);
 const card=document.createElement('div');card.className='arrival';
 card.innerHTML='<img alt="" src="rail/2.webp"><div><small>STARLINE  /  0'+(i+1)+'</small><h2>'+stops[i].name+'</h2></div>';
 screenEl.append(card);setTimeout(()=>card.remove(),2100)
}
function returnCoast(){
 const p=S.platform;
 delete S.platform;
 if(!p||!Number.isInteger(p.i)||p.i<0||p.i>Math.min(S.crests,7))return travel(S.i);
 S.area=p.passage?'passage':'coast';S.i=p.i;S.x=p.x;S.y=p.y;S.safe=4;guiding=false;showMap();save();song([659,587,494,392]);toast(locationData().n+' • '+taskName())
}
function lastRun(replay=false){
 if(stamps()!==8||S.flags.lastRun&&!replay)return;
 let choice=S.flags.lastRun||1;
 const options=[['Write to Vesper',()=>choice=1],['Write to Elian',()=>choice=2]];
 reelStart('The Starline   /   The ninth envelope',stopArt(7),[
 [32,'Eight postmarks. Lay them together. Do you see it? A train. Eight windows, and somebody’s drawn a face in every one.'],
 [39,'The order was to bring an empty train to the tower. They needed the carriages for the glass. I used them to get people off the shore.'],
 [38,'I was six. All I knew was my dad left for work and forgot to come back.'],
 [39,'I kept waiting for somebody to give me permission.'],
 ['The last letter','There’s room on the blank card for one line. Who needs to hear it?',replay?{}:{choices:options}],
 [0,()=>choice===1?'Dear Vesper, tonight you get to pick where we go. The driver will wait for you.':'Dear Elian, we saved you a seat. Someone else can drive tonight.'],
 [38,()=>choice===1?'Pudding. It’s a stop I made up when I was little. Dad, can you still find it?':'Move over, Dad. You can watch the stars with Arin. I’ll take the engine.',{bg:stopArt(6)}],
 [39,()=>choice===1?'Second turn after the bridge. Best custard in the islands.':'I’ve worked this line for forty years. This is the first time I’ve sat by the window.',{bg:stopArt(6)}],
 [4,()=>S.flags.coda?'I brought the little paper stars. Let’s put one on every seat.':'Mum saved me the little paper stars from every ticket. Will you help me put one on every seat?',{bg:stopArt(0)}],
 ['Honeybell Downs','The first passenger train rolls in twelve years late. Vesper steps down with her father, the little yellow boots tied together over her shoulder. The platform is full.',{bg:stopArt(0),notes:[392,494,587,784,988,1175]}]
 ],()=>{
 if(replay)return postBook();
 S.flags.lastRun=choice;const gift=make(choice===1?106:103,51,true);
 register(gift.id);let room=party().length<6;(room?party():S.reserve).push(gift);save();hud();
 msg('A window seat',img(gift.id,'resultMon glow')+'<p>A glowing '+name(gift)+' joined your '+(room?'party':'reserve')+' at Lv. 51. The platform challengers now have new teams for a Lv. 55 rematch.</p>',starMap,'See the line')
 },{ok:replay?'Letters':'Open your ticket',exit:replay?postBook:starMap})
}

// Rematches are recorded independently of the first round of platform battles.
function expressCount(){return stops.filter((s,i)=>has('express',i)).length}
function expressTicket(){
 const n=expressCount();
 return '<button class="cardTicket" onclick="expressList()"><div class="grow"><b>Gold ticket • '+n+'/8</b><small>'+(n===8?'One last stop':'Win all eight Lv. 55 rematches')+'</small></div><div class="dots">'+stops.map((s,i)=>'<i class="'+(has('express',i)?'collected':'')+'"></i>').join('')+'</div>'+ico('arrow')+'</button>'
}
function expressList(){
 if(!S.flags.lastRun)return;
 modal('Gold ticket','<div class="stack"><p>Each challenger has a new team. Win all eight matches to hear where Vesper takes the train after dark.</p>'+(expressCount()===8?btn('One last stop','expressFinal()','primary'):'')+stops.map((s,i)=>'<button class="row flex left" onclick="expressRide('+i+')"><img src="'+portrait(40+i)+'" width="48" height="52" alt=""><div class="grow">'+castNames[40+i]+'<small>'+s.name+'</small></div>'+(has('express',i)?ico('check'):'Lv. 55')+'</button>').join('')+btn('All stops','starMap()','small')+'</div>',starMap)
}
function expressRide(i){if(!railMode()||S.i!==i)travelRail(i);go('racer')}
function expressFinal(){
 if(expressCount()!==8)return;
 const first=!S.flags.pudding;
 reelStart('The Starline   /   One last stop',stopArt(6),[
 [38,'Tickets, please. Oh, you’ve got all eight punches! Hold yours up to the light.'],
 ['The gold ticket','Through eight little holes, the old rails line up with a path in the field. The train slows down.'],
 [39,'Last stop. Pudding! Mind the step.',{bg:stopArt(0),notes:[330,494,659,587,784]}],
 [32,'Hang on. That’s Gran’s kitchen. I’ve walked past it every day of my life.'],
 [38,'There used to be a light in her window all night. I could see it from the train. I asked Dad what it was and he said, “That’s where the pudding is.”'],
 [39,'I was right, too. Eight bowls of custard. Nine spoons. We’re sharing.'],
 ['By the warm stove','A nose peeks out from under the tablecloth. Somebody else has been waiting for a spoon.']
 ],()=>{
 if(!first)return expressList();
 S.flags.pudding=1;let m=make(S.flags.lastRun===1?103:106,51,true),room=party().length<6;
 register(m.id);(room?party():S.reserve).push(m);save();hud();song([523,659,784,1047]);
 msg('A sweet tooth',img(m.id,'resultMon glow')+'<p>A glowing '+names[m.id]+' joined your '+(room?'party':'reserve')+'. You’ve completed the Starline.</p>',closeUI,'Keep exploring')
 },{ok:first?'Lift the tablecloth':'Back to the line',exit:expressList})
}

const keeperLetters=[
 'Arin’s grandmother rang me. She’d recognised the handwriting on that envelope before he’d even got home. At last I can put a name to the driver.',
 'Jo brought me a map. I’ve been sailing over the emergency siding my whole life. What else have we missed?',
 'Tam came down to the kiln last night. First time since the Squall. We sat on the steps and watched the sun come up.',
 'Lin’s cup seventeen. Every year she asks me to measure that grove. This morning I told her it was finally tall enough to see the train.',
 'Rue’s kite came in through my window this morning. There was a tiny drawing of a train on the tail. Every window was full.',
 'Otis and I took turns keeping that lamp dark. It takes a great deal of courage to be a lighthouse keeper and put out your light.',
 'Vesper came to my rehearsal with a whistle. One shrill little note brought the entire orchestra to its feet.',
 'You found my missing train. I spent years asking how eight empty carriages could leave such deep tracks in the mud. Now I see.'
];
function keeperEncore(i,lv){
 const base=[58,115,73,82,91,94,79,106][i],id=base+(lv>=ev[base+1]?2:lv>=ev[base]?1:0);
 return [...areas[i].team.map(n=>{while(ev[n]&&ev[n]<=lv)n++;return n}),id]
}

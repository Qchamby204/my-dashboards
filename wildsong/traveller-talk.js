'use strict';
// Each pair shares news. A choice belongs to the speaker on this particular
// coast (Tam visits two), so meeting either traveller first tells one story.
const travellerTalk=(()=>{
 // The last line in each branch belongs to the OTHER walker.
 const branch=(label,hero,answer,again,neighbour,mood='open',notes)=>({label,hero,answer,again,neighbour,mood,notes});
 const chat=(title,question,a,b)=>({title,question,replies:[a,b]});
 const streets=[
  [
   // Arin and Cleo, Bellhaven
   chat('Worm post','No stamp, no house number. Where would you deliver a letter marked “For the worm with the nice hat”?',
    branch('The garden','I’d ask the gardener. A worm in a hat must stand out.',
     'There! Under the cabbage. That’s a thimble on its head. Clever little thing.',
     'Our worm wrote back. It’s a strip of paper with a row of holes punched in it.',
     'Arin borrowed my thimble. You’ll never guess who’s wearing it.','laughing'),
    branch('Ask Chirrup','Let’s put it back in the nest and watch where Chirrup takes it.',
     'Straight into the apple basket! Oh. The hat’s a little red stalk.',
     'Chirrup’s delivering the post now. I have to pay in apple slices.',
     'Arin’s new postbird put a letter in my pocket. That tickled.','resolved')),
   chat('A pocket of sea glass','I owe my little brother something green from the sea. Think the sweet counts?',
    branch('Tell the truth','Tell him it came from the bottom of your pocket. That’s a long dive.',
     'I’ll draw the wreck of a biscuit on the wrapper. He loves a treasure map.',
     'He sent a diver into my other pocket. They found two buttons and a crumb.',
     'Cleo asked me to draw a sea monster. On a sweet wrapper. I managed a very small one.','laughing'),
    branch('Keep looking','I’ll look with you. Let’s try where the tide leaves a line of foam.',
     'A green marble! Hold it up. There’s a tiny upside-down lighthouse in there.',
     'My brother likes the marble. He’s keeping the lighthouse in a matchbox.',
     'Cleo showed me the whole town in one green marble. I could almost see my house.','resolved'))
  ],[
   // Jo and Auntie Su, Coral Key
   chat('A second sunrise','There’s a ring on my chart where the bubble burst. What goes in a cartographer’s second sun?',
    branch('A compass','Let’s use the ring for a compass. Can you draw north by feel?',
     'Better. I can feel the wind on the wet paper. There’s north, under your thumb.',
     'I let Bubbler draw three more compass rings. One landed on my glasses.',
     'Jo gave my tray a little compass. It points to the kitchen.','resolved'),
    branch('An island','An island, with room for a lighthouse and a place to get a bun.',
     'Two buns. One for the keeper. I’ll ink the windows in yellow.',
     'The children named our island Butter Bay. It’s on every chart in the school.',
     'I’ve had six orders for buns from Butter Bay. Where on earth is it?','laughing')),
   chat('The tea fleet','Every cup came home. The teapot’s still at sea. How do you call a teapot?',
    branch('Whistle','What about that little noise a kettle makes just before it boils?',
     'Shh. Hear it? There’s a reply under the pier. Oh, it’s a very pleased Bubbler.',
     'Bubbler whistles at teatime now. I set out an extra saucer.',
     'Auntie Su’s tea whistle brought a whole school of Bubblers to my window.','open',[0,2,3]),
    branch('Tap a spoon','Tap the china twice. My crew knows that means tea.',
     'Clink, clink. Look by that mooring! A handle just came up through the foam.',
     'The teapot came home full of sand. It’s growing a lovely little palm.',
     'I put a palm tree on the chart where Su fished out that pot.','resolved',[2,2]))
  ],[
   // Tam and Tobin, Cinder Cay
   chat('The fourth beat','I need one quiet minute to mend this hinge. How do you keep a Cindlet busy?',
    branch('Swap jobs','Let it set the beat. You can follow along for a change.',
     'Pop, pop, pause. Just enough time to turn the hinge. There! And I’ve still got all my fingers.',
     'Cindlet’s conducting the day shift. We finish early and take two lunches.',
     'Tam’s crew takes its orders from a tiny snout now. I saw them all stop for a scratch.','resolved',[0,0,2]),
    branch('Try a lullaby','Tap a bit softer each time. It might fall asleep.',
     'That worked. Small problem. My hammer’s under its chin.',
     'I carved a little wooden hammer for Cindlet to sleep on. It carries it everywhere.',
     'I found a hammer with a pillow and a name tag outside Tam’s workshop.','open',[3,2,1,0])),
   chat('Toast at altitude','My scarf smells like home. If I wash it, there goes Mum’s kitchen. What would you do?',
    branch('Keep a piece','There’s a loose tassel. Save it inside a letter.',
     'I’ll tuck it in the envelope with her recipe. Still says “as much flour as feels right”.',
     'I opened that envelope over breakfast. For a minute I was back at the little blue table.',
     'Tobin’s been asking about a blue glaze. Says it’s the colour of a table back home.','guarded'),
    branch('Make toast','I bet that warm stone by the kiln would crisp a slice nicely.',
     'Two slices. One for you. Mum always cuts them into sails, like this.',
     'The morning shift wants a second batch of those little toast boats.',
     'Tobin brought me breakfast. I ate the mast first.','laughing'))
  ],[
   // Lin and Fen, Fernwild
   chat('The smallest umbrella','The seedling’s dry as a bone and poor Bambug’s getting soaked. What can I give it?',
    branch('A bigger leaf','Let’s prop up that broad leaf so there’s room for both.',
     'Hold that stem. Now let go. Oh, a third little face just poked out.',
     'There are five of them under that leaf now. Sometimes I get an elbow in.',
     'Lin’s shelter has a waiting list. I’m third after two caterpillars.','resolved'),
    branch('A teacup','Tip that cracked cup on its side. The handle can be the door.',
     'In it goes! It’s pulled the seedling in after it. You should see the two of them.',
     'Bambug sweeps its little cup every morning. Today it swept out a whole acorn.',
     'Lin asked me for a doormat the size of a postage stamp.','laughing')),
   chat('Gift wrapped','The vine’s pulling my loaf towards the trees. Is it hungry or is it taking a present to someone?',
    branch('Follow it','Let’s stay a few steps behind and see where it goes.',
     'There’s a whole picnic laid out between the roots. Who taught a vine to set a table?',
     'I’ve been invited back for lunch. A tendril put a napkin in my hand.',
     'Fen’s having a picnic with the vine. I sent over some jam.','open'),
    branch('Offer a heel','Break off the crusty end. That’s my favourite bit.',
     'It’s making a swing out of it! There’s a little green passenger hanging on for dear life.',
     'The crust swing has a queue. I’m baking a longer loaf.',
     'One of my Bambugs came home smelling of toast and asking to go higher.','laughing'))
  ],[
   // Rue and Sonata, Voltridge
   chat('An answer in the clouds','There’s that tug again. Two quick pulls and a long one. What shall we send back?',
    branch('Copy it','Two short pulls, one long. I’ll hold the reel.',
     'It’s copying us too. That’s the longest conversation I’ve had all week.',
     'I tried our signal this morning. Two kites answered from the other hill.',
     'Rue taught me a rhythm. Now the kites keep requesting an encore.','resolved',[0,0,3]),
    branch('Give it slack','Let the line out a little. I think Coilbug wants a lift.',
     'Up it goes! Wait, there’s a second one climbing down. Change of shift.',
     'The kite line’s a little railway now. Coilbug keeps trying to punch my ticket.',
     'Rue’s running a kite railway. I played the departure whistle.','laughing',[0,1,2,3])),
   chat('A string short','The wind knows my tune. Should I leave a gap for it at the concert?',
    branch('Trade a verse','You play the first half. I’ll point to the wires when it’s their turn.',
     'Listen to that low note! My violin’s been looking for a partner.',
     'The wires came in early. We laughed so hard we had to start the piece again.',
     'Sonata let the wind take a solo. You should have seen my kite dance.','resolved',[3,2,0]),
    branch('Play together','Try the high part while the wires are humming.',
     'Can you feel the bridge under your shoes? It’s playing the bass.',
     'I put a chair on the bridge so anyone can sit and feel the tune.',
     'I tried Sonata’s chair. The music went straight through my boots.','open',[1,2,3,2]))
  ],[
   // Otis and Hal, Snowcap
   chat('A long slide','Those tracks end right by my front step. What would a Chillip want with a lighthouse keeper?',
    branch('A good view','Can you see the ice from your lantern room?',
     'You can see the whole bay. Oh, look at those flippers. It’s waving to somebody.',
     'One little wave from the tower and a dozen flippers go up across the bay.',
     'I pointed my telescope at the lighthouse. A Chillip waved right into the lens.','open'),
    branch('A turn downhill','Your path is the longest slope in town. Want to race?',
     'On three. One, two… Did you see that? It’s halfway down already!',
     'I was winning until Chillip turned round to help me up. Let’s keep that between us.',
     'Otis asked me to time the race. I gave him a head start. He needed it.','laughing')),
   chat('A star up close','One ice star has six arms. One’s a little crooked. Shall I name it before it melts?',
    branch('The lantern','Call it the North Lantern. Sailors could use a light that close.',
     'There’s a boat coming in now. See that gold spot in the middle? Its lamp.',
     'The star melted. I still see the North Lantern when that boat comes in.',
     'Hal named a star after a light. I named my spare lamp after Hal.','open'),
    branch('The dancer','The Snow Dancer. That crooked arm is taking a bow.',
     'Try turning the lens. See? It’s spinning on one tiny foot.',
     'I drew the dancer from memory. Every time I count the arms I’ve added one.',
     'Hal’s drawing a dancer on the window. It’s got more arms every time I pass.','laughing'))
  ],[
   // Vesper and Milo, Gloam
   chat('A missing note','Hushlit keeps waiting for me to start again. Which bit of the tune would you leave out this time?',
    branch('The first note','Let’s wait for Hushlit to start. I’ll count us in with my fingers.',
     'One, two… There! It’s never sung first before. I almost missed my part.',
     'Hushlit starts the tune every morning now. It wakes up earlier than I do.',
     'I woke to Hushlit conducting my flock. Vesper was still in slippers.','resolved',[1,3,2,0]),
    branch('The whole tune','Let’s put down the whistle and see what it sings on its own.',
     'That’s the platform call. I used to sing it under my breath when I was little.',
     'I tried the old platform call at work. Everyone on the train knew the words.',
     'Vesper sang a tune from the train. My flock lined up to buy tickets.','guarded',[3,1,2,0])),
   chat('The fog orchestra','All my bells sound alike. I can hear the flock, but how do I pick out the littlest one?',
    branch('Add a chime','A tiny second bell. Listen for the double ring.',
     'There! Two notes right by my boot. The little one was hiding in my shadow.',
     'The littlest one rings both bells to call me now. I think I’m part of the flock.',
     'Every time I ring twice, Milo comes running. I’ve had to change my signal.','laughing',[0,3]),
    branch('Leave a gap','Call them one at a time. Who waits for everyone else to finish?',
     'Wait for it… one last quiet tinkle. That’s my little one.',
     'We take turns on the walk home. Even the littlest gets a solo.',
     'Milo’s flock takes turns now. It’s more orderly than the station.','open',[2,1,0]))
  ],[
   // Tam and Bay, Sunspire
   chat('Two gold horns','Helioryx tilts its head every time I polish this bell. Shall we try something?',
    branch('Tilt the bell','If we turn it a bit, we can fit both horns in the reflection.',
     'There we are. I’ve never seen a wildling stand quite so tall.',
     'There’s a perfect nose print on the brass. I polish around it.',
     'Tam’s leaving a patch on the bell for a golden nose. I lent out my polishing rag for nothing.','open'),
    branch('Bow first','Try a proper bow. I’ll stand beside you.',
     'It bowed back. And there goes my cap. It’s hanging off the left horn.',
     'Helioryx brought my cap back. It’s a very loose fit now.',
     'I saw Tam’s cap sailing past at the top of a pair of horns.','laughing')),
   chat('The sea in a shell','I hear the tide but I can’t quite place the beach. What can you hear behind it?',
    branch('The first ferry','A horn, then the clatter of boots. Bellhaven on the first ferry out.',
     'There’s that terrible squeak as they lift the ramp. I’d know it anywhere.',
     'I sent the shell to the ferry crew. They sent back a tiny tin of oil.',
     'Bay asked me for a quiet hinge. I can guess which ferry needs it.','laughing',[0,3,0]),
    branch('Somebody humming','There’s a voice under the waves. Listen. It’s humming on the way in.',
     'My sister used to do that when we were small. She said it helped the tide find us.',
     'I hummed down the shell and sent it home. My sister sent back the next verse.',
     'Bay taught me a tune for the tide. It sounds lovely on the station bell.','open',[3,2,1,0]))
  ]
 ];
 const key=(i,p)=>i+'-'+p.obj;
 const scene=(i,p)=>streets[i][Number(p.road)];
 function choiceFor(i,p){
  const value=S.travellerTalk?.[key(i,p)];
  if(value===0||value===1)return value
 }
 const memory=(i,p)=>scene(i,p).replies[choiceFor(i,p)];
 function localLine(i){
  const target=names[sideJobs[i][2]],resident=thingsJob().split(',')[0];
  const hint=has('villager')?'Ask '+resident+' about '+target+'.':
   S.caught.includes(sideJobs[i][2])?'Show '+resident+' your guide entry for '+target+'.':
   resident+' is looking for '+target+'.';
  return hint+' Try '+residentAt()+'. '+(stormLocked()?'The nest can wait until the Lark is safe.':
   has('nestSong')?'The whole family is back by the ferry.':
   nestOpen()?'The song nest by the ferry is awake now.':'Visit the song nest by the ferry at '+hourName(nestHours[i]).toLowerCase()+'.')
 }
 function greet(p,other,line){
  const owner=S,island=S.i,board=map,id=p.obj,story=scene(island,p);
  const remembered=memory(island,p),news=memory(island,other);
  const valid=()=>S===owner&&S.i===island&&board===map&&onMainland();
  const pair=[id,0];
  function converse(){
   if(!valid()||!coastFree()||over.innerHTML)return;
   const rows=[];
   let destination;
   const ready=()=>valid()&&reel?.rows===rows;
   const finish=()=>{
    if(!valid()||!coastFree())return;
    if(destination==='forecast')almanac();
    if(destination==='resident')go('villager')
   };
   function directions(){
    const options=[['See you',()=>{}]];
    if(thingsMap.has('villager'))options.push(['Find '+thingsJob().split(',')[0],()=>{destination='resident'}]);
    options.push(['Forecast',()=>{destination='forecast'}]);
    rows.push([id,localLine(island),{partner:sideJobs[island][2],expression:'open',choices:options}])
   }
   function answer(n){
    if(!ready()||memory(island,p))return false;
    const chosen=story.replies[n];
    // Record only the decision, never a map reference, story row or a quest flag.
    if(!S.travellerTalk||typeof S.travellerTalk!=='object'||Array.isArray(S.travellerTalk))S.travellerTalk={};
    S.travellerTalk[key(island,p)]=n;
    save();
    other.met=false;
    const {hero,mood,answer,notes}=chosen;
    rows.push([0,hero,{pair,expression:mood}],
     [id,answer,{...(p.road?{pair}:{partner:sideJobs[island][2]}),expression:mood==='guarded'?'open':mood,
      notes:notes?.map(step=>sealSong[island][step]),
      choices:[['See you',()=>{}],['Local tips',directions]]}])
   }
   if(news)rows.push([id,news.neighbour,{pair,expression:'laughing'}]);
   if(remembered)directions();
   else rows.push([id,story.question,{pair,expression:'open',choices:story.replies.map(({label},n)=>[label,()=>answer(n)])}]);
   reelStart(areas[island].n+'   /   '+story.title,bgLocal(),rows,finish,{exit:()=>{}})
  }
  const hello=remembered?remembered.again+(p.road?' Keep an eye out for '+names[weatherVisitor()]+' in the grass.':''):line;
  talk(castNames[id],id,hello,remembered?(news?'Catch up':'Local tips'):'Chat',converse,closeUI)
 }
 return {greet,memory,choiceFor}
})();

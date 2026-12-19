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
   chat('The apprentice','I need one quiet minute to mend this hinge. How do you keep a Cindlet busy?',
    branch('Swap jobs','Give Cindlet the big hammer. You take the little one.',
     'Pop, pop, pause. Just enough time to turn the hinge. There! And I’ve still got all my fingers.',
     'Cindlet’s running the day shift. We finish early and take two lunches.',
     'Tam’s crew takes its orders from a tiny snout now. I saw them all stop for a scratch.','resolved',[0,0,2]),
    branch('A warm nap','Warm that hammer handle in your hands. See if it curls up.',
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
     'Rue taught me the tug for “home”. Every kite in the valley landed on my roof.','resolved',[0,0,3]),
    branch('Give it slack','Let the line out a little. I think Coilbug wants a lift.',
     'Up it goes! Wait, there’s a second one climbing down. Change of shift.',
     'The kite line’s a little railway now. Coilbug keeps trying to punch my ticket.',
     'Rue’s running a kite railway. I played the departure whistle.','laughing',[0,1,2,3])),
   chat('Half a kite','The tail says “For Rue, with love”. If I untangle it, will you help me find the other half?',
    branch('Fly the tail','Tie it to my kite. Maybe Rue will recognise it from the hill.',
     'Look! The other half’s climbing up to meet it. That’s my grandmother’s tiny crooked stitching!',
     'Rue takes me flying on windy days. I’m getting quite good at landing in the same field.',
     'Sonata can get a kite up on a still day. Ask her how she does it.','resolved'),
    branch('Follow the thread','The loose end’s caught in the grass. I’ll hold the wires apart.',
     'It runs right up to Rue’s porch. The rest is folded into a nest. Look at those tiny copper eggs.',
     'We’ve left the kite where it is. I painted a little sign for the postman to step over it.',
     'Sonata’s sign worked. Our postman brought a parcel of straw marked “For the new arrivals”.','open'))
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
   chat('The last lamp','There’s Hushlit again. See how it stops where the lantern light runs out? What if it’s lost?',
    branch('Carry the lamp','Lift it off the hook. I’ll hold the door.',
     'Oh! Three more coming out of the fog, all holding on to each other. It was waiting for them.',
     'They meet under my lamp every morning. We walk the little ones to the ferry together.',
     'Vesper’s taken on a second flock. The little ones follow her all the way to the pier.','resolved'),
    branch('Shade the flame','Cover the glass for a moment. Let your eyes adjust.',
     'A trail of little lights, right down the platform. I almost walked over them.',
     'I turn the lamp down at dusk now. The last train comes in between two rows of little paws.',
     'Vesper showed me a path through the fog. Even the littlest one made it home dry.','guarded')),
   chat('Lost in the fog','All my bells sound alike. I can hear the flock, but how do I pick out the littlest one?',
    branch('A second bell','A tiny second bell. Listen for the double ring.',
     'There! Two rings right by my boot. The little one was hiding in my shadow.',
     'The littlest one rings both bells to call me now. I think I’m part of the flock.',
     'Every time I ring twice, Milo comes running. I’ve had to change my signal.','laughing'),
    branch('Offer a leaf','Hold out a leaf at ankle height. Who can reach it without bending down?',
     'One little nose peeking out of my sleeve. I thought that arm felt heavier.',
     'I carry a leaf in each pocket now. It’s a much quicker walk home.',
     'Milo’s flock empties his pockets every night. Yesterday they brought me a button.','open'))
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
    branch('Someone laughing','There’s a little laugh just as the waves roll in.',
     'My sister used to do that when we were small. She said it helped the tide find us.',
     'I sent my sister the shell. She mailed back a pair of tiny sand-covered boots.',
     'Bay left a shell in my toolbox. It sounds like two kids splashing in a rock pool.','open',[3,2,1,0]))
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
   nestOpen()?'The wildlife nest by the ferry is awake now.':'Visit the wildlife nest by the ferry at '+hourName(nestHours[i]).toLowerCase()+'.')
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

'use strict';
// Each chapter carries a local testimony, a decision, a field deduction and a keeper's verse.
const books=[
 {friend:16,site:'Bell arch',prop:10,vault:'Tide caves',door:1,art:4,warden:26,foes:[18,12],boss:19,
 first:['You pulled hard enough to knock me off my ladder. Look, the bell cracked right along this stamp.','I’ve drawn a rubbing on your scarf. Find the matching mark under the arch across the meadow. And keep an eye on Mira. She’s been up since the tide turned.'],
 trace:['A tiny ship is stamped inside the bronze. Beneath it, in a child’s uneven hand, someone has scratched a name. Ada.','I made those letters with a nail the day Mum let me steer. Orlo said this bell was cast yesterday. Why is my handwriting on it?'],
 choice:['Give Mira the rubbing','Show Nell the stamp'],answer:['Mira tucks it inside her jacket. “Let me ask Orlo myself.”','Nell rubs a coal-black thumb across the ship. “The metal came from a wreck.”'],
 duel:'I’ve never battled with anybody watching. Stand over there and pretend you can’t see my hands shake.',
 bridge:[17,'A boat has gone aground under the crossing. The bell rope still runs through one of the pulleys. Which sound do we send down the line?',['The festival march','Ada’s three notes','A warning siren'],1,'The pulley rattles at the sound of that whistle. The bridge swings down. I saw a Collector carrying a lamp into the caves.'],
 inside:'A strip of red cloth flutters in a place with no wind. Two brass fittings along the ribs of the old ship still hum.',
 fight:'Orlo signed a contract to leave this wreck untouched. I’m here to see he keeps his word.',
 discovery:['The logbook is open to the last page. Eight passengers left the ship. Nine names were written down. A square of paper is missing where the captain’s name should be.','A brass claw has grown around the ship’s last bottle. The old guardian will only release it to someone who can hold a tune.'],
 finale:['The Collectors bring us new bells and take the old ones away. We never asked what for. See the knot on that bottle? Somebody tied it with one hand.','The Breeze Crest will get you a berth on the Coral Key ferry. Keep that bottle upright. Someone inside is trying to say your name.']},
 {friend:17,site:'Salvage crane',prop:6,vault:'Pearl refinery',door:7,art:4,warden:23,foes:[20,19,16],boss:43,
 first:['Every morning the tide leaves a row of jars on my steps. Yesterday one called me by my childhood nickname.','The last shipment is hanging over the strand. Look for a crane with a broken hook.'],
 trace:['A young Collector is hanging by one boot from the chain. Below him a cargo net creaks, filled with singing glass.','Please don’t tell Sable. I wanted to let one voice out. Then I heard my own.'],
 choice:['Save Kit’s uniform','Cut the cargo loose'],answer:['Kit holds on to his badge. “I owe you. If we ever have to get inside the tower, I know the lift code.”','The jars tumble into the foam. A thousand voices rush home. The water is clear enough to see a second net below.'],
 duel:'A Collector’s badge records every order I ignore. If you win, it’ll look like you forced me to let you past.',
 bridge:[17,'The tide is running inland. The crane operator says to follow the empty jars. Which way did you see them travelling?',['Up the beach','Out to sea','Into the sky'],0,'Exactly. The tide turned as soon as the tower flashed. I can give you one crossing before it turns again.'],
 inside:'Empty bottles float upstream. The names on the labels belong to people who live on three different islands.',
 fight:'I salvaged every bottle in this room. You want one, you beat me in a fair match.',
 discovery:['The bottom of the last jar reads Kiln 3. Inside the glass, a little girl hums the same four bars over and over.','Those arms under the vats are moving. That poor thing has been winding the corks all night.'],
 finale:['I know this tune. Bram used to sing it to his daughter Lio when she sat on the bellows. Why would he give it away?','Take the Shell Crest. My boats will look for the missing scraps of that logbook.']},
 {friend:19,site:'Old kiln',prop:9,vault:'Glassworks',door:1,art:5,warden:10,foes:[23,38,36],boss:39,
 first:['Dad keeps asking if I remember the end of a song. I tell him it ends with a kiss on my nose. That’s all I’ve got.','His first kiln is still warm. If you find his ledger, look for the line with a little sun. That’s my birthday.'],
 trace:['Two dates are stamped on the same page. The tower’s first test happened at sunset. The ship went down at midnight.','Six hours earlier. What exactly was Vale testing before the storm?'],
 choice:['Tell Lio the dates','Take the ledger to Bram'],answer:['“I can read my father’s writing,” says Lio. She carefully folds the corner of the page.','You wrap the ledger in oilcloth. Mira leaves Lio a drawing of two little suns.'],
 duel:'I keep thinking about those six hours. Let me try something with our wildlings. I think the tower makes them stronger when they sing together.',
 bridge:[16,'Bram built a lock that opens at the time of the first test. His ledger has two times. Which do I set?',['Midnight','Dawn','Sunset'],2,'There. The cooling channel has drained. Head into the glassworks before anyone lights the fires.'],
 inside:'The hot air carries a tune from the far side of the furnace. Every note leaves a little hole in the molten glass.',
 fight:'Keep away from the lower kiln. I’ve spent twelve years trying to undo what I made down there.',
 discovery:['The first bottle is the size of a house. Inside it, a red scarf moves in time to the tune.','I gave the tower one memory to pay for the kiln. It took the whole song. Help me get past the guardian.'],
 finale:['Lio is humming again. She told me I’d been singing the last four bars wrong her whole life. She’s right.','This Forge Crest was poured the night the tower went up. Ask Yara what she recorded in the roots that night.']},
 {friend:20,site:'Root well',prop:13,vault:'Heartwood',door:3,art:6,warden:11,foes:[30,2,27],boss:31,
 first:['There are no paper records in Fernwild. We ask the trees. The oldest roots have started telling two different stories.','Look into the well at the edge of the grove. Wait for the water to settle before you read it.'],
 trace:['A pattern appears in the water. Two circles, one inside the other. A high call threads through the outer ring. A much lower answer shakes the well.','My badge is picking up the low part. It used to be a pair of earrings. My sister kept the other one.'],
 choice:['Let Kit tune the badge','Copy both rings for Yara'],answer:['Kit slips the badge under his coat. “I’ll keep listening even if they dismiss me.”','Yara’s map fills with gold lines that point towards Voltridge.'],
 duel:'If she asks, you took the badge. There’s a patrol on the other bank. They need to see us fight.',
 bridge:[20,'The well answers only when you offer both parts of the story. What came after that high call?',['A lower answer','A higher call','Another bell'],0,'The branches knit together above the river. Step lightly. Some of those leaves are older than my village.'],
 inside:'A knot in the wood opens on a forest older than the islands. Living footsteps circle the great trunk.',
 fight:'A memory can make you believe anything if you only see one half. Show me you can hold two thoughts at once.',
 discovery:['In the oldest ring, two immense creatures coax a wall of water back to sleep. A shaft of light severs the thread between them.','The thing that woke the storm was the first tower test. That great mantis has guarded this memory for twelve years.'],
 finale:['Orison is the voice above the waves. We lost the name of the one below. I’m afraid we let the quieter half of the story disappear.','Take the Grove Crest. There’s a mill on Voltridge where the wind blows in two directions at once.']},
 {friend:16,site:'West windmill',prop:2,vault:'Copper engine',door:7,art:5,warden:26,foes:[35,25,46,39],boss:46,
 first:['That mill is spinning backwards. I ought to know. I fell off it twice before I got it working the first time.','Will you go read the gauges? Rook won’t let me near his tools since the incident with the goats.'],
 trace:['Two brass needles point at the lighthouse. A third needle, coloured blue, jumps every few seconds towards the glacier.','Somebody’s pushing a voice back through the pipes. We can save the message or give the village one more night of light.'],
 choice:['Save the recording','Keep the village powered'],answer:['The original signal burns onto copper. The village goes dark. Oda lights the first stair down into the old service tunnel.','The village lights hold and Ivo can run the mountain lift. Ada’s signal fades, but three wax copies survive in the upper workshop.'],
 duel:'I’ve got a way of interrupting the pulses. If you can guard right when I hit the loud note, it should come straight back at me.',
 bridge:[12,'I can spare one needle to set the relay. Which one pointed away from the tower?',['The red one','The blue one','The gold one'],1,'The mill stops dead. A path unfolds between the copper pylons. Tell Nell the goats forgive her.'],
 inside:'Every wire is plucked by a different gust of wind. The lowest string feels like a second pulse under your thumb.',
 fight:'Those mills keep the flood gates closed. If you stop them, you’d better be able to hold the tide yourself.',
 discovery:['A crackle of static resolves into a woman’s laugh. “If this reaches my daughter, tell her the third note goes up.”','The last cable is wrapped around a sleeping coil. We’ll need to wake it before we can take the recording.'],
 finale:['Every voice the Collectors take ends up at Sunspire. That reply came from the opposite direction. It’s been trapped in the ice.','The Spark Crest will keep the recording warm. Go quickly. I think Mira recognised that laugh.']},
 {friend:21,site:'Frozen spring',prop:5,vault:'Mirror glacier',door:1,art:7,warden:13,foes:[29,41,43,37],boss:41,
 first:['A voice trapped in ice plays backwards as the ice melts. I’ve taught myself to speak that way. My grandchildren find it unbearable.','Try your copper recording by the spring. A red thread washed up there last week.'],
 trace:['A woman’s voice speaks a list of names, backwards. Orlo’s is last. The first belongs to a baby named Mira.','I thought I’d forgotten what she sounded like. Could we stay here for one more minute?'],
 choice:['Sit beside Mira','Follow the red thread'],answer:['For once Mira doesn’t race you anywhere. She takes your hand until the last echo fades.','The thread is tied to the missing line from the ship’s log. You keep it safe until Mira is ready.'],
 duel:'Sable sent me here to melt the last recording. I’ll give it to you instead, but I need a witness who can stand up to her.',
 bridge:[21,'A message trapped in ice. You want the words the way the speaker meant them. How will you play it?',['Twice as fast','Over the bells','Backwards'],2,'Ice plates lock together. I’ll keep this side warm until you get back.'],
 inside:'The glacier is hollow. A scarlet flag hangs upside down in the frozen roof.',
 fight:'I promised the family I would protect this memory. I need to know you’re strong enough to carry it out of here.',
 discovery:['“Ada to Bellhaven. Six boats clear. I can lead the wave north. Orlo, take Mira home. I can hear her. Tell her I heard.”','Her last whistle cut a path through the storm. The wolf has kept that path clear ever since.'],
 finale:['Your mother turned the ship, Mira. She chose the only course that gave the village time. There was never a ninth passenger. It was the other singer beneath the boat.','Here’s the Rime Crest. The other singer followed the red pennant all the way to Gloam Isle.']},
 {friend:22,site:'Veil gate',prop:4,vault:'Lantern hollow',door:3,art:6,warden:14,foes:[17,33,47,27],boss:49,
 first:['Do you hear the rests between the notes? I used to teach Mira’s mother the violin. She insisted on playing every rest out loud.','She hung a little brass lantern by the gate. Knock on the handle and count the gaps.'],
 trace:['Light. A pause. Light. A pause. Then a long shadow lifts half the sea into the air.','It’s been answering the empty spaces in Mum’s whistle all this time. Twelve years of waiting for someone to take the next part.'],
 choice:['Give Mira the melody','Play the missing part'],answer:['Mira lifts her chin. The shadow bows. Neither seems quite ready to move.','You follow the low notes into the water. A crescent of light closes around your boots.'],
 duel:'One last rehearsal before the lighthouse. I’m done playing along with Vale’s story. Pick your best team.',
 bridge:[22,'The shadow wants us to join in. When does the second singer enter?',['During the pauses','Before the first note','After the last bell'],0,'The bridge emerges from the mist. You have an audience waiting across the water.'],
 inside:'A thousand abandoned lanterns wink in pairs. One lonely light at the centre of the hollow keeps missing its cue.',
 fight:'It was I who took the ninth name out of the log. I thought forgetting the creature would keep hunters away.',
 discovery:['The name returns in a rush of moonlit water. Umbrelune. Its twin hangs in the tower, turning slowly inside a glass sun.','Let it measure your voice. Afterwards you can call it again at the echo stone.'],
 finale:['Umbrelune gave you the low part. You’ll need Vale’s own crest to reach Orison. He still thinks that letting them sing together will bring the Squall back.','The Veil Crest is yours. And this scrap of paper belongs to Mira. I should have given it back long ago.']},
 {friend:18,site:'Sun gate',prop:4,vault:'Prism vault',door:4,art:8,warden:26,foes:[48,45,35,9],boss:48,
 first:['They took my badge. I kept the tiny spring inside. Nell says we can use it to open the gate long enough for one person.','Go ahead. We’ll find our own way in. Sable’s got a whole file of reasons to stop us.'],
 trace:['The brass labels run from floor to ceiling. At shoulder height there’s a gap the width of the little plate from Bellhaven.','I can hold this gate or I can keep Vale talking. You get to decide who walks in with you.'],
 choice:['Bring Mira','Trust Kit with the gate'],answer:['Mira pulls the old ribbon tight around her wrist. “All the way up, together.”','Kit slips the spring into the mechanism. His hands have finally stopped shaking.'],
 duel:'You’ve seen what a single storm can do. I was on the last rescue boat. Give me a reason to let you risk it again.',
 bridge:[16,'Eight crests open the lantern, but the old maintenance bridge wants a name. Who answered the ninth bell?',['Orison','Umbrelune','Vale'],1,'The brass gears mesh. Keep going. I’ll meet you on the other side of the glass.'],
 inside:'Beyond the door are shelves of bottled summers, goodbyes and first words. A glass sun ticks steadily overhead.',
 fight:'I can’t give you my keys. But if the lock breaks in a battle, I suppose I’ll be busy writing a report.',
 discovery:['Your scarf pin slips into the nick on the brass plate. Behind the mirror a jar begins singing your name. It gets the last syllable wrong in exactly the way you do.','The lion guards the keys to the High Choir. Those four voices can open the mirror.'],
 finale:['I can hear the second voice now. It’s been trying to get a word in for twelve years.','Take my Dawn Crest. The last lock is on the lantern at the lighthouse.']}
];
const hubs=[32,14,52,22,46,13,51,32];
const layouts=[
 [13,52,32,14,51,33],[47,28,53,37,12,56],[22,9,16,47,32,12],[12,47,40,12,55,29],
 [55,15,26,52,12,33],[32,54,44,13,32,54],[30,12,20,47,54,12],[10,54,33,53,11,33]
];
const trailNames=['Kite Hill','Shell Banks','Clinker Pass','Fern Hollow','Turnwind Ridge','Snowdrift','Inkwood','Crown Road'];
const charms=[
 ['Shell pin','Reduce the first hit taken by each incoming ally by 30%.'],
 ['Reed pipe','Begin a battle with one Harmony note.'],
 ['Cinder seal','Deal 20% more damage below half HP.'],
 ['Sap bead','Recover 6% HP on a damaging hit at full Harmony.'],
 ['Brass key','Guard gives a second note even on a quiet turn.'],
 ['Frost glass','Your team cannot be slowed.'],
 ['Ghost silk','A free switch costs only one note.'],
 ['Star brooch','Each victory gives the whole party 15% more XP.']
];
const localNames=['Bell Square','Driftwood Pier','Kiln Row','Mossmarket','Mill Lane','Snowbell Port','Wick End','Sun Terrace'];
function ch(){return books[S.i]}
function has(k,i=S.i){return !!S.flags[k+i]}
function flag(k){S.flags[k+S.i]=1}
function bgLocal(){return 'bg/'+(S.i+1)+'.webp'}
function chapterState(){return S.chapter[S.i]??={}}
function bridgeOpen(){return S.crests>S.i||has('span')||has('deep')}
function stage(){
 if(S.crests>S.i)return 'clear';
 return [...harbourOrders[S.i],'span','deep','gym'].find(k=>!has(k))||'gym'
}
function objective(){
 if(onSounding())return soundGoal()[0];
 if(onVoltridgeRoute())return voltGoal()[0];
 if(S.i===4&&onMainland()&&voltridgeChoice()!==null&&has('guard')&&!routeClear())return 'bridge';
 if(fieldTracking())return fieldTarget();
 if(isPassage())return trailTarget();
 if(S.area==='coast'&&has('span')&&!routeClear())return 'windgate';
 if(railMode())return railObjective();
 if(S.area==='vault'){
 if(has('deep'))return 'exit';
 for(let j of sealOrder())if(!has('seal'+j+'-'))return 'seal'+j;
 if(!has('warden'))return 'warden';
 return 'heart'
 }
 if(S.i===7&&(has('deep')||S.crests===8))return sunspireGoal();
 return {meet:'friend',trace:'site',guard:'guard',span:'bridge',deep:'vault',gym:'gym',clear:'port'}[stage()]
}
function taskId(){return objective()}
function taskName(){
 if(onSounding())return soundGoal()[1];
 if(onVoltridgeRoute())return voltGoal()[1];
 if(S.i===4&&onMainland()&&objective()==='bridge'&&voltridgeChoice()!==null)return darkVoltridge()?'Find the lantern tunnel':'Reach the mountain lift';
 if(fieldTracking())return fieldGoal();
 if(isPassage())return windTask();if(objective()==='windgate')return 'Take the Windways';
 if(railMode())return railTask();
 const key=objective();if(key.startsWith('seal'))return 'Wake '+sealNames[+key.slice(4)];
 return {friend:'Meet '+castNames[ch().friend].split(' ').at(-1),site:'Inspect '+ch().site,guard:locationData().person===4?'Find Mira':S.i===7?'Face Sable':'Meet Kit',bridge:'Open the crossing',vault:'Enter '+ch().vault,warden:'Face '+castNames[ch().warden].split(' ').at(-1),heart:'Find the guardian',exit:'Return to daylight',gym:'Challenge '+locationData().keeper,port:'Visit the ferry',light:S.choir<4?'High Choir '+(S.choir+1)+'/4':'Sing with Orison',stone:'Seek rare wildlings'}[key]
}
function clue(){
 if(onSounding())return soundGoal()[2];
 if(onVoltridgeRoute())return voltGoal()[2];
 if(S.i===4&&onMainland()&&objective()==='bridge'&&voltridgeChoice()!==null)return darkVoltridge()?'Follow the blue lanterns to Oda at the old crossing.':'Ivo is waiting at the lift station beside the crossing.';
 if(fieldTracking())return fieldHint();
 if(isPassage())return windHint();if(objective()==='windgate')return 'Follow the sign across the bridge. A rescue party needs help on '+pathNames[S.i][0]+'.';
 if(railMode())return railHint();
 const all={friend:'Look for the gold star in town. Speak to the islander who called for help.',site:has('meet')?ch().first[1]:['','There’s a boy caught in the rigging at the salvage crane. Follow the strand east.','','Two voices are calling from the root well on the western edge of the grove.','','Melt the recording at the frozen spring east of town. The words will come out backwards.'][S.i]||ch().first[1],guard:'Take the east road to '+wardNames(S.i)[2]+'. Look for '+(locationData().person===4?'Mira':S.i===7?'Sable':'Kit')+' beside '+mainSpire(S.i)+'.',bridge:bridgeClue(),vault:ch().inside,warden:'The seals are awake. A challenger waits beyond the inner arch.',heart:'A powerful wildling guards the last memory. Rest at the spring first if your team is hurt.',exit:'The guardian has released the memory. Take it to the keeper.',gym:locationData().keeper+' has opened the hall in '+wardNames(S.i)[5]+'. Follow the north ridge east to challenge the keeper.',light:'Return to the lighthouse on the western ridge. You can rest between challenges.',stone:'You have restored the song. Complete your guide and seek the eight lost verses.',port:letters[S.i]};
 if(S.i===7&&['exit','gym','light'].includes(objective()))return sunspireClue(objective());
 return all[objective()]||ch().inside
}
const sealNames=['Sol','Rain','Ivy','Luna'];
function sealOrder(){return chapterSeals(S.i)}
function chapterSeals(i){
 return [[0,1],[2,0],[1,2,0],[2,1,3],[0,3,1],[3,1,2,0],[1,3,0,2],[2,0,3,1]][i]
}


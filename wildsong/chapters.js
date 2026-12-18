'use strict';
// Each chapter carries a local testimony, a decision, a field deduction and a keeper's verse.
const books=[
 {friend:16,site:'Bell arch',prop:10,vault:'Tide caves',door:1,art:4,warden:26,foes:[18,12],boss:19,
 first:['That chain should have lifted a whale. Look at the break. Someone filed it halfway through.','I took a rubbing of the stamp. Look under the Bell arch across the meadow. Keep an eye out for red thread.'],
 trace:['A tiny ship is stamped inside the bronze. A strand of red thread leads through the grille to a nest of cold eggs.','I scratched that ship into Mum’s wheel. Orlo said the Lark sank in open water. Why did they build our gate out of her wreck?'],
 choice:['Give Mira the rubbing','Show Nell the stamp'],answer:['Mira tucks it inside her jacket. “Let me ask Orlo myself.”','Nell rubs a coal-black thumb across the ship. “The metal came from a wreck.”'],
 duel:'I’ve never battled with anybody watching. Stand over there and pretend you can’t see my hands shake.',
 bridge:[17,'A boat has gone aground under the crossing. The bell rope still runs through one of the pulleys. Which sound do we send down the line?',['The festival march','Ada’s three notes','A warning siren'],1,'The pulley rattles at the sound of that whistle. The bridge swings down. I saw a Collector carrying a lamp into the caves.'],
 inside:'Follow the trail of red thread through the wreck. Chirrup chicks are hiding among the ribs.',
 fight:'Orlo signed a contract to leave this wreck untouched. I’m here to see he keeps his word.',
 discovery:['The log lists eight crossings. The ninth line has been cut away. Someone has drawn tiny footprints in the margin.','Jewelclaw has wedged itself against the flood door. Get it to back away before the tide rises.'],
 finale:['The flock made it across. Nell found a strip of Ada’s chart in the flood door. She marked a safe route between every pair of islands.','Take the Breeze Crest. The Coral Key ferry can carry you and your team. The tide there has started running uphill.']},
 {friend:17,site:'Salvage crane',prop:6,vault:'Pearl refinery',door:7,art:4,warden:23,foes:[20,19,16],boss:43,
 first:['A shoal washed up on my kitchen steps this morning. My house is three streets from the sea.','Start at the salvage crane. Stay clear of the net.'],
 trace:['Kit hangs by one boot from the salvage crane. His uniform is snagged on a net full of glass floats. A dozen Bubbler are trapped underneath.','I can slip out of this coat or cut the net. Keep the coat and I can still get us through the tower checkpoint.'],
 choice:['Save Kit’s uniform','Cut the cargo loose'],answer:['You haul in Kit and his coat. He unhooks the floats one by one. “The lift code is stitched into my cuff.”','Kit cuts the net. The shoal spills out into open water. A second net glints beneath the first.'],
 duel:'A Collector’s badge records every order I ignore. If you win, it’ll look like you forced me to let you past.',
 bridge:[17,'The tide is running inland. The crane operator says to follow the floats. Which way did you see them travelling?',['Up the beach','Out to sea','Into the sky'],0,'Exactly. The tide turned as soon as the tower flashed. I can give you one crossing before it turns again.'],
 inside:'The refinery is pumping water inland. A diver is trapped under the vats with a single Bubbler.',
 fight:'I salvaged every bottle in this room. You want one, you beat me in a fair match.',
 discovery:['Every glass float is stamped Kiln 3. A flash from Sunspire turns the water inside each one towards the shore.','Inkwave has been turning the pump by hand to keep the diver alive. Give it a chance to rest.'],
 finale:['The tide has turned. See that diver waving? She made it all the way back to her boat.','The Shell Crest is yours. Take one of those floats to Bram at the Cinder Cay glassworks.']},
 {friend:19,site:'Old kiln',prop:9,vault:'Glassworks',door:1,art:5,warden:10,foes:[23,38,36],boss:39,
 first:['Every night the Cindlet used to follow the mail cart home. Three are missing. Dad won’t let me look inside the furnace.','His ledger is in the old kiln. Find the little sun he drew beside the first test.'],
 trace:['Two dates are stamped on the same page. The tower’s first test happened at sunset. The ship went down at midnight.','Six hours earlier. What exactly was Vale testing before the storm?'],
 choice:['Tell Lio the dates','Take the ledger to Bram'],answer:['“I can read my father’s writing,” says Lio. She carefully folds the corner of the page.','You wrap the ledger in oilcloth. Mira leaves Lio a drawing of two little suns.'],
 duel:'These gloves have saved me from more than one hot handle. Let’s test how well you keep your head under pressure.',
 bridge:[16,'Bram built a lock that opens at the time of the first test. His ledger has two times. Which do I set?',['Midnight','Dawn','Sunset'],2,'There. The cooling channel has drained. Head into the glassworks before anyone lights the fires.'],
 inside:'The floor is warm except for three cold patches in the ash. Follow the hoofprints.',
 fight:'Keep away from the lower kiln. I’ve spent twelve years trying to undo what I made down there.',
 discovery:['Bram’s original lens is still running. Inside it a herd turns back from the gate six hours before the first wave breaks.','I thought that lens would give us time to evacuate. Flarefrill can’t see past its own reflection. Help me turn it off.'],
 finale:['The night mail came through. Three warm noses pressed up against the glass before I could even get the door open.','The Forge Crest was poured the night the tower went up. Ask Yara what the roots recorded that night.']},
 {friend:20,site:'Root well',prop:13,vault:'Heartwood',door:3,art:6,warden:11,foes:[30,2,27],boss:31,
 first:['The little ones used to cross from tree to tree. Now every branch bends towards the tower.','Look in the root well. You can read the oldest migration routes there.'],
 trace:['Two rings widen in the water. A flock passes overhead. Beneath it a much larger shadow moves out to sea.','My badge picks up every tracker the tower sends out. It just found one in the roots. My sister wore the other half.'],
 choice:['Let Kit tune the badge','Copy both rings for Yara'],answer:['Kit slips the badge under his coat. “I’ll keep listening even if they dismiss me.”','Yara’s map fills with gold lines that point towards Voltridge.'],
 duel:'If she asks, you took the badge. There’s a patrol on the other bank. They need to see us fight.',
 bridge:[20,'The well answers only when you match the roots to the branches. What came after that high call?',['A lower answer','A higher call','Another bell'],0,'The branches knit together above the river. Step lightly. Some of those leaves are older than my village.'],
 inside:'The stump has split right through the nursery. Look for tiny footprints on the bark.',
 fight:'A memory can make you believe anything if you only see one half. Show me you can hold two thoughts at once.',
 discovery:['Two immense creatures lead the herds through a wall of water. A beam from the tower drives a wedge between them.','The first test split the migration route. The guardian has protected the last unbroken root for twelve years.'],
 finale:['Orison led the flocks above the waves. We lost the name of the one who kept the road open underneath.','Take the Grove Crest. The tower draws power from the mills on Voltridge.']},
 {friend:16,site:'West windmill',prop:2,vault:'Copper engine',door:7,art:5,warden:26,foes:[35,25,46,39],boss:46,
 first:['That mill is spinning backwards. I ought to know. I fell off it twice before I got it working the first time.','Will you go read the gauges? Rook won’t let me near his tools since the incident with the goats.'],
 trace:['Two brass needles point at the lighthouse. A third needle, coloured blue, jumps every few seconds towards the glacier.','An emergency transmission is coming back through the pipes. We can save the message or give the village one more night of light.'],
 choice:['Save the recording','Keep the village powered'],answer:['The original signal burns onto copper. The village goes dark. Oda lights the first stair down into the old service tunnel.','The village lights hold and Ivo can run the mountain lift. Ada’s signal fades, but three wax copies survive in the upper workshop.'],
 duel:'When the pulse hits, Guard. It will send the charge straight back up the line.',
 bridge:[12,'I can spare one needle to set the relay. Which one pointed away from the tower?',['The red one','The blue one','The gold one'],1,'The mill stops dead. A path unfolds between the copper pylons. Tell Nell the goats forgive her.'],
 inside:'Follow the return cable through the engine. A family of Coilbug is caught between two live terminals.',
 fight:'Those mills keep the flood gates closed. If you stop them, you’d better be able to hold the tide yourself.',
 discovery:['Static resolves into a woman’s voice. “Do not start the test. The young are still crossing. This is Captain Ada of the Lark.”','The cable is wrapped around Arcadder. We have to wake it before we can disconnect the relay.'],
 finale:['That warning went out before the storm. The rest of the message is coming from the opposite direction, under the ice.','Take the Spark Crest and head to Snowcap. I think Mira recognised the captain.']},
 {friend:21,site:'Frozen spring',prop:5,vault:'Mirror glacier',door:1,art:7,warden:13,foes:[29,41,43,37],boss:41,
 first:['A voice trapped in ice plays backwards as the ice melts. I’ve taught myself to speak that way. My grandchildren find it unbearable.','Try your copper recording by the spring. A red thread washed up there last week.'],
 trace:['A woman’s voice speaks a list of names, backwards. Orlo’s is last. The first belongs to a baby named Mira.','I thought I’d forgotten what she sounded like. Could we stay here for one more minute?'],
 choice:['Sit beside Mira','Follow the red thread'],answer:['For once Mira doesn’t race you anywhere. She takes your hand until the last echo fades.','The thread is tied to the missing line from the ship’s log. You keep it safe until Mira is ready.'],
 duel:'Sable sent me here to melt the last recording. I’ll give it to you instead, but I need a witness who can stand up to her.',
 bridge:[21,'A message trapped in ice. You want the words the way the speaker meant them. How will you play it?',['Twice as fast','Over the bells','Backwards'],2,'Ice plates lock together. I’ll keep this side warm until you get back.'],
 inside:'A red pennant hangs upside down in the ice. A pair of Chillip circle a frozen air hole.',
 fight:'I promised the family I would protect this memory. I need to know you’re strong enough to carry it out of here.',
 discovery:['“Six boats clear. I can draw the wave north. Orlo, take Mira home. Keep the red channel clear.”','The last lifeboat rode out on the back of something enormous. Rimefang has kept its tracks clear all winter.'],
 finale:['Your mother turned the ship, Mira. Six boats sailed straight through the gap. Look at the horns on that last set of tracks.','Here’s the Rime Crest. Follow those crescent marks to Gloam Isle.']},
 {friend:22,site:'Veil gate',prop:4,vault:'Lantern hollow',door:3,art:6,warden:14,foes:[17,33,47,27],boss:49,
 first:['Every night the tower throws a second moon onto the water. The young Hushlit keep walking straight off the pier.','Ada left a brass lantern at the gate. Count the dark spaces between flashes.'],
 trace:['A lantern blinks. In the dark between flashes a long shadow lifts half the sea into the air.','Those horns. It’s been patrolling Mum’s channel all this time. Who do you want to send out with the lamp?'],
 choice:['Give Mira the lantern','Carry it yourself'],answer:['Mira lifts the lantern. The shadow bows. Neither seems quite ready to move.','You shield the lamp. A crescent of light closes around your boots.'],
 duel:'Last practice before the lighthouse. I’m done covering for Vale. Pick your best team.',
 bridge:[22,'The tower shines straight into the pilot’s eyes. When can she see our lantern?',['During the pauses','Before the first note','After the last bell'],0,'The bridge emerges from the mist. A rescue party is waiting across the water.'],
 inside:'The false moon has scattered the brood. Follow the little tracks between the lanterns.',
 fight:'It was I who took the ninth name out of the log. I thought forgetting the creature would keep hunters away.',
 discovery:['Umbrelune. The missing name rises from the water. High above, its twin Orison braces the last gate with its wings.','Umbrelune carried the lifeboat to shore. Show it you’re strong enough to relieve its twin.'],
 finale:['Orison could fly away today. If it did, the last crossing would close on every wildling still out there.','Take the Veil Crest. Vale has the only key to the storm wall.']},
 {friend:18,site:'Sun gate',prop:4,vault:'Prism vault',door:4,art:8,warden:26,foes:[48,45,35,9],boss:48,
 first:['They took my badge. I kept the tiny spring inside. Nell says we can use it to open the gate long enough for one person.','Go ahead. We’ll find our own way in. Sable’s got a whole file of reasons to stop us.'],
 trace:['The brass labels run from floor to ceiling. At shoulder height there’s a gap the width of the little plate from Bellhaven.','I can hold this gate or I can keep Vale talking. You get to decide who walks in with you.'],
 choice:['Bring Mira','Trust Kit with the gate'],answer:['Mira pulls the old ribbon tight around her wrist. “All the way up, together.”','Kit slips the spring into the mechanism. His hands have finally stopped shaking.'],
 duel:'You’ve seen what a single storm can do. I was on the last rescue boat. Give me a reason to let you risk it again.',
 bridge:[16,'Eight crests open the lantern, but the old maintenance bridge wants a name. Who carried the last lifeboat?',['Orison','Umbrelune','Vale'],1,'The brass gears mesh. Keep going. I’ll meet you on the other side of the glass.'],
 inside:'The tower is pulling air down through the nursery. Aerieon chicks are huddled under a motionless vane.',
 fight:'I can’t give you my keys. But if the lock breaks in a battle, I suppose I’ll be busy writing a report.',
 discovery:['Your scarf pin fits the brass plate. A service hatch swings open. On the other side Orison is holding up the weight of the gate.','Helioryx guards the storm locks. Win the four keys at the lighthouse, then take them to Vale.'],
 finale:['I can see the tracks now. They run both ways. I’ve kept them apart for twelve years.','Take my Dawn Crest. Open the side channels before you release the main gate.']}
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
 if(familyStop())return familyStop()[0];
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
 if(familyStop())return familyTask();
 if(onSounding())return soundGoal()[1];
 if(onVoltridgeRoute())return voltGoal()[1];
 if(S.i===4&&onMainland()&&objective()==='bridge'&&voltridgeChoice()!==null)return darkVoltridge()?'Find the lantern tunnel':'Reach the mountain lift';
 if(fieldTracking())return fieldGoal();
 if(isPassage())return windTask();if(objective()==='windgate')return 'Take the Windways';
 if(railMode())return railTask();
 const key=objective();if(key.startsWith('seal'))return 'Wake '+sealNames[+key.slice(4)];
 return {friend:'Meet '+castNames[ch().friend].split(' ').at(-1),site:'Inspect '+ch().site,guard:locationData().person===4?'Find Mira':S.i===7?'Face Sable':'Meet Kit',bridge:'Open the crossing',vault:'Enter '+ch().vault,warden:'Face '+castNames[ch().warden].split(' ').at(-1),heart:'Find the guardian',exit:'Return to daylight',gym:'Challenge '+locationData().keeper,port:'Visit the ferry',light:S.choir<4?'Crest League '+(S.choir+1)+'/4':'Free Orison',stone:'Seek rare wildlings'}[key]
}
function clue(){
 if(familyStop())return familyClue();
 if(onSounding())return soundGoal()[2];
 if(onVoltridgeRoute())return voltGoal()[2];
 if(S.i===4&&onMainland()&&objective()==='bridge'&&voltridgeChoice()!==null)return darkVoltridge()?'Follow the blue lanterns to Oda at the old crossing.':'Ivo is waiting at the lift station beside the crossing.';
 if(fieldTracking())return fieldHint();
 if(isPassage())return windHint();if(objective()==='windgate')return 'Follow the sign across the bridge. A rescue party needs help on '+pathNames[S.i][0]+'.';
 if(railMode())return railHint();
 const all={friend:'Look for the gold star in town. Speak to the islander who called for help.',site:has('meet')?ch().first[1]:['','There’s a boy caught in the rigging at the salvage crane. Follow the strand east.','','Two sets of tracks meet by the root well on the western edge of the grove.','','Melt the recording at the frozen spring east of town. The words will come out backwards.'][S.i]||ch().first[1],guard:'Take the east road to '+wardNames(S.i)[2]+'. Look for '+(locationData().person===4?'Mira':S.i===7?'Sable':'Kit')+' beside '+mainSpire(S.i)+'.',bridge:bridgeClue(),vault:ch().inside,warden:'The seals are awake. A challenger waits beyond the inner arch.',heart:'A powerful wildling guards the route chart. Rest at the spring first if your team is hurt.',exit:'The guardian has released the chart. Take it to the keeper.',gym:locationData().keeper+' has opened the hall in '+wardNames(S.i)[5]+'. Follow the north ridge east to challenge the keeper.',light:'Return to the lighthouse on the western ridge. You can rest between challenges.',stone:'The crossing is open. Complete your guide and find the eight lost log pages.',port:S.crests<8?'The ferry to '+areas[S.crests].n+' is open. '+letters[S.crests-1]:S.flags.coda?'Return to a vault to guide a family, or visit the lighthouse to change patrols.':'Return to Sunspire to free Orison.'};
 if(S.i===7&&['exit','gym','light'].includes(objective()))return sunspireClue(objective());
 return all[objective()]||ch().inside
}
const sealNames=['Sol','Rain','Ivy','Luna'];
function sealOrder(){return chapterSeals(S.i)}
function chapterSeals(i){
 return [[0,1],[2,0],[1,2,0],[2,1,3],[0,3,1],[3,1,2,0],[1,3,0,2],[2,0,3,1]][i]
}


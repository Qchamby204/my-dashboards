'use strict';
// Each chapter carries a local testimony, a decision, a field deduction and a keeper's challenge.
const books=[
 {friend:16,site:'Bell arch',prop:10,vault:'Tide caves',door:1,art:4,warden:26,foes:[18,12],boss:19,
 first:['That chain didn’t snap. Somebody filed it halfway through and let you do the rest.','There’s a maker’s stamp under the Bell arch, across the meadow. Follow the red thread, then tell me what it says.'],
 trace:['A tiny ship is stamped in the bronze. It’s the Lark’s own mark. Somebody cast this gate out of her bronze.','Orlo told me she sank in open water where no one could reach her. Every birthday, the same story. Why lie about where?'],
 choice:['Give Mira the rubbing','Show Nell the stamp'],answer:['Mira folds it into her jacket. “I’ll ask him myself. When I can do it without shouting.”','Nell rubs a coal-black thumb across the ship. “So somebody found her. And never said.”'],
 duel:'Fight me first. If we’re doing this, I want to know you won’t let go.',
 bridge:[17,'Look at the lines on that skiff. Which one is already free?',['Bow','Centre','Stern'],1,'The boat slips free. A Collector just went into the caves with a lamp. I’d hurry.'],
 inside:'Follow the red thread through the wreck. There are chicks hiding between her ribs.',
 fight:'Orlo signed a paper to leave this wreck alone. I’m here to see he keeps his word. Turn round, please.',
 discovery:['The Lark’s log. Eight crossings in Ada’s neat hand. The ninth line has been cut out with a knife.','Jewelclaw is stuck in the flood door and the tide’s coming in. Move it now. Be angry later.'],
 finale:['The flock’s across. I went to tell Orlo which gate you’d opened, and he had to sit down.','Take the Breeze Crest. The tide at Coral Key has started running uphill. Somebody’s pulling it.']},
 {friend:17,site:'Salvage crane',prop:6,vault:'Pearl refinery',door:7,art:4,warden:23,foes:[20,19,16],boss:43,
 first:['The tide’s running uphill. There’s a shoal on my kitchen steps, and I live three streets from the sea.','Start at the salvage crane. There’s a boy caught in it, and he won’t say whose side he’s on.'],
 trace:['A boy in a Collector’s coat is hanging from the crane by one boot. Under him is a net full of Bubbler.','I’m Kit. I work for them, and I’d like to stop. Save my coat or cut the net. It won’t hold for both.'],
 choice:['Save Kit’s uniform','Cut the cargo loose'],answer:['You haul in Kit, coat and all. “The lift code’s sewn into the cuff,” he says. “They never check the cuff.”','Kit cuts the net himself. The shoal pours out round his boots. “Well,” he says. “I’m fired.”'],
 duel:'My badge writes down every order I ignore. Beat me, and it’ll say I tried.',
 bridge:[17,'The tide is running inland. The crane operator says to follow the floats. Which way did you see them travelling?',['Up the beach','Out to sea','Into the sky'],0,'Right. It turned the moment the tower flashed. I can give you one crossing before it turns again.'],
 inside:'The refinery is pumping the sea inland. There’s a diver trapped under the vats.',
 fight:'I salvaged every bottle in this room, and I was paid not to ask why. Don’t you start.',
 discovery:['Every float carries the same mark. KILN 3. When the tower flashes, they all pull the water at once.','Inkwave has been turning that pump by hand to keep a diver breathing. It won’t stop for me. Make it rest.'],
 finale:['She’s up. She’s breathing. Twelve years I’ve blamed the moon for this tide, and it was a man with a switch.','The Shell Crest is yours. Kiln 3 is on Cinder Cay. Ask Bram who he made those for.']},
 {friend:19,site:'Old kiln',prop:9,vault:'Glassworks',door:1,art:5,warden:10,foes:[23,38,36],boss:39,
 first:['Everyone says the storm broke the gates. Dad gets a stomach ache whenever anyone says it.','His old ledger’s in the kiln. He drew a little sun next to the part he won’t talk about.'],
 trace:['Two times, on one page. The gates shut at sunset. The storm hit at midnight.','That’s six hours. The storm didn’t shut them. Somebody shut them, with her still outside.'],
 choice:['Tell Lio the dates','Take the ledger to Bram'],answer:['Lio reads the page twice. “That’s my dad’s writing,” she says, and carefully folds the corner down.','You wrap the ledger up for Bram. Mira leaves Lio a drawing of two little suns.'],
 duel:'I’ve been sad about a storm my whole life. Now I don’t know what to do with my hands. Fight me.',
 bridge:[16,'Bram built a lock that opens at the time of the first test. His ledger has two times. Which do I set?',['Midnight','Dawn','Sunset'],2,'There. The channel’s drained. Get inside before anyone lights the fires.'],
 inside:'The floor’s warm, except for three cold patches in the ash. Follow the hoofprints.',
 fight:'Not the lower kiln. Please. I’ve kept people out of that room for twelve years.',
 discovery:['Bram’s lens is still running. It shows a herd turning back from a shut gate. The sky behind them is perfectly clear.','I made that glass. Vale said it would save people, and I wanted that to be true. Help me turn it off.'],
 finale:['I’ve told Lio everything. She didn’t shout. I’d have liked it better if she had.','Take the Forge Crest. Vale gave the order, but it was passed on by radio. Yara’s trees remember who answered.']},
 {friend:20,site:'Root well',prop:13,vault:'Heartwood',door:3,art:6,warden:11,foes:[30,2,27],boss:31,
 first:['These trees write everything down. One of them wrote down that night, and somebody’s been at it with a saw.','Look in the root well. Two sets of tracks meet there.'],
 trace:['Two rings spread across the water. A bright one high up. A dark one underneath. Then a beam from the tower cuts between them.','There were two guardians holding that crossing. My sister went looking for the second one. She wore the other half of this badge.'],
 choice:['Let Kit trace the signal','Copy both rings for Yara'],answer:['Kit pins the badge back on. “If she’s listening, I’d like to be here.”','Yara’s map fills up with gold lines. Every one of them points at Voltridge.'],
 duel:'There’s a patrol on the far bank, watching. Make this look good. Not too good.',
 bridge:[20,'The branches need weaving together. Where does the second root go?',['Under','Over','Around'],0,'The branches knit together above the river. Step lightly. Some of those leaves are older than my village.'],
 inside:'The stump has split right through a nursery. Look for tiny footprints on the bark.',
 fight:'People come here wanting half of a memory. Show me you can carry the whole thing.',
 discovery:['Two huge creatures hold back a wall of water. The beam drives them apart, and the road between them falls in.','One went up. One went down. Verdantis guards the last root that still joins them. Show it whose side you’re on.'],
 finale:['The one above is called Orison. The one below had its name cut out of everything. Somebody was ashamed of it.','Take the Grove Crest. The tower feeds on the windmills at Voltridge. Ada’s radio ran off the same wire.']},
 {friend:16,site:'West windmill',prop:2,vault:'Copper engine',door:7,art:5,warden:26,foes:[35,25,46,39],boss:46,
 first:['That mill’s going backwards. I should know. I’ve fallen off it.','Go and read the gauges, would you? Rook won’t have me near his tools since the goats.'],
 trace:['Two needles point at the lighthouse. The third one is blue, and it keeps jumping. There’s a voice stuck in the wire.','A distress call, going round and round for twelve years. I can save it, or keep the village lit. Not both.'],
 choice:['Save the recording','Keep the village powered'],answer:['The call burns onto copper, and the whole hill goes dark. By the old tunnel, somebody lights a lantern and waves.','The village stays lit. The call fades, but Ivo says there are three wax copies at the top of the mountain lift.'],
 duel:'You’ve gone quiet since Fernwild, and you’re a terrible liar. Fight me. Then tell me.',
 bridge:[12,'I can spare one needle to set the relay. Which one pointed away from the tower?',['The red one','The blue one','The gold one'],1,'The mill stops dead. A path unfolds between the copper pylons. Tell Nell the goats forgive her.'],
 inside:'Follow the return cable. A family of Coilbug is caught between two live ends.',
 fight:'Those mills hold the flood gates shut. If you stop them, you’d better be able to hold the tide yourself.',
 discovery:['“Tower, this is Captain Ada of the Lark. Do not start the test. The young are still crossing.” Then a click. Somebody heard her, and hung up.','The cable’s wound round Arcadder. Wake it before we cut the power, or we’ll lose the rest of her.'],
 finale:['Eight minutes. She warned them a full eight minutes before. I’ve checked that clock three times, hoping I was wrong.','Take the Spark Crest. The end of her call isn’t here. It went north and froze.']},
 {friend:21,site:'Frozen spring',prop:5,vault:'Mirror glacier',door:1,art:7,warden:13,foes:[29,41,43,37],boss:41,
 first:['The ice here plays things backwards as it melts. I’ve learned to talk that way. My grandchildren have stopped visiting.','Take your recording to the frozen spring. Then you’ll hear the end of it.'],
 trace:['It’s Ada’s voice, reading out the names in the lifeboat. She gets to the end. She stops. She starts again from the top.','She’s counting us. I’d forgotten what she sounds like when she’s counting. Can we stay for one more minute?'],
 choice:['Sit beside Mira','Follow the red thread'],answer:['For once Mira doesn’t race you anywhere. She holds your hand until the last echo has gone.','The thread is tied to a scrap of the ship’s log. You hand it to Mira. She puts it away without reading it. Not yet.'],
 duel:'Sable sent me up here to melt the last of that recording. I’d like to lose this fight, please. But properly.',
 bridge:[21,'The lifts will hold these floes still. Where do you need them?',['High','Low','Level'],2,'The floes lock together. I’ll keep this side warm until you’re back.'],
 inside:'A red pennant hangs upside down in the ice. Two Chillip are circling a hole and won’t leave it.',
 fight:'I’ve kept this safe for twelve years. What’s in there is going to hurt one of you. I need to know the other will stay.',
 sight:'scenes/scarf.webp',discovery:['“Orlo, you’re one short. There’s a little one in the water, red scarf. Take Mira home. I’m turning round. I’ll draw the wave north.”','So now you know who she went back for. Rimefang has guarded that ice all winter. It wants to be sure of you.'],
 finale:['She turned a whole ship round for one child, and you came home. Nobody told you why, because nobody knew how to say it.','Here’s the Rime Crest. Something with crescent horns carried your boat the rest of the way. Its tracks go to Gloam Isle.']},
 {friend:22,site:'Veil gate',prop:4,vault:'Lantern hollow',door:3,art:6,warden:14,foes:[17,33,47,27],boss:49,
 first:['Every night the tower throws a second moon on the water, and the young ones walk straight off the pier after it.','Ada left a lantern at the Veil gate. Cover it, then uncover it. Something answers.'],
 trace:['The lantern blinks. In the dark between, something as long as the island lifts its head. Its horns are a crescent moon.','That’s what carried us. It’s been out here on its own ever since, still looking for her. Who goes down with the lamp?'],
 choice:['Give Mira the lantern','Carry it yourself'],answer:['Mira holds up the lantern. The huge head comes down to her, slowly, the way you’d greet somebody you used to know.','You shade the lamp. It looks at your scarf for a long time. Then it breathes out, and the fog moves.'],
 duel:'I’ve been trying to be angry with you. You were four. It’s like being angry with a hat. Fight me anyway.',
 bridge:[22,'The tower shines straight into the pilot’s eyes. When can she see our lantern?',['During the pauses','In the glare','At noon'],0,'The bridge comes up out of the mist. There’s a rescue crew waving on the far side.'],
 inside:'The false moon has scattered the brood. Follow the little tracks between the lanterns.',
 fight:'I cut its name out of the log. I said it was to keep the hunters off. Really, we’d left it out there too, and I was ashamed.',
 sight:'scenes/boat.webp',discovery:['The ninth line, said out loud at last. Umbrelune. It held the road open from below while its twin held it from above.','The twin’s still up there under the last gate. Twelve years, on one wing. Show Umbrelune that you can take the weight.'],
 finale:['Orison could fly away tonight. It won’t. That gate would come down on everyone still outside, so it stays, for strangers.','Take the Veil Crest. Vale has the only key, and he means to shut that gate for good.']},
 {friend:18,site:'Sun gate',prop:4,vault:'Prism vault',door:4,art:8,warden:26,foes:[48,45,35,9],boss:48,
 first:['They took my badge, so I kept a spring out of it. Nell says it’ll hold the Sun gate just long enough.','Try the Sun gate first. Sable’s on the east road, with a whole file of reasons to send us home.'],
 trace:['Brass nameplates, floor to ceiling. Every ship they ever lost. At shoulder height there’s a gap, the exact shape of the plate from Bellhaven.','I can come up with you, or I can keep Vale talking while Kit holds the gate. You choose who’s next to you.'],
 choice:['Bring Mira','Trust Kit with the gate'],answer:['Mira ties one end of the old ribbon round her wrist and the other round yours. “All the way up.”','Kit fits the spring. For once his hands aren’t shaking. “Go on,” he says. “I’ve got it.”'],
 duel:'I put the blanket round you when that lifeboat came in. Give me one reason to let you near the water again.',
 bridge:[16,'Eight crests open the lantern, but the old maintenance bridge wants a name. Who carried the last lifeboat?',['Orison','Umbrelune','Vale'],1,'The gears catch. Keep going. I’ll meet you on the other side of the glass.'],
 inside:'The tower is pulling air down through a nursery. Aerieon chicks are huddled under a weather vane that won’t turn.',
 fight:'I can’t give you my keys. But if the lock got broken in a fight, I suppose I’d have to write a report.',
 discovery:['Your scarf pin turns in the brass plate, and a hatch swings open. There’s Orison. The whole gate is resting on one wing.','Helioryx guards the locks. Get past it, win the four keys at the lighthouse, and take them to Vale.'],
 finale:['There are tracks on both sides of that gate. I’ve kept them apart for twelve years, and all they wanted was to get home.','Take my Dawn Crest. Open the side channels first, or the water comes in all at once.']}
];
const hubs=[32,14,52,22,46,13,51,32];
const layouts=[
 [13,52,32,14,51,33],[47,28,53,37,12,56],[22,9,16,47,32,12],[12,47,40,12,55,29],
 [55,15,26,52,12,33],[32,54,44,13,32,54],[30,12,20,47,54,12],[10,54,33,53,11,33]
];
const trailNames=['Kite Hill','Shell Banks','Clinker Pass','Fern Hollow','Turnwind Ridge','Snowdrift','Inkwood','Crown Road'];
const charms=[
 ['Shell pin','Reduce the first hit taken by each incoming ally by 30%.'],
 ['Reed band','Begin each battle with +1 Charge.'],
 ['Cinder seal','Deal 20% more damage below half HP.'],
 ['Sap bead','Recover 6% HP on a damaging hit at full Charge.'],
 ['Brass key','Guard gives +2 Charge even on a normal turn.'],
 ['Frost glass','Your team cannot be slowed.'],
 ['Ghost silk','A free switch costs just 1 Charge.'],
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
 const key=objective();if(key.startsWith('seal'))return 'Light the '+sealNames[+key.slice(4)]+' seal';
 return {friend:S.i===0&&!S.flags.firstWild?'Help at the bell':'Meet '+castNames[ch().friend].split(' ').at(-1),site:'Inspect '+ch().site,guard:locationData().person===4?'Find Mira':S.i===7?'Face Sable':'Meet Kit',bridge:'Open the crossing',vault:'Enter '+ch().vault,warden:'Face '+castNames[ch().warden].split(' ').at(-1),heart:'Find the guardian',exit:'Return to daylight',gym:'Challenge '+locationData().keeper,port:'Visit the ferry',light:S.choir<4?'Crest League '+(S.choir+1)+'/4':'Free Orison',stone:'Seek rare wildlings'}[key]
}
function clue(){
 if(familyStop())return familyClue();
 if(onSounding())return soundGoal()[2];
 if(onVoltridgeRoute())return voltGoal()[2];
 if(S.i===4&&onMainland()&&objective()==='bridge'&&voltridgeChoice()!==null)return darkVoltridge()?'Follow the blue lanterns to Oda at the old crossing.':'Ivo is waiting at the lift station beside the crossing.';
 if(fieldTracking())return fieldHint();
 if(isPassage())return windHint();if(objective()==='windgate')return 'Follow the sign across the bridge. A rescue party needs help on '+pathNames[S.i][0]+'.';
 if(railMode())return railHint();
 const all={friend:'Look for the gold star in town. Speak to the islander who called for help.',site:has('meet')?ch().first[1]:['','There’s a boy caught in the rigging at the salvage crane. Follow the strand east.','','Two sets of tracks meet by the root well on the western edge of the grove.','','Melt the recording at the frozen spring east of town. The words will come out backwards.'][S.i]||ch().first[1],guard:'Take the east road to '+wardNames(S.i)[2]+'. Look for '+(locationData().person===4?'Mira':S.i===7?'Sable':'Kit')+' beside '+mainSpire(S.i)+'.',bridge:bridgeClue(),vault:ch().inside,warden:'All the seals are lit. A challenger waits beyond the inner arch.',heart:'A powerful wildling guards the route chart. Rest at the spring first if your team is hurt.',exit:'The guardian has released the chart. Take it to the keeper.',gym:'Follow the north ridge east to '+wardNames(S.i)[5]+'. '+(has('tune')?'The way to '+locationData().keeper+' is open.':'Reconnect the trail on your chart to open the hall.'),light:'Return to the lighthouse on the western ridge. You can rest between challenges.',stone:'The crossing is open. Complete your guide and find the eight lost log pages.',port:S.crests<8?'The ferry to '+areas[S.crests].n+' is open. '+letters[S.crests-1]:S.flags.coda?'Return to a vault to guide a family, or visit the lighthouse to change patrols.':'Return to Sunspire to free Orison.'};
 if(S.i===7&&['exit','gym','light'].includes(objective()))return sunspireClue(objective());
 return all[objective()]||ch().inside
}
const sealNames=['Sol','Rain','Ivy','Luna'];
function sealOrder(){return chapterSeals(S.i)}
function chapterSeals(i){
 return [[0,1],[2,0],[1,2,0],[2,1,3],[0,3,1],[3,1,2,0],[1,3,0,2],[2,0,3,1]][i]
}


'use strict';
// The Twelfth Bun: six short episodes after the last crossing. Words only.
// tale.js plays them. N is the hero's name when the story began, P the lead
// partner. "OTHER" marks lines drawn with the hero's own face, turned round.
const taleScript=(()=>{
 const bakery='haven/r0.webp',attic='haven/r1.webp',quay=2,storm=1,office=3,wreck=4,snow='bg/6.webp',town='bg/1.webp',night='arena/8.webp',flood='arena/9.webp',dawn='arena/7.webp',nine='scenes/nine.webp';
 const OTHER={other:true};
 const f=k=>!!S.tale.flags[k];
 const N=()=>safeText(S.tale.name),P=()=>name(lead());
 const titles=['Wanted','The old way round','Eleven','Station Nine','Spring tide','All safe'];
 const recaps=[
  ()=>'You came home from Sunspire a hero. This morning nobody in Bellhaven will look at you.',
  ()=>'Somebody with your face robbed Bellhaven in one night, and signed your name for it. They took Kip’s twelfth bun.',
  ()=>'The thief ran through a town that hasn’t existed for twelve years. They say the name you use belongs to them.',
  ()=>'Orlo landed twelve people that night and collected eleven buns. He knew a child was missing. '+(f('told')?'You told Mira.':'You promised him until the spring tide.'),
  ()=>'Nine has been alone at the ninth station since the wreck. The crossing you opened is drowning it, with forty young wildlings inside.',
  ()=>'Everyone is off the station except the one who held the wall. Bellhaven wants to know who to blame.'
 ];

 const e1={
  arrive:()=>[
   ['Bellhaven, a little after six','The bell doesn’t ring. It has rung every morning since you fixed it.'],
   ['Nell','She has her back to you. “You’ve got a nerve, coming in by the front.”'],
   [0,'I’ve been on Sunspire all week.',{expression:'guarded'}],
   ['Nell','“You were here last night. I held the ladder for you. You said the clapper wanted oiling and I passed you the spanner myself.”'],
   ['Nell points up','The bell is hanging there with nothing inside it.',{bg:quay}],
   ['Nell','“Forty blankets from the rest house. Nine cans of lamp oil. My good rope. The rowing boat. And you signed for all of it, in the ledger, in your own writing.”'],
   [0,'Nell. That wasn’t me.',{expression:'guarded'}],
   ['Nell','“I know what you look like. Go and ask them. Sal, Tolliver, Kip. Then come back and tell me again.” She still hasn’t turned round.']
  ],
  sal:()=>[
   [55,'Oh, now you want to talk. You didn’t say two words last night. Just paid for the rope and went.',{expression:'guarded'}],
   [0,'Paid? Nell says it was stolen.'],
   [55,'Paid with these. Look. That’s old Harbour copper. Nobody’s taken these since before the wreck. I thought you were being funny.'],
   [55,'And you went down the pier with half the harbour’s young ones trotting after you. Wildlings, I mean. Not one of them made a sound.']
  ],
  tolliver:()=>[
   [51,'You asked me the way to the bakery. I said, up the hill, same as yesterday. You laughed. I didn’t think it was that good a joke.'],
   [0,'I asked you where Kip’s was?'],
   [51,'Which window was his. I thought, too much sea air. You had your red scarf on and you were soaked to the waist. I told you to get in the warm.'],
   [51,'You said, “I’m going as fast as I can.”',{expression:'guarded'}]
  ],
  kip:()=>[
   [50,'Twelve years I’ve put a bun in that window. The birds leave it alone. The children leave it alone. You know what it’s for.',{bg:bakery}],
   [0,'For whoever’s still outside.',{bg:bakery}],
   [50,'It was gone this morning. There were crumbs on the sill. Somebody sat there in the dark and ate it slowly.',{bg:bakery,expression:'guarded'}],
   [50,'I was so angry I couldn’t see straight. Then I sat down where they’d sat, and I thought, who’d know to look?',{bg:bakery}],
   [()=>P(),()=>P()+' has its nose against the sill. It isn’t growling. It’s doing the thing it does when you’ve been away and come back.',{bg:bakery}]
  ],
  board:{
   title:'What the thief did',ask:'Two of these could not have been you. Tap them.',
   rows:[
    ['Wore a red scarf','You own that scarf. You’re wearing it.'],
    ['Paid Sal in Harbour copper',null],
    ['Had wildlings following in a line','That happens to you most days.'],
    ['Asked Tolliver which window was Kip’s',null],
    ['Signed your name in the ledger','It’s your signature. That’s the trouble.'],
    ['Told Tolliver “as fast as I can”','You’ve probably said that to Tolliver yourself.']],
   done:'The coins went out of use twelve years ago. And you’ve eaten in Kip’s kitchen for months. Somebody has your face, and only half your memory of this town.'
  },
  theory:{
   ask:'A bell clapper, forty blankets, nine cans of oil, a long rope and a rowing boat. What is somebody doing with all that?',
   rows:[['smuggle','Selling it. That’s a good night’s haul.'],['wreck','Getting ready to put the harbour lights out.'],['rescue','Fetching somebody who’s cold, a long way off, in the dark.']],
  },
  sable:()=>[
   [26,'There you are. Stay where you are, please.',{bg:quay,expression:'guarded'}],
   [0,'Commander. You work for the harbour now?',{bg:quay}],
   [26,'Somebody has to. I’ve a signed ledger and three witnesses. You’ll sit in the net store until the board meets.',{bg:quay}],
   [0,'It’ll happen again tonight, and I’ll be locked up when it does.',{bg:quay,expression:'resolved'}],
   [26,'Then I’ll owe you an apology. Come quietly, or show me why I should let you walk.',{bg:quay,expression:'resolved'}]
  ],
  after:()=>[
   [26,'Fine. One night. I’m still writing it down.',{bg:quay,expression:'guarded'}],
   [26,'Here’s your ledger. I’ve looked at a lot of forgeries. When somebody copies a signature they draw it. It comes out slow, with a wobble.',{bg:quay}],
   [26,()=>'This was written fast. By somebody who’s been signing “'+N()+'” since they learned to hold a pencil.',{bg:quay}],
   ['The ledger',()=>'It’s your name. The tail on the last letter goes left. Yours has always gone right.',{bg:quay}],
   [()=>P(),()=>P()+' leans on the page and whines at it.',{bg:quay}]
  ],
  end:['Good place to stop','They’ll be back for something. You’d like to know what.']
 };

 const e2={
  plan:()=>[
   [18,'So there’s two of you. I’ve been awake all night and I’ve decided I’m excited about it.',{bg:town,expression:'laughing'}],
   [16,'I’ve decided I’m sorry. I’d know your spanner grip anywhere, and I handed that ladder to somebody who held it left-handed. I just didn’t want to have been a fool.',{bg:town,expression:'guarded'}],
   [0,'You’re not a fool. What haven’t they got yet?',{bg:town}],
   [16,'If they’re crossing open water? A chart. The only good one’s in Orlo’s office.',{bg:town}],
   [18,'Or food. They only took one bun.',{bg:town}]
  ],
  kip:()=>[
   [50,'Bait? I don’t bake bait. I bake supper.',{bg:bakery}],
   [50,'I’ll put a dozen in the window. If they’re hungry they can have them. If they’re wicked they can still have them. You do what you like after that.',{expression:'open',bg:bakery}]
  ],
  orlo:()=>[
   [5,'A second you. Well. You do hear of these things. Sailors’ stories.',{bg:office,expression:'guarded'}],
   [5,'My advice is to leave the poor soul be. They’ve got their blankets. They’ll move on.',{bg:office}],
   [0,'They’re pretending to be me.',{bg:office}],
   [5,'Yes. Yes, that must be unpleasant.',{bg:office,expression:'guarded'}],
   ['Orlo’s office','He has turned a frame face down on the desk. He puts his hat on top of it while he thinks you’re looking at the chart.',{bg:office}]
  ],
  wait:()=>[
   ['Past midnight','The window glows. Twelve buns steam up the glass. Then there’s a hand on the sill.',{bg:'scenes/window.webp'}],
   ['Somebody',()=>'It’s your hand. Your scarf. Your face, a bit thinner, looking at a bun as if it might be taken away.',{...OTHER,bg:night}],
   [0,'Hello.',{bg:night,expression:'guarded'}],
   ['Somebody','They put one bun in each pocket. They’re very careful about it. Then they run.',{...OTHER,bg:night}]
  ],
  chase:{
   title:'After them',intro:'They’re quick, but they don’t know the town. Watch which way they choose.',
   beats:[
    ['They reach the bottom of the hill. Two ways down.',['The stone stairs, built last spring','The old ropewalk, half fallen in'],1,'The ropewalk. Straight past a perfectly good staircase.','They took the ropewalk. You lose a few yards on the stairs.'],
    ['The market. They swerve without slowing.',['The new arcade, all lit up','An alley with a painted-out sign: TO THE BATHS'],1,'There haven’t been any baths for ten years. They went that way anyway.','They’ve gone down the alley, looking for baths that closed ten years ago.'],
    ['The stream.',['The footbridge everyone uses','Stepping stones, under the ivy'],1,'Across the stones in the dark, without looking down.','You hear them on the stones, under the bridge you’re standing on.'],
    ['The harbour wall.',['The ferry steps','A blank bit of wall where the ferry steps used to be'],1,'They run at a blank wall and stop with both hands flat on it. They’re running through the town as it was.','They’ve run to a blank wall. The steps were moved when you were small. They’re running through the town as it was.'],
    ['They turn. There’s a house behind them that wasn’t there twelve years ago. They don’t know what’s round the side of it.',['Follow them in','Cut through the new yard and get in front'],1,'You step out of the yard in front of them. For once you know the way and they don’t.','You follow them in. They have time to get their breath back.']]
  },
  face:()=>[
   ['Somebody','Close up it’s worse. They’ve got the scar on the chin. Yours is from a gate. You wonder what theirs is from.',{...OTHER,bg:night}],
   ['Somebody','You’ve been following me since the ropewalk. I could hear you puffing.',{...OTHER,expression:'open',bg:night}],
   [0,'Who are you?',{bg:night,expression:'angry'}],
   ['Somebody','That’s good. That’s really good. You go first.',{...OTHER,bg:night}],
   ['Somebody','I’ve read about you. It’s in all the papers. I know who you travel with, so I found some of my own. Let’s see which of us is better at it.',{...OTHER,bg:night}]
  ],
  after:()=>[
   ['Somebody','They’re out of breath and nearly smiling. Then the tide bell goes, somewhere out in the dark, and the smile stops.',{...OTHER,bg:night}],
   ['Somebody','That’s the turn. I have to go. There’s nobody with them.',{...OTHER,bg:night}],
   ['The edge of the wall','They step back off it. There’s a rowing boat underneath. You have time to catch hold of one thing.',{bg:night,choices:[
    ['Catch their hand',()=>{S.tale.flags.hand=1}],['Catch the coat',()=>{S.tale.flags.coat=1}]]}]
  ],
  tag:()=>[
   f('hand')?['Somebody','They look at your hand holding theirs. Nobody has done that for a long time. You can tell by how still they go.',{...OTHER,bg:night}]
    :['Somebody','They slip out of the coat like a fish out of a net. It’s a small coat, let out at every seam, over and over.',{...OTHER,bg:night}],
   f('hand')?['Somebody','“Nine,” they say. “They call me Nine. It’s what it says on the door.” Then they’re gone, and there’s a cloth tag in your palm.',{...OTHER,bg:night}]
    :['Somebody','“Keep it!” they shout, from the water. “You had it first!” There’s a cloth tag sewn in the collar.',{...OTHER,bg:night}],
   ['The tag',()=>'A child’s ferry tag, the kind they stitch in so you don’t get lost. The ink has run. LARK. ONE SMALL PASSENGER. '+N().toUpperCase()+'.',{bg:night}],
   [18,()=>'That’s you, then. That’s your tag.',{bg:night}],
   [0,'I’ve never seen it before.',{bg:night,expression:'guarded'}]
  ],
  end:['Good place to stop','“You had it first,” or a name off a door. Either way, somebody in this town knows more than they’ve said.']
 };

 const e3={
  start:()=>[
   [18,'All right. The Lark’s papers are in the harbour office, Orlo’s asleep upstairs, and I still have a key I was meant to hand in.',{expression:'open',bg:town}],
   [0,'You didn’t hand it in.',{bg:town}],
   [18,'I handed in a key.',{bg:town,expression:'laughing'}],
   ['The harbour office','It smells of tar and cold tea. Under the hat, under the frame, there’s a drawer. Inside it is everything from the night of the wreck.',{bg:office}]
  ],
  evidence:[
   ['list','The landing list','Orlo’s neat hand. Twelve names, twelve ticks. Yours is the last. At the bottom, underlined: ALL SAFE.'],
   ['blankets','Blanket chits','Rest house, the same night. Twelve blankets given out to people who walked in off the last boat.'],
   ['tray','Kip’s tray slip','Twelve baked. “Collected by Capt. Orlo, 2 in the morning: ELEVEN. Says that’s the lot. One left over.”'],
   ['drawing','A child’s drawing','Mira’s, in wax crayon. A boat with a lot of legs. Orlo has a beard and a frown. At the front are two very small people sharing one coat.'],
   ['pinbox','A pin box','Lined in blue. The Lark’s crew pins, one short. A note from Captain Ada: “Gave the spare to the little one we fished out. Not on the list. Doesn’t matter. Ours now.”']
  ],
  questions:[
   ['How many people walked off that boat?','blankets','Twelve cold people, twelve blankets. The list agrees. So far nobody’s lied.'],
   ['But Orlo already knew one of the twelve he’d expected wasn’t there. What gives him away?','tray','He ticked twelve names and then collected eleven buns. He knew before he’d even dried off.'],
   ['Twelve ticks, twelve people, and one of the names is missing. So somebody got off who was never on the list. Who?','pinbox','The little one they fished out. Not on the list. Wearing one of the Lark’s pins.'],
   ['And why did Orlo think that child was on the list?','drawing','Two very small people, one coat. The coat had a tag in it.']],
  truth:()=>[
   ['Your scarf pin','You turn it over. You’ve had it as long as you’ve had anything. There’s a dent in the blue lining exactly the same shape.',{bg:office}],
   [18,()=>'So the one in the coat was '+N()+'. And the coat ended up on…',{bg:office,expression:'guarded'}],
   [0,'On me. They gave it to me. I must have been wet.',{bg:office,expression:'hurt'}],
   [5,'You were blue. You were the coldest thing I ever picked up.',{bg:office,expression:'hurt'}],
   ['The stairs','Orlo is in his nightshirt with a lamp. He looks as if he’s been standing there for some time. Possibly twelve years.',{bg:office}],
   [5,'A wave came over the bow. I had you by the collar. I read the tag, I ticked the name. It came to twelve. I was so glad it came to twelve.',{bg:office}],
   [5,'Then you woke up and asked where the other one was.',{bg:office}],
[0,'The child she turned round for.',{bg:office,expression:'hurt'}],
[5,'Was never you. You were already under my coat. I let you think it, because the other thing was worse.',{bg:office,expression:'hurt'}],
   [0,'And you didn’t go back.',{bg:office,expression:'angry'}],
   [5,'I’d signed it. They’d called in the search. The storm had three days left in it. I told myself no one that small could… and every day it got harder to say, and then it was a year.',{bg:office,expression:'hurt'}],
   [5,()=>'You kept answering to “'+N()+'”. You were happy. I let that be the reason.',{bg:office,expression:'guarded'}],
   ['A bun','It comes back to you the way a smell does. A man with a wet beard, breaking a bun in two. You’d thought he wasn’t hungry. There wasn’t one for you. You weren’t on the list.',{bg:office}]
  ],
  choice:()=>[
   [5,'Mira doesn’t know. She forgave me for the log. I couldn’t ask her to do it twice. Let me tell her myself. Give me until the spring tide.',{bg:office,expression:'guarded'}],
   [5,'I’ve my own tables for that water. Thirty years of them. Take them. You’ll need them wherever that child’s gone.',{bg:office}],
   [18,'It’s your call. It’s sort of the only thing in this room that is yours.',{bg:office,choices:[
    ['Tell Mira tonight',()=>{S.tale.flags.told=1}],['Give him until the spring tide',()=>{S.tale.flags.tables=1}]]}]
  ],
  mira:()=>f('told')?[
   ['The end of the pier','Mira listens to all of it with her feet over the edge. She doesn’t say anything for so long that the lamp gutters.',{bg:night}],
   [4,'I drew that. I drew that picture and he told me it was lovely and put it in a drawer.',{bg:night,expression:'hurt'}],
   [4,'I’m so angry I can’t feel my hands. Thank you for not letting me find out second.',{bg:night,expression:'angry'}],
   [4,'I’m getting the Lark’s old tender out of the shed. When you know where they are, I’m coming.',{bg:night,expression:'resolved'}]
  ]:[
   ['Orlo','He puts the tables in your hands. They’re heavier than you expected. He’s written in every margin.',{bg:office}],
   [5,'Thank you. I’ll tell her. I’ll put it right.',{bg:office,expression:'guarded'}],
   ['The end of the pier','Mira is sitting there when you leave. She waves. You wave back. It’s the first time you’ve ever lied to her with your arm.',{bg:night}],
   [4,'You’re up late. Everything all right?',{bg:night,expression:'open'}],
   [0,'Fine. Go to bed.',{bg:night,expression:'guarded'}]
  ],
  end:['Good place to stop','You go to sign the visitors’ book on the way out, and you stand there with the pen for a while.']
 };

 const e4={
  start:()=>[
   [18,'“It’s what it says on the door.” Eight islands, eight storm stations. I polished the brass on all of them. There isn’t a ninth.',{bg:snow}],
   [0,'You told me once there were nine locks in the tower. And only eight springs.',{bg:snow}],
   [18,'I did say that. I wish I’d listened to me.',{bg:snow,expression:'guarded'}],
   ['Snowcap','If anyone up here remembers a ninth station, they’ll be old, and they’ll be cold.',{bg:snow}]
  ],
  wren:()=>[
   [21,'The ninth! Yes. My brother carried the coal out. A lump of rock with a lamp on it, past the edge of the chart. They shut it the summer before the wreck.',{expression:'open',bg:snow}],
   [21,'Funny thing, though. The lamp still comes on some winters. We always said it was the automatic.',{bg:snow}],
   [0,'Was there an automatic?',{bg:snow}],
   [21,'Do you know, I never thought to ask.',{bg:snow,expression:'guarded'}]
  ],
  neve:()=>[
   [13,'I have the bearing. I also have a complaint. Since you opened the last crossing the sea stands higher out there. A hand’s breadth every week.',{bg:snow,expression:'guarded'}],
   [13,'It’s good water. It’s the right water. It had to go somewhere. I don’t suppose anyone looked to see what was in the way.',{bg:snow}],
   [0,'I didn’t look.',{bg:snow,expression:'guarded'}],
   [13,'No. Well. Look now. The spring tide’s in two days.',{bg:snow,expression:'resolved'}]
  ],
  room:()=>[
   ['Station Nine','You row in through a window. The ground floor belongs to the fish now. Up the stairs there’s a room with a stove, a very large sleeping shape, and pencil marks up the door frame.',{bg:nine}],
   ['The door frame',()=>'Someone has measured how tall they were, every winter. Beside the first mark it says '+N()+'. Beside the third, the name is crossed out.',{bg:nine}],
   ['Station Nine','You put your hand on the lowest mark. It comes to about your knee.',{bg:nine}]
  ],
  nights:{
   title:'The first winter',intro:'You are four, or nearly five. There’s a lamp here. If a ship comes, it has to be lit. If you light it, something has to burn.',
   things:[['chair','The keeper’s chair','It burns blue. It was too tall for you anyway.'],['book','The storybook','You read it once more by its own light. You keep the last page, and then you don’t.'],['door','The cupboard door','Good wood. It takes all night. Now you can see there’s nothing in the cupboard.'],['boat','The toy boat','It was in your pocket when the wave came. It floats on the fire for a moment, as if it’s trying.'],['blanket','The blanket','It smokes. You sit very close to it, to get the use of it both ways.']],
   dark:'You keep the lamp dark. The big one rolls over and you climb in behind its flipper. It smells of fish. It’s warm.',
   nights:[
    ['Night 1','The sea put you here and so did the big one, with its nose. Tonight there’s nothing out there at all.','You watch until morning anyway.','Nothing comes.'],
    ['Night 6','There’s a light, a long way off. It’s moving.','It turns towards you! Then it flashes. Long, short, long. You’ll learn what that means later. It means “Thank you, station.”','It goes by. It never knew there was anything to look at.'],
    ['Night 15','Snow. The big one has brought you a fish and is waiting to see if you’ll eat it.','The fish is better cooked. You both agree.','The fish is all right cold, if you don’t think.'],
    ['Night 31','Two ships together, close enough to hear someone singing.','You jump and shout and wave the lamp about. Somebody shouts back, cheerfully, “Steady light, Nine!” They think you’re the machine.','The singing gets smaller. You know most of the words by the end.'],
    ['Night 60','A boat with a harbour flag. This one stops.','A man rows right up under the wall. You can see the top of his cap. He pins something on the post, checks the lamp’s lit, writes in a little book, and rows off.','A man rows up, pins something on the post, frowns at the dark lamp and writes in a little book. You’re behind the flipper. By the time you’ve got your boots on he’s gone.']],
   post:()=>['The notice on the post','“STATION CLOSED. The wreck of the Lark is accounted for. ALL SAFE.” There’s a photograph from the paper. Everyone on the quay in blankets. In the front, a child in your coat, holding half a bun. Underneath is your name.'],
  },
  meet:()=>[
   ['Behind you','“You took longer than I thought.”',{...OTHER,bg:wreck}],
   ['Nine',()=>{const k=S.tale.kept;return k?.includes('boat')?'There’s a toy boat on the windowsill behind them. It’s been mended a great many times.':k?.includes('book')?'There’s a storybook on the shelf behind them, soft as cloth. It falls open by itself.':'There’s nothing on the shelves. Everything in here that could burn has burned.'},{...OTHER,bg:wreck}],
   [0,'I didn’t know. I swear I didn’t know there was anybody.',{bg:wreck,expression:'guarded'}],
   ['Nine','I know you didn’t. I was there. You were shivering so hard you bit your tongue. I gave you my coat because you were smaller.',{...OTHER,bg:wreck}],
   ['Nine','You were supposed to give it back.',{...OTHER,bg:wreck}],
['Nine','A lady in a big ship turned round for me. She got hold of my scarf. Only the scarf. I had to make another one.',{...OTHER,bg:wreck}],
   ['The stairs','Something bumps your ankle. Then something else does. The room is full of them, forty at least, all eyes. The big one opens one of its own and shuts it again.',{partner:166,bg:wreck}],
   ['Nine','They wash in and I dry them off. That’s the job. This one’s Grandad. He’s too heavy to float these days and he won’t hear about it.',{...OTHER,partner:168,bg:wreck}],
   ['Nine','Two more days and there’s no upstairs. So I needed blankets.',{...OTHER,bg:wreck}]
  ],
  letters:()=>[
   [0,'Why didn’t you ask? They’d have sent every boat they had.',{bg:wreck,expression:'guarded'}],
   ['Nine','They hand you a biscuit tin. It has nine letters in it.',{...OTHER,bg:wreck}],
   ['The first letter',()=>'“Dear '+N()+' of Station Nine. We already have a '+N()+'. The child is well and happy. Please do not write again. It isn’t kind.”',{bg:office}],
   ['The last letter','“I beg you. Whoever you are. I am an old man. Please stop.” It’s dated this spring. You know the writing. You’ve seen it tick twelve names.',{bg:office}],
   ['Nine','So I stopped asking as me.',{...OTHER,bg:wreck}],
   [0,'He knew you were alive. He knew in the spring, and he stood on those stairs and told me nobody that small could have lived.',{bg:wreck,expression:'angry'}]
  ],
  choice:()=>[
   ['Nine','You could write to the board tonight. They’d come for you. You’re in the papers.',{...OTHER,bg:wreck}],
   ['The letter',()=>'Forty young ones and one very large old one. Boats needed by the spring tide. It only wants signing. “'+N()+'”, you’ve written, out of habit.',{bg:wreck}],
   ['Nine','Go on, then. Which of us is asking?',{...OTHER,bg:wreck,choices:[
    ['Sign it. They’ll come faster for me.',()=>{S.tale.flags.isign=1}],['Give Nine the pen',()=>{S.tale.flags.ninesigns=1}]]}]
  ],
  sent:()=>f('ninesigns')?[
   ['Nine',()=>'They hold the pen for a long time. Then they write it very fast, with the tail going left.',{...OTHER,bg:wreck}],
   ['Nine','They won’t believe it.',{...OTHER,bg:wreck}],
   [0,'Then I’ll stand next to it until they do.',{bg:wreck,expression:'resolved'}]
  ]:[
   ['The letter','You sign it. The tail goes right. Nine watches your hand the whole way along.',{bg:wreck}],
   ['Nine','That’ll do it.',{...OTHER,bg:wreck}],
   ['Nine','It’s fine. It’s the sensible thing. I’d have done it.',{...OTHER,bg:wreck}]
  ],
  end:['Good place to stop','Below you, very quietly, the water comes up one more stair.']
 };

 const e5={
  start:()=>[
   ['Sunspire, the evening of the spring tide',()=>f('ninesigns')?'Your letter went to the harbour board. The board has some questions about the signature. The board is having tea.':'Your letter went to the harbour board. Every boat on eight islands put out within the hour. They’re very fond of you.',{bg:'bg/8.webp'}],
   ['Nell','“There’s one way out to Nine in this swell, and that’s the sea gate. And it’s shut.”',{bg:'bg/8.webp'}],
   [0,'Who shut it?',{bg:'bg/8.webp'}],
   ['Nell','“Who’s got the key?”',{bg:'bg/8.webp'}]
  ],
  orlo:()=>[
   [5,'Nobody’s going out there. I’m sorry. It’ll be sixty feet of water by midnight and I’ll not sign for another boat that doesn’t come back.',{bg:flood,expression:'resolved'}],
   [0,'You wrote to them. You told them it wasn’t kind.',{bg:flood,expression:'angry'}],
   ...(f('told')?[
    [4,'I’ve read them, Orlo. All nine. You kept copies. Who keeps copies?',{bg:flood,expression:'angry'}],
    [5,'I thought somebody ought to.',{bg:flood,expression:'guarded'}]
   ]:[
    [4,'What did you tell who?',{bg:flood,expression:'guarded'}],
    ['The sea gate','Nobody answers her. She looks at Orlo. Then she looks at you, and she works it out, and you watch her do it.',{bg:flood}],
    [4,'How long have you known?',{bg:flood,expression:'guarded'}],
    [0,'Three days. He asked me to let him tell you.',{bg:flood,expression:'guarded'}],
    [4,'Right.',{bg:flood,expression:'angry'}]
   ]),
   [5,'If I open that gate and they drown, then I’ve killed them twice.',{bg:flood,expression:'hurt'}],
   [0,'If you don’t, you’ll have to write “all safe” again.',{bg:flood,expression:'resolved'}],
   [5,'You’ll have to move me, then. I don’t think I can do it myself.',{bg:flood,expression:'guarded'}]
  ],
  open:()=>[
   ['The sea gate','Orlo sits down on the wet stone. Then he takes the key from round his neck, holds it out and looks the other way, like a man having a splinter pulled.',{bg:flood}],
   ...(f('told')?[[4,'The tender’s ready. I’ll take a boat. You take a boat. Come on.',{bg:flood,expression:'resolved'}]]
    :[[4,'I’ll help, because of them. I’m not talking to you.',{bg:flood,expression:'angry'}]]),
   ['Station Nine','You see the lamp first. It’s lit. It has burned every night for twelve years, and tonight somebody’s coming.',{bg:storm}]
  ],
  boats:{title:'Spring tide',
   intro:()=>'Each boat carries four. The water takes the lowest rooms first. Forty to bring off.',
   help:()=>f('told')?'Mira has the Lark’s tender. One more boat from the second tide on.':'Orlo’s tables were right. The stairwell will hold one tide longer than it looks.',
   rooms:()=>[['Boathouse',8,1],['Store',8,2],['Stairwell',12,f('tables')?4:3],['Lamp room',12,5]],
   fleet:()=>[f('isign')?3:2,f('told')?3:2,f('told')?3:2,2,2]
  },
  wall:()=>[
   ['Station Nine',()=>S.tale.saved===40?'That’s forty. Nine counts them, then counts them again, touching each one on the nose.':'That’s '+S.tale.saved+'. Nine counts them, and counts them again, and it’s still '+S.tale.saved+'. There are '+(40-S.tale.saved)+' somewhere in there in the dark.',{partner:166,bg:storm}],
   ['Nine','And Grandad. Come on, you great lump. Come on, it’s only water.',{...OTHER,bg:storm}],
   ['The big one','The seaward wall groans. He looks at it. He looks at the boats, all in a row in the lee of it. Then he turns round, which takes him a while, and leans his whole weight against the stones.',{bg:'scenes/wall.webp'}],
   ['Nine','No. No, that’s not… I didn’t ask you to do that.',{...OTHER,expression:'hurt',bg:storm}],
   ['The big one','He shuts his eyes, the way he does when he’s got comfortable.',{bg:'scenes/wall.webp'}],
   [0,'Nine. He’s holding it for the boats. We have to be out of here before he gets tired.',{bg:storm,expression:'guarded'}],
   ['The oars','You row. Nine faces backwards the whole way, holding the lamp up high so he can see it. It’s a long time before the sea is level where the station was.',{bg:storm}]
  ],
  orlolast:()=>[
   ['The sea gate','Everyone’s in. Somebody shouts that there’s a boat missing. Then somebody says whose.',{bg:flood}],
   ...(S.tale.saved===40?[
    ['Near dawn','Orlo comes in through the gate with an empty boat and his hands in ribbons. He’d gone back to look in every room that was still above water.',{bg:dawn}],
    [5,'There’s nobody left. I looked. I wanted to know it, this time. I didn’t want to write it down and hope.',{bg:dawn,expression:'guarded'}]
   ]:[
    ['Near dawn',()=>'Orlo comes in through the gate with his hands in ribbons and his coat moving. He opens it. There are '+(40-S.tale.saved)+' of them in there, fast asleep.',{partner:166,bg:dawn}],
    [5,'They were in the stove. Clever things. That’s forty. I counted. Will you count them for me? I’d like somebody else to count.',{bg:dawn,expression:'guarded'}]
   ]),
   ['Nine','Forty-one. There were forty-one.',{...OTHER,expression:'hurt',bg:dawn}],
   [5,'Yes. Forty-one. I’ll put him down.',{bg:dawn,expression:'hurt'}]
  ],
  end:['Good place to stop','Nine falls asleep on the quay sitting up, with the lamp still lit. Nobody likes to put it out.']
 };

 const e6={
  start:()=>[
   ['Bellhaven, three days later','They’ve put the harbour board on the festival stage, since it’s the only place with enough chairs. The whole town has come.',{bg:quay}],
   [17,'Forty wildlings in my rest house, a gate forced in a storm and two people with one name. I’ve been harbourmaster for nineteen years. I’d like it explained to me slowly.',{bg:quay,expression:'guarded'}],
   ['Nine','Can we go? We could just go.',{...OTHER,bg:quay}],
   [0,'You’ve been gone. This is the other thing.',{bg:quay,expression:'resolved'}]
  ],
  people:{
   nell:()=>[
    [16,'I’ve hung the clapper back up. It’s got a dent the shape of a rock in it. They were ringing for ships with it, weren’t they?',{expression:'open'}],
    [16,()=>(S.tale.theory==='rescue'?'You said it was a rescue. First night. I thought you were being soft.':'None of us guessed. We had the whole list in front of us. Blankets! Who steals blankets?')]
   ],
   mira:()=>f('told')?[
    [4,'He cried in the boat shed. I made him tea. I’m not finished being angry. I think you can do both.',{expression:'open'}],
    [4,'I’ll say so, if they ask me. About the drawing.',{expression:'resolved'}]
   ]:[
    [4,'Three days. You sat next to me for three days.',{expression:'angry'}],
    [0,'I was wrong. He asked, and I was sorry for him, and I let you be the one who didn’t know. That’s what he did to me.',{expression:'guarded'}],
    [4,'Yes. It is.',{expression:'guarded'}],
    [4,'I’ll be at the back. I want to hear you say it to everybody.',{expression:'guarded'}]
   ],
  },
  hearing:{
   title:'The hearing',
   bag:()=>[
    ['tray','Kip’s tray slip','Twelve baked. Eleven collected.'],
    ['drawing','Mira’s drawing','Two very small people in one coat.'],
    ['letters','The biscuit tin','Nine letters, and nine answers.'],
    ['pinbox','The pin box','“Not on the list. Ours now.”'],
    f('coat')?['coat','The little coat','Let out at every seam, twelve times.']:['frame','The pencil marks','You copied them off the door. Twelve winters, from your knee up to your chin.']],
   asks:()=>[
    ['Inez: “A child of four, alone on a rock for twelve years. How do we know this isn’t simply somebody who looks like you?”',[f('coat')?'coat':'frame','letters'],'It goes along the front row, hand to hand. Nobody says anything. Sal holds it for longest.'],
    ['Inez: “Captain Orlo is well loved here. Are you telling me he made a mistake?”',['tray'],'Kip stands up. “He took eleven,” he says. “I said, there’s twelve here, Orlo. He couldn’t look at me. I thought it was grief.”'],
    [f('told')?'A voice from the back: “Then who are you?” It isn’t said unkindly.':'Mira, from the back: “And who are you, then? Say it properly.”',['pinbox'],'You read it out. “Not on the list. Doesn’t matter. Ours now.” It’s Ada’s writing. '+(f('told')?'Mira has her hand over her mouth.':'Mira puts her head down on the chair in front. When she looks up, she’s looking at you.')]]
  },
  verdict:()=>[
   [5,'It’s all true. I’d like to say it myself, if I’m allowed. I counted a child who wasn’t there, because the sum came out. Then I found out, and I kept the sum.',{bg:quay,expression:'hurt'}],
   [17,'You’ll give up the office, Captain.',{bg:quay}],
   [5,'I’ve cleared the desk. I’d like the ninth lamp, if somebody builds one. I’d be no trouble. I’d keep it lit.',{bg:quay,expression:'open'}],
   [17,'And I need a name for the register. I’ve one line and two of you.',{bg:quay}]
  ],
  names:()=>[
   ['Nine','I had it four years. You’ve had it twelve. I don’t know what the rules are.',{...OTHER,bg:quay}],
   ['The register','Inez turns the book round and holds out the pen.',{bg:quay,choices:[
    ['Give the name back, and choose my own',()=>{S.tale.flags.gave=1}],
    ['One name, two lines. We share it',()=>{S.tale.flags.shared=1}],
    ['Ask Nine what Nine wants',()=>{S.tale.flags.asked=1}]]}]
  ],
  named:()=>f('gave')?[
   ['The first line',()=>'“'+N()+'”, very fast. The tail goes left.',{bg:quay}],
   ['The second line','You’ve never had to think about this before. It’s a strange feeling, and quite a big one.',{bg:quay,input:true}]
  ]:f('shared')?[
   ['The register','You write it, and Nine writes it underneath. One tail goes right. One goes left.',{bg:quay}],
   [17,'That’s going to be murder at the post office.',{bg:quay,expression:'laughing'}],
   ['Nine','I’ll answer to either. I like having a spare.',{...OTHER,expression:'laughing',bg:quay}]
  ]:[
   ['Nine','Nobody’s ever asked me that one.',{...OTHER,bg:quay}],
   ['Nine',()=>'I’ve been Nine for longer than I was ever '+N()+'. I’d know it in the dark. You keep the other one. You’ve looked after it.',{...OTHER,bg:quay}],
   ['Nine','But put me on the list. I want to see it go on the list.',{...OTHER,expression:'resolved',bg:quay}],
   ['The register','Inez writes: NINE. Then, after a moment, she underlines it.',{bg:quay}]
  ],
  dare:()=>[
   ['The end of the pier','Later, when the chairs are stacked, Nine is sitting with their feet over the edge. You sit down next to them. Your feet are at exactly the same height.',{bg:'scenes/pier.webp'}],
   ['Nine','I lost, on the wall. That was your team, though. I only borrowed it to see what it was like.',{...OTHER,expression:'open',bg:night}],
   ['Nine','I’ve got my own now. And I’ve been watching you for months. You always do your favourite thing twice.',{...OTHER,bg:night}],
   [0,'I don’t.',{bg:night,expression:'guarded'}],
   ['Nine','You do, though.',{...OTHER,expression:'open',bg:night}]
  ],
  gift:()=>[
   ['Nine','All right. You don’t always do it twice.',{...OTHER,expression:'laughing',bg:night}],
   ['Nine','This one’s been following you since the boats. I dried it off the week the papers said you’d won. It wants to see the rest of the islands. So do I, but I’m going to sleep for a month first.',{...OTHER,partner:166,bg:night}],
   [0,'What’s it called?',{bg:night,expression:'open',partner:166}],
   ['Nine','I called it Twelve. You’ll see why. It’s always late for supper.',{...OTHER,expression:'open',partner:166,bg:night}]
  ],
  last:()=>[
   ['The bakery, a little before six',()=>'Kip has flour up to his elbows. '+(f('told')?'Orlo has one end of the table and Mira has the other. Neither of them is talking. She pushes the butter down to him without looking up.':'Mira comes in, sees you, stops, and then sits down in the next chair. It’s not everything. It’s the next chair.'),{bg:bakery}],
   ...(typeof farWorld!=='undefined'&&farWorld.ended()?[[4,'I sent it all north last night, on the lamp. She sent one line back. “Tell the small one I’ve still got the scarf.”',{bg:bakery,expression:'open',changed:true}]]:[]),
   ['Nine','Nine has eaten four and is considering a fifth.',{...OTHER,expression:'laughing',bg:bakery}],
   ['The window','There’s a new brass plate by the sill, no bigger than your thumb. It says GRANDAD, and under that, HELD THE WALL.',{bg:bakery}],
   [50,'Bell’s about to go. That’s everyone, then. That’s all twelve.',{bg:bakery,expression:'open'}],
   ['The window','He puts another one on the sill.',{bg:'scenes/sill.webp'}],
   [0,'Kip. That’s thirteen. Who’s that one for?',{bg:bakery}],
   [50,'I don’t know. That’s the point of it.',{bg:bakery,expression:'open'}]
  ],
  end:['The end','The bell rings. It has a dent in it now. You’d know it anywhere.']
 };
 return {titles,recaps,N,f,e:[e1,e2,e3,e4,e5,e6]}
})();

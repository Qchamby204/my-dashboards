'use strict';
// The Lee. Everything beyond the last crossing that is words, places or teams.
// far.js reads it. To add a third island, add a row to farIsles and its scenes.

// ---- people ----
// Until their own portraits are painted, the newcomers borrow an existing
// drawing with its colours changed. [name, drawing to borrow, hue turn, saturation]
const farFirst=84;
const farPeople=[
 ['Reeve Hester',78,205,.8],['Pim',81,95,1],['Hob',67,130,.75],['Bettany',76,150,.8],
 ['Dunstan',29,170,.7],['Corrie',44,215,1],['Old Tully',80,120,.8],['Nan Aldous',59,190,.8],
 ['Brack',41,60,.75],['Joss',42,160,.8],['Marren',30,140,1],['Ferris',36,130,.9],
 ['Osgood',45,200,.9],['Lisbet',28,100,.9],['Teague',71,150,1],['Imre',47,120,1]
];
const F={hester:84,pim:85,hob:86,bettany:87,dunstan:88,corrie:89,tully:90,nan:91,brack:92,joss:93,mira:4,vale:15};
farPeople.forEach((p,j)=>castNames[farFirst+j]=p[0]);

// ---- places ----
// Town plans use the letters of towns.js. The extra ones are M for the Moot,
// B for the turn bell and 1 to 5 for people.
const farIsles=[
 {n:'Overkeel',route:'The Flats',keeper:'Hester',crest:'Lee',t:4,person:4,rare:0,team:[],guard:[],extra:[],
  zones:['The square','The Long Table','Kettle Rocks','The Backbone','Second Patience','The Tail'],
  w:[60,118,205,87],l:61,skin:4,W:96,H:78,hub:[46,42],land:'The far side of the weather',
  arena:'arena/4.webp',song:4,
  lands:[[46,41,19,10],[46,30,5,8],[46,16,27,7],[46,8,11,5],[83,46,7,6],[79,62,6,5],[9,46,7,6],[13,62,6,5]],
  // Sand that is only dry while the wind holds the sea on the other side.
  east:[[69,42,13,11],[76,56,10,9],[11,31,5,12],[20,20,6,5]],
  west:[[23,42,13,11],[16,56,10,9],[81,31,5,12],[72,20,6,5]],
  rows:[
 '.T.R.f.T...:::...T.f.R.T.',
 ':::::::::::::::::::::::::',
 '..M...f.::::::.f..::O::..',
 '.:::::::::::::::::::::::.',
 '.b..:..L::::::::L.:..f.T.',
 '..H..:..::::::B..:...S...',
 '.:::::::::::::::::::::::.',
 'T..f.:....:::::...:..f..T',
 '.U..::.1..:::::.2.::.3.b.',
 '.::::::::::::::::::::::..',
 '~~..f.~~~~.:=:.~~~.f..~~~',
 '~~~~~~~~~~~~=~~~~~~~~~~~~',
 '~~~~~~~~~~~~=~~~~~~~~~~~~',
 '~~~~~~~~~~~~P~~~~~~~~~~~~'],
  names:{H:['heal','Rest'],S:['shop','Bettany’s'],O:['wall','The wall'],U:['shed','Hob’s shed'],M:['moot','The Moot'],B:['bell0','Turn bell'],P:['port','The Lark'],
   1:['hob','Hob',F.hob],2:['tully','Old Tully',F.tully],3:['bettany','Bettany',F.bettany]},
  roads:[[[58,39],[66,39],[66,44],[76,44],[82,44]],[[70,44],[70,56],[78,56],[78,61]],[[82,44],[82,36],[80,36],[80,22],[74,22],[74,17],[66,17]],
   [[66,17],[46,17],[26,17]],[[46,17],[46,9]],[[46,38],[46,17]],
   [[34,39],[26,39],[26,44],[16,44],[10,44]],[[22,44],[22,56],[14,56],[14,61]],[[10,44],[10,36],[12,36],[12,22],[18,22],[18,17],[26,17]]],
  gang:[43,49,27,30],
  meadows:[[38,34,3],[54,35,3],[33,14,3],[58,14,3],[40,8,2],[52,8,2],[64,47,3],[73,38,3],[74,60,2],[28,47,3],[19,38,3],[18,59,2],[87,48,2],[5,48,2],[60,20,2],[31,20,2],[70,34,2],[22,34,2]],
  things:[
   ['dunstan','Dunstan',80,44,F.dunstan],['patience','The Patience',85,44,'wreck',5.6,5],['bell1','Turn bell',87,48,'bell'],
   ['corrie','Corrie',48,10,F.corrie],['bell2','Turn bell',52,17,'bell'],['gangway','Gangway',45,24,'winch',2.7,2.7],
   ['kettle','Kettle',7,44,'kettle',1.5,1.5],['bell3','Turn bell',5,48,'bell'],
   ['nail0','Ship’s nails',80,63,'nails',1.3,1.2],['nail1','Ship’s nails',12,63,'nails',1.3,1.2],['nail2','Ship’s nails',27,13,'nails',1.3,1.2],
   ['vale','Vale',45,49,F.vale],['mira','Mira',49,41,F.mira],
   ['cache0','Driftwood chest',84,50,'chest',1.5,1.3],['cache1','Driftwood chest',9,50,'chest',1.5,1.3],['cache2','Driftwood chest',42,6,'chest',1.5,1.3]],
  trainers:[[94,68,42],[95,71,53],[96,77,60],[97,24,42],[98,21,53],[99,15,60],[95,60,16],[97,34,16]]},
 {n:'Tarry',route:'The Shell',keeper:'Pim',crest:'Shell',t:6,person:4,rare:0,team:[],guard:[],extra:[],
  zones:['The Elbow','The Rim','The South Toe','The East Toe','The Iron Toe','The Second Plate','The Crown'],
  w:[239,134,254,188],l:69,skin:3,W:108,H:92,hub:[22,42],land:'The island that lay down',
  arena:'arena/3.webp',song:3,
  shell:{x:57,y:46,rx:47,ry:35,second:.47,crown:.24},
  lands:[[25,73,10,8],[90,73,10,8],[90,19,10,8]],east:[],west:[],
  rows:[
 '~~T.f..T....:::...T.f..T.',
 '~~..H.....:::::::....S...',
 '~~.:::::::::::::::::::::.',
 '~~~.f.:...::::::L..:..f.T',
 '~~~===:::::::::::::::::::',
 '~P====:::.::::::...:..f..',
 '~~~===.f:.::::::L..:..O..',
 '~~..T..::::::::::::::::..',
 '~~.f...:.1.:::.2...:..T..',
 '~~T.U..::::::::::::::..f.',
 '~~~::::::..f.:::..T.:..T.',
 '~~~~.f..T...:::..f..:.T..',
 '~~~~~.T..f..:::..T..::...'],
  names:{H:['heal','Rest'],S:['shop','Elbow stores'],O:['wall','The wall'],U:['shed','Rope loft'],P:['port','The Lark'],
   1:['nan','Nan Aldous',F.nan],2:['pim','Pim',F.pim]},
  ring:.8,
  roads:[[[34,42],[36,46]],[[22,50],[22,56],[27,56],[27,70]],[[84,66],[90,66],[90,72]],[[84,26],[90,26],[90,20]],[[34,39],[34,30],[40,24]]],
  gang:null,
  meadows:[[30,60,3],[44,74,3],[62,76,3],[77,70,3],[96,56,3],[97,40,3],[82,22,3],[66,16,3],[46,18,3],[36,26,3],[20,74,3],[31,76,2],[94,76,3],[85,75,2],[94,17,3],[85,16,2],[40,40,3],[44,56,3],[70,58,3],[76,44,3],[68,33,3],[48,32,3],[54,44,2],[62,48,2]],
  things:[
   ['line0','The long line',23,75,'post',2.1,2.3],['joss','Joss',26,73,F.joss],
   ['line1','The coil',92,75,'coil',3.6,2.9],['brack','Brack',89,73,F.brack],
   ['line2','The iron line',92,18,'cable',2.6,2.8],['vale','Vale',89,19,F.vale],
   ['line3','Pim’s knot',57,34,'post',2.1,2.3],
   ['print0','Footprints',52,78,'prints',1.8,1.4],['print1','Footprints',77,50,'prints',1.8,1.4],['print2','Footprints',37,50,'prints',1.8,1.4],
   ['lamp','Ada’s lamp',57,43,'lamphouse',4.6,5.6],['mira','Mira',25,44,F.mira],
   ['cache0','Mossy chest',18,70,'chest',1.5,1.3],['cache1','Mossy chest',97,71,'chest',1.5,1.3],['cache2','Mossy chest',96,22,'chest',1.5,1.3],['cache3','Mossy chest',72,36,'chest',1.5,1.3]],
  trainers:[[96,31,63],[94,57,78],[99,84,63],[98,98,48],[95,84,29],[97,57,14],[94,44,46],[96,70,50],[98,57,59]]}
];
// Two towns, their roads and their moorings change as the story goes on, so
// wild pools are read by district: [species, level, species while the wind has turned]
const farPools=[
 [[[60,118,205,87],61],[[233,260,66,193],63],[[99,161,90,236],63],[[25,45,81,217,251],65],[[193,122,153],64],[[173,161,90],64]],
 [[[239,134,254,188],69],[[239,134,145,224],70],[[78,165,180],71],[[78,272,181],71],[[177,242,129],72],[[140,108,84,248,266],73],[[102,275,105,263],75]]
];

// ---- trainers on the paths ----
// [line, after, team, level of the last partner]
const farRoad=[
 [
  ['You’re new. We don’t get new. Would you mind if I just beat you at something?','Worth it. I’ve been losing to the same six people for thirteen years.',[118,87],62],
  ['I walk out as far as the sand goes, and then I walk back. It’s a good hobby. It’s wet.','I’ll tell them at supper. I’ll say I won.',[233,66,60],63],
  ['The second *Patience* was built out of the first one. Didn’t help. Same rocks.','Both wrecks saw that. I hope you’re pleased.',[129,161,193],64],
  ['Mind the kettle. Everyone says mind the kettle. Nobody has ever said why.','Go on, then. You can look at the kettle.',[90,99],63],
  ['My flock flies out every morning and comes home every night, and I act surprised every time.','They liked you. They bit you, but they liked you.',[81,217,87],64],
  ['I found this Nautilume in my boot. It’s my boot now, it says.','It says you may borrow the boot.',[236,161,138],65],
  ['Top of the island. You can see all the weather from up here. It’s mostly weather.','Good. That warmed my hands up.',[251,45,205],66],
  ['Those Cirrusram stand up whenever the bell goes. All of them. Every time. Nobody told them to.','They’ve sat down again. That’s respect.',[25,217,60],66]
 ],
 [
  ['Tread softly. It’s not that it minds. It’s that it tells people.','It’ll have felt that. It’ll be thinking about it on Thursday.',[134,254,239],70],
  ['I came to Tarry for one night. I’ve got a cabbage patch.','One of these days I’ll unpack.',[145,188,60],71],
  ['The ground hums in the evenings. I hum back. We’re working on a second verse.','That was a rude note, that last one. I’m keeping it.',[181,140,254],72],
  ['Rim’s eleven thousand paces round. I’ve counted. What else have you got?','Eleven thousand and one, then. You made me step back.',[165,129,177],72],
  ['Everybody wants to see the iron line. Nobody wants to talk about it.','He’s down there with it. The tall one. He asked me the time. I gave it him.',[153,242,272],73],
  ['If you sit still, moss starts on you by lunch. That’s how it says stay.','I’ll have to start again with the moss.',[189,84,239],73],
  ['Second plate. We didn’t know there *was* a second plate. I was standing on it with a cup of tea when it moved.','I kept hold of the tea. I’d like that written down.',[108,248,140],74],
  ['I had a very good view of a wall for ten years. Now I’ve got a view of you.','Preferred the wall. No offence.',[266,275,180],75],
  ['Ada taught half of us to swim off that rim. The other half she pushed.','You can swim. I can tell.',[193,189,105],75]
 ]
];

// ---- the big matches ----
// [title, face, team, level, backdrop, more]
const farMatches={
 squall:['Blown off course',null,[60,205,25],58,'arena/11.webp',{ace:false}],
 flock:['The stray flock',null,[87,45,205],65,'arena/4.webp',{}],
 hob:['Hob’s vote',F.hob,[129,239,181],64,'arena/4.webp',{}],
 bettany:['Bettany’s vote',F.bettany,[224,227,145],64,'arena/4.webp',{}],
 dunstan:['Dunstan’s vote',F.dunstan,[122,153,136],64,'arena/8.webp',{}],
 hester:['Reeve Hester',F.hester,[118,99,233,87,60],67,'arena/10.webp',{big:true,rule:'wind'}],
 joss:['Joss',F.joss,[134,254,189],71,'arena/3.webp',{}],
 coil:['The coil family',null,[238,238,239],72,'arena/3.webp',{}],
 vale:['Elias Vale',F.vale,[269,221,275,48],74,'arena/7.webp',{big:true}],
 pim:['Pim',F.pim,[181,189,108,272,44],77,'arena/3.webp',{big:true,rule:'breath'}],
 tarry:['Old Tarry',null,[44],80,'chorus/bg279.webp',{big:true,boss:true,rule:'breath'}]
};

// How hard each big match hits and how long it lasts, against the plain rules,
// as [Story, Standard, Veteran]. Set by playing each one a few hundred times as
// a careful player and as one who often forgets to guard or switch. The aim is
// a climb: Pim is a real test and Old Tarry is the hardest thing out here.
const farEdge={
 squall:{hit:[1.1,1.2,1.2],hp:[1.1,1.15,1.15]},
 hob:{hit:[1,1,.9],hp:[1,1,.95]},
 bettany:{hit:[1.2,1.3,1.3],hp:[1.15,1.2,1.2]},
 dunstan:{hit:[1.1,1.2,1.15],hp:[1.05,1.1,1.1]},
 flock:{hit:[1.2,1.35,1.4],hp:[1.15,1.2,1.2]},
 hester:{hit:[1.15,1.3,1.13],hp:[1.05,1.12,1.05]},
 joss:{hit:[1.25,1.4,1.35],hp:[1.15,1.25,1.2]},
 coil:{hit:[1.1,1.1,1.05],hp:[1.05,1.05,1]},
 vale:{hit:[1.1,1.2,1.1],hp:[1.05,1.1,1.05]},
 pim:{hit:[.95,.86,.79],hp:[.98,.95,.9]},
 tarry:{hit:[1.15,1.12,1.05],hp:[1.15,1.12,1.05]}
};

// ---- talk ----
const farNames=[
 // key, isle, name as it goes in the log, what they say about it
 ['hester',0,'Hester Pell','“Hester Pell, master of the *Small Hours*. Two Ls. Orlo always left one off.”'],
 ['hob',0,'Hob Larkin','“Hob Larkin, shipwright. Put roofer. No. Put shipwright.”'],
 ['bettany',0,'Bettany Crewe','“Bettany Crewe, ship’s cook. Put down that I kept the recipe.”'],
 ['dunstan',0,'Dunstan Abbot','“Dunstan Abbot, signals. Three days of them.”'],
 ['corrie',0,'Corrie Ashdown','“Corrie Ashdown. I was nine. I was only meant to be going to my aunt’s.”'],
 ['tully',0,'Tully Marsh','“Tully Marsh, bell. Is there a box for bell?”'],
 ['nan',1,'Nan Aldous','“Nan Aldous. I was a passenger. I had a ticket and everything.”'],
 ['joss',1,'Joss Whitlow','“Joss Whitlow, ropewalk. Ask how long the rope is. Go on.”'],
 ['brack',1,'Brack Tolland','“Brack. That’ll do. They’ll know which Brack.”'],
 ['pim',1,'Pim','“Just Pim. Ada wrote me down in hers already, but you can have me as well.”'],
 ['vale',1,'Elias Vale','“You needn’t. I wasn’t lost.” Mira writes it anyway.'],
 ['tarry',1,'Old Tarry','There is no box for it. Mira draws a very large foot in the margin.']
];
const farTalk={
 mira:[
  ()=>['Forty-one people had supper with my mother before I did. I’m being very grown-up about it. Can you tell?'],
  ()=>['I keep listening for her on the stairs. There aren’t any stairs. It’s a boat.'],
  ()=>['Pim does the ears first. *I* do the ears first. I thought that was just us.'],
  ()=>['She asked if I’d eaten. Thirteen years, and she asked if I’d eaten. I’ve told everyone. I told a Pebblet.']
 ],
 hob:{ask:'Good roofs, these. Keel up, ribs in, no leaks. The trouble is I’m short three ship’s nails and I’ve been holding the east end up with a spoon.',
  favour:'There’s old nails on both Patiences and a few on the ridge. Bring me three lots and you’ve got my vote. Or we can have a match for it. I’m easy.',
  done:'Three. And straight ones! I’m going to stand here a minute.',after:'It’s stopped creaking. I can’t sleep. Thirteen years of creaking.',last:'I’ve been asked to turn one back over and see if she floats. My hands are shaking. Look at that.'},
 bettany:{ask:'My good kettle went out on the west tide in the second year. It’s on Kettle Rocks. We named them after it.',
  favour:'Nobody’s ever gone to fetch it. We’re that sort of town. Bring it home and I’ll vote for you twice, if Hester’s not looking. Or beat me. I’ve a pie in, so be quick.',
  done:'Oh, look at you. There’s a Tidelit living in it. Well, it can stay in till Sunday.',after:'Tea’s on. It tastes of Tidelit. We’re all being polite.',last:'I could go home tomorrow. I’ve said so every morning this week. Have a bun.'},
 dunstan:{ask:'I signalled the tower for three days. “Boats outside. Open the gate.” Three days and I never got so much as a cough.',
  favour:'I don’t want a match. Well, I do. But I’d sooner the fellow who was on the other end came out here and sat down. Is he with you? I heard he was with you.',
  done:'',after:'He comes out at low water. We don’t say much. He’s learning the lamp. He’s dreadful.',last:'I sent my sister a message last night. She sent one back. It said “Who is this.” It’s a start.'}
};
const farScenes={
 invite:()=>[
  ['Bellhaven pier','The little Chirrup with the red thread on its ankle is back on the piling. It left with the flock this morning. That makes nine evenings running.',{bg:'scenes/lee-thread.webp'}],
  [4,'They all turn round. Every family we let through. Past Sunspire they get as far as the weather, and then they come home for tea.',{expression:'guarded'}],
  [4,'And this came in on the tide. A float. Look at the loop in the thread.'],
  [0,'That’s the little rabbit. That’s your mother’s knot.',{pair:[0,4],expression:'open'}],
  [4,'Red thread goes pink in a season. I’ve got twelve years of pink thread in a biscuit tin.',{pair:[4,0],expression:'hurt'}],
  [4,'This is still red.',{pair:[4,0],expression:'resolved'}]
 ],
 aboard:()=>[
  ['The gangway','Elias Vale is standing at the bottom of it with one small suitcase.'],
  [15,'I closed those gates to keep the sea out. It never once occurred to me to ask who was outside.',{changed:true,expression:'hurt'}],
  [4,'You can come. You’re washing up.',{pair:[4,15],expression:'guarded'}],
  [15,'I had assumed so.',{pair:[15,4],changed:true}],
  ['The weather','Past Sunspire it stands on the sea like a wall somebody forgot to finish. It is the same storm. It has been here for thirteen years.',{bg:'scenes/lee-weather.webp'}],
  [4,'She said she could draw the wave north. She never said she’d put it down.',{bg:'scenes/lee-weather.webp',expression:'hurt'}],
  ['The weather','The Lark runs her nose up onto a bare black rock and stops. Something large comes down out of the rain and lands on it too. Then another.',{bg:1,shake:true}],
  [0,'They’re not attacking. They’re lost.',{bg:1,expression:'resolved'}]
 ],
 lee:()=>[
  ['The eye','The noise stops all at once. Behind the Lark the rain goes on falling, like a curtain in somebody else’s house.',{bg:1}],
  ['The lee','Calm water. Gulls. A grey shore with a row of roofs along it, and every roof is a boat.',{bg:'far0'}],
  [F.hester,'Well. That’s the first one to come in the right way up.',{bg:'far0'}],
  [F.hester,'I’m Hester. I’m the reeve. There are forty-one of us. We were all on our way home when somebody shut the door.',{bg:'far0'}],
  ['The beach','Nobody looks at Vale. Everybody knows exactly where he is standing.',{bg:'far0'}],
  [F.hester,()=>'That’s a fine '+names[lead().id]+'. How long has it been full-grown?',{bg:'far0',partner:lead().id}],
  [0,'They stop at level sixty. Everybody’s do.',{bg:'far0'}],
  [F.hester,'Do they.',{bg:'far0'}],
  ['The Landing',()=>name(lead())+' puts one foot on the sand, then lifts it and looks underneath. Something it has been holding for years lets go. It is, very slightly, taller.',{bg:'far0',partner:lead().id}],
  [F.hester,'They stop when the road stops. Nobody’s wildling has finished the crossing in thirteen years, so nobody’s has finished growing. That’s all “full-grown” ever was. A shut gate.',{bg:'far0'}]
 ],
 moot:()=>[
  ['Thirteen years ago','She came ashore in a skiff, with six ropes round her waist and a boat on the end of every one.',{bg:'scenes/lee-skiff.webp'}],
  [F.hester,'She had a list, too. Captain Ada. She had us under a roof by morning. It was somebody’s boat. We never turned it back over.'],
  [4,'She let the Lark go and kept the skiff. She got out. She was here.',{pair:[4,F.hester],expression:'hurt'}],
  [F.hester,'Eleven days. Then she went across to Tarry to see about the anchor, and stayed. She sends word. Floats, mostly. We had one in the spring.'],
  [4,'In the spring. *This* spring.',{pair:[4,F.hester],expression:'resolved'}],
  [F.hester,'Her handwriting’s terrible.'],
  [4,'It is. It really is.',{pair:[4,F.hester],expression:'laughing'}],
  [F.hester,'Tarry’s not on your chart. I’ve one pilot who knows the way and I don’t lend her to strangers. The Moot votes on it. Three votes, and then you get me.'],
  [F.hester,'Hob, Bettany and Dunstan. Dunstan’s out on the *Patience*, and the sea is on that side just now. Ask Tully about the bell.']
 ],
 bell:()=>[
  [F.tully,'Don’t look at me. I don’t turn the wind. I ring the bell, all the Cirrusram on the ridge stand up to see who’s at the door, and *that* turns the wind.'],
  [F.tully,'Blow from the west and the sea leans on Kettle Rocks. You can walk out to the *Patience*. Ring again and it leans back the other way. Try not to be standing in the middle.']
 ],
 valeLog:()=>[
  [F.dunstan,'Day one, seventeen fifty-eight. “Boats outside.” Day one, eighteen ten. “Boats outside.” I’ve got them all here. I kept a carbon.',{pair:[F.dunstan,15]}],
  [15,'I had the receiver turned down. I told the room it was interference.',{pair:[15,F.dunstan],changed:true,expression:'hurt'}],
  [F.dunstan,'Were you busy?',{pair:[F.dunstan,15]}],
  [15,'I was frightened.',{pair:[15,F.dunstan],changed:true,expression:'hurt'}],
  ['The Patience','Dunstan thinks about that. Then he moves along the bench.',{bg:'scenes/lee-bench.webp'}],
  [F.dunstan,'Well, sit down. There’s forty pages. You can acknowledge them one at a time.',{pair:[F.dunstan,15]}]
 ],
 corrie:()=>[
  [F.corrie,'Don’t shout, they’ll go up again. There’s sixty of them behind that rock. They’ve been up and down since Tuesday.'],
  [0,'They’re the families from the crossing. Why won’t they go on?'],
  [F.corrie,'They can’t see Tarry. The old birds used to steer by it. It stood right up over the top of the weather, my aunt said, tall as anything. Then one night it wasn’t there.'],
  [F.corrie,'The big ones at the front are worn out and they’re taking it personally. Could you be someone for them to be cross with?']
 ],
 corrieAfter:()=>[
  ['The Tail','The last of the big ones folds up and goes to sleep where it is. Behind the rock, sixty small heads come up.',{partner:10}],
  [F.corrie,'They’ll stop here till there’s something to steer by. I’ll get the gangway down so you can come up the sensible way.'],
  [F.corrie,'And if Hester asks, yes, I’ll take you to Tarry. I’m the pilot. I thought someone would have said.']
 ],
 hester:()=>[
  [F.hester,'Three for. I make it my turn.'],
  [F.hester,'I had a crew of nine on the *Small Hours* and I’ve kept every one of them alive on turnips. If you take Corrie past the point and lose her, I’ve to go and tell her aunt. So. Show me.']
 ],
 hesterAfter:()=>[
  [F.hester,'That’s four. Carried. Somebody write that down.'],
  ['The Moot','Hester stops in front of Vale. The whole hull goes quiet. You can hear the gulls walking about on the outside.'],
  [F.hester,'You. I had a speech. I’ve had thirteen years on it.',{pair:[F.hester,15]}],
  [15,'I would like to hear it.',{pair:[15,F.hester],changed:true,expression:'hurt'}],
  [F.hester,'It’s gone. Isn’t that a nuisance.',{pair:[F.hester,15]}],
  [F.hester,'Carry that rope.',{pair:[F.hester,15]}]
 ],
 tarry:()=>[
  [F.pim,'You can’t tie up there! That’s its elbow!'],
  [F.pim,'I’m Pim. I’m twelve. I’ve lived here the whole time there’s been.'],
  [4,'Who taught you to tie that? On your sleeve.',{pair:[4,F.pim],expression:'hurt'}],
  [F.pim,'Ada. It’s a rabbit. You do the ears, and then it goes down its hole.',{pair:[F.pim,4]}],
  [4,'It goes round the tree first.',{pair:[4,F.pim],expression:'guarded'}],
  [F.pim,'What tree?',{pair:[F.pim,4]}],
  ['The jetty','Mira opens her mouth, and shuts it, and has to look at the sea for a bit.'],
  [F.pim,'She’s not here. She went to see about the weather, the winter before last. She said she’d put up a lamp when she got there, and I was to look every night. I look every night.',{pair:[F.pim,4]}],
  [4,'And?',{pair:[4,F.pim]}],
  [F.pim,'It’s very big, the weather.',{pair:[F.pim,4]}]
 ],
 nan:()=>[
  [F.nan,'It’s not an island, love. It’s a Tortower. A very old one.'],
  ['Old Tarry','It lay down in the water that night so the boats would have something to hide behind.',{bg:'scenes/lee-tarry.webp'}],
  [F.nan,'We were ever so grateful. We tied it, so it wouldn’t drift off. Just for the one night.'],
  [15,'It is still tied.',{changed:true,expression:'guarded'}],
  [F.nan,'Well, nobody said to *untie* it.'],
  [0,'That’s what the flocks steer by. It used to stand up.',{expression:'open'}],
  [4,'And now it’s lying down with the weather in the way. They get this far and there’s nothing there.',{expression:'resolved'}],
  [F.nan,'There’s three lines out on the toes. Joss has the long one, Brack has the coil, and the iron one belongs to nobody. That’s what we say, anyhow.'],
  [F.nan,'There’s a fourth. Ask Pim. Ask nicely.']
 ],
 joss:()=>[
  [F.joss,'I’ve spliced this every autumn. Two hundred fathoms. It’s the best thing I’ve ever made, and you want me to let go of the end.'],
  [F.joss,'Convince me. Loudly.']
 ],
 jossAfter:()=>[
  [F.joss,'All right. All right. Stand clear, there’s a ton and a half on this.'],
  ['The long line','Joss knocks out the pin. The line does nothing. It hangs there. A small crab walks along it.'],
  [F.joss,'It’s slack. It’s been slack for years. I’ve been holding *it* up.']
 ],
 brack:()=>[
  [F.brack,'There’s a family in the coil. Basalodon. They hatched in it. I’m not moving them. You move them.']
 ],
 brackAfter:()=>[
  ['The coil','The big one looks at you, looks at the rope, gets up, walks four paces and sits down again. The small ones follow.'],
  [F.brack,'I could have asked them that any time these ten years.']
 ],
 iron:()=>[
  [15,'This one is mine. That’s tower cable. We fired it from Sunspire to hold the last boat, and then I gave the order.',{changed:true,expression:'hurt'}],
  [0,'“Cut the line.”',{pair:[0,15],expression:'hurt'}],
  [15,'Somebody out here must have caught the loose end and made it fast. They will have thought it was help.',{pair:[15,0],changed:true,expression:'hurt'}],
  [15,'Before I touch it I should like to be beaten properly. I was let off rather lightly last time.',{pair:[15,0],changed:true,expression:'resolved'}]
 ],
 ironAfter:()=>[
  [15,'Thank you. That was very thorough.',{changed:true}],
  ['The iron line','The shackle has not moved in thirteen years. It takes Vale most of an hour, with his hands. Mira holds out a hacksaw. He shakes his head.',{bg:'scenes/lee-iron.webp'}],
  [15,'I have given that order once. It seemed better to untie it.',{pair:[15,4],changed:true,expression:'resolved'}],
  [4,'You’ve skinned your knuckles. Come here. No, the other one.',{pair:[4,15],expression:'open'}]
 ],
 breath:()=>[
  ['Old Tarry','The ground breathes in. Every cup on the island chinks. Up the hill a wall of stone slides back like a drawer, and there are steps.',{shake:true}],
  [F.nan,'Thirteen years I’ve hung my washing on that wall.']
 ],
 pim:()=>[
  [F.pim,'No. This one’s mine. You can’t have it.'],
  [F.pim,'If it stands up, everybody can go home. So they will. And then who lives here? *Me?*',{expression:'angry'}],
  [4,'Pim. You’re keeping it down.',{pair:[4,F.pim],expression:'hurt'}],
  [F.pim,'I’m keeping it *here*.',{pair:[F.pim,4]}],
  [F.pim,'You can’t undo it anyway. It’s a rabbit in a rabbit in a rabbit. You’d have to beat me first, and nobody has since I was nine.',{pair:[F.pim,4]}]
 ],
 pimAfter:()=>[
  [F.pim,'She said she’d light a lamp. I look every single night and there isn’t one.',{pair:[F.pim,4]}],
  [4,'How high up do you look from?',{pair:[4,F.pim],expression:'open'}],
  [F.pim,'From here.',{pair:[F.pim,4]}],
  [4,'Lying down.',{pair:[4,F.pim],expression:'resolved'}],
  ['Pim’s knot','Pim looks at the weather. Then at the knot. Then, for quite a long time, at Mira’s hands.'],
  [F.pim,'You do the outside one. I’ll do the ears.',{pair:[F.pim,4]}]
 ],
 wake:()=>[
  [F.pim,'It’s awake. It’s been awake for a bit. It just doesn’t like being got up.'],
  [F.hester,'Forty-one of us on the shore ropes. We tied it. We can hold it steady while it stands.',{by:'Reeve Hester, from the beach'}],
  ['Old Tarry','Under the moss, slowly, like a harbour door, an eye opens. It looks at your crew. It would like to know how firmly you intend to hold on.',{bg:'scenes/lee-eye.webp'}]
 ],
 stand:()=>[
  ['Old Tarry','One knee. The sea goes out past the end of the jetty and does not come back for some time.',{bg:'farSky',shake:true}],
  ['Old Tarry','The other knee. Somebody’s washing goes by at eye level, going up. So do you.',{bg:'scenes/lee-stand.webp',shake:true}],
  ['Above the weather','The rain stops, because the rain is underneath. The whole Squall lies down there like a floor, going round, with the evening spread across the top of it.',{bg:'scenes/lee-stand.webp'}],
  [F.pim,'It’s so *small*.',{bg:'farSky',pair:[F.pim,4]}],
  ['The north','Far out, past the far edge of it, low on the water, there is a light. Short. Long. Short.',{bg:'scenes/lee-north.webp'}],
  [F.pim,'That’s my letters. She’s doing my letters. She’s been doing my letters the whole *time*.',{bg:'farSky',pair:[F.pim,4]}],
  [F.pim,'It says... “Pim. You. Have. Got. Very. Tall.”',{bg:'farSky',pair:[F.pim,4]}],
  ['Ada’s lamp','Pim gets the shutter open. Mira has had thirteen years to think of something.',{bg:'farSky'}],
  [4,'Tell her it’s Mira.',{bg:'farSky',pair:[4,F.pim],expression:'hurt'}],
  ['The north','Pim sends it. Out past the edge of the storm, the light goes out.',{bg:'scenes/lee-north.webp'}],
  ['Old Tarry','Nobody says anything. Vale goes to take off his hat, finds he isn’t wearing one, and leaves his hand there.',{bg:'farSky'}],
  ['The north','Then it comes back, much too fast, all the letters falling over each other.',{bg:'scenes/lee-north.webp'}],
  [F.pim,'I can’t, she’s going too... “Mira. Mira. Mira. Have you eaten.”',{bg:'farSky',pair:[F.pim,4]}],
  [4,'Tell her I’ve eaten.',{bg:'farSky',pair:[4,F.pim],expression:'laughing'}],
  [F.pim,'“Do not come. Weather worse here. Bring rope.”',{bg:'farSky',pair:[F.pim,4]}],
  [4,'Those are two different messages.',{bg:'farSky',pair:[4,F.pim],expression:'laughing'}],
  [F.pim,'She does that.',{bg:'farSky',pair:[F.pim,4]}],
  ['The flocks','They come over the top of the weather in one long line. The littlest Chirrup is at the back, with red thread on its ankle. It gets as far as Tarry. It does not turn round.',{bg:'scenes/lee-flocks.webp'}],
  ['Old Tarry','Very carefully, so as not to spill anyone, Old Tarry puts one foot in front of the other. It takes the rest of the evening.',{bg:'scenes/lee-flocks.webp'}],
  [F.pim,'Where’s it going?',{bg:'farSky',pair:[F.pim,4]}],
  [4,'North. Where do you think? It heard her ask for rope.',{bg:'farSky',pair:[4,F.pim],expression:'resolved'}]
 ],
 gift:()=>[
  [F.pim,'This is Wednesday. It hatched in my sock drawer. It’s going to be a mountain one day, but it isn’t very good at it yet.',{partner:44}],
  [F.pim,'You’ve got more room than me. And it likes you. It trod on you on purpose.',{partner:44}]
 ],
 page:()=>[
  ['The last page','Twelve names in Mira’s best writing. Two are blotted. One is a foot.'],
  [4,'Orlo left this page blank for the names we didn’t have yet. I don’t think he thought anyone would fill it in.',{expression:'open'}],
  [4,'I’ve put Mum at the top. In pencil. She can ink it herself.',{expression:'resolved'}]
 ]
};
// What the island remembers. It never forgets a footstep.
const farPrints=[
 ['The first night','Deep at the heel. Somebody was pulling. The moss is warm where they stood, and you can hear it, as if from the bottom of a cup.','“Make it fast! Oh, you good old thing. Hold still. Just for tonight!”'],
 ['The lesson','One pair of large boots. On top of them, one pair of very small ones. They go round and round in a circle.','“Round the tree. All right, never mind the tree. Ears first.”'],
 ['The winter before last','They go down to the water, and stop. They come back up. They stop outside the house with the small boots by the door. They go down to the water again.','“If a tall girl comes, with my chin, tell her I kept the tickets. She’ll have the stars.”']
];

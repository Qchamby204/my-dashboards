// Places nobody tells you about. Each land hides three, and no two are alike. They stay off the map until
// found, and nothing on screen leads there: only what people let slip, and what you see from a little way off.
//   p.secrets = {id: answer}   the answer is 0 when there was nothing to decide
// Each row: [id, land, where, name, verb, glimpse, scene, answers, afterwards]. An answer is
// [label, what happens, what people say about it, effect]. Order is free, ids are part of the save.
import {land} from './lore.js'
import {heading} from './places.js'
import {grantTint,tints} from './tints.js'
const rows=[
 // Sunvale
 ['rope',0,[-12,-67],'The Hanged Man’s Camp','Search the ','A rope hangs from a post where no gallows should be.',
  ['The rope has been cut, a long time ago. Below it are a cold fire, one bedroll and a pair of boots set neatly side by side.','A note is pinned inside the left boot. “They will say I took the mail money. I did not. It is under the fire, every coin. Give it to Talan. I was so close to town.”'],
  [['Carry the money to Talan','You dig up the tin. Talan counts it twice, then sits down for a while. He pays you a finder’s share and keeps the note.','You brought back the lost mail money. Nineteen years, Talan waited for that.',{gold:30}],['Keep it','Forty gold, black with soot. It weighs more than it should.','Somebody dug up the old hanged man’s fire. Strange thing to do.',{gold:60}]]],
 ['candles',0,[56,45],'The Candle Grave','Kneel at the ','One small light in the field, close to the ground.',
  ['Somebody lit these candles tonight. There are forty stubs in the grass from all the nights before.','The stone is the size of a loaf. “BUTTON. He was a small dog. He bit a wolf.”'],
  [['Light one more','It catches at once. From here you can count every lit window in Sunvale.','There was an extra candle at Button’s grave. That was kind of you.'],['Tell it about the wolves you beat','It takes a while. You could swear the candles lean in.','You told a grave about the wolves? Good. He would have liked that.']],
  {night:'Cold wax in the grass, and a stone the size of a loaf. Whoever lights these comes after dark.'}],
 ['cart',0,[-32,55],'The Toppled Cart','Look over the ','A cart lies on its side, and the wheel is still turning a little in the wind.',
  ['The pedlar has been dead since spring. He sat down against his own wheel and folded his hands.','His ledger has one debt in it. “To my girl Annik, in Frostmere: one music box, promised.” The box is under his coat, still in its paper.'],
  [['Send the box to Frostmere','The mail takes it the same day. You never hear the tune, but someone will.','Annik got her music box. You can hear it from the pier.'],['Wind it, and leave it with him','It plays a slow dance. You stay until it stops.','They say you can hear music by the toppled cart. I told them it was you.']]],
 // Copperwood
 ['stump',1,[-30,-63],'The Door in the Stump','Knock on the ','There is a light under that stump.',
  ['The door is as tall as your hand. It has hinges, a mat and a knocker. You knock.','“We’re closed,” says a very small voice.'],
  [['Knock again','“CLOSED,” says the voice. A slot opens. A coin rolls out. “There. Now go and bother the fox.”','You got a coin out of the stump folk? They still owe me for the cheese.',{gold:45}],['Apologise and leave','Silence. Then, behind you: “Well. That one has manners.” A parcel the size of an acorn lands by your boot.','The stump folk say you have manners. They never say that about anyone.',{stock:['herbs',6]}]]],
 ['crew',1,[60,-25],'The Fourth Crew','Read the tags at the ','Four rows of helmets stand on sticks, facing the hill.',
  ['Everyone in Copperwood says three crews went down and three came up. There are four rows here.','The last row has no names. Only a line scratched on a shovel: “We heard them counting. They stopped at three. We did not like to interrupt.”'],
  [['Scratch a name for the crew','You write THE ONES WHO WAITED. It takes up the whole blade.','There were four crews. I counted wrong all my life. Thank you for writing it down.'],['Count them aloud, all four','Your voice carries down the shaft. After a while something below taps back, four times, and sounds content.','Somebody counted to four at the old shaft last night. I slept better.']]],
 ['bells',1,[17,62],'The Bell Tree','Listen to the ','A dead tree, full of small things that catch the light.',
  ['Hundreds of thumb-sized bells hang from the branches, one for every child born in Copperwood. None of them rings in the wind.','One branch is bare but for a wire hook. Under it, a bell lies in the leaves.'],
  [['Hang it back up','All of them ring, once, together. In town, a baby starts to laugh.','The Bell Tree rang! All of it! My sister’s boy was born that very night.'],['Put it in your pocket','It is warm. It hums when you walk, always half a step behind you.','You hum when you walk. Did you know that?',{gold:40}]]],
 // Frostmere
 ['boots',2,[67,8],'The Boots at the Edge','Look into the ','Something small and red stands by the crack in the ice.',
  ['A child’s boots, side by side at the edge of the crack. They are warm inside.','A note is tucked in one. “Gone down to see who is counting. Back for supper. Do NOT move my boots.”'],
  [['Leave them exactly where they are','When you look back from the ridge, the boots are gone. Small wet footprints lead toward town.','A little girl came home for supper, soaking wet. She said you were sensible.'],['Call her name down the crack','You don’t know her name, so you shout “Supper!” There is a pause. “FIVE MORE MINUTES,” says the lake.','You shouted “Supper” at the lake? My whole street went inside.']]],
 ['jury',2,[-54,38],'The Snow Jury','Stand before the ','Twelve figures sit in a ring, and not one of them moves.',
  ['Twelve snowmen sit in a half circle. A thirteenth stands in the middle with a real sword through its chest.','There is a stool for the accused, and it is empty. All twelve are looking at it. Then you notice that they are looking at you.'],
  [['Sit down and plead not guilty','Nothing happens for a long time. Then twelve carrot noses point somewhere else. You may go.','The Snow Jury let you off? They had my uncle there until April.'],['Take the sword','Snow slides from the trees. The jury has called its guards.','You robbed the Snow Jury. We don’t say that name in winter.',{gold:55,foes:2}]]],
 ['bottle',2,[16,63],'The Ship Nobody Built','Open the ','Ribs of a boat stand in the snow, too small for a crew.',
  ['It is a boat for one person, half finished. Every plank is a table, a door or a bed. You can read them all.','A bottle sits where the mast should be. “To whoever finds this: I had enough wood for the boat or for the winter. I burned the other half. I am all right. I live in town now and I still think about the sea.”'],
  [['Nail on one more plank','It is only one. But someone else has added one too, a little further down, and the nails are new.','Somebody is finishing the old boat, a plank at a time. I have my guesses.'],['Set the bottle afloat in the meltwater','It bobs off down the hill, in no hurry.','A bottle came down the gutter with a letter in it. I have not stopped smiling.']]],
 // Starfall
 ['ladder',3,[-29,-62],'The Ladder to Nowhere','Climb the ','A ladder stands in the open, leaning on nothing.',
  ['You climb eleven rungs. The ladder does not wobble, though nothing is holding it up.','At the top is a hook and a jar of glue, dried solid. On the last rung: “It fell on my watch. I nearly had it back in place. Needed one more rung.”'],
  [['Tie a new rung to the top','It is a good knot. That night, one star is a little higher than it was.','One star has moved up a bit. Nobody believes me. You believe me.'],['Hang your lamp on the hook','From the town it looks exactly like a star. Three sailors write it into their charts.','There is a new star low in the north. Cassia says it flickers like a lamp.']]],
 ['bed',3,[59,-23],'The Bed Under the Sky','Lie down in the ','Somebody has left a bed out here. It is made.',
  ['Clean sheets, a turned-down corner, a glass of water. There is no house and no track leading here.','A card on the pillow says “For whoever is tired.”'],
  [['Sleep','You dream that you are a long way up, and that somebody has tucked you in. When you wake, the bed has been made around you.','You slept in the Bed? I walked past it for thirty years and never dared.',{rest:true}],['Fluff the pillow and move on','You smooth the sheet. Under the pillow there is a mint and a coin, as in the better inns.','The Bed was made this morning, with a fold I don’t know. Yours?',{gold:40}]]],
 ['shadow',3,[-10,63],'The Stone With Two Shadows','Examine the ','That stone has one shadow too many.',
  ['One shadow points away from the light, as it should. The other points at you. You take a step to the left. So does the shadow.','There is writing where its head would be, in chalk: “Be kind, it only wants to see where you’re going.”'],
  [['Tell it where you’re going','It takes you some time. When you stop, the shadow lifts a hand and lies down beside the other one.','That stone has just the one shadow now. What did you say to it?'],['Wave','It waves back with the wrong hand. You are fairly sure you have been followed since.','Don’t turn round. It’s only waving.']]],
 // Goldsteppe
 ['tea',4,[63,-28],'Tea for Two','Sit down at ','A table, a cloth and two cups, in the middle of all this grass.',
  ['The tea is hot. There is nobody for miles. One chair has been pulled out for you.','A card stands against the pot. “You are late, but I knew you would be. Sugar is on the left. Please don’t ask who I am, it spoils it.”'],
  [['Drink the tea','It tastes of figs and smoke. Your shoulders come down from around your ears. Someone hums behind you, and when you turn, the second cup is empty.','You had the tea? What was it like? No. Don’t tell me.',{rest:true}],['Pour the other cup first','A pause. Then, very quietly, from the other chair: “Oh, that is nice.”','A traveller told me you poured for the other chair. She cried, telling it.',{stock:['herbs',6]}]]],
 ['toll',4,[6,72],'The Last Toll Booth','Step up to ','A toll booth stands by itself. There is no road.',
  ['The clerk is a skeleton in a very good hat. The sign says “TOLL: 5 GOLD. NO EXCEPTIONS. NO ROAD EITHER, AT PRESENT.”','The ledger is open at today’s date. Nobody has paid in ninety years. He has your change ready.'],
  [['Pay the toll','You put five gold on the counter. The ledger has a clause about the ninety-year jackpot. He pushes the whole drawer across, hat and all.','You PAID him? Ninety years, and you paid him. There is a song about it already.',{gold:80}],['Walk around the booth','You take three steps to the side. Behind you, a page turns and a pen scratches. You have been written down.','There is a notice about you at the toll booth. It says “five gold”. It’s underlined.']]],
 ['hats',4,[-26,-59],'Nine Hats','Count the ','Nine hats sit on nine sticks, in a line, in the wind.',
  ['Drivers leave a hat here when they stop driving. Each has a name inside the brim and the number of crossings. Eight are weathered. The ninth is new.','The last one says “Osric’s boy. One crossing. Going to sea instead. Sorry, Dad.”'],
  [['Take word to his father','It’s a hard letter to carry and an easy one to read. Osric laughs until he has to sit down. “The sea! His mother will have my hide.”','Osric’s boy wrote from a ship. He says you carried the first letter.'],['Turn the hat toward the coast','The wind takes the brim at once, and the hat leans out as if it can already see water.','One of the nine hats has turned to face the sea. Nobody will turn it back.']]],
 // Thornwild
 ['ring',5,[31,-64],'The Mushroom Ring','Step into the ','A ring of pale caps, and no grass inside it.',
  ['Every old story says the same thing about these: don’t step in. Inside the ring, somebody has left a tiny sign that says “OH GO ON.”'],
  [['Step in','There is music, and a great many small feet, and somebody asks for your name, and you very sensibly say “Rook”. When you step out, half the day is gone.','Something in the wood keeps calling me Rook. I am Rook. But it’s angry.',{hours:9,stock:['herbs',8]}],['Turn the sign round','The back of it says “SPOILSPORT”. A mushroom sticks out of your pack all the way to town. You did not pick it.','The ring has a new sign. It says “NO KNIGHTS”. It means you.',{stock:['herbs',5]}]]],
 ['knight',5,[-11,71],'The Knight the Tree Kept','Look at ','There is a face in that trunk. No. A helmet.',
  ['The oak has grown around a knight, slowly, over a hundred years. Only the helmet and one glove still show. Someone has polished them.','There is a nest in the visor, with four blue eggs. A bird looks at you with no patience at all.'],
  [['Leave the birds in peace','You step back. The glove, you notice, is holding the branch steady.','Four chicks hatched in the old knight’s helmet. He makes a good house.'],['Say his vows for him','You know most of the words. For the rest, the leaves fill in.','Somebody said the old vows by the oak. I haven’t heard those since my grandfather.']]],
 ['falls',5,[-11,-68.4],'The Door Behind the Falls','Open the ','Light moves behind the falling water, where there should only be rock.',
  ['Behind the water is a round door, painted green. Behind the door is one dry room: a chair, a shelf of books, and a window that looks at the back of the waterfall.','A letter lies on the chair. “I hid here for a week once, when I was nine and very angry. I have kept it up for the next one. Stay as long as you need. Leave a book.”'],
  [['Leave a book','You write one page and leave that. It is called “What I have seen so far.” It’s short, for now.','A child came home from the falls, much less angry, and told us a story about you.'],['Take the silver bookmark','It is engraved: “You are here.” Somehow it always is.','Someone took the bookmark from the door behind the falls. They’ll lose their place now.',{gold:60}]]],
 // Ashen Rift
 ['garden',6,[-31,-64],'The Green Window','Look into the ','Something is green out there. In all this.',
  ['One wall is left of this house. In the window is a box of red flowers, and the soil is wet. Nobody has lived here for forty years.','Four watering cans stand in a row. Each has a name and a day. There are three days with no name.'],
  [['Take a day','You write your name under “the day after tomorrow, whenever that is”. The flowers look pleased.','You’re on the watering list! I have Tuesdays. Don’t let Garron do yours, he drowns them.'],['Water it now','Ash runs off the leaves. Under it they are almost too bright to look at.','The window garden has a new bud. Somebody’s been generous with the water.',{stock:['herbs',6]}]]],
 ['anvil',6,[68,-35],'The Anvil That Answers','Strike the ','A lone anvil on the slope. Nobody would carry that up here.',
  ['You strike it once. It rings. A moment later another anvil rings far below the ground, a little lower.','You strike it twice. Twice, from below. Whoever it is has been waiting a long time for somebody to talk to.'],
  [['Teach it a tune','Seven notes, slowly. It gets the fifth one wrong, then right. You can hear it practising as you walk away.','Ground’s been humming a tune for days. It’s always flat on the fifth note.'],['Three hard blows: come up','A long silence. Then the slope opens, and what climbs out is not a smith.','You knocked three times? On THAT anvil? Who taught you nothing?',{gold:65,foes:2}]]],
 ['glass',6,[-49,41],'The Glass Footprints','Follow the ','Something glitters in a line across the ash.',
  ['Bare footprints, melted into the sand and cooled to glass. They come straight out of the lava, walk forty paces, and stop.','Where they stop stands a pair of slippers, scorched at the heel, and a note: “Too cold up here. Keep these.”'],
  [['Put the slippers back by the lava','You set them down facing home. One of them moves over, politely, to make room for your shoes.','Somebody left slippers by the lava. This morning they’d been worn.'],['Take one glass footprint','It is the size of your own, when you check. Exactly the size.','That glass foot of yours. My grandmother had the other one.',{gold:60}]]],
 // Dawnspire
 ['stair',7,[-29,-62],'The Stair for One','Climb the ','White steps go up, and up, and end in the air.',
  ['Somebody began a stairway to the sun and stopped at nine steps. On the top one there is a plate, a fork and a very old sandwich.','Cut into the riser: “It was a good view, so I had lunch. Then I was not in a hurry any more. I recommend it.”'],
  [['Sit down for a while','You can see four lands from here. None of them needs you for the next few minutes.','I saw you on the ninth step, doing nothing at all. I was proud of you.',{rest:true}],['Lay a tenth step','It is crooked. It is yours. The view is a hand’s width better.','The stair has ten steps now. At this rate, the sun had better move.']]],
 ['dial',7,[65,-30],'The Midnight Sundial','Read the ','A sundial, throwing a sharp shadow. At this hour.',
  ['It is night, and the dial casts a shadow all the same. It points at no number. It points at a small brass plate on the rim.','“This dial shows the hour you were bravest. It only works in the dark.” The shadow is quivering. It is pointing at now.'],
  [['Stay until it settles','It takes until your feet go numb. Then the shadow stops shaking, and so do you.','Miriel says the dial pointed straight at you. She says it never does that.'],['Look away first','That’s all right, says the plate, in letters you had not noticed. Most do. Come back.','Everybody looks away from that dial. I did. It doesn’t mind.']],
  {night:'The sundial is in full daylight, and it casts no shadow at all.'}],
 ['plinth',7,[-41,49],'The Empty Plinth','Read the ','A statue’s plinth, freshly swept, with no statue on it.',
  ['The marble is new, though the moss says it has stood here for a century. There is nothing on top but two worn places, where somebody’s feet will go.','There is a name on the front. It is {name}. The date below it has not been cut yet.'],
  [['Stand on it','Your boots fit the two worn places. For a moment you can hear a crowd, a long way off and a long time from now.','You stood on it? And it fitted? Oh, I have to sit down.'],['Scratch out the name','It is hard stone, but you manage. When you look back from the road, the dust is settling and the letters are all there.','The plinth has your name on it again. It always does. We’ve tried.']]]
]
export const secrets=rows.map(({0:id,1:i,2:at,3:name,4:verb,5:glimpse,6:lines,7:picks,8:more={}})=>({id,i,at,name,verb,glimpse,lines,picks:picks.map(({0:label,1:then,2:told,3:effect={}})=>({label,then,told,effect})),...more}))
export const secretsIn=i=>secrets.filter(s=>s.i===i)
export const foundSecret=(p,s)=>Number.isInteger(p.secrets?.[s.id])
export const secretsFound=(p,i)=>(i==null?secrets:secretsIn(i)).filter(s=>foundSecret(p,s)).length
export const awake=(s,hour)=>!s.night||hour>=20||hour<5
// What the finder earns. All three of a land give its dye.
export const secretGold=i=>18+8*i
export const secretDye=i=>20+i
export function solve(p,s,n){
 if(foundSecret(p,s))return null
 const pick=s.picks[n]||s.picks[0];(p.secrets??={})[s.id]=s.picks.indexOf(pick)
 const gold=secretGold(s.i)+(pick.effect.gold||0);p.gold+=gold
 const all=secretsFound(p,s.i)===secretsIn(s.i).length
 return {pick,gold,dye:all&&grantTint(p,secretDye(s.i))?tints[secretDye(s.i)].name:''}
}
// What somebody in town lets slip about one that is still hidden.
const slips=[w=>'I saw a light '+w+' of here last night. Nobody lives out that way.',w=>'My brother won’t walk '+w+' of town any more. He won’t say why.',w=>'There’s something odd out '+w+'. I’m not going to spoil it.',w=>'Walk '+w+' some time, and keep walking. That’s all I’ll say.']
export function slip(p,i,n=Math.random()){
 const left=secretsIn(i).filter(s=>!foundSecret(p,s));if(!left.length)return null
 const s=left[Math.floor(n*left.length)];return slips[(s.id.length+Math.floor(n*97))%slips.length](heading(...s.at))
}
// The list in Field notes. What is still hidden is counted and never described.
export const secretRows=p=>land.flatMap((place,i)=>secretsIn(i).map(s=>{const got=foundSecret(p,s);return {name:got?s.name:'Not found yet',done:got,detail:place+' · '+(got?s.picks[p.secrets[s.id]]?.then||'':'Somewhere off the road')}}))

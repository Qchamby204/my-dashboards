// Chapter nine, The long shadow. It opens when all eight shards are home and crosses every region.
// story.js runs the steps, as it does for chapters two to eight. Here each step also names its region
// in `i`, and a step with `when` belongs to one of the two answers the hero gave Miriel in chapter eight.
export const ninth=8
export const ninthName='The long shadow'
export const ninthStory='The eighth light rose, and at noon the sky over Sunvale went out. Something very tall is walking the hills where you began. It has hurt no one. It keeps stopping, like someone who has lost the way.'
export const ninthSteps=[
 ['talk','Speak to Talan in Sunvale',{i:0,say:'“It came over the hill at noon, and the light went with it.” A lantern hangs forgotten from Talan’s hand. “It looked in at the post house. It looked under the oak. Then it stood by the Dial, and waited.” A long breath. “I think it was waiting for you.”'}],
 ['trail','Follow the cold footprints',{i:0,at:[[10,18],[30,6],[56,0]],look:'print',verb:'Examine',name:'Cold footprint',lines:['A print as long as a cart. It stopped here and set a fallen fence back upright.','It knelt. The grass is pressed flat, very gently, by a hand the size of a door.','The prints go over the eastern hill, toward Copperwood.']}],
 ['hold','Light the cold kilns and hold them',{i:1,at:[[-31,-25],[-23,-15]],look:'brazier',name:'Cold kiln',secs:12,foe:'Shade of a Thornboar',kind:1,shade:1,done:'The kilns catch. In the smoke, for one breath, a huge shape warms its hands. Then it turns north.'}],
 ['listen','Listen for it under the ice',{i:2,at:[[32,-18],[-36,14]],look:'crack',name:'Singing crack',lines:['“…is anyone…” It is not an echo. It is practising.','“…I did not mean to frighten them…” The voice moves off over the sea.']}],
 ['align','Turn the mirrors to see where it went',{i:3,at:[[-36,18],[-36,30],[-24,30]],end:[-24,18],look:'mirror',verb:'Turn',name:'Keeper’s mirror',done:'The beam crosses the strait. On the far shore the shadow stops, and lifts a hand to shield its eyes.'}],
 ['escort','Walk Osric home through the dark',{i:4,at:[[15,50],[26,36],[27,6],[10,2]],name:'Osric',foe:'Shade of a Goldmane',kind:0,shade:1,ready:'Speak to Osric',say:'“You again. Good. It has been dark since noon, and there is something enormous sitting on my bridge. I think it is crying. Walk ahead of me.”',done:'“The rope had gone,” Osric says, looking back. “It was holding the bridge up. It held it until we were over.”',fail:'Osric sits down on the shaft. “I will wait here. Loudly.”'}],
 ['gather','Gather what it has been carrying',{i:5,at:[[-20,26],[35,-10],[-31,-18]],look:'shard',verb:'Take',name:'Something dropped',foe:'Shade of a Vinefang',kind:2,shade:1,lines:['A child’s wooden horse. Someone has mended it, badly, with a thorn.','A courier’s seal, still warm, as if it was held for a very long time.','A hundred lost buttons, sorted by colour. It has been picking up after everyone.']}],
 ['carry','Carry a flame to the old forge',{i:6,at:[[40,28],[14,21],[-20,24],[-40,6]],to:[-38,-17],secs:12,look:'brazier',name:'The first flame',goal:'The old forge',done:'The forge takes the flame. Only then do you see it behind you. It has been keeping the wind off.',fail:'The flame gutters out. The first brazier is still burning.'}],
 ['talk','Ask Miriel how to reach it',{i:7,when:0,say:'“You told it that it could stay,” Miriel says. “So it went to the only place it has heard anyone call home. Yours.” She closes the book. “It has grown past the size of talking. Bring it down to where it can hear you. Be quick, and be kind.”'}],
 ['talk','Ask Miriel how to reach it',{i:7,when:1,say:'“You told it to go, and it is trying,” Miriel says. “The keepers locked every door behind it, long ago.” She closes the book. “It has grown past the size of leaving. Bring it down to where a door will fit. Be quick, and be kind.”'}],
 ['duel','Face the Long Shadow west of Sunvale',{i:0,when:0,at:[[-60,14]],name:'The Long Shadow',self:1,grand:1,shade:1,factor:8,yields:.35,done:'It goes down on one knee, no taller than the oak now. Behind it, everything that ever fed on it turns around.'}],
 ['duel','Face the Long Shadow west of Sunvale',{i:0,when:1,at:[[-60,14]],name:'The Long Shadow',self:1,grand:1,shade:1,factor:9,done:'It comes apart like smoke, then gathers itself, small and tired. It is looking for a door.'}],
 ['defend','Stand beside it',{i:0,when:0,at:[[-60,14]],figure:1,name:'The small shadow',waves:[2,3,3],foe:'Old hunger',kind:0,shade:1,ready:'Stand beside',done:'“You stayed,” it says. It is the first thing it has ever said out loud.',fail:'The hunger closes over it. You still have time. Stand beside it again.'}],
 ['hold','Hold the door of light open',{i:0,when:1,at:[[-60,14]],look:'beacon',name:'The door of light',secs:30,foe:'Old hunger',kind:0,shade:1,done:'It stops in the doorway and looks back once. Then it bows, the way you would, and goes.'}],
 ['talk','Tell Talan it is over',{i:0,when:0,say:'“It asked if it could sit in,” Talan says. “I said to mind the bench.” Out by the Dial the small shadow is watching the lamps go out, one by one. “First evening we have had since the sun broke. I had forgotten there was meant to be one.”'}],
 ['talk','Tell Talan it is over',{i:0,when:1,say:'“Gone?” Talan asks. You nod. “Gone home?” You nod again. For a while there is only the falls. “Then I can put this out,” Talan says, and lowers the lantern, and does.'}]
]
const ends=[
 'The shadow is small now, and it lives beside the Dial. Children race it at sundown, and it lets them win. You told it that it could stay. For the first time since the sun broke, Sunvale has an evening.',
 'The door closed without a sound. Then the sun came up whole, and every shadow in the valley pointed the same way. You told it to go, and you held the door. It is home.']
// The answer given to Miriel. Heroes from before answers were kept told it to go, as its tracks say.
export const answerOf=p=>p.story?.[7]?.c===0?0:1
export const ninthEnd=p=>ends[answerOf(p)]
export const ninthOpen=p=>!p.trial&&Array.isArray(p.progress)&&p.progress.length>=8&&p.progress.slice(0,8).every(n=>n>=8)
export const ninthDone=p=>ninthOpen(p)&&p.story?.[ninth]?.s>=ninthSteps.length
const fits=(p,s)=>s[2].when==null||s[2].when===answerOf(p)
// The step to play, past any that belong to the other answer.
export function settle(p,q){while(q.s<ninthSteps.length&&!fits(p,ninthSteps[q.s]))q.s++;return q}
export const ninthFits=fits
export const ninthAt=p=>{if(!ninthOpen(p)||ninthDone(p))return null;return ninthSteps[p.story?.[ninth]?.s||0]?.[2].i??null}
// How far the light has gone: full dark over Sunvale, a dusk wherever the trail has reached.
export const gloomAt=(p,i)=>!ninthOpen(p)||ninthDone(p)?0:i===0?1:ninthAt(p)===i?.55:0
export const smallTalk=[['It lifts one hand. It has been practising.'],['“I found a button,” says the small shadow. It gives it to you.'],['It is sitting very carefully on the bench.'],['“Is this an evening?” it asks. You tell it yes.']]

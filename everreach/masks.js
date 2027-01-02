// The masked dinner: who the six guests are, what each of them says, how the evening is dealt for one hero and how it
// can end. Only rules and words live here. manor.js builds the house and plays the evening.
import {grantTint} from './tints.js'
import {heading} from './places.js'
const {floor}=Math
export const dinnerLevel=53,dinnerDye=44
// Where the coach waits, from the middle of Dawnspire.
export const coachAt=[-6,-30],coachLand=7
export const hostess='Lady Amaranth'
// Three things are true of every guest. 0 and 1 stand for the two answers.
export const topics=['hand','wine','road']
export const answers=[['Right-handed','Left-handed'],['Drinks red','Drinks white'],['Came by coach','Came on foot']]
export const asks=['Would you sign my menu?','What are you drinking?','How was the journey?']
// say[topic][answer]. Each line makes the answer plain and says something about who is talking.
export const guests=[
 {n:'the Heron',t:'Heron',cls:6,race:0,name:'Aldous',trade:'keeper',at:[-12.6,1.9],look:'A very tall mask with a very long beak. Whoever is under it has corrected your posture twice without speaking.',
  hail:'“You are standing in my light. It is not my house, but it is my light.”',
  say:[['The Heron signs with the right hand, slowly, and blots it. “I was a judge. I have signed worse things than menus.”','The Heron signs with the left hand, slowly, and blots it. “I was a judge. They tried to cure me of this hand. They failed.”'],
   ['“Red. White is for people who are going on somewhere afterwards.”','“White. Red is for people who intend to shout.”'],
   ['“By coach. The driver hummed. I have written his name down.”','“I walked. It is four miles. People used to walk four miles to be told off.”']],
  hurt:'The Heron looks down at you for a long time. “I have sent people to prison for sentences shorter than that one. Good evening.”',
  cold:'The Heron is studying the ceiling, and would like you to know it.',
  bare:'Under the Heron is a retired judge called Aldous Penn, who has been nervous about this party for six weeks.'},
 {n:'the Hare',t:'Hare',cls:6,race:1,name:'Juno',trade:'herbalist',at:[-3.1,-11],look:'Long ears, one of them bent. The person underneath keeps laughing at things nobody has said.',
  hail:'“Oh! Hello! Sorry. I thought you were a plant.”',
  say:[['The Hare signs with the right hand and draws a small carrot beside it. “I always do that. I don’t know why I always do that.”','The Hare signs with the left hand, smudges it, and draws a small carrot over the smudge. “I always do that.”'],
   ['“The red one! It’s my third. Or it’s my first and I keep finding it again.”','“The white one! You can’t see it on a dress. I have learned that.”'],
   ['“In the coach! I was sick, but only a little, and only on the inside.”','“I walked! I said hello to eleven cows. I’ll remember that longer than this, if I’m honest.”']],
  hurt:'The Hare goes very quiet. “That’s a horrible thing to say at a party,” she says, and goes to stand closer to the ferns.',
  cold:'The Hare has moved round to the other side of a fern.',
  bare:'Under the Hare is Juno, who grows herbs for half of Dawnspire and has never been asked anywhere before.'},
 {n:'the Stag',t:'Stag',cls:0,race:3,name:'Borin',trade:'warden',at:[4.9,-4.2],look:'Antlers wide enough to hang coats on. Somebody has hung a coat on them.',
  hail:'“HA! Another one! Come and stand by the fire and agree with me about things!”',
  say:[['The Stag signs with the right hand, through the menu and into the table. “STRONG HAND, that! Won the battle of somewhere with it!”','The Stag signs with the left hand, through the menu and into the table. “Lost the use of the other one at the battle of somewhere. We WON, though!”'],
   ['“RED! Same as my face! That’s what my wife says! She’s right!”','“White! Doctor’s orders! Nobody told him how MUCH white!”'],
   ['“Coach! Sat on a fellow for two miles before he said anything! Very polite fellow!”','“MARCHED! An hour and ten! Would have been an hour, but there was a goose!”']],
  hurt:'The Stag stops smiling, and the room gets smaller. “I buried friends because of that thing,” he says, at an ordinary volume. “Go away now.”',
  cold:'The Stag is talking to the fire instead. The fire agrees with him.',
  bare:'Under the Stag is Captain Borin, who held the east wall for nine hours once and has mentioned it at every party since.'},
 {n:'the Moth',t:'Moth',cls:4,race:4,name:'Lark',trade:'scribe',at:[3.2,-12.6],look:'Grey, soft and a bit sad. It has chosen to stand next to the only lamp in the room.',
  hail:'“I am writing a poem about this evening. It isn’t going well. Neither is the evening.”',
  say:[['The Moth signs with the right hand, in very small letters, and then reads it out. It rhymes.','The Moth signs with the left hand, in very small letters, leaning round so as not to touch them. It rhymes.'],
   ['“Red. I like to hold it up and think about endings.”','“White. Like moonlight, if moonlight gave you a headache.”'],
   ['“In the coach, by the window, so that people could see me being thoughtful.”','“On foot, in the rain. There wasn’t any rain. I have put it in.”']],
  hurt:'“That isn’t funny,” says the Moth. “I had a brother who went north.” And turns back to the lamp.',
  cold:'The Moth is writing. You can see your name, and a word that rhymes with it.',
  bare:'Under the Moth is Lark, a poet. You have heard one of the poems. You were asked to leave before the end, along with everybody else.'},
 {n:'the Pike',t:'Pike',cls:3,race:2,name:'Osric',trade:'trader',at:[12.4,2.6],look:'All teeth. It is in the kitchen, because that is where the food comes from, and it does not like to wait.',
  hail:'“What’s it worth to you? Everybody’s got something to sell. I’ve got patience, and I’m nearly out.”',
  say:[['The Pike signs with the right hand and then holds it out, palm up. “That’ll be ten gold.”','The Pike signs with the left hand and holds out the right one, palm up. “That’ll be ten gold.”'],
   ['“Red. It’s the dearer one. I looked at the bottles.”','“White. I sell her the red. I know what’s in it.”'],
   ['“Coach. I own a third of it. The back third. That’s the good one.”','“Walked. They wanted two silver for the coach! I’d have paid one.”']],
  hurt:'“You what?” says the Pike. “I’ve got three warehouses and a daughter in this town. Do you think I want it dark?” He picks up the pie and turns his back.',
  cold:'The Pike has its back to you, and there is less pie than there was.',
  bare:'Under the Pike is Osric Tarn, a merchant. He has already worked out what the evening cost, and told Lady Amaranth she was robbed.'},
 {n:'the Magpie',t:'Magpie',cls:3,race:1,name:'Wren',trade:'courier',at:[-4.9,3.6],look:'Black, white and blue. Something in its pocket clinks. It is standing where the spoons used to be.',
  hail:'“I haven’t got any spoons,” says the Magpie, before you have said anything.',
  say:[['The Magpie signs with the right hand and gives you back a different pen.','The Magpie signs with the left hand. You look for your pen. The right hand was busy.'],
   ['“Red. Nice glass, isn’t it? Heavy. You’d get four gold for that. I’d imagine.”','“White. The glasses are smaller, so they fit. In the hand. They fit in the hand.”'],
   ['“Coach. Lovely brass on the doors. There was.”','“On foot. I like to see what people keep in their gardens.”']],
  hurt:'“I nick spoons,” says the Magpie, quite hurt. “That’s all I do. I nick spoons.” And moves the clinking pocket round to the far side.',
  cold:'The Magpie is holding its own pockets shut, and looking at you as if you were the thief.',
  bare:'Under the Magpie is Wren, who delivers letters. Lady Amaranth knows about the spoons. She buys cheap ones for the purpose.'}
]
// What the servant says to the same whisper. It is calm, and that is what is wrong with it.
export const slip='The mask doesn’t move. Nothing under it moves either. “Lower your voice,” it says, in quite a different one. “Not before the pears.” Then it laughs, exactly like somebody at a party.'
export const whisper='“The Shadow sends its regards.”'
export const caught=['“Does it?” The mask looks at you, and you have the feeling that the face under it has stopped. “People will write anything in a book.”','It goes back to being charming, a little too quickly.']
// Three traces the servant left, and three places in the house where the truth is written down.
export const traces=[
 {id:'t0',room:'the study',n:'A note in the fireplace',say:['Half burned. “…when they are all asleep, put the lamp in the north window and we shall come…” ','The ink is clean and dry to the edge. Whoever wrote it used the right hand.','Every line is smudged, the way ink smudges when a left hand follows it across the page.']},
 {id:'t1',room:'the kitchen',n:'A glass put behind the flour',say:['There’s a grey powder in the bottom, and it smells of sleep. ','What is left of the wine is red.','What is left of the wine is white.']},
 {id:'t2',room:'the conservatory',n:'Footprints by the garden door',say:['Somebody has been out to unlock the gate. ','The prints are clean, with coach-yard straw in them. Nobody who walked here has shoes like that.','The prints are caked with road mud. Whoever it was had walked here.']}
]
export const records=[
 {id:'r0',room:'the dining room',n:'The places at the table',head:'Lady Amaranth has the glasses set on the side each guest drinks from. ',tail:['','are set for the left hand.']},
 {id:'r1',room:'the kitchen',n:'The cook’s list',head:'“White for ',tail:['','. Red for the rest. Nobody is to have my good brandy.”']},
 {id:'r2',room:'the hall',n:'The coachman’s book',head:'Brought here this evening, in the coachman’s own hand: ',tail:['','. “Nobody else. The rest have got legs.”']}
]
export const pears='Six poached pears, in a row. Somebody has tied a black thread round the stalk of one of them and then thought better of it.'
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{}
// Deals the evening: who serves the Shadow, what is true of each guest, and which one of the three the servant lies about.
// Every guest has a different set of three, so the three traces always fit exactly one person.
export function deal(p,random=Math.random){
 if(p.dinner?.sets)return p.dinner
 const all=[0,1,2,3,4,5,6,7];for(let k=7;k>0;k--){const j=floor(random()*(k+1)),a=all[k];all[k]=all[j];all[j]=a}
 return p.dinner={who:floor(random()*6),lie:floor(random()*3),sets:all.slice(0,6),said:{},seen:[]}
}
export function mendDinner(h){
 const d=h.dinner;if(d==null)return
 const ok=d&&typeof d==='object'&&Number.isInteger(d.who)&&d.who>=0&&d.who<6&&Number.isInteger(d.lie)&&d.lie>=0&&d.lie<3&&Array.isArray(d.sets)&&d.sets.length===6&&new Set(d.sets).size===6&&d.sets.every(n=>Number.isInteger(n)&&n>=0&&n<8)
 if(!ok){delete h.dinner;return}
 d.said=Object.fromEntries(Object.entries(obj(d.said)).filter(({0:k,1:v})=>k>=0&&k<6&&Number.isInteger(v)&&v>0&&v<8))
 d.seen=Array.isArray(d.seen)?[...new Set(d.seen.filter(k=>[...traces,...records].some(c=>c.id===k)))]:[]
 if(d.end&&!endings[d.end])delete d.end
 if(d.dared!=null&&!guests[d.dared])delete d.dared
 if(d.named!=null&&!guests[d.named])delete d.named
}
export const truth=(d,k,topic)=>d.sets[k]>>topic&1
export const claim=(d,k,topic)=>truth(d,k,topic)^(d.who===k&&d.lie===topic?1:0)
export const asked=(d,k,topic)=>!!((d.said[k]||0)>>topic&1)
export function hear(d,k,topic){d.said[k]=(d.said[k]||0)|1<<topic;return guests[k].say[topic][claim(d,k,topic)]}
export const seen=(d,id)=>d.seen.includes(id)
export function look(d,id){if(!seen(d,id))d.seen.push(id);return clueText(d,id)}
const list=a=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' and '+a[a.length-1]
export function clueText(d,id){
 const n=+id[1];if(id[0]==='t')return traces[n].say[0]+traces[n].say[1+truth(d,d.who,n)]
 const want=n===2?0:1,who=guests.filter((g,k)=>truth(d,k,n)===want).map(g=>g.n),r=records[n]
 if(n===0)return r.head+(list(who)+' '+r.tail[1]).replace(/^t/,'T').replace(/are set/,who.length>1?'are set':'is set')
 return r.head+list(who)+r.tail[1]
}
// The one question where what a guest said and what is written down do not agree.
export const catches=(d,k)=>topics.findIndex((_,n)=>asked(d,k,n)&&seen(d,'r'+n)&&claim(d,k,n)!==truth(d,k,n))
export const offended=(d,k)=>d.dared===k&&d.who!==k
// Whose face fits everything found so far.
export const suspects=d=>guests.map((_,k)=>k).filter(k=>traces.every((_,n)=>!seen(d,'t'+n)||truth(d,k,n)===truth(d,d.who,n)))
// What is known of a guest: written down counts for more than what they said.
export function known(d,k){
 return topics.map((_,n)=>{const wrote=seen(d,'r'+n),said=asked(d,k,n);if(!wrote&&!said)return ''
  const a=answers[n][truth(d,k,n)],b=answers[n][claim(d,k,n)];return wrote&&said&&a!==b?a+', but said otherwise':wrote?a:'“'+b+'”'}).filter(Boolean)
}
export function notes(d){
 const found=traces.filter(c=>seen(d,c.id)),cap=s=>s[0].toUpperCase()+s.slice(1)
 const servant=found.length?'<p>The servant '+list(found.map(c=>{const n=+c.id[1],v=truth(d,d.who,n);return [['is right-handed','is left-handed'],['drinks red','drinks white'],['came by coach','came on foot']][n][v]}))+'.</p>':'<p>You have found nothing the servant left behind. Look in the study, the kitchen and the conservatory.</p>'
 return '<div class="tile trail" style="--tone:#c9a2ff"><b>What you know</b>'+servant+'</div><div class="tile trail" style="--tone:#d9b98a"><b>The guests</b>'+guests.map((g,k)=>{const q=known(d,k);return '<p>'+cap(g.n)+': '+(q.length?q.join(', ').replace(/, ([A-Z])/g,(_,c)=>', '+c.toLowerCase()):'nothing yet')+'</p>'}).join('')+'<small>Words in quotes are only what they told you.</small></div>'
}
export function advice(d){
 const t=traces.find(c=>!seen(d,c.id)),r=records.find(c=>!seen(d,c.id))
 if(t)return 'Somebody has been busy in '+t.room+'. I haven’t dared to look.'
 if(r)return 'You know what the servant is like. Now find out who is like that. Try '+r.room+': '+r.n[0].toLowerCase()+r.n.slice(1)+'.'
 return 'You have seen everything there is to see. One of them fits. Tell them so, or ring the bell and let it go.'
}
export const endings={
 right:{n:'You were right',say:d=>['You say it out loud, and the room stops. '+guests[d.who].n.replace(/^t/,'T')+' puts down the glass.','“You might have waited,” it says. “They really are very good pears.” Then the mask falls on the floor, and there was nobody behind it. There is only cold air, going out under the door.','The others take their masks off, one at a time, to be sure of each other. It’s the best part of the evening. Nobody goes home until three.'],after:'The chair stayed empty, and everybody else stayed late.'},
 wrong:{n:'You were wrong',say:d=>['You say it out loud, and the room stops. '+guests[d.named].n.replace(/^t/,'T')+' takes the mask off with shaking hands. '+guests[d.named].bare,'It takes some time to apologise. When everybody has sat down again there’s a chair with nobody in it, and a mask on the plate.','Under the mask is a note, addressed to you. “Thank you. I was beginning to think I would have to stay for the pears.” It was '+guests[d.who].n+'.'],after:'You owe somebody an apology. They have asked for it in writing.'},
 spared:{n:'You let it go',say:d=>['You ring the bell, and everybody goes in to dinner. You eat next to somebody who came here to send the whole table to sleep. The pears are very good.','At midnight '+guests[d.who].n+' gets up, looks at you, and puts a small grey packet down beside your plate, unopened. “You knew,” it says. “You let me finish.” It sounds as if nobody had ever done that before.','It walks out into the garden and doesn’t stop. In the morning the gate is locked again, from the outside.'],after:'Somewhere out there, one of them remembers that you let it finish.'}
}
// Every ending pays the same.
export const dinnerGold=p=>60*p.level
export function finish(p,end,named=null){
 const d=p.dinner;if(!d||d.end||end!=='spared'&&!guests[named])return null
 if(end!=='spared'){end=named===d.who?'right':'wrong';d.named=named}
 d.end=end;const gold=dinnerGold(p),fresh=grantTint(p,dinnerDye);p.gold+=gold;return {end,gold,fresh}
}
export const invited=p=>p.level>=dinnerLevel&&!p.dinner?.end
export const dined=p=>!!p.dinner?.end
export const wayToCoach=()=>'A black coach is waiting '+heading(...coachAt)+' of Dawnspire.'
export const gossip=d=>({right:['They say you emptied a chair at Lady Amaranth’s by pointing at it.','I’d have worn a mask too, with what you did at that dinner. Well done, though.'],wrong:['You’re the one who accused '+guests[d.named??0].bare.split(' is ')[1].split(',')[0].split(' called ').pop()+' at dinner, aren’t you? We’re all being very nice about it.','Lady Amaranth says you have lovely manners and terrible judgement.'],spared:['Is it true you had dinner with one of them? What did it eat?','Lady Amaranth keeps a chair for it now. In case. I think that’s your fault.']})[d.end]||[]

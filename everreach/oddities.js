// Eight strange things, one in each land. Each one wants a small odd favour, then lets the hero decide what becomes
// of it. A hero carries one at a time, and every one breaks a rule of the game. Some of them ask for something back.
// They fall asleep in contests: the Tower, the Arena, the Long Night, raids, battlegrounds and Heroic dungeons.
//   p.odd = {on: id carried, got: {id: 1 taken, 2 let go}, at: {id: progress of the favour}, paid: {id: gold earned by
//            letting it go}, mark: {x, z} where the milestone stands, dead: [land] of the dead who were helped}
// This file has the rules and the words. strange.js puts the things in the world, main.js asks carried() in a fight.
import {gate,opensAt} from './opens.js'
import {build} from './props.js'
import {land} from './lore.js'
import {heading} from './places.js'
const {min,max,floor,sin,cos,PI}=Math
export const oddLevel=gate.odd
export const dark=h=>h>=20||h<5
export const oddities=[
 {id:'mask',n:'The Fox’s Face',at:[20,-64],tint:'#ff9a4a',glimpse:'A face is watching you from a post. There is nobody behind it.',
  ask:['A wooden fox mask hangs on a post. It is worn smooth on the inside.','“You are loud,” it says. “You walk like somebody who wants to be noticed. Go and stand by a beast until you can smell it. Ten breaths. Don’t lift a hand.”'],
  kind:'near',need:10,task:'Stand within a few steps of a beast for ten seconds without striking it.',
  done:['“It didn’t mind you at all, did it?”','Inside the mask is a name in a child’s writing: Wren. People in Sunvale remember her. She went to live with the foxes, and this is how they would know her if she came home.'],
  take:['Wear it','It fits. For a moment you smell rain and hens. Somewhere, a gate has been left open for you.'],leave:['Turn it to face the road','If she comes home, she will see it first. Under the post is a purse marked “for whoever is kind”.'],
  give:'Wardens, keepers and the beasts of a dungeon ignore you until you strike. Your first blow on anything that has not noticed you hits 60% harder.'},
 {id:'lantern',n:'The Late Lantern',at:[-69,-20],tint:'#8fe8d0',glimpse:'A lantern is burning out there. Nothing around it is lit.',
  ask:['The lantern burns, and it gives no light.','“I show the ones who stayed,” it says. “I need the dark in me first. Bring down six beasts after nightfall, and think of me while you do it.”'],
  kind:'dark',need:6,task:'Defeat six beasts after dark.',
  done:['“Good. Now you will see them. I should say this before you pick me up: they will see you, too.”'],
  take:['Take the lantern','The road fills up quietly. An old man lifts his hat to you. He has been lifting it at people for sixty years.'],leave:['Put it out','The flame bows and goes. You feel a good many people lie down at last. One of them has left you something.'],
  give:'After dark you can see the dead. One waits near the camp in each land, and each has something to give.'},
 {id:'glass',n:'The Hour Somebody Lost',at:[62,-28],tint:'#9fd8ff',glimpse:'Something small and bright stands on a rock. It is keeping very still.',
  ask:['An hourglass stands on a rock with all its sand at the top. It isn’t falling.','“Somebody dropped an hour here,” says a dry little voice. “I am keeping it for them. Sleep out at a camp, twice, and tell me how it felt. I have never slept.”'],
  kind:'rest',need:2,task:'Rest at a road camp twice.',
  done:['“Warm,” it says. “Then nothing. Then birds. Oh, I like that.”','The sand begins to move. It would go on moving for you, if you asked it to.'],
  take:['Take the glass','It weighs as much as an afternoon.'],leave:['Leave it for whoever lost the hour','You set it where the path bends. Next to it lies a coin purse with a note: “Late. Sorry. Keep this.”'],
  give:'Turn it whenever you like, and six hours pass.',use:['turn','Turn the glass']},
 {id:'stone',n:'The Pocket Milestone',at:[72,-2],tint:'#c3b8ff',glimpse:'A very small milestone stands out here, a long way from any road.',
  ask:['A milestone the size of a loaf. The number on it is 0.','“Nought!” it says. “All my life, nought! Keep me in mind and walk. A thousand metres, on your own feet. I want to be a number.”'],
  kind:'walk',need:1000,task:'Walk a thousand metres on your own feet.',
  done:['“A THOUSAND,” says the stone, and the figures cut themselves. “Now I know where I am. I could always know where I am.”'],
  take:['Carry it','It is heavier than it looks, and very proud.'],leave:['Set it by the road','It stands up straight. Travellers will swear by it. One already has, and he paid you for it.'],
  give:'Set it down anywhere outdoors, and come back to it from anywhere in the world.',use:['set','Set it down here']},
 {id:'purse',n:'The Hungry Purse',at:[45,51],tint:'#f0c25a',glimpse:'A purse lies on a stone in the grass. It is chewing.',
  ask:['A purse lies on a stone. It is chewing.','“Coin,” it says with its mouth full. “Not much. I’m only little.”'],
  kind:'feed',need:3,task:'Feed it coins three times.',
  done:['It burps. A button comes out.','“I like you,” says the purse. “I’ll eat what you don’t want, boots and all, and I’ll pay you for it. I can’t stop at boots, mind. I lick bottles.”'],
  take:['Take the purse','It settles on your belt and looks at your gloves.'],leave:['Shake your coins out and go','It sulks. Your coins come out, and a good many that were never yours.'],
  give:'It eats the common and uncommon gear you find that is no better than what you wear, and pays half as much again as a trader would.',cost:'Potions heal you a fifth less, because it licks the bottle.'},
 {id:'shadow',n:'The Spare Shadow',at:[11,69],tint:'#a78bd8',glimpse:'A shadow is lying in the grass. Nobody is casting it.',
  ask:['A shadow lies in the grass. Nobody is casting it.','“Mine got up and left,” it says. “Show me you are worth lying under. Win a fight with less than half of your health.”'],
  kind:'hurt',need:1,task:'Finish off an enemy while you have less than half of your health.',
  done:['“I saw that. I was under a tree, cheering. It doesn’t make a sound.”','It would like to come along. You already have a shadow, and that one has gone very quiet.'],
  take:['Have two','They do not get on. They have agreed to take turns.'],leave:['Send it to look for its owner','It hurries off across the grass. Where it lay, there is a purse that somebody once dropped in the dark.'],
  give:'Every skill that hits strikes again a moment later for 15% of the damage.',cost:'You are twice as easy to find: every blow hurts 6% more.'},
 {id:'heart',n:'The Coal That Beats',at:[23,-55],tint:'#ff7a3a',glimpse:'One coal is still alight in an old hearth. It is keeping time.',
  ask:['A coal as big as a fist lies in a cold hearth. It is beating.','“Slow,” it says. “You are all so slow up here. Five beasts, before I count to ninety. Then I’ll believe you’re warm.”'],
  kind:'fast',need:5,task:'Defeat five beasts within 90 seconds.',
  done:['“Yes! Like that! Put me where yours is. There is room for two.”'],
  take:['Put it inside your coat','Your breath smokes. Snow would be a good idea. There isn’t any.'],leave:['Bank the ashes around it','It slows down, a little at a time, until it beats like somebody asleep. There is gold in the ashes.'],
  give:'While you fight, everything within five metres of you burns.',cost:'Your health is 10% lower.'},
 {id:'page',n:'The Page Nobody Wrote',at:[-23,-38],tint:'#fff0b0',glimpse:'A sheet of paper lies under a stone. It rustles, and there is no wind.',
  ask:['A single blank page lies under a stone. When you bend down, it rustles hopefully.','“I’m a story,” it says. “I just haven’t got any words. Ask three people in Dawnspire how they are. Really ask. I’ll listen.”'],
  kind:'talk',need:3,task:'Talk to three different people in Dawnspire.',
  done:['“‘My feet hurt.’ ‘It’s my boy’s birthday.’ ‘Ask me tomorrow.’ That’s wonderful,” says the page. It is full on both sides. “Nobody will ever believe the bit about you.”'],
  take:['Keep the page','It goes on writing by itself, mostly about your hair.'],leave:['Pin it up in town','By evening there is a queue to read it, and a jar for coins with your name on it.'],
  give:'Every fifth attack skill you use is ready again at once.',cost:'Each time, you lose 4% of your health.'}]
export const oddIds=oddities.map(o=>o.id)
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
export function oddOf(p){const o=p.odd=obj(p.odd);for(const k of ['got','at','paid'])o[k]=obj(o[k]);if(!Array.isArray(o.dead))o.dead=[];return o}
export function mendOdd(h){
 if(h.odd==null)return
 const o=obj(h.odd),num=v=>Number.isFinite(+v)?max(0,+v):0,out={got:{},at:{},paid:{},dead:(Array.isArray(o.dead)?o.dead:[]).filter((k,j,a)=>Number.isInteger(k)&&k>=0&&k<8&&a.indexOf(k)===j)}
 for(const {id,need} of oddities){const g=obj(o.got)[id],a=obj(o.at)[id];if(g===1||g===2)out.got[id]=g;if(a!=null)out.at[id]=min(need,num(a));if(obj(o.paid)[id]!=null)out.paid[id]=floor(num(o.paid[id]))}
 if(out.got[o.on]===1)out.on=o.on
 if(Number.isFinite(obj(o.mark).x)&&Number.isFinite(o.mark.z))out.mark={x:o.mark.x,z:o.mark.z}
 if(Array.isArray(o.heard))out.heard=o.heard.filter(k=>typeof k==='string').slice(0,8)
 h.odd=out
}
export const oddState=(p,id)=>p.odd?.got?.[id]||0
export const begun=(p,id)=>p.odd?.at?.[id]!=null
export const progress=(p,o)=>p.odd?.at?.[o.id]||0
export const ripeFor=(p,o)=>begun(p,o.id)&&progress(p,o)>=o.need
// The thing that works right now. `run` is the dungeon or contest the hero is in, if any.
const asleep=run=>!!run&&(run.mode!=='Dungeon'||!!run.omen||!!run.night||!!run.arena)
export const carried=(p,run)=>p?.odd?.on&&!asleep(run)?p.odd.on:''
export function beginOdd(p,id){const o=oddOf(p);if(o.at[id]!=null)return false;o.at[id]=0;return true}
// Something happened that one of the favours may be about. Returns what moved, and whether that finished it.
export function favour(p,kind,n=1,i=null){
 const out=oddities.filter((o,k)=>o.kind===kind&&(i==null||i===k)&&begun(p,o.id)&&!oddState(p,o.id)&&progress(p,o)<o.need)
 return out.map(o=>{p.odd.at[o.id]=min(o.need,progress(p,o)+n);return {o,done:progress(p,o)>=o.need}})
}
export const leaveGold=p=>14*(2+p.level)
export function decide(p,id,take){
 const o=oddOf(p);if(o.got[id]===1)return 0
 if(take){const back=o.paid[id]||0;if(p.gold<back)return null;p.gold-=back;delete o.paid[id];o.got[id]=1;o.on=id;return -back}
 if(o.got[id]===2)return 0
 o.got[id]=2;o.paid[id]=leaveGold(p);p.gold+=o.paid[id];return o.paid[id]
}
export function wearOdd(p,id){const o=oddOf(p);if(!id||o.on===id){delete o.on;return ''}if(o.got[id]!==1)return o.on||'';o.on=id;return id}
export const feedPrice=p=>[3,6,12][min(2,progress(p,oddities[4]))]*p.level
// Numbers main.js uses.
export const firstBlow=1.6,echoShare=.15,echoAfter=.32,burnShare=.07,burnReach=5,pageEvery=5,pageCost=.04,purseShare=1.5
export function oddStats(st,p,run){
 const k=carried(p,run);if(k==='heart')st.maxHp=Math.round(st.maxHp*.9);if(k==='shadow')st.defence-=.06
 return st
}
export const potionShare=k=>k==='purse'?.8:1
// Gear the purse would rather eat: plain, and no better than what is worn.
export const edible=(p,i)=>!!i&&i.rarity<=1&&!i.tier&&!i.suit&&!i.arm&&!i.relic&&!i.made&&!i.kept&&i.ilvl<=(p.gear[i.slot]?.ilvl||0)
export const oddText=o=>o.give+(o.cost?' '+o.cost:'')
export const oddDone=p=>oddIds.filter(id=>oddState(p,id)).length
export const oddAll=p=>oddIds.every(id=>oddState(p,id)===1)
export function oddHint(p,i){
 const o=oddities[i];if(p.level<opensAt(p,'odd')||oddState(p,o.id)===1)return ''
 if(oddState(p,o.id))return ''
 if(!begun(p,o.id))return 'Something odd stands '+heading(...o.at)+' of '+land[i]+'. People walk the long way round.'
 return ripeFor(p,o)?o.n+' is waiting to hear from you, '+heading(...o.at)+' of '+land[i]+'.':o.n+': '+o.task+(o.need>1?' '+floor(progress(p,o))+' of '+o.need+'.':'')
}
// --- The dead ---
export const dead=[
 {n:'Old Hobb',cls:0,race:0,lines:['“I locked the gate the night I died. I have been worrying ever since that I didn’t.”','“You came through it? And it was locked? Oh, thank goodness.”']},
 {n:'The Fourth Man',cls:3,race:1,lines:['“We did find silver, you know. We didn’t like to shout about it, with everybody crying.”']},
 {n:'Ansa the Skater',cls:2,race:2,lines:['“I was winning. I want that written down somewhere. I was winning by a LOT.”']},
 {n:'The Night Watchman',cls:1,race:3,lines:['“All’s well. I have said it every hour for two hundred years.”','“It mostly has been.”']},
 {n:'Driver Bassa',cls:7,race:4,lines:['“Nine days lost in the sand, and I died forty steps from the well. You may laugh. I did.”']},
 {n:'Sir Olwen',cls:0,race:5,lines:['“I swore to hold this path until I was relieved.”','“Are you relieving me? You could just say the word.”'],say:'You are relieved'},
 {n:'Mother Cinder',cls:5,race:6,lines:['“I left the bread in. That is how it started, the whole Rift. Please don’t tell them.”'],say:'I won’t tell them'},
 {n:'The Bun Seller',cls:6,race:7,lines:['“Everybody buried here was a saint or a king. I sold buns.”','“They were very good buns. Somebody ought to know.”'],say:'Now somebody does'}]
export const ghostDye=43
// --- The shapes ---
// Rows are [shape, colour, x, y, z, width, height, depth, rx, ry, rz], with the front toward +Z.
const wood='#6f4630',bark='#4d3222',stone='#7c828f',pale='#a9afbb',iron='#48505f',brass='#c99340',moss='#5d7a42'
const shapes={
 mask:on=>[['tube',wood,0,1,0,.16,2.1,.16,0,0,.04],['nut',moss,0,.1,0,.9,.35,.9],['box',bark,0,1.25,.06,.8,.1,.1,0,0,-.05],...on?[['nut','#c9642a',0,1.78,.16,.62,.66,.24],['cone','#c9642a',0,1.6,.36,.34,.52,.3,1.35],['ball','#201a1e',0,1.58,.62,.1,.09,.09],['ball','#f6ead4',-.17,1.6,.24,.26,.3,.16],['ball','#f6ead4',.17,1.6,.24,.26,.3,.16],...[-1,1].flatMap(s=>[['cone','#c9642a',s*.24,2.16,.12,.26,.42,.12,0,0,-s*.22],['cone','#2a1c18',s*.24,2.14,.17,.14,.26,.06,0,0,-s*.22],['gem','#ffd23a',s*.15,1.84,.3,.13,.09,.06,0,0,s*.35]])]:[]],
 lantern:on=>[['tube',wood,-.35,1.15,0,.14,2.3,.14],['box',wood,0,2.2,0,.85,.1,.1],['nut',stone,-.35,.12,0,.8,.4,.8],['nut',stone,.5,.1,.3,.5,.3,.4,1],...on?[['tube',iron,.3,2.02,0,.03,.3,.03],['cone',iron,.3,1.82,0,.44,.24,.44],['gem','#b8fff0',.3,1.5,0,.24,.42,.24],['tube',iron,.3,1.24,0,.4,.08,.4],...[0,1,2,3].map(k=>['box',iron,.3+.17*cos(k*PI/2+.78),1.5,.17*sin(k*PI/2+.78),.03,.5,.03])]:[]],
 glass:on=>[['nut',stone,0,.36,0,1.5,.95,1.2,.2,.5],['nut',pale,.1,.74,0,1,.34,.8,0,1],['ball','#eef6fb',-.4,.72,.2,.7,.2,.5],...on?[['tube',brass,0,.96,0,.5,.07,.5],['tube',brass,0,1.72,0,.5,.07,.5],['cone','#bfe6f5',0,1.15,0,.36,.36,.36],['cone','#bfe6f5',0,1.51,0,.36,.36,.36,PI],['cone','#ffd35a',0,1.56,0,.3,.22,.3,PI],...[0,1,2].map(k=>['tube',brass,.21*cos(k*2.1),1.34,.21*sin(k*2.1),.035,.76,.035])]:[]],
 stone:on=>[['ball',moss,0,.02,0,1.7,.3,1.5],['nut',stone,-.7,.12,.1,.5,.3,.5],...on?[['box','#b8b4cc',0,.55,0,.66,.9,.34],['tube','#b8b4cc',0,1,0,.66,.34,.66,PI/2],['tube','#3a3654',0,.72,.18,.3,.03,.42,PI/2],['tube','#b8b4cc',0,.72,.19,.15,.04,.26,PI/2],['box','#3a3654',0,.34,.18,.36,.05,.02]]:[['box','#8c7a5c',0,.06,0,.7,.08,.4]]],
 purse:on=>[['nut',stone,0,.3,0,1.4,.75,1.1,0,.4],['nut',pale,0,.56,0,1,.3,.8,0,1.3],...on?[['ball','#9a4a2c',0,.94,0,.72,.66,.6],['cone','#9a4a2c',0,1.32,0,.44,.36,.38],['ball','#b85c36',0,1.5,0,.46,.16,.4],['tube','#e8c04e',0,1.3,0,.3,.07,.28],['box','#2a1410',0,.94,.28,.44,.1,.07],...[-.14,0,.14].map(x=>['box','#fff6e0',x,.975,.31,.08,.06,.04]),['ball','#ffc845',.36,.75,.3,.16,.04,.16,.3],['ball','#ffc845',-.4,.73,.24,.16,.04,.16]]:[]],
 shadow:on=>[['tube',bark,-1.2,1.2,-.9,.34,2.4,.34,0,0,-.08],['tube',bark,-1,2.3,-.9,.16,1.3,.16,0,0,-.8],['tube',bark,-1.5,2.4,-.9,.14,1.2,.14,0,0,.6],['nut',moss,-1.2,.1,-.9,1.2,.5,1.1],...on?[['ball','#0d0a18',0,.05,1,.5,.03,.56],['box','#0d0a18',0,.045,.3,.62,.03,1],['box','#0d0a18',-.22,.045,-.6,.22,.03,1],['box','#0d0a18',.22,.045,-.6,.22,.03,1],['box','#0d0a18',-.55,.045,.55,.16,.03,.9,0,.9],['box','#0d0a18',.5,.045,.2,.16,.03,.9,0,-.3]]:[]],
 heart:on=>[...Array.from({length:8},(_,k)=>['nut',k%2?stone:'#575c68',.72*sin(k*PI/4),.18,.72*cos(k*PI/4),.52,.46,.46,k,k]),['tube','#2a2529',0,.1,0,1.25,.14,1.25],['tube',bark,-.2,.22,.1,.14,.9,.14,1.5,.5],['tube',bark,.2,.22,-.1,.14,.9,.14,1.5,1.9],...on?[['gem','#ff7a2a',0,.5,0,.5,.56,.44,.2,.4],['gem','#ffcf5a',.05,.53,.06,.28,.34,.28,.6,.2],['nut','#2c2022',-.1,.4,.1,.34,.28,.3]]:[]],
 page:on=>[['nut','#d9cdb2',0,.34,0,1.3,.85,1,0,.5],['nut','#f0e8d4',0,.62,0,1.05,.34,.8,0,1.2],...on?[['box','#fffaf0',0,.86,.02,.62,.03,.8,.12,.25,.05],['box','#fffaf0',.24,.93,.3,.3,.02,.26,-.5,.25,.3],['nut',stone,-.12,.96,-.16,.3,.2,.24]]:[]]}
export function oddModel(id,on){const m=build(shapes[id](on));m.name='odd-'+id;return m}
// The milestone where the hero left it.
export const markModel=()=>build(shapes.stone(true).slice(2))

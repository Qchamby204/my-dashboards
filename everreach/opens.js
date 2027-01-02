// The level each part of the game opens at, one thing to a level, and the card that introduces it.
// Heroes who had something before it moved keep it: settleGates() writes those down in `early` once.
import {land} from './lore.js'
export const gate={door:4,boast:6,stone:8,trail:9,hunt:11,arena:12,word:13,hall:14,odd:16,stalk:17,rift:20}
const was={door:5,boast:5,stone:8,trail:5,hunt:10,arena:10,word:8,hall:10,odd:12,stalk:15,rift:20}
export const opensAt=(p,k)=>p.early?.includes(k)?1:gate[k]
export const opened=(p,k)=>p.level>=opensAt(p,k)
const keys=Object.keys(gate),known=a=>Array.isArray(a)?keys.filter(k=>a.includes(k)):[]
// A hero met for the first time by this file has seen whatever is already open to them.
export function settleGates(p){
 p.early=known(p.early)
 if(!Array.isArray(p.shown)){p.early=p.level<60?keys.filter(k=>p.level>=was[k]&&p.level<gate[k]):[];p.shown=keys.filter(k=>opened(p,k))}
 else p.shown=known(p.shown)
}
export const shown=(p,k)=>{if(!p.shown.includes(k))p.shown.push(k)}
// What the hero should be told about now, the oldest first. A trial hero is told nothing.
export const nextIntro=p=>p.trial||!Array.isArray(p.shown)?null:keys.find(k=>opened(p,k)&&!p.shown.includes(k))||null
// name, what it is, the button that leads there. {land} is where the hero stands.
const intro={
 door:['A door is talking about you','There is a door in every land that talks. The one in {land} wants something silly before it opens, and it has already formed an opinion of you.','Lead me there'],
 boast:['Say it out loud','Before a dungeon you can now boast about how you will win it. Gold goes on the table. If you are right, more comes back.','See the boasts'],
 stone:['A stone that hums','One old stone stands in every land. Lay a hand on it and its blessing stays with you until you touch another.','Lead me there'],
 trail:['Keep your eyes open','Foes, trees and fish sometimes have a torn page on them. Each page is a clue, and the last one is buried on top of a chest.',''],
 hunt:['Somebody is counting','A long hunt is one creature and a number. Finish one and the next pays better. There is no clock.','See the hunts'],
 arena:['They are selling tickets','The Arena has nine ranks and very short fights. At the moment your name there is “somebody new”.','See the Arena'],
 word:['A wall with one word on it','Old words are carved on black walls. Learn one and you can shout it: hold the attack button, then let go.','Lead me there'],
 hall:['Somebody left you a very long room','It is empty, and it echoes. Whatever you win goes up on the walls by itself. So does whatever you have won already.','See the hall'],
 odd:['It was not there yesterday','Eight strange things are lying about the world. Each breaks one rule. You can carry one at a time, if it lets you.','Lead me there'],
 stalk:['People are asking for you by name','Eight hunters in famous armour will take money to find you. You pick who gets the job. Win, and you can wear the look of what they wore.','See who is out there'],
 rift:['The air tears at dusk','A rift opens near town every night and closes at dawn. Go in, close it, and keep one stone for your gear.','']}
export const introHTML=(k,i,btn)=>'<p>'+intro[k][1].replace('{land}',land[i])+'</p><div class="row">'+(intro[k][2]?btn('intro-'+k,intro[k][2],'btn')+btn('close','Later'):btn('close','Good to know','btn'))+'</div>'
export const introName=k=>intro[k][0]

// The card that greets a hero who has been away for a day or more: what they were doing, where that is, what else was
// under way, and what has changed in the game. It closes with a tap and never comes up twice for the same absence.
import {opensAt} from './opens.js'
import {land} from './lore.js'
import {huntLine} from './hunts.js'
import {rankOf,arenaLevel} from './ladder.js'
import {skills,ids,level,xpFor,craft} from './skills.js'
const day=864e5
export const awayFor=(p,now=Date.now())=>p.trial||!(p.savedAt>0)?0:Math.max(0,now-p.savedAt)
export const due=(p,now=Date.now())=>awayFor(p,now)>=day&&(p.played||0)>120
export const sinceText=ms=>{const n=Math.floor(ms/day);return n<2?'yesterday':n<14?n+' days ago':n<60?Math.floor(n/7)+' weeks ago':Math.floor(n/30)+' months ago'}
// What is new, the latest first. Add a line here with every release players would notice. `on` is the day it went live.
export const news=[
 {on:'2027-01-02',n:'Interrupt enemy attacks',t:'A gold bar fills while an enemy prepares an attack. From level 20, tap your glowing interrupt before it is full. Ordinary enemies count for the quest too.'},
 {on:'2027-01-02',n:'Boxes that stay closed',t:'Tap the cross on the quest or the skill box and it stays away. The skill box comes back under Settings, Skill progress box.'},
 {on:'2027-01-02',n:'Every land has a second chapter',t:'Eight new stories about what the first ones left behind. Each opens about four levels after you arrive, and ends the way you choose.'},
 {on:'2027-01-02',n:'One new thing at a time',t:'New things to do now open one level at a time, each with a short card. Your hero keeps everything already open.'},
 {on:'2027-01-02',n:'Exploring makes you stronger',t:'Secret places, treasure trails, talking doors, strange things and ranked Arena fights now give experience.'},
 {on:'2027-01-02',n:'Shorter pages',t:'The Journal starts with the quest you follow. Settings have their own page in More.'},
 {on:'2027-01-02',n:'Backup reminders',t:'The title screen shows your last backup, and the game asks for a new one every five levels.'},
 {on:'2027-01-02',n:'Something under the dungeons',t:'From level 40, look twice at the hidden rooms. In three of them, warm air comes up through the floor.'},
 {on:'2027-01-02',n:'Night rifts',t:'From level 20 the air tears open near town at dusk. Close the rift and keep a stone with a small power for your gear.'},
 {on:'2027-01-02',n:'Your trophy hall',t:'From level 14. Heads, fish, armour, weapons and capes go up as you win them. In More, under Challenges.'},
 {on:'2027-01-02',n:'Real hoods and helms',t:'Every ordinary head piece now shows. Hide it under Hero, Gear, My look if you would rather see your hair.'},
 {on:'2027-01-02',n:'The Proving',t:'One trial for your class at level 60, in lent gear. Win and your legendary weapon takes a black form. In More, under Challenges.'},
 {on:'2027-01-02',n:'A dinner in masks',t:'From level 53 a black coach waits outside Dawnspire. Six guests, and one of them is lying.'},
 {on:'2027-01-02',n:'Eight doors that talk',t:'One in each land, from level 4. Each wants something silly before it opens. Your journal says where.'},
 {on:'2027-01-02',n:'Eight strange things',t:'From level 16. Each breaks a rule of the game, and you carry one at a time.'},
 {on:'2027-01-02',n:'Travel to camps',t:'Tap a camp you have rested at on the map, then Travel here.'},
 {on:'2027-01-02',n:'Long hunts',t:'One creature, a number, and a row to keep going. In More, under Challenges, from level 11.'},
 {on:'2027-01-02',n:'A pet of your own',t:'Say hello to a town cat or dog and it can come with you. It points at hidden things.'},
 {on:'2027-01-02',n:'A task book for every land',t:'Each finished page improves that land’s cape. In More, under Field notes.'},
 {on:'2027-01-01',n:'Skills you can watch',t:'Your hero now skins, smiths, sews, cooks and brews in front of you. Hold a finger on a tree or a rock to see what you can do.'},
 {on:'2027-01-01',n:'The Arena and the Words of Dawn',t:'Nine ranks on the sand, and eight words to shout.'},
 {on:'2027-01-01',n:'A fourth attack for everyone',t:'From level 7, and it costs nothing.'}]
export const since=(p,list=news)=>list.filter(a=>Date.parse(a.on+'T23:59:59Z')>p.savedAt).slice(0,3)
// The skill nearest to its next level.
export function closest(p){
 const c=craft(p),near=ids.map(k=>{const l=level(p,k),a=xpFor(l),b=xpFor(l+1);return {k,l,left:b-c.xp[k],share:(c.xp[k]-a)/(b-a)}}).filter(q=>q.l>1&&q.l<99).sort((a,b)=>b.share-a.share)[0]
 return near?.share>.6?skills[near.k].n+' is close to level '+(near.l+1):''
}
export function underWay(p){
 const r=rankOf(p),t=p.trail
 return [huntLine(p)&&!p.hunt.track&&'Long hunt: '+huntLine(p),t?.steps?.length&&'Treasure trail: clue '+((t.at||0)+1)+' of '+t.steps.length,p.night?.at>0&&'The Long Night waits at wave '+(p.night.at+1),
  p.level>=opensAt(p,'arena')&&r>0&&r<9&&'The Arena: '+r+' of 9 ranks won',closest(p),p.caches>0&&(p.caches===1?'A keeper’s cache is waiting to be opened':p.caches+' keeper’s caches are waiting to be opened')].filter(Boolean).slice(0,4)
}
// task = [name, what to do], where = '240 m' or ''
export function cardHTML(p,i,task,where,btn){
 const rest=underWay(p),fresh=since(p)
 return '<p>You were last here '+sinceText(awayFor(p))+'. You are level '+p.level+', in '+land[i]+'.</p><div class="tile following"><small>You were doing this</small><h3>'+task[0]+'</h3><p>'+task[1]+(where?' · '+where:'')+'</p></div>'+
  (rest.length?'<h3>Also under way</h3><ul class="away">'+rest.map(a=>'<li>'+a+'</li>').join('')+'</ul>':'')+
  (fresh.length?'<h3>New since then</h3><ul class="away">'+fresh.map(a=>'<li><b>'+a.n+'.</b> '+a.t+'</li>').join('')+'</ul>':'')+
  '<div class="row">'+btn('close','Carry on','btn')+btn('Journal','Open the journal')+'</div>'
}

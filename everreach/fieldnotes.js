// A record of everything a hero has noticed that had nothing to do with fighting.
import {land} from './lore.js'
import {people} from './folk.js'
import {pets} from './pets.js'
import {tales} from './firesides.js'
import {names,bonds,bondOf} from './bonds.js'
// Two sights in each region: the animal first, then the bird.
export const sights=[
 [['Meadow hare','Sits up to look at you before deciding.'],['Barleyfinch','Eats what Hanne drops at lunch.']],
 [['Copper fox','Same colour as the leaves, and knows it.'],['Kiln crow','Steals wire. Nobody knows what it is building.']],
 [['Snowshoe hare','You will see the ears first.'],['Rime grouse','Sleeps under the snow with its feet out.']],
 [['Starhorn deer','The antlers brighten after dark.'],['Dusk dove','Flies in circles when a star falls.']],
 [['Goldhorn gazelle','Nobody has ever been first to see one.'],['Dune grouse','Carries water home in its feathers.']],
 [['Russet deer','Walks the paths before they move.'],['Painted parrot','Repeats the last thing Rook said.']],
 [['Emberback','A lizard that naps on lava, tail in.'],['Ash raven','Leaves the only clean footprints in the Rift.']],
 [['Dawn stag','White until the sun comes up, then gold.'],['Stair dove','Has climbed higher than most heroes.']]]
export const sightID=(zone,bird)=>zone*2+(bird?1:0)
export function tally(p,i){
 const met=(p.met||[]).filter(k=>k.startsWith(i+'/')).length
 return {animal:!!p.sights?.includes(sightID(i,0)),bird:!!p.sights?.includes(sightID(i,1)),pet:!!p.pets?.includes(i),met,folk:people[i].length,lantern:!!p.fests?.includes(i),fire:!!p.fires?.includes(i)}
}
export const finished=(p,i)=>{const c=tally(p,i);return c.animal&&c.bird&&c.pet&&c.lantern&&c.fire&&c.met>=c.folk}
export const noticed=p=>land.reduce((n,_,i)=>{const c=tally(p,i);return n+c.animal+c.bird+c.pet+c.lantern+c.fire+c.met},0)
export const everything=land.length*5+people.flat().length
// Pays once for each finished page. Returns the region just completed, or -1.
export function closePage(p){
 for(let i=0;i<land.length;i++)if(!p.pages?.includes(i)&&finished(p,i)){(p.pages??=[]).push(i);return i}
 return -1
}
const mark=(done,title,note)=>'<li class="'+(done?'seen':'')+'"><b>'+title+'</b><small>'+note+'</small></li>'
export function notesHTML(p,here){
 const order=[here,...land.map((_,i)=>i).filter(i=>i!==here)]
 return '<div class="flow notes"><div><h2>Field notes</h2><p>'+noticed(p)+' of '+everything+' noticed. Stand still a short way from an animal to write it down. It will bolt if you run at it. Finish a page for experience and gold.</p></div><div class="pages">'+order.map(i=>{
  const c=tally(p,i),whole=p.pages?.includes(i)||finished(p,i),[[beast,about],[bird,song]]=sights[i],open=p.zones?.includes(i)??true
  return '<section class="tile'+(whole?' whole':'')+'"><b>'+land[i]+(whole?' · Page finished':'')+'</b>'+(open?'<ul>'+
   mark(c.animal,c.animal?beast:'An animal in the fields',c.animal?about:'Look beyond the edge of town.')+mark(c.bird,c.bird?bird:'A flock on the ground',c.bird?song:'They feed by day, in fair weather.')+
   mark(c.pet,c.pet?pets[i].name:'A '+pets[i].kind+' in town',c.pet?'Greeted and approved of.':'Say hello.')+mark(c.met>=c.folk,'People · '+c.met+' of '+c.folk,c.met>=c.folk?'You know everyone here.':'Bards come out in the evening.')+
   mark(c.lantern,'Lantern night',c.lantern?'You sent one up.':'Be in town on a clear evening.')+mark(c.fire,c.fire?tales[i].name:'A fireside tale',c.fire?'Told by '+tales[i].who+'.':'Visit the road camp after dark.')+'</ul>':'<small>You have not been here yet.</small>')+'</section>'}).join('')+'<section class="tile"><b>Friends on the road</b><ul>'+names.map(n=>{const k=bondOf(p,n),all=bonds[n].length;return mark(k>=all,n,k>=all?'A true friend.':k?k+' of '+all+' parts of their story heard.':'Ask them to travel with you.')}).join('')+'</ul></section></div></div>'
}

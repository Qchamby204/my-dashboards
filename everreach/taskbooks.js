// A task book for every land: four pages of five things to do there, from a newcomer's first hour to what only a
// local would bother with. Each finished page improves the land's own cape. Most of it is read from what the save
// already knows, so old heroes open their books half filled. Also the prizes for how much of everything is found.
//   p.local = {land: {beast, second, sky, gather, bounty, hunt}}     p.books = {land: pages finished 0..4}
//   p.shown = prizes taken for the collection, 0..4
import {land,beasts,seconds,rare,keepers} from './lore.js'
import {contract} from './contracts.js'
import {standing,ranks} from './standing.js'
import {secretsIn,secretsFound} from './secrets.js'
import {pets} from './pets.js'
import {fishList} from './fishing.js'
import {grantTint,tints} from './tints.js'
const {min,max,floor}=Math
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},whole=(v,a,b)=>min(b,max(a,floor(Number(v)||0)))
export const pages=['Newcomer','Regular','Local','Legend']
// What the sky or the hour has to be doing for the fights that count on page two.
const dark=c=>c.hour>=20||c.hour<5,sky=(...k)=>c=>k.includes(c.sky)
export const moods=[['after dark',dark],['in the rain',sky('rain','storm')],['while it snows',sky('snow','blizzard')],['under the stars',dark],['in full daylight',c=>c.hour>=9&&c.hour<17],['in rain or mist',sky('rain','storm','mist')],['while ash falls',sky('ash','firestorm')],['before the morning is over',c=>c.hour>=5&&c.hour<11]]
const counts=['beast','second','sky','gather','bounty','hunt']
const many=i=>i?beasts[i]+'s':'Briarwolves'
// The cape of each land, and how often it turns up one more while you gather there.
export const bookCape=i=>'land'+i
export const bonusOf=n=>n*.05
export function mendBooks(h){
 if(h.local!=null){const o=obj(h.local);h.local={};for(const i in o)if(/^[0-7]$/.test(i)){const q=obj(o[i]);h.local[i]={};for(const k of counts)if(q[k])h.local[i][k]=whole(q[k],0,1e5)}}
 if(h.books!=null){const o=obj(h.books);h.books={};for(const i in o)if(/^[0-7]$/.test(i)&&whole(o[i],0,4))h.books[i]=whole(o[i],0,4)}
 if(h.shown!=null)h.shown=whole(h.shown,0,4)
}
export function note(p,i,key,n=1){if(!land[i])return;const q=(p.local=obj(p.local))[i]=obj(p.local[i]);q[key]=whole(q[key],0,1e5)+n}
// Something fell in the open. c = {hour, sky}
export function noteKill(p,e,c){
 if(e.name===beasts[e.i])note(p,e.i,'beast')
 if(e.name===seconds[e.i])note(p,e.i,'second')
 if(moods[e.i]?.[1](c))note(p,e.i,'sky')
}
const t=(text,n,of=1)=>({text,n:min(of,Number(n)||0),of,done:n>=of})
export function book(p,i){
 const q=obj(p.local?.[i]),has=(list,v)=>!!p[list]?.includes?.(v),fish=fishList.filter(f=>f.i===i),caught=f=>whole(p.fishing?.records?.[f.id]?.count,0,1e5),req=[i*2,i*2+1].filter(n=>p.requests?.visits?.[n]===true).length,secret=secretsIn(i).length
 const list=[
  [t('Defeat 15 '+many(i),q.beast,15),t('Look out over '+land[i]+' from the lookout',has('scouted','scout'+i)),t('Say hello to '+pets[i].name+' in town',has('pets',i)),t('Gather 10 times here: wood, ore, herbs, hides or fish',q.gather,10),t('Finish a bounty here',q.bounty)],
  [t('Defeat '+rare[i],has('rares',i)),t('Defeat 12 enemies '+moods[i][0],q.sky,12),t('Catch three kinds of fish in the pool',fish.filter(f=>caught(f)).length,3),t('Find the lost coffer',has('found',i)),t('Gather 50 times here',q.gather,50)],
  [t('Defeat '+keepers[i],has('bosses',i)),t('Defeat 15 '+seconds[i]+'s',q.second,15),t('Finish every step of the side quest “'+contract(p,i).name+'”',!!contract(p,i).done),t('Find the hidden landmark',has('far',i)),t('Find all '+secret+' secret places',secretsFound(p,i),secret)],
  [t('Finish a long hunt here',q.hunt),t('Catch the legendary fish',!!caught(fish.find(f=>f.rank===3)||{})),t('Settle both local requests',req,2),t('Become '+ranks[4]+' in town',standing(p,i).rank>=5),t('Gather 200 times here',q.gather,200),t('Defeat '+keepers[i]+' with the world set to Grim',!!p.grim?.includes(i))]]
 return list.map((tasks,k)=>({name:pages[k],tasks,done:tasks.every(a=>a.done),paid:whole(p.books?.[i],0,4)>k}))
}
export const pageGold=(i,k)=>Math.round([60,140,300,700][k]*(1+i*.35))
// Hands out every finished page in order. Answers the new ones.
export function settle(p,i){
 const won=[];let n=whole(p.books?.[i],0,4)
 for(const q of n<4?book(p,i).slice(n):[]){if(!q.done)break;const gold=pageGold(i,n);p.gold+=gold;won.push({i,page:n,gold});n++}
 if(won.length)(p.books=obj(p.books))[i]=n
 return won
}
export const wholeBooks=p=>land.every((_,i)=>whole(p.books?.[i],0,4)===4)
// One more find in twenty for each page, in the cape's own land only.
export const bookLuck=(p,i,rnd=Math.random)=>p.craft?.cape===bookCape(i)&&rnd()<bonusOf(whole(p.books?.[i],0,4))?1:0
// --- The collection: everything in Field notes except the titles, which depend on it ---
export const prizes=[{at:25,n:tints[38].name+' dye',dye:38},{at:50,n:tints[39].name+' dye',dye:39},{at:75,n:'The title The Collector, and 2,000 gold',gold:2000},{at:100,n:'The Cloak of Everything',cape:'atlas'}]
export const shareOf=pages=>{const all=Object.entries(pages).filter(([k])=>k!=='Feats').flatMap(a=>a[1]),got=all.filter(r=>r.done).length;return {got,of:all.length,pct:Math.floor(got/all.length*100)}}
export function claim(p,pages){
 const {pct}=shareOf(pages),won=[];let n=whole(p.shown,0,4)
 while(n<4&&pct>=prizes[n].at){const q=prizes[n++];if(q.dye!=null)grantTint(p,q.dye);if(q.gold)p.gold+=q.gold;won.push(q)}
 if(won.length)p.shown=n
 return won
}
export function prizeHTML(p,pages){
 const {got,of,pct}=shareOf(pages),n=whole(p.shown,0,4)
 return '<div class="tile museum"><b>'+got+' of '+of+' found · '+pct+'%</b><div class="track"><i style="width:'+pct+'%"></i>'+prizes.map((q,k)=>'<u class="'+(k<n?'on':'')+'" style="left:'+q.at+'%"></u>').join('')+'</div><ul>'+prizes.map((q,k)=>'<li class="'+(k<n?'on':'')+'"><b>'+q.at+'%</b> '+q.n+'</li>').join('')+'</ul></div>'
}
export function bookHTML(p,i){
 const all=book(p,i),n=whole(p.books?.[i],0,4)
 return '<div class="lands">'+land.map((l,k)=>'<button class="edge" data-land="'+k+'" aria-pressed="'+(k===i)+'">'+l+' <small>'+whole(p.books?.[k],0,4)+'/4</small></button>').join('')+'</div><h3>The book of '+land[i]+'</h3><p>'+(n?'You have its cape, page '+n+' of 4'+(n<4?'. The next page makes it finer.':'. It is as fine as it gets.')+' Worn in '+land[i]+', it turns up one more find '+Math.round(bonusOf(n)*100)+' times in 100.':'Finish a page for the cape of '+land[i]+'. Every page after that makes it finer, and luckier for gathering here.')+'</p>'+
 all.map((q,k)=>'<section class="tile page'+(q.paid?' whole':k===n?' open':'')+'"><b>'+(k+1)+' · '+q.name+(q.paid?' · Finished':'')+'</b><ul>'+q.tasks.map(a=>'<li class="'+(a.done?'seen':'')+'">'+a.text+(a.of>1&&!a.done?' <em>'+a.n+'/'+a.of+'</em>':'')+'</li>').join('')+'</ul><small>'+(k?'A finer cape':'The cape of '+land[i])+' and '+pageGold(i,k)+' gold</small></section>').join('')
}

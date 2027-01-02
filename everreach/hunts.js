// Long hunts. The huntmaster names one creature and a number. Finish it, ask for the next, and every tenth hunt
// in a row pays five times over. While a hunt is on, a kill can bring out the oldest of that kind.
// Hunts pay points, gold and looks. Experience comes only from the kills themselves.
//   p.hunt = {task: {i, second: 0|1, left, of}, streak, best, done, points, dry: kills since the last old one,
//             lure: 1 the next kill brings it, cloak: 1 bought}
import {gate,opensAt} from './opens.js'
import {land,levels,beasts,kinds,seconds,secondKinds} from './lore.js'
import {tints,owns,grantTint} from './tints.js'
const {min,max,floor}=Math
export const huntLevel=gate.hunt
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},whole=(v,a,b)=>min(b,max(a,floor(Number(v)||0)))
export const huntOf=p=>p.hunt=obj(p.hunt)
export const quarry=k=>k.second?seconds[k.i]:beasts[k.i]
export const plural=(k,n=2)=>{const s=quarry(k);return n===1?s:s==='Briarwolf'?'Briarwolves':s+'s'}
// The oldest of each kind, first of the land's beast and then of its second creature.
export const elders=[['Grandfather Briar','The Hedge That Walks'],['Kilnbreaker','The First Spark'],['Winter’s Own Claw','The Shut Gate'],['The Shard Mother','The Last Hour'],['The Sun’s Mane','Old Moneybags'],['Green Patience','The Mushroom King'],['The Forge Hog','Coalmother'],['Noon','The Ninth Halo']]
export function mendHunt(h){
 if(h.hunt==null)return
 const q=obj(h.hunt),k=obj(q.task),o=h.hunt={streak:whole(q.streak,0,1e5),best:whole(q.best,0,1e5),done:whole(q.done,0,1e5),points:whole(q.points,0,1e6),dry:whole(q.dry,0,1e5)}
 o.best=max(o.best,o.streak)
 if(Number.isInteger(k.i)&&k.i>=0&&k.i<8&&k.left>0)o.task={i:k.i,second:k.second?1:0,of:whole(k.of,1,99),left:whole(k.left,1,99)}
 for(const f of ['lure','cloak','track'])if(q[f])o[f]=1
}
// Lands worth hunting in: near the hero's level, and any of them at 60.
export const grounds=p=>{const open=land.map((_,i)=>i).filter(i=>p.level>=levels[i]&&(p.trial||p.zones?.includes(i)||!i));return p.level>=60?open:open.slice(-2)}
// The second creature of a land comes one to a pack, so fewer of them are asked for.
export function newHunt(p,rnd=Math.random){
 const q=huntOf(p),was=q.task,all=grounds(p).flatMap(i=>[0,1].map(second=>({i,second}))).filter(k=>!(was&&was.i===k.i&&was.second===k.second)),k=all[floor(rnd()*all.length)]
 const of=k.second?8+floor(rnd()*5):(p.level<30?20:26)+floor(rnd()*15);q.task={...k,of,left:of};delete q.lure;return q.task
}
export const isQuarry=(p,e)=>{const k=p.hunt?.task;return !!k&&e.i===k.i&&e.name===quarry(k)}
// One in sixty, and never more than a hundred and twenty kills without one.
export const elderOdds=1/60,elderLimit=120
export const pointsFor=n=>n%50===0?150:n%10===0?50:10
export const huntGold=p=>60+p.level*14
export const elderPoints=8
// A quarry fell. Answers what follows from it.
export function huntKill(p,e,rnd=Math.random){
 const q=huntOf(p)
 if(e.elder){q.points=(q.points||0)+elderPoints;q.elders=whole(q.elders,0,1e5)+1;return {elder:true,points:elderPoints}}
 if(!isQuarry(p,e))return null
 const k=q.task;k.left--;q.dry=(q.dry||0)+1
 const old=!!q.lure||rnd()<elderOdds||q.dry>=elderLimit;if(old){q.dry=0;delete q.lure}
 if(k.left>0)return {left:k.left,of:k.of,old}
 q.streak=(q.streak||0)+1;q.best=max(q.best||0,q.streak);q.done=(q.done||0)+1
 const points=pointsFor(q.streak),gold=huntGold(p);q.points=(q.points||0)+points;p.gold+=gold;delete q.task;delete q.track
 return {done:true,task:k,points,gold,streak:q.streak,marks:p.level>=60?2:0,old}
}
// What only hunters can buy.
export const wares=[
 {id:'swap',n:'A different hunt',t:'Keeps your row going.',cost:15,can:p=>!!p.hunt?.task},
 {id:'lure',n:'Blood lure',t:'Your next kill on this hunt brings out the oldest of its kind.',cost:30,can:p=>!!p.hunt?.task&&!p.hunt.lure},
 {id:'cache',n:'Hunter’s cache',t:'A rare or epic piece for the slot you choose.',cost:60,can:()=>true},
 {id:'green',n:tints[36].name+' dye',t:'For your armour.',cost:80,can:p=>!owns(p,36)},
 {id:'bone',n:tints[37].name+' dye',t:'For your armour.',cost:140,can:p=>!owns(p,37)},
 {id:'cloak',n:'The Huntmaster’s Cloak',t:'Drawn with the mark of the hunt. Wear it from Skills, under Capes.',cost:300,can:p=>!p.hunt?.cloak}]
export function buyWare(p,id){
 const q=huntOf(p),w=wares.find(w=>w.id===id);if(!w||!w.can(p)||(q.points||0)<w.cost)return null
 q.points-=w.cost
 if(id==='swap')newHunt(p)
 if(id==='lure')q.lure=1
 if(id==='cache')p.caches=(p.caches||0)+1
 if(id==='green')grantTint(p,36)
 if(id==='bone')grantTint(p,37)
 if(id==='cloak')q.cloak=1
 return w
}
export const huntLine=p=>{const k=p.hunt?.task;return k?'Defeat '+plural(k)+' in '+land[k.i]+' · '+(k.of-k.left)+'/'+k.of:''}
export const nextBig=p=>10-(p.hunt?.streak||0)%10
// The one that answers. Bigger, harder and worth stopping for.
export const elderUnit=(p,k,at,level)=>({...at,i:k.i,enemy:true,elder:true,as:quarry(k),name:elders[k.i][k.second],kind:(k.second?secondKinds:kinds)[k.i],level:min(level+1,60),factor:4.5,force:1.3,share:3})
export function huntCard(p,btn,face=()=>''){
 if(p.level<opensAt(p,'hunt'))return '<div class="tile huntCard"><span class="eyebrow">Opens at level '+huntLevel+'</span><b>Long hunts</b><p>One creature, a set number, and a reward that grows with every hunt you finish in a row.</p></div>'
 const q=huntOf(p),k=q.task,n=q.streak||0,pts=q.points||0
 return '<div class="tile huntCard"><span class="eyebrow">'+(n?n+(n===1?' hunt':' hunts')+' in a row':'Long hunts')+' · '+pts+' points</span><b>'+(k?(k.of-k.left)+' of '+k.of+' '+plural(k):'Ask for a hunt')+'</b>'+
  (k?'<div class="huntNow">'+face(k)+'<div><span class="meter" role="img" aria-label="'+(k.of-k.left)+' of '+k.of+'"><i style="width:'+(k.of-k.left)/k.of*100+'%"></i></span><small>'+land[k.i]+(q.lure?' · The lure is out':'')+'</small></div></div>':'<p>You get one creature and a number. There is no time limit.</p>')+
  '<div class="huntRow" role="img" aria-label="'+n%10+' of 10 towards the big one">'+Array.from({length:10},(_,j)=>'<i class="'+(j<n%10?'on':j===9?'big':'')+'"></i>').join('')+'</div><p>This one pays '+pointsFor(n+1)+' points and '+huntGold(p)+' gold. '+(nextBig(p)===1?'It is the tenth, so it pays five times over.':'The big one is '+(nextBig(p)-1)+' after it.')+' About one kill in sixty brings out the oldest of its kind.</p><div class="row">'+(k?btn('hunt-go',q.track?'Stop following':'Follow','btn')+btn('hunt-drop','Give up this hunt'):btn('hunt-new','Ask for a hunt','btn'))+'</div>'+
  '<details class="huntShop"><summary>Spend your points</summary>'+wares.map(w=>{const can=w.can(p),own=!can&&['green','bone','cloak'].includes(w.id);return '<div class="ware"><div><b>'+w.n+'</b><small>'+w.t+'</small></div>'+(own?'<em>Yours</em>':btn('hunt-b'+w.id,w.cost+' points','edge',can&&pts>=w.cost?'':'disabled'))+'</div>'}).join('')+'</details></div>'
}
export function dropHunt(p){const q=huntOf(p);delete q.task;delete q.track;delete q.lure;q.streak=0}

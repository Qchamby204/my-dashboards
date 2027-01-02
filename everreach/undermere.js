// Undermere, the country underneath. Three dungeons have a hole in the floor of their hidden room, and no quest says so.
// Rules and words are here; the place itself is in underland.js.
//   p.under = {ways: [land whose lift runs], took: [treasure ids], fish: {id: heaviest in grams}, day: last day of bed gold,
//              woke: times the Sleeper woke, done: true once the whole list is paid}
import {land,levels} from './lore.js'
import {grantTint,tints} from './tints.js'
import {add} from './skills.js'
const {floor,max,min,round}=Math
export const underLevel=40
// The land, where the hole is in its dungeon, and which lift stands at the bottom.
export const ways=[{i:2,hole:[17.6,-21.4]},{i:4,hole:[19,-19.6]},{i:6,hole:[22.5,-36.4]}]
export const wayOf=i=>ways.findIndex(w=>w.i===i)
export const treasures=[
 {id:'bell',n:'The Cracked Bell',tint:'#ffd27a',say:'It hung round its neck once. Somebody down here must have tied it on, and run.',pay:'3 order marks'},
 {id:'crown',n:'A Crown for Nobody',tint:'#8fffe0',say:'Far too small for the Sleeper, and far too big for you. It glows where you touch it.',pay:'The '+tints[45].name+' dye'},
 {id:'lamp',n:'The Lamp It Sleeps By',tint:'#bfa2ff',say:'It is still warm. You have a feeling it was afraid of the dark.',pay:'12 of the best ore there is'}
]
export const blindFish=[
 {id:'anna',n:'Pale Anna',say:'No eyes. She turned to look at you anyway.',g:3200},
 {id:'bishop',n:'The Blind Bishop',say:'It opens and closes its mouth as if it were reading to you.',g:7400},
 {id:'mother',n:'Grandmother Eel',say:'You thought it was the lake bed. It thought you were a fly.',g:15800}
]
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
export const underOf=p=>p.under??={ways:[],took:[],fish:{},day:0,woke:0,done:false}
export const today=()=>floor(Date.now()/864e5)
export function findWay(p,i){const u=underOf(p);if(wayOf(i)<0||u.ways.includes(i))return false;u.ways.push(i);return true}
// A lift can also be started from below, once the hero may walk in the land above it.
export const runs=(p,i)=>!!p.under?.ways.includes(i)||!!p.zones?.includes(i)&&p.level>=levels[i]
// What lies by the Sleeper today: the next treasure, then gold from its bed once a day, then nothing.
export const prize=(p,day=today())=>treasures.find(a=>!p.under?.took.includes(a.id))||(p.under?.day!==day?{id:'gold',n:'Gold from its bed',tint:'#ffd27a',say:'It lies on so much of this that it will never count.'}:null)
export function carryOut(p,id,day=today()){
 const u=underOf(p),a=treasures.find(a=>a.id===id)
 if(id==='gold'){if(u.day===day)return null;u.day=day;const gold=25*p.level;p.gold+=gold;return {gold,text:gold.toLocaleString('en')+' gold'}}
 if(!a||u.took.includes(id))return null
 u.took.push(id);u.day=day;const gold=60*p.level;p.gold+=gold;let marks=0
 if(id==='bell')marks=3
 if(id==='crown')grantTint(p,45)
 if(id==='lamp')add(p,'ore',7,12)
 return {gold,marks,text:gold.toLocaleString('en')+' gold · '+a.pay}
}
// About one catch in thirty down there is something with no eyes. The ones still missing come first.
export function blind(p,rnd=Math.random){
 if(rnd()>=1/30)return null
 const u=underOf(p),left=blindFish.filter(f=>!u.fish[f.id]),f=(left.length?left:blindFish)[floor(rnd()*(left.length||3))],grams=round(f.g*(.7+rnd()*.6)),fresh=!u.fish[f.id],best=grams>(u.fish[f.id]||0)
 if(best)u.fish[f.id]=grams
 return {...f,grams,fresh,best}
}
export const tally=p=>{const u=p.under;return u?{ways:u.ways.length,took:u.took.length,fish:blindFish.filter(f=>u.fish[f.id]).length}:{ways:0,took:0,fish:0}}
// The whole list: every way down, every treasure, every fish.
export function settleUnder(p){
 const u=p.under,n=tally(p);if(!u||u.done||n.ways+n.took+n.fish<9)return null
 u.done=true;grantTint(p,46);p.gold+=100*p.level;return {gold:100*p.level,tint:tints[46].name}
}
export function mendUnder(p){
 if(p.under==null)return
 const u=obj(p.under),list=(a,ok)=>[...new Set(Array.isArray(a)?a.filter(ok):[])],n=v=>Number.isFinite(+v)?max(0,floor(+v)):0,fish={}
 for(const f of blindFish){const g=min(99999,n(obj(u.fish)[f.id]));if(g)fish[f.id]=g}
 p.under={ways:list(u.ways,i=>wayOf(i)>=0),took:list(u.took,id=>treasures.some(a=>a.id===id)),fish,day:n(u.day),woke:n(u.woke),done:!!u.done}
}
// Nothing in the journal until the hero has been down there.
export function underCard(p){
 if(!p.under?.ways.length)return ''
 const u=p.under,n=tally(p),heavy=blindFish.filter(f=>u.fish[f.id]).map(f=>f.n+', '+(u.fish[f.id]/1000).toFixed(1)+' kg')
 return '<div class="tile trail" style="--tone:#5fe8cc"><b>Undermere</b><p>'+(u.ways.length===1?'A lift runs down from '+land[u.ways[0]]+', close to the dungeon.':'Lifts run down from '+u.ways.map(i=>land[i]).join(u.ways.length>2?', ':' and ')+', each close to the dungeon.')+(u.ways.length<3?' There are more ways down than that.':'')+'</p><p>Ways '+n.ways+' of 3 · Treasures '+n.took+' of 3 · Blind fish '+n.fish+' of 3</p>'+(heavy.length?'<p>'+heavy.join(' · ')+'</p>':'')+'</div>'
}

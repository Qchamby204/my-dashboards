// Hero storage. The browser holds one list of heroes for every open tab, so a
// write merges with what is there. Unreadable data is set aside, never erased.
import {troves} from './troves.js'
import {arsenal} from './families.js'
import {mendTrail} from './trails.js'
import {mendStalk} from './stalkers.js'
import {mendNight} from './longnight.js'
import {mendOutfits} from './outfits.js'
import {mendDeeds} from './deeds.js'
import {mendWords} from './words.js'
import {mendArena} from './ladder.js'
import {mendHunt} from './hunts.js'
import {mendBooks} from './taskbooks.js'
import {mendPal} from './pal.js'
import {mendDoors} from './talkdoors.js'
import {mendOdd} from './oddities.js'
import {mendDinner} from './masks.js'
import {mendProving} from './proving.js'
import {mendRift} from './rifts.js'
import {mendUnder} from './undermere.js'
import {mendHall} from './trophyhall.js'
export const storage='everreach.dawn.v1'
const spare=storage+'.bak',rescue=storage+'.rescue'
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const num=(v,d=0)=>v!=null&&v!==''&&Number.isFinite(+v)?+v:d
const whole=(v,l,h)=>Math.min(h,Math.max(l,Math.floor(num(v,l))))
// Saved words are drawn as markup in the panels. Backups arrive as files.
const plain=s=>String(s).replace(/[<>&"`]/g,'')
function scrub(v,depth=0){
 if(typeof v==='string')return plain(v)
 if(!v||typeof v!=='object')return typeof v==='number'&&!Number.isFinite(v)?0:v
 if(depth>8)return null
 if(Array.isArray(v))return v.map(a=>scrub(a,depth+1))
 const out={}
 for(const k of Object.keys(v))if(k!=='__proto__')out[plain(k)]=scrub(v[k],depth+1)
 return out
}
const slotNames=['head','shoulders','chest','hands','waist','legs','feet','back','weapon']
function item(i,slot){
 if(!obj(i)||!slotNames.includes(slot??i.slot))return null
 return {...i,slot:slot??i.slot,name:i.name||'Worn gear',tier:whole(i.tier,0,8),rarity:whole(i.rarity,0,4),level:whole(i.level,1,60),ilvl:Math.max(1,num(i.ilvl,1)),...i.plus==null?null:{plus:whole(i.plus,0,10)},...i.made?{made:true}:null,...i.lean==null?null:{lean:(Array.isArray(i.lean)?i.lean:[]).filter(a=>Array.isArray(a)&&typeof a[0]==='string').slice(0,2).map(a=>[a[0],Math.max(-.25,Math.min(.25,num(a[1])))])}}
}
// What towns remember and what the hero has found. Anything unreadable is dropped, never guessed at.
function mendMemory(h){
 for(const k of ['road','falls','spoke','statues','secrets'])if(h[k]!=null&&!obj(h[k]))delete h[k]
 for(const i in h.road){if(!obj(h.road[i])){delete h.road[i];continue}for(const k in h.road[i])if(k!=='last')h.road[i][k]=whole(h.road[i][k],0,1e5)}
 for(const k in h.falls)h.falls[k]=whole(h.falls[k],0,1e5)
 for(const k in h.spoke)h.spoke[k]=num(h.spoke[k])
 for(const k in h.secrets)if(h.secrets[k]!==0&&h.secrets[k]!==1)delete h.secrets[k]
 for(const i in h.statues){const s=h.statues[i];if(!/^[0-7]$/.test(i)||!obj(s)||!obj(s.gear)||!Number.isInteger(s.cls)||s.cls<0||s.cls>8){delete h.statues[i];continue}s.race=whole(s.race,0,8);s.she=whole(s.she,0,1);for(const k in s.gear){const g=item(s.gear[k],k);if(g)s.gear[k]=g;else delete s.gear[k]}}
}
const goodItem=i=>obj(i)&&item(i)
// Return a playable hero, or null when nothing recognisable is left. Fields
// this version does not know are kept for the version that wrote them.
export function mend(raw){
 if(!obj(raw)||!Number.isInteger(raw.cls)||raw.cls<0||raw.cls>8)return null
 const h=scrub(raw)
 h.name=String(h.name||'Aren').slice(0,16);h.race=whole(h.race,0,8);h.she=whole(h.she,0,1);h.spec=whole(h.spec,0,1)
 h.level=whole(h.level,1,60);h.id=h.id||Date.now()+Math.floor(Math.random()*1e6)
 for(const k of ['xp','gold','kills','played','legend','floors'])h[k]=Math.max(0,num(h[k]))
 // Shared kills once paid parts of a coin.
 h.gold=Math.round(h.gold)
 h.x=num(h.x,-270);h.z=num(h.z,120);h.angle=num(h.angle,Math.PI);h.hp=Math.max(1,num(h.hp,1))
 for(const k of ['found','zones','picked','bosses','completed','rares','scouted','clues','hoards','far'])if(!Array.isArray(h[k]))h[k]=[]
 if(!h.zones.length)h.zones=[0]
 const progress=Array.isArray(h.progress)?h.progress:[]
 h.progress=Array.from({length:Math.max(8,progress.length)},(_,i)=>whole(progress[i],0,8))
 const talents=Array.isArray(h.talents)?h.talents:[]
 h.talents=Array.from({length:Math.max(8,talents.length)},(_,i)=>Math.max(0,num(talents[i])))
 for(const k in h.dyed=obj(h.dyed)?h.dyed:{})if(!Number.isInteger(h.dyed[k])||h.dyed[k]<0||h.dyed[k]>43)delete h.dyed[k]
 if(h.unseen!=null){const o=obj(h.unseen)?h.unseen:{};h.unseen={};for(const k of ['back','head','shoulders'])if(o[k]===true)h.unseen[k]=true}
 if(h.steeds!=null&&!Array.isArray(h.steeds))h.steeds=[]
 if(h.steed!=null&&!(Number.isInteger(h.steed)&&h.steed>=0&&h.steed<11))delete h.steed
 if(h.tints!=null&&!Array.isArray(h.tints))h.tints=[]
 for(const k of ['wins','timers','transmog','collection','gear'])if(!obj(h[k]))h[k]={}
 for(const k of ['wins','timers'])for(const n in h[k])h[k][n]=num(h[k][n])
 if(h.relics!=null&&!Array.isArray(h.relics))h.relics=[]
 if(h.talents.reduce((a,b)=>a+b,0)>Math.floor(h.level/2))h.talents.fill(0)
 for(const k of ['marks','caches','bountyDone'])if(h[k]!=null)h[k]=whole(h[k],0,1e6)
 h.maxTier=whole(h.maxTier,1,8)
 if(h.weeks!=null)h.weeks=whole(h.weeks,0,1e4)
 if(h.week!=null&&!obj(h.week))delete h.week
 if(h.missed!=null){const o=obj(h.missed)?h.missed:{};h.missed={};for(const k in o)if(Object.hasOwn(troves,k))h.missed[k]=whole(o[k],0,2)}
 if(h.armless!=null){const o=obj(h.armless)?h.armless:{};h.armless={};for(const k in o)if(Object.hasOwn(arsenal,k))h.armless[k]=whole(o[k],0,3)}
 if(h.pin!=null&&!(obj(h.pin)&&Number.isFinite(h.pin.x)&&Number.isFinite(h.pin.z)))delete h.pin
 if(h.sold!=null)h.sold=(Array.isArray(h.sold)?h.sold:[]).filter(goodItem).map(i=>item(i)).slice(0,12)
 if(h.market!=null){const m=obj(h.market)?h.market:{},lands={};for(const k in obj(m.lands)?m.lands:{})if(Array.isArray(m.lands[k])&&m.lands[k].every(goodItem))lands[k]=m.lands[k].map(i=>({...item(i),hard:Math.max(1,num(i.hard,7))}));h.market={key:String(m.key||''),lands}}
 if(h.sun!=null)h.sun=whole(h.sun,0,24)
 if(h.peril!=null&&![0,1,2].includes(h.peril))delete h.peril
 if(h.grim!=null)h.grim=(Array.isArray(h.grim)?h.grim:[]).filter((k,j,a)=>Number.isInteger(k)&&k>=0&&k<8&&a.indexOf(k)===j)
 mendTrail(h);mendMemory(h);mendStalk(h);mendNight(h);mendOutfits(h);mendDeeds(h);mendWords(h);mendArena(h);mendHunt(h);mendBooks(h);mendDoors(h);mendOdd(h);mendDinner(h);mendProving(h);mendHall(h);mendUnder(h);mendRift(h);mendPal(h)
 if(h.stone!=null&&!(Number.isInteger(h.stone)&&h.stone>=0&&h.stone<8))delete h.stone
 if(h.stoneAt!=null)h.stoneAt=num(h.stoneAt)
 if(h.stonesSeen!=null)h.stonesSeen=(Array.isArray(h.stonesSeen)?h.stonesSeen:[]).filter((k,j,a)=>Number.isInteger(k)&&k>=0&&k<8&&a.indexOf(k)===j)
 if(h.boasted!=null){const b=obj(h.boasted)?h.boasted:{};h.boasted={won:whole(b.won,0,1e5),lost:whole(b.lost,0,1e5)}}
 if(h.crowd!=null&&typeof h.crowd!=='string')delete h.crowd
 if(h.spire!=null)h.spire=whole(h.spire,0,40)
 if(h.omens!=null){const o=obj(h.omens)?h.omens:{};h.omens={};for(const k of ['Tower','Heroic','Raid'])if(o[k])h.omens[k]=whole(o[k],0,20)}
 for(const s of Object.keys(h.gear)){const i=item(h.gear[s],s);if(i)h.gear[s]=i;else delete h.gear[s]}
 h.inventory=(Array.isArray(h.inventory)?h.inventory:[]).filter(goodItem).map(i=>item(i))
 for(const k of Object.keys(h.collection)){const i=item(h.collection[k]);if(i)h.collection[k]=i;else delete h.collection[k]}
 // Relic looks once shared a key with ordinary pieces, which then replaced them.
 for(const [k,i] of Object.entries(h.collection))if(i.relic&&!k.endsWith(i.relic)){
  const key=k+'-'+i.relic;h.collection[key]??=i;delete h.collection[k]
  for(const s in h.transmog)if(h.transmog[s]===k)h.transmog[s]=key
 }
 // A relic that is still owned can always lend its look.
 for(const i of [...Object.values(h.gear),...h.inventory])if(i?.relic)h.collection[i.slot+'-'+i.rarity+'-'+(i.tier||0)+'-'+i.relic]??={...i}
 return h
}
function parse(text){
 try{const v=JSON.parse(text);return Array.isArray(v)?v:null}catch{return null}
}
const mendAll=list=>{
 const seen=new Set(),good=[]
 for(const raw of list||[]){const h=mend(raw);if(h&&!seen.has(h.id)){seen.add(h.id);good.push(h)}}
 return good
}
// heroes, plus: ok (storage works), note (what to tell the player, if anything)
export function loadHeroes(store){
 let text
 try{text=store.getItem(storage)}catch{return {heroes:[],ok:false,note:''}}
 if(text==null)return {heroes:[],ok:true,note:''}
 const list=parse(text),heroes=mendAll(list)
 if(list&&heroes.length===list.length)return {heroes,ok:true,note:''}
 try{store.setItem(rescue,text)}catch{}
 let extra=[]
 try{extra=mendAll(parse(store.getItem(spare)))}catch{}
 const added=extra.filter(h=>!heroes.some(a=>a.id===h.id))
 const all=[...heroes,...added]
 // Put them back in the live list now. The spare is replaced as soon as anyone starts playing.
 if(added.length)try{store.setItem(storage,JSON.stringify([...(list||[]).filter(obj).filter(h=>!added.some(a=>a.id===h.id)),...added]))}catch{}
 return {heroes:all,ok:true,note:added.length?'A damaged save was restored from its backup.':all.length?'One damaged hero could not be opened. The others are safe.':'The saved heroes could not be read. A copy was kept on this device.'}
}
// Write one hero. Heroes made in another tab stay. When another tab has played
// this same hero since, answer 'newer' and leave its progress alone.
export function writeHero(store,heroes,hero,data=hero){
 let list=null
 try{list=parse(store.getItem(storage))}catch{return 'failed'}
 const kept=(list||[]).filter(obj),there=kept.find(h=>h.id===hero.id)
 if(there&&(there.savedAt||0)>(hero.savedAt||0))return 'newer'
 // An unreadable list has nothing to merge. Fall back on this tab's heroes.
 const others=(list?kept:heroes).filter(h=>h.id!==hero.id)
 const before=hero.savedAt
 hero.savedAt=Math.max(Date.now(),(before||0)+1)
 const text=JSON.stringify([{...data,savedAt:hero.savedAt},...others])
 try{store.setItem(storage,text);return 'saved'}catch{
  // The spare copy is worth less than the live one when space runs out.
  try{store.removeItem(spare);store.removeItem(rescue);store.setItem(storage,text);return 'saved'}catch{hero.savedAt=before;return 'failed'}
 }
}
export function removeHero(store,id){
 try{
  const list=parse(store.getItem(storage))||[]
  store.setItem(storage,JSON.stringify(list.filter(h=>h?.id!==id)))
  const old=parse(store.getItem(spare))
  if(old)store.setItem(spare,JSON.stringify(old.filter(h=>h?.id!==id)))
  return true
 }catch{return false}
}
// Taken when a hero loads, so the spare is always a list that opened.
export function keepSpare(store){
 try{const text=store.getItem(storage);if(mendAll(parse(text)).length)store.setItem(spare,text)}catch{}
}
export const backupText=heroes=>JSON.stringify({game:'everreach',version:1,saved:new Date().toISOString(),heroes})
// A hero already here is replaced only by a copy with more time played.
export function restoreText(store,text){
 let data
 try{data=JSON.parse(text)}catch{return {error:'That file is not an Everreach backup.'}}
 const incoming=Array.isArray(data)?data:data?.game==='everreach'&&Array.isArray(data.heroes)?data.heroes:null
 const heroes=mendAll(incoming)
 if(!heroes.length)return {error:'No heroes found in that file.'}
 let list
 try{list=mendAll(parse(store.getItem(storage)))}catch{return {error:'This browser is not storing saves.'}}
 let added=0,kept=0
 for(const h of heroes){
  const n=list.findIndex(a=>a.id===h.id)
  if(n<0){list.push(h);added++}
  else if(h.played>list[n].played){list[n]={...h,savedAt:Date.now()};added++}
  else kept++
 }
 try{store.setItem(storage,JSON.stringify(list))}catch{return {error:'There is not enough space to restore this backup.'}}
 return {added,kept,heroes:list}
}

import {poolAt} from './world.js'
import {land} from './lore.js'
import {track,untrack} from './trail.js'
import {weatherName} from './weather.js'
import {angle} from './angling.js'
import {banner,fishPic,pic} from './panelart.js'

const waters=[
 ['Mill dace','Lantern loach','Rain perch','Old Pip','rain','clear'],
 ['Copper bream','Sootfin','Swirl trout','The Bellringer','breeze','mist'],
 ['Rime char','Sleepless eel','Flurry skate','Deepwinter','snow','snow'],
 ['Shard fry','Prism koi','Veiled carp','The Long Orbit','mist','clear'],
 ['Honey barb','Dune ray','Dust gill','King of Wells','dust','breeze'],
 ['Root chub','Lace pike','Downpour bass','Nine Thorns','rain','rain'],
 ['Ember sprat','Coal gar','Cinder maw','Kilnheart','ash','ash'],
 ['Daybreak shad','Star tench','Crownfin','First Light','breeze','clear']
]
export const fishList=waters.flatMap((row,i)=>row.slice(0,4).map((name,rank)=>{
 const sky=rank>1?row[rank+2]:null
 const night=rank===1||rank===3&&i%2===1
 const period=rank===2?'Any time':night?'Night':'Day'
 return {name,i,rank,id:i*4+rank,sky,period,hint:period+(sky?' · '+weatherName[sky]:'')}
}))
export const day=hour=>hour>=6&&hour<19?'Day':'Night'
export const feeding=(f,c)=>(f.period==='Any time'||f.period===day(c.hour))&&(!f.sky||f.sky===c.kind)
export function bite(i,c,random=Math.random){
 const pool=fishList.filter(f=>f.i===i&&feeding(f,c))
 const weights=[12,12,8,2]
 let roll=random()*pool.reduce((n,f)=>n+weights[f.rank],0)
 return pool.find(f=>(roll-=weights[f.rank])<0)||pool[0]
}
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{}
const num=n=>Number.isSafeInteger(n)&&n>0?n:0
export function catches(p){
 const s=p.fishing=obj(p.fishing)
 s.records=obj(s.records)
 return s.records
}
export function record(p,f,random=Math.random){
 const book=catches(p),old=book[f.id]
 const weight=Math.round((.6+random()*1.4)*[450,950,1900,6100][f.rank])
 const best=Math.max(num(old?.best),weight)
 book[f.id]={...obj(old),best,count:num(old?.count)+1}
 return f.name+' · '+weight+' g'+(best===weight?' · Personal best':'')
}
// Aim at the south lip of the existing aqueduct basin.
export function bank(i){
 const [x,z]=poolAt.centre(i)
 return {x,z:z+4}
}
export function canCast(p,i){return poolAt(p.x,p.z)<6&&Math.hypot(p.x-bank(i).x,p.z-bank(i).z)<10}
export function fishingGoal(p){
 const i=p.fishing?.track
 if(Number.isInteger(i)&&waters[i])return [land[i]+' pool','Follow the marker to fish',bank(i)]
}
export function fishingPanel({p,pane,i,climate:c,run,save,close,caught}){
 const book=catches(p),s=p.fishing
 let cancel
 const button=(id,label,look='edge')=>`<button class="${look}" data-fishing="${id}">${label}</button>`
 function draw(msg=''){
  const target=fishingGoal(p),here=canCast(p,i)
  const rows=fishList.filter(f=>f.i===i).map(f=>{
   const r=book[f.id]
   const n=num(r?.count)
   return `<article class="tile rank${f.rank}">${fishPic(f.i,f.rank,n>0)}<b>${f.name}</b><small>${f.rank===3?'Legendary · ':''}${f.hint}</small>${feeding(f,c)?'<small class="now">Feeding now</small>':''}<small>${n?n+' caught · Best '+num(r.best)+' g':'Not caught yet'}</small></article>`
  })
  const h=Math.floor(c.hour)
  pane.innerHTML=run?'<p>Fish at a regional pool in the open world.</p>':`<section class="work fishing">${banner(i,land[i]+' pool','Fishing',`<span>${String(h).padStart(2,'0')}:00 · ${weatherName[c.kind]}</span>`)}
   <div class="goodsRow">${pic('rod')}<div><p class="say" role="status">${msg||'Day runs from 06:00 to 19:00. Rest at a road camp to change the hour.'}</p></div>
   ${here?button('cast','Cast line','btn'):button('track','Track this pool','btn')}${target?button('stop','Stop tracking · '+target[0]):''}</div>
   <div class="fishRow">${rows.join('')}</div></section>`
  pane.scrollTop=0
 }
 function click(e){
  const key=e.target.closest('[data-fishing]')?.dataset.fishing
  if(!key||run)return
  if(key==='track'||key==='stop'){
   if(key==='track')track(p,'fish',i);else untrack(p)
   save();close()
  }else if(key==='cast'&&canCast(p,i)){
   s.track=null
   const fish=bite(i,c)
   pane.scrollTop=0
   cancel=angle(pane,fish,result=>{
    const msg=result==='caught'?record(p,fish)+(caught?.(fish)||''):result==='lost'?'It slipped free. Try a shorter pull.':'Line retrieved.'
    save();draw(msg)
   })
  }
 }
 draw();pane.addEventListener('click',click)
 return ()=>{cancel?.();pane.removeEventListener('click',click)}
}

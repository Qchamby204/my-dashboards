import {startGame} from './tradegames.js'
import {land,beasts} from './lore.js'
import {banner,pic,recipePic} from './panelart.js'

const materials=['herbs','ore','hides']
const skills=[...materials,'alchemy','smithing','cooking']
// A rare pattern can replace an ingredient, improve yield or save material.
export const recipes=[
 ['Dew tonic','alchemy',[2,0,0],2],['Road broth','cooking',[1,0,1],90],['Rawhide binding','smithing',[0,2,1],2],
 ['Honeycake','cooking',[2,0,0],120],['Copper braid','smithing',[0,2,0],3],
 ['Ice draught','alchemy',[1,1,0],4],['Glass thread','smithing',[1,1,0],3],
 ['Salted strips','cooking',[0,0,1],135],['Briar cordial','alchemy',[1,0,0],3],
 ['Cinder rivets','smithing',[0,1,1],4],['Dawn tea','cooking',[1,0,0],150]
].map(([name,kind,cost,power],id)=>({id,name,kind,cost,power,region:id-3}))
const count=n=>Number.isFinite(n)?Math.min(99999,Math.max(0,Math.floor(n))):0
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
const now=p=>p.played||0
export function stock(p){
 const s=p.trades=dict(p.trades)
 for(const key of [...materials,'pelts','tonic'])s[key]=count(s[key])
 for(const key of ['practice','until','made'])s[key]=dict(s[key])
 for(const key of skills)s.practice[key]=count(s.practice[key])
 s.fed=Number.isFinite(s.fed)?Math.min(now(p)+180,s.fed):0
 s.track=materials.includes(s.track)?s.track:''
 return s
}
export const learnedRecipe=(p,r)=>r.region<0||!!p.far?.includes(r.region)
export function dose(p){
 if(!p.trades?.tonic)return 0
 const s=stock(p)
 if(s.tonic){s.tonic--;return .06}
 return 0
}
export const ration=p=>p.trades?.fed>now(p) ? .035 : 0
export function pelt(p){
 const s=stock(p)
 s.pelts=Math.min(99,s.pelts+1)
 if(s.track==='hides')s.track=''
}
// Open ground beside each town, clear of its walls, trees and people.
export const plots=[[[24,22],[-24,24],[-34,-14],[30,-14]],
 [[24,22],[-24,24],[-36,6],[25,-19]],
 [[12,26],[-36,6],[-34,-14],[30,-22]],
 [[9,26],[-24,24],[-36,6],[30,-17]],
 [[24,25],[-19,29],[-36,6],[25,-19]],
 [[12,26],[-42,22],[-36,6],[30,-17]],
 [[24,22],[-24,24],[-36,6],[35,-9]],
 [[24,22],[-24,24],[-36,6],[35,-19]]]
export function supplies(p,i,add,spot,open,t){
 const s=stock(p)
 plots[i].forEach(([x,z],j)=>{
  const kind=materials[j%2],key=i+'-'+j,name=j%2?'Ore seam':'Dewleaf'
  const e=add({...spot(i,x,z),i,poi:'supply',kindTrade:kind,key,name,prompt:'Gather '+name,use:()=>open(e)})
  const delay=s.until[key]-now(p)
  if(Number.isFinite(delay)&&delay>0)e.wait=t+Math.min(45,delay)
 })
}
export function tradeGoal(p,i,a,nearest){
 const k=p.trades?.track
 if(!materials.includes(k))return
 const e=nearest(a.filter(e=>k==='hides'?e.name===beasts[i]:e.kindTrade===k))
 if(e)return ['Gather '+k,k==='hides'?'Hunt a '+beasts[i]+' then open Trades':'Approach '+e.name+' and tap Gather',e]
}
const eligible=(p,item)=>item&&!item.tier&&!item.relic&&!item.boundTrade&&[0,1].includes(item.rarity)&&item.level<=p.level&&item.ilvl<=item.level+3
const options=p=>Object.values(p.gear||{}).filter(item=>eligible(p,item))
const affordable=(s,r)=>r.cost.every((n,i)=>s[materials[i]]>=n)
export function finishTrade(p,{node,recipe,item,kind},quality){
 if(![1,2].includes(quality)||!skills.includes(kind))return ''
 const s=stock(p),extra=quality-1
 let result
 if(materials.includes(kind)){
  if(kind==='hides'){
   if(!s.pelts)return ''
   s.pelts--
  }else{
   if(node?.kindTrade!==kind||node.wait||s.until[node.key]>now(p))return ''
   s.until[node.key]=now(p)+45
  }
  s[kind]+=quality+1
  s.track=''
  result='+'+(quality+1)+' '+kind
 }else{
  const r=recipes[recipe]
  if(!r||kind!==r.kind||!learnedRecipe(p,r)||!affordable(s,r))return ''
  if(kind==='smithing'){
   if(!options(p).includes(item))return ''
   item.ilvl+=r.power+extra
   item.boundTrade=true
   result=item.name+' upgraded to item level '+item.ilvl
  }else if(kind==='alchemy'){
   s.tonic+=r.power+extra
   result='Brewed '+(r.power+extra)+' doses'
  }else{
   if(s.fed>now(p))return ''
   s.fed=now(p)+r.power+extra*30
   result='Meal active for '+(s.fed-now(p))+' seconds'
  }
  r.cost.forEach((n,i)=>s[materials[i]]-=n)
  s.made[r.id]=true
 }
 s.practice[kind]++
 return result
}
const button=(id,name,off=false,look='edge')=>`<button class="${look}" data-trade="${id}" ${off?'disabled':''}>${name}</button>`
export function tradesPanel({p,pane,save,refresh,close,run,node,retire}){
 let cancel,slot=0
 const s=stock(p)
 function play(attempt){
  pane.scrollTop=0
  cancel=startGame(pane,attempt.kind,q=>{
   const result=finishTrade(p,attempt,q)
   if(result){
    if(attempt.node){retire(attempt.node);node=null}
    refresh();save()
   }
   draw(result||'Nothing spent. Try again when ready.')
  })
 }
 function draw(message=''){
  const gear=options(p),fed=Math.max(0,Math.ceil(s.fed-now(p)))
  slot=Math.min(slot,Math.max(0,gear.length-1))
  const cards=recipes.filter(r=>learnedRecipe(p,r)).map(r=>{
   const forge=r.kind==='smithing',food=r.kind==='cooking'
   const text=forge?'+'+r.power+' item levels':food?r.power+' s of faster recovery':r.power+' potion doses'
   const cost=r.cost.map((n,i)=>n?`<span class="${s[materials[i]]<n?'short':''}">${pic(materials[i],'small')}${n} ${materials[i]}</span>`:'').join('')
   return button('make'+r.id,`${recipePic(r.id)}<div><b>${r.name}</b><small>${text}${r.region<0?'':' · From '+land[r.region]}</small><div class="costs">${cost}</div></div>`,!affordable(s,r)||forge&&!gear.length||food&&fed>0,'tile recipe')
  }).join('')
  const hint={herbs:'Dewleaf beds by each town',ore:'Ore seams by each town',hides:s.pelts?s.pelts+(s.pelts===1?' pelt':' pelts')+' ready to skin':'Hunt local beasts for pelts'}
  pane.innerHTML=`<section class="work trades">${banner(5,'Six trades','Field trades',materials.map(k=>`<span>${pic(k,'small')}${s[k]} ${k}</span>`).join(''))}
   <p class="say" role="status">${message||'A clean attempt gives a bonus. A miss costs nothing.'}</p>
   <div class="pair"><div><h3>Gather</h3>
   ${materials.map(k=>`<div class="tile goodsRow">${pic(k)}<div><b>${k[0].toUpperCase()+k.slice(1)}</b><small>${hint[k]}</small></div>${k==='hides'&&s.pelts?button('cut','Skin a pelt',false,'btn'):button(k,(s.track===k?'Stop ':'Find ')+k,run)}</div>`).join('')}
   <h3>On you now</h3>
   <div class="tile goodsRow">${pic(6)}<div><b>${s.tonic} potion ${s.tonic===1?'dose':'doses'}</b><small>Your next potion heals 6% more of your health. One dose each.</small></div></div>
   <div class="tile goodsRow">${pic('cooking')}<div><b>${fed?'Well fed · '+fed+' s':'Not fed'}</b><small>A meal speeds up recovery outside combat.</small></div></div>
   <h3>Practice</h3><div class="practice">${skills.map(k=>`<div>${pic(k)}<b>${s.practice[k]}</b>${k}</div>`).join('')}</div></div>
   <div><h3>Workbench</h3>
   ${gear.length?button('pick',`${pic('smithing')}<div><b>${gear[slot].name}</b><small>Smithing target · Item level ${gear[slot].ilvl} · Tap to change</small></div>`,false,'tile recipe active'):'<p class="say">Equip a common or uncommon piece to smith it once.</p>'}
   ${cards}<p class="say">Each hidden landmark holds a rare recipe.</p></div></div></section>`
  pane.scrollTop=0
 }
 function click(e){
  const action=e.target.closest('[data-trade]')?.dataset.trade
  if(!action)return
  if(materials.includes(action)){s.track=s.track===action?'':action;save();close()}
  if(action==='cut')play({kind:'hides'})
  if(action==='pick'){slot=(slot+1)%options(p).length;draw()}
  if(action.startsWith('make')){
   const r=recipes[+action.slice(4)]
   play({kind:r.kind,recipe:r.id,item:options(p)[slot]})
  }
 }
 pane.addEventListener('click',click)
 if(node)play({node,kind:node.kindTrade})
 else draw()
 return ()=>{cancel?.();pane.removeEventListener('click',click)}
}

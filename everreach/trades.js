// The eleven old recipes with their small games, and the plain stock older saves carry. The rest of
// gathering and making is in skills.js.
import {beasts} from './lore.js'
import {owned,spend,train,drink,fed} from './skills.js'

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
 // Pelts that were waiting for the old skinning game are hides now.
 if(s.pelts){s.hides+=s.pelts*2;s.pelts=0}
 s.track=s.track==='wood'||materials.includes(s.track)?s.track:''
 return s
}
export const learnedRecipe=(p,r)=>r.region<0||!!p.far?.includes(r.region)
export function dose(p){
 const better=drink(p)
 if(better||!p.trades?.tonic)return better
 const s=stock(p)
 if(s.tonic){s.tonic--;return .06}
 return 0
}
export const ration=p=>Math.max(p.trades?.fed>now(p)?.035:0,fed(p))
// Open ground beside each town, clear of its walls, trees and people.
export const plots=[[[24,22],[-24,24],[-34,-14],[30,-14]],
 [[24,22],[-24,24],[-36,6],[25,-19]],
 [[12,26],[-36,6],[-34,-14],[30,-22]],
 [[9,26],[-24,24],[-36,6],[30,-17]],
 [[24,25],[-19,29],[-36,6],[25,-19]],
 [[12,26],[-42,22],[-36,6],[30,-17]],
 [[24,22],[-24,24],[-36,6],[35,-9]],
 [[24,22],[-24,24],[-36,6],[35,-19]]]
const names={herbs:'herbs',ore:'ore',hides:'hides',wood:'wood'}
export function tradeGoal(p,i,a,nearest){
 const k=p.trades?.track
 if(!names[k])return
 const e=nearest(a.filter(e=>k==='hides'?e.name===beasts[i]:e.kindTrade===k&&!e.spent))
 if(e)return ['Gather '+names[k],k==='hides'?'Hunt a '+beasts[i]:e.prompt||e.name,e]
}
const eligible=(p,item)=>item&&!item.tier&&!item.relic&&!item.boundTrade&&[0,1].includes(item.rarity)&&item.level<=p.level&&item.ilvl<=item.level+3
export const options=p=>Object.values(p.gear||{}).filter(item=>eligible(p,item))
export const affordable=(p,r)=>r.cost.every((n,i)=>owned(p,materials[i])>=n)
export const needs=r=>r.cost.map((n,i)=>[materials[i],n]).filter(c=>c[1])
// Which skill an old recipe trains.
export const trains={alchemy:'brew',smithing:'smith',cooking:'cook'}
// A recipe finished in its small game. Quality 2 is a clean attempt. Answers what was made, or ''.
export function finishTrade(p,{recipe,item,kind},quality){
 const r=recipes[recipe]
 if(![1,2].includes(quality)||!r||kind!==r.kind||!learnedRecipe(p,r)||!affordable(p,r))return ''
 const s=stock(p),extra=quality-1
 let result
 if(kind==='smithing'){
  if(!options(p).includes(item))return ''
  item.ilvl+=r.power+extra
  item.boundTrade=true
  result=item.name+' is now item level '+item.ilvl
 }else if(kind==='alchemy'){
  s.tonic+=r.power+extra
  result='Brewed '+(r.power+extra)+' doses'
 }else{
  if(s.fed>now(p))return ''
  s.fed=now(p)+r.power+extra*30
  result='Meal active for '+(s.fed-now(p))+' seconds'
 }
 for(const [k,n] of needs(r))spend(p,k,n)
 s.made[r.id]=true;s.practice[kind]++
 train(p,trains[kind],120*quality)
 return result
}

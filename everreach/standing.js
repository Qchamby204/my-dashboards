import {jobs} from './townjobs.js'
import {land} from './lore.js'
import {track} from './trail.js'
import {spend} from './skills.js'
import {banner,meter,pic} from './panelart.js'
import {nickname} from './memory.js'

export const ranks=['Visitor','Neighbour','Resident','Steward','Lantern keeper']
const gates=[0,3,6,10,15]
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
const count=(n,max)=>Number.isSafeInteger(n)&&n>0?Math.min(max,n):0
function entry(p,i){
 const s=p.standing=dict(p.standing)
 const r=s[i]=dict(s[i])
 r.credit=count(r.credit,15)
 return r
}
export function standing(p,i){
 // Derived credit also applies to visits made before town reputation existed.
 const r=entry(p,i)
 const point=['camp','rescue','scout'].filter(k=>p.scouted?.includes(k+i)).length
 const local=[i*2,i*2+1].filter(n=>p.requests?.visits?.[n]===true).length
 const score=Math.min(15,r.credit+point+2*local+count(p.contracts?.[i]?.step,5)+
  (p.far?.includes(i)?2:0)+(p.completed?.includes(i)?3:0)+(r.job===true?3:0))
 const rank=gates.filter(n=>score>=n).length
 return {score,rank,title:ranks[rank-1],next:gates[rank],price:[8,7,7,6,5][rank-1]}
}
export const townPrice=(p,i)=>standing(p,i).price
export function credit(p,i){
 const r=entry(p,i)
 r.credit=Math.min(15,r.credit+1)
}
export const jobPay=45
const near=(p,d)=>!!d&&Math.hypot(p.x-d.x,p.z-d.z)<4.8
const place=(a,i,poi)=>a.find(e=>e.poi===poi&&e.i===i)
export function townGoal(p,a,home,fest){
 const i=p.standing?.town,task=p.standing?.task
 if(!Number.isInteger(i)||!jobs[i]||!task)return
 const j=jobs[i],rank=standing(p,i).rank
 if(task==='home'&&rank>=3)return [j.room,'Visit home in '+land[i],home(i)]
 if(task==='job'&&rank>=4&&!p.standing[i].job)return [j.job,'Bring '+j.cost+' '+j.stock,place(a,i,j.site)]
 if(task==='lead'&&rank===5&&fest?.i===i)return ['Lantern keeper','Lead the dedication',fest.basket]
}
export function townUse(p,goal,open){
 if(goal&&near(p,goal[2]))return {...goal[2],prompt:goal[0],use:open}
}
export function townAction(ctx,key){
 const {p,i,entities:a,home,fest,rest,lift}=ctx,j=jobs[i]
 const r=entry(p,i),s=p.standing,{rank}=standing(p,i)
 if(key==='stop'){s.task='';return 'Route cleared'}
 if(key==='home'&&rank>=3&&near(p,home(i))){
  r.visit=true;s.task=''
  return j.home
 }
 if(key==='rest'&&rank>=3&&r.visit&&near(p,home(i))){
  if(ctx.busy)return 'End combat before resting.'
  rest();return 'Resting until the next change of light.'
 }
 if(key==='job'&&rank>=4&&!r.job&&near(p,place(a,i,j.site))){
  if(!spend(p,j.stock,j.cost))return 'Bring '+j.cost+' '+j.stock+' to finish.'
  r.job=true;s.task='';p.gold+=jobPay
  return j.result+' · +'+jobPay+' gold'
 }
 if(key==='lead'&&rank===5&&fest?.i===i&&!fest.led&&near(p,fest.basket)){
  if(ctx.busy)return 'End combat before leading the dedication.'
  r.led=true;fest.led=true;s.task=''
  lift(fest.basket,j.dedication)
  return j.dedication
 }
 if(key==='home'&&rank>=3||key==='job'&&rank>=4&&!r.job||key==='lead'&&rank===5&&fest?.i===i&&!fest.led){
  track(p,'town',key,i)
  return 'go'
 }
 return ''
}
const button=(k,label,look='edge')=>`<button class="${look}" data-town="${k}">${label}</button>`
const part=(k,name,locked,body)=>`<article class="tile${locked?' locked':''}"><div class="lead">${pic(k)}<div><h3>${name}</h3></div></div>${body}</article>`
export function standingPanel(ctx){
 const {p,pane,i,home,entities,fest,save,close,run}=ctx,j=jobs[i]
 function draw(msg=''){
  const r=entry(p,i),{score,rank,title,next,price}=standing(p,i)
  const known=nickname(p,i)
  const local=rank>=3&&near(p,home(i)),inside=local&&r.visit
  const delivery=rank>=4&&near(p,place(entities,i,j.site))
  const festival=fest?.i===i&&!fest.led
  pane.innerHTML=run?'<p>Return to the open world to visit town.</p>':`<section class="work standing">
   ${banner(i,land[i],title,`<span>${pic('key','small')}Rank ${rank} of 5</span>`)}
   ${next?meter(score,next,score+' of '+next+' trust'):''}<p class="say" role="status">${msg||(next?score+' of '+next+' trust to become '+(/^[AEIOU]/.test(ranks[rank])?'an ':'a ')+ranks[rank].toLowerCase()+'.':'You can lead Lantern night.')}</p>
   ${known?`<p class="tile known">They call you <strong>${known.name}</strong> here, because ${known.why}.</p>`:'<p class="tile known">Help somebody on the roads here and they will find a name for you.</p>'}
   <div class="pair"><div>
   ${part('key',j.room,rank<3,rank<3?'<p>At rank 3 you receive a key.</p>':inside?'<p>'+j.home+'</p>'+button('rest','Rest and recover','btn'):button('home',local?'Step inside':'Find my home',local?'btn':'edge'))}
   ${part(j.stock,j.job,rank<4,rank<4?'<p>Reach rank 4 for this commission.</p>':r.job?'<p>'+j.result+'</p>':'<p>'+j.ask+'</p>'+button('job',delivery?'Deliver '+j.cost+' '+j.stock:'Track commission',delivery?'btn':'edge'))}
   ${part('lantern','Lantern keeper',rank<5,rank===5&&festival?button('lead',near(p,fest.basket)?'Lead the dedication':'Find the lantern basket','btn'):'<p>'+(r.led?j.dedication:(rank===5?'Visit':'Reach rank 5 and visit')+' the square on a dry evening around 19:00.')+'</p>')}
   ${p.standing.task?button('stop','Clear town route'):''}</div>
   <div class="tile"><h3>Trust across the realm</h3>
   ${land.map((n,k)=>{const v=standing(p,k);return `<div class="townRow"><b>${n}</b><div>${meter(v.score,15,v.score+' of 15 trust')}<small>${v.title} · ${v.score}/15${nickname(p,k)?' · “'+nickname(p,k).name+'”':''}${p.statues?.[k]?' · Statue':''}</small></div></div>`}).join('')}
   <p>Earn trust with bounties, contracts, requests, camps, lookouts, travellers, hidden sites, chapters and commissions.</p>
   <p>Finish a town’s chapter and become its Steward, and it puts up a statue of you.</p>
   <p>Supplies cost ${price} gold each here. Discounts begin at rank 2.</p></div></div></section>`
  pane.scrollTop=0
 }
 function click(e){
  const k=e.target.closest('[data-town]')?.dataset.town
  if(!k||run)return
  const msg=townAction(ctx,k)
  if(!msg)return
  save()
  if(msg==='go'||k==='rest'&&!ctx.busy||k==='lead'&&msg===j.dedication)close()
  else draw(k==='home'?'Welcome home.':msg)
 }
 draw();pane.addEventListener('click',click)
 return ()=>pane.removeEventListener('click',click)
}

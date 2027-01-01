import {townPrice} from './standing.js'
import {track} from './trail.js'
import {requests} from './requesttext.js'
import {land,levels,need} from './lore.js'
import {stock} from './trades.js'
import {banner,pic} from './panelart.js'

const valid=n=>Number.isInteger(n)&&n>=0&&n<requests.length
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
export function ledger(p){
 const s=p.requests=dict(p.requests)
 s.answers=dict(s.answers);s.visits=dict(s.visits)
 if(!valid(s.active))s.active=-1
 return s
}
export const requestPay=(p,i)=>({xp:need(Math.min(p.level,levels[i+1]-1))*.08,gold:22+5*i})
export function choice(p,n){
 const answer=p.requests?.answers?.[n]
 return valid(n)&&[0,1].includes(answer)?requests[n].choices[answer]:null
}
export function errand(p,entities){
 const n=p.requests?.active
 if(!valid(n))return null
 const q=requests[n],i=Math.floor(n/2),back=!!choice(p,n)
 const dest=entities.find(e=>e.i===i&&e.poi===(back?'guide':q.site))
 if(dest)return [q.title,back?'Return to '+q.speaker+' in '+land[i]:'Investigate · '+dest.name,dest]
}
const closeTo=(p,e)=>!!e&&Math.hypot(p.x-e.x,p.z-e.z)<=4.8
export function requestUse(p,entities,open){
 const task=errand(p,entities)
 if(task&&closeTo(p,task[2]))return {...task[2],prompt:choice(p,p.requests.active)?'Hear the news':'Investigate',use:open}
}
export function dispatch({p,entities,i,earn},id,n){
 const s=ledger(p),q=requests[n]
 if(!valid(n)||Math.floor(n/2)!==i)return ''
 const branch=choice(p,n),here=closeTo(p,errand(p,entities)?.[2])
 if(id==='accept'&&!branch){
  track(p,'request',n)
  return 'go'
 }
 if(id==='stop'&&s.active===n){s.active=-1;return 'stop'}
 if(id==='return'&&branch&&!s.visits[n]){track(p,'request',n);return 'go'}
 if(s.active===n&&here){
  if(!branch&&['0','1'].includes(id)){s.answers[n]=Number(id);return 'go'}
  if(branch&&id==='hear'&&!s.visits[n]){
   s.visits[n]=true;s.active=-1
   const {xp,gold}=requestPay(p,i);earn(xp,gold)
   return 'News from '+q.speaker+' · +'+gold+' gold'
  }
 }
 if(id==='buy'&&branch&&s.visits[n]&&closeTo(p,entities.find(e=>e.i===i&&e.poi==='guide'))&&p.gold>=townPrice(p,i)){
  p.gold-=townPrice(p,i)
  stock(p)[branch.stock]++
  return '+1 '+branch.stock
 }
 return ''
}
export function requestsPanel(ctx){
 const {p,pane,i,entities,save,close,run}=ctx,s=ledger(p)
 function draw(msg=''){
  const town=closeTo(p,entities.find(e=>e.i===i&&e.poi==='guide'))
  const card=n=>{
   const q=requests[n],reply=choice(p,n),tracking=s.active===n
   const act=(key,label,disabled=false,look='edge')=>`<button class="${look}" data-request="${n} ${key}" ${disabled?'disabled':''}>${label}</button>`
   const task=tracking&&errand(p,entities),arrived=tracking&&closeTo(p,task?.[2])
   let body
   if(reply&&s.visits[n])body=`<small>You chose: ${reply.label}</small><p class="story">“${reply.reply}”</p>${act('buy',town?'Buy 1 '+reply.stock+' · '+townPrice(p,i)+' gold':'Town stall · '+reply.stock,!town||p.gold<townPrice(p,i))}`
   else if(reply)body=arrived?act('hear','Hear what happened',false,'btn'):act('return','Meet '+q.speaker+' in town')
   else if(arrived)body='<p class="story">'+q.scene+'</p><div class="choices">'+q.choices.map((a,k)=>act(k,a.label)).join('')+'</div>'
   else body='<p class="story">“'+q.ask+'”</p>'+(tracking?'<b>'+task?.[1]+'</b>':act('accept',s.active<0?'Track request':'Switch request',false,s.active<0?'btn':'edge'))
   return `<article class="tile${tracking?' active':''}"><div class="lead">${pic(reply?s.visits[n]?reply.stock:'hands':'letter')}<div><small>${q.speaker}${reply&&s.visits[n]?' · Settled':tracking?' · Tracking':''}</small><h3>${q.title}</h3></div></div>${body}${tracking?act('stop','Stop tracking'):''}</article>`
  }
  const ids=[i*2,i*2+1]
  if(s.active===ids[1]||s.active!==ids[0]&&ctx.first===ids[1])ids.reverse()
  pane.innerHTML=run?'<p>Return to the open world to follow requests.</p>':`<section class="work requests">${banner(i,land[i],'Local requests','<span>'+pic('purse','small')+p.gold+' gold</span>')}<p class="say" role="status">${msg||'Follow a request. Your decision is final. Visit the courier in town for news and supplies.'}</p><div class="pair">${ids.map(card).join('')}</div></section>`
  pane.scrollTop=0
 }
 function click(e){
  const key=e.target.closest('[data-request]')?.dataset.request
  if(!key||run)return
  const [n,id]=key.split(' '),result=dispatch(ctx,id,+n)
  if(!result)return
  save()
  if(result==='go')close()
  else draw(result==='stop'?'Tracking stopped':result)
 }
 draw();pane.addEventListener('click',click)
 return ()=>pane.removeEventListener('click',click)
}

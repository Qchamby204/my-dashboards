import {stories} from './bondtext.js'
import {moves,bondMove} from './bondmoves.js'
import {requests} from './requesttext.js'
import {land} from './lore.js'
import {banner,facePic,beastPic,pic,meter} from './panelart.js'

const byName=new Map(stories.map((s,i)=>[s.name,i]))
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
const valid=i=>Number.isInteger(i)&&!!stories[i]
function bonds(p){
 const b=p.pacts=dict(p.pacts)
 b.paths=dict(b.paths)
 if(!valid(b.active))b.active=-1
 return b
}
export function introduce(p,f){
 const i=byName.get(f.name)
 if(i===undefined||f.leaves||f.ally==='Ward')return
 f.bond=i
 const b=bonds(p),n=b.paths[i]
 if(!Number.isInteger(n)||n<0||n>3)b.paths[i]=0
}
export function assist(f,foe,g){
 if(valid(f.bond)&&g.p.pacts?.paths?.[f.bond]===3&&foe?.active&&!foe.wait)bondMove(f.bond,f,foe,g)
}
export function opinion(p,i){
 const s=stories[i],answer=p.requests?.answers?.[s.request]
 return [0,1].includes(answer)?s.opinions[answer]:''
}
function step(p,i){
 const n=p.pacts?.paths?.[i]
 if(valid(i)&&Number.isInteger(n))return stories[i].steps[n]
}
export function bondGoal(p,entities){
 const i=p.pacts?.active,current=step(p,i)
 if(!current)return
 const [region,poi]=current,dest=entities.find(e=>e.i===region&&e.poi===poi)
 if(dest)return [stories[i].name+' · '+(p.pacts.paths[i]+1)+'/3',land[region]+' · '+dest.name,dest]
}
export function bondUse(p,entities,open){
 const at=bondGoal(p,entities)?.[2]
 if(at&&Math.hypot(at.x-p.x,at.z-p.z)<4.8)return {...at,prompt:'Follow '+stories[p.pacts.active].name+'’s lead',use:open}
}
export function trackBond(p,i){
 if(!step(p,i))return false
 if(p.fishing)p.fishing.track=null
 if(p.trades)p.trades.track=''
 if(p.requests)p.requests.active=-1
 bonds(p).active=i
 return true
}
export function resolveBond(p,i,entities){
 const b=bonds(p),next=step(p,i)
 if(!next||i!==b.active||!bondUse(p,entities))return ''
 b.paths[i]++
 b.active=-1
 return next[3]
}
const meet=i=>i<2?'Match field companions from the Journal.':i<4?'Match an AI party for a dungeon.':i===4?'Match a raid party.':i<11?'Invite this adventurer on the road.':i===11?'Travel as a Beastkeeper Hunter.':'Travel as a Binder Warlock.'
const button=(k,label,look='edge')=>`<button class="${look}" data-bond="${k}">${label}</button>`
// The party's trades, in the order of the stories. Bramble is a wolf and Wisp a spirit.
const trades=[0,2,0,6,2,1,2,0,6,8,4]
const face=i=>i<11?facePic(trades[i]):i===11?beastPic(0):pic('lantern')
export function bondsPanel({p,pane,entities,save,close,run}){
 const b=bonds(p)
 let i=valid(b.active)?b.active:stories.findIndex((_,n)=>step(p,n))
 if(i<0)i=0
 function draw(){
  const s=stories[i],n=b.paths[i],cur=step(p,i),talk=opinion(p,i)
  const known=Number.isInteger(n)&&n>=0&&n<=3
  const tracking=b.active===i,ready=tracking&&bondUse(p,entities)
  const site=cur&&entities.find(e=>e.i===cur[0]&&e.poi===cur[1])
  const task=!known?meet(i):!cur?'Story complete. '+moves[i].name+' is active while this ally fights beside you.':
   `<b>${land[cur[0]]} · ${site?.name||cur[1]}</b><p class="story">“${cur[2]}”</p>${run?'Return to the open world to travel.':ready?button('resolve','Follow the clue','btn'):button('track',tracking?'Resume journey':'Track this request',tracking?'edge':'btn')}${tracking?button('stop','Stop tracking'):''}`
  const memory=known?s.steps.slice(0,n).reverse().map(a=>'<p>'+a[3]+'</p>').join(''):''
  pane.innerHTML=`<section class="work pacts">${banner(cur?cur[0]:0,'Companion story',s.name,'<span>'+(known?n+' of 3 chapters':'Not met yet')+'</span>')}
   <div class="pair"><div><article class="tile"><div class="lead">${face(i)}<div><h3>${s.name}</h3>${meter(known?n:0,3,(known?n:0)+' of 3 chapters')}</div></div><div class="stackUp">${task}</div></article>
   <article class="tile${n===3?' active':' locked'}"><b>${moves[i].name}</b><small>${moves[i].desc}${n===3?'':' Finish the story to earn it.'}</small></article>
   ${memory?'<article class="tile"><h3>So far</h3>'+memory+'</article>':''}
   ${known?'<article class="tile"><b>'+requests[s.request].title+'</b><p>'+(talk?'“'+talk+'”':'Decide this local request in '+land[Math.floor(s.request/2)]+' to hear their thoughts.')+'</p></article>':''}</div>
   <div><h3>Company</h3><div class="company">${stories.map((v,k)=>button(k,face(k)+'<span><b>'+v.name+'</b><small>'+(Number.isInteger(b.paths[k])?b.paths[k]+' of 3':'Not met')+'</small></span>',k===i?'tile active':'tile')).join('')}</div></div></div></section>`
  pane.scrollTop=0
 }
 function click(e){
  const key=e.target.closest('[data-bond]')?.dataset.bond
  if(!key)return
  if(valid(+key))i=+key
  else if(!run){
   if(key==='track'&&trackBond(p,i)){save();close();return}
   if(key==='stop')b.active=-1
   if(key==='resolve')resolveBond(p,i,entities)
   save()
  }
  draw()
 }
 draw();pane.addEventListener('click',click)
 return ()=>pane.removeEventListener('click',click)
}

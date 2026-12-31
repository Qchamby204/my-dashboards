// Short, self-contained field games. Only the host can spend or award items.
import {calm} from './settings.js'
import {pic} from './panelart.js'

const roll=n=>Math.floor(Math.random()*n)
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const j=roll(i+1),t=a[i];a[i]=a[j];a[j]=t
 }
 return a
}
const sides=['Left','Middle','Right'],doses=['Dew','Salt','Sap']
const cue=(words,order,step)=>order.map((i,j)=>j<step?'<s>'+words[i]+'</s>':words[i]).join(' · ')

export function startGame(container,kind,finish){
 const leaves=shuffle(['Dewleaf','Dewleaf','Dewleaf','Dewthorn','Dryleaf','Bitterleaf'])
 const seam=shuffle([0,1,2]),mix=shuffle([0,1,2]),heat=shuffle([0,1,2])
 const timed=kind==='smithing'&&!calm()
 let step=0,miss=0,reading=true,rock=4+roll(5),frame,closed=false,position=0
 let choices,correct

 function stop(){
  closed=true
  container.removeEventListener('click',choose)
  if(frame!=null)cancelAnimationFrame(frame)
 }
 function end(quality){stop();finish(quality)}

 function draw(){
  let prompt,detail=''
  if(kind==='herbs'){
   prompt='Pick the three Dewleaf sprigs.'
   choices=leaves
   correct=i=>leaves[i]==='Dewleaf'
  }else if(kind==='ore'){
   prompt='Split the vein exactly in three blows.'
   detail=rock+' stone left · '+(3-step)+(step===2?' blow':' blows')+' left'
   choices=['Tap −1','Chip −2','Split −3']
   // Leave enough stone for every remaining hit, but not more than they can cut.
   correct=i=>rock-i-1>=2-step&&rock-i-1<=3*(2-step)
  }else if(kind==='hides'){
   prompt='Cut the seam in the order shown.'
   detail=cue(sides,seam,step)
   choices=sides
   correct=i=>i===seam[step]
  }else if(kind==='alchemy'){
   prompt=reading?'Remember the order before pouring.':'Pour the three ingredients in order.'
   detail=reading||miss?cue(doses,mix,step):mix.map((i,j)=>j<step?doses[i]:'?').join(' · ')
   choices=reading?['Start pouring']:doses
   correct=i=>i===mix[step]
  }else if(kind==='cooking'){
   prompt='Keep the broth at a gentle simmer.'
   detail=['Boiling over!','Simmering evenly','Cold and still'][heat[step]]
   choices=['Cool','Stir','Stoke']
   correct=i=>i===heat[step]
  }else if(kind==='smithing'){
   prompt=timed?'Strike as the white pin crosses gold.':'Strike the golden section.'
   const zone=seam[step],centre=[22,50,78][zone]
   detail='<div class="tg-iron" style="--hot:'+centre+'%">'+(timed?'<i></i>':'<b style="left:'+centre+'%">Hot</b>')+'</div>'
   choices=timed?['Strike']:sides
   correct=i=>timed?Math.abs(position-centre)<=15:i===zone
  }else throw new Error('Unknown trade game')

  const buttons=choices.map((word,i)=>'<button type="button" class="edge'+(kind==='herbs'?' leaf '+word:choices.length===1?' btn':'')+'" data-tg="'+i+'"'+(word?'':' disabled')+'>'+(word||'Picked')+'</button>').join('')
  container.innerHTML='<section class="tg"><div class="tg-head">'+pic(kind)+'<span role="status">'+step+'/3 · '+(miss?'Miss! One try left':'Clean so far')+'</span><button type="button" class="edge" data-tg="cancel">Cancel</button></div>'+
   '<div aria-live="polite">'+prompt+(detail?'<div class="tg-cue">'+detail+'</div>':'')+'</div>'+
   '<div class="tg-keys">'+buttons+'</div></section>'
  if(timed){
   const pin=container.querySelector('.tg-iron i')
   let origin
   function swing(now){
    if(closed||!pin.isConnected)return
    origin??=now
    position=100-Math.abs(100-(now-origin)/14%200)
    pin.style.left=position+'%'
    frame=requestAnimationFrame(swing)
   }
   position=0
   frame=requestAnimationFrame(swing)
  }
 }

 function choose(e){
  const key=e.target.dataset.tg
  if(closed||key==null)return
  if(key==='cancel')return end(0)
  const i=Number(key)
  if(!choices[i])return
  if(frame!=null)cancelAnimationFrame(frame)
  if(kind==='alchemy'&&reading)reading=false
  else if(correct(i)){
   if(kind==='herbs')leaves[i]=''
   if(kind==='ore')rock-=i+1
   if(++step===3)return end(miss?1:2)
  }else if(++miss===2)return end(0)
  draw()
 }
 draw()
 container.addEventListener('click',choose)
 return stop
}

import {fishPic} from './panelart.js'
// One decision per tug. The cast has already landed, and setting the phone
// down mid-fight costs nothing. The caller owns the catch and its record.
export function angle(pane,fish,finish){
 const names=['Swimming in','Holding still','Pulling hard']
 let tension=3,left=5+fish.rank,pull,closed=false
 function stop(){
  closed=true
  pane.removeEventListener('click',tap)
 }
 function end(outcome){stop();finish(outcome)}
 function draw(){
  // Reel adds 2 and slack takes 2. A tug shifts both by at most one,
  // so from every safe tension there is always a safe next move.
  pull=Math.floor(Math.random()*3)-1
  pane.innerHTML='<section class="angle-game">'+
   '<div class="tg-head">'+fishPic(fish.i||0,fish.rank)+'<h3></h3><button type="button" class="edge" data-angle="cancel">Cancel</button></div>'+
   '<div aria-live="polite"><strong>'+left+' m out · '+names[pull+1]+' · Tension '+tension+'</strong>'+
   '<div class="angle-line" aria-hidden="true"><i style="left:'+tension/6*100+'%"></i></div></div>'+
   '<small>Keep tension at 1–5. Reel to 4 or 5 for 2 m instead of 1.</small>'+
   '<div class="angle-buttons"><button type="button" class="btn" data-angle="reel">Reel +'+(2+pull)+'</button>'+
   '<button type="button" class="edge" data-angle="slack">Give slack −'+(2-pull)+'</button></div></section>'
  pane.querySelector('h3').textContent=fish.name
 }
 function tap(e){
  if(closed)return
  const key=e.target.dataset.angle
  if(key==='cancel')return end('cancel')
  if(key!=='reel'&&key!=='slack')return
  tension+=pull+(key==='reel'?2:-2)
  if(tension<1||tension>5)return end('lost')
  if(key==='reel')left-=tension>=4?2:1
  if(left<=0)return end('caught')
  draw()
 }
 draw()
 pane.addEventListener('click',tap)
 return stop
}

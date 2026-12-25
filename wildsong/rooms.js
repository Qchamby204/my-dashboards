'use strict';
// Rest houses and shops happen in the island's own painted lodge. The rules,
// prices and saved results are untouched. Only the finished dialog is staged.
const lodgeRooms=(()=>{
 const dom=()=>typeof document!=='undefined'&&typeof over.querySelector==='function'&&typeof DOMRect!=='undefined'&&!!document.body?.append;
 const art=()=>frontierLife.roomArt(S.i);
 // Two rows on the open floor. The lead takes the middle of the front row.
 const places=[[50,80,1],[24,73,.86],[76,73,.86],[37,60,.7],[63,60,.7],[13,59,.64]];
 function rest(){
  if(!dom())return;
  const box=over.querySelector('.modal');
  if(!box?.querySelector?.('.rested')||!box.prepend)return;
  box.classList.add('lodgeStage');box.style.setProperty('--room','url('+art()+')');
  const floor=document.createElement('div');floor.className='lodgeFloor';floor.setAttribute('aria-hidden','true');
  floor.innerHTML='<i class="lodgeWall"></i>'+S.team.map((m,j)=>{
   const [x,y,k]=places[j]||places[5];
   return '<span style="left:'+x+'%;top:'+y+'%;--k:'+k+';--late:'+(j*110)+'ms;z-index:'+Math.round(y)+'"><img alt="" src="'+wildlingSrc(m.id)+'"'+(m.glow?' class="prismatic"':'')+'></span>'
  }).join('');
  box.prepend(floor);
  if(!motionLow)setTimeout(()=>{if(floor.isConnected)cry(lead().id)},620)
 }
 const lines=['Petals blew in overnight. Mind the step.','Everything here has been dried twice.','Careful. Half of this is still warm.','I pick the seeds myself.','If the lights flicker, hold on to something.','Tea first. Then we talk prices.','The quiet ones always buy the best lanterns.','Fresh off the spice boats this morning.'];
 function shop(){
  if(!dom())return;
  const scroll=over.querySelector('.modal .scroll');
  if(!scroll||scroll.querySelector('.shopFront'))return;
  const native=areas[S.i].w.find(id=>!starters.includes(id))||10;
  const front=document.createElement('div');front.className='shopFront';front.style.backgroundImage='url('+art()+')';
  front.innerHTML='<img alt="" src="'+wildlingSrc(native)+'"><p>“'+lines[S.i]+'”</p>';
  scroll.prepend(front)
 }
 // Long journals open on what matters now. Everything else is one tap away.
 function tidy(keep,label){
  if(!dom())return;
  const stack=over.querySelector('.modal .scroll .stack');if(!stack)return;
  const extra=[...stack.children].slice(keep).filter(el=>!el.matches('.shoreLinks,details'));
  if(extra.length<3)return;
  const more=document.createElement('details');more.className='posted moreNotes';
  more.innerHTML='<summary>'+label+' · '+extra.length+'</summary><div class="stack"></div>';
  extra[0].before(more);more.lastElementChild.append(...extra)
 }
 const act=interact,bag=bagUI,log=journal,notes=islandNotes;
 interact=function(id){const out=act(id);if(id==='heal'&&mode==='map')rest();return out};
 bagUI=function(isShop=false){const out=bag(isShop);if(isShop===true)shop();return out};
 journal=function(){
  const out=log();
  if(dom()&&onMainland()&&over.querySelector('.journalArt')){
   const stack=over.querySelector('.modal .scroll .stack'),mark=[...stack.children].findIndex(el=>el.matches('.shoreLabel')&&el.textContent==='A friend');
   if(mark>0)tidy(mark,'Friends and side trips')
  }
  return out
 };
 islandNotes=function(){const out=notes();if(onMainland())tidy(5,'More on this island');return out};
 return {rest,shop,tidy}
})();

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
 // Old rooms used numbered pins. Named places need to sit on the picture, and a
 // person's name belongs over that person. Works in picture space, so the art
 // can fill any phone without the labels drifting.
 function labels(){
  if(!dom())return;
  const room=$('chamber'),host=room?.querySelector?.('.hostFig');if(!room?.isConnected)return;
  const pins=[...room.querySelectorAll('.brassPin')],tall=matchMedia('(orientation:portrait)').matches;
  for(const p of pins){p.dataset.x??=parseFloat(p.style.left);p.dataset.y??=parseFloat(p.style.top)}
  if(!tall){for(const p of pins){p.style.left=p.dataset.x+'%';p.style.top=p.dataset.y+'%'}return}
  const w=room.clientWidth,h=room.clientHeight,size=Math.max(w,h),dx=(w-size)/2,dy=(h-size)/2;
  const words=(host?.getAttribute('aria-label')||'').toLowerCase().split(/\s+/).filter(k=>k.length>1&&!['miss','chef','baker','captain','the'].includes(k));
  const mine=pins.findIndex(p=>words.some(k=>p.getAttribute('aria-label').toLowerCase().split(/\s+/).includes(k)));
  const set=(p,x,y)=>{const half=p.offsetWidth/2+8;p.style.left=lim(x,half,w-half)+'px';p.style.top=lim(y,96,h-30)+'px'};
  pins.forEach((p,j)=>{if(j!==mine)set(p,dx+p.dataset.x/100*size,dy+p.dataset.y/100*size)});
  const box=e=>({l:e.offsetLeft-e.offsetWidth/2,r:e.offsetLeft+e.offsetWidth/2,t:e.offsetTop-e.offsetHeight/2,b:e.offsetTop+e.offsetHeight/2});
  if(host){
   const top=host.offsetTop-host.offsetHeight;
   if(mine>=0){set(pins[mine],host.offsetLeft,top-12);host.onclick=e=>{e.stopPropagation();walkSpot(mine)}}
   else if(inside?.n===4)host.onclick=e=>{e.stopPropagation();toast(host.getAttribute('aria-label')+' · Mind the hatch. It sticks.')};
   // Nothing may cover a face.
   pins.forEach((p,j)=>{if(j===mine)return;const a=box(p);if(a.r>host.offsetLeft-host.offsetWidth*.42&&a.l<host.offsetLeft+host.offsetWidth*.42&&a.b>top&&a.t<host.offsetTop)set(p,p.offsetLeft,top-24-(mine>=0?46:0))})
  }
  for(let pass=0;pass<4;pass++)pins.forEach((p,j)=>pins.forEach((q,k)=>{
   if(k<=j)return;const a=box(p),b=box(q);
   if(a.r+4>b.l&&a.l-4<b.r&&a.b+4>b.t&&a.t-4<b.b){const m=j===mine?q:p;set(m,m.offsetLeft,m.offsetTop-(Math.min(a.b,b.b)-Math.max(a.t,b.t)+8))}
  }))
 }
 const room=visitRoom,mine=coalRoom,grove=fernRoom,reef=visitKeyRoom;
 visitRoom=function(n){const out=room(n);labels();return out};
 coalRoom=function(n){const out=mine(n);labels();return out};
 fernRoom=function(n){const out=grove(n);labels();return out};
 visitKeyRoom=function(n){const out=reef(n);labels();return out};
 if(typeof window!=='undefined')window.addEventListener?.('resize',()=>{if(over.querySelector?.('#chamber'))labels()});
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
 return {rest,shop,tidy,labels}
})();

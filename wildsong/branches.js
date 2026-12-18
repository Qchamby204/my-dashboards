'use strict';
// Local platform coordinates keep the feet of every traveller on the island surface.
const landY=[.23,.22,.31,.35,.27,.39,.47,.36,.37];
function openSky(){
 const f=grove(),r=f.route;
 if(!r||!atFern()||B)return;
 f.aloft=true;save();stopStick();clearToast();path=[];keys.clear();onArrival=targetTile=null;focusOverlay(true);esc=skyPause;
 over.innerHTML='<section role="dialog" aria-label="Treetop trail" id="skyWalk" class="fill"><div class="fill oldStorm"></div><div class="fill skyVeil"></div><canvas class="fill" id="windMotes"></canvas>'+
 '<header class="canopyTop"><div class="trailName"><small id="skyWhen"></small><b>'+skyNames[r.k]+'</b></div><div id="skyLoot"></div><button onclick="skyPause()" aria-label="Pause trail">'+ico('menu')+'</button></header>'+
 '<div id="skyField"><canvas id="ropeways" class="fill"></canvas><div id="skyLands" class="fill"></div><img id="skyHero" alt="You" src="walk/1.webp"></div>'+
 '<footer class="canopyBottom"><div class="skyRead"><b id="skySteps"></b><span role="status" id="skyHint"></span></div><div class="skyControls"><button id="skyBack" onclick="undoSky()">Undo</button><button id="skyEra" onclick="skyTime()"></button><button onclick="skyHint()">Hint</button></div></footer></section>';
 const view=branchView={r,el:$('skyWalk'),field:$('skyField'),busy:false};
 syncBranches();
 if(typeof requestAnimationFrame!=='function')return;
 const air=$('windMotes'),ctx=air.getContext('2d');
 let then=0;
 function frame(t){
  if(branchView!==view||view.el!==$('skyWalk'))return;
  const w=view.field.clientWidth,h=view.field.clientHeight;
  if(w!==view.w||h!==view.h)placeLands(view);
  if(t-then>33&&!document.hidden&&!motionLow){
   then=t;drawWind(ctx,air,view,t)
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function skyTile(r,j){
 const [m,rings,items,color]=skyTrails[r.k];
 if(j===1)return 6;
 if(rings.includes(j))return 1;
 if(items[2]%15===j)return r.k===4?7:3;
 if(j===13)return 5;
 return [color,0,2,0,4,color,0,3,2,8][(j*7+r.k*2+r.era*3)%10]
}
function syncBranches(old,phrase){
 const v=branchView;if(!v)return;
 const {r}=v,k=r.k,here=r.p%15,ring=skyRing(k,r.p),other=r.era?'Day':'Storm',step=skyPaths(k,r.p);
 const swap=r.hint!=null&&Math.abs(r.hint-r.p)===15;
 v.el.className='fill'+(r.era?' stormTime':'')+(motionLow?' still':'');
 $('skyWhen').textContent=r.era?'Great Squall • 12 years ago':'Fernwild • Today';
 $('skyLoot').innerHTML=[0,1].map(j=>'<span aria-label="'+(j?'Kit':'Linn')+(r.bits&1<<j?' found':' missing')+'" class="'+(r.bits&1<<j?'there':'')+'">'+person(81+j)+(r.bits&1<<j?ico('check'):'')+'</span>').join('')+(k<4?petalIcon(r.bits&4):'<span aria-label="Golden seed '+(r.bits&4?'found':'missing')+'" class="'+(r.bits&4?'there':'')+'">'+ico('star')+(r.bits&4?ico('check'):'')+'</span>');
 const rem=grove().compass?(skySolve(k,r.p,r.bits)||skySolve(k,r.p,r.bits,false))?.length:null;
 $('skySteps').textContent=rem!=null?rem+' left':r.steps+(r.steps===1?' step':' steps');
 $('skyEra').className=(ring?'active':'')+(swap?' goldMove':'');
 $('skyEra').innerHTML=ico(r.era?'sun':'volt')+(ring?'To '+other:'Find a stump');
 $('skyBack').disabled=!r.history.length;
 const clue=here===1?'Find both echoes to enter.':(r.bits&3)===3?'Both echoes found. Reach the house.':ring?'Change time to reveal other paths.':r.steps===0?'Follow gold rings to both children.':'Only solid bridges can be crossed.';
 skyMessage(phrase||clue);
 v.tiles=Array.from({length:15},(_,j)=>skyTile(r,j));
 $('skyLands').innerHTML=v.tiles.map((tile,j)=>{
  const name=j===1?'House':tile===1?'Time stump':'Branch';
  const p=r.era*15+j,choice=step.includes(p),active=j===here,hint=p===r.hint;
  const item=skyTrails[k][2].findIndex(x=>x%15===j);
  const found=item>=0&&(r.bits&1<<item),faded=item>=0&&skyTrails[k][2][item]!==p;
  const label=item<0||found?'':(faded?(r.era?'Day ':'Storm '):'')+['Linn','Kit',k===4?'Seed':'Petal'][item];
  let visit='';
  if(label)visit='<div class="isleGuest '+(faded?'faded':'')+'">'+(item===2?k<4?petalIcon():'<span class="skyStar">'+ico('star')+'</span>':roomFigure(81+item))+(faded?ico(r.era?'sun':'volt'):'')+'</div>';
  const classes=['branch',active?'here':'',choice?'reach':'',hint?'wanted':'',tile===1?'timeStump':'',j===1?'skyHouse':''].join(' ');
  return '<button class="'+classes+'" aria-label="'+(label||name)+' • '+(j+1)+(active?' • You are here':'')+'" onclick="tapLand('+j+')" style="--foot:'+(100*landY[tile])+'%"><img alt="" class="treeRock" src="fern/i'+tile+'.webp"><i class="landing"></i>'+visit+(tile===1&&!active?'<span class="clockStone">'+ico('tune')+'</span>':'')+(j===1&&!active?'<span class="goalHouse">'+ico((r.bits&3)===3?'check':'padlock')+'</span>':'')+'</button>'
 }).join('');
 if(typeof requestAnimationFrame==='function')placeLands(v,old)
}
function tapLand(j){
 const r=grove().route;if(!r||branchView?.busy)return;
 const p=r.era*15+j;
 if(p===r.p&&skyRing(r.k,p))return skyTime();
 if(skyPaths(r.k,r.p).includes(p))return skyStep(p);
 const mark=skyTrails[r.k][2].findIndex(q=>q%15===j);
 skyMessage(mark>=0&&skyMark(r.k,p)<0?'Look here in the '+(r.era?'daylight.':'storm.'):j===1?'Find both children, then walk here.':skyRing(r.k,p)?'Reach this stump to change time.':'Tap a nearby island with a gold ring.')
}
function placeLands(v,old){
 const w=v.w=v.field.clientWidth,h=v.h=v.field.clientHeight;
 if(!w||!h)return;
 const wide=innerWidth>innerHeight,{r}=v,tiles=$('skyLands').children;
 const dx=w/(wide?5:3),dy=h/(wide?3:5);
 const side=Math.min(dx*.82,dy*.91,155),width=Math.max(40,side);
 const point=j=>{
  const row=Math.floor(j/3),col=j%3;
  const a=wide?4-row:col,b=wide?col:row;
  return [(a+.5+.066*Math.sin(32+j*3.7))*dx,(b+.52+.061*Math.cos(j*5))*dy]
 };
 const points=v.points=v.tiles.map((tile,j)=>{
  const [x,y]=point(j),style=tiles[j].style;
  style.width=width+'px';style.height=width+'px';style.left=x+'px';style.top=y+'px';style.zIndex=String(Math.floor(y));return [x,y]
 });
 const hero=$('skyHero'),j=r.p%15,[x,y]=points[j],z=hero.style;
 z.height=width*.65+'px';z.left=x+'px';z.top=y+'px';
 v.unit=width;
 drawRopes($('ropeways'),points,r,w,h,width);
 if(old!=null&&!motionLow){
  if(old%15!==j){
   const [a,b]=points[old%15],ms=quick?185:335;
   const face=Math.abs(a-x)>Math.abs(b-y)?4:b>y?7:1;
   hero.src='walk/'+face+'.webp';z.scale=face===4&&a<x?'-1 1':'1';
   const dir=face===4&&a<x?-1:1;
   v.busy=true;
   const run=hero.animate(Array.from({length:13},(_,i)=>{
    const u=i/12;
    return {transform:'translate('+dir*(a-x)*(1-u)+'px,'+((b-y)*(1-u)-width*.32*4*u*(1-u))+'px)'}
   }),{duration:ms,easing:'ease-in-out'});
   run.onfinish=run.oncancel=()=>{v.busy=false;hero.src='walk/1.webp';z.scale='1'}
  }else{
   hero.animate([{filter:'brightness(3) drop-shadow(0 0 18px #fff)'},{filter:'brightness(1)'}],{duration:540});
   $('skyLands').animate([{opacity:.45},{opacity:1}],{duration:430})
  }
 }
}
function drawRopes(canvas,points,r,w,h,d){
 const ratio=Math.min(devicePixelRatio,2),c=canvas.getContext('2d');
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);c.scale(ratio,ratio);
 function line(x,y,a,b,t,ink){c.strokeStyle=ink;c.lineWidth=t;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 const m=skyTrails[r.k][0];
 skyEdges.forEach(([j,k],index)=>{
  const open=+m[index]&(1<<r.era),near=j===r.p%15||k===r.p%15;
  if(!+m[index])return;
  const [x,y]=points[j],[a,b]=points[k],length=Math.hypot(x-a,y-b),t=d*.10;
  c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));
  if(!open){
   c.setLineDash([3,8]);line(0,0,length,0,2,'#fffdd990');c.restore();return
  }
  const wood=near?'#ffe2a1':r.era?'#bd9c96':'#ce995e';
  for(let i of [-1,1])line(0,t*i,length,t*i,4,'#371c28');
  const planks=Math.round(length/Math.max(6,d*.082)),size=length/planks;
  for(let i=1;i<planks;i++){
   const xx=i*size;line(xx,-t,xx,t,size-.2,'#4d2a24');line(xx,-t*.92,xx,t*.92,size-1.7,i%2?wood:near?'#ffb34d':'#b1815e')
  }
  for(let i of [-1,1])line(0,t*i,length,t*i,1.7,near?'#ffdf71':'#edd3a1');
  c.restore()
 })
}
function drawWind(c,el,v,t){
 const w=innerWidth,h=innerHeight;if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 c.clearRect(0,0,w,h);
 const storm=v.r.era;
 for(let i=0;i<(storm?85:39);i++){
  const u=rd(i,188),x=(w*rd(i,14)+t*(storm?.048:.017)+Math.sin(i+t*.001)*12)%w,y=(h*u+t*(storm?.4+u*.3:.012+u*.028))%h;
  if(storm){c.strokeStyle='#d5eaff70';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y+19);c.stroke()}
  else{c.fillStyle=i%3?'#ffc2dd':'#fff8b9';c.beginPath();c.ellipse(x,y,1.4+u,3+u,i+t*.004,0,Math.PI*2);c.fill()}
 }
 if(grove().wisp&&v.points){
  const [x,y]=v.points[v.r.p%15];
  c.fillStyle='#ffde67';for(let j=0;j<14;j++){
   const a=t*.0018+j*2.6;c.beginPath();c.arc(x+w*.5-v.w*.5+v.unit*.68*Math.cos(a),y+v.field.offsetTop+v.unit*.67*Math.sin(a),1.5+rd(j,3),0,Math.PI*2);c.fill()
  }
 }
}

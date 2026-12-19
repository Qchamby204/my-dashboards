'use strict';
// One visible stretch of the walking route. Clip the first segment that
// leaves the field so a later switchback can't point through a mountain.
const wayfinder=(()=>{
 let aim=null;
 function trace(X,Y,view,steps){
  const w=innerWidth,h=innerHeight,compact=h<=530&&w>h;
  const top=Math.max((view?.edge||0)+24,Math.min(h*.36,compact?149:204));
  const bottom=h-Math.min(h*.235,compact?86:w<1050?155:125);
  const inset=compact?43:31;
  const point=(x,y)=>({x:X(x,y+.2),y:Y(y+.2)});
  let x=S.x,y=S.y;
  const dots=[point(tx,ty)];
  if(clock)dots.push(point(x,y));
  for(const d of steps){
   x+=dirs[d][0];y+=dirs[d][1];
   const a=dots.at(-1),b=point(x,y),dx=b.x-a.x,dy=b.y-a.y;
   if(b.x<inset||b.x>w-inset||b.y<top||b.y>bottom){
    const k=Math.min(dx?(dx>0?w-inset-a.x:inset-a.x)/dx:Infinity,dy?(dy>0?bottom-a.y:top-a.y)/dy:Infinity);
    dots.push({x:a.x+dx*k,y:a.y+dy*k});
    return {dots,exit:true}
   }
   dots.push(b)
  }
  return {dots,exit:false}
 }
 function arrow(r){
  c.beginPath();c.moveTo(r,0);c.lineTo(-r*.73,r*.86);c.lineTo(-r*.32,0);c.lineTo(-r*.73,-r*.86);c.closePath();
  c.strokeStyle='#672f24';c.lineWidth=2.4;c.stroke();c.fillStyle='#ffce4f';c.fill();
  c.beginPath();c.moveTo(r,0);c.lineTo(-r*.73,-r*.86);c.lineTo(-r*.32,0);c.fillStyle='#fff9ce';c.fill()
 }
 function thread(dots,t,u){
  c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(dots[0].x,dots[0].y);
  for(let i=1;i<dots.length-1;i++){
   const a=dots[i],b=dots[i+1],prev=dots[i-1];
   c.lineTo(a.x+.22*(prev.x-a.x),a.y+.22*(prev.y-a.y));
   c.quadraticCurveTo(a.x,a.y,a.x+.22*(b.x-a.x),a.y+.22*(b.y-a.y))
  }
  const last=dots.at(-1);
  c.lineTo(last.x,last.y);
  const gap=lim(u*.31,13,20);
  for(const [col,width] of [['#2319359c',4.2],['#ffc451',1.8]]){
   c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  c.setLineDash([.1,gap-.1]);c.lineDashOffset=-(t*.022%gap);
  for(const [col,width] of [['#462539',8],['#ffac24',5.9],['#fffaca',3.5]]){
   c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  c.setLineDash([]);c.lineDashOffset=0;
  // Place the little arrowheads on straight stretches, clear of the bends.
  let distance=0;
  for(let i=1;i<dots.length;i++){
   const a=dots[i-1],b=dots[i],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);
   distance+=l;
   if(l<22||distance<gap*4||i===dots.length-1&&l<63)continue;
   c.save();c.translate(a.x+dx*.5,a.y+dy*.5);c.rotate(Math.atan2(dy,dx));
   arrow(lim(gap*.53,7,10));c.restore();distance=0
  }
 }
 function waypoint(a,b,exit,t){
  c.save();c.translate(b.x,b.y);
  const pulse=motionLow?0:.5+.5*Math.sin(t*.006);
  const circle=(r,col)=>{c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fillStyle=col;c.fill()};
  if(exit){
   c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
   circle(21+3*pulse,'#ffdf7044');circle(18,'#13223b');circle(16,'#ffbd44');circle(14,'#ffeda6');circle(13,'#133451');
   arrow(10.6+1.4*pulse)
  }else{
   circle(14+3*pulse,'#ffdf705c');circle(11,'#402838');circle(9.3,'#ffb12d');
   watchSpark(0,0,8,'#fffde0')
  }
  c.restore()
 }
 function draw(t,X,Y,u,view,focus){
  aim=null;
  if(!guiding&&!onArrival)return false;
  const steps=onArrival?path:bestTrail(focus);
  if(!steps?.length)return false;
  const {dots,exit}=trace(X,Y,view,steps);
  const end=dots.at(-1),a=dots.at(-2);
  // Lay the thread over the canopy and weather but behind the player's face.
  c.save();c.beginPath();c.rect(0,0,innerWidth,innerHeight);
  const rider=mount(),scale=view?view.scale(ty+.43):u;
  const head={x:X(tx,ty+.43),y:Y(ty+.43)-scale*(rider==='fly'?2.23:rider?1.57:1.2),rx:.48*scale,ry:.74*scale};
  c.moveTo(head.x+head.rx,head.y);c.ellipse(head.x,head.y,head.rx,head.ry,0,0,2*Math.PI);c.clip('evenodd');
  // Use the same perspective as the tap targets. Clip one face at a
  // time so overlapping characters don't make a hole in each other.
  for(const {p,x,y,w,h} of view?.hit||[]){
   if(p.hero||!(p.mon||p.buddy||p.who))continue;
   const cy=y-h*(p.who?.69:.58),rx=w*(p.who?.34:.47),ry=h*(p.who?.29:.4);
   if(!dots.some(dot=>Math.abs(dot.x-x)<rx+scale*.67&&Math.abs(dot.y-cy)<ry+scale*.67))continue;
   c.beginPath();c.rect(0,0,innerWidth,innerHeight);c.moveTo(x+rx,cy);
   c.ellipse(x,cy,rx,ry,0,0,Math.PI*2);c.clip('evenodd')
  }
  thread(dots,t,u);c.restore();
  waypoint(a,end,exit,t);
  // Retain just the visible prefix. The leading edge of a moving line
  // runs from the animated foot to the tile already being entered.
  aim={board:map,x:S.x,y:S.y,id:focus.id,wideView,w:innerWidth,h:innerHeight,dots,exit,head,
   arrival:onArrival,offset:clock?1:0,steps:steps.slice(0,dots.length-1-(clock?1:0))};
  return true
 }
 function capture(e,occupied){
  const a=aim;
  if(!a||a.arrival!==onArrival||(!onArrival&&(!guiding||walkingRoute()))||a.board!==map||a.x!==S.x||a.y!==S.y||
     a.w!==innerWidth||a.h!==innerHeight||a.wideView!==wideView||a.id!==walkingTarget()?.id)return;
  const {dots,head}=a,x=e.clientX,y=e.clientY,end=dots.at(-1);
  let n=0;
  // Keep the touch padding off characters and doorways. Only the painted
  // disc itself takes precedence over a sprite. Signs always win.
  const radius=occupied?(a.exit?18:11):22;
  if(Math.hypot(x-end.x,y-end.y)<=radius)n=dots.length-1;
  else{
   if(occupied||Math.hypot((x-head.x)/head.rx,(y-head.y)/head.ry)<1)return;
   let nearest=a.arrival?9:13;
   for(let i=1+a.offset;i<dots.length;i++){
    const p=dots[i-1],dx=dots[i].x-p.x,dy=dots[i].y-p.y;
    const k=lim(((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy),0,1);
    const gap=Math.hypot(x-p.x-k*dx,y-p.y-k*dy);
    if(gap<nearest){nearest=gap;n=Math.round(i-1+k)}
   }
  }
  if(n<=a.offset)return;
  // Tapping the last bead walks this stretch only. No auto-interaction,
  // including on the first trip out of town.
  const steps=a.steps.slice(0,n-a.offset);
  return ()=>{
   if(a.board!==map||a.x!==S.x||a.y!==S.y||a.wideView!==wideView||a.w!==innerWidth||a.h!==innerHeight)return false;
   path=steps;onArrival=null;
   targetTile=[S.x,S.y];
   for(const d of path){targetTile[0]+=dirs[d][0];targetTile[1]+=dirs[d][1]}
   aim=null;routeFeedback();
   return true
  }
 }
 function tap(e,occupied){return !fieldLabelAt(e)&&!!capture(e,occupied)?.()}
 return {draw,tap,capture}
})();

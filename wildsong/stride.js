'use strict';

// The tile clock owns every rule of travel. Curved interpolation only changes
// the centres used for the camera, the two sprites and their tap projections.
const fieldStride=(()=>{
 let board,owner,leg,pack,last;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function reset(){
  board=map;owner=S;leg=pack=last=null
 }
 function active(){return !!leg&&!motionLow&&board===map&&owner===S}
 // The sole print follows the curve the player saw, including its heading.
 function contact(){
  if(!active()||leg.steps!==S.steps||leg.x!==S.x||leg.y!==S.y)return null;
  return {x:leg.ex,y:leg.ey,dx:leg.headingX,dy:leg.headingY}
 }
 function ahead(d){
  // Inspect the next legal step without consuming a nudge or changing the path.
  const [x,y]=fieldHands.intent();
  let n=path[0]??-1;
  if(x||y){
   const across=x>0?3:1,along=y>0?0:2;
   n=x&&(!y||d%2===0)?across:along
  }
  if(n<0)return -1;
  const [u,v]=dirs[n];
  return passable(S.x+u,S.y+v)?n:-1
 }
 function segment(t){
  const {x,y,steps}=S,dx=x-oldX,dy=y-oldY;
  const d=dx?dx>0?3:1:dy>0?0:2;
  const n=ahead(d),[u,v]=dirs[n]||[0,0];
  const prior=leg&&leg.steps===steps-1&&leg.x===oldX&&leg.y===oldY&&
   (leg.end===null||leg.end+80>t)?leg:null;
  const corner=n>=0&&d%2!==n%2;
  // Quarter-tile tangency makes alternating horizontal/vertical steps
  // a straight diagonal. Hug the centreline beside a blocked inside corner.
  const cut=corner?(passable(oldX+u,oldY+v)?.25:.09):0;
  const ex=x+(u-dx)*cut,ey=y+(v-dy)*cut;
  const vx=n<0?0:(dx+u)*.5,vy=n<0?0:(dy+v)*.5;
  const incoming=prior&&prior.next===d;
  const ax=prior?prior.cx??prior.ex:oldX,ay=prior?prior.cy??prior.ey:oldY;
  const sx=incoming?prior.vx:dx*.44,sy=incoming?prior.vy:dy*.44;
  const diagonal=corner&&(path[1]===d||prior?.d===n||!path.length)||
    incoming&&prior.diagonal&&n<0;
  if(diagonal&&dy)dir=u?u>0?3:1:prior.d;
  // A partner takes the outside shoulder, keeping the same flank across
  // both halves of a diagonal. At narrow crossings it falls into single file.
  const hx=dx||(diagonal&&(u||prior?.dx))||0,hy=dy||(diagonal&&(v||prior?.dy))||0;
  if(hx)pack.flank=-hx;
  const room=passable(x+pack.flank,y-Math.sign(hy));
  let ox=pack.flank*(hy?room?1.05:.38:1.24),oy=hy?(room?-.83:-1.04)*hy:0;
  if(hx&&hy&&!room&&passable(x-hx,y)){ox=-1.21*hx;oy=-.18*hy}
  pack.aim=Math.atan2(oy,ox);pack.reach=Math.hypot(ox,oy);
  const length=Math.hypot(hx,hy)||1;
  leg={x,y,steps,dx,dy,d,next:n,diagonal,ax,ay,sx,sy,ex,ey,vx,vy,end:null,
   headingX:hx/length,headingY:hy/length}
 }
 function follow(dt){
  const p=pack,d=p.aim-p.angle;
  let delta=Math.atan2(Math.sin(d),Math.cos(d));
  // On a U-turn, sweep behind the player instead of crossing their face.
  if(Math.abs(delta)>2.9&&Math.sin(p.angle+delta*.5)>0)delta-=Math.sign(delta)*Math.PI*2;
  p.angle+=Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-dt/66)),dt*.013);
  p.distance+=(p.reach-p.distance)*(1-Math.exp(-dt/70));
  if(Math.abs(delta)<.007)p.angle=p.aim;
  if(Math.abs(p.reach-p.distance)<.006)p.distance=p.reach;
  buddyX=tx+p.distance*Math.cos(p.angle);
  buddyY=ty+p.distance*Math.sin(p.angle);
  return p.angle!==p.aim||p.distance!==p.reach
 }
 function advance(t){
  if(board!==map||owner!==S||motionLow||leg&&(!clock&&leg.steps!==S.steps||
     leg.steps===S.steps&&(S.x!==leg.x||S.y!==leg.y)))reset();
  if(motionLow||!clock&&!leg)return false;
  if(!pack)pack={angle:Math.PI,distance:1.26,flank:-1};
  const dt=last===null?0:Math.min(80,Math.max(0,t-last));last=t;
  if(clock&&(!leg||leg.steps!==S.steps))segment(t);
  const l=leg;
  if(clock){
   // Cubic Hermite endpoints share their tangent through each turn.
   const a=clamp(1-clock/stepMs),b=1-a,k=a*a*(3-2*a),s=a*b*b,e=-a*a*b;
   tx=l.ax+(l.ex-l.ax)*k+l.sx*s+l.vx*e;
   ty=l.ay+(l.ey-l.ay)*k+l.sy*s+l.vy*e
  }else{
   // The very first held step has a brief repeat guard. Rest at the
   // prepared corner while the thumb is still pointing along the route.
   if(l.end===null&&l.next>=0&&ahead(l.d)===l.next){
    tx=l.ex;ty=l.ey;return follow(dt)
   }
   l.end??=t;
   // A late release can cancel a predicted turn. Let the camera settle on
   // the occupied tile without advancing any game clock or taking a step.
   const drift=(1-clamp((t-l.end)/76))**2;
   tx=l.cx=l.x+(l.ex-l.x)*drift;ty=l.cy=l.y+(l.ey-l.y)*drift
  }
  return follow(dt)||(!clock&&t-l.end<90)
 }
 return {reset,active,advance,contact}
})();

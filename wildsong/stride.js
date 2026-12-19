'use strict';

// The tile clock owns every rule of travel. Curved interpolation only changes
// the centres used for the camera, the two sprites and their tap projections.
const fieldStride=(()=>{
 let board,owner,leg,pack,last,anchor,phase=0,effort=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function reset(){
  board=map;owner=S;leg=pack=last=anchor=null;phase=effort=0
 }
 function active(){return !!leg&&!motionLow&&board===map&&owner===S}
 // The sole print follows the curve the player saw, including its heading.
 function contact(){
  if(!active()||leg.steps!==S.steps||leg.x!==S.x||leg.y!==S.y)return null;
  return {x:leg.ex,y:leg.ey,dx:leg.headingX,dy:leg.headingY}
 }
 function ahead(d){
  // Inspect the next legal step without consuming a nudge or changing the path.
  if(fieldHands.peek)return fieldHands.peek();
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
  // Manual input already chose a facing from the thumb angle. Never flip
  // that heading for the brief cross-step of a shallow diagonal.
  if(!fieldHands.peek||!fieldHands.intent().some(Boolean)){
   if(diagonal&&dy)dir=u?u>0?3:1:prior.d;
   if(prior&&prior.d===n&&corner&&path[1]===n)dir=n
  }
  // A partner takes the outside shoulder, keeping the same flank across
  // both halves of a diagonal. At narrow crossings it falls into single file.
  const hx=dx||(diagonal&&(u||prior?.dx))||0,hy=dy||(diagonal&&(v||prior?.dy))||0;
  if(hx)pack.flank=-hx;
  const room=passable(x+pack.flank,y-Math.sign(hy));
  let ox=pack.flank*(hy?room?1.05:.38:1.24),oy=hy?(room?-.83:-1.04)*hy:0;
  if(hx&&hy&&!room&&passable(x-hx,y)){ox=-1.21*hx;oy=-.18*hy}
  pack.aim=Math.atan2(oy,ox);pack.reach=Math.hypot(ox,oy);pack.room=room;
  const length=Math.hypot(hx,hy)||1;
  leg={x,y,steps,dx,dy,d,next:n,diagonal,ax,ay,sx,sy,ex,ey,vx,vy,start:0,end:null,
   headingX:hx/length,headingY:hy/length}
 }
 // Refit only the untravelled part of a step when a new tap or stick
 // turn changes the exit. Preserve both the pose and its instantaneous
 // velocity, avoiding a camera snap or a lurch towards the previous turn.
 function sample(l,q){
  const span=1-l.start,a=clamp((q-l.start)/span),b=1-a;
  const k=a*a*(3-2*a),s=a*b*b*span,e=-a*a*b*span;
  tx=l.ax+(l.ex-l.ax)*k+l.sx*s+l.vx*e;
  ty=l.ay+(l.ey-l.ay)*k+l.sy*s+l.vy*e;
  if(q>.68)return;
  const n=ahead(l.d);
  if(n===l.next)return;
  const [u,v]=dirs[n]||[0,0];
  const turn=n>=0&&n%2!==l.d%2;
  const cut=turn?(passable(oldX+u,oldY+v)?.25:.09)*clamp((1-q)*1.55):0;
  const dk=6*a*b/span,ds=b*(1-3*a),de=a*(3*a-2);
  l.sx=(l.ex-l.ax)*dk+l.sx*ds+l.vx*de;
  l.sy=(l.ey-l.ay)*dk+l.sy*ds+l.vy*de;
  l.start=q;l.ax=tx;l.ay=ty;l.next=n;
  l.ex=l.x+(u-l.dx)*cut;l.ey=l.y+(v-l.dy)*cut;
  l.vx=n<0?0:(l.dx+u)*.5;l.vy=n<0?0:(l.dy+v)*.5;
  l.diagonal=turn;
  const len=Math.hypot(l.vx,l.vy);
  l.headingX=len?l.vx/len:l.dx;l.headingY=len?l.vy/len:l.dy
 }
 // Running poses and the partner's lighter trailing beat share a physical
 // cadence. A quicker tile clock never makes the feet flicker at 15 Hz.
 function cadence(dt){
  if(clock){
   if(!effort)phase=S.steps%2;
   else phase=(phase+dt/(116+stepMs*.4))%2;
   effort=Math.min(1,effort+dt/52)
  }else effort=Math.max(0,effort-dt/82)
 }
 function beat(lag=0){
  return active()?Math.abs(Math.sin((phase-lag)*Math.PI))*effort:Math.sin(Math.PI*clock/stepMs)
 }
 function side(){return (active()?Math.floor(phase):S.steps)%2?1:-1}
 function pose(){return beat()>.47?side()>0?2:0:1}
 function lift(t){return beat()*.063+Math.sin(t*.004)*.018*(1-effort)}
 function follow(dt){
  const p=pack,d=p.aim-p.angle;
  let delta=Math.atan2(Math.sin(d),Math.cos(d));
  // On a U-turn, sweep behind the player instead of crossing their face.
  if(Math.abs(delta)>2.9&&Math.sin(p.angle+delta*.5)>0)delta-=Math.sign(delta)*Math.PI*2;
  p.angle+=Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-dt/66)),dt*.013);
  // Leave a little air on open stretches. When the player stops, let
  // the partner take its own last half-stride back to their shoulder.
  const spacing=p.reach+(p.room?.14*effort:0);
  p.distance+=(spacing-p.distance)*(1-Math.exp(-dt/86));
  if(Math.abs(delta)<.007)p.angle=p.aim;
  if(Math.abs(spacing-p.distance)<.006)p.distance=spacing;
  buddyX=tx+p.distance*Math.cos(p.angle);
  buddyY=ty+p.distance*Math.sin(p.angle);
  return p.angle!==p.aim||p.distance!==spacing
 }
 function advance(t){
  if(board!==map||owner!==S||motionLow||leg&&(!clock&&leg.steps!==S.steps||
     leg.steps===S.steps&&(S.x!==leg.x||S.y!==leg.y)))reset();
  if(motionLow||!clock&&!leg)return false;
  if(!pack)pack={angle:Math.PI,distance:1.26,flank:-1};
  const dt=last===null?0:Math.min(80,Math.max(0,t-last));last=t;
  if(clock&&(!leg||leg.steps!==S.steps))segment(t);
  const l=leg;
  cadence(dt);
  if(clock){
   sample(l,clamp(1-clock/stepMs))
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
 // Follow the actual interpolated position, including retargets. Blend
 // with a short damped track to absorb cross-steps without a delayed pan.
 // All drawing and inverse hit tests share this one frame's centre.
 function frameCamera(t){
  if(!active()||wideView||!onMainland()||!anchor||t<anchor.t||t-anchor.t>155||
      Math.hypot(tx-anchor.x,ty-anchor.y)>2.5){
   anchor={t,x:tx,y:ty};camX=tx;camY=ty;return
  }
  const ease=1-Math.exp(-(t-anchor.t)/(clock?82:25));
  anchor.t=t;
  anchor.x+=(tx-anchor.x)*ease;anchor.y+=(ty-anchor.y)*ease;
  const gap=Math.hypot(tx-anchor.x,ty-anchor.y);
  if(gap<.008){anchor.x=tx;anchor.y=ty;camX=tx;camY=ty;return}
  const mix=Math.min(.54,.32/gap);
  camX=tx+(anchor.x-tx)*mix;camY=ty+(anchor.y-ty)*mix
 }
 return {reset,active,advance,contact,beat,side,pose,lift,frameCamera}
})();

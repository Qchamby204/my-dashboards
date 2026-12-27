'use strict';

// The tile clock owns every rule of travel. Curved interpolation only changes
// the centres used for the camera, the two sprites and their tap projections.
const fieldStride=(()=>{
 let board,owner,leg,pack,last,anchor,gait,phase=0,effort=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function reset(){
  board=map;owner=S;leg=pack=last=anchor=gait=null;phase=effort=0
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
 // An unobstructed tap has one bearing, even when the legal steps vary
 // between three tiles across and one down. Check the whole run once.
 // A detour or a blocked inside corner must use the ordinary curved path.
 function openRun(d,prior){
  if(typeof targetTile==='undefined'||!targetTile)return null;
  if(prior?.route===path&&prior.guide)return prior.guide;
  return bearing(oldX,oldY,[d,...path],...targetTile)
 }
 function bearing(x,y,steps,toX,toY){
  const count=steps.length,dx=toX-x,dy=toY-y;
  if(!dx||!dy||Math.abs(dx)+Math.abs(dy)!==count)return null;
  let a=0,b=0;
  for(let j=0;j<count;j++){
   const step=steps[j],next=steps[j+1];
   if(next!=null&&step%2!==next%2&&
      !passable(x+a+dirs[next][0],y+b+dirs[next][1]))return null;
   a+=dirs[step][0];b+=dirs[step][1];
   if(Math.abs(a*count-dx*(j+1))*2>count||Math.abs(b*count-dy*(j+1))*2>count)return null
  }
  return {x:toX,y:toY,dx:dx/count,dy:dy/count}
 }
 // Use the same line for the preview and for the remaining portion of a
 // straight run. Mid-stride the avatar can be between two tile centres.
 function trail(steps){
  if(motionLow)return null;
  if(active()&&steps===leg.route&&leg.guide)return leg.guide;
  let x=S.x,y=S.y;
  for(const d of steps){x+=dirs[d][0];y+=dirs[d][1]}
  return bearing(S.x,S.y,steps,x,y)
 }
 // A shallow cross-step must not swing the partner from flank to flank.
 // Slide towards single file at a cliff before changing shoulders.
 function shoulder(x,y,hx,hy){
  if(hx)pack.flank=-Math.sign(hx);
  const side=pack.flank,back=-Math.sign(hy);
  const room=passable(x+side,y+back);
  const angle=room?Math.min(.73,Math.atan2(Math.abs(hy),Math.abs(hx))*.78):0;
  let ox=side*1.34*Math.cos(angle),oy=back*1.34*Math.sin(angle);
  if(!room){
   if(passable(x+side,y)){ox=side*1.21;oy=back*.16}
   else if(back){ox=side*.36;oy=back*1.14}
   else ox=side*1.11
  }
  pack.aim=Math.atan2(oy,ox);pack.reach=Math.hypot(ox,oy);pack.room=room
 }
 function segment(t){
  const {x,y,steps}=S,dx=x-oldX,dy=y-oldY;
  const d=dx?dx>0?3:1:dy>0?0:2;
  const n=ahead(d),[u,v]=dirs[n]||[0,0];
  const prior=leg&&leg.steps===steps-1&&leg.x===oldX&&leg.y===oldY&&
   (leg.end===null||leg.end+80>t)?leg:null;
  const corner=n>=0&&d%2!==n%2;
  const guide=openRun(d,prior);
  // Quarter-tile tangency makes alternating horizontal/vertical steps
  // a straight diagonal. Hug the centreline beside a blocked inside corner.
  const cut=corner?(passable(oldX+u,oldY+v)?.25:.09):0;
  const ex=guide?guide.x-path.length*guide.dx:x+(u-dx)*cut;
  const ey=guide?guide.y-path.length*guide.dy:y+(v-dy)*cut;
  const vx=n<0?0:guide?guide.dx:(dx+u)*.5,vy=n<0?0:guide?guide.dy:(dy+v)*.5;
  const incoming=prior&&prior.next===d;
  const ax=prior?prior.cx??prior.ex:oldX,ay=prior?prior.cy??prior.ey:oldY;
  // Hermite tangents are per step. Convert a continuing velocity into
  // this step's units when a redirected path changes the clock duration.
  const ratio=incoming?Math.min(1.6,stepMs/prior.ms):1;
  const sx=incoming?prior.vx*ratio:(guide?.dx??dx)*.64;
  const sy=incoming?prior.vy*ratio:(guide?.dy??dy)*.64;
  const diagonal=corner&&(path[1]===d||prior?.d===n||!path.length)||
    incoming&&prior.diagonal&&n<0;
  // Manual input already chose a facing from the thumb angle. Never flip
  // that heading for the brief cross-step of a shallow diagonal.
  if(guide){
   dir=Math.abs(guide.dx)>=Math.abs(guide.dy)?guide.dx>0?3:1:guide.dy>0?0:2
  }else if(!fieldHands.peek||!fieldHands.intent().some(Boolean)){
   if(diagonal&&dy)dir=u?u>0?3:1:prior.d;
   if(prior&&prior.d===n&&corner&&path[1]===n)dir=n
  }
  // A partner takes the outside shoulder, keeping the same flank across
  // both halves of a diagonal. At narrow crossings it falls into single file.
  const hx=guide?.dx||(dx||(diagonal&&(u||prior?.dx))||0);
  const hy=guide?.dy||(dy||(diagonal&&(v||prior?.dy))||0);
  shoulder(x,y,hx,hy);
  const length=Math.hypot(hx,hy)||1;
  leg={x,y,steps,dx,dy,d,next:n,diagonal,ax,ay,sx,sy,ex,ey,vx,vy,start:0,end:null,guide,route:path,ms:stepMs,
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
  if(q>.93)return;
  const n=ahead(l.d);
  if(n===l.next&&(!l.guide||l.route===path))return;
  const [u,v]=dirs[n]||[0,0];
  const turn=n>=0&&n%2!==l.d%2;
  const cut=turn?(passable(oldX+u,oldY+v)?.25:.09)*clamp((1-q)*1.55):0;
  const dk=6*a*b/span,ds=b*(1-3*a),de=a*(3*a-2);
  l.sx=(l.ex-l.ax)*dk+l.sx*ds+l.vx*de;
  l.sy=(l.ey-l.ay)*dk+l.sy*ds+l.vy*de;
  l.start=q;l.ax=tx;l.ay=ty;l.next=n;l.guide=null;
  // A second tap can arrive well into an off-centre cross-step. Bound
  // the correction by remaining travel, leaving late stops to settle.
  const ox=l.x+(u-l.dx)*cut-l.ex,oy=l.y+(v-l.dy)*cut-l.ey;
  const weight=Math.min(1,(1-q)*.86/Math.max(.001,Math.hypot(ox,oy)));
  l.ex+=ox*weight;l.ey+=oy*weight;
  l.vx=n<0?0:(l.dx+u)*.5;l.vy=n<0?0:(l.dy+v)*.5;
  l.diagonal=turn;
  const len=Math.hypot(l.vx,l.vy);
  l.headingX=len?l.vx/len:l.dx;l.headingY=len?l.vy/len:l.dy
 }
 // Drive the boots from distance actually covered by the sprite. A
 // shallow diagonal has the same stride length as a straight run. Keep
 // the last rendered position here because the tile clock also writes tx.
 function cadence(dt,running){
  const dx=tx-gait.x,dy=ty-gait.y,travel=Math.hypot(dx,dy);
  gait.x=tx;gait.y=ty;
  if(running){
   if(!effort)phase=S.steps%2;
   phase=(phase+travel/1.28)%2;
   effort=Math.min(1,effort+travel/.27);
   if(travel>.001){
    gait.lean+=(dx/travel-gait.lean)*(1-Math.exp(-travel/.29));
    // Visual bearing only. On a bend use the actual tangent, not the
    // cardinal grid step. A guided diagonal has a constant heading.
    const f=gait.vx===undefined||leg.guide?1:1-Math.exp(-travel/.13);
    const x=leg.guide?leg.headingX:dx/travel,y=leg.guide?leg.headingY:dy/travel;
    gait.vx=(gait.vx??x)*(1-f)+x*f;gait.vy=(gait.vy??y)*(1-f)+y*f
   }
  }else{
   effort=Math.max(0,effort-dt/108);
   if(!effort)gait.lean=0
  }
 }
 // Renderer reads this once per frame. No second movement timer.
 function cycle(){
  if(!active()||!effort)return null;
  return {phase,effort,dx:gait.vx??leg.headingX,dy:gait.vy??leg.headingY}
 }
 function beat(lag=0){
  return active()?Math.abs(Math.sin((phase-lag)*Math.PI))*effort:Math.sin(Math.PI*clock/stepMs)
 }
 function side(){return (active()?Math.floor(phase):S.steps)%2?1:-1}
 function lean(){return active()?gait.lean*effort:0}
 function pose(){return beat()>.23?side()>0?2:0:1}
 function lift(t){return beat()*.063+Math.sin(t*.004)*.012*(1-effort)}
 function park(){
  // Put the centre of the idle portrait between adjacent ground targets.
  // Keep the existing shoulder position if that bank is blocked.
  if(passable(S.x+pack.flank,S.y)){
   pack.aim=Math.atan2(-.22,pack.flank*1.38);pack.reach=Math.hypot(.22,1.38);pack.room=false
  }
 }
 function follow(dt){
  const p=pack;
  const d=p.aim-p.angle;
  let delta=Math.atan2(Math.sin(d),Math.cos(d));
  // On a U-turn, sweep behind the player instead of crossing their face.
  if(Math.cos(p.angle)*Math.cos(p.aim)<0&&Math.sin(p.angle+delta*.5)>0)delta-=Math.sign(delta)*Math.PI*2;
  p.angle+=Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-dt/66)),dt*.013);
  // Leave a little air on open stretches. When the player stops, let
  // the partner take its own last half-stride back to their shoulder.
  // A large partner keeps a wider berth, so it never stands in the traveller.
  const spacing=p.reach*Math.max(1,1+(partnerBuild()-1)*.52)+(p.room?.14*effort:0);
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
  if(!pack){
   const ox=buddyX-oldX,oy=buddyY-oldY,r=Math.hypot(ox,oy);
   const nearby=r>1.05&&r<1.55;
   pack={angle:nearby?Math.atan2(oy,ox):Math.PI,distance:nearby?r:1.26,flank:-1};
   gait={x:oldX,y:oldY,lean:0}
  }
  const dt=last===null?0:Math.min(80,Math.max(0,t-last));last=t;
  if(clock&&(!leg||leg.steps!==S.steps))segment(t);
  const l=leg;
  if(clock){
   sample(l,clamp(1-clock/stepMs))
  }else{
   // The very first held step has a brief repeat guard. Rest at the
   // prepared corner while the thumb is still pointing along the route.
   if(l.end===null&&l.next>=0&&ahead(l.d)===l.next){
    tx=l.ex;ty=l.ey;cadence(dt,true);return follow(dt)
   }
   if(l.end===null){l.end=t;park()}
   // A late release can cancel a predicted turn. Let the camera settle on
   // the occupied tile without advancing any game clock or taking a step.
   const drift=(1-clamp((t-l.end)/76))**2;
   tx=l.cx=l.x+(l.ex-l.x)*drift;ty=l.cy=l.y+(l.ey-l.y)*drift
  }
  cadence(dt,!!clock);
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
 return {reset,active,advance,contact,trail,cycle,beat,side,pose,lift,lean,frameCamera}
})();

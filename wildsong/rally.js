'use strict';

// World coordinates are independent of the screen. A lane is one step sideways
// and lift is in companion heights. This also lets us resize during a volley.
function createBeachRally({id=1,low=false,onVolley=()=>{},onCatch=()=>{},onMiss=()=>{}}={}){
 const tau=Math.PI*2,clamp=n=>Math.min(1,Math.max(0,n)),mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t),arc=t=>4*t*(1-t);
 const seed=(Number(id)||1)*1.73,near=.096,far=.059,floor=.815;
 let phase='serve',time=0,score=0,start,spin=0,early=0,perfect=false;
 // A long first bounce gives players time to learn. Always keep a
 // generous window and a visible cue even at the fastest tempo.
 const pace=()=>Math.min(score/12,1);
 const outTime=()=>.84-.26*pace(),inTime=()=>1.02-.32*pace();
 const windowTime=()=>.5-.21*pace();
 const open=()=>phase==='in'&&(low||time>=inTime()-.105+.04*pace());
 const step=()=>Math.sin(seed+score*2.4)*.88;
 const lane=()=>score===0?0:1.65*Math.sin(seed+.9+score*2.06);
 const pose=()=>{
  if(low)return {jump:0,shift:0};
  const dist=phase==='out'?outTime()-time:phase==='in'?-time:2;
  return {jump:1-clamp(Math.abs(dist)/.31)**2,shift:step()*ease(clamp(1-Math.abs(dist)/.54))}
 };
 function info(){
  const body={score,...pose()};
  if(phase==='serve')return {...body,label:'Serve',hint:'Tap anywhere to toss the ball.'};
  if(phase==='again')return {...body,label:'Again',hint:score?'Nice rally! Tap to serve again.':'One more try? Tap to serve again.'};
  if(open())return {...body,label:'Return',hint:low?'Tap to send it back.':'Now! Tap to send it back!'};
  if(phase==='out'&&perfect&&!early)return {...body,label:'Wait',hint:'Perfect return! Watch the gold ring.'};
  return {...body,label:'Wait',hint:early>0?'A little early! Watch the ring.':'Tap when the ball reaches the gold ring.'}
 }
 function sample(t){
  if(phase==='serve'){
   const bob=low?0:Math.sin(t*3.3);
   return {lane:0,x:0,ground:floor,lift:near*(1.2+.1*bob),r:near,angle:bob*.08}
  }
  const partner={lane:step(),x:-.3,ground:.67,lift:.52,r:far};
  const home={lane:lane(),x:0,ground:floor,lift:near,r:near};
  const angle=spin+(phase==='out'?t*5:outTime()*5-t*4);
  if(phase==='again'){
   // A missed ball tumbles a short way and comes to rest on the sand.
   const u=clamp(t/.61),roll=1-(1-u)**2,dir=home.lane>0?-1:1;
   return {...home,x:dir*roll*.22,lift:near+Math.abs(Math.sin(tau*u))*.043*(1-u),
    angle:spin+dir*roll*2.3}
  }
  if(low)return {...home,angle:score*.9};
  const out=phase==='out',u=clamp(t/(out?outTime():inTime()));
  if(!out&&u===1){
   const bounce=clamp((t-inTime())/windowTime());
   return {...home,lift:near+.093*arc(bounce),angle}
  }
  const a=out?start:partner,b=out?partner:home;
  return {lane:mix(a.lane,b.lane,u),x:mix(a.x,b.x,u)+arc(u)*(out?-.25:.24),
   ground:mix(a.ground,b.ground,u),lift:mix(a.lift,b.lift,u)+arc(u)*(out?.39:.315),
   r:mix(a.r,b.r,u),angle}
 }
 function compression(){
  if(phase==='out')return start.hit*clamp(1-time/.08);
  if(phase==='in'&&!low)return clamp(1-Math.abs(time-inTime())/.071);
  return 0
 }
 function tap(){
  if(phase==='out'||phase==='in'&&!open()){early=.38;return}
  const caught=phase==='in';
  perfect=caught&&!low&&Math.abs(time-inTime())<.088;
  start=sample(time);
  start.hit=compression();
  spin=start.angle;
  score=caught?score+1:0;
  phase=low?'in':'out';time=early=0;
  if(caught)onCatch(score);
  if(low)onVolley()
 }
 function tick(dt){
  if(low||!Number.isFinite(dt)||dt<=0)return;
  time+=dt;
  early=Math.max(0,early-dt);
  if(phase==='out'&&time>=outTime()){
   time-=outTime();phase='in';onVolley()
  }
  if(phase==='in'&&time>=inTime()+windowTime()){
   spin=sample(inTime()+windowTime()).angle;
   time-=inTime()+windowTime();phase='again';onMiss(score)
  }
 }

 function paint(z,w,h){
  if(!(w>0&&h>0))return;
  const unit=Math.min(.58*h,.76*w),stride=Math.min(.09*w,.13*h);
  const R=near*unit,ready=open()||phase==='serve',left=w*.5;
  const project=p=>({x:left+p.lane*stride+p.x*unit,y:p.ground*h-p.lift*unit,
   ground:p.ground*h,r:p.r*unit,angle:p.angle});
  const ball=project(sample(time)),goal=left+(phase==='in'?lane()*stride:0),sand=floor*h;
  const circle=(x,y,r)=>{z.beginPath();z.arc(x,y,r,0,tau)};
  function oval(x,y,a,b,fill,stroke,width){
   z.beginPath();z.ellipse(x,y,a,b,0,0,tau);
   if(fill){z.fillStyle=fill;z.fill()}
   if(stroke){z.strokeStyle=stroke;z.lineWidth=width;z.stroke()}
  }
  function star(x,y,r,color){
   z.beginPath();z.moveTo(x,y-r);
   z.quadraticCurveTo(x+r*.16,y-r*.14,x+r*.78,y);
   z.quadraticCurveTo(x+r*.16,y+r*.14,x,y+r);
   z.quadraticCurveTo(x-r*.16,y+r*.14,x-r*.78,y);
   z.quadraticCurveTo(x-r*.16,y-r*.14,x,y-r);
   z.fillStyle=color;z.fill()
  }
  function ripple(x,y,age){
   if(age<0||age>.42)return;
   const t=age/.42;
   z.save();z.globalAlpha*=1-t;
   oval(x,y,R*(1+1.85*Math.sqrt(t)),R*(.34+.55*Math.sqrt(t)),null,'#fffdcd',R*(.13-.09*t));
   z.restore()
  }
  function ring(){
   const u=phase==='in'&&!low?clamp(time/inTime()):1;
   const pulse=low?0:Math.sin(time*6);
   z.save();z.translate(goal,sand);z.scale(R,R);
   oval(0,0,1.77,.63,ready?'#ffea755e':'#fffdd73b','#64371592',.21);
   oval(0,0,1.77,.63,null,'#ffb72b',.15);
   oval(0,-.038,1.77,.63,null,'#fff9af',.067);
   oval(0,0,1.47,.46,null,'#ffffd8',.032);
   if(!ready&&u>.2){
    const r=1.77+1.43*(1-u);
    oval(0,0,r,r*.36,null,'#fffdebcc',.045)
   }
   if(ready){
    const inset=2.12+.09*pulse;
    for(const dir of [-1,1]){
     z.save();z.scale(dir,1);z.translate(inset,0);
     z.beginPath();z.moveTo(-.18,0);z.lineTo(.2,-.25);z.lineTo(.2,.25);z.closePath();
     z.strokeStyle='#994d1c';z.lineWidth=.105;z.stroke();z.fillStyle='#ffef80';z.fill();
     star(-.7,-.47,.18,'#fffeed');z.restore()
    }
   }
   z.restore()
  }
  function trail(){
   if(low||phase!=='out'&&phase!=='in'||phase==='in'&&time>inTime())return;
   const dots=[];
   for(let i=0;i<=10;i++)dots.push(project(sample(Math.max(0,time-i*.015))));
   // Trace both edges of a ribbon. The tangent at each point gives a
   // consistent taper even at the apex and in portrait orientation.
   for(let i=0;i<dots.length;i++){
    const p=dots[i],a=dots[Math.max(0,i-1)],b=dots[Math.min(10,i+1)];
    const dx=b.x-a.x,dy=b.y-a.y,k=(1-i/10)*p.r/Math.max(1,Math.hypot(dx,dy));
    p.nx=-dy*k;p.ny=dx*k;
    if(i%3===1&&time>.11)star(p.x+p.r*(i%2?.62:-.72),p.y,p.r*.24,'#fffce1')
   }
   function ribbon(r,color){
    z.beginPath();
    for(const p of dots)z.lineTo(p.x+r*p.nx,p.y+r*p.ny);
    for(let i=dots.length-1;i>=0;i--){
     const p=dots[i];z.lineTo(p.x-r*p.nx,p.y-r*p.ny)
    }
    z.fillStyle=color;z.fill()
   }
   ribbon(.61,phase==='out'?'#ffbc4299':'#8effe2a8');
   ribbon(.23,'#fffbd2d9')
  }
  function burst(p,age){
   if(low||age>=.41)return;
   const t=age/.41;
   z.save();z.globalAlpha*=1-t*t;
   const prize=perfect&&phase==='out',count=prize?16:10;
   for(let i=0;i<count;i++){
    const angle=i*tau/count+.35,d=(.8+Math.sqrt(t)*(i%3?1.2:1.9))*p.r;
    const x=p.x+Math.cos(angle)*d,y=p.y+Math.sin(angle)*d+.52*p.r*t*t;
    if(i%2)star(x,y,(prize?.43:.31)*p.r*(1-t),i%3?'#fffac5':'#ffc336');
    else oval(x,y,.085*p.r,.085*p.r,i%4?'#fffef3':'#69f7dc')
   }
   z.restore()
  }
  function globe(){
   const {x,y,r,angle}=ball;
   // Compress at contact, preserving the point where the ball meets the sand.
   const hit=compression();
   z.save();z.translate(x,y+r*.16*hit);z.scale(r*(1+.12*hit),r*(1-.16*hit));
   circle(0,0,1);z.fillStyle='#ffcd42';z.fill();
   z.lineWidth=.095;z.strokeStyle='#713718';z.stroke();
   z.save();z.rotate(angle-.35);
   // Alternating enamel gores on a brass shell, curving away over the horizon.
   for(let i=0;i<6;i++){
    z.rotate(tau/6);
    z.beginPath();z.moveTo(-.01,-.18);z.bezierCurveTo(-.15,-.34,-.45,-.63,-.41,-.89);
    z.arc(0,0,.98,-2,-1.14);z.bezierCurveTo(.42,-.58,.32,-.38,-.01,-.18);
    z.fillStyle=['#16c8c4','#fff7d3','#ff6041'][i%3];z.fill()
   }
   oval(0,0,.445,.445,'#d37b1a');
   oval(0,-.025,.415,.415,'#fff091');
   oval(0,-.025,.331,.331,'#126579');
   star(0,-.025,.31,'#ffda48');
   z.restore();
   const metal=z.createRadialGradient(-.36,-.47,.06,-.23,-.25,1.25);
   for(const [t,c] of [[0,'#fffddd8a'],[.31,'#fffaab0d'],[.58,'#f482100c'],[.84,'#93281686'],[.94,'#4b182698'],[1,'#ffb135ab']])metal.addColorStop(t,c);
   circle(0,0,1);z.fillStyle=metal;z.fill();
   z.strokeStyle='#ffed9d';z.lineWidth=.054;z.stroke();
   z.beginPath();z.arc(0,0,.8,3.73,4.35);z.lineWidth=.098;z.strokeStyle='#fffdf0e6';z.stroke();
   star(-.42,-.56,.168,'#ffffff');
   z.restore()
  }
  z.save();z.lineCap='round';z.lineJoin='round';
  if(phase==='in'||phase==='serve')ring();
  const height=clamp((ball.ground-ball.y-ball.r)/unit);
  z.save();z.globalAlpha*=1-height*.8;
  oval(ball.x,ball.ground,ball.r*1.25,ball.r*.32,'#56242038');
  oval(ball.x,ball.ground,ball.r*.96,ball.r*.21,'#45232052');
  z.restore();
  if(!low&&phase==='in')ripple(goal,sand,time-inTime());
  if(!low&&phase==='out'){
   const origin=project(start);
   ripple(origin.x,origin.ground,time);burst(origin,time)
  }
  if(!low&&phase==='in')burst(project(sample(0)),time);
  trail();globe();z.restore()
 }
 return {tap,tick,paint,get info(){return info()}}
}

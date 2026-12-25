'use strict';
// Wildlings in the grass look up and look away. Reach one unseen and you open
// the battle: it loses its first turn and you gain 1 Charge. Move close, or
// linger beside it, while its eyes are open and it notices you. Then there is
// no surprise until you back off. A sleeping wildling never notices.
const stalk=(()=>{
 let caught=null,told=true,lastX=0,lastY=0,lastT=0,moving=0;
 const aware=new WeakMap();
 try{told=localStorage.getItem('ws.stalk')==='1'}catch{}
 const phase=p=>p.phase??(p.x*7.3+p.y*3.1);
 const cycle=p=>3600+Math.round((phase(p)%1)*1500);
 const point=(p,t)=>((t+phase(p)*977)%cycle(p))/cycle(p);
 const watching=(p,t=performance.now())=>!p.dozing&&point(p,t)<.5;
 const noticed=p=>aware.get(p)>performance.now();
 function track(p,dist,now){
  if(now!==lastT){
   if(Math.hypot(tx-lastX,ty-lastY)>.004)moving=now;
   lastX=tx;lastY=ty;lastT=now
  }
  if(dist>4.4){aware.delete(p);return}
  // A short grace period after the eyes open keeps the freeze fair.
  if(!watching(p,now)||point(p,now)<.075)return;
  if(dist<1.7||dist<3.1&&now-moving<140){
   if(!noticed(p)&&S.flags.taught)seaScore.fx?.('block',9,.07,.045);
   aware.set(p,now+5200)
  }
 }
 function note(p){
  const now=performance.now();
  caught=S.flags.taught&&!watching(p,now)&&!noticed(p)?p.mon:null
 }
 // Shape carries the meaning as well as colour: open eye, closed eye, alarm.
 function draw(p,t,x,y,u,dist){
  const now=performance.now();track(p,dist,now);
  if(dist>4.6||dist<.2||!S.flags.taught)return;
  if(!told&&!clock&&dist<4){
   told=true;try{localStorage.setItem('ws.stalk','1')}catch{}
   toast('Freeze while its eyes are open. Move in when they close.')
  }
  const seen=noticed(p),open=watching(p,now),r=Math.max(8,u*.25);
  c.save();c.globalAlpha*=lim((4.6-dist)/1.1,0,1);c.translate(x,y-r);
  c.fillStyle='#07132ee6';c.beginPath();c.ellipse(0,0,r*1.28,r*1.28,0,0,7);c.fill();
  c.strokeStyle=c.fillStyle=seen?'#ff5d5d':open?'#ffb06b':'#8ff5c4';c.lineWidth=Math.max(1.8,r*.19);c.lineCap='round';c.stroke();
  c.beginPath();
  if(seen){
   c.moveTo(0,-r*.7);c.lineTo(0,r*.12);c.stroke();c.beginPath();c.ellipse(0,r*.58,r*.13,r*.13,0,0,7);c.fill()
  }else if(open){
   c.moveTo(-r*.78,0);c.quadraticCurveTo(0,-r*.78,r*.78,0);c.quadraticCurveTo(0,r*.78,-r*.78,0);c.stroke();
   c.beginPath();c.ellipse(0,0,r*.27,r*.27,0,0,7);c.fill()
  }else{
   c.moveTo(-r*.76,-r*.1);c.quadraticCurveTo(0,r*.6,r*.76,-r*.1);c.stroke();
   for(const a of [-.45,0,.45]){c.beginPath();c.moveTo(a*r,r*.28);c.lineTo(a*r*1.4,r*.62);c.stroke()}
  }
  c.restore()
 }
 const start=startBattle;
 startBattle=function(kind,ids,...rest){
  const id=caught;caught=null;
  start(kind,ids,...rest);
  if(id==null||kind!=='wild'||ids[0]!==id||!B||S.battle!==B)return;
  B.them.stun=true;B.h=Math.min(4,B.h+1);B.stalked=true;
  tell('You surprised '+name(opponent())+'! It loses its first turn. +1 charge.');save()
 };
 return {watching,noticed,track,note,draw}
})();

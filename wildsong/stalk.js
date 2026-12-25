'use strict';
// Wildlings in the grass look up and look away. Reach one while it is looking
// away and you open the battle: it loses its first turn and you gain 1 Charge.
const stalk=(()=>{
 let caught=null,told=true;
 try{told=localStorage.getItem('ws.stalk')==='1'}catch{}
 const cycle=p=>3400+Math.round((p.phase%1)*1500);
 function watching(p,t=performance.now()){
  if(motionLow||quick)return true;
  return ((t+p.phase*977)%cycle(p))/cycle(p)<.52
 }
 function note(p){caught=!watching(p)&&S.flags.taught?p.mon:null}
 // A small eye over the grass. Shape carries the meaning as well as colour.
 function draw(p,t,x,y,u,dist){
  if(dist>4.6||dist<.2||!S.flags.taught||motionLow||quick)return;
  if(!told&&!clock&&dist<3.6){
   told=true;try{localStorage.setItem('ws.stalk','1')}catch{}
   toast('Eyes closed? Move in now to surprise it.')
  }
  const alert=watching(p,t||performance.now()),r=Math.max(8,u*.25);
  c.save();c.globalAlpha*=lim((4.6-dist)/1.1,0,1);c.translate(x,y-r);
  c.fillStyle='#07132ee6';c.beginPath();c.ellipse(0,0,r*1.28,r*1.28,0,0,7);c.fill();
  c.strokeStyle=c.fillStyle=alert?'#ff8f6b':'#8ff5c4';c.lineWidth=Math.max(1.8,r*.19);c.lineCap='round';c.stroke();
  c.beginPath();
  if(alert){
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
 return {watching,note,draw}
})();

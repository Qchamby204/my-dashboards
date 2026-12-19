'use strict';
// A short, cosmetic approach shot. The real trainer post and player tile
// never move; the patrol owns the saved challenge and battle transition.
const trainerStandoff=(()=>{
 let shot=null;
 function active(){return !!shot}
 function begin(p,t,finish){
  if(shot||motionLow||quick||!Number.isFinite(t))return false;
  const [dx,dy]=dirs[p.facing],steps=Math.max(0,(S.x-p.x)*dx+(S.y-p.y)*dy-1);
  const walk=steps?Math.min(620,230+steps*125):0;
  shot={game:S,isle:S.i,area:S.area,id:p.id,t,dx,dy,steps,walk,finish,end:t+230+walk+170};
  stopStick();haltRoute();busy=true;clock=0;keys.clear();
  dir=(p.facing+2)%4;focusOverlay(true);fieldCue('latch');
  return true
 }
 function owns(p){return !!shot&&shot.id===p.id}
 function pose(p,t){
  if(!owns(p))return p;
  const q=shot,k=q.walk?lim((t-q.t-230)/q.walk,0,1):0;
  const f=k*k*(3-2*k),moving=k>0&&k<1;
  return {...p,x:p.x+q.dx*q.steps*f,y:p.y+q.dy*q.steps*f,pace:moving?1:0,stride:k*q.steps*2*Math.PI,challenge:true,alert:lim((t-q.t)/230,0,1)}
 }
 function cancel(){
  if(!shot)return;
  shot=null;busy=false;focusOverlay(false)
 }
 function advance(t){
  if(!shot)return;
  if(shot.game!==S||shot.isle!==S.i||shot.area!==S.area||mode!=='map')return cancel();
  if(t>=shot.end){const finish=shot.finish;cancel();finish()}
 }
 function frame(t,view){
  if(!shot)return;
  const w=innerWidth,h=innerHeight,q=shot,k=lim((t-q.t)/180,0,1);
  c.save();c.globalAlpha=.24*k;
  const shade=c.createRadialGradient(w*.5,h*.52,h*.19,w*.5,h*.52,Math.hypot(w,h)*.62);
  shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#0a1426');c.fillStyle=shade;c.fillRect(0,view?.edge||0,w,h);
  c.globalAlpha=.8*k;c.fillStyle='#101b2a';const band=Math.min(13,h*.016);
  c.fillRect(0,view?.edge||0,w,band*k);c.fillRect(0,h-band*k,w,band*k);c.restore()
 }
 return {active,begin,owns,pose,advance,cancel,frame}
})();

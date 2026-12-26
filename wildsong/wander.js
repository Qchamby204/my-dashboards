'use strict';
// The lens. It looks a little ahead of the walk, settles softly, opens out on
// the road, leans in for a town or a face, and sweeps in on a first arrival.
// Tiles, taps and saves never see it: only the drawn centre and scale change.
const fieldLens=(()=>{
 let base=0,zoom=1,want=1,lx=0,ly=0,vx=0,vy=0,last=0,board=null,roam=0,sweep=null,push=null,busyTill=0;
 const mix=(a,b,k)=>a+(b-a)*k,ease=k=>k<0?0:k>1?1:k*k*k*(k*(k*6-15)+10);
 const live=()=>!motionLow&&!wideView&&typeof requestAnimationFrame==='function'&&typeof document!=='undefined'&&!!document.body?.classList;
 function size(u){base=u;return u*(live()?zoom:1)}
 function clear(){
  sweep=null;document.body?.classList?.remove('vista');
  const card=$('vistaCard');if(card?.classList){card.classList.add('gone');setTimeout(()=>card.remove(),460)}
 }
 function reset(){if(sweep)clear();zoom=want=1;lx=ly=vx=vy=roam=0;sweep=null;busyTill=0}
 function town(){return onMainland()&&townPlans.inside(S.x,S.y)}
 function frame(t){
  if(!live()||!base){if(base)unit=base;return}
  const dt=Math.min(60,Math.max(0,t-last));last=t;
  if(board!==map){board=map;reset();zoom=want=town()?1.04:1;arrive(t)}
  else if(!sweep&&!clock)arrive(t);
  const standoff=typeof trainerStandoff!=='undefined'&&trainerStandoff.active();
  if(sweep)return glide(t);
  // Lead the walk by just over a tile. Spring, so it never stops dead.
  const walking=clock>0&&!standoff,dx=walking?S.x-oldX:0,dy=walking?S.y-oldY:0;
  const speed=stepMs<100?1.25:1;
  roam=walking?Math.min(4000,roam+dt):Math.max(0,roam-dt*2.2);
  const gx=dx*1.05*speed,gy=dy*(dy>0?1.15:.8)*speed,k=.000016,d=.0074;
  for(let left=dt;left>0;left-=12){const h=Math.min(12,left);vx+=((gx-lx)*k-vx*d)*h;vy+=((gy-ly)*k-vy*d)*h;lx+=vx*h;ly+=vy*h}
  if(!walking&&Math.abs(lx)+Math.abs(ly)<.004&&Math.abs(vx)+Math.abs(vy)<.00004)lx=ly=vx=vy=0;
  const face=!walking&&near?.who&&!standoff;
  want=standoff?1:face?1.12:town()?1.04:onMainland()?mix(1,.88,ease((roam-500)/1900)):mix(1.05,.97,ease(roam/1500));
  zoom=mix(zoom,want,1-Math.exp(-dt/(want<zoom?900:520)));
  if(Math.abs(zoom-want)<.0012)zoom=want;
  camX+=lx;camY+=ly;unit=base*zoom*pushing(t)
 }
 function pushing(t){
  if(!push)return 1;
  const k=Math.min(1,(performance.now()-push.start)/push.ms);
  if(k>=1&&push.to===1){push=null;return 1}
  const f=ease(k);camX=mix(camX,push.x,push.to>1?f*.8:0);camY=mix(camY,push.y,push.to>1?f*.8:0);
  return mix(push.from,push.to,f)
 }
 // Lean toward a doorway before it closes over the view.
 function lean(x,y,to=1.5,ms=420){push={x,y,from:push?.to||1,to,ms,start:performance.now()}}
 function release(from=1.35,ms=760){push={x:0,y:0,from,to:1,ms,start:performance.now()}}
 // ---- first sight of a town ----
 function arrive(t){
  if(!onMainland()||S.intro||has('vista')||quick||Math.hypot(S.x-south(),S.y-42)>9||over.firstElementChild||reel||B)return;
  const p=townPlans.plan();if(!p)return;
  const mark=townPlans.find('!'),port=thingsMap.get('port'),stops=[];
  if(port)stops.push([port.x,port.y-1.5,.86]);
  if(mark)stops.push([mark[0],mark[1]-1,1.02]);else stops.push([south(),40,1.02]);
  sweep={start:t,ms:3600,stops,owner:S,i:S.i,out:0};
  document.body.classList.add('vista');
  const card=document.createElement('div');card.id='vistaCard';card.setAttribute('aria-hidden','true');
  card.innerHTML='<b>'+areas[S.i].n+'</b><span>'+localNames[S.i]+'</span>';
  $('game')?.append(card);
  // The map stops drawing under a battle, a room or a message, so the sweep
  // cannot rely on its own frames to end and give the controls back.
  const own=sweep,until=performance.now()+6000,watch=setInterval(()=>{
   if(sweep!==own)return clearInterval(watch);
   if(B||mode!=='map'||over.firstElementChild||performance.now()>until){clearInterval(watch);finish()}
  },100)
 }
 function finish(){
  if(!sweep)return;
  if(sweep.owner===S&&sweep.i===S.i){flag('vista');save()}
  clear();busyTill=performance.now()+160
 }
 function skip(){if(sweep&&!sweep.out)sweep.out=performance.now()}
 function glide(t){
  if(sweep.owner!==S||sweep.i!==S.i||mode!=='map'){finish();unit=base*zoom;return}
  sweep.begun??=t;
  const pts=[...sweep.stops,[camX,camY,1.04]],n=pts.length-1;
  let q=Math.max(0,Math.min(1,(t-sweep.begun)/sweep.ms));
  const f=q*n,j=Math.min(n-1,Math.floor(f)),a=pts[j],b=pts[j+1],k=ease(f-j);
  let x=mix(a[0],b[0],k),y=mix(a[1],b[1],k),z=mix(a[2],b[2],k);
  if(sweep.out){
   const e=ease((performance.now()-sweep.out)/260);x=mix(x,camX,e);y=mix(y,camY,e);z=mix(z,1.04,e);if(e>=1)q=1
  }
  camX=x;camY=y;zoom=z;unit=base*z;if(q>=1)finish()
 }
 const holding=()=>!!sweep||performance.now()<busyTill;
 const moving=()=>!!sweep||!!push||Math.abs(zoom-want)>.0012||lx!==0||ly!==0;
 if(typeof document!=='undefined'&&document.addEventListener){
  // The skipping touch only skips. It must not also start a walk.
  for(const kind of ['pointerdown','pointerup','click','keydown'])document.addEventListener(kind,e=>{
   if(!holding())return;
   if(kind==='pointerdown'||kind==='keydown')skip();
   e.stopPropagation?.();e.preventDefault?.()
  },{capture:true,passive:false})
 }
 return {size,frame,lean,release,skip,moving,holding,reset,get sweeping(){return !!sweep},get zoom(){return zoom}}
})();

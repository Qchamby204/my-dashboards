'use strict';
// Doors. A rest house, a shop or a vault is entered through its own doorway:
// the lens leans in, the opening closes round the party, and light from the
// next place spills out before the room is seen. Leaving plays it backwards.
// Without animation frames, or with reduced motion, the change is immediate.
const threshold=(()=>{
 const rooms={heal:'#ffd9a0',shop:'#ffe2a6',home:'#ffd9a0',studio:'#ffd092',inn:'#ffd9a0',bazaar:'#ffe2a6',supply:'#ffe2a6',lodgeWayfarer:'#ffd092',gym:'#fff0c8',guild:'#ffe6b0',station:'#ffe0a8'};
 const deep=['#7fc6ff','#7ff4ff','#ff8a3c','#c8ff7a','#ffe45c','#d8fbff','#d79bff','#ffe08a'];
 let run=null,inside=false,opening=null;
 const able=()=>!motionLow&&!quick&&typeof requestAnimationFrame==='function'&&typeof document!=='undefined'&&!!document.body?.classList;
 function screen(p){
  const v=coastlineCamera.active;
  if(v)return [v.X(p.x,p.y+.4),v.Y(p.y+.4)-v.scale(p.y)*.75,v.scale(p.y)];
  return [innerWidth/2+(p.x-camX)*unit,innerHeight/2+(p.y-camY)*unit-unit*.6,unit]
 }
 // An arched opening, not a circle: straight jambs with a round head.
 function arch(z,x,y,r){
  z.moveTo(x-r,y+r*1.15);z.lineTo(x-r,y-r*.25);z.arc(x,y-r*.25,r,Math.PI,0);z.lineTo(x+r,y+r*1.15);z.closePath()
 }
 function paint(z,w,h,x,y,r,tint,glow){
  z.clearRect(0,0,w,h);
  z.fillStyle='#0b0d22';z.beginPath();z.rect(0,0,w,h);if(r>.5)arch(z,x,y,r);z.fill('evenodd');
  if(r<1)return;
  z.save();z.lineJoin='round';
  for(const [d,col,a] of [[r*.1+10,'#1c1834',.95],[r*.05+5,'#5a4038',.9],[2.4,tint,.95]]){z.globalAlpha=a;z.strokeStyle=col;z.lineWidth=d;z.beginPath();arch(z,x,y,r);z.stroke()}
  z.restore();
  if(glow>0){
   z.save();z.beginPath();arch(z,x,y,r);z.clip();z.globalAlpha=glow;
   const g=z.createRadialGradient(x,y,0,x,y,Math.max(20,r*1.5));g.addColorStop(0,'#fffdf0');g.addColorStop(.35,tint);g.addColorStop(1,tint+'00');
   z.fillStyle=g;z.fillRect(0,0,w,h);z.restore()
  }
 }
 function pass(p,go,{tint='#ffd9a0',back=false,closeMs=430,openMs=620,settle}={}){
  if(run)return;
  if(!able()||!p)return go();
  let el;
  try{
   el=document.createElement('canvas');el.id='threshold';el.setAttribute('aria-hidden','true');
   const d=Math.min(1.5,devicePixelRatio||1),w=innerWidth,h=innerHeight;el.width=w*d;el.height=h*d;
   const z=el.getContext('2d');z.setTransform(d,0,0,d,0,0);
   $('game').append(el);
   let [x,y]=screen(p),opened=false;
   const far=Math.hypot(w,h),ease=k=>k*k*(3-2*k),start=performance.now();
   run={el};
   if(!back)fieldLens.lean(p.x,p.y-.4,1.42,closeMs);
   const step=()=>{
    const now=performance.now()-start;
    try{
     if(!opened){
      const k=Math.min(1,now/closeMs);
      paint(z,w,h,x+(w/2-x)*ease(k)*.8,y+(h*.52-y)*ease(k)*.8,far*.62*(1-ease(k))**1.35+(back?0:h*.012*(1-k)),tint,k*k*k*(back?.2:.8));
      if(k===1){opened=true;run.mid=performance.now();go();settle?.()}
     }else{
      const k=Math.min(1,(performance.now()-run.mid)/openMs);
      paint(z,w,h,w/2,h*.55,far*ease(k)**1.5,tint,(1-k)*.85);
      if(k===1){end();return}
     }
     requestAnimationFrame(step)
    }catch(err){end();if(!opened){opened=true;go()}console.warn('Doorway skipped',err)}
   };
   requestAnimationFrame(step);
   // A tab that sleeps mid-step must still arrive on the other side.
   setTimeout(()=>{if(run?.el===el){if(!opened){opened=true;go();settle?.()}end()}},closeMs+openMs+1600)
  }catch{el?.remove();run=null;go()}
 }
 function end(){run?.el?.remove();run=null}
 // A room announces itself once; the second call is the room itself.
 function asks(id){return opening!==id&&!!rooms[id]&&able()&&onMainland()&&!!thingsMap?.get(id)}
 function door(id,go){
  const p=thingsMap?.get(id),tint=rooms[id];
  if(!tint||!p||!onMainland()||mode!=='map'||busy||!able()){opening=id;try{return go()}finally{opening=null}}
  pass(p,()=>{opening=id;try{go()}finally{opening=null}inside=!!over.firstElementChild;if(!inside)fieldLens.release()},{tint})
 }
 function vault(go,out=false){
  const p=out?thingsMap?.get('exit'):thingsMap?.get('vault');
  if(!able()||mode!=='map'||!p)return go();
  pass(p,go,{tint:out?'#fff4d0':deep[S.i],back:false,closeMs:520,openMs:out?900:820,settle:()=>fieldLens.release(out?1.22:1.4,1100)})
 }
 // Closing a room steps back out into the street.
 function left(){
  if(!inside)return;inside=false;
  if(able()&&mode==='map')fieldLens.release(1.3,820)
 }
 if(typeof document!=='undefined'&&document.addEventListener)for(const kind of ['pointerdown','pointerup','click','keydown'])
  document.addEventListener(kind,e=>{if(run){e.stopPropagation?.();e.preventDefault?.()}},{capture:true,passive:false});
 return {door,asks,vault,left,get running(){return !!run},get opening(){return opening!==null}}
})();

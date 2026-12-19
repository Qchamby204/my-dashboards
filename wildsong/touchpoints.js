'use strict';

// Pick in CSS pixels, where people, doors and signposts are actually painted.
// Only open ground needs the camera's inverse projection.
const touchpoints=(()=>{
 const sprites=[];
 function begin(){sprites.length=0}
 function mark(p,x,y,w,h){
  if(!p.id&&!p.buddy&&!p.hero&&!p.peek)return;
  const view=coastlineCamera.active;
  if(c.globalAlpha<.32){
   // A foreground roof fades as the player goes behind it. Keep the
   // doorstep selectable, leaving the rest of the roof free to walk on.
   if(!p.id||p.y<=ty)return;
   const u=view?view.scale(p.y):unit;
   w=Math.min(w,u);h=Math.min(h,u*.76)
  }
  if(view)view.mark(p,x,y,w,h);
  else sprites.push({p,x,y,w,h})
 }
 function pick(e,view){
  const sx=e.clientX,sy=e.clientY;
  let padding=null,buddy=null,gap=Infinity;
  const marks=view?.hit||sprites;
  for(let i=marks.length-1;i>=0;i--){
   const {p,x,y,w,h}=marks[i];
   if(p.buddy&&(clock||mount()||path.length)||p.id&&!active(p))continue;
   const dx=Math.abs(sx-x),dy=Math.abs(sy-(y-.46*h));
   if(p.hero){
    // Ignore transparent corners. The companion often walks directly
    // behind the player's head, even when their grid cells differ.
    if(dx<w*.33&&sy>=y-.94*h&&sy<y+.03*h)return {p};
    continue
   }
   const rx=w*(p.who?.38:p.buddy?.39:.45),ry=h*.46;
   if(dx<=rx&&dy<=ry+3){
    if(!p.buddy)return {p};
    buddy=p;continue
   }
   // No padded target can hide a direct hit. Prefer the nearest visible
   // edge between two tiny sprites rather than whichever was drawn last.
   if(p.buddy||p.local||e.pointerType==='mouse')continue;
   const spill=Math.hypot(Math.max(0,dx-rx),Math.max(0,dy-ry));
   if(spill<gap&&spill<=9&&dx<=Math.max(21,rx)&&dy<=Math.max(21,ry)){
    padding=p;gap=spill
   }
  }
  return buddy?{p:buddy}:{p:padding,padded:true}
 }
 // Snapshot the press, not the release. The camera can finish a step
 // under a still finger, and the next frame replaces the sprite list.
 function capture({clientX,clientY,pointerType}){
  const e={clientX,clientY,pointerType};
  const view=coastlineCamera.active;
  const board=map,owner=S,island=S.i,still=!clock&&!path.length&&!onArrival;
  const label=fieldLabelAt(e)?.p;
  const {p,padded}=label&&active(label)?{p:label}:pick(e,view);
  const [x,y]=view?view.inverse(clientX,clientY):
   [camX+(clientX-innerWidth/2)/unit,camY+(clientY-innerHeight/2)/unit];
  return ()=>{
   if(mode!=='map'||busy||reel||over.innerHTML||board!==map||owner!==S||island!==S.i)return;
   if(!label&&still&&wayfinder.tap(e,!padded&&p))return;
   if(p?.local)return villages.greet(p);
   if(p?.id){if(active(p))go(p.id,true);return}
   if(p?.buddy){if(!mount()&&!clock&&!path.length)checkIn();return}
   if(p?.hero){if(walkingRoute())haltRoute();return}
   if(p?.peek&&wildMeadow.tap(p))return;
   if(view&&clientY<view.edge)return;
   ground(Math.round(x),Math.round(y))
  }
 }
 // For open ground follow the line the player picked. Fall back to the
 // island pathfinder at a wall or bank. Each tile still gets its own
 // encounter, bridge, quest and save checks in the normal walking loop.
 function plan(x,y){
  if(x<0||y<0||x>=W||y>=H)return null;
  const blocked=!passable(x,y),dx=Math.abs(x-S.x),dy=Math.abs(y-S.y);
  const across=x>S.x?3:1,along=y>S.y?0:2;
  let steps=[],a=S.x,b=S.y,i=0,j=0;
  if(!blocked)while(i<dx||j<dy){
   const horizontal=(2*i+1)*dy<(2*j+1)*dx;
   const d=horizontal?across:along;
   a+=dirs[d][0];b+=dirs[d][1];
   if(!passable(a,b))break;
   steps.push(d);
   if(horizontal)i++;else j++
  }
  if(steps.length!==dx+dy){
   steps=route(S.x,S.y,x,y,blocked);
   if(!steps)return null;
   if(blocked){
    x=S.x;y=S.y;
    for(const d of steps){x+=dirs[d][0];y+=dirs[d][1]}
   }
  }
  return {steps,x,y,blocked}
 }
 function follow(plan){
  path=plan?.steps||[];onArrival=null;
  targetTile=path.length?[plan.x,plan.y]:null;
  if(!path.length&&(!plan||plan.blocked))toast('No path there. Tap open ground.');
  routeFeedback()
 }
 function ground(x,y){follow(plan(x,y))}
 return {plan,follow,begin,mark,capture,tap:e=>capture(e)()}
})();

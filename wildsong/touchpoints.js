'use strict';

// Pick in CSS pixels, where people, doors and signposts are actually painted.
// Only open ground needs the camera's inverse projection.
const touchpoints=(()=>{
 const sprites=[],bubbles=[];
 function begin(){sprites.length=bubbles.length=0}
 function bubble(p,x,y,rx,ry){
  bubbles.push({p,x,y,rx,ry})
 }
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
 // Measure against the painted ends of each pill. Two neighbouring
 // captions can have overlapping touch margins, never overlapping ink.
 function sign(e){
  let nearest=null,best=Infinity;
  for(const box of hitSigns){
   const {p,left,top,w,h}=box;
   if(!active(p))continue;
   const dx=Math.max(0,Math.abs(e.clientX-left-w/2)-(w-h)/2);
   const gap=Math.hypot(dx,e.clientY-top-h/2)-h/2;
   if(gap<=3&&gap<best){nearest=p;best=gap}
  }
  return {p:nearest,padded:best>0}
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
   if(p.local){
    const b=bubbles.find(b=>b.p===p);
    if(b){
     const bx=Math.abs(sx-b.x),by=Math.abs(sy-b.y);
     if(Math.hypot(bx/b.rx,by/b.ry)<=1)return {p};
     if(e.pointerType==='touch'&&Math.hypot(bx/(b.rx+5),by/(b.ry+5))<=1){
      padding=p;gap=0
     }
    }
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
  const board=map,owner=S,island=S.i,moving=!!clock;
  const label=sign(e);
  const hit=label.p&&!label.padded?label:pick(e,view);
  // During a redirect only a deliberate hit can open a conversation.
  // At rest let a full sprite beat the rim of a nearby label.
  const p=hit.p&&!hit.padded?hit.p:moving?null:label.p||hit.p;
  const bead=label.p&&p===label.p?null:wayfinder.capture(e,!hit.padded&&p);
  const [x,y]=view?view.inverse(clientX,clientY):
   [camX+(clientX-innerWidth/2)/unit,camY+(clientY-innerHeight/2)/unit];
  const release=()=>{
   if(mode!=='map'||busy||reel||over.innerHTML||board!==map||owner!==S||island!==S.i)return;
   if(bead?.())return;
   if(p?.local)return fieldHands.approach(p);
   if(p?.id){
    if(!active(p))return;
    // Let a landing step resolve stories and encounters before opening
    // a door. Calling go() with an empty path would freeze the stride.
    if(clock&&Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1&&!p.special){
     path=[];targetTile=null;onArrival=p.id;routeFeedback();return
    }
    go(p.id,true);return
   }
   if(p?.buddy){if(!mount()&&!clock&&!path.length)checkIn();return}
   if(p?.hero){if(walkingRoute())haltRoute();return}
   if(p?.peek&&wildMeadow.tap(p))return;
   if(view&&clientY<view.edge)return;
   ground(Math.round(x),Math.round(y))
  }
  release.world=view&&clientY<view.edge?null:[x,y];
  release.precision=!!(p?.local||p?.id||p?.peek||bead);
  return release
 }
 // A shortest path round a wall often goes all the way along one axis
 // before turning. Pull each bend towards the tap if its other corner
 // is open. Swapping adjacent steps preserves the endpoint and length.
 // Leave the weighted routes for quests and the gold trail untouched.
 function soften(steps,x,y){
  const n=steps.length,dx=x-S.x,dy=y-S.y;
  for(let pass=1;pass<n;pass++){
   let a=S.x,b=S.y,changed=false;
   for(let i=0;i<n-1;i++){
    const d=steps[i],next=steps[i+1];
    if(d%2!==next%2){
     const [u,v]=dirs[d],[m,l]=dirs[next];
     const ax=dx*(i+1)-(a-S.x)*n,ay=dy*(i+1)-(b-S.y)*n;
     if((m-u)*ax+(l-v)*ay>0&&passable(a+m,b+l)){
      steps[i]=next;steps[i+1]=d;changed=true
     }
    }
    a+=dirs[steps[i]][0];b+=dirs[steps[i]][1]
   }
   if(!changed)break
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
   let horizontal=(2*i+1)*dy<(2*j+1)*dx;
   let d=horizontal?across:along;
   // At an obstacle, slide along the remaining axis and resume the
   // original line as soon as possible. Never take a diagonal shortcut.
   if(!passable(a+dirs[d][0],b+dirs[d][1])){
    if(horizontal?j===dy:i===dx)break;
    horizontal=!horizontal;d=horizontal?across:along;
    if(!passable(a+dirs[d][0],b+dirs[d][1]))break
   }
   a+=dirs[d][0];b+=dirs[d][1];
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
   soften(steps,x,y)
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
 return {plan,follow,begin,mark,bubble,capture,tap:e=>capture(e)()}
})();

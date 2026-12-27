'use strict';

// Pick in CSS pixels, where people, doors and signposts are actually painted.
// Only open ground needs the camera's inverse projection.
const touchpoints=(()=>{
 const sprites=[],bubbles=[];
 function begin(){sprites.length=bubbles.length=0}
 function bubble(p,x,y,rx,ry){
  bubbles.push({p,x,y,rx,ry})
 }
 // Only sample artwork under an actual press. A small cached silhouette
 // lets open ground show through roof corners and gaps beside a traveller.
 const masks=new WeakMap();
 let maskCanvas,maskContext;
 function painted(hit,sx,sy){
  const {im,x,y,w,h,flip}=hit;
  if(!im?.naturalWidth||!im.naturalHeight||im.complete===false)return true;
  const n=56;
  let mask=masks.get(im);
  if(mask===undefined){
   try{
    if(!maskCanvas){
     maskCanvas=document.createElement('canvas');maskCanvas.width=maskCanvas.height=n;
     maskContext=maskCanvas.getContext('2d',{willReadFrequently:true})
    }
    const z=maskContext;z.clearRect(0,0,n,n);
    z.drawImage(im,0,0,n,n);
    const pixels=z.getImageData(0,0,n,n).data;
    mask=new Uint8Array(n*n);
    for(let k=0;k<mask.length;k++)mask[k]=pixels[4*k+3];
    if(!mask.some(v=>v>60))mask=null
   }catch{mask=null}
   masks.set(im,mask)
  }
  if(!mask)return true;
  const ix=Math.floor(n*(.5+(sx-x)*(flip?-1:1)/w)),iy=Math.floor(n*(1+(sy-y)/h));
  const r=Math.min(4,Math.ceil(2*n/Math.min(w,h)));
  for(let j=Math.max(0,iy-r);j<=Math.min(n-1,iy+r);j++)
   for(let k=Math.max(0,ix-r);k<=Math.min(n-1,ix+r);k++)
    if(mask[j*n+k]>55)return true;
  return false
 }
 function mark(p,x,y,w,h,im,flip){
  if(!p.id&&!p.buddy&&!p.hero&&!p.peek)return;
  const view=coastlineCamera.active;
  if(c.globalAlpha<.32){
   // A foreground roof fades as the player goes behind it. Keep the
   // doorstep selectable, leaving the rest of the roof free to walk on.
   if(!p.id||p.y<=ty)return;
   const u=view?view.scale(p.y):unit;
   w=Math.min(w,u);h=Math.min(h,u*.76);im=null
  }
  if(view)view.mark(p,x,y,w,h,im,flip);
  else sprites.push({p,x,y,w,h,im,flip})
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
    // The next tile north sits behind the explorer's hat in this
    // projection. A tap on that tile should take a step forward.
    const upper=(e.pointerType==='touch'&&!mount()) ? .64 : .94;
    // Seen from low behind, the body stands over the ground ahead. It only
    // needs a press of its own to stop a walk; at rest that ground wins, and
    // on the move the second tile ahead is always clear.
    const ahead=view&&!mount()&&sy<view.Y(ty-(walkingRoute()?1.45:.5));
    if(dx<w*.33&&sy>=y-upper*h&&sy<y+.03*h&&painted(marks[i],sx,sy))return ahead?{p:null,ground:true}:{p};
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
   // The partner is approachable at its centre. Leave the flanks and
   // the floor below it open for single steps and quick reversals.
   if(p.buddy&&e.pointerType==='touch'){
    // In the low view its head overlaps the tile behind, so aim for the body.
    if(view?Math.hypot(dx,sy-(y-.31*h))<=Math.min(22,h*.28):Math.hypot(dx/Math.min(22,w*.32),dy/Math.min(21,h*.32))<=1)buddy=p;
    continue
   }
   const rx=w*(p.who?.38:p.buddy?.39:.45),ry=h*.46;
   if(dx<=rx&&dy<=ry+3){
    if(!painted(marks[i],sx,sy))continue;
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
  // A padded touch on broad scenery is much more likely to mean ground.
  // Preserve exact artwork/sign hits and forgiving margins on small NPCs.
  const p=hit.ground?null:hit.p&&!hit.padded?hit.p:moving?null:label.p||(hit.p?.who||hit.p?.mon||hit.p?.peek||hit.p?.buddy?hit.p:null);
  const bead=label.p&&p===label.p?null:wayfinder.capture(e,!hit.padded&&p);
  const [x,y]=view?view.inverse(clientX,clientY):
   [camX+(clientX-innerWidth/2)/unit,camY+(clientY-innerHeight/2)/unit];
  const tile=view&&clientY<view.edge?null:[x,y];
  // The route shown at touchdown is also the route the release commits.
  // Recompute only if game progress or a mount changed during the hold.
  const aimed=!p&&!bead&&tile?plan(Math.round(x),Math.round(y),x,y):null;
  const originX=S.x,originY=S.y,ride=mount();
  const release=(immediate=false)=>{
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
   if(aimed&&S.x===originX&&S.y===originY&&mount()===ride)follow(aimed,immediate);
   else follow(plan(Math.round(x),Math.round(y),x,y),immediate)
  }
  release.world=tile;
  release.plan=aimed;
  release.subject=p;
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
 function plan(x,y,rawX=x,rawY=y){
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
  if(blocked&&Number.isFinite(rawX)&&Number.isFinite(rawY)){
   // Keep imprecise touches on the near bank. A blocked tile may border
   // two paths whose real walking distances differ by an entire village.
   // Find accessible edges together, then use the point within the tile
   // to choose among ones that cost almost the same number of steps.
   const edges=[];
   for(const [u,v] of dirs){
    const a=x+u,b=y+v;
    if(passable(a,b))edges.push({x:a,y:b,gap:Math.hypot(a-rawX,b-rawY)})
   }
   if(!edges.length)return null;
   const first=route(S.x,S.y,x,y,true);
   if(!first)return null;
   let a=S.x,b=S.y;
   for(const n of first){a+=dirs[n][0];b+=dirs[n][1]}
   let nearest=Math.hypot(a-rawX,b-rawY);
   steps=first;
   // Prefer a two-step detour only when the finger clearly favours
   // that side. A centred touch always gets the shortest approach.
   for(const edge of edges.sort((a,b)=>a.gap-b.gap)){
    if(edge.gap+.15>=nearest||Math.abs(edge.x-S.x)+Math.abs(edge.y-S.y)>first.length+2)continue;
    const candidate=route(S.x,S.y,edge.x,edge.y);
    if(candidate&&candidate.length<=first.length+2){
     steps=candidate;a=edge.x;b=edge.y;nearest=edge.gap;break
    }
   }
   x=a;y=b;soften(steps,x,y)
  }else if(steps.length!==dx+dy){
   steps=route(S.x,S.y,x,y);
   if(!steps)return null;
   soften(steps,x,y)
  }
  return {steps,x,y,blocked}
 }
 function follow(plan,immediate=false){
  path=plan?.steps||[];onArrival=null;
  targetTile=path.length?[plan.x,plan.y]:null;
  if(!path.length&&(!plan||plan.blocked))toast('No path there. Tap open ground.');
  if(immediate&&typeof beginTapRoute==='function')beginTapRoute();
  routeFeedback(immediate)
 }
 return {plan,follow,begin,mark,bubble,capture,tap:e=>capture(e)()}
})();

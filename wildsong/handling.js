'use strict';

// Manual steering, single steps and deliberate destinations share the same
// walking clock. Never replace the route array when simply redrawing the HUD.
function walkingRoute(){return !!(path.length||onArrival||targetTile)}
function haltRoute(){path=[];onArrival=null;targetTile=null;routeFeedback()}
function stopStick(){fieldHands.stop()}
function bindStick(){fieldHands.bind()}

const fieldHands=(()=>{
 const storageKey='wildfront.walking.v1';
 const layouts=['Auto','Left stick','Right stick','Tap only'];
 const speeds=['Relaxed','Normal','Quick'];
 let layout=0,speed=1,returnTo,press=null,queued=null,lastAxis=-1;
 let lastBlocked=-1,lastLabel='',live=false;
 let steering=null,carry=0;
 let pad,grip,controls,actionButton;
 let scheduled=0,autoPath,routeScale=1,queuedAction=false,visit=null;
 const ready=()=>mode==='map'&&!busy&&!over.innerHTML&&!reel;
 const walkingKey=[['s','arrowdown'],['a','arrowleft'],['w','arrowup'],['d','arrowright']];
 function visibility(covered){
  if(controls)controls.hidden=mode!=='map'||covered
 }
 function label(p){
  return p.nest?'Wildlife nest':p.sight!==undefined?sightName(p.sight):p.mon&&!onVoltridgeRoute()&&!onSounding()?'Meet '+names[p.mon]:p.legend&&!foundLair(p.legend)?'Investigate':p.label||'Open chest'
 }
 function actionState(){
  if(walkingRoute())return ['stop','Stop','Stop walking'];
  if(near){
   const name=label(near);
   const verb=near.mon?(p=>p.startsWith('Meet ')?'Meet':'Look')(name):near.who?'Talk':near.legend||near.nest?'Look':near.id==='chest'?'Open':'Visit';
   return [near.who?'speech':near.mon?'leaf':'star',verb,name.replace(/^Meet /,'')]
  }
  if(terrain(S.x,S.y)==='g'&&mount()!=='fly')return ['leaf','Search','Search grass'];
  return ['heart','Partner','Check on your partner']
 }
 function refresh(){
  if(!live||mode!=='map'||!S||!map)return;
  const [icon,title,detail]=actionState(),id=icon+'|'+title+'|'+detail;
  if(lastLabel===id)return;
  lastLabel=id;
  actionButton.dataset.kind=icon;
  actionButton.innerHTML=ico(icon)+'<b>'+title+'</b>';
  if(near&&!walkingRoute()&&title!==detail){
   const caption=document.createElement('small');caption.textContent=detail;actionButton.append(caption)
  }
  actionButton.setAttribute('aria-label',title===detail?title:title+' · '+detail)
 }
 function action(){
  if(!ready())return;
  stop();
  if(walkingRoute())return haltRoute();
  // A thumb can reach Talk before the last foot lands. Let the tile
  // resolve any story or battle first, then act on its current neighbour.
  if(clock){queuedAction=true;return}
  if(near?.peek)return wildMeadow.meet();
  if(near)return go(near.id,true);
  if(terrain(S.x,S.y)==='g'&&mount()!=='fly')return encounter();
  checkIn()
 }
 function apply(){
  if(controls)controls.dataset.layout=['auto','left','right','off'][layout]
 }
 function options(backTo){
  if(backTo)returnTo=backTo;
  function choices(items,selected,field){
   return items.map((s,i)=>'<button class="btn small '+(selected===i?'primary':'')+'" aria-pressed="'+(i===selected)+'" onclick="fieldHands.set(\''+field+'\','+i+')">'+s+'</button>').join('')
  }
  modal('Controls',`<div class="stack handPrefs">
   <h3>Touch controls</h3>
   <div class="grid">${choices(layouts,layout,'layout')}</div>
   <small>Auto shows a stick when you drag. Tap only frees both corners and lets you slide to aim.</small>
   <h3>Walking speed</h3>
   <div class="handSpeeds">${choices(speeds,speed,'speed')}</div>
   <p><b>Tap</b> the ground to walk there. Tap a traveller or their speech bubble to talk. Tap a gold trail bead to stop there, or Stop to end the walk.</p>
   <p><b>Hold the map</b> to see the ground behind trees or roofs. Slide to choose a landing spot and lift to walk. Slide back to your feet to cancel.</p>
   <p><b>Steer</b> by dragging in Auto, or choose a left or right stick. Push gently for slower steps. Release to stop.</p>
   <p><b>Interact</b> by tapping a person, building or wildling. Tap your partner on the map to check in.</p>
   <small>Keyboard · WASD or arrows to move, E or Space to interact, Esc for the menu.</small>
   ${btn('Done','closeUI()','primary wide')}</div>`,returnTo||closeUI)
 }
 function set(which,n){
  if(which==='layout')layout=n;else speed=n;
  try{localStorage.setItem(storageKey,JSON.stringify({layout,speed}))}catch{}
  apply();options()
 }
 function pace(scale=1){
  const ms=mount()==='fly'?69:mount()==='run'?77:mount()==='swim'?91:110;
  return Math.max(50,Math.round(ms*[1.32,1,.8][speed]*scale))
 }
 const strideScale=(x,y)=>Math.hypot(x,y)/(Math.abs(x)+Math.abs(y));
 function stepTime(){return scheduled||pace()}
 // An open diagonal covers only √2 tiles over two legal steps. Share the
 // travel time across the route so its last two tiles do not suddenly slow.
 function routeStep(){
  // If a crossing closes or a mount changes during a walk, do not
  // consume the blocked step and continue the rest one square off.
  if(!free(path[0])){
   haltRoute();toast('The path is blocked. Tap another spot.');return -1
  }
  if(autoPath!==path){
   autoPath=path;routeScale=1;
   if(targetTile){
    const x=Math.abs(targetTile[0]-S.x),y=Math.abs(targetTile[1]-S.y);
    if(x+y===path.length)routeScale=strideScale(x,y)
   }
  }
  scheduled=pace(routeScale);
  return path.shift()
 }
 function release(){
  const p=press;press=null;
  if(!p)return;
  if(p.timer)clearTimeout(p.timer);
  p.ring?.remove();
  if(p.fixed){
   grip.style.transform='';
   pad.removeAttribute('data-held');
   pad.removeAttribute('data-facing')
  }
  if(p.el.hasPointerCapture?.(p.id))p.el.releasePointerCapture(p.id)
 }
 function resetHeading(){
  steering=null;carry=0;lastAxis=lastBlocked=-1
 }
 function stop(){
  release();keys.clear();queued=null;queuedAction=false;visit=null;scheduled=0;autoPath=null;resetHeading()
 }
 function pause(){
  stop();
  if(mode==='map'&&walkingRoute())haltRoute()
 }
 // A short nudge survives a frame boundary, including the end of the
 // previous step. Holding a direction never queues a second step on release.
 function nudge(x,y){
  if(walkingRoute())haltRoute();
  queuedAction=false;queued=[x,y];lastBlocked=-1
 }
 function keyboard(){
  let x=0,y=0;
  for(const key of keys){
   const d=walkingKey.findIndex(a=>a.includes(key));
   if(d<0)continue;
   if(d%2)x=dirs[d][0];else y=dirs[d][1]
  }
  return [x,y]
 }
 function keyDown(k,el){
  if(press)stop();
  if(el?.matches?.('button'))el.blur?.();
  if(!keys.size)resetHeading();
  keys.add(k);nudge(...keyboard())
 }
 function intent(){return queued||press?.vector||keyboard()}
 // Shared by the movement clock and the visual curve. Looking ahead must
 // never eat a queued turn or mutate the route being followed.
 // A shallow drag should stay shallow. Share the two axes in proportion
 // to the thumb angle, accumulating less than half a tile of rounding.
 // A pivot starts a new line. Never pay back a blocked step after a wall.
 function horizontalShare(x,y){
  const same=steering&&x*steering[0]>0&&y*steering[1]>0;
  return Math.abs(x)/(Math.abs(x)+Math.abs(y))+(same?carry:0)
 }
 function bearing(x,y){
  const horizontal=x>0?3:1,vertical=y>0?0:2;
  if(!x)return vertical;
  if(!y)return horizontal;
  const share=horizontalShare(x,y);
  const across=share>.5||share===.5&&lastAxis===0;
  const d=across?horizontal:vertical,slide=across?vertical:horizontal;
  return free(d)||!free(slide)?d:slide
 }
 const free=n=>passable(S.x+dirs[n][0],S.y+dirs[n][1]);
 function peek(){
  const [x,y]=intent();
  const d=x||y?bearing(x,y):path[0]??-1;
  return d>=0&&free(d)?d:-1
 }
 // A visitor is not a permanent obstacle. Walk to a free tile beside
 // them, and match the exact route instance, never a saved destination.
 // Cancelling or taking a different route therefore also cancels the chat.
 function waitingFor(p){
  return !!visit&&visit.p===p&&visit.owner===S&&visit.board===map&&visit.island===S.i&&visit.steps===path
 }
 function approach(p){
  if(!ready()||!p.local||!onMainland())return;
  const gap=(x,y)=>Math.hypot(x-p.x,y-p.y);
  const near=(clock?gap(S.x,S.y):gap(tx,ty))<=2.1;
  if(near&&!clock)return villages.greet(p);
  // Fractional positions between road tiles are normal for walkers.
  // Avoid landing directly on them, even on a diagonal approach.
  const steps=near?[]:route(S.x,S.y,p.x,p.y,false,(x,y)=>{
   const d=gap(x,y);
   return d>=.94&&d<=1.81
  });
  if(!steps)return toast('No path to '+castNames[p.obj]+' from here.');
  let x=S.x,y=S.y;
  for(const d of steps){x+=dirs[d][0];y+=dirs[d][1]}
  visit={p,owner:S,board:map,island:S.i,steps,x,y};
  path=steps;targetTile=[x,y];onArrival=null;
  routeFeedback()
 }
 function next(){
  scheduled=0;
  if(visit){
   const {p,x,y}=visit;
   if(!waitingFor(p))visit=null;
   else if(!path.length&&!clock){
    visit=null;
    if(x===S.x&&y===S.y&&Math.hypot(x-p.x,y-p.y)<=2.1)villages.greet(p);
    return -1
   }
  }
  if(queuedAction){
   if(clock)return -1;
   queuedAction=false;
   if(!walkingRoute()){action();return -1}
  }
  const first=!!queued;
  const [x,y]=intent();
  if(!x&&!y)return !press&&path.length?routeStep():-1;
  queued=null;
  const d=bearing(x,y);
  if(!free(d)){
   if(lastBlocked===d)return -1;
   // Turning to face a wall does not count as taking the first step.
   resetHeading();lastBlocked=d;return d
  }
  lastBlocked=-1;lastAxis=d%2;
  const diagonal=x&&y&&free(x>0?3:1)&&free(y>0?0:2);
  carry=diagonal?horizontalShare(x,y)-lastAxis:0;
  steering=[x,y];
  // Small thumb deflections give deliberate control by doors. At full
  // extension a diagonal covers almost the same distance as a straight run.
  const scale=(diagonal?strideScale(x,y):1)*(1+.4*(1-(press?.push??1)));
  scheduled=pace(scale);
  if(press)press.committed=steering;
  if(first&&press&&!press.departed){
   // Fold the single-tap grace period into the first moving stride instead
   // of making the character stop at the first tile while the stick is held.
   scheduled=Math.max(scheduled,[158,143,125][speed]);
   press.departed=true
  }
  return d
 }
 // Keep a lateral running pose across the two halves of a diagonal.
 function facing(d){
  if(steering&&!walkingRoute()){
   const [x,y]=steering;
   if(x&&y&&Math.abs(y)>Math.abs(x)&&passable(S.x,S.y+Math.sign(y)))return y>0?0:2
  }
  if(d%2)return d;
  const [x,y]=press?.vector||keyboard();
  if(x&&y&&passable(S.x+Math.sign(x),S.y))return x>0?3:1;
  if(targetTile&&path[0]%2===1&&path[1]===d)return path[0];
  return d
 }
 function start(e,fixed){
  if(!ready()||e.button!==0)return;
  if(press){
   // A second thumb can give the other control the lead without waiting
   // for the original finger to lift. Its late release must do nothing.
   if(!press.touch||e.pointerType!=='touch'||press.fixed===fixed||press.id===e.pointerId)return;
   release()
  }
  const el=fixed?pad:canvas;
  const rect=fixed&&el.getBoundingClientRect();
  keys.clear();resetHeading();
  queued=null;queuedAction=false;
  const p=press={id:e.pointerId,el,fixed,touch:e.pointerType==='touch',x:fixed?rect.left+rect.width/2:e.clientX,y:fixed?rect.top+rect.height/2:e.clientY,
   radius:fixed?rect.width*.254:32,vector:null,departed:!!clock,tap:fixed?null:touchpoints.capture(e)};
  p.began=e.timeStamp;p.slop=p.touch?Math.min(25,Math.max(18,Math.max(e.width||1,e.height||1)*.42+14)):6;
  el.setPointerCapture?.(p.id);
  if(walkingRoute())haltRoute();
  if(!fixed)p.timer=setTimeout(()=>{
   if(press!==p||!p.tap||!ready())return;
   refine(p,p.x,p.y)
  },310);
  if(fixed){
   e.preventDefault();pad.dataset.held='yes';
   move(e)
  }
 }
 function refine(p,x,y){
  if(p.timer)clearTimeout(p.timer);
  p.precise=true;p.pressTile=p.tap.world;p.tap=null;aim(p,x,y)
 }
 function move(e){
  const p=press;
  if(!p||p.id!==e.pointerId)return;
  if(!ready())return stop();
  if(p.precise)return aim(p,e.clientX,e.clientY);
  const dx=e.clientX-p.x,dy=e.clientY-p.y,r=Math.hypot(dx,dy);
  if(!p.fixed&&!p.ring){
   // A thumb rolls further on a small intended target. Give a deliberate
   // press on a person or trail a little more slack than free steering.
   // A touch landing shifts slightly as the thumb flattens. Keep the
   // first projected point until the gesture has a definite direction.
   // Slow corrections refine the landing. A quick drag still steers.
   if(layout===3&&r>(p.touch?9:4))return refine(p,e.clientX,e.clientY);
   if(r<(p.touch&&p.tap?.precision?p.slop+3:p.slop))return;
   if(p.touch&&e.timeStamp-p.began>=165)return refine(p,e.clientX,e.clientY);
   if(p.timer)clearTimeout(p.timer);
   p.tap=null;
   const el=p.ring=document.createElement('div');el.className='steer handFloat';
   el.innerHTML='<i></i>';$('sparks').append(el)
  }
  if(!p.fixed){
   // Move the anchor with a long swipe, so a small reversal changes
   // direction even when the thumb has travelled across the screen.
   if(r>p.radius*1.1){
    const f=1-p.radius*1.1/r;p.x+=dx*f;p.y+=dy*f
   }
   p.ring.style.left=p.x+'px';p.ring.style.top=p.y+'px'
  }
  const f=Math.min(1,p.radius/Math.max(r,1));
  (p.fixed?grip:p.ring.firstChild).style.transform='translate('+dx*f+'px,'+dy*f+'px)';
  if(r<(p.vector?7:11)){
   if(p.vector)queued=null;
   p.vector=p.committed=null;resetHeading();pad.removeAttribute('data-facing');return
  }
  // Lock close to a cardinal or a true diagonal. Between them preserve
  // the actual drag angle. Slightly wider exits absorb thumb jitter.
  const ax=Math.abs(dx),ay=Math.abs(dy),major=Math.max(ax,ay);
  const ratio=Math.min(ax,ay)/major;
  const straight=p.vector&&(!p.vector[0]||!p.vector[1]);
  const equal=p.vector&&Math.abs(p.vector[0])===Math.abs(p.vector[1]);
  let x=dx,y=dy;
  if(ratio<(straight?.26:.19)){
   if(ax>ay)y=0;else x=0
  }else if(ratio>(equal?.67:.77)){
   x=Math.sign(dx)*major;y=Math.sign(dy)*major
  }
  p.push=Math.min(1,Math.max(0,(r-10)/(p.radius*.88-10)));
  const old=p.vector,base=p.committed||old;
  // A definite reversal or right-angle flick is a command even when
  // released between animation frames. Returning to centre cancels it.
  const pivot=base&&r>p.radius*.5&&(base[0]*x+base[1]*y<=0);
  if(!old||pivot||lastBlocked>=0&&free(bearing(x,y)))nudge(x,y);
  else if(queued)queued=[x,y];
  p.vector=[x,y];
  if(p.fixed)pad.dataset.facing=(x?x<0?'1 ':'3 ':'')+(y?y<0?'2':'0':'')
 }
 function end(e){
  if(!press||press.id!==e.pointerId)return;
  if(!ready())return stop();
  const p=press;
  // Some touchscreens coalesce the final motion into pointerup. Honour
  // that endpoint without resampling a stationary tap after the camera moved.
  if(p.precise){
   if(p.sx!==e.clientX||p.sy!==e.clientY)aim(p,e.clientX,e.clientY)
  }else if(p.tap)move(e);
  release();
  if(p.precise){
   if(p.plan?.steps.length)touchpoints.follow(p.plan,true)
   return
  }
  if(p.tap){p.tap(true);if(typeof beginTapRoute==='function')beginTapRoute()}
 }
 function bind(){
  controls=$('fieldControls');pad=$('thumbPad');grip=$('thumbGrip');actionButton=$('fieldAction');
  try{
   const pref=JSON.parse(localStorage.getItem(storageKey));
   if(Number.isInteger(pref?.layout)&&layouts[pref.layout])layout=pref.layout;
   if(Number.isInteger(pref?.speed)&&speeds[pref.speed])speed=pref.speed
  }catch{}
  apply();live=true;visibility(!!over.innerHTML);
  for(const el of [canvas,pad]){
   el.addEventListener('pointerdown',e=>start(e,el===pad));
   el.addEventListener('pointermove',move);
   el.addEventListener('pointerup',end);
   for(const n of ['pointercancel','lostpointercapture'])el.addEventListener(n,e=>{if(press?.id===e.pointerId)stop()});
   el.addEventListener('contextmenu',e=>e.preventDefault())
  }
  pad.addEventListener('click',e=>{
   if(e.detail||!ready())return;
   const dir=e.target.dataset.dir;
   if(dirs[dir])nudge(...dirs[dir])
  });
  // A final step can finish between pressing Stop and releasing it.
  // Never reinterpret the same press as Partner or a new Go command.
  let stopping=null;
  document.addEventListener('pointerdown',e=>{
   stopping=e.button===0&&ready()&&walkingRoute()?e.target.closest?.('#fieldAction,#goKey'):null;
   if(stopping){stop();haltRoute()}
  },true);
  document.addEventListener('click',e=>{
   if(stopping&&e.detail&&stopping===e.target.closest?.('#fieldAction,#goKey')&&!walkingRoute()){
    e.preventDefault();e.stopImmediatePropagation()
   }
   stopping=null
  },true);
  window.addEventListener('pagehide',pause)
 }
 // A deliberate hold picks terrain even through a roof, label or NPC.
 // It previews a real path and never spends steps or triggers a visit.
 function aim(p,sx,sy){
  const v=coastlineCamera.active;
  p.sx=sx;p.sy=sy;
  // Keep the pressed ground under a still thumb while the camera
  // finishes its last step. Once the player drags, follow the new view.
  if(Math.hypot(sx-p.x,sy-p.y)>4)p.pressTile=null;
  const [a,b]=p.pressTile||(v?v.inverse(sx,sy):[camX+(sx-innerWidth/2)/unit,camY+(sy-innerHeight/2)/unit]);
  if(v&&sy<v.edge||sx<0||sy<0||sx>innerWidth||sy>innerHeight){
   p.tile=null;p.plan=null;return
  }
  // Break ties in favour of the selected tile. A thumb rolling a few
  // pixels at an edge should not swap banks or move the landing one row.
  const snap=(a,last,span)=>p.touch&&Math.abs(a-last)<.5+lim(3/span,.03,.16)?last:Math.round(a);
  const y=snap(b,p.tile?.[1],v?Math.abs(v.Y(b+1)-v.Y(b)):unit);
  const x=snap(a,p.tile?.[0],v?v.scale(y):unit);
  if(p.tile?.[0]===x&&p.tile[1]===y)return;
  p.tile=[x,y];p.plan=touchpoints.plan(x,y,a,b)
 }
 function aiming(){return !!press?.precise}
 function lens(t,X,Y,u,view){
  const p=press;
  if(!p?.precise){
   // Draw this above scenery so a tap behind a roof never loses its pin.
   // Show the actual reachable destination before lifting the finger.
   const preview=p?.tap?.plan;
   const mark=preview?.steps.length?[preview.x,preview.y]:targetTile;
   if(mark&&(!view||view.visible(mark[1]))){
    const [a,b]=mark;
    const dist=Math.hypot(a-tx,b-ty);
    const px=X(a,b),py=Y(b),span=view?.scale(b)||u;
    c.save();
    if(!preview)c.globalAlpha*=lim((dist-.25)*1.7,0,1);
    destination(t,px,py,span);
    c.restore()
   }
   if(p?.touch&&p.tap){
    const a=p.tap.subject;
    const caption=a?.local?castNames[a.obj]:a?.buddy?'Partner':a?.hero?'Stop':
     a?.peek?names[a.mon]||'Wildling':a?.id?label(a):preview?.steps.length?
     (preview.blocked?'Edge · ':terrain(preview.x,preview.y)==='g'?'Grass · ':'')+preview.steps.length+(preview.steps.length===1?' step':' steps'):
     !p.tap.precision&&p.tap.world&&!preview?'No path':'';
    if(caption){
     c.save();
     c.font='800 14px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
     const w=Math.min(180,c.measureText(caption).width+24);
     const x=lim(p.x,w/2+6,innerWidth-w/2-6);
     const y=p.y<Math.min(193,innerHeight*.34)?p.y+72:p.y-76;
     c.lineCap='round';c.beginPath();c.moveTo(x-w/2+11,y);c.lineTo(x+w/2-11,y);
     c.lineWidth=29;c.strokeStyle=caption==='No path'?'#ffc5a2':'#ffdf80';c.stroke();
     c.lineWidth=25;c.strokeStyle='#132843';c.stroke();
     c.fillStyle='#fff7d1';c.fillText(caption,x,y+1,w-12);c.restore()
    }
   }
   // An immediate ring shows the held spot and fills as the lens opens.
   if(p?.tap&&!motionLow){
    p.indicator??=t;
    const fraction=Math.min(1,(t-p.indicator+30)/310);
    c.save();c.lineCap='round';
    c.beginPath();c.arc(p.x,p.y,24,0,Math.PI*2);
    c.strokeStyle='#122140ba';c.lineWidth=6;c.stroke();
    c.beginPath();c.arc(p.x,p.y,24,-Math.PI/2,Math.PI*(2*fraction-.5));
    c.strokeStyle='#ffe799';c.lineWidth=3;c.stroke();c.restore()
   }
   return
  }
  const plan=p.plan,n=plan?.steps.length||0;
  const w=innerWidth,h=innerHeight,r=Math.round(lim(Math.min(w,h)*.15,42,60));
  const a=n?plan.x:p.tile?.[0],b=n?plan.y:p.tile?.[1];
  const px=n?X(a,b):p.sx,py=n?Y(b):p.sy;
  if(n)destination(t,px,py,view?.scale(b)||u);
  // Float above the finger, or move below it near the top of the map.
  // Keep the lifted view steady when the selected tile changes.
  const low=h<500,top=r+(low?38:112),bottom=h-r-(low?48:112);
  p.below=p.sy<top+r+(p.below?56:36);
  const x=lim(p.sx,75,w-75),y=lim(p.sy+(p.below?1:-1)*(r+65),top,bottom);
  const rim=n?'#ffe294':'#ffac93',ink='#10233e';
  const lensLabel=!n?(!p.tile||plan&&!plan.blocked?'Cancel':'No path'):
   (plan.blocked?'Edge · ':terrain(a,b)==='g'?'Grass · ':'')+n+(n===1?' step':' steps');
  c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  function line(color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function disc(x,y,r,fill){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
  }
  c.beginPath();c.moveTo(0,0);c.lineTo(px-x,py-y);line(ink,4);line(rim,2);
  disc(0,0,r,ink);c.save();c.clip();
  // Crop the real terrain, without the sprites, roofs and signs. The
  // centre is the walkable landing, even if the chosen tile is a wall.
  const k=r*.46;
  if(p.tile&&a>=0&&b>=0&&a<W&&b<H){
   if(ground?.width){
    const tile=ground.width/W;
    c.drawImage(ground,(a-2)*tile,(b-2)*tile,tile*5,tile*5,-2.5*k,-2.5*k,k*5,k*5)
   }
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const x=i*k,y=j*k,cell=terrain(a+i,b+j);
    c.fillStyle=passable(a+i,b+j)?'#fff9cb2e':'#132644a1';
    c.fillRect(x-k/2+1,y-k/2+1,k-2,k-2);
    if(cell==='g'){
     c.beginPath();c.moveTo(x-5,y-3);c.lineTo(x-1,y+4);c.lineTo(x+5,y-4);line('#306843',3)
    }else if(cell==='~'){
     c.beginPath();c.moveTo(x-6,y);c.lineTo(x-2,y-2);c.lineTo(x+2,y+2);c.lineTo(x+6,y);line('#84daf1',2)
    }
   }
   if(n){
    let dx=0,dy=0;
    c.beginPath();c.moveTo(0,0);
    for(let i=n-1;i>=0;i--){
     const [sx,sy]=dirs[plan.steps[i]];
     dx-=sx*k;dy-=sy*k;c.lineTo(dx,dy);
     if(Math.hypot(dx,dy)>r)break
    }
    line(ink,6);line('#fff4bc',3);
    if(Math.hypot(dx,dy)<r){disc(dx,dy,6,ink);disc(dx,dy,4,'#7ef5ee')}
    disc(0,0,k*.42,ink);disc(0,0,k*.33,'#ffd361');disc(0,0,k*.21,ink);disc(0,0,2,'#fff6cb')
   }
  }
  if(!n||plan.blocked){
   const dx=n?(p.tile[0]-a)*k:0,dy=n?(p.tile[1]-b)*k:0;
   c.beginPath();c.moveTo(dx-5,dy-5);c.lineTo(dx+5,dy+5);
   c.moveTo(dx+5,dy-5);c.lineTo(dx-5,dy+5);line(ink,7);line('#ffa18c',3)
  }
  c.restore();
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);line(ink,7);line(rim,3);
  c.font='800 14px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
  const width=lim(c.measureText(lensLabel).width+22,70,140),dy=(y>p.sy?1:-1)*(r+15);
  c.beginPath();c.moveTo(-width/2+12,dy);c.lineTo(width/2-12,dy);
  line(ink,25);c.fillStyle=rim;c.fillText(lensLabel,0,dy+1,width-12);c.restore()
 }
 function destination(t,x,y,u){
  const beat=motionLow?0:Math.sin(t*.008),r=lim(u*.37,12,27);
  c.save();c.translate(x,y);c.scale(1,.65);
  c.beginPath();c.ellipse(0,0,r+beat,r+beat,0,0,Math.PI*2);
  c.fillStyle='#ffe18061';c.fill();
  for(const [col,w] of [['#24314a',6],['#fff3bf',3]]){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  c.fillStyle='#fffbd1';c.beginPath();c.arc(0,0,4,0,Math.PI*2);c.fill();
  // Put a small location tick on each side to keep the target distinct
  // from the glowing gold landmarks, even on light-coloured sand.
  const tick=r+5+beat*1.5;
  c.fillStyle='#ffdc70';c.strokeStyle='#23324b';c.lineWidth=1.8;
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(tick,0);c.lineTo(tick+6,-4);c.lineTo(tick+6,4);
   c.closePath();c.stroke();c.fill();c.rotate(Math.PI/2)
  }
  c.restore();
  // The flag hangs above the tapped square rather than covering its
  // terrain. A contrasting point remains legible on pale rocks and sand.
  c.save();c.translate(x,y-r*.8-5+beat*1.7);
  const size=lim(u*.27,9,14);c.scale(size/12,size/12);
  c.lineJoin='round';c.beginPath();c.moveTo(0,1);c.lineTo(-10,-12);
  c.bezierCurveTo(-22,-32,22,-32,10,-12);c.closePath();
  c.fillStyle='#ffcb54';c.fill();c.strokeStyle='#162e44';c.lineWidth=2.5;c.stroke();
  c.fillStyle='#173953';c.beginPath();c.arc(0,-16,7.5,0,2*Math.PI);c.fill();
  c.fillStyle='#fff6c4';c.beginPath();
  for(let i=0;i<8;i++){
   const r=i%2?2.25:5.9;c.lineTo(r*Math.cos(i*Math.PI/4),-16+r*Math.sin(i*Math.PI/4))
  }
  c.fill();c.restore()
 }
 return {intent,peek,facing,preview:()=>press?.precise?press.plan?.steps:press?.tap?.plan?.steps,aiming,lens,visibility,refresh,bind,pause,stop,keyDown,stepTime,next,label,action,options,set,destination,approach,waitingFor}
})();

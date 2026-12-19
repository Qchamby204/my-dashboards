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
 let repeatAt=0,lastBlocked=-1,lastLabel='',live=false;
 let pad,grip,controls,actionButton;
 let scheduled=0,autoPath,routeScale=1,queuedAction=false;
 const ready=()=>mode==='map'&&!busy&&!over.innerHTML&&!reel;
 const walkingKey=[['s','arrowdown'],['a','arrowleft'],['w','arrowup'],['d','arrowright']];
 function visibility(covered){
  if(controls)controls.hidden=mode!=='map'||covered
 }
 function label(p){
  return p.nest?'Song nest':p.sight!==undefined?sightName(p.sight):p.mon&&!onVoltridgeRoute()&&!onSounding()?'Meet '+names[p.mon]:p.legend&&!foundLair(p.legend)?'Investigate':p.label||'Open chest'
 }
 function actionState(){
  if(walkingRoute())return ['stop','Stop','Stop walking'];
  if(near){
   const name=label(near);
   const verb=near.mon?'Meet':near.who?'Talk':near.legend||near.nest?'Look':near.id==='chest'?'Open':'Visit';
   return [near.who?'speech':near.mon?'leaf':'star',verb,name]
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
   <h3>Walking stick</h3>
   <div class="grid">${choices(layouts,layout,'layout')}</div>
   <small>Auto shows the stick on touchscreens. Tap only hides both thumb controls.</small>
   <h3>Walking speed</h3>
   <div class="handSpeeds">${choices(speeds,speed,'speed')}</div>
   <p><b>Tap</b> the ground to walk there or a person to visit. Tap Stop to end the walk.</p>
   <p><b>Hold the map</b> to aim at the ground behind a person or building. Slide to adjust, then lift to walk. Slide back to your feet to cancel.</p>
   <p><b>Steer</b> with the stick or drag anywhere on the map. Nudge gently for slower steps or tap an arrow once. Release to stop.</p>
   <p><b>Interact</b> with the button beside your thumb. In open space it calls your partner.</p>
   <small>Keyboard · WASD or arrows to move, E or Space to interact, Esc for the menu.</small>
   ${btn('Done','closeUI()','primary wide')}</div>`,returnTo||closeUI)
 }
 function set(which,n){
  if(which==='layout')layout=n;else speed=n;
  try{localStorage.setItem(storageKey,JSON.stringify({layout,speed}))}catch{}
  apply();options()
 }
 function pace(scale=1,routed=walkingRoute()){
  const ms=mount()==='fly'?69:mount()==='run'?77:mount()==='swim'?91:routed?104:118;
  return Math.max(50,Math.round(ms*[1.32,1,.8][speed]*scale))
 }
 function stepTime(){return scheduled||pace()}
 // An open diagonal covers only √2 tiles over two legal steps. Share the
 // travel time across the route so its last two tiles do not suddenly slow.
 function routeStep(){
  if(autoPath!==path){
   autoPath=path;routeScale=1;
   if(targetTile){
    const x=Math.abs(targetTile[0]-S.x),y=Math.abs(targetTile[1]-S.y);
    if(x+y===path.length)routeScale=Math.max(.76,Math.hypot(x,y)/path.length)
   }
  }
  scheduled=pace(routeScale,true);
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
 function stop(){
  release();keys.clear();queued=null;queuedAction=false;repeatAt=scheduled=0;autoPath=null;lastAxis=lastBlocked=-1
 }
 function pause(){
  stop();
  if(mode==='map'&&walkingRoute())haltRoute()
 }
 // A short nudge survives a frame boundary, including the end of the
 // previous step. Holding a direction never queues a second step on release.
 function nudge(x,y){
  if(walkingRoute())haltRoute();
  queuedAction=false;queued=[x,y];repeatAt=0;lastBlocked=-1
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
  keys.add(k);nudge(...keyboard())
 }
 function intent(){return queued||press?.vector||keyboard()}
 // Shared by the movement clock and the visual curve. Looking ahead must
 // never eat a queued turn or mutate the route being followed.
 function bearing(x,y){
  const horizontal=x>0?3:1,vertical=y>0?0:2;
  let d=!x?vertical:!y?horizontal:lastAxis===1?vertical:lastAxis===0?horizontal:Math.abs(x)>Math.abs(y)?horizontal:vertical;
  if(x&&y&&!free(d))d=d===horizontal?vertical:horizontal;
  return d
 }
 const free=n=>passable(S.x+dirs[n][0],S.y+dirs[n][1]);
 function peek(){
  const [x,y]=intent();
  const d=x||y?bearing(x,y):path[0]??-1;
  return d>=0&&free(d)?d:-1
 }
 function next(t){
  scheduled=0;
  if(queuedAction){
   if(clock)return -1;
   queuedAction=false;
   if(!walkingRoute()){action();return -1}
  }
  const first=!!queued;
  const [x,y]=intent();
  if(!x&&!y)return !press&&path.length?routeStep():-1;
  if(!first&&t<repeatAt)return -1;
  queued=null;
  const d=bearing(x,y);
  if(!free(d)){
   if(lastBlocked===d)return -1;
   // Turning to face a wall does not count as taking the first step.
   lastBlocked=d;repeatAt=0;return d
  }
  lastBlocked=-1;lastAxis=d%2;
  const diagonal=x&&y&&free(x>0?3:1)&&free(y>0?0:2);
  // Small thumb deflections give deliberate control by doors. At full
  // extension a diagonal covers almost the same distance as a straight run.
  const scale=(diagonal?.76:1)*(1+.4*(1-(press?.push??1)));
  scheduled=pace(scale,false);
  if(press)press.committed=[x,y];
  if(first&&press&&!press.departed){
   // Fold the single-tap grace period into the first moving stride instead
   // of making the character stop at the first tile while the stick is held.
   scheduled=Math.max(scheduled,[158,143,125][speed]);
   repeatAt=t+scheduled;press.departed=true
  }else repeatAt=0;
  return d
 }
 // Keep a lateral running pose across the two halves of a diagonal.
 function facing(d){
  if(d%2)return d;
  const [x,y]=press?.vector||keyboard();
  if(x&&y&&passable(S.x+Math.sign(x),S.y))return x>0?3:1;
  if(targetTile&&path[0]%2===1&&path[1]===d)return path[0];
  return d
 }
 function start(e,fixed){
  if(!ready()||press||e.button!==0)return;
  const el=fixed?pad:canvas;
  const rect=fixed&&el.getBoundingClientRect();
  keys.clear();
  queued=null;queuedAction=false;
  const p=press={id:e.pointerId,el,fixed,x:fixed?rect.left+rect.width/2:e.clientX,y:fixed?rect.top+rect.height/2:e.clientY,
   radius:fixed?rect.width*.254:32,vector:null,tap:fixed?null:touchpoints.capture(e)};
  el.setPointerCapture?.(p.id);
  if(walkingRoute())haltRoute();
  if(!fixed)p.timer=setTimeout(()=>{
   if(press!==p||!p.tap||!ready())return;
   p.precise=true;p.tap=null;aim(p,p.x,p.y)
  },310);
  if(fixed){
   e.preventDefault();pad.dataset.held='yes';
   move(e)
  }
 }
 function move(e){
  const p=press;
  if(!p||p.id!==e.pointerId)return;
  if(!ready())return stop();
  if(p.precise)return aim(p,e.clientX,e.clientY);
  const dx=e.clientX-p.x,dy=e.clientY-p.y,r=Math.hypot(dx,dy);
  if(!p.fixed&&!p.ring){
   if(r<(e.pointerType==='mouse'?6:12))return;
   p.tap=null;
   const el=p.ring=document.createElement('div');el.className='steer handFloat';
   el.innerHTML='<i></i>';$('sparks').append(el)
  }
  if(!p.fixed){
   // Move the anchor with a long swipe, so a small reversal changes
   // direction even when the thumb has travelled across the screen.
   if(r>p.radius*1.6){
    const f=1-p.radius*1.6/r;p.x+=dx*f;p.y+=dy*f
   }
   p.ring.style.left=p.x+'px';p.ring.style.top=p.y+'px'
  }
  const f=Math.min(1,p.radius/Math.max(r,1));
  (p.fixed?grip:p.ring.firstChild).style.transform='translate('+dx*f+'px,'+dy*f+'px)';
  if(r<(p.vector?7:11)){
   if(p.vector)queued=null;
   p.vector=null;lastAxis=-1;pad.removeAttribute('data-facing');return
  }
  // Different entry/exit angles keep the stick steady at a sector edge.
  const diagonal=p.vector?.[0]&&p.vector[1];
  const slope=diagonal?.39:.61;
  const x=Math.abs(dx)>Math.abs(dy)*slope?dx:0,y=Math.abs(dy)>Math.abs(dx)*slope?dy:0;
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
  release();
  if(p.precise){
   if(p.plan?.steps.length)touchpoints.follow(p.plan);
   return
  }
  p.tap?.()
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
   stopping=mode==='map'&&walkingRoute()?e.target.closest?.('#fieldAction,#goKey'):null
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
  const [a,b]=v?v.inverse(sx,sy):[camX+(sx-innerWidth/2)/unit,camY+(sy-innerHeight/2)/unit];
  const x=Math.round(a),y=Math.round(b);
  if(v&&sy<v.edge||sx<0||sy<0||sx>innerWidth||sy>innerHeight){
   p.tile=null;p.plan=null;return
  }
  if(p.tile?.[0]===x&&p.tile[1]===y)return;
  p.tile=[x,y];p.plan=touchpoints.plan(x,y)
 }
 function aiming(){return !!press?.precise}
 function lens(t,X,Y,u,view){
  const p=press;
  if(!p?.precise){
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
  if(n){
   destination(t,X(plan.x,plan.y),Y(plan.y),view?.scale(plan.y)||u)
  }
  const w=innerWidth,h=innerHeight,r=h<500?34:44;
  const x=lim(p.sx,63,w-63),y=lim(p.sy<r+90?p.sy+r+80:p.sy-(r+65),r+36,h-r-8);
  const text=n?(terrain(plan.x,plan.y)==='g'?'Grass · ':'')+n+(n===1?' step':' steps'):plan&&!plan.blocked?'Cancel':'No path';
  const rim=n?'#ffe294':'#ffac93';
  c.save();c.translate(x,y);
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle='#10233e';c.fill();
  c.save();c.clip();
  const px=p.sx*dpr,py=p.sy*dpr,span=r*dpr/2;
  c.drawImage(canvas,px-span,py-span,span*2,span*2,-r,-r,r*2,r*2);
  c.restore();
  for(const [col,size] of [['#0f2544',7],[rim,3]]){
   c.strokeStyle=col;c.lineWidth=size;c.stroke()
  }
  c.beginPath();
  for(const a of [-1,1]){
   c.moveTo(5*a,0);c.lineTo(12*a,0);c.moveTo(0,5*a);c.lineTo(0,12*a)
  }
  c.strokeStyle='#10233e';c.lineWidth=5;c.stroke();c.strokeStyle='#fff6d6';c.lineWidth=2;c.stroke();
  c.font='800 14px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
  const width=Math.min(124,Math.max(70,c.measureText(text).width+22));
  c.beginPath();c.lineCap='round';c.moveTo(-width/2+12,-r-15);c.lineTo(width/2-12,-r-15);
  c.strokeStyle='#10233e';c.lineWidth=25;c.stroke();c.fillStyle=rim;c.fillText(text,0,-r-14,width-12);c.restore()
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
  c.restore()
 }
 return {intent,peek,facing,preview:()=>press?.plan?.steps,aiming,lens,visibility,refresh,bind,pause,stop,keyDown,stepTime,next,label,action,options,set,destination}
})();

'use strict';
// Weighted routes favour worn paths. Only automatic navigation uses this policy.
let trailCache,stepMs=116,walkingFrames=[],hitSigns=[],motionLow=false;
function prepareWalk(){
 for(let k=0;k<9;k++)walkingFrames[k]=artLoad(travellerSrc('w'+k));
 if(typeof wildfrontVisual!=='undefined')wildfrontVisual.warmHero()
}
function trailTag(p,x,y,ride=mount()){
 // Include every state that can change passable() without rebuilding the
 // map, including bridge access for mounts and offshore swimming.
 return [x,y,p.id,p.x,p.y,S.quiet>0,ride,S.i,S.area,bridgeOpen(),S.soundings?.index].join('|')
}
function bestTrail(p){
 if(!p)return null;
 const ride=mount(),tag=trailTag(p,S.x,S.y,ride);
 if(trailCache?.board===map&&trailCache.follow===tag){
  const steps=trailCache.steps.slice(1);rememberPath(p,steps,tag);return steps.slice()
 }
 if(trailCache?.board===map&&tag===trailCache.tag)return trailCache.steps?.slice()??null;
 const cost=new Int32Array(W*H).fill(1e7),from=new Int8Array(W*H).fill(-1),delta=[W,-1,-W,1];
 const start=S.x+S.y*W,open=[[start]],free=S.quiet>0;cost[start]=0;
 for(let value=0;value<open.length;value++){
 const bucket=open[value];if(!bucket)continue;
 for(let idx of bucket){
 if(cost[idx]!==value)continue;
 const x=idx%W,y=idx/W|0;
 if(Math.abs(x-p.x)+Math.abs(y-p.y)<=1){
 const steps=[];while(idx!==start){let d=from[idx];steps.push(d);idx-=delta[d]}
 steps.reverse();rememberPath(p,steps,tag);return steps.slice()
 }
 for(let d=0;d<4;d++){
 const nx=x+dirs[d][0],ny=y+dirs[d][1];
 if(nx<0||nx>=W||ny<0||ny>=H)continue;
 const cell=terrain(nx,ny),next=idx+delta[d];
 // Walking and running share identical terrain rules. Avoid asking
 // mount()/passable() again for each candidate of the same search.
 if(!ride||ride==='run'){if(cell==='~'||cell==='X'||cell==='^')continue}
 else if(!passable(nx,ny))continue;
 let weight=value+(cell==='g'&&!free?5:cell==='.'?6:cell==='~'||cell==='X'||cell==='^'?7:4);
 if(weight>=cost[next])continue;
 cost[next]=weight;from[next]=d;(open[weight]??=[]).push(next)
 }
 }}
 // An unreachable objective is a valid result. The compass and animated
 // trail may query it each frame; don't search the whole island again.
 trailCache={board:map,tag,steps:null,follow:null};
 return null
}
function rememberPath(p,steps,tag){
 let d=dirs[steps[0]],follow=d?trailTag(p,S.x+d[0],S.y+d[1]):null;
 trailCache={board:map,steps,tag,follow}
}
function walkFrame(t=performance.now()){
 const k=dir===3?1:dir,ride=mount();
 if(ride){
  const rider=ridingFrame(ride,k,t);
  if(rider?.naturalWidth)return rider
 }
 const phase=clock/stepMs;
 const step=typeof fieldStride!=='undefined'&&fieldStride.active()?fieldStride.pose():
  !motionLow&&phase<.82&&phase>.18?(S.steps%2)*2:1;
 const improved=typeof wildfrontVisual!=='undefined'&&wildfrontVisual.hero(k,step);
 if(improved)return improved;
 const sprite=walkingFrames[k*3+step],standing=walkingFrames[k*3+1];
 return sprite?.naturalWidth?sprite:standing?.naturalWidth?standing:folk[dir]
}
function footstep(){
 trailMotion.land(performance.now());
 if(!sound||quick||S.steps%2!==0)return;
 let k=terrain(S.x,S.y);
 tone(k==='='?138:k==='g'?355:189,.058,.012,k==='g'?'sine':'triangle')
}
function walkingTarget(){return thingsMap.get(onArrival)||portBearing()||thingsMap.get(objective())}
function walkingGoal(){
 const side=onArrival!==taskId()&&thingsMap.get(onArrival);
 return side?.label||portBearing()?.label||taskName()
}
let compassQueued=false;
function routeFeedback(deferCompass=false){
 const refreshCompass=()=>{
  if(mode==='map'&&thingsMap&&screenEl.innerHTML){redrawCompass();pointGuide()}
 };
 // Stop/Go and route selection are synchronous; the chart canvas and
 // weighted compass path are presentation work, drawn on the next frame.
 if(deferCompass&&typeof requestAnimationFrame==='function'){
  if(!compassQueued){compassQueued=true;requestAnimationFrame(()=>{compassQueued=false;refreshCompass()})}
 }else refreshCompass()
 fieldHands.refresh();
 let goButton=$('goKey');
 if(!goButton)return;
 let running=walkingRoute();
 goButton.innerHTML=running?ico('stop')+' Stop':firstWalk()?ico('pin')+' Trail':ico('run')+' Go';
 goButton.setAttribute?.('aria-label',running?'Stop walking':firstWalk()?'Show the trail to your goal':'Walk to objective');
 goButton.classList?.toggle('halt',running)
}
function quickGo(){
 if(walkingRoute())return haltRoute();
 if(firstWalk()&&!portBearing()&&bestTrail(thingsMap.get(taskId()))?.length)return pointToGoal();
 go(portBearing()?.id||taskId())
}
art.stop='M6 5h12v14H6z M10 6v12m4-12v12';
function decorateMap(){
 hitSigns=[];trailCache=null;
 // Once opened, treasure boxes no longer leave an invisible obstacle.
 if(!isPassage()&&S.scent&&S.scent.i===S.i&&!railMode()&&!vaultMode&&locationData().w.includes(S.scent.id)){
  const p=thingsMap.get(S.scent.spot);
  if(p&&p.mon){p.mon=S.scent.id;p.label='Tracks'}
 }
 for(let p of landmarks)if((['relic','chest'].includes(p.id)&&has(p.id))||(p.cache!==undefined&&!active(p)))setCell(p.x,p.y,'.')
}
// Floating foam rings, shoals and highlights remain anchored to the map as the camera follows.
function seaFloor(t,X,Y,u){
 if(onSounding()&&S.soundings.floor){c.fillStyle='#06182c';c.fillRect(0,0,innerWidth,innerHeight);return}
 const colour=vaultMode?vaultColours[S.i][4]:climates[S.i][4];
 const sea=c.createLinearGradient(0,0,0,innerHeight);
 sea.addColorStop(0,colour);sea.addColorStop(1,vaultMode?'#0e1733':S.i===2?'#9b3452':S.i===6?'#202957':S.i===5?'#3179ad':S.i===7?'#4268a1':'#1388b4');
 c.fillStyle=sea;c.fillRect(0,0,innerWidth,innerHeight);reefWater(t,X,Y,u);
 const a=Math.ceil(innerWidth/u*.5)+1,b=Math.ceil(innerHeight/u*.5)+1;
 c.save();c.lineCap='round';
 for(let y=Math.floor(camY)-b;y<=camY+b;y++)for(let x=Math.floor(camX)-a;x<=camX+a;x++){
 if(terrain(x,y)!=='~')continue;
 let seed=rd(x+3,y-7),wave=t*.0017+seed*21,px=X(x)+Math.cos(wave)*u*.11,py=Y(y+Math.sin(wave*1.3)*.08);
 c.globalAlpha=.17+.12*Math.sin(wave*1.53);
 c.fillStyle='#bbffff';
 c.fillRect(px,py,u*(seed*.35+.08),Math.max(1.5,u*.042));
 if(seed>.58)c.fillRect(px+u*.12,py+u*.08,u*.14,2);
 if(seed>.83){c.fillStyle='#fff';c.globalAlpha=.55*Math.max(0,Math.sin(wave*1.72));c.fillRect(px+u*.02,py-u*.045,u*.033,u*.14)}
 if(!vaultMode&&seed<.065&&S.i!==2){
 c.globalAlpha=.24;c.fillStyle='#072749';px+=u*Math.sin(wave*.55)*.76;
 for(let j=0;j<3;j++){
 let q=px+u*j*.24,p=py+Math.sin(wave*2+j)*u*.07+j*u*.19;
 c.beginPath();c.ellipse(q,p,u*.117,u*.045,.05,0,Math.PI*2);c.fill();
 c.beginPath();c.moveTo(q-u*.08,p);c.lineTo(q-u*.17,p-u*.05);c.lineTo(q-u*.17,p+u*.05);c.fill()
 }}
 }
 c.restore()
}
function fieldLife(t,X,Y,u){
 if(motionLow)return;
 c.save();
 if(!vaultMode&&!railMode()){
 let p=thingsMap.get('heal');
 if(p)for(let j=0;j<6;j++){
 let f=(t*.00047+j/6)%1;
 c.fillStyle='rgba(255,255,242,'+(.6*(1-f))+')';c.beginPath();c.arc(X(p.x+.81+f*.56+Math.sin(f*7)*.13,p.y),Y(p.y-2.59-f*2.1),u*(.065+.23*f),0,7);c.fill()
 }
 }
 if(!vaultMode&&[0,1,3].includes(S.i)){
 for(let j=0;j<21;j++){
 let phase=t*.00042+j*5,px=(rd(j+5,57)*innerWidth+t*.016)%(innerWidth+32)-16,py=(rd(814,j)*innerHeight+t*.023)%(innerHeight+32)-16;
 c.globalAlpha=.65;c.fillStyle=S.i===1?'#fffaca':j%2?'#ffe59b':S.i===3?'#beff79':'#ffbcca';
 c.beginPath();c.ellipse(px+Math.sin(j+phase)*18,py,2.2+Math.sin(phase*6)*1.3,1.85,phase,0,Math.PI*2);c.fill()
 }
 }
 c.restore()
}
function signLabel(p,x,y,s,w,h,main){
 if(!main&&(x<w*.5+5||x>innerWidth-w*.5-5||y<h+7||y>innerHeight-8))return;
 const box={left:x-w*.5,top:y-h,w,h,p};
 if(x+w*.5<0||x-w*.5>innerWidth||y<0||y-h>innerHeight)return;
 if(main){
  if(x<0||x>innerWidth||y<0)return;
  x=lim(x,w*.5+5,innerWidth-w*.5-5);
  box.left=x-w*.5;box.top=Math.max(6,box.top)
 }
 // Keep the rider and their companion visible when approaching a marker from above.
 const riding=mount();
 const mid=coastlineCamera.active?.centre??innerHeight*.5;
 const top=mid-unit*(coastlineCamera.active?.27:0)-unit*(riding==='fly'?3.05:riding?2.34:1.57);
 const coversPlayer=Math.abs(x-innerWidth*.5)<w*.5+unit*(riding?1.23:1.5);
 if(coversPlayer&&y>top-6&&box.top<mid+unit*.56)box.top=top-h-7;
 const overlaps=()=>hitSigns.some(b=>Math.abs(b.left+b.w/2-x)<(b.w+w)/2+3&&Math.abs(b.top+b.h/2-(box.top+h/2))<(b.h+h)/2+4);
 if(overlaps())box.top-=h+6;
 if(overlaps()&&!main)return;
 hitSigns.push(box);y=box.top+h;
 c.save();c.textAlign='center';c.textBaseline='middle';
 if(main){
  const gold=c.createLinearGradient(0,y-h,0,y);
  gold.addColorStop(0,'#fffbe5');gold.addColorStop(.5,'#ffdf91');gold.addColorStop(1,'#edac4c');c.fillStyle=gold
 }else c.fillStyle='#081c38e8';
 c.strokeStyle=main?'#60351b':'#ffe7b6b0';c.lineWidth=1.35;
 c.shadowBlur=6;c.shadowColor='#0e163688';c.shadowOffsetY=2;
 c.beginPath();c.roundRect(x-w/2,y-h,w,h,h/2);c.fill();c.shadowColor='transparent';c.stroke();
 c.beginPath();if(p.id==='watch'){c.moveTo(x-4,y-h+1);c.lineTo(x,y-h-4);c.lineTo(x+4,y-h+1)}else{c.moveTo(x-4,y-1);c.lineTo(x,y+4);c.lineTo(x+4,y-1)}c.fill();
 if(main){
  c.beginPath();c.roundRect(x-w/2+2,y-h+2,w-4,h-4,h/2);c.strokeStyle='#fff8cd';c.lineWidth=1;c.stroke();
  const a=x-w*.5+h*.53,b=y-h*.5;
  c.beginPath();c.arc(a,b,h*.36,0,7);c.fillStyle='#28324b';c.fill();
  watchSpark(a,b,h*.22,'#ffdc77')
 }
 c.fillStyle=main?'#392137':'#fff9e8';c.fillText(s,x+(main?10:0),y-h*.48);c.restore()
}
function findTap(e,x,y,view=null,hit=null){
 const label=fieldLabelAt(e);
 if(label&&active(label.p))return label.p;
 if(view){
  if(hit?.id&&active(hit))return hit;
  if(hit?.buddy||e.clientY<view.edge)return;
  return landmarks.find(p=>active(p)&&Math.abs(x-p.x)<.51&&Math.abs(y-p.y)<.47)
 }
 return landmarks.filter(p=>active(p)&&Math.abs(x-p.x)<=Math.max(.72,p.w*.47)&&y<=p.y+.6&&y>=p.y+.5-p.h).sort((p,q)=>q.y-p.y)[0]
}
function fieldLabelAt(e){
 return hitSigns.find(b=>e.clientX>=b.left-3&&e.clientX<=b.left+b.w+3&&e.clientY>=b.top-3&&e.clientY<=b.top+b.h+3)
}

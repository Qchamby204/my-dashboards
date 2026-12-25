'use strict';
let vaultMode=false,bridgeX=32,zone='',landCache='',guiding=false;
function south(){return hubs[S.i]}
let loadedAtlas=null;
function generate(){
 if(onSounding())return buildSounding();
 if(onVoltridgeRoute())return buildVoltridge();
 if(isPassage())return buildPassage();
 if(railMode())return generateStop();
 const i=S.i,a=locationData(),v=vaultMode=S.area==='vault',b=ch(),cx=south();
 // Reuse the painted coast after a battle. The material changes only at
 // the river, a new legendary site, a cache, or a newly opened chapter.
 const relic=localLegend(i);
 const areaKey=[i,v,harbourChoice(),voltridgeChoice(),bridgeOpen(),watchStep(),relic&&eligible(relic),relic&&foundLair(relic.id),S.scent?.spot,S.scent?.id,has('chest'),has('relic'),cacheScore()].join('/');
 if(loadedAtlas?.areaKey===areaKey&&loadedAtlas.layout===map&&loadedAtlas.owner===S&&passable(S.x,S.y)){
  near=null;trailCache=null;
  for(let p of landmarks)if(/^roamerV?\d+$/.test(p.id))p.mon=a.w[(Number(p.id.match(/\d+/)[0])+S.won+S.caught.length)%a.w.length];
  return
 }
 let seed=7301+i*829+(v?71:0);
 const roll=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 W=v?35:67;H=v?28:53;const [ax,gx,bx,dx,kx,lx]=layouts[i];bridgeX=bx;
 trees=[];landmarks=[];thingsMap=new Map;water=[];near=null;
 const here=v?[17,23]:[cx,42];
 const blocked=new Set;
 map=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>{
 if(v)return x>1&&x<W-2&&y>1&&y<H-2?'.':'~';
 let xx=Math.abs((x-33)/31.9),yy=Math.abs((y-26)/24.7);
 let shore=xx**5+yy**5+.095*Math.sin(x*.49+i)+.07*Math.cos(y*.65+i)+.075*roll();
 if(shore>1||y>=23&&y<=26)return '~';
 return '.'
 }));
 function spot(id,x,y,obj,w,h,label='',who=false,r=0){
 let p={id,x,y,obj,w,h,label,who,radius:r};landmarks.push(p);thingsMap.set(id,p);
 for(let dx=-r;dx<=r;dx++)for(let dy=-Math.min(1,r);dy<=0;dy++)setCell(x+dx,y+dy,'X');
 setCell(x,y+1,':');
 for(let q=x-r-1;q<=x+r+1;q++)for(let j=y-Math.ceil(h);j<=y+2;j++)blocked.add(posKey(q,j))
 }
 function road(points,size=0,kind=':'){
 let [x,y]=points[0];
 for(let [ex,ey] of points){
 for(;;){
 for(let u=-size;u<=size;u++)for(let t=-size;t<=size;t++)setCell(x+u,y+t,kind);
 if(x===ex&&y===ey)break;if(x!==ex)x+=Math.sign(ex-x);else y+=Math.sign(ey-y)
 }}
 }
 function pool(x,y,w,h,mark){
 for(let u=-w;u<=w;u++)for(let l=-h;l<=h;l++)if((u/w)**2+(l/h)**2<.95+roll()*.25&&terrain(x+u,y+l)==='.')setCell(x+u,y+l,mark)
 }
 function npc(id,x,y,j,label){spot(id,x,y,j,1.38,1.6,label,true)}
 function building(id,x,y,j,label,d=3.6){spot(id,x,y,j,d,d,label,false,1)}
 let roamers=[];
 if(!v){
 // Two banks, eight different approaches, with a narrow crossing that opens in the story.
 for(let l=0;l<6;l++)pool(8+Math.floor(roll()*50),l%2?11+Math.floor(roll()*7):32+Math.floor(roll()*9),3+Math.floor(roll()*4),2,'~');
 for(let [x,y] of [[cx-7,34],[cx+7,34],[ax,37],[gx-3,30],[dx,17],[kx+3,13],[31,12],[56,16],[8,13],[34,36]])pool(x,y,4,3,'g');
 road([[cx,49],[cx,42],[cx,36],[ax,36],[ax,33],[gx,33],[gx,30],[bx,30],[bx,27]]);
 road([[cx-10,42],[cx+10,42]],1);
 road([[cx,45],[cx,39]],1);
 road([[8,39],[58,39]]);road([[8,39],[8,43]]);road([[58,39],[58,43]]);
 road([[ax,36],[ax,39]]);road([[cx,39],[cx,33]]);
 road([[bx,22],[bx,19],[dx,19],[dx,15],[kx,15],[kx,10],[lx,10],[lx,16]]);
 road([[8,17],[58,17]]);road([[8,17],[8,11]]);road([[58,17],[58,11]]);
 road([[kx,17],[kx,10]],1);
 for(let x=bx-1;x<=bx+1;x++)for(let y=22;y<=27;y++)setCell(x,y,bridgeOpen()?'=':y===27?':':'~');
 const [rest,market,lodge,studio,[friendX,friendY],[pierX,pierY],[villageX,villageY]]=harbourPlans[i];
 const pier=cx+pierX;
 road([[cx,44],[cx,46],[pier,46],[pier,pierY]],0,'=');
 for(let x=pier-1;x<=pier+1;x++)for(let y=46;y<=pierY;y++)setCell(x,y,'=');
 // Each threshold keeps a clear lane back to the landing.
 for(const [,dx,y] of [rest,market,lodge,studio])road([[cx+dx,y+1],[cx+dx,42]]);
 road([[cx+friendX,friendY+1],[cx,friendY+1],[cx,42]]);
 road([[cx+villageX,villageY],[cx,villageY]]);
 for(let x=cx-1;x<=cx+1;x++)setCell(x,36,'g');
 for(let d=1;d<=5;d++){const x=cx+(pierX>=3?-d:d);setCell(x,46,'=');setCell(x,47,'=')}
 npc('skiff',cx+(pierX>=3?-5:5),47,17,'Lanterns');
 spot('port',pier,pierY,12,3.8,3.8,'Ferry');building('heal',cx+rest[1],rest[2],0,'Rest');building('shop',cx+market[1],market[2],1,'Shop');
 npc('friend',cx+friendX,friendY,b.friend,castNames[b.friend].split(' ').at(-1));
 building('home',cx+lodge[1],lodge[2],3,'Lodge');building('studio',cx+studio[1],studio[2],15+[7,6,9,3,2,8,4,5][i],localNames[i]);
 // Sonata looks after the lamps in Gloam. Rhea is already here for the main story.
 npc('villager',cx+villageX,villageY,[27,30,28,24,29,31,46,25][i],['Fenn','Marin','Perry','Pia','Zev','Orrin','Sonata','Flint'][i]);
 spot('site',ax,35,15+b.prop,3.2,3.4,b.site,false,1);
 npc('guard',gx,32,a.person===4?4:i===7?26:18,a.person===4?'Mira':i===7?'Sable':'Kit');
 npc('bridge',bx+1,28,b.bridge[0],'Crossing');
 const fx=cx<32?58:8,rx=fx===58?8:58;
 npc('extra',fx,38,7,'Fisher Finn');spot('chest',rx,38,11,1.26,1.05);
 building('vault',dx,18,b.door+15,b.vault,4);
 building('gym',kx,9,2,a.keeper+'’s Hall',4.6);
 building('light',lx,15,15,i===7?'Crest League':'Beacon',3.4);
 let sx=kx<32?58:8;
 spot('stone',sx,10,13,1.47,1.96,'Echo stone');spot('relic',sx===58?8:58,10,11,1.28,1.13);
 const other=dx>32?11:55; npc('trial',Math.abs(lx-other)<3?other+(other<32?5:-5):other,16,[23,30,27,20,16,21,31,25][i],'Trail duel');
 npc('camp',bx-2,20,24,'Camp');
 // Place a signboard beside the far end of the bridge, clear of vault doorways.
 spot('windgate',bx+2,21,14,1.3,1.55,'Windways');
 thingsMap.get('site').landmark=true;thingsMap.get('site').w=4.2;thingsMap.get('site').h=4.3;
 for(let [x,y] of [...(!i?[[cx-3,43],[cx+3,43]]:[]),[kx-2,10],[kx+2,10],[bx-2,27],[bx+2,27]]){trees.push({x,y,obj:14,w:1,h:1.6});setCell(x,y,'X')}
 roamers=[[cx-6,35],[cx+7,34],[ax,37],[gx-3,30],[dx,17],[kx,13],[32,12],[56,16],[8,13],[34,36]]
 }else{
 // A separate walkable vault. Water or stone divides its four wings.
 const alt=i%2===1;
 // Separate chambers linked by paths through the reefs. Each island has a different crossing pattern.
 const paths=[
 [[7,25],[10,24],[8,26]], [[17],[6,29],[17]],
 [[26],[8,24],[9]], [[7,17],[17],[17,26]],
 [[7],[15,29],[19]], [[17,29],[6],[7,24]],
 [[8,24],[17],[28]], [[6,28],[10,24],[16]]
 ][i];
 for(let n=0;n<3;n++)for(let x=2;x<33;x++)for(let y=0;y<2;y++)setCell(x,8+n*6+y,'~');
 for(let [x,y]of [[6,11],[27,11],[11,18],[22,18],[11,5],[24,5]])pool(x,y,3,2,'g');
 for(let y of [5,12,18,22])road([[5,y],[29,y]]);
 road([[17,23],[17,22]]);
 for(let [n,passages] of paths.entries()){
 for(let x of passages){
 road([[x,[5,12,18][n]],[x,[12,18,22][n]]]);
 for(let y=8+n*6;y<10+n*6;y++)for(let xx=x-1;xx<=x+1;xx++)setCell(xx,y,i%2?'=':':')
 }}
 for(let [j,[x,y]]of [[5,17],[29,11],[5,11],[29,17]].entries()){
 if(!sealOrder().includes(j))continue;
 spot('seal'+j,alt?34-x:x,y,13,1.48,1.91,sealNames[j])
 }
 npc('warden',alt?21:13,11,b.warden,castNames[b.warden].split(' ').at(-1));
 spot('heart',17,4,13,2.2,2.6,'Guardian');thingsMap.get('heart').boss=b.boss;
 spot('exit',17,25,19,2.2,1.8,'Exit');
 spot('spring',20,21,20,2.4,2.22,'Spring');
 spot('verse',alt?5:29,5,26,1.13,1.4,'Log page');
 roamers=[[8,12],[26,12],[12,18],[22,18]]
 }
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
 if(terrain(x,y)!=='.'||blocked.has(posKey(x,y))||x===here[0]&&y===here[1])continue;
 let edge=dirs.some(([u,l])=>terrain(x+u,y+l)==='~'),r=roll();
 if(r<(v?.1:.145+.08*Math.sin(x*.34+y*.28+i))||edge&&r<.65){
 const obj=v?roll()<.64?10:[29,30,29,4,14,5,29,14][i]:roll()<.14?10:roll()<.085?30:pickFrom(i,roll());
 let w=obj===10?.85+roll()*.57:obj===29?1:1.65+roll()*.86;
 trees.push({x,y,obj,w,h:w*(obj===10?.7:obj===5||obj===29?1.55:1.08)});setCell(x,y,'X')
 }else if(!v&&r<.26)trees.push({x,y,obj:9,w:.8,h:.67})
 }
 if(!v){
 for(let x=cx-10;x<=cx+10;x++)for(let y=39;y<=45;y++)if(terrain(x,y)==='~')setCell(x,y,'.');
 // Pennants along the field edge mean a short stretch of unavoidable meadow on the direct route.
 for(let x=cx-3;x<=cx+3;x++)if(['.',':'].includes(terrain(x,37)))setCell(x,37,'g');
 }
 const lair=localLegend(i);
 if(lair&&!!lair.vault===v&&(eligible(lair)||foundLair(lair.id))){
 const {x,y}=lair;
 const last=lair.id===54?10:y+1;
 trees=trees.filter(t=>!(Math.abs(t.x-x)<=1&&t.y>=y-1&&t.y<=last+1));
 for(let u=x-1;u<=x+1;u++)for(let r=y-1;r<=last+1;r++)if(terrain(u,r)==='X')setCell(u,r,'.');
 if(lair.id===54)road([[x,10],[x,y+1]]);
 spot('shrine',x,y,13,1.34,1.55,lair.place);
 thingsMap.get('shrine').legend=lair.id;
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(terrain(x,y)==='g')trees.push({x,y,obj:8,w:1.1,h:.88});
 const grass=trees.filter(t=>t.obj===8&&!blocked.has(posKey(t.x,t.y)));
 for(let [n,[x,y]] of roamers.entries()){
 const dist=p=>Math.abs(p.x-x)+Math.abs(p.y-y);
 let t=grass.filter(g=>dist(g)<12&&landmarks.every(p=>Math.abs(p.x-g.x)+Math.abs(p.y-g.y)>2)).sort((a,b)=>dist(a)-dist(b))[0];
 if(!t)continue;
 let id=(v?'roamerV':'roamer')+n,mon=a.w[(n+S.won+S.caught.length)%a.w.length],p={x:t.x,y:t.y,id,mon,w:1.32,h:1.28,label:'',radius:0};
 landmarks.push(p);thingsMap.set(id,p)
 }
 townProps();coastTrainers();if(!v)placeWatch();expandWorld();
 if(!v&&typeof roadPatrol!=='undefined')roadPatrol.place();
 if(!v&&typeof livingWorld!=='undefined')livingWorld.place();
 if(!v&&typeof rangerExpeditions!=='undefined')rangerExpeditions.place();
 if(!v&&typeof frontierLife!=='undefined')frontierLife.place();
 if(!v)townPlans.rescue();
 if(!passable(S.x,S.y)||!route(S.x,S.y,...here)&&(!v&&bridgeOpen()||v)){[S.x,S.y]=here}
 ground=paint(i);loadedAtlas={owner:S,areaKey,layout:map};water=[];for(let n=0;n<580;n++)water.push([roll()*(W+12)-6,roll()*(H+10)-5,roll()*50]);
}
// One reusable search workspace for normal pointer routes. A custom
// predicate can call route recursively, so lease a separate buffer then.
let routeScratch,routeInUse=false;
function route(sx,sy,ex,ey,adj=false,match=null){
 if(sx<0||sy<0||sx>=W||sy>=H)return null;
 const simple=!mount();
 const allocate=()=>({q:new Int32Array(W*H),prev:new Int8Array(W*H),seen:new Uint32Array(W*H),epoch:0});
 const nested=routeInUse;
 const scratch=nested?allocate():routeScratch?.q.length===W*H?routeScratch:(routeScratch=allocate());
 routeInUse=true;
 try{
 const {q,prev,seen}=scratch;
 scratch.epoch=(scratch.epoch+1)>>>0;
 if(!scratch.epoch){seen.fill(0);scratch.epoch=1}
 const stamp=scratch.epoch;
 let start=sy*W+sx,tail=1,deltas=[W,-1,-W,1];
 q[0]=start;seen[start]=stamp;
 for(let j=0;j<tail;j++){
 let cell=q[j],x=cell%W,y=Math.floor(cell/W);
 if(match?match(x,y):Math.abs(x-ex)+Math.abs(y-ey)<=(adj?1:0)){
 const out=[];while(cell!==start){let d=prev[cell];out.push(d);cell-=deltas[d]}return out.reverse()
 }
 for(let d=0;d<4;d++){
 let u=x+dirs[d][0],v=y+dirs[d][1],n=cell+deltas[d];
 if(u<0||u>=W||v<0||v>=H||seen[n]===stamp||(simple?'X~^'.includes(terrain(u,v)):!passable(u,v)))continue;
 seen[n]=stamp;prev[n]=d;q[tail++]=n
 }}
 return null
 }finally{routeInUse=nested}
}
function zoneName(){if(onSounding())return surveyPlace();if(onVoltridgeRoute())return voltridgeChoice()===1?(S.y<11?'Upper workshop':'Mountain lift station'):(S.y<11?'Buried archive':'Lantern tunnels');if(atFern()&&fernZone())return fernZone();if(cinderCoast()&&coalZone())return coalZone();if(keyCoast()&&keyZone())return keyZone();if(bellCoast()&&havenZone(S.x,S.y))return havenZone(S.x,S.y);if(onMainland()&&(S.x>=66||S.y>=53))return wardNames(S.i)[wardAt()];if(vaultMode&&(S.x>=35||S.y>=28))return S.y>27?'Lower galleries':'Inner sanctum';return isPassage()?trailModeName():railMode()?stops[S.i].name:vaultMode?ch().vault:S.y>=39?localNames[S.i]:S.y>26?locationData().route:S.y>14?trailNames[S.i]:locationData().keeper+' Heights'}
function enterVault(){return threshold.vault(vaultArrival)}
function vaultArrival(){
 S.area='vault';S.x=17;S.y=23;S.safe=4;save();showMap();flash();toast(ch().vault+' • Find the named seals')
}
function leaveVault(){return threshold.vault(daylight,true)}
function daylight(){
 S.area='coast';S.x=layouts[S.i][3];S.y=19;S.safe=4;save();showMap();flash()
}
function redrawCompass(){
 if(mode!=='map'||!$('compass'))return;
 const p=walkingTarget();
 const goal=$('goalName'),label=walkingGoal();
 if(goal&&goal.textContent!==label)goal.textContent=label;
 if(!p){$('range').textContent='See journal';$('zone').textContent=zoneName();return}
 const x=p.x-S.x,y=p.y-S.y;
 $('compass').style.transform='rotate('+Math.atan2(y,x)+'rad)';
 const steps=bestTrail(p);
 $('range').textContent=steps?(steps.length||'Here'):p.special?'Ride':'Closed';
 $('zone').textContent=zoneName();if(onMainland())updateSurvey()
}
function pointGuide(){
 if(!guiding||!$('trail'))return;
 const p=walkingTarget();const r=bestTrail(p);
 $('trail').textContent=!r?'Crossing closed':r.length?'Follow the golden trail':'Interact nearby'
}
function guidePath(){
 if(bellCoast()&&S.haven?.explore)return portGo(taskId());
 closeUI();guiding=!guiding;hud();pointGuide()
}
// Place crowded town labels in screen space. Keep the actual player location fixed.
function chartPins(defs,width){
 const size=width/W, h=H*size, gap=Math.min(34,Math.max(22,width*.075));
 const taken=[[(S.x+.5)*size,(S.y+.5)*size]];
 if(defs.length>40&&width<300){
  const pool=[];
  for(let y=gap/2,row=0;y<=h-gap/2;y+=gap*.867,row++)for(let x=gap/2+(row%2)*gap/2;x<=width-gap/2;x+=gap)
   if(Math.hypot(taken[0][0]-x,taken[0][1]-y)>=gap)pool.push([x,y]);
  if(pool.length>=defs.length)return defs.map(p=>{
   const dist=([x,y])=>Math.hypot((p.x+.5)*size-x,(p.y+.5)*size-y);
   let j=pool.reduce((n,a,k)=>dist(a)<dist(pool[n])?k:n,0);
   return pool.splice(j,1)[0].map(k=>k/size)
  })
 }
 return defs.map(p=>{
  const x=(p.x+.5)*size,y=(p.y+.5)*size;
  for(let r=0;r<width;r+=3){
   for(let j=0;j<(r?24:1);j++){
    const a=Math.atan2(y-taken[0][1],x-taken[0][0])+j*Math.PI/12;
    const u=x+r*Math.cos(a),v=y+r*Math.sin(a);
    if(u<gap*.52||v<gap*.52||u>width-gap*.52||v>h-gap*.52)continue;
    if(taken.some(([l,t])=>(l-u)**2+(t-v)**2<gap**2))continue;
    taken.push([u,v]);return [u/size,v/size]
   }
  }
  return [p.x+.5,p.y+.5]
 })
}
function islandMap(){
 if(onMainland())return coastChart();
 if(isPassage())return passageMap();
 clearTimeout(tipTimer);$('toast').className='';
 let defs=landmarks.filter(p=>(!p.mon||(onVoltridgeRoute()||onSounding()))&&(!p.legend||foundLair(p.legend))&&active(p)).sort((a,b)=>Number(b.id===objective())-Number(a.id===objective()));
 const blocked=p=>!(onVoltridgeRoute()||onSounding())&&!vaultMode&&!railMode()&&!bridgeOpen()&&p.y<23;
 const locked=p=>blocked(p)?'disabled aria-label="'+(p.label||'Treasure')+' across the closed bridge"':'';
 modal(zoneName(),`<div class="stack"><div class="mapTop">${btn(ico('star')+' '+taskName(),'go(taskId())','primary small')}${vaultMode||(onVoltridgeRoute()||onSounding())?btn('Journal','journal()','small'):railMode()?btn('Starline','starMap()','small'):btn('Sea chart','mapUI(true)','small sea')}</div>${fastPlaces()}${!vaultMode&&!railMode()&&!onSounding()?lanternLink():''}<div class="localMap" style="aspect-ratio:${W}/${H}"><canvas id="miniTerrain"></canvas>${defs.map((p,j)=>`<button aria-label="${j+1}. ${p.label||'Treasure'}${blocked(p)?', across the closed bridge':''}" ${blocked(p)?'disabled':''} title="${p.label||'Treasure'}" class="pin ${p.id===objective()?'mainpin':''}" style="left:${100*(p.x+.5)/W}%;top:${100*(p.y+.5)/H}%" onclick="inspectPin('${p.id}')">${pinImage(p,j)}</button>`).join('')}<i class="you" style="left:${100*(S.x+.5)/W}%;top:${100*(S.y+.5)/H}%"></i></div>
 <small>Blue marks you. Gold marks the next stop.${defs.some(blocked)?' Open the crossing to reach the north bank.':' Tap a marker to preview the walk.'}</small>
 <div class="waypoints">${defs.map((p,j)=>`<button class="${p.id===objective()?'nextPlace':''}" ${locked(p)} onclick="go('${p.id}')"><b>${pinImage(p,j)}</b> ${p.label||'Treasure'}${blocked(p)?ico('padlock'):''}</button>`).join('')}</div>
 ${vaultMode||(onVoltridgeRoute()||onSounding())?'':railMode()?btn('Return to coast','returnCoast()','small'):btn(ico('train')+' Starline','starMap()','small')}</div>`,closeUI,true);
 const mini=$('miniTerrain');mini.width=W*9;mini.height=H*9;let m=mini.getContext('2d');m.fillStyle=vaultMode?vaultColours[S.i][4]:climates[S.i][4];m.fillRect(0,0,mini.width,mini.height);m.drawImage(ground,0,0,mini.width,mini.height);
 for(let p of trees){m.fillStyle=p.obj===8?'#64a850':'#336d5b';m.fillRect(p.x*9,p.y*9,8,8)}
 if(!mini.clientWidth)return;
 const buttons=mini.parentNode.querySelectorAll('.pin');
 const pins=chartPins(defs,mini.clientWidth);
 m.lineWidth=4;m.strokeStyle='#0a284a';m.lineCap='round';
 pins.forEach(([u,v],j)=>{
  const btn=buttons[j],p=defs[j];
  btn.style.left=u*100/W+'%';btn.style.top=v*100/H+'%';
  m.beginPath();m.moveTo((p.x+.5)*9,(p.y+.5)*9);m.lineTo(u*9,v*9);m.stroke()
 });
 let x=S.x+.5,y=S.y+.5;
 m.beginPath();m.moveTo(x*9,y*9);
 for(let k of bestTrail(thingsMap.get(objective()))||[]){
  x+=dirs[k][0];y+=dirs[k][1];m.lineTo(x*9,y*9)
 }
 m.lineWidth=9;m.lineJoin='round';m.strokeStyle='#996224';m.stroke();
 m.lineWidth=5;m.strokeStyle='#ffeb75';m.stroke()
}

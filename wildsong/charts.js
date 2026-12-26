'use strict';
const districtIcons=['dawn/ship.webp','reach/regionart8.webp','','reach/outposts8.webp','reach/outposts7.webp','dawn/hall.webp'];
const districtIcon=(j,i=S.i)=>j===5?'architecture/'+i+'-gym.webp':j===2?'architecture/'+i+'-worksite.webp':j===0?islandArt(i):districtIcons[j];
const districtLocked=j=>(j===1||j===5)&&!bridgeOpen();
const openStop=(j,i=S.i)=>j===0||!!S.flags.goldenCompass||has('air'+j+'-',i);
const stopCount=(i=S.i)=>[0,1,2,3,4,5].filter(j=>openStop(j,i)).length;
function centres(i=S.i){
 const [a,,b,c,d]=islandPlans[i];return [[hubs[i],42],[layouts[i][4],10],a,b,c,d]
}
function visitDistrict(){
 const here=wardAt(),centre=centres()[here];
 if(openStop(here)||districtLocked(here)||Math.hypot(S.x-centre[0],S.y-centre[1])>10.2)return;
 learnAir(here)
}
function learnAir(j){
 if(!onMainland()||districtLocked(j)||openStop(j))return;
 flag('air'+j+'-');save();tone(215,.065,.026);
 const old=$('areaTitle');if(!old)return;
 old.innerHTML='<img alt="" src="'+districtIcon(j)+'"><div><small>Air stop open • '+stopCount()+'/6</small><b>'+wardNames(S.i)[j]+'</b></div>';
 old.classList.toggle('shown',true);
 if(!motionLow)old.animate?.([{translate:'-50% 12px',opacity:0},{translate:'-50% 0',opacity:1}],{duration:310});
 setTimeout(()=>old.classList.toggle('shown',false),2350)
}
function airTravel(j){
 if(mode!=='map'||!onMainland()||!Number.isInteger(j)||j<0||j>5||districtLocked(j)||!openStop(j))return;
 const [x,y]=centres()[j];
 if(!passable(x,y))return toast('The landing is blocked. Walk there instead.');
 S.x=x;S.y=y;S.safe=8;guiding=false;
 showMap();save();flash();tone(154,.07,.028);toast(wardNames(S.i)[j]+' • Landed')
}
function openAir(j){
 if(!onMainland())return;
 if(j!=null&&Math.hypot(centres()[j][0]-S.x,centres()[j][1]-S.y)<11)learnAir(j);
 const places=centres().map(([x,y],n)=>{
  const blocked=districtLocked(n),known=openStop(n),here=Math.hypot(x-S.x,y-S.y)<=2,walk=['heal','guild','worksite','station','winch','gym'][n];
  return '<button class="airRow" '+(blocked||here?'disabled':'onclick="'+(known?'airTravel('+n+')':"go('"+walk+"')")+'"')+'><img alt="" src="'+districtIcon(n)+'"><span>'+wardNames(S.i)[n]+'<small>'+(here?'You are here':blocked?'Open the river crossing':known?'Free balloon ride':'Explore on foot to open')+'</small></span>'+ico(blocked?'padlock':here?'check':known?'wind':'run')+'</button>'
 }).join('');
 modal('Air stops','<div class="stack"><p>Explore a district centre to open a free flight back from anywhere on this island.</p><div class="airStops">'+places+'</div>'+btn('Local map','coastChart()','wide small')+'</div>',coastChart)
}
function discoveryBook(){
 const current=S.i;
 const list=areas.map((a,i)=>'<div class="recordRow"><img src="'+districtIcon(2,i)+'" alt=""><div><b>'+a.n+' '+(has('restored',i)?'✦':'')+'</b><small>'+(i<=S.crests?stopCount(i)+'/6 stops • '+districtScore(i)+'/6 trainers • '+cacheScore(i)+'/6 caches':'Earn the '+areas[i-1].crest+' Crest')+'</small></div></div>').join('');
 modal('Map guild','<div class="stack"><h3>'+areas.filter((_,i)=>has('restored',i)).length+'/8 landmarks restored</h3><p>Restore each island’s landmark to earn the Golden Compass and unlock every air stop.</p>'+fieldLink()+kiteLink()+'<div>'+list+'</div>'+btn('Map of '+areas[current].n,'coastChart()','small')+'</div>',coastChart,true)
}
function surveyHud(){
 return '<button id="survey" aria-label="Open district map and weather forecast" onclick="coastChart()"><canvas id="surveyMini" width="284" height="200"></canvas><span id="skyClock" data-hour="'+coastHour()+'">'+skyClockLabel()+'</span><img alt="" src="surge/rose.svg"></button><div id="areaTitle" role="status"></div>'
}
// The HUD and chart use one offscreen rendering of the actual walkable ground.
let relief=null,reliefMap=null,reliefGround=null,miniRelief=null;
// The large chart needs it at once. The corner chart waits: while the island
// is still being painted it shows plain sea, land and your route.
let reliefJob=null;
function contour(wait=false){
 if(relief&&reliefMap===map&&reliefGround===ground)return relief;
 if(reliefJob?.map!==map||reliefJob.ground!==ground){
  const sheet=document.createElement('canvas');sheet.width=W*6;sheet.height=H*6;
  reliefJob={map,ground,sheet,steps:reliefSteps(sheet)}
 }
 const job=reliefJob;
 if(wait&&typeof requestAnimationFrame==='function'){
  if(!ground?.finish&&!job.busy){
   job.busy=true;
   const step=()=>{
    if(reliefJob!==job||map!==job.map||ground!==job.ground)return;
    if(mode!=='map'||clock)return void setTimeout(step,90);
    const stop=performance.now()+4;let done=false;while(!done&&performance.now()<stop)done=job.steps.next().done;
    if(!done)return void setTimeout(step,24);
    settleRelief(job);updateSurvey()
   };setTimeout(step,24)
  }
  return null
 }
 ground?.finish?.();while(!job.steps.next().done);settleRelief(job);return relief
}
function settleRelief(job){relief=job.sheet;reliefMap=job.map;reliefGround=job.ground;reliefJob=null;miniRelief=null}
function* reliefSteps(relief){
 const a=6;
 let z=relief.getContext('2d');
 let g=z.createLinearGradient(0,0,relief.width,relief.height);
 g.addColorStop(0,'#0b4867');g.addColorStop(.54,'#156780');g.addColorStop(1,'#0a3456');z.fillStyle=g;z.fillRect(0,0,relief.width,relief.height);
 for(let y=0;y<H;y++){if(y%4===0)yield;for(let x=0;x<W;x++){
  let k=terrain(x,y);
  if(k!=='~'&&k!=='='){
   z.fillStyle='#5cc9c845';z.fillRect(x*a-7,y*a-7,a+14,a+14)
  }else if(rd(x,y)>.88){
   z.fillStyle='#97e4ee79';z.fillRect(x*a,y*a,a*1.5,1.4)
  }
 }}
 yield;z.drawImage(ground,0,0,relief.width,relief.height);
 let n=0;
 for(let p of trees)if(++n%150===0)yield;else if(!p.dressing||p.dressing.startsWith('biomes')){
  z.fillStyle=p.obj===8?'#214a3188':['#2b765e','#167f6a','#673639','#145645','#77511d','#387792','#40276d','#ab6618'][S.i]+'ad';
  z.beginPath();z.arc((p.x+.5)*a,(p.y+.35)*a,p.obj===8?2.6:4,0,Math.PI*2);z.fill()
 }
 for(let p of landmarks)if(!p.mon&&!p.who&&p.w>2){
  z.fillStyle='#623b30';z.fillRect((p.x-.45)*a,(p.y-1)*a,11,10);
  z.fillStyle='#ffd88f';z.fillRect((p.x-.4)*a,(p.y-1.15)*a,9,6)
 }
}
// The mini chart never changes size while walking. Avoid scaling the
// entire island relief on each footfall; keep its exact device-independent
// backing dimensions and repaint the route, fog and markers as before.
function surveyBase(canvas,mini){
 const source=contour(mini);
 if(!mini)return source;
 if(!source)return null;
 if(!miniRelief||miniRelief.source!==source||miniRelief.image.width!==canvas.width||miniRelief.image.height!==canvas.height){
  const image=document.createElement('canvas');image.width=canvas.width;image.height=canvas.height;
  const z=image.getContext('2d');if(!z?.drawImage)return source;
  z.drawImage(source,0,0,image.width,image.height);
  miniRelief={source,image}
 }
 return miniRelief.image
}
function paintSurvey(canvas,mini=false){
 if(!canvas?.getContext||!canvas.width||!onMainland())return;
 let z=canvas.getContext('2d');if(!z?.drawImage)return;
 let s=canvas.width/W;
 const base=surveyBase(canvas,mini);
 if(base)z.drawImage(base,0,0,canvas.width,canvas.height);else{z.fillStyle='#135c78';z.fillRect(0,0,canvas.width,canvas.height)}
 z.save();z.scale(s,s);z.lineJoin=z.lineCap='round';
 const goal=walkingTarget();
 let x=S.x+.5,y=S.y+.5;
 z.beginPath();z.moveTo(x,y);
 for(let d of path.length?path:bellCoast()&&S.haven?.explore?[]:bestTrail(goal)||[]){
  x+=dirs[d][0];y+=dirs[d][1];z.lineTo(x,y)
 }
 z.lineWidth=mini?3.3:2.15;z.strokeStyle='#402852cc';z.stroke();
 z.lineWidth=mini?1.85:1.3;z.strokeStyle='#fff594';z.stroke();
 function dot(x,y,r,shade){z.beginPath();z.arc(x,y,r,0,Math.PI*2);z.lineWidth=mini?1.7:1.05;z.strokeStyle='#091c40';z.stroke();z.fillStyle=shade;z.fill()}
 if(bellCoast()&&S.haven?.explore)for(let [k,[x,y]] of centres().entries())if(hiddenWard(k)){
  let g=z.createRadialGradient(x,y,4,x,y,32);g.addColorStop(0,'#314566');g.addColorStop(.66,'#45607cf5');g.addColorStop(1,'#45607c00');z.fillStyle=g;z.fillRect(x-32,y-32,64,64)
 }
 if(mini){
  for(let [k,[x,y]] of centres().entries())if(!hiddenWard(k))dot(x,y,3.4,openStop(k)?'#7ef6e1':'#ffecd3');
  if(goal&&!hiddenWard(wardOf(goal)))dot(goal.x+.5,goal.y+.5,5,'#ffb031')
 }
 if(nestOpen()&&!has('nestSong')){
  const p=thingsMap.get('weatherSong');
  if(p)dot(p.x+.5,p.y+.5,mini?2.4:2,'#ffb3d8')
 }
 if(bellCoast())for(let n of [ferryPhase(),5]){
  const p=ferryAt(n);
  if(p&&ferryOpen(n)&&!hiddenWard(wardOf(p))&&!ferryCaught(n))dot(p.x+.5,p.y+.5,mini?2.65:2.2,'#72ffca')
 }
 dot(S.x+.5,S.y+.5,mini?5.4:3.2,'white');dot(S.x+.5,S.y+.5,mini?3.5:2,'#1691ff');
 z.restore()
}
function updateSurvey(){paintSurvey($('surveyMini'),true)}
function wardOf(p){
 if(p.ward!==undefined)return p.ward;
 if(p.pad!==undefined)return p.pad;
 if(['windgate','camp'].includes(p.id))return 5;
 if(['guard','bridge','worksite','inn','bazaar'].includes(p.id))return 2;
 if(p.print!==undefined||p.id==='station'||p.id==='campfire')return 3;
 if(['winch','boathouse'].includes(p.id))return 4;
 if(p.y<23)return p.x<67?1:5;
 return wardAt(p.x,p.y)
}
function coastChart(j=wardAt()){
 if(!onMainland())return;
 if(!Number.isInteger(j))j=wardAt();
 const w=wardNames(S.i).map((name,n)=>hiddenWard(n)?'Unknown':name),goal=thingsMap.get(objective()),k=wardOf(goal);
 let pins=centres().map(([x,y],n)=>{
  // The north air stop and harbour have variable x positions. Keep tap targets apart.
  const u=n===0?31:n===1?30:x;
  return '<button class="landPin '+(hiddenWard(n)?'foggy ':'')+(n===j?'selected ':'')+(n===k?'questPin':'')+'" onclick="pickDistrict('+n+')" style="left:'+100*u/W+'%;top:'+100*(n===1?13:n===5?13:y)/H+'%" aria-label="'+w[n]+'"><img alt="" src="'+districtIcon(n)+'"><span>'+w[n]+'</span>'+(districtLocked(n)?ico('padlock'):n===k?ico('star'):'')+'</button>'
 }).join('');
 const best=bestTrail(goal);
 modal(locationData().n,'<div class="regionalChart"><div class="chartLeft"><button class="routeHead" style="--port-art:url('+bgLocal()+')" onclick="go(taskId())">'+ico('star')+'<span>'+taskName()+'<small>'+w[k]+'</small></span><b>'+(best?best.length?best.length+' steps':'Here':'Closed')+'</b></button>'+
 almanacLink()+(bellCoast()?portLink():keyCoast()?keyLink():cinderCoast()?cinderLink():atFern()?fernLink():'')+'<div class="relief"><canvas id="relief" width="930" height="654"></canvas>'+pins+'</div>'+
 '<div class="transit">'+btn(ico('wind')+' Air stops','openAir()','small')+btn(ico('map')+' Sea chart','mapUI(true)','small')+btn(ico('train')+' Rail','starMap()','small')+'</div></div><div id="districtSheet"></div></div>',closeUI,true);
 paintSurvey($('relief'));pickDistrict(j)
}
function pickDistrict(j){
 if(!onMainland())return;
 if(hiddenWard(j)){
  $('districtSheet').innerHTML='<h3>Beyond the mist</h3><p>Explore this district to chart its paths and wildlife.</p>'+btn('Get a bearing',"portGo('"+['port','guild','worksite','station','winch','gym'][j]+"')",'sea');
  return
 }
 const name=wardNames(S.i)[j],locked=districtLocked(j),goal=objective();
 const defs=landmarks.filter(p=>!p.mon&&!p.kite&&active(p)&&(!p.legend||foundLair(p.legend))&&wardOf(p)===j&&p.pad===undefined).sort((a,b)=>Number(b.id===goal)-Number(a.id===goal));
 const guide=['port','guild','worksite','station','winch','gym'][j];
 const venues=defs.map(p=>{
  let id=p.id,won=p.trainer!==undefined&&has('trainer'+p.trainer+'-'),icon=won?'check':p.trainer!==undefined?'team':id==='guild'?'map':p.print!==undefined?'leaf':id==='worksite'?'star':p.cache!==undefined?'bag':['inn','highspring','oldcamp','campfire'].includes(id)?'heart':({winch:'volt',boathouse:'wind',station:'book',bazaar:'bag',supply:'bag',relic:'chime',chest:'chime',stone:'note',oldgate:'wind',trailpost:'map',skiff:'fire'})[id];
  return '<button class="'+(id===goal?'current':'')+'" onclick="go(\''+id+'\')">'+(icon?ico(icon):pinImage(p))+'<span>'+(p.label||'Treasure')+'</span></button>'
 }).join('');
 const animals=[...new Set(nativePool(S.i,j))].map(id=>'<button aria-label="'+(bookSeen(id)?names[id]:'Unknown wildling')+'" onclick="entry('+id+')">'+img(id,bookSeen(id)?'':'silhouette','')+(bookOwn(id)?ico('check'):'')+'</button>').join('');
 $('districtSheet').innerHTML='<div class="wardHead"><div><h3>'+name+'</h3><small>'+(locked?'Across the river':openStop(j)?'Air stop open':'Explore to open air stop')+'</small></div>'+
 (locked?'':openStop(j)?btn(ico('wind')+' Fly','airTravel('+j+')','small sea'):btn('Explore',"go('"+guide+"')",'small primary'))+'</div>'+
 (locked?'<p>Open the crossing in '+wardNames(S.i)[2]+' to reach the north bank.</p>':'<div class="districtStops">'+venues+'</div>')+
 '<div class="fieldHerd"><small>Wildlife</small>'+animals+'</div>'+fieldLink()+kiteLink()+btn('Map guild • '+stopCount()+'/6 stops','discoveryBook()','small wide mt');
 over.querySelectorAll?.('.landPin').forEach((p,n)=>{p.classList.toggle('selected',n===j);p.setAttribute('aria-pressed',String(j===n))})
}

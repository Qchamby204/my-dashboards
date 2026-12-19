'use strict';
// Expedition chart: a true tile-level navigation preview. All actual travel
// still runs through the ordinary step clock, encounters, saves and gates.
const expeditionMap=(()=>{
 const dims=[900,520],steps4=[[0,1],[-1,0],[0,-1],[1,0]];
 const palette={'.':'#6c997d',':':'#d6bd90','g':'#42826a','=':'#e3c79a','~':'#294962','X':'#344b49','^':'#67757e'};
 const categories=[['all','All places'],['trainers','Trainers'],['services','Services'],['surveys','Surveys']];
 let model=null,board=null,position=null,viewMode='near',filter='all',policy='trail',selected=null,view=null,sites=[],routes=null;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 // Bounded bucket Dijkstra gives one consistent cost field for every marker
 // and ground tap, including closed bridges and currently equipped mounts.
 function search(width,height,sx,sy,allowed,cell,preferTrail){
  const total=width*height,dist=new Int32Array(total).fill(1e9),prev=new Int8Array(total).fill(-1);
  const buckets=[],start=sy*width+sx;dist[start]=0;buckets[0]=[start];
  for(let cost=0;cost<buckets.length;cost++){
   const bucket=buckets[cost];if(!bucket)continue;
   for(const k of bucket){
    if(dist[k]!==cost)continue;
    const x=k%width,y=Math.floor(k/width);
    for(let d=0;d<4;d++){
     const [dx,dy]=steps4[d],a=x+dx,b=y+dy;
     if(a<0||b<0||a>=width||b>=height||!allowed(a,b))continue;
     const next=b*width+a,t=cell(a,b),weight=preferTrail?(t==='g'?6:t===':'||t==='='?1:2):1;
     if(cost+weight>=dist[next])continue;
     dist[next]=cost+weight;prev[next]=d;(buckets[cost+weight]??=[]).push(next)
    }
   }
  }
  function plan(x,y,adj=false){
   const options=adj?[[x,y],...steps4.map(([dx,dy])=>[x+dx,y+dy])]:[[x,y]];
   let end=-1,best=1e9;
   for(const [a,b] of options){
    if(a<0||b<0||a>=width||b>=height)continue;
    const k=b*width+a;if(dist[k]<best){end=k;best=dist[k]}
   }
   if(end<0)return null;
   const xEnd=end%width,yEnd=Math.floor(end/width),path=[];
   for(let k=end;k!==start;){
    const d=prev[k];if(d<0)return null;
    path.push(d);const [dx,dy]=steps4[d];k-=dy*width+dx
   }
   return {steps:path.reverse(),x:xEnd,y:yEnd}
  }
  return {plan}
 }
 const isService=p=>/^(rest|shop|home|inn|studio|lodge|market|heal|camp|clinic|ferry|pier|dock|post|station|ship)/i.test(p.id||'');
 const isTrainer=p=>p.roadWatch||p.trainer!=null||/^coach\d+$/.test(p.id||'');
 const cleared=p=>p.roadWatch&&has('trainer'+p.trainer+'-');
 function category(p){return p.rangerSite!==undefined?'surveys':isTrainer(p)?'trainers':isService(p)?'services':'places'}
 function markers(){
  const id=taskId();
  return landmarks.filter(p=>p.id&&active(p)&&(!p.legend||foundLair(p.legend))&&(!p.mon||isTrainer(p)||onSounding()||onVoltridgeRoute()))
   .map(p=>({p,id:p.id,x:p.x,y:p.y,label:p.label||'Field landmark',cat:category(p),goal:p.id===id,cleared:cleared(p)||p.rangerSite!==undefined&&rangerExpeditions.done(p.rangerSite)}))
 }
 function includes(m){return m.goal||filter==='all'||m.cat===filter}
 function makeRoutes(){routes=search(W,H,S.x,S.y,passable,terrain,policy==='trail')}
 function choosePlan(m){
  if(m.p?.special&&mount()!==m.p.special&&mount()!=='fly')return null;
  return routes.plan(m.x,m.y,!!m.p)
 }
 function forecast(plan){
  let x=S.x,y=S.y,grass=0;const threats=new Set(),coaches=landmarks.filter(p=>p.roadWatch&&!cleared(p));
  for(const d of plan.steps){
   x+=dirs[d][0];y+=dirs[d][1];
   if(terrain(x,y)==='g')grass++;
   if(mount()!=='fly')for(const p of coaches)if(roadPatrol.sight(p,x,y)||p.x===x&&p.y===y)threats.add(p.trainer)
  }
  return {grass,trainers:threats.size}
 }
 function makeView(){
  let w=viewMode==='near'?Math.min(W,34):W,h=viewMode==='near'?Math.min(H,24):H;
  let cx=S.x,cy=S.y;
  const x0=Math.max(0,Math.min(W-w,Math.floor(cx-w/2))),y0=Math.max(0,Math.min(H-h,Math.floor(cy-h/2)));
  const s=Math.min((dims[0]-32)/w,(dims[1]-32)/h),left=(dims[0]-w*s)/2,top=(dims[1]-h*s)/2;
  return {w,h,x0,y0,s,left,top,X:x=>left+(x-x0+.5)*s,Y:y=>top+(y-y0+.5)*s,
    visible:(x,y)=>x>=x0&&x<x0+w&&y>=y0&&y<y0+h}
 }
 function draw(){
  const el=$('expeditionChart');if(!el)return;
  el.width=dims[0];el.height=dims[1];const z=el.getContext('2d');view=makeView();
  const {w,h,x0,y0,s,left,top,X,Y,visible}=view;
  z.fillStyle='#122b3a';z.fillRect(0,0,...dims);
  z.save();z.beginPath();z.rect(left,top,w*s,h*s);z.clip();
  z.fillStyle='#294962';z.fillRect(left,top,w*s,h*s);
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){
   z.fillStyle=palette[terrain(x,y)]||'#5c927b';z.fillRect(X(x)-s/2,Y(y)-s/2,s+.45,s+.45);
   if(!passable(x,y)&&!['~','X','^'].includes(terrain(x,y))){
    z.fillStyle='#142b3c66';z.fillRect(X(x)-s/2,Y(y)-s/2,s,s)
   }
  }
  if(s>17){
   z.strokeStyle='#c9e2bd17';z.lineWidth=1;
   for(let x=0;x<=w;x++){z.beginPath();z.moveTo(left+x*s,top);z.lineTo(left+x*s,top+h*s);z.stroke()}
   for(let y=0;y<=h;y++){z.beginPath();z.moveTo(left,top+y*s);z.lineTo(left+w*s,top+y*s);z.stroke()}
  }
  // A dashed orange line is a trainer's actual challenge lane, not an
  // artificial hazard zone. Visible even if a landmark icon overlaps it.
  if(mount()!=='fly')for(const m of sites)if(m.p.roadWatch&&!m.cleared&&(filter==='all'||filter==='trainers')){
   const p=m.p,[dx,dy]=dirs[p.facing];
   z.strokeStyle='#ffad62';z.lineWidth=Math.max(2,s*.21);z.setLineDash([4,5]);z.beginPath();z.moveTo(X(p.x),Y(p.y));
   for(let j=1;j<=p.sightRange;j++){
    const a=p.x+dx*j,b=p.y+dy*j;if(!roadPatrol.sight(p,a,b))break;
    z.lineTo(X(a),Y(b))
   }
   z.stroke();z.setLineDash([])
  }
  const plan=selected&&choosePlan(selected);
  if(plan){
   let x=S.x,y=S.y;z.beginPath();z.moveTo(X(x),Y(y));
   for(const d of plan.steps){x+=dirs[d][0];y+=dirs[d][1];z.lineTo(X(x),Y(y))}
   z.lineJoin='round';z.lineCap='round';z.lineWidth=7;z.strokeStyle='#122b3b';z.stroke();
   z.lineWidth=3.5;z.strokeStyle='#fff1a3';z.stroke();
   z.beginPath();z.arc(X(plan.x),Y(plan.y),8,0,Math.PI*2);z.fillStyle='#fff1a3';z.fill();z.strokeStyle='#122b3b';z.lineWidth=2;z.stroke()
  }
  function dot(m,r){
   const x=X(m.x),y=Y(m.y),color=m.goal?'#ffe28b':m.cat==='trainers'?(m.cleared?'#a7bac0':'#ff9462'):m.cat==='services'?'#82e2ce':m.cat==='surveys'?(m.cleared?'#a7dba6':'#d5b7ff'):'#dbe4d0';
   z.beginPath();z.arc(x,y,r,0,Math.PI*2);z.fillStyle=color;z.fill();z.strokeStyle='#173143';z.lineWidth=2.4;z.stroke();
   z.fillStyle='#152d42';z.font='bold '+Math.max(10,Math.round(r*1.45))+'px system-ui';z.textAlign='center';z.textBaseline='middle';
   z.fillText(m.goal?'★':m.cat==='trainers'?(m.cleared?'✓':'!'):m.cat==='services'?'+':m.cat==='surveys'?(m.cleared?'✓':'◆'):'·',x,y+.4);
   if(selected?.id&&selected.id===m.id){z.beginPath();z.arc(x,y,r+3.5,0,Math.PI*2);z.strokeStyle='#fff8d6';z.lineWidth=2;z.stroke()}
  }
  const shown=sites.filter(m=>includes(m)&&visible(m.x,m.y)).sort((a,b)=>Number(a.goal)-Number(b.goal)||Number(a.id===selected?.id)-Number(b.id===selected?.id));
  for(const m of shown)dot(m,Math.max(8,Math.min(13,s*.42)));
  z.beginPath();z.arc(X(S.x),Y(S.y),11,0,Math.PI*2);z.fillStyle='#79d4ff';z.fill();z.strokeStyle='#fff';z.lineWidth=3;z.stroke();
  z.beginPath();z.arc(X(S.x),Y(S.y),3,0,Math.PI*2);z.fillStyle='#0b3151';z.fill();
  z.restore();z.strokeStyle='#8ea9a077';z.lineWidth=2;z.strokeRect(left,top,w*s,h*s);
  z.fillStyle='#ebf7ef';z.font='800 18px system-ui';z.textAlign='center';z.textBaseline='middle';z.fillText('N ↑',dims[0]-35,17)
 }
 function showDetails(){
  const el=$('expeditionDetails');if(!el||!selected)return;
  const plan=choosePlan(selected),info=plan?forecast(plan):null;
  const desc=plan?(plan.steps.length?plan.steps.length+' steps':'You are here')+(info.grass?' · '+info.grass+' grass tiles':' · No grass')+(info.trainers?' · '+info.trainers+' trainer sightline'+(info.trainers===1?'':'s'):''):'Not reachable with your current route and mount.';
  el.innerHTML='<div><b>'+escape(selected.label)+'</b><small>'+escape(desc)+'</small></div><button class="btn primary" type="button" id="expeditionDepart" '+(!plan||!plan.steps.length&&!selected.p?'disabled':'')+'>'+(plan?.steps.length?'Walk here':selected.p?'Interact':'Here')+'</button>';
  $('expeditionDepart').onclick=depart;
 }
 function updateList(){
  const el=$('expeditionPlaces');if(!el)return;
  const list=sites.filter(includes).map(m=>({...m,distance:Math.hypot(m.x-S.x,m.y-S.y),plan:choosePlan(m)}))
   .sort((a,b)=>Number(b.goal)-Number(a.goal)||Number(a.cleared)-Number(b.cleared)||Number(!!b.plan)-Number(!!a.plan)||a.distance-b.distance);
  const matches=list.slice(0,12);
  el.innerHTML=matches.length?matches.map(m=>'<button class="expeditionPlace '+(selected?.id===m.id?'active':'')+'" data-destination="'+escape(m.id)+'"><span class="expeditionDot '+(m.goal?'goal':m.cat)+(m.cleared?' cleared':'')+'">'+(m.goal?'★':m.cat==='trainers'?(m.cleared?'✓':'!'):m.cat==='services'?'+':m.cat==='surveys'?(m.cleared?'✓':'◆'):'·')+'</span><span>'+escape(m.label)+'</span><small>'+(m.plan?m.plan.steps.length+' steps':'Locked')+'</small></button>').join(''):'<small>No matching landmarks in this area.</small>';
  for(const b of el.querySelectorAll('[data-destination]'))b.onclick=()=>select(sites.find(m=>m.id===b.dataset.destination));
 }
 function refresh(){draw();showDetails();updateList()}
 function select(m,moveView=true){
  if(!m)return;
  if(moveView&&viewMode==='near'&&!view?.visible(m.x,m.y))viewMode='island';
  selected=m;syncButtons();refresh()
 }
 function syncButtons(){
  for(const el of document.querySelectorAll('#expeditionOptions button[data-exp]')){
   const [key,value]=el.dataset.exp.split(':');
   el.setAttribute('aria-pressed',String((key==='view'?viewMode:key==='filter'?filter:policy)===value))
  }
 }
 function setOption(e){
  const [key,value]=e.currentTarget.dataset.exp.split(':');
  if(key==='view')viewMode=value;
  if(key==='filter')filter=value;
  if(key==='policy'){policy=value;makeRoutes()}
  syncButtons();refresh()
 }
 function tap(e){
  if(!view)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)*dims[0]/r.width,y=(e.clientY-r.top)*dims[1]/r.height;
  const hits=sites.filter(m=>includes(m)&&view.visible(m.x,m.y)).map(m=>[m,Math.hypot(view.X(m.x)-x,view.Y(m.y)-y)]).sort((a,b)=>a[1]-b[1]);
  if(hits[0]?.[1]<Math.min(30,Math.max(15,view.s*.49)))return select(hits[0][0],false);
  const a=Math.floor((x-view.left)/view.s)+view.x0,b=Math.floor((y-view.top)/view.s)+view.y0;
  if(!view.visible(a,b))return;
  select({x:a,y:b,label:'Selected ground'},false)
 }
 function depart(){
  if(!selected||board!==map||model!==S||!position||S.x!==position[0]||S.y!==position[1])return closeUI();
  const plan=choosePlan(selected);if(!plan)return;
  const p=selected.p;
  if(p&&!active(p))return closeUI();
  closeUI();
  if(!plan.steps.length){if(p)go(p.id,true);return}
  path=plan.steps.slice();onArrival=p?p.id:null;targetTile=p?null:[plan.x,plan.y];routeFeedback()
 }
 function open(){
  if(mode!=='map'||!map||busy)return;
  model=S;board=map;position=[S.x,S.y];viewMode='near';filter='all';policy='trail';sites=markers();makeRoutes();
  selected=sites.find(m=>m.goal)||{x:S.x,y:S.y,label:'Your position'};
  const group=(key,items)=>items.map(([value,label])=>'<button type="button" data-exp="'+key+':'+value+'">'+label+'</button>').join('');
  modal('Expedition map','<div class="expeditionMap"><div id="expeditionOptions"><div class="expeditionToggle">'+group('view',[['near','Nearby'],['island','Whole area']])+'</div><div class="expeditionToggle">'+group('policy',[['trail','Prefer trails'],['direct','Shortest']])+'</div><div class="expeditionFilter">'+group('filter',categories)+'</div></div><canvas id="expeditionChart" role="img" aria-label="Interactive map showing terrain, trainers and walking route"></canvas><div class="expeditionLegend"><span><i class="you"></i>You</span><span><i class="goal"></i>Objective</span><span><i class="trainer"></i>Trainer</span><span><i class="service"></i>Service</span><span><i class="survey"></i>Survey</span></div><div id="expeditionDetails" aria-live="polite"></div><details class="expeditionList" open><summary>Nearby destinations</summary><div id="expeditionPlaces"></div></details><button class="btn small sea" id="expeditionOldMap" type="button">Original chart &amp; sea routes</button></div>',closeUI,true);
  $('expeditionChart').addEventListener('pointerup',tap);
  for(const el of document.querySelectorAll('#expeditionOptions button[data-exp]'))el.onclick=setOption;
  $('expeditionOldMap').onclick=()=>mapUI();
  if(!choosePlan(selected)||Math.hypot(selected.x-S.x,selected.y-S.y)>14)selected={x:S.x,y:S.y,label:'Your position'};
  syncButtons();refresh()
 }
 return {open,search,forecast};
})();
// Preserve the original chart for sea travel and existing scripted links.
// The familiar Map action opens the new mobile-first chart in the field.
const expeditionHud=dawnHud;
dawnHud=function(m){return expeditionHud(m).replace('onclick="mapUI()"','onclick="expeditionMap.open()"')};

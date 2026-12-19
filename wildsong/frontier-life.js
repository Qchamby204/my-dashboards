'use strict';
// Trail patrols, wayfarer lodges and region-specific field/cinematic detail.
// Existing posts, collision, world progression and saves retain their IDs.
const frontierLife=(()=>{
 const titles=['Blossom Wayhouse','Pearl Wayhouse','Ember Wayhouse','Canopy Wayhouse','Storm Wayhouse','Aurora Wayhouse','Moonveil Wayhouse','Sunspire Wayhouse'];
 const dispatches=[
  ['Plant survey','Sealed seed packet','Dry cloth','Water flask','Check the seal and keep the seed packet dry.','A botanical courier needs a dry specimen before leaving the harbour.'],
  ['Reef survey','Tide chart','Shell sample','Copper compass','The tide chart tells us when the reef is safe to cross.','A reef guide needs to check the timing of the next low tide.'],
  ['Forge survey','Water canteen','Heat gauge','Lantern oil','The gauge measures heat; leave the fuel behind.','A smith needs the right instrument to check the vents.'],
  ['Woodland survey','Weather vane','Canopy map','Spare rope','The canopy map shows the safe paths under the boughs.','A forest guide needs to chart an unfamiliar woodland.'],
  ['Storm survey','Insulated gloves','Glass lens','Lead weight','The insulated gloves protect the hands when checking wiring.','A repair crew is studying the next storm.'],
  ['Glacier survey','Signal mirror','Ice cleats','Warm tea','Ice cleats grip frozen stone; the mirror cannot.','A climber needs secure footing before crossing the glacier.'],
  ['Night survey','Lantern oil','Silk ribbon','Dried fruit','Lantern oil keeps the trail marker lit through the night.','A dusk guide is preparing to mark the trail after sundown.'],
  ['Dune survey','Spare rope','Sun compass','Cloth roll','A sun compass helps maintain a bearing across the dunes.','An explorer needs a way to stay oriented past the oasis.']
 ];
 const answers=[0,0,1,1,0,1,0,1];
 const colors=['#eaaeb2','#81dfdf','#f1ab75','#a7e1a5','#9cddff','#d9edff','#d1abf6','#ffd98b'];
 const title=(i=S.i)=>titles[i],data=(i=S.i)=>dispatches[i];
 const completed=(i=S.i)=>has('wayhouseDispatch-',i);
 const total=()=>titles.reduce((n,_,i)=>n+Number(completed(i)),0);
 const land=(x,y)=>['.',':','g','='].includes(terrain(x,y));
 const step=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y);
 function reachable(){
  const set=new Set(),q=[[south(),42]];set.add(42*W+south());
  for(let n=0;n<q.length;n++){const [x,y]=q[n];for(const [dx,dy] of dirs){
   const a=x+dx,b=y+dy,k=b*W+a;
   if(a<0||a>=W||b<30||b>=H||set.has(k)||!land(a,b))continue;
   q.push([a,b]);set.add(k)
  }}
  return set
 }
 function place(){
  if(!onMainland())return [];
  const access=reachable(),fixed=landmarks.slice(),watch=fixed.filter(p=>p.roadWatch),close=(x,y,r=2.8)=>fixed.some(p=>Math.hypot(p.x-x,p.y-y)<Math.max(r,(p.w||1)*.52+1));
  const safe=(x,y)=>!watch.some(p=>roadPatrol.sight(p,x,y));
  const roads=[],vacant=[];
  const hub=thingsMap.get('heal')||{x:south(),y:47};
  for(let y=32;y<H-3;y++)for(let x=3;x<W-3;x++){
   if(!access.has(y*W+x)||close(x,y)||!safe(x,y))continue;
   const tile=terrain(x,y);
   if(tile===':'&&dirs.filter(([dx,dy])=>terrain(x+dx,y+dy)===':').length>=1)roads.push({x,y});
   if(tile==='.'&&Math.hypot(x-hub.x,y-hub.y)<25&&dirs.some(([dx,dy])=>terrain(x+dx,y+dy)===':'||terrain(x+2*dx,y+2*dy)===':'&&land(x+dx,y+dy))&&
    dirs.filter(([dx,dy])=>land(x+dx,y+dy)).length>=3&&!trees.some(p=>p.obj!==8&&p.h>1.3&&Math.hypot(p.x-x,p.y-y)<2.1))vacant.push({x,y})
  }
  vacant.sort((a,b)=>Math.hypot(a.x-hub.x,a.y-hub.y)-Math.hypot(b.x-hub.x,b.y-hub.y));
  const q=vacant[0];
  if(q){const p={...q,id:'lodgeWayfarer',wayhouse:true,label:title(),obj:0,w:3.28,h:3.0,radius:0};landmarks.push(p);thingsMap.set(p.id,p);fixed.push(p)}
  // Each new trainer walks a short contiguous stretch of road. Both ends
  // are on the accessible bank, away from buildings and ranger refuges.
  const roadIndex=new Map(roads.map(p=>[p.y*W+p.x,p])),runs=[];
  for(const a of roads)for(const d of [0,3]){
   const [dx,dy]=dirs[d],b=roadIndex.get((a.y+dy)*W+a.x+dx),e=roadIndex.get((a.y+dy*2)*W+a.x+dx*2);
   if(!b||!e||!([a,b,e].every(p=>!q||Math.hypot(p.x-q.x,p.y-q.y)>5)))continue;
   const cells=[a,b,e],facing=d,reverse=(d+2)%4;
   // Never give a patrol a sightline through another quest or service.
   if(cells.some(p=>[facing,reverse].some(f=>fixed.some(l=>roadPatrol.sight({...p,roadWatch:true,facing:f,sightRange:3},l.x,l.y)))))continue;
   runs.push({cells,facing})
  }
  const chosen=[],anchors=[[south()-15,40],[south()+18,42],[islandPlans[S.i][2][0],islandPlans[S.i][2][1]],[islandPlans[S.i][3][0],islandPlans[S.i][3][1]]];
  for(let j=0;j<4;j++){
   const [ax,ay]=anchors[j],score=r=>Math.hypot(r.cells[1].x-ax,r.cells[1].y-ay);
   const picked=runs.filter(r=>chosen.every(k=>k.cells.every(a=>r.cells.every(b=>Math.hypot(a.x-b.x,a.y-b.y)>=7)))).sort((a,b)=>score(a)-score(b))[0];
   if(!picked)continue;
   const n=42+j,d=roadPatrol.data(n),idx=(S.steps+j)%3,cell=picked.cells[idx];
   const p={...cell,id:'coach'+n,trainer:n,obj:d.actor,label:d.title,roadWatch:true,roaming:true,patrolCells:picked.cells,patrolIndex:idx,patrolDir:idx===2?-1:1,patrolFacing:picked.facing,facing:idx===2?(picked.facing+2)%4:picked.facing,sightRange:3,w:1.75,h:1.76,who:true,radius:0};
   landmarks.push(p);thingsMap.set(p.id,p);chosen.push(picked)
  }
  return chosen
 }
 function advance(t){
  if(!onMainland()||mount()==='fly'||S.intro)return;
  for(const p of landmarks){
   if(!p.roaming||onArrival===p.id||Math.hypot(p.x-S.x,p.y-S.y)<6||Math.hypot(p.x-S.x,p.y-S.y)>24||(S.steps+p.trainer)%8!==0)continue;
   let next=p.patrolIndex+p.patrolDir;
   if(next<0||next>=p.patrolCells.length){p.patrolDir*=-1;next=p.patrolIndex+p.patrolDir}
   const cell=p.patrolCells[next];if(!cell||!land(cell.x,cell.y))continue;
   p.walkFrom=[p.x,p.y];p.walkStart=t;
   p.facing=p.patrolDir>0?p.patrolFacing:(p.patrolFacing+2)%4;
   p.x=cell.x;p.y=cell.y;p.patrolIndex=next
  }
 }
 function pose(p,t){
  if(!p.roaming||motionLow||quick||!p.walkFrom||Math.hypot(p.x-S.x,p.y-S.y)<5)return p;
  const f=lim((t-p.walkStart)/300,0,1);
  if(f>=1)return p;
  const k=f*f*(3-2*f);
  return {...p,x:p.walkFrom[0]+(p.x-p.walkFrom[0])*k,y:p.walkFrom[1]+(p.y-p.walkFrom[1])*k,pace:1,stride:f*Math.PI*2}
 }
 function entry(){
  return thingsMap?.has('lodgeWayfarer')?btn('Wayfarer lodge · '+(completed()?'Dispatch complete':'New dispatch'),"go('lodgeWayfarer')",'small sea'):''
 }
 function drawLodge(p,t,x,y,u){
  const im=islandDrawing('village-'+S.i,'premium');
  if(!im?.naturalWidth)return 0;
  const k=Math.min(p.w*u/im.naturalWidth,p.h*u/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
  c.save();
  c.drawImage(im,x-w/2,y-h,w,h);touchpoints.mark(p,x,y,w,h,im,false);
  // Brass wayhouse sign, warm windows and a flag identify the building.
  c.fillStyle='#1b3941';c.strokeStyle='#f3d39a';c.lineWidth=Math.max(1,u*.035);
  c.fillRect(x-u*.42,y-h*.61,u*.84,u*.34);c.strokeRect(x-u*.42,y-h*.61,u*.84,u*.34);
  c.fillStyle=colors[S.i];c.font='900 '+Math.max(9,u*.24)+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('◆',x,y-h*.61+u*.17);
  if(!motionLow&&!quick){c.globalAlpha=.6+.16*Math.sin(t*.004);c.fillStyle=colors[S.i];c.beginPath();c.ellipse(x-w*.3,y-h*.46,u*.12,u*.15,0,0,Math.PI*2);c.fill()}
  c.restore();return h
 }
 // Local ground-level motion. These particles are attached to actual terrain
 // rather than drifting across the screen/HUD; the game clock is untouched.
 function weather(t,X,Y,u,view){
  if(!onMainland()||motionLow||quick)return;
  const sky=skyHere(),i=S.i,anchorX=Math.floor(camX/5)*5,anchorY=Math.floor(camY/5)*5;
  c.save();c.lineCap='round';
  for(let j=0;j<24;j++){
   const a=anchorX+((j*7)%23)-9,b=anchorY+((j*11)%21)-8,tile=terrain(a,b);
   if(view&&!view.visible(b))continue;
   const scale=view?view.scale(b):u,px=X(a,b),py=Y(b);
   if(px<-scale||px>innerWidth+scale||py<0||py>innerHeight)continue;
   const f=(t*.00058+rd(a,b))%1,fade=Math.sin(f*Math.PI);
   if((sky==='rain'||i===1)&&tile==='~'){
    c.strokeStyle='#daf7ff';c.globalAlpha=.40*(1-f);c.lineWidth=Math.max(1,scale*.035);
    c.beginPath();c.ellipse(px,py,scale*(.08+.38*f),scale*(.03+.12*f),0,0,Math.PI*2);c.stroke()
   }else if(tile==='g'&&(i===0||i===3||i===4||i===7)){
    // Wind-swept seed, gold dust or drifting leaf, rooted in the meadow.
    c.globalAlpha=.45*fade;c.fillStyle=colors[i];c.beginPath();c.ellipse(px+(f-.5)*scale*.8,py-scale*(.18+fade*.38),scale*.08,scale*.035,f*5,0,Math.PI*2);c.fill()
   }else if(tile==='.'&&(i===2||i===5||i===6)){
    c.globalAlpha=.46*fade;c.fillStyle=colors[i];c.beginPath();c.ellipse(px+Math.sin(f*6+j)*scale*.16,py-scale*(.05+f*.72),scale*(i===5?.055:.035),scale*.048,0,0,Math.PI*2);c.fill()
   }
  }
  c.restore()
 }
 // Element-specific sparks on the actual target, not blanket flashes.
 // No waits or changes to damage calculation; replace any previous burst.
 function impact(own,m,damage,emphasis){
  if(!damage||motionLow||quick||typeof document==='undefined')return;
  const field=$('field'),target=$(own?'enemy':'friend');
  if(!field?.getBoundingClientRect||!target?.getBoundingClientRect)return;
  const r=field.getBoundingClientRect(),b=target.getBoundingClientRect();
  if(!r.width||!b.width)return;
  field.querySelector('.frontierImpact')?.remove();
  const el=document.createElement('div');el.className='frontierImpact element'+m.t;el.setAttribute('aria-hidden','true');
  el.style.cssText='left:'+(b.left-r.left+b.width*.50)+'px;top:'+(b.top-r.top+b.height*.56)+'px;--impact:'+accents[m.t]+';--extent:'+Math.min(150,Math.max(54,b.width*(emphasis?.68:.40)))+'px';
  const n=emphasis?12:7;
  el.innerHTML='<span></span>'+Array.from({length:n},(_,j)=>'<i style="--angle:'+j*360/n+'deg;--reach:'+(45+(j*29%55))+'%;--delay:'+(j%4*20)+'ms"></i>').join('');
  field.append(el);setTimeout(()=>el.remove(),580)
 }
 function evolutionFrame(far,near,sec,t,seed,final){
  if(sec<1.62||sec>3.05)return;
  const a=Math.max(0,Math.min(1,(sec-1.62)/.43)),f=Math.sin(Math.PI*Math.min(1,(sec-1.62)/1.43));
  const r=(final?260:196)*a,ink=accents[t],n=final?9:6;
  far.save();far.globalAlpha=.7*f;far.strokeStyle=ink;far.lineWidth=final?2.6:1.8;
  for(let j=0;j<n;j++){
   const angle=seed+j*Math.PI*2/n+(1-a)*.5;
   far.save();far.translate(0,301);far.rotate(angle);far.beginPath();
   if(t===1||t===4){far.moveTo(0,-r*.32);far.quadraticCurveTo(r*.24,-r*.77,0,-r);far.quadraticCurveTo(-r*.23,-r*.77,0,-r*.32)}
   else if(t===5||t===6||t===7){far.moveTo(0,-r*.35);far.lineTo(-r*.10,-r*.76);far.lineTo(0,-r);far.lineTo(r*.10,-r*.76);far.lineTo(0,-r*.35)}
   else {far.moveTo(-r*.15,-r*.6);far.quadraticCurveTo(0,-r*.98,r*.14,-r*.8);far.quadraticCurveTo(0,-r*.73,-r*.15,-r*.6)}
   far.stroke();far.restore()
  }
  far.restore();
  if(final&&sec>2.11){const s=Math.min(1,(sec-2.11)/.92);near.save();near.globalAlpha=.5*(1-s);near.strokeStyle=ink;near.lineWidth=4*(1-s)+.5;near.beginPath();near.ellipse(0,544,70+260*s,12+60*s,0,0,Math.PI*2);near.stroke();near.restore()}
 }
 return {place,advance,pose,entry,title,data,answers,colors,completed,total,drawLodge,weather,impact,evolutionFrame}
})();

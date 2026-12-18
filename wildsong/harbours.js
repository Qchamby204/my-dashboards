'use strict';
// Coordinates relative to the central mosaic. The player and air stop keep
// the original arrival tile. The coastline, approaches and residents vary.
// [rest, market, lodge, studio, friend, dock, first stop of resident]
const harbourPlans=[
 [['rest',-5,41],['shop',5,41],['lodge',9,41],['captain',-9,41],[2,40],[0,50],[-3,44]],
 [['atoll1',-4,43],['atoll2',3,40],['atoll0',8,42],['haven5',-9,40],[-2,40],[8,49],[5,44]],
 [['kiln2',7,40],['kiln5',-5,43],['millHouse',-9,40],['kiln1',3,40],[1,44],[-7,50],[-2,44]],
 [['fern1',-6,42],['fern2',6,41],['fern3',9,45],['fern4',-2,39],[3,44],[3,50],[6,43]],
 [['outposts5',4,40],['outposts1',-4,42],['regionart4',9,40],['windTower',-9,43],[-2,39],[-5,49],[3,45]],
 [['snowHouse',5,43],['outposts8',-5,41],['regionart5',8,39],['snowHouse',-9,44],[2,41],[9,50],[-6,44]],
 [['fern5',-4,41],['haven6',6,43],['fern6',-9,43],['regionart6',2,39],[-1,44],[-8,49],[3,42]],
 [['regionart7',6,42],['atoll3',-6,40],['regionart8',10,40],['regionart7',-10,42],[0,39],[1,51],[-4,43]]
];
function loadHarbourArt(){
 for(const [id,n] of [['snowHouse',8],['millHouse',7],['windTower',2],['hoist',6]])deferArt(townArt,id,'scenery/'+n+'.webp')
}
function buildHarbour(add,pave){
 if(!onMainland()||!S.i)return;
 const cx=south();
 for(const [n,id] of ['heal','shop','home','studio'].entries()){
  const p=thingsMap.get(id),{x,y}=p;
  Object.assign(p,{dressing:harbourPlans[S.i][n][0],w:id==='heal'?3.86:3.65,h:3.83});
  // Remove foreground decorations, retaining any solid obstacle.
  trees=trees.filter(t=>Math.abs(t.x-x)>1.88||Math.abs(t.y-y)>.95||terrain(t.x,t.y)==='X'&&Number.isInteger(t.x)&&Number.isInteger(t.y));
  for(let j=-1;j<=1;j++)pave(x+j,y+1,':')
 }
 if(!cinderCoast())return;
 for(const [id,x,y] of [['dockLift',cx-2,40],['copperLift',78,51]]){
  pave(x,y,':');pave(x,y+1,':');
  trees=trees.filter(t=>Math.abs(t.x-x)>1.26||Math.abs(t.y-y)>.95||terrain(t.x,t.y)==='X');
  add(id,x,y,'Kiln lift','hoist',2.48,2.9,{kilnLift:true});
  setCell(x,y,'X')
 }
}
// The same enamel signs identify services even when the building changes.
function harbourSign(p,x,y,u,t){
 const lift=p.kilnLift,heart=p.id==='heal',r=lim(u*.356,9,19);
 c.save();c.translate(x,y-u*.75);c.scale(r,r);
 const circle=(a,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,a,0,Math.PI*2);c.fill()};
 circle(1.13,'#482435');circle(1.01,'#ffd373');circle(.84,lift?'#7b3020':heart?'#b51d42':'#10487a');
 c.fillStyle=c.strokeStyle='#fff9df';c.lineJoin=c.lineCap='round';c.lineWidth=.125;
 if(lift){
  c.translate(0,.06*Math.sin(t*.004));c.beginPath();c.moveTo(0,-.5);c.lineTo(0,.5);c.moveTo(-.32,-.21);c.lineTo(0,-.54);c.lineTo(.32,-.21);c.moveTo(-.32,.21);c.lineTo(0,.54);c.lineTo(.32,.21);c.stroke()
 }else if(heart){
  c.beginPath();c.moveTo(0,.52);c.bezierCurveTo(-1.04,-.19,-.36,-.78,0,-.3);c.bezierCurveTo(.36,-.78,1.04,-.19,0,.52);c.fill()
 }else{
  c.beginPath();c.arc(0,-.18,.27,Math.PI,Math.PI*2);c.stroke();
  c.beginPath();c.roundRect(-.44,-.19,.88,.65,.09);c.fill()
 }
 c.restore()
}
function harbourPaving(z){
 if(!S.i)return;
 const tone=['','#139197','#b45832','#326b43','#9d5428','#6e9fb9','#583d84','#ac692b'][S.i];
 for(const id of ['heal','shop','dockLift','copperLift']){
  const p=thingsMap.get(id);if(!p)continue;
  z.save();z.translate((p.x+.5)*R,(p.y+.66)*R);
  const w=p.kilnLift?1.12:1.7;
  for(let j=0;j<4;j++){
   z.fillStyle=['#673c34','#e2ac62',tone,'#ffe0a8'][j];
   let a=w-j*.09;
   z.beginPath();z.roundRect(-a*R,(-1.41+j*.075)*R,2*a*R,(2.14-j*.16)*R,R*.21);z.fill()
  }
  for(let j=0;j<3;j++){
   z.fillStyle='#573535';z.fillRect(-.71*R,(.48+j*.24)*R,R*1.42,.28*R);
   z.fillStyle=j===1?tone:'#edb461';z.fillRect(-.69*R,(.48+j*.24)*R,1.38*R,R*.17)
  }
  z.restore()
 }
}
const kilnWeights=[1,2,3,5];
let liftDraft=null;
function liftWeight(mask){return kilnWeights.reduce((sum,w,i)=>sum+((mask>>i)&1)*w,0)}
function atHoist(id){
 const p=thingsMap?.get(id);
 return mode==='map'&&!busy&&cinderCoast()&&p?.kilnLift&&Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1
}
function openHoist(id){
 if(!atHoist(id))return;
 const out=id==='dockLift';
 liftDraft={id,save:S,mask:0,dest:out?'copperLift':'dockLift',label:out?'Copperbend':'the harbour'};
 modal('Kiln lift','<div class="liftShop">'+
  '<div class="kilnWindow" aria-hidden="true"><div class="kilnBeam" id="kilnBeam"><div class="coalTray"><img src="'+wildlingSrc(124)+'" alt=""></div><div class="ironTray"><i></i></div></div></div>'+
  '<div id="weigh"></div></div>',closeUI);
 setLift()
}
function setLift(i){
 const d=liftDraft;
 if(!d||S!==d.save||!atHoist(d.id)||!over.innerHTML.includes('id="weigh"'))return;
 if(Number.isInteger(i)&&kilnWeights[i]){d.mask^=1<<i;tone(220+kilnWeights[i]*48,.12)}
 const open=has('kilnBalanced'),total=liftWeight(d.mask),tilt=open?0:lim((total-6)*2.1,-12,12);
 $('kilnBeam').style.setProperty('--tilt',tilt+'deg');
 const ready=open||total===6;
 $('kilnBeam').style.setProperty('--load',String(open?1:total/6));
 $('weigh').innerHTML=(open?'<p>The counterweight is set. Coalpup has kept your seat warm.</p>':
  '<p>Coalpup climbed into the return car. Load exactly six bars on the other side to release the brake.</p>'+
  '<div class="ingots">'+kilnWeights.map((n,j)=>'<button aria-pressed="'+!!(d.mask>>j&1)+'" onclick="setLift('+j+')">'+n+'<small>'+(n===1?'bar':'bars')+'</small></button>').join('')+'</div>'+
  '<strong role="status">'+total+' / 6  ·  '+(total===6?'Balanced':total>6?'Too heavy. Tap a weight to unload.':'Add '+(6-total)+' more.')+'</strong>')+
  btn('Ride to '+d.label,'takeHoist()','primary wide',!ready);
 if(!open&&Number.isInteger(i))$('weigh').querySelectorAll?.('.ingots button')[i]?.focus?.({preventScroll:true})
}
function takeHoist(){
 const d=liftDraft;
 if(!d||S!==d.save||!atHoist(d.id)||!over.innerHTML.includes('id="weigh"')||(!has('kilnBalanced')&&liftWeight(d.mask)!==6))return;
 const p=thingsMap.get(d.dest);
 if(!p||!passable(p.x,p.y+1))return;
 liftDraft=null;flag('kilnBalanced');
 // Commit the landing before playing the ride, so backgrounding cannot
 // leave a player stranded between stations or trigger a second transfer.
 S.x=p.x;S.y=p.y+1;S.safe=Math.max(3,S.safe);S.ride='';save();showMap();
 song([330,494,659]);toast('Kiln lift · '+(p.id==='dockLift'?'Harbour':'Copperbend'));
 if(motionLow||quick)return;
 const el=document.createElement('div');el.className='liftTransit'+(p.id==='dockLift'?' reverse':'');
 el.innerHTML='<div><img alt="" src="'+wildlingSrc(lead().id)+'"><i></i></div>';
 screenEl.append(el);setTimeout(()=>el.remove(),1420)
}

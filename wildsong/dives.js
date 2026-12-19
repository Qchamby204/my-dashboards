'use strict';
// Positions are in the painted valley's own coordinates. Air is charged by distance, never elapsed reading time.
const reefSites=[
 [756,468,'Sun dial','camp'],[282,534,'Glassfin','sub'],[169,782,'Archive','archive'],[1310,196,'Orrery','orrery'],[823,147,'Star gate','gate'],
 [942,753,'Jet stream','race'],[467,271,'Turtle shelf','wild',115],[1050,294,'Sail pass','wild',117],[1325,661,'Tea garden','wild',119],[507,841,'Amber trench','wild',121],
 [221,193,'West star','star',0],[1136,875,'South star','star',1],[1410,407,'East star','star',2]
];
const airVents=[[550,475],[1074,543],[410,663],[1020,184],[662,861],[1272,822],[288,328]];
const raceRings=[[710,757],[465,713],[393,417],[626,279],[857,353],[1110,492],[949,758]];
const seaPearls=[[620,480],[354,483],[212,636],[274,852],[416,783],[515,631],[613,702],[697,619],[853,722],[993,825],[1114,641],[1252,543],[1172,436],[1003,463],[965,228],[1180,214],[1360,320],[742,277],[581,196],[359,270],[388,358],[1140,760],[946,566],[836,574]];
const starCount=()=>[0,1,2].filter(n=>reefState().stars&(1<<n)).length;
const diveMax=()=>reefState().tank?2850:1900;
const diveGoal=()=>{
 const s=reefState();
 if(s.dive?.race)return 5;
 if(!s.lit)return 6;
 if(!s.sub)return 1;
 if(!s.archive)return 2;
 if(!s.choice)return 3;
 if(!s.ending)return 0;
 if(s.ending&&S.crests>=2&&!bookOwn(123)&&starCount()===3)return 4;
 if(s.sight)for(let j=0;j<3;j++)if(!(s.stars&(1<<j)))return 10+j;
 return 0
};
// Stop at the foot of a landmark, leaving the sprite and its entrance visible.
function swimApproach(j){
 const [x,y]=reefSites[j];return [x,y+(j===0||j===5||j>=10?0:56)]
}
const seenStar=k=>k<10||!!(reefState().stars&(1<<(k-10)))||reefState().sight;
const deepId=k=>reefSites[k][4]+(S.crests>=2&&reefState().grownReef?1:0);
function diveDesk(){
 const s=reefState();
 if(!s.permit)return msg('The Glassfin club','A licence lets you explore the sunken city. Pass Tavi’s rescue drill at the dive club first.',()=>go('divers'),'Meet Tavi');
 modal('Glassfin dock','<div class="stack"><div class="waterBanner"><img src="coral/p5.webp" alt=""><b>Sunken city</b></div><p>Tap a spot to swim or drag to steer. Follow the gold marker. Bubbles refill your air. Swimming uses air, standing still is free.</p>'+
 (s.lit?'':'<small>The reef is open. Restore the lighthouse prism to enter the submerged ruins.</small>')+
 btn(s.dive?.active?'Resume dive':'Dive • '+(s.tank?'150':'100')+' air',s.dive?.active?'openDive()':'launchDive()','primary')+
 (S.crests>=2?btn(s.grownReef?'Seek younger wildlings':'Seek evolved wildlings','switchReef()','sea'):'')+
 btn('Pearl stall • '+(s.pearls||0),'reefStore()','small')+btn('Dive journal','keyBook()','small')+'</div>')
}
function switchReef(){const s=reefState();s.grownReef=!s.grownReef;save();diveDesk()}
function launchDive(){
 if(!keyCoast()||!reefState().permit)return;
 const s=reefState();
 if(!s.dive?.active)s.dive={active:true,x:756,y:468,air:diveMax(),taken:0,race:null,mode:s.skiff?'sub':'swim'};
 save();openDive()
}
function surfaceKey(text=''){
 const s=reefState();if(s.dive){s.dive.active=false;s.dive.race=null}
 save();closeUI();showMap();if(text)toast(text)
}
function returnKeyBook(){surfaceKey();keyBook()}
function divePause(){
 const s=reefState();
 modal('Return to shore?','<div class="stack"><p>Your chart, finds and progress are saved. Surfacing ends this dive and any race in progress.</p>'+
 btn('Keep diving','openDive()','primary')+btn('Surface and open journal','returnKeyBook()','sea')+btn('Return to shore','surfaceKey()','small')+'</div>',openDive)
}
function reefChart(){
 const s=reefState(),d=s.dive,t=d.dest??diveGoal();
 if(d.race)return raceMenu();
 const nodes=reefSites.map(([x,y,label,kind,code],j)=>!seenStar(j)?'':'<button aria-label="'+label+'" class="'+(j===t?'selected':'')+'" style="left:'+x/15.36+'%;top:'+y/10.24+'%" onclick="reefAim('+j+')">'+(kind==='wild'?img(deepId(j)):ico(['heart','wind','book','sun','moon','run'][j]||'star'))+'</button>').join('');
 const points=reefSites.map((p,j)=>!seenStar(j)?'':'<button class="'+(t===j?'aimed':'')+'" onclick="reefAim('+j+')">'+(j>=6&&j<10?img(deepId(j)):ico(j===diveGoal()?'star':'pin'))+p[2]+'</button>').join('');
 modal('Reef chart','<div class="stack"><div class="seaChartMap">'+nodes+'<i style="left:'+d.x/15.36+'%;top:'+d.y/10.24+'%"></i></div><small>White marks your position. Choose a destination to swim there. Surface at any time without losing your finds.</small><div class="seaPlaces">'+points+'</div><div class="line"><b>'+starCount()+'/3 stars</b><span>'+(s.pearls||0)+' pearls</span></div>'+btn('Back to the water','openDive()','sea')+'</div>',openDive)
}
function reefAim(j){
 const d=reefState().dive;if(!d?.active||!reefSites[j]||!seenStar(j))return;
 d.dest=j;save();openDive(true)
}
const seaImageCache={};
function seaImage(src){return seaImageCache[src]??=artLoad(src)}
let swimScreen;
function diveKeyPress(e){
 if(!swimScreen||swimScreen.canvas!==$('depthView'))return false;
 const k=e.key.toLowerCase();
 if(['arrowleft','arrowup','arrowright','arrowdown','a','w','s','d'].includes(k)){
  keys.add(k);swimScreen.goal=swimScreen.pan=null;e.preventDefault();return true
 }
 if(e.target.matches('button')&&(k===' '||k==='enter'))return false;
 if(!['m','e',' ','enter','escape'].includes(k))return false;
 e.preventDefault();if(!e.repeat){if(k==='m')reefChart();else if(k==='escape')divePause();else diveUse()}
 return true
}
// Snapshot the chosen water on press. A drag beginning on the far side
// of the screen should never spend air swimming the wrong way first.
function bindSwimInput(view,d,sail){
 view.addEventListener('pointerdown',e=>{
  if(sail.pan||!sail.scale||e.button!==0)return;
  const x=(e.clientX-sail.left)/sail.scale,y=(e.clientY-sail.top)/sail.scale;
  view.setPointerCapture(e.pointerId);
  // The camp has no painted marker. Collected stars also leave bare water.
  const site=d.race?-1:reefSites.findIndex(([u,v,,kind,index],j)=>{
   if(!j)return false;
   if(kind==='star')return !(reefState().stars&(1<<index))&&Math.hypot(u-x,v-y)<29;
   return Math.hypot(u-x,v-y-12)<53
  });
  sail.pan={id:e.pointerId,x:e.clientX,y:e.clientY,site,goal:site<0?[lim(x,52,1484),lim(y,78,949)]:swimApproach(site)};
  sail.goal=null;keys.clear()
 });
 function steer(e){
  const p=sail.pan;if(p?.id!==e.pointerId)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y,r=Math.hypot(dx,dy);
  if(!p.drag&&r<11)return;
  p.drag=true;p.dx=dx;p.dy=dy;
  // Keep the centre within easy reach after a long swipe.
  if(r>36){p.x+=dx*(1-36/r);p.y+=dy*(1-36/r)}
 }
 view.addEventListener('pointermove',steer);
 view.addEventListener('pointerup',e=>{
  const p=sail.pan;if(p?.id!==e.pointerId)return;
  steer(e);sail.pan=null;
  if(!p.drag){
   sail.goal=p.goal;
   if(p.site>=0)d.dest=p.site
  }
 });
 const cancel=e=>{if(sail.pan?.id===e.pointerId)sail.pan=null};
 for(const type of ['pointercancel','lostpointercapture'])view.addEventListener(type,cancel)
}
function openDive(auto=false){
 const s=reefState(),d=s.dive;
 if(!keyCoast()||!d?.active||B)return;
 stopStick();path=[];targetTile=null;onArrival=null;keys.clear();focusOverlay(true);esc=divePause;
 over.innerHTML='<section class="deepScreen fill" role="dialog" aria-label="Sunken city"><canvas class="fill" id="depthView" aria-label="Underwater reef. Tap to swim or use arrow keys."></canvas><div class="reefTop"><button class="airBox" onclick="reefChart()"><span><b id="depthName">Sunken city</b><small id="airText">Air</small></span><i><em id="airLevel"></em></i></button><button class="reefRound" aria-label="Open reef chart" onclick="reefChart()">'+ico('map')+'</button><button class="reefRound" aria-label="Surface" onclick="divePause()">'+ico('close')+'</button></div><div id="swimNotice" role="status"></div><div class="reefFoot"><button class="reefRound" aria-label="Dive equipment" onclick="diveGear()">'+ico('tune')+'</button><button id="reefAction" onclick="diveUse()">Swim</button><button class="reefRound" id="dashFin" aria-label="Dash forward" onclick="dashDive()">'+ico('wind')+'</button></div></section>';
 const view=$('depthView'),sail=swimScreen={canvas:view,goal:auto===true?swimApproach(d.dest):null,face:-1,near:-1,pan:null,boost:0,trail:[],angle:0,stamp:0};
 if(typeof requestAnimationFrame!=='function'||!view.addEventListener)return;
 const z=view.getContext('2d');let last=performance.now(),held=0;
 bindSwimInput(view,d,sail);
 function frame(now){
  if(view!==$('depthView')||swimScreen!==sail||!d.active)return;
  const dt=Math.min(.06,Math.max(0,(now-last)/1000));last=now;
  if(!document.hidden&&diveAdvance(d,sail,dt)===false)return;
  if(view!==$('depthView'))return;
  held+=dt;if(held>1.4){save();held=0}
  paintValley(z,view,d,sail,motionLow?0:now);diveDisplay(d,sail);requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
 if(!s.firstWater){s.firstWater=1;diveNotice('Tap to swim • Drag to steer • Bubbles refill air',4200)}
}
function diveGear(){
 const s=reefState(),d=s.dive;if(d.race)return raceMenu();
 modal('Dive equipment','<div class="stack"><p>Swim with Tidalis. Tap the wind button for a burst of speed towards your target. The current carries you through the blue ribbons.</p><small>'+ (s.tank?'Brass cylinder • More air':'Basic cylinder')+' • '+(s.fins?'Silver fins':'Standard fins')+'</small>'+
 (s.skiff?btn(d.mode==='sub'?'Ride Tidalis':'Pilot the Glassfin','diveRide()','primary'):'<small>Find Sol’s sub to unlock a second ride.</small>')+
 (s.nest?btn(d.mode==='turtle'?'Ride Tidalis':'Ride Atollion • Save 25% air','diveRide(true)','sea'):'')+
 btn('Reef chart','reefChart()','small')+btn('Back to the water','openDive()','small')+'</div>',openDive)
}
function diveRide(turtle=false){
 const d=reefState().dive,k=turtle?'turtle':'sub';d.mode=d.mode===k?'swim':k;save();openDive()
}
function diveNotice(str,ms=2400){
 const p=$('swimNotice');if(!p)return;
 p.textContent=str;p.className='visible';
 const s=swimScreen,id=++s.stamp;setTimeout(()=>{if(s===swimScreen&&id===s.stamp)p.className=''},ms)
}
function dashDive(){
 const z=swimScreen;if(!z||z.boost>0)return;
 z.boost=3.2;tone(440,.28,.03,'sine');
 if(!z.goal&&!z.pan&&!keys.size){
  const d=reefState().dive;z.goal=[d.x+Math.cos(z.angle)*166,d.y+Math.sin(z.angle)*166]
 }
}
const seaDistance=(d,p)=>Math.hypot(d.x-p[0],d.y-p[1]);
const diveTarget=d=>d.race?raceRings[d.race.at]:reefSites[d.dest??diveGoal()];
function diveAdvance(d,z,dt){
 const s=reefState(),p=z.pan;
 if(d.race)d.race.time+=dt;
 let ix=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),iy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 let dist=Infinity;
 if(p?.drag){ix=p.dx;iy=p.dy;if(Math.hypot(ix,iy)<8)ix=iy=0}
 else if(z.goal){ix=lim(z.goal[0],52,1484)-d.x;iy=lim(z.goal[1],78,949)-d.y;dist=Math.hypot(ix,iy);if(dist<.001){ix=iy=0;z.goal=null}}
 const norm=Math.hypot(ix,iy),boost=z.boost>2.42;z.boost=Math.max(0,z.boost-dt);z.moving=!!norm;
 if(norm){
  const stream=nearStream(d);
  const pressure=p?.drag?lim(norm/32,.36,1):1;
  const velocity=175*pressure*(d.mode==='sub'?1.32:d.mode==='turtle'?.94:1)*(s.fins?1.25:1)*(boost?1.94:1)*(stream?1.42:1);
  const v=Math.min(dist,dt*velocity),oldX=d.x,oldY=d.y;
  d.x=lim(oldX+ix/norm*v,52,1484);d.y=lim(oldY+iy/norm*v,78,949);
  if(v===dist)z.goal=null;
  z.angle=Math.atan2(iy,ix);if(Math.abs(ix/norm)>.1)z.face=Math.sign(ix);
  const delta=Math.hypot(d.x-oldX,d.y-oldY);
  if(!d.race)d.air-=delta*(d.mode==='turtle'?.75:1)*(stream?.58:1);
  if(!motionLow&&(!z.trail.length||seaDistance(d,z.trail.at(-1))>8)){z.trail.push([d.x,d.y]);if(z.trail.length>13)z.trail.shift()}
 }else if(z.trail.length)z.trail.shift();
 if(d.race){
  if(seaDistance(d,raceRings[d.race.at])<54){
   z.goal=null;tone(330+d.race.at*69,.19,.045,'triangle');d.race.at++;
   if(d.race.at===raceRings.length){raceFinish();return false}
  }
  return
 }
 if(airVents.some(v=>seaDistance(d,v)<44)||seaDistance(d,reefSites[0])<56){
  if(d.air<diveMax()*.83)diveNotice('Fresh air • Cylinder refilled');
  d.air=diveMax()
 }
 if(d.air<=0){surfaceKey('Air low • Back on shore with all your finds');return false}
 for(let j=0;j<seaPearls.length;j++)if(!(d.taken&(1<<j))&&seaDistance(d,seaPearls[j])<35){
  d.taken|=1<<j;s.pearls=(s.pearls||0)+1;tone(784,.19,.048,'sine');diveNotice('Pearl found • '+s.pearls+' in your pouch',1200);save()
 }
 let n=-1,range=82;
 for(let j=0;j<reefSites.length;j++){
  const r=seaDistance(d,reefSites[j]);if(r<range){n=j;range=r}
 }
 z.near=n;
 if(n===d.dest&&(range<22||!z.goal))delete d.dest
}
function nearStream(d){
 return (Math.abs(d.y-470-52*Math.sin(d.x/103))<31&&d.x>305&&d.x<1280)||(Math.abs(d.x-765-68*Math.cos(d.y/96))<26&&d.y>208&&d.y<835)
}
function diveDisplay(d,z){
 const race=d.race,j=z.near,here=j>=0?reefSites[j]:null,focus=diveTarget(d),dist=seaDistance(d,focus);
 const title=race?'Jet stream • '+race.time.toFixed(1)+' s':here?.[2]||'Sunken city';
 if($('depthName').textContent!==title)$('depthName').textContent=title;
 const airText=race?(race.at+1)+' / 7':'Air '+Math.max(1,Math.ceil(d.air/19));
 if($('airText').textContent!==airText)$('airText').textContent=airText;
 $('airLevel').style.width=100*(race?(race.at+1)/7:d.air/diveMax())+'%';
 $('airLevel').style.background=d.air<460&&!race?'#ff9d77':'';
 const act=$('reefAction'),atCamp=j===0&&focus!==reefSites[0];
 const label=race?'Ring '+(race.at+1)+' / 7':atCamp?'Swim • '+focus[2]:here?(j===0?'Rest & chart':j>=6&&j<=9?'Meet '+names[deepId(j)]:j===5?'Start race':here[2]):'Swim • '+focus[2];
 if(act.textContent!==label){act.textContent=label;act.setAttribute('aria-label',race?'Race menu':label)}
 act.classList.toggle('closeBy',!!here&&!race);
 $('dashFin').disabled=z.boost>0;

}
function diveUse(){
 const d=reefState().dive,z=swimScreen;if(!d?.active||!z)return;
 if(d.race)return raceMenu();
 if(z.near===0&&diveTarget(d)!==reefSites[0]){healAll();z.goal=swimApproach(d.dest??diveGoal());diveNotice('Team rested • Following the gold marker');return}
 if(z.near<0){z.goal=swimApproach(d.dest??diveGoal());return}
 visitDiveSite(z.near)
}


// The painting stays in world space. Only the steering guide and the bearing use screen pixels.
function paintValley(z,view,d,sail,now){
 const w=view.clientWidth,h=view.clientHeight,px=Math.min(2,devicePixelRatio||1);
 if(!w||!h)return;
 if(view.width!==Math.round(w*px)||view.height!==Math.round(h*px)){view.width=Math.round(w*px);view.height=Math.round(h*px)}
 const s=reefState(),t=now/1000,sc=sail.scale=Math.max(w/1536,h/1024,Math.min(1.6,Math.max(w/1120,h/855)));
 const left=sail.left=lim(w*.5-d.x*sc,w-1536*sc,0);
 const lip=Math.max(0,139-75*sc),top=sail.top=lim(h*.5-d.y*sc,h-1024*sc-lip,lip);
 const goal=diveTarget(d),gold='#ffe28a',mint='#7effee',ink='#062342',target=d.dest??diveGoal();
 const visible=(x,y,r=115)=>x*sc+left>-r&&y*sc+top>-r&&x*sc+left<w+r&&y*sc+top<h+r;
 const oval=(x,y,a,b,c,line=0)=>{
  z.beginPath();z.ellipse(x,y,a,b,0,0,Math.PI*2);
  if(line){z.lineWidth=line;z.strokeStyle=c;z.stroke()}else{z.fillStyle=c;z.fill()}
 };
 function gem(x,y,r,c){
  z.beginPath();z.moveTo(x,y-r);z.lineTo(x+r*.24,y-r*.23);z.lineTo(x+r*.75,y);z.lineTo(x+r*.24,y+r*.23);z.lineTo(x,y+r);z.lineTo(x-r*.24,y+r*.23);z.lineTo(x-r*.75,y);z.lineTo(x-r*.24,y-r*.23);z.closePath();z.fillStyle=c;z.fill()
 }
 function stamp(src,x,y,r,dir=1,cut=1,angle=0){
  const a=seaImage(src);if(!a.naturalWidth)return;
  const iw=a.naturalWidth,ih=a.naturalHeight*cut,f=r/Math.max(iw,ih);
  z.save();z.translate(x,y);z.rotate(angle);z.scale(dir,1);z.drawImage(a,0,0,iw,ih,-iw*f/2,-ih*f/2,iw*f,ih*f);z.restore()
 }
 function badge(x,y,text,c=gold){
  z.save();z.translate(x,y);z.scale(1/sc,1/sc);z.font='bold 13px system-ui';z.textAlign='center';z.textBaseline='middle';
  const m=z.measureText(text).width/2+10;
  if(x*sc+left<m+3||x*sc+left>w-m-3||y*sc+top<86||y*sc+top>h-80){z.restore();return}
  z.beginPath();z.roundRect(-m,-12,m*2,24,11);z.fillStyle='#042041ed';z.fill();z.strokeStyle=c;z.lineWidth=1.4;z.stroke();z.fillStyle=c;z.fillText(text,0,0);z.restore()
 }
 z.setTransform(px*sc,0,0,px*sc,px*left,px*top);
 const art=seaImage('coral/valley.webp');
 z.fillStyle='#052849';z.fillRect(0,-260,1536,1544);
 if(art.naturalWidth){
  z.drawImage(art,0,0,1536,1024);
  if(top>0||top+1024*sc<h){
   z.save();z.scale(1,-1);z.globalAlpha=.6;z.drawImage(art,0,0,1536,1024);z.drawImage(art,0,-2048,1536,1024);z.restore()
  }
 }
 const shade=z.createLinearGradient(0,0,0,1024);
 shade.addColorStop(0,'#0637693a');shade.addColorStop(.48,'#003e7028');shade.addColorStop(1,'#000b48a8');
 z.fillStyle=art.naturalWidth?shade:'#00587c';z.fillRect(0,0,1536,1024);
 for(let i=0;i<13;i++){
  const x=i*166-85+28*Math.sin(t*.29+i);
  z.fillStyle=i%2?'#d4fcff12':'#ffffeb19';z.beginPath();z.moveTo(x,0);z.lineTo(x+23+i%4*12,0);z.lineTo(x-363,1024);z.lineTo(x-467-i%4*16,1024);z.fill()
 }
 z.save();z.lineCap='round';
 for(const horizontal of [false,true]){
  const a=horizontal?306:208,b=horizontal?1280:835;
  z.beginPath();
  for(let u=a;u<b;u+=5)horizontal?z.lineTo(u,470+52*Math.sin(u/103)):z.lineTo(765+68*Math.cos(u/96),u);
  for(const [line,c] of [[43,'#08baf32c'],[30,'#61fcff2a'],[3,'#e2ffffcc']]){
   if(line===3){z.setLineDash([3,17,35,24]);z.lineDashOffset=-t*65}
   z.strokeStyle=c;z.lineWidth=line;z.stroke()
  }
  z.setLineDash([])
 }
 z.restore();
 for(const [x,y] of airVents)if(visible(x,y)){
  oval(x,y+8,24,10,'#005482ad');oval(x,y+6,20,7,'#b0fffa',2);
  for(let k=0;k<13;k++){
   const r=(k*.39+t*.53)%1,u=x+Math.sin(k*28+t*1.7)*16,v=y-r*77,m=3+k%5;
   oval(u,v,m,m,'#87fcff7b');oval(u,v,m,m,'#efffffdb',1.4);oval(u-2,v-2,1.4,1.4,'white')
  }
  badge(x,y-10,'O₂',mint)
 }
 if(!d.race)seaPearls.forEach(([x,y],j)=>{
  if((d.taken&(1<<j))||!visible(x,y))return;
  const v=y+4*Math.cos(j+t*2.8);
  oval(x,y+7,9,4,'#00485d91');oval(x,v,10,10,'#b14d7395');oval(x,v-1,8,8,'#fff3c8');oval(x,v-2,6,6,'#ffc6df');oval(x-2,v-4,4,4,'white');gem(x+7,v-7,5+Math.sin(t*3+j)*3,'#fffdc0')
 });
 function halo(x,y,r,c){
  oval(x,y,r,r,ink+'88',8);oval(x,y,r,r,c,4);oval(x,y,r-7,r-7,'#ffffffd6',1.3);
  for(let j=0;j<4;j++){const a=t*.64+j*Math.PI*.5;gem(x+r*Math.cos(a),y+r*Math.sin(a),9,c)}
 }
 if(d.race){
  raceRings.forEach(([x,y],k)=>{
   if(k<d.race.at||!visible(x,y))return;
   const current=k===d.race.at;
   halo(x,y,current?44:31,current?gold:mint);badge(x,y-49,String(k+1),current?gold:mint)
  })
 }else reefSites.forEach(([x,y,name,type,idx],j)=>{
  if(!visible(x,y)||j===0)return;
  const bob=4*Math.sin(t*2+j),near=seaDistance(d,[x,y])<95;
  if(type==='star'){
   if(s.stars&(1<<idx))return;
   oval(x,y,22,22,'#fdc34e62');gem(x,y,20+bob,gold);gem(x,y,12,'white');
   if(!s.sight&&!near)return
  }else{
   oval(x,y+15,j===5?30:47,14,'#0022536e');
   if(j===1)stamp(keyArt(5),x,y-26+bob,s.sub?90:128);
   if(j===2||j===4){
    stamp(keyArt(6),x,y-24,138);
    if(j===4&&s.ending&&starCount()===3&&!bookOwn(123))stamp(wildlingSrc(123),x,y-15+bob,105);
    else gem(x,y-22,16+bob,j===4?'#e2c5ff':mint)
   }
   if(j===3){
    oval(x,y-18,55,55,'#151a5dcb');halo(x,y-18,52,gold);
    for(let k=0;k<3;k++){
     z.save();z.translate(x,y-18);z.rotate(k*1.1+t*.2);oval(0,0,46,17,k===0?mint:gold,2);oval(46,0,6,6,k===1?'#ff817e':gold);z.restore()
    }
    gem(x,y-18,23+bob,'#ffffde')
   }
   if(j===5)halo(x,y-11,33,mint);
   if(type==='wild')stamp(wildlingSrc(deepId(j)),x+Math.cos(j+t)*6,y-17+bob,89,1,1,.057*Math.cos(t*2+j))
  }
  if(!near&&!d.race)badge(x,y+38,name,j===target?gold:'#faffff')
 });
 const u=d.x,v=d.y+3*Math.cos(t*2.5);
 if(sail.goal&&seaDistance(d,sail.goal)>35){
  const [x,y]=sail.goal;z.save();z.setLineDash([3,9]);z.lineDashOffset=-t*36;z.lineWidth=3;z.strokeStyle='#fffbbe';z.beginPath();z.moveTo(d.x,d.y);z.lineTo(x,y);z.stroke();z.restore();oval(x,y,14,14,gold,3)
 }
 sail.trail.forEach(([x,y],i)=>{
  oval(x+Math.sin(i+t*3)*7,y-9,2+i*.45,2+i*.45,'#edffffce',1.4);
  if(s.ribbon)gem(x-3,y+11,7,'white')
 });
 oval(u,v+27,38,12,'#03234679');oval(u,v+26,41,14,'#fff1ae',2);
 const tilt=sail.moving&&now?Math.sin(sail.angle)*.22*sail.face:0;
 if(d.mode==='sub')stamp(keyArt(5),u,v-8,113,sail.face,.68,tilt);
 else if(d.mode==='turtle'){
  stamp(wildlingSrc(116),u,v-5,112,-sail.face,1,tilt);
  stamp('walk/1.webp',u,v-36,42)
 }else stamp('first/swim-1.webp',u,v-8,83,-sail.face,1,tilt);
 for(let j=0;j<70;j++){
  const x=rd(j,8)*1536+Math.sin(t*.7+j)*18,y=(rd(j,94)*1024+1024-t*(6+j%13)%1024)%1024;
  if(visible(x,y,5))oval(x,y,j%3+1,j%3+1,'#defffeba')
 }
 z.setTransform(px,0,0,px,0,0);
 const edge=z.createLinearGradient(0,0,0,h);
 edge.addColorStop(0,'#001437b0');edge.addColorStop(.24,'#02357800');edge.addColorStop(.71,'#02357800');edge.addColorStop(1,'#001137bd');z.fillStyle=edge;z.fillRect(0,0,w,h);
 const gx=goal[0]*sc+left,gy=goal[1]*sc+top,angle=Math.atan2(goal[1]-d.y,goal[0]-d.x);
 if(seaDistance(d,goal)>85&&(gx<30||gx>w-30||gy<95||gy>h-100||!d.race)){
  const x=lim(gx,30,w-30),y=lim(gy-74*sc,Math.min(115,h*.31),h-114);
  z.save();z.translate(x,y);z.rotate(gx===x&&gy-74*sc===y?Math.PI/2:angle);z.beginPath();z.moveTo(16,0);z.lineTo(-9,11);z.lineTo(-4,0);z.lineTo(-9,-11);z.closePath();z.lineJoin='round';z.strokeStyle=ink;z.lineWidth=5;z.stroke();z.fillStyle=gold;z.fill();z.restore()
 }
 const p=sail.pan;if(p?.drag){const k=Math.min(1,36/Math.hypot(p.dx,p.dy));oval(p.x,p.y,44,44,'#06234265');oval(p.x,p.y,44,44,'#d6fffd98',2);oval(p.x+k*p.dx,p.y+k*p.dy,17,17,'#f9f4d8ed')}
}


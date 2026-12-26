'use strict';
// The festival follows the local tide clock. No dependency on real time or a network.
const bellCoast=()=>onMainland()&&!farSkin&&S.i===0;
const portState=()=>S.haven??={};
const portPic=(n,t='p')=>'haven/'+t+n+'.webp';
const roomPic=n=>portPic(n,'r');
const tideHours=['Morning','High sun','Sunshower','Dusk','Starlight'];
const portTime=()=>Math.floor((S.steps+(S.haven?.offset||0))/165)%5;
const festivalNight=()=>portTime()>=3;
const havens=[
 ['stage','Lantern stage',1,50,52,5.9,5.2,0],
 ['belfry','Belfry',0,49,40,5.2,6.7,0],
 ['cider','Cider farm',2,78,80,6.2,5.6,3],
 ['anglers','Fishing pier',5,19,51,4.3,4.2,0],
 ['lark','Ghost ship',4,9,55,7.7,7.6,0],
 ['dig','Amber ruins',7,112,10,5.6,5,5],
 ['games','Prize cart',6,44,52,3.5,3.45,0],
 ['duets','Doubles court',8,56,52,3.45,3.65,0],
 ['press','Apple press',3,85,80,3.5,3.6,3]
];
const portSite=id=>havens.find(r=>r[0]===id);
castNames.push('Nix','Bea','Baker Kip','Tolliver','Captain Rusk','Ivo','Lumi','Sal','Pax');
function loadHaven(){
 for(let i=0;i<9;i++){
  deferArt(townArt,'haven'+i,portPic(i));
  deferArt(folk,i+48,portPic(i,'c'))
 }
}
function buildHaven({plaza,routeLine,decor,add}){
 // Curve the seawall around the concert square, with two sheltered piers.
 const clear=(x,y,w,h)=>{
  trees=trees.filter(t=>Math.abs(t.x-x)>w||Math.abs(t.y-y)>h);
  for(let a=x-w;a<=x+w;a++)for(let b=y-h;b<=y+h;b++){
   if(landmarks.some(p=>Math.abs(p.x-a)<=p.radius&&p.y===b))continue;
   if(terrain(a,b)==='X'||terrain(a,b)==='g')setCell(a,b,'.')
  }
 };
 clear(50,52,9,7);clear(49,42,5,4);clear(18,52,5,5);clear(9,55,4,4);
 for(const [x,y,w,h] of [[50,52,10,8],[19,51,6,6],[9,55,5,4],[79,81,12,10],[112,11,5,4]]){
  for(let a=x-w;a<=x+w;a++)for(let b=y-h;b<=y+h;b++)if(((a-x)/w)**2+((b-y)/h)**2<1+.1*rd(a,b)&&terrain(a,b)==='~')setCell(a,b,'.')
 }
 // Preserve all existing town doorways and the north-bank story gate.
 for(const [x,y,w,h] of [[50,53,8,3],[49,41,4,2],[19,52,3,2],[9,56,2,1],[79,81,10,4],[112,11,4,2]])plaza(x,y,w,h,1);
 const paths=[[[43,42],[50,42],[50,48],[52,48],[52,54]],[[44,54],[61,54]],[[57,55],[57,57]],[[23,42],[19,42],[19,53],[13,53],[13,56],[9,56]],[[78,76],[78,82],[85,82]],[[112,12],[112,11]]];
 for(const vertices of paths)routeLine(vertices);
 // A sandbar and a plank walk surround the stranded hull. The pier ends over water.
 for(let x=4;x<=13;x++)for(let y=50;y<=59;y++){
  if(x>=12&&y<=53)continue;
  if(y===55&&x>=7&&x<=11||y===56&&x>=7||x===13&&y>=53&&y<=55)setCell(x,y,'=');
  else setCell(x,y,'~')
 }
 trees=trees.filter(p=>!(p.x<=13&&p.y>=50&&p.y<=59)&&!(p.x>=15&&p.x<=23&&p.y>=51&&p.y<=56));
 for(let x=15;x<=23;x++)for(let y=51;y<=56;y++){
  if(y>53||y===52&&[15,23].includes(x))setCell(x,y,'~');
  else setCell(x,y,'=')
 }
 for(let x=42;x<=58;x++)for(let y=44;y<=56;y++){
  if(y>=51&&y<=55&&x>=43&&x<=57||x>=49&&x<=51&&y<=50)setCell(x,y,':')
 }
 const bakery=thingsMap.get('studio');bakery.label='Kip’s bakery';
 for(const [id,label,n,x,y,w,h,j] of havens){
  add(id,x,y,label,'haven'+n,w,h,{ward:j,radius:1});
  for(const side of [-1,1])decor(x+side*(w*.42+.27),y+.17,'flowers',1.65,1)
 }
 for(const [x,y] of [[44,55],[56,55],[46,51],[54,51],[15,53],[22,51],[75,81],[82,81],[47,41],[51,41]])decor(x,y,'lamp',1.15,2.55);
 for(const [x,y] of [[43,47],[57,47],[42,55],[58,55],[45,47],[55,47],[47,45],[53,45],[16,50],[22,50],[71,80],[89,80]])decor(x,y,'biomes0',3.25,3.8);
 for(const [x,y] of [[46,46],[54,46],[47,48],[53,48],[47,55.6],[53,55.6]])decor(x,y,'flowers',1.6,.86);
 for(let y of [78,85])for(let x=71;x<=88;x+=3){
  if(x===77||x===80)continue;
  decor(x,y,'biomes0',2.45,2.8)
 }
 for(const [id,x,y,who] of [['racer',53,55,48],['drummer',48,54,54],['proctor',46,55,56],['angler',21,53,55],['rancher',75,83,49]]){
  add(id,x,y,castNames[who],who,1.64,1.8,{who:true,ward:id==='rancher'?3:0})
 }
}
function havenZone(x,y){
 if(x>=41&&x<=60&&y>=46&&y<=59)return 'Lantern Walk';
 if(x<=14&&y>=50&&y<=60)return 'Wreck of the Lark';
 if(x>=15&&x<=23&&y>=47&&y<=55)return 'Sal’s pier';
 if(x>=68&&x<=90&&y>=77&&y<=87)return 'Cider farm';
 if(x>=107&&x<=117&&y<13)return 'Amber ruins';
 return ''
}
function havenPaving(z){
 for(let [x,y] of [[50,54],[19,53],[78,82]]){
  const px=(x+.5)*R,py=(y+.5)*R;
  z.save();z.translate(px,py);
  z.fillStyle='#882e34';z.fillRect(-3*R,-R*.6,6*R,R*1.2);
  for(let d of [-1,1]){
   z.fillStyle='#ffbf51';z.fillRect(-3*R,d*R*.5,6*R,2);
   for(let n=2;n<=5;n++){z.save();z.translate(d*n*R*.5,0);z.rotate(Math.PI/4);z.fillRect(-3,-3,6,6);z.restore()}
  }
  z.restore();harbourRose(z,px,py)
 }
}
// Lantern cords, dancing families and seasonal wildlife are anchored to world space.
const promenade=[[25,44,29],[39,44,31],[44,54,28],[51.5,56,24],[48.5,56.3,31],[56,54,30],[77,83,113],[83,83,113],[18,54,20],[52,57,109]];
function portWalkers(t){
 const out=[];
 for(const [j,[x,y,k]] of promenade.entries()){
  if(Math.abs(S.x-x)>18||Math.abs(S.y-y)>20)continue;
  const phi=j*3+t*(.00068+rd(j,3)*.0004);
  const u=x+Math.sin(phi)*(k>100?1.38:1.05),v=y+Math.cos(phi)*.46;
  if(Math.hypot(S.x-u,S.y-v)<1.4||landmarks.some(p=>p.who&&Math.hypot(p.x-u,p.y-v)<1.4))continue;
  const creature=k>100||k===20;
  out.push({x:u,y:v,who:!creature,mon:creature?k:0,obj:k,w:creature?1.1:1.32,h:creature?1.12:1.44,visitor:true,...(!creature&&typeof wildfrontVisual!=='undefined'?wildfrontVisual.walker(Math.cos(phi)*1.05,-Math.sin(phi)*.46,t,k):{})})
 }
 return out
}
function havenSky(t,X,Y,u){
 if(motionLow)t=0;
 const ix=S.x,iy=S.y,phase=portTime(),rain=phase===2||S.haven?.storm,night=festivalNight(),w=innerWidth,h=innerHeight,still=motionLow;
 if(!still)skyVisitors(t,X,Y,u);
 const squall=!!S.haven?.storm,air=squall?'#10397855':['#ffe98c0d','#ffe79308','#ffe6a014','#d43c442c','#0c175d1c'][phase];
 c.save();c.fillStyle=air;c.fillRect(0,0,w,h);
 const halo=(x,y,r,col)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,'#ffb54200');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 };
 if(phase===3){let g=c.createLinearGradient(0,0,w*.68,h*.6);g.addColorStop(0,'#ffab4160');g.addColorStop(1,'#48295215');c.fillStyle=g;c.fillRect(0,0,w,h)}
 if(rain&&!squall)sunShower(t);
 if(night||squall)for(const p of landmarks)if(p.w>=2.4&&Math.abs(p.x-ix)<16&&Math.abs(p.y-iy)<19)halo(X(p.x,p.y),Y(p.y-.92),u*2.48,'#ffda7382');
 if(!coastlineCamera.active)for(const [a,b,j] of [[27,37,39.2],[29,35,45.8],[43,57,48.1],[43,57,57.8],[15,22,50.1],[73,87,81.2]]){
  if(ix<a-13||ix>b+13||Math.abs(iy-j)>18)continue;
  const yy=j===45.8?j+.28:j-1.75,dl=u*.28;
  c.globalAlpha=Math.abs(iy-yy)<1?.34:1;
  c.strokeStyle='#573333';c.lineWidth=Math.max(1,u*.052);c.beginPath();c.moveTo(X(a),Y(yy));c.quadraticCurveTo(X((a+b)/2),Y(yy+1.45),X(b),Y(yy));c.stroke();
  for(let i=0;i<=b-a;i++){
   const f=i/(b-a),x=X(a+i),y=Y(yy+2.9*f*(1-f));
   c.save();c.translate(x,y);c.rotate(.09*Math.sin(t*.002+i*.92));
   halo(0,dl,dl*(night?4:2),night?'#ffde6fc9':'#ffc66672');
   lanternPaper(dl,i%3===0,night);
   c.restore()
  }
 }
 c.globalAlpha=1;
 if(rain){
  c.strokeStyle=squall?'#c8f4ff81':'#fffbe6a8';c.lineWidth=1.3;c.beginPath();
  for(let n=0;n<104;n++){
   let x=(rd(n,17)*w+t*.169)%w,y=(rd(n,44)*h+t*.49)%h;
   c.moveTo(x,y);c.lineTo(x+4,y+13)
  }
  c.stroke()
 }
 if(night&&ix<62&&iy>31&&iy<63&&!rain){
  for(let n=0;n<19;n++){
   const y=(rd(n,31)*h-t*.018%(h+35)+h+35)%(h+35),x=rd(n,17)*w+12*Math.sin(n+t*.001);
   if(Math.abs(x-w/2)<u*2&&Math.abs(y-h/2)<u*3)continue;
   const r=2.6+rd(n,8)*2.4;halo(x,y,r*4.6,'#ffc85fb8');c.fillStyle='#ff9f3c';c.beginPath();c.moveTo(x-r*.72,y+r);c.quadraticCurveTo(x-r*1.35,y-r*1.5,x,y-r*1.6);c.quadraticCurveTo(x+r*1.35,y-r*1.5,x+r*.72,y+r);c.closePath();c.fill();c.fillStyle='#fff3b4';c.beginPath();c.ellipse(x,y+r*.2,r*.55,r*.8,0,0,7);c.fill()
  }
  if(S.haven?.ending&&!still)for(let n=0;n<2;n++){
   const k=t/2100+n*.5,a=k%1,x=w*(n?.76:.22),y=h*(.21+rd(Math.floor(k),n)*.2);
   c.globalAlpha=1-a;c.fillStyle=n?'#91ffff':'#ffe76f';
   for(let j=0;j<26;j++){let r=(1-(1-a)**3)*u*2.5,th=j*.24;c.fillRect(x+Math.cos(th)*r,y+Math.sin(th)*r+a*a*u,3,3)}
  }
 }
 if(ix<14&&iy>=48&&iy<=60)for(let n=0;n<10;n++){
  let x=X(9+Math.sin(n*412+t*.001)*4),y=Y(55-rd(n,8)*5+.2*Math.cos(t*.002+n));halo(x,y,u*.65,'#5efcffd6')
 }
 c.restore()
}
function portWalk(){
 const s=portState(),j=wardAt();
 if(s.bearing){const p=thingsMap.get(s.bearing);if(!p||Math.abs(p.x-S.x)+Math.abs(p.y-S.y)<=1){delete s.bearing;hud()}}
 s.visits=(s.visits||1)|(1<<j);
 if($('tideIcon'))$('tideIcon').innerHTML=ico(s.storm?'volt':['sun','sun','drop','moon','moon'][portTime()]);
 if(!s.storm&&!((S.steps+(s.offset||0))%165))toast(tideHours[portTime()]+' · '+names[ferryStops[portTime()].id]+' at '+ferryStops[portTime()].place);
 if(s.egg&&S.steps===s.egg.ready)toast('Something stirred at the farm. Your egg is ready!');
 if(S.steps%53===0&&sound)fieldCue('paper')
}
function setHavenHour(n){
 portState().offset=(n*165-S.steps%825+825)%825;
 if(portState().bearing?.startsWith('sight'))delete portState().bearing
}
function setTide(n){
 if(!bellCoast())return;
 setHavenHour(n);save();hud();fieldCue('paper');portBoard()
}
function havenPool(x=S.x,y=S.y){
 const pool=nativePool(0,wardAt(x,y)),phase=S.haven?.storm?2:portTime();
 if(havenZone(x,y)==='Cider farm')return [113,113,55,14,10];
 return pool.concat(phase===2?[20,12,7]:phase===4?[16,109,61]:phase===3?[109,58]:[10,55])
}
function portBadge(){
 return '<button id="festivalKey" class="'+(S.haven?.crestPin?'goldPin':'')+'" aria-label="Lantern festival in Bellhaven" onclick="portBoard()"><img src="haven/p1.webp" alt=""><span>Festival</span><i id="tideIcon">'+ico(S.haven?.storm?'volt':['sun','sun','drop','moon','moon'][portTime()])+'</i></button>'
}

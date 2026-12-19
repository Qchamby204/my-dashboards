'use strict';
// Little harbour scenes are part of the resident's sprite layer. No extra
// collision cells, encounters or tap targets. One tile is 100 drawing units.
const harbourLife=(()=>{
 const {sin,cos,PI}=Math,ink='#472c39',cream='#fff2c1',gold='#ffd552',teal='#38cfbe';
 const ending=()=>S.harbourTales?.[S.i]?.gift;
 const complete=()=>ending()===0||ending()===1;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function fill(col,edge=ink,width=3.4){
  c.fillStyle=col;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 }
 function oval(x,y,w,h,col,edge=ink,angle=0,width){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);fill(col,edge,width)
 }
 function poly(col,...points){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
  c.closePath();fill(col)
 }
 function line(x,y,a,b,col=ink,w=4){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function grad(top,bottom,a,b){
  const g=c.createLinearGradient(0,top,0,bottom);
  g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function shine(x,y,r){
  line(x-r,y,x+r,y,'#ffea76',2.7);line(x,y-r*1.45,x,y+r*1.45,'#fffceb',3);
  oval(x,y,r*.56,r*.56,cream,null)
 }
 function note(x,y,a,col){
  c.save();c.translate(x,y);c.rotate(a);line(0,0,0,-15,ink,6);
  line(0,-15,7,-11,ink,5);line(0,0,0,-15,col,3);
  oval(-5,0,6.4,4.7,col,ink,-.42,2.5);c.restore()
 }
 function creature(t,x,y,size,d=1,tilt=0){
  const id=sideJobs[S.i][2];
  c.save();c.translate(x,y);c.scale(d,1);c.rotate(tilt);
  if(!fieldCel(id,t*1000,0,0,size,size)){
   const im=wildArt[id];
   if(im?.naturalWidth){
    const s=size/Math.max(im.naturalWidth,im.naturalHeight);
    c.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s,im.naturalWidth*s,im.naturalHeight*s)
   }
  }
  c.restore()
 }
 function breakfast(t,two){
  oval(0,-8,45,13,'#7f3533');
  oval(0,-13,46,12,'#ffe5a6',ink,0,2);
  for(const d of [-1,1]){
   const phase=t*3+d,hop=Math.max(0,sin(phase))**3;
   creature(t+(d>0?.47:0),d*(34+7*hop),-21-17*hop,62,d,-.23*Math.max(0,-sin(phase)));
  }
  const crust=grad(-35,-8,'#ffe485','#bd4e14');
  if(!two)oval(0,-21,34,15,crust);
  for(const d of [-1,1]){
   const x=d*(two?23:14);
   if(two)oval(x,-18,15,13,crust,ink,d*.21);
   line(x-6,-24,x-3,-18,cream,3);
   line(x+2,-27,x+5,-21,cream,3);
   if(two){
    oval(x,-32,9.5,4.4,cream,ink,0,1.6);oval(x,-35,6,5,cream,ink,0,1.6);
    line(x-6,-31,x+6,-31,cream,4);line(x-6,-30,x+6,-30,'#188e95',2.8)
   }
  }
  if(!two)line(0,-35,0,-11,'#9b4a24',4);
  for(let j=0;j<3;j++)oval(-18+j*18,-9+2*sin(j),2,1.5,cream,null)
 }
 function tidepool(t,pearl){
  oval(0,-9,61,13,'#1685ac','#acfff6');
  oval(-7,-10,37,6,'#38d9df',null);
  if(pearl){
   line(-34,-10,-34,-74,ink,9);line(-34,-10,-34,-74,'#ba692d',4);
   line(-42,-71,-6,-71,ink,7);line(-42,-73,-6,-73,gold,2);
   const x=-13+4*sin(t*2);
   line(-13,-71,x,-57);oval(x,-51,21,21,'#adfffb55',null);
   oval(x,-51,13,13,grad(-62,-38,'#fffdf4','#ef99da'));
   oval(x-4,-55,5,4,'#fff',null);shine(x+13,-62,5+2*sin(t*4))
  }else{
   for(const d of [-1,1]){
    const x=39*d;
    poly('#9cdfbe70',x,-10,x,-56,x+d*18,-41,x+d*18,-8);
    for(let j=0;j<3;j++){
     line(x,-15-j*13,x+d*18,-8-j*13,cream,2.6);
     line(x,-11-j*12,x+d*18,-24-j*12,cream,2.6)
    }
    oval(x,-53,6,8,'#ff7044')
   }
  }
  const dx=pearl?24:0;
  creature(t,dx+7*sin(1.8*t),-9-5*cos(2.3*t),pearl?63:75,1,.11*sin(t*2));
  for(let j=0;j<3;j++){
   const a=(t*.53+j/3)%1;
   oval(dx-24-9*a+3*sin(8*a),-52-39*a,3+2*a,3+2*a,'#bafff93f','#c7fff9',0,1.9)
  }
 }
 function orchard(t,bowl){
  if(!bowl){
   c.beginPath();c.moveTo(-55,-8);c.quadraticCurveTo(-53,-137,41,-75);
   c.quadraticCurveTo(53,-60,52,-8);c.closePath();fill(grad(-83,-6,'#ffaf65','#963632'));
   oval(-1,-43,37,34,'#4b1d31','#ffbe65');
   line(-47,-57,-34,-52,'#af432e',5);line(37,-50,47,-54,'#af432e',5)
  }
  creature(t,12+sin(1.5*t)*5,-6,bowl?86:74,1,bowl?-.29*Math.max(0,sin(t*2)):0);
  if(bowl){
   poly('#cf552a',-58,-28,-3,-28,-14,-6,-46,-6);
   line(-46,-13,-15,-13,cream,4);
   for(let j=0;j<3;j++){
    const x=-46+15*j,y=j===1?-39:-30;
    oval(x,y,10,10,j===1?gold:'#fe5635');
    oval(x+3,y-10,7,3,'#88cc49',ink,-.6,2)
   }
   line(-58,-24,-3,-24,'#f9974b',6)
  }
  const a=t*.69%1;
  shine(bowl?-47:-34,-58-42*a,6*sin(PI*a))
 }
 function grove(t,bridge){
  if(bridge){
   for(const side of [-1,1]){
    line(side*52,-4,side*52,-45,ink,10);line(side*52,-4,side*52,-45,'#d9df67',5)
   }
   for(let j=-4;j<=4;j++){
    const y=-22+j*j*.59;
    line(11*j,y-4,11*j+3,y+8,ink,14);
    line(11*j,y-5,11*j+3,y+5,j%2?'#8acc49':'#cef35f',10)
   }
   creature(t,13*sin(t*1.84),-23-13*Math.max(0,cos(t*3.68)),68,1,.09*sin(5*t))
  }else{
   line(-36,-7,-28,-90,ink,7);line(-36,-7,-28,-90,'#65ba47',3);
   creature(t,10,-10,74);
   c.save();c.translate(-26,-91);c.rotate(.07*sin(1.8*t));
   c.beginPath();c.moveTo(-35,17);c.quadraticCurveTo(6,-53,86,12);
   c.quadraticCurveTo(39,-3,-35,17);fill(grad(-23,13,'#c7fb65','#218547'));
   for(let j=0;j<4;j++)line(17,-14,-24+31*j,9-5*sin(j),'#4e9d45',2.7);
   line(-32,14,72,8,'#d5ed78',2.6);c.restore();
   const r=(t*.64)%1;
   oval(54,-77+67*r*r,4,6,'#70f8ee','#e8ffff',0,1.8)
  }
 }
 function workshop(t,music){
  const brass=grad(-68,-5,'#ffdf72','#b35d2b');
  if(music){
   poly('#764332',-53,-29,-51,-67,3,-67,6,-29);
   poly('#e86041',-45,-37,-47,-59,-4,-59,-3,-37);
   poly(brass,-58,-35,8,-35,6,-7,-51,-7);
   for(let j=0;j<5;j++)line(-46+9*j,-32,-44+9*j,-17+sin(t*6+j)*4,ink,4);
   for(let j=0;j<2;j++){
    const r=(t*.54+j/2)%1;
    note(-32+13*sin(5*r),-51-38*r,.15+r*.34,j?teal:gold)
   }
  }else{
   poly('#b65027',-52,-7,-48,-54,1,-54,5,-7);
   oval(-23,-52,34,34,brass);oval(-23,-52,26,26,cream);
   for(let j=0;j<12;j++)oval(-23+21*sin(PI*j/6),-52-21*cos(PI*j/6),2,2,ink,null);
   line(-23,-52,-23+14*sin(t/12+2),-52-14*cos(t/12+2),ink,5);
   line(-23,-52,-23+19*sin(t),-52-19*cos(t),'#bb4734',3);
   oval(-23,-52,4,4,gold)
  }
  line(5,-30,16,-30,ink,6);line(16,-30,16,-30-12*cos(t*4),gold,5);
  oval(17,-30-12*cos(t*4),5,5,cream);
  creature(t,35,-6,65,1,.11*sin(t*4))
 }
 function snowfield(t,sail){
  const x=sin(t*1.73)*23;
  if(!sail){
   for(let j=0;j<5;j++){
    const a=4*PI*j/5,b=a+4*PI/5,px=58*sin(a),py=-19-18*cos(a);
    line(px,py,58*sin(b),-19-18*cos(b),'#7df0ff',5);
    shine(px,py,7+3*sin(t*3-j))
   }
   creature(t,x,-18-20*Math.max(0,cos(3.46*t))**2,73,1,.15*sin(t*1.73))
  }else{
   c.save();c.translate(x*.53,-3);
   line(23,-7,23,-94,ink,5);
   c.beginPath();c.moveTo(20,-94);c.quadraticCurveTo(-31-7*cos(t*3),-67,-32,-32);
   c.lineTo(20,-41);c.closePath();fill('#ff6256');
   line(-16,-56,18,-66,cream,9);
   line(-41,-8,35,-8,ink,12);line(-41,-10,35,-10,gold,6);
   line(-50,-17,-41,-8,ink,8);
   creature(t,-13,-14,64);c.restore()
  }
 }
 function nocturne(t,waltz){
  const beat=t*(waltz?2.16:1.35);
  oval(0,-11,54,12,'#524077','#b9a3ff');
  oval(0,-12,40,7,'#b983ff','#fff5ca',0,2);
  const lift=waltz?sin(beat*3):Math.max(0,sin(beat));
  if(waltz)creature(t,21*cos(beat),-27+12*sin(beat)+5*lift,68+7*sin(beat),1,-.24*cos(beat));
  else creature(t,11*sin(beat),-15-20*lift,73);
  for(let j=0;j<3;j++){
   const r=(.15*beat+j/3)%1;
   if(!waltz&&j===1)continue;
   note((waltz?-65:-44)+88*r,-65-32*sin(PI*r),.42*cos(PI*r),j===1?gold:'#8bfffd')
  }
 }
 function lookout(t,sail){
  if(sail){
   for(const d of [-1,1])line(d*51,-7,d*54,-91,ink,6);
   const h=-78+4*sin(2*t);
   poly('#fff0bf',-57,-94,1,h,57,-94,60,-68,0,h+20,-60,-68);
   poly('#de6546',-57,-94,-26,-87,-31,-63,-59,-68);
   poly('#42b2bc',16,h-3,40,-88,44,-62,18,h+16);
   for(let j=0;j<3;j++)line(16+j*9,h,16+j*9,h+5,cream,2)
  }
  creature(t,0,-6,sail?74:87,1,-.15*Math.max(0,sin(t*1.6)));
  if(!sail){
   poly(grad(-46,-4,'#fff26a','#ee8c23'),-17,-33,12,-44,48,-38,56,-7,5,-4);
   line(4,-12,51,-15,'#af3d31',4);
   oval(20,-28,9,9,'#ff812d',cream,0,2);
   for(let j=0;j<7;j++)line(20+12*sin(j*.897),-28+12*cos(j*.897),20+15*sin(j*.897),-28+15*cos(j*.897),cream,2)
  }
  shine(43,-57+6*sin(2*t),5+3*sin(t*3))
 }
 const scenes=[breakfast,tidepool,orchard,grove,workshop,snowfield,nocturne,lookout];
 // Pick a clear edge of each of the resident's five stops once. The scene
 // should stay on the same side when a walker crosses in front of it.
 let stop;
 function reveal(){stop=null}
 function edge(p,palX){
  if(stop?.board===map&&stop.x===p.x&&stop.y===p.y)return stop.side;
  function cost(d){
   const x=p.x+d*1.21,y=p.y+.05;
   // When the conversation ends, place the new gift clear of both feet.
   // Lock the side until the next visit so it never jumps as you walk by.
   if(Math.hypot(x-tx,y-ty)<.94)return 100;
   let n=['~','X'].includes(terrain(p.x+d,p.y))?4:0;
   if(!mount()&&Math.hypot(x-palX,y-buddyY)<.94)n+=7;
   for(const q of landmarks)if(q!==p&&Math.abs(x-q.x)<q.w*.45+.57&&q.y>=y-.76&&q.y<y+q.h)n+=3;
   for(const q of trees)if(q.y>=y&&q.y<y+q.h*1.6&&Math.abs(x-q.x)<q.w*.39+.55)n+=Math.min(q.h,2);
   return n
  }
  const d=p.x<south()?1:-1;
  stop={board:map,x:p.x,y:p.y,side:cost(d)<=cost(-d)?d:-d};
  return stop.side
 }
 // Fade decorative foreground branches and lanterns across the little
 // stage, like the existing player occlusion, but never an interactable.
 let stage;
 function begin(){stage=null}
 function foreground(x,y,w,h){
  if(!stage)return;
  const dx=Math.min(Math.abs(x-stage.x),Math.abs(x-stage.centre));
  const across=clamp((.45*w+.55*stage.u-dx)/(.45*stage.u));
  const above=clamp((stage.y-y+h)/(.36*stage.u));
  c.globalAlpha*=1-.81*across*above*stage.fade
 }
 function resident(p,t,x,y,u,palX){
  if(!complete()){residentProp(p,x,y,u,motionLow?0:t);return}
  const dist=Math.hypot(p.x-tx,p.y-ty);
  if(dist>=10)return;
  const d=edge(p,palX),centre=p.x+1.21*d;
  if(dist<6)stage={x,y,u,centre:x+1.21*d*u,fade:clamp((6-dist)*.5)};
  const clearance=(x,y)=>clamp((Math.hypot(centre-x,p.y-y)-.38)*1.76);
  const clear=Math.min(clearance(tx,ty),mount()?1:clearance(palX,buddyY));
  c.save();c.translate(x+u*1.21*d,y+u*.07);c.scale(d*u*.01,u*.01);
  c.globalAlpha*=clamp((10-dist)*.47)*(.17+.83*clear);
  c.lineCap='round';c.lineJoin='round';
  oval(0,-5,61,15,'#1114325c',null);
  scenes[S.i](motionLow?0:t*.001,ending());
  c.restore()
 }
 const greetings=new WeakMap();
 function greet(p,t,x,y){
  if(motionLow||p.trainer!==undefined||p.who!==true||!p.id||!onMainland())return;
  if(p.id==='villager'&&S.i===6&&ending()===1){
   c.translate(x,y);c.rotate(.049*sin(t*.00216));c.translate(-x,-y);return
  }
  const d=Math.hypot(p.x-tx,p.y-ty);
  let state=greetings.get(p);
  if(!state){state={near:d<2.35,start:-Infinity};greetings.set(p,state)}
  if(d>3.6)state.near=false;
  if(d<2.35&&!state.near){
   state.near=true;state.start=t;state.side=tx<p.x?-1:1
  }
  const f=(t-state.start)/615;
  if(f<0||f>=1)return;
  const lift=Math.max(0,sin(2*PI*f));
  c.translate(x,y-lift*2.8);c.rotate(state.side*.052*sin(PI*f));c.translate(-x,-y)
 }
 // Keep the whole seal inside the ordinary tappable label. The focused
 // version already has a medallion, so it needs no extra leading space.
 function tag(p,focus){
  if(complete()||focus?.id===p.id||!onMainland())return p;
  return {...p,label:'\u2003\u2009'+p.label}
 }
 function badge(t,focus){
  const b=hitSigns.find(b=>b.p.id==='villager');
  if(!b||complete()||!onMainland())return;
  const main=focus?.id===b.p.id,ready=has('villager'),task=has('job');
  const s=b.h*(main?.34:.32)*(motionLow?1:1+.046*sin(t*.004));
  c.save();c.translate(b.left+b.h*(main?.53:.69),b.top+b.h*.5);
  c.scale(s/10,s/10);c.lineCap='round';c.lineJoin='round';
  oval(0,0,10,10,ready?'#b72e58':task?teal:gold,cream,0,1.55);
  if(ready){
   c.fillStyle=gold;c.fillRect(-6,-2,12,8);line(0,-3,0,6,'#e94b4b',2);
   oval(-2,-5,2.8,1.7,gold,cream,.5,1);oval(2,-5,2.8,1.7,gold,cream,-.5,1);
   line(-6,-2,6,-2,cream,2)
  }else if(task){
   poly(cream,-7,-5,0,-3,7,-5,7,4,0,6,-7,4);
   line(0,-3,0,5,ink,1.5)
  }else{
   line(0,-5,0,1,'#5a302c',3.7);oval(0,5,1.9,1.9,'#5a302c',null)
  }
  c.restore()
 }
 return {begin,reveal,foreground,resident,greet,tag,badge}
})();

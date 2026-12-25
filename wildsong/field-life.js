'use strict';
// Tiny creatures and falling blossoms belong to the scenery. They use the
// camera's actual tile projection, never the encounter pool or its RNG.
const fieldNature=(()=>{
 const {sin,cos,PI}=Math,turn=2*PI;
 const clamp=n=>Math.max(0,Math.min(n,1));
 const colours=[
  ['#1855b0','#65f3ff','#ffd95f','#ffb9d5'], // Bellhaven, orchard swallowtail
  ['#15558a','#91fbff','#fb7753','#ffede3'], // Coral Key, reef damselfly
  ['#491836','#ff8541','#ffe98a','#ff8e34'], // Cinder Cay, ember moth
  ['#164864','#2af3ae','#f83e62','#a6e864'], // Fernwild, hummingbird
  ['#242765','#ffc93d','#54edff','#ffc036'], // Voltridge, copper darner
  ['#293c70','#fbfdff','#ff6f41','#ddf6ff'], // Snowcap, winter finch
  ['#5b32a0','#3dffde','#ffbffb','#70d8ff'], // Gloam, lantern moth
  ['#8f4535','#ffdf66','#fffdec','#fff5b6']  // Sunspire, sunbird
 ];
 let board,perches,enabled,stepped,prevStep,lastDrop,lastFish,weather;
 const fallen=[],shoal=[],aloft=[];
 const cell=(x,y)=>Math.floor(x/5)+128*Math.floor(y/5);
 function reset(){
  board=map;perches=new Map();prevStep=S.steps;
  lastDrop=lastFish=-Infinity;
  fallen.length=shoal.length=aloft.length=0;
  // One pollinator per patch, not per blade. Favour the market flowers,
  // then pick a repeatable perch among each stand of meadow grass.
  const chosen=new Map();
  for(const p of trees){
   const grass=p.obj===8;
   if(!grass&&!(p.obj===9&&(!p.dressing||p.dressing==='flowers')))continue;
   const seed=rd(p.x+S.i*59,p.y+12);
   // Beds around a town landing always keep a pollinator.
   const market=p.dressing==='flowers'&&(Math.abs(p.y-40.9)<.2||p.town&&Math.hypot(p.x-south(),p.y-42)<6);
   const priority=market?4-Math.abs(p.y-40.83):grass?1+seed:seed;
   const key=cell(p.x,p.y);
   if(!chosen.has(key)||chosen.get(key).priority<priority)chosen.set(key,{p,priority,seed})
  }
  for(const [key,a] of chosen){
   let crowded=false;
   for(const off of [-129,-128,-127,-1,1,127,128,129]){
    const b=chosen.get(key+off);
    if(b&&(b.priority>a.priority||b.priority===a.priority&&off>0)&&
      Math.hypot(b.p.x-a.p.x,b.p.y-a.p.y)<4.7){crowded=true;break}
   }
   if(!crowded)perches.set(a.p,{seed:a.seed*turn,launch:-Infinity,side:1})
  }
 }
 function oval(x,y,a,b,ink,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,turn);c.fillStyle=ink;c.fill()
 }
 function line(x,y,a,b,w,ink){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=ink;c.stroke()
 }
 function glow(x,y,size,ink){
  const g=c.createRadialGradient(x,y,0,x,y,size);
  g.addColorStop(0,ink+'cf');g.addColorStop(1,ink+'00');
  c.fillStyle=g;c.fillRect(x-size,y-size,2*size,2*size)
 }
 // Choose a direction leading away from the bank. Check the entire dart
 // first so a fish can't cross a corner of land, a pier, or a tide gate.
 function scatter(t){
  if(t-lastFish<1040||terrain(S.x,S.y)==='~')return;
  const dx=S.x-oldX,dy=S.y-oldY;
  for(const [x,y] of dirs){
   if(dx*x+dy*y<0)continue;
   if(terrain(S.x+x,S.y+y)!=='~'||terrain(S.x+2*x,S.y+2*y)!=='~')continue;
   shoal.push({x:S.x+x,y:S.y+y,dx:x,dy:y,t});lastFish=t;break
  }
 }
 function shoalAt(t,X,Y,u,view){
  while(shoal.length&&t-shoal[0].t>1390)shoal.shift();
  for(const m of shoal){
   for(let j=0;j<3;j++){
    const f=(t-m.t-j*105)/855;
    if(f<0||f>=1.36)continue;
    const a=clamp(f),side=(j-1)*.19+.045*sin(14*a+j),advance=1.25*(1-(1-a)**3)-.1;
    const x=m.x+advance*m.dx+side*m.dy,y=m.y+advance*m.dy-side*m.dx;
    const r=view?view.scale(y):u;
    c.save();c.translate(X(x,y),Y(y));c.scale(r,r*.63);
    if(f<1){
     c.save();c.globalAlpha*=.75*clamp(6*f)*clamp(3*(1-a));
     c.rotate(Math.atan2(m.dy,m.dx)+.17*sin(a*14+j));
     const ink=j===1?colours[S.i][2]:'#153e66';
     const tail=.049*sin(a*29);
     c.beginPath();c.moveTo(-.07,0);c.lineTo(-.19,tail-.071);c.lineTo(-.19,tail+.071);c.fillStyle=ink;c.fill();
     oval(0,0,.128,.062,ink);oval(.045,-.024,.065,.013,'#fff7c7');c.restore()
    }
    if(!j){
     c.globalAlpha*=.87*clamp(1.32-f);c.lineWidth=.031;c.strokeStyle='#d8ffff';
     c.beginPath();c.arc(-m.dx*advance,-m.dy*advance,.13+.54*f,.45,2.71);c.stroke();
     c.beginPath();c.arc(-m.dx*advance,-m.dy*advance,.13+.54*f,3.45,5.89);c.stroke()
    }
    c.restore()
   }
  }
 }
 function begin(t,X,Y,u,view){
  enabled=!motionLow&&(onMainland()||isPassage());
  if(!enabled){board=null;return}
  if(board!==map)reset();
  weather=skyHere();
  stepped=S.steps===prevStep+1&&mount()!=='fly';prevStep=S.steps;
  aloft.length=0;
  if(stepped)scatter(t);
  if(shoal.length)shoalAt(t,X,Y,u,view)
 }
 // A closed resting wing and an open downstroke share a hinge at the body.
 function moth(phase,flap,ink,wing,spot){
  const long=S.i===0||S.i===6;
  const w=.4+.29*(1+cos(flap));
  for(const d of [-1,1]){
   c.save();c.scale(w*d,1);
   oval(.13,.085,.12,.148,ink,-.45);
   if(long)line(.17,.14,.24,.3,.045,ink);
   oval(.13,.086,.087,.111,spot,-.45);
   c.beginPath();c.moveTo(0,.02);c.quadraticCurveTo(.07,-.33,.35,-.32);
   c.quadraticCurveTo(.43,-.22,.29,-.014);c.quadraticCurveTo(.17,.07,0,.02);
   c.fillStyle=wing;c.fill();c.lineWidth=.057;c.strokeStyle=ink;c.stroke();
   oval(.297,-.221,.037,.046,'#fff8d0');
   line(0,-.116,.086,-.218,.021,ink);c.restore()
  }
  oval(0,0,.045,.148,ink);oval(0,-.118,.063,.057,ink);
  if(S.i===2||S.i===6)glow(0,.052,.15+.05*sin(4*phase),spot)
 }
 function darner(flap,ink,wing,spot){
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   const beat=cos(flap);
   for(const k of [-1,1]){
    const h=k*.104+.04*beat;
    oval(.211,h,.235,.075,wing+'bd',h*3);
    c.strokeStyle=ink;c.lineWidth=.02;c.stroke();
    line(.03,0,.379,h*1.5,.02,'#fffdd8')
   }
   c.restore()
  }
  line(0,-.123,0,.373,.069,ink);
  for(let k=0;k<=3;k++)line(0,.07*k,0,.07*k+.017,.041,spot);
  oval(0,-.12,.117,.083,ink);
  for(const d of [-1,1])oval(.066*d,-.146,.048,.047,spot);
  if(S.i===4)glow(0,.32,.22,'#6cefff')
 }
 function bird(phase,flap,ink,wing,spot){
  const finch=S.i===5,tail=S.i===7?.44:.31;
  for(const d of [-1,1]){
   const y=.18+.068*d+.049*sin(phase*7+d);
   line(-.059,.014,-tail,y,.075,ink);
   line(-.064,.008,-tail,y,.033,wing)
  }
  oval(-.02,.02,.228,finch?.177:.148,ink,-.38);
  oval(.046,.059,.143,.104,spot,-.37);
  line(.154,-.102,finch?.35:.45,-.103,.046,ink);
  oval(.14,-.113,.143,.132,ink);oval(.137,-.117,.12,.1,wing);
  oval(.18,-.111,.049,.05,'#17243b');oval(.191,-.132,.016,.016,'#ffffff');
  c.save();c.translate(-.035,.022);
  c.rotate(-.85+.92*cos(flap));
  for(let j=0;j<3;j++){
   const a=-.3*j;
   oval(-.156,-.076+j*.061,.209,.063,ink,a);
   oval(-.149,-.076+j*.061,.16,.038,wing,a)
  }
  c.restore()
 }
 function paintAnimal(t,px,py,u,a,flight){
  const phase=t*.001+a.seed;
  const [ink,wing,spot]=colours[S.i];
  const humming=S.i===3,finch=S.i===5,damselfly=S.i===1||S.i===4;
  const flutter=flight||humming||damselfly;
  const flap=finch&&!flight?2.5:phase*(flutter?23:5);
  const size=Math.min(41,Math.max(14,u*.57));
  c.save();c.translate(px,py);c.scale(size,size);c.lineCap='round';c.lineJoin='round';
  if(weather==='night'||S.i===6)glow(0,0,.63,wing);
  if(humming||finch||S.i===7){
   c.scale(flight?a.side:a.side*-1,1);c.rotate(.09*sin(phase*3));bird(phase,flap,ink,wing,spot)
  }else{
   c.rotate((flight?.47*a.side:0)+.21*sin(phase*3));
   if(damselfly)darner(flap,ink,wing,spot);else moth(phase,flap,ink,wing,spot)
  }
  c.restore()
 }
 function plant(p,t,x,y,w,h,u){
  if(!enabled||Math.abs(p.x-tx)>6||Math.abs(p.y-ty)>6)return;
  // A walk commits the next cell before the sprite interpolates towards
  // it. Trigger on that cell, then project from the moving camera.
  const contact=stepped?Math.hypot(p.x-S.x,p.y-S.y):Infinity;
  const a=perches.get(p);
  if(a){
   if(contact<2.12&&t-a.launch>3100){
    a.launch=t;a.side=p.x>=tx?1:-1
   }
   const f=(t-a.launch)/2360;
   const phase=t*.001+a.seed;
   const resting=S.i===5?.03:.11;
   const px=x+u*.125*sin(phase*1.7),py=y-h*.86-u*(resting+.057*cos(phase*2.35));
   if(f>=0&&f<1){
    const lift=sin(PI*Math.pow(f,.65));
    aloft.push({a,px:px+u*lift*(1.2+.17*sin(9*f))*a.side,py:py-u*lift*(1.38+.17*cos(17*f)),u})
   }else{
    c.save();c.globalAlpha*=clamp((6-Math.hypot(p.x-tx,p.y-ty))*.73);
    paintAnimal(t,px,py,u,a,false);c.restore()
   }
  }
  if(contact>2.19||p.h<1.57||t-lastDrop<720)return;
  const dress=p.dressing;
  if(!(p.obj>=4&&p.obj<=7||p.obj===30||dress==='tree'||dress==='bloom'||dress==='palm'||dress?.startsWith('biomes')))return;
  // A passing traveller stirs the canopy toward the nearest road shoulder.
  // Freeze the landing in world coordinates, so turning at the next junction
  // cannot drag an old shower of petals around the corner.
  const lane=':='.includes(terrain(S.x,S.y));
  const reach=lane?Math.max(0,1-.34/Math.max(.34,contact)):0;
  const endX=lane?p.x+(S.x-p.x)*reach:p.x+(p.x>tx?-1:1)*(.19*w/u+.77);
  const endY=lane?p.y+(S.y-p.y)*reach:p.y;
  fallen.push({x:p.x,y:p.y,t,h:h/u,endX,endY,seed:rd(p.x,p.y)*turn});
  lastDrop=t
 }
 function finish(t,X,Y,u,view,palX){
  if(!enabled||!fallen.length&&!aloft.length)return;
  // Keep the tiny foreground silhouettes off the player and their partner.
  const mx=X(tx,ty+.43),my=Y(ty+.43),bx=X(palX,buddyY+.43),by=Y(buddyY+.43);
  const obscures=(x,y)=>Math.abs(x-mx)<u*.59&&y>my-1.9*u&&y<my||!mount()&&Math.abs(x-bx)<u*.55&&y>by-1.34*u&&y<by;
  while(fallen.length&&t-fallen[0].t>1820)fallen.shift();
  const snow=S.i===5,glowing=S.i===6||S.i===2||S.i===4;
  for(const d of fallen){
   const row=d.y+.43,r=view?view.scale(row):u;
   const x=X(d.x,row),y=Y(row),landX=X(d.endX,d.endY+.26),landY=Y(d.endY+.26);
   if(x<-r*2||x>innerWidth+2*r||view&&!view.visible(row))continue;
   for(let j=0;j<7;j++){
    const f=(t-d.t-j*43)/1490;
    if(f<0||f>=1)continue;
    const a=d.seed+j*2.28+9*f;
    const drift=.24+.76*(1-(1-f)**2);
    const px=x+(landX-x)*drift+r*(.22*sin(a)+.066*(j-3));
    const py=y+(landY-y)*f*f-r*d.h*(.6+.13*cos(j))*(1-f*f)-r*.22*sin(PI*f*2);
    const k=Math.min(6.5,r*.095)*(1+.2*cos(a));
    if(obscures(px,py))continue;
    c.save();c.globalAlpha*=clamp(f*9)*clamp(4*(1-f));
    if(glowing)glow(px,py,k*2.6,colours[S.i][3]);
    oval(px,py,k,snow?k*.92:k*(.24+.41*Math.abs(sin(a))),colours[S.i][3],a);
    oval(px,py-k*.23,k*.49,k*.21,'#fff9e3ad',a);c.restore()
   }
  }
  for(const {a,px,py,u:size} of aloft){
   if(obscures(px,py))continue;
   paintAnimal(t,px,py,size,a,true)
  }
 }
 return {begin,plant,finish}
})();

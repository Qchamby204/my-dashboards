'use strict';
// Visual contacts live in world space. A map rebuild discards them, and the
// existing step clock controls the stride even when frames are skipped.
const trailMotion=(()=>{
 const marks=[];
 let board=null,lane=0,flank=-1,floorY=null;
 const clamp=n=>Math.min(1,Math.max(0,n));
 const pulse=n=>n>0&&n<1?Math.sin(n*Math.PI):0;
 function sync(){
  if(board!==map){board=map;marks.length=0;lane=0;flank=-1}
  if(motionLow)marks.length=0
 }
 // In a north/south line the nearer sprite would cover the other's face.
 // Keep the partner on the side it approached from. Narrow the gap at
 // cliffs or water. Both drawing and tap picking use this visual position.
 function nextLane(){
  if(S.x!==oldX||S.y===oldY)return 0;
  return flank*('~X^'.includes(terrain(oldX+flank,oldY))?.36:.87)
 }
 function followerX(){
  if(board!==map||typeof fieldStride!=='undefined'&&fieldStride.active())return buddyX;
  return buddyX+(clock?lane+(nextLane()-lane)*clamp(1-clock/stepMs):lane)
 }
 function land(t){
  sync();
  const {x,y,steps}=S,dx=x-oldX,dy=y-oldY;
  if(Math.abs(dx)+Math.abs(dy)!==1)return;
  if(dx)flank=-dx;
  lane=nextLane();
  const ride=mount();
  if(motionLow||ride==='fly')return;
  const cell=terrain(x,y),sky=skyHere();
  const wet=cell==='~'||sky==='rain',snow=sky==='snow'||S.i===5;
  const kind=wet?'water':snow?'snow':cell==='g'?'grass':sky==='embers'?'ash':'dust';
  const side=steps%2?1:-1;
  if(marks.length===9)marks.shift();
  const sole=typeof fieldStride!=='undefined'&&fieldStride.contact();
  const arrival=typeof targetTile!=='undefined'&&targetTile?.[0]===x&&targetTile[1]===y;
  marks.push({...sole||{x,y,dx,dy},t,side,kind,ride,arrival})
 }
 function oval(x,y,a,b,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()
 }
 function track(m,age,u){
  // The sole, heel and three toes are drawn in local units facing down.
  c.save();
  c.scale(u,u*.68);
  c.rotate(Math.atan2(-m.dx,m.dy));
  c.translate(m.side*(m.ride?.21:.15),0);
  c.globalAlpha*=.64*(1-clamp((age-230)/(m.kind==='snow'?980:550)));
  c.fillStyle=m.kind==='snow'?'#4b7199':m.kind==='ash'?'#492433':'#6b482c';
  if(m.ride){
   oval(0,-.045,.127,.09);
   for(let j=-1;j<=1;j++)oval(.112*j,.13-.038*Math.abs(j),.047,.063,-.37*j)
  }else{
   c.strokeStyle=m.kind==='snow'?'#faffff':'#ffe5b38a';c.lineWidth=.025;
   oval(0,.075,.11,.123);c.stroke();
   oval(0,-.12,.087,.063);c.stroke()
  }
  c.restore()
 }
 function spray(m,age,u){
  const water=m.kind==='water',grass=m.kind==='grass',snow=m.kind==='snow',ash=m.kind==='ash';
  const phase=clamp(age/(water?470:grass?430:310));
  if(phase>=1)return;
  c.globalAlpha*=(1-phase)*(water||grass?.97:.72);
  if(water){
   c.strokeStyle='#dcffff';c.lineWidth=Math.max(.9,u*.035*(1-phase));
   c.beginPath();c.ellipse(0,0,u*(.22+.65*phase),u*(.07+.25*phase),0,0,Math.PI*2);c.stroke()
  }
  // Stagger the arcs and drift opposite the step without using game RNG.
  for(let j=0;j<5;j++){
   const a=clamp(phase*(1+(j%3)*.15)),side=j%2?m.side:-m.side;
   const px=u*(side*(.19+a*(.32+j*.072))-m.dx*a*.41);
   const py=u*((j%3-1)*a*.26-m.dy*a*.22-4*a*(1-a)*(.18+.09*(j%3)+(water||grass?.22:0)));
   c.fillStyle=water?j%2?'#9af8ff':'#ffffff':snow?'#f1fdff':ash?j%2?'#ff934d':'#ffdc74':
    grass?j===4?'#ffd6e4':j%2?'#bfff53':'#83cf34':j%2?'#fff5c3':'#f8d18e';
   oval(px,py,u*(grass?.094:water?.05:.061),u*(water?.084:.046),side*(a*3.5-1.2))
  }
 }
 function ground(t,X,Y,unit,view){
  sync();floorY=Y;
  while(marks.length&&t-marks[0].t>1250)marks.shift();
  for(const m of marks){
   const age=Math.max(0,t-m.t),row=m.y+.34;
   if(age>=(m.kind==='snow'?1210:m.kind==='water'?470:m.kind==='grass'?430:780))continue;
   if(view&&!view.visible(row))continue;
   const u=view?view.scale(row):unit,x=X(m.x,row),y=Y(row);
   if(x< -u||x>innerWidth+u||y<0||y>innerHeight+u)continue;
   c.save();c.translate(x,y);
   if(m.arrival&&age<280){
    const f=age/280;
    c.save();c.globalAlpha*=1-f;c.lineWidth=2.6;c.strokeStyle='#ffed9c';
    c.beginPath();c.ellipse(0,0,u*(.47+.6*f),u*(.22+.24*f),0,0,Math.PI*2);c.stroke();c.restore()
   }
   if(m.kind!=='water'&&m.kind!=='grass')track(m,age,u);
   spray(m,age,u);
   c.restore()
  }
 }
 // Called inside the sprite's existing save/restore, before left/right mirroring.
 function pose(p,t,x,y,u){
  if(motionLow)return;
  if(!p.hero&&!p.buddy){
   if(Math.abs(p.x-tx)>2.5||Math.abs(p.y-ty)>2.5||mount()==='fly')return;
   const near=(a,b)=>clamp(1.24-Math.hypot(p.x-a,p.y-b));
   const px=followerX(),hero=near(tx,ty),pal=mount()?0:near(px,buddyY);
   const bend=Math.max(hero,pal);
   if(!bend)return;
   const away=p.x-(hero>=pal?tx:px);
   c.translate(x,y);c.rotate(bend*(away*.59+.085));c.scale(1+.09*bend,1-.35*bend);c.translate(-x,-y);
   return
  }
  const walking=typeof fieldStride!=='undefined'&&fieldStride.active();
  const ride=mount(),buddy=p.buddy,beat=walking?fieldStride.beat(buddy?.17:0):pulse(clock/stepMs);
  const side=walking?fieldStride.side():S.steps%2?1:-1;
  const last=marks[marks.length-1];
  const elapsed=last?Math.max(0,t-last.t):Infinity;
  const landing=walking&&clock?0:pulse(elapsed/(buddy?104:84));
  const tilt=buddy?Math.sign(tx-p.x):dirs[dir][0];
  // The centre walking cel is also the standing pose. Carry the forward
  // lean through that passing frame so the torso never snaps upright
  // between the two extended strides. On a pivot it follows velocity.
  const forward=walking&&!buddy?fieldStride.lean():0;
  const bank=tilt*(buddy?.106:walking?.014:.064)+(buddy?-.047:.017)*side;
  const glance=buddy&&!clock?pulse((elapsed-210)/520):0;
  const angle=forward*.052+beat*bank+glance*tilt*.098;
  const stretch=beat*(buddy?.071:.019)-landing*(buddy?.089:.035)+glance*.035;
  const k=ride?.46:1;
  if(!angle&&!stretch)return;
  c.translate(x,y);c.rotate(angle*k);c.scale(1-stretch*k*.65,1+stretch*k);c.translate(-x,-y)
 }
 function blades(p,t,x,y,u){
  if(mount()==='fly')return;
  const a=Math.round(p.x),b=Math.round(p.y);
  if(terrain(a,b)!=='g')return;
  const im=islandArchitecture({x:a,y:b,obj:8})||objs[8];
  if(!im?.naturalWidth)return;
  // Grass stays on the ground through the partner's jump.
  if(floorY)y=floorY(p.y+.43);
  const spread=motionLow?0:pulse(clock/stepMs);
  const h=(p.buddy?.31:.41)*u,w=(p.buddy?.41:.52)*u;
  for(const side of [-1,1]){
   c.save();c.translate(x+side*u*(.052+.104*spread),y+.08*u);c.rotate(side*(.14+.33*spread));
   c.drawImage(im,side===1?im.naturalWidth/2:0,0,im.naturalWidth/2,im.naturalHeight,side===1?0:-w,-h,w,h);
   if(spread&&!p.buddy){
    c.globalAlpha*=spread;c.fillStyle=side===1?'#caff72':'#ffdae4';
    oval(side*w*.68,-h*(.69+.37*spread),u*.088,u*.041,side*clock/stepMs*3)
   }
   c.restore()
  }
 }
 return {land,ground,pose,blades,followerX}
})();

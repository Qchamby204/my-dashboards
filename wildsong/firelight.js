'use strict';
// The trail camp is still one landmark. Layer its tent, host, fire and
// little shelf in 100 units per tile, with no extra collision squares.
const firelight=(()=>{
 const {cos,sin,PI}=Math;
 const ink='#482438',honey='#ffd575',ivory='#fff5c9',teal='#49dfbd',red='#ed4f43';
 const colours=['#fc8786','#3de1db','#fa683a','#9ddd60','#ffc238','#8edffd','#cc91ff','#ffbc4d'];
 function fill(paint,border=ink,w=3){
  c.fillStyle=paint;c.fill();
  if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke()}
 }
 function oval(x,y,w,h,paint,border=ink,turn=0,size=3){
  c.beginPath();c.ellipse(x,y,w,h,turn,0,PI*2);fill(paint,border,size)
 }
 function line(x,y,l,b,colour=ink,w=3){
  c.beginPath();c.moveTo(x,y);c.lineTo(l,b);c.lineWidth=w;c.strokeStyle=colour;c.stroke()
 }
 function shape(colour,...v){
  c.beginPath();c.moveTo(v[0],v[1]);
  for(let n=2;n<v.length;n+=2)c.lineTo(v[n],v[n+1]);
  c.closePath();fill(colour)
 }
 function glow(x,y,r,colour,fade){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,colour+fade);g.addColorStop(1,colour+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function twinkle(x,y,r,tint){
  line(x-r,y,x+r,y,tint,3);line(x,y-r*1.3,x,y+r*1.3,tint,3);
  oval(x,y,r*.6,r*.6,ivory,null)
 }
 function pennant(t,colour){
  c.save();c.translate(20,-280);c.rotate(.085*sin(2.4*t));
  const tip=81+5*cos(t*2.2),lift=sin(t*2)*5;
  shape(colour,0,0,32,-2+lift,tip,6+lift,54,19+lift,tip-4,39+lift,25,31,0,31);
  const crest=S.crests>S.i&&islandDrawing(S.i+1,'crests');
  if(crest)c.drawImage(crest,6,-4,40,40);
  else{shape(ink,13,15,25,3,37,15,25,27);oval(25,15,5,5,ivory,null)}
  c.restore()
 }
 function flames(t,colour,near){
  c.save();c.translate(24,-41);
  const surge=sin(t*8)+.37*cos(t*21.6);
  glow(0,-17,near?116+9*surge:76,'#ff880d','98');
  function tongue(x,y,r,d,col){
   c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(x+r*1.7,y-r,x+d,y-r*2.45);
   c.quadraticCurveTo(x-r*1.32,y-r*.7,x,y);fill(col,null)
  }
  tongue(-10,0,16+4*cos(t*12),-10+7*sin(t*8),'#ff7524');
  tongue(9,2,16+4*sin(t*14),17+4*sin(t*9),'#ff8521');
  tongue(-4,0,23+3*surge,6+8*sin(t*6),'#ffb62e');
  tongue(8,0,17+2*sin(t*7),6+5*cos(t*11),'#ffea54');
  tongue(-4,0,14+3*cos(t*9),-7*sin(t*9),'#ffff9a');
  tongue(0,-1,10+2*sin(t*8),7*cos(t*10),'#fffdea');
  const n=near?17:5;
  for(let j=0;j<n;j++){
   const f=(t*(.4+.12*(j%4))+j*.381)%1;
   const x=(j%4-1.5)*10+(sin(j*3+t*2.8)*30+15)*f,y=-15-(78+j*5)*f;
   oval(x,y,1.6*(1-f)+.74,3*(1-f)+.6,j%4?ivory:colour,null,.4*sin(t+j))
  }
  c.restore()
 }
 // The keepsakes follow the two written responses in camps[i]. A few
 // bright strokes are enough to read even when zoomed out to the trail.
 function bow(t){
  for(const d of [-1,1]){
   line(0,0,d*(14+2*sin(t*2)),16,ink,10);
   line(0,0,d*(14+2*sin(t*2)),16,red,5);
   oval(d*14,-6,16,11,red,ink,-d*.51);
   oval(d*16,-7,7,4,'#822738',null,-d*.51)
  }
  oval(0,0,7,7,honey)
 }
 function compass(t){
  oval(0,-22,6,6,honey);oval(0,0,22,22,honey);
  oval(0,0,16,16,'#184569',ink,0,2);
  c.save();c.rotate(.55+.15*sin(3*t));shape(ivory,-5,0,0,15,5,0);shape(red,-6,0,0,-16,6,0);
  oval(0,0,3,3,ivory,null);c.restore()
 }
 function keepsake(i,j,t){
  if(i===0){
   if(!j)return bow(t);
   for(const d of [-1,1]){
    const x=d*13;
    oval(x,-4,10,16,d>0?teal:red);
    oval(x,10,15,10,d>0?'#5abafd':'#dc5848');
    line(x-9,12,x+8,12,ivory,5);line(x-4,0,x+4,0,ivory,3)
   }
  }else if(i===1){
   if(!j){
    shape(ivory,-26,-16,26,-16,26,17,-26,17);
    shape('#ffcf88',-26,-16,26,-16,0,5);oval(0,6,7,7,red)
   }else{
    shape(red,-14,-11,14,-11,14,16,-14,16);
    oval(0,16,18,5,honey);oval(0,-11,18,5,honey);
    line(4,-1,22,-26,ink,9);line(4,-1,22,-26,ivory,4)
   }
  }else if(i===2){
   if(!j){
    oval(-6,5,23,14,'#9ee2e8');oval(-6,1,18,8,ivory);
    line(11,14,23,-9,ink,8);line(11,14,23,-9,honey,4);oval(23,-10,6,9,ivory,ink,.35)
   }else{
    shape('#aeeaed',-12,-12,12,-12,18,18,-18,18);oval(0,-14,14,8,ivory);
    for(const d of [-1,0,1])oval(d*6,-14,2,2,ink,null);
    line(-12,10,12,10,ivory,5)
   }
  }else if(i===3){
   if(!j){
    shape('#55c9cb',-19,-21,19,-21,17,10,-17,10);
    line(0,-19,0,8,ivory,4);line(-17,-8,17,-8,ivory,4);
    for(const d of [-1,1])line(d*15,10,d*15,21,ink,6);
    shape(honey,-24,6,24,6,21,16,-21,16)
   }else{
    c.save();c.rotate(.1*sin(t*2));shape(ivory,-13,6,0,-17,13,6);
    shape(red,-26,2,0,8,26,2,14,19,-13,19);c.restore()
   }
  }else if(i===4){
   if(!j){
    shape(ivory,-9,-12,9,-12,16,20,-16,20);line(-10,6,10,6,red,8);
    shape(red,-17,-12,0,-27,17,-12);oval(0,-11,8,7,honey);
    glow(0,-11,20+6*sin(3*t),'#fff6b0','d6')
   }else{
    oval(0,0,24,24,honey);oval(0,0,18,18,'#188798');
    line(-13,7,-5,-6,ivory,4);line(-5,-6,4,4,ivory,4);line(4,4,12,-7,ivory,4);
    oval(12,-7,5,5,red);twinkle(-13,8,3+sin(3*t),ivory)
   }
  }else if(i===5){
   if(!j){
    shape('#bfd9f3',-24,10,10,-24,24,-10,-10,24);
    shape(honey,7,-19,14,-26,26,-14,19,-7);
    for(let n=-1;n<=1;n++)oval(n*8-3,3-n*8,3,3,ink,null)
   }else for(const d of [-1,1]){
    oval(d*12,d*8-4,10,13,'#7496be',ink,d*.3);
    oval(d*11,d*8+9,8,5,'#7496be');
    twinkle(d*18,-d*12,4+sin(3*t),ivory)
   }
  }else if(i===6){
   if(j){
    for(const [stroke,w] of [[ink,13],['#ff965c',7]]){
     c.beginPath();c.moveTo(23,17);c.lineTo(-5,17);
     for(let n=0;n<30;n++){
      const a=PI/2+n*.31,r=20-n*.62;
      c.lineTo(-4+r*cos(a),-3+r*sin(a))
     }
     c.strokeStyle=stroke;c.lineWidth=w;c.stroke()
    }
    twinkle(17,-14,5+2*sin(3*t),ivory)
   }else{
    shape('#acf5ff',-12,-15,12,-15,19,-5,16,19,-16,19,-19,-5);
    oval(0,-16,14,5,honey);glow(0,2,28,'#f7ecae','d5');
    twinkle(0,2,7+2*sin(4*t),ivory)
   }
  }else if(j)compass(t);
  else{
   const dx=sin(3*t)*3;
   for(const d of [-1,1]){
    c.save();c.scale(d,1);shape(red,2,-2,17,-5,23+dx,23,13,19,6+dx,25);c.restore()
   }
   oval(0,-7,17,17,honey);oval(0,-7,12,12,'#246184');twinkle(0,-7,6,ivory)
  }
 }
 // Position a little enamel cup at each traveller’s illustrated hand.
 const grips={4:[49,-57],18:[11,-67],19:[40,-43],16:[39,-43],26:[19,-48]};
 function tea(actor,colour,t){
  const [x,y]=grips[actor];
  c.save();c.translate(x,y);c.rotate(.03*sin(t*2));
  oval(-8,4,8,7,ivory);
  shape(colour,-6,-6,18,-6,15,13,-3,13);
  oval(6,-6,12,4,ivory);oval(6,-5,8,2,'#90401a',null);
  for(let n=0;n<3;n++){
   const f=(t*.67+n/3)%1;
   c.save();c.globalAlpha*=.6*sin(PI*f);
   oval(9+f*6+4*sin(5*f+t),-9-f*27,2+3*f,5+4*f,ivory,null);c.restore()
  }
  c.restore()
 }
 function draw(p,t,x,y,u,palX){
  const i=S.i,host=(typeof wildfrontVisual!=='undefined'&&wildfrontVisual.fieldPerson(camps[i][0]))||folk[camps[i][0]],tent=islandDrawing('camp');
  if(!tent||!host?.naturalWidth)return false;
  const colour=colours[i],near=u>26,visit=has('fire'),sec=motionLow?0:t*.001;
  const size=u*.01,mounted=mount(),shared=c.globalAlpha;
  // Place most of the camp behind its entry tile. Walkers on this
  // row render in front, so only fade scenery for a figure behind it.
  x+=u*.28;y-=u*.4;
  const clearance=(offset,breadth,height=2)=>{
   const who=p.x+.28+offset;
   function clear(a,b,fade){
    const depth=p.y-b;
    if(depth<=.4||depth>=height+.4)return 1;
    const overlap=lim((depth-.4)*3,0,1)*lim((height+.4-depth)*2,0,1);
    return 1-fade*overlap*lim((breadth+.25-Math.abs(who-a))*1.7,0,1)
   }
   return Math.min(clear(tx,ty,.81),mounted?1:clear(palX,buddyY,.44))
  };
  c.save();c.translate(x,y);c.scale(size,size);c.lineCap='round';c.lineJoin='round';
  oval(-8,-12,173,34,'#331f4077',null);
  oval(-8,-10,163,27,'#704334','#412238',0,4);
  oval(-8,-12,160,25,'#b26042',colour,0,4);
  for(let n=0;n<12;n++){
   const a=-135+n*22;
   line(a,12-8*(a/126)**2,a+6,4-8*(a/126)**2,'#ffd288',3)
  }
  c.globalAlpha=shared*clearance(0,1.44,3);
  c.drawImage(tent,-162,-302,324,302);
  if(near){
   pennant(sec,colour);
   glow(16,-137,37+5*sin(sec*4),'#ff9d1d','91');
   if(!visit)twinkle(16,-137,6+1.8*cos(sec*5),ivory)
  }
  // Mark the painted parts, not a rectangle covering the whole clearing.
  touchpoints.mark(p,x+14*size,y-218*size,124*size,72*size);
  touchpoints.mark(p,x,y-24*size,243*size,211*size);
  const hostH=167,hostW=hostH*host.naturalWidth/host.naturalHeight;
  const sway=.043*sin(sec*2.4),left=-134;
  c.globalAlpha=shared*clearance(-1.34,.72);
  c.save();c.translate(left,5);c.rotate(sway);
  oval(0,-5,63,12,'#28162980',null);
  c.drawImage(host,-hostW*.5,-hostH,hostW,hostH);
  if(near&&grips[camps[i][0]])tea(camps[i][0],colour,sec);
  c.restore();
  touchpoints.mark(p,x+size*(left+sway*hostH*.5),y+5*size,hostW*size,hostH*size);
  c.globalAlpha=shared*clearance(.24,.36);
  flames(sec,colour,near);
  touchpoints.mark(p,x+24*size,y,84*size,80*size);
  if(visit){
   c.globalAlpha=shared*clearance(1.14,.46);
   c.save();c.translate(114,-9);
   shape('#8c4537',-38,-28,38,-28,32,6,-32,6);
   for(let d=-1;d<=1;d++)line(d*20,-22,d*19,5,'#623139',3);
   oval(0,-22,41,12,'#ffcb7c');
   oval(0,-23,32,7,'#be6b44',null);
   c.translate(0,-42);keepsake(i,S.chapter?.[i]?.fire===1,sec);
   if(near)twinkle(-31,-21,5+2*sin(sec*4),colour);
   c.restore();
   touchpoints.mark(p,x+114*size,y,82*size,76*size)
  }
  c.restore();
  return true
 }
 function tag(p){
  const actor=camps[S.i][0];
  return {...p,label:'Camp · '+castNames[actor]}
 }
 return {draw,tag}
})();

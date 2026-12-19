'use strict';
// Battle, gallery and Finale use the same paths, colours and materials. Times
// are fractions of the action, positions are measured in the duel plane.
const battleCoda=(()=>{
 const tau=2*Math.PI,pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
 const palette=[
  ['#243365','#597bec','#b0eeff','#fffcbd'],
  ['#034c44','#1cbb74','#ccff61','#fffbc0'],
  ['#78182a','#ff4426','#ffb228','#fffab0'],
  ['#072187','#087ef8','#18eeff','#d2ffff'],
  ['#07596a','#13ceb9','#7fffdc','#e2ffff'],
  ['#8724be','#f7810b','#ffdc23','#ffffba'],
  ['#522332','#b75a32','#ffbf58','#fff2bb'],
  ['#212ca2','#4a93ff','#65eafa','#f5ffff'],
  ['#1d0e43','#8039ce','#dd7aff','#fff1ef'],
  ['#802352','#ff8c23','#ffe475','#fffdea']
 ];
 function path(z,a){
  z.beginPath();for(let i=0;i<a.length;i+=2)z.lineTo(a[i],a[i+1]);z.closePath()
 }
 function ink(z,fill,outline,width){
  if(outline){z.strokeStyle=outline;z.lineWidth=width;z.stroke()}
  z.fillStyle=fill;z.fill()
 }
 function halo(z,x,y,r,colour,alpha=1){
  if(r<=0)return;
  const g=z.createRadialGradient(x,y,0,x,y,r);
  if(!g?.addColorStop)return;
  g.addColorStop(0,colour);g.addColorStop(.38,colour+'83');g.addColorStop(1,colour+'00');
  z.save();z.globalAlpha*=alpha;z.fillStyle=g;z.fillRect(x-r,y-r,r*2,r*2);z.restore()
 }
 function stroke(z,width,colour){
  z.strokeStyle=colour;z.lineWidth=width;z.stroke()
 }
 // Signed perpendiculars keep the edges of a stream tangent to its flight,
 // even on short steep paths between the two fighters on a phone.
 function ribbon(z,pts,thickness,col,end=.09){
  z.beginPath();
  for(const side of [1,-1])for(let j=0,n=pts.length-1;j<=n;j++){
   const i=side===1?j:n-j,[x,y]=pts[i],a=pts[i?i-1:i],b=pts[i<n?i+1:i];
   const dx=b[0]-a[0],dy=b[1]-a[1],u=i/n;
   const s=side*thickness*(Math.sin(pi*u)*.73+u*end)/Math.max(.0001,Math.hypot(dx,dy));
   z.lineTo(x-dy*s,y+dx*s)
  }
  z.closePath();ink(z,col)
 }
 // One hand-shaped fragment per material. Leading edge points to the right.
 function shard(z,t,x,y,r,angle,flip=1){
  if(r<.001)return;
  const [dark,body,rim,light]=palette[t];
  z.save();z.translate(x,y);z.rotate(angle);z.scale(r,r*flip);z.lineJoin='round';
  switch(t){
   case 1:
    z.beginPath();z.moveTo(-1,0);z.quadraticCurveTo(-.5,-.94,1,-.18);
    z.quadraticCurveTo(.23,.8,-1,0);ink(z,body,rim,.11);
    z.beginPath();z.moveTo(-1,0);z.quadraticCurveTo(-.64,-.74,.88,-.17);z.quadraticCurveTo(-.18,-.28,-1,0);ink(z,rim);
    z.beginPath();z.moveTo(-1,0);z.quadraticCurveTo(.12,-.20,.83,-.17);stroke(z,.063,light);break;
   case 2:
    z.beginPath();z.moveTo(-1.62,-.09);z.bezierCurveTo(-.4,.14,-.77,-.8,.23,-.48);
    z.quadraticCurveTo(.1,-.68,-.17,-.9);z.bezierCurveTo(1.5,-.51,1.36,.65,.17,.56);
    z.quadraticCurveTo(-.65,.39,-.99,.72);z.lineTo(-.66,.25);z.closePath();ink(z,body,rim,.085);
    z.beginPath();z.moveTo(-.82,.05);z.bezierCurveTo(-.21,.23,.05,-.45,.69,-.21);
    z.bezierCurveTo(.26,-.09,1.18,.52,.11,.33);z.closePath();ink(z,rim);
    z.beginPath();z.ellipse(.53,.09,.31,.15,.06,0,tau);ink(z,light);break;
   case 3:
    z.beginPath();z.moveTo(-1.28,.02);z.bezierCurveTo(-.32,-.03,.78,-1.05,.94,-.11);z.bezierCurveTo(1.09,.86,.06,.31,-1.28,.02);ink(z,body,rim,.12);
    z.beginPath();z.moveTo(-.75,0);z.quadraticCurveTo(.86,-.59,.72,0);z.quadraticCurveTo(.56,-.21,-.75,0);ink(z,light);break;
   case 4:case 8:
    z.beginPath();z.moveTo(-1.36,.43);z.bezierCurveTo(-.53,-.9,.85,-.73,1.08,.69);
    z.quadraticCurveTo(.17,-.59,-1.36,.43);ink(z,t===8?dark:light,rim,.095);
    if(t===8)songStar(z,.1,-.16,.22,.14,light);break;
   case 5:
    path(z,[-1.19,-.25,.14,-.22,-.09,-.51,1.15,.25,-.3,.13,-.13,.49]);
    ink(z,light,rim,.16);break;
   case 6:
    path(z,[-.91,-.13,-.43,-.77,.63,-.52,1,.11,.18,.66,-.59,.47]);ink(z,body,dark,.14);
    path(z,[-.91,-.13,-.43,-.77,.63,-.52,.02,-.14,-.41,.06]);ink(z,rim);
    path(z,[.63,-.52,1,.11,.18,.66,.03,-.13]);ink(z,dark);
    path(z,[-.91,-.13,-.43,-.77,.35,-.57,-.4,-.54]);ink(z,light);break;
   case 7:
    path(z,[-1.15,0,-.44,-.34,1.19,-.05,-.49,.35]);ink(z,body,rim,.079);
    path(z,[-.44,-.34,1.19,-.05,-.58,.015]);ink(z,light);
    path(z,[-1.15,0,-.44,-.34,-.58,.015]);ink(z,rim);
    path(z,[-1.15,0,-.49,.35,-.58,.015]);ink(z,dark);break;
   default:
    songStar(z,0,0,1.18,0,rim);songStar(z,0,0,.82,0,light);
    songStar(z,0,0,.46,pi*.25,'#fff')
  }
  z.restore()
 }
 function pan(p,final=false){
  if(quick||motionLow||p.gentle)return;
  const plane=$('duelPlane');if(!plane?.animate)return;
  if(typeof wildfrontVisual!=='undefined')wildfrontVisual.battlePan(p,final);
  const {a,b,w,h,d,heavy,blocked}=p;
  const step=(offset,subject,zoom,x=0,y=0)=>{
   // The status panes stay fixed. Only the two actors, shadows and canvas
   // share the camera. Keep the nearest fighter within the frame.
   const dx=(w*.5-subject.x)*zoom+x,dy=(h*.5-subject.y)*zoom+y;
   return {offset,transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+(1+zoom)+')'}
  };
  const force=(final?1.42:heavy?1:.63)*(blocked?.45:1);
  const t=final?.59:battleMotion.hit/battleMotion.duration;
  const frames=[step(0,a,0),step(final?.23:.18,a,final?.136:.043*force),step(t-.061,b,.059*force),
   step(t,b,.098*force),step(t+.033,b,.124*force,d*4*force,-3*force),step(t+.071,b,.112*force,-d*2*force,force),
   step(t+.102,b,.099*force,d*force,-force),step(.865,b,.008),step(1,b,0)];
  plane.animate(frames,{duration:final?1320:battleMotion.duration,easing:'linear'})
 }
 function focus(z,p,u,final=false){
  if(quick||p.gentle||u<=0||u>=1)return;
  const {w,h,x1,y1,id,m}=p, [dark,,rim,light]=palette[m.t];
  const f=sin(pi*u),strong=p.heavy||final;
  z.save();
  const l=Math.hypot(w,h);
  const g=z.createRadialGradient(x1,y1,0,x1,y1,l*.74);
  if(g?.addColorStop){
   g.addColorStop(0,rim+'08');g.addColorStop(.21,dark+'0c');
   g.addColorStop(.55,'#080e3885');g.addColorStop(1,'#06122bdf');
   z.globalAlpha=f*(strong?.76:.39);z.fillStyle=g;z.fillRect(0,0,w,h)
  }
  const lines=final?45:strong?29:14;
  z.globalAlpha=f*f*(strong?.53:.31);
  for(let i=0;i<lines;i++){
   const a=i*2.399+id,c=cos(a),s=sin(a);
   const x=c>0?w-x1:x1,y=s>0?h-y1:y1;
   const r=Math.min(x/Math.max(Math.abs(c),.001),y/Math.max(Math.abs(s),.001));
   const tip=r*(.84-.32*f+.17*rd(i,id)),width=r*(.002+rd(id,i)*.009)*f;
   z.beginPath();z.moveTo(x1+c*tip,y1+s*tip);z.lineTo(x1+c*r-s*width,y1+s*r+c*width);
   z.lineTo(x1+c*r+s*width,y1+s*r-c*width);ink(z,i%3===0?rim:light)
  }
  z.restore()
 }
 // Jagged voltaic leaders split into short tributaries. Keep each branch
 // fixed while its tip grows so the electrical path isn't white noise.
 function fork(z,points,r,t){
  const [dark,body,rim,light]=palette[t];
  z.beginPath();
  for(let k=0;k<points.length;k++){
   const [x,y]=points[k];z.lineTo(x,y);
   if(k>0&&k<points.length-1&&k%4===2){
    const s=k%8===2?1:-1;
    z.lineTo(x-.13*r,y+s*.34*r);z.lineTo(x+.14*r,y+s*.41*r);
    z.lineTo(x-.03*r,y+s*.75*r);z.moveTo(x,y)
   }
  }
  z.lineJoin='round';z.lineCap='round';
  stroke(z,r*.21,dark+'6b');stroke(z,r*.118,body);stroke(z,r*.078,rim);stroke(z,r*.039,light)
 }
 function flight(z,p,u,q,r,final=false){
  if(u<=0||q>.42)return;
  const {m,id,d,kind}=p,t=m.t,[dark,body,rim,light]=palette[t];
  const at=(k,a=0)=>battleMotion.position(p,k,a);
  const span=kind==='beam'||kind==='bolt'?1:final?.85:.67;
  const tail=Math.max(0,u-span+q*2.1);
  const count=quick?9:17,head=at(u),step=u-tail;
  if(step<=.001)return;
  const prev=at(Math.max(u-.05,0)),angle=Math.atan2(head[1]-prev[1],head[0]-prev[0]);
  const wave=(i,j=0)=>{
   const f=tail+step*i/count;
   const curl=sin(f*(t===3?12:7)-u*5+id+j*pi);
   return at(f,j===0?0:(j===1?1:-1)*r*(.39+.25*curl))
  };
  z.save();z.globalAlpha*=clamp(1-q*2.39)*clamp(u*9);z.lineJoin='round';
  const stream=Array.from({length:count+1},(_,i)=>wave(i));
  if(t===5){
   const length=13,progress=Math.floor(u*3);
   const path=Array.from({length:length+1},(_,i)=>at(tail+step*i/length,
    (i%2?1:-1)*r*(.12+.5*rd(id+progress,i))));
   fork(z,path,r,5)
  }else{
   const spread=kind==='beam'?.30:t===3?.36:t===2?.29:t===8?.33:.17;
   ribbon(z,stream,r*(spread+.17),body+'66');
   ribbon(z,stream,r*spread,t===8?dark:body);
   ribbon(z,stream,r*spread*.62,t===8?body:rim);
   ribbon(z,stream,r*spread*.18,light);
   for(let j=1;j<=2;j++){
    const arc=Array.from({length:count+1},(_,i)=>wave(i,j));
    ribbon(z,arc,r*(t===3?.164:.085),body);
    ribbon(z,arc,r*.046,j===1?rim:light)
   }
   const n=quick?4:final?15:9;
   for(let j=1;j<n;j++){
    const a=rd(id,j)*tau,f=u-step*j/n;
    const lift=sin(a+u*5)*r*(.53+j*.09),[x,y]=at(f,lift);
    const turn=t===6||t===1?u*5+j:angle+sin(f*8)*.32;
    const size=t===6?.35:t===7?.52:t===1?.26:.21;
    shard(z,t,x,y,r*size*(1-j/n*.59)*(.6+.74*rd(j,id)),turn,j%2?1:-1)
   }
  }
  const [x,y]=head;
  halo(z,x,y,r*.74,rim,.75);
  if(t===8||t===9){
   z.beginPath();z.arc(x,y,r*.35,0,tau);ink(z,t===8?dark:light,rim,r*.046);
   for(let i=0;i<3;i++){
    const a=i*tau/3+u*d*3;
    z.beginPath();z.ellipse(x,y,r*.51,r*.34,a,.12,1.8);stroke(z,r*.048,light)
   }
  }else shard(z,t,x,y,r*(t===2?.60:t===7?.72:.45),angle);
  z.restore()
 }
 // Cut glass and reflected rays form in front of the blocking fighter.
 function barrier(z,p,q,r){
  if(q<-.5||q>=1)return;
  const ready=ease((q+.5)*2),fade=clamp((1-q)*1.8),shut=Math.max(0,q);
  const x=p.b.x-p.d*p.b.size*.37,y=p.b.y;
  z.save();z.translate(x,y);z.scale(r*p.d,r);z.globalAlpha*=ready*fade;
  z.lineJoin='round';
  for(let j=-3;j<=3;j++){
   const v=j*.344,xx=v*v*.23;
   z.save();z.translate(xx+shut*.09,v);z.rotate(-v*.39);
   const size=(1-.32*Math.abs(v))*(.45+.55*ready);
   z.scale(size,size);
   path(z,[-.27,0,-.12,-.17,.12,-.17,.27,0,.12,.17,-.12,.17]);
   ink(z,Math.abs(q*8-Math.abs(j))<.82?'#fffbdcd9':'#0c7cd8a8','#84ffff',.043);
   path(z,[-.22,0,-.11,-.13,.08,-.13,0,0]);ink(z,'#c2fff97b');
   z.restore()
  }
  z.restore()
 }
 function trail(z,p,u,q,r){
  if(p.gentle||q>.27||u<=0)return;
  const [dark,body,rim,light]=palette[p.m.t];
  const ms=p.charge+u*(battleMotion.hit-p.charge);
  z.save();z.globalAlpha*=clamp(u*2)*clamp(1-q*3.7);
  const width=p.a.size,span=p.kind==='vault'?.4:.28;
  for(let j=-1;j<=1;j++){
   const pts=[];
   for(let k=10;k>=0;k--){
    const [x,y]=battleMotion.sample(p,ms-k*14);
    pts.push([x-p.d*(width*.30+k*r*.028),y+j*span*width*.58+sin(k*.45)*r*.08])
   }
   ribbon(z,pts,r*.14,body+'85');
   ribbon(z,pts,r*.074,j===0?light:rim)
  }
  for(let i=0;i<7;i++){
   const [x,y]=battleMotion.sample(p,ms-i*18);
   shard(z,p.m.t,x-p.d*width*(.31+.17*rd(i,p.id)),y+r*(rd(p.id,i)-.5)*1.54,
    r*(.029+.089*rd(i,p.id)),(p.d===1?0:pi)+u*.3+i*.16)
  }
  z.restore()
 }
 // Momentum, gravity and launch cones are in the attacker's coordinate space.
 // Shrapnel turns back at a shield, while embers, leaves and foam float.
 function spray(z,p,q,r,extra=false){
  if(q<=0||q>=1||p.gentle)return;
  const {id,m,blocked,d}=p,t=blocked?7:m.t;
  const force=extra?1.32:p.heavy?1.12:.94,n=quick?6:extra?26:p.heavy?17:12;
  z.save();z.translate(p.x1,p.y1);z.scale(d*(blocked?-1:1),1);
  for(let i=0;i<n;i++){
   const phase=(q-.12*rd(id,i))*1.14;
   if(phase<=0||phase>=1)continue;
   const a=blocked?(rd(i,id)-.5)*2.15:((i+.3)*2.4+id);
   const speed=.6+rd(i,43)*1.4,time=1-(1-phase)**2.7;
   const g=t===6?2.15:t===2?-.62:t===1?.34:t===3?1.52:.66;
   const wind=t===1||t===2||t===8?sin(phase*7+i)*phase*.39:0;
   const x=r*force*((cos(a)*speed+.28)*time+wind);
   const y=r*force*((sin(a)*speed-.28)*time+g*phase*phase);
   const size=(.07+.13*rd(i,7))*r*(t===6?1.23:1)*(1-phase**2);
   z.globalAlpha=clamp((1-phase)*3.5)*.94;
   const spin=t===3||t===7?Math.atan2(y,x):a+phase*(i%2===0?5:-5);
   if(i%4===3)songStar(z,x,y,size,phase*2,palette[t][3]);
   else shard(z,t,x,y,size,spin)
  }
  z.restore()
 }
 function impact(z,p,q,r,extra=false){
  if(q<=0||q>=1||p.gentle)return;
  const {x1:x,y1:y,m,blocked,d,id}=p,t=blocked?7:m.t;
  const [dark,body,rim,light]=palette[t];
  const f=ease(q*2.1),size=r*(extra?1.16:p.heavy?.97:.87);
  z.save();z.translate(x,y);z.scale(size*d,size);
  z.globalAlpha*=clamp(1-q*1.82);
  halo(z,0,0,1.35+f*.5,body,.65);
  const n=extra?16:10;
  for(let i=0;i<n;i++){
   const a=i*tau/n+rd(i,id)*.41,offset=.27+f*.86;
   const tip=(.27+rd(id,i)*.85)*(1-q);
   z.save();z.rotate(a);
   const q0=blocked?.26:1;
   path(z,[(offset-.64)*q0,0,(offset+.22)*q0,-.083,(offset+tip)*q0,0,offset*q0,.06]);
   ink(z,i%3===0?rim:light,body+'a0',.025);z.restore()
  }
  halo(z,0,0,(1-q)*.63,light,.82);
  z.restore();
  if(!blocked){
   // The weather left behind by a strike has a different rhythm to its hit.
   const lift=ease(q*2.8)*(1-clamp((q-.43)*1.9)**2);
   z.save();z.translate(x,y);z.scale(size*d,size);z.globalAlpha*=clamp((1-q)*2);
   if(t===6||t===7){
    const floor=Math.min(1.17,(p.b.floor-y)/size);
    for(let i=-2;i<=2;i++){
     const h=lift*(.7+rd(i+3,id))*(1-Math.abs(i)*.17);
     z.save();z.translate(i*.42,floor);z.rotate(i*.215);
     path(z,[-.18,.06,-.21,-h*.66,.02,-h,.19,-h*.63,.21,.06]);
     ink(z,body,dark,.043);
     path(z,[-.18,.06,-.21,-h*.66,.02,-h,-.03,-h*.58,-.04,.07]);ink(z,rim);
     path(z,[-.21,-h*.66,.02,-h,.19,-h*.63,-.03,-h*.58]);ink(z,light);
     z.restore()
    }
   }else if(t===2){
    for(let i=0;i<6;i++){
     const k=(i/5-.5)*1.8;
     const u=clamp((q-rd(id,i)*.16)*1.24),s=sin(pi*u);
     shard(z,2,k*f,.72-u*(1.11+rd(i,id)),s*(.19+rd(i,id)*.36),-pi*.54+k*.48)
    }
   }else if(t===3||t===4||t===8){
    for(let i=0;i<3;i++){
     const pts=[];
     for(let j=0;j<=14;j++){
      const u=j/14,a=pi*(u*.95+i*.72)+q*4;
      const s=(.48+f*.68+u*.31)*(t===8?1-q*.5:1);
      pts.push([cos(a)*s,sin(a)*s*.57+(i-1)*.28+.29-q*.72])
     }
     ribbon(z,pts,.153,body);ribbon(z,pts,.082,rim);ribbon(z,pts,.029,light)
    }
   }else if(t===5&&q<.59){
    const pts=[];
    for(let j=0;j<10;j++)pts.push([j===9?0:(j%2?1:-1)*rd(id+Math.floor(q*5),j)*.45,(-2.12+j*.24)*(1-q)]);
    z.globalAlpha*=clamp(1-q*1.7);fork(z,pts,1,5)
   }else if(t===1){
    for(let j=0;j<7;j++){
     const a=(j+.13)*tau/7+q*.8;
     shard(z,t,cos(a)*f,sin(a)*f,.42*lift,a+.77)
    }
   }else if(t===9){
    songStar(z,0,0,lift*1.57,q*.8,rim+'a6');
    songStar(z,0,0,lift*1.04,q*.8,light)
   }
   z.restore()
  }
  spray(z,p,q,r,extra)
 }
 // Charge rings, a narrowing helix for capture, and the release on a miss.
 function bond(z,b,t,v,r,catching,caught){
  const [dark,body,rim,light]=palette[t],rise=ease(v*2.3),drift=sin(pi*v);
  const release=catching?clamp((v-.73)/.27):0;
  const width=catching?1.06-.86*rise+drift*.88+release*(caught?-.18:1.12):.53+.62*rise;
  z.save();z.translate(b.x,b.y);z.scale(r,r);z.globalAlpha*=clamp(drift*3);
  halo(z,0,0,1.67,body,.25);
  const turns=catching?3:2;
  for(let j=0;j<turns;j++){
   const pts=[];
   for(let k=0;k<=26;k++){
    const u=k/26,a=u*tau*.79+v*6.8+j*tau/turns;
    const y=sin(a)*width*.37+(j-1)*.36+.91*(u-.5)+(catching?0:.69-v*1.3);
    pts.push([cos(a)*width,y*(caught?1-release:1)])
   }
   ribbon(z,pts,.10,body+'ad');ribbon(z,pts,.053,rim);ribbon(z,pts,.023,light);
   const [x,y]=pts[24];songStar(z,x,y,.136,v*2.9,'#fffde2')
  }
  for(let i=0;i<16;i++){
   const u=(i*.16+v)%1;
   const a=i*2.4+v*1.4,d=(.74+rd(47,i)*.59)*width;
   const x=cos(a)*d,y=sin(a)*d*.81+(catching?0:1-u*1.9);
   const k=catching&&caught?1-release:1;
   if(i%2)shard(z,t,x*k,y*k,.115*sin(pi*u),a+v*3);
   else songStar(z,x*k,y*k,.145*sin(pi*u),v,light)
  }
  if(catching){
   // Four interlocking facets close over the chime.
   for(let j=0;j<4;j++){
    z.save();z.rotate(j*pi*.5+rise*1.57);
    z.translate(0,-width);z.scale(.26,.26);
    path(z,[-.51,0,0,-1.04,.51,0,0,1.04]);ink(z,body,dark,.124);
    path(z,[-.51,0,0,-1.04,0,.83]);ink(z,light);
    z.restore()
   }
   if(caught&&release>0){
    halo(z,0,0,1.22,rim,.84);songStar(z,0,0,.86*release,.15,light)
   }
  }
  z.restore()
 }
 function down(own,id,t){
  if(motionLow||typeof requestAnimationFrame!=='function')return;
  const el=$(own?'friend':'enemy'),field=$('field');
  if(!el?.getBoundingClientRect||!field?.getBoundingClientRect)return;
  // Measure against the same moving plane as the target. Its current camera
  // scale is removed when projecting into the overlay.
  const plane=$('duelPlane'),layer=$('vfx');
  const frame=plane?.getBoundingClientRect?.()||field.getBoundingClientRect();
  const box=battleMotion.anchor(el.getBoundingClientRect(),frame);
  if(!box.size||!frame.width||!frame.height)return;
  const w=layer.clientWidth||frame.width,h=layer.clientHeight||frame.height;
  const x=box.x*w/frame.width,y=box.y*h/frame.height,r=box.size*.52*w/frame.width;
  const token=seq,started=performance.now(),ms=quick?181:586;
  const surface=document.createElement('canvas'),z=surface.getContext('2d');if(!z)return;
  const scale=Math.min(1.4,devicePixelRatio,Math.sqrt(1000000/(w*h)));
  surface.className='castEffect';surface.width=w*scale;surface.height=h*scale;
  z.scale(scale,scale);layer.append(surface);
  const shade=palette[affinity[id]??t];
  function frameAt(now){
   const u=clamp((now-started)/ms);
   if(u>=1||motionLow||token!==seq||!surface.isConnected){surface.remove();return}
   z.clearRect(0,0,w,h);z.save();z.translate(x,y);z.scale(r,r);
   z.globalAlpha=clamp(sin(pi*u)*2);const wave=ease(u);
   for(let j=0;j<21;j++){
    const a=j*2.4+id,s=rd(j,id),f=.26+s*.73;
    const dx=cos(a)*f*(.87+wave*.28),dy=sin(a)*f+u*.45-u*u*(.77+s*.97);
    songStar(z,dx,dy,.038+s*.058,a+u*2,j%2?shade[2]:shade[3])
   }
   z.beginPath();z.ellipse(0,.76,wave*1.18,.23*wave,0,0,tau);
   stroke(z,.042*(1-u),shade[2]);z.restore();requestAnimationFrame(frameAt)
  }
  requestAnimationFrame(frameAt)
 }
 function preview(z,id,x,y,r,ms,w,h){
  if(motionLow||ms<0||ms>=1025)return;
  const m=moves['s'+id],kind=battleMotion.style(m);
  const p={id,w,h,x0:w*.5-r*.84,y0:y-r*.47,x1:x,y1:y,d:-1,kind,m,a:{size:r*2},b:{x,y,floor:y+r,size:r*2}};
  const u=clamp((ms-225)/130),q=clamp((ms-355)/670);
  z.save();focus(z,p,clamp((ms-110)/540));
  if(ms<405)launchTrace(z,id,w*.5,h*.89,r*2,-1,ms/405);
  if(u>0&&q<.4)flight(z,p,u,q,r*.75);
  if(q>0)impact(z,p,q,r*.71);
  z.restore()
 }
 return {pan,focus,shard,flight,trail,barrier,impact,bond,down,preview}
})();

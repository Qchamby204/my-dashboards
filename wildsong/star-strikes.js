'use strict';

// Nine signatures from the Crown Cup. Work in fighter radii at the target,
// facing right. Reflection happens once, so airborne paths still curve up
// on both sides. The battle owns the hit frame and the random number stream.
function starStrike(z,s,v){
 if(v<=.21||v>=1)return;
 const {x0,y0,x1,y1,r,id,d}=s;
 const X=(x0-x1)*d/r,Y=(y0-y1)/r,T=Math.PI*2;
 const {sin,cos,atan2,min,max,abs}=Math;
 const u=phrase((v-.21)/.38),p=phrase((v-.59)/.41),hit=v>=.59;
 const rise=1-(1-p)**3,arc=sin(u*Math.PI),fade=phrase(1-p*3.4);
 const white='#fffdec';
 const loft=min(1.62,.76*(y0+y1)/(2*r)),turn=atan2(-Y,-X);
 z.save();z.translate(x1,y1);z.scale(d*r,r);z.lineJoin='round';z.lineCap='round';
 z.globalAlpha=phrase(u*7)*phrase(3.2*(1-p));

 function fill(c){z.fillStyle=c;z.fill()}
 function line(c,w){z.strokeStyle=c;z.lineWidth=w;z.stroke()}
 function gradient(x,y,toX,toY,...colors){
  const g=z.createLinearGradient(x,y,toX,toY);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
 }
 function beam(c,w){
  line(c+'44',2*w);line(c,w);line(white,w*.29)
 }
 function disc(x,y,size,c){
  z.beginPath();z.arc(x,y,size,0,T);fill(c)
 }
 function gem(x,y,length,width,a,c,edge=white){
  z.save();z.translate(x,y);z.rotate(a);z.scale(length,width);
  z.beginPath();z.moveTo(-1,0);z.lineTo(.15,-1);z.lineTo(1,0);z.lineTo(.15,1);
  z.closePath();fill(c);
  z.beginPath();z.moveTo(-.82,0);z.lineTo(.15,-.82);z.lineTo(.94,0);
  fill(edge);z.restore()
 }
 function star(x,y,size,c=white){songStar(z,x,y,size,v*1.7,c)}
 function spokes(n,a,fn){
  for(let j=0;j<n;j++){
   z.save();z.rotate(a+j*T/n);fn(j);z.restore()
  }
 }
 function halo(x,y,size,c,w=.028){
  z.beginPath();z.arc(x,y,size,0,T);line(c,w)
 }
 function soften(k,fn){
  if(k<=0)return;
  z.save();z.globalAlpha*=k;fn();z.restore()
 }
 // A tapered strip evaluated along a flight path. Delay the rear edge so
 // the trail slips into the point of impact after the leading edge arrives.
 function ribbon(path,w,c,range=.48){
  const first=max(0,u-range*(1-p*3.55));
  if(first>=u)return;
  const l=[],r=[];
  for(let i=0;i<=17;i++){
   const t=i/17,q=first+t*(u-first),[x,y]=path(q),[a,b]=path(q+.002);
   const tilt=atan2(b-y,a-x),width=w*Math.sqrt(t)*(1-.4*t**5);
   const dx=sin(tilt)*width,dy=-cos(tilt)*width;
   l.push([x+dx,y+dy]);r.push([x-dx,y-dy])
  }
  z.beginPath();z.moveTo(...l[0]);
  for(let i=1;i<18;i++)z.lineTo(...l[i]);
  for(let i=17;i>=0;i--)z.lineTo(...r[i]);
  z.closePath();fill(c);line('#fff7debe',.014)
 }
 // Prism-like feathers with a thin glowing leading edge.
 function wing(span,flap,c,second){
  for(const side of [-1,1]){
   z.save();z.scale(span,span*side);z.rotate(flap);
   const shade=gradient(-.7,0,.2,.84,second,c,white);
   for(let k=0;k<6;k++){
    const q=k*.2,dx=.2-q*1.19,dy=1.19-q*.67;
    z.beginPath();z.moveTo(.11,-.03);z.quadraticCurveTo(.56-.52*q,.36,dx,dy);
    z.quadraticCurveTo(dx*.24-.53,.26-q*.21,-.27,-.04);
    fill(shade);line(white,.019)
   }
   z.beginPath();z.moveTo(.3,.02);z.quadraticCurveTo(.03,.61,-.72,.4);
   z.quadraticCurveTo(-.22,.32,-.1,0);fill(c);line(white,.018);
   z.restore()
  }
 }
 // The hot core is very short. Smaller fragments continue on ballistic
 // paths after it fades, maintaining a clear silhouette behind the hit.
 function sparkBurst(ink,n=20,g=1.43){
  soften(phrase(1-3.5*p),()=>{
   glowDisc(z,0,0,1.13+rise,ink);
   songStar(z,0,0,1.06+.52*rise,.13,white);
   songStar(z,0,0,.8+.28*rise,.91,'#fffdd8')
  });
  for(let j=0;j<n;j++){
   const a=j*T/n+rd(j,id)*.54,l=.23+(1.03+1.45*rd(id,j))*(1-(1-p)**2);
   const x=l*cos(a),y=l*sin(a)+g*p*p-.52*p,r=.065+rd(3,j)*.081;
   if(j%4===0)star(x,y,r*1.5);
   else gem(x,y,r*1.2,r*.36,a+p*(j%2?3:-4),ink)
  }
 }
 switch(id){
  case 276:{ // Dawnwheel. Concentric burning blades unwind into coronal loops.
   const path=q=>[X*(1-q),Y*(1-q)-.44*sin(q*Math.PI)];
   const [x,y]=path(u),size=.61+.62*rise;
   soften(fade,()=>{
    for(const side of [-1,0,1]){
     ribbon(q=>{
      const [a,b]=path(q);return [a,b+side*.38*sin((u-q)*5.3)]
     },side?.105:.22,side?'#ff5c0bdf':'#fff397e8',side?.51:.88)
    }
   });
   z.save();z.translate(x,y);z.rotate(u*3+p*1.54);z.scale(size,size);
   const blaze=gradient(.38,0,1.71,0,'#ff3915','#ffb311','#fff579','#fffeea');
   spokes(12,0,j=>{
    const a=1.22+.22*(j%2);
    z.beginPath();z.moveTo(.73,.17);z.bezierCurveTo(.8,-.26,1.1,-.29,a+.37*rise,-.28);
    z.bezierCurveTo(1.08,-.03,1.01,.19,.86,.39);z.closePath();
    fill(blaze);line('#fff2b7',.022);
    gem(1.04,-.018,.239,.066,-.4,'#af2407','#fffdd2');
    star(.62,0,.073)
   });
   halo(0,0,.81,'#ff6107',.17);halo(0,0,.81,'#fffb96',.075);
   halo(0,0,.67,white,.021);halo(0,0,.89,'#fffdec',.019);
   soften(fade,()=>{glowDisc(z,0,0,.86,'#ff9815');star(0,0,.92)});
   z.restore();
   if(hit){
    spokes(6,p,j=>{
     z.beginPath();z.moveTo(.68,.19);z.bezierCurveTo(.36+3*rise,.48,2.61*rise,-1.54*rise,.93,-.06);
     beam('#ff8518',.048*(1-.54*p))
    });
    sparkBurst('#ff9816',24,.55)
   }
   break
  }
  case 277:{ // Abyssal tide. The coils clasp the opponent, then flick water out.
   const pearl=gradient(X,Y,0,0,'#151c6ea3','#6451eb','#0ad5ef','#ebfffc');
   soften(fade,()=>{
    for(let k=0;k<3;k++){
     const path=q=>[X*(1-q),Y*(1-q)+.61*sin(q*Math.PI)*sin(q*9-u*4+k*T/3)];
     ribbon(path,.17,pearl,.84);
     const [x,y]=path(u);
     glowDisc(z,x,y,.32,'#3ebdfa');star(x,y,.18)
    }
   });
   const reach=phrase((u-.41)/.59);
   if(reach>0){
    z.save();z.scale(reach,reach);
    const ink=gradient(.1,.23,1.4,-.58,'#a781ff','#3a31a6','#33c5ed','#c1ffff');
    spokes(8,-u*.83-p*.94,j=>{
     const tail=.35+(j%2)*.19+.57*rise;
     z.beginPath();z.moveTo(.19+rise*.72,.08);
     z.bezierCurveTo(.61,-.29,1.02+rise,-.09,1.2+tail*.47,.31);
     z.bezierCurveTo(1.5+tail*.34,.67,1.17,.61,1.25,.38);
     z.bezierCurveTo(1.42,.63,1.19,.13,.91,.16);
     z.quadraticCurveTo(.65,.19,.19+rise*.72,.08);
     fill(ink);line('#beffff',.027);
     for(let k=0;k<4;k++)disc(.86+k*.117+tail*.09,.082+.018*k*k,.049-.005*k,'#ffcbce')
    });
    z.restore()
   }
   if(hit){
    for(let k=0;k<24;k++){
     const a=k*T/24,l=.33+rise*(.82+rd(k,19)*.96),size=.043+.06*rd(15,k);
     const x=cos(a)*l,y=sin(a)*l-.41*p;
     halo(x,y,size,'#8cefff',.02);disc(x-size*.31,y-size*.45,size*.25,white)
    }
    sparkBurst('#00cedc',13,-.26)
   }
   break
  }
  case 278:{ // Cinderfall. A phoenix climbs, folds its wings and dives.
   const path=q=>[X*(1-q),Y*(1-q)-loft*sin(Math.PI*q)];
   const [x,y]=path(u),tilt=atan2(-Y-loft*Math.PI*cos(Math.PI*u),-X);
   const flame=gradient(X,Y,0,0,'#ed321100','#ff5713','#ffcf21','#ffffce');
   soften(fade,()=>{
    ribbon(path,.25,flame,.76);
    for(let j=0;j<2;j++)ribbon(q=>{
     const [a,b]=path(q);return [a,b+(j?1:-1)*.31*sin((u-q)*6.2)]
    },.09,j?'#64eaff':'#de380b',.48);
    z.translate(x,y);z.rotate(tilt);
    glowDisc(z,0,0,.84,'#ff6b15');wing(.79+.25*arc,.32-.51*arc,'#ff9616','#fa2909');
    gem(0,0,.57,.16,0,'#ffff72');star(.23,0,.42)
   });
   if(hit){
    const flame=gradient(0,.89,0,-1.31,'#fffbc9','#ffca2c','#fb3008','#ff850186');
    for(let k=-4;k<=4;k++){
     const h=(1.56+1.12*(1-abs(k)/4)+.74*rd(21,k))*rise;
     const x=k*.33*rise,y=.63+.13*sin(k);
     z.beginPath();z.moveTo(x-.29,y);z.bezierCurveTo(x-.3,y-h*.44,x+.32,y-h*.6,x+.18*k,y-h);
     z.bezierCurveTo(x+.21,y-h*.48,x+.4,y-h*.47,x+.24,y);z.closePath();
     fill(flame);line('#ffdd70',.028);
     gem(x,y-h*.27,h*.28,.13,-1.48,'#ffb022')
    }
    z.save();z.scale(1,.25);halo(0,2.8,.21+rise*1.92,'#ffde95',.09);z.restore();
    sparkBurst('#ff7528',27,2.45)
   }
   break
  }
  case 279:{ // Orchid spiral. Braided vines bloom into two tiers of petals.
   soften(fade,()=>{
    for(const side of [-1,1]){
     const path=q=>[X*(1-q),Y*(1-q)+side*.69*sin(q*Math.PI)*sin(q*9+u*3.4)];
     ribbon(path,.1,'#01c884',.88);
     for(let j=1;j<=7;j++){
      const q=u-j*.092;
      if(q<0)break;
      const [x,y]=path(q);
      gem(x,y,.18,.082,side*(j*.5-2),j%3?'#23c28a':'#ff9fe2',j%3?'#d7ff88':'#ffdff5')
     }
     const [x,y]=path(u);glowDisc(z,x,y,.45,'#ff65bd');star(x,y,.21)
    }
   });
   if(hit){
    for(let layer=0;layer<2;layer++){
     const len=layer?.93:1.64;
     const wash=gradient(0,0,len,0,...(layer?['#fff8ab','#bc147d','#ff69cb','#fff1fa']:['#0a7a53','#089e61','#8fe644','#eaffac']));
     spokes(layer?5:10,(layer?1:-1)*rise*.84,j=>{
      z.scale((.19+.89*rise)*len,(.21+.79*rise)*(layer?.68:1));
      z.beginPath();z.moveTo(.15,0);
      z.bezierCurveTo(.43,-.16,.9,-.65,1.13,0);z.bezierCurveTo(.84,.39,.39,.29,.15,0);
      fill(wash);line('#fffae7',.022);
      z.beginPath();z.moveTo(.19,0);z.quadraticCurveTo(.79,-.19,1.06,0);line('#ffffde',.028)
     })
    }
    glowDisc(z,0,0,.57,'#ffd836');sparkBurst('#ff77ab',17,1.25)
   }
   break
  }
  case 280:{ // Storm antlers. Two leaders fork and draw down the return stroke.
   function lightning(ax,ay,bx,by,j,w){
    const off=atan2(by-ay,bx-ax)+T*.25;
    z.beginPath();z.moveTo(ax,ay);
    for(let k=1;k<=13;k++){
     const q=k/13,t=(rd(j+k,Math.floor(v*25)+56)-.5)*.28*sin(q*Math.PI);
     z.lineTo(ax+(bx-ax)*q+t*cos(off),ay+(by-ay)*q+t*sin(off))
    }
    beam(j%2?'#42c5ff':'#ffbd15',w)
   }
   const l=u**1.4,x=X*(1-l),y=Y*(1-l);
   soften(phrase(1-p*5),()=>{
    for(const side of [-1,1]){
     const q=.58*arc*side;
     lightning(X,Y,x,y+q,side,.096);
     lightning(x,y+q,x-.72,y+q+side*.69,6,.054);
     lightning(x-.41,y+q+side*.38,x-.36,y+q+side*.74,6,.041);
     gem(x,y+q,.27,.13,turn,'#fffc6b');star(x,y+q,.37)
    }
   });
   if(hit){
    const top=-y1/r;
    lightning(-.39,top,0,0,6,.18*(1-.88*p));
    lightning(.38,top,0,0,3,.088*(1-.88*p));
    for(const side of [-1,1]){
     z.save();z.scale(side,1);
     lightning(.02,.43,.89*rise,-.09,4,.093);
     lightning(.89*rise,-.09,1.82*rise,-1.46*rise,5,.084);
     for(let j=0;j<3;j++){
      const x=rise*(.73+j*.35),y=rise*(-.49*j);
      lightning(x,y,x-.21,y-.86*rise,j,.064);star(x-.21,y-.86*rise,.18)
     }
     z.restore()
    }
    sparkBurst('#ffe34a',26,1.78)
   }
   break
  }
  case 281:{ // Sixfold winter. Six ice lances splinter into a frost lattice.
   const wash=gradient(-.62,0,.62,0,'#4463ce','#70ecff','#ffffff');
   soften(fade,()=>{
    for(let j=0;j<6;j++){
     const a=j*T/6+u*4;
     const path=q=>[X*(1-q)+.33*cos(a)*sin(q*Math.PI),
                     Y*(1-q)+.95*sin(a)*sin(q*Math.PI)];
     const [x,y]=path(u);
     ribbon(path,.081,'#9cffff7d',.52);
     z.save();z.translate(x,y);z.rotate(turn-.41*sin(a)*u);
     gem(0,0,.51,.129,0,wash);gem(0,.08,.34,.031,0,'#409fe5');star(-.26,-.097,.134);z.restore()
    }
   });
   if(hit){
    const ice=gradient(.2,0,1.7,0,'#8880fd','#37bbfc','#bdfff9',white);
    z.save();z.scale(.18+rise,.18+rise);
    spokes(6,-.71+rise*.4,()=>{
     gem(.88,0,.88,.115,0,ice);
     for(let k=1;k<=3;k++)for(const side of [-1,1]){
      gem(.29+k*.28,(.23-k*.028)*side,.4-.05*k,.077,.79*side,ice);
      star(.53+k*.28,(.41-k*.054)*side,.067)
     }
     gem(.63,.36,.22,.103,.524,'#5fb7ff');
     star(1.62,0,.21,'#ebfffa')
    });
    halo(0,0,.41,'#dcffff');z.restore();
    sparkBurst('#97edff',25,.73)
   }
   break
  }
  case 282:{ // Nightglass veil. Three eyelids open, exposing a glass iris.
   const path=q=>[X*(1-q),Y*(1-q)-.34*sin(q*T)];
   const [x,y]=path(u);
   soften(fade,()=>{
    ribbon(path,.21,'#510e95b8',.88);
    z.translate(x,y);
    spokes(3,-u*3.91,j=>{
     z.beginPath();z.moveTo(.02,.83);z.quadraticCurveTo(1.23,.16,.17,-.67);
     z.quadraticCurveTo(.82,-.02,.02,.83);
     fill(j?'#af4dd8':'#ff8cfa');line('#ffe5ff',.035)
    });
    glowDisc(z,0,0,.55,'#da36fc');star(0,0,.31)
   });
   if(hit){
    const violet=gradient(0,-.92,0,.88,'#ffc7ff','#6615bc','#180334','#bf4efe');
    z.save();z.scale(.57+.53*rise,.21+.89*sin(p*Math.PI)**.53);
    z.rotate(-.14);
    z.beginPath();z.moveTo(-1.5,0);z.quadraticCurveTo(0,-1.46,1.5,0);
    z.quadraticCurveTo(0,1.46,-1.5,0);fill(violet);beam('#ee7bfd',.081);
    disc(0,0,.59,'#190c4d');halo(0,0,.56,'#ff75be',.08);
    spokes(14,-p*.64,()=>gem(.44,0,.112,.041,0,'#c46af7','#e6beff'));
    gem(0,0,.47,.126,T/4,'#ffd791');star(.25,-.27,.19);
    z.restore();
    spokes(13,.4,j=>{
     const l=.63+rise*(.79+rd(j,19)),x=l*cos(p*.4),y=l*sin(p*.4);
     gem(x,y,.41-.19*p,.11,p*2+j,'#a539fd',j%2?'#e1bfff':'#ff91c9')
    });
    sparkBurst('#dd42ff',12,.29)
   }
   break
  }
  case 49:{ // Black tide. A dark wave curls under the moon, then folds inward.
   const path=q=>[X*(1-q),Y*(1-q)+.79*sin(q*Math.PI)];
   const [x,y]=path(u);
   soften(fade,()=>{
    ribbon(path,.39,'#291c74ee',.75);
    ribbon(q=>{const [a,b]=path(q);return [a,b-.22*sin(q*10)]},.17,'#814cf6cb',.62)
   });
   z.save();z.translate(x,y);z.rotate(-2.62+u*2.48+rise*3.22);
   const scale=.84+rise*.87;z.scale(scale,scale);
   const sea=gradient(-.94,-.25,.68,.85,'#a2ddff','#5231ab','#160831','#4145c8','#ffbbfe');
   spokes(3,0,()=>{
    z.beginPath();z.moveTo(-.21,-.19);
    z.bezierCurveTo(-.04,-.89,1.19,-1.17,.98,.36);
    z.bezierCurveTo(.85,-.32,.34,-.22,.2,.06);
    z.quadraticCurveTo(.36,-.08,.49,.17);
    z.quadraticCurveTo(.23,.08,.05,.39);fill(sea);line('#bca5ff',.031);
    z.beginPath();z.moveTo(-.1,-.24);z.quadraticCurveTo(.49,-1.01,.86,-.15);line('#eadbff',.023);
    star(.95,.31,.107)
   });
   disc(0,0,.43,'#130e38');halo(0,0,.43,'#ba9eff',.031);
   z.beginPath();z.arc(0,0,.36,-1.99,1.94);z.quadraticCurveTo(.34,0,-.146,-.33);
   fill('#fff3bc');star(.21,-.1,.159);
   z.restore();
   if(hit)sparkBurst('#866ffe',20,-.16);
   break
  }
  case 50:{ // Open horizon. A winged north star draws a spectrum across the sea.
   const rainbow=['#ff6194','#ffaf32','#feef5d','#71ffcb','#4be8ff','#9b8cff','#f1a1fc'];
   soften(fade,()=>{
    for(let j=0;j<7;j++){
     const path=q=>[X*(1-q),Y*(1-q)+(.16*(j-3)-.65)*sin(Math.PI*q)];
     ribbon(path,.089,rainbow[j]+'db',1)
    }
   });
   const x=X*(1-u),y=Y*(1-u)-.65*arc;
   z.save();z.translate(x,y);z.rotate((turn-.22)*(1-rise)-rise*T*.25);
   wing(.78+rise*1.01,-.31+.38*sin(u*T)-.24*p,'#ffbb25','#10aabb');
   z.restore();
   glowDisc(z,x,y,.61,'#fdc44f');
   songStar(z,x,y,.69+.29*rise,0,white);
   songStar(z,x,y,.45,.79,'#fff388');
   if(hit){
    for(let j=0;j<7;j++){
     z.beginPath();z.moveTo(-rise*x1/r*d,0);
     z.lineTo(rise*(s.w-x1)/r*d,0);
     line(rainbow[j]+'48',.34-.05*j)
    }
    for(const side of [-1,1])for(let j=0;j<6;j++){
     const reach=(.75+j*.33)*rise;
     star(side*reach,-.13*reach*reach,.08+rd(6,j)*.13,rainbow[j])
    }
    sparkBurst('#ffe992',17,.55)
   }
   break
  }
 }
 z.restore()
}

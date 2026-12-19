'use strict';
// Three shots between the last command of each keeper fight and the
// handover. The selected branch is captured once, even for an old save.
const memoryFilm=(i,choice=0)=>{
 const alt=+choice===1;
 const title=['A ship in the bell','A favour returned','The second sun','Under the roots',
  'The night shift','One more minute','Lantern bearers','Through the bars'][i];
 const words=[
  [['','The last chick out of Bell Square doubled back.'],
   alt?['Nell','Look. Somebody cut a ship into the bronze.']:['Mira','The ink came off on my sleeve. Can you read it?'],
   alt?['Orlo','I lent your mum that nail. Still waiting for it back.']:['Orlo','The Lark. I’d know her anywhere, even backwards.']],
  [alt?['Kit','That little one followed me all the way in.']:['Kit','I patched the tear myself, Captain.'],
   alt?['','A bit of brass spun up through the foam.']:['Inez','You sewed your lift code into the cuff?'],
   alt?['Inez','My key! How long have you had that?']:['Kit','Upside down. So I can read it.']],
  [alt?['Bram','I found Mira’s drawing inside the oilcloth.']:['Lio','I circled the night of the wreck.'],
   alt?['Lio','See the smaller sun? That one’s me.']:['Bram','Let’s start six hours earlier. Here, at sunset.'],
   alt?['Bram','When you were small you’d follow me into the furnace room.']:['Lio','Dad pulled up a chair. We went through every page.']],
  [alt?['Yara','I turned your map until the two rings lined up.']:['Kit','I held my badge against the trunk.'],
   alt?['','A stair ran down between the roots.']:['Kit','I tapped twice on the bark.'],
   alt?['Kit','That’s my sister’s button. She came this way.']:['Kit','Three back. She always had to win.']],
  [alt?['Ivo','The last car up carried three coils and a hot pie.']:['Oda','Funny what you can hear when the mills stop.'],
   alt?['','On the way down, the coils lit up one by one.']:['','One kettle on the hill. Another by the bridge.'],
   alt?['Ivo','Somebody save that pie for the morning crew.']:['Oda','By midnight every house in the valley had a light on.']],
  [alt?['Mira','The thread caught on the corner of a bench.']:['Mira','I asked for one more minute.'],
   alt?['','Under the seat were two words, scratched deep.']:['','The snow filled in both sets of footprints.'],
   alt?['Mira','“Keep going.” I know that handwriting.']:['Mira','You let me have the whole afternoon.']],
  [alt?['Rhea','You cupped your hand around the light.']:['Rhea','Mira, your mum used to carry it just like that.'],
   alt?['','One small shadow took a step. Then another.']:['Mira','She let me put two fingers through the handle.'],
   alt?['Rhea','Leave it there. They can find their own way now.']:['Mira','I thought I was the one lighting the way.']],
  [alt?['Kit','The spring slipped out of my pocket.']:['Mira','I still had one end of your ribbon.'],
   alt?['Kit','I caught it. My hands were steady.']:['Mira','I felt you pull twice. I pulled twice back.'],
   ['Vale','For twelve years I thought I was the only one on this side.']]
 ][i];
 const lines=words.map(([speaker,text],k)=>[4*k,speaker,text]);
 const local=[
  {place:'story/2',inside:'dawn/study',actor:'faces/5-1',reply:'faces/5-0',wing:'roster/10-attack',pet:'roster/10'},
  {place:'bg/2',...(alt?{actor:'faces/17-0',pet:'roster/20',wing:'roster/20-attack',boat:'dawn/ship'}:{inside:'dawn/study',actor:'faces/18-0',reply:'players/12'})},
  {place:'story/5',inside:'dawn/study',actor:'players/22',reply:'players/21',lio:'faces/19-0',kiln:'architecture/2-site'},
  {place:'bg/4',inside:'story/6',actor:'faces/18-0',reply:'players/10',tree:'architecture/3-tree',well:'architecture/3-site',...(alt?{yara:'faces/11-0'}:{})},
  {place:'horizon/4',home:'architecture/4-home',...(alt?{actor:'faces/12-1',reply:'faces/12-0'}:{inside:'story/5',actor:'faces/31-0',mill:'architecture/4-site',pot:'architecture/kettle'})},
  {place:'bg/6',inside:'story/7',actor:'faces/4-2',reply:alt?'faces/4-3':'faces/4-0',pine:'architecture/5-tree',spring:'architecture/5-site'},
  {place:'bg/7',inside:'horizon/6',spire:'architecture/6-light',...(alt?{actor:'faces/22-0',pet:'roster/16',wing:'roster/16-attack'}:{actor:'faces/4-2',reply:'faces/4-1'})},
  {place:'bg/8',inside:'story/8',actor:'faces/15-0',reply:'players/31',gate:'architecture/7-site',friend:alt?'faces/18-0':'faces/4-3'}
 ][i];
 const assets=Object.fromEntries(Object.entries(local).map(([k,v])=>[k,v+'.webp']));
 assets.crest='crests/'+(i+1)+'.webp';
 function paint({c,a,t,w,h,m,s,part,p,f,box,line,fill,poly,dot,orb,grad,stamp,cover,star,seal,unit,ease,mix,noise,fract,sin,cos,pi,tau}){
  const k=Math.min(1,w/515),z=ease(f),q=mix(-1,1,z),night='#0b1936',sun='#ffd981';
  const seq=(n,paint)=>{for(let j=0;j<n;j++)paint(j)};
  function at(x,y,r,size,draw){
   c.save();c.translate(x,y);c.rotate(r);c.scale(size,size);draw();c.restore()
  }
  function alpha(n,draw){c.save();c.globalAlpha*=unit(n);draw();c.restore()}
  function ring(x,y,r,col,d=2,b=r){
   c.beginPath();c.ellipse(x,y,r,b,0,0,tau);line(col,d)
  }
  function curve(col,thick,x,y,...pts){
   c.beginPath();c.moveTo(x,y);
   for(let j=0;j<pts.length;j+=6)c.bezierCurveTo(...pts.slice(j,j+6));
   line(col,thick)
  }
  function glint(x,y,r,phase=0){
   const g=r*(.19+.81*Math.max(0,cos(t*3+phase))**6);
   orb(x,y,5*g,'#ffca54ab');star(x,y,g)
  }
  function brass(y,d){return grad(y-d,y+d,'#ffe8af','#c47a2e','#ffe8a1','#f8aa39','#874323')}
  function medallion(x,y,r){
   dot(x,y,r+5,'#381f28');dot(x,y,r,brass(y,r));ring(x,y,r*.9,'#582a25',3);
   dot(x,y,r*.81,grad(y-r,y+r,'#814129','#c2773b','#612728'));
   ring(x,y,.81*r,'#ffce70',2);
   at(x,y,.08,r/100,()=>seq(36,j=>{c.rotate(tau/36);dot(0,94,1.8,'#472a2c')}))
  }
  function braid(pts){
   for(const [col,d] of [['#441b30',11],['#d62737',8],['#ff9a83',2]])curve(col,d,...pts)
  }
  function floaters(kind){
   const snow=kind===5,fire=kind===2||kind===4;
   seq(Math.max(30,Math.floor(w/12)),j=>{
    const layer=noise(j+137),rise=fract(noise(j+7)+t*(.045+.15*layer));
    const x=noise(j+34)*(w+90)-45+34*sin(t*.86+j*3.1),y=(fire?1-rise:rise)*796-38;
    const r=(snow?4.6:fire?3:6)*layer+1;
    const col=snow?'#f6fdff':fire?'#ffb534':kind===0?'#ffb9ba':kind===3?'#cfff65':'#ffe49f';
    alpha(.5+.45*sin(j+rise*3),()=>{
     if(fire||kind===6)orb(x,y,r*4,col+'99');
     at(x,y,t+j,1,()=>dot(0,0,r,col,snow?r:r*(.12+.59*Math.abs(cos(t+j)))))
    })
   })
  }
  function room(bg=a.place,fx=.5,shade=.27){
   cover(bg,1.1+.075*z,fx+q*.043,.47);
   alpha(shade,()=>box(0,0,w,h,night));
   box(0,0,w,h,grad(0,h,'#07182c4d','#09172c00','#09172c00','#0a10309a'))
  }
  function shore(y,scale=1,light='#abffff'){
   for(let n=0;n<3;n++){
    const wave=x=>y+(n*36+sin(x*.024+t*1.9+n)*8+cos(x*.049-t*1.74+n)*5)*scale;
    const pts=[];for(let x=-10;x<=w+10;x+=9)pts.push([x,wave(x)]);
    poly([...pts,[w+14,h],[-12,h]],grad(y+n*36*scale-15,h,n===0?'#1eacb9ba':'#1463a499','#081a45'));
    poly(pts,null,light+'b5',2);
    seq(54,j=>{
     const x=fract(noise(j+n*50)-t*.045)*w,b=wave(x);
     dot(x,b+4+11*noise(j*3),1+14*noise(j*5),light+'a2',1.2)
    })
   }
  }
  function wake(x,y,r,phase,col='#fff4c6'){
   for(let n=0;n<3;n++){
    const a=fract(.58*phase+n/3);
    alpha((1-a)*.94,()=>ring(x,y,r*a,col,1.3+1.6*(1-a),r*a*.23))
   }
  }
  // One match cut carries the object from the handover into the next line
  // of dialogue. Keep the near shoulder and crest clear of the captions.
  function portrait(side=1,bg=a.place){
   room(bg,.46,.44);
   const upright=ease((810-w)/345);
   const actor=m+side*mix(154,71,upright)*k,sideX=m-side*Math.min(211,w*.293);
   const height=(548+76*z)*(1-.19*upright);
   orb(actor,312,370,'#ffcc737a');
   stamp(p<1.43||!a.reply?a.actor:a.reply,actor,380+32*(1-z)+4*sin(p*2),height,height,0,side>0);
   const rise=ease((p-.6)/1.95),cy=466-(154+145*upright)*rise+5*sin(p*2);
   const r=(94+29*rise)*k*(1-.28*upright);
   orb(sideX,cy,r*1.62,'#fff6cb99');
   alpha(rise,()=>{
    stamp(a.crest,sideX,cy,2*r,2*r,-.23+.24*rise);
    glint(sideX+.52*r,cy-.55*r,14,.2);
    seq(9,j=>{const ang=t*.74+j*2.4;star(sideX+1.14*r*cos(ang),cy+r*(.83*sin(ang)-.43),1+j%4)})
   });
   floaters(i)
  }
  function bellhaven(){
   if(part===0){
    room(a.place,.47,.08);
    const x=m+mix(365,-58,ease(p/2.23))*k,y=412-178*sin(pi*unit(p/2.25))+Math.sin(p*8)*3;
    const returnTrip=ease((p-2.29)/1.65),u=x+returnTrip*k*176,v=y-154*returnTrip;
    dot(x,482,(77+19*sin(p))*k,'#43223761',14);
    stamp(p<1.85||p>2.86?a.wing:a.pet,u,v,180*k,158*k,.28*sin(2.9*p),p>2.49);
    seq(8,j=>{const r=fract(t*.56+j*.163);orb(u+(p>2.49?-1:1)*r*130*k,v+73*r,5+7*(1-r),'#fbeeac91')});
    floaters(0);return
   }
   if(part===2)return portrait(1,a.inside);
   room(a.inside,.37,.48);
   at(m,300,.1*q,k*(.94+.17*z),()=>{
    if(alt)medallion(0,0,163);
    else{
     box(-183,-150,366,300,grad(-130,150,'#ffedbb','#ffcf76','#aa603d'));
     seq(33,j=>{const y=noise(381+j)*280-140;box(-167+53*noise(j),y,216+67*noise(j+11),1.2,'#622a2629')});
     braid([-226,112,-126,86,41,187,208,115])
    }
    const col=alt?'#ffd07b':'#352137';
    c.save();c.beginPath();c.rect(-150,-139,300*ease((p-.12)/2.08),296);c.clip();
    c.scale(alt?1:-1,1);
    poly([[-110,30],[13,34],[113,17],[70,68],[-72,70]],col);
    for(let j=-1;j<=1;j++){
     let x=j*60,y=j?-54:-102;
     box(x,y,4,126,col);
     poly([[x+11,y+9],[x+48,y+45],[x+33,9],[x+9,14]],col);
     poly([[x-6,y+19],[x-34,18],[x-5,16]],col)
    }
    for(let j=-2;j<=2;j++)curve(col,4,j*43-20,86,j*43-12,99,j*43+11,98,j*43+22,83);
    c.restore();glint(-140+271*ease((p-.12)/2.08),20,14)
   });floaters(0)
  }
  function coral(){
   if(part===2)return portrait(alt?1:-1,alt?a.place:a.inside);
   if(alt){
    room(a.place,.64,.12);
    stamp(a.boat,m+220*s,263,288,211,sin(t*2)*.05);
    shore(337,.78);
    const skip=ease((p-.34)/2.1),x=m+(part?-114:(212-skip*208))*k;
    if(part===0)stamp(p<1.84?a.wing:a.pet,x,376-sin(skip*pi)*157+sin(6*t)*8,207*k,207*k,.17*cos(t*3));
    else{
     const j=ease((p-.29)/2.4),y=440-219*sin(j*2.33);
     stamp(a.pet,x,343+sin(t*3.4)*13,141*k,141*k,0,true);
     at(m+38*k,y,-.61+j*6.72,k,()=>{
      ring(0,-60,34,night,21);ring(0,-60,34,brass(-60,36),13);
      box(-11,-29,22,131,brass(32,62));box(4,62,39,15,sun);box(6,83,26,12,sun);
      glint(20,-86,12)
     })
    }
    shore(435,.85);wake(m,463,165*k,t);
    seq(48,j=>{const a=fract(noise(j)+t*.92),b=(noise(j+48)-.5)*224*k;dot(x+b*a,459-sin(pi*a)*(88+noise(j+4)*69),1+noise(j)*4,'#ecffffac')});return
   }
   if(!part){
    room(a.place,.37,.25);stamp(p>1.5?a.reply:a.actor,m+37*s,365,565+f*60,570+f*60,-.03);
    floaters(1);return
   }
   room(a.inside,.3,.57);
   at(m,295,-.2+.12*z,k,()=>{
    poly([[-244,-141],[211,-132],[227,133],[-237,130]],grad(-150,150,'#336792','#08274b','#153456'),night,6);
    for(const y of [-109,91]){box(-236,y,453,19,brass(y,20));box(-234,y+28,447,3,sun)}
    medallion(-141,-2,66);star(-141,-3,27);
    const tip=-58+231*ease(p/2.73);
    for(let j=0;j<12;j++){
     const x=-58+j*19;
     if(x<=tip)poly([[x+8,24],[x,-(j%4===1||j%5===1?41:7)]],null,'#ffd889',5)
    }
    braid([tip,22,tip+68,127,213,-130,232,-37]);
    glint(tip,23,11)
   })
  }
  function cinder(){
   if(part===2){
    room(a.place,.37,.28);
    const d=Math.min(207-16*z,w*.255),size=Math.min(1,w/632);
    stamp(a.lio,m-d,339,491*size,521*size,-.05);
    stamp(p<1.73?a.actor:a.reply,m+d,303,523*size,559*size,.05,true);
    orb(m,474,234,'#ff9746d4');stamp(a.crest,m,502-67*z,144*k,144*k,.1*sin(p*2));
    glint(m,502-67*z-48*k,14);floaters(2);return
   }
   if(!part){
    room(a.place,.2,.21);
    stamp(a.kiln,m-165*s,368,445*k,465*k);
    orb(m-165*s,421,120+22*sin(t*6),'#ffac34d3');
    stamp(alt?a.actor:a.lio,m+122*s,386,535+f*48,515+f*48,-.03,true);
    floaters(2);return
   }
   room(a.inside,.5,.39);
   at(m,301,-.06+.12*z,k*(1+.13*z),()=>{
    box(-222,-146,444,302,'#511d28');
    for(const side of [-1,1]){
     const x=side*105;
     box(x-103,-157,206,290,grad(-157,133,'#f7c073','#ffecb3','#c28451'));
     for(let j=0;j<12;j++){
      const y=j*21-129;
      box(x-90,y,180,1.5,'#99413563');
      if(j>2&&j<9)continue;
      seq(11,v=>box(x-84+v*15,y-7,5+9*noise(v+j),3,'#663428b5'))
     }
     const a=ease((p-(side<0?.14:1.35))/1.25);
     if(alt){
      at(x,0,-.1,side<0?1:.67,()=>{
       dot(0,0,38,'#f58030');ring(0,0,38,'#c74e1d',4);
       seq(12,l=>{c.rotate(tau/12);if(l<12*a)poly([[0,-48],[0,-68-8*noise(l)]],null,'#dc4d1c',6)})
      })
     }else{
      for(let j=0;j<4;j++)box(x-56+j*29,-13,14,22+sin(j)*9,'#59313a');
      c.beginPath();c.ellipse(x,0,79,58,.12,0,tau*a);line('#b53322',4);
      glint(x+79*cos(a*tau),58*sin(a*tau),8)
     }
    }
    box(-4,-145,8,280,'#4f1c247a')
   });floaters(2)
  }
  function fern(){
   if(part===2)return portrait(-1,a.place);
   if(!part){
    room(a.place,.45,.17);
    stamp(a.well,m-69*s,321,496*k,481*k);stamp(a.tree,m+320*s,200,688,711);
    const near=m-74*s;
    wake(near,311,156*k,p*.77,'#f3ffa5');
    orb(near,303,104,'#76effea8');
    if(alt)stamp(a.yara,m+161*s,383,404*k,454*k,0,true);
    else stamp(a.actor,m+151*s,387,408*k,454*k,0,true);
    floaters(3);return
   }
   room(a.inside,.5,.39);
   if(alt){
    // A descending stair catches the light one riser at a time.
    for(let n=0;n<10;n++){
     const y=203+13*n+2.86*n*n,d=(94+n*13)*k,dx=m+sin(n*.53)*35*k;
     box(dx-d,y,2*d,31,grad(y,y+31,'#ae8344','#412d31'));
     box(dx-d,y,2*d,6,n/4<p?'#ffdf79':'#6b6d46');
     if(n/4<p)orb(dx,y,d,'#ffcb5c8f',27)
    }
    for(const side of [-1,1])for(let n=0;n<7;n++){
     const x=m+side*(177+n*28)*k;
     curve('#2b1d21',39,x,79,x-side*94,268,x+118*side,473,x+69*side,h);
     curve('#806236',8,x-8,79,x-side*96,268,x+110*side,473,x+65*side,h)
    }
    alpha(ease((p-1.46)/1.2),()=>{
     medallion(m,411,36);dot(m-6,416,5,night);dot(m+6,410,5,night);glint(m+19,393,14)
    })
   }else{
    const punch=Math.max(0,...[.45,.93,2.31,2.65,3.06].map(n=>1-Math.abs(n-p)*5));
    at(m,299,.03*q,k*(1+punch*.08),()=>{
     medallion(0,0,142);dot(0,0,111,grad(-111,111,'#188984','#082145'));
     seal(0,0,94,t*.15);orb(0,0,45+punch*125,'#9cfbe2');star(0,0,24);
     for(const n of [.45,.93,2.31,2.65,3.06]){
      const r=unit((p-n)/1.1);alpha((1-r)*Number(r>0),()=>ring(0,0,157+r*97,'#fff4ae',3))
     }
    })
   }
   floaters(3)
  }
  function voltage(){
   if(part===2)return portrait(alt?-1:1,a.place);
   if(!alt&&part===1){
    room(a.inside,.26,.38);orb(m,440,270,'#ffa12d9e');stamp(a.pot,m,342,386*k,336*k);
    for(let j=0;j<22;j++){
     const r=fract(p*.51+j/22),x=m+57*k+r*49*sin(p*4-r*7),y=217-154*r;
     orb(x,y,15+37*r,'#fff7d69b',18)
    }
    for(let j=0;j<3;j++){
     const f=fract(p*.67+j*.34);alpha(1-f,()=>ring(m-123*k,292,45*k+74*f,'#ffe490',2.5))
    }
    floaters(4);return
   }
   room(a.place,.45,alt?.24:.59);
   const drift=part?-f:f;
   for(let n=-6;n<=6;n++){
    const u=m+n*159-64*drift,y=402+sin(n*2)*39;
    stamp(a.home,u,y,191,179);
    for(let j=-1;j<2;j++){
     const shine=alt?1:1-ease((p-.25*n-.8)/1.01);
     orb(u+34*j,y-11,29*shine+1,'#ffda5bce');dot(u+34*j,y-11,2.5+2*shine,'#ffdf7d')
    }
   }
   if(!alt){
    stamp(a.mill,m+162*s,389,329*k,314*k);
    alpha(ease(p*.49)*.62,()=>box(0,0,w,h,'#05152f'));
    seq(14,n=>{
     const glow=ease((p-n*.15-1.13)/.52),x=m+w*(noise(7+n)-.5),y=421+noise(n)*54;
     orb(x,y,1+49*glow,'#ffbb4ac4');dot(x,y,1+4*glow,'#fff0b1')
    });floaters(4);return
   }
   const slope=x=>141-.16*(x-m);
   for(const d of [-7,4])poly([[0,slope(0)+d],[w,slope(w)+d]],null,night,5);
   const x=m+q*(part?-1:1)*Math.min(w*.26,291);
   at(x,slope(x),sin(p*3)*.042,k*.78,()=>{
    ring(0,0,18,night,8);ring(0,0,16,sun,3);box(-8,16,16,58,night);
    poly([[-139,87],[0,48],[139,87],[116,288],[0,310],[-116,288]],'#a53429','#3e2632',8);
    box(-111,93,222,114,grad(96,207,'#153654','#4e6172','#d78e36'));
    box(-122,207,244,16,brass(211,13));box(-132,80,264,14,sun);
    for(let j=-1;j<=1;j++){
     const y=169+(part?sin(t*6+j*2)*11:0);
     ring(j*64,y,24,'#392b3b',14);ring(j*64,y,24,sun,6);
     if(part)orb(j*64,y,53,'#ffdc5ba9')
    }
    box(-118,92,11,119,sun);box(107,92,11,119,sun);seal(0,260,28,t*.21)
   });floaters(4)
  }
  function snowcap(){
   if(part===2)return portrait(1,a.place);
   if(part===1){
    if(alt){
     room(a.place,.6,.45);
     at(m,297,-.06+.1*z,k,()=>{
      for(let n=-1;n<=1;n++){
       const y=n*102;
       box(-242,y-50,484,98,grad(y-49,y+49,'#5a3938','#ad6f47','#865033'));
       for(let j=0;j<28;j++){
        const x=-236+431*noise(77*j),v=y-46+93*noise(n*33+j);
        poly([[x,v],[x+33,v+1]],null,'#f9d28253',1.6)
       }
       for(const x of [-206,206]){dot(x,y,9,'#3b2630');dot(x,y,6,'#908577');box(x-6,y-2,11,3,night)}
      }
      c.save();c.beginPath();c.rect(-183,-48,361*ease(p/2.32),96);c.clip();
      c.font='bold italic 48px Georgia, serif';c.textAlign='center';
      c.fillStyle='#49212a';c.fillText('Keep going',0,18,339);
      c.fillStyle='#fedca6';c.fillText('Keep going',0,15,339);c.restore();
      braid([-288,168,-87,132,61,176,188,82,248,36,148,-43,286,-163]);
      glint(-164+332*ease(p/2.32),13,14)
     })
    }else{
     box(0,0,w,h,grad(0,h,'#a6cff3','#f2fff9','#a5dff5','#4787cc'));
     seq(184,n=>dot(noise(n)*w,noise(347+n)*h,2+noise(9*n)*8,'#faffff8e',1.4));
     for(let j=0;j<10;j++)for(let dx=-1;dx<=1;dx+=2){
      const age=unit((p-.17*j)/2.19),x=m+(dx*(57+4*j)+(-1)**j*15+sin(.5*j)*17)*k;
      const y=60+j*62+7*dx-97*f;
      at(x,y,.17*(-1)**j,k*(.63+j*.053),()=>{
       alpha(1-age,()=>{
        dot(2,4,17,'#ffffff',30);dot(1,0,17,'#67a0dc',30);
        dot(2,-7,15,'#4b79b2',19);
        for(let q=0;q<4;q++)box(-10,-17+q*7,20,3,'#77a8c9')
       });
       dot(1,1,1+17*age,'#fffafa66',1+29*age)
      })
     }
    }
    floaters(5);return
   }
   room(a.place,.49,.1);
   stamp(a.pine,m-304*s,295,368,429);stamp(a.spring,m+223*s,321,351*k,312*k);
   at(m,398,0,k,()=>{
    for(const x of [-157,136])box(x,-44,25,135,'#4f3132');
    for(let j=0;j<3;j++){
     const y=-126+j*49;
     box(-200,y,400,45,grad(y,y+45,'#c68553','#6a4537'));
     box(-200,y,400,7,'#d5ffff')
    }
    box(-225,24,450,27,'#482d35');box(-225,16,450,11,'#e4fffc');
    if(alt)braid([280,201,189,65,211,59,153,70,114,77,96,22,167,-38,221,-89,205,-85,293,-201])
   });
   if(!alt)stamp(a.actor,m-29*s,327,386*k,411*k,.02*cos(p));
   floaters(5)
  }
  function lamp(x,y,r,flicker=1){
   at(x,y,.08*sin(t*2.5),r,()=>{
    const gold=brass(-9,116);
    ring(0,-110,45,night,18);ring(0,-110,45,gold,10);
    poly([[-49,78],[-72,-59],[0,-92],[72,-59],[49,78],[0,95]],gold,night,5);
    poly([[-43,65],[-58,-47],[0,-58],[58,-47],[43,65],[0,74]],grad(-58,78,'#9a383a','#ed9d3b','#ffe396'),night,3);
    poly([[-77,-54],[0,-102],[77,-54],[0,-42]],gold,night,4);
    box(-59,71,118,14,night);box(-55,71,110,8,gold);
    dot(0,15,28+2*sin(p*6),'#fffcc1',49);box(-6,-44,12,119,gold);
    orb(0,23,147*flicker,'#ffb21cce');
    orb(0,31,51,'#fff9d8db')
   })
  }
  function gloam(){
   if(part===2)return portrait(alt?1:-1,a.place);
   room(part?a.place:a.inside,.43,.34);
   if(!part)stamp(a.spire,m+215*s,316,377,392);
   shore(440,.67,'#ffa0ec');
   const x=m+(alt?-72:76)*s,y=356-z*89;
   wake(x,471,186*k,t,'#ffc263');
   if(part&&alt){
    lamp(m-134*s,264,.81*k);
    for(let j=2;j>=0;j--){
     const b=ease((p-.54*j)/2.64),x=m+k*(192+j*40-234*b);
     const y=411+j*27-27*Math.max(0,sin(5*pi*b));
     dot(x,y+47,63*k,'#180f37ae',14);
     stamp(b>.9?a.pet:a.wing,x,y,(135-j*16)*k,(130-j*16)*k,.06*sin(5*pi*b));
     orb(x-27*k,y,42,'#faac60a1')
    }
   }else{
    const lens=part?1.45:1.04;
    lamp(x,y,k*lens,1+.09*sin(t*8));
    if(part){
     // Two tiny prints in the warm brass, like the two fingers in the story.
     for(const d of [-1,1]){
      const rise=ease((p-(d>0?1.3:.52))/.79);
      alpha(rise,()=>{
       const z=x+d*22*k;
       orb(z,y-94*k,54*k,'#ffec9ba3');star(z,y-94*k,11*k);
       ring(z,y-94*k,32*k*rise,'#fffcd3',1.7)
      })
     }
    }else{
     seq(18,n=>{
      const r=fract(t*.72+noise(n)),b=x+r*103*sin(n*1.26);
      star(b,y-250*r,4*(1-r),'#ffe19c')
     })
    }
   }
   floaters(6)
  }
  function summit(){
   if(part===2)return portrait(1,a.inside);
   if(!part){
    room(a.place,.52,.13);stamp(a.gate,m+101*s,315,467*k,408*k);
    stamp(a.friend,m-52*s,369,479,499);
    for(let d=-6;d<=6;d++){
     const x=m+(d+.5)*313*k-72*k*q;
     box(x-16,0,33,h,night);box(x-10,0,20,h,brass(299,298));
     ring(x,288,19,night,6);dot(x,288,12,sun)
    }
    if(alt){
     at(m+84*k,116+307*z,.25+t*2.8,k,()=>{
      ring(0,0,38,night,9);ring(0,0,38,sun,4);
      curve(sun,6,0,40,-38,30,15,-63,34,-21);
      glint(30,5,11)
     })
    }else braid([-80,351,m-w*.4,322+49*sin(p*3),m,441,m+225*s,351,m+312*s,342,w,471,w+100,278]);
    floaters(7);return
   }
   room(a.inside,.55,.51);
   if(!alt){
    const pull=Math.max(0,sin(p*pi*2))**2;
    const low=393-104*pull;
    for(let j=-7;j<8;j++){
     const x=m+j*157*k;box(x-13,0,26,h,'#332031');box(x-8,0,16,h,brass(311,410))
    }
    const pts=[-33,220,m-271*s,206+32*sin(4*p),m-191*s,low,m,low,m+211*s,low,w-113,245+48*cos(p*4),w+34,251];
    curve('#2d1020',49,...pts);curve('#b80d36',41,...pts);curve('#fc7048',9,...pts);
    medallion(m,low,41);star(m,low,16);glint(m-15,low-22,12)
   }else{
    at(m,300,0,k,()=>{
     const turn=ease((p-1.36)/2.24);
     for(const j of [-1,1])at(j*119,0,turn*j*2.10+(j>0?.24:0),1,()=>{
      seq(12,n=>{c.rotate(tau/12);box(-16,-136,32,51,'#2e1d28');box(-12,-133,24,49,brass(-111,39))});
      medallion(0,0,107);seal(0,0,77,.35)
     });
     at(-119,-310*(1-ease(p/1.36)),-turn*2.1,1,()=>{
      const spiral=[];seq(125,n=>{const r=11+n*.53;spiral.push([cos(n*.13)*r,sin(n*.13)*r])});
      poly(spiral,null,night,12);poly(spiral,null,sun,7);glint(41,14,15)
     });
     orb(0,0,25+145*turn,'#ffd543bf')
    })
   }
   floaters(7)
  }
  [bellhaven,coral,cinder,fern,voltage,snowcap,gloam,summit][i]()
 }
 return makeFeature({title,assets,lines,paint,duration:12,titleCard:false})
};

'use strict';
// The four high-island fires. All motion, even the wind in Mira’s whistle,
// is reconstructed from the playhead. Replays never look up the current party.
const campEastFilm=(i,choice=0,campPartner=34)=>{
 const j=i-4,alt=+choice===1,id=[16,4,26,18][j];
 const person=['Nell','Mira','Commander Sable','Kit'][j];
 const title=['An invention','The right sound','Off duty','Last watch'][j];
 const pal=Number.isInteger(campPartner)&&campPartner>=1&&campPartner<=282?campPartner:34;
 const assets={
  actor:'faces/'+id+'-0.webp',tent:'dawn/camp.webp',
  sky:['bg/5','bg/6','arena/6','bg/8'][j]+'.webp',
  close:['dawn/study','arena/5','story/7','story/8'][j]+'.webp',
  ...[
   alt?{mira:'travellers/4.webp',bay:'arena/0.webp'}:
    {mira:'travellers/4.webp',bay:'arena/0.webp',friend:(pal>=10?'roster/':'first/')+pal+'.webp'},
   {quiet:'faces/4-1.webp',laugh:'players/6.webp',hero:'faces/0-1.webp',laughing:'players/3.webp'},
   {lark:'dawn/ship.webp',nell:'faces/16-0.webp',copper:'story/5.webp'},
   {relief:'players/12.webp',town:'horizon/7.webp'}
  ][j]
 };
 const words=[
  alt?['Go on. Lift the lid. Mind the bent pin.','Beneath the arrow, Nell has engraved the way home.']:
   ['It points to whoever’s thinking of you. Try it.','Or… possibly whoever’s hungry.'],
  alt?['I’ll start. Oh! That was rather high.','You both stand on tiptoe to reach the last note.']:
   ['Give me the first two notes. Softly.','Mira’s third note trembles. You hold it together.'],
  alt?['That baby on the rescue boat? You’ve met her.','You should see what she can do with copper wire.']:
   ['We were meant to give the jars back.','Then we started keeping them. Every last one.'],
  alt?['A compass needle. Thin enough for a ninth spring.','The needle twitches in the practice lock. Click.']:
   ['Your ribbon! I can thread it through the spring.','Pull when you hear your name. I’ll be on the other end.']
 ][j];
 const lines=[[0,['Voltridge','Snowcap','Gloam Isle','Sunspire'][j],title],[4,person,words[0]],
  [8,j===1||j===0&&alt||j===3&&alt?'':person,words[1]],
  [12,person,[
   'I made it for Mira. She goes to the end of the pier at night.',
   'There. Now we’ve got one that’s ours.',
   'Look under the lantern at the top. There’s a catch on the left.',
   'I’ll leave the door open behind us. Poppy hates closed doors.'
  ][j]]];
 function paint({a,c,t,w,h,m,part,p,f,box,grad,poly,dot,fill,line,orb,stamp,cover,star,unit,ease,noise,fract,sea,sin,cos,pi,tau}){
  const k=Math.min(1,w/592),u=ease(f),gold='#ffcb62',cream='#fff6cb',ice='#93f8ff',ink='#371c35',night='#0c2441';
  const brass=grad(-110,120,'#fff9c1','#ef9c39','#af4623','#ffe8a1');
  function layer(x,y,s,r,draw){
   c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore()
  }
  function veil(q,draw){
   if(q<=0)return;
   c.save();c.globalAlpha*=unit(q);draw();c.restore()
  }
  function rim(x,y,r,col,b=3,ry=r){
   c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);line(col,b)
  }
  function shaft(x,y,a,b,col,d){poly([[x,y],[a,b]],null,col,d)}
  function gem(x,y,r,col=gold){
   dot(x,y,r,ink);dot(x,y-1,r*.77,col);dot(x-.21*r,y-.26*r,.27*r,cream)
  }
  function trail(x,y,a,b,g,d,e,r,col,width){
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,g,d,e,r);line(col,width)
  }
  function sky(pic,shade,z=1){
   cover(pic,z+.12*u,.44+.08*u,.5);box(0,0,w,h,shade)
  }
  function nightSky(){
   for(let n=0;n<78;n++){
    const x=w*noise(n+53),y=301*noise(n+78),size=(.6+.5*sin(3*t+n))*(n%7===1?4.6:1.9);
    if(n%7===1)star(x,y,size,cream);else dot(x,y,size,'#d5eaffae')
   }
  }
  function drift(){
   for(let n=0;n<60;n++){
    const down=j===1,phase=fract(noise(n)+t*(.046+.149*noise(n+37)));
    const x=w*noise(n+372)+38*sin(t*1.2+n),y=down?phase*720:543-phase*570;
    const r=(.52+sin(phase*pi))*(.85+noise(n+42)*1.5),col=down?'#e5feffd5':'#ffbf61ca';
    if(n%6===1)orb(x,y,r*6,down?'#a7ffff91':'#ff7049a8');
    dot(x,y,r,col,down?r:r*1.7)
   }
  }
  function flames(x,y,size){
   const heat=.97+.054*sin(18*t);
   layer(x,y,size,0,()=>{
    orb(0,-74,230*heat,'#ff6b08df',191);
    for(let n=0;n<7;n++){
     const e=t*(5+n*.72)+n,top=45+(1- Math.abs(n-3)/4)*(74+sin(e)*33),x=(n-3)*15;
     for(let g=0;g<3;g++){
      const l=top*(1-.25*g),r=25-5*g;
      c.beginPath();c.moveTo(x-r,0);
      c.bezierCurveTo(x-r-18,-l*.4,x+17*sin(e),-l*.49,x+16*sin(e+.9),-l);
      c.bezierCurveTo(x+15,-l*.49,x+r+16,-l*.33,x+r,0);
      fill(['#ff4c1696','#ffaf29ee','#fff49a'][g])
     }
    }
    for(const d of [-1,1])layer(0,0,1,.18*d,()=>{
     shaft(-91,0,91,0,'#271729',33);shaft(-90,-4,90,-4,'#6f3026',20);
     for(let n=0;n<7;n++)shaft(-84+n*24,-8,-69+n*24,-10,'#f87326',2+n%3)
    });
    orb(0,-15,120,'#fff894ba',58)
   })
  }
  function table(y){
   box(0,y,w,h-y,grad(y,h,'#c66836','#67292c','#180f23'));
   for(let l=0;l<8;l++){
    const z=y+8*l+5*l*l;
    box(0,z,w,4,'#41202c');box(0,z+4,w,1.5,'#ffa957');
    for(let n=0;n<13;n++)dot(w*noise(n+l*15),z-3-noise(l+n)*(4+3*l),w*noise(l+n)*.092,'#fdbc5c48',1.3)
   }
  }
  function face(im,x,base,size,mirror=false,tilt=0){
   const y=base-size*.5+sin(2.4*t)*2;
   orb(x,y,size*.81,'#ffbf54bd');
   stamp(im,x,y,size*1.12,size,tilt,mirror);
   orb(x,base,size*.74,'#fa762664',size*.46)
  }
  function camp(){
   sky(a.sky,['#13133073','#04122f39','#0b0e3369','#2310439f'][j]);
   nightSky();
   if(j===0)veil(.43*Math.max(0,cos((p-1.25)*3))**22,()=>box(0,0,w,h,'#caeaff'));
   const base=446;
   stamp(a.tent,m+(168+19*u)*k,base-152*k,375*k,359*k);
   face(j===1?a.quiet:a.actor,m-(152+16*u)*k,base+12,(376+51*u)*k,false,.023*sin(2*t));
   box(0,base,w,274,grad(base,720,'#3f1c28','#0c1127'));
   flames(m+46*k,457,1.14*k);
   const prop=[()=>beacon(m-54*k,461,.44*k,.5+.45*sin(2*t)),()=>{},
    ()=>bottle(m-64*k,453-46*k,.39*k,.55),()=>lock(m-69*k,459-45*k,.45*k,0)][j];
   prop();orb(m+11*k,446,407*k,'#ff611f4f',191)
  }
  function cog(x,y,r,theta,count){
   layer(x,y,1,theta,()=>{
    for(let n=0;n<count;n++){
     box(-r*.094,-1.12*r,.188*r,.31*r,gold);c.rotate(tau/count)
    }
    dot(0,0,r,brass);dot(0,0,.78*r,'#361e2c');
    rim(0,0,.96*r,cream,1.8);
    for(let l=0;l<6;l++){
     shaft(0,0,.8*r,0,gold,.125*r);c.rotate(tau/6)
    }
    gem(0,0,r*.295)
   })
  }
  function beacon(x,y,s,turn){
   layer(x,y,s,0,()=>{
    dot(0,0,121,'#29172b9e',19);
    for(let q of [-1,1]){
     const b=turn*q;
     const g=c.createLinearGradient(0,0,b*742,0);g.addColorStop(0,'#fffea6f5');g.addColorStop(1,'#ffe48200');
     poly([[0,-178],[b*742,-260],[b*742,-100],[0,-157]],g)
    }
    poly([[-64,-2],[-38,-140],[38,-140],[64,-2]],grad(-125,-8,cream,'#eba44e'),ink,6);
    for(let q=0;q<2;q++)poly([[-43-10*q,-116+53*q],[42+9*q,-91+53*q],[45+9*q,-61+53*q],[-48-9*q,-85+53*q]],'#cc403b');
    for(const [r,h] of [[68,0],[53,-133],[51,-201]]){
     shaft(-r,h,r,h,ink,19);shaft(-r,h-2,r,h-2,gold,11);shaft(-r,h-5,r,h-5,cream,2)
    }
    box(-40,-195,80,54,'#ffb728');
    for(let q=-2;q<=2;q++)shaft(20*q,-193,20*q,-139,ink,4);
    poly([[-59,-206],[0,-244],[59,-206]],'#147174',ink,6);gem(0,-246,10);
    poly([[-18,-10],[-18,-36],[0,-46],[18,-36],[18,-10]],night,ink,4);
    gem(11,-26,4);orb(0,-168,109,'#ffcf3cfa');dot(0,-168,21,cream);star(0,-168,24+4*sin(t*7))
   })
  }
  function invention(){
   if(part===3){
    sky(a.bay,'#081b52a6',1.39);nightSky();
    sea(304,3,4);sea(382,7,7);
    const x=m+46*k;
    poly([[x-75*k,317],[x+75*k,317],[x+405*k,690],[x-405*k,690]],grad(317,690,'#a67155','#170f26'));
    for(let n=0;n<9;n++){
     const y=318+12*n+n*n*2,r=(76+(y-317)*.88)*k;
     shaft(x-r,y,x+r,y,'#301936',2+n*.55);
     for(const d of [-1,1])if(n%3===0)shaft(x+r*d,y+10,x+r*d,y-69-7*n,'#231632',k*(14+2*n))
    }
    const h=k*(153+48*u);
    stamp(a.mira,x,346-h*.46,h,h,.025*sin(2*t),true);
    orb(m-260*k,222,343*k,'#ffc3509b');
    const target=x-79*k+137*k*ease(f*1.55);
    poly([[0,155],[target,223],[target,313],[0,207]],'#ffec844c');orb(target,270,93*k,'#ffefa185');
    return
   }
   sky(a.close,'#251236ac',1.31);
   if(!alt){
    if(part===1){
     table(381);beacon(m,441,(1.2+.24*u)*k,cos(5.44*u+.85));
     for(let d of [-1,1])cog(m+224*k*d,417,k*36,.44*t,13)
    }else{
     const x=m+k*(192-84*u),r=(289+28*u)*k;
     table(394);beacon(m-169*k,441,k*.94,1-.47*u);
     dot(x,414,r*.43,'#240f2a86',15);
     stamp(a.friend,x,419-r*.45-43*k*sin(pi*ease(p/1.65)),r,r,.12*sin(3*t));
     const bread=m-21*k;
     dot(bread,432,54*k,'#ffeac4',16*k);
     dot(bread,432-21*k,41*k,gold,24*k);
     for(let n=-1;n<=1;n++)shaft(bread+(n*16-5)*k,432-32*k,bread+(n*16+3)*k,432-21*k,cream,4*k);
     orb(x,306,234*k,'#ffffa083');star(bread,372,7+6*sin(4*t))
    }
    return
   }
   table(251);
   layer(m,273,k*(part===1?1.02+.057*u:1.22+.14*u),.19-.32*u,()=>{
    dot(0,0,176,ink);dot(0,0,170,brass);rim(0,0,163,cream,3);
    dot(0,0,149,night);rim(0,0,144,gold,2);
    for(let n=0;n<12;n++){
     gem(157*cos(tau*n/12),157*sin(tau*n/12),7);
     shaft(0,137,0,129,cream,2);c.rotate(tau/12)
    }
    const q=part===1?u:1;
    cog(-66-74*q,-37,59,2*t,16);cog(33+95*q,6,48,-2.43*t,13);
    cog(-18,76+65*q,55,2.2*t,15);
    veil(q,()=>{
     dot(0,0,116,'#13395a');rim(0,0,114,gold,3);
     for(let n=0;n<5;n++){
      const x=-73+39*n,y=47*cos(n*2.07);
      dot(x,y,23+n%2*9,'#56aaa2',19);rim(x,y,24+n%2*9,gold,1.4,20)
     }
     const path=part===1?0:ease(p*.41);
     for(let n=0;n<=42*path;n++)if(n%2===0)dot(-74+3.7*n,47*cos(n*.197),3,cream);
     star(-74+155*path,47*cos(8.26*path),14,cream)
    });
    const theta=part===1?11.4*u:11.4+ease(p*.5)*.74;
    layer(0,0,1,theta,()=>{
     poly([[98,-12],[98,12],[-114,0]],'#d14631',ink,3);
     poly([[-111,0],[0,-12],[0,12]],gold);
     gem(0,0,13);shaft(0,0,-5,-8,cream,4)
    })
   })
  }
  function snow(){
   sky(a.close,'#0a164390',1.06+.018*part);nightSky();
   const dual=part===3||part===2&&alt,solo=part===1?alt:true;
   const z=(dual?301:398)*k;
   const note=(x,y,r,q,shade)=>{
    layer(x,y,r,.15+.18*sin(t*2),()=>{
     orb(0,0,81,shade+'9d');
     for(let a=0;a<2;a++){
      const col=a?cream:shade;
      dot(0,0,a?12:16,col,a?8:11);shaft(10,0,10,-51,col,a?6:11);
      trail(10,-51,16,-42,35,-44,28,-21,col,a?5:9)
     }
    });
    veil(1-q,()=>rim(x,y-18,29+84*q,shade,3))
   };
   const lift=alt&&part===2?(44*ease(p*1.5)+9*sin(t*7))*k:0;
   if(dual){
    face(part===3?a.laughing:a.hero,m-142*k,460-lift,z,false,-.08*u);
    face(part===3?a.laugh:a.quiet,m+142*k,460-lift,z,true,.08*u)
   }else{
    face(solo?a.quiet:a.hero,m+(solo?119:-119)*k,483,z,solo,.055-.11*u)
   }
   const fadeAt=(dual?460-lift:483)-62*k;
   box(0,fadeAt,w,h-fadeAt,grad(fadeAt,fadeAt+61*k,'#21143200','#071832'));
   const near=part===1?(solo?-1:1):-1;
   for(let l=0;l<6;l++){
    const r=l*1.35+2.7*t;
    const y=part===3?120:part===2?161:251;
    trail(m-313*k,y+41*sin(r),m-117*k,y-110,m+123*k,y+69,m+325*k,y-44*cos(r),'#8efffb49',1+l*.7)
   }
   if(part===1){
    for(const [ix,start] of [[0,.8],[1,2.1]]){
     const q=unit((p-start)/1.28);
     veil(ease(.5+(p-start)*2.2),()=>{
      const x=m+near*k*(18+(ix?94:194)*q),y=277-(ix?118:79)*q+10*sin(q*pi);
      note(x,y,.87*k+.32,q,ix?gold:ice)
     })
    }
   }else if(part===2){
    const q=ease((p-.4)/2.4);
    const x=m+(alt?0:-122)*k+(1-q)*37*k*sin(12*t),y=215-63*q+19*(1-q)*cos(t*9);
    note(x,y,1.4*k,q,ice);
    for(let n=0;n<8;n++)star(x+sin(n*2)*90*k,y-20+cos(n*2)*86*k,8*q,cream)
   }else{
    for(let n=0;n<3;n++){
     const y=145-sin(n*1.57)*40,theta=sin(t*3+n);
     const pulse=1-ease(Math.abs(p-[.244,.87,1.498][n])/.47);
     note(m+92*(n-1)*k,y+theta*5-14*pulse,(.79+.42*pulse)*k,1,[ice,gold,'#ffb8c3'][n])
    }
    flames(m,525,.83*k)
   }
  }
  function bottle(x,y,s,shine){
   layer(x,y,s,0,()=>{
    dot(0,122,108,'#210f2daa',21);
    c.beginPath();c.moveTo(-59,-107);c.lineTo(-59,-78);
    c.bezierCurveTo(-120,-66,-94,48,-93,89);c.bezierCurveTo(-91,140,91,140,93,89);
    c.bezierCurveTo(94,48,120,-66,59,-78);c.lineTo(59,-107);c.closePath();
    fill(grad(-106,128,'#5197c7ab','#04315ba5','#0573aab3','#a9fff386'));line('#a1ffef',4);
    rim(0,91,88,'#9afffd',3,21);
    for(const n of [-1,1])trail(n*59,-56,n*89,-39,n*85,63,n*66,82,'#d0fffd99',n===-1?10:4);
    for(const v of [-1,0,1])shaft(-65,-107+11*v,65,-107+11*v,'#94fef5',6);
    if(shine>0){
     veil(shine,()=>{
      orb(0,14,134,'#ffbb28ee');orb(0,12,68,'#ffd74af3');
      const r=30+6*sin(t*6);
      star(0,10,r,cream);rim(0,10,r*1.61,'#ffe692c9',2);
      for(let n=-7;n<=7;n++){
       const y=4+9*Math.abs(sin(9*t+n*1.24));
       shaft(10*n,-41-y,10*n,-41+y,cream,3)
      }
     })
    }
    layer(0,-122-Math.max(0,shine-.72)*210,.99,Math.max(0,shine-.72)*.89,()=>{
     box(-53,-16,106,34,'#77332a');box(-50,-16,95,27,'#ce753b');dot(0,11,52,'#894633',8);
     dot(0,-15,55,gold,12);rim(0,-15,54,ink,3,12)
    })
   })
  }
  function lantern(x,y,s,q){
   layer(x,y,s,0,()=>{
    orb(0,0,244,'#ff892fba');
    rim(0,-140,37,gold,8);
    poly([[-91,-86],[-29,-142],[29,-142],[91,-86]],brass,ink,5);
    poly([[-74,-91],[-56,95],[56,95],[74,-91]],grad(-100,100,'#ff8b10','#ffffd2','#ffb62b'),ink,8);
    for(const d of [-1,1]){
     shaft(56*d,-87,40*d,98,ink,6);
     shaft(83*d,-87,83*d,89,ink,11);
     shaft(83*d,-87,83*d,89,gold,5)
    }
    for(const y of [-90,91]){
     shaft(-98,y,98,y,ink,25);shaft(-98,y-2,98,y-2,brass,16)
    }
    box(-66,103,132,19,ink);
    const x=-44-45*q;
    shaft(-46,118,x,145-q*24,gold,13);gem(x,147-q*24,14);
    orb(x,147-q*24,64,'#6deafef1');star(x-9,138-q*24,14,cream);
    orb(0,0,123,'#ffe448f2');star(0,-6,36,cream)
   })
  }
  function rescue(){
   if(part===1){
    sky(a.close,'#0f123d81');
    const z=m-106*k,deck=373-82*k;
    sea(354,2,6);sea(431,4,9);
    stamp(a.lark,z,deck-12*sin(t*2),393*k,326*k,.061*sin(t*2));
    const q=ease((p-.48)/1.24);
    bottle(m+125*k,323,k*(.96+.15*u),.27+.43*q);
    const x=z+q*231*k,y=deck+17-113*sin(q*pi);
    veil(1-ease((p-1.9)/.56),()=>{orb(x,y,71,'#ffe569ef');star(x,y,17,cream)});
    return
   }
   if(part===2){
    sky(alt?a.copper:a.close,alt?'#22102f8a':'#040a24ae',1.22);
    if(alt){
     face(a.nell,m+121*k,446,357*k,true,-.05+u*.12);
     table(436);bottle(m-126*k,436-107*k,k*.87,.64+.36*ease((p-1.3)*1.38));
     const tip=unit((p-1.45)*.56);
     layer(m-133*k,436-291*k,k,0,()=>{
      for(const [col,d] of [[ink,11],['#ff934f',6],[cream,2]]){
       c.beginPath();for(let n=0;n<=tip*119;n++){
        const q=n/119;
        c.lineTo(286*q+39*sin(q*6*pi),-58*sin(pi*q)+49*cos(q*6*pi))
       }line(col,d)
      }
      const x=286*tip+39*sin(tip*6*pi),y=-58*sin(pi*tip)+49*cos(tip*6*pi);
      orb(x,y,61,'#ff8a21f0');star(x,y,16)
     })
    }else{
     for(let row=0;row<3;row++){
      const y=167+142*row,s=k*(.39+row*.11);
      for(let n=-4;n<5;n++){
       const x=m+154*s*n*1.65;
       bottle(x,y-119*s,s,.64-.62*ease((p-.31*row-.24*Math.abs(n)-.4)*1.6))
      }
      box(0,y,w,19,grad(y,y+19,gold,'#723b25','#27152c'))
     }
    }
    return
   }
   sky(a.sky,'#10133989');nightSky();
   face(a.actor,m+118*k,467,(331+39*u)*k,true,.04*u);
   table(432);
   lantern(m-149*k,430-171*k,k*(.86+.22*u),ease((p-1.45)*3))
  }
  function lock(x,y,s,open){
   layer(x,y,s,0,()=>{
    layer(0,-68-31*open,1,.46*open,()=>{
     for(const [col,b] of [[ink,36],[gold,27],[cream,6]]){
      c.beginPath();c.moveTo(-62,41);c.lineTo(-62,0);c.arc(0,0,62,pi,tau);c.lineTo(62,41+26*open);line(col,b)
     }
    });
    poly([[-96,-59],[96,-59],[104,47],[0,106],[-104,47]],brass,ink,8);
    poly([[-81,-42],[81,-42],[85,36],[0,85],[-85,36]],night,cream,3);
    for(const d of [-1,1])gem(68*d,-23,9);
    ringLock(0,10,46,open);
    if(open){orb(0,-85,102,'#fdd360bc');star(75,-79,21*open)}
   })
  }
  function ringLock(x,y,r,q){
   layer(x,y,r/46,q*pi*.5,()=>{
    dot(0,0,46,brass);rim(0,0,42,cream,2);dot(0,-6,15,ink);
    poly([[-6,1],[6,1],[12,28],[-12,28]],ink)
   })
  }
  function ribbon(x,y,g){
   for(const [col,d] of [[ink,32],['#c72239',25],['#ff5664',15]]){
    trail(x,y,x-166,12-25*g,-155,226+15*g,-392,88,col,d)
   }
  }
  function spring(x,y,n){
   layer(x,y,1,0,()=>{
    for(const [col,d] of [[ink,17],['#cf7942',12],[cream,4]]){
     c.beginPath();
     for(let q=0;q<=232;q++){
      const angle=q/232*5*tau;
      c.lineTo(-106+212*q/232+16*sin(angle),-41*cos(angle+n))
     }
     line(col,d)
    }
   })
  }
  function watch(){
   if(part===3){
    sky(a.town,'#6d1d4048',1.49);
    const q=ease((p-.3)/2.51);
    for(const d of [-1,1]){
     layer(m+d*(12+193*q)*k,0,1,0,()=>{
      c.scale(d,1);box(0,0,w,h,'#3b1b30');
      for(let n=0;n<12;n++){
       const x=11+n*64;
       box(x,0,58,h,grad(0,562,'#934235','#552735','#34192e'));
       for(let y=0;y<2;y++)gem(x+27,92+275*y,6)
      }
      shaft(0,0,0,h,gold,9);rim(54,273,27,gold,9)
     })
    }
    orb(m,231,327*k,'#fff2afc7');face(a.relief,m-78*k,486,(403+22*u)*k,false,.02*sin(t*2));
    box(0,486-70*k,w,h,grad(486-70*k,486,'#14112800','#141128'));return
   }
   sky(a.close,'#23132e96',1.2);table(314);
   if(part===1){
    layer(m,283,k*(1.05+.16*u),-.15+.3*u,()=>{
     if(!alt){
      spring(0,0,6*u);
      const x=-176+338*ease((p-.25)*.43);
      ribbon(x,0,sin(3*t));
      for(let n=0;n<5;n++){
       const z=-94+42*n;
       trail(z,-41,z-18,-22,z,27,z+20,41,ink,15);trail(z,-41,z-18,-22,z,27,z+20,41,gold,10)
      }
      star(x,0,14);gem(x,0,8)
     }else{
      dot(0,0,142,brass);dot(0,0,128,night);
      for(let n=0;n<32;n++){
       shaft(0,117,0,n%4===0?84:109,gold,n%4===0?5:2);c.rotate(tau/32)
      }
      layer(0,-69*ease((p-2.7)*1.6),1,3.5*u+.48*sin(7*t)*(1-u),()=>{
       poly([[-114,0],[0,-17],[0,17]],cream);poly([[114,0],[0,-17],[0,17]],'#fc4234');
       gem(0,0,17);star(-109,0,11)
      })
     }
    })
   }else{
    const q=ease((p-2.5)*5);
    layer(m,301,k*(1+.14*u),.12-.12*u,()=>{
     lock(21,-4,1.16,q);
     if(!alt){
      const x=24-44*q;ribbon(x,9,sin(6*t));layer(-113,21,.67,-.34,()=>spring(0,0,p*5))
     }else{
      layer(21,6,1,1.15+.08*sin(19*t)*(1-q)+q*.8,()=>{
       poly([[0,0],[115,-11],[210,0],[115,11]],cream,ink,3);poly([[115,-11],[210,0],[115,11]],'#f53445');gem(115,0,13)
      })
     }
     veil(1-ease((p-2.7)*2),()=>{for(let n=0;n<5;n++)star(100+31*sin(n*3),-74+52*cos(n*3),q*11)})
    })
   }
  }
  if(part===0)camp();
  else [invention,snow,rescue,watch][j]();
  drift()
 }
 return makeFeature({title,assets,lines,paint,duration:16,stills:[2.5,6.56,11.04,14.8]})
};

'use strict';
// Each reel is a function of the recorded choice and the playhead alone.
// A replay never visits the map or advances weather, quest or battle state.
const eastFilm=(i,choice=0)=>{
 choice=Number(choice);
 const j=i-4,boss=[46,41,49,48][j],young=[34,28,32,45][j];
 const title=['The Blue Needle','Six Boats Clear','The Ninth Name','Behind the Brass Plate'][j];
 const assets={
  hall:['story/5','story/7','arena/6','story/8'][j]+'.webp',
  sky:['bg/5','arena/5','arena/11','arena/7'][j]+'.webp',
  rest:'roster/'+boss+'.webp',strike:'roster/'+boss+'-attack.webp',little:'roster/'+young+'.webp',
  ...[
   {sea:'dawn/squall.webp',chick:'roster/10.webp',wing:'roster/10-attack.webp'},
   {mast:'dawn/ship.webp',sea:'dawn/squall.webp',mira:'faces/4-2.webp',look:'faces/4-3.webp',
    dark:'roster/49-coil.webp',chick:'roster/10.webp',orlo:'players/18.webp'},
   {dark:'roster/49-coil.webp',chick:'roster/10.webp',orlo:'players/18.webp',twin:'roster/50.webp',lamp:'architecture/lamp.webp'},
   {twin:'roster/50.webp',cry:'roster/50-attack.webp'}
  ][j]
 };
 const lines=[
  [0,['Copper engine','Mirror glacier','Lantern hollow','Prism vault'][j],title],
  ...[
   [[4,'Nell',choice?'Even the wax copy makes that needle jump.':'Look! The blue needle’s following the recording.'],
    [8,'Captain Ada','Do not start the test.'],
    [12,'Captain Ada','The young are still crossing!'],
    [16,'Captain Ada','This is Captain Ada of the Lark.'],
    [20,'Nell','The cable’s around Arcadder. Wake it before we cut the power!']],
   [[4,'Mira',choice?'There’s that red thread again.':'Wait. I can hear Mum again.'],
    [8,'Captain Ada','Six boats clear. I can draw the wave north.'],
    [12,'Captain Ada','Orlo, take Mira home. Keep the red channel clear.'],
    [16,'Mira','That last boat… something was carrying us.'],
    [20,'Mira','Rimefang kept the tracks clear. All winter.']],
   [[4,'',choice?'You let the lantern go dark.':'Mira lets the lantern go dark.'],
    [8,'','A name rises from the water. The ninth entry in the log.'],
    [12,'Mira','Umbrelune. You carried our boat to shore.'],
    [16,'Mira','Your twin is still up there. Orison’s holding the gate.'],
    [20,'Mira','Let us help. We’ll show you we’re ready.']],
   [[4,'','Your scarf pin turns in the brass plate.'],
    [8,choice?'Kit':'Mira',choice?'I’ve got the spring. Through the hatch, quick!':'It’s opening! Stay close.'],
    [12,'','On the other side, Orison bears the weight of the gate.'],
    [16,'','Four storm locks. Four keys at the lighthouse.'],
    [20,'','Helioryx stands between you and the locks.']]
  ][j]
 ];
 function paint({c,a,t,w,h,m,part,p,f,box,line,fill,poly,dot,orb,grad,stamp,cover,star,seal,unit,ease,mix,noise,fract,sin,cos,pi,tau}){
  const k=Math.min(1,w/581),u=ease(f),gold='#ffdf8f',light='#fff9d8',ice='#9afaff';
  function at(x,y,scale,angle,draw){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()
  }
  function fade(alpha,draw){
   if(alpha<=0)return;
   c.save();c.globalAlpha*=unit(alpha);draw();c.restore()
  }
  function back(im,tint,zoom=1.08,pan=.5){
   cover(im,zoom+.11*u,pan+.03*sin(f*pi),.45);
   box(0,0,w,h,tint)
  }
  function ring(x,y,r,col,b,ry=r){
   c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);line(col,b)
  }
  function motes(col,snow=false){
   for(let l=0;l<90;l++){
    const q=noise(l+317),r=(1+q*3)*(.77+.23*sin(t*4+l));
    const x=w*fract(noise(l+9)+.035*sin(t+l)+t*(snow?.037:.006)),y=h*fract(noise(l+61)+(snow?1:-1)*t*(.024+.097*q));
    if(l%7===0)orb(x,y,8*r,col+'68');
    if(l%4===0)star(x,y,r*1.7,col+'db');else dot(x,y,r,col+'af',snow?r:r*1.4)
   }
  }
  function rain(){
   for(let n=0;n<140;n++){
    const y=fract(noise(n+78)+t*(.66+.69*noise(n+2)))*810-40,x=fract(noise(n)-t*.27)*(w+40);
    poly([[x,y],[x-7-noise(n)*6,y+19+noise(n)*18]],null,'#ccf8ff6c',.6+noise(n)*1.9)
   }
  }
  // The two rescue memories use the same boat, with the hidden passenger
  // revealed on the second visit to this stretch of water.
  function tide(y,amp,col,phase=0){
   const wave=x=>y+amp*(.57*sin(x*.023+t*2+phase)+.27*sin(x*.056-t*2.8)+.3*sin(x*.01-t*3+phase));
   const rim=[];
   for(let x=-8;x<=w+10;x+=7)rim.push([x,wave(x)]);
   poly([...rim,[w+10,h+60],[-8,h+60]],grad(y-amp,h+60,col,'#09142e'));
   poly(rim,null,'#c7ffff88',3);
   for(let n=0;n<65;n++){
    const x=w*fract(noise(n+9)+t*.051),z=noise(n+55);
    dot(x,wave(x)+z*z*98,3+noise(n)*22,n%4?'#d6f9ff52':'#edfcff9a',.6+noise(n+88)*1.5)
   }
  }
  function raft(x,y,q){
   at(x,y,q,.068*sin(2.5*t),()=>{
    for(let l=-1;l<=1;l++){
     if(!l&&a.orlo){
      stamp(a.orlo,-3,-65,116,116,-.04,true);
      // A baby bundled in the red scarf, tucked against Orlo's coat.
      at(-11,-38,1,-.37,()=>{
       dot(0,0,41,'#9c1937',19);dot(-21,-8,20,'#ff5342');
       dot(-21,-8,14,'#ffbf91');dot(-26,-9,1.8,'#381933');dot(-16,-9,1.8,'#381933');
       poly([[-15,3],[15,-19],[35,-8],[16,14],[-12,15]],'#fe5140','#ffc169',2)
      })
     }else stamp(a.chick,l*(a.orlo?81:66),-37+4*sin(t*4+l),l?68:89,l?68:89,.07*sin(t*4+l),l===-1)
    }
    poly([[-134,-20],[-20,-5],[134,-22],[97,20],[40,31],[-89,25]],grad(-23,29,'#ffcb64','#a45228','#442038'),'#412230',5);
    poly([[-132,-20],[-12,-7],[133,-22]],null,'#ffe199',7);
    for(let l=-1;l<=1;l++)dot(l*77,4,4,'#ffdb7e')
   })
  }
  function rescue(shadow){
   const q=Math.min(1.18,w/570),x=m+(73-158*u)*q;
   const y=463-55*ease(2*f)+10*sin(2.2*t);
   const lift=ease((f-.05)*2.9);
   tide(y+q*(-13-61*lift),18,shadow?'#084c74':'#662268');
   orb(x,y,370*q,shadow?'#72f9ff93':'#ffe0a5ae',224*q);
   at(x,y,q,-.045*sin(t*2),()=>{
    stamp(a.dark,0,22+100*(1-lift),490,330);
    if(shadow)orb(0,0,365,'#061430fa',258);
    raft(42,-102+103*(1-lift),.79)
   });
   tide(y+42*q,15,shadow?'#125d83':'#402375',1);
   for(let n=0;n<58;n++){
    const r=fract(t*.89+noise(n)),d=n%2?-1:1;
    dot(x+d*q*(163+r*noise(n+19)*151),y+47-r*(1-r)*q*noise(n+92)*399,noise(n)*2+.9,'#b0ffffbf',2+noise(n)*4)
   }
  }
  function ribbon(x,y,q,flip=false){
   at(x,y,q,flip?pi:0,()=>{
    const upper=[],lower=[];
    for(let z=0;z<=198;z+=6){
     const a=z/198,dy=sin(a*8-t*4)*16*a+14*a;
     upper.push([z,dy-50*(1-a)]);lower.unshift([z,dy+50*(1-a)])
    }
    poly([...upper,...lower],grad(-45,45,'#ff955a','#f12738','#8d112e'),'#ffbb76',2);
    poly([[20,-24],[50,0],[20,24],[35,0]],'#ffedaf');
    poly([[0,-80],[0,152]],null,'#71374a',14);poly([[-3,-81],[-3,152]],null,gold,5);
    dot(0,-83,11,'#df843b');dot(-3,-86,6,light)
   })
  }
  // Clockwork. All gears turn from the same shaft, including the small
  // counter-rotating pinions around each of the four lighthouse locks.
  function gear(x,y,r,rot){
   at(x,y,r/100,rot,()=>{
    const pts=[];
    for(let n=0;n<72;n++){
     const b=tau*n/72,l=n%4<2?118:99;
     pts.push([l*cos(b),l*sin(b)])
    }
    poly(pts,grad(-110,110,'#ffe697','#bc6432','#733741','#ffcd66'),'#301634',5);
    dot(0,0,84,'#391f35');ring(0,0,86,gold,3);
    for(let l=0;l<6;l++){c.rotate(pi/3);poly([[0,22],[0,80]],null,'#cf7838',14)}
    dot(0,0,31,'#f4ae4f');dot(0,0,20,'#402036');dot(3,-4,9,'#a35532')
   })
  }
  function cord(y,bend,lit){
   const height=x=>y+bend*sin((x-m)*.006-t*.9);
   const path=[];
   for(let x=-15;x<w+26;x+=9)path.push([x,height(x)]);
   for(const [col,b] of [['#180f2e',35],['#813420',29],['#db6934',19],['#ffd06b',8]])poly(path,null,col,b);
   c.save();c.setLineDash([3,8]);poly(path,null,'#4b2037a2',29);c.restore();
   if(lit){
    const x=w*fract(t*.49+y);
    orb(x,height(x),93,'#2fd9ffde');star(x,height(x),19,ice)
   }
  }
  function bolt(x1,y1,x2,y2){
   const points=[];
   for(let l=0;l<=22;l++){
    const a=l/22,shift=sin(pi*a)*53;
    points.push([mix(x1,x2,a)+shift*(noise(l+Math.floor(t*12))-.5),mix(y1,y2,a)+shift*(noise(l+11+Math.floor(t*10))-.5)])
   }
   poly(points,null,'#39cdff55',21);poly(points,null,'#8eefffbd',7);poly(points,null,'#ffffeb',2)
  }
  function dial(){
   const power=Math.abs(sin(t*5)*cos(t*2.3))+.06*sin(t*41);
   const r=201;
   dot(0,0,r+9,'#241326');ring(0,0,r,grad(-r,r,'#fff4b8','#af592f','#4e1e2c','#ffbe4d'),35);
   for(let n=0;n<12;n++){
    c.rotate(pi/6);dot(0,-200,6,'#713939');dot(-2,-202,3,light)
   }
   dot(0,0,182,grad(-200,186,'#084663','#101638','#062943'));ring(0,0,179,gold,4);
   for(let n=0;n<=54;n++){
    const a=-2.9+n*2.65/54,r=n%3===0?136:147;
    poly([[r*cos(a),r*sin(a)],[160*cos(a),160*sin(a)]],null,n>44?'#ff7957':light,n%3?1.6:4)
   }
   for(const angle of [-.82,-.61])at(0,0,1,angle,()=>poly([[-16,-5],[148,0],[-16,5]],gold));
   at(0,0,1,-2.25+.89*power,()=>{
    poly([[-27,-7],[162,0],[-27,7]],'#41beff',ice,3);
    orb(143,0,65,'#69eaffaa');star(143,0,13,ice)
   });
   dot(0,0,20,'#bf582a');dot(0,-2,13,light);
   const samples=[];
   for(let n=-129;n<130;n+=2)samples.push([n,72+(9+power*41)*sin(n*.19+t*14)*cos(n*.042-t*6)*cos(n/84)]);
   poly(samples,null,'#0eeaff6a',11);poly(samples,null,ice,3);
   for(let n=-2;n<=2;n++)dot(n*23,131,6,Math.abs(n)<=power*3?light:'#68334a')
  }
  function copper(){
   if(part<2||part===5){
    back(a.hall,part===1?'#190625b3':'#140f3356');
    for(const side of [-1,1]){
     gear(m+side*(w*.41-29*u),108,148,-side*t*.22);
     gear(m+side*(w*.41-29*u),346,72,side*t*.44);
    }
    cord(111,53,true);
    if(!part){
     cord(416,44,true);
     for(let l=-1;l<=1;l++){
      const x=m+l*k*156+20*sin(t*2+l);
      const y=416+44*sin((x-m)*.006-t*.9)-k*(l?39:66);
      orb(x,y,120*k,'#ffe17297');
      stamp(a.little,x,y,k*(l?121:212),228,.04*sin(t*5+l),l<0)
     }
     fade(.69+.3*sin(t*17),()=>bolt(m-180*k,88,m+168*k,138));
     cord(581,111,false)
    }else if(part===1){
     cord(419,74,false);
     at(m,308,k*(.92+.18*u),-.09+.13*u,dial)
    }else{
     const wake=ease((p-1.3)*2.6),zoom=k*(419+76*u);
     orb(m,307,350*k,'#19f4ffbf');
     fade(.24+.6*wake,()=>{
      bolt(m+229*k,20,m-52*k,346);
      bolt(m-w*.44,89,m+33*k,270)
     });
     stamp(wake<.58?a.rest:a.strike,m+(33-78*wake)*k,317-28*sin(wake*pi)+6*sin(t*3),zoom,zoom,-.05+.07*wake);
     cord(402,26,true);cord(448,41,false);
     orb(m-78*k,418,104,'#4dbdffe5');star(m-78*k,418,16+7*sin(t*8),ice)
    }
    motes('#ffbf4e')
   }else{
    back(a.sea,part===2?'#03143275':'#071b3921',part===3?1.6:1.02,.46);
    if(part===2){
     // A circle of copper becomes a porthole as the noise clears.
     const radius=k*(205+75*u);
     c.beginPath();c.rect(0,0,w,h);c.arc(m,310,radius,0,tau,true);
     c.fillStyle='#140e27e9';c.fill('evenodd');
     ring(m,310,radius,'#ab562b',24);ring(m,310,radius+7,gold,3);ring(m,310,radius-12,gold,3);
     for(let n=0;n<24;n++)dot(m+radius*cos(n*pi/12),310+radius*sin(n*pi/12),4,gold);
     const wave=[];
     for(let x=0;x<w+3;x+=3){
      const drift=(x-m)*.012;
      wave.push([x,319+sin(drift*11+t*26)*cos(drift*3-t*9)*(27+65*sin(t*4)**2)*Math.exp(-drift*drift*.065)])
     }
     fade(.9-.51*u,()=>{poly(wave,null,'#2fdcff82',16);poly(wave,null,'#ffe095',4);poly(wave,null,light,2)})
    }else if(part===3){
     tide(323,26,'#164671');
     raft(m+k*(120-205*u),396+22*sin(t*3),k*1.21);
     tide(447,27,'#175582',1);
     for(let l=0;l<3;l++){
      const x=m+w*(.66-1.18*f)+l*k*114;
      const y=265-72*sin(f*pi)+29*sin(t*3+l);
      stamp(sin(t*14+l)>0?a.chick:a.wing,x,y,129*k,129*k,.09*cos(t*3+l))
     }
    }else{
     const x=m+Math.min(223,w*.25),q=1.28*k;
     ribbon(x,320,q);
     poly([[x,320],[x,542]],null,'#784043',9*k);poly([[x-2*k,320],[x-2*k,542]],null,gold,3*k);
     tide(488,35,'#10547e');
     fade(1-ease(p*1.35),()=>bolt(m-132,0,m+134*k,302));
     for(let n=0;n<5;n++){
      const radius=fract(t*.57+n*.2);
      fade(.6*(1-radius),()=>ring(m,276,radius*630*k+1,ice,3))
     }
    }
    rain()
   }
  }
  function floes(){
   for(let side of [-1,1])for(let l=0;l<5;l++){
    const x=side*(w*.51-l*17*k)+m,tip=x-side*(32+noise(l+9)*60)*k,y=127+noise(l+3)*218-u*54;
    poly([[x-77*k,-10],[x+65*k,-10],[tip,y]],grad(0,320,'#08174dea','#7fe4ffc9','#f3ffffb8'),'#bcffff99',2);
    poly([[x+19*k,-10],[x+33*k,-10],[tip,y]],'#dbfdff64')
   }
  }
  function glacier(){
   if(part===0||part===1||part===5){
    back(part===5?a.sky:a.hall,'#09295940');
    if(!part){
     dot(m,400,240*k,'#dffbff',47*k);dot(m,400,224*k,'#042973',39*k);
     orb(m,391,209*k,'#81ffffab',60);
     for(let l=0;l<2;l++){
      const r=l*pi+t*1.29,q=(138+43*sin(r))*k;
      const x=m+196*k*cos(r),y=396+49*k*sin(r);
      dot(x,y,76*k,'#87b7d899',10);stamp(a.little,x,y-.4*q-5*Math.abs(sin(t*7)),q,q,.12*sin(t*6),sin(r)>0)
     }
     ribbon(m+71*k,286,.67*k,true)
    }else if(part===1){
     at(m,295,1,-.11+.15*u,()=>{
      orb(0,0,335*k,'#a9ffffec');
      ribbon(139*k,0,k*1.48,true);
      for(let n=0;n<13;n++){
       const y=noise(n)*563-262,x=noise(n+92)*472-236;
       poly([[x*k,y],[x*k+145,y-357],[x*k+89,y-169]],'#bbffff45','#cbffff67',1)
      }
      for(let n=0;n<65;n++){
       const y=468-770*fract(t*.12+noise(n)),x=k*(366*noise(n+78)-183+18*sin(t*2+n));
       ring(x,y,1+noise(n+1)*8,'#daffffbb',1.7)
      }
      const ref=mix(-w,w,f);
      poly([[ref-31,480],[ref+199,-458],[ref+288,-458],[ref-7,480]],'#edffff4f')
     })
    }else{
     const charge=ease((p-1.2)*2.3),x=m+(68-90*charge)*k;
     for(let n=0;n<5;n++){
      const a=fract((n-.8*u)/5);
      at(m+(-96+275*a)*k,561-a*178,1.5-a,-.37,()=>{
       c.beginPath();c.arc(0,0,22*k,.04*pi,.87*pi);line('#1764af',9*k);line(ice,4*k)
      })
     }
     orb(x,325,315*k,'#88ffffdc');
     stamp(charge<.5?a.rest:a.strike,x,289-21*sin(pi*charge)+4*sin(t*3),k*(413+96*charge),414,-.04+.06*charge);
     for(let n=0;n<3;n++)fade(1-fract(t*.77+n/3),()=>ring(x,452,1+300*k*fract(t*.77+n/3),ice,3,23))
    }
    floes();motes('#e8ffff',true)
   }else if(part===2){
    back(a.sea,'#07113080',1.39);
    tide(297,19,'#0b335f');
    for(let d of [-1,1]){
     for(let n=0;n<6;n++){
      const q=fract((n+t*.53)/6),x=m+d*(62+256*q)*k,y=298+236*q;
      orb(x,y,26+q*47,'#ff243ada');dot(x,y,3+6*q,'#ffe0ab');star(x,y,6+4*q,'#fff4ab')
     }
    }
    for(let n=0;n<6;n++){
     const q=(n+u*.8)/6,z=(87+139*q)*k;
     const x=m+(n%2?1:-1)*k*(35+94*q),y=292+231*q+8*sin(t*3+n);
     stamp(a.mast,x,y-z*.36,z,z,.1*sin(t*3+n));
     dot(x,y,z*.42,'#93dfff8a',3)
    }
    tide(526,26,'#0d4167',.3);rain()
   }else if(part===3){
    back(a.hall,'#14245177');
    orb(m,316,432,'#79ecffee');
    const size=Math.min(w*1.27,644+60*u);
    stamp(p<1.87?a.mira:a.look,m,392+7*sin(t*2),size,size,-.03+.04*u);
    floes();motes('#dfffff',true)
   }else{
    back(a.sea,'#061c3ac1',1.46);rescue(true);rain()
   }
  }
  function gate(y,shake){
   const r=y+shake*(2*sin(t*19)+sin(t*7));
   box(0,0,w,r,grad(0,r,'#100e2a','#332843','#713747'));
   for(let d of [-1,1]){
    for(let n=0;n<m/75;n++){
     const x=m+d*(40+76*n);
     box(x-32,0,64,r-20,grad(0,r,'#171832','#592841','#442348'));
     box(x-36,0,3,r-21,'#f2ae72');
     dot(x,r-49,10,'#271535');dot(x,r-51,7,gold)
    }
    gear(m+d*(w*.4-20),r-58,71,-d*t*.21)
   }
   box(0,r-22,w,27,grad(r-22,r+4,'#f4af5e','#6a3442','#27163c','#fcd488'));
   for(let n=0;n<25;n++)dot(w*n/24,r-11,3,gold)
  }
  function hold(close){
   const press=ease((p-.85)*1.36),size=k*((close?556:380)+u*54),y=310+14*sin(t*1.9)+21*press;
   back(a.sky,'#260e4260',1.16);
   orb(m,262,492*k,'#fff7b5e6');seal(m,263,257*k,.23*t);
   stamp(close&&press>.4?a.cry:a.twin,m,y,size,size,-.19+.1*sin(t*2.3));
   gate(y-size*.38,press);
   for(let d of [-1,1]){
    const x=m+d*(127+64*press)*k;
    orb(x,y-size*.37,109*k,'#ffec94de');star(x,y-size*.37,19+8*sin(t*7),light);
    for(let l=0;l<28;l++){
     const a=fract(t*.8+noise(l)),z=124*noise(l+77)*k;
     poly([[x+d*a*z,y-size*.37+209*a*a],[x+d*(a+.07)*z,y-size*.37+209*(a+.07)**2]],null,'#ffe6acbe',1.7)
    }
   }
  }
  function moon(x,y,r){
   orb(x,y,r*2.4,'#ffb988c8');dot(x,y,r,'#ffedbc');
   c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();
   dot(x+r*.24,y-r*.18,r*.94,grad(y-r,y+r,'#32194b','#744498','#3e276a'));
   c.restore();ring(x,y,r,gold,1.4);
   for(let l=0;l<65;l++){
    const phase=l*tau/65+t*.19,glow=(1.1+.13*sin(t*2+l))*r;
    dot(x+cos(phase)*glow,y+sin(phase)*glow,noise(l)*2.5+.2,light)
   }
  }
  function hollow(){
   if(part===4)hold(false);
   else{
    back(part===3?a.sky:a.hall,part===1?'#10052ada':'#110d346c',1.14);
    if(!part){
     tide(359,4,'#542678');moon(m,195,86*k);
     for(let l=0;l<32;l++){
      const d=(l-16)/16;
      dot(m+7*sin(t*4+l),420+d*63*k,82*k*Math.sqrt(1-d*d),l%2?'#ed98fd88':'#ffeacbaf',1.4)
     }
     for(let d of [-1,1]){
      stamp(a.lamp,m+w*.39*d,340,183*k,357*k,.05*sin(t*2+d),d<0);
      stamp(a.little,m+d*k*(123+14*sin(t*2)),360+11*sin(t*3),89*k,89*k,-.07*d,d<0)
     }
    }else if(part===1){
     const dim=1-.95*ease((p-1.34)*1.9);
     orb(m,267,279*k,'#8a38c2aa');
     stamp(a.lamp,m-39*k,301,k*(282+61*u),k*(420+68*u),.037*sin(t*3));
     fade(dim,()=>{orb(m+31*k,237,248*k,'#ff9344ec');orb(m+31*k,237,116*k,'#ffec9ce6');star(m+31*k,237,39*k)});
     tide(462,5,'#461c68');
     fade(1-dim,()=>{stamp(a.little,m+109*k,356+23*sin(t*3),142*k,142*k);orb(m+109*k,361,151*k,'#7ffeff94')})
    }else if(part===2){
     tide(317,6,'#45266b');
     for(let l=0;l<9;l++){
      const x=m+(l-4)*55*k,q=ease((p-l*.185)*1.1),y=369-73*q+7*sin(t*2+l);
      dot(x,391,28*k,'#f4bcf557',2);orb(x,y,68*k,'#de6bff97');
      fade(q,()=>{
       c.font='bold '+64*k+'px Voyage, Georgia, serif';c.fillStyle=light;c.textBaseline='middle';c.textAlign='center';
       c.fillText('UMBRELUNE'[l],x,y);
       star(x,373,6*k,gold)
      })
     }
     fade(ease(p-1.66),()=>{
      for(let d of [-1,1]){
       c.beginPath();c.arc(m,277,165*k,pi*(d===1?1.6:1.17),pi*(d===1?1.83:1.4));line(gold,9);
       star(m+48*k*d,121+59*(1-k),12*k)
      }
     })
    }else if(part===3){
     rescue(false)
    }else{
     moon(m,237,173*k);
     const rise=ease(p*.93),flare=ease((p-2.11)*2.5);
     const size=(398+74*rise)*k;
     orb(m,336,344*k,'#ce67e3d8');
     stamp(rise<.53?a.dark:flare<.32?a.rest:a.strike,m+21*k*cos(t*1.6),425-136*rise+7*sin(t*2),size,size,-.11+.09*rise);
     tide(456,17,'#502076');
     for(let l=0;l<3;l++){
      const q=fract(t*.63+l/3);
      fade(1-q,()=>ring(m,459,1+302*k*q,'#ffd1fb',4,48*q+.1))
     }
    }
   }
   motes('#ffce80')
  }
  function keyhole(x,y,r,latch){
   at(x,y,r/100,0,()=>{
    gear(0,0,102,t*.14);
    dot(0,0,84,grad(-89,89,'#37274a','#a7422b','#4a123c'));ring(0,0,82,gold,6);
    const col=latch?light:'#190f2a';
    dot(0,-17,27,col);poly([[-13,-7],[-24,50],[24,50],[13,-7]],col);
    if(latch){orb(0,0,145,'#ffc853bb');star(0,-17,18)}
   })
  }
  function plate(){
   const turn=ease((p-.8)*1.32),fit=ease(p*1.52),r=158*k;
   const x=m,y=299;
   for(let d of [-1,1]){
    gear(x+d*1.45*r,y-39,.58*r,d*(.24*t+turn*1.5));
    gear(x+d*1.37*r,y+1.1*r,.43*r,-d*(.36*t+turn*2.2))
   }
   at(x,y,k,0,()=>{
    poly([[-172,-159],[-137,-192],[140,-192],[172,-159],[172,159],[137,192],[-137,192],[-172,159]],
     grad(-191,186,'#ffeaa7','#a9562d','#c57645','#67313c','#ffd071'),'#ffc16c',5);
    for(let d of [-1,1])for(let e of [-1,1]){
     dot(d*137,e*151,11,'#672f32');dot(d*137-2,e*151-3,7,gold)
    }
    dot(0,0,144,'#321a34');ring(0,0,143,gold,5);seal(0,0,126,.09+turn*pi/2);
    ring(0,0,58,'#160c25',19);ring(0,0,68,gold,3);
    at((1-fit)*88,(1-fit)*187,1.34-.34*fit,-1.4+turn*1.4,()=>{
     for(let d of [-1,1])poly([[0,0],[d*32,7],[d*92,181],[d*39,155],[d*16,193]],'#cd223f','#ff6e63',3);
     dot(0,0,55,'#bd7737');dot(0,0,48,'#141d49');ring(0,0,53,light,4);
     star(0,0,28,gold);star(0,0,14,light)
    });
    fade(turn,()=>{orb(0,0,181,'#ffb524c2');star(0,0,45+6*sin(t*4))})
   })
  }
  function prism(){
   if(part===3)hold(true);
   else if(part===2){
    hold(false);
    for(let d of [-1,1]){
     const gap=ease((p-.29)*.62),x=m+d*w*.64*gap;
     at(x,0,1,0,()=>{
      c.scale(d,1);
      box(0,0,w,h,grad(0,h,'#d49241','#683247','#251e3c','#b76331'));
      for(let n=0;n<m/92;n++){
       box(19+92*n,0,8,h,'#fcb455');box(27+92*n,0,4,h,'#4b1832');
       for(let l=0;l<9;l++)dot(47+92*n,l*91,7,gold)
      }
      gear(63,286,96,-t*.36);box(0,0,9,h,light)
     })
    }
   }else{
    back(a.hall,part===1||part===4?'#2c0c3b9f':'#49253a3c',1.02);
    if(!part){
     for(let n=0;n<5;n++){
      const x=m+(n-2)*103*k,y=400+n%2*35;
      dot(x,y+38*k,90*k,'#46133465',12*k);
      stamp(a.little,x,y-(n===2?45:8)*k+5*sin(t*4+n),(n===2?235:151)*k,248*k,.04*sin(t*4+n),n<2)
     }
     for(let n=0;n<42;n++){
      const x=noise(n+21)*w,y=800*fract(t*.31+noise(n))-61;
      poly([[x,y],[x+10*sin(n+t),y+51]],null,'#fff6cd92',1.6)
     }
    }else if(part===1)plate();
    else if(part===4){
     seal(m,306,242*k,.13*t);
     for(let n=0;n<4;n++){
      const a=n*pi/2+pi*.25+.68*(1-u),r=k*(179+51*(1-u));
      keyhole(m+r*cos(a),306+r*sin(a),83*k,p>.36+n*.71)
     }
    }else{
     const lunge=ease((p-1.42)*1.74),z=k*(354+157*lunge);
     orb(m,287,344*k,'#ffdf57dc');seal(m,294,223*k,t*.11);
     for(let n=0;n<34;n++){
      const a=t*.13+n*2.399,q=fract(noise(n)+t*.44),r=k*(153+384*q);
      poly([[m+75*k*cos(a),290+75*k*sin(a)],[m+r*cos(a),290+r*sin(a)]],null,'#ffda7581',3+6*noise(n))
     }
     stamp(lunge<.42?a.rest:a.strike,m+65*k*(1-lunge),309-81*sin(pi*lunge)+5*sin(t*3),z,z,.04-.086*lunge);
     orb(m-154*k,378,117*k,'#ffd65abc')
    }
   }
   motes('#ffe699')
  }
  [copper,glacier,hollow,prism][j]()
 }
 return makeFeature({title,assets,lines,paint})
};

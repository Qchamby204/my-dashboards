'use strict';
// The western vaults. The only input from the journey is the remembered
// decision. All camera, prop and particle positions are functions of film time.
const westFilm=(i,choice=0)=>{
 const title=['The Ninth Line','A Borrowed Breath','Bram’s Lens','The Last Root'][i];
 const scenes=[
  [
   ['Bellhaven · Tide caves',title],
   ['Mira',choice?'Nell was right. That’s the Lark’s stamp.':'The ship on my rubbing. It’s here, too.'],
   ['Mira','Mum logged eight crossings. Look at the margin.'],
   ['','Tiny tracks lead to a ninth line, cut clean away.'],
   ['Commander Sable','The tide’s rising. Something’s jammed the flood door.'],
   ['Mira','Jewelclaw! Back away from the door!']
  ],[
   ['Coral Key · Pearl refinery',title],
   ['Kit',choice?'A second net. Just like the one we cut.':'The stitches on my cuff opened the lower vats.'],
   ['Kit','Kiln Three. The same mark on every float.'],
   ['','Sunspire flashes. The water in the glass tilts inland.'],
   ['Captain Moss','Each turn of that pump gives the diver another breath.'],
   ['Captain Moss','Inkwave’s wearing out. We’ll take the next shift.']
  ],[
   ['Cinder Cay · Glassworks',title],
   ['Bram',choice?'You brought my ledger back. Look for the little sun.':'Lio folded this page. She wanted me to see it.'],
   ['Bram','The lens kept the first test. Watch the herd.'],
   ['','They turned back at sunset. The wave came six hours later.'],
   ['Bram','I built this lens to warn them. Oh, Flarefrill…'],
   ['Bram','It’s fighting its own reflection. Help me shut it down!']
  ],[
   ['Fernwild · Heartwood',title],
   ['Yara',choice?'The two rings on your map. The roots remember them.':'Kit’s badge is picking up two heartbeats. Listen.'],
   ['Yara','Two guides. One above the waves, one below.'],
   ['','A beam from the tower splits the crossing in two.'],
   ['Yara','Twelve rings since that night. Just one root still joins them.'],
   ['Yara','Verdantis has stood watch here all twelve years.']
  ]
 ];
 const lines=scenes[i].map(([by,words],j)=>[j*4,by,words]);
 const boss=[19,43,39,31][i],small=[10,20,22,30][i],mon=(n,m='')=>'roster/'+n+m+'.webp';
 const assets={
  room:['story/4.webp','coral/r6.webp','story/5.webp','story/6.webp'][i],
  inner:['haven/r5.webp','coral/r7.webp','cinder/r1.webp','fern/r7.webp'][i],
  guardian:mon(boss),strike:mon(boss,'-attack'),child:mon(small),dash:mon(small,'-attack'),
  ...[{ship:'dawn/ship.webp'},{},{gate:'architecture/gate.webp',bram:'players/22.webp'},
   {cloud:'fern/storm.webp',upper:mon(50),lower:mon(49),flock:mon(10,'-attack'),shoal:mon(20)}][i]
 };
 function paint({c,a,t,w,h,m,narrow,s,part,p,f,box,line,fill,poly,dot,orb,grad,stamp,cover,star,seal,unit,ease,mix,noise,fract,sin,cos,pi,tau}){
  const k=Math.min(1,w/515),accent=['#82eeff','#8dffff','#ffb82a','#ddff69'][i];
  const brass=()=>grad(-130,130,'#ffefad','#b26423','#ffda76','#fff7ba','#9c4c29','#ffcd69');
  function at(x,y,scale,angle,draw){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()
  }
  function ring(x,y,r,color,width=2,arc=tau,start=0){
   c.beginPath();c.arc(x,y,r,start,start+arc);line(color,width)
  }
  function swell(x,y,start,size,color=accent){
   const q=unit((p-start)/1.44);
   if(!q||q===1)return;
   c.save();c.globalAlpha*=1-q;
   ring(x,y,size*(1-(1-q)**2),color,4*(1-q)+.6);
   if(q>.11)ring(x,y,size*(q-.11)*.78,color,2);
   c.restore()
  }
  function base(img,shade,zoom=1.03,fy=.48){
   cover(img,zoom,.48+.055*f,fy);
   box(0,0,w,h,shade)
  }
  // Rays crossing the suspended silt, not a filter over the foreground.
  function shafts(x,colour){
   for(let j=0;j<5;j++){
    const pos=x+(j-2)*31+5*sin(t+j*3),d=(j-2)*130+sin(j+t*.53)*40;
    poly([[pos-2,-20],[pos+5+j*2,-20],[pos+d+42,510],[pos+d-48,510]],grad(0,510,colour,colour.slice(0,7)+'00'))
   }
  }
  function motes(){
   for(let j=0;j<46;j++){
    const phase=fract(t*(.038+.11*noise(j*17))+noise(j+14)),r=.9+noise(j+43)*2;
    const y=610-620*phase,x=w*noise(j+3)+sin(t*.93+j)*27;
    c.globalAlpha=sin(pi*phase)*.77;
    if(i===1){
     ring(x,y,r*1.8,'#abffffa5',1);dot(x-r*.5,y-r,r*.46,'#ffffff')
    }else if(i===2){
     dot(x,y,r*.62,'#ffe798',r*1.35);
     if(!(j%3))orb(x,y,11,'#ff5c15af')
    }else{
     if(!(j%5))star(x,y,r*2.7,accent);else dot(x,y,r,accent);
     if(i===3)orb(x,y,r*4,'#d9ff6977')
    }
   }
   c.globalAlpha=1
  }
  function surf(y,mag,front=false){
   const curve=x=>y+mag*(sin(x*.019+t*2)+.42*sin(x*.044-t*3)+.33*sin(x*.009+t*1.3));
   const pts=[];for(let x=-8;x<w+10;x+=9)pts.push([x,curve(x)]);
   poly([...pts,[w+16,h],[-8,h]],grad(y-mag,h,front?'#2d9aacca':'#33adbfe1','#07547b','#06142e'));
   poly(pts,null,'#bcffffac',2);
   for(let j=0;j<70;j++){
    const u=fract(noise(j)+t*(.03+noise(4+j)*.032)),x=w*u,down=noise(j+13)**2;
    dot(x,curve(x)+down*69,2+noise(j+2)*14,down<.2?'#ddffffbd':'#96eeff54',.92)
   }
  }
  function warden(x,y,size,angle=0,mirror=false){
   const lunge=ease((p-1.58)/.36),kick=sin(pi*unit((p-1.53)/.55));
   const extent=size*(1+.06*f+.072*kick);
   orb(x,y,extent*.71,accent+'91');orb(x,y+extent*.4,extent*.55,'#071223e4',extent*.12);
   stamp(lunge<.43?a.guardian:a.strike,x,y-6*sin(p*2.4)-kick*12,extent,extent,angle,mirror);
   for(let j=0;j<28;j++){
    const th=j*2.4,z=fract(noise(j+8)+p*.54);
    const xx=x+cos(th)*extent*(.5+z*.23),yy=y+sin(th)*extent*(.47+z*.12);
    star(xx,yy,(2+noise(8+j)*6)*sin(z*pi),'#ffe8a2')
   }
   swell(x,y,1.72,extent*.85,'#fff0b1')
  }
  function plate(r){
   const ink=brass();
   for(const [size,col,sw] of [[1,'#2b1828',15],[1,ink,11],[.91,'#68311e',8],[.91,'#fff1b6',2]])ring(0,0,r*size,col,sw);
   for(let j=0;j<16;j++){
    const x=r*cos(j*pi/8),y=r*sin(j*pi/8);
    dot(x,y,4,'#541e19');dot(x-1,y-1,2.5,'#fffed4')
   }
  }
  function thread(y,start,span){
   const points=[];
   for(let j=0;j<=64;j++){
    const u=j/64;points.push([start+u*span,y+sin(u*13+2*t)*14+sin(u*4)*15])
   }
   for(const [col,width] of [['#4b0b20',8],['#ed303e',5],['#ffae68',1.2]])poly(points,null,col,width)
  }
  function logbook(){
   const close=part===3,zoom=Math.min(1.12,w/535)*(close?1.02+.14*f:.92+.09*f);
   at(m,close?318:303,zoom,close?.045-.063*f:-.08+.025*f,()=>{
    c.translate(0,close?-128:0);
    // A notebook with the ninth entry physically cut from the leaf.
    box(-237,-199,474,423,'#3e1e28');box(-229,-190,458,406,'#a85c35');
    box(-217,-180,435,384,'#301a22');
    const tip=[[-170,145],[-147,148],[-110,146],[-25,144],[49,147],[119,144],[175,145],[170,149],[177,166],[170,174],[60,171],[3,174],[-67,171],[-146,173],[-172,171]];
    box(-211,-186,426,385,grad(-190,205,'#bc733d','#ffdfa1','#ffedae','#eac47b','#d49855'));
    for(let j=0;j<94;j++)dot(-205+noise(j)*408,-181+noise(j+18)*377,1+noise(3*j)*2,'#a0512420');
    for(const x of [-192,194])box(x,-181,2,370,'#9a522b97');
    box(-196,-103,392,2,'#94432588');box(-194,181,386,2,'#94432588');
    stamp(a.ship,0,-142,92,78);
    for(let j=0;j<8;j++){
     const y=-83+j*28.4;
     dot(-165,y,6,'#783027');
     c.beginPath();c.moveTo(-146,y);c.lineTo(135,y);line('#9e5d3b91',1.5);
     c.beginPath();c.moveTo(-125,y+1);
     for(let r=0;r<44;r++)c.lineTo(-125+r*5,y-10*noise(j*78+r));
     line('#59342edf',2.2);
     if(close||p>j*.36+.22){
      poly([[-176,y-2],[-167,y+6],[-150,y-11]],null,'#bd3425',3);
      if(!close&&p<j*.36+.54)orb(-165,y,27,'#f16133c5')
     }
    }
    poly(tip,'#341824','#8f572d',3);poly(tip.slice(9),null,'#fff4bc',2);
    if(close){
     for(let j=0;j<9;j++){
      const x=161-39*j,y=87+j*10+9*sin(j*pi/2),step=ease((p-.25-j*.32)/.24);
      if(!step)continue;
      at(x,y,step,-1.9+.32*cos(j),()=>{
       dot(0,3,6,'#64283c',5);
       for(const q of [-1,0,1])dot(q*6,-5+2*Math.abs(q),2.5,'#64283c',3.6)
      });
      if(step<1)orb(x,y,23,'#fff5bce0')
     }
    }
    thread(201,-267,569)
   })
  }
  function gate(){
   const lower=part===4?ease(p/3.4):1;
   const shift=part===4?sin(p*27)*sin(pi*unit((p-1.1)/.84))*5:0;
   const gap=k*(96-lower*63)+shift;
   for(const d of [-1,1]){
    c.save();c.translate(m+d*gap,0);c.scale(d,1);
    const width=Math.max(w*.5,180);
    box(0,-12,width,750,grad(0,645,'#09233c','#244f65','#080d20'));
    for(let x=0;x<width;x+=66){
     box(x,0,3,710,'#081326');box(x+4,0,2,710,'#598090');
     for(const y of [83,177,396,492]){dot(x+32,y,5,'#091821');dot(x+31,y-1,3,'#a7c2c0')}
    }
    for(const y of [120,416]){box(4,y,width,32,grad(y,y+32,'#dfa467','#542732','#ba6430','#401d22'))}
    box(-8,-8,21,730,'#d1823e');box(-2,-8,4,730,'#ffe3a9');
    for(let j=0;j<11;j++){
     c.beginPath();c.ellipse(44,49*j+10,j%2?6:17,32,0,0,tau);line('#0f142b',12);line('#bc8351',7);line('#f8d493',1.7)
    }
    c.restore()
   }
   orb(m,254,130,'#8de9ff75',284);
   if(part===4)stamp(a.guardian,m+34*k,573-121*ease(p/3),322*k,309*k,-.12);
   else warden(m,323,Math.min(462,w*.94));
   surf(part===4?552-105*lower:481,12,true)
  }
  function bellhaven(){
   if(part===0){
    base(a.room,'#0618331e',1.03+.095*f,.31);
    shafts(m+78,'#adf1ff29');surf(482+8*sin(t),7);
    thread(456,w+20,-w-40)
   }else if(part===1){
    base(a.inner,'#0b123177',1.21+.07*f);
    const x=m+(-14-146*f)*k,bob=Math.abs(sin(p*4.7));
    thread(445,-50,w+100);
    orb(x,323,220,'#ffb52a9e');dot(x,452,80*k,'#08051cb2',9);
    stamp(bob>.64?a.dash:a.child,x,363-64*bob,190*k,160*k,.035*sin(p*5));
    at(m+75*k,198,.74*k,.12-.1*f,()=>{
     if(choice){
      dot(0,0,111,'#a55b28');dot(0,0,96,grad(-90,85,'#fcda79','#9d4529'));plate(107)
     }else{
      poly([[-124,-97],[103,-111],[117,-88],[121,94],[47,102],[24,98],[-117,107]],grad(-110,114,'#d09050','#fff2bd','#e8bb75'),'#553020',6);
      ring(0,0,93,'#723e31',5);ring(0,0,87,'#723e317f',2)
     }
     stamp(a.ship,0,0,150,150);star(58,-76,11+7*sin(t*3))
    })
   }else if(part<4){
    base(a.inner,'#0920369e',1.17);logbook()
   }else{base(a.room,'#09203639',1.32);gate()}
  }
  function bubble(x,y,r){
   dot(x,y,r,'#adffff28');ring(x,y,r,'#b2efffc9',1.3);ring(x,y,r*.8,'#faffffca',r*.13,.79,-2.74);
   dot(x+r*.34,y-r*.69,r*.08,'#eaffff')
  }
  function float(x,y,r,tip){
   at(x,y,r/125,0,()=>{
    const ink=brass();box(-6,-620,12,506,'#2b1523');box(-4,-620,7,506,'#aa8d5d');
    ring(0,-137,18,ink,7);
    box(-31,-133,62,30,ink);
    dot(0,0,127,'#112631');dot(0,0,124,grad(-130,118,'#a4fff3','#0a4775','#24cecb'));
    c.save();c.beginPath();c.arc(0,0,118,0,tau);c.clip();c.rotate(tip);
    const pts=[];
    for(let j=-135;j<136;j+=6)pts.push([j,7*sin(t*5+j*.066)]);
    poly([...pts,[135,170],[-135,170]],grad(0,120,'#66e7ea','#1b9fd0','#004488'));poly(pts,null,'#c6ffff',5);
    for(let j=0;j<7;j++)bubble(noise(j+5)*178-89,114-113*fract(t*.34+noise(j)),3+noise(j)*5);
    c.restore();ring(0,0,124,ink,6);ring(0,0,114,'#cbfdffbb',2);
    ring(0,0,97,'#ddf9ffc9',9,.77,-2.75);star(-40,-89,9);
    box(-68,54,136,40,ink);box(-62,58,124,31,'#502729');
    c.font='bold 23px Voyage,serif';c.fillStyle='#ffdd82';c.textAlign='center';c.textBaseline='middle';
    c.fillText('KILN  3',0,74)
   })
  }
  function wheel(x,y,r,spin){
   at(x,y,r/155,spin,()=>{
    const ink=brass();ring(0,0,132,'#321c2a',35);ring(0,0,132,ink,20);
    for(let j=0;j<8;j++){
     box(-13,8,26,163,'#593627');box(-8,8,16,160,ink);
     dot(0,166,17,'#762b24');dot(0,166,12,'#faaf55');dot(-3,162,4,'#ffef90');c.rotate(pi/4)
    }
    dot(0,0,37,'#4c2522');dot(0,0,32,ink);dot(0,0,19,'#1b4256');star(0,0,11)
   })
  }
  function reef(){
   if(part===0){
    base(a.room,'#08163947',1.03+.075*f,.38);shafts(m,'#aefffa49');
    for(const d of [-1,1])float(m+d*w*.37+sin(p*1.6)*12,205+d*34,Math.min(81,w*.13),sin(p*2+d)*.16);
    surf(451,6)
   }else if(part===1){
    base(a.room,'#05284991',1.24,.72);
    if(choice){
     for(let j=-6;j<9;j++)for(let q of [-1,1])poly([[m+j*80-200*q,0],[m+j*80+200*q,600]],null,'#dab66b88',3)
    }else{
     const lift=330*ease(p/2.8);
     for(let j=0;j<8;j++){
      const y=j*50-lift;
      box(0,y,w,46,grad(y,y+46,'#344250','#827563','#293a53'));box(0,y,w,3,'#c7aa7c')
     }
    }
    const x=m+mix(165,-123,f)*k,y=407-145*ease(f)+9*sin(p*4);
    for(let j=0;j<6;j++)bubble(x+((61+j*18)*k),y-18-j*12+sin(p*3+j)*10,6+j%3*5);
    orb(x,y,157,'#85fff475');stamp(sin(p*4)>.15?a.child:a.dash,x,y,180*k,168*k,-.04*cos(p*5))
   }else if(part<4){
    base(a.inner,'#001c4c6f',1.15,.35);
    const pulse=part===3?ease((p-.55)/.6):0;
    const tilt=sin(p*3)*.08+pulse*(-1.14+.16*sin(p*5));
    if(part===3)orb(m,68,345,'#fff395ab',237);
    for(const d of [-1,1])float(m+d*.35*w+18*sin(p*2+d),218+d*42,Math.min(w*.104,122),tilt);
    float(m+sin(p*2)*10,298,Math.min(w*.29,164)+18*f,tilt);
    if(part===3){
     const fire=sin(pi*unit((p-.3)/.67));
     box(0,0,w,h,'rgba(255,249,184,'+fire*.44+')');swell(m,120,.55,567,'#f9ffb1')
    }
   }else{
    base(a.room,'#06153892',1.16);
    const x=m+(part===4?0:-124*k),scale=part===4?Math.min(w*.37,174):130*k;
    for(let j=0;j<3;j++){
     const y=197+j*102;box(0,y,w,34,grad(y,y+34,'#331a23','#c78042','#ffeda6','#663733','#170f1d'));
     for(let b=0;b<13;b++)dot(fract((t+.05*sin(t*6))*.32+b/13)*w,y+13,4,'#c2ffff')
    }
    wheel(x,297,scale,p*1.61+.14*sin(p*5));
    if(part===4){for(let j=0;j<12;j++)bubble(m+94*k+sin(t*3+j)*27,510-510*fract(p*.31+j*.127),4+noise(j)*18)}
    else warden(m+53*k,312,Math.min(464,w*.79),.064*sin(p*2));
    surf(490,9,true)
   }
  }
  function kiln(){
   const heat=(.68+.14*sin(13*t)+.05*cos(8*t))*w;
   if(!part){
    base(a.room,'#2008222b',1.05+.11*f,.76);
    orb(m,336,heat*.52,'#ff751675',200);
    const sand=grad(360,530,'#713627','#321c25','#151128'),top=[];
    for(let j=0;j<=66;j++)top.push([j*w/66,368+9*sin(j*.32)-6*noise(8*j)]);
    poly([...top,[w,h],[0,h]],sand);poly(top,null,'#f6872d',3);
    for(let j=0;j<110;j++){
     const x=w*noise(j),y=388+noise(j+41)*144,r=2+noise(j+3)*14;
     dot(x,y,r,j%5?'#28132897':'#fe782f8b',r*.16)
    }
    for(let j=-1;j<=1;j++){
     for(let n=0;n<5;n++){
      const u=(n+f)/5,x=m+j*(83+104*u)*k,y=380+137*u;
      for(let d of [-1,1]){
       const xx=x+((n%2)*16+d*7)*k,ry=5+n;
       dot(xx,y-1,(5+n*.7)*k,'#ed8244',ry+2);
       dot(xx,y,(4+n*.7)*k,'#150e1f',ry)
      }
     }
    }
   }else if(part===1){
    base(a.inner,'#2f0e2e7a',1.09);
    at(m,310,k*(1+f*.1),-.13+.075*f,()=>{
     box(-199,-159,398,322,'#4f1d1d');
     box(-188,-152,376,303,grad(-150,150,'#a75320','#ffda8c','#fdde9f','#c17837'));
     box(-171,-141,342,279,'#fff2c4');
     for(let j=0;j<16;j++){
      for(let side of [-1,1]){
       const x=10+side*83,y=j*14-90;
       c.beginPath();c.moveTo(x-71,y);
       for(let q=0;q<43;q++)c.lineTo(x-71+q*2.97,y-6*noise(j+28*q));
       line('#8b482b9b',1.75)
      }
     }
     box(-11,-154,21,308,'#682d1839');box(-2,-154,4,308,'#7735238a');
     if(!choice)poly([[113,-141],[171,-84],[113,-84]],'#ffdf8b','#a35425',1.6);
     const x=choice?83:-83,y=-14;
     dot(x,y,59,'#fff1c2');seal(x,y,49,t*.2);orb(x,y,92,'#ec7a259e');
     dot(x,y,13,'#f18121');star(x,y,7)
    });
    stamp(a.bram,m+Math.min(w*.29,339),451-13*ease(f),300*k,360*k,.025,true)
   }else if(part===2||part===3){
    base(a.room,'#1d0a2ca9',1.14);
    const r=Math.min(w*.43,209)*(1+.06*f);
    at(m,304,r/197,0,()=>{
     for(let d of [-1,1]){
      box(d===1?138:-338,-21,200,42,brass());
      dot(d*222,0,14,'#636065');dot(d*222,0,6,'#f3dac0')
     }
     c.save();c.beginPath();c.arc(0,0,195,0,tau);c.clip();
     const night=part===3?ease(p/2.15):0;
     box(-200,-201,400,408,grad(-200,86,'#7d2357','#ff6c31','#ffe383'));
     orb(0,0,124,'#fffb81');dot(0,-5,73,'#fffbb0');
     for(let j=0;j<3;j++){
      const pts=[[-201,205]];
      for(let x=-201;x<208;x+=11)pts.push([x,40+j*32+sin(x*.033+j*3)*16+12*noise(x)]);
      poly([...pts,[220,205]],['#bc4851','#7e2450','#28172e'][j])
     }
     c.globalAlpha=night;box(-201,-202,402,404,grad(-195,204,'#0d133d','#0b437a','#16102b'));
     for(let n=0;n<30;n++)star(noise(n+21)*392-196,noise(n+12)*300-200,noise(n+31)*3);
     dot(77,-70,34,'#e3faff');dot(88,-83,29,'#13335b');
     c.globalAlpha=1;
     stamp(a.gate,125,0,179,222);
     const u=t-8,turn=1.69;
     for(let j=0;j<4;j++){
      const q=u-j*.18,before=q<turn,bump=Math.abs(sin(q*7));
      const x=before?74-(turn-q)*104-j*42:74-(q-turn)*118-j*42;
      stamp(bump>.33?a.dash:a.child,x,63+j*23-bump*15,108,82,0,before)
     }
     if(part===3){
      const lift=232*ease((p-1.6)/1.68);
      for(let j=0;j<3;j++){
       const edge=202-lift+35*j,points=[[-206,205]];
       for(let x=-205;x<=218;x+=11)points.push([x,edge+18*sin(.043*x+t*6+j)]);
       poly([...points,[218,215]],['#259fba','#105597','#063461'][j],'#afecff',3)
      }
     }
     c.restore();plate(192);ring(0,0,162,'#fffacc8f',3);
     for(let j=0;j<12;j++){
      const th=j*pi/6;
      dot(162*sin(th),-162*cos(th),4.7,'#fff4ab')
     }
     if(part===3){
      const angle=pi+pi*ease(p/2.24);
      ring(0,0,164,'#fff391',6,angle-pi,pi);
      star(162*cos(angle),162*sin(angle),11);
      orb(162*cos(angle),162*sin(angle),24,'#fff47dad')
     }
    })
   }else if(part===4){
    base(a.inner,'#2c121762',1.14);
    // The mirrored image copies the challenge one beat late.
    for(let d of [-1,1]){
     const size=Math.min(411,w*.47),x=m+d*size*(.61-.078*ease(f));
     if(d===1){
      at(x,309,size/430,0,()=>{dot(0,0,215,'#085182');plate(215)});
      c.globalAlpha=.82
     }
     stamp(p>.9+(d===1?.5:0)?a.strike:a.guardian,x,312-sin(p*3)*9,size,size,.025*d,d===-1);
     c.globalAlpha=1
    }
    box(m-3,0,6,h,grad(0,h,'#ffeeb200','#fffbb5','#ffef9500'));star(m,320,12+6*sin(t*5))
   }else{
    base(a.room,'#230a1c55',1.16+.09*f);
    const r=Math.min(w*.37,195);
    at(m,302,r/189,0,()=>{dot(0,0,206,'#ffa64b68');plate(203)});
    orb(m,313,heat*.43,'#f95823a1',260);
    warden(m,303,Math.min(w*.89,456),-.1)
   }
  }
  function roots(y,broken){
   const x0=m*.14;
   for(let j=0;j<3;j++){
    const pts=[];
    for(let n=0;n<=82;n++){
     const x=w*n/82;
     const dy=broken&&j===0?42*Math.tanh(9*(x/w-.5)):0;
     pts.push([x,y+dy+j*25+19*sin((x-x0)*.013+j*1.7)+6*sin(t+4*j+x*.015)])
    }
    for(const span of broken&&j?[pts.slice(0,39),pts.slice(44)]:[pts]){
     for(const [ink,thick] of [['#101928',28],['#623a26',23],['#98572f',15],['#cb8336',6],['#fff699',1.4]])poly(span,null,ink,thick)
     for(let q=3;q<span.length-2;q+=6){
      const [x,y]=span[q],r=(.5+noise(q+j*2))*k,tilt=sin(x*.19+t*.64)*.4;
      at(x,y,r,tilt+((q+j)%2?0:pi),()=>{
       poly([[0,0],[3,-8],[13,-23],[27,-30],[14,-9]],'#688532','#1a3522',2);
       poly([[0,0],[11,-11],[27,-30],[14,-9]],'#bcd361');
       poly([[-1,1],[-15,-7],[-24,-26],[-5,-17]],'#49862a','#1a3522',2);
       poly([[-1,1],[-24,-26],[-5,-17]],'#90c34b')
      })
     }
    }
    const flow=fract(p*.26+j*.43);
    if(!broken||!j){
     const [x,y]=pts[Math.floor(flow*82)];orb(x,y,51,'#bffa599e');star(x,y,7)
    }
   }
  }
  function fern(){
   if(part===0){
    base(a.room,'#133b2526',1.02+.1*f);
    shafts(m,'#fcfc8e41');roots(440,false);
    for(let n=0;n<3;n++){
     const x=m+k*(172+n*66-f*326);stamp(sin(7*t+n)>0?a.child:a.dash,x,410-8*Math.abs(cos(8*t+n))+9*sin(x*.027),87*k,76*k)
    }
   }else if(part===1){
    base(a.inner,'#0e173d58',1.22,.43);
    const x=k*(73+20*sin(t));
    if(!choice)seal(m,305,108*k,.27*sin(t));
    for(let side of [-1,1]){
     const cx=m+side*x,cy=315+31*side,colour=side===1?'#ffd76c':'#8ce9ff';
     orb(cx,cy,99,colour+'ad');
     for(let j=0;j<4;j++)swell(cx,cy,j*1.06+(side===1?.4:0),Math.min(w*.5,210),colour);
     star(cx,cy,12,colour)
    }
   }else if(part===2||part===3){
    base(a.cloud,'#0c103448',1.12,.45);
    const split=part===2?0:ease((p-.62)/2);
    // Only silhouettes are visible in this memory. The missing guardian
    // is not identified until Gloam Isle.
    surf(316,10);
    for(let d of [-1,1]){
     const y=313+d*(108+70*split)+12*sin(t*2+d),x=m+d*(53+86*split)*k;
     orb(x,y,244,d===1?'#59ceff82':'#ffea6db8',130);
     c.save();c.globalAlpha=.62;
     stamp(d===1?a.lower:a.upper,x,y,Math.min(308,w*.65),216,.08*sin(t*3),false);c.restore()
    }
    box(0,80,w,435,grad(80,510,'#0d0d3e66','#061931bb','#00567d96'));
    for(let j=0;j<5;j++){
     const x=w*fract(.7+noise(j+3)-t*.15),y=272-26*(j%3)-66*split+sin(t*4+j)*11;
     stamp(a.flock,x,y,52*k,49*k);
     const dx=w*fract(.53+noise(j+2)-t*.12),dy=368+62*split+sin(t*3+j)*27;
     stamp(a.shoal,dx,dy,61*k,52*k,.13*sin(t*5+j))
    }
    if(part===3){
     const r=ease(p/.86),tip=mix(w,-14,r),depth=4+split*34;
     for(let [col,y] of [['#f8cff73d',4],['#ffd885ad',1.6],['#fff7b8',1]]){
      poly([[w,308-depth*.27*y],[tip,308-depth*y],[tip,308+depth*y],[w,308+depth*.27*y]],col)
     }
     orb(tip,308,178,'#fffad4bd');star(tip,308,26);swell(m,310,.5,354,'#fff4a8')
    }
   }else{
    base(a.room,part===4?'#03172991':'#030c2050',1.18+.08*f);
    if(part===4){
     for(let j=0;j<12;j++){
      const r=(23+j*15)*k,q=ease((p-j*.195)/.69);
      ring(m,303,r,'#725627b3',8);
      if(q)ring(m,303,r,'#ffdf83',2.4,q*tau,-pi*.5);
      if(q>0&&q<1)star(m+sin(q*tau)*r,303-cos(q*tau)*r,8)
     }
     roots(319,true)
    }else{
     shafts(m,'#fff7804f');roots(401,true);
     warden(m,310+4*sin(t*2),Math.min(w*.86,451),-.12+.06*sin(p*3))
    }
   }
  }
  [bellhaven,reef,kiln,fern][i]();motes()
 }
 return makeFeature({title,assets,lines,paint})
};

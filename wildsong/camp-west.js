'use strict';
// Fires on the western trail. All action, from the tension of a lace to
// the return tap of a spoon, is keyed to the seekable film clock.
const campWestFilm=(i,choice=0)=>{
 const alt=Number(choice)===1,who=['Mira','Kit','Lio','Mira'][i];
 const title=['Rabbit ears','The uniform','Supper for two','A promise'][i];
 const lines=[
  [0,['Bellhaven','Coral Key','Cinder Cay','Fernwild'][i],title],
  ...[
   alt?[[4,'Mira','Trade shoes? You’ll never get your feet in mine.'],
        [8,'','Two steps. Then you’re both laughing too hard to walk.'],
        [12,'Mira','For once, my first memory of Mum is the sound of her laugh.']]:
       [[4,'','You make a loop and push the second ear through.'],
        [8,'Mira','My turn. Wait, let me do it again.'],
        [12,'Mira','I can see Mum doing it. I thought I’d lost that memory.']],
   alt?[[4,'Kit','A needle? Here, let me try. Just under the thread…'],
        [8,'','Kit slips the letter into his pocket, over his heart.'],
        [12,'Kit','I joined for a pass to see her. They posted me here.']]:
       [[4,'Kit','Poppy. She sewed my pocket shut to keep the frogs out.'],
        [8,'Kit','She always writes the same thing.'],
        [12,'Kit','I joined for a pass to see her. They posted me here.']],
   alt?[[4,'Lio','Dad’s recipe? Cloves, cumin, cinnamon… twelve spices in all.'],
        [8,'Bram','Salt. It’s just salt.'],
        [12,'Lio','There he goes. He hasn’t made a joke since I was seven.']]:
       [[4,'Lio','An extra plate. In case the last Cindlet smells the stew.'],
        [8,'','A spoon rattles on the empty plate. Lio taps back.'],
        [12,'Lio','There. Now it’ll know where to find us.']],
   alt?[[4,'Mira','We’ll go back for the rest. How many families is that?'],
        [8,'','An hour later you’ve drawn a boat big enough for everyone.'],
        [12,'Mira','Save me a seat when we sail home. The one beside you.']]:
       [[4,'You','If there’s only room for one family, I’ll help you choose.'],
        [8,'Mira','I didn’t know I was allowed to ask.'],
        [12,'Mira','Save me a seat when we sail home. The one beside you.']]
  ][i]
 ];
 const assets={
  clearing:'trailbg/'+i+'.webp',tent:'dawn/camp.webp',hero:i%2?'faces/0-1.webp':'faces/0-0.webp',
  face:'faces/'+[4,18,19,4][i]+'-0.webp',
  ...[{sad:'faces/4-2.webp',field:'dawn/grass.webp',grass:'dawn/meadow.webp'},{},{kitchen:'cinder/r5.webp'},
     {doubt:'faces/4-1.webp',lark:'dawn/ship.webp',sky:'opening/sky.webp'}][i]
 };
 function paint({c,a,t,w,h,m,part,p,f,box,line,fill,poly,dot,orb,grad,stamp,cover,star,seal,unit,ease,mix,noise,fract,sin,cos,pi,tau}){
  const ivory='#fff3c4',brass='#f2ad4c',ink='#381f35',gold='#ffd581';
  const wide=Math.min(1,w/710),scale=Math.min(1,w/566);
  function pose(x,y,size,rot,draw){
   c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size);draw();c.restore()
  }
  function loop(x,y,r,ry,col,sz){
   c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);line(col,sz)
  }
  function sparks(n,low,dx,wind=0){
   for(let j=0;j<n;j++){
    const u=fract(noise(j+17)+t*(.15+.19*noise(460+j)));
    const x=m+(noise(j+51)-.5)*dx+u*wind+cos(5*u+j)*17,y=low-530*u;
    const r=sin(pi*u)*(1.3+noise(j+42)*3);
    if(j%7===2)star(x,y,r*1.35,ivory);
    else dot(x,y,r,'#ffce69a8',1.5*r)
   }
  }
  function fire(x,y,k){
   pose(x,y,k,0,()=>{
    const light=.95+.05*sin(t*11)+.04*cos(t*7);
    orb(0,-107,446*light,'#ff803e78');
    dot(0,0,226,'#211535a8',49);
    for(let j=0;j<11;j++){
     const b=j*tau/11;
     dot(179*cos(b),27*sin(b),38,grad(-44,48,'#a37574','#543751','#231632'),20)
    }
    for(const side of [-1,1])pose(0,-27,1,side*.2,()=>{
     box(-130,-21,260,42,grad(-21,21,'#f36a35','#843939','#361833'));
     for(let k=0;k<8;k++)box(-123+k*31,-11+5*sin(k),22,4,'#451830aa');
     dot(128*side,0,15,'#f89d4b',21);loop(128*side,0,9,15,'#8f3934',3)
    });
    for(let j=0;j<13;j++){
     const xx=(j%5-2)*35,L=(1-Math.abs(xx)/160)*(1.08+sin(8*t+j)*.11+sin(13*t+j)*.05)*(j<5?227:j<10?159:89);
     const r=42-1.4*j,q=29*cos(6*t+j*2);
     c.beginPath();c.moveTo(xx,-16);
     c.bezierCurveTo(xx-r*1.38,-26,xx-r*.78+q,-L*.45,xx-r*.43+q,-L*.56);
     c.quadraticCurveTo(xx+q,-L*.69,xx-q,-L);
     c.bezierCurveTo(xx+r*1.18-q,-L*.76,xx+r*.61+q,-L*.6,xx+r*.67,-L*.38);
     c.quadraticCurveTo(xx+r*.81,-28,xx,-16);
     fill(j<5?'#ff5929d1':j<10?'#ffb333':'#fff48e')
    }
    orb(0,-52,142,'#fff9aa',92)
   })
  }
  function dusk(){
   cover(a.clearing,1.11+.092*f,.46+.08*f,.31);
   box(0,0,w,h,grad(0,610,'#151542c9','#27214bb3','#361933e9','#161327'));
   orb(m,340,524,'#ec668744');
   for(let j=0;j<36;j++){
    const x=w*noise(j+57),y=12+160*noise(j+37);
    star(x,y,(j%4===1?3.8:1.7)*(1+.31*sin(3*t+j)),'#ffdf9ac2')
   }
  }
  function circle(){
   dusk();
   const s=Math.min(1,w/804),z=1+.05*f;
   stamp(a.tent,m+8*s,229,252*z,252*z);
   orb(m,306,120,'#ffc458dd');
   for(const side of [-1,1]){
    const W=(410+f*25)*s;
    const x=m+side*(222+17*f)*s;
    const head=i===3&&side<0?a.doubt:a.face;
    const y=457-W*.5+cos(t*2+side)*2;
    orb(x,y,W*.73,'#ffc56655');
    stamp(side>0?a.hero:head,x,y,W,W,.014*sin(t*2+side),side>0)
   }
   box(0,447,w,h-447,grad(447,537,'#31172d','#0c112b'));
   fire(m,467,.37+.49*s*z);
   sparks(46,483,226,38)
  }
  function last(){
   dusk();
   const size=Math.min(523,w*.96)*(1+f*.072),dx=Math.min(173,Math.max(0,m-204));
   const x=m-dx*.66,y=532-size*.49+3*cos(t*2.3);
   if(i===3){
    const little=w<636;
    stamp(a.lark,little?m+w*.18:m+dx*1.48,little?101:185,little?134:200,little?134:200,.08*sin(2*t))
   }
   if(i===2){
    c.save();c.globalAlpha=.41;cover(a.kitchen,1.12,.53,.4);c.restore()
   }
   orb(x,y,size*.94,'#ffbe58b4');
   if(i===0&&!alt&&p<1.61){
    stamp(a.sad,x,y,size,size);
    c.save();c.globalAlpha=ease((p-1.38)/.23);stamp(a.face,x,y,size,size);c.restore()
   }else stamp(a.face,x,y,size,size,.024*cos(t*2.3));
   box(0,440,w,180,grad(440,605,'#14132b00','#14132b'));
   if(w>676)fire(m+dx*2.38,539,1.03);
   if(i===1&&alt)poppy(x+size*.108,y+size*.24,.61+.024*sin(5*t));
   if(i===1&&!alt)pose(x+size*.16,y+size*.30,size*.00108,-.13,()=>note(1));
   if(i===2){
    const dx=size*(w<575?.32:.43);
    pose(x+dx,450,size*(w<575?.00129:.0015),-.25,()=>{
     dish(true,0);steam(0,-64,1)
    })
   }
   orb(m+dx*1.36,475,466+24*sin(t*8),'#ff885878');
   sparks(36,517,w,53)
  }
  function wood(){
   box(0,0,w,h,grad(0,605,'#392439','#9e4741','#bb6847','#572638'));
   const u=t*.12;
   for(let j=0;j<12;j++){
    const y=61*j;
    box(0,y,w,4,'#301935ad');box(0,y+5,w,3,'#ffc56362');
    for(let z=0;z<9;z++){
     const x=noise(z+j*18)*w;
     const b=y+13+noise(z+j*9)*39;
     poly([[x-35,b],[x+25+u,b+3],[x+99,b-2]],null,z%2?'#ffdaa022':'#22112527',2.5)
    }
   }
   orb(m,302,571,'#ffb4497a')
  }
  // A second pair of ears rises as the knot takes up the slack.
  function knot(x,y,amount,taut){
   pose(x,y,1,0,()=>{
    function cord(path){
     for(const [col,r] of [[ink,12],['#e88b46',8],[ivory,5]]){
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(...path);line(col,r)
     }
    }
    for(const side of [-1,1]){
     c.save();c.scale(side,1);
     const phase=side<0?ease(amount*1.7):ease((amount-.41)*1.7);
     const L=123-phase*69;
     cord([42,-10,27,42,L,37-4*taut]);
     if(phase>0){
      const A=phase*(77-22*taut);
      cord([A*.4,-A*1.42,A*1.87,-A*.55,0,0])
     }
     c.restore()
    }
    dot(0,0,12,ink);dot(0,-1,9,ivory)
   })
  }
  function boot(red,bow,tight){
   const top=red?'#e7513d':'#ffca34',low=red?'#871833':'#c45412';
   dot(0,22,97,'#27183299',171);
   c.beginPath();c.moveTo(-68,116);
   c.bezierCurveTo(-83,77,-101,-56,-82,-109);
   c.bezierCurveTo(-53,-183,56,-180,84,-110);
   c.bezierCurveTo(98,-52,81,72,69,112);c.quadraticCurveTo(0,161,-68,116);
   fill(grad(-163,136,top,low,'#662237'));line(ink,15);line('#f7b553',3);
   c.beginPath();c.moveTo(-81,-73);c.quadraticCurveTo(0,-114,81,-73);line('#592331',9);line(ivory,3);
   dot(-41,-121,18,'#fff9c66f',7);star(0,-124,11,'#fff5c0');
   dot(0,83,68,ink,50);dot(0,82,60,'#1e203b',39);loop(0,83,64,45,brass,5);
   for(const d of [-1,1])for(let j=0;j<4;j++){
    const y=-65+j*27;
    dot(42*d,y,11,ink);loop(42*d,y,7,7,brass,4);
    if(j<3){
     const leg=[[42*d,y],[-42*d,y+27]];
     poly(leg,null,ink,11);poly(leg,null,ivory,6)
    }
   }
   knot(0,10,bow,tight)
  }
  function laces(){
   cover(a.field,1.31+.056*f,.47,.6);
   box(0,0,w,h,grad(0,506,'#122640e6','#432443c9','#201a32ed'));
   for(let side of [-1,1]){
    for(let j=0;j<6;j++){
     const row=j+side*17,spread=wide*(161+noise(57+row)*203);
     const x=m+side*(261*scale+spread);
     const y=j*126+noise(row+68)*96-30;
     c.save();c.globalAlpha=.4+noise(row+703)*.43;
     stamp(a.grass,x,y,304,216,.14*sin(j*6+t*2)+row*.225,side<0);c.restore();
     for(let n=0;n<3;n++){
      const xx=x+side*(-124+109*cos(n*2)+15*sin(t)),yy=y+37*sin(n*6+t*.5);
      const k=noise(j*23+n);
      if(Math.abs(xx-m)>220*scale){
       orb(xx,yy,k*43,'#ffd1219b');star(xx,yy,1+k*5,ivory)
      }
     }
    }
   }
   orb(m,269,404,'#ffc76073');
   const second=part===2;
   if(!alt){
    const s=Math.min(1,w/(second?520:401));
    const q=second?ease((p-.9)/.4):ease((p-1.7)/1);
    const amount=second?ease(p/.97)-ease((p-1.66)/.44)+ease((p-2.2)/1.17):ease((p-.18)/1.94);
    if(second)pose(m-116*s,282,s*.99,-.12,()=>boot(false,1,1));
    pose(second?m+116*s:m,278,s*(second?.99:1.24+.067*f),.14,()=>boot(false,amount,q));
    if(second){
     const r=sin(pi*unit((p-3.14)/.8));
     if(r>0)star(m+153*s,236,r*19)
    }
   }else{
    for(const d of [-1,1]){
     const swap=ease((p-.55)/1.75),cross=sin(pi*swap);
     const step=unit((p-(d>0?1.62:2.08))/.48);
     const stumble=ease((p-2.62)/.65),rock=sin(p*16)*stumble;
     const lift=second?sin(pi*step):cross;
     const x=d*(second?118+47*stumble:132*(1-swap*2));
     const y=second?-72*ease(step)-22*lift+14*d*stumble:d*112*cross;
     const roll=second?d*(.12+.22*lift+.37*stumble)+.05*rock:d*.26*cos(swap*pi);
     pose(m+x*scale,286+y*scale,scale*(1+.052*lift),roll,()=>boot(second?d>0:d<0,1,1))
    }
   }
   sparks(27,570,w,-72)
  }
  function poppy(x,y,k){
   pose(x,y,k,0,()=>{
    for(let j=0;j<5;j++){
     c.rotate(tau/5);dot(0,-16,16,'#b12038',19);dot(-2,-17,13,'#f44d3c',16);
     dot(-5,-20,5,'#ff925a',7)
    }
    dot(0,0,12,ink);
    for(let j=0;j<7;j++){c.rotate(tau/7);dot(0,-8,2,gold)}
   })
  }
  function note(closed){
   const fold=ease(closed);
   box(-188,-88,376,188,grad(-87,99,'#f9c06a','#d7833d'));c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(-188,-88,376,188);
   if(fold<.96)poly([[-188,-88],[0,-184+fold*116],[188,-88]],'#ebac61',ink,4);
   c.save();c.beginPath();c.rect(-190,-246,380,343);c.clip();
   pose(0,-98+147*fold,1,0,()=>{
    box(-162,-120,324,211,grad(-120,77,ivory,'#ffdf93'));
    c.fillStyle=ink;c.textAlign='center';c.font='italic bold 36px Voyage, Georgia, serif';
    c.fillText('You’ll be late,',0,-48,302);c.fillText('Kit!',0,-9);
    poppy(99,-10,.54)
   });c.restore();
   poly([[-188,-88],[-9,27],[188,-88],[188,100],[-188,100]],'#ffdf90',ink,4);
   poly([[-188,100],[0,-3],[188,100]],'#ffe9ad','#a75737',4);
   if(fold>.12){
    poly([[-188,-88],[0,-88+fold*119],[188,-88]],ivory,'#994530',4);
    poppy(0,-88+fold*110,.89*fold)
   }
  }
  function uniform(){
   const second=part===2;
   box(0,0,w,h,grad(0,580,'#171837','#4d3263','#331e46'));
   for(let d=-1;d<=1;d+=2){
    const edge=m+d*211*scale;
    poly([[m+d*400*scale,0],[edge,380],[m+d*375*scale,241]],'#623264',brass,8);
    for(let j=0;j<3;j++){dot(edge,154+j*126,19,ink);loop(edge,154+j*126,13,13,brass,6)}
   }
   pose(m,276,Math.min(1,w/490),-.06+f*.065,()=>{
    if(alt&&second){
     const u=ease((p-.29)/2.1);
     pose(3-24*(1-u),-173+135*u,.734,.27*(1-u),()=>note(1))
    }
    poly([[-170,-69],[170,-69],[151,141],[0,193],[-151,141]],grad(-73,173,'#724379','#502755','#271839'),ink,9);
    box(-173,-68,346,44,'#341f4a');box(-173,-68,346,7,brass);
    poly([[-158,-12],[-140,129],[0,177],[140,129],[158,-12]],null,brass,4);
    poppy(0,66,1.41);
    const u=ease((p-.4)/2.55);
    for(let j=0;j<12;j++){
     const x=-144+j*26;
     if(alt&&(second||j+1<13*u))continue;
     poly([[x,-81],[x+11,-45]],null,ivory,5)
    }
    if(alt&&!second){
     const nx=-153+328*u,ny=-80-19*sin(u*pi*12);
     c.beginPath();c.moveTo(nx,-57);c.bezierCurveTo(nx-141,-44,-85,49,-189,-51-73*u);line(ivory,4);
     poly([[nx,-55],[nx+67,ny-110]],null,ink,11);poly([[nx,-55],[nx+67,ny-110]],null,'#dcedff',6);
     loop(nx+62,ny-103,7,8,'#dcedff',3);star(nx+54,ny-90,8+4*sin(t*10))
    }
    if(!alt){
     const q=second?1:ease((p-1.33)/1.72);
     pose(-310*(1-q),-435*(1-q)+52*q,.96,-.11*(1-q),()=>note(second?1-ease((p-.25)/.83):1))
    }
    if(alt&&second){
     const wave=(1-ease((p-1.89)/.54))*ease((p-1.48)/.39)+(1-ease((p-2.58)/.51))*ease((p-2.2)/.39);
     orb(0,67,141+51*wave,'#ffb8486a')
    }
   });
   sparks(20,524,w,-90)
  }
  function dish(full,lift){
   dot(0,28,141,'#2a1239aa',102);
   dot(0,7,133,'#583246',108);
   dot(0,0,129,grad(-100,105,'#fffede','#ffeab7','#ecaa53'),102);
   loop(0,0,117,91,'#386f87',6);
   loop(0,0,102,79,'#ce7235',3);
   dot(0,0,96,full?'#902e1b':'#e5b777',74);
   dot(0,4,96,full?'#de6424':ivory,70);
   if(full){
    for(let j=0;j<34;j++){
     const r=80*Math.sqrt(noise(j+53)),q=j*2.4+t*.09;
     const x=r*cos(q),y=r*sin(q)*.79;
     pose(x,y,.69+noise(j+71)*.47,q,()=>{
      const col=['#ffab20','#b3d449','#fdd48a','#c83d13'][j%4];
      if(j%2)dot(0,0,11,col,6);else box(-7,-8,15,14,col)
     })
    }
    for(let j=0;j<8;j++){
     const u=fract(t*.75+noise(j));
     if(u>0)loop(61*cos(4*j),44*sin(3*j),u*11,u*8,'#fff0ac9c',2.1)
    }
   }
   pose(34,-31,.9,.55+.22*lift,()=>{
    const color=grad(-73,125,'#fffcdf','#96afcc','#304d68');
    poly([[0,0],[-11,146],[11,146]],color,ink,4);
    dot(0,145,12,ink,13);dot(0,145,9,brass,10);
    dot(0,-11,32,ink,48);dot(0,-11,28,color,45);
    dot(0,-15,21,'#7892a5',34);dot(-9,-26,7,ivory,16)
   })
  }
  function steam(x,y,k){
   for(let j=0;j<5;j++){
    const v=fract(.51*t+j*.21),pts=[];
    for(let q=0;q<15;q++)pts.push([x+k*((j-2)*23+sin(v*8-q*.4+2*j)*10),y-k*(115*v+q*3)]);
    c.save();c.globalAlpha=.46*sin(v*pi);poly(pts,null,'#fff2b5',7*k);c.restore()
   }
  }
  function supper(){
   wood();
   if(!alt){
    const k=Math.min(1,w/579);
    for(const d of [-1,1]){
     const beat=d>0?.5:2.5;
     const hit=part===2?Math.max(0,1-6*Math.min(Math.abs(p-beat),Math.abs(p-beat-.5))):0;
     const put=part===2?1:ease((p-.25)/1.51);
     const x=m+d*(138+(d>0?296*(1-put):0))*k,y=265-d*34*k;
     pose(x,y+hit*8,k,d*.14,()=>{
      dish(d<0,hit*2.21);
      if(hit)for(let j=-1;j<=1;j++)star(86+j*36,-31+11*j,hit*(j===0?18:10));
      if(d<0)steam(0,-48,1)
     })
    }
    if(part===2){
     for(let z=0;z<4;z++){
      const slide=fract((p+.18*z)*.42);
      pose(w*1.3*slide-80,213+z*24+18*cos(slide*8+z),.8+.48*slide,-3+slide*9,()=>{
       poly([[-28,0],[0,-12],[26,0],[0,15]],'#ffaf43',ink,3);
       poly([[-29,0],[26,0]],null,'#ffc853',3)
      })
     }
    }
   }else{
    const k=Math.min(1,w/535);
    pose(m,270,k*1.38,0,()=>dish(true,0));
    if(part===1){
     for(let j=0;j<12;j++){
      const u=ease((p-.16*j)/.76);
      if(!u)continue;
      const q=j*pi/6+f*.25,x=m+218*k*cos(q),y=264+186*k*sin(q);
      pose(x,y,k*u,.15*j,()=>{
       dot(0,5,43,ink,44);dot(0,0,40,'#fbc783');
       dot(0,0,34,['#bf4135','#ffe593','#84b24a','#763444','#df7721','#8bb98b'][j%6]);
       for(let t=0;t<17;t++)dot(23*cos(2*t),17*sin(3*t),3.5,'#fff198b5',1.6)
      })
     }
    }else{
     const beat=Math.max(...[.5,1,2.5,3].map(v=>1-ease(Math.abs(p-v)/.22)));
     const q=ease(p/.37);
     const x=m+k*157,y=123+26*beat-198*(1-q);
     for(let n=0;n<39;n++){
      const v=fract(p*2+noise(n+19));
      const r=k*(1+2.4*sin(v*pi));
      if(p>.24)star(x-k*(60+v*(48+88*noise(n))),y+k*(12+v*124),r)
     }
     pose(x,y,k,-1.74-.27*beat+.086*sin(p*4*pi),()=>{
      poly([[-63,-56],[-53,64],[-39,78],[39,78],[53,64],[63,-56]],grad(-56,74,'#6f9aca','#fffde2','#f5d392'),ink,5);
      loop(0,65,49,9,'#be784b',4);
      box(-64,-78,128,38,'#b45331');box(-66,-59,132,8,brass);
      dot(0,-77,65,ink,22);dot(0,-77,61,brass,18);
      for(const d of [-1,0,1])dot(d*29,-77,6,ink,4);
      star(0,5,25,'#2b587e')
     })
    }
    steam(m,212,k)
   }
  }
  function chart(){
   wood();
   const k=Math.min(1,w/555),roll=ease(p/.86);
   pose(m,260,k,-.045+.03*f,()=>{
    const width=246*roll+7;
    c.save();c.beginPath();c.rect(-width,-203,2*width,406);c.clip();
    box(-253,-203,506,406,grad(-203,203,'#edb363','#fff3b6','#ffc369'));
    for(let j=0;j<13;j++){
     box(-240,40*j-198,480,1,'#88412a3d');
     box(-240+40*j,-196,1,392,'#88412a3d')
    }
    seal(-169,108,72,-.3);
    for(let j=0;j<8;j++){
     const q=tau*j/8+.35;
     const x=188*cos(q),y=138*sin(q);
     const dots=Array.from({length:20},(_,n)=>{
      const a=tau*n/20,r=25+8*cos(1.9*n+j);
      return [x+r*cos(a),y+r*sin(a)*.75]
     });
     dot(x,y,43,'#70bdbd93',34);
     poly(dots,'#90a854','#806246',3);
     const ready=alt?ease((p-.63-j*.295)/.37):ease((p-1.68-Math.floor(j/4)*.52)/.41);
     if(ready){
      if(alt||j%4===0){
       pose(x,y-3,ready,0,()=>{
        poly([[0,0],[-14,-31],[14,-31]],'#ab372c',ink,3);
        dot(0,-29,14,'#a93c2d');dot(0,-29,7,ivory)
       })
      }
      if(alt||j%4===0)for(let v=1;v<6;v++)dot(x*v/6,y*v/6,3.5,'#884834')
     }
    }
    const size=alt?118+36*ease((p-1.52)/1.98):144;
    stamp(a.lark,0,4,size,size,-.03*sin(3*t));
    c.restore();
    for(let d of [-1,1]){
     const x=d*width;box(x-18,-229,36,458,ink);
     box(x-15,-226,30,452,'#e09442');box(x-10,-226,14,452,ivory);
     for(let y of [-200,188])box(x-17,y,34,12,'#773d30')
    }
   });
   sparks(17,550,w,-64)
  }
  function voyage(){
   cover(a.sky,1.05+.08*f,.5+.04*f,.22);
   box(0,0,w,h,grad(0,394,alt?'#6935638f':'#13285cc7','#fd815a30','#32204fba'));
   orb(m,217,295,'#fff19e91');
   function waves(y,j){
    const points=[];
    for(let x=-14;x<w+18;x+=10)points.push([x,y+10*sin(.015*x+t*2+j)+6*cos(.026*x-4*t)]);
    poly([...points,[w+11,720],[-14,720]],grad(y-15,y+163,'#498bab','#29457a','#1e183c'));
    poly(points,null,'#ffd087',4);
    for(let u=0;u<32;u++){
     const z=fract(noise(u)-t*.14);
     const x=w*z,v=y+20+44*noise(u+13);
     poly([[x,v],[x+17+13*cos(u+t),v+1]],null,'#fcf2baad',2.2)
    }
   }
   const k=Math.min(1,w/644);
   waves(235,1);
   if(alt){
    const size=396*k;
    stamp(a.lark,m+(.5-f)*64*k,337-size*.39+9*cos(3*t),size,size,.06*sin(3*t));
    for(let j=0;j<8;j++){
     const u=unit((p-.05-.24*j)/1.15);
     const x=m+(j-3.5)*37*k,y=317+(j-4)*2-48*u;
     if(u){orb(x,y,32*k,'#ffb12ace');star(x,y,10*k*u)}
    }
   }else{
    for(const d of [-1,1]){
     const x=m+d*(197-114*ease(f))*k,y=329+13*sin(t*3+d);
     pose(x,y,k,d*(.08+.04*cos(t*2)),()=>{
      poly([[-90,-44],[-20,-38],[0,-99],[29,-43],[90,-54],[57,9],[-49,6]],'#fff4c3',ink,3);
      poly([[-90,-44],[0,-19],[90,-54],[55,8],[-48,7]],d>0?'#e98d35':'#ca5945',ink,3);
      poly([[-48,7],[0,-19],[55,8]],d>0?gold:'#f18c6c',ink,3);
      poly([[0,-99],[0,-20],[-24,-28]],'#dfa552')
     })
    }
   }
   waves(338,2);waves(409,3);sparks(25,489,w,133)
  }
  if(!part)circle();
  else if(part===3)last();
  else [laces,uniform,supper,part===1?chart:voyage][i]()
 }
 return makeFeature({title,assets,lines,paint,duration:16,stills:[2.7,7.42,[11.6,alt?9.08:9.65,10.5,10.9][i],14.7]})
};

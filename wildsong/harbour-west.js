'use strict';
// Four little epilogues. The choice recorded at the workbench controls both
// the object that was made and the way the local wildlings put it to use.
const harbourWestFilm=(i,choice=0)=>{
 const alt=Number(choice)===1,who=['Fenn','Marin','Perry','Pia'][i];
 const title=['The second loaf','Glass diver','Hot coals','The patient hunter'][i];
 const captions=[
  alt?['Two little rolls. I gave them matching hats.','Chirrup nudges the bigger roll over to its friend.','That settles it. Two big rolls tomorrow.']
     :['One loaf, with a seam right down the middle.','Chirrup waits for a second beak. Then they pull.','Right down the middle! Who taught you two to bake?'],
  alt?['I hung your pearl where Bubbler shared its air.','Bubbler tucks a little air under the light.','I can see it from the boat. Thank you, Bubbler.']
     :['Your new knots leave a way through the nets.','Bubbler slips through, then doubles back.','Oh! You went back for the little ones.'],
  alt?['I filled your bowl with the first apples of winter.','One apple rolls out. Cindlet gives it a nudge.','The warm one’s for me? I’ll save you a slice.']
     :['Your clay shelter will fit under the oldest tree.','Cindlet settles in. A little heat climbs the trunk.','Look up there. My first winter blossom!'],
  alt?['Your bridge reaches all the way to the nursery.','Bambug taps the knots. Something taps back.','I counted one pair of eyes. I missed the whole class!']
     :['Your folded leaf fits over all three seedlings.','Bambug tips the leaf, just a little.','One drop each. You’re a gardener, too!']
 ][i];
 const lines=[[0,['Bellhaven','Coral Key','Cinder Cay','Fernwild'][i],title],...[4,8,12].map((sec,j)=>[sec,j===1?'':who,captions[j]])];
 const species=[10,20,22,30][i];
 const assets={
  guest:'faces/'+[27,30,28,24][i]+'-0.webp',
  pet:'roster/'+species+'.webp',action:'roster/'+species+'-attack.webp',
  outside:['bg/1.webp','bg/2.webp','cinder/r2.webp','dawn/arena3.webp'][i],
  close:['haven/r0.webp','coral/r5.webp','cinder/r5.webp','fern/r2.webp'][i],
  ...[{laugh:'faces/27-3.webp'},{},{tree:'dawn/tree.webp',grass:'dawn/meadow.webp'},{grass:'dawn/meadow.webp'}][i]
 };
 function paint({c,a,t,w,h,m,part,p,f,box,line,fill,poly,dot,orb,grad,stamp,cover,star,unit,ease,mix,noise,fract,sin,cos,pi,tau}){
  const k=Math.min(1,w/687),end=part===3,begin=!part;
  const zoom=1.025+.068*f;
  function local(x,y,size,angle,body){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);body();c.restore()
  }
  function rim(x,y,r,ink,b=2,sy=r){
   c.beginPath();c.ellipse(x,y,r,sy,0,0,tau);line(ink,b)
  }
  function room(pic,shade,fy=.36){
   cover(pic,zoom,.46+.054*f,fy);box(0,0,w,h,shade)
  }
  function guest(){
   const size=begin?Math.min(w*.61,437):Math.min(w*.52,379);
   const x=m-(begin?209:222)*k-(1-ease(p/.65))*52*k;
   const y=[451,438,441,490][i]-size*.48+3*sin(2*t)+8*(1-ease(f));
   orb(x,y,size*.86,'#ffe38f92');
   stamp(end&&a.laugh?a.laugh:a.guest,x,y,size,size,.018*sin(t*2))
  }
  function gleams(){
   for(let j=0;j<36;j++){
    const u=fract(noise(j)+t*.113),y=540-502*u,x=noise(37+j)*w+27*sin(j+t);
    const r=(noise(14+j)*5+1)*sin(u*pi);
    if(j%7===1)star(x,y,r*1.5,'#fff9c9d9');
    else dot(x,y,r,'#ffe88c87')
   }
  }
  function love(x,y,delay,r){
   const u=unit((p-delay)/2.1);
   if(!u||u===1)return;
   local(x+sin(5*u)*13,y-96*u,r*Math.min(1,6*u,6-6*u),-.16+.25*sin(6*u),()=>{
    orb(0,0,1.83,'#ff8b6da2');
    c.beginPath();c.moveTo(0,.86);c.bezierCurveTo(-1.8,-.24,-.47,-1.36,0,-.61);c.bezierCurveTo(.47,-1.36,1.8,-.24,0,.86);
    fill('#ff4565');line('#fff3b5',.08);dot(-.39,-.43,.127,'#ffded9')
   })
  }
  function steam(x,y,spread){
   for(let j=-1;j<=1;j++){
    const u=fract(p*.52+.36*j),pts=[];
    for(let q=0;q<=12;q++){
     const X=x+spread*j+8*sin(t*4+q*.44+j);
     pts.push([X,y-u*85-q*2.9])
    }
    c.save();c.globalAlpha=sin(u*pi)*.55;poly(pts,null,'#fffbea',5);c.restore()
   }
  }
  // Bellhaven. Two scored crusts on a baker's check cloth.
  function table(y){
   box(0,y,w,h-y,grad(y,y+141,'#fff9d2','#dba46a','#923f28'));
   for(let j=-1;j<=Math.ceil(w/62);j++){
    const x=j*62;poly([[x,y],[x+29,y],[x+47,y+186],[x+7,y+186]],'#d3343f62')
   }
   for(let n=0;n<4;n++)box(0,y+32*n,w,15,'#be283e62');
   box(0,y,w,5,'#fff2b0')
  }
  function crust(d,apart){
   const offset=alt&&d===1&&part===2?42*(1-ease((p-1.23)/1.07)):0;
   const x=d*(alt?104+apart:83+apart)-offset;
   local(x,alt?-d*7:0,alt?1+.105*d:1,d*(.04+apart*.003),()=>{
    c.save();if(d<0)c.scale(-1,1);
    dot(0,66,108,'#60252175',16);
    c.beginPath();
    if(alt)c.ellipse(0,0,87,73,0,0,tau);
    else{
     c.moveTo(-83,-66);c.bezierCurveTo(76,-92,127,-8,72,47);
     c.quadraticCurveTo(43,80,-84,65);c.lineTo(-78,48);c.lineTo(-86,16);c.lineTo(-79,-6);c.closePath()
    }
    fill(grad(-75,66,'#ffe891','#e99c32','#bd5117','#72301d'));line('#622427',5);
    if(!alt&&apart>0){
     dot(-81,0,Math.min(17,apart*.65),'#ffdf97',62);
     for(let j=0;j<15;j++)dot(-86+noise(j)*12,noise(j+34)*104-52,2.5,'#ca8f47',2)
    }
    for(let j=0;j<3;j++)local(-46+j*41,-27+(j===1?-9:0),1,-.55,()=>{
     dot(0,0,10,'#9f3917',29);dot(-2,-3,8,'#ffeca2',26);dot(-1,-5,4,'#fff9dd',21)
    });
    for(let j=0;j<27;j++)dot((noise(j)-.5)*138,-46+noise(j+65)*84,2.6,'#fff1aeae',1.5);
    if(!alt&&apart<5){
     poly([[-83,-64],[-78,-31],[-83,-10],[-78,26],[-83,61]],null,'#8d371c',4)
    }else if(alt){
     dot(0,-69,46,'#ad352a',9);
     for(let b=-1;b<=1;b++)dot(b*17,-79-8*Number(!b),19,'#fff1c8',17);
     box(-26,-78,52,13,'#ffe1a3');box(-26,-71,52,5,'#108991')
    }
    c.restore()
   })
  }
  function bakery(){
   room(begin||end?a.outside:a.close,part===1?'#39132848':'#36182728',.11);
   if(begin||end)guest();
   const counter=begin?438:end?442:399;
   table(counter);
   const size=end?.56:part===1?1.25:.8;
   const scale=size*Math.min(1,w/(part===1?558:671));
   const x=m+(begin||end?94*k:0),y=counter+14*k-55*scale;
   const pull=part===2?ease((p-1.54)/.83):end?1:0;
   for(let d of [-1,1]){
    if(part!==1){
     const bounce=part===2?sin(pi*unit((p-1.4)/.54)):0;
     const arrive=part===2&&d===1?1-ease((p-.1)/1.24):0;
     const happy=end?Math.abs(sin(p*3.4+d*.45))*25:0;
     const size=(begin||end?171:230)*k;
     const px=x+d*((begin||end?113:198)+207*arrive+pull*24-37*bounce)*k;
     const py=counter-size*.39-happy-145*arrive+17*bounce;
     stamp(arrive>.15||bounce>.21?a.action:a.pet,px,py,size,size,.065*d*cos(t*4),d<0);
     if(end)love(px,py-size*.37,.24+(d+1)*.64,21*k)
    }
   }
   if(!begin){
    local(x,y,scale,0,()=>{
     for(const d of [-1,1])crust(d,pull*(alt?17:38));
     if(!end)steam(0,-86,89);
     if(part===2){
      for(let j=0;j<13;j++){
       const u=unit((p-1.87-noise(j)*.35)/.85);
       if(u)dot((noise(j+18)-.5)*132*u,50-108*sin(u*pi)+20*u,5,'#ffd679',3)
      }
     }
    })
   }
   gleams()
  }
  // Coral Key. A rope hoop gives the shoal a doorway. The alternate
  // lantern catches bubbles on the underside of a pearl.
  function bubble(x,y,r){
   dot(x,y,r,'#6bf8f920');rim(x,y,r,'#aafffaab',1.3);
   dot(x-r*.44,y-r*.54,r*.16,'#f1ffec')
  }
  function pier(){
   box(0,0,w,64,grad(0,62,'#160f27','#412530','#7d4629','#150f23'));
   for(const d of [-1,1]){
    const x=m+d*w*.445,b=Math.min(w*.095,88);
    box(x-b*.5,0,b,h,'#120f23a0');
    for(let j=0;j<9;j++)box(x-b*.5+noise(j+8)*b,0,2+noise(j)*9,h,'#11082252');
    for(let q=0;q<4;q++)box(x-b*.62,76+q*12,b*1.24,9,'#af8658')
   }
   for(let j=-4;j<=4;j++){
    const x=m+j*84+17*cos(.71*t+j);
    poly([[x-5,60],[x+6,60],[x-59,564],[x-174,564]],grad(60,542,'#affff83b','#abffff00'))
   }
  }
  function passage(x,y,r){
   local(x,y,r/154,0,()=>{
    for(const d of [-1,1]){
     for(let j=-4;j<=5;j++){
      const pts=[];
      for(let n=0;n<=18;n++){
       const dy=(n-9)*38,dx=103+(j+5)*51-dy*.47;
       pts.push([d*Math.max(dx,Math.sqrt(Math.max(0,161*161-dy*dy))),dy])
      }
      for(let q of [-1,1])poly(pts.map(([u,v])=>[u,v*q]),null,'#e6c480a5',3)
     }
    }
    rim(0,0,156,'#2d252d',25);rim(0,0,156,'#af7440',18);rim(0,0,155,'#ffe594',3);
    for(let j=0;j<42;j++){
     local(156*cos(j*tau/42),156*sin(j*tau/42),1,j*tau/42-.67,()=>{
      dot(0,0,14,'#fed978',6);dot(0,-2,10,'#fffabb',2)
     })
    }
    for(const d of [-1,1]){
     dot(d*156,0,20,'#67434a');dot(d*156,0,15,'#25cfc3');star(d*156,0,8)
    }
   })
  }
  function pearl(x,y,r){
   local(x,y,r/92,.06*sin(t*2),()=>{
    box(-5,-900,10,816,'#d7a069');rim(0,-100,15,'#ffd979',8);
    orb(0,0,232+23*sin(2*t),'#61fffaea');
    dot(0,0,95,'#583852');dot(0,0,91,grad(-86,93,'#fffed8','#9ffff9','#5796e5','#efa6ef'));
    rim(0,0,82,'#e6fcffae',4);orb(-18,-18,70,'#fffad2');
    dot(-33,-49,18,'#fffce2',11);star(-49,-26,15+5*sin(t*3));
    for(let d of [-1,1]){
     poly([[0,-79],[27*d,-97],[69*d,-61],[42*d,-59],[30*d,-33]],'#ffce6b','#9e542a',4)
    }
    dot(0,-80,20,'#633753');dot(0,-80,15,'#fc8458');star(-5,-85,7)
   })
  }
  function diver(){
   room(begin?a.outside:a.close,begin?'#0510373d':end&&alt?'#050830b0':'#00194070',.08);
   if(begin){
    guest();
    const sea=grad(387,635,'#88fffdbb','#0288bb','#093866');
    const edge=[];
    for(let x=-4;x<w+14;x+=13)edge.push([x,398+8*sin(x*.034+t*2)+4*sin(x*.084-4*t)]);
    poly([...edge,[w,h],[0,h]],sea);poly(edge,null,'#ffffff',3);
    const x=m+151*k,y=360+17*sin(t*3);
    stamp(a.pet,x,y,268*k,268*k,-.07*sin(t*2));
    bubble(x-34*k,y-124*k,48*k)
   }else{
    pier();
    const ringSize=Math.min(w*.35,185),tilt=sin(2*t)*6;
    if(alt){
     const x=m+26*k+tilt,y=part===1?292-126*(1-ease(f)):192;
     pearl(x,y,Math.min(w*.224,part===1?119:81));
     if(part===2||end){
      const dx=end?m-108*k:m+mix(235,18,ease(p/2.1))*k;
      const q=end?1:ease((p-1.18)/1.55);
      const bx=mix(dx-65*k,x-46*k,q),by=mix(411-27*k,307,q);
      if(q>0)bubble(bx,by,Math.min(w*.095,42)*Math.sqrt(q));
      if(end)for(let j=0;j<3;j++)bubble(bx+(j+1)*31*k,by-(j+1)*11,11+4*j);
      stamp(!end&&p<1.35?a.action:a.pet,dx,411+9*cos(t*3),216*k,209*k,.15*sin(t*2),end)
     }
     if(end){
      const light=unit(p/2);
      orb(x,y,300+198*light,'#fff28355');
      for(let d of [-1,1])poly([[x,y],[x+d*w*.74,320-25*sin(3*t)],[x+d*w*.74,149]],grad(110,322,'#fffdd644','#fff8bb0f'));
      love(m-98*k,338,.44,21*k)
     }
    }else{
     const cx=m+tilt,cy=301;
     passage(cx,cy,ringSize);
     if(part===1){
      const angle=tau*ease(p/3.45)-pi*.5;
      star(cx+ringSize*cos(angle),cy+ringSize*sin(angle),16)
     }else{
      const count=end?5:1;
      for(let j=0;j<count;j++){
       const u=end?unit((p-j*.34)/2.1):1-Math.abs(1-2*ease(f));
       const dx=end?mix(159,-163,u)+j*31:mix(189,-172,u);
       const x=cx+dx*k,y=cy+(end&&j?((j-1)%2?62:-58):0)*k+sin(4*t+j)*11;
       const size=(j?82:191)*k*(.73+.43*ease((u-.17)/.54));
       orb(x,y,size,'#83f7ec93');
       for(let b=0;b<5;b++){
        const z=fract(noise(j+b)+p*.81);
        bubble(x+(end||p<2?1:-1)*size*(.39+.34*z),y-(10+b*7)*z*k,(1-z)*size*.049)
       }
       stamp(j&&sin(t*4+j)>0?a.pet:a.action,x,y,size,size,.09*sin(t*3+j),!end&&p>2);
       if(end&&j===0)love(x,y-62*k,.75,25*k)
      }
     }
    }
   }
   for(let j=0;j<32;j++){
    const u=fract(noise(j)+t*(noise(j+4)*.2+.06)),y=602-u*520;
    if(begin&&y<380)continue;
    bubble(w*noise(j+3)+14*sin(t+j),y,3+noise(j+7)*11)
   }
  }
  // Cinder Cay. A petal pattern pressed into the wet clay recurs on the
  // shelter and bowl, the orchard flowers opening to match it.
  function flower(x,y,r){
   local(x,y,r/26,.3*sin(t),()=>{
    for(let j=0;j<5;j++){
     dot(0,-13,10,'#fe94a5',17);dot(0,-14,8,'#fff7dc',13);c.rotate(tau/5)
    }
    dot(0,0,7,'#f69828');dot(-2,-2,3,'#ffe059')
   })
  }
  function apple(x,y,r,angle=0){
   local(x,y,r/33,angle,()=>{
    for(const d of [-1,1]){
     dot(d*11,0,26,'#68132a',31);
     dot(d*10,0,25,grad(-32,31,'#fbaf2a','#f13520','#ab1533'),30)
    }
    poly([[0,-24],[2,-35],[8,-45]],null,'#703529',6);
    poly([[1,-35],[-16,-50],[-36,-46],[-20,-32]],'#a5cf3c','#366730',2);
    dot(-18,-13,8,'#fff9bf',5)
   })
  }
  function pottery(){
   const clay=grad(-126,108,'#ffd487','#e07d47','#92381e','#652333');
   if(alt){
    dot(0,3,179,'#552331',47);
    rim(0,3,177,'#e8ac69',8,47);
    for(let j=-2;j<=2;j++){
     const u=ease((p-.22-.32*(j+2))/.6);
     if(part===1&&!u)continue;
     apple(j*49,-13-(j%2===0?0:34)-(part===1?183*(1-u):0),39,j*.19)
    }
    c.beginPath();c.moveTo(-180,3);c.bezierCurveTo(-112,50,110,50,180,3);
    c.bezierCurveTo(148,146,-142,146,-180,3);fill(clay);line('#68202b',5);
    for(const [col,width] of [['#581f1c',22],['#2b9986',15],['#ffe686',3]]){
     c.beginPath();c.moveTo(-175,18);c.bezierCurveTo(-108,75,109,75,175,18);line(col,width)
    }
    for(let j=-2;j<=2;j++)flower(j*42,68-5*j*j,11)
   }else{
    c.beginPath();c.moveTo(-178,98);c.bezierCurveTo(-204,-232,204,-232,178,98);
    c.quadraticCurveTo(0,121,-178,98);fill(clay);line('#6e2630',6);
    c.beginPath();c.moveTo(-112,100);c.bezierCurveTo(-126,-121,126,-121,112,100);
    fill(grad(-62,97,'#200e23','#532735','#ffee98'));line('#ffd279',9);
    for(let j=0;j<7;j++){
     const q=(j-3)*.392;
     flower(141*sin(q),44-151*cos(q),14)
    }
    for(let d of [-1,1]){
     for(let j=0;j<3;j++)dot(d*149,38+23*j,7,'#f9d36c')
    }
   }
  }
  function earth(y){
   const lip=[];
   for(let j=0;j<=72;j++){
    const x=w*j/72;
    lip.push([x,y+7*sin(x*.03)+noise(j)*9])
   }
   poly([...lip,[w,h],[0,h]],grad(y,y+180,'#eccc8f','#834428','#362435'));
   for(let j=0;j<16;j++)stamp(a.grass,j*w/15,y+8,119+noise(j)*95,51+29*noise(j+58));
   for(let j=0;j<71;j++){
    const x=w*noise(j),yy=y+22+noise(j+34)*81;
    dot(x,yy,noise(j+11)*19+3,j%5?'#fcd785a3':'#7d432f9d',1.65)
   }
  }
  function orchard(){
   room(part===1?a.close:a.outside,begin||part===1?'#49111d3d':'#30102367',.11);
   const x=begin?m+132*k:part===1?m:alt?m+(end?20:-101)*k:m+41*k;
   const scale=part===1?Math.min(1.34,w/441):alt?(end?.61:.87)*k:1.21*k;
   if(part!==1){
    const tx=begin?m+202*k:x-67*k;
    stamp(a.tree,tx,-4,940,943);
    for(let j=0;j<10;j++){
     const u=j*.91-.14,bx=tx+sin(u)*319*k,by=114+cos(1.24*u)*65;
     if(end&&!alt){
      const grow=ease((p-j*.172)/.76);
      if(grow){orb(bx,by,62*grow,'#ffffaa9b');flower(bx,by,grow*(21+9*sin(j))*k)}
     }else if(!(j%2))apple(bx,by,24*k,.19*sin(2*t+j))
    }
    if(begin||end&&alt)guest();
    earth(419);
    for(let j=0;j<45;j++){
     const u=fract(noise(j)+t*.094),xx=noise(j+9)*w+13*sin(t*2+j);
     dot(xx,u*544,1.6+noise(j)*1.9,'#fff9eeae')
    }
   }else table(364);
   const y=part===1?389-93*scale:457-100*scale;
   orb(x,y+96*scale,236*scale,'#361029c6',48*scale);
   if(!begin){
    local(x,y,scale,0,pottery);
    if(part===1){
     steam(m,201,82);
     orb(m,389,322,'#ffa42a41',142)
    }
   }
   if(part!==1){
    const arrive=part===2?ease((p-.08)/1.88):1;
    const bx=begin?x:alt?m+(end?207:174)*k:x;
    const sx=bx+(1-arrive)*337*k;
    const size=k*(begin?270:alt?(end?202:244):188);
    const nudge=alt&&part===2?sin(pi*unit((p-2.41)/.9)):0;
    const sy=450-size*.4-20*Math.abs(sin(t*8))*(1-arrive)+9*nudge;
    dot(sx,452,size*.46,'#4215269d',size*.078);
    orb(sx,sy,size*.86,'#ff882590');
    stamp(arrive<.89||nudge>.48?a.action:a.pet,sx-15*k*nudge,sy,size,size,alt?.11*sin(t*3)-nudge*.15:.1*sin(t));
    if(!begin&&alt){
     const q=part===2?ease((p-1.35)/1.2):ease(p/1.94);
     const ax=part===2?mix(x,bx-98*k,q)-46*k*ease((p-2.91)/.7):mix(bx-144*k,m-188*k,q);
     const ay=part===2?mix(y-45*k,463,q)-73*sin(pi*q):463;
     if(end)orb(ax,ay,68,'#ffe33ea8');
     apple(ax,ay,38*k,q*tau);
     if(end){steam(ax,ay-21*k,13);love(m-95*k,303,1.43,25*k)}
    }
    if(!begin&&!alt){
     for(let j=0;j<11;j++){
      const u=fract(p*.39+noise(j+21));
      const xx=x+(sin(u*6+j)*97-36)*k,yy=391-u*292;
      orb(xx,yy,31*sin(pi*u),'#ffae3689');star(xx,yy,7*sin(pi*u))
     }
     if(end)love(bx,sy-67*k,.53,23*k)
    }
   }
   gleams()
  }
  // Fernwild. The tip of the umbrella pivots over the nursery. Its drops
  // land on the same frames that the three pairs of leaves unfurl.
  function leaf(x,y,rx,ry,angle){
   local(x,y,1,angle,()=>{
    c.beginPath();c.moveTo(-rx,0);c.bezierCurveTo(-.56*rx,-ry*1.3,.4*rx,-ry*1.3,rx,0);
    c.bezierCurveTo(.66*rx,.75*ry,-.32*rx,1.54*ry,-rx,0);
    fill(grad(-ry,ry,'#d9f178','#7fc22e','#277d42','#11523f'));line('#0f5333',3.3);
    for(let j=-2;j<=2;j++){
     const dx=j*rx*.26;
     for(let q of [-1,1]){
      const ex=dx+rx*.23,dy=ry*(.83-.35*Math.abs(j)/2);
      poly([[dx,0],[ex,q*dy]],null,'#dcff6ebd',Math.max(1,ry*.044))
     }
    }
    poly([[-rx,0],[rx,0]],null,'#e4fc8a',Math.max(1,ry*.067))
   })
  }
  function stalk(x,y,len,r,angle){
   local(x,y,1,angle,()=>{
    box(-len/2,-r,len,2*r,grad(-r,r,'#788e26','#cbe838','#8dc935','#3c7336','#123e29'));
    for(let j=-2;j<=2;j++){
     const xx=j*len*.2;
     box(xx-6,-r-2,12,2*r+4,'#355930');box(xx-4,-r-2,6,2*r+4,'#d0d858')
    }
   })
  }
  function crossing(){
   for(let d of [-1,1]){
    const x=d*219;
    stalk(x,-53,217,13,pi*.5);
    const rope=[];
    for(let j=0;j<=15;j++)rope.push([d*j*14.6,-81-41*(j/15)**2]);
    poly(rope,null,'#56352e',11);poly(rope,null,'#e9b456',6);
    for(let j=0;j<6;j++){
     const xx=d*(j+.5)*35;
     poly([[xx,-2],[xx,-81-41*(xx/219)**2]],null,'#dbb878',3)
    }
   }
   for(let j=0;j<2;j++)stalk(0,j*24,526,17,0);
   for(let d of [-1,1]){
    const x=d*219;
    for(let j=-1;j<=1;j++){
     poly([[x-19,j*8-9],[x+19,j*8+28]],null,'#ffd465',6);
     poly([[x+19,j*8-9],[x-19,j*8+28]],null,'#bb7134',6)
    }
    dot(x,11,9,'#ffcd6a');
    if(part===1)star(x,11,12+6*sin(t*6+d))
   }
  }
  function sprout(x,y,amount){
   local(x,y,.63+.37*amount,.08*sin(2*t+x),()=>{
    const height=47+35*amount;
    poly([[0,0],[1,-height-2]],null,'#17442a',11);
    poly([[0,0],[1,-height-2]],null,'#9fdc42',6);
    for(const d of [-1,1])leaf(26*d,-height-10,36,17,d*-.36);
    if(amount>0){
     orb(0,-height-41,63*amount,'#faff4a94');
     flower(0,-height-41,amount*23)
    }
   })
  }
  function nursery(){
   room(begin||end?a.outside:a.close,begin?'#0a44352f':alt?'#05293858':'#0f345474',.22);
   if(begin)guest();
   const x=begin?m+144*k:m,scale=begin?.56*k:Math.min(w/628,1.16);
   for(let d of [-1,1]){
    const dx=m+d*w*.469;
    stalk(dx,248,951,25,d*pi*.46);
    for(let j=0;j<3;j++)leaf(dx-d*21,118+j*87,69,19,d*.61+sin(t*1.8+j)*.05)
   }
   if(begin){
    stamp(a.pet,x,373,287*k,287*k,.056*cos(t*3));
    stamp(a.grass,x,488,320*k,88)
   }else if(alt){
    box(0,400,w,310,grad(395,560,'#84e4dcb7','#146aa7','#0b365f'));
    for(let j=0;j<17;j++){
     const u=fract(noise(j)+t*.21);
     dot(w*u,416+noise(j+48)*103,noise(j+2)*47,'#d5ffffb0',2.1)
    }
    local(x,372,scale,0,()=>{
     crossing();
     for(const side of [-1,1]){
      const b=w/(2*scale),width=Math.max(185,b-135);
      dot(side*(196+width*.5),58,width*.56,grad(21,92,'#739e39','#39602c','#103639'),34);
      for(let j=0;j<width;j+=96)stamp(a.grass,side*(263+j),45,208,102);
      for(let n=0;n<12;n++)dot(side*(217+noise(n)*width),74+20*noise(n+2),18+10*cos(n),'#96f6f7ad',1.8)
     }
     sprout(-242,61,1);sprout(-309,82,.58);
     if(part===2){
      const q=Math.pow(Math.max(0,sin(t*6)),6);
      stamp(q>.32?a.action:a.pet,125,-105+38*q,197,197,.05*sin(3*t));
      if(q>.25)star(33,-16,19*q);
      for(let d=0;d<3;d++)star(-173+37*d,-25,15*Math.pow(Math.max(0,-sin(t*6-d*.25)),4))
     }
     if(end){
      for(let j=0;j<5;j++){
       const q=ease((p-.25*j)/2.66),u=j===0?150:81;
       const dx=mix(116,-158,q)+j*63;
       stamp(sin(6*t+j)>.5?a.action:a.pet,dx,-u*.51-22*Math.abs(sin(t*6+j)),u,u,.04*sin(t*3+j))
      }
      love(50,-108,.92,25)
     }
    })
   }else{
    for(let j=0;j<71;j++){
     const y=fract(t*.59+noise(j))*514,x=w*noise(j*4)-y*.12;
     if(Math.abs(x-m)<222*scale&&y>178)continue;
     poly([[x,y],[x-3,y+19]],null,'#abf5ff88',1.8)
    }
    const tilt=part===2?.25*ease(p/2.45):end?.25-.2*ease(f):.047*sin(3*t);
    local(m,223+(1-k)*102,scale,0,()=>{
     stalk(-16,96,284,10,pi*.46);
     if(!end){
      dot(0,246,244,'#5cefe6ad',14);
      stalk(0,233,440,27,0);
      for(let j=0;j<4;j++)dot(-154+noise(j)*335,261+noise(j+3)*15,27,'#c2ffffca',1.5)
     }
     for(let j=-1;j<=1;j++){
      const u=unit((p-.42-(1-j)*.72)/.68);
      const dx=j*124+26;
      stamp(a.grass,dx,215,182,78);
      sprout(dx,216,end?ease((u-.59)/.41):0);
      if(end&&u>0&&u<.8){
       const dropX=mix(182,dx,u/.8),dy=35+133*(u/.8)**2;
       dot(dropX,dy,10,'#57d8f8',14);dot(dropX-3,dy-4,4,'#ebfff2')
      }
     }
     if(part===2||end)stamp(a.pet,-105,-114+6*sin(t*2),146,146,tilt,true);
     local(0,0,1,tilt,()=>{
      leaf(0,0,214,59,0);
      for(let j=0;j<3;j++){
       const u=part===2?ease((p-j*.32)/2.6):end?1:0;
       if(end&&p>.42+j*.72)continue;
       const x=mix(-146+j*87,199-j*18,u),y=-65+41*(x/214)**2;
       dot(x,y,13,'#78dbfe',10);dot(x-3,y-4,4,'#ffffff')
      }
     });
    })
   }
   gleams()
  }
  [bakery,diver,orchard,nursery][i]()
 }
 return makeFeature({title,assets,lines,paint,duration:16})
};

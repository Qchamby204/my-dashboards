'use strict';
// Ada's last transmission. Shot time is the only clock: a pause, a scrub or
// opening the memory a second time never touches game state or game RNG.
const squallFilm=(()=>{
 const assets={
  ...Object.fromEntries(Array.from({length:8},(_,i)=>['isle'+i,'sea/'+(i+1)+'.webp'])),
  town:'horizon/0.webp',pier:'dawn/festival.webp',tempest:'dawn/squall.webp',lark:'dawn/ship.webp',
  shore:'director/bell.webp',orlo:'players/18.webp',captain:'faces/5-1.webp',mira:'faces/4-2.webp',listens:'faces/4-3.webp',
  little:'roster/10.webp',glide:'roster/10-attack.webp',mother:'roster/11.webp',
  dive:'roster/50-coil.webp',rise:'roster/50.webp',call:'roster/50-attack.webp',gold:'roster/50-radiance.webp'
 };
 const lines=[
  [0,'Twelve years ago','The Great Squall'],
  [2.7,'','All eight tide gates closed at once.'],
  [6,'','Six boats were still out at sea.'],
  [9,'','Captain Ada turned the Lark across the last gate.'],
  [12,'Captain Orlo','Ada, cut us loose! You’ll go under!'],
  [15,'Captain Ada','Orlo, take Mira home.'],
  [18,'Captain Ada','Keep the red channel clear.'],
  [22,'Captain Ada','There are still young ones in the water.'],
  [26,'','Something answered from below.'],
  [29.6,'',''],
  [32,'Bellhaven','Twelve years later'],
  [36,'Mira','That’s Mum’s rescue call.']
 ];
 return makeFeature({assets,lines,paint,duration:40,title:'The Great Squall',
  cuts:[0,6,12,15,18,22,26,32,36,40],stills:[2.65,8.6,13.4,16.7,20.8,23.4,28.65,34.5,37.4],cards:[0,32]});
 function paint({c,a,t,w,h,m,narrow,s,still,part,rain,swell,sea,spray,ship,box,line,fill,poly,dot,orb,grad,stamp,cover,star,seal,unit,ease,mix,noise,fract,sin,cos,pi,tau}){
  function chart(){
   box(0,0,w,h,grad(0,h,'#08233e','#167987','#0e596b','#081e37'));
   const zoom=1+.018*t+.4*ease((t-5.4)/.8);
   c.save();c.translate(m,360);c.scale(zoom,zoom);c.rotate(.042-.015*t);c.translate(-m,-360);
   for(let x=-90;x<w+120;x+=58)box(x,-130,1,1000,'#f9e79c25');
   for(let y=-60;y<h+100;y+=58)box(-200,y,w+400,1,'#f9e79c25');
   for(let j=0;j<140;j++){
    const x=w*noise(j),y=h*noise(210+j);
    for(let k=0;k<3;k++)dot(x+10*k+2*sin(t+j),y+4*sin(k*2+j),5,'#c9ffff30',.84)
   }
   seal(w*.92,162,Math.min(w*.18,166),-.03);seal(w*.04,555,Math.min(w*.2,208),.09);
   const route=narrow?[[.19,442],[.38,540],[.77,482],[.59,356],[.24,299],[.21,162],[.61,126],[.81,239]]:
     [[.12,388],[.26,249],[.42,365],[.34,494],[.59,478],[.73,316],[.55,187],[.84,221]];
   const pts=route.map(([u,y])=>[w*u,y]);
   for(let k=0;k<8;k++){
    const [x,y]=pts[k],size=191*s;
    orb(x,y,size*.69,'#72ffffb3',size*.35);
    for(let j=0;j<3;j++){c.beginPath();c.ellipse(x,y,size*(.41+j*.08),size*(.17+j*.044),0,0,tau);line('#d6ffff78',1.1)}
    stamp(a['isle'+k],x,y-size*.23,size,size*.87)
   }
   const time=unit(t/4.75)*7;
   const points=pts.slice(0,1+Math.floor(time)),q=pts[Math.floor(time)+1];
   if(q){const p=points.at(-1);points.push([mix(p[0],q[0],fract(time)),mix(p[1],q[1],fract(time))])}
   poly(points,null,'#241b30ad',8);poly(points,null,'#f24a37',5);poly(points,null,'#ffcd85',1.5);
   points.forEach(([x,y],j)=>{
    const impact=unit((t-2.36-j*.385)/.22);
    dot(x,y,9,'#151b30');dot(x,y,7,impact?'#fe5939':'#ffc665');dot(x-1,y-2,3,'#fff9c9');
    if(impact){orb(x,y,32,'#ff4a20bd');box(x-9,y-2,18,4,'#ffe49b')}
    if(impact>0&&impact<1){c.beginPath();c.arc(x,y,impact*37,0,tau);line('#fff4c9',2*(1-impact))}
   });
   const [x,y]=points.at(-1);orb(x,y,66,'#ffce61a1');star(x,y,15+3*sin(t*6));c.restore()
  }
  function storm(q){
   cover(a.tempest,1.08+.045*sin(t*.57),.49+.11*sin(t*.32),.3);
   box(0,0,w,h,grad(0,h,'#05112f37','#0e275753','#032249c7'));
   if(!still){
    const f=Math.max(...[6.5,10.48,12.07,17.48,19.35,24.9].map(k=>Math.max(0,1-Math.abs(t-k)*5)));
    if(f){
     c.save();c.globalAlpha=f*.57;
     const x=w*(q?.26:.72),pts=[[x,0]];
     for(let i=1;i<14;i++)pts.push([x+92*sin(i*.3)+noise(i)*52,i*23]);
     poly(pts,null,'#68cfffaa',12);poly(pts,null,'#f3ffff',3);
     box(0,0,w,h,'#c3daff6e');c.restore()
    }
   }
  }
  function run(){
   const u=(t-6)/6;
   storm(true);
   if(t<9){
    sea(417,1,16);
    for(let i=0;i<6;i++){
     const x=w*((i+.4)/6+.075-.19*u),z=451+17*swell(x,2)+16*sin(i);
     ship(x,z,Math.min(w*.183,119+47*sin(i*.86)),i)
    }
    sea(471,2,25)
   }else{
    // Close on the Lark. Keep its bow clear of the foreground breakers.
    cover(a.tempest,1.12+.32*ease((t-9)/3),.48+.035*sin(t),.31);
    box(0,0,w,h,'#1445ac14');spray(m+117*s,452,fract((t-.2)*.82),139*s)
   }
   sea(546,4,46);sea(639,6,50);rain()
  }
  function warning(){
   storm(false);
   const d=t-12;
   const x=w*(narrow?.48:.35)+20*ease(d);
   box(0,0,w,h,grad(0,h,'#00000000','#29467a66','#021630ca'));
   orb(x,300,405,'#8ce4ffac');
   const size=Math.min(w*1.29,656+d*21);
   stamp(d<1.83?a.orlo:a.captain,x,409,size,size,.03*sin(t*2));
   rain(.9)
  }
  function receiver(){
   // The needle is driven by the peaks of the distress transmission.
   storm(true);box(0,0,w,h,'#040e2dd4');
   for(let d of [-1,1]){
    c.save();c.translate(m,360);c.scale(d,1);
    c.beginPath();
    for(let j=0;j<m+180;j+=4)c.lineTo(j,43+33*sin(j*.015)-j*.12);
    line('#071226',31);line('#72452a',24);line('#db9757',14);c.setLineDash([4,8]);line('#321c1aa6',21);
    seal(m*.59,-129,103,.03*sin(t));c.restore()
   }
   const u=(t-15)/3,scale=Math.min(1,w/584)*(1+.16*u);
   c.save();c.translate(m,337);c.scale(scale,scale);c.rotate(-.2+.14*u);
   for(const [r,col] of [[240,'#1f1521'],[233,grad(-210,215,'#fff6bf','#a2673d','#552425','#e8af52')],[213,'#30223b'],[205,'#d68e47'],[201,'#062546']])dot(0,0,r,col);
   for(let k=0;k<12;k++){
    dot(223,0,5,'#603130');dot(222,-1,3,'#ffe5a3');c.rotate(tau/12)
   }
   const power=Math.max(...[.16,.47,.91,1.33,1.73,2.1,2.55].map(v=>Math.exp(-Math.abs(t-15-v)*6)));
   for(let j=0;j<49;j++){
    const b=-pi*.83+j*pi*.66/48,r=j%4?155:142;
    poly([[cos(b)*r,sin(b)*r],[cos(b)*170,sin(b)*170]],null,j>38?'#ff6344':'#ffe5a6',j%4?1.5:4)
   }
   const a0=pi*(-.677+power*.45+.032*sin(t*19));
   poly([[-6,0],[164*cos(a0),164*sin(a0)],[6,0]],'#fc694b');
   dot(0,0,18,'#bb7934');dot(0,0,12,'#ffec98');orb(0,0,88,'#ffe19166');
   let pts=[];
   for(let j=-135;j<=135;j+=2)pts.push([j,67+(2+power*26)*sin(.11*j-22*t)*cos(.051*j+7*t)*sin(pi*(j+135)/270)]);
   poly(pts,null,'#63fbff51',9);poly(pts,null,'#b4fff1',3);
   for(let j=0;j<3;j++){dot((j-1)*32,120,7,'#ee9e49');orb((j-1)*32,120,29,'#ffb01abf')}
   c.restore();rain(.5)
  }
  function barrier(){
   const q=(t-18)/4,opening=(.065+.26*ease(q*2.1)-.12*ease((q-.72)/.28))*w;
   storm(false);box(0,0,w,h,grad(310,452,'#276db200','#002752d6'));sea(351,0,18);
   for(let j=5;j>=0;j--){
    const u=unit((t-18-j*.44+.7)*.4),x=m+(j%2?.5:-.5)*u*w*.43;
    if(u>0)ship(x,348+162*u+11*swell(x,2),Math.min(48+u*120,w*.25),j)
   }
   sea(461,2,22);
   for(const side of [-1,1]){
    c.save();c.translate(m+side*opening,0);c.scale(side,1);
    box(0,-10,w,489,grad(0,483,'#172949','#283d58','#11203e','#061a2f'));
    for(let j=0;j<7;j++){
     const x=19+j*92;box(x,0,8,485,'#09152f');box(x+8,0,3,485,'#536478');
     for(let k=0;k<8;k++){dot(x+26,57+k*69,5,'#10213c');dot(x+25,56+k*69,3,'#708698')}
    }
    for(let y of [95,300,422]){
     box(0,y,w,18,'#0d162c');box(4,y,w,3,'#856547');
     for(let j=0;j<19;j++)dot(j*39+23,y+8,4,'#b78d57')
    }
    box(-8,0,34,500,'#0c1933');box(-7,0,5,500,'#de965e');
    for(let j=0;j<9;j++){
     const y=j*60+(t*32)%60-31;
     c.beginPath();c.ellipse(62,y,j%2?9:18,31,.08,0,tau);line('#090e22',13);line('#796452',7);line('#ecb580',1)
    }
    for(let k=0;k<2;k++){
     const y=160+k*201;
     dot(13,y,27,'#091128');dot(13,y,20,'#c95725');dot(13,y,15,'#ffe1ac');orb(13,y,136,'#ff2800d9');star(13,y,10+5*sin(t*3))
    }
    c.restore();
    spray(m+side*opening,458,fract(t*.96+.14),117)
   }
   sea(500,4,32);sea(576,6,39);rain(.87)
  }
  function bird(x,y,size,i,fly){
   const phase=t*(fly?10:5)+i;
   stamp(fly?sin(phase)>.1?a.little:a.glide:a.little,x,y+sin(phase)*size*.06,size,size,.058*sin(phase),true)
  }
  function lost(){
   box(0,0,w,h,grad(0,595,'#192456','#275888','#6db2d4','#063254'));
   if(a.tempest?.width){
    c.save();c.globalAlpha=.7;
    c.drawImage(a.tempest,1024,0,508,334,0,0,w,389);c.restore()
   }
   for(let i=0;i<9;i++){
    const x=noise(28+i)*w,y=245+35*sin(i);
    poly([[x-87,344],[x-21,y+13],[x,y],[x+7,y+28],[x+75,349]],'#122e5278');
    orb(x,y,31,'#ffe69e91');star(x,y,3)
   }
   orb(m,250,w*.65,'#6694dfe0',340);sea(316,4,31);
   for(let j=0;j<7;j++){
    const x=m+(j-3)*w*.16;
    orb(x,330,35,'#ff633984');dot(x,330,4,'#ffe693')
   }
   const x=m+sin(t*1.8)*w*.08,y=432+swell(x,5)*34;
   const size=Math.min(w/484,1.12);
   c.save();c.translate(x,y);c.scale(size,size);c.rotate(.12*sin(t*2.4));
   poly([[-210,3],[-155,-20],[204,-9],[166,26],[-132,32]],'#693323','#dc9254',5);
   for(let j=0;j<3;j++)bird(-115+102*j,-59+j%2*-35,125+j%2*57,j,false);
   c.restore();
   sea(455,5,36);sea(560,6,55);
   orb(m,569,231*unit((t-24)/2),'#30ffffc6',61);rain(.7)
  }
  function breach(){
   const u=(t-26)/6,f=ease((t-26)/4.85),y=554-Math.sin(f*pi)*334;
   const x=m+w*(narrow?.26:.45)*(1-2*f);
   box(0,0,w,h,grad(0,h,'#111039','#2357a2','#56d2dd','#f9e7a4'));
   c.save();c.globalAlpha=.18;cover(a.tempest,1.26,.43,.42);c.restore();
   orb(m,271,w*.59,'#67ceffb6',375);
   for(let i=0;i<19;i++){
    const q=noise(i+120);
    poly([[m,526],[w*q-10,0],[w*q+20,0]],i%2?'#c4faff22':'#f9e3ff0f')
   }
   sea(414,1,29);
   const size=Math.min(w*.91,496+95*sin(pi*u));
   const creature=f<.086?a.dive:f<.34?a.rise:f<.63?a.gold:f<.82?a.call:a.dive;
   orb(x,y,size*.8,'#7dfcffdc');orb(x,y,size*.41,'#ffeec4dc');
   stamp(creature,x,y,size,size*.79,-.32+.65*f);
   spray(m+w*.36,455,(t-26.2)/2.1,287,'#d7ffff');
   spray(m-w*.36,455,(t-29.3)/2.6,314,'#d7ffff');
   sea(486,3,34);
   for(let j=0;j<3;j++){
    const f=unit((t-26.3-j*.3)/4.9),x=w*(.16+f*1.16)-j*.08*w;
    bird(x,470-101*Math.sin(f*pi*.79)+j*28,Math.min(142,w*.22)*(1-j*.13),j,true)
   }
   sea(587,5,49);
   for(let i=0;i<64;i++){
    const y=fract(noise(i+2)-u*(.65+noise(i+6)))*h,x=noise(i+72)*w,r=noise(i+91)*4.8;
    orb(x,y,3.1*r,'#65e6ff81');star(x,y,r)
   }
   const glow=ease((t-31)/1.05);if(glow){c.save();c.globalAlpha=glow;box(0,0,w,h,'#fff9e6');c.restore()}
  }
  function morning(){
   const f=(t-32)/4;
   box(0,0,w,h,grad(0,h,'#3583cc','#d9f7ff','#abffe0'));
   const height=409+42*f,width=height*1774/439;
   const rect={x:m-width*(.59+.054*f),y:0,width,height};
   if(a.town?.width)c.drawImage(a.town,rect.x,rect.y,width,height);
   if(typeof skylineMotion!=='undefined')skylineMotion.paint(c,t*1000,0,rect,{hour:1,weather:'sun',still});
   sea(height-4,1,5,true);sea(height+42,3,12,true);sea(height+124,5,20,true);
   for(let j=0;j<3;j++){
    const x=w*(f*1.7-.32)-j*86*s;
    bird(x,182+j*44+48*sin(t*1.4+j),Math.min(179,w*.32)*(1-.18*j),j,true)
   }
   c.save();c.globalAlpha=1-ease(f*3.8);box(0,0,w,h,'#fff9e6');c.restore()
  }
  function memory(){
   const f=(t-36)/4;
   cover(a.pier,1.14-.082*f,.5,.48);
   box(0,0,w,h,grad(0,h,'#13184833','#59213840','#0d153a85'));
   orb(m,311,395,'#ffe8af96');
   const size=Math.min(668,w*1.32);
   stamp(f<.78?a.mira:a.listens,m,399+11*(1-ease(f*1.6)),size,size,.02);
   for(let j=0;j<42;j++){
    c.save();c.translate(w*noise(j)+32*sin(t+j),800*fract(j*.146+t*(.07+.084*noise(j)))-36);
    c.rotate(t+j);dot(0,0,4+noise(j)*6,j%2?'#ff93ae':'#ffded7',1+3*Math.abs(cos(t*2+j)));c.restore()
   }
  }
  [chart,run,warning,receiver,barrier,lost,breach,morning,memory][part]();
 }
})();

// A shared camera, subtitle safe area, shot clock and reduced motion path.
// Everything a frame needs comes from the film, never the player's save.
function makeFeature({title,assets,lines,paint,duration=24,titleCard=true,cards=titleCard?[0]:[],cuts,stills}){
 const cue=t=>lines.findLast(row=>row[0]<=t)||lines[0];
 const pi=Math.PI,tau=pi*2,{sin,cos}=Math;
 const unit=x=>Math.max(0,Math.min(1,x)),mix=(a,b,p)=>a+(b-a)*p;
 const ease=x=>unit(x)**2*(3-2*unit(x)),fract=n=>n-Math.floor(n);
 const noise=i=>fract(sin(i*73.3842+15.92)*4317.43);
 function draw(c,art,seconds,width,height,still=false,poster=false){
  if(!(width>0&&height>0))return;
  const t0=Math.max(0,Math.min(duration-.001,seconds));
  const part=cuts?cuts.findLastIndex(n=>n<=t0):Math.floor(t0/4);
  const t=still?(stills?.[part]??part*4+2.6):t0;
  const p=t-(cuts?cuts[part]:part*4);
  const h=720,w=h*width/height,m=w/2,narrow=w<710,s=Math.min(1,w/875),a=art;
  c.save();c.scale(height/h,height/h);c.beginPath();c.rect(0,0,w,h);c.clip();
  c.fillStyle='#06112c';c.fillRect(0,0,w,h);c.lineJoin=c.lineCap='round';
  const box=(x,y,ww,hh,col)=>{c.fillStyle=col;c.fillRect(x,y,ww,hh)};
  const line=(col,b)=>{c.strokeStyle=col;c.lineWidth=b;c.stroke()};
  const fill=col=>{c.fillStyle=col;c.fill()};
  const poly=(points,col,edge,b=1)=>{
   c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
   if(col){c.closePath();fill(col)}if(edge)line(edge,b)
  };
  const dot=(x,y,r,col,ry=r)=>{c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);fill(col)};
  const orb=(x,y,r,col,ry=r)=>{
   c.save();c.translate(x,y);c.scale(r,ry);
   const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
   box(-1,-1,2,2,g);c.restore()
  };
  function grad(y,y2,...cols){
   const g=c.createLinearGradient(0,y,0,y2);
   cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
  }
  function stamp(img,x,y,ww,hh,angle=0,mirror=false){
   if(!(img?.width&&img.height))return;
   const k=Math.min(ww/img.width,hh/img.height);
   c.save();c.translate(x,y);if(angle)c.rotate(angle);if(mirror)c.scale(-1,1);
   c.drawImage(img,-img.width*k*.5,-img.height*k*.5,img.width*k,img.height*k);c.restore()
  }
  function cover(img,scale=1,fx=.5,fy=.5){
   if(!img?.width)return;
   const k=Math.max(w/img.width,h/img.height)*scale;
   c.drawImage(img,(w-k*img.width)*fx,(h-k*img.height)*fy,k*img.width,k*img.height)
  }
  function star(x,y,r,col='#ffffce'){
   poly([[x-r,y],[x-r*.19,y-r*.18],[x,y-r*1.62],[x+r*.18,y-r*.18],[x+r,y],[x+r*.18,y+r*.18],[x,y+r*1.62],[x-r*.19,y+r*.18]],col)
  }
  function seal(x,y,r,theta){
   c.save();c.translate(x,y);c.rotate(theta);
   for(const k of [.53,.77,.85,.91,1]){c.beginPath();c.arc(0,0,k*r,0,tau);line('#ffe49e8c',k===.91?2.7:1)}
   for(let i=0;i<64;i++){
    if(!(i%8)){
     poly([[0,-r*(i%16?.75:1.12)],[-r*.13,0],[0,0]],'#ffd888c9');
     poly([[0,-r*(i%16?.75:1.12)],[r*.13,0],[0,0]],'#664d43b3','#ffda7d',1)
    }
    poly([[0,.91*r],[0,(i%4?.96:1)*r]],null,'#fff0bf96',1.3);c.rotate(tau/64)
   }
   dot(0,0,r*.132,'#cb9251');dot(0,0,r*.09,'#142748');star(0,0,r*.067);
   c.restore()
  }
  function rain(k=1){
   c.save();
   for(let j=0;j<3;j++){
    c.beginPath();
    for(let i=j;i<Math.ceil(285*w/1280);i+=3){
     const time=t*(.7+j*.18),y=fract(noise(i+13)+time)*870-60;
     const x=fract(noise(i+80)-time*261/(w+150))*(w+150)-54;
     c.moveTo(x,y);c.lineTo(x-6-j*4,y+17+j*12)
    }
    c.globalAlpha=k*(.28-j*.052);line('#bde4ff',.95+j*.64)
   }
   c.restore()
  }
  function swell(x,k,time=t){
   return (sin(.011*x+time*2.45+k*1.8)*.69+cos(.026*x-time*2.07+k)*.27+sin(.05*x+time*1.7)*.14)
  }
  function sea(y,k,amp,day=false){
   const gap=8,points=[];
   for(let x=-gap;x<=w+gap;x+=gap)points.push([x,y+amp*swell(x,k)]);
   const shade=day?grad(y-amp,y+amp+112,'#b5fafa','#22b9d0','#1660a7','#0c3872'):
     grad(y-amp,y+amp+113,'#69dbeb','#116a92','#0e3d72','#081b49');
   poly([...points,[w+16,h+100],[-16,h+100]],shade);
   poly(points,null,day?'#fffde6b8':'#84d6ffa6',2+amp*.038);
   for(let j=0;j<points.length;j+=2){
    if(j+1<points.length){
     const [x,y]=points[j],v=noise(j+342+k),r=14+v*28;
     const a=(points[j+1][1]-y)*.09;
     c.save();c.translate(x,y+v*23+3);c.rotate(Math.atan(a)*.72);
     c.beginPath();c.moveTo(-r,-2);c.quadraticCurveTo(-5,4+6*v,r*.62,-5);line(day?'#d0ffee82':'#82cceb70',1.5);
     c.restore()
    }
    const [x,z]=points[j],r=noise(j+39*k),age=fract(noise(j+24)+t*.54);
    dot(x-10*age,z+age*amp*.6,r*17+1,day?'#fbfff0b1':'#9bdcff89',1.2+age*1.6);
    if(z<y&&amp>22){
     const v=amp*r*age;
     dot(x+v*.66,z-v*(1-age)*2,2.5*(1-age),'#d2fbffbc')
    }
   }
  }
  function spray(x,y,q,size,colour='#b4faff'){
   if(q<=0||q>=1)return;
   c.save();
   for(let i=0;i<110;i++){
    const u=unit((q+.07*noise(i+826))*(.83+.48*noise(i+24))),v=noise(i+92),left=i%2===0?1:-1;
    const dx=left*(v*.82+.24)*u,dy=-(.23+noise(i+3)*.8)*4*u*(1-u);
    c.globalAlpha=Math.min(1,3*(1-u),u*5);
    dot(x+dx*size,y+dy*size,(.5+v*1.55),colour,.9+v*(2+4*Math.abs(1-2*u)))
   }
   c.restore()
  }
  function ship(x,y,size,k,angle=0){
   const yaw=.105*sin(t*2.3+k)+angle;
   c.save();c.translate(x,y);c.rotate(yaw);
   stamp(a.lark,0,-size*.37,size,size);
   orb(size*.2,-size*.18,size*.124,'#fff4a8bf');
   c.restore()
  }
  c.save();paint({c,a,t,w,h,m,narrow,s,still,part,rain,swell,sea,spray,ship,box,line,fill,poly,dot,orb,grad,stamp,cover,star,seal,unit,ease,mix,noise,fract,sin,cos,pi,tau,p,f:p/4});c.restore();
  // Editorial text stays in the same safe area in portrait and landscape.
  box(0,0,w,h,grad(0,h,'#03112383','#07152d00','#07152d00','#06143315','#040c25e8'));
  const [start,by,words]=cue(t0);
  if(words&&!poster){
   const title=cards.includes(start);
   c.save();c.textAlign='center';c.textBaseline='middle';
   const max=w*.86,fontSize=title?Math.min(63,w*.094):Math.min(32,w*.054);
   const label=Math.min(20,w*.038),leading=fontSize*1.19;
   c.font='bold '+fontSize+'px '+(title?'Voyage, Georgia, serif':'Nunito, sans-serif');
   const lines=[''];
   for(const word of words.split(' ')){
    const str=(lines.at(-1)+' '+word).trim();
    if(c.measureText(str).width>max&&lines.at(-1))lines.push(word);
    else lines[lines.length-1]=str
   }
   const foot=title?566:579,y=foot-(lines.length-1)*leading*.5;
   const top=y-leading*.66-(by?label+16:0);
   box(0,top-55,w,720-top+55,grad(top-55,665,'#04102c00','#040f25db','#02091bf5'));
   c.shadowColor='#021128';c.shadowBlur=6;c.shadowOffsetY=2;
   if(!still)c.globalAlpha=.62+.38*ease((t0-start)/.19);
   c.fillStyle='#fff9df';lines.forEach((l,i)=>c.fillText(l,m,y+i*leading,max));
   if(by){
    c.font='bold '+label+'px Nunito, sans-serif';c.fillStyle='#ffd383';
    const b=y-leading*.64-label*.74;
    c.fillText(by.toUpperCase(),m,b,max);
    const side=c.measureText(by.toUpperCase()).width*.5+18;
    for(let k of [-1,1])star(m+k*side,b,4,'#ffdd8b')
   }
   c.restore()
  }
  if(!still){
   const fade=Math.max(1-ease(t0/.38),1-ease((duration-t0)/.32),!cuts&&part>0?.25*(1-ease(p/.21)):0);if(fade){c.globalAlpha=fade;box(0,0,w,h,'#03071b')}
  }
  c.restore()
 }
 return {assets,draw,cue,duration,title,lines}
}

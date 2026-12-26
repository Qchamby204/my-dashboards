'use strict';
// Pictures for the Lee. Painted files in far/ are used when they exist (see
// EXPANSION.md for the list). Until then everything here is drawn in code or
// borrowed from existing art with its colours changed. Nothing touches rules.
const farArt=(()=>{
 const home=typeof document!=='undefined'&&document.currentScript?.src?new URL('.',document.currentScript.src).href:'';
 const {sin,cos,PI}=Math,able=()=>typeof document!=='undefined'&&typeof Image!=='undefined';
 const canvas=(w,h)=>{const el=document.createElement('canvas');el.width=el.naturalWidth=Math.ceil(w);el.height=el.naturalHeight=Math.ceil(h);el.complete=true;return el};
 // far/index.json lists the painted files. release.py writes it, so dropping a
 // picture into far/ and running the release is all it takes.
 let list=null;const painted=new Map(),sprites=new Map();
 if(able()&&home&&typeof fetch==='function')fetch(home+'far/index.json').then(r=>r.ok?r.json():null).then(j=>{list=j?.files||{}}).catch(()=>{list={}});
 function picture(key){
  const file=list?.[key];if(!file)return null;
  let im=painted.get(key);
  if(!im){im=new Image;im.decoding='async';im.src=home+'far/'+file;painted.set(key,im)}
  return im.complete&&im.naturalWidth?im:null
 }
 const rand=(a,b=1)=>rd(a*3.1+b*17,b*5.7+a);
 const round=(z,x,y,w,h,r)=>{z.beginPath();if(z.roundRect)z.roundRect(x,y,w,h,r);else z.rect(x,y,w,h)};
 const shade=(z,x0,y0,x1,y1,...stops)=>{const g=z.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
 const glow=(z,x,y,r,col)=>{const g=z.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');z.fillStyle=g;z.fillRect(x-r,y-r,2*r,2*r)};

 // ---- a house that used to be a boat ----
 // Keel up, bow towards the street, with a door where the stem used to be.
 const paints={heal:['#b8433f','#e2705c','#7d2630','#f3d7a8'],shop:['#23707f','#46a3a8','#134757','#ffd88d'],wall:['#6b7a55','#97a873','#414d3a','#f0dcae'],shed:['#a8743c','#d7a35c','#6b4326','#f7dda5'],moot:['#31486f','#5d7ca6','#1c2a48','#f2c768'],a:['#7a5a79','#a98aa4','#4a3650','#f0d6b4'],b:['#5c7f8c','#8db3b8','#365461','#f0e0b8']};
 function hull(kind){
  const big=kind==='moot',W0=big?620:420,H0=big?540:380,el=canvas(W0,H0),z=el.getContext('2d'),[base,light,dark,trim]=paints[kind]||paints.a;
  const cx=W0*.5,foot=H0*.93,top=H0*(big?.2:.17),half=W0*.43,seed=kind.length*7+kind.charCodeAt(0);
  z.lineJoin=z.lineCap='round';
  // Stone footing the hull was set down on.
  for(let j=0;j<15;j++){
   const x=cx-half*1.02+j*half*2.04/14,r=W0*(.036+.014*rand(j,seed));
   z.fillStyle='#4b4a55';z.beginPath();z.ellipse(x,foot,r,r*.72,0,0,7);z.fill();
   z.fillStyle=j%3?'#9b958e':'#b6ad9e';z.beginPath();z.ellipse(x-1,foot-3,r*.86,r*.56,0,0,7);z.fill()
  }
  const shell=new Path2D();
  shell.moveTo(cx-half,foot-6);shell.bezierCurveTo(cx-half*1.12,H0*.52,cx-half*.62,top+H0*.05,cx,top);
  shell.bezierCurveTo(cx+half*.62,top+H0*.05,cx+half*1.12,H0*.52,cx+half,foot-6);shell.closePath();
  z.fillStyle=shade(z,cx-half,top,cx+half,foot,light,base,base,dark);z.fill(shell);
  z.save();z.clip(shell);
  // Overlapping strakes follow the curve of the hull down both sides.
  for(let n=0;n<13;n++){
   const k=n/12;
   for(const side of [-1,1]){
    const p=new Path2D();p.moveTo(cx,top-4+k*H0*.13);
    p.bezierCurveTo(cx+side*half*(.22+.55*k),top+H0*(.03+.16*k),cx+side*half*(.46+.72*k),H0*(.36+.2*k),cx+side*half*(.34+.72*k),foot+4);
    z.strokeStyle=dark+'cc';z.lineWidth=big?5:4;z.stroke(p);
    z.save();z.translate(0,-3);z.strokeStyle=light+'90';z.lineWidth=1.6;z.stroke(p);z.restore()
   }
  }
  // Weather: salt streaks, barnacles near the old waterline and moss below.
  for(let j=0;j<60;j++){
   const x=cx+(rand(j,seed)-.5)*half*2,y=top+H0*(.1+.6*rand(seed,j)),l=H0*(.03+.09*rand(j,3));
   z.strokeStyle=j%3?'#ffffff1f':'#1a203022';z.lineWidth=2+3*rand(j,8);z.beginPath();z.moveTo(x,y);z.lineTo(x+(x-cx)*.05,y+l);z.stroke()
  }
  for(let j=0;j<46;j++){
   const s=j%2?1:-1,x=cx+s*half*(.55+.42*rand(j,seed+2)),y=foot-H0*(.03+.17*rand(j,12)),r=2+4*rand(j,4);
   z.fillStyle=j%4?'#f3ead2d0':'#7f9a56c8';z.beginPath();z.ellipse(x,y,r,r*.8,0,0,7);z.fill()
  }
  // Brushwork: patched boards, a warm light on the left flank, a cool right one.
  for(let j=0;j<30;j++){
   const s=j%2?1:-1,k=.2+.7*rand(j,seed+5),x=cx+s*half*k,y=top+H0*(.16+.5*rand(seed+1,j)*k+.1*k),a=s*(.5+.55*k);
   z.save();z.translate(x,y);z.rotate(a);z.fillStyle=['#ffffff16','#00000018',trim+'26',dark+'44'][j%4];round(z,-W0*.05,-4,W0*(.06+.06*rand(j,6)),8+5*rand(j,7),2);z.fill();
   if(j%5===0){z.fillStyle='#1c1a26a0';for(const d of [-1,1]){z.beginPath();z.arc(d*W0*.03,0,1.7,0,7);z.fill()}}z.restore()
  }
  {const g=z.createRadialGradient(cx-half*.55,H0*.3,4,cx-half*.55,H0*.3,half*.95);g.addColorStop(0,'#fff0c44a');g.addColorStop(1,'#fff0c400');z.fillStyle=g;z.fillRect(0,0,W0,H0);
   const c2=z.createLinearGradient(cx,0,cx+half,0);c2.addColorStop(0,'#16244a00');c2.addColorStop(1,'#16244a66');z.fillStyle=c2;z.fillRect(cx,0,half*1.2,H0)}
  z.fillStyle=shade(z,0,H0*.62,0,foot,'#10183000','#10183088');z.fillRect(0,H0*.55,W0,H0*.45);
  z.restore();
  z.strokeStyle='#2a2234';z.lineWidth=5;z.stroke(shell);
  // The keel runs along the ridge like a roof beam.
  z.fillStyle='#3a2830';round(z,cx-W0*.035,top-H0*.07,W0*.07,H0*.13,6);z.fill();
  z.fillStyle='#8a5a3c';round(z,cx-W0*.028,top-H0*.062,W0*.056,H0*.11,5);z.fill();
  z.fillStyle='#d9a066';z.fillRect(cx-W0*.02,top-H0*.058,W0*.012,H0*.1);
  // A fishing net dries over one shoulder, corks and all.
  if(!big){z.save();z.clip(shell);z.strokeStyle='#e8d3a066';z.lineWidth=1.4;const nx=cx-half*.62,ny=H0*.34;for(let j=0;j<9;j++){z.beginPath();z.moveTo(nx-40+j*11,ny);z.quadraticCurveTo(nx-34+j*9,ny+50,nx-46+j*10+8*(j%2),ny+92);z.stroke();z.beginPath();z.moveTo(nx-46,ny+j*11);z.quadraticCurveTo(nx,ny+14+j*11,nx+46,ny+j*10);z.stroke()}for(let j=0;j<6;j++){z.fillStyle=j%2?'#e06a3c':'#f2c14e';z.beginPath();z.arc(nx-44+j*17,ny+90+5*(j%2),5,0,7);z.fill()}z.restore()}
  // A flat board front let into the bow.
  const fw=half*(big?1.02:1.08),fy=H0*(big?.47:.44),front=new Path2D();
  front.moveTo(cx-fw*.5,foot);front.lineTo(cx-fw*.5,fy+H0*.12);front.quadraticCurveTo(cx-fw*.38,fy,cx,fy-H0*.04);front.quadraticCurveTo(cx+fw*.38,fy,cx+fw*.5,fy+H0*.12);front.lineTo(cx+fw*.5,foot);front.closePath();
  z.fillStyle=shade(z,0,fy,0,foot,'#e8cfa2','#c79f6c','#8d6242');z.fill(front);
  z.save();z.clip(front);z.strokeStyle='#6b442e90';z.lineWidth=2;
  for(let x=cx-fw*.5;x<cx+fw*.5;x+=W0*.034){z.beginPath();z.moveTo(x,fy-20);z.lineTo(x,foot);z.stroke()}
  z.restore();z.strokeStyle='#4a2d28';z.lineWidth=6;z.stroke(front);z.strokeStyle=trim;z.lineWidth=2;z.stroke(front);
  // Door, step, portholes with a fire behind them.
  const dw=W0*(big?.15:.17),dh=H0*(big?.27:.31);
  z.fillStyle='#35211f';round(z,cx-dw/2-6,foot-dh-6,dw+12,dh+6,[dw*.5,dw*.5,2,2]);z.fill();
  z.fillStyle=shade(z,0,foot-dh,0,foot,light,dark);round(z,cx-dw/2,foot-dh,dw,dh,[dw*.46,dw*.46,2,2]);z.fill();
  z.strokeStyle='#1d1a2a66';z.lineWidth=2;for(const d of [-.17,.17]){z.beginPath();z.moveTo(cx+dw*d,foot-dh*.9);z.lineTo(cx+dw*d,foot);z.stroke()}
  z.fillStyle=trim;z.beginPath();z.arc(cx+dw*.3,foot-dh*.43,4,0,7);z.fill();
  z.fillStyle='#8d8378';round(z,cx-dw*.72,foot-5,dw*1.44,11,3);z.fill();z.fillStyle='#d5cab4';z.fillRect(cx-dw*.7,foot-5,dw*1.4,4);
  const port=(x,y,r)=>{glow(z,x,y,r*2.6,'#ffb95280');z.fillStyle='#4a2d28';z.beginPath();z.arc(x,y,r+5,0,7);z.fill();z.fillStyle='#d99c4a';z.beginPath();z.arc(x,y,r+2.5,0,7);z.fill();z.fillStyle='#ffe59a';z.beginPath();z.arc(x,y,r-1,0,7);z.fill();z.strokeStyle='#7d4a2d';z.lineWidth=2.4;z.beginPath();z.moveTo(x-r,y);z.lineTo(x+r,y);z.moveTo(x,y-r);z.lineTo(x,y+r);z.stroke()};
  for(const s of [-1,1])port(cx+s*fw*.34,foot-dh*.62,W0*.032);
  if(big){port(cx,fy+H0*.035,W0*.026);
   // The Moot flies one patch from every boat that never got home.
   z.strokeStyle='#4b2f2c';z.lineWidth=3;z.beginPath();z.moveTo(cx,top-H0*.02);z.quadraticCurveTo(cx-half*.7,top+H0*.24,cx-half*1.02,foot-H0*.2);z.moveTo(cx,top-H0*.02);z.quadraticCurveTo(cx+half*.7,top+H0*.24,cx+half*1.02,foot-H0*.2);z.stroke();
   const flags=['#c93f3a','#f0c25a','#2f8b97','#efe6cc','#7d5aa0','#5d9a56'];
   for(const s of [-1,1])for(let j=1;j<9;j++){const k=j/9,x=cx+s*half*((1-k)*2*k*.7+k*k*1.02),y=(1-k)**2*(top-H0*.02)+2*k*(1-k)*(top+H0*.24)+k*k*(foot-H0*.2);z.fillStyle=flags[(j+(s>0?3:0))%6];z.beginPath();z.moveTo(x-10,y);z.lineTo(x+10,y);z.lineTo(x+1,y+25);z.fill();z.strokeStyle='#2a223470';z.lineWidth=1;z.stroke()}
  }else{
   // Stove pipe with a tin hat.
   const x=cx+half*.5,y=top+H0*.16;z.fillStyle='#39374a';z.fillRect(x-7,y-H0*.13,14,H0*.15);z.fillStyle='#77788c';z.fillRect(x-4,y-H0*.13,4,H0*.15);z.fillStyle='#2b2938';z.beginPath();z.moveTo(x-15,y-H0*.125);z.lineTo(x,y-H0*.17);z.lineTo(x+15,y-H0*.125);z.fill()
  }
  // A washing line of ordinary life: a coil of rope, a crab pot, a lamp.
  const lx=cx-half*.92;z.strokeStyle='#5b3a2c';z.lineWidth=5;z.beginPath();z.moveTo(lx,foot);z.lineTo(lx,foot-H0*.26);z.lineTo(lx+20,foot-H0*.28);z.stroke();
  glow(z,lx+20,foot-H0*.23,30,'#ffc65ab0');z.fillStyle='#ffdf8c';round(z,lx+14,foot-H0*.27,12,17,3);z.fill();z.strokeStyle='#5a3829';z.lineWidth=2;z.stroke();
  for(let j=0;j<4;j++){z.strokeStyle=j%2?'#caa067':'#8f6840';z.lineWidth=4.4;z.beginPath();z.ellipse(cx+half*.84,foot-5-j*4,20-j,8,0,0,7);z.stroke()}
  return el
 }

 // ---- smaller things ----
 function stand(kind){
  const el=canvas(240,240),z=el.getContext('2d');z.lineCap=z.lineJoin='round';
  const wood=(x0,y0,x1,y1,w)=>{z.strokeStyle='#3c2426';z.lineWidth=w+5;z.beginPath();z.moveTo(x0,y0);z.lineTo(x1,y1);z.stroke();z.strokeStyle='#96623c';z.lineWidth=w;z.stroke();z.strokeStyle='#d8a063';z.lineWidth=w*.26;z.beginPath();z.moveTo(x0-w*.22,y0);z.lineTo(x1-w*.22,y1);z.stroke()};
  const rope=(pts,w,iron)=>{const p=new Path2D();p.moveTo(...pts[0]);for(let j=1;j<pts.length-1;j++)p.quadraticCurveTo(...pts[j],(pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2);p.lineTo(...pts.at(-1));z.strokeStyle=iron?'#23212f':'#4c2f22';z.lineWidth=w+4;z.stroke(p);z.strokeStyle=iron?'#6d6b80':'#c99c62';z.lineWidth=w;z.stroke(p);z.setLineDash([3,7]);z.strokeStyle=iron?'#b7b4c6':'#f3d59b';z.lineWidth=w*.5;z.stroke(p);z.setLineDash([])};
  if(kind==='prints'){
   // Old footsteps, still faintly lit.
   for(let j=0;j<5;j++){const x=78+(j%2)*46+j*5,y=206-j*36,k=1-j*.09;glow(z,x,y,34*k,'#fff0a8a0');z.fillStyle='#fff8cfd8';z.save();z.translate(x,y);z.rotate(.12*(j%2?1:-1));z.beginPath();z.ellipse(0,-6*k,10*k,16*k,0,0,7);z.fill();z.beginPath();z.ellipse(0,14*k,7.5*k,8*k,0,0,7);z.fill();z.restore()}
  }else if(kind==='kettle'){
   z.fillStyle='#16203a55';z.beginPath();z.ellipse(120,212,66,14,0,0,7);z.fill();
   z.strokeStyle='#2d2630';z.lineWidth=11;z.beginPath();z.arc(120,96,50,PI*1.08,PI*1.92);z.stroke();z.strokeStyle='#a87f52';z.lineWidth=5;z.stroke();
   z.fillStyle='#32262e';z.beginPath();z.moveTo(164,140);z.quadraticCurveTo(208,136,214,102);z.lineTo(228,106);z.quadraticCurveTo(224,166,166,184);z.fill();
   z.fillStyle=shade(z,60,90,180,210,'#f0a46a','#b9572f','#6b2a26');z.beginPath();z.ellipse(120,154,62,54,0,0,7);z.fill();z.strokeStyle='#32262e';z.lineWidth=6;z.stroke();
   z.fillStyle='#ffe0b060';z.beginPath();z.ellipse(98,134,14,24,.5,0,7);z.fill();z.fillStyle='#7a3429';z.beginPath();z.ellipse(120,104,34,11,0,0,7);z.fill();z.stroke();z.fillStyle='#e0a45f';z.beginPath();z.arc(120,92,8,0,7);z.fill()
  }else if(kind==='nails'){
   z.fillStyle='#16203a55';z.beginPath();z.ellipse(120,206,70,14,0,0,7);z.fill();
   z.fillStyle=shade(z,0,110,0,206,'#c78d54','#7b4a30');round(z,58,118,124,86,8);z.fill();z.strokeStyle='#3c2426';z.lineWidth=6;z.stroke();z.lineWidth=3;for(const y of [146,174]){z.beginPath();z.moveTo(60,y);z.lineTo(180,y);z.stroke()}
   for(let j=0;j<9;j++){const x=74+j*11.5,a=(rand(j,4)-.5)*.6;z.save();z.translate(x,120);z.rotate(a);z.fillStyle='#474a5c';z.fillRect(-3,-46-10*rand(j,9),6,60);z.fillStyle='#b9bccb';z.fillRect(-2,-46,2,46);z.fillStyle='#5d6073';z.fillRect(-8,-52-10*rand(j,9),16,7);z.restore()}
  }else if(kind==='coil'){
   z.fillStyle='#16203a55';z.beginPath();z.ellipse(120,204,108,22,0,0,7);z.fill();
   for(let j=0;j<6;j++){const y=190-j*21,r=100-j*5;z.fillStyle='#4c2f22';z.beginPath();z.ellipse(120,y,r+3,27,0,0,7);z.fill();z.fillStyle=shade(z,20,0,220,0,'#e3b878','#b98650','#7f5636');z.beginPath();z.ellipse(120,y-2,r,24,0,0,7);z.fill();z.strokeStyle='#6b44278c';z.lineWidth=2;for(let k=0;k<26;k++){const a=k/26*PI;z.beginPath();z.moveTo(120+cos(a)*r,y-2+sin(a)*24);z.lineTo(120+cos(a+.09)*(r-13),y-2+sin(a+.09)*15);z.stroke()}}
   z.fillStyle='#3a2a2c';z.beginPath();z.ellipse(120,82,48,13,0,0,7);z.fill()
  }else{
   const iron=kind==='cable';
   z.fillStyle='#16203a55';z.beginPath();z.ellipse(120,214,60,13,0,0,7);z.fill();
   wood(92,212,92,84,iron?20:22);wood(152,212,152,84,iron?20:22);wood(70,128,176,128,15);
   for(let j=0;j<4;j++)rope([[78,142+j*13],[120,156+j*13],[168,142+j*13]],9,iron);
   rope([[168,150],[196,140],[218,96],[238,58]],iron?10:9,iron);
   if(kind==='post'){z.strokeStyle='#d5333e';z.lineWidth=6;z.beginPath();z.moveTo(92,96);z.quadraticCurveTo(62,64,82,54);z.quadraticCurveTo(100,56,94,94);z.quadraticCurveTo(104,52,122,58);z.quadraticCurveTo(130,74,96,97);z.stroke()}
   else{z.fillStyle='#8a8da0';z.beginPath();z.arc(122,124,20,0,7);z.fill();z.strokeStyle='#2b2938';z.lineWidth=6;z.stroke();z.fillStyle='#b5582f';z.beginPath();z.arc(122,124,7,0,7);z.fill()}
  }
  return el
 }
 function sprite(kind){
  if(!able())return null;
  const file=picture(kind);if(file)return file;
  let el=sprites.get(kind);
  if(!el){el=kind.startsWith('hull')?hull(kind.slice(5)):stand(kind);sprites.set(kind,el)}
  return el
 }

 // ---- the weather, seen from behind it ----
 const skies=new Map();
 // Built from three paintings the game already owns: the evening from the title
 // screen, the storm over Voltridge and the cloud banks under Sunspire. A plain
 // evening stands in while they load.
 const loose=new Map(),source=url=>{let im=loose.get(url);if(!im){im=new Image;im.decoding='async';im.src=url;loose.set(url,im)}return im.complete&&im.naturalWidth?im:null};
 const paints2=()=>[source('opening/sky.webp'),source('arena/4.webp'),source('horizon/7.webp')];
 function weather(kind){
  const w=1774,h=439,el=canvas(w,h),z=el.getContext('2d'),above=kind==='above',near=kind==='tarry';
  const [eve,storm,bank]=paints2();el.whole=!!(eve&&storm&&bank);z.imageSmoothingQuality='high';
  z.fillStyle=shade(z,0,0,0,h,...(above?['#2a3f86','#8a78c4','#f2a98f','#ffe3b0']:['#5f92c6','#a9d0dc','#fbecc8','#ffc689']));z.fillRect(0,0,w,h);
  if(!el.whole)return el;
  const flip=(on,draw)=>{z.save();if(on){z.translate(w,0);z.scale(-1,1)}draw();z.restore()};
  // Feather one drawing into the sky with a soft-edged mask.
  const patch=(im,[sx,sy,sw,sh],[x,y,pw,ph],mask,mirror,filter='none')=>{
   const p=canvas(pw,ph),q=p.getContext('2d');q.imageSmoothingQuality='high';q.filter=filter;q.save();if(mirror){q.translate(pw,0);q.scale(-1,1)}q.drawImage(im,sx,sy,sw,sh,0,0,pw,ph);q.restore();q.filter='none';
   q.globalCompositeOperation='destination-in';for(const g of mask(q,pw,ph)){q.fillStyle=g;q.fillRect(0,0,pw,ph)}z.drawImage(p,x,y)
  };
  const fade=(q,x0,y0,x1,y1,...a)=>{const g=q.createLinearGradient(x0,y0,x1,y1);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),'rgba(0,0,0,'+v+')'));return g};
  if(above){
   z.filter='saturate(.92) brightness(.93)';z.drawImage(eve,300,0,1232,262,0,-20,w,h*.76);z.filter='none';
   z.fillStyle=shade(z,0,0,0,h*.62,'#1f2c78b0','#5b4a9a50','#ffb08a30');z.fillRect(0,0,w,h);
   glow(z,w*.57,h*.5,420,'#ffd9a090');
   // The storm is a floor. It goes round, a very long way down.
   const lump=[1419,262,355,177];
   for(const [row,top,tall,wide,dim] of [[0,.5,.2,250,.86],[1,.56,.27,330,.95],[2,.66,.36,430,1]])
    for(let j=-1;j*wide<w+wide;j++)patch(bank,lump,[Math.round(j*wide*.86-row*90),Math.round(h*(top+.02*sin(j*2.3+row))),wide,Math.round(h*tall)],(q,a,b)=>[row<2?fade(q,0,0,0,b,0,.9,1,1,.8,0):fade(q,0,0,0,b,0,.85,1,1,1),fade(q,0,0,a,0,0,1,1,1,0)],(j+row)%2,'brightness('+dim+') hue-rotate('+(row*8-14)+'deg)');
   z.fillStyle=shade(z,0,h*.5,0,h,'#ffd0a800','#8a6fc02a','#43408a78');z.fillRect(0,h*.5,w,h*.5);
   return el
  }
  flip(near,()=>z.drawImage(eve,300,28,1232,305,0,0,w,h));
  if(near){z.fillStyle='#2f6f7a26';z.fillRect(0,0,w,h)}
  // The wall itself, heaped up at both ends, with the evening let in between.
  const cloud=[0,0,335,250],reach=near?760:640;
  for(const [mirror,x] of [[false,-20],[true,w-reach+20]]){
   patch(storm,cloud,[x,-16,reach,Math.round(h*.8)],(q,a,b)=>[mirror?fade(q,0,0,a,0,0,.35,.92,1,1):fade(q,0,0,a,0,1,1,.92,.35,0),fade(q,0,0,0,b,1,1,1,.85,0)],mirror,near?'brightness(.98) saturate(.85)':'brightness(1.1)');
   const g=z.createLinearGradient(mirror?w:0,0,mirror?w-reach*.8:reach*.8,0);g.addColorStop(0,'#1a2350b8');g.addColorStop(1,'#1a235000');z.fillStyle=g;z.fillRect(0,0,w,h)
  }
  for(let j=0;j<120;j++){const u=rand(j,71),x=u*w;if(Math.abs(u-(near?.43:.57))<.2)continue;const g=z.createLinearGradient(0,h*.35,0,h*.86);g.addColorStop(0,'#c9d8f000');g.addColorStop(.5,'#c9d8f0'+(j%2?'22':'14'));g.addColorStop(1,'#c9d8f000');z.fillStyle=g;z.save();z.transform(1,0,-.16,1,70,0);z.fillRect(x,h*.35,3+16*rand(j,5),h*.52);z.restore()}
  return el
 }
 const skyKey=()=>farSkin.sky;
 function horizon(){
  if(!able())return null;
  const key=skyKey(),file=picture('horizon-'+key);if(file)return file;
  if(!skies.get(key)?.whole&&(!skies.has(key)||paints2().every(Boolean)))skies.set(key,weather(key));
  return skies.get(key)
 }
 // Lightning inside the wall, drawn over the finished sky. Above the weather
 // there is one small light instead, spelling a name.
 function skyMotion(t,{x,y,width:w,height:h}){
  if(motionLow)t=0;
  c.save();
  if(skyKey()==='above'){
   const beat=Math.floor(t/210)%14,on=!t||[0,2,3,4,6].includes(beat);
   const px=x+w*.52,py=y+h*.585;
   if(on){c.globalCompositeOperation='screen';glow(c,px,py,h*.16,'#ffe9a8f0');glow(c,px,py,h*.03,'#ffffffff');c.fillStyle='#fff6d080';c.fillRect(px-h*.004,py,h*.008,h*.1)}
  }else if(t){
   for(let j=0;j<2;j++){
    const n=Math.floor(t/3700+j*.53),f=(t/3700+j*.53)%1;
    if(f>.075||rand(n,j)<.35)continue;
    const u=rand(n,j+5)<.5?.08+.26*rand(n,3):.7+.24*rand(n,4);
    c.globalCompositeOperation='screen';c.globalAlpha=(1-f/.075)*.8;glow(c,x+w*u,y+h*(.3+.2*rand(n,8)),h*.36,'#dfe9ffd0')
   }
  }
  c.restore()
 }

 // ---- ground: wet sand on the flats, old shell on Tarry ----
 function bed(z,x,y,span){
  const kind=farSkin.ground;
  if(kind==='sand'){
   const wet=(u,v)=>farWorld.flat(u,v);
   z.save();z.beginPath();let any=false;
   for(let v=y-1;v<=y+span;v++)for(let u=x-1;u<=x+span;u++)if(wet(u,v)&&terrain(u,v)!=='~'){any=true;z.moveTo((u+.5)*R+R*.86,(v+.5)*R);z.arc((u+.5)*R,(v+.5)*R,R*.86,0,7)}
   if(any){
    z.clip();z.fillStyle='#d9c08f';z.fillRect((x-1)*R,(y-1)*R,(span+2)*R,(span+2)*R);
    z.fillStyle='#8fa9a033';z.fillRect((x-1)*R,(y-1)*R,(span+2)*R,(span+2)*R);
    for(let v=y-1;v<=y+span;v++)for(let u=x-1;u<=x+span;u++){
     if(!wet(u,v))continue;const r=rd(u*1.7,v+4),a=u*R,b=v*R;
     // Ripples the tide left, all leaning the same way, and shallow pools.
     z.strokeStyle='#8a714c5c';z.lineWidth=1.5;for(let k=0;k<3;k++){const yy=b+k*11+4*sin(u*.9+v);z.beginPath();z.moveTo(a-2,yy);z.quadraticCurveTo(a+R*.5,yy+5*sin(u+v*.7),a+R+2,yy+4*sin((u+1)*.9+v)-4*sin(u*.9+v));z.stroke()}
     z.strokeStyle='#fff3cf66';z.lineWidth=1;z.beginPath();z.moveTo(a,b+15);z.quadraticCurveTo(a+16,b+19,a+R,b+15);z.stroke();
     if(r>.93&&terrain(u,v)==='.'){const wide=15+r%.01*1400;for(const [g,col] of [[3,'#b59d6d90'],[0,'#7fb3b2b8'],[-4,'#a9d8d2b0']]){z.fillStyle=col;z.beginPath();z.moveTo(a+16-wide-g,b+16);z.bezierCurveTo(a+16-wide*.6,b+6-g*.6,a+16+wide*.2,b+12-g*.6,a+16+wide*.7,b+8-g*.5);z.bezierCurveTo(a+18+wide+g,b+10,a+16+wide*.9,b+22+g*.5,a+16+wide*.2,b+21+g*.5);z.bezierCurveTo(a+16-wide*.3,b+27+g*.5,a+16-wide*.8,b+24,a+16-wide-g,b+16);z.fill()}z.fillStyle='#f4fffbb0';z.beginPath();z.ellipse(a+14,b+13,7,1.4,-.1,0,7);z.fill()}
     else if(r<.13){z.fillStyle=r<.05?'#f7efe0':r<.09?'#e8a48c':'#c9d7dc';z.beginPath();z.arc(a+10+90*r,b+18,3.4,PI,0);z.fill();z.strokeStyle='#7b5a4a80';z.lineWidth=.8;z.stroke()}
     else if(r>.82){z.strokeStyle='#4f7350c0';z.lineWidth=2.4;z.beginPath();z.moveTo(a+6,b+20);z.quadraticCurveTo(a+14,b+12,a+27,b+19);z.stroke()}
    }
   }
   z.restore()
  }
  if(kind==='shell'){
   // Great hexagonal plates under the moss. World coordinates keep the seams
   // continuous between sections.
   const s=5.2,wide=s*Math.sqrt(3);
   z.save();z.lineJoin='round';
   for(let row=Math.floor((y-9)/(s*1.5));row<=(y+span+9)/(s*1.5);row++)for(let col=Math.floor((x-10)/wide);col<=(x+span+10)/wide;col++){
    const hx=(col+(row&1)*.5)*wide+.4*sin(row*3+col),hy=row*s*1.5;
    const plate=k=>{const p=new Path2D();for(let a=0;a<6;a++){const q=a*PI/3+PI/6,rr=s*k*(1+.05*sin(a*7+row+col*3));p[a?'lineTo':'moveTo']((hx+cos(q)*rr+.5)*R,(hy+sin(q)*rr+.5)*R)}p.closePath();return p};
    const outer=plate(.97);
    z.strokeStyle='#e4dca22e';z.lineWidth=30;z.stroke(outer);z.strokeStyle='#16282a96';z.lineWidth=13;z.stroke(outer);z.strokeStyle='#8a8f6a70';z.lineWidth=6;z.stroke(outer);z.strokeStyle='#f0e7b288';z.lineWidth=3;z.save();z.translate(-2,-4);z.stroke(outer);z.restore();
    for(const k of [.72,.48,.25]){z.strokeStyle='#22403866';z.lineWidth=5;z.stroke(plate(k));z.strokeStyle='#dfe0a624';z.lineWidth=2;z.save();z.translate(-1,-4);z.stroke(plate(k));z.restore()}
   }
   z.restore()
  }
 }
 // Steps up between the plates, and the seabed showing where a wall slid back.
 function steps(z,x,y,span){
  for(const [u,v] of farWorld.stairs())if(u>=x-1&&u<=x+span&&v>=y-1&&v<=y+span){
   const a=u*R,b=v*R-4,n=5,h=R*1.24;
   for(let k=0;k<n;k++){const t=b+h*k/n,d=h/n;z.fillStyle=k%2?'#8a8468':'#a7a07e';z.fillRect(a,t,R,d);z.fillStyle='#fff6d060';z.fillRect(a,t,R,1.2);z.fillStyle='#3a3f35';z.fillRect(a,t+d*.68,R,d*.32)}
  }
 }

 // ---- backdrops for conversations ----
 const scenes=new Map(),waiting=new Set;
 function scene(kind){
  const file=list?.[kind];if(file)return home+'far/'+file;
  const plain='opening/sky.webp';
  if(!able()||typeof URL.createObjectURL!=='function')return plain;
  let s=scenes.get(kind);
  if(s)return s.src;
  if(!paints2().every(Boolean)){
   // Not loaded yet: show the evening alone, and change the scene when it is.
   if(!waiting.has(kind)){waiting.add(kind);let n=0;const again=()=>{if(paints2().every(Boolean)){waiting.delete(kind);scene(kind)}else if(++n<60)setTimeout(again,250);else waiting.delete(kind)};setTimeout(again,120)}
   return plain
  }
  scenes.set(kind,s={src:plain});
  const w=1280,h=860,el=canvas(w,h),z=el.getContext('2d');if(!el.toBlob)return plain;
  const sky=weather(kind==='farSky'?'above':kind==='far1'?'tarry':'overkeel'),line=h*(kind==='farSky'?.8:.52);
  z.fillStyle=kind==='far0'?'#8d8458':'#2f5a40';z.fillRect(0,0,w,h);
  z.drawImage(sky,kind==='far1'?-w*.1:-w*.28,0,w*1.35,line/(kind==='farSky'?.98:.92));
  if(kind==='farSky'){glow(z,w*.5,h*.47,90,'#ffe9a8f0');glow(z,w*.5,h*.47,16,'#ffffffff');z.fillStyle=shade(z,0,h*.78,0,h,'#4c6b46','#26402f');z.beginPath();z.moveTo(0,h*.86);z.quadraticCurveTo(w*.5,h*.76,w,h*.86);z.lineTo(w,h);z.lineTo(0,h);z.fill()}
  else if(kind==='far0'){
   z.fillStyle=shade(z,0,line,0,h,'#cdb98e','#b79a69','#7e7a4c');z.beginPath();z.moveTo(0,line+26);z.bezierCurveTo(w*.3,line-14,w*.6,line+34,w,line+4);z.lineTo(w,h);z.lineTo(0,h);z.fill();
   for(let j=0;j<240;j++){const y=line+20+(h-line)*rand(j,51),k=(y-line)/(h-line);z.strokeStyle=(j%2?'#fff0c4':'#6d5a38')+'44';z.lineWidth=1+2*k;const x=rand(j,52)*w;z.beginPath();z.moveTo(x,y);z.quadraticCurveTo(x+20+40*k,y-4*k,x+40+90*k,y);z.stroke()}
   for(const [k,x,y,s] of [['a',.1,.6,.42],['b',.27,.585,.36],['shed',.47,.6,.4],['wall',.83,.6,.42],['moot',.66,.66,.62],['heal',.06,.83,.86],['shop',.97,.86,.92]]){const im=hull(k),ww=im.width*s*1.05,hh=im.height*s*1.05;z.fillStyle='#1c234055';z.beginPath();z.ellipse(w*x,h*y,ww*.5,hh*.09,0,0,7);z.fill();z.drawImage(im,w*x-ww/2,h*y-hh*.95,ww,hh)}
  }else{
   z.fillStyle=shade(z,0,line,0,h,'#86a860','#4d7f48','#234936');z.beginPath();z.moveTo(0,line+60);z.quadraticCurveTo(w*.55,line-50,w,line+30);z.lineTo(w,h);z.lineTo(0,h);z.fill();
   z.save();z.clip();z.lineJoin='round';
   for(let r=0;r<6;r++)for(let q=-1;q<8;q++){const k=.35+r*.32,x=w*(.5+(q+(r%2)*.5-3.5)*.13*(.7+r*.34)),y=line+20+r*r*13+r*30,p=new Path2D();for(let a=0;a<6;a++){const g=a*PI/3+PI/6;p[a?'lineTo':'moveTo'](x+cos(g)*118*k,y+sin(g)*46*k)}p.closePath();z.strokeStyle='#1d3a2c88';z.lineWidth=5*k+2;z.stroke(p);z.strokeStyle='#dfe6a366';z.lineWidth=2;z.save();z.translate(-1,-3);z.stroke(p);z.restore()}
   z.restore();
   const post=stand('post');z.drawImage(post,w*.1,h*.5,210,210)
  }
  el.toBlob(blob=>{if(blob){s.src=URL.createObjectURL(blob);const p=typeof document!=='undefined'&&$('panorama');if(p?.style?.backgroundImage?.includes(plain)&&reel?.want===kind)p.style.backgroundImage='url('+s.src+')'}},'image/webp',.9);
  return plain
 }

 // ---- newcomers in borrowed clothes ----
 // Turn every colour except skin and hair-brown, once, into a small canvas.
 const looks=new Map();
 function restyle(im,row){
  const [,,turn,sat]=row,w=im.naturalWidth,h=im.naturalHeight,el=canvas(w,h),z=el.getContext('2d',{willReadFrequently:true});
  z.drawImage(im,0,0);
  let px;try{px=z.getImageData(0,0,w,h)}catch{return im}
  const d=px.data,a=turn/60;
  for(let n=0;n<d.length;n+=4){
   if(!d[n+3])continue;
   const r=d[n],g=d[n+1],b=d[n+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),s=hi-lo;if(s<14)continue;
   let q=hi===r?((g-b)/s+6)%6:hi===g?(b-r)/s+2:(r-g)/s+4;
   // Skin, wood and warm hair live between red-orange and yellow-orange.
   const warm=q>.12&&q<.86?Math.min(1,Math.min(q-.12,.86-q)*9):0;if(warm===1)continue;
   const f=1-warm,qq=(q+a)%6,k=s*sat,base=hi-k,i=Math.floor(qq),t=qq-i,up=base+k*t,down=base+k*(1-t);
   const [R1,G1,B1]=[[hi,up,base],[down,hi,base],[base,hi,up],[base,down,hi],[up,base,hi],[hi,base,down]][i];
   d[n]=r+(R1-r)*f;d[n+1]=g+(G1-g)*f;d[n+2]=b+(B1-b)*f
  }
  z.putImageData(px,0,0);return el
 }
 const newcomer=id=>farPeople[id-farFirst];
 function dress(id,im){
  if(!im?.naturalWidth)return null;
  let own=looks.get(id);if(!own)looks.set(id,own=new WeakMap());
  let el=own.get(im);
  // The copy keeps the file's address: drawing code sizes figures by it.
  if(!el){own.set(im,el=restyle(im,newcomer(id)));if(el!==im)el.src=im.src}
  return el
 }
 // Close-up for conversations. The borrowed face shows for the moment it
 // takes to change its colours, then swaps itself.
 const faces=new Map();
 function face(id){
  const row=newcomer(id);if(!row)return '';
  const file=list?.['face-'+id];if(file)return home+'far/'+file;
  const plain='faces/'+row[1]+'-0.webp';
  if(!able()||typeof URL.createObjectURL!=='function')return plain;
  let f=faces.get(id);
  if(!f){
   faces.set(id,f={src:plain});
   const im=new Image;im.onload=()=>restyle(im,row).toBlob?.(blob=>{
    if(!blob)return;f.src=URL.createObjectURL(blob);
    document.querySelectorAll?.('img[src="'+plain+'"]').forEach(el=>{el.src=f.src})
   },'image/webp',.92);im.src=plain
  }
  return f.src
 }
 function warmFaces(){for(const j of farPeople.keys())face(farFirst+j);if(able()&&paints2().every(Boolean)&&!scenes.size)for(const k of ['far0','far1'])scene(k)}
 // The two islands' own badges. A painting named crest0 or crest1 replaces them.
 const badges=[];
 function badge(n){
  if(list?.['crest'+n])return home+'far/'+list['crest'+n];
  if(badges[n])return badges[n];
  const el=canvas(128,128),z=el.getContext('2d');if(!el.toDataURL)return '';
  z.lineJoin=z.lineCap='round';
  const disc=(r,f)=>{z.fillStyle=f;z.beginPath();z.arc(64,64,r,0,7);z.fill()};
  disc(61,'#3b2219');disc(58,shade(z,0,8,0,120,'#ffe9a6','#e2a23c','#9a5a1e'));disc(49,'#3b2219');disc(46,n?shade(z,0,18,0,110,'#ffdf9a','#8fcf8e','#2f7a62'):shade(z,0,18,0,110,'#ffd79a','#7fb6c9','#1f5474'));
  z.save();z.beginPath();z.arc(64,64,46,0,7);z.clip();
  if(!n){
   z.fillStyle='#143c58';z.fillRect(0,92,128,40);z.strokeStyle='#a9e4ea';z.lineWidth=3;z.beginPath();z.moveTo(20,97);z.quadraticCurveTo(42,91,64,97);z.quadraticCurveTo(86,103,108,97);z.stroke();
   const p=new Path2D('M26 91C26 58 44 34 64 26C84 34 102 58 102 91Z');z.fillStyle=shade(z,26,30,102,92,'#6d8fc0','#36558a','#1d3057');z.fill(p);z.strokeStyle='#1c1830';z.lineWidth=4;z.stroke(p);
   z.strokeStyle='#17294b';z.lineWidth=2.4;for(const d of [-1,1])for(const k of [12,25]){z.beginPath();z.moveTo(64,28);z.quadraticCurveTo(64+d*k*1.25,56,64+d*k*1.15,90);z.stroke()}
   z.fillStyle='#ffd267';z.strokeStyle='#5a3110';z.lineWidth=3.4;const b=new Path2D('M46 82C52 78 50 58 64 56C78 58 76 78 82 82Z');z.fill(b);z.stroke(b);z.beginPath();z.arc(64,86,5,0,7);z.fill();z.stroke();z.fillStyle='#fff3bd';z.beginPath();z.ellipse(58,68,3,8,.3,0,7);z.fill()
  }else{
   const p=new Path2D('M20 92C20 58 40 42 64 42C88 42 108 58 108 92Z');z.fillStyle=shade(z,20,42,108,94,'#a8c96a','#5f9150','#2c5a45');z.fill(p);z.strokeStyle='#1d2b22';z.lineWidth=4;z.stroke(p);
   z.strokeStyle='#e6dc93';z.lineWidth=3;z.beginPath();for(let k=0;k<7;k++){const a=k*PI/3;z.lineTo(64+17*cos(a),68+15*sin(a))}z.stroke();
   for(const [a,b,x,y] of [[47,68,24,72],[81,68,104,72],[55,55,48,43],[73,55,80,43],[55,81,50,92],[73,81,78,92]]){z.beginPath();z.moveTo(a,b);z.lineTo(x,y);z.stroke()}
   z.strokeStyle='#1d2b22';z.lineWidth=6;z.beginPath();z.moveTo(64,42);z.lineTo(64,27);z.stroke();z.strokeStyle='#7a4a26';z.lineWidth=3;z.stroke();
   z.lineWidth=3;z.strokeStyle='#1d2b22';z.fillStyle='#ffd35e';z.beginPath();z.arc(64,25,8,0,7);z.fill();z.stroke()
  }
  z.restore();return badges[n]=el.toDataURL()
 }
 // A battle scene of the island's own, once one is painted.
 const arena=n=>list?.['arena'+n]?'far/'+list['arena'+n]:'';
 return {badge,arena,picture,sprite,scene,horizon,skyMotion,bed,steps,face,dress,warmFaces,newcomer,glow,get files(){return list}}
})();

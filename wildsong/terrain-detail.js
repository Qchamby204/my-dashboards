'use strict';

// The travel chart and collision grid keep their original resolution. The walking
// camera paints only its surroundings, in reusable high-resolution canvas sections.
const islandLandscape=(()=>{
 const span=10,px=48,tiles=new Map(),swatches={};
 const groundKeys=['grass','grass','ash','forest','grass','snow','moon','grass'];
 // Ground wash, path glaze, paving glaze, ocean depth, shallows, foam, cliff, beach, flecks.
 const palettes=[
  ['#24874d24','#d68c3225','#ffe5ae22','#00629842','#31decf','#e6fff7','#975a42','#ffd892','#ffb8bf'],
  ['#d7eb5926','#f7d87022','#fee5a329','#0cb7be2d','#51f4d5','#fffde2','#c58353','#ffefbd','#ff8c62'],
  ['#991f2426','#b0362387','#8d2e1a5b','#9d1c30f2','#fe4930','#ffde75','#522538','#f48e43','#ffb644'],
  ['#07544421','#66352150','#27534043','#014e62a6','#37cead','#d4ffba','#524530','#c1a754','#fff67b'],
  ['#b6781d50','#a2581732','#92603239','#1539548d','#60c9ce','#fff4bf','#685248','#edbc62','#ffe063'],
  ['#a4dcfe13','#9ac5f0c7','#a3c6ebae','#205cb48a','#80defc','#f4ffff','#507ca4','#d2faff','#ffffff'],
  ['#32177320','#672b80ac','#56478ba8','#1d1352ce','#785bda','#dec4ff','#453267','#c199d9','#edcaff'],
  ['#ef921689','#ffa44029','#ffae5521','#253e9573','#73ccd7','#fff5d1','#905342','#f8c170','#ffe481']
 ];
 let surface,coast,rock,artState,actors;
 function texture(key,backup){
  if(!swatches[key]){
   const src=new Image;
   src.src='architecture/'+key+'.webp';
   swatches[key]=src
  }
  const name='landscape-'+key;
  if(swatches[key].complete&&swatches[key].naturalWidth){townArt[name]=swatches[key];return name}
  return backup
 }
 function prepare(i){
  return [texture(groundKeys[i],'grass'),texture('road','earth'),texture('paving','paving'),texture('water','water')]
 }
 function release(){
  tiles.clear();surface=null;actors=null
 }
 function oval(z,x,y,rx,ry,col,angle=0){
  z.fillStyle=col;z.beginPath();z.ellipse(x,y,rx,ry,angle,0,7);z.fill()
 }
 function pool(z,x,y,w,h,col){
  z.save();z.translate(x,y);z.scale(w,h);
  const g=z.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  z.fillStyle=g;z.fillRect(-1,-1,2,2);z.restore()
 }
 // Trace exposed cell edges clockwise. A loop around a lake automatically winds
 // in the opposite direction. A right turn separates diagonally touching islands.
 function contour(x0,y0,contains,roughness){
  const edges=new Map(),key=(x,y,d)=>(y*1024+x)*4+d;
  for(let y=y0-2;y<y0+span+2;y++)for(let x=x0-2;x<x0+span+2;x++){
   if(!contains(x,y))continue;
   if(y===y0-2||!contains(x,y-1))edges.set(key(x,y,0),[x,y,0]);
   if(x===x0+span+1||!contains(x+1,y))edges.set(key(x+1,y,1),[x+1,y,1]);
   if(y===y0+span+1||!contains(x,y+1))edges.set(key(x+1,y+1,2),[x+1,y+1,2]);
   if(x===x0-2||!contains(x-1,y))edges.set(key(x,y+1,3),[x,y+1,3])
  }
  const line=new Path2D(),rim=[];
  for(let step of edges.values()){
   let points=[];
   while(step){
    const [x,y,d]=step,[dx,dy]=dirs[(d+3)%4];
    edges.delete(key(x,y,d));
    for(let n=0;n<4;n++){
     const a=x*R+n*dx*8,b=y*R+n*dy*8;
     const r=(rd(a,b)-.5)*roughness;
     points.push([a+dy*r,b-dx*r]);
     // Don't decorate the artificial boundary outside the section.
     if(n===2&&a>=(x0-1.5)*R&&b>=(y0-1.5)*R&&a<=(x0+span+1.5)*R&&b<=(y0+span+1.5)*R)rim.push([a,b,dy,-dx])
    }
    const a=x+dx,b=y+dy;
    step=edges.get(key(a,b,(d+1)%4))||edges.get(key(a,b,d))||edges.get(key(a,b,(d+3)%4))
   }
   const count=points.length,mid=(a,b)=>(a+b)*.5;
   line.moveTo(mid(points[0][0],points[count-1][0]),mid(points[0][1],points[count-1][1]));
   for(let n=0;n<count;n++){
    const [x,y]=points[n],[a,b]=points[(n+1)%count];
    line.quadraticCurveTo(x,y,mid(x,a),mid(y,b))
   }
   line.closePath()
  }
  return {line,rim}
 }
 function stripe(z,line,width,colour,dy=0){
  z.save();z.translate(0,dy);z.strokeStyle=colour;z.lineWidth=width;z.stroke(line);z.restore()
 }
 function coat(z,line,material,tone){
  z.fillStyle=material;z.fill(line);z.fillStyle=tone;z.fill(line)
 }
 function coastLine(z,land,palette,i){
  const {line,rim}=land,[,,,,shallows,foam,cliff,beach]=palette;
  stripe(z,line,38,shallows+'39',3);stripe(z,line,28,shallows+'99',3);
  stripe(z,line,21,foam+'aa',4);stripe(z,line,18,cliff+'a3',5);
  stripe(z,line,16,cliff,5);stripe(z,line,15,beach,2);
  for(const [x,y,dx,dy] of rim){
   const r=rd(x,y);
   for(let n=0;n<9;n++){
    const s=rd(y+n,x),j=n*3.9-15,d=10+s*6;
    const a=x+dx*d+dy*j,b=y+dy*d-dx*j+4;
    oval(z,a,b,.7+s*1.76,.42+s*.59,foam+(s>.42?'bf':'66'));
    if(dy>0)oval(z,x+j,y+8+s,1.7+s*1.1,2.2+s*2,cliff+'9e',.1);
    if(s<.52)oval(z,x+dx*5+dy*j,y+dy*5-dx*j+2,.7+s*2,.7,cliff+'70')
   }
   // Occasional submerged stones, crabs or tidal plants on the water side.
   if(r>.78){
    const im=r>.93?coast:rock;
    const w=(r>.93?24:10)+rd(y,x)*14;
    const a=x+dx*13,b=y+dy*13+6;
    oval(z,a,b,w*.53,w*.18,foam+'87');oval(z,a,b-1,w*.5,w*.15,'#1b204e83');
    if(im?.naturalWidth){
     const h=Math.min(w,w*im.naturalHeight/im.naturalWidth);
     z.drawImage(im,a-w/2,b-h*.88,w,h)
    }else oval(z,a,b-1,w*.37,w*.16,cliff)
   }
  }
  stripe(z,line,7,cliff+'99',2);stripe(z,line,4,i===5?'#ffffff':beach)
 }
 function paths(z,road,town,earth,paving,palette){
  stripe(z,road.line,9,'#25382933');stripe(z,road.line,6,palette[7]+'c4');
  stripe(z,road.line,3,palette[6]+'d4');
  coat(z,road.line,earth,palette[1]);
  stripe(z,town.line,3,'#6743307e');coat(z,town.line,paving,palette[2]);
  for(const [x,y,dx,dy] of road.rim){
   for(let n=0;n<6;n++){
    const v=rd(y+n,x),s=rd(x+n,y),j=29*s-14,d=(v-.75)*13;
    const a=x+dy*j+dx*d,b=y-dx*j+dy*d;
    oval(z,a,b+.64,.85+s*1.4,.7+s*.5,'#6937166e',v-.5);
    oval(z,a,b,.7+s*1.25,.45+s*.47,s<.44?'#9d693b6e':'#fff5c4a5',v-.5)
   }
  }
 }
 function dock(z,x,y){
  const pier=(dx,dy)=>terrain(x+dx,y+dy)==='=';
  const across=pier(-1,0)&&pier(1,0)&&!pier(0,-1)&&!pier(0,1);
  z.save();z.translate(x*R,y*R);
  if(across){z.translate(R,0);z.rotate(Math.PI/2)}
  z.fillStyle='#412338';z.fillRect(0,0,R,R);
  for(let j=0;j<4;j++){
   const py=j*8,s=rd(x,y*4+j),n=8*s;
   const grain=z.createLinearGradient(0,py,0,py+7);
   grain.addColorStop(0,'#ffcd79');grain.addColorStop(.23,s>.36?'#d57c39':'#eb9855');
   grain.addColorStop(.78,'#af562e');grain.addColorStop(1,'#743631');
   z.fillStyle=grain;z.fillRect(0,py,R,7.6);
   oval(z,15+n,py+3,5+s*3,.52,'#6b261e86');
   oval(z,19-n,py+5,8+s*2,.42,'#ffbf72a6');
   for(let a of [4,28]){oval(z,a,py+4,1,.9,'#653231');oval(z,a,py+3.65,.64,.53,'#ffc676')}
  }
  for(let d of [-1,1]){
   if(!across&&pier(d,0))continue;
   const a=d===1?30:2;
   z.fillStyle='#4c2a37';z.fillRect(a-2,0,4,R);z.fillStyle='#ed9a4e';z.fillRect(a-1.5,0,2.2,R);
   oval(z,a+1,6,4.6,5,'#532539');oval(z,a,4,4,3.8,'#ffcf83');oval(z,a,4,2.5,2.3,'#9e5032');oval(z,a,4,1.68,1.5,'#e99042')
  }
  z.restore()
 }
 function section(x,y,names){
  const i=S.i,palette=palettes[i],fallback=climates[i],a=x*R,b=y*R;
  const image=document.createElement('canvas');
  image.width=image.height=span*px;
  const z=image.getContext('2d'),scale=px/R;
  z.setTransform(scale,0,0,scale,-a*scale,-b*scale);z.lineJoin='round';
  const [grass,earth,paving,sea]=names.map((name,n)=>coastPattern(name,[9,7,6,10][n]*R,z)||fallback[[0,3,3,4][n]]);
  const dry=(u,v)=>!'~='.includes(terrain(u,v)),land=contour(x,y,dry,6);
  const wash=names[0]==='grass'?['#24874d24','#d7eb5926','#ab5345d1','#195f4488','#b6781d50','#dceeffea','#5a588fce','#ef921689'][i]:palette[0];
  if(land.rim.length||!dry(x,y)){
   z.fillStyle=sea;z.fillRect(a,b,span*R,span*R);
   z.fillStyle=palette[3];z.fillRect(a,b,span*R,span*R);
   if(land.rim.length){coastLine(z,land,palette,i);coat(z,land.line,grass,wash)}
  }else{
   z.fillStyle=grass;z.fillRect(a,b,span*R,span*R);
   z.fillStyle=wash;z.fillRect(a,b,span*R,span*R)
  }
  const road=contour(x,y,(u,v)=>terrain(u,v)===':',5);
  const paved=contour(x,y,(u,v)=>terrain(u,v)===':'&&(
   bellCoast()&&u>=42&&u<=58&&v>=39&&v<=55||Math.abs(u-south())<=10&&v>=39||v<=18),1.4);
  paths(z,road,paved,earth,paving,palette);
  for(let v=y-1;v<=y+span;v++)for(let u=x-1;u<=x+span;u++){
   const k=terrain(u,v);
   if(k==='='){dock(z,u,v);continue}
   const s=rd(u,v);
   if(k==='~'||k===':'||s<.65)continue;
   const fx=(u+.3+rd(u-4,v)*.4)*R,fy=(v+.28+rd(v,u)*.44)*R;
   for(let n=0;n<5;n++){
    const r=rd(u+n,v+1),cx=fx+rd(u,v+n)*13-6,cy=fy+r*9-4;
    oval(z,cx,cy,1.6,.85,'#18312e52');
    oval(z,cx-.4,cy-1.2,1.83,.8,r>.55?palette[8]+'cc':'#fffabd9c',r*3)
   }
  }
  if(Math.abs(x+span/2-south())<span/2+3&&Math.abs(y+span/2-42)<span/2+3)harbourRose(z,(south()+.5)*R,42.5*R);
  paintDistricts(z);harbourPaving(z);
  if(bellCoast())havenPaving(z);
  if(keyCoast())pearlPaving(z);
  if(cinderCoast())cinderPaving(z);
  if(atFern())fernStones(z);
  // Seed the dappled light in world coordinates so section edges stay invisible.
  for(let u=Math.floor((x-5)/3)*3;u<x+span+5;u+=3)for(let v=Math.floor((y-5)/3)*3;v<y+span+5;v+=3){
   const r=rd(u,v);
   pool(z,u*R,v*R,(3+r*2)*R,(2+r*2)*R,r>.48?'#fff9b635':'#16265648')
  }
  for(const p of actors){
   if(p.x<x-p.w-1||p.x>x+span+p.w||p.y<y-p.h-1||p.y>y+span+p.h)continue;
   const cx=(p.x+.5)*R,cy=(p.y+.84)*R;
   pool(z,cx+p.h*4,cy+p.h*1.4,p.w*23,p.h*11,'#11264485');
   pool(z,cx,cy,p.w*16,p.h*4,'#1b193c92')
  }
  return image
 }
 function shoal(x,y,u,wave){
  c.save();c.translate(x,y);
  c.scale(u*(Math.cos(wave)<0?-1:1),u);
  for(let n=0;n<3;n++){
   const dx=-n*.23,dy=(n===0?0:n===1?.14:-.18)+Math.sin(wave*3+n)*.04;
   const tail=Math.sin(wave*14+n)*.038;
   oval(c,dx,dy,.135,.053,'#001c466b');
   c.fillStyle='#001c466b';c.beginPath();c.moveTo(dx-.1,dy);c.lineTo(dx-.19,dy-.06+tail);
   c.lineTo(dx-.19,dy+.06+tail);c.fill();
   oval(c,dx+.068,dy-.026,.037,.014,'#95faff77')
  }
  c.restore()
 }
 function tide(t,X,Y,u,left,top,right,bottom){
  const i=S.i,light=palettes[i][5];
  c.save();c.lineCap='round';c.strokeStyle=light;c.lineWidth=.037*u;
  for(let y=Math.floor(top);y<=bottom;y++)for(let x=Math.floor(left);x<=right;x++){
   if(terrain(x,y)!=='~')continue;
   const r=rd(x+2,y-9),w=t*.0017+r*33;
   const a=X(x)+Math.sin(w)*u*.15,b=Y(y)+Math.cos(w*.87)*u*.08;
   if(i!==2&&r<.061&&terrain(x-1,y)==='~'&&terrain(x+1,y)==='~')shoal(a+Math.sin(w*.44)*u*.53,b,u,w*.44);
   const pulse=Math.max(0,Math.sin(w*1.6));
   c.globalAlpha=.13+pulse*.42;
   c.beginPath();c.moveTo(a-u*.2,b);c.quadraticCurveTo(a,b-u*.07,a+u*.17,b);c.stroke();
   c.beginPath();c.moveTo(a+u*.05,b+u*.08);c.lineTo(a+u*.16,b+u*.08);c.stroke();
   if(r>.73&&pulse>.1){
    c.globalAlpha=pulse*.91;const s=u*.15*pulse;
    c.fillStyle=light;c.beginPath();c.moveTo(a,b-s);c.lineTo(a+s*.17,b-s*.15);c.lineTo(a+s,b);c.lineTo(a+s*.15,b+s*.12);
    c.lineTo(a,b+s);c.lineTo(a-s*.15,b+s*.12);c.lineTo(a-s,b);c.lineTo(a-s*.17,b-s*.15);c.fill()
   }
   c.globalAlpha=1
  }
  c.restore()
 }
 function draw(t,X,Y,u,current){
  const i=S.i;
  const names=prepare(i);
  const beach=regionalArt(i,'coast'),pebble=regionalArt(i,'rock');
  const ready=names.map(k=>k+(townArt[k]?.naturalWidth||0)).join('/');
  if(current!==surface||coast!==beach||rock!==pebble||ready!==artState){
   surface=current;coast=beach;rock=pebble;artState=ready;
   actors=[...landmarks,...trees].filter(p=>!p.who&&!p.mon&&!p.legend&&p.obj!==8);
   tiles.clear()
  }
  const dx=innerWidth/u*.5,dy=innerHeight/u*.5;
  const left=camX+.5-dx,top=camY+.5-dy,right=left+2*dx,bottom=top+2*dy;
  // Integer bounds shared by adjacent images avoid hairline gaps at fractional zoom.
  for(let y=Math.floor(top/span)*span;y<bottom;y+=span)for(let x=Math.floor(left/span)*span;x<right;x+=span){
   const key=x+','+y,entry=tiles.get(key)||section(x,y,names);
   tiles.delete(key);tiles.set(key,entry);
   const a=X(x-.5),b=Y(y-.5);
   c.drawImage(entry,a,b,X(x+span-.5)-a,Y(y+span-.5)-b)
  }
  while(tiles.size>Math.max(24,(2+Math.floor(dx*2/span))*(2+Math.floor(dy*2/span))))tiles.delete(tiles.keys().next().value);
  tide(t,X,Y,u,left-1,top-1,right,bottom)
 }
 return {draw,prepare,release}
})();

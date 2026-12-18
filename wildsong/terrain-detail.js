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
 // Keep each sheet lazy and let the map render with its base colours on a
 // slow connection. A new sheet invalidates the visible sections once.
 const sheets=['blooms','inlays','surfaces'];
 function paintKey(names){
  return names.concat(sheets).map(k=>k+((townArt[k]||swatches[k])?.naturalWidth||0)).join('/')
 }
 function ready(sheet){return sheet?.complete&&sheet.naturalWidth&&sheet.naturalHeight}
 function prepare(i){
  for(const key of sheets)if(!swatches[key]){
   const atlas=swatches[key]=new Image();
   atlas.decoding='async';atlas.src='land/'+key+'.webp'
  }
  if(ready(swatches.surfaces)&&!townArt.cobbles){
   // Cut inside each quadrant to allow for filtering at fractional scales.
   for(const [index,key] of ['timber','dust','basalt','cobbles'].entries()){
    const source=swatches.surfaces,out=document.createElement('canvas');
    const n=source.naturalWidth/2;
    out.width=out.height=n-8;
    out.getContext('2d').drawImage(source,index%2*n+4,(index>>1)*n+4,n-8,n-8,0,0,n-8,n-8);
    townArt[key]=out
   }
  }
  return [texture(groundKeys[i],'grass'),texture('road','earth'),texture('paving','paving'),texture('water','water')]
 }
 const patterns={};
 function material(z,key,side){
  if(!townArt[key])return;
  const label=key+side;
  if(!patterns[label]){
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=side*2;
   const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
   for(const sx of [1,-1])for(const sy of [1,-1]){
    ctx.setTransform(sx,0,0,sy,sx>0?0:2*side,sy>0?0:2*side);
    ctx.drawImage(townArt[key],0,0,side,side)
   }
   patterns[label]=z.createPattern(canvas,'repeat')
  }
  return patterns[label]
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
     const r=(rd(a,b)-.5)*roughness*.83;
     const driftX=roughness*(Math.sin(b*.046+a*.02)*.55+Math.sin(a*.109-b*.023)*.33);
     const driftY=roughness*(Math.cos(a*.051+b*.017)*.62+Math.sin(b*.09+a*.027)*.34);
     points.push([a+driftX+dy*r,b+driftY-dx*r]);
     // Don't decorate the artificial boundary outside the section.
     if(n===2&&a>=(x0-1.5)*R&&b>=(y0-1.5)*R&&a<=(x0+span+1.5)*R&&b<=(y0+span+1.5)*R)rim.push([a,b,dy,-dx])
    }
    const a=x+dx,b=y+dy;
    step=edges.get(key(a,b,(d+1)%4))||edges.get(key(a,b,d))||edges.get(key(a,b,(d+3)%4))
   }
   const count=points.length,mid=(a,b)=>(a+b)*.5;
   // Relax the contour around bends. Farther points soften staircase edges
   // while neighbours keep the centre of a one-cell track open.
   if(roughness>2)points=points.map(([a,b],n)=>{
    const prev=points[(n+count-2)%count],next=points[(n+2)%count];
    return [a*.56+.22*(prev[0]+next[0]),b*.56+.22*(prev[1]+next[1])]
   });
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
 // Source rectangles exclude the transparent gutters between twelve decals.
 const frames=[
  [6,70,242,110],[259,82,247,99],[515,71,247,112],
  [4,221,247,140],[254,225,250,142],[511,232,254,127],
  [4,434,248,79],[254,418,255,91],[511,425,254,86],
  [2,572,249,127],[253,568,255,131],[511,569,256,130]
 ];
 const gardens=[[0,1,2],[2,0,1],[8,3],[2,0],[3,2],[4],[5],[3,0,2]];
 function tuft(z,k,x,y,w,mirror){
  const sheet=swatches.blooms;if(!ready(sheet))return;
  const [a,b,sw,sh]=frames[k],h=w*sh/sw;
  z.save();z.translate(x,y);if(mirror)z.scale(-1,1);
  z.drawImage(sheet,a,b,sw,sh,-w*.5,-h,w,h);
  z.restore()
 }
 function bloom(z,i,x,y,w,s){
  const mix=gardens[i];
  const k=mix[Math.floor(s*mix.length)%mix.length];
  oval(z,x,y-2,w*.41,w*.068,'#1525443d');
  tuft(z,k,x,y,w,s>.5)
 }
 function inlay(z,i,x,y,d){
  const sheet=swatches.inlays;
  oval(z,x,y+1.5,d*.508,d*.51,'#432c34d4');
  oval(z,x,y-.6,d*.505,d*.504,'#fff1bce0');
  oval(z,x,y,d*.499,d*.499,'#392f41e0');
  z.drawImage(sheet,(i%4)*256+1,(i>>2)*256+1,254,254,x-d*.5,y-d*.5,d,d)
 }
 function coastLine(z,land,palette,i){
  const {line,rim}=land,[,,,,shallows,foam,cliff,beach]=palette;
  stripe(z,line,52,shallows+'27',4);stripe(z,line,41,shallows+'57',3);
  stripe(z,line,33,shallows+'ad',3);stripe(z,line,27,foam+'89',4);
  stripe(z,line,22,foam+'bc',4);stripe(z,line,19,cliff+'cb',5);
  stripe(z,line,17,cliff,5);stripe(z,line,16,beach,2);
  for(const [x,y,dx,dy] of rim){
   const r=rd(x,y);
   for(let n=0;n<7;n++){
    const s=rd(y+n,x),j=n*5-15,d=10+s*8;
    const a=x+dx*d+dy*j,b=y+dy*d-dx*j+4;
    oval(z,a,b,.85+s*2.5,.42+s*.66,foam+(s>.42?'bf':'66'));
    if(s<.52)oval(z,x+dx*5+dy*j,y+dy*5-dx*j+2,.7+s*2,.7,cliff+'70')
   }
   if(r>.84){
    const im=r>.95?coast:rock;
    const w=(r>.95?24:11)+rd(y,x)*12;
    const a=x+dx*16,b=y+dy*18+6;
    oval(z,a,b,w*.53,w*.18,foam+'87');oval(z,a,b-1,w*.5,w*.15,'#1b204e83');
    if(im?.naturalWidth){
     const h=Math.min(w,w*im.naturalHeight/im.naturalWidth);
     z.drawImage(im,a-w/2,b-h*.88,w,h)
    }else oval(z,a,b-1,w*.37,w*.16,cliff)
   }
   // Near banks show their cut rock faces. The river on the opposite side
   // catches white glints and pebbles beneath overhanging grass instead.
   const near=dy>0,ledge=i===5?11:i===2?8:i===6||r<.19?10:9;
   if(near||dx&&r>.55){
    const w=near?44+r*17:21+r*11;
    tuft(z,ledge,x+dx*7,y+(near?15+r*4:5),w,rd(x+2,y)<.5)
   }else if(r>.33)tuft(z,i===2?8:i===5?11:i===6?10:7,x+dx*6,y+dy*3+2,14+r*10,r>.6)
  }
 }
 function paths(z,road,town,earth,paving,palette){
  const i=S.i;
  stripe(z,road.line,12,'#3d593723',1);stripe(z,road.line,8,'#33321d36',1.4);
  stripe(z,road.line,6,palette[7]+'a6',.4);
  stripe(z,road.line,3,palette[6]+'be',-.4);
  coat(z,road.line,earth,palette[1]);
  const links=material(z,'dust',R*2);
  if(links){
   z.save();z.globalAlpha=i===5?.26:i===6?.18:.68;z.fillStyle=links;z.fill(road.line);z.restore()
  }
  stripe(z,town.line,4,'#674330be',1);
  stripe(z,town.line,2,'#fff2b4cb',.4);
  const dark=i===2||i===5||i===6;
  const square=material(z,dark?'basalt':'cobbles',R*5);
  coat(z,town.line,square||paving,palette[2]);
  for(const [x,y,dx,dy] of road.rim){
   const r=rd(y+13,x+7);
   if(r>.27&&!'~=:'.includes(terrain(Math.floor((x+dx*7)/R),Math.floor((y+dy*7)/R)))){
    const s=rd(x+13,y-4),d=3+r*4;
    const a=x+dx*d,b=y+dy*d+4;
    if(s<.23)tuft(z,i===2?8:i===5?11:i===6?7:6,a,b,11+r*14,s<.1);
    else bloom(z,i,a,b+1,14+r*18,rd(x+1,y))
   }
   for(let n=0;n<3;n++){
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
  if(townArt.timber){
   // A single beam spans the deck. Adjacent cells share the same grain
   // and the same board joints even across section boundaries.
   let west=0,east=0;
   if(!across){
    while(west<5&&pier(-west-1,0))west++;
    while(east<5&&pier(east+1,0))east++;
    if(west+east>4)west=east=0
   }
   const length=504/(1+west+east),y0=across?x:y;
   const cuts=[0,103,212,326,434],n=(y0%4+4)%4;
   z.drawImage(townArt.timber,west*length,cuts[n],length,cuts[n+1]-cuts[n],0,0,R,R)
  }else for(let j=0;j<4;j++){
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
   z.fillStyle='#0918344a';z.fillRect(a-4,0,8,R);
   z.fillStyle='#4c2a37';z.fillRect(a-2,0,4,R);z.fillStyle='#ed9a4e';z.fillRect(a-1.5,0,2.2,R);
   z.fillStyle='#ffe99c';z.fillRect(a-1.4,0,.7,R);
   // Overhanging posts cast shadows along the timber deck.
   oval(z,a+1,8,5.4,7,'#12264484');
   z.fillStyle='#73402c';z.fillRect(a-4,4,8,6);
   z.fillStyle='#ffd88a';z.fillRect(a-3.6,4,1.4,6);
   oval(z,a+1,6,4.6,5,'#532539');oval(z,a,4,4,3.8,'#ffcf83');oval(z,a,4,2.5,2.3,'#9e5032');oval(z,a,4,1.68,1.5,'#e99042');
   oval(z,a-.5,3.4,1,.65,'#fff3c5')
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
  const dry=(u,v)=>!'~='.includes(terrain(u,v)),land=contour(x,y,dry,7);
  const wash=names[0]==='grass'?['#24874d24','#d7eb5926','#ab5345d1','#195f4488','#b6781d50','#dceeffea','#5a588fce','#ef921689'][i]:palette[0];
  if(land.rim.length||!dry(x,y)){
   z.fillStyle=sea;z.fillRect(a,b,span*R,span*R);
   z.fillStyle=palette[3];z.fillRect(a,b,span*R,span*R);
   if(land.rim.length){coastLine(z,land,palette,i);coat(z,land.line,grass,wash)}
  }else{
   z.fillStyle=grass;z.fillRect(a,b,span*R,span*R);
   z.fillStyle=wash;z.fillRect(a,b,span*R,span*R)
  }
  for(const [cx,cy,du,dv] of land.rim){
   const r=rd(cy-3,cx);
   if(r<.4)continue;
   if(terrain(Math.floor((cx-du*6)/R),Math.floor((cy-dv*6)/R))===':')continue;
   bloom(z,i,cx-du*5,cy-dv*4+3,13+r*12,rd(cx+5,cy-2))
  }
  const road=contour(x,y,(u,v)=>terrain(u,v)===':',5.5);
  const paved=contour(x,y,(u,v)=>terrain(u,v)===':'&&(
   bellCoast()&&u>=42&&u<=58&&v>=39&&v<=55||Math.abs(u-south())<=10&&v>=39||v<=18),1.4);
  paths(z,road,paved,earth,paving,palette);
  for(let v=y-1;v<=y+span;v++)for(let u=x-1;u<=x+span;u++){
   const k=terrain(u,v);
   if(k==='='){dock(z,u,v);continue}
   const s=rd(u,v);
   if(k==='~'||k===':'||s<.56)continue;
   const fx=(u+.3+rd(u-4,v)*.4)*R,fy=(v+.28+rd(v,u)*.44)*R;
   if(s>.77&&k!=='g')bloom(z,i,fx,fy,17+20*rd(v-4,u+3),rd(u,v+4));
   for(let n=0;n<4;n++){
    const r=rd(u+n,v+1),cx=fx+rd(u,v+n)*13-6,cy=fy+r*9-4;
    oval(z,cx,cy,1.6,.85,'#18312e52');
    oval(z,cx-.4,cy-1.2,1.83,.8,r>.55?palette[8]+'cc':'#fffabd9c',r*3)
   }
  }
  const square=Math.abs(x+span/2-south())<span/2+3&&Math.abs(y+span/2-42)<span/2+3;
  if(ready(swatches.inlays)){
   if(square)inlay(z,i,(south()+.5)*R,42.5*R,4.25*R);
   if(typeof islandPlans!=='undefined')for(let k of [0,2,3,4]){
    const [u,v]=islandPlans[i][k];
    if(u>=x-2&&u<x+span+2&&v>=y-2&&v<y+span+2)inlay(z,i,(u+.5)*R,(v+.5)*R,2.8*R)
   }
  }else{
   if(square)harbourRose(z,(south()+.5)*R,42.5*R);
   paintDistricts(z)
  }
  harbourPaving(z);
  if(bellCoast())havenPaving(z);
  if(keyCoast())pearlPaving(z);
  if(cinderCoast())cinderPaving(z);
  if(atFern())fernStones(z);
  // Seed the dappled light in world coordinates so section edges stay invisible.
  for(let u=Math.floor((x-5)/3)*3;u<x+span+5;u+=3)for(let v=Math.floor((y-5)/3)*3;v<y+span+5;v+=3){
   const r=rd(u,v);
   pool(z,u*R,v*R,(3+r*2)*R,(2+r*2)*R,r>.48?'#fff9a730':'#16265635')
  }
  for(const p of actors){
   if(p.x<x-p.w-1||p.x>x+span+p.w||p.y<y-p.h-1||p.y>y+span+p.h)continue;
   const cx=(p.x+.5)*R,cy=(p.y+.84)*R;
   pool(z,cx+p.h*5,cy+p.h*2.4,p.w*24,p.h*11,'#0c214d79');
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
 function tide(t,X,Y,base,left,top,right,bottom,view){
  const u=base;
  const i=S.i,light=palettes[i][5];
  c.save();c.lineCap='round';c.strokeStyle=light;c.lineWidth=.037*u;
  for(let y=Math.floor(top);y<=bottom;y++)for(let x=Math.floor(left);x<=right;x++){
   if(terrain(x,y)!=='~')continue;
   const u=view?view.scale(y):base;
   if(view&&(X(x,y)<-u||X(x,y)>innerWidth+u))continue;
   const r=rd(x+2,y-9),w=t*.0017+r*33;
   const a=X(x,y)+Math.sin(w)*u*.15,b=Y(y)+Math.cos(w*.87)*u*.08;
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
 function draw(t,X,Y,u,current,view){
  const i=S.i;
  const names=prepare(i);
  const beach=regionalArt(i,'coast'),pebble=regionalArt(i,'rock');
  const ready=paintKey(names);
  if(current!==surface||coast!==beach||rock!==pebble||ready!==artState){
   surface=current;coast=beach;rock=pebble;artState=ready;
   actors=[...landmarks,...trees].filter(p=>!p.who&&!p.mon&&!p.legend&&p.obj!==8);
   tiles.clear()
  }
  if(view){
   const get=(x,y)=>{
    const key=x+','+y,entry=tiles.get(key)||section(x,y,names);
    tiles.delete(key);tiles.set(key,entry);return entry
   };
   view.ground(get,span,px);
   while(tiles.size>Math.max(30,view.sections+5))tiles.delete(tiles.keys().next().value);
   tide(t,X,Y,u,view.left,view.top,view.right,view.bottom,view);
   view.sky(t);
   return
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

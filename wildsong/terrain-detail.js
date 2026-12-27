'use strict';

// The travel chart and collision grid keep their original resolution. The walking
// camera paints only its surroundings, in reusable high-resolution canvas sections.
const islandLandscape=(()=>{
 const span=10,px=58,tiles=new Map(),swatches={};
 const groundKeys=['grass','grass','ash','forest','grass','snow','moon','grass'];
 // Ground wash, path glaze, paving glaze, ocean depth, shallows, foam, cliff, beach, flecks.
 const palettes=[
  ['#24874d24','#d68c3225','#ffe5ae22','#00629842','#31decf','#e6fff7','#975a42','#ffd892','#ffb8bf'],
  ['#d7eb5926','#f7d87022','#fee5a329','#0cb7be2d','#51f4d5','#fffde2','#c58353','#ffefbd','#ff8c62'],
  ['#991f2426','#b0362387','#8d2e1a5b','#ff3806ea','#ffc21f','#fff3a0','#522538','#f48e43','#ffb644'],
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
   src.src=(key==='lava'?'folk/':'architecture/')+key+'.webp';
   src.unpacked=!src.decode;src.decode?.().then(()=>{src.unpacked=true},()=>{src.unpacked=true});
   swatches[key]=src
  }
  const name='landscape-'+key;
  if(swatches[key].complete&&swatches[key].naturalWidth&&swatches[key].unpacked!==false){townArt[name]=swatches[key];return name}
  return backup
 }
 // Keep each sheet lazy and let the map render with its base colours on a
 // slow connection. A new sheet invalidates the visible sections once.
 const sheets=['blooms','inlays','surfaces'];
 function paintKey(names){
  return (ashore()?'':S.area+(S.soundings&&S.area==='soundings'?S.soundings.index+'.'+S.soundings.floor:''))+names.concat(sheets).map(k=>k+((townArt[k]||swatches[k])?.naturalWidth||0)).join('/')
 }
 function ready(sheet){return sheet?.complete&&sheet.naturalWidth&&sheet.naturalHeight}
 function prepare(i){
  if(typeof landforms!=='undefined')landforms.prepare(i);
  for(const key of sheets)if(!swatches[key]){
   const atlas=swatches[key]=new Image();
   atlas.decoding='async';atlas.src='land/'+key+'.webp';atlas.decode?.().catch(()=>{})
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
  return [texture(deep()?(i===5?'snow':'ash'):groundKeys[i],'grass'),(S.area==='soundings'&&deep()?texture('paving','earth'):texture('road','earth')),texture('paving','paving'),i===2?texture('lava','water'):texture('water','water')]
 }
 // Beneath the coast: cut stone under a wash of the island's own rock.
 const deep=()=>typeof underRock==='function'&&underRock(),ashore=()=>typeof onMainland!=='function'||onMainland()||typeof onFar==='function'&&onFar();
 const rock0=['#22356eb8','#14587ab0','#4a1a22b0','#1d4a2cb0','#322a68b0','#5a8fc5a8','#38206ab8','#7a4a1ca0'];
 const gulf=['#0b1c4aa8','#043a5a90','#ff3806ea','#04281cb0','#140f3ab0','#0c3a78a0','#160a38b8','#3a1c0ab0'];
 const vein=['#7fb4ff','#6ff0ff','#ffc21f','#a8ff7a','#ffe45c','#d8fbff','#d79bff','#ffe08a'];
 const stand=()=>typeof rockIsle==='function'?rockIsle():S.i;
 const stillPalette=['#0c6a7058','#d8caa24a','#a8c8c040','#063f7470','#7fffe4','#f0fff8','#3c6470','#dfe6c4','#c8fff2'];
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
  if(typeof landforms!=='undefined')landforms.release();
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
 function contour(x0,y0,contains,roughness,lane=false){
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
     // Carry opposite verges together through a bend. World coordinates keep
     // the dirt, ruts and flowers continuous when the section cache turns over.
     const r=(rd(a,b)-.5)*roughness*(lane?.58:.83);
     const driftX=lane?5.7*Math.sin(b*.021+S.i)+2.2*Math.sin(b*.048+a*.013)+1.15*Math.cos(a*.077+b*.021)
       :roughness*(Math.sin(b*.046+a*.02)*.55+Math.sin(a*.109-b*.023)*.33);
     const driftY=lane?5.7*Math.cos(a*.024-S.i)+2.2*Math.sin(a*.049-b*.012)+1.15*Math.sin(b*.077+a*.021)
       :roughness*(Math.cos(a*.051+b*.017)*.62+Math.sin(b*.09+a*.027)*.34);
     points.push([a+driftX+dy*r,b+driftY-dx*r]);
     // Don't decorate the artificial boundary outside the section.
     if(n===2&&a>=(x0-1.5)*R&&b>=(y0-1.5)*R&&a<=(x0+span+1.5)*R&&b<=(y0+span+1.5)*R)rim.push(lane?[a,b,dy,-dx,driftX,driftY]:[a,b,dy,-dx])
    }
    const a=x+dx,b=y+dy;
    step=edges.get(key(a,b,(d+1)%4))||edges.get(key(a,b,d))||edges.get(key(a,b,(d+3)%4))
   }
   const count=points.length,mid=(a,b)=>(a+b)*.5;
   // Relax the contour around bends. Farther points soften staircase edges
   // while neighbours keep the centre of a one-cell track open.
   if(roughness>2)points=points.map(([a,b],n)=>{
    const reach=lane?3:2,prev=points[(n+count-reach)%count],next=points[(n+reach)%count];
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
  // A low drum of fitted stone under the town mosaic. Darker risers on
  // the south face keep the centre disc legible below the player.
  pool(z,x+d*.025,y+d*.065,d*.71,d*.65,'#14203fbc');
  oval(z,x,y+d*.034,d*.568,d*.567,'#392534b5');
  oval(z,x,y+d*.025,d*.56,d*.56,'#6d4c47');
  oval(z,x,y,d*.558,d*.558,'#4e3639');
  const count=32;
  for(let n=0;n<count;n++){
   const a=n*2*Math.PI/count;
   z.beginPath();z.arc(x,y,d*.552,a+.005,a+.19);z.arc(x,y,d*.502,a+.19,a+.005,true);z.closePath();
   z.fillStyle=n%4===0?enamel[i]:n%3===0?'#d7ac73':'#f2d093';z.fill();
   z.strokeStyle='#fff8cb95';z.lineWidth=.66;z.stroke()
  }
  oval(z,x,y+1.5,d*.508,d*.51,'#432c34d4');
  oval(z,x,y-.6,d*.505,d*.504,'#fff1bce0');
  oval(z,x,y,d*.499,d*.499,'#392f41e0');
  z.drawImage(sheet,(i%4)*256+1,(i>>2)*256+1,254,254,x-d*.5,y-d*.5,d,d)
 }
 function* coastLine(z,land,palette,i){
  const {line,rim}=land,[,,,,shallows,foam,cliff,beach]=palette;
  if(i===2){
   // Lava has no shallows. It runs hottest in a thin line at the bank.
   stripe(z,line,58,'#ff5a0c1c',4);stripe(z,line,44,'#ff6a1030',4);stripe(z,line,33,'#ff7a1260',3);stripe(z,line,26,'#ffb02a90',2)
  }else{
  stripe(z,line,104,shallows+'10',7);stripe(z,line,79,shallows+'1a',6);
  stripe(z,line,62,shallows+'27',5);stripe(z,line,52,shallows+'27',4);stripe(z,line,41,shallows+'57',3);
  stripe(z,line,33,shallows+'ad',3);stripe(z,line,27,foam+'89',4);
  }
  yield;
  if(i!==2)stripe(z,line,22,foam+'bc',4);stripe(z,line,19,cliff+'cb',5);
  stripe(z,line,17,cliff,5);stripe(z,line,16,beach,2);
  yield;let count=0;
  for(const [x,y,dx,dy] of rim){
   if(++count%4===0)yield;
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
 // The coloured enamel is shared by the waystones and the thresholds on each island.
 // Keep it off the walking trail's gold beads, which are drawn later in screen space.
 const enamel=['#1a6583','#108083','#a73d26','#24674c','#a45c24','#2c68a0','#653b93','#9d4529'];
 const emblems=[
  'M-6 3Q-4 1-4-3Q0-10 4-3Q4 1 6 3ZM-2 5H2Q0 9-2 5',
  'M-2 6L-7-1Q-7-6-3-5Q0-9 3-5Q7-6 7-1L2 6Z M-3-3L-1 4L-2-3Z M3-3L1 4L2-3Z',
  'M0 7Q-9 3-4-4L-2 0Q2-4 0-8Q10-1 3 6Q5 2 1 0Q2 4 0 7',
  'M-6 7L6-6Q-10-6-6 7M-3 6L7-5Q6 6-3 6',
  'M1-8L-6 1H-1L-3 8L6-2H2L5-8Z',
  'M0-8L2-3L7-4L4 0L7 4L2 3L0 8L-2 3L-7 4L-4 0L-7-4L-2-3Z',
  'M2-7C-10-8-9 11 5 6L7 3Q-5 4 2-7',
  'M0-8L2-4L6-6L4-2L8 0L4 2L6 6L2 4L0 8L-2 4L-6 6L-4 2L-8 0L-4-2L-6-6L-2-4Z'
 ];
 const doorwayGlyphs={
  heal:'M0 7C-15-4-4-10 0-5C4-10 15-4 0 7',
  shop:'M-7-2H-4C-5-10 5-10 4-2H7V6H-7ZM-2-2H2Q2-9-2-2',
  home:'M-7-6L-1-4V6L-7 4ZM7-6L1-4V6L7 4Z',
  studio:'M-7 4Q-7-4 0-4Q7-4 7 4ZM-8 5H8V7H-8ZM-1-6V-8H1V-6Z'
 };
 const thresholdIds=['heal','shop','home','studio','gym','vault','inn','bazaar','station','boathouse','belfry','games','stage','duets'];
 const carvings=new Map();
 function inset(z,mark,colour){
  if(!carvings.has(mark))carvings.set(mark,new Path2D(mark));
  z.fillStyle=colour;z.fill(carvings.get(mark),'evenodd')
 }
 function waystone(z,x,y,arms,i){
  z.save();z.translate((x+.5)*R,(y+.5)*R);
  // The compass points end on the lanes that actually continue from this junction.
  for(const [dx,dy] of arms){
   z.save();z.rotate(Math.atan2(dy,dx));
   inset(z,'M7-4H13L12-7L22 0L12 7L13 4H7Z','#6e4933');
   inset(z,'M8-2H15L15-3L19 0L15 3V2H8Z','#ffdd8c');
   z.restore()
  }
  oval(z,0,1,12.5,12.5,'#443034a6');
  oval(z,0,0,12,12,'#7e4d32');
  oval(z,0,-.35,10.8,10.8,'#ffdc93');
  oval(z,0,0,9.3,9.3,'#2b3846');
  oval(z,0,.6,8.5,8.5,enamel[i]);
  inset(z,emblems[globalThis.farSkin?.emblem??i],'#ffedb2');
  z.restore()
 }
 function junction(z,x,y,i){
  // Exclude plazas and double-width lanes. A spur has to extend two cells,
  // so a short lead-in to a blocked doorway never gets a through arrow.
  const road=(a,b)=>':='.includes(terrain(x+a,y+b));
  if(road(1,1)+road(-1,1)+road(1,-1)+road(-1,-1)>1)return;
  const arms=dirs.filter(([a,b])=>road(a,b)&&road(2*a,2*b));
  if(arms.length<3)return;
  if(landmarks.some(p=>!p.mon&&Math.abs(p.x-x)<p.w*.5+.4&&y>=p.y-p.h&&y<=p.y+1))return;
  waystone(z,x,y,arms,i)
 }
 function thresholds(z,x,y,i){
  for(const id of thresholdIds){
   const p=thingsMap.get(id);
   if(!p||p.x<x-2||p.x>x+span+1||p.y<y-3||p.y>y+span||terrain(p.x,p.y+1)!==':')continue;
   // Set a short woven mat into the first walkable cell below the door.
   z.save();z.translate((p.x+.5)*R,(p.y+1.55)*R);
   const shade=id==='heal'?'#af3445':id==='shop'?'#1f688e':enamel[i];
   z.fillStyle='#54323a8a';z.fillRect(-18,-18,36,33);
   z.fillStyle='#78462e';z.fillRect(-17,-19,34,32);
   z.fillStyle='#ffd78b';z.fillRect(-16,-18,32,30);
   z.fillStyle=shade;z.fillRect(-14,-18,28,29);
   z.fillStyle='#ffecad';z.fillRect(-14,8,28,1);
   for(let j=-14;j<=14;j+=3)z.fillRect(j,12,1.75,2.4);
   for(const s of [-1,1])z.fillRect(11*s-.5,-18,1,29);
   // Outside Bellhaven, the service plaques already show a heart or a bag.
   // Repeat the island crest there instead, with the same colour as its plaque.
   const mark=i&&id!=='home'?emblems[globalThis.farSkin?.emblem??i]:doorwayGlyphs[id]||emblems[globalThis.farSkin?.emblem??i];
   inset(z,mark,'#ffedb9');
   z.fillStyle='#fff1cf32';
   for(let row=-17;row<=10;row+=2)z.fillRect(-14,row,28,.55);
   z.restore()
  }
  if(!i&&x<=34&&x+span>=30&&y<=39&&y+span>=36){
   // The square's north entrance under the blossom arch is a real gap.
   z.save();z.translate((south()+.5)*R,38.5*R);
   z.fillStyle='#673533a6';z.fillRect(-25,-24,50,48);
   z.fillStyle='#fcd27f';z.fillRect(-24,-25,48,47);
   z.fillStyle='#ad352e';z.fillRect(-22,-25,44,45);
   z.fillStyle='#f6b765';
   for(const d of [-1,1]){
    z.fillRect(17*d,-25,1.5,45);
    z.fillRect(-22,d*15,44,1.35)
   }
   z.fillStyle='#ffe1bb30';
   for(let row=-24;row<19;row+=2)z.fillRect(-22,row,44,.52);
   z.translate(0,.5);z.scale(1.33,1.33);
   inset(z,emblems[0],'#ffdd7d');
   z.restore()
  }
 }
 function* paths(z,road,town,earth,paving,palette){
  const i=stand();
  // Broad dry grass fading down to the compacted edge of the path.
  stripe(z,road.line,24,palette[7]+'16',.5);
  stripe(z,road.line,17,palette[7]+'28',.6);
  stripe(z,road.line,11,palette[7]+'40',.45);
  stripe(z,road.line,7,palette[6]+'46',-.7);
  stripe(z,road.line,4,palette[7]+'92',1.35);
  coat(z,road.line,earth,palette[1]);
  const links=material(z,'dust',R*2);
  if(links){
   z.save();z.globalAlpha=i===5?.26:i===6?.18:.68;z.fillStyle=links;z.fill(road.line);z.restore()
  }
  stripe(z,road.line,5,palette[6]+'36',-.65);
  yield;
  // Hold the centre of a single lane open. A pair of worn wheel tracks
  // runs only along straight dirt roads, with gaps before every turn.
  for(const [x,y,dx,dy,wx,wy] of road.rim){
   const u=Math.floor((x-dx*8)/R),v=Math.floor((y-dy*8)/R);
   if(terrain(u+dy,v-dx)!==':'||terrain(u-dy,v+dx)!==':'||terrain(u-dx,v-dy)===':')continue;
   const n=rd(x-3,y+8);
   z.save();z.translate(x+wx,y+wy);z.rotate(Math.atan2(dy,dx));
   oval(z,-7.5+n,0,1.4,15,'#64362120');
   oval(z,-8.5+n,0,.7,13,'#fff6db39');
   if(n>.6)oval(z,-6,n*21-9,1.3,2.4,palette[6]+'60',.45);
   z.restore()
  }
  yield;
  stripe(z,town.line,10,'#37273147',1.45);
  stripe(z,town.line,7,'#553731d9',.8);
  stripe(z,town.line,5,'#ffda93',-.1);
  const dark=i===2||i===5||i===6;
  const square=material(z,dark?'basalt':'cobbles',R*5);
  coat(z,town.line,square||paving,palette[2]);
  // Distinct regional stone and paving materials, retaining the high-detail
  // underlying illustration. The clipped colour pass cannot paint walkability.
  const pavingTint=['#dfb88a','#8accca','#6e5860','#819775','#a89772','#bfdcf0','#6c639d','#e8b775'][i];
  z.save();z.globalCompositeOperation=i===5?'screen':'multiply';z.globalAlpha=i===0?.12:i===2?.61:i===6?.58:.34;
  z.fillStyle=pavingTint;z.fill(town.line);z.restore();

  yield;
  // A raised stone kerb around plazas. Use world coordinates for the joints:
  // dashes on a closed contour restart wherever a cached section begins.
  stripe(z,town.line,2.6,'#7e4c36ac');
  for(const [x,y,dx,dy] of town.rim){
   z.save();z.translate(x,y);z.rotate(Math.atan2(dy,dx));
   for(const t of [-10,0,10]){
    z.fillStyle='#653b3080';z.fillRect(-.15,t+1,3.8,1);
    z.fillStyle='#fff4d0d4';z.fillRect(.6,t,2.25,.9)
   }
   z.restore()
  }
  yield;let count=0;
  for(const [x,y,dx,dy,wx,wy] of road.rim){
   if(++count%6===0)yield;
   const r=rd(y+13,x+7);
   if(r>.27&&!'~=:'.includes(terrain(Math.floor((x+dx*7)/R),Math.floor((y+dy*7)/R)))){
    const s=rd(x+13,y-4),d=3+r*4;
    const a=x+wx+dx*d,b=y+wy+dy*d+4;
    if(s<.23)tuft(z,i===2?8:i===5?11:i===6?7:6,a,b,11+r*14,s<.1);
    else bloom(z,i,a,b+1,14+r*18,rd(x+1,y))
   }
   for(let n=0;n<3;n++){
    const v=rd(y+n,x),s=rd(x+n,y),j=29*s-14,d=(v-.75)*13;
    const a=x+wx+dy*j+dx*d,b=y+wy-dx*j+dy*d;
    oval(z,a,b+.64,.85+s*1.4,.7+s*.5,'#6937166e',v-.5);
    oval(z,a,b,.7+s*1.25,.45+s*.47,s<.44?'#9d693b6e':'#fff5c4a5',v-.5)
   }
  }
 }
 function dock(z,x,y){
  if(typeof bridgeArt!=='undefined')return bridgeArt.paint(z,x,y,S.i);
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
 // A terrain section only paints shadows cast by nearby static actors.
 // Bin each actor into the original candidate sections, in source order.
 // Keep the exact legacy bounds check when drawing, including fractional
 // coordinates and oversized landmark art. No raster cache or art changes.
 function indexSectionActors(source){
  const bins=new Map();
  for(const p of source){
   const x0=Math.ceil((p.x-span-p.w-1e-8)/span)*span,x1=Math.floor((p.x+p.w+1+1e-8)/span)*span;
   const y0=Math.ceil((p.y-span-p.h-1e-8)/span)*span,y1=Math.floor((p.y+p.h+1+1e-8)/span)*span;
   for(let y=y0;y<=y1;y+=span)for(let x=x0;x<=x1;x+=span){
    const key=x+','+y;let list=bins.get(key);
    if(!list)bins.set(key,list=[]);
    list.push(p)
   }
  }
  return bins
 }
 // Land, road and paved contours share the same 14×14 section apron.
 // Classify each logical cell once per build. The snapshot is local to
 // the section, so new bridges, gates and board replacements stay fresh.
 function sectionContours(x,y){
  const side=span+4,left=x-2,top=y-2,hub=south(),bell=bellCoast();
  const masks=new Uint8Array(side*side);
  for(let v=0;v<side;v++)for(let u=0;u<side;u++){
   const a=left+u,b=top+v,k=terrain(a,b);
   let flags='~='.includes(k)?0:1;
   if(k===':'){
    flags|=2;
    if(townPlans.inside(a,b)?townPlans.paved(a,b):bell&&a>=42&&a<=58&&b>=39&&b<=55||Math.abs(a-hub)<=10&&b>=39||b<=18)flags|=4
   }
   masks[v*side+u]=flags
  }
  const at=(a,b)=>masks[(b-top)*side+a-left];
  return {dry:(a,b)=>(at(a,b)&1)!==0,road:(a,b)=>(at(a,b)&2)!==0,paved:(a,b)=>(at(a,b)&4)!==0}
 }
 // The Starline's rails, laid along the platform of every stop.
 function tracks(z,x,y){
  if(y>25||y+span<23)return;
  const v=24*R;
  z.fillStyle='#2a1e2e55';z.fillRect(4*R,v+R*.1,33*R,R*.95);
  for(let u=4*R;u<37*R;u+=8){
   z.fillStyle='#3a2430';z.fillRect(u,v+R*.12,5.4,R*.82);
   z.fillStyle='#8a5a3e';z.fillRect(u,v+R*.08,5,R*.76);z.fillStyle='#b98255';z.fillRect(u,v+R*.08,5,2)
  }
  for(const r of [.2,.68]){
   z.fillStyle='#2c2436';z.fillRect(4*R,v+R*r+1.4,33*R,3.4);z.fillStyle='#8d93a8';z.fillRect(4*R,v+R*r,33*R,3);z.fillStyle='#eef0f7';z.fillRect(4*R,v+R*r,33*R,1)
  }
 }
 // One piece of ground, painted in short stages. Pieces ahead of the walk are
 // laid a few milliseconds at a time; section() runs the same stages at once.
 function* stages(x,y,names,q=px){
  const i=stand(),cave=deep(),shore=ashore(),fallback=climates[i],a=x*R,b=y*R;
  const palette=cave?[rock0[i],rock0[i].slice(0,7)+'30','#ffe5ae10',gulf[i],vein[i],vein[i],['#1c2850','#143a50','#3a1826','#26382a','#2a2450','#3a5a86','#2c1c50','#54341c'][i],vein[i],vein[i]]:globalThis.farSkin?.palette||(typeof stillShore==='function'&&stillShore()?stillPalette:palettes[i]);
  const image=document.createElement('canvas');
  image.width=image.height=span*q;
  const z=image.getContext('2d'),scale=q/R;
  z.setTransform(scale,0,0,scale,-a*scale,-b*scale);z.lineJoin='round';
  const [grass,earth,paving,sea]=names.map((name,n)=>coastPattern(name,[9,7,6,10][n]*R,z)||fallback[[0,3,3,4][n]]);
  const cells=sectionContours(x,y);yield image;
  const dry=cells.dry,land=contour(x,y,dry,7);yield;
  const wash=cave?rock0[i]:names[0]==='grass'?['#24874d24','#d7eb5926','#ab5345d1','#195f4488','#b6781d50','#dceeffea','#5a588fce','#ef921689'][i]:palette[0];
  if(land.rim.length||!dry(x,y)){
   z.fillStyle=sea;z.fillRect(a,b,span*R,span*R);
   if(names[3]!=='landscape-lava'){z.fillStyle=palette[3];z.fillRect(a,b,span*R,span*R)}
   if(land.rim.length){yield* coastLine(z,land,palette,i);yield;coat(z,land.line,grass,wash)}
  }else{
   z.fillStyle=grass;z.fillRect(a,b,span*R,span*R);
   z.fillStyle=wash;z.fillRect(a,b,span*R,span*R)
  }
  yield;let n=0;
  for(const [cx,cy,du,dv] of land.rim){
   if(++n%8===0)yield;
   if(dv>0&&shore&&typeof landforms!=='undefined')landforms.shelf(z,i,cx,cy);
   const r=rd(cy-3,cx);
   if(r<.4||cave&&r<.86)continue;
   if(terrain(Math.floor((cx-du*6)/R),Math.floor((cy-dv*6)/R))===':')continue;
   bloom(z,i,cx-du*5,cy-dv*4+3,13+r*12,rd(cx+5,cy-2))
  }
  if(globalThis.farSkin)farArt.bed(z,x,y,span);
  yield;const road=contour(x,y,cells.road,5.5,true);yield;
  const paved=contour(x,y,cells.paved,1.4);yield;
  if(land.rim.length){z.save();z.clip(land.line)}
  yield* paths(z,road,paved,earth,paving,palette);
  if(land.rim.length)z.restore();
  if(shore&&typeof landforms!=='undefined'&&landforms.ready(i))landforms.ridges(z,i,x,y,span);
  for(let v=y-1;v<=y+span;v++){yield;for(let u=x-1;u<=x+span;u++){
   const k=terrain(u,v);
   if(k==='='){dock(z,u,v);continue}
   const s=rd(u,v);
   if(k===':'){junction(z,u,v,i);continue}
   if(k==='X'||k==='^'){
    // A dark collar anchors the actual tree and rock footprints. Loose
    // flowers and the open grass around them keep their lighter ground.
    if(k==='^'||flyOver.has(v*W+u)){
     const cx=(u+.5)*R,cy=(v+.68)*R;
     pool(z,cx,cy,22,14,'#172941ab');
     for(let j=0;j<4;j++){
      const side=rd(j+u,v-4),px=cx+(j-1.5)*8+side*3,py=cy+6+4*side;
      oval(z,px,py,2.4,1.35,'#30263d93',s-.5);
      oval(z,px-.3,py-.9,1.95,.92,palette[7]+'b6',s-.5)
     }
    }
    continue
   }
   if(k==='~'||s<.56)continue;
   const fx=(u+.3+rd(u-4,v)*.4)*R,fy=(v+.28+rd(v,u)*.44)*R;
   if(s>.77&&k!=='g'&&!cave)bloom(z,i,fx,fy,17+20*rd(v-4,u+3),rd(u,v+4));
   for(let n=0;n<4;n++){
    const r=rd(u+n,v+1),cx=fx+rd(u,v+n)*13-6,cy=fy+r*9-4;
    oval(z,cx,cy,1.6,.85,'#18312e52');
    oval(z,cx-.4,cy-1.2,1.83,.8,r>.55?palette[8]+'cc':'#fffabd9c',r*3)
   }
  }}
  yield;
  if(S.area==='rail')tracks(z,x,y);
  if(shore){
  const square=Math.abs(x+span/2-south())<span/2+3&&Math.abs(y+span/2-42)<span/2+3;
  if(ready(swatches.inlays)){
   const medal=square&&typeof townscape!=='undefined'&&townscape.medal(i);
   if(medal)inlay(z,i,(medal[0]+.5)*R,(medal[1]+.5)*R,medal[2]*R);
   if(typeof islandPlans!=='undefined'&&!globalThis.farSkin)for(let k of [0,2,3,4]){
    const [u,v]=islandPlans[i][k];
    if(u>=x-2&&u<x+span+2&&v>=y-2&&v<y+span+2)inlay(z,i,(u+.5)*R,(v+.5)*R,2.8*R)
   }
  }else if(!globalThis.farSkin){
   if(square)harbourRose(z,(south()+.5)*R,42.5*R);
   paintDistricts(z)
  }
  harbourPaving(z);
  if(bellCoast())havenPaving(z);
  if(keyCoast())pearlPaving(z);
  if(cinderCoast())cinderPaving(z);
  if(atFern())fernStones(z);
  if(globalThis.farSkin)farArt.steps(z,x,y,span);
  thresholds(z,x,y,i);
  yield;
  if(typeof townscape!=='undefined')townscape.paint(z,x,y,span,i);
  }
  yield;
  // Seed the dappled light in world coordinates so section edges stay invisible.
  for(let u=Math.floor((x-5)/3)*3;u<x+span+5;u+=3)for(let v=Math.floor((y-5)/3)*3;v<y+span+5;v+=3){
   const r=rd(u,v);
   pool(z,u*R,v*R,(3+r*2)*R,(2+r*2)*R,r>.48?'#fff9a730':'#16265635')
  }
  for(const p of actors.get(x+','+y)||[]){
   if(p.x<x-p.w-1||p.x>x+span+p.w||p.y<y-p.h-1||p.y>y+span+p.h)continue;
   const cx=(p.x+.5)*R,cy=(p.y+.84)*R;
   pool(z,cx+p.h*5,cy+p.h*2.4,p.w*24,p.h*11,'#0c214d79');
   pool(z,cx,cy,p.w*16,p.h*4,'#1b193c92')
  }
  return image
 }
 function section(x,y,names,q){
  const work=stages(x,y,names,q);for(;;){const {done,value}=work.next();if(done)return value}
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
  const i=stand(),light=(globalThis.farSkin?.palette||palettes[i])[5];
  c.save();c.lineCap='round';c.strokeStyle=light;c.lineWidth=.037*u;
  const molten=i===2;
  // The perspective camera supplies a wider bound at its far edge.
  // Narrow each row to its actual visible interval before reading terrain.
  // Keep a conservative integer boundary and the original pixel clip, so
  // fractional cameras, negative coordinates and overhanging waves match.
  const projected=view&&view.X===X&&Number.isFinite(view.cx)&&Number.isFinite(view.mid);
  const x0=Math.floor(left);
  for(let y=Math.floor(top);y<=bottom;y++){
   const u=view?view.scale(y):base;
   const from=projected?Math.max(x0,Math.floor(view.cx-(view.mid+u)/u)):x0;
   const to=projected?Math.min(right,Math.ceil(view.cx+(innerWidth-view.mid+u)/u)):right;
   const screenY=Y(y);
   for(let x=from;x<=to;x++){
   if(terrain(x,y)!=='~')continue;
   const screenX=projected?view.mid+(x-view.cx)*u:X(x,y);
   if(view&&(screenX<-u||screenX>innerWidth+u))continue;
   const r=rd(x+2,y-9),w=t*.0017+r*33;
   const a=screenX+Math.sin(w)*u*.15,b=screenY+Math.cos(w*.87)*u*.08;
   if(i!==2&&r<.061&&terrain(x-1,y)==='~'&&terrain(x+1,y)==='~')shoal(a+Math.sin(w*.44)*u*.53,b,u,w*.44);
   const pulse=Math.max(0,Math.sin(w*1.6));
   if(!molten){
   c.globalAlpha=.13+pulse*.42;
   c.beginPath();c.moveTo(a-u*.2,b);c.quadraticCurveTo(a,b-u*.07,a+u*.17,b);c.stroke();
   c.beginPath();c.moveTo(a+u*.05,b+u*.08);c.lineTo(a+u*.16,b+u*.08);c.stroke();
   }
   if(r>.73&&pulse>.1){
    c.globalAlpha=pulse*.91;const s=u*.15*pulse;
    c.fillStyle=light;c.beginPath();c.moveTo(a,b-s);c.lineTo(a+s*.17,b-s*.15);c.lineTo(a+s,b);c.lineTo(a+s*.15,b+s*.12);
    c.lineTo(a,b+s);c.lineTo(a-s*.15,b+s*.12);c.lineTo(a-s,b);c.lineTo(a-s*.17,b-s*.15);c.fill()
   }
   c.globalAlpha=1
   }
  }
  c.restore()
 }
 // Paint the ground just past the edge of the screen before it is needed, a
 // few milliseconds in each frame, so a step never waits for a whole piece.
 let job=null;const rough=new Map(),clockNow=()=>typeof performance!=='undefined'?performance.now():0;
 // Pieces that a step or two in any direction would bring into view, nearest first.
 // The search leans the way the walk is going.
 function wanted(view){
  const dx0=view.cx-last[0],dy0=view.cy-last[1],go=Math.hypot(dx0,dy0);
  if(go>.02){heading=go<4?[dx0/go*3,dy0/go*3]:[0,0];last=[view.cx,view.cy]}
  const cx=view.cx+heading[0],cy=view.cy+heading[1],top=view.top+heading[1],bottom=view.bottom+heading[1],{mid}=view;let best=null,near=1/0;
  for(let y=Math.floor((top-AHEAD)/span)*span;y<bottom+AHEAD;y+=span){
   const dx=mid/view.scale(Math.max(view.top,y-heading[1]-.5))+1+AHEAD;
   for(let x=Math.floor((cx+.5-dx)/span)*span;x<cx+.5+dx;x+=span){
    if(x+span<=0||y+span<=0||x>=W||y>=H||tiles.has(x+','+y))continue;
    const far=Math.max(x-cx-dx,cx-x-span-dx,y-bottom,top-y-span)+Math.hypot(x+span/2-cx,y+span/2-cy)*.01;
    if(far<near){near=far;best=[x,y]}
   }
  }
  return best
 }
 const AHEAD=3.5;let pin=null,looked='',last=[0,0],heading=[0,0];
 // Browsers keep drawing orders and carry them out when the picture is first
 // used. Using a corner of it now keeps that work in small pieces too.
 function settle(image){pin??=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d');pin.drawImage(image,0,0,1,1,0,0,1,1)}
 function ahead(view,names){
  if(!job){
   const at=Math.round(view.cx)+','+Math.round(view.cy)+','+view.sections;if(at===looked)return;
   const next=wanted(view);if(!next){looked=at;return}
   const work=stages(...next,names),image=work.next().value;job={key:next.join(),work,image}
  }
  const from=clockNow();
  for(let n=0;n<6&&clockNow()-from<3;n++){
   const {done,value}=job.work.next();
   if(done){settle(value);tiles.set(job.key,value);job=null;return}
  }
  settle(job.image)
 }
 // The walk reached a piece that is still being laid: finish it now.
 function finish(key,x,y,names){
  if(job?.key!==key)return section(x,y,names);
  const {work}=job;job=null;for(;;){const {done,value}=work.next();if(done)return value}
 }
 function draw(t,X,Y,u,current,view){
  const i=stand();
  const names=prepare(i);
  const beach=regionalArt(i,'coast'),pebble=regionalArt(i,'rock');
  const ready=paintKey(names)+(typeof landforms!=='undefined'&&landforms.ready(i)?'/bluff'+i:'');
  if(current!==surface||coast!==beach||rock!==pebble||ready!==artState){
   surface=current;coast=beach;rock=pebble;artState=ready;
   actors=indexSectionActors([...landmarks,...trees].filter(p=>!p.who&&!p.mon&&!p.legend&&p.obj!==8));
   tiles.clear();rough.clear();job=null;looked=''
  }
  if(view){
   const get=(x,y)=>{
    const key=x+','+y;let entry=tiles.get(key);
    // Arriving somewhere needs eight pieces at once. Finish what fits in this
    // frame and lay the rest down soft, to be sharpened over the next few.
    if(!entry&&stagger&&performance.now()-began>7){
     entry=rough.get(key);if(!entry)rough.set(key,entry=section(x,y,names,12));return entry
    }
    entry??=finish(key,x,y,names);rough.delete(key);
    tiles.delete(key);tiles.set(key,entry);return entry
   };
   const stagger=typeof requestAnimationFrame==='function'&&typeof performance!=='undefined'&&!motionLow,began=stagger?performance.now():0;
   view.ground(get,span,px);
   ahead(view,names);
   while(tiles.size>Math.max(24,view.sections+18))tiles.delete(tiles.keys().next().value);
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
 // The same painted ground seen from above, for the map screen. Coarser
 // tiles, kept apart from the ones underfoot.
 let sheet=null,sheetKey='';
 function aerial(z,X,Y,s,x0,y0,w,h){
  const names=prepare(stand()),q=Math.max(10,Math.min(48,Math.ceil(s*1.05)));
  const key=[S.i,S.area,globalThis.farSkin?.sky,q,paintKey(names),typeof landforms!=='undefined'&&landforms.ready(S.i)].join('|');
  if(key!==sheetKey){sheet=new Map();sheetKey=key}
  for(let y=Math.floor(y0/span)*span;y<y0+h;y+=span)for(let x=Math.floor(x0/span)*span;x<x0+w;x+=span){
   const k=x+','+y;let tile=sheet.get(k);if(!tile)sheet.set(k,tile=section(x,y,names,q));
   const a=Math.floor(X(x)-s/2),b=Math.floor(Y(y)-s/2);
   z.drawImage(tile,a,b,Math.ceil(X(x+span)-s/2)-a,Math.ceil(Y(y+span)-s/2)-b)
  }
  return key
 }
 return {draw,prepare,release,aerial}
})();

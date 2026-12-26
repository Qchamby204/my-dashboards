'use strict';
// Light for the walkable islands. A quarter-size light map is multiplied over
// the finished scene, then lamps, windows and glowing plants bloom on top.
// Presentation only: it reads positions and never touches collision or saves.
const lumen=(()=>{
 // Morning, high sun, afternoon shower, dusk, starlight.
 const ambient=['#fdf3ea','#ffffff','#f6f0e4','#f0b9a6','#7486f2'];
 const lampPower=[.12,0,.3,.85,1.5];
 const flora=[null,['#5ff0ff',.3],['#ff8a3c',.42],['#c8ff7a',.22],['#9fd4ff',.32],['#c6f4ff',.24],['#79f2ff',.62],null];
 const warm='#ffb65c';
 let map=null,glow=null,veil=null,sum=null,mz,gz,vz,sz,slow=0,last=0,skip=false,hazy=false;
 function boards(w,h){
  const a=Math.ceil(w/4),b=Math.ceil(h/4);
  if(map&&map.width===a&&map.height===b)return;
  map=document.createElement('canvas');glow=document.createElement('canvas');
  map.width=glow.width=a;map.height=glow.height=b;mz=map.getContext('2d');gz=glow.getContext('2d');
  veil=document.createElement('canvas');sum=document.createElement('canvas');veil.width=sum.width=a;veil.height=sum.height=b;vz=veil.getContext('2d');sz=sum.getContext('2d');hazy=false
 }
 // One soft disc is drawn once per colour, then only scaled.
 const discs=new Map();
 function disc(col){
  let el=discs.get(col);
  if(!el){
   el=document.createElement('canvas');el.width=el.height=64;
   const z=el.getContext('2d'),g=z.createRadialGradient(32,32,0,32,32,32);
   g.addColorStop(0,col);g.addColorStop(.3,col+'a8');g.addColorStop(.65,col+'38');g.addColorStop(1,col+'00');
   z.fillStyle=g;z.fillRect(0,0,64,64);discs.set(col,el)
  }
  return el
 }
 function pool(z,x,y,rx,ry,col,a){
  if(a<=.01||x+rx<0||y+ry<0||x-rx>map.width||y-ry>map.height)return;
  z.globalAlpha=Math.min(1,a);z.drawImage(disc(col),x-rx,y-ry,rx*2,ry*2)
 }
 // d + k*(softlight(d,s)-d) as d*m+n, fitted over the middle of the range.
 const part=(gain)=>(hex,k)=>'rgb('+rgbOf(hex).map(v=>{const t=2*v-1;return Math.round(255*(gain?Math.max(0,t)*k*.21:1-k*(t>0?.2*t:-.52*t)))}).join()+')';
 const rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),dim=part(false),add=part(true);
 function soft(run,y,b){
  for(const z of [mz,sz]){z.globalAlpha=1;z.globalCompositeOperation='multiply';z.fillStyle=run(z,dim);z.fillRect(0,y,map.width,b-y)}
  sz.globalCompositeOperation='lighter';sz.fillStyle=run(sz,add);sz.fillRect(0,y,map.width,b-y);
  sz.globalCompositeOperation=mz.globalCompositeOperation='source-over'
 }
 const homes=new Set(['shop','heal','home','studio','station','inn','worksite','gym','camp','port','bazaar']);
 function sources(view,hour){
  const out=[],lamp=lampPower[hour],i=S.i,night=i===6?Math.max(1,lamp):lamp;
  if(night>0){
   for(const p of trees){
    const lit=p.obj===14&&!p.id||p.dressing==='lamp';
    if(lit&&view.visible(p.y))out.push([p.x+(p.obj===14?.21:0),p.y+.43,1.45,2.5,warm,night*.95]);
   }
   for(const p of landmarks)if(homes.has(p.id)&&view.visible(p.y))out.push([p.x,p.y+.43,.85,2.9,warm,night*.8])
  }
  const f=flora[i];
  if(f)for(const p of trees){
   if([4,5,6,7,30].includes(p.obj)&&p.h>=1.4&&view.visible(p.y)&&rd(p.x+7,p.y)>.45)
    out.push([p.x,p.y+.43,.8,1.7,f[0],f[1]*(.45+.55*Math.max(lamp,i===6?1:0))])
  }
  return out
 }
 function paint(t,view){
  if(!view||!onMainland()||typeof document==='undefined'||darkVoltridge()||fieldBusy())return;
  // Step aside on a phone that is already struggling to hold frame rate.
  const now=performance.now(),gap=now-last;last=now;
  if(gap<600)slow+=gap>130?1:-1;
  slow=lim(slow,0,60);if(slow>=60)skip=true;
  if(skip)return;
  const {w,h,edge}=view,hour=lim(coastHour(),0,4),q=.25,still=motionLow||quick;
  boards(w,h);
  mz.globalCompositeOperation='source-over';mz.globalAlpha=1;
  mz.fillStyle=S.i===6&&hour<4?'#c4b8f2':ambient[hour];mz.fillRect(0,0,map.width,map.height);
  gz.clearRect(0,0,glow.width,glow.height);
  // Broad cloud shadows drift over the land by day and give it scale.
  if(hour<3&&S.i!==6){
   const drift=still?0:t*.00042;
   for(let k=0;k<4;k++){
    const span=34,wx=((k*9.7+drift+rd(k,S.i)*5-view.cx)%span+span)%span-span/2+view.cx,wy=view.cy-9+((k*7.3+rd(S.i,k)*9)%20);
    const s=view.scale(wy);
    pool(mz,view.X(wx,wy)*q,view.Y(wy)*q,s*5.2*q,s*1.9*q,'#5a6ba0',.42)
   }
  }
  // Wind shows on the meadow as light: pale fronts roll over the grass.
  if(!still&&hour<4){
   mz.globalCompositeOperation='lighter';
   for(let k=0;k<5;k++){
    const wx=view.cx-16+((t*.0021+k*7.9)%34),wy=view.cy-9+k*4.3+Math.sin(t*.0003+k)*2,s=view.scale(wy);
    pool(mz,view.X(wx,wy)*q,view.Y(wy)*q,s*3.8*q,s*.85*q,'#fff3c4',.16+.1*Math.sin(t*.0011+k*2))
   }
   mz.globalCompositeOperation='source-over'
  }
  // The ground falls away in value toward the edges, never under the party.
  const hx=view.X(tx,ty+.43),hy=view.Y(ty+.43),u=view.scale(ty+.43);
  mz.globalAlpha=1;
  const vig=mz.createRadialGradient(hx*q,(hy-u*.6)*q,u*2.6*q,hx*q,(hy-u*.6)*q,Math.hypot(w,h)*.62*q);
  vig.addColorStop(0,'#55609200');vig.addColorStop(1,hour>3?'#2f3782a0':hour>2?'#6b4a8a74':'#6a78ac3a');
  mz.fillStyle=vig;mz.fillRect(0,0,map.width,map.height);
  mz.globalCompositeOperation='lighter';
  pool(mz,hx*q,(hy-u*.7)*q,u*3.6*q,u*2.7*q,'#fff0d2',hour>2?.62:.26);
  const flare=affinity[lead()?.id]===2||affinity[lead()?.id]===9?'#ff9a3d':affinity[lead()?.id]===5?'#ffe45c':null;
  if(flare&&!mount()){
   const bx=view.X(buddyX,buddyY+.43),by=view.Y(buddyY+.43)-u*.8,beat=still?1:.9+.1*Math.sin(t*.011)+.06*Math.sin(t*.027);
   pool(mz,bx*q,by*q,u*2.5*beat*q,u*2.1*beat*q,flare,hour>2?.75:.2);
   pool(gz,bx*q,by*q,u*1.25*beat*q,u*1.2*beat*q,flare,hour>2?.42:.12)
  }
  for(const [x,y,lift,r,col,a] of sources(view,hour)){
   const s=view.scale(y),sx=view.X(x,y),sy=view.Y(y);
   if(sx<-s*3||sx>w+s*3||sy<edge)continue;
   const beat=still?1:.95+.05*Math.sin(t*.004+x*3.1),fade=lim((sy-edge)/(h*.1),0,1);
   pool(mz,sx*q,(sy-s*.12)*q,s*r*beat*q,s*r*.62*beat*q,col,a*fade);
   pool(gz,sx*q,(sy-s*lift)*q,s*r*.5*beat*q,s*r*.5*beat*q,col,a*.6*fade)
  }
  // Ease in below the horizon so the light never ends on a visible line.
  mz.globalCompositeOperation='source-over';mz.globalAlpha=1;
  const y0=edge*q,y1=(edge+h*.2)*q,ease=mz.createLinearGradient(0,y0,0,y1);
  ease.addColorStop(0,'#ffffffff');ease.addColorStop(.5,'#ffffff80');ease.addColorStop(1,'#ffffff00');
  mz.fillStyle=ease;mz.fillRect(0,0,map.width,y1);
  c.save();c.globalAlpha=1;c.imageSmoothingEnabled=true;
  // Haze, then light, then glow is d*(1-V)+v, *M, *(1-G)+G for every pixel d.
  // That is one multiply and one add, so work both out on the small boards and
  // touch the full screen twice instead of once per layer.
  const a=map.width,b=map.height;
  sz.globalCompositeOperation='source-over';sz.globalAlpha=1;sz.fillStyle='#000';sz.fillRect(0,0,a,b);
  if(hazy)sz.drawImage(veil,0,0);
  sz.globalCompositeOperation='multiply';sz.drawImage(map,0,0);
  sz.globalCompositeOperation='screen';sz.drawImage(glow,0,0);
  if(hazy){vz.setTransform(1,0,0,1,0,0);vz.globalAlpha=1;vz.globalCompositeOperation='source-in';vz.fillStyle='#000';vz.fillRect(0,0,a,b);mz.globalCompositeOperation='source-over';mz.globalAlpha=1;mz.drawImage(veil,0,0)}
  gz.globalAlpha=1;gz.globalCompositeOperation='destination-over';gz.fillStyle='#000';gz.fillRect(0,0,a,b);gz.globalCompositeOperation='difference';gz.fillStyle='#fff';gz.fillRect(0,0,a,b);gz.globalCompositeOperation='source-over';
  mz.globalCompositeOperation='multiply';mz.drawImage(glow,0,0);mz.globalCompositeOperation='source-over';
  hazy=false;
  // One warm key from the sun's side, one cool fill from the sky opposite, and
  // blue moonlight at night. A soft light of this strength is close to a small
  // multiply and a small add, so it joins the same two boards.
  if(hour!==2||S.i!==6){
   const side=hour===3?a:0,run=(z,part)=>{const g=z.createLinearGradient(side,edge*.6*q,a-side,b);
    g.addColorStop(0,part(['#fff0b8','#fff6d2','#ffe08a','#ffb27a','#a9b4ff'][hour],.44));g.addColorStop(.45,part('#ffffff',.063));g.addColorStop(1,part(['#6b86e0','#7ea0e8','#6f93dc','#8a5bd0','#2b2f86'][hour],.29));return g};
   soft(run,0,b)
  }
  if(hour===4&&S.i!==6)soft((z,part)=>part('#1c3cff',.5),edge*.7*q,b);
  c.globalCompositeOperation='multiply';c.drawImage(map,0,0,w,h);
  c.globalCompositeOperation='lighter';c.drawImage(sum,0,0,w,h);
  c.restore()
 }
 // Each vault keeps its own darkness, stone colour and glow, so eight caves
 // never read as one. Seals, springs and crystals light the way.
 const caves=[['#5f74ad','#ffd48a'],['#3f93ad','#7ff4ff'],['#8f4a3c','#ff8a3c'],['#4c7c55','#c8ff7a'],['#5358a6','#ffe45c'],['#7ea9d6','#d8fbff'],['#5a3f92','#d79bff'],['#a87a42','#ffe08a']];
 function cave(t,X,Y,U,view){
  if(skip||typeof document==='undefined'||fieldBusy()||!caves[rockIsle()])return;
  try{
   const w=innerWidth,h=innerHeight,q=.25,[stone,glowing]=caves[rockIsle()],still=motionLow||quick;boards(w,h);
   mz.globalCompositeOperation='source-over';mz.globalAlpha=1;mz.fillStyle=stone;mz.fillRect(0,0,map.width,map.height);
   // The painted floor already carries its colour, so the dark can be lighter.
   if(view){mz.globalAlpha=S.area==='soundings'&&!S.soundings.floor?.5:.34;mz.fillStyle='#d8d4e8';mz.fillRect(0,0,map.width,map.height);mz.globalAlpha=1}
   gz.clearRect(0,0,glow.width,glow.height);mz.globalCompositeOperation='lighter';
   const at=y=>view?view.scale(y):U,u=at(ty);
   const hx=X(tx,ty),hy=Y(ty)-u*.4,beat=still?1:.97+.03*Math.sin(t*.006);
   pool(mz,hx*q,hy*q,u*5.2*beat*q,u*4.2*beat*q,'#fff0d0',.95);
   for(const p of landmarks){
    if(!active(p)||Math.abs(p.x-tx)>14||Math.abs(p.y-ty)>17)continue;
    if(view&&!view.visible(p.y))continue;const u=at(p.y);
    if(p.who)pool(mz,X(p.x,p.y)*q,Y(p.y-.5)*q,u*2*q,u*1.8*q,'#fff0d8',.6);
    const seal=/^seal[0-3]$/.test(p.id),lit=seal&&has(p.id+'-');if(!seal&&!['spring','heart','exit','mural','tunnel','deepLift','warden','up','down','device','etching','heal','shop'].includes(p.id))continue;
    const r=u*(lit?4.2:3),col=seal?sealGlow[+p.id.slice(4)]:glowing;
    pool(mz,X(p.x,p.y)*q,Y(p.y-.4)*q,r*beat*q,r*.8*beat*q,col,lit?.85:.5);pool(gz,X(p.x,p.y)*q,Y(p.y-.9)*q,r*.5*q,r*.5*q,col,lit?.4:.2)
   }
   for(const p of trees){
    if(Math.abs(p.x-tx)>12||Math.abs(p.y-ty)>16||rd(p.x+5,p.y+S.i)<.72)continue;
    if(view&&!view.visible(p.y))continue;const u=at(p.y),pulse=still?1:.8+.2*Math.sin(t*.002+p.x*2.1+p.y);
    pool(mz,X(p.x,p.y)*q,Y(p.y)*q,u*1.7*q,u*1.2*q,glowing,.45*pulse);pool(gz,X(p.x,p.y)*q,Y(p.y-.4)*q,u*.8*q,u*.8*q,glowing,.26*pulse)
   }
   c.save();c.globalAlpha=1;c.imageSmoothingEnabled=true;c.globalCompositeOperation='multiply';c.drawImage(map,0,0,w,h);
   c.globalCompositeOperation='screen';c.drawImage(glow,0,0,w,h);c.restore()
  }catch(err){skip=true;console.warn('Wildfront cave light skipped',err)}
 }
 // The older regional tints were flat washes across the whole screen. With a
 // light map underneath they only add haze, so thin them while it is active.
 function soften(active,vignette=false){
  if(!active||skip||darkVoltridge()){if(Object.hasOwn(c,'fillRect'))delete c.fillRect;return}
  const fill=Object.getPrototypeOf(c).fillRect;if(!fill)return;
  if(typeof document!=='undefined'&&typeof innerWidth==='number')boards(innerWidth,innerHeight);
  c.fillRect=function(x,y,w,h){
   // Large square fills are the old window halos. Real light replaces them too.
   const wash=x<=0&&w>=innerWidth&&(vignette||y<=0&&h>=innerHeight),halo=w>110&&Math.abs(w-h)<2&&typeof this.fillStyle!=='string';
   if(!wash&&!halo)return fill.call(this,x,y,w,h);
   const a=this.globalAlpha;
   if(wash&&this.globalCompositeOperation==='source-over'&&vz){
    if(!hazy){vz.setTransform(1,0,0,1,0,0);vz.globalCompositeOperation='source-over';vz.globalAlpha=1;vz.clearRect(0,0,veil.width,veil.height);vz.setTransform(veil.width/innerWidth,0,0,veil.height/innerHeight,0,0);hazy=true}
    vz.globalAlpha=a*.32;vz.fillStyle=this.fillStyle;vz.fillRect(x,y,w,h);return
   }
   this.globalAlpha=a*(halo?.22:.32);fill.call(this,x,y,w,h);this.globalAlpha=a
  }
 }
 const fieldBusy=()=>typeof c.createRadialGradient!=='function';
 // Figures were painted darker than the ground they stand on. Lift their
 // values and add a thin warm rim once per drawing, then reuse it.
 const folk=new WeakMap(),heroes=new WeakMap();
 function dress(im,w,h,hero=false){
  const plain={im,w,h,pad:0};
  if(typeof document==='undefined'||!im?.naturalWidth)return plain;
  const dressed=hero?heroes:folk;
  let row=dressed.get(im);
  if(row===undefined){
   row=null;
   try{
    const k=Math.min(1,300/Math.max(im.naturalWidth,im.naturalHeight)),iw=Math.round(im.naturalWidth*k),ih=Math.round(im.naturalHeight*k);
    const pad=Math.max(2,Math.round(Math.max(iw,ih)*.013)),make=()=>{const el=document.createElement('canvas');el.width=iw+pad*2;el.height=ih+pad*2;return el};
    const out=make(),z=out.getContext('2d'),mask=make(),m=mask.getContext('2d'),body=make(),b=body.getContext('2d');
    m.drawImage(im,pad,pad,iw,ih);m.globalCompositeOperation='source-in';m.fillStyle='#fff1c4';m.fillRect(0,0,out.width,out.height);
    b.drawImage(im,pad,pad,iw,ih);
    b.globalCompositeOperation='source-atop';b.globalAlpha=hero?.24:.2;b.fillStyle='#ffe9c4';b.fillRect(0,0,out.width,out.height);
    b.globalAlpha=.5;b.globalCompositeOperation='overlay';b.drawImage(im,pad,pad,iw,ih);
    z.globalAlpha=hero?.62:.3;for(let j=0;j<10;j++){const a=j*Math.PI/5;z.drawImage(mask,Math.cos(a)*pad*.8,Math.sin(a)*pad*.8)}
    z.globalAlpha=1;z.drawImage(body,0,0);
    out.naturalWidth=out.width;out.naturalHeight=out.height;
    row={im:out,x:out.width/iw,y:out.height/ih,p:pad/ih}
   }catch{}
   dressed.set(im,row)
  }
  return row?{im:row.im,w:w*row.x,h:h*row.y,pad:h*row.p}:plain
 }
 if(typeof wildfrontVisual!=='undefined'){
  const base=wildfrontVisual.atmosphere;
  wildfrontVisual.atmosphere=(t,view)=>{
   soften(!!view,true);
   try{base(t,view)}finally{soften(false)}
   try{paint(t,view)}catch(err){skip=true;console.warn('Wildfront lighting skipped',err)}
   // Places without the light map still get their haze.
   if(hazy){hazy=false;c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=true;c.drawImage(veil,0,0,innerWidth,innerHeight);c.restore()}
  }
 }
 return {paint,cave,dress,soften,get active(){return !skip}}
})();

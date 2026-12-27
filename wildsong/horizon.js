'use strict';
// The walkable islands are projected onto a receding plane. The simulation,
// pathfinder, world clock and saves continue to use the original tile grid.
// [slant, length, weight] for morning, midday, shower, dusk and night.
const sunShadow=[[-.82,.4,1.7],[-.34,.26,1.75],[-.52,.3,1.5],[.92,.44,1.75],[-.4,.26,1.05]];
// The coast, the passes, the railway stops and the vaults share one camera.
// So do the expeditions: a shore on top, chambers below.
const onDeck=()=>onMainland()||typeof onFar==='function'&&onFar()||['vault','passage','rail','voltridge','soundings'].includes(S?.area);
const underRock=()=>S.area==='vault'||S.area==='voltridge'||S.area==='soundings'&&S.soundings?.floor>0;
// Stillwater is a ninth shore saved under Sunspire's number. It is drawn from
// Coral Key's rock and water, under a cooler light of its own.
const stillShore=()=>S.area==='soundings'&&S.soundings?.index===3;
const rockIsle=()=>stillShore()?1:S.i;
const coastlineCamera=(()=>{
 const skyline=new Map(),cutouts=new WeakMap();
 let recentSky=-1;
 const WRAPX=24,WRAPY=160;let sheet=null,sheetSide=0,across=0,down=0,slots=[];
 let activeView=null,plate=null,prior=[],key='',currentSky=null;
 const colours=['#d6f3ff','#adf6ff','#e79365','#c2f8d8','#ffd593','#d4f4ff','#a794e6','#fff1c2'];
 // What the dark swallows at the far end of each cave.
 const gloom=['#182a54','#0e3a55','#3a1420','#14321f','#241c4a','#24466f','#251546','#40280f'];
 const clamp=(low,x,high)=>Math.max(low,Math.min(x,high));
 function canvasOf(w,h){
  const el=document.createElement('canvas');el.width=Math.ceil(w);el.height=Math.ceil(h);return el
 }
 function measure(w,h){
  // Keep nearly ten tiles across a phone and eleven down in landscape.
  return Math.min(Math.max(w/19.5,h/14.4),w/9.9,h/11.65,120)
 }
 function optics(w,h,unit,cx,cy){
  // y is positive towards the viewer. Forward projection and the inverse
  // used for taps share the same focal length and vanishing point.
  // The camera follows low behind the traveller, who stands well down the
  // screen, so most of the view is the way ahead. The zoomed-out map is the
  // high view. The horizon stays low enough on a phone to clear the HUD.
  const tall=w<h,mid=w/2,centre=h*(tall?.72:.66),line=-h*(tall?.9:1.9);
  const depth=centre-line,pitch=unit*(tall?.74:.78)/depth;
  const ratio=y=>1/Math.max(.202,1-(y-cy)*pitch);
  const scale=y=>unit*ratio(y);
  const X=(x,y=cy)=>mid+(x-cx)*scale(y);
  const Y=y=>line+depth*ratio(y);
  const row=sy=>cy+(1-depth/Math.max(1,sy-line))/pitch;
  const inverse=(sx,sy)=>{
   const y=row(sy);
   return [(sx-mid)/scale(y)+cx,y]
  };
  const edge=Math.max(h*(tall?.24:.12),Y(cy-24));
  const top=row(edge),bottom=row(h),left=cx-mid/scale(top)-.5,right=2*cx-left;
  return {scale,X,Y,row,inverse,edge,top,bottom,left,right,mid,centre,w,h,cx,cy,unit}
 }
 function prepare(i){
  if(typeof Image==='undefined')return;
  let im=skyline.get(i);
  if(!im){im=artLoad(i>99?backdrop(books[i-100].art):'horizon/'+i+'.webp');if(i<99&&typeof wildfrontVisual!=='undefined')wildfrontVisual.warm(i)}
  // Keep the current and most recently visited island. Full-resolution
  // artwork remains in the offline worker; never evict during a frame.
  // A revisit to an older island decodes its original image again.
  if(recentSky!==i){
   skyline.delete(i);skyline.set(i,im);recentSky=i;
   while(skyline.size>2)skyline.delete(skyline.keys().next().value)
  }
  return im
 }
 const decodedSkies=new WeakMap();
 function sky(t){
  const {w,h,cx,cy,edge}=this,cave=underRock(),i=cave?rockIsle()+100:rockIsle();
  const im=globalThis.farSkin?farArt.horizon():prepare(i),tag=globalThis.farSkin?globalThis.farSkin.sky+!!im?.whole:i;
  // Some decoders report the dimensions while a draw would still be blank.
  // Cache the fallback separately until the painted plate can be drawn.
  if(im?.decode&&!decodedSkies.has(im)){
   decodedSkies.set(im,false);
   const settle=()=>decodedSkies.set(im,true);
   im.decode().then(settle,settle)
  }
  const ready=!!im?.naturalWidth&&im.complete!==false&&decodedSkies.get(im)!==false;
  const colour=globalThis.farSkin?.tone||(cave?gloom[i-100]:colours[i]);
  const height=edge+h*.059;
  const width=Math.max(w*1.06,height*(cave?Math.max(1.2,(im?.naturalWidth||16)/(im?.naturalHeight||9)):3.69));
  // The skyline slides much more slowly than the town. The landmark stays
  // visible on narrow devices even at the edges of the island.
  const landmark=[.588,.5,.53,.51,.516,.5,.557,.517][i]||.5;
  const pan=Math.tanh((cx-south())/26)*Math.min(w*.21,width*.16);
  const sx=clamp(w-width,w*.522-landmark*width-pan,0);
  const sy=height*(.018+.026*Math.sin(cy*.064));
  if(!currentSky||currentSky.index!==tag||currentSky.ready!==ready||currentSky.height!==height||currentSky.width!==width){
   const board=canvasOf(Math.min(1880,width*1.7),Math.min(700,height*1.75));
   const z=board.getContext('2d'),a=board.width,b=board.height;
   const bg=z.createLinearGradient(0,0,0,b);bg.addColorStop(0,'#3d88ce');bg.addColorStop(.6,colour);bg.addColorStop(1,'#fff6d9');z.fillStyle=bg;z.fillRect(0,0,a,b);
   if(ready){if(i===106)z.filter='hue-rotate(125deg) saturate(1.1)';z.drawImage(im,0,0,a,b);z.filter='none'}
   const fade=z.createLinearGradient(0,0,0,b);
   fade.addColorStop(0,'#fff');fade.addColorStop(Math.min(.78,edge/height+.03),'#fff');fade.addColorStop(.80,'#ffffff83');fade.addColorStop(.92,'#ffffff16');fade.addColorStop(1,'#ffffff00');
   z.globalCompositeOperation='destination-in';z.fillStyle=fade;z.fillRect(0,0,a,b);
   currentSky={board,index:tag,ready,height,width}
  }
  const mist=c.createLinearGradient(0,edge-14,0,edge+h*.148);
  mist.addColorStop(0,colour+'ff');mist.addColorStop(.24,colour+'db');mist.addColorStop(.56,colour+'28');mist.addColorStop(1,colour+'00');
  c.fillStyle=mist;c.fillRect(0,edge-14,w,h*.15+14);
  const rect={x:sx,y:Math.min(-1,-sy),width,height:height+Math.max(1,sy)};
  c.drawImage(currentSky.board,rect.x,rect.y,rect.width,rect.height);
  if(!ready)return;
  if(globalThis.farSkin)return farArt.skyMotion(t,rect);
  if(!cave)skylineMotion.paint(c,t,i,rect,{hour:coastHour(),weather:skyHere(),dark:darkVoltridge(),still:motionLow})
 }
 function ground(get,span,px){
  const {cx,cy,w,h,edge,top,bottom,mid,row,scale}=this;
  const d=Math.min(2.1,dpr,Math.sqrt(2550000/(w*h)));
  const first=Math.floor((top+.5)/span)*span,entries=[];
  for(let y=first;y<bottom+.5;y+=span){
   const dx=mid/scale(Math.max(top,y-.5))+1;
   for(let x=Math.floor((cx+.5-dx)/span)*span;x<cx+.5+dx;x+=span){
    entries.push({el:get(x,y),x,y})
   }
  }
  this.sections=entries.length;
  const scene=[cx,cy,w,h,d,this.unit].join('|');
  // Reuse the completed floor when the player stops. New art and changes
  // to a bridge invalidate a section even when the camera does not move.
  if(!plate||scene!==key||entries.length!==prior.length||entries.some((e,n)=>prior[n]!==e.el)){
   key=scene;prior=entries.map(e=>e.el);
   const pw=Math.ceil(w*d),ph=Math.ceil(h*d);
   if(!plate||plate.width!==pw||plate.height!==ph)plate=canvasOf(pw,ph);
   const z=plate.getContext('2d');
   z.imageSmoothingEnabled=true;
   // The visible sections share one sheet that wraps around, so ground that
   // comes into view takes the place of ground that left, and only that piece
   // is painted. A margin repeats the first rows and columns past the far edge.
   let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;
   for(const e of entries){x0=Math.min(x0,e.x);y0=Math.min(y0,e.y);x1=Math.max(x1,e.x+span);y1=Math.max(y1,e.y+span)}
   const side=span*px,sw=(x1-x0)*px,sh=(y1-y0)*px,nx=(x1-x0)/span,ny=(y1-y0)/span;
   if(!sheet||sheetSide!==side||nx>across||ny>down){
    across=Math.max(nx,sheet&&sheetSide===side?across:0);down=Math.max(ny,sheet&&sheetSide===side?down:0);sheetSide=side;
    sheet=canvasOf(across*side+WRAPX,down*side+WRAPY);slots=[]
   }
   const wrap=(n,m)=>(n%m+m)%m,q=sheet.getContext('2d');
   for(const e of entries){
    const u=wrap(e.x/span,across),v=wrap(e.y/span,down),n=v*across+u;if(slots[n]===e.el)continue;
    slots[n]=e.el;const X=u*side,Y=v*side;
    q.drawImage(e.el,X,Y,side,side);
    if(!u)q.drawImage(e.el,across*side,Y,side,side);
    if(!v)q.drawImage(e.el,X,down*side,side,side);
    if(!u&&!v)q.drawImage(e.el,across*side,down*side,side,side)
   }
   const wide=across*side,tall=down*side,offX=wrap(x0/span,across)*side,offY=wrap(y0/span,down)*side;
   // Short horizontal strips keep terrain projected without deforming scenery.
   const limit=Math.max(2,Math.round(4.6*d)),start=Math.max(Math.floor(edge*d)-1,Math.round(this.Y(y0-.5)*d)),end=Math.min(ph,Math.round(this.Y(y1-.5)*d));
   for(let sy=start;sy<end;sy+=limit){
    const ey=Math.min(end,sy+limit),v0=row(sy/d),v1=row(ey/d),s=scale((v0+v1)/2);
    const a=clamp(0,(v0+.5-y0)*px,sh-.05),b=clamp(a+.05,(v1+.5-y0)*px,sh),top=(offY+a)%tall,deep=Math.min(b-a,tall+WRAPY-top);
    // Only the part of the sheet that is on screen.
    const u0=clamp(0,Math.floor((cx+.5-mid/s-x0)*px)-2,sw),u1=clamp(u0,Math.ceil((cx+.5+mid/s-x0)*px)+2,sw);if(u1<=u0)continue;
    const out=u=>(mid+(x0-.5+u/px-cx)*s)*d,from=(offX+u0)%wide,l=out(u0),r=out(u1);
    if(from+u1-u0<=wide+WRAPX){z.drawImage(sheet,from,top,u1-u0,deep,l,sy,r-l,ey-sy);continue}
    // Past the far edge: carry on from the near one, on a whole pixel.
    const cut=Math.ceil(out(u0+wide-from)),uc=((cut/d-mid)/s+cx+.5-x0)*px;
    z.drawImage(sheet,from,top,uc-u0,deep,l,sy,cut-l,ey-sy);
    z.drawImage(sheet,from+uc-u0-wide,top,u1-uc,deep,cut,sy,r-cut,ey-sy)
   }
  }
  // Nothing of the plate lies above the horizon, so do not blend that part.
  const from=Math.max(0,Math.floor(edge*d)-2);c.drawImage(plate,0,from,plate.width,plate.height-from,0,from/d,plate.width/d,(plate.height-from)/d)
 }
 function visible(y){
  return y>=this.top-.48&&y<=this.bottom+6.2
 }
 function tap(sx,sy){
  for(let j=this.hit.length-1;j>=0;j--){
   const {p,x,y,w,h}=this.hit[j];
   if(Math.abs(sx-x)<Math.max(13,w*.445)&&sy>=y-h*.94&&sy<y+5)return p
  }
  return null
 }
 function mark(p,x,y,w,h,im,flip){
  if((p.id||p.buddy||p.hero||p.peek)&&y>=this.edge+6&&h>10)this.hit.push({p,x,y,w,h,im,flip})
 }
 function shadow(img,x,y,w,h,alpha){
  if(!img.naturalWidth||h<15||w<12||y<this.edge+this.h*.048)return;
  let mask=cutouts.get(img);
  if(!mask){
   // A small mask scales up soft, like a shadow in open air.
   const s=Math.min(1,44/Math.max(img.naturalWidth,img.naturalHeight));
   mask=canvasOf(img.naturalWidth*s,img.naturalHeight*s);
   const z=mask.getContext('2d');
   z.drawImage(img,0,0,mask.width,mask.height);
   z.globalCompositeOperation='source-in';z.fillStyle='#141738';z.fillRect(0,0,mask.width,mask.height);
   cutouts.set(img,mask)
  }
  // Low sun throws them long: right in the morning, left at dusk.
  const [lean,reach,depth]=sunShadow[typeof coastHour==='function'?coastHour():1]||sunShadow[1];
  c.save();c.translate(x,y-h*.03);c.transform(1,0,lean,-reach,0,0);c.globalAlpha*=Math.min(.6,alpha*depth);
  c.drawImage(mask,-w/2,-h,w,h);c.restore()
 }
 function view(){
  if(!onDeck()||wideView){
   if(activeView){prior=[];key='';plate=sheet=null;slots=[];currentSky=null}
   return activeView=null
  }
  const v=optics(innerWidth,innerHeight,unit,camX,camY);
  return activeView=Object.assign(v,{ground,sky,visible,shadow,mark,hit:[],tap})
 }
 return {optics,measure,prepare,view,get active(){return activeView&&!wideView&&onDeck()?activeView:null}}
})();

// Treat the strings of lights as objects in the street. Depth sorting lets
// travellers step in front of them, instead of painting flags over faces.
function streetBanners(){
 const rows=bellCoast()?[[26,30,41.6],[34,38,41.6],[43,57,48.1],[43,57,57.8],[15,22,50.1],[73,87,81.2]]:townPlans.plan()?townPlans.plan().bunting.map(([a,b,y])=>[south()+a,south()+b,y]):[[south()-5,south()+5,38.1]];
 if(keyCoast())for(const [x,y] of [[21,46],[28,46],[27,67],[78,53],[125,72.4],[62,74]])rows.push([x,x+8,y]);
 const [v,,a,b,peak]=islandPlans[S.i];
 for(const [cx,cy] of [v,a,b,peak]){
  rows.push([cx-7,cx-3,cy-.7],[cx+3,cx+7,cy-.7])
 }
 return rows.map(([x,end,y],j)=>({x,end,y,streamer:true,lamps:bellCoast()&&j<6,high:j===0}))
}
function hangBunting(p,t,v){
 const u=v.scale(p.y),base=v.Y(p.y),left=v.X(p.x,p.y),right=v.X(p.end,p.y);
 const y=base-u*(p.high?3.28:2.78),sag=Math.min((right-left)*.088,u*.68);
 if(right<0||left>v.w||base<v.edge+v.h*.08||y>v.h||y<v.edge*.72)return;
 const distance=v.cy-p.y;
 // The near strings dissolve when the party passes underneath.
 const visible=lim((distance+.9)*.76,0,1);
 if(!visible)return;
 const flag=['#ca3829','#0e9fa6','#d55128','#269346','#c68a15','#439bd9','#9153bd','#2249b7'][S.i];
 c.save();c.globalAlpha=visible;
 c.lineWidth=Math.max(1,u*.034);c.strokeStyle='#532421';
 c.beginPath();c.moveTo(left,y);c.quadraticCurveTo((left+right)*.5,y+2*sag,right,y);c.stroke();
 for(const post of [left,right]){
  c.fillStyle='#54362c';c.fillRect(post-.06*u,y-.13*u,.12*u,base-y+.13*u);
  c.fillStyle='#fbcd70';c.fillRect(post-.05*u,y-.09*u,.035*u,base-y);
  c.beginPath();c.arc(post,y-.1*u,.093*u,0,2*Math.PI);c.fill()
 }
 const count=Math.max(5,Math.round((p.end-p.x)*(p.lamps?1:1.25)));
 for(let k=0;k<count;k++){
  const q=(k+.5)/count,x=left+(right-left)*q,h=y+sag*4*q*(1-q);
  c.save();c.translate(x,h);c.rotate(Math.sin(t*.002+x*.012)*.096);
  if(p.lamps){
   if(festivalNight())poolLight(0,u*.32,u*.66,'#ffbe59',.63);
   lanternPaper(u*.184,k%3===1,festivalNight())
  }else{
   const w=u*.22,d=u*.43;
   c.fillStyle=k%2===0?flag:'#ffe8a0';c.strokeStyle='#52272a94';c.lineWidth=.8;
   c.beginPath();c.moveTo(-w,0);c.lineTo(w,0);c.lineTo(w*.18,d);c.closePath();c.fill();c.stroke();
   c.fillStyle=k%2===0?'#ffefaa':flag;c.fillRect(-w,.045*u,w*2,.041*u)
  }
  c.restore()
 }
 c.restore()
}

// Use the same cels and exposure times as battle. A bounded set keeps the
// active party member and nearby wildlife available while crossing districts.
// The portrait underneath is also the offline and reduced-motion fallback.
const fieldSheets=new Map();
function fieldCel(id,t,x,y,w,h,pose){
 if(motionLow||!t||!Number.isInteger(id)||id<1||id>speciesTotal)return false;
 let a=fieldSheets.get(id);
 if(!a){
  a=artLoad('presence/'+id+'.webp');
  if(fieldSheets.size>=12)fieldSheets.delete(fieldSheets.keys().next().value);
  fieldSheets.set(id,a)
 }else if(fieldSheets.size>=10){
  fieldSheets.delete(id);fieldSheets.set(id,a)
 }
 if(!a.complete||!a.naturalWidth||a.naturalHeight!==a.naturalWidth||a.naturalWidth%2)return false;
 const n=a.naturalWidth/2,frame=pose??battlePresence.frame(id,t);
 const side=Math.max(w,h);
 if(typeof creatureMotion!=='undefined')creatureMotion.draw(c,a,(frame%2)*n,(frame>>1)*n,n,n,x-side*.5,y-side,side,side,id,t,pose==null?'idle':'coil');
 else c.drawImage(a,(frame%2)*n,(frame>>1)*n,n,n,x-side*.5,y-side,side,side);
 return true
}
function paintPartner(id,t,x,y,w,h){
 return fieldCel(id,t,x,y,w,h)
}

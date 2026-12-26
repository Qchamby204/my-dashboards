'use strict';
// Living air for the walkable islands: gusts, reflections, chimney smoke,
// birds, long shadows and out of focus leaves in front of the lens.
// Presentation only. Nothing here reads the encounter dice or touches saves.
const townAir=(()=>{
 const {sin,cos,PI}=Math,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 let pinned=false,board,waterside=[],flocks=[],vents=[],last=0,slow=0,level=2,gather=null;
 // Drop the costliest layers first on a phone that cannot keep up.
 function govern(){
  const now=performance.now(),gap=now-last;last=now;
  if(gap<500)slow=clamp(slow+(gap>64?1:-.5),0,90);
  if(slow>=90&&level&&!pinned){level--;slow=0}
 }
 const puffs=new Map();
 function puff(col){
  let el=puffs.get(col);
  if(!el){
   el=document.createElement('canvas');el.width=el.height=48;
   const z=el.getContext('2d'),g=z.createRadialGradient(24,24,2,24,24,24);
   g.addColorStop(0,col+'e0');g.addColorStop(.5,col+'70');g.addColorStop(1,col+'00');
   z.fillStyle=g;z.fillRect(0,0,48,48);puffs.set(col,el)
  }
  return el
 }
 const picture=p=>islandArchitecture(p)||coastalSprite(p)||(p.obj!==undefined?objs[p.obj]:null);
 function survey(){
  board=map;waterside=[];flocks=[];vents=[];
  const solid=[...trees,...landmarks];
  const wet=(x,y)=>terrain(Math.round(x),Math.round(y))==='~';
  for(const p of solid){
   if(p.wall||p.mon||p.who||p.legend||p.kite||p.obj===8||!(p.h>=1.6)||p.streamer)continue;
   if(wet(p.x,p.y+1)||p.afloat||p.id==='port')waterside.push(p)
  }
  for(const p of landmarks)if(['heal','shop','home','studio','inn','worksite'].includes(p.id))vents.push({x:p.x,y:p.y,w:p.w,h:p.h,seed:p.x*1.3});
  // Flocks peck about on open streets, well apart from one another.
  for(let y=30;y<H-3;y+=1)for(let x=3;x<W-3;x+=1){
   if(rd(x*1.7,y+S.i)<.93||!'.:'.includes(terrain(x,y))||!'.:'.includes(terrain(x+1,y))||!'.:'.includes(terrain(x-1,y)))continue;
   if(flocks.some(f=>Math.hypot(f.x-x,f.y-y)<11)||landmarks.some(p=>!p.mon&&Math.hypot(p.x-x,p.y-y)<2.2))continue;
   flocks.push({x,y,up:-1e6,side:1,birds:Array.from({length:4+Math.floor(rd(x,y+9)*4)},(_,j)=>({a:rd(j,x)*2.4-1.2,b:rd(x,j+4)*1.3-.65,s:rd(j+3,y)*9,flip:rd(j,y)>.5?1:-1}))})
  }
 }
 // ---- wind ----
 // One travelling front crosses the island. Grass bows as it passes and
 // trees follow late, so the whole field moves as one body.
 function gust(x,y,t){
  const a=sin(x*.31+y*.17-t*.00125),b=sin(x*.11-y*.23-t*.0007+2);
  return clamp(a*.62+b*.38)**2
 }
 function sway(p,t,y){
  if(motionLow||!t)return;
  const grass=p.obj===8,g=gust(p.x,p.y,t);
  const k=grass?.05+g*.36+.03*sin(t*.004+p.x*2):(p.dressing==='flowers'||p.obj===9&&p.h<1.4?.03+g*.13:.006+g*.034)+.006*sin(t*.0019+p.x);
  c.transform(1,0,-k,1,k*y,0)
 }
 const rooted=p=>!p.id&&!p.who&&!p.mon&&!p.hero&&!p.buddy&&!p.townArt&&!p.streamer&&(p.obj===8||p.obj===9&&(!p.dressing||/^(flowers|biomes|tree|palm|bloom|fern[678]|atoll[78])/.test(p.dressing))||p.obj>=4&&p.obj<=7);
 // ---- under the crowd ----
 function under(t,X,Y,unit,view){
  if(!onMainland()||typeof c.createRadialGradient!=='function')return;
  if(board!==map)survey();
  govern();
  if(!view||level<1)return;
  if(S.i===2)lava(t,X,Y,view);else reflect(t,X,Y,view)
 }
 function reflect(t,X,Y,view){
  const list=waterside.filter(p=>view.visible(p.y)&&Math.abs(X(p.x,p.y)-view.mid)<view.mid+view.scale(p.y)*2.6&&Y(p.y)>view.edge+20);
  if(!list.length)return;
  c.save();c.beginPath();
  // Clip to the water cells just below each object, never over a street.
  const cells=new Set();
  for(const p of list)for(let y=Math.floor(p.y);y<=p.y+p.h*.85;y++)for(let x=Math.floor(p.x-p.w*.5);x<=Math.ceil(p.x+p.w*.5);x++){
   const k=y*W+x;if(cells.has(k)||terrain(x,y)!=='~')continue;cells.add(k);
   const s=view.scale(y),a=X(x-.5,y),top=Y(y-.5);c.rect(a,top,s+1,Y(y+.5)-top+1)
  }
  c.clip();
  const still=motionLow?0:t;
  for(const p of list){
   const im=picture(p);if(!im?.naturalWidth)continue;
   const s=view.scale(p.y+.43),q=Math.min(p.w*s/im.naturalWidth,p.h*s/im.naturalHeight),w=im.naturalWidth*q,h=im.naturalHeight*q;
   const x=X(p.x,p.y+.43),y=Y(p.y+.43),depth=h*.72,n=level>1?7:4;
   if(p.id==='port')continue;
   for(let j=0;j<n;j++){
    const f=j/n,dx=sin(still*.0021+j*1.35+p.x)*s*(.015+.05*f);
    c.globalAlpha=.42*(1-f)**1.2;
    // Each strip of the mirror comes from one strip of the painting.
    const sh=im.naturalHeight/n;
    c.save();c.translate(0,y+depth*(j+1)/n-s*.06);c.scale(1,-1);
    c.drawImage(im,0,im.naturalHeight-sh*(j+1),im.naturalWidth,sh,x-w/2+dx,0,w,depth/n+.6);c.restore()
   }
  }
  c.restore()
 }
 function lava(t,X,Y,view){
  // Slow light rolls through the race. Broad pools, few of them.
  const still=motionLow?0:t,disc=puff('#d93400');
  c.save();c.globalCompositeOperation='screen';
  let n=0;
  for(let y=Math.floor(view.top)+1;y<view.bottom&&n<60;y++)for(let x=Math.floor(view.left);x<view.right&&n<60;x++){
   if((x+y*2)%3||terrain(x,y)!=='~')continue;
   const s=view.scale(y),px=X(x,y),py=Y(y);if(px<-s*2||px>view.w+s*2||py<view.edge+20)continue;
   const v=.5+.5*sin(still*.0011+x*.9+y*1.7);
   c.globalAlpha=.05+.38*v;const r=s*(1.1+.7*v);c.drawImage(disc,px-r,py-r*.6,r*2,r*1.2);n++
  }
  c.restore()
 }
 // ---- smoke, birds ----
 const feather=[['#ffffff','#9fb3c8'],['#ffffff','#f29a72'],['#5b2b30','#ff9c4a'],['#7ec3e8','#f3e0a2'],['#3f3a55','#ffd35c'],['#e9f3ff','#ff8a6a'],['#4a3a78','#8df0ee'],['#fff0cf','#d9833c']];
 function bird(x,y,s,wing,air,flip){
  if(typeof folkArt!=='undefined'&&folkArt.bird(x,y,s,wing,air,flip))return;
  const [body,mark]=feather[S.i];
  c.save();c.translate(x,y);c.scale(s*flip,s);
  c.lineCap='round';
  if(air){
   c.fillStyle=body;c.beginPath();c.ellipse(0,0,.2,.085,-.18,0,7);c.fill();
   c.fillStyle=mark;c.beginPath();c.ellipse(.17,-.05,.07,.062,0,0,7);c.fill();
   for(const d of [-1,1]){
    c.fillStyle=d<0?mark:body;c.beginPath();c.moveTo(.06,-.02);c.quadraticCurveTo(-.02+.1*d,-.34*wing,-.2+.16*d,-.44*wing);c.quadraticCurveTo(-.14,-.12*wing,-.1,.02);c.fill()
   }
  }else{
   c.fillStyle='#1b1c4440';c.beginPath();c.ellipse(.02,.02,.19,.05,0,0,7);c.fill();
   c.strokeStyle=mark;c.lineWidth=.028;c.beginPath();c.moveTo(-.02,-.08);c.lineTo(-.02,0);c.moveTo(.05,-.08);c.lineTo(.05,0);c.stroke();
   c.fillStyle=body;c.beginPath();c.ellipse(0,-.15,.17,.105,-.2,0,7);c.fill();
   c.fillStyle=mark;c.beginPath();c.ellipse(-.05,-.17,.12,.06,.1,0,7);c.fill();
   // A pecking head dips to the ground and comes up again.
   const hx=.13+.05*wing,hy=-.27+.2*wing;
   c.fillStyle=body;c.beginPath();c.arc(hx,hy,.078,0,7);c.fill();
   c.fillStyle='#f0a23c';c.beginPath();c.moveTo(hx+.06,hy-.02);c.lineTo(hx+.16,hy+.02);c.lineTo(hx+.05,hy+.04);c.fill();
   c.fillStyle='#1d1b33';c.beginPath();c.arc(hx+.025,hy-.015,.016,0,7);c.fill()
  }
  c.restore()
 }
 function over(t,X,Y,unit,view){
  if(!view||!onMainland()||typeof c.createRadialGradient!=='function')return;
  if(board!==map)return;
  const still=motionLow?0:t;
  if(level>0)for(const v of vents){
   if(!view.visible(v.y))continue;
   const s=view.scale(v.y),x0=X(v.x+v.w*.2,v.y),y0=Y(v.y+.43)-v.h*s*.93;
   if(x0<-60||x0>view.w+60||y0<view.edge-40)continue;
   const im=puff(S.i===2?'#c9a79b':S.i===6?'#b7a5e0':'#ffffff');
   for(let j=0;j<5;j++){
    const f=(still*.00016+j/5+v.seed)%1,g=.4+gust(v.x,v.y,still);
    const r=s*(.14+.5*f);c.globalAlpha=.5*sin(PI*Math.min(1,f*1.15))*(S.i===2?.8:.62);
    c.drawImage(im,x0+s*f*f*1.5*g-r,y0-s*f*1.7-r,r*2,r*2)
   }
  }
  c.globalAlpha=1;
  for(const f of flocks){
   if(Math.abs(f.x-tx)>13||Math.abs(f.y-ty)>17)continue;
   const d=Math.hypot(f.x-tx,(f.y-ty)*1.1),age=t-f.up;
   if(d<2.5&&age>9000&&t){f.up=t;f.side=f.x>=tx?1:-1}
   const flying=age<2600;
   if(!flying&&(age<9000||d<2.5&&motionLow))continue;
   f.birds.forEach((b,j)=>{
    const row=f.y+b.b,s=view.scale(row),x=X(f.x+b.a,row),y=Y(row+.3);
    if(!flying){
     if(y<view.edge+30)return;
     const beat=sin(still*.0031+b.s),peck=still&&beat>.35?Math.abs(sin(still*.011+b.s)):0;
     bird(x,y,s*.82,peck,false,b.flip);return
    }
    const q=clamp((age-j*46)/2200);if(q<=0)return bird(x,y,s*.82,0,false,b.flip);
    if(q>=1)return;
    const rise=q**.8,px=x+f.side*s*(rise*(5+j*.7)+sin(q*9+j)*.2),py=y-s*(rise*7.4+j*.25*q);
    c.globalAlpha=.22*(1-q);c.fillStyle='#1b1c44';c.beginPath();c.ellipse(x+f.side*s*rise*5,y+s*.1,s*.14,s*.05,0,0,7);c.fill();
    c.globalAlpha=clamp((1-q)*4);
    bird(px,py,s*(.95-.3*q),sin(age*.034+j*1.9),true,f.side)
   })
  }
  c.globalAlpha=1;
  front(t,X,Y,view)
 }
 // ---- in front of the lens ----
 // Two leaf clumps per island are softened once. They slide faster than the
 // town, so walking opens and closes the view the way real undergrowth does.
 const clumps=new Map();
 function clump(i,n){
  const key=i+'/'+n;let el=clumps.get(key);if(el)return el;
  const a=regionalArt(i,n?'tree2':'tree'),b=regionalArt(i,'grass'),f=regionalArt(i,'flowers');
  if(!a||!b||!f)return null;
  el=document.createElement('canvas');el.width=300;el.height=220;
  const z=el.getContext('2d');z.filter='blur(3.2px)';
  const put=(im,x,y,w,flip)=>{const h=w*im.naturalHeight/im.naturalWidth;z.save();z.translate(x,y);if(flip)z.scale(-1,1);z.drawImage(im,-w/2,-h,w,h);z.restore()};
  put(b,70,196,150);put(b,228,204,150,true);put(f,150,212,150);put(b,120,220,170,true);if(n)put(b,190,214,140);
  z.filter='none';z.globalCompositeOperation='source-atop';
  const g=z.createLinearGradient(0,60,0,220);g.addColorStop(0,'#10204a30');g.addColorStop(1,'#0c1638b8');z.fillStyle=g;z.fillRect(0,0,300,220);
  clumps.set(key,el);if(clumps.size>6)clumps.delete(clumps.keys().next().value);
  return el
 }
 function front(t,X,Y,view){
  if(level<1||view.h<560)return;
  const {w,h,cx,cy,unit}=view,near=1.62,pitch=6.2,bottom=h*.915;
  const first=Math.floor((cx-w/(2*unit*near))/pitch)-1;
  for(let k=first;k<first+5;k++){
   const r=rd(k+S.i*11,3),wx=(k+.2+.6*r)*pitch,x=w/2+(wx-cx)*unit*near;
   const row=Math.round(cy+(h-view.centre)/unit*.8);
   if(!'.gX:'.includes(terrain(Math.round(cx+(wx-cx)*near*.9),row)))continue;
   const im=clump(S.i,k&1);if(!im)return;
   const size=unit*(4.1+r*1.5),side=Math.abs(x-w/2)/w;
   // Never hide the traveller or the controls: thin out toward the middle.
   const y=bottom+unit*(.5+r*.5)+((cy*.37)%1)*unit*.3;
   c.globalAlpha=clamp((side-.16)*3.4,.0,.93);if(c.globalAlpha<.03)continue;
   const lean=motionLow||!t?0:.02+.06*gust(wx,cy,t)+.012*sin(t*.0016+k);
   c.save();c.translate(x,y);c.transform(1,0,-lean,1,0,0);c.drawImage(im,-size/2,-size*.73,size,size*.73);c.restore()
  }
  c.globalAlpha=1
 }
 return {under,over,sway,rooted,gust,get level(){return level},set level(n){level=n;pinned=true}}
})();

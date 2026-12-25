'use strict';

// A single 384 × 848 sheet per coast. Only the current island is retained.
// The bank is baked into world-space ground sections. The falls and terrace
// occupy existing scenic space and never participate in hit or route tests.
const landforms=(()=>{
 let art=null,isle=-1,streaks;
 const spraySeeds=[];
 const glints=[null,[.52,.56],[.50,.29],null,[.6,.26],[.52,.25],null,[.53,.45]];
 const profiles=[
  // river side, town side, stream centre at lip/base, lip elevation, half-width, light, reflected colour
  [ 1, 1,.54,.56,.48,.078,'#d2f9ff','#1786cf'],
  [ 1, 1,.51,.51,.51,.075,'#e7ffff','#28e2c6'],
  [-1, 1,.56,.56,.37,.067,'#ffe795','#ff6b09'],
  [ 1, 1,.51,.51,.36,.062,'#dcffeb','#41db97'],
  [-1,-1,.53,.46,.32,.05, '#ecfcff','#00bdff'],
  [-1, 1,.49,.46,.36,.047,'#f5ffff','#54c8ff'],
  [-1,-1,.48,.46,.41,.05, '#fff0ff','#df59f6'],
  [ 1,-1,.48,.43,.32,.05, '#fffbe5','#f4ce87']
 ];
 function prepare(i){
  if(typeof Image==='undefined'||isle===i)return;
  isle=i;art=new Image();art.decoding='async';
  art.src='landforms/'+i+'.webp'
 }
 function ready(i){return i===isle&&art?.complete&&art.naturalWidth===384&&art.naturalHeight===848}
 function release(){isle=-1;art=null}
 function haze(z,x,y,w,h,col){
  z.save();z.translate(x,y);z.scale(w,h);
  const g=z.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  z.fillStyle=g;z.fillRect(-1,-1,2,2);z.restore()
 }
 // Only long, south-facing wet edges support raised shelves. Evaluate
 // neighbours in world space to keep continuity across the 10-tile cache.
 function shelf(z,i,x,y){
  const u=Math.floor(x/R),v=y/R;
  if((u+2*v+i)%3!==0||!ready(i))return;
  const edge=a=>terrain(a,v)==='~'&&'.Xg'.includes(terrain(a,v-1));
  if(!edge(u)||!edge(u+1)||!edge(u-1))return;
  const seed=rd(u,v),w=R*(2.96+seed*.32),h=w*(.27+rd(v,u)*.11);
  z.save();z.translate(x,y+.54*R);
  if(seed>.48)z.scale(-1,1);
  haze(z,w*.04,-h*.05,w*.69,h*.48,'#071b46b0');
  z.drawImage(art,0,704,384,144,-w*.5,-h,w,h);
  z.restore()
 }
 // A shallow rock face beneath pairs of trees. Only extend a raised edge
 // along solid scenery, with clear ground on the downslope. Include a
 // two-cell apron so the same ridge is drawn into adjacent sections.
 function ridges(z,i,x,y,span){
  const tree=(u,v)=>terrain(u,v)==='X'&&flyOver.has(v*W+u);
  for(let v=y-2;v<y+span+1;v++)for(let u=x-2;u<x+span+1;u++){
   if(!tree(u,v)||!tree(u+1,v)||!'.g'.includes(terrain(u,v+1))||!'.g'.includes(terrain(u+1,v+1)))continue;
   // Only one face at the head of each run, even across section boundaries.
   if(tree(u-1,v))continue;
   const s=rd(u+8,v-2);
   const w=(2.12+.42*s)*R,h=(.83+.55*rd(v+5,u))*R;
   z.save();z.translate((u+1)*R,(v+1.26)*R);
   if(s>.69)z.scale(-1,1);
   haze(z,0,-h*.08,w*.68,h*.38,'#122138a2');
   z.drawImage(art,0,704,384,144,-w*.5,-h,w,h);
   z.restore()
  }
 }
 // Frame a plaza by replacing a canopy on the unoccupied side of its entry.
 // The existing painter ordering, vanishing point and player fade are reused.
 function garden(p,i){
  return !!p.dressing&&p.y===38.4&&ready(i)&&
   Math.abs(p.x-south()-3.8*profiles[i][1])<.01
 }
 function terrace(z,t,x,y,u,i){
  const w=u*(i===3?4.46:4.03),h=w*320/384;
  haze(z,x+u*.12,y-u*.18,w*.62,u*.7,'#101f3ba1');
  z.drawImage(art,0,384,384,320,x-w/2,y-h,w,h);
  if(!t||motionLow)return;
  // Pinpoints of reflected light on pearl, quartz, ice and brass.
  if(i===1||i===2||i===4||i===5||i===7){
   const [a,b]=glints[i];
   const phase=.5+.5*Math.cos(t*.003+i);
   haze(z,x+(a-.5)*w,y-h*b,u*(.22+.16*phase),u*.32,profiles[i][6]+'88')
  }
 }
 // The upper river has four consecutive water rows even before the bridge
 // is open. Keep the cataract on the bank, behind actors and route markers.
 function onLip(p,i){
  // A few small bank trees share the new rocky footprint. Hide only those
  // silhouettes and restore them automatically when the sheet is unavailable.
  return p.y>=21&&p.y<=22&&!p.id&&!p.who&&!p.mon&&!p.hero&&!p.buddy&&
   [4,5,6,7,9,10,30].includes(p.obj)&&Math.abs(p.x-bridgeX-profiles[i][0]*4.12)<1.8&&ready(i)
 }
 function river(t,X,Y,unit,view){
  const i=S.i;
  if(!ready(i))return;
  const [side,,top,base,lip,spread,foam,light]=profiles[i];
  const col=bridgeX+side*4.12,row=24.65;
  const u=view?view.scale(row):unit,x=X(col,row),y=Y(row),w=u*4.94;
  if(x<-w||x>innerWidth+w||y<0||y>innerHeight+w*1.2)return;
  c.save();
  if(view){c.beginPath();c.rect(0,view.edge,innerWidth,innerHeight);c.clip()}
  c.translate(x-w*.5,y-w);c.scale(w,w);
  const flow=motionLow?0:t*(i===2?.00048:.00124);
  // Geometry and seeds are time-independent. Keep the exact numbers,
  // opacity, paths and reflection ordering; only advance the flow phase.
  streaks??=Array.from({length:13},(_,j)=>[rd(j,1),rd(j,5)-.5,.003+rd(j,8)*.005]);
  const spray=spraySeeds[i]??=Array.from({length:17},(_,k)=>[rd(i,k),rd(k,19)-.5,.032+.07*rd(k,37),.003+.006*rd(11,k)]);
  haze(c,.53,.957,.61,.118,'#061835cf');
  haze(c,base,1,.34,.128,light+'aa');
  // Reflect the actual fall in fading, offset bands across the water.
  for(let n=0;n<7;n++){
   const a=Math.sin(flow*3+n*.86)*.011;
   c.globalAlpha=.24-n*.034;
   c.drawImage(art,0,345-23*n,384,23,a,.973+n*.016,1,.017)
  }
  c.globalAlpha=1;
  c.drawImage(art,0,0,384,384,0,0,1,1);
  c.lineCap='round';
  for(let j=0;j<13;j++){
   const [seed,offset,width]=streaks[j],f=(flow+seed)%1,d=offset*spread*2;
   const x=top+(base-top)*f+d,y=lip+(.928-lip)*f;
   c.strokeStyle=foam;c.lineWidth=width;
   c.globalAlpha=Math.sin(f*Math.PI)*.56;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+(base-top)*.1,y+.023+.035*f);c.stroke()
  }
  c.lineWidth=.006;c.strokeStyle=foam;
  for(let j=0;j<3;j++){
   const f=(flow*.56+j/3)%1;
   c.globalAlpha=(1-f)*.85;c.beginPath();
   c.ellipse(base,.965+f*.04,.088+f*.24,.015+.048*f,0,.18,Math.PI-.16);c.stroke()
  }
  c.fillStyle=foam;
  for(let k=0;k<17;k++){
   const [seed,d,lift,radius]=spray[k],p=(flow*.94+seed)%1;
   c.globalAlpha=(1-p)*.92;
   c.beginPath();c.arc(base+d*(.19+p*.28),.971-Math.sin(p*2.7)*lift+p*.04,radius,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 return {prepare,ready,release,shelf,ridges,onLip,garden,terrace,river}
})();

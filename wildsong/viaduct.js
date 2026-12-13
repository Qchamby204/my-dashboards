'use strict';
// Positions are expressed in switch intervals. The engine and each coach sample the same curve
// at their own axle positions so the back of the train follows the track through a turn.
function drawPass(z,canvas,r,t){
 const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio,2);
 if(!w||!h)return;
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
 }
 z.setTransform(ratio,0,0,ratio,0,0);
 const f=coals(),ceiling=$('railNumber').closest('.railHead').getBoundingClientRect().bottom;
 const floor=$('lineOrders').closest('.railBoard').getBoundingClientRect().top;
 const gap=lim((floor-ceiling)*.255,44,166),y0=(floor+ceiling)*.5-.78*gap;
 r.scale={y:y0-gap*.23,gap};
 const dx=lim(w*.386,127,510),cab=lim(Math.min(w*.268,gap*1.06),51,175);
 const center=Math.min(w*.35,Math.max(cab*1.47,w*.25)),v=r.at-r.delay;
 const lash=1-r.delay;
 const spot=j=>center+(j-v)*dx,track=i=>y0+i*gap;
 const ink='#21162c',gold='#ffcf72';
 function line(x,y,u,b,c,n){z.beginPath();z.moveTo(x,y);z.lineTo(u,b);z.strokeStyle=c;z.lineWidth=n;z.stroke()}
 function orb(a,b,r,c){z.fillStyle=c;z.beginPath();z.arc(a,b,r,0,Math.PI*2);z.fill()}
 function light(a,b,r,c){const glow=z.createRadialGradient(a,b,0,a,b,r);glow.addColorStop(0,c);glow.addColorStop(1,'#ffbc3700');z.fillStyle=glow;z.fillRect(a-r,b-r,2*r,2*r)}
 function sprite(im,x,y,width){
  if(!im.naturalWidth)return;
  const height=width*im.naturalHeight/im.naturalWidth;z.drawImage(im,x-width/2,y-height,width,height)
 }
 const art=seaImage('cinder/pass.webp'),u=Math.max(w/1536,h/1024)*1.06;
 if(art.naturalWidth)z.drawImage(art,(w-1536*u)*(.23+.54*v/r.rows.length),-12,1536*u,1024*u);
 const mood=['#c85e1e05','#55286042','#15145b59','#08073e83'][r.k];
 z.fillStyle=mood;z.fillRect(0,0,w,h);
 const soft=z.createLinearGradient(0,0,0,h);soft.addColorStop(0,'#130e39aa');soft.addColorStop(.25,'#69225a00');soft.addColorStop(.71,'#0e082328');soft.addColorStop(1,'#0d061dfd');z.fillStyle=soft;z.fillRect(0,0,w,h);
 for(let j=0;j<54;j++){
  const x=(rd(j,34)*w-v*17%w+w)%w,y=(rd(j,76)*h-t*(3+j%16)%h+h)%h;
  orb(x,y,1+j%3*.5,j%3?'#ffdd827e':'#fff3daab')
 }
 // Two ranges of broken basalt towers lend depth as the train goes past.
 for(let j=-1;j<w/93+3;j++){
  const scroll=v*dx*.29,n=j+Math.floor(scroll/93);
  const x=j*93-scroll%93,y=h*(.58+.34*rd(n,26));
  z.fillStyle='#28152e9e';z.beginPath();z.moveTo(x-55,h);z.lineTo(x-7,y);z.lineTo(x+16,y+11);z.lineTo(x+78,h);z.fill();
  line(x-6,y,x-17,y+81,'#ff922657',3)
 }
 const heightScale=lim(gap/99,.57,1.28),s=heightScale;
 // Riveted trestle supports and cross ties. Dim inactive tracks.
 for(let i=0;i<3;i++){
  const y=track(i),next=i===2?h+5:track(i+1),spacing=dx*.62,off=(center-v*dx)%spacing;
  z.save();z.globalAlpha=i===2?.95:.55;
  for(let x=off-spacing;x<w+spacing;x+=spacing){
   for(const slope of [-1,1]){
    line(x+10*s*slope,y+5,x-10*s*slope,next,ink,5*s);
    line(x+10*s*slope,y+5,x-10*s*slope,next,'#ab5b36',2*s);
    line(x+12*s*slope,y+5,x+21*s*slope,next,'#261229',7*s);
    line(x+12*s*slope,y+5,x+21*s*slope,next,'#7c3d32',3*s);
    line(x+32*s*slope,y+5,x+13*s*slope,y+29*s,ink,5*s)
   }
   line(x-27*s,y+10*s,x+27*s,y+10*s,'#522331',6*s);
   for(let d of [-1,1])orb(x+d*11*s,y+10*s,2*s,gold)
  }
  z.restore()
 }
 function railPath(path,alpha){
  z.save();z.globalAlpha=alpha;
  for(let [lift,width,c] of [[7,12,ink],[6,7,'#9e4732'],[4,2,'#f6a653'],[-1,6,ink],[-2,2,'#ffdf9c']]){
   z.save();z.translate(0,lift*s);z.strokeStyle=c;z.lineWidth=s*width;z.stroke(path);z.restore()
  }
  z.restore()
 }
 for(let i=0;i<3;i++){
  const p=new Path2D();p.moveTo(0,track(i));p.lineTo(w,track(i));railPath(p,i===r.lane?1:.83);
  for(let x=(center-dx*v)%(20*s);x<w;x+=20*s)orb(x,track(i)+7*s,1.5*s,gold)
 }
 const a=Math.floor(v);
 function switchCurve(index,from,to,active){
  if(from===to)return;
  const x=spot(index),y=track(from),yy=track(to);
  const p=new Path2D();p.moveTo(x,y);p.bezierCurveTo(x+.42*dx,y,x+.58*dx,yy,x+dx,yy);
  railPath(p,active?1:.7)
 }
 for(let j=Math.max(1,a-2);j<=r.at;j++)switchCurve(j-1,r.trail[j-1],r.trail[j],true);
 for(let i=0;i<3;i++)if(Math.abs(r.lane-i)===1)switchCurve(r.at,r.lane,i,false);
 const colors={X:'#e45043',H:'#1eb69b',B:'#eb9521',S:'#167eb4',P:'#167ed1',M:'#1681cc',N:'#995bd7',L:'#07788e'};
 function token(code,i,j,x,y){
  const active=j===r.at,range=Math.abs(i-r.lane)<=1;
  const rad=lim(gap*.199,12,29),cy=y-rad-9*s+Math.sin(t*3.1+i*8+j)*1.6;
  if(active&&!range)z.globalAlpha=.5;
  if(j>r.at)z.globalAlpha=.7;
  if(active&&range)light(x,cy,rad*1.85,code==='X'?'#fe421ab0':'#ffdb62a9');
  orb(x,cy,rad+3,ink);orb(x,cy,rad+1,code==='X'?'#ffc6a3':'#fff0b2');orb(x,cy,rad-1,colors[code]);
  if(code==='S'){
   sprite(seaImage(wildlingSrc([124,128,130][j%3])),x,cy+rad*.94,rad*2.1)
  }else if(code==='X'){
   z.save();z.lineCap='round';
   for(let d of [1,-1])line(x-rad*.4,cy+rad*.4*d,x+rad*.4,cy-rad*.4*d,'#fff6cf',rad*.24);z.restore()
  }else{
   z.save();z.translate(x,cy);z.scale(rad/16,rad/16);z.translate(-12,-12);z.strokeStyle='white';z.lineWidth=2.6;z.lineJoin=z.lineCap='round';z.stroke(new Path2D(artRailIcon(code)));z.restore()
  }
  z.globalAlpha=1
 }
 for(let j=Math.max(0,a);j<r.rows.length&&spot(j+1)<w+55;j++){
  if(j<r.at&&lash>.74)continue;
  for(let i=0;i<3;i++)token(r.rows[j][i],i,j,spot(j+1),track(i))
 }
 function curve(v){
  if(v<=0)return track(1);
  const j=Math.floor(v),p=v-j,start=r.trail[j]??r.lane,end=r.trail[j+1]??r.lane;
  return track(start+(end-start)*p*p*(3-2*p))
 }
 const cars=[cab,cab*.94,cab*.62];let back=0;
 const poses=cars.map((w,k)=>{
  if(k)back+=(cars[k-1]+w)*.51;
  const dist=v-back/dx,y=curve(dist),slope=Math.atan2(curve(dist+w*.27/dx)-curve(dist-w*.27/dx),w*.54);
  return {x:center-back,y,w,slope}
 });
 for(let j=2;j>0;j--)line(poses[j].x,poses[j].y-9*s,poses[j-1].x,poses[j-1].y-9*s,'#36182c',6*s);
 const engine=poses[0];
 for(let j=0;j<13;j++){
  const q=(t*.58+j/13)%1;
  const xx=engine.x+cab*.24-cab*q*.88+Math.sin(j+t*3)*q*6,yy=engine.y-cab*(.49+q*.56);
  orb(xx,yy,cab*(.04+.102*q),'rgba(255,241,213,'+(.47*(1-q))+')');
  if(f.fireflies===1)orb(xx-12,yy+7,1+2*q,'#ffdf77')
 }
 for(let j=2;j>=0;j--){
  const {x,y,w:width,slope}=poses[j];
  z.save();z.translate(x,y+1);z.rotate(slope);
  if(j===0)light(width*.42,-width*.18,width*.32,'#ffda69bc');
  if(f.varnish===1&&j!==2)z.filter='hue-rotate(162deg)';
  sprite(seaImage(coalArt(j,'t')),0,2+Math.sin(t*9+j)*.6,width);
  z.restore()
 }
 if(r.delay&&r.last.startsWith('Rockfall')){
  z.fillStyle='rgba(233,79,31,'+r.delay*.12+')';z.fillRect(0,0,w,h)
 }
}
const artRailIcon=code=>art[cargoIcons[code]];

'use strict';
// A short view from the sea before returning control to the traveller.
// The actual crossing, its unlocks and the save all belong to sailTo().
const islandLanding=(()=>{
 const focus=[.65,.51,.52,.51,.42,.5,.53,.5];
 const water=['#087da9','#117a98','#9a383b','#136a68','#245482','#1d73a8','#362a6c','#aa6339'];
 const sky=['#bcf5ff','#9dfcec','#ffbb66','#abf2c2','#d7caff','#b1f6ff','#e8b0ff','#ffe794'];
 function paint(z,i,time,art,opts){
  const {width:w,height:h}=z.canvas,scale=Math.min(w,h)/720;
  const t=time/1000,approach=1-(1-Math.min(1,t/3.2))**3;
  const height=Math.max(h*(.59+.06*approach),w*439/1774),width=height*1774/439;
  const x=(w-width)*(focus[i]+.045*(1-approach)),y=-.03*h;
  const wash=y+height-1,skyRect={x,y,width,height};
  z.save();
  z.drawImage(art.island,x,y,width,height);
  skylineMotion.paint(z,time,i,skyRect,opts);
  const g=z.createLinearGradient(0,wash,0,h);
  g.addColorStop(0,sky[i]);g.addColorStop(.43,water[i]);g.addColorStop(1,'#061734');
  z.fillStyle=g;z.fillRect(0,wash,w,h-wash);
  // The more distant ripples sample just a narrow strip of the horizon.
  z.save();z.globalAlpha=.41;
  const im=art.island,ih=im.naturalHeight||im.height,iw=im.naturalWidth||im.width;
  for(let j=0;j<68;j++){
   const u=j/68,v=(j+1)/68;
   const d=(h-wash)*u*u,dh=(h-wash)*(v*v-u*u);
   const offset=(1.3+u*18)*scale*Math.sin(j*4.83+3.8*t);
   const top=ih*(1-v*v*.58),len=Math.max(1,ih*(v*v-u*u)*.58);
   z.drawImage(im,0,top,iw,len,x+offset,wash+d,width,dh+1)
  }
  z.restore();
  if(opts.hour===4||opts.dark||opts.weather==='night'){
   z.fillStyle=opts.dark?'#11133683':'#18155352';z.fillRect(0,0,w,h)
  }
  for(let j=0;j<160;j++){
   const u=(j*.61803399)%1;
   z.fillStyle='rgba(255,249,211,'+(.18+.14*Math.cos(j+5*t))+')';
   z.fillRect(w*(j*.377%1)+Math.sin(j*.51+t*2.85)*scale*12,wash+(h-wash)*u*u,(2+23*u)*scale,1+scale*u*2)
  }
  const size=Math.min(w*.46,h*.37)*(1-.46*approach);
  const sx=w*(.73-.43*t/3.25),sy=wash+h*(.18-.134*approach)+3.8*scale*Math.sin(t*5);
  z.save();z.translate(sx,sy);
  for(let j=0;j<38;j++){
   const v=j/38,r=5+6*v;
   z.fillStyle='rgba(251,255,234,'+(1-v)*.7+')';
   for(const side of [-1,1]){
    z.beginPath();z.ellipse((v+.32)*size,side*size*.09*v+size*.25*v+scale*3*Math.sin(t*6+j),r*scale,1.8*scale,0,0,Math.PI*2);z.fill()
   }
  }
  z.rotate(.058*Math.sin(t*4.7));
  z.drawImage(art.boat,-size*.5,-size*.87,size,size);
  z.restore();z.restore()
 }
 function start(i,from){
  if(motionLow||typeof Image==='undefined'||!document.body?.appendChild)return false;
  const el=document.createElement('button');
  el.type='button';el.className='newCoast';
  el.setAttribute('aria-label','Arrive at '+areas[i].n+'. Skip crossing');
  el.innerHTML='<canvas aria-hidden="true"></canvas><span><img alt="" src="'+crestArt(i)+'">'+
   '<small>From '+areas[from].n+'</small><strong>'+areas[i].n+'</strong><b>'+chapterTitles[i]+'</b></span>';
  const plate=el.querySelector('canvas'),z=plate.getContext('2d');
  if(!z)return false;
  let frame,timeout,start,aborted=false,prev=-100;
  const board=map,opts={hour:coastHour(),weather:skyHere(),dark:darkVoltridge()};
  const art={island:artLoad('horizon/'+i+'.webp'),boat:townArt.ship||artLoad('dawn/ship.webp')};
  function end(){
   aborted=true;cancelAnimationFrame(frame);clearTimeout(timeout);
   window.removeEventListener('keydown',end,true);el.remove()
  }
  function play(now){
   if(aborted||mode!=='map'||S.i!==i||map!==board||over.innerHTML||clock)return end();
   if(!art.island.naturalWidth||!art.boat.naturalWidth||art.island.complete===false||art.boat.complete===false){
    frame=requestAnimationFrame(play);return
   }
   if(start==null){start=now;document.body.appendChild(el)}
   const time=now-start;
   if(time>3200)return end();
   if(now-prev>31){
    const d=Math.min(1.8,devicePixelRatio||1,1400/Math.max(innerWidth,innerHeight));
    const w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);
    if(plate.width!==w||plate.height!==h){plate.width=w;plate.height=h}
    paint(z,i,time,art,opts);prev=now
   }
   frame=requestAnimationFrame(play)
  }
  el.onclick=end;window.addEventListener('keydown',end,true);
  timeout=setTimeout(end,4100);frame=requestAnimationFrame(play);
  return true
 }
 return {paint,start}
})();

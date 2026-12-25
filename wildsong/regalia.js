'use strict';
// Every fully evolved wildling carries its element with it. The shapes sit
// behind the painted body, so a final form has a new outline at a glance and
// not only more detail. Decoration only: no hit boxes, stats or saves.
const regalia=(()=>{
 const TAU=Math.PI*2,clouds=new Map();
 const final=id=>Number.isInteger(id)&&!ev[id]&&ancestry(id).length>1&&!mythicArt(id)&&!finalStarter(id);
 const wave=(t,k,p=0)=>Math.sin(t*k+p);
 // Everything is light, vapour or a small particle. Hard shapes would fight
 // the brushwork. One soft disc per colour is drawn once and then stamped.
 function puff(col){
  let el=clouds.get(col);
  if(!el){
   el=document.createElement('canvas');el.width=el.height=96;const z=el.getContext('2d'),g=z.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,col+'ff');g.addColorStop(.35,col+'a8');g.addColorStop(.7,col+'30');g.addColorStop(1,col+'00');z.fillStyle=g;z.fillRect(0,0,96,96);clouds.set(col,el)
  }
  return el
 }
 function soft(z,x,y,rx,ry,col,a,turn=0){
  if(a<=0)return;z.save();z.globalAlpha=Math.min(1,a);z.translate(x,y);if(turn)z.rotate(turn);z.drawImage(puff(col),-rx,-ry,rx*2,ry*2);z.restore()
 }
 function rays(z,t,n,spread,len,wide,cols,a){
  z.save();z.globalCompositeOperation='lighter';
  for(let j=0;j<n;j++){
   const u=n>1?j/(n-1)-.5:0,l=len*(1-.2*Math.abs(u))*(1+.05*wave(t,.0013,j*1.7));z.save();z.translate(0,-.36);z.rotate(u*spread);
   const g=z.createLinearGradient(0,-.1,0,-l),c=cols[j%cols.length];g.addColorStop(0,c+'00');g.addColorStop(.35,c+'b0');g.addColorStop(1,c+'00');
   z.globalAlpha=a*(.65+.35*wave(t,.0019,j*2.3));z.fillStyle=g;z.beginPath();z.moveTo(-.012,0);z.lineTo(-wide,-l);z.lineTo(wide,-l);z.lineTo(.012,0);z.fill();z.restore()
  }
  z.restore()
 }
 function spark(z,x,y,r,col,a){
  z.save();z.globalCompositeOperation='lighter';z.globalAlpha=Math.max(0,a);z.translate(x,y);z.fillStyle=col;z.beginPath();
  for(let k=0;k<8;k++){const q=k*Math.PI/4,d=k%2?r*.2:r;k?z.lineTo(Math.cos(q)*d,Math.sin(q)*d):z.moveTo(d,0)}z.fill();z.restore()
 }
 function bolt(z,x,y,x2,y2,seed,w,a){
  z.save();z.globalAlpha=a;z.globalCompositeOperation='lighter';z.beginPath();z.moveTo(x,y);
  for(let j=1;j<8;j++){const q=j/8;z.lineTo(x+(x2-x)*q+(rd(seed,j)-.5)*.13,y+(y2-y)*q+(rd(j,seed)-.5)*.05)}
  z.lineTo(x2,y2);z.lineJoin=z.lineCap='round';for(const [k,c] of [[5,'#3f8dff40'],[2.4,'#7fdcffa0'],[.9,'#ffffff']]){z.lineWidth=w*k;z.strokeStyle=c;z.stroke()}z.restore()
 }
 function ribbon(z,t,y,r,col,p,w){
  z.save();z.globalCompositeOperation='lighter';z.lineCap='butt';let x0,y0;
  for(let k=0;k<=64;k++){const q=k/64,a=p+q*4.5,x=Math.cos(a)*r,yy=y+Math.sin(a)*r*.17-q*.09;if(k){z.globalAlpha=Math.sin(q*Math.PI)*.62;z.lineWidth=w*Math.sin(q*Math.PI)+.002;z.strokeStyle=col;z.beginPath();z.moveTo(x0,y0);z.lineTo(x,yy);z.stroke()}x0=x;y0=yy}
  z.restore()
 }
 // Small painted flecks that rise or circle. life runs 0 to 1.
 function flecks(z,t,n,speed,each){for(let j=0;j<n;j++){const q=(t*speed+rd(j,5))%1;each(j,q,Math.sin(q*Math.PI))}}
 // Coordinates run from -0.5 to 0.5 across the body, with the floor at 0.
 const paint=[
  null,
  function bloom(z,t){
   soft(z,0,-.52,.72,.62,'#7bd84a',.42);rays(z,t,7,2.1,.95,.05,['#d8ff9a','#fff6b0'],.5);
   flecks(z,t,16,.00011,(j,q,a)=>{const w=q*TAU+j*2.4,x=Math.cos(w)*(.5+.14*rd(j,2)),y=-.08-q*.95;z.save();z.globalAlpha=a;z.translate(x,y);z.rotate(w*1.6+j);const s=.034+.02*rd(j,8),g=z.createLinearGradient(-s,0,s,0);g.addColorStop(0,j%3?'#4f9b33':'#ff9fc4');g.addColorStop(1,j%3?'#cdf08a':'#fff0f6');z.fillStyle=g;z.beginPath();z.moveTo(-s,0);z.quadraticCurveTo(0,-s*.75,s,0);z.quadraticCurveTo(0,s*.75,-s,0);z.fill();z.restore()})
  },
  function blaze(z,t){
   soft(z,0,-.5,.8,.7,'#ff5a1c',.55);z.save();z.globalCompositeOperation='lighter';
   for(let j=0;j<18;j++){const q=(t*.00052+rd(j,3))%1,x=(rd(j,7)-.5)*.95*(1-q*.35)+.05*wave(t,.004,j),y=-.3-q*.82;soft(z,x,y,.1*(1-q*.55),.24*(1-q*.3),j%3?'#ff6a1a':'#ffb733',Math.sin(q*Math.PI)*.42)}
   z.restore();flecks(z,t,16,.0004,(j,q,a)=>soft(z,(rd(j,9)-.5)*1.15+.06*wave(t,.003,j),-.2-q*1.0,.014,.014,'#ffe9a0',a))
  },
  function tide(z,t){
   soft(z,0,-.46,.76,.66,'#22a6e0',.45);
   for(let j=0;j<4;j++)ribbon(z,t,-.13-j*.2,.6-.03*j,j%2?'#c9fbff':'#4fd2f2',t*.0009+j*1.7,.035);
   flecks(z,t,13,.00019,(j,q,a)=>{const x=(rd(j,2)-.5)*1.2+.03*wave(t,.002,j),y=-.05-q*.98,r=.014+.026*rd(6,j);z.save();z.globalAlpha=a*.9;const g=z.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#bff4ff50');g.addColorStop(.85,'#7fdcff30');g.addColorStop(1,'#e9ffff');z.fillStyle=g;z.beginPath();z.arc(x,y,r,0,TAU);z.fill();z.restore()})
  },
  function gale(z,t){
   soft(z,0,-.5,.74,.62,'#8ff0dc',.32);
   for(let j=0;j<6;j++)ribbon(z,t,-.08-j*.155,.52+.1*Math.sin(j*1.2),j%2?'#ffffff':'#8ff3e2',t*.0015+j*1.26,.026);
   flecks(z,t,8,.0003,(j,q,a)=>{const w=q*TAU*1.4+j;z.save();z.globalAlpha=a;z.translate(Math.cos(w)*.6,-.08-q*.9);z.rotate(w);const g=z.createLinearGradient(-.045,0,.045,0);g.addColorStop(0,'#bfeee6');g.addColorStop(1,'#ffffff');z.fillStyle=g;z.beginPath();z.ellipse(0,0,.043,.011,0,0,TAU);z.fill();z.restore()})
  },
  function volt(z,t){
   const beat=Math.floor(t/900),strike=(t%900)/900,flash=Math.max(0,1-strike*2.2),s=beat%11,fx=(rd(s,1)-.5)*.8;
   const lumps=[[-.5,-.84,.27],[-.27,-.96,.33],[.02,-1.02,.37],[.32,-.96,.33],[.53,-.82,.26],[-.12,-.82,.33],[.2,-.8,.32],[-.36,-.78,.28]];
   for(const [k,[x,y,r]] of lumps.entries())soft(z,x+.014*wave(t,.0011,k),y+.01*wave(t,.0015,k),r*1.15,r*.8,k%2?'#252b5e':'#39427f',1);
   for(const [x,y,r] of lumps.slice(0,5))soft(z,x-.03,y-.09,r*.85,r*.46,'#a9b6f0',.62);
   if(flash>0){z.save();z.globalCompositeOperation='lighter';soft(z,fx,-.88,.42,.28,'#ffe98a',flash*.9);soft(z,0,-.45,.6,.55,'#7fb8ff',flash*.35);z.restore();const side=rd(s,2)>.5?1:-1;bolt(z,fx,-.82,side*(.5+.09*rd(s,3)),-.02,s,.011,flash);bolt(z,(rd(s,4)-.5)*.7,-.84,-side*.56,-.3,s+3,.007,flash*.85)}
   flecks(z,t,7,.0009,(j,q,a)=>spark(z,(rd(j,3+beat%3)-.5)*1.1,-.1-rd(4,j)*.7,.04,'#fff3a0',a*.9))
  },
  function stone(z,t){
   soft(z,0,-.35,.78,.5,'#e0a24a',.4);rays(z,t,5,2.3,.8,.06,['#ffdf9a'],.34);
   for(let j=0;j<11;j++){
    const w=t*.0005+j*TAU/11,x=Math.cos(w)*.62,y=-.3+Math.sin(w)*.13-(j%4)*.13+.02*wave(t,.0018,j),r=(.02+.022*rd(j,6))*(1+Math.sin(w)*.25);
    z.save();z.translate(x,y);z.rotate(w+j);const g=z.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#ffe6b3');g.addColorStop(.4,'#b07d47');g.addColorStop(1,'#452c20');z.fillStyle=g;z.beginPath();for(let k=0;k<7;k++){const q=k*TAU/7,d=r*(.78+.4*rd(j,k));k?z.lineTo(Math.cos(q)*d,Math.sin(q)*d):z.moveTo(d,0)}z.closePath();z.fill();z.restore()
   }
   flecks(z,t,12,.00016,(j,q,a)=>soft(z,(rd(j,4)-.5)*1.3,-.05-q*.6,.03,.02,'#ffd894',a*.6))
  },
  function frost(z,t){
   soft(z,0,-.52,.78,.7,'#7cc8ff',.42);rays(z,t,9,2.6,1.02,.045,['#e9fbff','#8fd6ff'],.62);
   flecks(z,t,16,.00014,(j,q,a)=>{const x=(rd(j,2)-.5)*1.25+.05*wave(t,.0012,j),y=-1.05+q*1.0;j%3?soft(z,x,y,.014,.014,'#ffffff',a):spark(z,x,y,.045,'#dff6ff',a)})
  },
  function shade(z,t){
   soft(z,0,-.5,.8,.7,'#3a1670',.75);
   for(let j=0;j<16;j++){const q=(t*.00021+rd(j,3))%1,x=(rd(j,7)-.5)*.95+.12*Math.sin(q*5+j),y=-.12-q*1.0;soft(z,x,y,.13+.1*q,.17+.08*q,j%3?'#4a1f94':'#9a55e8',Math.sin(q*Math.PI)*.5)}
   for(const x of [-.46,.47]){const o=Math.max(0,wave(t,.0011,x*9));for(const d of [-.03,.03])soft(z,x+d,-.82,.022,.02*o+.001,'#f6dcff',o)}
   flecks(z,t,7,.0003,(j,q,a)=>spark(z,(rd(j,8)-.5)*1.1,-.1-q*.9,.03,'#d8a0ff',a*.8))
  },
  function gleam(z,t){
   soft(z,0,-.5,.8,.7,'#ffd36a',.5);rays(z,t,15,3.0,1.06,.05,['#fff0b8','#ffc8e6','#c8ecff'],.72);
   flecks(z,t,12,.00022,(j,q,a)=>spark(z,Math.cos(j*2.4)*(.35+.28*rd(j,3)),-.15-q*.9,.05,j%2?'#fffbe0':'#ffe08a',a))
  }
 ];
 let looping=false;
 function draw(cv,t){
  const z=cv.getContext('2d'),w=cv.width,h=cv.height;if(!z)return;
  z.setTransform(1,0,0,1,0,0);z.clearRect(0,0,w,h);
  // Art is contained in a square anchored to the floor of its box.
  const s=cv.unit*.92;z.setTransform(s,0,0,s,w/2,h-cv.foot);z.globalAlpha=1;paint[cv.element](z,t)
 }
 function tick(now){
  const all=document.querySelectorAll('canvas.regalia');
  if(!all.length||motionLow){looping=false;return}
  if(!document.hidden)for(const cv of all)if(now-(cv.last||0)>31){cv.last=now;draw(cv,now)}
  requestAnimationFrame(tick)
 }
 function wear(el,id){
  if(typeof document==='undefined'||!el?.querySelector)return;
  const track=el.querySelector('.bodyTrack');if(!track?.prepend)return;
  const old=track.querySelector(':scope>.regalia');
  if(old?.dataset.id===String(id))return;
  old?.remove();const t=affinity[id];
  if(!final(id)||!paint[t]||!track.clientWidth)return;
  const w=track.clientWidth,h=track.clientHeight,d=Math.min(1.5,devicePixelRatio||1),unit=Math.min(w,h),cw=unit*1.7,ch=unit*1.5,cv=document.createElement('canvas');
  cv.className='regalia';cv.dataset.id=id;cv.setAttribute('aria-hidden','true');cv.width=cw*d;cv.height=ch*d;cv.unit=unit*d;cv.foot=ch*d*.07;cv.element=t;
  cv.style.cssText='width:'+cw+'px;height:'+ch+'px;left:'+(w-cw)/2+'px;bottom:'+(h*.04-ch*.07)+'px';
  track.prepend(cv);draw(cv,900);
  if(!motionLow&&!looping){looping=true;requestAnimationFrame(tick)}
 }
 const size=heft.size;
 heft.size=(own,foe)=>{size(own,foe);try{wear($('friend'),own);wear($('enemy'),foe)}catch(err){console.warn('Wildfront regalia skipped',err)}};
 return {final,wear,paint}
})();

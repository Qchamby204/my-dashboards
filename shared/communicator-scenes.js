/* A small moving scene for each topic category, drawn on the shared loop in
   communicator-space.js so it stops off screen, in a hidden tab and under reduced
   motion. Decorative: the category name is always written beside it. */
(()=>{
 'use strict';
 const root=document.documentElement;
 if(root.dataset.atlasApp!=='communication-trainer'||window.CommunicatorScenes)return;
 const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,GROUND=86;
 const LIGHT={ink:'#17335c',blue:'#2f74d6',sky:'#8fc1f0',violet:'#7350d6',coral:'#e0566f',gold:'#f0a02c',sun:'#ffd067',green:'#3f9a72',stone:'#c9d8e8',paper:'#ffffff',land:'#b9d3d3'};
 const DEEP={ink:'#dbe8fb',blue:'#7db4f7',sky:'#4f86c6',violet:'#c3a6ff',coral:'#ff93ad',gold:'#ffcf8f',sun:'#ffdf9e',green:'#86d9b2',stone:'#4c6c97',paper:'#17355f',land:'#2b527c'};
 /* A pen in a box 100 tall and centred on 0, so a scene reads the same in any width. */
 function pen(c){
  const path=(pts,close)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();};
  return {c,
   box(x,y,w,h,col,r=0){if(h<=0||w<=0)return;c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();},
   ball(x,y,r,col){if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();},
   egg(x,y,rx,ry,col,turn=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),turn,0,TAU);c.fill();},
   ring(x,y,r,col,w=2,a=0,b=TAU){if(r<=0)return;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(x,y,r,a,b);c.stroke();},
   shape(pts,col){c.fillStyle=col;path(pts,true);c.fill();},
   line(pts,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';path(pts);c.stroke();},
   fade(a,fn){const was=c.globalAlpha;c.globalAlpha=was*Math.max(0,Math.min(1,a));fn();c.globalAlpha=was;},
   at(x,y,turn,fn,size=1){c.save();c.translate(x,y);c.rotate(turn);c.scale(size,size);fn();c.restore();},
   words(text,x,y,size,col){c.fillStyle=col;c.font='600 '+size+'px "Hanken Grotesk",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);}
  };
 }
 const bubble=(d,x,y,w,h,col,left)=>{d.box(x,y,w,h,col,h*.36);d.shape(left?[[x+8,y+h-3],[x+18,y+h-3],[x+6,y+h+9]]:[[x+w-8,y+h-3],[x+w-18,y+h-3],[x+w-6,y+h+9]],col);};
 const dots=(d,x,y,t,col)=>{for(let i=0;i<3;i++)d.ball(x+(i-1)*9,y-Math.max(0,sin(t*4-i*.8))*4,2.6,col);};
 const person=(d,x,s,col,t,face='#f0bd94')=>{const y=GROUND-Math.abs(sin(t))*2*s;d.box(x-7*s,y-26*s,14*s,26*s,col,7*s);d.ball(x,y-33*s,6.4*s,face);};
 const flag=(d,x,y,t,w,h,cols)=>{const part=w/cols.length;cols.forEach((col,i)=>{const e=u=>sin(t*3-u*.16)*2.4*(u/w);const a=i*part,b=a+part+.4;d.shape([[x+a,y+e(a)],[x+b,y+e(b)],[x+b,y+h+e(b)],[x+a,y+h+e(a)]],col);});};
 const tree=(d,x,s,t,col)=>{d.box(x-2*s,GROUND-14*s,4*s,14*s,'#8a6a4c');d.ball(x+sin(t)*1.2,GROUND-22*s,11*s,col);};
 const cloud=(d,x,y,s,col)=>{d.ball(x,y,7*s,col);d.ball(x+9*s,y-4*s,9*s,col);d.ball(x+20*s,y,7*s,col);d.box(x-1*s,y,22*s,7*s,col,3*s);};
 const cup=(d,x,y,col,t,p)=>{d.box(x-11,y-16,22,18,col,5);d.ring(x+12,y-8,5,col,2.6,-1.3,1.3);for(const i of [-4,4]){d.fade(.5+.3*sin(t*2+i),()=>d.line([0,1,2,3,4].map(n=>[x+i+sin(t*2+n+i)*2.2,y-21-n*4]),p.ink,1.6));}};

 /* Each scene gets the pen, seconds, colours and the visible half width. */
 const SCENES={
  // The Esplanade Riel, the museum and downtown Winnipeg over the river.
  municipal(d,t,p,W){
   for(const [x,w,h] of [[-112,17,38],[-92,14,54],[-75,20,44],[-52,13,62],[-36,16,36]]){d.box(x,GROUND-h,w,h,p.sky,2);for(let r=0;r<h/9-1;r++)for(let k=0;k<2;k++)d.fade(sin(t*.9+x+r*3+k*5)>-.2?.95:.25,()=>d.box(x+3+k*(w-9),GROUND-h+5+r*9,3,4,p.sun));}
   d.shape([[-6,GROUND],[2,GROUND-34],[16,GROUND-46],[30,GROUND-30],[36,GROUND]],p.blue);d.shape([[13,GROUND-44],[18,GROUND-68],[21,GROUND-42]],p.sky);
   d.line([[52,GROUND-8],[126,GROUND-8]],p.ink,3);d.line([[86,GROUND],[90,GROUND-66]],p.ink,3.4);for(let i=0;i<7;i++){d.line([[90,GROUND-62+i*3],[56+i*4.4,GROUND-8]],p.ink,.8);d.line([[90,GROUND-62+i*3],[123-i*4.4,GROUND-8]],p.ink,.8);}
   d.box(-W,GROUND,W*2,14,p.blue);for(let i=0;i<9;i++)d.fade(.5,()=>{const x=((i*37+t*9)%(W*2+30))-W-15;d.line([[x,GROUND+4+i%3*3],[x+13,GROUND+4+i%3*3]],p.paper,1.2);});
   const x=(t*20)%(W*2+50)-W-25;d.box(x,GROUND-19+(x>50&&x<126?0:8),25,11,p.coral,3);for(let i=0;i<3;i++)d.box(x+3+i*7,GROUND-17+(x>50&&x<126?0:8),5,4,p.paper,1);
  },
  // The Manitoba Legislature behind a field of wheat.
  provincial(d,t,p,W){
   d.box(-66,GROUND-30,132,30,p.stone,2);for(let i=0;i<13;i++)if(i<5||i>7)d.box(-60+i*9.6,GROUND-24,4,24,p.paper,1);d.shape([[-24,GROUND-30],[0,GROUND-42],[24,GROUND-30]],p.paper);d.box(-18,GROUND-52,36,16,p.stone,2);d.egg(0,GROUND-52,15,15,p.green);d.box(-16,GROUND-52,32,16,p.stone);d.box(-2,GROUND-74,4,10,p.gold);d.ball(0,GROUND-77+sin(t*2)*.4,3,p.sun);
   d.fade(.25+.2*sin(t*2),()=>d.ball(0,GROUND-77,9,p.sun));
   for(let i=0;i<W*2/7;i++){const x=-W+i*7+3,s=sin(t*1.6+x*.05)*5,h=16+i*7%9;d.line([[x,GROUND+14],[x+s*.4,GROUND+4],[x+s,GROUND+12-h]],p.gold,1.5);d.egg(x+s,GROUND+10-h,2,5,p.gold,s*.06);}
  },
  // The Peace Tower, the flag and falling maple leaves.
  federal(d,t,p,W){
   d.box(-74,GROUND-24,148,24,p.stone,2);d.shape([[-78,GROUND-24],[-66,GROUND-36],[66,GROUND-36],[78,GROUND-24]],p.green);for(let i=0;i<14;i++)if(i<6||i>7)d.box(-68+i*10,GROUND-18,5,10,p.paper,2);
   d.box(-11,GROUND-62,22,62,p.stone,1);d.shape([[-13,GROUND-62],[0,GROUND-80],[13,GROUND-62]],p.green);d.ball(0,GROUND-52,7,p.paper);d.line([[0,GROUND-52],[4.6*cos(t*.6-1.6),GROUND-52+4.6*sin(t*.6-1.6)]],p.ink,1.3);d.line([[0,GROUND-52],[3*cos(t*.05),GROUND-52+3*sin(t*.05)]],p.ink,1.5);
   d.line([[0,GROUND-80],[0,GROUND-95]],p.ink,1.2);flag(d,0,GROUND-95,t,19,9,['#d8333f','#ffffff','#d8333f']);
   for(let i=0;i<9;i++){const y=(t*11+i*23)%108-6,x=-W+((i*61+13)%(W*2))+sin(t+i)*9;d.at(x,y,t*.9+i,()=>{const q=[];for(let k=0;k<10;k++){const r=k%2?2.1:5,a=k*TAU/10-1.57;q.push([r*cos(a),r*sin(a)]);}d.shape(q,i%2?p.coral:p.gold);d.line([[0,2],[0,7]],i%2?p.coral:p.gold,1);});}
   d.box(-W,GROUND,W*2,14,p.land);
  },
  // A plane goes round a turning world.
  world(d,t,p){
   const c=d.c,R=36,y=50,a=t*.8;const plane=()=>{const x=62*cos(a),q=y+sin(a)*17-cos(a)*8;d.at(x,q,Math.atan2(cos(a)*17+sin(a)*8,-62*sin(a)),()=>{d.egg(0,0,9,2.4,p.coral);d.shape([[1,0],[-5,-8],[-2,0],[-5,8]],p.coral);d.shape([[-7,0],[-10,-4],[-8,0]],p.coral);});};
   const trail=back=>{for(let i=1;i<26;i++){const b=a-i*.05;if(sin(b)<0===back)d.ball(62*cos(b),y+sin(b)*17-cos(b)*8,1.1,p.gold);}};
   trail(true);if(sin(a)<0)plane();d.ball(0,y,R,p.blue);c.save();c.beginPath();c.arc(0,y,R,0,TAU);c.clip();
   for(let i=0;i<8;i++){const b=(i*.785+t*.35)%TAU;if(cos(b)<-.1)continue;d.fade(.95,()=>d.egg(R*sin(b),y+(i*29%50)-25,Math.max(1,(9+i%3*4)*cos(b)),6+i%4*3,p.green,.3*sin(i)));}
   d.fade(.35,()=>{for(let i=0;i<5;i++){const e=Math.abs(cos(i*TAU/10+t*.35))*R;c.strokeStyle=p.paper;c.lineWidth=.9;c.beginPath();c.ellipse(0,y,e,R,0,0,TAU);c.stroke();}for(const q of [-18,0,18])d.line([[-R,y+q],[R,y+q]],p.paper,.9);});c.restore();
   trail(false);if(sin(a)>=0)plane();
  },
  // Floodlights, a crowd and a long pass.
  sports(d,t,p,W){
   for(const s of [-1,1]){d.line([[s*92,GROUND],[s*88,22]],p.ink,2.6);d.box(s*88-13,12,26,12,p.ink,3);for(let i=0;i<6;i++)d.ball(s*88-8+i%3*8,15.5+(i>2?5:0),2,p.sun);d.fade(.12+.04*sin(t*5+s),()=>d.shape([[s*88-10,20],[s*88+10,20],[-s*12+42,GROUND],[-s*12-42,GROUND]],p.sun));}
   for(let r=0;r<3;r++)for(let i=0;i<19-r;i++){const x=-76+r*4+i*8.1,wave=Math.max(0,sin(t*2.4-x*.045));d.ball(x,GROUND-26-r*8-wave*4.5,2.9,[p.blue,p.coral,p.gold,p.violet,p.paper][(i*3+r*2)%5]);}
   d.box(-84,GROUND-22,168,6,p.stone,2);d.box(-W,GROUND-16,W*2,30,p.green);for(let x=-90;x<=90;x+=22.5)d.fade(.6,()=>d.line([[x*.82,GROUND-15],[x,GROUND+14]],p.paper,1.2));
   const u=t*.42%1,x=-72+144*u,y=GROUND-8-sin(u*Math.PI)*58;d.at(x,y,-.5+u*1.1+sin(t*14)*.12,()=>{d.egg(0,0,8,4.8,'#a5562c');d.line([[-3,0],[3,0]],'#ffffff',1.2);});for(let i=1;i<7;i++){const q=u-i*.022;if(q>0)d.fade(.5-i*.07,()=>d.ball(-72+144*q,GROUND-8-sin(q*Math.PI)*58,1.6,p.paper));}
  },
  // A film plays while the reels turn.
  popculture(d,t,p){
   d.box(-6,14,98,58,p.ink,5);d.box(-1,19,88,48,p.sky,3);d.fade(.25+.08*sin(t*17),()=>d.shape([[-60,42],[-1,19],[-1,67]],p.sun));
   const x=43+sin(t*.7)*17;d.ball(68,31,6,p.sun);d.shape([[-1,67],[20,46],[42,60],[60,44],[87,67]],p.violet);d.ball(x,54+sin(t*4),4.6,'#f0bd94');d.box(x-5,59+sin(t*4),10,8,p.coral,3);
   d.box(-96,34,40,27,p.ink,5);d.shape([[-56,41],[-47,37],[-47,57],[-56,53]],p.ink);d.line([[-84,61],[-92,GROUND]],p.ink,2.6);d.line([[-68,61],[-60,GROUND]],p.ink,2.6);
   for(const q of [-87,-65])d.at(q,25,t*1.9,()=>{d.ball(0,0,11,p.blue);for(let i=0;i<5;i++)d.ball(6.4*cos(i*TAU/5),6.4*sin(i*TAU/5),2.3,p.paper);});
   for(let i=0;i<3;i++){const u=(t*.28+i/3)%1;d.fade(1-u,()=>{const q=100+sin(u*7+i)*5,y=70-u*52;d.egg(q,y,3.4,2.6,p.coral,-.3);d.line([[q+3,y],[q+3,y-11],[q+8,y-8]],p.coral,1.5);});}
  },
  // A chip sends signals to a growing chart.
  biztech(d,t,p){
   d.box(-88,28,44,44,p.ink,7);d.box(-79,37,26,26,p.blue,4);d.fade(.45+.35*sin(t*3),()=>d.box(-73,43,14,14,p.sun,3));for(let i=0;i<4;i++){const q=34+i*10.6;d.line([[-96,q],[-88,q]],p.ink,2.4);d.line([[-82.5+i*11,20],[-82.5+i*11,28]],p.ink,2.4);d.line([[-82.5+i*11,72],[-82.5+i*11,80]],p.ink,2.4);const end=GROUND-(20+i*13)*.6;d.line([[-44,q],[-22,q],[-10,end],[8+i*24,end]],p.sky,1.6);const u=(t*.6+i*.27)%1,x=u<.4?-44+22*u/.4:u<.6?-22+12*(u-.4)/.2:-10+(18+i*24)*(u-.6)/.4,y=u<.4?q:u<.6?q+(end-q)*(u-.4)/.2:end;d.ball(x,y,2.6,p.gold);}
   for(let i=0;i<4;i++){const h=20+i*13+sin(t*1.5+i)*4;d.box(8+i*24,GROUND-h,17,h,[p.blue,p.violet,p.coral,p.gold][i],4);}
   d.line([[12,48],[37,38],[60,28],[91,12+sin(t*1.5)*2]],p.ink,2.2);d.shape([[91,12+sin(t*1.5)*2],[82,12],[88,20]],p.ink);d.line([[0,GROUND],[108,GROUND]],p.ink,2);
  },
  // An old tree moves through the seasons.
  evergreen(d,t,p,W){
   d.ball(66+cos(t*.2)*8,26,11,p.sun);d.egg(0,GROUND+12,W*1.2,20,p.land);const s=sin(t*.9)*2;d.shape([[-6,GROUND],[-3,GROUND-34],[3,GROUND-34],[7,GROUND]],'#8a6a4c');for(const q of [-1,1])d.line([[0,GROUND-26],[q*15+s*.5,GROUND-44]],'#8a6a4c',3);
   const cols=[p.green,p.green,p.gold,p.coral],k=t*.25%4,a=Math.floor(k);[[0,-56,20],[-19,-46,15],[20,-47,15],[-10,-65,14],[12,-66,14]].forEach(([x,y,r],i)=>{d.ball(x+s*(1-y/60),GROUND+y,r,cols[a]);d.fade((k-a-.6)/.4,()=>d.ball(x+s*(1-y/60),GROUND+y,r,cols[(a+1)%4]));});
   for(let i=0;i<7;i++){const u=(t*.16+i*.143)%1;d.fade(sin(u*Math.PI),()=>d.egg(-26+i*9+sin(t*1.3+i)*9+u*20,GROUND-46+u*46,3,1.7,cols[(a+(i%2))%4],t+i));}
   person(d,-62,.62,p.blue,0);person(d,-46,.5,p.coral,0);
  },
  // Scattered points settle into a line.
  dimensional(d,t,p){
   d.line([[-92,16],[-92,GROUND],[96,GROUND]],p.ink,2.2);const u=(sin(t*.7-1.3)+1)/2,k=u*u*(3-2*u);for(let i=0;i<46;i++){const x=-84+i*3.8,on=GROUND-8-(i/46)*56,off=22+((i*7919)%61),y=off+(on-off)*(k*.88);d.ball(x+sin(t+i)*.8,y,2.5,[p.blue,p.violet,p.coral,p.gold][Math.min(3,Math.floor(i/11.5))]);}
   d.fade(k,()=>d.line([[-84,GROUND-8],[90,GROUND-64]],p.ink,2.4));
  },
  // Savings grow leaf by leaf.
  wealthplan(d,t,p,W){
   d.box(-W,GROUND,W*2,14,p.land);for(let i=0;i<5;i++){const x=-80+i*38,n=i+1,sway=sin(t*1.4+i)*2;for(let j=0;j<n;j++){d.box(x-12,GROUND-6-j*6.4,24,5.4,j%2?p.gold:p.sun,2.6);}
    const top=GROUND-n*6.4,h=11+i*4.6,grown=Math.min(1,Math.max(.25,(t*.5%7)-i*.6));d.line([[x,top],[x+sway*.5,top-h*grown]],p.green,2.2);for(let j=0;j<=i;j++){const q=(j+1)/(i+1.4);if(q>grown)continue;const side=j%2?1:-1;d.egg(x+sway*.5*q+side*5.4,top-h*q-1,5.4,2.7,p.green,side*-.5);}}
   const u=t*.45%1;d.fade(u<.9?1:0,()=>d.egg(72,-4+u*46,Math.max(1,6*Math.abs(cos(t*5))),6,p.gold));
  },
  // Someone pushes back, someone asks and listens.
  objections(d,t,p){
   const k=t*.4%2;person(d,-78,1.05,p.coral,0);person(d,78,1.05,p.blue,0);
   d.at(-28,30,0,()=>{bubble(d,-32,-18,54,34,p.coral,true);if(k<1)d.words('!',-5,0,23,'#ffffff');else d.fade(.7,()=>d.words('!',-5,0,23,'#ffffff'));},k<1?1+.05*sin(k*Math.PI):.88);
   d.at(28,47,0,()=>{bubble(d,-24,-18,54,34,p.blue,false);if(k>=1)d.words('?',3,0,23,'#ffffff');else dots(d,3,1,t,'#ffffff');},k>=1?1+.05*sin((k-1)*Math.PI):.88);
   d.line([[-104,GROUND],[104,GROUND]],p.ink,1.8);
  },
  // A strand of DNA turns above a steady pulse.
  sciencehealth(d,t,p,W){
   for(let i=0;i<27;i++){const x=-100+i*7.7,a=i*.44+t*1.2,y=34;const u=y+sin(a)*17,v=y-sin(a)*17;if(i%2===0)d.fade(.5,()=>d.line([[x,u],[x,v]],p.ink,1.3));const first=cos(a)>0;(first?[[v,p.coral,2.5],[u,p.blue,3.6]]:[[u,p.blue,2.5],[v,p.coral,3.6]]).forEach(([q,col,r])=>d.ball(x,q,r,col));}
   const pts=[],head=(t*62)%(W*2);for(let x=-W;x<W;x+=2){const m=((x+W)%64);pts.push([x,76-(m>22&&m<27?(m-22)*4.4:m>=27&&m<33?22-(m-27)*6:m>=33&&m<37?-14+(m-33)*3.5:0)]);}
   d.fade(.28,()=>d.line(pts,p.green,2));const lit=pts.filter(([x])=>x+W<=head&&x+W>head-70);if(lit.length>1)d.line(lit,p.green,2.6);if(lit.length)d.ball(...lit.at(-1),3.4,p.gold);
  },
  // Wind turbines at work beneath the sun.
  climateenergy(d,t,p,W){
   d.fade(.25,()=>d.ball(-70,28,19+sin(t)*1.5,p.sun));d.ball(-70,28,12,p.sun);cloud(d,(t*5)%(W*2+60)-W-40,22,.9,p.stone);
   d.egg(-50,GROUND+22,95,34,p.land);d.egg(66,GROUND+25,100,34,p.green);for(const [x,h,s] of [[-22,42,.8],[24,58,1.1],[72,48,.9]]){const y=GROUND-h;d.shape([[x-1.2*s,y],[x+1.2*s,y],[x+2.8*s,GROUND-2],[x-2.8*s,GROUND-2]],p.ink);for(let i=0;i<3;i++)d.at(x,y,t*1.5+x+i*TAU/3,()=>d.shape([[0,-1.5*s],[24*s,-.4],[7*s,2.7*s],[0,1.5*s]],p.ink));d.ball(x,y,2.6*s,p.gold);}
   for(let i=0;i<3;i++){const x=-96+i*17;d.at(x,GROUND-4,-.35,()=>{d.box(-7,-4,14,8,p.blue,1);d.line([[0,-4],[0,4]],p.paper,.8);});}
  },
  // A book opens and ideas rise from its pages.
  education(d,t,p){
   d.shape([[0,GROUND-6],[-54,GROUND-16],[-54,GROUND-48],[0,GROUND-38]],p.blue);d.shape([[0,GROUND-6],[54,GROUND-16],[54,GROUND-48],[0,GROUND-38]],p.blue);d.shape([[0,GROUND-10],[-49,GROUND-20],[-49,GROUND-52],[0,GROUND-41]],p.paper);d.shape([[0,GROUND-10],[49,GROUND-20],[49,GROUND-52],[0,GROUND-41]],p.paper);
   for(let i=0;i<4;i++)for(const s of [-1,1])d.fade(.35,()=>d.line([[s*7,GROUND-34+i*6],[s*42,GROUND-42+i*6]],p.ink,1.3));
   const u=t*.4%1,x=49*cos(u*Math.PI),lift=sin(u*Math.PI)*17;d.fade(.95,()=>d.shape([[0,GROUND-10],[x,GROUND-20-lift*.7],[x,GROUND-52-lift],[0,GROUND-41]],p.stone));
   for(let i=0;i<7;i++){const q=(t*.22+i/7)%1,a=sin(i*2.4+t*.5)*(20+q*42);d.fade(sin(q*Math.PI),()=>{const y=GROUND-46-q*42;i%3?d.ball(a,y,2.9,[p.gold,p.coral,p.violet][i%3]):d.at(a,y,t+i,()=>{const s=[];for(let k=0;k<10;k++){const r=k%2?2:5,b=k*TAU/10;s.push([r*cos(b),r*sin(b)]);}d.shape(s,p.gold);});});}
  },
  // Neighbours' homes light up and connect.
  community(d,t,p,W){
   d.box(-W,GROUND,W*2,14,p.land);const n=5,xs=[-86,-43,0,43,86];for(let i=0;i<n-1;i++){const u=(t*.55-i*.35)%2.2,mid=(xs[i]+xs[i+1])/2;d.c.setLineDash([2,4]);d.c.strokeStyle=p.gold;d.c.lineWidth=1.8;d.c.beginPath();d.c.moveTo(xs[i],GROUND-41);d.c.quadraticCurveTo(mid,GROUND-72,xs[i+1],GROUND-41);d.c.stroke();d.c.setLineDash([]);if(u>0&&u<1){const a=1-u;d.ball(a*a*xs[i]+2*a*u*mid+u*u*xs[i+1],a*a*(GROUND-41)+2*a*u*(GROUND-72)+u*u*(GROUND-41),3.4,p.gold);}}
   xs.forEach((x,i)=>{const col=[p.blue,p.coral,p.violet,p.green,p.gold][i];d.box(x-13,GROUND-26,26,26,col,2);d.shape([[x-17,GROUND-25],[x,GROUND-41],[x+17,GROUND-25]],p.ink);d.box(x+2,GROUND-14,7,14,p.paper,1);const on=sin(t*.9-i*.8)>-.3;d.box(x-9,GROUND-20,8,8,on?p.sun:p.stone,1);if(on)d.fade(.25,()=>d.ball(x-5,GROUND-16,9,p.sun));});
   for(const i of [-65,-21.5,21.5,65])tree(d,i,.62,t+i,p.green);
  },
  // A team follows a light up the hill.
  leadership(d,t,p,W){
   d.shape([[-W,GROUND+14],[-W,GROUND],[-96,GROUND],[-34,54],[-8,60],[52,20],[96,GROUND],[W,GROUND],[W,GROUND+14]],p.land);d.shape([[52,20],[39,28.6],[47,31],[54,27],[60,31.5],[57.8,28.6]],'#f4f8ff');
   const way=u=>u<.5?[-96+62*u/.5,GROUND+(54-GROUND)*u/.5]:u<.65?[-34+26*(u-.5)/.15,54+6*(u-.5)/.15]:[-8+60*(u-.65)/.35,60-40*(u-.65)/.35];d.line([[52,20],[52,1]],p.ink,1.8);flag(d,52,1,t,18,10,[p.coral,p.coral]);
   for(let i=0;i<5;i++){const u=(t*.07+(4-i)*.085)%1.12;if(u>1)continue;const [x,y]=way(u),hop=Math.abs(sin(t*4+i))*1.6;d.box(x-3,y-11-hop,6,11,[p.blue,p.violet,p.green,p.coral,p.gold][i],3);d.ball(x,y-14-hop,3,'#f0bd94');if(i===0){d.fade(.35,()=>d.ball(x+5,y-19-hop,7,p.sun));d.ball(x+5,y-19-hop,2.6,p.sun);}}
  },
  // A family walk, hand in hand.
  relationships(d,t,p,W){
   d.ball(76,26,11,p.sun);for(let i=0;i<7;i++){const x=((i*44-t*11)%(W*2+60)+W*2+60)%(W*2+60)-W-30;tree(d,x,.8+i%3*.16,t+i,i%2?p.green:p.sky);}d.box(-W,GROUND,W*2,14,p.land);
   const walk=t*4;person(d,-24,1.12,p.blue,walk);person(d,24,1.04,p.coral,walk+.6);person(d,1,.62,p.gold,walk+1.2);d.line([[-18,GROUND-20],[-3,GROUND-13]],p.ink,2);d.line([[18,GROUND-19],[5,GROUND-13]],p.ink,2);
   for(let i=0;i<3;i++){const u=(t*.32+i/3)%1,x=sin(u*5+i*2)*9,y=GROUND-46-u*36,s=2.6+u*2;d.fade(sin(u*Math.PI),()=>{d.ball(x-s*.5,y,s*.62,p.coral);d.ball(x+s*.5,y,s*.62,p.coral);d.shape([[x-s*1.08,y+s*.22],[x+s*1.08,y+s*.22],[x,y+s*1.5]],p.coral);});}
  },
  // Scales find their balance before the columns.
  society(d,t,p){
   d.shape([[-92,34],[-52,15],[-12,34]],p.stone);d.box(-90,35,76,5,p.stone,1);for(let i=0;i<5;i++)d.box(-85+i*15.2,41,7,GROUND-46,p.stone,2);d.box(-92,GROUND-5,80,5,p.stone,1);d.line([[-104,GROUND],[104,GROUND]],p.ink,1.8);
   const a=sin(t*1.1)*.2,x=54;d.line([[x,24],[x,GROUND-3]],p.ink,3.2);d.box(x-15,GROUND-5,30,5,p.ink,2);d.ball(x,23,4,p.gold);d.line([[x-32*cos(a),25-32*sin(a)],[x+32*cos(a),25+32*sin(a)]],p.ink,2.6);
   for(const s of [-1,1]){const q=x+s*32*cos(a),y=25+s*32*sin(a);d.line([[q-10,y+24],[q,y],[q+10,y+24]],p.ink,1);d.c.fillStyle=p.gold;d.c.beginPath();d.c.arc(q,y+24,12,0,Math.PI);d.c.fill();d.ball(q,y+20,4.4,s<0?p.blue:p.coral);}
  },
  // Two coffees and an easy back and forth.
  everyday(d,t,p){
   d.box(-88,GROUND-6,176,6,p.ink,3);cup(d,-34,GROUND-8,p.coral,t,p);cup(d,34,GROUND-8,p.blue,t+2,p);const k=t*.5%2;d.at(-64,28,0,()=>{bubble(d,-24,-15,48,28,p.sun,true);k<1?dots(d,0,-1,t,'#17335c'):d.ring(0,-4,8,'#17335c',2.4,.4,Math.PI-.4);},k<1?1.06:.92);d.at(64,28,0,()=>{bubble(d,-24,-15,48,28,p.violet,false);k>=1?dots(d,0,-1,t,p.paper):d.ring(0,-4,8,p.paper,2.4,.4,Math.PI-.4);},k>=1?1.06:.92);
  },
  // A microphone in the spotlight, and a voice that carries.
  speaking(d,t,p,W){
   d.fade(.28,()=>d.shape([[-10,0],[10,0],[44,GROUND],[-44,GROUND]],p.sun));d.egg(0,GROUND,46,6,p.sun);d.line([[0,56],[0,GROUND]],p.ink,3);d.line([[-13,GROUND],[13,GROUND]],p.ink,3.4);d.box(-9,20,18,31,p.ink,9);d.box(-9,20,18,20,p.blue,9);for(let i=0;i<3;i++)d.fade(.6,()=>d.line([[-6,26+i*5],[6,26+i*5]],p.paper,1.1));d.ring(0,42,14,p.ink,2.4,.1,Math.PI-.1);
   for(let i=0;i<Math.floor((W-24)/7);i++)for(const s of [-1,1]){const h=(5+24*Math.abs(sin(t*3-i*.55)*cos(t*1.1+i*.3)))*Math.max(.12,1-i/15);d.fade(1-i/19,()=>d.line([[s*(25+i*7),36-h/2],[s*(25+i*7),36+h/2]],[p.blue,p.violet,p.coral,p.gold][Math.min(3,Math.floor(i/3))],3));}
  },
  // Coins drop into the jar.
  money(d,t,p){
   const u=t*.7%1,n=9+Math.floor(t*.7)%7;d.fade(.35,()=>d.box(-29,26,58,GROUND-26,p.sky,12));for(let i=0;i<n;i++){const x=-18+(i%4)*12+(Math.floor(i/4)%2)*4,y=GROUND-6-Math.floor(i/4)*8;d.egg(x,y,7,3.6,i%2?p.gold:p.sun);}d.egg(0,-6+u*u*(GROUND-Math.floor(n/4)*8-4),Math.max(1.2,7*Math.abs(cos(t*6))),7,p.gold);
   d.c.strokeStyle=p.ink;d.c.lineWidth=2.4;d.c.beginPath();d.c.roundRect(-29,26,58,GROUND-26,12);d.c.stroke();d.box(-32,21,22,7,p.ink,2);d.box(10,21,22,7,p.ink,2);
   for(const s of [-1,1]){person(d,s*76,.95,s<0?p.coral:p.blue,t*2+s);}d.line([[-104,GROUND],[104,GROUND]],p.ink,1.8);
  },
  // A shop opens for the day.
  owners(d,t,p){
   d.box(-52,30,104,GROUND-30,p.paper,3);d.c.strokeStyle=p.ink;d.c.lineWidth=2;d.c.strokeRect(-52,30,104,GROUND-30);d.box(-44,52,46,24,p.sky,2);d.fade(.6+.2*sin(t*2),()=>d.box(-44,52,46,24,p.sun,2));for(let i=0;i<4;i++)d.box(-40+i*11,64-i%2*4,7,12+i%2*4,[p.coral,p.violet,p.blue,p.green][i],2);
   const open=Math.max(0,sin(t*.8));d.box(14,50,26,GROUND-50,p.sun);d.shape([[14,50],[40-open*13,50+open*3],[40-open*13,GROUND-open*1],[14,GROUND]],p.blue);for(let i=0;i<9;i++){const x=-58+i*12.9,col=i%2?'#ffffff':p.coral;d.box(x,28,12.9,13,col);d.egg(x+6.45,41+sin(t*2+i*.6)*.7,6.45,4,col);}
   d.at(-21,21,sin(t*2)*.05,()=>{d.box(-19,-9,38,14,p.ink,3);d.words('OPEN',0,-1.6,9.5,p.paper);});const u=t*.16%1,x=110-u*84;d.fade(u<.9?1:(1-u)*10,()=>person(d,x,.82,p.violet,t*5));person(d,-80,.82,p.gold,t*.5);d.line([[-106,GROUND],[106,GROUND]],p.ink,1.8);
  },
  // A shelf of books and one bright idea.
  ideas(d,t,p){
   d.box(-98,GROUND-4,196,5,p.ink,2);const cols=[p.blue,p.coral,p.gold,p.violet,p.green,p.sky];let x=-92;for(let i=0;i<10;i++){const w=9+i*5%5,h=30+i*13%17,out=Math.max(0,sin(t*.9-i*.6)-.6)*17;d.box(x,GROUND-4-h-out,w,h,cols[i%6],2);d.fade(.7,()=>d.box(x+2,GROUND+3-h-out,w-4,2.2,p.paper));x+=w+1.6;}
   const y=38+sin(t*1.4)*2,g=.5+.5*sin(t*2);d.fade(.2+.16*g,()=>d.ball(62,y,28,p.sun));d.ball(62,y,14.5,p.sun);d.box(56,y+12,12,10,p.ink,3);d.line([[57,y+1],[60,y+6],[62,y],[64,y+6],[67,y+1]],p.gold,1.8);for(let i=0;i<9;i++){const a=i*TAU/9+t*.2;d.line([[62+20*cos(a),y+20*sin(a)],[62+(24+g*3)*cos(a),y+(24+g*3)*sin(a)]],p.gold,2.2);}
  },
  // A phone answers a spoken question.
  dailyai(d,t,p){
   d.box(-22,6,44,80,p.ink,9);d.box(-18,12,36,68,p.paper,5);const k=t*.5%3;if(k>.2){d.box(-6,18,20,10,p.blue,4);}if(k>.9)d.box(-14,33,26,10,p.stone,4);if(k>1.4)d.box(-14,46,21,10,p.stone,4);if(k<.9&&k>.3)dots(d,-3,39,t*1.6,p.ink);
   const star=(x,y,s,a)=>d.at(x,y,a,()=>{const q=[];for(let i=0;i<8;i++){const r=i%2?s*.32:s;q.push([r*cos(i*TAU/8),r*sin(i*TAU/8)]);}d.shape(q,p.gold);});star(0,68,6+sin(t*3),t*.4);star(46,24,9+sin(t*2)*2,t*.3);star(60,46,5+sin(t*2.6+1)*1.5,-t*.4);star(-50,20,6+sin(t*2.2+2)*1.6,t*.35);
   for(let i=0;i<4;i++)d.fade(1-((t*.7+i/4)%1),()=>d.ring(-26,52,8+((t*.7+i/4)%1)*36,p.violet,2.2,Math.PI-.55,Math.PI+.55));person(d,-86,1,p.coral,0);
  },
  // Four steps out from one first principle.
  bigideas(d,t,p){
   d.fade(.3,()=>d.ball(0,50,22+sin(t*1.2)*2,p.sun));d.ball(0,50,10,p.sun);[p.blue,p.violet,p.coral,p.gold].forEach((col,i)=>{const r=27+i*21,a=t*(1.15-i*.22)+i*1.9;d.c.strokeStyle=p.sky;d.c.lineWidth=1.2;d.c.beginPath();d.c.ellipse(0,50,r,r*.42,0,0,TAU);d.c.stroke();for(let j=1;j<9;j++)d.fade(.5-j*.055,()=>d.ball(r*cos(a-j*.05),50+r*.42*sin(a-j*.05),2.4,col));d.ball(r*cos(a),50+r*.42*sin(a),4+i*.7+sin(a),col);});
  },
  // Your own topics: a bubble being written.
  custom(d,t,p){
   bubble(d,-52,14,104,52,p.blue,true);const u=t*.3%1;for(let i=0;i<3;i++){const k=Math.max(0,Math.min(1,u*4-i));d.line([[-36,28+i*12],[-36+(i===2?42:70)*k+.1,28+i*12]],'#ffffff',3);}const row=Math.min(2,Math.floor(u*4)),k=Math.min(1,u*4-row);d.at(-36+(row===2?42:70)*k,27+row*12,-.75+sin(t*12)*.05,()=>{d.shape([[0,0],[7,-3.6],[7,3.6]],p.sun);d.box(7,-3.6,24,7.2,p.gold,1);d.box(31,-3.6,5,7.2,p.coral,1);});
  }
 };
 const colours=()=>root.dataset.atlasTheme==='dark'?DEEP:LIGHT;
 /* A steady moment that shows each scene well when nothing may move. */
 const STILL=2.35;
 function scene(cat){
  const draw=SCENES[cat]||SCENES.custom;
  return {draw(c,w,h,t){const s=h/100;c.save();c.beginPath();c.roundRect(0,0,w,h,Math.min(16,h*.2));c.clip();c.translate(w/2,0);c.scale(s,s);const wide=w/2/s;if(wide<112){c.translate(0,100-100*wide/112);c.scale(wide/112,wide/112);}draw(pen(c),t<0?STILL:t+STILL,colours(),Math.max(112,wide));c.restore();}};
 }
 function canvas(cat,name){const n=document.createElement('canvas');n.className='cx-topic-scene '+name;n.setAttribute('aria-hidden','true');n.dataset.scene=cat;window.CommunicatorSpace.mount(n,scene(cat));return n;}
 const categoryOf=name=>Object.keys(DEFAULT_TOPICS).find(k=>DEFAULT_TOPICS[k].name===name)||'custom';
 function place(){
  // The practice you are on, then each category in the topic bank.
  const card=document.querySelector('#main .cg[data-cg-step]');
  if(card&&typeof curDrill!=='undefined'&&curDrill){const cat=bigIdeaOf(curDrill.topic.text)?'bigideas':curDrill.topic.cat;if(!card.querySelector('.cx-topic-scene')&&!card.querySelector('.cg-score'))card.querySelector('.cg-head')?.prepend(canvas(cat,'is-banner'));}
  for(const row of document.querySelectorAll('#main .communication-topic-category:not([data-has-scene])')){row.dataset.hasScene='';row.append(canvas(categoryOf(row.querySelector('h3')?.textContent||''),'is-row'));}
 }
 function init(){
  const main=document.getElementById('main');let queued=false;
  new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;place();});}}).observe(main,{childList:true,subtree:true});place();
 }
 window.CommunicatorScenes=Object.freeze({scene,names:Object.keys(SCENES)});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

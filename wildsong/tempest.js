'use strict';
// The matter that attacks are made of. Fire, water, lightning and the rest
// are painted once into small textures, then layered as light and vapour.
// Everything is a function of the move's own clock: no state between frames,
// no combat rolls, and a lost frame never leaves anything behind.
const tempest=(()=>{
 const {PI:pi,sin,cos,hypot,atan2,floor,abs,max,min}=Math,tau=2*pi;
 const cap=x=>x<0?0:x>1?1:x,ease=x=>1-(1-cap(x))**3,soft=x=>cap(x)**2*(3-2*cap(x));
 const bell=x=>sin(pi*cap(x));
 // deep, body, bright, core
 const inks=[
  ['#2b3f8f','#6f8dff','#c9e2ff','#ffffff'],
  ['#0b5a34','#3fb64a','#c6f25a','#fdffd2'],
  ['#7a1410','#f0400f','#ffa21f','#fff3b0'],
  ['#0a3a9c','#1187f0','#5fdcff','#effdff'],
  ['#0e7f86','#3fd6c4','#b4fff0','#ffffff'],
  ['#6b2bd0','#ff9d0a','#ffe24a','#ffffe6'],
  ['#4a2b26','#a8683c','#e8b066','#fff0cc'],
  ['#2a55c4','#66b4ff','#bdf0ff','#ffffff'],
  ['#1a0838','#6a2bc4','#c878ff','#ffe6ff'],
  ['#b04a1c','#ffb02e','#ffe58a','#ffffff']
 ];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const ramps=inks.map(row=>row.map(rgb));
 const hash=(x,y)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-floor(n)};
 function grain(x,y){
  const i=floor(x),j=floor(y),a=soft(x-i),b=soft(y-j);
  const top=hash(i,j)*(1-a)+hash(i+1,j)*a,low=hash(i,j+1)*(1-a)+hash(i+1,j+1)*a;
  return top*(1-b)+low*b
 }
 const cloud=(x,y)=>.53*grain(x,y)+.27*grain(x*2.1+7,y*2.1)+.14*grain(x*4.3,y*4.3+3)+.06*grain(x*8.7,y*8.7);
 function heat(t,h){
  const row=ramps[t],k=cap(h)*2.999,i=floor(k),f=k-i;
  return [0,1,2].map(c=>row[i][c]*(1-f)+row[i+1][c]*f)
 }

 // Textures. A missing canvas (tests, old browsers) leaves the first drawings in charge.
 const kept=new Map();let broken=false,asked=false;
 function able(){
  if(!asked){
   asked=true;
   try{
    const c=document.createElement('canvas');c.width=c.height=2;
    const z=c.getContext('2d');broken=!(z.createImageData(2,2).data.length===16&&z.drawImage)
   }catch{broken=true}
  }
  return !broken
 }
 function plate(key,w,h,paint){
  if(kept.has(key))return kept.get(key);
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);kept.set(key,c);return c
 }
 function pixels(key,w,h,shade){
  return plate(key,w,h,z=>{
   const im=z.createImageData(w,h),a=im.data;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=shade((x+.5)/w*2-1,(y+.5)/h*2-1),k=4*(y*w+x);
    a[k]=p[0];a[k+1]=p[1];a[k+2]=p[2];a[k+3]=255*cap(p[3])
   }
   z.putImageData(im,0,0)
  })
 }
 const glow=c=>pixels('g'+c,64,64,(x,y)=>{
  const d=cap(1-hypot(x,y)),p=rgb(c);return [...p,d*d*(.35+.65*d)]
 });
 const puff=(c,n)=>pixels('p'+c+n,80,80,(x,y)=>{
  const m=cloud(x*1.9+n*9+20,y*1.9+n*5+20),d=hypot(x,y),p=rgb(c),l=.74+.5*m-.16*y;
  return [min(255,p[0]*l),min(255,p[1]*l),min(255,p[2]*l),soft((1.04-d-(1-m)*.62)*1.45)*.95*cap((1-d)*2.6)]
 });
 // Head to the right, torn into tongues towards the tail.
 const tongue=(t,n)=>pixels('f'+t+n,128,84,(x,y)=>{
  const back=cap((.42-x)/1.42),wide=x>.3?max(0,1-((x-.3)/.68)**1.5)*.6:.6*(1-cap((.3-x)/1.3))**.72;
  const bend=(cloud(x*2.2+n*7+30,n+3)-.5)*1.1*back,m=cloud(x*3.4+n*11+40,y*5.2+n+40);
  const v=wide>0?1-abs(y+bend)/(wide+.001):-1,h=v-(1-m)*(.8+back*.95)+.33;
  return [...heat(t,h*1.16),soft(h*3)]
 });
 // A long thin light, brightest a little before its leading end.
 const streak=c=>pixels('s'+c,128,20,(x,y)=>{
  const u=(x+1)/2,e=cap(u*1.15)**1.5*cap((1-u)*7),k=abs(y)/(.12+.8*e),p=rgb(c),core=cap(1-k*2.4);
  return [p[0]+(255-p[0])*core,p[1]+(255-p[1])*core,p[2]+(255-p[2])*core,cap(1-k)**1.6*e]
 });
 const flare=c=>pixels('x'+c,96,96,(x,y)=>{
  const d=hypot(x,y),arm=cap(1-abs(x))**3*cap(1-abs(y)*22)+cap(1-abs(y))**3*cap(1-abs(x)*22),p=rgb(c);
  const a=cap(arm+cap(1-d*2.3)**2*1.3),w=cap(arm*1.4+cap(1-d*4.5));
  return [p[0]+(255-p[0])*w,p[1]+(255-p[1])*w,p[2]+(255-p[2])*w,a]
 });
 const wave=c=>pixels('w'+c,176,176,(x,y)=>{
  const d=hypot(x,y),a=atan2(y,x),m=cloud(cos(a)*3+9,sin(a)*3+9),edge=.9-m*.07,p=rgb(c);
  const k=d>edge?cap(1-(d-edge)/.045):cap(1-(edge-d)/(.16+.2*m))**2,w=cap(1-abs(d-edge)/.03);
  return [p[0]+(255-p[0])*w*.8,p[1]+(255-p[1])*w*.8,p[2]+(255-p[2])*w*.8,k*(.6+.4*w)]
 });
 // One cut: a crescent with a hard outer lip and streaked inner wash.
 const cut=c=>pixels('c'+c,176,176,(x,y)=>{
  const d=hypot(x,y),a=atan2(y,x),s=cap(1-abs(a)/2.05),p=rgb(c);
  const thick=.36*s**1.2,edge=.93,q=(edge-d)/max(.001,thick);
  if(d>edge+.02||q>1||s<=0)return [...p,0];
  const lip=cap(1-q*5),m=grain(d*34,a*2.2+5),e=cap((edge+.02-d)/.03);
  return [p[0]+(255-p[0])*lip,p[1]+(255-p[1])*lip,p[2]+(255-p[2])*lip,e*cap(s*3)*(lip+(1-q)**1.8*(.35+.65*m))]
 });
 // Solid things are lit from the upper left like the creatures.
 function lit(z,x0,y0,x1,y1,...stops){
  const g=z.createLinearGradient(x0,y0,x1,y1);
  stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g
 }
 function face(z,ink,...p){
  z.beginPath();z.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)z.lineTo(p[i],p[i+1]);z.closePath();z.fillStyle=ink;z.fill()
 }
 const solid=(kind,n=0)=>plate('o'+kind+n,112,112,z=>{
  z.translate(56,56);z.scale(50,50);z.lineJoin='round';z.lineCap='round';
  if(kind==='ice'){
   // Points right. Clear glass: dark core planes, bright rims.
   const w=.2+.06*n;
   face(z,lit(z,-1,-w,1,w,'#2c62cfdd','#7cc4ffee','#e9fcff'),-1,.02,-.62,-w,.42,-w*.8,1,0,.3,w*.9,-.7,w*.8);
   face(z,lit(z,-.6,-w,.5,0,'#a9e4ff','#f7ffff'),-.62,-w,.42,-w*.8,1,0,-.2,-w*.12);
   face(z,lit(z,-1,0,.4,w,'#1d48aecc','#5aa4f0cc'),-1,.02,-.2,-w*.12,.3,w*.9,-.7,w*.8);
   face(z,'#ffffffb8',-.5,-w*.82,.34,-w*.68,.62,-w*.34,-.1,-w*.5);
   z.strokeStyle='#eefcffd8';z.lineWidth=.028;z.beginPath();z.moveTo(-.62,-w);z.lineTo(.42,-w*.8);z.lineTo(1,0);z.lineTo(-.2,-w*.12);z.stroke()
  }else if(kind==='rock'){
   const pts=[];for(let i=0;i<7;i++){const a=i*tau/7+n+(hash(i,n+9)-.5)*.75,s=.6+.38*hash(i,n+3);pts.push([cos(a)*s,sin(a)*s*(.72+.07*n)])}
   const top=[(hash(n,2)-.5)*.7-.14,(hash(n,5)-.5)*.3-.2];
   z.save();z.beginPath();pts.forEach(q=>z.lineTo(...q));z.closePath();z.fillStyle='#2c1a1e';z.lineWidth=.06;z.strokeStyle='#2c1a1e';z.stroke();z.fill();z.clip();
   pts.forEach((q,i)=>{
    const r=pts[(i+1)%7],l=cap(.5-.42*((q[0]+r[0])*.32+(q[1]+r[1])*.62)+(hash(i,n)-.5)*.16);
    const c=heat(6,.16+.66*l).map(floor);face(z,'rgb('+c+')',...top,...q,...r);
    z.strokeStyle='rgb('+c+')';z.lineWidth=.02;z.stroke()
   });
   for(let i=0;i<70;i++){z.fillStyle=i%3?'#1c101430':'#fff0cc38';const s=.02+.05*hash(i,8);z.fillRect(hash(i,n)*2-1,hash(n,i)*2-1,s*1.6,s)}
   z.restore()
  }else if(kind==='spire'){
   // A broken column of rock: split planes, bedding lines, chipped edges.
   const L=[],R=[],m=8;for(let i=0;i<=m;i++){const u=i/m,w=.56*(1-u)**.62+.03;L.push([-w*(.86+.3*hash(i,n)),1-1.96*u]);R.push([w*(.86+.3*hash(n+4,i))+.06*n*u,1-1.96*u+.1*hash(i,n+7)])}
   const mid=i=>[(L[i][0]*.35+R[i][0]*.65)-.16+(hash(i,n+2)-.5)*.16,L[i][1]+.06];
   z.beginPath();L.forEach(q=>z.lineTo(...q));[...R].reverse().forEach(q=>z.lineTo(...q));z.closePath();z.strokeStyle='#24151c';z.lineWidth=.09;z.stroke();z.fillStyle='#4a2b26';z.fill();z.save();z.clip();
   for(let i=0;i<m;i++){
    const tone=(l)=>'rgb('+heat(6,l+(hash(i,n+l*9)-.5)*.13-.16*(1-i/m)).map((c,j)=>floor(c*[.78,.76,.86][j]+6))+')';
    face(z,tone(.68),...L[i],...L[i+1],...mid(i+1),...mid(i));
    face(z,tone(.3),...mid(i),...mid(i+1),...R[i+1],...R[i]);
    if(i%2){z.strokeStyle='#2c1a1e80';z.lineWidth=.03;z.beginPath();z.moveTo(...L[i]);z.lineTo(...mid(i));z.lineTo(...R[i]);z.stroke();z.strokeStyle='#ffe9bd70';z.lineWidth=.018;z.beginPath();z.moveTo(L[i][0],L[i][1]+.035);z.lineTo(mid(i)[0],mid(i)[1]+.035);z.stroke()}
   }
   for(let i=0;i<110;i++){z.fillStyle=i%3?'#1c101438':'#fff0cc40';const k=.015+.04*hash(i,8);z.fillRect(hash(i,n+1)*1.4-.7,hash(n,i)*2-1,k*1.7,k)}
   z.strokeStyle='#ffe2ae90';z.lineWidth=.035;z.beginPath();L.forEach(q=>z.lineTo(q[0]+.03,q[1]));z.stroke();z.restore()
  }else if(kind==='leaf'||kind==='petal'){
   const pink=kind==='petal';
   z.beginPath();z.moveTo(-.95,.1);z.bezierCurveTo(-.5,-.72-.1*n,.35,-.55,.98,-.16);z.bezierCurveTo(.5,.5,-.3,.62,-.95,.1);
   z.fillStyle=pink?lit(z,-.9,.3,.8,-.4,'#e2467e','#ff9cc0','#ffe9ef'):lit(z,-.9,.4,.8,-.5,'#12603a','#4dbb45','#d5f56a');z.fill();
   z.save();z.clip();
   z.fillStyle=pink?'#c02f6c48':'#06402c66';z.beginPath();z.moveTo(-.95,.1);z.quadraticCurveTo(-.1,.02,.98,-.16);z.lineTo(.9,.9);z.lineTo(-1,.9);z.fill();
   z.strokeStyle=pink?'#ffffff70':'#f2ffb090';z.lineWidth=.035;z.beginPath();z.moveTo(-.95,.1);z.quadraticCurveTo(-.1,.02,.98,-.16);z.stroke();
   z.lineWidth=.018;for(let i=0;i<5;i++){const x=-.6+i*.28;z.beginPath();z.moveTo(x,.06-.03*i);z.lineTo(x+.24,-.34);z.moveTo(x,.06-.03*i);z.lineTo(x+.26,.34);z.stroke()}
   z.restore()
  }else if(kind==='drop'){
   // A thrown bead of water, tail to the left.
   z.beginPath();z.moveTo(-1,0);z.bezierCurveTo(-.3,-.1,.1,-.52,.5,-.46);z.bezierCurveTo(1.1,-.34,1.1,.36,.5,.46);z.bezierCurveTo(.1,.52,-.3,.1,-1,0);
   z.fillStyle=lit(z,0,-.5,0,.5,'#d9fbff','#3bbcff','#0b57c8');z.fill();
   z.fillStyle='#ffffffe8';z.beginPath();z.ellipse(.5,-.2,.24,.1,.2,0,tau);z.fill();
   z.fillStyle='#a8f2ff90';z.beginPath();z.ellipse(.55,.25,.26,.1,-.2,0,tau);z.fill()
  }else if(kind==='vine'){
   // One curling briar, foot at the bottom, thorns outside the bend.
   const at=u=>[-.18+.62*sin(u*2.5)*(.35+.65*u)-.5*u*u,1-1.86*u+.42*max(0,u-.72)**2*8],wd=u=>.19*(1-u)**.8+.012;
   
   for(let i=2;i<20;i+=3){const u=i/24,[x,y]=at(u),k=i%2?1:-1,w=wd(u);face(z,i%2?'#d9f27a':'#1f7a3c',x+k*w*.6,y+.09,x+k*(w+.2*(1.1-u)),y-.1,x+k*w*.6,y-.07)}
   z.beginPath();for(let i=0;i<=24;i++){const [x,y]=at(i/24);z.lineTo(x-wd(i/24),y)}for(let i=24;i>=0;i--){const [x,y]=at(i/24);z.lineTo(x+wd(i/24),y)}z.closePath();
   z.fillStyle=lit(z,-.7,0,.5,.1,'#b9e85a','#3f9d42','#0c4a30');z.fill();
   z.beginPath();for(let i=0;i<=22;i++){const [x,y]=at(i/24);z.lineTo(x-wd(i/24)*.45,y)}z.strokeStyle='#eaffa090';z.lineWidth=.03;z.stroke()
  }else if(kind==='jet'){
   // A sheet of thrown water: broad foot, folded lip, bright film. Tip is up.
   const c=[.34,-.3,.12][n];
   z.beginPath();z.moveTo(-.62,1);z.bezierCurveTo(-.34,.45,-.3,-.1,c-.3,-.66);z.bezierCurveTo(c-.24,-1.02,c+.3,-1.04,c+.3,-.7);z.bezierCurveTo(c+.3,-.5,c+.02,-.5,c+.06,-.36);z.bezierCurveTo(.2,.1,.34,.5,.62,1);z.closePath();
   z.fillStyle=lit(z,-.4,-1,.3,1,'#e9fdff','#5fd0ff','#1a86ea','#0a46b0b0');z.fill();
   z.save();z.clip();z.lineCap='round';
   for(let i=0;i<5;i++){z.beginPath();z.moveTo(-.44+i*.24,1);z.quadraticCurveTo(-.2+i*.1,.1,c-.2+i*.11,-.86);z.strokeStyle=i%2?'#ffffffa0':'#0d5cc460';z.lineWidth=i%2?.035:.09;z.stroke()}
   z.restore();
   z.fillStyle='#ffffffe6';for(const [a,b,w] of [[-.2,-.86,.13],[.02,-.96,.15],[.22,-.82,.12],[.3,-.62,.07],[-.3,-.66,.07]]){z.beginPath();z.arc(c+a,b,w,0,tau);z.fill()}
  }else if(kind==='feather'){
   z.beginPath();z.moveTo(-1,.12);z.bezierCurveTo(-.4,-.42,.5,-.42,1,-.1);z.bezierCurveTo(.5,.22,-.3,.34,-1,.12);
   z.fillStyle=lit(z,-1,0,1,0,'#2aa9a4','#a9fff0','#ffffff');z.fill();
   z.strokeStyle='#0e7f8690';z.lineWidth=.03;z.beginPath();z.moveTo(-1,.12);z.quadraticCurveTo(0,-.12,1,-.1);z.stroke()
  }else if(kind==='fruit'){
   const g=z.createRadialGradient(-.24,-.2,.05,0,.05,.8);g.addColorStop(0,'#ffd2a0');g.addColorStop(.3,'#ff5a3c');g.addColorStop(1,'#96122a');
   z.fillStyle=g;z.beginPath();z.arc(0,.08,.72,0,tau);z.fill();
   z.strokeStyle='#5a3322';z.lineWidth=.09;z.beginPath();z.moveTo(0,-.55);z.lineTo(.1,-.92);z.stroke();
   z.fillStyle=lit(z,.1,-.9,.7,-.6,'#2c8d3c','#c6f25a');z.beginPath();z.ellipse(.42,-.76,.32,.14,-.3,0,tau);z.fill()
  }else if(kind==='comb'){
   const hex=s=>{const a=[];for(let j=0;j<6;j++)a.push(cos(j*pi/3)*s,sin(j*pi/3)*s);return a};
   face(z,'#9c4a08',...hex(.96));face(z,lit(z,-.6,-.8,.6,.8,'#fff0a0','#ffb01e','#d8690a'),...hex(.84));
   face(z,'#ffffff70',-.5,-.5,.2,-.66,.05,-.4,-.44,-.24)
  }else if(kind==='gem'){
   face(z,'#3b1a78',-.62,-.3,0,-.98,.62,-.3,.1,.98);
   face(z,lit(z,-.5,-.8,.2,.8,'#ffe6ff','#a060ff'),-.62,-.3,0,-.98,0,-.12,.1,.98);
   face(z,'#ffffffb0',-.52,-.32,0,-.86,-.04,-.2)
  }
 });

 function lay(z,img,x,y,w,h,turn=0,alpha=1){
  if(alpha<=.004||!(abs(w)>0))return;
  const old=z.globalAlpha;z.save();z.globalAlpha=old*min(1,alpha);z.translate(x,y);if(turn)z.rotate(turn);
  z.drawImage(img,-w/2,-h/2,w,h);z.restore()
 }
 const dot=(z,c,x,y,r,a=1)=>lay(z,glow(c),x,y,2*r,2*r,0,a);
 const add=z=>{z.globalCompositeOperation='lighter'},over=z=>{z.globalCompositeOperation='source-over'};

 // A slow phone draws fewer particles instead of fewer frames.
 let seen=0,lag=16;
 function budget(n){
  const now=performance.now(),gap=now-seen;
  if(gap>3){if(gap<120)lag+=(gap-lag)*.12;seen=now}
  return max(4,floor(n*(quick?.5:lag>42?.5:lag>28?.72:1)))
 }
 // Even sampling along a row of points, whatever their spacing.
 function rail(P){
  const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const all=L.at(-1);
  const at=(f,off=0)=>{
   const s=cap(f)*all;let i=1;while(i<P.length-1&&L[i]<s)i++;
   const a=P[i-1],b=P[i],n=max(1e-6,L[i]-L[i-1]),k=(s-L[i-1])/n,dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;
   return [a[0]+(b[0]-a[0])*k-dy*off,a[1]+(b[1]-a[1])*k+dx*off,atan2(dy,dx)]
  };
  return {at,all}
 }
 function sheet(z,path,width,ink,n=22,wob=0,phase=0){
  z.beginPath();
  for(const s of [1,-1])for(let j=0;j<=n;j++){
   const f=(s===1?j:n-j)/n,w=width*(.12+.88*soft(f*1.6))*(1-.94*cap((f-.8)*5)**2);
   const [x,y]=path.at(f,s*w*.5+wob*width*sin(f*11+phase+s));z.lineTo(x,y)
  }
  z.closePath();z.fillStyle=ink;z.fill()
 }
 // Lightning splits its own path in half until the kinks are fine enough.
 function bolt(z,x0,y0,x1,y1,w,seed,t=5,twigs=true){
  let P=[[x0,y0],[x1,y1]],sway=hypot(x1-x0,y1-y0)*.17;
  for(let g=0;g<5;g++){
   const Q=[P[0]];
   for(let i=1;i<P.length;i++){
    const a=P[i-1],b=P[i],l=hypot(b[0]-a[0],b[1]-a[1])||1,k=(hash(i+g*31,seed)-.5)*2*sway;
    Q.push([(a[0]+b[0])/2-(b[1]-a[1])/l*k,(a[1]+b[1])/2+(b[0]-a[0])/l*k],b)
   }
   P=Q;sway*=.52
  }
  const draw=(ink,width,alpha)=>{
   const old=z.globalAlpha;z.globalAlpha=old*alpha;z.lineWidth=width;z.strokeStyle=ink;
   z.beginPath();P.forEach(([x,y],i)=>i?z.lineTo(x,y):z.moveTo(x,y));z.stroke();z.globalAlpha=old
  };
  z.lineCap='round';z.lineJoin='round';
  draw(inks[t][1],w*3.6,.1);draw(inks[t][1],w*2.1,.2);draw(inks[t][2],w*.85,.75);draw('#ffffff',w*.34,1);
  if(twigs)for(let j=1;j<=3;j++){
   const p=P[floor(P.length*(.18+.22*j))],a=atan2(y1-y0,x1-x0)+(hash(j,seed+5)-.5)*2.4,l=hypot(x1-x0,y1-y0)*(.13+.2*hash(seed,j));
   bolt(z,p[0],p[1],p[0]+cos(a)*l,p[1]+sin(a)*l,w*.5,seed+j*7,t,false)
  }
 }

 // One element in motion. P runs from the tail to the leading end.
 function stream(z,P,width,t,clock=0,seed=0,power=1){
  if(P.length<2||!(width>0))return;
  const path=rail(P),w=width;if(!(path.all>w*.02))return;
  const [deep,body,bright,core]=inks[t],n=budget(min(30,max(8,7+path.all/w*3.1))*power);
  z.save();
  switch(t){
   case 2:
    for(let i=0;i<n*.6;i++){
     const f=i/(n*.6),a=1-f,p=path.at(f,sin(i*5+clock*7)*w*.24*a);
     lay(z,puff('#3a1a1c',i%3),p[0],p[1]-w*.4*a,w*(.7+a*.7),w*(.7+a*.7),i,.34*bell(f*1.1))
    }
    for(let i=0;i<n;i++){
     if(i===floor(n*.55))add(z);
     const f=(i+.5)/n,a=1-f,s=w*(.42+.95*f)*(.8+.4*hash(i,seed)),p=path.at(f,(hash(seed,i)-.5)*w*(.35+a*.7)+sin(f*9-clock*16)*w*.14);
     lay(z,puff(f>.84?bright:f>.3?body:deep,i%3),p[0],p[1]-w*.3*a*a,s,s,i*2+clock*5,f>.55?.3:.75)
    }
    over(z);for(let i=4;i>=0;i--){const f=.97-i*.15,p=path.at(f,sin(clock*15+i*2)*w*.17);lay(z,tongue(2,i%3),p[0],p[1],w*(2.7-i*.3),w*(1.5-i*.16),p[2]+sin(clock*22+i)*.2+(i%2?.16:-.12),.96-i*.1)}
    add(z);{const p=path.at(.95);dot(z,body,p[0],p[1],w*1.5,.55)}
    for(let i=0;i<9;i++){const f=hash(i,seed+5),p=path.at(f,(hash(seed,i)-.5)*w*2);lay(z,streak(bright),p[0],p[1]-w*.5*(1-f),w*.42,w*.09,p[2]+(hash(i,2)-.5),.9)}
    break;
   case 3:{
    sheet(z,path,w*1.2,deep+'9c',22,.05,clock*9);sheet(z,path,w*.98,body+'e0',22,.06,clock*11);
    add(z);sheet(z,path,w*.5,'#1c8fe070',22,.12,clock*14);
    z.lineCap='round';
    for(let j=0;j<5;j++){
     z.beginPath();for(let i=0;i<=16;i++){const f=.1*j+(.9-.1*j)*i/16,p=path.at(f,w*(.13*(j-2)+.09*sin(f*8-clock*13+j*.5)));z.lineTo(p[0],p[1])}
     z.strokeStyle=j%2?'#d9fcffa8':'#5fdcff70';z.lineWidth=w*(j%2?.035:.1);z.stroke()
    }
    over(z);{const p=path.at(.93);for(let j=0;j<3;j++)lay(z,tongue(3,j),p[0],p[1],w*(2-.4*j),w*(1.5-.25*j),p[2]+(j-1)*.34+sin(clock*16+j)*.1,.92)}
    for(let i=0;i<n;i++){
     const f=(i+hash(i,seed))/n,side=i%2?1:-1,p=path.at(f,side*w*(.42+.16*sin(f*9+clock*12)));
     lay(z,puff('#eefcff',i%3),p[0],p[1],w*(.26+.42*hash(seed,i))*(.6+f*.7),w*(.26+.42*hash(seed,i))*(.6+f*.7),i,.45+.4*f)
    }
    for(let i=0;i<n*.4;i++){const f=hash(i,seed+2),p=path.at(f,(i%2?1:-1)*w*(.62+.4*hash(i,4)));lay(z,solid('drop'),p[0],p[1]+w*.2*(1-f),w*.34,w*.2,p[2]+(i%2?.4:-.4),.9)}
    break}
   case 5:{
    add(z);const k=floor(clock*26),a=path.at(0),b=path.at(1);
    for(let i=0;i<5;i++){const p=path.at(i/4);dot(z,body,p[0],p[1],w*1.1,.2)}
    const m=path.at(.5);
    for(let j=0;j<3;j++){
     const off=(j-1)*w*.45,c=path.at(.5,off);
     // Keep the authored bend, then let each half break on its own.
     bolt(z,a[0],a[1],j?c[0]:m[0],j?c[1]:m[1],w*(j===0?.13:.06),seed+k+j*13,5,!j);
     bolt(z,j?c[0]:m[0],j?c[1]:m[1],b[0],b[1],w*(j===0?.13:.06),seed+k+j*17+3,5,!j)
    }
    break}
   case 4:
    add(z);
    for(let j=0;j<16;j++){
     const f=(hash(j,seed)+clock*1.9)%1,p=path.at(f,(hash(seed,j)-.5)*w*1.15*(1-.35*f)+sin(f*8+j)*w*.08);
     lay(z,streak(j%3?bright:body),p[0],p[1],min(path.all*.55,w*(1.2+1.3*hash(j,6))),w*(j%3?.09:.3),p[2],.9*bell(f*.95+.05))
    }
    for(let i=0;i<n*.6;i++){const f=(i+.5)/(n*.6),p=path.at(f,(hash(i,seed)-.5)*w);lay(z,puff('#d8fff6',i%3),p[0],p[1],w*.9,w*.6,p[2]+i,.17)}
    for(let i=0;i<5;i++){const f=.98-i*.19;if(f<0)break;const p=path.at(f);lay(z,cut(i%2?body:bright),p[0]-cos(p[2])*w*.55,p[1]-sin(p[2])*w*.55,w*(1.5-.15*i),w*(1.75-.2*i),p[2]+sin(clock*13+i*2)*.42,.95-.17*i)}
    over(z);
    for(let i=0;i<4;i++){const f=cap(.85-i*.22),p=path.at(f,sin(i*3+clock*9)*w*.6);lay(z,solid('feather'),p[0],p[1],w*.42,w*.42,p[2]+clock*6+i,.8)}
    break;
   case 7:
    for(let i=0;i<n;i++){const f=i/n,p=path.at(f,(hash(i,seed)-.5)*w*.8);lay(z,puff('#d5f3ff',i%3),p[0],p[1]+w*.1*(1-f),w*(.5+.5*f),w*(.5+.5*f),i+clock*2,.22+.12*f)}
    add(z);dot(z,body,...path.at(.95),w*1.2,.5);over(z);
    for(let i=8;i>=0;i--){
     const f=1-i*.085,side=(i%2?1:-1)*floor((i+1)/2)*.17,p=path.at(f,side*w+sin(clock*8+i)*w*.04),s=w*(1.75-i*.13);
     lay(z,solid('ice',i%3),p[0],p[1],s,s*.86,p[2]+side*.35,1-i*.05)
    }
    add(z);for(let i=0;i<7;i++){const f=hash(i,seed+3),p=path.at(f,(hash(seed,i)-.5)*w*1.3),k=bell((clock*3+hash(i,9))%1);lay(z,flare(bright),p[0],p[1],w*.5*k,w*.5*k,0,k)}
    break;
   case 6:
    for(let i=0;i<n;i++){const f=i/n,a=1-f,p=path.at(f,(hash(i,seed)-.5)*w*(.6+a*.8));lay(z,puff(i%2?'#c79a6c':'#8a5f45',i%3),p[0],p[1]-w*.2*a,w*(.6+.8*a),w*(.6+.8*a),i,.42*bell(f*.95+.08))}
    for(let i=7;i>=0;i--){
     const f=1-i*.115,p=path.at(f,(i?hash(seed,i)-.5:0)*w*1.05),s=w*(i?.34+.3*hash(i,seed):1.12);
     lay(z,solid('rock',i%4),p[0],p[1],s,s,clock*9*(i%2?1:-1)+i)
    }
    break;
   case 1:
    add(z);sheet(z,path,w*.7,'#3fb64a3a',20,.14,clock*8);sheet(z,path,w*.28,'#c6f25a80',20,.2,clock*8);
    for(let i=0;i<n*.7;i++){const p=path.at(hash(i,seed),(hash(seed,i)-.5)*w*1.5);dot(z,'#f6ff9a',p[0],p[1]-w*.2*sin(clock*5+i),w*.11,.8)}
    over(z);
    for(let i=0;i<n;i++){
     const f=(i+.6)/n,a=f*13-clock*17+i*.4,side=sin(a),p=path.at(f,side*w*.58),near=cos(a);
     lay(z,solid(i%4===3?'petal':'leaf',i%2),p[0],p[1],w*(.42+.14*near),w*(.42+.14*near)*(.55+.45*abs(cos(a*.7))),p[2]+a*.6,.72+.28*near)
    }
    break;
   case 8:
    for(let i=0;i<n;i++){const f=i/n,a=1-f,p=path.at(f,sin(f*9-clock*12+(i%2)*pi)*w*.34*(1+a));lay(z,puff(i%3?'#170626':'#35105f',i%3),p[0],p[1],w*(.65+.5*f),w*(.65+.5*f),i-clock*6,.62*(.35+.65*f))}
    add(z);
    for(const s of [-1,1]){z.beginPath();for(let i=0;i<=20;i++){const f=i/20,p=path.at(f,s*sin(f*10-clock*13)*w*.46*(1.2-f*.5));z.lineTo(p[0],p[1])}z.lineCap='round';z.strokeStyle=body+'70';z.lineWidth=w*.17;z.stroke();z.strokeStyle=bright;z.lineWidth=w*.045;z.stroke()}
    over(z);{
    const p=path.at(.97);lay(z,puff('#0d0218',1),p[0],p[1],w*1.6,w*1.6,-clock*9);add(z);
    lay(z,wave(bright),p[0],p[1],w*1.32,w*1.32,clock*7,.95);lay(z,cut('#ff9df0'),p[0],p[1],w*1.6,w*1.6,-clock*11,.8);
    lay(z,flare('#ffe6ff'),p[0],p[1],w*.8,w*.8,0,.8)}
    break;
   default:{
    // Plain force and Gleam: straight light with a hot leading star.
    add(z);const a=path.at(0),b=path.at(1),mid=path.at(.5),l=path.all,main=t===9?'#ffbe3a':'#8fb2ff',side=t===9?'#ff9ec0':'#c9e2ff';
    sheet(z,path,w*1.1,main+'30',18,.03,clock*9);sheet(z,path,w*.55,main+'8c',18,.03,clock*9);sheet(z,path,w*.2,'#ffffff',18,.02,clock*9);
    for(let j=0;j<7;j++){const f=(hash(j,seed)+clock*2.4)%1,p=path.at(f,(j-3)*w*.15);lay(z,streak(j%2?side:main),p[0],p[1],min(l*.6,w*2.2),w*.17,p[2],.9*bell(f))}
    for(let i=0;i<n*.7;i++){const f=hash(i,seed+7),p=path.at(f,(hash(seed,i)-.5)*w*1.7),k=bell((clock*2.6+hash(i,3))%1);lay(z,flare(i%3?core:side),p[0],p[1],w*.42*k,w*.42*k,0,k)}
    dot(z,main,b[0],b[1],w*1.35,.9);lay(z,flare(bright),b[0],b[1],w*2.7,w*2.7,clock*2,1);lay(z,wave(side),b[0],b[1],w*1.3,w*1.3,0,.5)
   }
  }
  z.restore()
 }
 // What a hit leaves behind. o.d is the direction of travel, o.floor the
 // distance from the target's centre to the ground in the same units as r.
 function burst(z,x,y,r,t,q,o={}){
  if(q<=0||q>=1||!(r>0))return;
  const {seed=0,d=1,power=1,floor:base=r*.95}=o,[deep,body,bright,core]=inks[t];
  const out=ease(q*1.7),gone=cap((1-q)*2.2),R=r*power,N=n=>budget(n*(power>1.05?1.25:1));
  const each=(n,f)=>{for(let i=0;i<n;i++)f(i,hash(i,seed+1),hash(seed+2,i))};
  // Thrown matter: angle, speed, gravity.
  const fly=(a,s,g)=>[x+(cos(a)*s+d*.22*s)*out*R,y+sin(a)*s*out*R+g*q*q*R];
  z.save();
  add(z);
  dot(z,bright,x,y,R*(1.05+.7*out),.85*cap(1-q*3.2));dot(z,'#ffffff',x,y,R*.85,cap(1-q*6.5));
  if([0,4,5,9].includes(t))lay(z,wave(t===5?body:bright),x,y,2*R*(.35+1.12*out),2*R*(.35+1.12*out),seed,.42*cap(1-q*2.6));
  lay(z,wave(body),x,y+base,2.5*R*(.2+out),.62*R*(.2+out),0,.6*cap(1-q*1.7));
  const rays=n=>each(n,(i,a,b)=>{const th=i*tau/n+a*.7,l=R*(.6+1.1*b)*(1-q*.4),m=R*(.25+1.2*out)*(.7+.4*a);lay(z,streak(i%2?bright:body),x+cos(th)*m,y+sin(th)*m,l,R*.13,th,cap(1-q*2.3))});
  switch(t){
   case 2:{
    over(z);
    each(N(9),(i,a,b)=>{const th=i*2.4,m=R*(.3+.7*a)*out;lay(z,puff('#2e1719',i%3),x+cos(th)*m,y+sin(th)*m*.8-R*1.15*q*q-R*.1,R*(.7+.9*q),R*(.7+.9*q),i+q,.62*bell(q*1.02-.02)*cap(q*4))});
    each(N(22),(i,a,b)=>{const th=i*2.4+a,m=R*(.18+.78*b)*out,h=q+.2*a,s=R*(.6+.66*a)*(1-.35*q);if(i===13)add(z);lay(z,puff(h<.17?core:h<.33?bright:h<.62?body:deep,i%3),x+cos(th)*m,y+sin(th)*m-R*.72*q*b,s,s,i+q*3,(i<13?.9:.36)*cap(1.15-q*1.3))});over(z);
    each(N(7),(i,a,b)=>{const k=cap(q*1.25-a*.24),p=(i/6-.5)*1.9+(b-.5)*.34;lay(z,tongue(2,i%3),x+p*R*.72,y+base-R*(.38+.3*b)*bell(k),R*(1.5+.8*b)*bell(k),R*.85*bell(k),pi/2+p*.34+sin(q*14+i)*.13,.95)});
    add(z);each(N(20),(i,a,b)=>{const th=i*2.4,[px,py]=fly(th,.7+1.1*a,.5-.9*b);lay(z,streak(bright),px,py,R*.34*(1-q),R*.075,atan2(sin(th)*.8+q*.5,cos(th)+d*.2),gone)});
    break}
   case 3:
    over(z);
    {const n=N(9);each(n,(i,a,b)=>{const p=(i/(n-1)-.5)*2,h=bell(q*1.25)*(1.35-.75*p*p)*(.75+.5*b);lay(z,solid('jet',p<0?1:p>.2?0:2),x+p*R*(.42+.6*out)+(a-.5)*R*.12,y+base-h*R*.62,R*(.62+.3*b),h*R*1.42,p*.62,.96*gone)})}
    each(N(20),(i,a,b)=>{const th=i*2.4,m=R*(.25+.85*a)*out;lay(z,puff(i%3?'#f2fdff':'#9fe6ff',i%3),x+cos(th)*m,y+sin(th)*m*.75+R*.5*q*q,R*(.32+.34*b)*(1+q*.4),R*(.32+.34*b)*(1+q*.4),i,.78*gone)});
    each(N(26),(i,a,b)=>{const th=-pi*(.04+.92*a),s=.9+1.2*b,[px,py]=fly(th,s,2.1);lay(z,solid('drop'),px,py,R*(.13+.17*b),R*(.09+.1*b),atan2(sin(th)*s+4.2*q,cos(th)*s+.2),cap((1-q)*4))});
    add(z);each(7,(i,a,b)=>{const [px,py]=fly(i*2.4,.4+a,.9);lay(z,flare(core),px,py,R*.42*bell(q*1.4),R*.42*bell(q*1.4),0,b)});
    break;
   case 5:{
    const k=floor(q*22);
    if(q<.4)bolt(z,x-d*R*.35,y-R*3.1,x,y,R*.17*(1-q*1.6),seed+floor(q*11));
    if(q<.72)each(7,(i,a)=>{if(hash(i,k+seed)<.36)return;const th=i*tau/7+a,l=R*(.75+.95*hash(k,i))*(.55+.6*out);bolt(z,x+cos(th)*R*.12,y+sin(th)*R*.12,x+cos(th)*l,y+sin(th)*l*.86,R*.07*(1-q),seed+k*9+i)});
    lay(z,flare('#ffe24a'),x,y,R*3.3*cap(1-q*2.4),R*3.3*cap(1-q*2.4),.2);
    each(N(22),(i,a,b)=>{const th=i*2.4,s=.8+1.3*a,[px,py]=fly(th,s,1.1);lay(z,streak(i%3?'#ffe24a':'#c08cff'),px,py,R*.36*(1-q),R*.06,atan2(sin(th)*s+2.2*q,cos(th)*s+.2),gone)});
    break}
   case 4:
    for(let i=0;i<5;i++){const k=cap(q*1.35-i*.07);if(k<=0||k>=1)continue;const s=R*(.75+.7*ease(k)-.07*i);lay(z,cut(i%2?body:bright),x,y,s*2,s*(1.55-.14*i),i*1.256+seed+k*4.2*(i%2?-1:1),.95*bell(k*.85+.15))}
    each(N(12),(i,a,b)=>{const th=i*2.4+q*3.2,m=R*(.35+a)*out;lay(z,puff('#cffff2',i%3),x+cos(th)*m,y+sin(th)*m*.7,R*.62,R*.4,th,.26*gone)});
    each(N(24),(i,a)=>{const th=i*2.4+q*3.6,m=R*(.4+a*1.05)*out;lay(z,streak(i%3?bright:body),x+cos(th)*m,y+sin(th)*m*.8,R*.75,R*.07,th+pi/2,gone)});
    over(z);each(N(8),(i,a,b)=>{const th=i*2.4+q*4,m=R*(.5+a)*out;lay(z,solid('feather'),x+cos(th)*m,y+sin(th)*m*.7+q*q*R*.5,R*.3,R*.3,th*2,gone)});
    break;
   case 7:
    over(z);each(N(12),(i,a)=>{const th=i*2.4,m=R*(.3+.85*a)*out;lay(z,puff('#d9f4ff',i%3),x+cos(th)*m,y+sin(th)*m*.7+R*.25*q,R*(.7+.4*q),R*(.7+.4*q),i,.36*gone)});
    each(9,(i,a,b)=>{const th=-pi*(.02+.96*i/8),g=ease(q*5-a*.5)*(1-soft((q-.62)*3.2)),l=R*(1+.75*b)*g;lay(z,solid('ice',i%3),x+cos(th)*l*.52,y+R*.3+sin(th)*l*.52,l*1.12,l*.72*(.75+.4*a),th)});
    each(N(20),(i,a,b)=>{const th=i*2.4,[px,py]=fly(th,.8+a,1.7);lay(z,solid('ice',i%3),px,py,R*(.16+.2*b),R*(.12+.13*b),th+q*7*(i%2?1:-1),gone)});
    add(z);rays(10);each(9,(i,a,b)=>{const [px,py]=fly(i*2.4,.4+a*.9,.4),k=bell((q*2.2+b)%1);lay(z,flare('#dff8ff'),px,py,R*.6*k,R*.6*k,0,gone)});
    break;
   case 6:
    over(z);
    each(N(14),(i,a,b)=>{const p=(a-.5)*2.6;lay(z,puff(i%2?'#c9a074':'#8d6248',i%3),x+p*R*(.35+.75*out),y+base*.75-R*(.2+.75*b)*out,R*(.6+.65*q),R*(.6+.65*q),i+q,.72*bell(q*.92+.08))});
    for(let i=0;i<5;i++){const p=i-2,g=ease(q*4.4-abs(p)*.22)*(1-soft((q-.66)*3)),h=R*(1.45-.27*abs(p))*g;spike(z,x+p*R*.4,y+base,R*.36,h,6,seed+i,p*.2)}
    each(N(16),(i,a,b)=>{const th=-pi*(.06+.88*a),[px,py]=fly(th,.75+1.15*b,2.5),s=R*(.14+.24*hash(i,7));lay(z,solid('rock',i%4),px,py,s,s,q*9*(i%2?1:-1)+i,cap((1-q)*5))});
    add(z);rays(8);
    break;
   case 1:
    over(z);{const g=ease(q*3)*(1-soft((q-.5)*2.4));for(let j=0;j<2;j++)for(let i=0;i<7;i++){const th=(i+j*.5)*tau/7+q*.7*(j?-1:1);lay(z,solid('petal',j),x+cos(th)*R*(.62-.2*j)*g,y+sin(th)*R*(.62-.2*j)*g,R*(1.05-.25*j)*g,R*(.72-.12*j)*g,th,.93)}
    add(z);dot(z,'#ffe25a',x,y,R*.6*g,.95)}
    over(z);
    each(N(24),(i,a,b)=>{const th=i*2.4+q*2.2,m=R*(.35+1.15*a)*out;lay(z,solid(i%3===2?'petal':'leaf',i%2),x+cos(th)*m+d*R*.2*out,y+sin(th)*m*.82+q*q*R*.55,R*(.22+.16*b),R*(.22+.16*b)*(.45+.55*abs(cos(q*9+i))),th+q*5*(i%2?1:-1),cap((1-q)*3))});
    add(z);each(N(16),(i,a,b)=>{const [px,py]=fly(i*2.4,.4+1.1*a,-.45*b);dot(z,'#f2ff8c',px,py,R*.09,gone)});
    break;
   case 8:{
    over(z);const shut=cap(q*4.5),open=ease((q-.18)*1.9);
    lay(z,puff('#0d0218',1),x,y,R*(2.7-1.1*shut+open),R*(2.7-1.1*shut+open),-q*6,.85*cap((1-q)*2));
    each(N(18),(i,a,b)=>{const th=i*2.4-q*3,m=R*(.25+1.15*a)*(q<.18?1-shut*.7:.3+open);lay(z,puff(i%3?'#1d0833':'#48178a',i%3),x+cos(th)*m,y+sin(th)*m*.8-R*.4*q*b,R*(.55+.4*b),R*(.55+.4*b),i-q*5,.72*gone)});
    add(z);
    lay(z,wave(bright),x,y,2*R*(q<.18?1.1-.7*shut:.4+1.15*open),2*R*(q<.18?1.1-.7*shut:.4+1.15*open),q*4,.95*cap(1.1-q*1.6));
    for(let i=0;i<4;i++)lay(z,cut(i%2?'#ff9df0':body),x,y,2*R*(.7+.85*open),2*R*(.6+.7*open),i*pi/2-q*5+seed,.8*cap(1-q*1.5));
    each(N(12),(i,a)=>{const th=i*2.4-q*2,m=R*(.4+1.2*a)*(.25+open);lay(z,flare(i%2?'#ffb8ff':bright),x+cos(th)*m,y+sin(th)*m,R*.34,R*.34,0,gone*bell((q*3+a)%1))});
    break}
   default:{
    const main=t===9?'#ffb52e':'#8fb2ff',side=t===9?'#ff9ec0':'#c9e2ff';
    for(let i=0;i<14;i++){const th=i*tau/14+q*.55+seed,l=R*(i%2?1.55:2.35)*(.35+.8*out);lay(z,streak(i%2?side:main),x+cos(th)*l*.5,y+sin(th)*l*.5,l,R*(i%2?.13:.24),th+pi,cap(1.05-q*1.55))}
    lay(z,flare(bright),x,y,R*3.6*cap(1.1-q*1.7),R*3.6*cap(1.1-q*1.7),q*.7,1);
    if(t===9)lay(z,wave(side),x,y,2*R*(.2+1.45*ease(q*1.2)),2*R*(.2+1.45*ease(q*1.2)),0,.5*cap(1-q*1.7));
    each(N(20),(i,a,b)=>{const [px,py]=fly(i*2.4,.45+1.25*a,.35),k=bell((q*2+b)%1);lay(z,flare(i%3?core:side),px,py,R*(.2+.3*b)*k,R*(.2+.3*b)*k,0,gone)})
   }
  }
  z.restore()
 }
 // Ground broken upwards. The body is the element, the light side faces left.
 function spike(z,x,y,w,h,t,seed=0,lean=0){
  if(!(h>w*.04))return;
  if(t===1){z.save();z.translate(x,y);z.rotate(lean);if(seed%2)z.scale(-1,1);lay(z,solid('vine'),0,-h*.55,h*.8,h*1.25,0,1);z.restore();return}
  if(t===6){z.save();z.translate(x,y);z.rotate(lean);if(seed%2)z.scale(-1,1);lay(z,solid('spire',seed%3),0,-h*.5,w*1.75,h*1.14,0,1);z.restore();for(let i=0;i<3;i++)lay(z,puff(i%2?'#8d6248':'#c9a074',i),x+(i-1)*w*.6,y-w*.05,w*1.1,w*.62,i,.7*cap(h/w));return}
  const [deep,body,bright,core]=inks[t],a=(hash(seed,1)-.5)*.4;
  z.save();z.translate(x,y);z.rotate(lean);z.scale(w,h);
  face(z,lit(z,0,-1,0,.05,t===7?bright:body,deep),-.55,.05,-.46,-.45,-.12+a,-1,.3+a,-.72,.5,-.3,.58,.05);
  face(z,lit(z,-.4,-1,.1,0,core,bright,body),-.55,.05,-.46,-.45,-.12+a,-1,-.02+a*.5,-.4,-.12,.05);
  face(z,deep+'a0',.3+a,-.72,.5,-.3,.58,.05,.16,.05,.1+a*.5,-.42);
  z.restore();
  z.save();for(let i=0;i<3;i++)lay(z,puff(t===7?'#d5f3ff':t===2?'#54221c':'#a88060',i),x+(i-1)*w*.6,y-w*.05,w*1.05,w*.6,i,.6*cap(h/w));z.restore()
 }
 // Energy gathers on the caster before a release. k runs from 0 to 1.
 function gather(z,x,y,r,t,k,seed=0){
  if(k<=0||k>=1)return;
  const [deep,body,bright]=inks[t],a=bell(k*.92+.04),n=budget(16);
  z.save();if(t===8){for(let i=0;i<5;i++)lay(z,puff('#1d0833',i%3),x+cos(i*2.4+k*5)*r*.4,y+sin(i*2.4+k*5)*r*.4,r*1.1,r*1.1,i,.4*a)}
  add(z);dot(z,body,x,y,r*(.75+.5*k),.55*a);
  for(let i=0;i<n;i++){
   const f=(k*1.7+hash(i,seed))%1,th=i*2.4+f*1.6,m=r*(1.5*(1-f)+.12),px=x+cos(th)*m,py=y+sin(th)*m*.9;
   if(t===5&&i%4===0)bolt(z,px,py,x+cos(th)*r*.15,y+sin(th)*r*.15,r*.035,seed+i+floor(k*18),5,false);
   else lay(z,streak(i%2?bright:body),px,py,r*(.55-.3*f),r*.075,th+pi+.55,a*bell(f))
  }
  over(z);
  for(let i=0;i<7;i++){const f=(k*1.3+i/7)%1,th=i*2.4+f*3,m=r*(1.25-.95*f);mote(z,[,'leaf','flare','bubble','feather',,'rock','ice'][t],x+cos(th)*m,y+sin(th)*m*.8,r*.13*bell(f),th+f*4,t)}
  add(z);lay(z,flare(bright),x,y,r*1.5*cap(k*1.3)*a,r*1.5*cap(k*1.3)*a,k*2,.9);
  z.restore()
 }
 // Small carried shapes: a species keeps its apples, petals and honeycomb.
 function mote(z,shape,x,y,r,angle,t){
  if(!(r>0))return;
  const k=2.3*r,kind={leaf:'leaf',flower:'petal',feather:'feather',fruit:'fruit',comb:'comb',gem:'gem',ice:'ice',rock:'rock',bubble:'drop'}[shape];
  if(shape==='flower'){for(let j=0;j<5;j++)lay(z,solid('petal'),x+cos(angle+j*tau/5)*r*.62,y+sin(angle+j*tau/5)*r*.62,r*1.15,r*.8,angle+j*tau/5);dot(z,'#fff2a0',x,y,r*.55);return}
  if(kind){lay(z,solid(kind),x,y,k,k,angle);return}
  z.save();
  if(shape==='flare'){add(z);dot(z,inks[t][1],x,y,k*.8,.7);lay(z,tongue(t===2?2:t,1),x,y,k*1.5,k,angle)}
  else if(shape==='crescent'){add(z);lay(z,cut(inks[t][2]),x,y,k*1.2,k*1.2,angle)}
  else{add(z);dot(z,inks[t][1],x,y,k*.7,.6);lay(z,flare(inks[t][2]),x,y,k*1.25,k*1.25,shape==='spark'?angle:0)}
  z.restore()
 }
 const cutAt=(z,c,x,y,w,h,turn,a)=>{z.save();add(z);lay(z,cut(c),x,y,w,h,turn,a);z.restore()};
 const star=(z,c,x,y,s,turn,a)=>{z.save();add(z);dot(z,c,x,y,s*.4,a*.8);lay(z,flare(c),x,y,s,s,turn,a);z.restore()};
 const lick=(z,x,y,h,w,lean=0)=>lay(z,tongue(2,floor(abs(x))%3),x,y,h,w,pi/2+lean,.92);
 const jet=(z,x,y,w,h,lean,a,d=1)=>{if(!(h>1))return;z.save();z.translate(x,y);z.rotate(lean*.5);z.scale(d,1);lay(z,solid('jet',0),0,-h*.5,w,h,0,a);z.restore()};
 const vine=(z,x,y,h,flip,lean,a)=>{if(!(h>1))return;z.save();z.translate(x,y);z.rotate(lean);z.scale(flip,1);lay(z,solid('vine'),0,-h*.5,h*.86,h*1.12,0,a);z.restore()};
 const foam=(z,x,y,s,n,a)=>lay(z,puff('#f2fdff',n%3),x,y,s,s*.72,n,a);
 const halo=(z,x,y,rx,ry,c,a,turn=0)=>{z.save();add(z);lay(z,wave(c),x,y,rx*2.15,ry*2.15,turn,a);z.restore()};
 // A pane of light hung between the fighters. It bows and rings when struck.
 const pane=()=>pixels('shield',150,220,(x,y)=>{
  const d=hypot((x+.95)/1.7,y/.98),rim=cap(1-abs(d-.93)/.05),u=x*5.2+floor(y*9)%2*.5,cell=cap(1-min(abs(u-floor(u)-.5)*2,1)*1.1),row=cap(1-abs(y*9-floor(y*9)-.02)*9);
  const wire=max(row,cap((.09-abs(u-floor(u)-.5))*16))*.5,in1=d<.93?cap((d-.35)*1.4):0;
  const w=cap(rim*1.1+wire*.5);return [110+145*w,215+40*w,255,d>1?0:(rim*.95+in1*(.34+wire))*soft((x+.95)*1.1)*soft((1-abs(y))*3)]
 });

 function run(first,f){
  return (...a)=>{
   if(!able())return first(...a);
   // A failed texture falls back to the original drawing for the session.
   try{return f(...a)}catch(err){broken=true;console.warn('Wildfront effects fell back',err);return first(...a)}
  }
 }
 // Every texture an element needs, one small job each, so painting them can
 // be spread over quiet moments instead of landing on the first attack.
 function jobs(t){
  const c=inks[t],q=[],add=(f,...a)=>q.push(()=>f(...a)),three=(f,...a)=>{for(let n=0;n<3;n++)add(f,...a,n)};
  for(const k of new Set([c[1],c[2],'#ffffff']))for(const f of [glow,streak,wave,flare])add(f,k);
  const kit={1:['leaf','petal','vine'],3:['drop','jet'],4:['feather'],6:['rock','spire'],7:['ice']}[t]||[];for(const k of kit)for(let n=0;n<(k==='rock'?4:k==='ice'||k==='jet'||k==='spire'?3:k==='vine'||k==='feather'||k==='drop'?1:2);n++)add(solid,k,n);
  for(const k of {1:['#8d6248'],6:['#c79a6c','#8a5f45','#c9a074','#8d6248'],7:['#d5f3ff','#d9f4ff'],8:['#170626','#35105f','#1d0833','#48178a'],4:['#d8fff6','#cffff2']}[t]||[])three(puff,k);
  if(t===2){three(tongue,2);for(const k of ['#3a1a1c','#2e1719',...c])three(puff,k)}
  if(t===3){three(tongue,3);three(puff,'#eefcff');three(puff,'#f2fdff')}
  for(const k of new Set([c[1],c[2],'#ffffff']))add(cut,k);
  // Fire throws rock as well: the heaviest blazes break the ground open.
  if(t===2){for(let n=0;n<4;n++)add(solid,'rock',n);three(solid,'spire');for(const k of ['#54221c','#c9a074','#8d6248'])three(puff,k);for(const f of [glow,streak,wave])for(const k of inks[6].slice(1,3))add(f,k)}
  return q}
 function warm(...list){
  if(!able()||motionLow)return;
  try{for(const t of new Set(list))for(const f of jobs(t))f()}catch{broken=true}
 }
 // Replace the shared painters. Timing, paths and choreography are untouched.
 const coda=battleCoda,rig=battleMotion;
 const old={flight:coda.flight,impact:coda.impact,trail:coda.trail,barrier:coda.barrier,shard:coda.shard,bond:coda.bond,launch:rig.paintLaunch,hit:rig.paintHit,trace:launchTrace,sign:signatureStrike,stage:codaImpact};
 coda.flight=run(old.flight,(z,p,u,q,r,final=false)=>{
  if(u<=0||q>.42)return;
  const t=p.m.t,straight=p.kind==='beam'||p.kind==='bolt',span=straight?1:final?.85:.67,tail=max(0,u-span+q*2.4),step=u-tail;
  if(step<=.012)return;
  const n=14,P=[];for(let i=0;i<=n;i++)P.push(rig.position(p,tail+step*i/n));
  z.save();z.globalAlpha*=cap(1-q*2.6)*cap(u*8);
  stream(z,P,r*(p.gentle?.4:straight?.62:.72)*(final?1.12:1),t,u+q*2,p.id,final?1.25:1);z.restore()
 });
 coda.impact=run(old.impact,(z,p,q,r,extra=false)=>{
  if(q<=0||q>=1||p.gentle)return;
  if(p.blocked){glance(z,p.x1,p.y1,r,q,p.d,p.id);return}
  burst(z,p.x1,p.y1,r*(extra?1.12:p.heavy?.98:.84),p.m.t,q,{seed:p.id,d:p.d,power:extra?1.15:p.heavy?1.05:.95,floor:max(r*.4,p.b.floor-p.y1)})
 });
 // Sparks turned back by a guard.
 function glance(z,x,y,r,q,d,seed){
  const out=ease(q*1.6),fade=cap((1-q)*2);z.save();add(z);
  dot(z,'#ffffff',x,y,r*.9,cap(1-q*5));lay(z,flare('#bdf6ff'),x,y,r*2.8*cap(1-q*2.6),r*2.8*cap(1-q*2.6),.3);
  for(let i=0;i<budget(24);i++){
   const a=(hash(i,seed)-.5)*2.5,s=(.5+1.5*hash(seed,i))*r,px=x-d*cos(a)*s*out,py=y+sin(a)*s*out+q*q*r*.7;
   lay(z,streak(i%3?'#8ff0ff':'#ffe28a'),px,py,r*.42*(1-q*.7),r*.07,atan2(sin(a)*s+q*r*1.4,-d*cos(a)*s),fade)
  }
  z.restore()
 }
 coda.barrier=run(old.barrier,(z,p,q,r)=>{
  if(q<-.5||q>=1)return;
  const ready=ease((q+.5)*2),fade=cap((1-q)*1.8),x=p.b.x-p.d*p.b.size*.37,y=p.b.y,hit=q>0?cap(1-q*2.6):0;
  z.save();z.translate(x+p.d*hit*r*.12,y);z.scale(-p.d*r*(.62+.1*hit),r*(1.12+.06*ready));z.globalAlpha*=ready*fade;
  add(z);lay(z,glow('#2aa4ff'),0,0,2.6,2.6,0,.3+.5*hit);lay(z,pane(),0,0,1.7,2.3,0,.8+.2*hit);
  if(q>0){const k=ease(q*1.8);lay(z,wave('#c9fbff'),.25,0,1.1*k,2.1*k,0,cap(1-q*1.8))}
  z.restore()
 });
 coda.trail=run(old.trail,(z,p,u,q,r)=>{
  if(p.gentle||q>.27||u<=0)return;
  const ms=p.charge+u*(rig.hit-p.charge),t=p.m.t,[,body,bright]=inks[t],w=p.a.size;
  z.save();z.globalAlpha*=cap(u*2)*cap(1-q*3.7);
  for(let i=0;i<budget(9);i++){const [x,y]=rig.sample(p,ms-i*19);if(t===8||t===6)lay(z,puff(t===8?'#1d0833':'#a88060',i%3),x-p.d*w*.28,y+w*.12*sin(i*2),w*.5,w*.5,i,.36*(1-i/10))}
  add(z);
  for(let j=-2;j<=2;j++){
   const a=rig.sample(p,ms-128),b=rig.sample(p,ms),dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);if(l<w*.05)break;
   const off=j*w*.13,th=atan2(dy,dx);
   lay(z,streak(j%2?bright:body),(a[0]+b[0])/2-p.d*w*.3,(a[1]+b[1])/2+off+w*.04*sin(j*3+u*9),l*1.25,r*(j%2?.12:.3),th,j%2?.95:.6)
  }
  over(z);
  if([1,2,3,4,7].includes(t))for(let i=0;i<6;i++){const [x,y]=rig.sample(p,ms-i*20);mote(z,[,'leaf','flare','bubble','feather',,,'ice'][t],x-p.d*w*(.3+.16*hash(i,p.id)),y+(hash(p.id,i)-.5)*w*.6,r*(.07+.07*hash(i,2)),(p.d>0?0:pi)+u*4+i,t)}
  z.restore()
 });
 coda.shard=run(old.shard,(z,t,x,y,r,angle)=>{
  mote(z,['star','leaf','flare','bubble','feather','spark','rock','ice','crescent','star'][t],x,y,r*.95,angle,t)
 });
 // Support moves rise around the body. A Befriend keeps its closing charm.
 coda.bond=run(old.bond,(z,b,t,v,r,catching,caught)=>{
  if(catching)return old.bond(z,b,t,v,r,catching,caught);
  const [,body,bright]=inks[t],a=bell(v),up=ease(v*1.5),low=b.floor-b.y;
  z.save();add(z);z.globalAlpha*=cap(a*2);
  dot(z,body,b.x,b.y,r*1.6,.4);
  for(let j=0;j<3;j++){const k=cap(v*1.5-j*.17);if(k>0&&k<1){lay(z,wave(j%2?bright:body),b.x,b.y+low-k*r*2.1,r*(2.5-.5*k),r*(.72-.12*k),0,bell(k))}}
  for(let i=0;i<9;i++){const f=cap(v*1.4-hash(i,3)*.35),px=b.x+(i/8-.5)*r*1.9;lay(z,streak(i%2?bright:body),px,b.y+low-f*r*2,r*1.25,r*.1,-pi/2,bell(f)*.9)}
  for(let i=0;i<budget(18);i++){const f=(v*1.2+hash(i,5))%1,th=i*2.4+v*4,px=b.x+cos(th)*r*(.6+.5*hash(5,i)),py=b.y+low-f*r*2.1,k=bell(f);lay(z,flare(i%3?bright:'#ffffff'),px,py,r*.34*k,r*.34*k,0,k)}
  over(z);if([1,3,4,7].includes(t))for(let i=0;i<8;i++){const f=(v+i/8)%1,th=i*2.4+v*6;mote(z,[,'leaf',,'bubble','feather',,,'ice'][t],b.x+cos(th)*r*up,b.y+low-f*r*2+sin(th)*r*.2,r*.12*bell(f),th,t)}
  z.restore()
 });
 rig.paintLaunch=run(old.launch,(z,p,v,r,ink,shade,stroke,ring)=>{
  const {d,charge,melee,kind}=p,ms=v*rig.duration,t=p.m.t;
  if(ms<charge+59){
   const k=cap(ms/(charge+59));
   if(!melee)gather(z,p.x0,p.y0,r*.72,t,k,p.id);
   else{z.save();for(let i=0;i<6;i++)lay(z,puff('#cbb79a',i%3),p.a.x-d*p.a.size*(.18+.3*k*hash(i,p.id)),p.a.floor-r*.25*k*hash(p.id,i),r*(.4+.6*k),r*(.3+.35*k),i,.42*bell(k));z.restore()}
  }
  if(!melee||ms<charge||ms>=rig.hit+85)return;
  z.save();z.globalAlpha*=cap((ms-charge)/45)*cap((rig.hit+85-ms)/85);
  coda.trail(z,p,cap((ms-charge)/(rig.hit-charge)),cap((ms-rig.hit)/(rig.duration-rig.hit)),r);
  if(kind==='roll'){const [x,y]=rig.sample(p,ms);add(z);for(let j=0;j<2;j++)lay(z,cut(inks[t][j+1]),x,y,p.a.size*1.18,p.a.size*1.1,v*26*d+j*pi,.8)}
  z.restore()
 });
 rig.paintHit=run(old.hit,(z,p,q,r,ink,shade,stroke,ring)=>{
  const {x1:x,y1:y,kind,d,blocked,m}=p,t=m.t,[,body,bright]=inks[t];
  if(blocked)return;
  z.save();add(z);
  if(kind==='slash'||kind==='vault'){
   for(let i=0;i<3;i++){
    const k=cap(q*2.5-i*.13);if(k<=0||k>=1)continue;
    const a=(kind==='vault'?1.05:-.72)*d+(i-1)*.12,l=r*2.9*ease(k*1.6),off=(i-1)*r*.36;
    lay(z,streak(i===1?bright:body),x+off*sin(a+.6),y+off,l,r*.36*(1-k),a+(d<0?pi:0),cap((1-k)*2.2))
   }
  }else if(kind==='rush'||kind==='roll'||kind==='tap'){
   const k=ease(q*1.6);lay(z,wave(bright),x-d*r*.1,y,r*(.5+1.7*k),r*(.9+2.2*k),0,cap(1-q*2)*(kind==='tap'?.6:.9));
   if(kind==='tap')lay(z,flare(bright),x,y,r*2*cap(1-q*2),r*2*cap(1-q*2),.4)
  }
  if(m.fx==='mend'||m.fx==='drain')for(let j=0;j<5;j++){
   const f=cap(q*1.37-j*.09);if(f<=0||f>=1)continue;
   const xx=x+(p.a.x-x)*f,yy=y+(p.a.y-y)*f-r*(.42+j*.2)*sin(pi*f);
   dot(z,'#54ffac',xx,yy,r*.3,.9);lay(z,flare('#c9ffe4'),xx,yy,r*.5,r*.5,f*3)
  }
  z.restore()
 });
 launchTrace=run(old.trace,(z,id,x,y,r,d,p)=>{
  if(p<=0||p>=1||r<=0)return;
  // Feet push off: the element rises from the floor around the body.
  const t=affinity[id],[,body,bright]=inks[t],a=bell(p);
  z.save();add(z);lay(z,wave(body),x,y,r*(1.1+1.9*ease(p)),r*(.3+.55*ease(p)),0,.8*(1-p));dot(z,body,x,y-r*.1,r*.9,.35*a);
  for(let i=0;i<6;i++){const f=cap(p*1.4-hash(i,id)*.3),px=x+(i/5-.5)*r*1.7;lay(z,streak(bright),px,y-f*r*1.2,r*.7,r*.06,-pi/2,bell(f)*.7)}
  over(z);for(let i=0;i<6;i++){const f=cap(p*1.3-hash(id,i)*.25),th=i*2.4+id;mote(z,['star','leaf','flare','bubble','feather','spark','rock','ice','crescent','star'][t],x+cos(th)*r*(.3+.6*f)-d*r*.3*f,y-r*(.2+1.3*f*hash(i,3))+r*.8*f*f,r*.09*bell(f),th+f*5,t)}
  z.restore()
 });
 signatureStrike=run(old.sign,(z,id,x,y,r,phase)=>{
  // Starters and legends keep their own emblems.
  if(mythicArt(id)||[3,6,9].includes(id)){if(typeof epics==='undefined')return old.sign(z,id,x,y,r,phase)}
  if(phase<=0||phase>=1||!moves['s'+id])return;
  const t=affinity[id],[,body,bright]=inks[t],n=5+id%4,p=ease(phase),turn=id*2.4+phase*(id%2?-1.6:1.6);
  z.save();add(z);
  for(let k=0;k<n;k++){const a=turn+k*tau/n,m=r*(.25+.95*p);lay(z,cut(k%2?body:bright),x+cos(a)*m*.35,y+sin(a)*m*.35,r*(.6+1.1*p),r*(.5+.8*p),a,.5*bell(phase*.9+.1));lay(z,streak(bright),x+cos(a)*m,y+sin(a)*m,r*.8,r*.09,a,cap((1-phase)*2))}
  z.restore()
 });
 codaImpact=run(old.stage,(z,t,id,p,blocked)=>{
  if(blocked)return glance(z,0,0,1,p,1,id);
  z.save();add(z);const k=ease(p*1.3);
  lay(z,wave(inks[t][2]),0,0,1+3*k,1+3*k,id,.7*cap(1-p*1.4));
  for(let i=0;i<10;i++){const a=i*tau/10+id;lay(z,streak(inks[t][i%2+1]),cos(a)*k*1.5,sin(a)*k*1.5,1.1,.12,a,cap(1-p*1.7))}
  z.restore()
 });
 // Paint textures a few milliseconds at a time, never during a blow. The
 // party's own elements are painted on the map, so a battle opens with them.
 let queue=[],busy=false;const booked=new Set();
 function trickle(){
  if(!queue.length||!able()||motionLow){busy=false;return}
  if(typeof setpiece!=='undefined'&&setpiece?.stage?.act)return void setTimeout(trickle,120);
  const stop=performance.now()+5;try{while(queue.length&&performance.now()<stop)queue.shift()()}catch{broken=true;busy=false;return}
  setTimeout(trickle,16)}
 function book(list,first){
  if(typeof requestAnimationFrame!=='function'||motionLow)return;
  const fresh=[];for(const m of list)if(m)for(const t of [affinity[m.id],...(m.skills||[]).filter(k=>moves[k]?.p).map(k=>moves[k].t)])if(!booked.has(t)&&inks[t]){booked.add(t);fresh.push(...jobs(t))}
  queue=first?[...fresh,...queue]:[...queue,...fresh];if(queue.length&&!busy){busy=true;setTimeout(trickle,350)}}
 const begin=startBattle;
 startBattle=function(...a){const out=begin.apply(this,a);book([...(S?.team||[]).slice(0,1),...(B?.foes||[]),...(S?.team||[])],true);return out};
 if(typeof showMap==='function'){const chart=showMap;showMap=function(...a){const out=chart.apply(this,a);setTimeout(()=>{if(mode==='map')book(S?.team||[])},2500);return out}}
 return {inks,stream,burst,spike,gather,mote,halo,glance,cutAt,star,lick,jet,vine,foam,warm,textures:kept,get pending(){return queue.length},get broken(){return !able()}}
})();

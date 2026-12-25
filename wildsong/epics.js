'use strict';
// Signatures of the starters and the legends, built from tempest's matter.
// Each has its own route to the target. Contact is always at .59 of the move,
// the same frame the battle uses for the hit.
const epics=(()=>{
 const {PI:pi,sin,cos,max,min,hypot}=Math,tau=2*pi;
 const cap=x=>x<0?0:x>1?1:x,ease=x=>1-(1-cap(x))**3,bell=x=>sin(pi*cap(x));
 // [route, element, count, width, spread]. The last entry is what the hit bursts into.
 const book={
  1:[['ground',1,6],['lance',1,1,.5,0],[1]],
  2:[['ground',1,8],['claw',1,2],[1]],
  3:[['ground',1,10],['claw',1,3],[1]],
  4:[['lance',2,1,.5,0],[2]],
  5:[['helix',2,2,.3,.8],['claw',2,2],[2]],
  6:[['ground',2,9],['claw',2,3],[2,6]],
  7:[['lance',3,1,.55,0],[3]],
  8:[['helix',3,3,.42,.7],[3,9]],
  9:[['tide',3,7],['claw',3,2],[3]],
  49:[['tide',3,6],['helix',8,2,.42,.9],[8,3]],
  50:[['lance',9,5,.34,1.5],['wheel',4,6,.8],[9,4]],
  51:[['orb',3,1,.95],['helix',9,2,.26,1],[3,9]],
  52:[['ground',2,9],['claw',2,2],[2,6]],
  53:[['ground',7,8],['helix',4,2,.26,1.3],['claw',7,2],[7,4]],
  54:[['lance',4,3,.6,1.2],['claw',4,4],['strike',5,1],[4,5]],
  123:[['rain',9,8,.36],[9]],
  132:[['lance',4,2,.5,.9],['lance',9,3,.3,1.5],[4,9]],
  141:[['rain',1,5,.42],['rain',9,5,.3],[1,9]],
  276:[['wheel',9,8,1.05],['claw',9,3],[9,2]],
  277:[['helix',3,5,.4,1.25],['orb',8,1,.7],[3,8]],
  278:[['rain',2,8,.5],[2]],
  279:[['helix',1,3,.46,1],['helix',9,2,.26,1.2],[1,9]],
  280:[['strike',5,3],['ground',5,6],['claw',5,2],[5]],
  281:[['lance',7,6,.42,1.7],[7]],
  282:[['orb',8,1,.7],['claw',8,4],[8]]
 };
 const has=id=>!!book[id]&&typeof tempest!=='undefined'&&!tempest.broken;
 function paint(z,id,g,v){
  const {x0,y0,x1,y1,r,d,blocked}=g;
  if(!(r>0)||v<=.05||v>=1)return;
  const from=g.floor0??y0+r,to=g.floor1??y1+r,k=cap((v-.21)/.38),p=cap((v-.59)/.41);
  const dx=x1-x0,dy=y1-y0,l=max(1,hypot(dx,dy)),nx=-dy/l,ny=dx/l,clock=v*2.4;
  const row=(point,a,b,n=13)=>Array.from({length:n+1},(_,i)=>point(a+(b-a)*i/n));
  const rows=book[id],hits=rows.at(-1),T=tempest;
  z.save();
  if(v<.3)T.gather(z,x0,y0,r*.95,hits[0],cap((v-.05)/.25),id);
  for(const [route,t,n,w,spread] of rows.slice(0,-1)){
   z.save();
   const alive=cap(k*8)*cap(1-p*3.6),tail=max(0,k-.74+p*2.6);
   if(route==='lance'&&alive>0){
    z.globalAlpha*=alive;
    for(let j=0;j<n;j++){
     const lane=n>1?(j-(n-1)/2)/(n-1)*2:0,late=cap(k*1.12-.12*Math.abs(lane));
     T.stream(z,row(f=>{const o=lane*spread*r*.62*bell(f*.86+.08)-r*.16*bell(f)*d;return [x0+dx*f+nx*o,y0+dy*f+ny*o]},min(tail,late*.97),late),r*w,t,clock+j*.3,id+j,n>3?.5:n>1?.7:1)
    }
   }
   if(route==='helix'&&alive>0){
    z.globalAlpha*=alive;
    for(let j=0;j<n;j++)T.stream(z,row(f=>{const o=spread*r*.62*sin(f*7.5-clock*4+j*tau/n)*bell(f*.8+.12);return [x0+dx*f+nx*o,y0+dy*f+ny*o]},min(tail,k*.97),k,18),r*w,t,clock+j*.4,id+j,n>3?.45:.65)
   }
   if(route==='orb'&&alive>0){
    z.globalAlpha*=alive;const x=x0+dx*k,y=y0+dy*k-r*.3*bell(k);
    T.stream(z,row(f=>[x0+dx*f,y0+dy*f-r*.3*bell(f)],min(tail+.2,k*.96),k),r*w,t,clock,id);
    for(let j=0;j<3;j++)T.halo(z,x,y,r*w*(.62+.12*j),r*w*(.2+.06*j),T.inks[t][2],.85,clock*2+j*pi/3)
   }
   if(route==='wheel'&&alive>0){
    z.globalAlpha*=alive;const x=x0+dx*k,y=y0+dy*k-r*.25*bell(k),s=r*w*(.55+.45*k);
    for(let j=0;j<n;j++){const a=j*tau/n+v*19*d;T.cutAt(z,T.inks[t][j%2+1],x+cos(a)*s*.28,y+sin(a)*s*.28,s*1.7,s*1.35,a,.85)}
    T.star(z,T.inks[t][2],x,y,s*2.6,v*7,1);T.halo(z,x,y,s,s,T.inks[t][2],.8)
   }
   if(route==='rain'){
    // Every piece has its own moment to land. The middle one is the hit.
    for(let j=0;j<n;j++){
     const lag=(j%2?1:-1)*Math.ceil(j/2)/n,q=cap((v-.27-.16*Math.abs(lag)*(j%3?1:-.5))/.32),end=cap((v-.59-.13*Math.abs(lag))/.12);
     if(q<=0||end>=1)continue;
     const xx=x1+lag*r*2.1,top=max(-r*.4,y1-r*3.6),yy=y1+(to-y1)*.35*Math.abs(lag)*1.6,sx=xx-d*r*1.25,h=q*q;
     z.save();z.globalAlpha*=cap(q*5)*(1-end);
     T.stream(z,row(f=>[sx+(xx-sx)*f,top+(yy-top)*f],max(0,h-.36),h,8),r*w*(j?.8:1.25),t,clock+j,id+j*3,.42);z.restore()
    }
   }
   if(route==='strike'&&v>.45&&v<.86){
    const q=cap((v-.45)/.41);z.globalAlpha*=bell(q*.9+.1);
    for(let j=0;j<n;j++){const o=n>1?(j-(n-1)/2)*r*.75:0;T.stream(z,[[x1+o*2.1,max(-r*.3,y1-r*3.4)],[x1+o*1.5,y1-r*1.7],[x1+o*.35,y1+r*.2]],r*(j===(n>>1)?.95:.62),t,v*1.7+j,id+j*5)}
   }
   if(route==='ground'&&v>.22){
    for(let j=0;j<n;j++){
     const f=(j+1)/n,up=ease((v-.22-.33*f)/.09),down=cap((v-.62-.22*f)/.15);if(up<=0||down>=1)continue;
     const x=x0+dx*f-(j%2?1:-1)*r*.1,y=from+(to-from)*f,h=r*(.42+.92*f)*(j%2?.78:1)*up*(1-down);
     if(t===1){T.vine(z,x,y,h*1.35,j%2?-d:d,(j%2?.3:.05)*d,cap((1-down)*3));if(up>.7&&j%3===1)T.mote(z,'flower',x,y-h*.9,r*.15*(1-down),j,1)}
     else if(t===5)T.stream(z,[[x-r*.2,y+r*.05],[x+r*.1*(j%2?1:-1),y-h*.6],[x,y-h*1.3]],r*.5,5,clock+j,id+j,.6);
     else T.spike(z,x,y,r*(.2+.13*f)*(t===2?.72:1),h,t,id+j*3,d*(j%2?.34:.06));
     if(t===2)T.lick(z,x,y-h*.7,r*.85*up*(1-down),r*.42,sin(v*31+j)*.14)
    }
   }
   if(route==='tide'&&v>.2&&v<.92){
    // A wall of water that gathers height all the way to the target.
    const ebb=cap((v-.62)/.3),x=x0+dx*k,y=from+(to-from)*k+r*.1,s=r*(.5+.75*k)*(1-ebb);
    for(let j=n-1;j>=0;j--){const o=j/(n-1);T.jet(z,x-d*o*r*(.55+1.1*k),y,s*(1.05-.2*o),s*(1.95-1.35*o)*(.9+.1*sin(v*40+j*2)),d*(.36-.2*o),cap(k*6)*(1-ebb),d)}
    for(let j=0;j<8;j++)T.foam(z,x+d*r*(.45-.32*j)*(.5+.5*k),y-r*.08*(j%3),s*(.62+.12*(j%3)),j,.8*(1-ebb)*cap(k*6))
   }
   if(route==='claw'&&v>.47&&v<.8&&!blocked){
    for(let j=0;j<n;j++){
     const q=cap((v-.47-.028*j)/.24);if(q<=0||q>=1)continue;
     const o=j-(n-1)/2,a=(j%2&&n>3?2.3:-.62)*d+(d<0?pi:0)+o*.13,s=r*(1.35+1.05*ease(q));
     T.cutAt(z,T.inks[t][j%2?1:2],x1-cos(a)*s*.36+o*r*.2,y1-sin(a)*s*.36+o*r*.26,s*1.05,s*1.3,a,1.15*bell(q*.86+.12))
    }
   }
   z.restore()
  }
  if(p>0){
   if(blocked)T.glance(z,x1,y1,r,p,d,id);
   else{
    const base=max(r*.4,to-y1);
    if(hits[1]!==undefined&&p>.05)T.burst(z,x1,y1,r*.86,hits[1],cap((p-.05)/.95),{seed:id+4,d,floor:base});
    T.burst(z,x1,y1,r*1.02,hits[0],p,{seed:id,d,power:1.1,floor:base})
   }
  }
  z.restore()
 }
 const legend=(old,z,s,v)=>{
  if(!has(s.id))return old(z,s,v);
  if(v>.05&&v<1)paint(z,s.id,{x0:s.x0,y0:s.y0,x1:s.x1,y1:s.y1,r:min(s.r,s.h*.235),d:s.d,floor0:s.a?.floor,floor1:s.b?.floor,blocked:s.blocked},v)
 };
 const star=starStrike,primal=primalStrike,cub=cubStrike;
 starStrike=(z,s,v)=>legend(star,z,s,v);
 primalStrike=(z,s,v)=>legend(primal,z,s,v);
 // A starter's own body is painted between the two halves of its move.
 const starter=(z,s,v)=>{
  const {a,b,d,blocked}=s;
  paint(z,s.id,{x0:a.x+d*a.size*.2,y0:a.floor-a.size*.47,x1:b.x-d*b.size*(blocked?.37:.03),y1:b.y,r:min(b.size*.44,s.h*.25),d,floor0:a.floor,floor1:b.floor,blocked},v)
 };
 cubStrike=(z,s,actor,v,front)=>{
  if(!has(s.id))return cub(z,s,actor,v,front);
  if(front)starter(z,s,v)
 };
 return {has,paint,starter,routes:book}
})();

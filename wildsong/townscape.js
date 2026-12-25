'use strict';
// Paint for the redrawn towns: terrace walls that stand up from the ground,
// stairs, ice, moored boats and the medallion each square is built around.
// Walls are painted once into small boards and only copied while playing.
const townscape=(()=>{
 // base, light, shade, cap, moss or trim
 const stone=[
  ['#d8b991','#f7e3bd','#94705c','#f3dcae','#6f9a4c'],
  ['#e9cdb4','#fff2dd','#b58473','#fff3da','#4fb8a4'],
  ['#5e4a52','#8d7270','#2f2531','#a87558','#ff7a35'],
  ['#8a7b5d','#b9ab7e','#4d4a3a','#8fae56','#5d9a3f'],
  ['#b88b5f','#e2b985','#6d4c3d','#d9a868','#c79a35'],
  ['#9fb9d8','#dcecfb','#6582ad','#f6fbff','#ffffff'],
  ['#6d5c94','#9c88c4','#3b3160','#a792d2','#59d8d4'],
  ['#ecd2a0','#fff3d0','#b58a5c','#fff0c4','#e0a93f']
 ];
 const PX=56,boards=new Map();
 function round(z,x,y,w,h,r){z.beginPath();if(z.roundRect)z.roundRect(x,y,w,h,r);else z.rect(x,y,w,h)}
 // Two seeds per length keep neighbouring walls from repeating.
 function board(i,n,left,right,seed){
  const key=[i,n,left,right,seed&1].join();
  let el=boards.get(key);
  if(el)return el;
  const [base,light,shade,cap,trim]=stone[i],w=n*PX,h=Math.round(PX*1.62);
  el=document.createElement('canvas');el.width=w;el.height=h;
  const z=el.getContext('2d'),rand=(a,b)=>rd(a+seed%2*17+n,b+i*5);
  const top=PX*.3;
  const face=z.createLinearGradient(0,top,0,h);
  face.addColorStop(0,light);face.addColorStop(.22,base);face.addColorStop(1,shade);
  z.fillStyle=shade;z.fillRect(0,top,w,h-top);
  // Fitted courses. Each stone catches light on its upper edge.
  const course=(h-top)/4;
  for(let r=0;r<4;r++){
   let x=-(r%2)*PX*.24;
   for(let k=0;x<w;k++){
    const len=PX*(.36+.3*rand(k,r)),v=rand(r+9,k);
    z.globalAlpha=1;z.fillStyle=face;round(z,x+1,top+r*course+1,len-2,course-2,4);z.fill();
    z.globalAlpha=.1+.22*v;z.fillStyle=v>.5?light:shade;z.fill();
    z.globalAlpha=.55;z.fillStyle=light;z.fillRect(x+4,top+r*course+2,len-9,1.6);
    x+=len
   }
  }
  z.globalAlpha=1;
  if(i===2)for(let k=0;k<n*2;k++){// heat glows between the basalt blocks
   const x=(k+.2+.6*rand(k,41))*PX*.5,y=h*(.52+.36*rand(k,43));
   const g=z.createRadialGradient(x,y,0,x,y,PX*.34);g.addColorStop(0,'#ff8a35c8');g.addColorStop(1,'#ff5a1a00');
   z.fillStyle=g;z.fillRect(x-PX*.4,y-PX*.4,PX*.8,PX*.8)
  }
  // The foot of the wall sits in its own shade.
  const foot=z.createLinearGradient(0,h*.7,0,h);foot.addColorStop(0,'#141a3a00');foot.addColorStop(1,'#141a3a8c');
  z.fillStyle=foot;z.fillRect(0,h*.6,w,h*.4);
  // Coping stones, then whatever grows or settles over the edge.
  for(let k=0;k<n*2;k++){
   const x=k*PX*.5;
   z.fillStyle=shade;round(z,x,top-PX*.13,PX*.5-1,PX*.25,4);z.fill();
   z.fillStyle=cap;round(z,x,top-PX*.17,PX*.5-1,PX*.21,4);z.fill();
   z.fillStyle='#ffffff66';z.fillRect(x+3,top-PX*.155,PX*.5-8,2)
  }
  if(i===5){
   z.fillStyle='#fff';z.beginPath();z.moveTo(0,top-PX*.2);
   for(let k=0;k<=n*4;k++)z.quadraticCurveTo((k+.5)*PX*.25,top+PX*(.02+.16*rand(k,5)),(k+1)*PX*.25,top-PX*.06);
   z.lineTo(w,top-PX*.24);z.lineTo(0,top-PX*.24);z.fill();
   z.fillStyle='#c9e6ffcc';
   for(let k=0;k<n*3;k++){const x=(k+.5*rand(k,8))*PX*.33,l=PX*(.14+.3*rand(k,9));z.beginPath();z.moveTo(x,top);z.lineTo(x+5,top);z.lineTo(x+2.5,top+l);z.fill()}
  }else if(i!==2&&i!==7)for(let k=0;k<n*5;k++){
   const x=rand(k,21)*w,l=PX*(.12+.42*rand(k,22)**2);
   for(let j=0;j<4;j++){z.fillStyle=j%2?trim:trim+'c0';z.beginPath();z.ellipse(x+3*Math.sin(k+j),top-PX*.1+l*j/3.4,4.6-j*.7,3.4,k,0,7);z.fill()}
  }
  if(i===7||i===2||i===4)for(let k=0;k<n;k++){// inlaid discs or rivets
   const x=(k+.5)*PX,y=top+PX*.44;
   z.fillStyle=shade;z.beginPath();z.arc(x,y,7,0,7);z.fill();z.fillStyle=trim;z.beginPath();z.arc(x,y-.8,5.4,0,7);z.fill();
   z.fillStyle='#ffffff90';z.beginPath();z.arc(x-1.6,y-2.4,1.6,0,7);z.fill()
  }
  // Square piers finish a wall beside a stair or an open slope.
  for(const [on,x] of [[left,0],[right,w-PX*.34]])if(on){
   const g=z.createLinearGradient(x,0,x+PX*.34,0);g.addColorStop(0,light);g.addColorStop(.5,base);g.addColorStop(1,shade);
   z.fillStyle=g;z.fillRect(x,top-PX*.12,PX*.34,h-top+PX*.12);
   z.strokeStyle=shade;z.lineWidth=1;for(let r=1;r<4;r++){z.beginPath();z.moveTo(x,top+r*course);z.lineTo(x+PX*.34,top+r*course);z.stroke()}
   z.fillStyle=shade;round(z,x-1,top-PX*.27,PX*.34+2,PX*.2,3);z.fill();
   z.fillStyle=cap;round(z,x-1,top-PX*.3,PX*.34+2,PX*.17,3);z.fill();
   z.fillStyle=foot;z.fillRect(x,h*.6,PX*.34,h*.4)
  }
  boards.set(key,el);
  if(boards.size>90)boards.delete(boards.keys().next().value);
  return el
 }
 function wall(p,X,Y,view,u){
  const im=board(S.i,p.wall,p.left,p.right,p.seed),row=p.y+.5,s=view?view.scale(row):u;
  const w=p.wall*s,h=w*im.height/im.width,x=X(p.x,row),y=Y(row);
  c.drawImage(im,Math.floor(x-w/2),Math.floor(y-h),Math.ceil(w)+1,Math.ceil(h)+1)
 }
 // ---- ground paint, baked into the cached terrain sections ----
 function stairs(z,x,y,i){
  const [base,light,shade]=stone[i],a=x*R,b=y*R-R*.12,h=R*1.3,n=5;
  for(let k=0;k<n;k++){
   const t=b+h*k/n,d=h/n;
   z.fillStyle=k%2?base:light;z.fillRect(a,t,R,d);
   z.fillStyle='#ffffff70';z.fillRect(a,t,R,1.1);
   z.fillStyle=shade;z.fillRect(a,t+d*.66,R,d*.34);
   z.fillStyle='#1a183a38';z.fillRect(a,t+d*.88,R,d*.12)
  }
  for(const d of [-1,1])if(townPlans.token(x+d,y)==='#'){
   const g=z.createLinearGradient(d<0?a:a+R,0,d<0?a+R*.45:a+R*.55,0);
   g.addColorStop(0,'#15173a88');g.addColorStop(1,'#15173a00');z.fillStyle=g;z.fillRect(a,b,R,h)
  }
 }
 function ice(z,x0,y0,span){
  const on=(x,y)=>townPlans.token(x,y)==='i',cells=[];
  for(let y=y0-1;y<=y0+span;y++)for(let x=x0-1;x<=x0+span;x++)if(on(x,y))cells.push([x,y]);
  if(!cells.length)return;
  z.save();
  // One joined outline: a snow bank, a blue lip, then clear ice.
  const lake=new Path2D();for(const [x,y] of cells){lake.moveTo((x+.5)*R+R*.92,(y+.5)*R);lake.arc((x+.5)*R,(y+.5)*R,R*.92,0,7)}
  z.lineJoin='round';
  for(const [grow,bank,col] of [[34,'#ffffff66'],[24,'#ffffffe0'],[13,'#7fb2dc'],[6,'#a6d6f8','#a6d6f8']]){
   z.strokeStyle=bank;z.lineWidth=grow;z.stroke(lake);if(col){z.fillStyle=col;z.fill(lake,'nonzero')}
  }
  z.beginPath();for(const [x,y] of cells){z.moveTo((x+.5)*R+R*.96,(y+.5)*R);z.arc((x+.5)*R,(y+.5)*R,R*.96,0,7)}z.clip();
  for(const [x,y] of cells){
   const r=rd(x*3,y+5),a=x*R,b=y*R;
   z.strokeStyle='#ffffff'+(r>.5?'a0':'55');z.lineWidth=.8+r;z.beginPath();
   z.moveTo(a+r*30,b+4);z.quadraticCurveTo(a+18,b+10+r*12,a+30-r*20,b+30);z.stroke();
   if(r>.62){z.strokeStyle='#5f9fd070';z.lineWidth=.8;z.beginPath();z.moveTo(a,b+r*20);z.lineTo(a+12,b+14);z.lineTo(a+20,b+8+r*9);z.lineTo(a+34,b+18);z.stroke()}
   if(r<.26){z.strokeStyle='#fff';z.lineWidth=.7;z.beginPath();z.arc(a+16,b+16,7+r*18,r*9,r*9+3.6);z.stroke()}
  }
  z.restore()
 }
 // Dressed stone where a street meets a canal, a basin or a pool. The far
 // bank shows its face; the near bank only its coping.
 function quay(z,x,y,i){
  const [base,light,shade,cap]=stone[i],a=x*R,b=y*R,dry=(u,v)=>{const k=townPlans.token(u,v,i);return k!=='~'&&k!==' '&&k!=='='&&k!=='P'};
  if(dry(x,y-1)){
   const g=z.createLinearGradient(0,b,0,b+R*.62);g.addColorStop(0,light);g.addColorStop(.3,base);g.addColorStop(1,shade);
   z.fillStyle=g;z.fillRect(a-.5,b-3,R+1,R*.55);
   z.fillStyle=shade+'a0';for(let k=0;k<3;k++)z.fillRect(a+R*(k/3+.12*(k%2)),b+2+k%2*6,1,7);z.fillRect(a,b+8,R,1);
   z.fillStyle='#07193a70';z.fillRect(a-.5,b+R*.42,R+1,R*.14);
   z.fillStyle='#e9ffff90';z.fillRect(a-.5,b+R*.55-2,R+1,1.4)
  }
  const slab=(px,py,w,h)=>{z.fillStyle=shade;z.fillRect(px,py+1.6,w,h);z.fillStyle=cap;z.fillRect(px,py,w,h);z.fillStyle='#ffffff80';z.fillRect(px+1,py+.6,w-2,1)};
  for(const n of [0,1]){
   if(dry(x,y-1))slab(a+n*R/2+.5,b-8,R/2-1,7);
   if(dry(x,y+1))slab(a+n*R/2+.5,b+R-1,R/2-1,7);
   if(dry(x-1,y))slab(a-7,b+n*R/2+.5,7,R/2-1);
   if(dry(x+1,y))slab(a+R,b+n*R/2+.5,7,R/2-1)
  }
 }
 function paint(z,x,y,span,i){
  const cx=hubs[i];
  if(!townPlans.plan(i)||x>cx+14||x+span<cx-14||y+span<36||y>54)return;
  ice(z,x,y,span);
  for(let v=y-2;v<=y+span+1;v++)for(let u=x-1;u<=x+span;u++){
   const k=townPlans.token(u,v,i);
   if(k==='~'&&townPlans.plan(i).quay)quay(z,u,v,i);
   if(k==='_')stairs(z,u,v,i);
   else if(k==='#'){
    // Shade thrown onto the lower street, and a worn verge along the top.
    const g=z.createLinearGradient(0,(v+.9)*R,0,(v+2)*R);
    g.addColorStop(0,'#16183c94');g.addColorStop(.5,'#16183c38');g.addColorStop(1,'#16183c00');
    z.fillStyle=g;z.fillRect(u*R-.5,(v+.9)*R,R+1,R*1.15)
   }
  }
 }
 function medal(i){
  const p=townPlans.plan(i);
  return p?p.medal&&p.medal[2]?[hubs[i]+p.medal[0],p.medal[1],p.medal[2]]:null:[hubs[i],42,4.25]
 }
 return {wall,paint,medal,stone}
})();

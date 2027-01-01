// The ground each keeper holds, for the seven regions past Sunvale. Every town file
// calls raiseLair() with its own kit, so a lair is painted in its town's materials
// and merges into the same few draws. gates.js keeps the colliders, the lamps and
// the plain version that shows until the town loads.
// Local axes: x to the right, z towards the town. The keeper stands about 5 m out.
import * as T from './three.js'
import {horn,slab,beam,sheet,carve,lay,moving} from './carve.js'
import {lairAt,gateAt} from './gates.js'
import {side} from './places.js'
import {doors} from './doors.js'
import {haunt} from './haunts.js'
import {calm} from './settings.js'
import {breath} from './joiner.js'
const {PI,sin,cos,max,min,abs,floor,hypot,atan2,sqrt}=Math,TAU=PI*2
const both=f=>[-1,1].flatMap(f),seeded=n=>abs(sin(n*127.1+3.7)*43758.5)%1
const COURT=[46,-40],WIDE=11.2,STEP=[-45,-40.5],NEAR=7.4
// How much of a keeper's court lies at a place, 0 to 1, measured from its region's middle.
const worn=(u,v,[a,b],wide)=>{
 const d=hypot(u-a,v-b);if(d>wide+2)return 0
 const t=max(0,min(1,(wide-d+.7*sin(u*1.4+sin(v)*2)*sin(v*1.6+u*.5)+.3*sin(u*4+v*3))/1.6));return t*t*(3-2*t)
}
// The lair's court, and the smaller one before the dungeon door.
// Where nothing wild may stand: round the lair, and from the dungeon door out towards the town.
export const cleared=(k,u,v)=>{u*=side(k);if(u>0)return hypot(u-46,v+38)<15;const t=max(0,min(1,((u+48)*9+(v+47)*20)/481));return hypot(u+48-9*t,v+47-20*t)<12}
export const court=(k,u,v)=>(u*=side(k))>0?worn(u,v,COURT,WIDE):worn(u,v,STEP,NEAR)
// A bench to work at: put() and lathe() in the lair's own axes, resting on the slope.
function bench(j,h,[CX,CZ],spot){
 const x=CX+spot[0],z=CZ+spot[1],a=spot[2],c=cos(a),d=sin(a),y=h(x,z),world=(m,n)=>[x+m*c+n*d,z+n*c-m*d]
 const low=(m,n)=>h(...world(m,n))-y
 const here=(m=0,n=0,ry=0,s=1,up=0)=>{const [X,Z]=world(m,n);j.eave=null;return j.frame(X,h(X,Z)+up,Z,a+ry,s)}
 return {world,low,here,a,y,at:(m,k,n)=>{const [X,Z]=world(m,n);return [X,y+k,Z]}}
}
const arch=(points,r0,r1,o)=>horn(points,r0,r1,o)
const ball=(r,x,y,z,sx=1,sy=1,sz=1,w=10,v=7)=>new T.SphereGeometry(r,w,v).scale(sx,sy,sz).translate(x,y,z)
const lump=(r,x,y,z,sx=1,sy=1,sz=1,k=0)=>{const g=new T.IcosahedronGeometry(r,1).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),f=1+.16*sin(X*2.3/r+k)*sin(Y*2.9/r+k*2)+.12*sin(Z*3.1/r+k*3);P.setXYZ(i,X*f*sx,Y*f*sy,Z*f*sz)}g.translate(x,y,z);g.computeVertexNormals();return g}
// Lifts a shape by turning it about its own middle, then setting it down.
const set=(g,x,y,z,rx=0,ry=0,rz=0)=>g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
// A chain of links from one point to another, sagging in the middle.
const chain=(a,b,sag=.6,r=.09)=>horn([a,[(a[0]*3+b[0])/4,(a[1]*3+b[1])/4-sag*.75,(a[2]*3+b[2])/4],[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2],[(a[0]+b[0]*3)/4,(a[1]+b[1]*3)/4-sag*.75,(a[2]+b[2]*3)/4],b],t=>r*(1+.75*(floor(t*40)%2)),r,{rings:28,sides:4})

const make={
 // Copperwood. The Hart has shed its crown here every autumn for a thousand years. The
 // last pair stands as an arch, and its kiln fire hangs from the points.
 1:{
  parts(kit){
   const C='Copper',g=[],hot='#ffc890'
   for(const e of [-1,1]){
    const main=[[e*2.3,-.8,-5.4],[e*4.4,2.2,-6.1],[e*7.3,6,-6.6],[e*8.1,10.4,-6],[e*6.2,14.4,-5],[e*2.9,16.8,-4.3],[e*.9,16.9,-4]]
    g.push([horn(main,t=>1.15*(1-t)**.62+.1,0,{rings:26,sides:9,bands:5}),C,3,'#ffffff'])
    for(let k=0;k<3;k++)g.push([ball(1.2,e*(2.3+k*.5),.1+k*.45,-5.4-k*.2,1.3-k*.18,.42,1.3-k*.18,10,5),C,3,'#c98a5c'])
    // Tines, longest at the shoulder.
    for(const [i,to,r] of [[1,[[e*3.1,3.7,-3.9],[e*1.9,6.2,-3]],.55],[2,[[e*9.8,6.6,-5.6],[e*12.2,8.9,-4.3],[e*12.8,11.6,-3.9]],.7],[2,[[e*5.6,7.8,-4.4],[e*4.7,10.6,-3.4]],.5],[3,[[e*10.6,11.6,-5.2],[e*12.3,14.4,-4.4],[e*12.2,17.2,-4.2]],.62],[3,[[e*6.6,11.4,-3.8],[e*5.2,13,-2.6]],.42],[4,[[e*8.4,16.4,-4.6],[e*9.2,19.2,-4.6],[e*8.6,21.6,-4.8]],.52],[5,[[e*3.8,19.2,-4.2],[e*3.4,21.8,-4.6]],.42]])g.push([horn([main[i],...to],r,.05,{rings:9,sides:6}),C,3,hot])
   }
   // A brazier like an upturned kiln, hung on chains.
   g.push([new T.LatheGeometry([[0,6.4],[.7,6.5],[1.5,7.1],[1.95,8.2],[1.75,9],[2.1,9.1],[2.1,9.35],[1.6,9.4],[1.4,8.4]].map(([r,y])=>new T.Vector2(r,y)),14).translate(0,0,-4.2),C,3,'#d9966a'],[ball(1.35,0,8.7,-4.2,1,.55,1,10,6),'Flame',3,'#ff8a2a'])
   for(let k=0;k<7;k++){const a=k*TAU/7;g.push([horn([[sin(a)*.9,8.9,-4.2+cos(a)*.9],[sin(a+.5)*.8,10,-4.2+cos(a+.5)*.8],[sin(a+1)*.3,11.2+.7*(k%2),-4.2+cos(a+1)*.3]],.42,.02,{rings:5,sides:5}),'Flame',3,k%2?'#ff7a1e':'#ffc04a'],[horn([[sin(a)*1.9,8.6,-4.2+cos(a)*1.9],[sin(a)*2.5,9.6,-4.2+cos(a)*2.5],[sin(a)*2.3,10.5,-4.2+cos(a)*2.3]],.16,.02,{rings:4,sides:4}),C,3,hot])}
   for(const e of [-1,1])g.push([chain([e*2.05,9.2,-4.2],[e*5,15.3,-4.6],.5,.11),'Trim_Metal',3,'#6b5a58'])
   g.push([chain([0,9.3,-6.2],[0,16.8,-4.1],.1,.11),'Trim_Metal',3,'#6b5a58'])
   // Little bells and leaves of beaten copper hang from the points.
   for(const [k,[x,y,z]] of [[12.8,11.4,-3.9],[12.2,17,-4.2],[8.6,21.3,-4.8],[4.7,10.5,-3.4],[9.8,6.5,-5.6],[3.4,21.6,-4.6],[5.2,12.9,-2.6]].entries())for(const e of [-1,1]){const l=1+.9*seeded(k+e);g.push([horn([[e*x,y,z],[e*x,y-l,z]],.035,.035,{rings:1,sides:3}),'Trim_Metal',3,'#6b5a58'],[new T.ConeGeometry(.34,.7,7).translate(e*x,y-l-.2,z),C,3,'#ffb878'])}
   carve(kit,'HartCrown',g)
   // One shed antler, lying where it fell.
   carve(kit,'Shed',[[horn([[0,.2,0],[1.3,.5,.3],[2.7,.75,.2],[3.9,1.5,-.2],[4.5,2.6,-.5]],.3,.04,{rings:12,sides:6}),C,3,'#e0a078'],...[[.9,[[.9,.35,.2],[1.1,1.3,.8],[1.2,2.1,.9]]],[1.8,[[1.9,.6,.3],[2.2,1.8,.1],[2.1,2.8,-.1]]],[2.8,[[2.8,.75,.2],[3.4,1.5,1],[3.7,2.3,1.2]]]].map(({1:p})=>[horn(p,.2,.03,{rings:6,sides:5}),C,3,hot])])
   // A trunk rubbed bare, bound in copper so it would last another autumn.
   const p=[[new T.LatheGeometry([[1.3,-.6],[1,.2],[.8,1.2],[.66,2.6],[.72,3.8],[.5,4.5],[0,4.3]].map(([r,y])=>new T.Vector2(r,y)),11),'WoodTrim',3,'#a06a48']]
   for(let k=0;k<5;k++)p.push([horn([[sin(k*TAU/5)*.7,.7,cos(k*TAU/5)*.7],[sin(k*TAU/5+.3)*1.3,.1,cos(k*TAU/5+.3)*1.3],[sin(k*TAU/5+.4)*2.1,-.6,cos(k*TAU/5+.4)*2.1]],.36,.1,{rings:5,sides:5}),'WoodTrim',3,'#8c5a3c'])
   {const pts=[];for(let k=0;k<=16;k++){const a=k*.95;pts.push([sin(a)*(.98-.016*k),.8+k*.19,cos(a)*(.98-.016*k)])}p.push([horn(pts,.13,.1,{rings:44,sides:5,flat:1.6}),C,3,'#ffffff'])}
   for(const [k,a] of [.6,2.7,4.8].entries())p.push([horn([[sin(a)*.5,3.9-k*.3,cos(a)*.5],[sin(a)*1.6,4.7-k*.3,cos(a)*1.6],[sin(a)*2,6-k*.3,cos(a)*2]],.24,.03,{rings:6,sides:5}),C,3,hot],[horn([[sin(a)*1.6,4.7-k*.3,cos(a)*1.6],[sin(a+.35)*2.5,5.2-k*.3,cos(a+.35)*2.5]],.15,.03,{rings:4,sides:4}),C,3,hot])
   carve(kit,'Rubbed',p)
  },
  place({j,b,kit}){
   b.here();j.put('HartCrown')
   for(const [m,n,s,r] of [[-8.4,-2.5,1,0],[8.6,-3.4,1.15,2],[-7.6,4.6,.8,4],[8.2,4.4,.9,1]]){b.here(m,n,r,s);j.put('Rubbed')}
   for(const [m,n,r,s] of [[-4.6,2.6,.4,.8],[4.2,.2,2.7,.8],[-9.6,1.2,1.2,1],[10.6,.6,3.6,1.1],[-5.4,-8.2,.2,1.2],[5.8,-8.4,3,1.2]]){b.here(m,n,r,s);j.put('Shed')}
   for(let k=0;k<8;k++){const e=k%2?1:-1,m=e*(2.6+seeded(k)*2.6),n=-4.4-seeded(k+9)*2.4;b.here(m,n,k,1);j.put('Boulder',0,-.25,0,k,{s:.45+.35*seeded(k+4)})}
  },
  floor:['#8a4a2c','#c9824a','#ffb35e',`float leaf=smoothstep(.35,.1,abs(fract(a*4./6.2832+.5*sin(r*1.6)*.12)-.5)*r*.8)*step(3.2,r)*step(r,8.4);mark=max(mark,leaf*.8);`]
 },
 // Frostmere. A wave froze as it broke over Skeld's throne, longship prows and all.
 2:{
  parts(kit){
   const I='Ice',S='Snow',g=[],line=new T.CatmullRomCurve3([[-1,-13],[4,-12.2],[8.6,-12.6],[12.6,-11.8],[14.8,-8.8],[14,-5.6],[11.6,-4.2]].map(([y,z])=>new T.Vector3(0,y,z)))
   // The wave bends round the throne, tallest in the middle. Ridges run up its face.
   const wave=(u,v,d=0)=>{const x=(u-.5)*2,p=line.getPoint(v),tall=(1-.52*abs(x)**1.7)*(1+.07*sin(x*9)+.05*sin(x*23)),r=.28*sin(x*26+v*3)*sin(v*PI);return [x*11.4,p.y*tall-(1-tall)*1.2,p.z+5.4*x*x+r-d*(1-v*.75)]}
   g.push([sheet((u,v)=>wave(u,v),30,14,{flip:true}),I,3,'#b8ecff'],[sheet((u,v)=>wave(u,v,1.7),24,9,{}),I,3,'#5cb4e4'])
   // Foam along the lip, and icicles where it dripped.
   for(let k=0;k<25;k++){const u=.02+k*.96/24,p=wave(u,1),r=.62+.3*seeded(k);g.push([lump(r,p[0],p[1],p[2],1.15,.95,1,k),S,3],[lump(r*.7,p[0]+.4,p[1]+.55,p[2]-.5,1.2,.9,1.1,k+3),S,3]);const l=1+2.6*seeded(k*3+1);g.push([horn([[p[0],p[1],p[2]],[p[0]+.05,p[1]-l*.5,p[2]],[p[0],p[1]-l,p[2]]],.24,.01,{rings:2,sides:5}),I,3,'#e2faff'])}
   for(let k=0;k<11;k++){const u=k/10,p=wave(u,0);g.push([lump(1.3,p[0],.1,p[2]+.8,1.4,.6,1,k),S,3])}
   // The high seat: three steps, broad arms and a fan of clear blades.
   for(const [w,y,d,z,m,c] of [[7.4,.1,5.6,-5.9,'RockTrim','#9fc0d8'],[6,.7,4.4,-6.3,S],[4.8,1.25,3.6,-6.6,'RockTrim','#b4d2e6'],[2.6,1.95,2.4,-6.6,I,'#8fdcff']])g.push([new T.BoxGeometry(w,.75,d).translate(0,y,z),m,3,c])
   for(const e of [-1,1])g.push([new T.BoxGeometry(.75,1.5,2.8).translate(e*1.75,2.5,-6.6),I,3,'#a8e6ff'],[lump(.62,e*1.75,3.4,-5.5,1,.7,1.1,e),S,3])
   for(let k=-4;k<=4;k++){const l=6.6-.85*abs(k)-.5*(abs(k)%2);g.push([slab([[-.42,0],[.42,0],[.5,l*.62],[0,l],[-.5,l*.62]],.3,.14).rotateZ(-k*.17).translate(k*.34,2,-7.9+.05*abs(k)),I,3,k%2?'#6cc8f4':'#d6f6ff'])}
   g.push([new T.OctahedronGeometry(.8,0).scale(1,1.4,.6).translate(0,6.1,-7.35),I,3,'#ffffff'])
   carve(kit,'WaveSeat',g)
   // A dragon prow, caught mid-lunge.
   const W='WoodTrim',p=[[horn([[0,-1.2,-2.4],[0,1,-1.6],[0,3.6,-.9],[0,6,-.2],[0,7.4,1],[0,7.3,2.2]],t=>.86-.36*t,.5,{rings:15,sides:8,bands:3}),W,3,'#8c6248'],[horn([[0,7.6,1.5],[0,7.6,2.7],[0,7.1,3.9]],.66,.34,{rings:6,sides:7}),W,3,'#9c6e4e'],[horn([[0,6.9,1.6],[0,6.3,2.7],[0,6.2,3.5]],.4,.16,{rings:5,sides:6}),W,3,'#7a5238']]
   for(const e of [-1,1]){p.push([ball(.2,e*.46,7.85,2.5),I,3,'#ffffff'],[horn([[e*.35,8.05,2],[e*.8,8.9,1.4],[e*.9,9.8,.5]],.24,.03,{rings:5,sides:5}),'RockTrim',3],[horn([[0,1.6,-1.3],[e*1.5,1.2,-2],[e*2.9,.2,-3.4]],.3,.3,{rings:4,sides:5}),W,3,'#7a5238']);for(let k=0;k<3;k++)p.push([new T.ConeGeometry(.09,.45,5).rotateX(PI).translate(e*.3,6.75,2.6+k*.4),'RockTrim',3])}
   for(let k=0;k<8;k++){const t=k/8;p.push([horn([[0,1.5+t*5.6,-2+t*1.7],[0,2+t*5.6,-2.7+t*1.6],[0,2.7+t*5.6,-2.9+t*1.4]],.26,.03,{rings:3,sides:4,flat:.5}),'Gold',3])}
   for(let k=0;k<4;k++){const a=1.5*k;p.push([new T.OctahedronGeometry(1,0).scale(.55,1.5+.4*(k%2),.55).rotateZ(.4*sin(a)).rotateX(.4*cos(a)).translate(sin(a)*1,.5,-1.3+cos(a)*1),I,3,'#a8e6ff'])}
   p.push([lump(.6,0,8,1.4,1,.6,1.4,1),S,3],[lump(.8,0,.2,-.2,1.6,.5,1.4,2),S,3]);carve(kit,'Prow',p)
   // A knight who came to unseat it, held to the chest in ice, the lance still up.
   const M=S,n=[[ball(.62,0,2.3,0,1,1.1,.75),M,3,'#6f88ac'],[new T.LatheGeometry([[.36,3.05],[.4,3.35],[.36,3.75],[.2,4],[0,4.08]].map(([r,y])=>new T.Vector2(r,y)),10),M,3,'#86a0c4'],[new T.BoxGeometry(.5,.09,.1).translate(0,3.5,.36),I,3,'#ffffff'],[beam([1,-.2,.4],[1.3,7,.1],.15),W,3,'#8c6248'],[new T.OctahedronGeometry(.24,0).scale(1,2.6,.5).translate(1.33,7.5,.1),M,3,'#c0d0e0'],[horn([[.55,2.75,0],[1,2.3,.3],[1.07,1.9,.45]],.22,.17,{rings:4,sides:6}),M,3,'#6f88ac'],[horn([[-.55,2.75,0],[-.95,2.1,.2],[-.6,1.6,.6]],.22,.17,{rings:4,sides:6}),M,3,'#6f88ac']]
   for(const e of [-1,1])n.push([ball(.36,e*.66,2.82,0,1.1,.8,1,8,5),M,3,'#9ab2d2'],[horn([[e*.3,3.75,0],[e*.7,4.05,0],[e*.75,4.6,.1]],.13,.02,{rings:4,sides:5}),'RockTrim',3])
   for(let k=0;k<8;k++){const a=k*TAU/8+.3,l=1.3+.9*seeded(k*2);n.push([new T.OctahedronGeometry(1,0).scale(.48,l,.48).rotateX(.3*cos(a)).rotateZ(-.3*sin(a)).translate(sin(a)*.72,.5,cos(a)*.72),I,3,k%2?'#8fdcff':'#c8f2ff'])}
   n.push([lump(1.1,0,0,0,1.5,.32,1.4,1),S,3],[slab([[0,0],[1.9,-.25],[1.5,-1],[1.95,-1.7],[0,-1.5]],.05,0).translate(1.3,6.6,.12),S,3,'#3f7fd0']);carve(kit,'Frozen',n)
   // Spears and a round shield, planted in the snow by those who followed.
   const q=[[beam([0,-.6,0],[.5,6.6,-.2],.17),W,3,'#8c6248'],[new T.OctahedronGeometry(.26,0).scale(1,2.8,.5).translate(.53,7.1,-.2),M,3,'#c0d0e0'],[slab([[0,0],[2.1,-.2],[1.7,-1.3],[2.2,-2.6],[0,-2.2]],.05,0).translate(.45,6.1,-.1),S,3,'#3566b8'],[lump(1,0,0,.2,1.5,.4,1.3,3),S,3]]
   q.push([set(new T.CylinderGeometry(.95,.95,.14,14),1.1,.85,.8,PI/2-.25,0,0),W,3,'#4f86b8'],[set(new T.TorusGeometry(.95,.1,5,16),1.1,.85,.8,-.25,0,0),M,3,'#c0d0e0'],[ball(.26,1.1,.87,.9),'Gold',3]);carve(kit,'Planted',q)
  },
  place({j,b}){
   b.here();j.put('WaveSeat');for(const e of [-1,1])j.put('Prow',e*4.5,-.1,-7.2,-e*.32,{s:[e*1.05,1.05,1.05]})
   for(const [m,n,r] of [[-4.6,-2.6,.4],[4.8,-1.8,-.5],[5.6,5.4,2.6]]){b.here(m,n,r,1.02);j.put('Frozen')}
   for(const [m,n,r] of [[-7.6,-3.4,.2],[7.4,-4,3],[-9,2,.5],[9,1.6,2.6],[-6.4,6,.1]]){b.here(m,n,r);j.put('Planted')}
  },
  floor:['#6f9cc0','#d8eefa','#8fe4ff',`float rune=smoothstep(.06,.03,abs(abs(fract(a*8./6.2832)-.5)-.02*r*step(.5,fract(r*1.7))-.12))*smoothstep(8.3,8.5,r)*smoothstep(9.7,9.5,r);mark=max(mark,rune);`]
 },
 // Starfall. Vesper's perch is the old moon itself, resting between two folded wings.
 3:{
  parts(kit){
   const M='Moonstone',N='Night',S='Star',G='Gold',g=[]
   g.push([new T.LatheGeometry([[4.6,-.8],[4.5,.3],[4.1,.5],[4,1.1],[3.3,1.3],[3.2,2],[2.4,2.3],[1.4,3.4],[1.2,4.4],[0,4.4]].map(([r,y])=>new T.Vector2(r,y)),24).translate(0,0,-7),N,3,'#8f86ff'])
   for(const [r,y] of [[4.3,.42],[3.65,1.22],[2.8,2.18]])g.push([new T.TorusGeometry(r,.13,5,36).rotateX(PI/2).translate(0,y,-7),G,3])
   // The cradle moon: thick at the foot, two bright horns at the top, seas and craters on its face.
   const R=6.2,c=[0,9.6],outer=[],inner=[];for(let k=0;k<=26;k++){const a=2.45+k/26*(TAU-4.9)*-1-0,w=PI-(k/26-.5)*2*2.5;outer.push([sin(w)*R,cos(w)*R])}for(let k=0;k<=22;k++){const w=PI+(k/22-.5)*2*2.06;inner.push([sin(w)*4.72*(-1)*-1,cos(w)*4.72+1.95])}
   g.push([slab([...outer,...inner.map(([x,y])=>[x,y])],1.5,.3).translate(...c,-7),M,3,'#ffffff'])
   for(const f of [-1,1])for(let k=0;k<9;k++){const w=PI+(k/8-.5)*3.3,r=5.35+.32*sin(k*4),q=.24+.42*seeded(k*3+2)*(1-abs(k/8-.5));g.push([set(new T.TorusGeometry(q,.11,5,12),sin(w)*r,9.6+cos(w)*r,-7+f*1.12),M,3,'#b9a6e8'])}
   for(const f of [-1,1])g.push([horn(outer.filter((_,k)=>k%2===0).map(([x,y])=>[x*.985,y*.985+9.6,-7+f*1.12]),.13,.13,{rings:34,sides:4}),G,3])
   // Wings of night, feather over feather, open behind it.
   for(const e of [-1,1])for(let row=0;row<3;row++)for(let k=0;k<9-row*2;k++){
    const t=k/8,a=.3+t*1.25,l=(14.5-3.8*row)*(1-.36*t),x=e*(3+t*2.2),y=4.6-1.6*t+row*.5,z=-8.5+row*.5+t*.2,w=.72-.08*row
    const f=slab([[-.25,0],[.25,0],[w*1.25,l*.55],[w*.72,l*.88],[0,l],[-w*.72,l*.86],[-w*1.25,l*.5]],.16,.08).rotateX(-.1).rotateZ(-e*a).translate(x,y,z);g.push([f,row===2?M:N,3,row===2?(k%2?'#e8dcff':'#cdb8ff'):row?'#a49cff':k%2?'#6f66e0':'#8a80f4'])
    if(!row)g.push([new T.OctahedronGeometry(.3,0).scale(1,1.5,.6).translate(x+e*sin(a)*l*.86,y+cos(a)*l*.86,z+.25),S,3])
   }
   for(const e of [-1,1])g.push([horn([[e*2,2.2,-8],[e*3.6,5.4,-7.8],[e*6.8,6.9,-7.7],[e*10.4,5.2,-7.9]],.95,.18,{rings:14,sides:8,bands:4}),G,3])
   carve(kit,'MoonPerch',g)
   const star=[];for(let k=0;k<8;k++){const a=k*TAU/8;star.push([new T.OctahedronGeometry(1,0).scale(k%2?.22:.3,k%2?1:1.75,.24).translate(0,k%2?.75:1.2,0).rotateZ(a),S,3,k%2?'#ffffff':undefined])}star.push([new T.IcosahedronGeometry(.75,1),S,3,'#ffffff']);carve(kit,'Eventide',star)
   // Phases of the moon on tall stems, each a night older than the last.
   for(let i=0;i<6;i++){const q=[],full=(i+.5)/6;q.push([new T.LatheGeometry([[1,-.5],[.95,.3],[.6,.5],[.42,.9],[.24,1.4],[.2,4.2],[.42,4.5],[.6,4.7],[0,4.8]].map(([r,y])=>new T.Vector2(r,y)),10),N,3,'#8f86ff'],[new T.TorusGeometry(.5,.1,4,12).rotateX(PI/2).translate(0,4.55,0),G,3])
    // Bright and dark sides share one ball.
    q.push([new T.SphereGeometry(1.15,14,10,0,PI*2*full).rotateY(PI*(1-full)-PI/2).translate(0,6,0),M,3,'#ffffff'],[new T.SphereGeometry(1.04,14,10).translate(0,6,0),N,3,'#5a50c8'],[new T.TorusGeometry(1.6,.1,5,24).translate(0,6,0),G,3]);for(let k=0;k<3;k++){const a=k*TAU/3+i;q.push([new T.OctahedronGeometry(.2,0).translate(sin(a)*1.6,6+cos(a)*1.6,0),S,3])}carve(kit,'Phase'+i,q)}
  },
  place({j,b,kit,h,group}){
   b.here();j.put('MoonPerch');let i=0
   for(let k=0;k<7;k++){const w=-1.9+k*.633,m=sin(w)*10,n=-1.4+cos(w)*-7.6;if(k===3)continue;b.here(m,n,-.35*sin(w),.92+.1*cos(w));j.put('Phase'+i++)}
   const s=moving(kit,'Eventide'),[x,y,z]=b.at(0,12.4,-7);s.position.set(x,y,z);s.rotation.y=b.a;group.add(s);const turn=new T.Object3D();turn.rotation.y=b.a
   return t=>{if(calm())return;s.position.y=y+.3*sin(t*.8);s.rotation.set(0,b.a+.5*sin(t*.35),t*.12)}
  },
  floor:['#3d2c7c','#a08be0','#a8e4ff',`{float c=length(m-vec2(0.,1.2)),d=length(m-vec2(0.,-.4));mark=max(mark,(smoothstep(6.7,6.5,c)*smoothstep(5.6,5.8,d))*.8);float s=smoothstep(.09,.04,abs(fract(a*12./6.2832)-.5)*r*.35)*smoothstep(8.4,8.6,r)*smoothstep(9.5,9.3,r);mark=max(mark,s);}`]
 },
 // Goldsteppe. A lion king of stone sinks in the sand, and its hoard spills from its mouth.
 4:{
  parts(kit){
   const R='RockTrim',G='Gold',J='Ruby',g=[],face='#ffd9a0',teal='#3fc4bc'
   const at=(x,y,z)=>[x,y,z-9.4]
   g.push([ball(5.2,0,6.4,-10,1,1.02,.86,18,13),R,4,face],[horn([at(0,8.8,3.4),at(0,7.2,4.4),at(0,5.7,5.9)],1.5,1.75,{rings:7,sides:12}),R,4,face],[ball(1.1,0,6.5,-3.3,1.25,.7,.7,10,7),R,3,'#8a4a34'])
   for(const e of [-1,1]){
    g.push([ball(1.75,e*1.35,5.1,-4.6,1.05,.85,1,12,8),R,4,'#ffe6bc'],[horn([at(e*.35,8.35,4.9),at(e*2,9.15,4.5),at(e*4.2,10,2.7)],.95,.35,{rings:8,sides:7}),R,4,face],[ball(1,e*2.1,7.9,-5.5,1.2,.5,.6,10,7).rotateZ(0),R,3,'#3a1c1a'],[ball(.62,e*2,7.92,-5.05,1.25,.5,.45,10,7),J,3,'#ffd070'],[ball(1.5,e*3.9,11.2,-9.4,1,1.2,.55,10,7),R,4,face],[ball(.9,e*3.95,11.1,-8.85,1,1.2,.4,8,6),R,3,'#c4743c'])
    // Fangs, and the dark painted lines of a king's face.
    g.push([horn([[e*1.75,4.6,-3.7],[e*1.8,3.4,-3.3],[e*1.7,2.1,-3.45]],.42,.04,{rings:6,sides:6}),R,3,'#fff4dc'],[horn([[e*1.35,7.2,-4.9],[e*2.5,7.05,-5.1],[e*3.6,6.2,-5.9],[e*3.8,4.6,-6.4]],.26,.12,{rings:9,sides:5}),R,3,teal],[horn([[e*1,8.6,-5.2],[e*2.1,9.1,-5.1],[e*3.3,8.6,-5.8]],.2,.1,{rings:7,sides:5}),R,3,'#2a6f78'])
    for(let k=0;k<3;k++)g.push([horn([[e*1.4,5.4-k*.35,-3.4],[e*3.6,5.6-k*.7,-3.3],[e*5.4,5-k*1,-4.2]],.09,.02,{rings:6,sides:3}),G,3])
   }
   // Mouth, full of gold and lit from inside.
   g.push([ball(2.5,0,3.1,-6.2,1.05,.85,.9,12,8),R,3,'#5a2a22'],[ball(3.3,0,.4,-4.6,1.15,.62,1.15,16,9),G,2],[ball(2.6,-2.6,.1,-3.9,1.2,.55,1,12,7),G,2,'#ffe08a'],[ball(2.7,2.7,0,-4.1,1.15,.6,1,12,7),G,2,'#ffcf6a'],[ball(1.9,.4,2.2,-5.4,1,.7,.9,12,7),G,2,'#fff0a8'])
   for(let k=0;k<46;k++){const w=k*2.4,r=.7+.62*sqrt(k)*1,x=sin(w)*r*1.15,z=-4.2+cos(w)*r*.8,y=max(.08,2.2-.42*r);g.push([set(new T.CylinderGeometry(.3,.3,.08,7),x,y+.1,z,.5*sin(k*3),0,.5*cos(k*5)),G,2,k%3?'#ffe08a':'#fff6c8'])}
   for(const [x,y,z,c,s] of [[-1.7,2.1,-3.3,'#ff8a8a',.55],[1.5,1.9,-2.9,'#8affea',.6],[.2,2.6,-3.5,'#ffd0ff',.5],[3.1,1.6,-3.4,'#9ad0ff',.5],[-3.4,1.4,-3,'#b0ff9a',.45]])g.push([new T.OctahedronGeometry(s,0).scale(1,1.3,1).translate(x,y,z),J,3,c])
   // The mane is a sun: gold rays over turquoise.
   for(let row=0;row<3;row++)for(let k=0;k<19;k++){const a=(k-9)/9*2.35+(row===1?.13:0),l=[7.4,5.8,4][row]*(1-.12*(k%2)),r=[4.2,4.3,4.5][row],w=[.95,.85,.8][row];g.push([slab([[-w*.7,0],[w*.7,0],[w,l*.45],[0,l],[-w,l*.45]],.35,.16).rotateX(-.16+.05*row).translate(0,r,0).rotateZ(-a).translate(0,6.4,-11.4+row*.75),row===1?R:G,3,row===1?teal:row?'#ffe08a':(k%2?'#ffc65a':'#e89a3a')])}
   g.push([horn([[-2.6,11.3,-5.9],[0,11.9,-5.3],[2.6,11.3,-5.9]],.42,.42,{rings:8,sides:6}),G,3],[new T.OctahedronGeometry(.75,0).scale(.8,1.35,.6).translate(0,11.6,-4.8),J,3,'#ffffff'])
   for(let k=0;k<7;k++){const x=(k-3)*2.7;g.push([ball(2,x,-.7,-8+abs(x)*.22,1.25,.75,1.1,9,6),R,4,'#ecc692'])}
   carve(kit,'SunkenKing',g)
   // Tribute: a jar, a chest of coins and a blade nobody came back for.
   carve(kit,'Tribute',[[new T.LatheGeometry([[0,0],[.5,.05],[.95,.9],[.8,1.7],[.4,2.1],[.6,2.45]].map(([r,y])=>new T.Vector2(r,y)),12),R,3,teal],[new T.TorusGeometry(.93,.07,4,16).rotateX(PI/2).translate(0,1,0),G,3],[new T.BoxGeometry(1.7,.9,1.1).translate(1.9,.45,.3),'WoodTrim',3,'#a8642e'],[ball(.75,1.9,.85,.3,1.05,.5,.65,9,6),G,2,'#ffe08a'],[set(new T.CylinderGeometry(.55,.55,1.7,9,1,false,0,PI),1.9,1.25,-.5,0,0,PI/2),'WoodTrim',3,'#a8642e'],...[1.2,1.9,2.6].map(x=>[new T.BoxGeometry(.14,.98,1.18).translate(x,.45,.3),G,3])])
   // Pillars with lion paws. One still carries its fire; the rest gave up.
   const drum=(y0,y1,r)=>{const g=new T.CylinderGeometry(r*.93,r,y1-y0,14,1).translate(0,(y0+y1)/2,0);return g},col=(H,top)=>{const q=[[new T.CylinderGeometry(1.35,1.5,.7,8).translate(0,.1,0),R,3,'#ffd9a0'],[new T.TorusGeometry(1.05,.2,5,18).rotateX(PI/2).translate(0,.6,0),G,3]];for(let y=.6;y<H;y+=1.55)q.push([drum(y,min(H,y+1.5),.98),R,3,floor(y)%2?'#ffe2b4':'#f2c88e']);for(let k=0;k<8;k++){const a=k*TAU/8;q.push([beam([sin(a)*.94,.8,cos(a)*.94],[sin(a)*.86,H-.1,cos(a)*.86],.16),R,3,k%2?teal:'#ffe6bc'])}
    if(top){q.push([new T.LatheGeometry([[.95,H-.1],[1.1,H+.3],[1.7,H+1.2],[1.75,H+1.4],[1.3,H+1.4],[0,H+1]].map(([r,y])=>new T.Vector2(r,y)),14),G,3],[ball(.9,0,H+1.4,0,1,.6,1,9,6),'Flame',3,'#ff9a3a']);for(let k=0;k<5;k++)q.push([horn([[sin(k*1.26)*.6,H+1.4,cos(k*1.26)*.6],[sin(k*1.26+.4)*.5,H+2.1,cos(k*1.26+.4)*.5],[0,H+2.7+.5*(k%2),0]],.3,.02,{rings:4,sides:5}),'Flame',3,k%2?'#ffd05a':'#ff8a2a'])}
    else q.push([lump(.95,.1,H+.05,0,1,.45,1,H),R,3,'#ecc692']);return q}
   carve(kit,'PillarTall',col(6.4,true));carve(kit,'PillarMid',col(4.8,false));carve(kit,'PillarLow',col(2.7,false))
   carve(kit,'PillarFallen',[0,1,2].flatMap(k=>[[set(drum(-.74,.74,.95),k*1.62,.55,.12*k,0,.1*k,PI/2),R,3,k%2?'#ffe2b4':'#f2c88e']]))
  },
  place({j,b}){
   b.here();j.put('SunkenKing')
   for(const [m,n,p] of [[-8.6,-4.6,'Tall'],[8.6,-5,'Tall'],[-9.2,3,'Low'],[9.2,2.6,'Mid']]){b.here(m,n,m);j.put('Pillar'+p)}
   b.here(6,5.9,.1);j.put('PillarFallen');for(const [m,n,r] of [[-6.2,-2.2,.7],[6,-2,2.6]]){b.here(m,n,r,.95);j.put('Tribute')}
  },
  floor:['#c08a48','#f4d49a','#ffd060',`float ray=smoothstep(.2,.02,abs(fract(a*16./6.2832)-.5)-.42*(1.-(r-3.2)/6.2))*step(3.2,r)*step(r,9.4);mark=max(mark,ray*.7);`]
 },
 // Thornwild. The first bloom of the forest, and the clawed roots that guard its seedlings.
 5:{
  parts(kit){
   const B='Bark',P='Bloom',S='Sap',g=[],F=[0,9.4,-9.6]
   const petal=(w,l,cup)=>sheet((u,v)=>{const s=(v-.5)*2,wide=w*sin(PI*min(1,u*.84+.09))**.62;return [s*wide,u*l,cup*l*(.34*u*u-.5*u**3)+s*s*wide*.16+.1*sin(s*5)*u]},10,10,{})
   // Three rings of petals lean out from a glowing heart.
   for(const [n,w,l,open,c,off,y] of [[8,3.3,8.2,.1,['#e2417e','#c92c6c'],0,-.5],[7,2.5,6,.42,['#ff78a8','#f25c94'],.4,0],[6,1.6,3.9,.8,['#ffc0d6','#ffa2c4'],.2,.5]])for(let k=0;k<n;k++){const a=k*TAU/n+off,q=petal(w,l,.55).rotateX(open);const m=new T.Matrix4().makeRotationZ(a);q.applyMatrix4(m).translate(F[0],F[1],F[2]+y);g.push([q,P,3,c[k%2]])}
   g.push([ball(1.5,F[0],F[1],F[2]+1.2,1,1,.7,12,8),S,3,'#fff3a0']);for(let k=0;k<13;k++){const a=k*2.4,r=.35*sqrt(k)*.9;g.push([horn([[F[0]+sin(a)*r*.6,F[1]+cos(a)*r*.6,F[2]+1.6],[F[0]+sin(a)*r,F[1]+cos(a)*r,F[2]+3],[F[0]+sin(a)*r*1.5,F[1]+cos(a)*r*1.5-.2,F[2]+3.9]],.1,.07,{rings:4,sides:4}),P,3,'#ffd05a'],[ball(.26,F[0]+sin(a)*r*1.5,F[1]+cos(a)*r*1.5-.2,F[2]+4,1,1,1,6,4),S,3,'#fff8b0'])}
   // Its stem, as thick as an oak, and leaves you could sleep on.
   g.push([horn([[.6,-1,-12.4],[-.6,3,-12.6],[0,6.2,-11.8],[0,8.3,-10.2]],1.7,.9,{rings:11,sides:9,bands:4}),B,3,'#6f9a4c'])
   for(let k=0;k<7;k++){const a=k*TAU/7+.2,q=petal(1.1,4.6,-.6).rotateX(1.7).applyMatrix4(new T.Matrix4().makeRotationZ(a)).translate(F[0],F[1],F[2]-.9);g.push([q,'Leaf',3,k%2?'#4f9a38':'#3c8434'])}
   for(const e of [-1,1])for(let k=0;k<3;k++){const q=petal(1.7,6.4,-.7).rotateX(.5+k*.35).rotateY(e*(1+.5*k)).translate(e*.8,1+k*1.3,-12.2);g.push([q,'Leaf',3,k%2?'#5aa83a':'#3f8f34'])}
   carve(kit,'FirstBloom',g)
   // Petals are deep at the throat and pale at the lip, with fine veins between.
   for(const q of kit.parts.get('FirstBloom'))if(q.m===P&&q.c)for(let k=0;k<q.p.length;k+=3){const x=q.p[k]-F[0],y=q.p[k+1]-F[1],d=hypot(x,y),t=min(1,d/8.4),v=(.5+.75*t*t)*(1+.1*sin(atan2(x,y)*46));q.c[k]*=min(1.25,v*1.12);q.c[k+1]*=v;q.c[k+2]*=v}
   // One clawed root. It rises, hooks over, and ends in a thorn.
   const c=[],curve=[[0,-1,0],[.5,2.6,-.5],[.3,6,-.4],[-.4,8.6,1],[-.7,9.4,3],[-.4,8.3,4.7]];for(let s=0;s<3;s++){const q=s*TAU/3;c.push([horn(curve.map(([x,y,z],i)=>{const t=i/5,r=.62*(1-t)+.08;return [x+sin(q+t*5)*r,y,z+cos(q+t*5)*r]}),.68,.09,{rings:18,sides:6}),B,3,['#8a6248','#a87850','#6f8a4a'][s]])}
   for(let k=0;k<9;k++){const t=.12+k*.09,p=new T.CatmullRomCurve3(curve.map(v=>new T.Vector3(...v))).getPoint(t),a=k*2.1,l=1.35-.09*k;c.push([horn([[p.x,p.y,p.z],[p.x+sin(a)*l*.7,p.y+.25,p.z+cos(a)*l*.7],[p.x+sin(a)*l,p.y+.8*l,p.z+cos(a)*l]],.27,.01,{rings:3,sides:5}),'RockTrim',3,'#ffe6c4'])}
   for(let k=0;k<5;k++){const a=k*TAU/5+.4;c.push([horn([[0,.8,0],[sin(a)*1.5,.4,cos(a)*1.5],[sin(a)*2.8,-.7,cos(a)*2.8]],.5,.14,{rings:5,sides:5}),B,3,'#8a6248'])}
   carve(kit,'Claw',c)
   // The nest, and seedlings with their eyes just open.
   const n=[];for(let k=0;k<22;k++){const a=k*TAU/22,b=a+.62,r=3.1+.25*(k%3),y=.15+.32*(k%4);n.push([horn([[sin(a)*r,y,cos(a)*r*.78],[sin((a+b)/2)*r*1.1,y+.25,cos((a+b)/2)*r*.86],[sin(b)*r,y+.1,cos(b)*r*.78]],.26,.17,{rings:3,sides:5}),B,3,k%3?'#8a6248':'#7fa04a'])}
   for(let k=0;k<5;k++){const a=k*TAU/5+PI,x=k?sin(a)*1.75:0,z=k?cos(a)*1.25:.1,s=k?.72+.12*(k%2):1.2;n.push([ball(1,x,1.15*s,z,.78*s,1.25*s,.78*s,10,8),S,3,k%2?'#d8ff9a':'#f4ffb0']);for(let q=0;q<5;q++){const w=q*TAU/5+k;n.push([horn([[x+sin(w)*.3*s,.1,z+cos(w)*.3*s],[x+sin(w)*.98*s,.9*s,z+cos(w)*.98*s],[x+sin(w)*.62*s,2.1*s,z+cos(w)*.62*s]],.32*s,.03,{rings:5,sides:5,flat:.5}),B,3,'#5f9a3c'])}for(const e of [-1,1])n.push([ball(.13*s,x+e*.27*s,1.35*s,z+.72*s,1,1.4,.6,6,5),B,3,'#241a10'])}
   carve(kit,'Cradle',n)
  },
  place({j,b}){
   b.here();j.put('FirstBloom');j.put('Cradle',0,0,-4.6)
   for(let i=0;i<7;i++){const w=-1.35+i*.45,m=sin(w)*7.1,n=-1.8-cos(w)*6.2;if(i===3)continue;b.here(m,n,atan2(-m,-4.6-n)*.9,i%2?1:1.12);j.put('Claw')}
   for(const [m,n,k] of [[-8,3,0],[8.3,2.4,1],[-5.6,6.6,2],[6.2,6.4,3]]){b.here(m,n,k,1);j.put('Clump'+k%3,0,.7,0,k,{s:1.5,tint:['#3f8f34','#5aa83a','#2f7a3c','#86bc3c'][k]});j.put('Clump'+(k+1)%3,.9,.5,-.3,k,{s:1,tint:'#6fb03a'});for(let q=0;q<4;q++)j.put('Flower',sin(q*1.6+k)*1.1,1.5+.35*sin(q*3),cos(q*1.6+k)*1.1,q,{s:.75,rx:.6*cos(q*1.6+k),rz:-.6*sin(q*1.6+k),tint:['#ff8fb4','#ffd05a','#c78cff'][(q+k)%3]})}
  },
  floor:['#3c5a2c','#86a858','#c8ff7a',`float rose=smoothstep(.16,.02,abs(fract(a*5./6.2832+floor(r*.55)*.5)-.5)*2.-.75+.12*sin(r*3.4))*step(3.1,r)*step(r,9.3);rose=rose*(1.-smoothstep(.0,.12,abs(fract(r*.55)-.5)-.44));mark=max(mark,rose*.5);`]
 },
 // Ashen Rift. The Bellows was built to serve this forge. Nobody told either of them to stop.
 6:{
  parts(kit){
   const I='Iron',S='Steel',L='Lava',G='Gold',H='#a8584a',g=[]
   // Boards of iron above and below the lung, and the dragon mouth it blows through.
   const board=(y,r,t)=>[[new T.CylinderGeometry(r,r*1.05,t,10).scale(1,1,.8).translate(0,y,-7.4),I,3,'#ffffff'],[new T.TorusGeometry(r*1.01,.2,5,10).rotateX(PI/2).rotateY(PI/10).scale(1,1,.8).translate(0,y,-7.4),G,3,'#d89a5a']]
   g.push(...board(.7,4.5,1.3))
   g.push([horn([[0,1.5,-4.4],[0,1.9,-3.1],[0,1.5,-1.9]],1.35,.95,{rings:6,sides:9}),I,3,'#d8c8d0'],[horn([[0,.75,-3.2],[0,.5,-2.4],[0,.45,-1.7]],.8,.5,{rings:4,sides:7}),I,3],[ball(.62,0,1.1,-2.1,1.1,.8,1,9,6),L,3,'#ffc070'])
   for(const e of [-1,1]){g.push([horn([[e*.7,2.4,-3.4],[e*1.5,3.4,-4],[e*1.7,4.8,-4.6]],.4,.04,{rings:6,sides:6}),S,3],[ball(.22,e*.66,2.25,-2.6),L,3,'#ffd05a'])
    for(let k=0;k<3;k++)g.push([new T.ConeGeometry(.13,.55,5).rotateX(PI).translate(e*(.35+.1*k),1,-1.6-.4*k),S,3])
    // Two stacks, hooped and hot, taller than any tower in Emberhold.
    g.push([new T.LatheGeometry([[2.1,-.8],[2.1,1.6],[1.6,2.2],[1.45,6],[1.35,10.5],[1.9,11.2],[1.95,13],[1.5,13.2],[1.3,12.2]].map(([r,y])=>new T.Vector2(r,y)),14).translate(e*5.2,0,-8.9),I,3,'#cfc2cc'],[ball(1.25,e*5.2,12.7,-8.9,1,.7,1,9,6),L,3,'#ffb060'])
    for(const y of [3,5.4,7.8,10.2])g.push([new T.TorusGeometry(1.52-.018*y,.17,5,16).rotateX(PI/2).translate(e*5.2,y,-8.9),G,3,'#d08a4a'])
    for(let k=0;k<6;k++){const a=k*TAU/6;g.push([horn([[e*5.2+sin(a)*1.7,12.6,-8.9+cos(a)*1.7],[e*5.2+sin(a)*2.5,13.7,-8.9+cos(a)*2.5],[e*5.2+sin(a)*2.2,15.2,-8.9+cos(a)*2.2]],.3,.03,{rings:5,sides:5}),S,3])}
    for(let k=0;k<3;k++)g.push([slab([[-.28,-.9],[.28,-.9],[.28,.7],[0,1],[-.28,.7]],.12,.02).translate(e*5.2,4.2+k*2.4,-7.42),L,3,k===1?'#ffd07a':'#ff9a4a'])
    // Pipes from stack to lung.
    g.push([horn([[e*5.2,6.8,-8],[e*4.6,7.4,-6.4],[e*3.9,4.4,-5.4],[e*3.4,1.4,-5.4]],.42,.42,{rings:12,sides:7,bands:3}),G,3,'#c47a44'])
   }
   // The hammer it was meant to lift, still hanging from the beam between the stacks.
   g.push([beam([-6.4,10.9,-8.9],[6.4,10.9,-8.9],1.1,.9),I,3],[beam([-5.6,11.55,-8.9],[5.6,11.55,-8.9],.5,1.2),G,3,'#c47a44'],[new T.BoxGeometry(5.2,2.4,2.5).translate(0,13.7,-8.9),I,3,'#e0d4da'],[beam([0,11.4,-8.9],[0,17.4,-8.9],.62),'WoodTrim',3,'#7b5a5c'])
   for(const e of [-1,1])g.push([new T.BoxGeometry(.5,2.8,2.9).translate(e*2.5,13.7,-8.9),G,3,'#d08a4a'],[slab([[-.16,-.85],[.16,-.85],[.16,.85],[-.16,.85]],.12,.02).rotateZ(e*.5).translate(e*.5,13.7,-7.62),L,3,'#ffc070'])
   carve(kit,'ForgeHeart',g)
   // The lung itself, pleat on pleat of scorched hide. It breathes.
   const p=[],fold=[];for(let k=0;k<=12;k++)fold.push([k%2?4.15-.05*k:3.15-.05*k,k*.36]);const lg=new T.LatheGeometry(fold.map(([r,y])=>new T.Vector2(r,y)),14).toNonIndexed();lg.computeVertexNormals();p.push([lg.scale(1,1,.8),'WoodTrim',3,'#d0563c']);for(let k=1;k<12;k+=2)p.push([new T.TorusGeometry(4.15-.05*k,.09,4,16).rotateX(PI/2).scale(1,1,.8).translate(0,k*.36,0),G,3,'#c47a44']);carve(kit,'Lung',p)
   carve(kit,'Lid',[...board(0,3.9,.7).map(([q,...r])=>[q.translate(0,0,7.4),...r]),[new T.CylinderGeometry(1.6,2.6,.8,10).scale(1,1,.8).translate(0,.7,0),I,3],[new T.TorusGeometry(1,.26,6,14).translate(0,1.9,0),S,3]])
   // A trough of fire on either side.
   const t=[[new T.BoxGeometry(2.9,1.5,6).translate(0,.5,0),'UnevenBrick',3,'#8d7f96'],[new T.BoxGeometry(3.2,.35,6.3).translate(0,1.35,0),I,3],[new T.BoxGeometry(2.2,.3,5.3).translate(0,1.5,0),L,3,'#ff9a4a']];for(let k=0;k<9;k++)t.push([lump(.42,(k%3-1)*.62,1.65,-2.2+k*.55,1,.8,1,k),k%2?I:L,2,k%2?undefined:'#ffd07a']);for(const e of [-1,1])for(const f of [-1,1])t.push([horn([[e*1.4,.6,f*2.8],[e*1.9,1.8,f*3.3],[e*1.6,3,f*3.4]],.36,.05,{rings:5,sides:5}),S,3]);carve(kit,'Trough',t)
   // An anvil with a horn, a hammer left lying on it, and lamp irons for the court.
   carve(kit,'GreatAnvil',[[new T.CylinderGeometry(1.15,1.5,1,8).translate(0,.3,0),'UnevenBrick',3,'#8d7f96'],[new T.CylinderGeometry(.65,1.05,.9,8).translate(0,1.2,0),I,3],[new T.BoxGeometry(2.8,.85,1.4).translate(.2,2,0),S,3],[horn([[-1.1,2.05,0],[-2.1,2.1,0],[-3,2.35,0]],.55,.05,{rings:5,sides:8}),S,3],[beam([.1,2.6,-.4],[2.6,3.5,.9],.22),'WoodTrim',3,'#7b5a5c'],[set(new T.BoxGeometry(1.5,.75,.75),.1,2.85,-.4,0,.7,.2),I,3,'#e0d4da'],[slab([[-.4,-.12],[.4,-.12],[.4,.12],[-.4,.12]],.06,0).rotateX(-PI/2).translate(.8,2.46,.3),L,3,'#ffc070']])
   const f=[[new T.LatheGeometry([[1.2,-.5],[1.1,.4],[.6,.7],[.45,2.4],[.95,3.2],[1.3,3.9],[1,3.9],[.8,3.5]].map(([r,y])=>new T.Vector2(r,y)),10),I,3,'#cfc2cc'],[ball(.85,0,3.75,0,1,.6,1,8,5),L,3,'#ff9a4a']];for(let k=0;k<4;k++){const a=k*PI/2+.4;f.push([horn([[sin(a)*1.1,3.4,cos(a)*1.1],[sin(a)*1.8,4.4,cos(a)*1.8],[sin(a)*1.4,5.5,cos(a)*1.4]],.24,.03,{rings:5,sides:5}),S,3],[horn([[sin(a)*.5,3.8,cos(a)*.5],[sin(a+.6)*.4,4.6,cos(a+.6)*.4],[0,5.2+.3*(k%2),0]],.3,.02,{rings:4,sides:5}),L,3,k%2?'#ffe08a':'#ffa04a'])}carve(kit,'FireIron',f)
  },
  place({j,b,kit,group}){
   b.here();j.put('ForgeHeart')
   for(const e of [-1,1]){b.here(e*6.4,-3);j.put('Trough');b.here(e*8.6,3.4,e);j.put('FireIron')}
   b.here(-4.6,4.8,.5);j.put('GreatAnvil')
   const lung=moving(kit,'Lung'),lid=moving(kit,'Lid');for(const o of [lung,lid]){o.rotation.y=b.a;group.add(o)}
   const set=q=>{lung.scale.y=q;lung.position.set(...b.at(0,1.3,-7.4));lid.position.set(...b.at(0,1.3+4.32*q+.3,-7.4))};set(1)
   return t=>{if(!calm()){const w=t*.32%1;set(w<.72?.78+.3*(w/.72)**.8:1.08-.3*((w-.72)/.28)**2)}}
  },
  floor:['#4a3440','#8a6470','#ff7a2a',`{float g8=abs(fract(a*8./6.2832)-.5);mark=max(mark,smoothstep(.02,.0,g8-.05)*step(3.,r)*step(r,9.8));float tooth=smoothstep(.02,.0,abs(fract(a*24./6.2832)-.5)-.22)*smoothstep(8.6,8.7,r)*smoothstep(9.9,9.8,r);mark=max(mark,tooth);}`]
 },
 // Dawnspire. The first turn of the maze lies under the Bull of Morning, sun between its horns.
 7:{
  parts(kit){
   const M='Marble',W='Plaster',G='Gold',D='Dawn',g=[],z=-7
   g.push([new T.LatheGeometry([[3.6,-.8],[3.5,.4],[3,.6],[2.9,1.6],[3.2,1.9],[2.6,2.2],[2.3,3]].map(([r,y])=>new T.Vector2(r,y)),20).translate(0,0,z),M,3],[new T.TorusGeometry(3.05,.16,5,26).rotateX(PI/2).translate(0,1.72,z),G,3])
   // Neck, brow, long muzzle: a bust carved from one hill.
   g.push([horn([[0,1.6,z-.6],[0,4.4,z-.9],[0,7.4,z-.5],[0,9.2,z+.3]],3.1,2.1,{rings:9,sides:14}),W,4],[ball(2.35,0,9.3,z+.7,1.05,.95,1,14,10),W,4],[horn([[0,9.2,z+1.6],[0,7.9,z+3.3],[0,6.5,z+4.3]],1.75,1.2,{rings:7,sides:12}),W,4],[ball(1.3,0,6.35,z+4.35,1.1,.8,.85,12,8),W,4,'#e8c8a0'],[horn([[0,10.7,z+1.7],[0,9,z+3.45],[0,7.4,z+4.6]],.42,.1,{rings:7,sides:5}),G,3],[set(new T.TorusGeometry(.62,.13,6,16),0,5.55,z+5.2,.3),G,3])
   for(const e of [-1,1]){
    g.push([ball(.3,e*.52,6.45,z+5.3,1,1.2,.6,7,5),M,3,'#7f96b4'],[ball(.5,e*1.5,8.75,z+2.75,.7,.75,1.1,9,6),D,3,'#ffffff'],[horn([[e*.4,9.15,z+3.5],[e*1.4,9.65,z+3.1],[e*2.4,9.5,z+1.9]],.42,.14,{rings:6,sides:6}),G,3],[horn([[e*1.9,9.4,z+.5],[e*3.4,9.3,z+.6],[e*4.6,8.3,z+.9]],.72,.08,{rings:7,sides:7,flat:.5}),W,3,'#f0dcc0'])
    const H=[[e*1.5,10.4,z+.4],[e*4.6,10.7,z+.2],[e*7.6,12.2,z+.5],[e*8.8,15.6,z+1],[e*7.4,19.2,z+1.5],[e*6,21,z+1.8]];g.push([horn(H,t=>1.05*(1-t)**.7+.06,0,{rings:26,sides:10}),W,4,'#fffaf0'])
    for(const [i,t] of [.05,.2,.36,.9].entries()){const c=new T.CatmullRomCurve3(H.map(p=>new T.Vector3(...p))),p=c.getPoint(t),d=c.getTangent(t),r=(1.05*(1-t)**.7+.06)*1.06;const q=new T.CylinderGeometry(r*.98,r,.5-.08*i,12,1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d)).translate(p.x,p.y,p.z);g.push([q,G,3])}
    // Curls of the mane, row on row.
    for(let r=0;r<4;r++)for(let k=0;k<4;k++)g.push([ball(.52,e*(.55+k*.72+.2*(r%2)),7.4-r*1.35-.2*k,z+1.75-.42*k+.15*r,1,1,.7,7,5),W,3,(r+k)%2?'#ffeccc':'#fff8ec'])
   }
   for(let k=0;k<5;k++)g.push([ball(.5,(k-2)*.7,10.9-.1*abs(k-2),z+1.7,1,.9,.8,7,5),W,3,k%2?'#ffeccc':'#fff8ec'])
   carve(kit,'BullOfMorning',g)
   const s=[[new T.CylinderGeometry(2.7,2.7,.45,32).rotateX(PI/2),D,3],[new T.TorusGeometry(2.75,.3,6,36),G,3]];for(let k=0;k<16;k++){const a=k*TAU/16,l=k%2?1.2:2.1;s.push([slab([[-.34,0],[.34,0],[0,l]],.18,.05).translate(0,3.1,0).rotateZ(a),G,3])}for(let k=0;k<8;k++){const a=k*TAU/8;s.push([slab([[-.2,.55],[0,2.2],[.2,.55],[0,.2]],.12,.03).rotateZ(a).translate(0,0,.27),G,3],[slab([[-.2,.55],[0,2.2],[.2,.55],[0,.2]],.12,.03).rotateZ(a).translate(0,0,-.27),G,3])}carve(kit,'SunDisc',s)
   // Walls of the maze: marble courses under a gold key, broken where somebody forced a way.
   const wall=(w,h,broken)=>{const q=[[new T.BoxGeometry(w,.5,1.6).translate(0,.05,0),M,3,'#cfdcec']];const rows=floor(h/.85);for(let r=0;r<rows;r++){const n=3;for(let k=0;k<n;k++){if(broken&&r===rows-1&&k===broken-1)continue;const off=(r%2?.18:-.18);q.push([new T.BoxGeometry(w/n-.06,.8,1.15).translate((k-1)*w/n+off*.4,.68+r*.85,0),M,3,(r*3+k)%4?'#ffffff':'#e4ecf6'])}}
    const y=.3+rows*.85;if(!broken){q.push([new T.BoxGeometry(w+.1,.34,1.5).translate(0,y+.12,0),G,3])}for(const e of [-1,1]){q.push([new T.BoxGeometry(.6,h+.9,1.45).translate(e*w/2,h/2,0),M,3],[new T.ConeGeometry(.5,.7,4).rotateY(PI/4).translate(e*w/2,h+1.1,0),G,3]);
     // A squared spiral on each face.
     const c=w*.24,Y=1.35,u=.62;for(const f of [1,-1])for(const [a,b] of [[[-u,-u],[u,-u]],[[u,-u],[u,u]],[[u,u],[-u*.4,u]],[[-u*.4,u],[-u*.4,-u*.15]],[[-u*.4,-u*.15],[u*.4,-u*.15]]])q.push([beam([e*(c+a[0]),Y+a[1],f*.62],[e*(c+b[0]),Y+b[1],f*.62],.13,.1),G,3])}
    return q}
   carve(kit,'MazeTall',wall(2.7,3.4,0));carve(kit,'MazeBroken',wall(2.7,2.6,2));carve(kit,'MazeLow',wall(1.35,1.7,0))
   const c=[[new T.LatheGeometry([[1.2,-.5],[1.1,.35],[.75,.55],[.62,.9],[.55,3.6],[.8,3.9],[1.15,4.4],[1.2,4.7],[.9,4.7],[.6,4.3]].map(([r,y])=>new T.Vector2(r,y)),14),M,3],[ball(.75,0,4.65,0,1,.6,1,9,6),D,3,'#ffffff']];for(const y of [.75,3.75])c.push([new T.TorusGeometry(.68,.13,5,14).rotateX(PI/2).translate(0,y,0),G,3]);for(let k=0;k<5;k++){const a=k*TAU/5;c.push([horn([[sin(a)*.5,4.6,cos(a)*.5],[sin(a+.5)*.42,5.4,cos(a+.5)*.42],[0,6+.4*(k%2),0]],.28,.02,{rings:4,sides:5}),'Flame',3,k%2?'#fff0b0':'#ffc45a'])}carve(kit,'DawnBrazier',c)
  },
  place({j,b,kit,group}){
   b.here();j.put('BullOfMorning')
   for(const [r,from,to] of [[9.6,1.9,4.38],[6.6,2.35,3.95]])for(let i=0;i<9;i++){const w=from+(to-from)*i/8,m=sin(w)*r,n=-.6+cos(w)*r*.9;if(r>9&&i===6||r<9&&abs(m)<3)continue;b.here(m,n,w+PI);j.put(r<9?'MazeLow':i%3===1?'MazeBroken':'MazeTall')}
   for(const e of [-1,1]){b.here(e*7.6,4.6);j.put('DawnBrazier')}
   const s=moving(kit,'SunDisc');s.position.set(...b.at(0,15.6,-6.2));s.rotation.y=b.a;group.add(s);const o=new T.Object3D();return t=>{if(!calm())s.rotation.set(0,b.a,t*.08)}
  },
  floor:['#9fb8c8','#fff2d4','#ffe08a',`{float q=floor(r*.62),w=fract(r*.62);float line=smoothstep(.12,.07,abs(w-.5));float gapA=q*2.4+.6,da=abs(atan(sin(a-gapA),cos(a-gapA)))*r;mark=max(mark,line*smoothstep(.8,1.1,da)*step(3.,r)*step(r,9.8));}`]
 }
}
// The court floor: worn ground with rings pressed into it, brightest near the lair's mark.
// It stays quiet, so the painted fight warnings read clearly on top.
const floor_=(k,X,Z,[dark,pale,lit,motif])=>{const v=c=>new T.Color(c).toArray().map(n=>n.toFixed(3)).join(',');return {key:'court'+k+(X-Math.round(X/90)*90>0?'':'door'),map:'UnevenBrick',reach:14,glow:`totalEmissiveRadiance+=vec3(${v(lit)})*fire*(.12+.75*nightGlow);`,paint:`
   vec3 g=texture2D(grain,vLay/3.4).rgb;vec2 m=vLay-vec2(${X},${Z});float r=length(m),a=atan(m.x,m.y),gap=smoothstep(.12,.36,dot(g,vec3(.3,.5,.2)));
   float n=sin(vLay.x*.8+2.*sin(vLay.y*.6))*sin(vLay.y*.9+1.6*sin(vLay.x*.5)),wide=smoothstep(9.8,10.1,r)*smoothstep(10.9,10.6,r)+smoothstep(2.3,2.5,r)*smoothstep(3.,2.8,r);float mark=wide;
   ${motif}
   float wear=smoothstep(-.7,.6,n+.5*sin(vLay.x*3.1)*sin(vLay.y*2.7));mark*=.45+.55*wear;
   vec3 c=mix(vec3(${v(dark)}),vec3(${v(pale)}),.32+.3*n)*(.55+.75*g.g*1.6);c=mix(c,vec3(${v(pale)})*(.8+.5*g.g),mark*.72);fire=mark*smoothstep(.55,.95,wear)*.35;
   diffuseColor.rgb=c;diffuseColor.a=smoothstep(.06,.5,vPaved+.25*(gap-.5));`}}
// Returns what must turn or beat, or nothing.
export async function raiseLair(k,kit,j,h,C,group){
 const L=make[k];if(!L)return()=>{}
 const sculpted=await haunt(group,h,k);let live
 if(!sculpted){L.parts(kit);await breath();live=L.place({j,b:bench(j,h,C,lairAt(k)),kit,h,group})}
 await breath();const at=[C[0]+side(k)*COURT[0],C[1]+COURT[1]],o=floor_(k,...at,L.floor);group.add(lay(kit,h,at,(x,z)=>court(k,x-C[0],z-C[1]),o))
 // The dungeon's door, on the other side of the road north. Both are mirrored where places.js says so.
 await breath();const D=doors[k],d=bench(j,h,C,gateAt(k)),to=[C[0]+side(k)*STEP[0],C[1]+STEP[1]];let swing
 if(!sculpted){D.parts(kit);await breath();d.here();j.put('Door');swing=D.live?.({b:d,kit,group})}
 await breath();group.add(lay(kit,h,to,(x,z)=>side(k)*(x-C[0])<0?court(k,x-C[0],z-C[1]):0,floor_(k,...to,[...L.floor.slice(0,3),''])))
 return (t,camera)=>{live?.(t,camera);swing?.(t,camera)}
}

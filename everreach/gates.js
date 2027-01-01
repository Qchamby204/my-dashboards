// The way into each dungeon, and the ground each keeper holds, for the seven
// regions beyond Sunvale. Both sit north of the town, one to each side: places.js
// says which. world.js bakes them into its sector buffers.
import {side} from './places.js'
import {carver,cream,oak,plank,pitch,gold,brass,slate,copper,patina,bone,ice} from './wonders.js'
const {PI,sin,cos,abs,max,min}=Math,TAU=PI*2,dark=0x140f22,ember=0xff7a2a,white=0xfff6e2
// Metres from the region's centre, and the turn that faces the town.
export const gateAt=k=>[-46*side(k),-45,.42*side(k)],lairAt=k=>[46*side(k),-45,-.42*side(k)]
// Where the sculpted entrances and lairs of haunts.js stand, each in its own axes: size, metres
// out from the spot above, and the solid circles under it (tools/blender/generated/rings.py).
export const delves=[
 [5,-2.4,[[.4,-3.1,3.4],[-1.6,-2.9,3],[1.9,-3.1,3.2],[2.1,-.6,1.9],[-2.9,.1,1.2],[-4.1,-1.6,1.1],[3.1,-6.6,.7],[-2.6,-5.6,.9],[-.9,-6.6,.7],[1.4,1.4,.7],[-4.1,-4.6,.7],[4.4,-4.6,.9]]],
 [5.1,-2.6,[[-.1,-3.1,4.1],[1.4,-2.9,3.4],[-.1,-5.1,3],[-2.9,-3.9,2.2],[-3.4,-1.4,1.4],[3.1,-3.9,2.1],[1.4,1.1,.7],[-1.4,1.1,.7]]],
 [5.4,-1.8,[[.4,-2.9,3.2],[-2.9,-1.1,2.3],[3.1,-.9,2.3],[-2.6,-3.9,1.7],[-3.6,-.1,1.7],[4.4,-1.1,1.7],[-5.1,-1.9,.7],[-2.9,1.1,.9]]],
 [5.6,-1.8,[[-.6,-3.9,2.2],[2.4,-1.6,1.9],[-2.1,-.9,1.6],[1.1,-3.9,2.1],[-2.4,-3.4,1.7],[3.6,-3.4,.9],[4.4,-4.9,.7],[2.9,.4,.9],[-4.4,-.4,.7],[-2.6,-.1,1.2]]],
 [5.2,-1.5,[[-.4,-2.9,3],[-3.4,-2.9,2.6],[3.4,-1.1,2.2],[-3.4,-1.6,2.2],[3.4,-2.6,1.7],[-5.4,-2.6,1.4],[4.6,-.6,1.4],[1.9,-4.4,.9]]],
 [5.4,-1.5,[[-2.6,-1.6,2.2],[2.6,-2.1,2.2],[-.4,-3.9,1.4],[2.4,-.9,1.9],[-2.1,-.4,1.6],[1.4,-4.1,.9],[-2.9,-2.6,1.7]]],
 [5.4,-2.6,[[.1,-3.1,4.4],[-.9,-3.1,4.1],[1.9,-4.1,3.2],[-4.4,-1.1,1.1],[3.4,-1.6,1.5],[-4.1,-5.6,.7]]],
 [5.6,.9,[[-.9,.4,1.9],[1.9,.1,1.6],[-3.1,-.1,1.2],[3.1,-.1,1.2],[5.1,.6,.7],[-5.1,.6,.7],[.9,.4,1.9]]]]
export const dens=[
 [5,-7.2,[[.4,-9.9,5.4],[-5.6,-5.6,3.5],[5.9,-4.9,3.4],[-4.4,-1.1,1.8],[4.6,-.6,1.6],[3.4,-8.4,4.3],[3.6,-13.4,2.2],[-3.1,-13.6,2],[-3.4,-8.4,4.1],[-5.4,-3.1,2.6],[-7.6,-4.9,2.2],[5.4,-2.9,2.6],[8.4,-5.9,1.4],[-3.4,-5.4,2.3],[4.9,-6.6,3.8],[6.4,-10.9,1.2],[-4.9,-.1,1.2]]],
 [8.2,-4.9,[[-4.6,-5.6,3.2],[4.6,-4.9,3.2],[-4.1,-2.9,2.6],[3.9,-7.9,2.1],[3.9,-1.9,2.1],[-4.1,-8.1,1.9],[-3.9,-.6,1.3],[-6.6,-2.9,1.1],[4.6,-6.4,2.8],[4.6,-4.1,3.2],[4.4,-9.4,1.2],[-2.4,-8.1,.9]]],
 [8.4,-7.9,[[-2.1,-8.1,5.5],[2.9,-6.6,5.5],[2.9,-10.1,5.3],[-.6,-10.6,5.2],[-6.1,-5.9,2.7],[-2.6,-4.9,3.7],[4.1,-2.9,2.6],[-2.1,-9.9,5.2],[-4.4,-1.1,.9],[5.9,-12.1,2.6],[-6.4,-8.9,2.2],[7.4,-4.9,1.6],[-.1,-14.9,1.6],[.4,-5.6,4.7],[2.9,-15.4,.9],[5.1,-13.6,1.9],[2.4,-.6,.7],[-2.6,-15.4,.9],[5.4,-2.1,1.7]]],
 [8,-5.6,[[-.9,-5.9,5.5],[1.1,-4.9,5.5],[-1.4,-4.9,5.5],[3.6,-8.9,2.5],[4.6,-5.1,3.1],[-3.9,-9.1,2.2],[-4.9,-5.1,2.9],[.1,-6.6,5.4],[4.1,-1.4,1.6],[-1.1,-.9,2.1],[-2.1,-10.9,1.2]]],
 [8,-6.8,[[1.4,-6.9,5.1],[-3.4,-7.6,4.1],[3.6,-7.6,3.9],[-4.6,-5.9,2.9],[-6.1,-10.1,1.7],[5.9,-10.4,1.5],[-1.9,-8.9,3.6],[-1.6,-2.6,1.2],[2.1,-1.6,1],[-3.9,-3.4,1.2],[1.9,-7.6,4.8],[4.1,-12.6,.7],[4.4,-5.6,2.7],[-5.6,-2.6,.7],[-2.1,-1.1,.7],[-1.9,-12.9,.7],[-5.6,-11.6,.9],[-6.4,-4.9,1.4],[1.9,-12.6,.7],[5.4,-11.6,.9]]],
 [8,-6.4,[[3.4,-7.1,4.2],[-.9,-8.6,4.2],[-2.9,-2.6,2.2],[2.6,-1.9,2.2],[-6.6,-8.4,1.4],[-6.6,-4.6,1.4],[2.6,-11.9,1.6],[6.4,-4.6,1.9],[-2.9,-1.4,1.9],[-2.9,-5.1,2.4],[-6.6,-7.1,1.4],[5.6,-7.9,2.7],[-6.4,-3.4,1.2],[-6.1,-9.6,1.2],[-2.6,-12.4,1.1],[6.4,-3.4,1.3],[1.1,.1,.7],[3.6,-1.6,1.7]]],
 [8.6,-5.6,[[-1.6,-6.6,5.5],[2.1,-6.6,5.4],[-.1,-3.9,5.4],[-5.6,-7.9,3.2],[5.6,-7.9,3.2],[-3.9,-3.9,3.2],[4.6,-3.4,2.4],[-4.4,-11.1,1.4],[2.4,-7.6,4.9],[-8.1,-10.4,.7],[4.9,-11.4,1.2],[7.9,-9.9,.9]]],
 [8,-8.7,[[-.9,-3.9,3.9],[6.1,-6.4,3.5],[-6.4,-10.1,3.4],[6.1,-12.4,3.2],[-6.1,-6.1,3.7],[-.9,-13.9,2.2],[-.9,-9.9,2.2],[-5.4,-14.6,2.3],[2.1,-2.6,2.5],[-.9,-15.9,2.2],[-6.4,-12.1,3.4],[5.4,-14.9,1.9],[6.4,-9.9,3.2],[-3.9,-.1,.9],[3.6,-.1,.9],[-8.9,-3.1,.9],[-.9,-11.9,2.2],[7.6,-4.1,1.7],[4.1,-4.6,3],[-.9,-7.9,2.2],[-4.1,-15.9,1.4],[-2.9,-1.9,1.9]]]]
const set=([u,v,a],k,den,m,n)=>{const t=k||den?a:0,c=cos(t),d=sin(t);return [u+m*c+n*d,v+n*c-m*d]}
// Whether a plant at a place, from its region's middle, would grow into either of them.
const feet=[...Array(8).keys()].map(k=>[delves,dens].flatMap((list,den)=>list[k][2].map(([m,n,r])=>[...set((den?lairAt:gateAt)(k),k,den,m,n),r+1.7])))
export const haunted=(k,u,v)=>feet[k].some(([x,z,r])=>(x-u)**2+(z-v)**2<r*r)
// Their colliders and the lamp at each mouth. The plain shapes below bring none of their own.
function footing(kit,k,[CX,CZ],den){
 const spot=(den?lairAt:gateAt)(k)
 for(const [m,n,r] of (den?dens:delves)[k][2]){const [u,v]=set(spot,k,den,m,n);kit.block(CX+u,CZ+v,r)}
 const [u,v]=set(spot,k,den,0,den?0:1),x=CX+u,z=CZ+v;kit.lamplight.push([x,kit.height(x,z)+2,z,den?1.6:1.3])
}
export const bear=(kit,centre)=>{footing(kit,0,centre,0);footing(kit,0,centre,1)}
function bench(kit,[u,v,a],k,[CX,CZ],salt){
 const x=CX+u,z=CZ+v,t=carver(kit,x,kit.height(x,z),z,a,k*977+salt)
 t.stop=t.glow=()=>{}
 // A smooth ring standing upright and facing the hero.
 t.ring=(m,h,n,r0,r1,l,color,count=16,kind=255,from=0,to=TAU)=>{
  for(let i=0;i<count;i++){
   const A=from+(to-from)*i/count,B=from+(to-from)*(i+1)/count,P=(w,r,e)=>[m+sin(w)*r,h+cos(w)*r,n+e]
   const lit=.86+.24*cos((A+B)/2-.6)
   t.quad(P(B,r0,l),P(A,r0,l),P(A,r1,l),P(B,r1,l),color,kind,lit,lit*1.1);t.quad(P(A,r0,-l),P(B,r0,-l),P(B,r1,-l),P(A,r1,-l),color,kind,lit*.6,lit*.7)
   t.quad(P(B,r1,l),P(A,r1,l),P(A,r1,-l),P(B,r1,-l),color,kind,lit*1.1,lit);t.quad(P(A,r0,l),P(B,r0,l),P(B,r0,-l),P(A,r0,-l),color,kind,lit*.62,lit*.55)
  }
 }
 // A filled disc facing the hero.
 t.disc=(m,h,n,r,color,count=14,kind=255,lit=1)=>{for(let i=0;i<count;i++){const A=TAU*i/count,B=TAU*(i+1)/count;t.quad([m,h,n],[m,h,n],[m+sin(A)*r,h+cos(A)*r,n],[m+sin(B)*r,h+cos(B)*r,n],color,kind,lit,lit);t.quad([m,h,n],[m,h,n],[m+sin(B)*r,h+cos(B)*r,n],[m+sin(A)*r,h+cos(A)*r,n],color,kind,lit,lit)}}
 // A doorway of darkness with a rounded head, and its glow from far inside.
 t.maw=(w,h,n,glow,color=dark)=>{const P=(e,y)=>[e*w/2,y,n],H=h-w/2;t.both(P(-1,-.4),P(1,-.4),P(1,H),P(-1,H),color,255,1,1);for(let i=0;i<8;i++){const A=(i/8-.5)*PI,B=((i+1)/8-.5)*PI;t.both([0,H,n],[0,H,n],[sin(B)*w/2,H+cos(B)*w/2,n],[sin(A)*w/2,H+cos(A)*w/2,n],color,255,1,1)}if(glow)t.gem(0,1.5,n+.12,w*.2,.95,.05,glow,1.2)}
 // Wide shallow steps up to the door.
 t.steps=(w,n,count,color,rise=.2)=>{for(let i=0;i<count;i++)t.b(0,rise*(count-i)-.35,n+i*.62,w+i*.7,.7,.66,color,0,0,0,1+.06*i)}
 // A bundle of cords twisting along a curve.
 t.braid=(f,count,strands,w,color,twist=5,kind=64,spread=.4)=>{for(let s=0;s<strands;s++){const P=i=>{const q=i/count,[m,h,n]=f(q),W=q*twist+s*TAU/strands,r=spread*(1-.55*q);return [m+sin(W)*r,h+cos(W)*r*.5,n+cos(W)*r]};for(let i=0;i<count;i++)t.rod(P(i),P(i+1),w*(1-.6*i/count),Array.isArray(color)?color[s%color.length]:color,kind)}}
 return t
}

export function buildGate(kit,k,p,centre){
 if(finished.has(k))kit.setPlain(k+1)
 const {shadow,setFabric,mix}=kit,stone=p[4],flag=p[5],t=bench(kit,gateAt(k),k,centre,31),{range,at,b,rod,gem,lump,spin,both,stop,glow,ring,disc,maw,steps,braid,candle,crate}=t
 {const s=at(0,0,-3);shadow(s[0],s[2],8,6.5,.6)}
 const make=[null,
  // The Red Kilns: a brick beehive with its fire still in, and two that went out.
  ()=>{
   const brick=0xa84f35,clay=0xd98455
   const dome=(m,n,s,lit)=>{
    spin(m,n,[[-.6,4.5*s],[.8*s,4.55*s,stone,0],[1.05*s,4.7*s,clay],[2.9*s,4.45*s,brick,0],[3.1*s,4.55*s,clay],[4.8*s,3.7*s,brick,0],[5*s,3.8*s,clay],[6.4*s,2.5*s,brick,0],[7.2*s,1.4*s,clay,0],[9.8*s,1.05*s,brick,0],[10*s,1.4*s,slate],[10.4*s,1.3*s,slate],[10.42*s,.9*s,dark]],14)
    stop(m,n,4.5*s);if(lit)gem(m,10.5*s,n,.7,.9,.7,ember,2.6)
    for(let i=-3;i<=3;i++){const w=i*.5,q=[m+sin(w)*4.3*s,3.9*s,n+cos(w)*4.3*s];if(abs(i)>1||s<1)gem(...q,.22*s,.4*s,.22*s,lit?ember:pitch,lit?2.4:.6)}
   }
   dome(0,-5,1,true);dome(-7.4,-6.4,.56,false);dome(6.9,-7.4,.66,false)
   // The mouth, in cut brick, with an iron door swung wide.
   for(const e of [-1,1]){b(e*2.1,1.5,-.3,1,3.8,2.2,brick);b(e*2.1,.1,-.2,1.4,1.1,2.6,stone);stop(e*2.2,-.2,.95)}
   ring(0,3.2,-.3,1.7,2.75,1.15,clay,9,0,-PI/2,PI/2);gem(0,5.7,.95,.42,.7,.25,flag,1.8);maw(3.4,4.9,-.5,ember,0x3a1210)
   {const D=(q,h)=>[2.3+q*.9,h,.9+q*1.5];both(D(0,.1),D(1.9,.1),D(1.9,4.2),D(0,4.2),slate,255,.8,1.15);for(const h of [.8,2.1,3.5])rod(D(-.05,h),D(1.95,h),.2,copper,255)}
   stop(3.6,2.8,.8)
   for(let j=0;j<4;j++)for(let i=0;i<5-j;i++)b(-4.6+i*.62+j*.31,.2+j*.36,1.8,.56,.32,.85,mix(clay,brick,range(0,1)),0)
   stop(-3.4,1.8,1.3);for(let i=0;i<7;i++)rod([-6.6+.42*(i%4)+.2*(i>3),.24+.38*(i>3),-.4],[-6.6+.42*(i%4)+.2*(i>3),.24+.38*(i>3),2],.36,i%2?oak:plank);stop(-6,.8,1.2)
   for(let i=0;i<6;i++)gem(-.9+.4*i,.05,.6+.5*(i%2),.16,.12,.16,ember,2.2);glow(0,1.4,.8,1.5)
  },
  // Stillwater Vault: a drowned bank's round door, open, its water frozen as it left.
  ()=>{
   const steel=0x6f8ba6,frost=0xe4f6ff
   for(const [m,n,w,h] of [[-5.6,-4.4,3.2,4.4],[5.6,-4.8,3.3,5],[0,-7,5.4,7.6],[-8.6,-5.6,2.3,2.9],[8.8,-6.2,2.4,3.3]]){lump(m,h*.45,n,w,h*.6,w*.8,mix(stone,0xffffff,.12),1,m);lump(m+.2,h*.94,n-.2,w*.72,h*.2,w*.6,frost,1.2,m,255);stop(m,n,w*.86)}
   ring(0,3,-1.4,2.35,3.7,1.1,steel,20);ring(0,3,-.9,2.7,3.3,.75,brass,20);ring(0,3,-1.2,3.55,3.95,.95,slate,20)
   for(let i=0;i<12;i++){const w=(i+.5)*TAU/12;gem(sin(w)*3.5,3+cos(w)*3.5,-.2,.24,.24,.2,gold,1.3)}
   disc(0,3,-1.8,2.6,0x0c1a33);disc(0,2.3,-1.7,1.2,0x1d5b83);gem(0,2.3,-1.6,.6,.7,.05,0x7fe0ff,1.5);for(const e of [-1,1])stop(e*3.1,-1.4,1.05)
   // The door itself, rolled aside on its track.
   {const M=6.1,H=2.5,N=1.5;ring(M,H,N,0,2.5,.34,steel,18);ring(M,H,N+.1,2.1,2.6,.42,brass,18);for(let i=0;i<4;i++){const w=i*PI/4;rod([M+sin(w)*1.9,H+cos(w)*1.9,N+.5],[M-sin(w)*1.9,H-cos(w)*1.9,N+.5],.2,gold,255)}gem(M,H,N+.7,.5,.5,.35,flag,1.8);for(const e of [-1.4,0,1.4])stop(M+e,N,.7)}
   b(2.6,.02,1.5,9,.3,.8,slate,255)
   // Two chain wheels hold nothing back any more.
   for(const e of [-1,1]){rod([e*4.7,-.3,-.9],[e*4.7,7.4,-.9],.62,stone,0);ring(e*4.7,7.4,-.1,.75,1.25,.2,brass,12);gem(e*4.7,7.4,.05,.36,.36,.3,gold,1.2);for(let j=0;j<8;j++)gem(e*(3.8+.03*j),6.9-.55*j,.1,.15,.3,.09,slate,1.2,j%2*PI/2);stop(e*4.7,-.9,.6)}
   for(let i=0;i<13;i++){const w=-1.5+i*.25,l=range(.5,1.5);gem(sin(w)*2.55,3+cos(w)*2.55-l*.6,-.15,.13,l,.13,ice,1.7)}
   for(let i=0;i<9;i++){const q=i/9;gem(range(-1.3,1.3)*(1+q),.02,.1+q*4,range(.8,1.5),.12,range(.6,1),mix(0x8fdcff,0xffffff,q*.5),1.25,i)}
   glow(0,2.4,-.6,1.1)
  },
  // Observatory of Glass: panes of violet between brass ribs, and a lens that still looks up.
  ()=>{
   const glass=[0xa884ff,0xd6b0ff,0x7b6bff,0xf0c4ff],R=5.2,s=carverAt(kit,t,0,-5.2),N=14
   s.shell([[-.5,R+.2],[.5,R+.3,stone],[2.6,R,p[7]],[2.95,R+.25,brass,255]],N,{gap:.36,door:9})
   const rows=[[2.95,R],[4.9,4.6],[6.5,3.5],[7.6,2.1],[8.1,1.1]]
   for(let j=0;j<4;j++)for(let i=0;i<N;i++){
    const A=(i-.5)*TAU/N,B=(i+.5)*TAU/N,[h0,r0]=rows[j],[h1,r1]=rows[j+1];if(i===0&&j<1||i===9&&j===2||i===4&&j===1)continue
    s.both([sin(A)*r0,h0,cos(A)*r0],[sin(B)*r0,h0,cos(B)*r0],[sin(B)*r1,h1,cos(B)*r1],[sin(A)*r1,h1,cos(A)*r1],glass[(i*3+j)%4],255,1,1.5)
    s.rod([sin(A)*r0,h0,cos(A)*r0],[sin(A)*r1,h1,cos(A)*r1],.16,brass,255)
   }
   s.spin(0,0,[[8,1.2],[8.3,1.35,brass],[8.6,1,p[7]]],10)
   s.rod([0,7,.2],[1.6,11,2.6],1.3,p[7],255);s.rod([1.45,10.6,2.4],[1.9,11.8,3.05],1.65,brass,255);s.gem(1.95,11.95,3.12,.6,.6,.3,0xf3d2ff,2.4,0,0,-.6);s.gem(0,3.4,0,1.3,2,1.3,flag,2)
   // A meridian ring, taller than the dome, tipped to the star's old path.
   {const P=(w,r)=>{const m=sin(w)*r,h=cos(w)*r;return [m*.94+.1*h,5.2+h*.96-.16*m,-5.2+h*.34]};for(let i=0;i<26;i++){const A=i*TAU/26,B=(i+1)*TAU/26;if(P(A,7.4)[1]>-1)rod(P(A,7.4),P(B,7.4),.34,i%2?brass:gold,255);if(i%2&&P(A,7.4)[1]>0)gem(...P(A,7.4),.3,.3,.3,flag,2)}}
   for(const e of [-1,1]){spin(e*2.3,.7,[[-.4,.8],[.4,.75,stone],[.6,.5,brass],[4.2,.42,p[7]],[4.4,.72,brass],[4.8,.65,p[7]]],9);gem(e*2.3,5.7,.7,.5,.9,.5,e>0?0xf0a8ff:flag,2);stop(e*2.3,.7,.7)}
   ring(0,3.6,.6,1.95,2.5,.45,brass,10,255,-PI/2,PI/2);b(0,3.75,-.3,3.4,.2,1,brass,255);maw(3.4,4.9,-.35,0xd9a8ff,0x22124c);steps(4,1.2,2,p[7])
   for(let i=0;i<8;i++){const w=i*2.4;gem(sin(w)*4.4,.12,2+cos(w)*2,.14,.3,.14,glass[i%4],1.6,w)}
   glow(0,1.6,.7,1.2);glow(0,4,-5,1.6)
  },
  // The Gilded Well: gold round the lip, and steps going down where water was.
  ()=>{
   const s=carverAt(kit,t,0,-3.6),N=18,sand=p[7]
   for(let i=0;i<N;i++){const A=(i-.5)*TAU/N,B=(i+.5)*TAU/N,mid=i*TAU/N;if(i<2||i===N-1)continue
    const P=(w,r,h)=>[sin(w)*r,h,cos(w)*r];s.both(P(A,5,-.5),P(B,5,-.5),P(B,4.8,1.7),P(A,4.8,1.7),i%2?stone:mix(stone,sand,.35),0,.85,1.15);s.both(P(A,4,-.5),P(B,4,-.5),P(B,4,1.7),P(A,4,1.7),stone,0,.5,.85)
    s.quad(P(A,5.1,1.75),P(B,5.1,1.75),P(B,3.9,1.75),P(A,3.9,1.75),gold,255,1.25,1.1);s.both(P(A,5.1,1.45),P(B,5.1,1.45),P(B,5.1,1.75),P(A,5.1,1.75),gold,255,1,1.3)
    s.stop(sin(mid)*4.5,cos(mid)*4.5,.85);if(i%3===0)s.gem(sin(mid)*5.08,.9,cos(mid)*5.08,.36,.46,.36,flag,1.5)}
   // The throat: treads darken toward the bottom.
   {const P=(w,r)=>[sin(w)*r,.07,cos(w)*r];for(let i=0;i<N;i++){const A=i*TAU/N,B=(i+1)*TAU/N;s.quad([0,.07,0],[0,.07,0],P(A,4.05),P(B,4.05),0x1d1020,255,1,1)}}
   for(let i=0;i<6;i++)s.b(0,.16-.01*i,3.7-i*.75,3.1-i*.16,.12,.62,mix(sand,0x2a1622,i/6),0)
   s.gem(0,.3,-1.2,1.2,.12,.8,0xffb93a,1.8);s.stop(0,-1.4,2.6)
   for(const e of [-1,1]){b(e*2.1,1.15,1.2,1.1,3,1.3,sand);b(e*2.1,2.75,1.2,1.4,.3,1.6,gold,255);gem(e*2.1,3.5,1.2,.5,.8,.5,0xffd36a,2);stop(e*2.1,1.2,.85)}
   // A camel-driven hoist, idle, with one last bucket of gold.
   for(const e of [-1,1]){s.rod([e*5.4,-.4,-1.6],[e*1,10.4,-.6],.58,oak);s.rod([e*5.4,-.4,1.2],[e*1,10.4,-.2],.52,plank);s.rod([e*3.9,3.6,-1.2],[e*3.9,3.6,.8],.3,oak);s.stop(e*5.5,-1.6,.6);s.stop(e*5.5,1.2,.6)}
   s.rod([-1.5,10.4,-.4],[1.5,10.4,-.4],.6,oak);s.ring(0,9.5,-.4,.5,1.15,.22,brass,12);s.rod([0,8.6,-.4],[0,5.4,-.4],.12,slate,255);s.spin(0,-.4,[[3.7,.7],[5,1.05,plank,64],[5.1,1.1,gold],[5.12,.9,gold]],9);s.gem(0,5.2,-.4,.8,.5,.8,gold,1.7);s.rod([-1,5,-.4],[0,6,-.4],.1,slate,255);s.rod([1,5,-.4],[0,6,-.4],.1,slate,255)
   setFabric(true);for(let i=0;i<6;i++){const q=i-2.5;s.both([q*.62-.26,8.1-abs(q)*.1,1],[q*.62+.26,8.1-abs(q)*.1,1],[q*.62+.26,9.9-abs(q)*.5,.2],[q*.62-.26,9.9-abs(q)*.5,.2],i%2?cream:flag,255,.9,1.25)}setFabric(false)
   for(let i=0;i<16;i++){const w=i*2.4,r=2.4+i*.16;gem(sin(w)*r,.06,2.6+cos(w)*r*.5,.2,.05,.2,gold,1.7,w)}
   crate(5,2.4,1);crate(5.1,3.3,.7,0,.4);stop(5,2.7,1);glow(0,1.4,-2.6,1.4)
  },
  // Briar Court: two old briars grown into a gate, with roses for a lintel.
  ()=>{
   const bark=0x5a3a35,vine=0x3c6b45,leaf=[0x0f6a52,0x1d8a5e,0x34a869],bloom=[0xff5f7f,0xff8fa8,0xd9315c]
   for(const e of [-1,1]){
    braid(q=>[e*(3.4+1.1*sin(q*PI)-3.6*q*q),-.5+7.6*sin(q*PI*.52),-.2-.7*sin(q*PI)],11,4,.62,[bark,0x70493a,vine,bark],7,64,.62)
    braid(q=>[e*(4.4+.7*sin(q*3)),-.4+6*q,-1.4+1.2*q],8,2,.5,[vine,bark],6,64,.5);stop(e*3.7,-.3,1.25)
    for(let i=0;i<9;i++){const q=i/9,h=.6+6.2*sin(q*PI*.52),m=e*(3.4+1.1*sin(q*PI)-3.6*q*q);gem(m+e*.7,h,.3,.12,.62,.12,bone,1,0,-e*1.1)}
    // Clipped hedge walls curve away from the gate.
    for(let i=0;i<5;i++){const w=.25+i*.27,m=e*(5.3+sin(w)*4.6),n=-1.2-(1-cos(w))*7-i*.5,h=2.6-.15*i;lump(m,h*.42,n,1.5,h*.62,1.3,leaf[i%2],1,i,192);lump(m+.2,h*.86,n+.1,1.2,h*.3,1.05,leaf[2],1.1,i*2,192);if(i<2)stop(m,n,1.25);gem(m,h*.8,n+1.15,.22,.22,.16,bloom[i%3],1.4,i)}
    // Two thorn sentries, bowing.
    lump(e*5.3,.7,2.6,.9,1,.8,leaf[0],1,0,192);braid(q=>[e*(5.3-1.4*q*q),.8+3.3*q,2.6+.3*q],6,3,.34,[vine,bark],5,64,.3);lump(e*3.9,4.2,2.9,.75,.7,.75,leaf[2],1.1,1,192);gem(e*3.75,4.1,3.55,.16,.16,.1,0xffd36a,2.4);gem(e*4.15,4.1,3.55,.16,.16,.1,0xffd36a,2.4)
   }
   for(let i=0;i<13;i++){const q=(i/12-.5)*2,m=q*4,h=7.3-1.7*q*q;lump(m,h,-.3,.85,.6,.8,leaf[i%3],1,i,192);if(i%2===0){const s=i===6?1.5:1;gem(m,h+.15,.6,.5*s,.5*s,.26,bloom[i%3],1.3,0,i);gem(m,h+.15,.82,.22*s,.22*s,.14,gold,1.9)}}
   lump(0,2.4,-5,5.2,4,2.8,leaf[0],.8,0,192);lump(-2.4,3.6,-4.6,3,2.6,2,leaf[1],.9,1,192);lump(2.6,3.5,-4.8,3,2.6,2,leaf[1],.95,2,192);stop(0,-5,3.4);for(const e of [-1,1])stop(e*3.6,-3.6,1.7)
   maw(4.4,6.1,-2.1,0x7dffb0,0x06221c);for(const [m,h] of [[-1.2,5.2],[-.4,5.8],[.5,5.5],[1.3,5]])rod([m,6.6,-1.6],[m+.1,h-1.6,-1.6],.12,vine,192)
   for(let i=0;i<12;i++){const w=i*2.4;gem(sin(w)*2.6,.05,1.8+cos(w)*2.4,.2,.05,.14,bloom[i%3],1.3,w)}
   glow(0,1.8,-1.2,1.2)
  },
  // Furnace Below: an iron face with its jaw on the ground. The heat comes from its throat.
  ()=>{
   const iron=0x4a4656,plate=0x6a5f70,rust=0xa4502f
   b(0,5.6,-3.4,9.6,6,4.6,iron,255);b(0,9,-3.6,8,1.4,4.4,plate,255);b(0,10,-3.7,5.4,1,3.6,iron,255);stop(-3.2,-3.4,2.4);stop(3.2,-3.4,2.4);stop(0,-4.4,2.6)
   for(const e of [-1,1]){
    b(e*3.6,1.5,-2.6,2.3,4,3.4,iron,255);b(e*3.5,1.9,-.8,1.5,3.2,.7,plate,255);stop(e*3.6,-1.5,1.35)
    b(e*2.2,8.1,-.8,3.5,.95,1.3,rust,255,-e*.22);gem(e*2.1,6.9,-1,1.15,.62,.3,ember,2.8,0,-e*.16);b(e*4.2,5.6,-1.05,1.5,2.6,.6,plate,255,e*.12)
    // Exhausts, still breathing.
    spin(e*6.2,-4.4,[[-.5,1.3],[.6,1.35,slate],[.8,1.05,rust],[6,1,iron],[6.2,1.25,brass],[8.8,.9,iron],[9,1.2,rust],[9.6,1.1,rust],[9.62,.7,dark]],10);gem(e*6.2,10,-4.4,.6,1.2,.6,ember,2.6);stop(e*6.2,-4.4,1.4)
    rod([e*6.1,3.4,-3.6],[e*4.4,3.2,-1.4],.7,rust,255);rod([e*6.1,5,-3.6],[e*4.7,6.6,-1.8],.55,brass,255)
    for(let j=0;j<6;j++)gem(e*(4.9-.1*j),7.4-.62*j,-.5,.18,.34,.1,slate,1.3,j%2*PI/2)
   }
   b(0,6.3,-.75,1.3,2.6,1.3,rust,255);gem(0,5.1,-.3,.95,.5,.6,plate,1)
   // Upper teeth, throat, and the jaw as a doorstep.
   b(0,4.65,-.85,6,.7,.9,plate,255);for(let i=-2;i<=2;i++)gem(i*1.1,4.1,-.7,.42,.75,.36,bone,.95)
   both([-2.6,-.4,-1.3],[2.6,-.4,-1.3],[2.6,4.6,-1.3],[-2.6,4.6,-1.3],0x3b0e12,255,1.4,.8);gem(0,1.3,-1.2,1.3,1.5,.05,ember,1.8);gem(0,1,-1.1,.7,.9,.05,0xffd257,2.2)
   b(0,-.1,1,6.4,.5,2.8,iron,255);for(const e of [-1,1]){b(e*3,.3,1,.7,1,2.8,rust,255);gem(e*2.9,1,2.2,.36,.7,.36,bone,.95);stop(e*3,1.3,.7)}
   for(let i=0;i<14;i++){const w=i*2.4;gem(sin(w)*(1+i*.16),.18,1+cos(w)*1.1,.13,.1,.13,ember,2.3,w)}
   glow(0,1.6,0,1.9);glow(-2.1,6.9,-.5,1);glow(2.1,6.9,-.5,1)
  },
  // Crown of Morning: white stairs, two wings, and the crown they were built to hold up.
  ()=>{
   const sky=0x8fe3ff
   steps(8,-.4,5,white,.24);b(0,.5,-3.4,9,1.6,5.6,white);stop(-3.3,-3.2,1.7);stop(3.3,-3.2,1.7);stop(0,-4.6,2.6)
   for(const e of [-1,1]){
    spin(e*2.6,-1.4,[[1.2,.75],[1.5,.72,gold],[1.7,.52,white],[6.2,.44,white],[6.5,.78,gold],[6.9,.7,white]],10);stop(e*2.6,-1.4,.8)
    // Feathers in three ranks, longest at the back.
    for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){const q=i/5,w=.25+q*1.05,L=(7.6-1.7*r)*(1-.36*q),m=e*3.5,h=2.4+r*.35,n=-3.4+r*.55,A=[m+e*q*.5,h,n],T=[m+e*(sin(w)*L+.4),h+cos(w)*L*1.06,n-.3];const W=[e*cos(w)*.42,-sin(w)*.42*.8],M=[(A[0]+T[0])/2,(A[1]+T[1])/2+.2,n-.1];both(A,[M[0]+W[0],M[1]+W[1],M[2]],T,[M[0]-W[0],M[1]-W[1],M[2]],r===2?gold:r===1?0xffe2a0:white,255,.92,1.3)}
    gem(e*3.5,2.6,-2.5,.8,1.1,.6,gold,1.5);b(e*3.5,1.4,-2.8,1.7,1.6,1.8,white)
    spin(e*5.6,2.2,[[-.4,.8],[.4,.75,stone],[.6,.5,white],[1.9,.4,gold],[2.2,.75,white],[2.3,.5,gold]],9);gem(e*5.6,2.95,2.2,.4,.8,.4,0xffe58a,2.5);glow(e*5.6,3,2.2,.8);stop(e*5.6,2.2,.8)
   }
   ring(0,6.2,-1.6,2.1,2.9,.5,white,12,255,-PI/2,PI/2);ring(0,6.2,-1.3,2,2.2,.5,gold,12,255,-PI/2,PI/2)
   // The door is light, not dark.
   both([-2,1.2,-2],[2,1.2,-2],[2,6.2,-2],[-2,6.2,-2],0xffe9a8,255,2,1.5);for(let i=0;i<8;i++){const A=(i/8-.5)*PI,B=((i+1)/8-.5)*PI;both([0,6.2,-2],[0,6.2,-2],[sin(B)*2,6.2+cos(B)*2,-2],[sin(A)*2,6.2+cos(A)*2,-2],0xffe9a8,255,1.5,1.4)}gem(0,4,-1.85,.8,2,.06,0xffffff,2.6)
   const s=carverAt(kit,t,0,-2.6),H=10.4;for(let i=0;i<16;i++){const A=i*TAU/16,B=(i+1)*TAU/16,P=(w,h,r)=>[sin(w)*r,H+h,cos(w)*r];s.both(P(A,0,2.9),P(B,0,2.9),P(B,.8,3),P(A,.8,3),gold,255,1,1.4);if(i%2===0){s.both(P(A,.8,3),P(B,.8,3),P((A+B)/2,i%4?2.4:3.4,3.3),P((A+B)/2,i%4?2.4:3.4,3.3),gold,255,1.1,1.6);s.gem(...P((A+B)/2,i%4?2.6:3.7,3.3),.26,.4,.26,i%4?sky:0xffffff,2.4)}}
   glow(0,4,-1.2,1.8);glow(0,H+.6,-2.6,1.6)
  }
 ]
 make[k]();kit.setPlain(0);footing(kit,k,centre,0)
}
const finished=new Set([1,2,3,4,5,6,7])
// The same chisel, with its middle moved.
function carverAt(kit,t,m,n){const s=t.at(m,0,n),q=t.at(m,0,n+1),a=Math.atan2(q[0]-s[0],q[2]-s[2]),r=carver(kit,s[0],s[1],s[2],a,m*31+n*7+400|0);r.stop=r.glow=()=>{};r.ring=(M,h,N,...o)=>t.ring(M+m,h,N+n,...o);return r}

export function buildLair(kit,k,p,centre){
 // What follows is hidden once lairs.js has raised the finished one. Its colliders and lamps come from footing().
 if(finished.has(k))kit.setPlain(k+1)
 const {shadow,setFabric,mix}=kit,stone=p[4],flag=p[5],t=bench(kit,lairAt(k),k,centre,67),{range,at,b,rod,gem,lump,spin,both,stop,glow,ring,disc,braid,candle}=t
 const make=[null,
  // The Copper Hart sheds here. Two shed antlers, taller than the trees it rubs.
  ()=>{
   const horn=0xd98a4a,tip=0xffd9a0
   for(const e of [-1,1]){
    const f=q=>[e*(2.2+4.8*sin(q*2.3)-1.6*q),-.5+11.5*q,-5.2-1.8*sin(q*PI)];braid(f,12,2,1.15,[horn,copper],2,255,.28);stop(e*2.4,-5.2,1.3)
    for(let i=1;i<6;i++){const q=.14+i*.14,[m,h,n]=f(q),L=3.7-.3*i,o=i%2?1:-.6,A=[m+e*o*L*.45,h+L*.35,n+1],B=[m+e*o*L*.62,h+L,n+1.3];rod([m,h,n],A,.62-.05*i,horn,255);rod(A,B,.4-.03*i,tip,255);gem(...B,.17,.5,.17,tip,1.3)}
    lump(e*2.4,.2,-5,1.9,.8,1.6,0x8a4a2a)
   }
   // Rubbed posts and older antlers.
   for(const [m,n,h] of [[-8.4,-2.5,3.6],[8.6,-3.4,4.4],[-7.6,4.6,2.7],[8.2,4.4,3.2]]){spin(m,n,[[-.5,.95],[.5,.72,oak,64],[h*.42,.6,copper,255],[h*.62,.56,0xe8a060,255],[h,.5,oak,64],[h+.25,.05,plank,64]],8);stop(m,n,.8);for(let i=0;i<4;i++)rod([m+.6*sin(i*2),h*(.3+.14*i),n+.6*cos(i*2)],[m+.9*sin(i*2+.4),h*(.2+.14*i),n+.9*cos(i*2+.4)],.08,tip,255)}
   for(const [m,n,s] of [[-4.6,2.6,1],[5.2,.4,-1],[-6,-4,1]]){const A=[m,.15,n],B=[m+s*1.8,.4,n+.7];rod(A,B,.26,bone,255);for(let i=1;i<4;i++)rod([m+s*.55*i,.2+.06*i,n+.2*i],[m+s*(.55*i+.2),1+.12*i,n+.2*i-.5],.15,bone,255)}
   for(let i=0;i<9;i++){const w=i*TAU/9;lump(sin(w)*9.6,.2,-1+cos(w)*8.4,range(.7,1.2),range(.5,.9),range(.7,1),stone,1,w);}
  },
  // Skeld keeps court alone. The knights came to unseat it, and are still here.
  ()=>{
   const frost=0xe4f6ff,deep=0x5fa9cf
   b(0,.3,-6,6.4,1.2,4.4,mix(stone,0xffffff,.2));b(0,1.1,-6.3,4.8,.7,3.4,frost,255);b(0,2,-6.1,2.7,1.1,2.4,deep,255);for(const e of [-1,1]){b(e*1.6,2.7,-6,.6,1.9,2.4,frost,255);gem(e*1.6,3.9,-5,.4,.7,.4,ice,1.7);stop(e*2,-6,1.7)}stop(0,-6,2)
   for(let i=-4;i<=4;i++){const h=9.5-1.15*abs(i)-.3*(i%2);gem(i*.62,h*.52,-7.4-.08*abs(i),.62,h*.56,.55,i%2?ice:deep,1.35+.12*(i%2),0,-i*.05)}
   gem(0,6.4,-6.75,.75,1.1,.3,0x9ff0ff,2.6);glow(0,6.4,-6.2,1.4)
   // Banners and spears, and one shield per rider.
   for(const [m,n,q] of [[-7.6,-3.4,.12],[7.4,-4,-.1],[-9,2,-.16],[9,1.6,.14],[-6.4,6,.08]]){
    rod([m,-.4,n],[m+q*6,6.2,n-.3],.17,oak);gem(m+q*6,6.6,n-.3,.16,.6,.16,frost,1.4);stop(m,n,.6)
    setFabric(true);both([m+q*5.7,5.8,n-.28],[m+q*5.7+1.7,5.5,n-.1],[m+q*3.6+1.3,3.7,n],[m+q*3.6,3.9,n-.18],flag,255,.8,1.2);setFabric(false)
    lump(m,.1,n+.2,1.1,.42,1,frost,1.15,m,255)
    ring(m+1.1,.95,n+.6,0,.78,.1,slate,10);ring(m+1.1,.95,n+.68,.55,.82,.12,brass,10);gem(m+1.1,.95,n+.9,.22,.22,.14,flag,1.5)
   }
   for(const [m,n] of [[-4.6,-2.6],[4.8,-1.8],[5.6,5.4]]){lump(m,.9,n,.62,1,.5,deep,1.1,0,255);lump(m,2,n,.36,.42,.36,slate,1.2,0,255);gem(m,1.2,n,1,1.8,.9,ice,1.15);rod([m+.8,0,n+.4],[m+.8,2.6,n+.4],.1,slate,255);stop(m,n,1)}
  },
  // Vesper hangs its evening here: a crescent on a stand, and moons that never set.
  ()=>{
   const night=0x3a2378,pale=0xf6e4ff
   spin(0,-6.6,[[-.5,4],[.3,3.9,stone],[.5,3.4,brass],[1.1,3.2,night],[1.3,2.6,gold],[1.5,2.4,night]],14);stop(0,-6.6,3.6)
   // The crescent: two arcs that meet at the horns.
   for(let i=0;i<20;i++){const f=(q,o)=>{const w=-.45+q*(PI*1.55),R=4.9,r=o?3.9:R,c=o?.95:0;return [sin(w)*r+c-.4,7+cos(w)*r+c*.6,-6.6]},A=i/20,B=(i+1)/20,F=o=>[o[0],o[1],o[2]+.45],G=o=>[o[0],o[1],o[2]-.45];const a0=f(A,0),b0=f(B,0),a1=f(A,1),b1=f(B,1);both(F(a1),F(b1),F(b0),F(a0),i%3?0xd9b4ff:pale,255,1.15,1.5);both(G(a1),G(b1),G(b0),G(a0),0x8a5bd0,255,.8,1);both(F(a0),F(b0),G(b0),G(a0),gold,255,1.1,1.3);both(F(a1),F(b1),G(b1),G(a1),0xb088ff,255,.9,1.1)}
   gem(.4,7.2,-6.5,.95,.95,.95,pale,2.6);glow(.4,7.2,-6,1.8)
   // Moons on tall poles, each a night older than the last.
   for(let i=0;i<7;i++){const w=-1.9+i*.633,m=sin(w)*10,n=-1.4+cos(w)*-7.6+(abs(i-3)<1?-3:0),h=3.6+1.2*cos(w);if(i===3)continue
    spin(m,n,[[-.4,.75],[.3,.7,stone],[.45,.3,brass],[h,.17,night],[h+.2,.4,gold]],8);stop(m,n,.65);ring(m,h+1.15,n,.12+.13*i,.95,.2,pale,12);disc(m,h+1.15,n-.05,.9,night);glow(m,h+1.1,n+.3,.6)}
   for(let i=0;i<20;i++){const w=i*2.4,r=1.6+i*.36;gem(sin(w)*r,.05,cos(w)*r-1,.16,.06,.16,i%3?0xb98cff:pale,2,w)}
  },
  // Aurum naps on tribute. The toppled lions were gifts, too.
  ()=>{
   const sand=p[7]
   lump(0,.7,-6.4,5,2,3.4,gold,1.25,0,255);lump(-2.4,1.2,-6.8,2.6,2.2,2.2,0xffd15c,1.25,1,255);lump(2.3,1,-6.2,2.7,1.9,2.2,0xe89a2c,1.3,2,255);stop(0,-6.4,3.6);stop(-3,-6.6,2.2);stop(3,-6.4,2.2)
   for(let i=0;i<34;i++){const w=i*2.4,r=2.6+i*.17;gem(sin(w)*r,.08+max(0,1.4-.05*i),-4.6+cos(w)*r*.62,.26,.07,.26,i%4?gold:0xfff0a8,1.7,w,range(-.4,.4))}
   for(const [m,h,n,c] of [[-1.6,2.9,-5,flag],[1.4,2.7,-4.6,0x2fd0b0],[.2,3.3,-6,0xb56bff],[3,2.4,-4.9,0x4aa8ff]])gem(m,h,n,.4,.52,.4,c,2)
   spin(-3.4,-4.2,[[.6,.3],[.7,.7,gold],[1.6,.9,gold],[2.2,.55,brass],[2.7,.8,gold]],9);rod([2.4,1.2,-3.9],[4.6,3.2,-4.4],.18,0xe8eef5,255);rod([4,2.4,-4.6],[4.3,3.4,-4.1],.2,brass,255)
   // A sunburst set into a broken wall behind the heap.
   b(0,3.4,-9.6,9,7.6,1.2,stone);b(-5.2,2.2,-9.5,1.9,5,1.4,sand);b(5.1,1.6,-9.5,1.9,3.8,1.4,sand);for(const e of [-3.4,0,3.4])stop(e,-9.6,1.9)
   ring(0,5,-8.95,1.2,2,.2,gold,16);disc(0,5,-8.8,1.25,0xffc648,16,255,1.4);for(let i=0;i<12;i++){const w=i*TAU/12,L=i%2?2.6:3.3;gem(sin(w)*L,5+cos(w)*L,-8.85,.3,.95,.14,gold,1.6,0,-w)}
   // Pillars, standing and fallen.
   for(const [m,n,h] of [[-8.6,-4.6,6.4],[8.6,-5,4.6],[-9.2,3,3.1],[9.2,2.6,5.8]]){spin(m,n,[[-.5,1.15],[.5,1.1,stone],[.7,.8,gold],[h,.7,sand],[h+.2,1.05,gold],[h+.7,1.1,stone]],10);stop(m,n,1.1)}
   for(let i=0;i<3;i++)rod([5.4+i*1.5,.62,5.8+.2*i],[6.7+i*1.5,.62,6+.2*i],1.25,sand,0);stop(6,5.9,.8);stop(7.6,6.1,.8);stop(9.1,6.3,.8)
   setFabric(true);both([-8.6,5.4,-3.9],[-6.4,5,-3.9],[-6.6,2.2,-3.7],[-8.4,1.8,-3.7],flag,240,.85,1.2);setFabric(false);glow(0,3,-5,1.6)
  },
  // Mother Thorn's cradle. The seedlings in it are awake.
  ()=>{
   const bark=0x5a3a35,vine=0x3c6b45,leaf=[0x0f6a52,0x1d8a5e,0x34a869],bloom=[0xff5f7f,0xff8fa8,0xd9315c]
   // Great arms rise behind and curl over, like fingers.
   for(let i=0;i<7;i++){const w=-1.35+i*.45,H=7.4+2*cos(w),s=sin(w),c=-cos(w);braid(q=>[s*(7+1.4*sin(q*PI)-4.2*q*q),-.6+H*sin(q*1.75),-1.8+c*(6+1.4*sin(q*PI)-4*q*q)],10,3,.6,[bark,vine,0x70493a],6,64,.5);stop(s*7.1,-1.8+c*6.2,1.1)
    for(let j=2;j<9;j+=2){const q=j/10,r=7+1.4*sin(q*PI)-4.2*q*q;gem(s*(r+.6),-.6+H*sin(q*1.75),-1.8+c*(r-.6),.13,.7,.13,bone,1,0,-s*1.2)}
    const T=[s*2.9,-.6+H*.98,-1.8+c*2.1];gem(...T,.42,.62,.42,bloom[i%3],1.4,i);gem(T[0],T[1]-.5,T[2],.2,.3,.2,gold,2)}
   // The nest and five pods.
   for(let i=0;i<18;i++){const w=i*TAU/18,r=3.2;rod([sin(w)*r,.2+.3*(i%3),-4.6+cos(w)*r*.72],[sin(w+.62)*r,.5+.3*((i+1)%3),-4.6+cos(w+.62)*r*.72],.34,i%2?bark:vine)}
   for(let i=0;i<5;i++){const w=i*TAU/5,m=sin(w)*1.5,n=-4.6+cos(w)*1.05,s=i?.8:1.15;gem(m,1.1*s,n,.62*s,1.15*s,.62*s,i%2?0x7fe07a:0xb6f06a,1.35,i);lump(m,.4,n,.8*s,.5,.8*s,leaf[2],1,i,192);gem(m,1.3*s,n+.45*s,.14,.3,.14,0xfff3a0,2.6)}
   stop(0,-4.6,2.9);glow(0,1.6,-3.6,1.5)
   for(const [m,n] of [[-8,3],[8.3,2.4],[-5.6,6.6],[6.2,6.4]]){lump(m,.5,n,1.3,.8,1.1,leaf[0],1,m,192);lump(m+.3,1,n-.1,.9,.6,.8,leaf[2],1.1,n,192);gem(m,1.35,n+.6,.32,.32,.2,bloom[abs(m|0)%3],1.4);stop(m,n,1)}
  },
  // The Bellows was built to serve this anvil. Nobody told it to stop.
  ()=>{
   const iron=0x4a4656,plate=0x6a5f70,rust=0xa4502f,hide=0x7d3a30
   // The bellows itself, big as a barn, between two boards.
   for(const e of [-1,1]){const P=(q,h,o)=>[e*(1.1+q*3.6),h,-6.6+o];}
   {const fold=(i,h)=>1+.16*(i%2)-.02*h;for(let j=0;j<6;j++){const h0=1.1+j*.62,h1=h0+.62,r0=3.5*fold(j,h0),r1=3.5*fold(j+1,h1);for(let i=0;i<12;i++){const A=i*TAU/12,B=(i+1)*TAU/12,P=(w,r,h)=>[sin(w)*r,h,-7+cos(w)*r*.72];both(P(A,r0,h0),P(B,r0,h0),P(B,r1,h1),P(A,r1,h1),j%2?hide:mix(hide,ember,.3),255,.75,1.15)}}}
   spin(0,-7,[[-.4,4.2],[.8,4.1,iron],[1.05,4.2,brass],[1.1,0,iron]],12);spin(0,-7,[[4.8,3.9],[5.2,3.9,brass],[5.6,3.6,iron],[5.9,0,plate]],12);stop(0,-7,3.7)
   rod([0,5.8,-7],[0,8.8,-7],.55,iron,255);rod([-5.6,8.2,-7.4],[5.2,9.4,-6.6],.62,rust,255);gem(-5.8,8,-7.4,.9,1,.9,iron,1.2);for(const e of [-1,1]){rod([e*5,-.4,-8.4],[e*.6,9.2,-7.2],.6,iron,255);stop(e*4.9,-8.4,.7)}
   rod([0,1.4,-4.2],[0,.9,-1.9],1,brass,255);gem(0,.8,-1.6,.6,.5,.4,ember,2.6)
   // Coals under a long hearth, and the anvil it was feeding.
   for(const e of [-1,1]){b(e*6.4,.6,-3,2.4,1.8,4.6,stone);b(e*6.4,1.6,-3,1.8,.3,4,0x2a1218,255);for(let i=0;i<8;i++)gem(e*6.4+range(-.7,.7),1.8,-4.7+i*.5,.3,.24,.3,i%3?ember:0xffd257,2.4,i);glow(e*6.4,2.2,-3,1.3);stop(e*6.4,-4,1.5);stop(e*6.4,-2,1.5)
    spin(e*8.6,3.4,[[-.5,1],[.5,.95,slate],[.7,.6,iron],[2.8,.5,rust],[3.1,1.1,brass],[3.5,1.2,iron],[3.52,.9,dark]],9);gem(e*8.6,3.9,3.4,.7,1.1,.7,ember,2.6);glow(e*8.6,4.2,3.4,1);stop(e*8.6,3.4,.95)}
   b(-4.6,.5,4.8,1.6,1.4,1.2,iron,255);b(-4.6,1.5,4.8,3,.7,1.3,plate,255);gem(-6.4,1.5,4.8,.9,.3,.5,plate,1.1);stop(-4.6,4.8,1.3);rod([-4.2,1.95,4.7],[-3.2,4.2,5.2],.24,oak);b(-4.4,2.2,4.7,1.5,.8,.9,slate,255,.4)
   for(let i=0;i<9;i++){const w=i*2.4;rod([sin(w)*(3+.5*i),.08,2.4+cos(w)*2],[sin(w)*(3+.5*i)+.9,.08,2.8+cos(w)*2],.18,i%2?rust:slate,255)}
  },
  // Asterion guards the first turn of the maze. The horns point at its own stars.
  ()=>{
   const sky=0x8fe3ff
   // Low walls of the old labyrinth.
   for(const [r,from,to] of [[9.6,1.9,4.38],[6.6,2.35,3.95]])for(let i=0;i<9;i++){const w=from+(to-from)*i/8;if(r>9&&i===6)continue;const m=sin(w)*r,n=-.6+cos(w)*r*.9,h=r>9?2.5+.7*(i%2):1.7+.4*(i%2);b(m,h/2-.3,n,r*(to-from)/8*1.02,h+.6,.9,i%3?white:mix(stone,0xffffff,.4),0,0,0,1,w+PI);b(m,h+.06,n,r*(to-from)/8*1.04,.22,1.1,gold,255,0,0,1,w+PI);stop(m,n,1.15);if(r>9)stop(sin(w+(to-from)/16)*r,-.6+cos(w+(to-from)/16)*r*.9,1)}
   // Great horns on a pedestal, with a constellation strung between.
   spin(0,-5.4,[[-.5,1.9],[.5,1.85,stone],[.7,1.5,gold],[1.8,1.35,white],[2,1.8,gold],[2.4,1.7,white]],12);stop(0,-5.4,1.8);lump(0,3.1,-5.4,1.25,1,1.1,white,1.15,0,255)
   for(const e of [-1,1]){const f=q=>[e*(.8+5.6*sin(q*1.9)-1.2*q*q),3.1+1.1*q+6.4*q*q,-5.4+.5*q];for(let i=0;i<10;i++)rod(f(i/10),f((i+1)/10),1.05-.09*i,i<2?gold:i>7?gold:white,255);gem(...f(1.03),.2,.6,.2,sky,2.4)}
   const stars=[[-3.4,9.2],[-2,7.6],[-.6,8.6],[.9,7.4],[2.2,8.8],[3.6,9.6],[.2,6]];stars.forEach(([m,h],i)=>{gem(m,h,-5,.27,.36,.2,i===6?0xffffff:0xffe58a,2.8);const q=stars[i===5?3:i===6?3:i+1];if(i<5||i===6)rod([m,h,-5],[q[0],q[1],-5],.05,sky,255)});glow(0,7.8,-4.8,1.7)
   for(const e of [-1,1]){spin(e*7.6,4.6,[[-.4,.85],[.4,.8,stone],[.6,.5,white],[3.2,.42,white],[3.4,.75,gold],[3.7,.7,white]],10);gem(e*7.6,4.5,4.6,.45,.8,.45,0xffe58a,2.4);glow(e*7.6,4.6,4.6,.9);stop(e*7.6,4.6,.8)}
  }
 ]
 make[k]()
 kit.setPlain(0);footing(kit,k,centre,1)
}

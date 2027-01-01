// Eight landmarks, one off the road in each region. They stand tall enough to
// be seen from the town, can be walked into, and tell a small story through what
// was left behind. world.js bakes them into its sector buffers. Metres from the
// region's centre. The entrance faces the town.
const {PI,sin,cos,abs,max,min,atan2,hypot}=Math,TAU=PI*2
export const cream=0xffedc6,oak=0x673524,plank=0x9a6238,pitch=0x33232c,gold=0xffbb40,brass=0xc47a2d,slate=0x313b56,copper=0xd0673a,patina=0x4fa58c,bone=0xf3e6cf,ice=0xc9f1ff
export const wonders=[
 {u:74,v:62,r:6.4,name:'The Quiet Mill',verb:'Read the flour ledger',seen:'Mill sails stand still above the trees. Nobody has worked them in years.',inside:'A table laid for two. Only one chair has been pulled out.',
  read:'“Sold: nothing. Ground: enough for one loaf, in case she comes by the road tonight.” The same line fills every page, four hundred nights of it.',end:'The last page only says: “Two loaves.”'},
 {u:-82,v:32,r:6.6,name:'The Fallen Bell',verb:'Count the lamp hooks',seen:'A bell the size of a house lies under a broken headframe.',inside:'Your steps ring. Everything said in here comes back a little warmer.',
  read:'Seven hooks for seven miners. Six lamps hang cold. The seventh hook is worn bright, and its lamp is gone.',end:'Scratched low on the copper, where someone sat waiting: “I rang until they all found the way up.”'},
 {u:80,v:-13,r:7.4,name:'The Ship on the Hill',verb:'Open the ship’s log',seen:'A mast rises from the snow, a long way from any water.',inside:'The stove is swept. Small boots are lined up by the ladder, smallest to largest.',
  read:'“Day 1. The sea has gone out and left us. Day 9. We are teaching the children to call this a house.”',end:'“Day 3,000. Painted the hull again. If the water comes back, we mean to be ready. If it does not, the paint looks nice.”'},
 {u:11,v:-64,r:7,name:'The Star’s Bed',verb:'Look through the eyepiece',seen:'Something violet burns quietly beyond the trees, as tall as a tower.',inside:'The glass hums one note. It is the note you were already humming.',
  read:'The telescope does not point at the sky. It points at the fallen star, close enough to see a small handprint melted into the glass.',end:'A card is tied to the chair: “It was cold when it landed. I kept it company until it was not.”'},
 {u:80,v:-13,r:7.6,name:'The Long Rest',verb:'Untie the oldest ribbon',seen:'White ribs stand over the grass like the frame of a great hall.',inside:'Travellers have slept between these ribs for longer than there has been a road.',
  read:'Every caravan ties a ribbon for a safe crossing. The oldest is not cloth. It is a braid of grass, as thick as your arm, tied by something with no hands.',end:'It walked here from the sea, the drivers say, to be near the singing.'},
 {u:11,v:-64,r:6.2,name:'The Hollow Elder',verb:'Find the highest notch',seen:'One tree stands above all the others, with a light inside it.',inside:'Notches climb the wall, each with a name. Some children grew up here.',
  read:'Ashra, seven years. Ashra, eight. Her brother is always a thumb’s width taller, and always carved by the same careful hand.',end:'The highest notch is far over your head. The tree has been keeping its own height, too.'},
 {u:74,v:65,r:7,name:'The Kneeling Smith',verb:'Touch the open palm',seen:'A giant kneels on the ridge with a hammer as long as a bridge.',inside:'It is warm under the giant. Moss grows where the shadow falls and nowhere else.',
  read:'One hand grips the hammer. The other is cupped over the ground, and inside it, out of the ash, a single green shoot has come up.',end:'It did not fall here. It knelt, so the ash would land on its back.'},
 {u:-22,v:56,r:7,name:'The Unfinished Choir',verb:'Press the lowest key',seen:'Golden pipes catch the light beyond the marble.',inside:'Eight benches in a half circle. Seven hold a candle. One holds a folded coat.',
  read:'The lowest pipe takes a long time to wake. When it does, you feel it in the floor, and the other seven answer without being touched.',end:'The music on the stand stops in the middle of a bar. Someone has pencilled in: “Wait for them.”'}
]
// The ground each one stands on: a low, level rise.
export const LEVEL=11,SLOPE=9
// Where the hero stands to examine each one, in its own frame (right, forward).
const reads=[[1.2,-0.6],[-0.4,-2.6],[0.6,-3.4],[-1.1,1.6],[-1.7,-3],[-1.8,-1.6],[-0.2,-0.2],[0,-2.4]]
export function wonderSpot(k,centre){
 const {u,v}=wonders[k],{x,z}=wonderAt(k,centre),a=atan2(-u,-v)-(k===2?PI/2:0),[m,n]=reads[k];return {x:x+m*cos(a)+n*sin(a),z:z+n*cos(a)-m*sin(a)}
}
export const wonderAt=(k,[cx,cz])=>({x:cx+wonders[k].u,z:cz+wonders[k].v})

// A chisel for anything that stands on its own ground: x, y, z is its middle and
// a its turn. It bakes no state of its own. gates.js uses it too.
export function carver(kit,x,y,z,a,seed){
 const {select,block,box,part,line,turn,face,lamplight,shapes}=kit,{oct,rock,tube}=shapes,c=cos(a),d=sin(a)
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(q,w)=>q+(w-q)*rnd()
 select(x,z)
 // m is right, h up, n toward the entrance.
 const at=(m,h,n)=>[x+m*c+n*d,y+h,z+n*c-m*d]
 const b=(m,h,n,w,t,l,color,kind=0,rz=0,rx=0,light=1,ry=0)=>box(...at(m,h,n),w,t,l,color,a+ry,rz,rx,light,kind)
 const rod=(A,B,w,color,kind=64)=>line(at(...A),at(...B),w,color,kind)
 const gem=(m,h,n,w,t,l,color,light=1.5,ry=0,rz=0,rx=0)=>part(oct,...at(m,h,n),w,t,l,color,a+ry,rz,rx,light)
 const lump=(m,h,n,w,t,l,color,light=1,ry=0,kind)=>part(rock,...at(m,h,n),w,t,l,color,a+ry,0,0,light,kind)
 const spin=(m,n,rows,count=8,h=0)=>{const q=at(m,h,n);turn(q[0],q[1],q[2],rows,count)}
 const quad=(A,B,C,D,color,kind,lo,hi)=>face(at(...A),at(...B),at(...C),at(...D),color,kind,lo,hi)
 const both=(A,B,C,D,color,kind=0,lo=.8,hi=1.1)=>{quad(A,B,C,D,color,kind,lo,hi);quad(B,A,D,C,color,kind,lo*.72,hi*.72)}
 const stop=(m,n,r)=>{const q=at(m,0,n);block(q[0],q[2],r)}
 const glow=(m,h,n,q=.8)=>lamplight.push([...at(m,h,n),q])
 // A round wall of any profile, seen from both sides. gap is the half angle of
 // the way in, and miss leaves out single panels where it has crumbled.
 function shell(rows,n,{gap=.42,door=3.4,miss=()=>false,tone=(c)=>c}={}){
  for(let i=0;i<n;i++){
   const A=(i-.5)*TAU/n,B=(i+.5)*TAU/n,mid=i*TAU/n,open=abs(atan2(sin(mid),cos(mid)))<gap
   for(let j=0;j<rows.length-1;j++){
    const [h0,r0]=rows[j],{0:h1,1:r1,2:color,3:kind=0}=rows[j+1]
    if(open&&h0<door||miss(i,j))continue
    both([sin(A)*r0,h0,cos(A)*r0],[sin(B)*r0,h0,cos(B)*r0],[sin(B)*r1,h1,cos(B)*r1],[sin(A)*r1,h1,cos(A)*r1],tone(color,i,j),kind,.8+.18*sin(mid+.8),1.08+.2*sin(mid+.8))
   }
   if(!open)for(const e of [-.3,.3])stop(sin(mid+e*TAU/n)*rows[0][1],cos(mid+e*TAU/n)*rows[0][1],max(.62,rows[0][1]*2.2/n))
  }
 }
 const candle=(m,h,n,s=1)=>{part(tube,...at(m,h+.12*s,n),.07*s,.26*s,.07*s,cream);gem(m,h+.34*s,n,.05*s,.13*s,.05*s,0xffd27a,2.4);glow(m,h+.4*s,n,.42*s)}
 const table=(m,n,w,l,h=.86,color=plank)=>{b(m,h,n,w,.12,l,color,64);for(const e of [-1,1])for(const f of [-1,1])b(m+e*w*.42,h/2,n+f*l*.4,.12,h,.12,oak,64)}
 const crate=(m,n,s,h=0,ry=0)=>{b(m,h+s/2,n,s,s,s,plank,64,0,0,1,ry);b(m,h+s/2,n,s*1.04,s*.14,s*1.04,oak,64,0,0,1,ry)}
 return {rnd,range,at,b,rod,gem,lump,spin,quad,both,stop,glow,shell,candle,table,crate}
}

export function buildWonder(kit,k,p,[CX,CZ]){
 const {height,select,block,shadow,box,part,line,turn,face,blade,lancet,pennant,foliage,lamplight,shapes,setLod,setFabric,mix}=kit,{cube,oct,rock,tube,spike}=shapes
 const {u,v,r:R}=wonders[k],x=CX+u,z=CZ+v,y=height(x,z),face_=atan2(-u,-v),a=face_-(k===2?PI/2:0),c=cos(a),d=sin(a),stone=p[4],flag=p[5]
 const {rnd,range,at,b,rod,gem,lump,spin,quad,both,stop,glow,shell,candle,table,crate}=carver(kit,x,y,z,a,4877*k+59)
 // Paving, worn at the edges, and a path of stones toward the town.
 for(let q=0;q<46;q++){const w=q*2.4,s=sqrtish(q/46)*(R-.4);b(sin(w)*s,.03,cos(w)*s,range(1.1,1.7),.12,range(1,1.5),mix(stone,p[7],range(.15,.5)),0,0,0,range(.9,1.1),q)}
 for(let q=0;q<7;q++){const s=R+1.1+q*1.35,o=.5*sin(q*2.1);k===2?b(s-2,.02,-o,1.1,.12,1.3,mix(stone,p[7],.35),0,0,0,1,q):b(o,.02,s,range(1.1,1.6),.12,range(.8,1.1),mix(stone,p[7],.35),0,0,0,1,q)}
 shadow(x+1.5,z+2,R*1.7,R*1.6,.5)

 const make=[
  // Sunvale. A tower mill, open to the sky, with its sails locked.
  ()=>{
   const tall=i=>i%14>4&&i%14<11?9:i%14===4||i%14===11?7:6
   shell([[-.6,5.7],[.7,5.6,stone],[3.5,5.2,p[7]],[4,5.18,oak,64],[6.4,4.8,p[7]],[6.8,4.78,oak,64],[9.4,4.4,p[7]],[9.8,4.6,oak,64],[12,4.1,p[7]],[12.3,4.3,brass,255]],14,{miss:(i,j)=>j>=tall(i)})
   lancet(...at(0,-.1,5.75),3.4,4.4,a,oak,64);lancet(...at(0,-.1,5.8),2.9,4.1,a,0x2b2030,64)
   for(const e of [-1,1])rod([e*4.4,9.4,-1.2],[0,14.8,-2.2],.3,oak);rod([0,14.8,-2.2],[0,11.4,6.4],.42,oak);rod([-4.4,9.6,0],[4.4,9.6,0],.36,oak)
   gem(0,11.4,6.6,.8,.8,.8,gold)
   for(let i=0;i<4;i++){
    const w=i*PI/2+.42,s=sin(w),q=cos(w),P=(o,l)=>[o*q+l*s,11.4+l*q-o*s,6.75];rod(P(0,0),P(0,9.6),.26,oak)
    for(let j=1;j<6;j++)rod(P(-.1,j*1.7+.4),P(1.8,j*1.7+.4),.12,oak);rod(P(1.8,2),P(1.8,9.2),.12,oak)
    setFabric(true);if(i!==2)both(P(.1,2.1),P(1.7,2.1),P(1.7,i===1?5.2:9),P(.1,i===1?6.4:9),i%2?cream:flag,255,.95,1.2);setFabric(false)
   }
   spin(-2.5,-2.1,[[0,1.5],[.55,1.45,stone],[.6,1.3,cream],[.62,0,stone]],12);spin(-2.5,-2.1,[[.6,1.2],[1.05,1.15,0x8f98a8],[1.06,0,stone]],12);rod([-2.5,1,-2.1],[-2.5,4.6,-2.1],.2,oak);stop(-2.5,-2.1,1.3)
   table(1.4,-1.9,2.2,1.3);stop(1.4,-1.9,.95)
   for(const e of [-1,1]){spin(1.4+e*.65,-1.9,[[.93,.12],[1.04,.24,e>0?0xb9d3ea:cream]],8);b(1.4+e*1.65,.5,-1.9+(e<0?.5:0),.6,.1,.6,oak,64);b(1.4+e*1.95,.95,-1.9+(e<0?.5:0),.1,1,.6,oak,64)}
   candle(1.4,.94,-1.9);lump(1.1,1.02,-2.2,.26,.14,.18,0xc98a4a)
   for(const [m,n,s] of [[3.2,.9,.62],[3.5,-.1,.55],[-3.6,.6,.6]]){lump(m,s*.7,n,s,s*.9,s*.8,0xe9d9ae);b(m,s*1.5,n,.2,.16,.2,oak)}
  },
  // Copperwood. A mine bell, mouth down, split where it struck the ground.
  ()=>{
   shell([[-.5,6],[.5,6.05,copper,255],[1,5.6,0xe28350,255],[1.3,5.5,patina,255],[1.7,5.4,copper,255],[4,4.9,0xc05c33,255],[4.3,4.95,patina,255],[4.7,4.82,copper,255],[6.6,4.1,0xd97845,255],[7.8,2.9,copper,255],[8.3,1.5,patina,255]],16,{door:4.3,miss:(i,j)=>i===0&&j<9||(i===15||i===1)&&j===7,tone:(q,i)=>i%5===2?mix(q,patina,.4):q})
   spin(0,0,[[8.2,1.3],[8.9,1.2,brass],[9,.6,copper],[10,.7,brass],[10.05,0,copper]],8)
   for(const e of [-1,1]){
    for(const f of [-1,1]){const q=[e*7.4,-.4,f*3.6];rod(q,[e*2.1,e>0?17:12.6,f*1.2],.62,oak);const s=at(q[0],0,q[2]);block(s[0],s[2],.7)}
    for(let j=1;j<(e>0?6:4);j++){const h=j*2.8,w=h/17;rod([e*(7.4-5.3*w),h,-(3.6-2.4*w)],[e*(7.4-5.3*w),h,3.6-2.4*w],.3,oak);rod([e*(7.4-5.3*w),h,-(3.6-2.4*w)],[e*(7.4-5.3*(w+.16)),h+2.7,3.6-2.4*(w+.16)],.2,plank)}
   }
   rod([2.1,17,0],[-.6,15.6,0],.6,oak);rod([-2.1,12.6,0],[-1,13.4,.4],.55,oak);rod([.2,15.9,0],[.1,10,0],.1,slate,255)
   for(let i=0;i<14;i++){const w=i*TAU/14,q=w+TAU/14;rod([2.3,17.6+cos(w)*1.9,sin(w)*1.9],[2.3,17.6+cos(q)*1.9,sin(q)*1.9],.26,brass,255);if(i%2)rod([2.3,17.6,0],[2.3,17.6+cos(w)*1.8,sin(w)*1.8],.12,copper,255)}
   for(let i=0;i<7;i++){const w=PI-.9+i*.3,m=sin(w)*4.7,n=cos(w)*4.7;rod([m*1.04,2.5,n*1.04],[m*.94,2.4,n*.94],.09,i===6?gold:slate,255);if(i<6){b(m*.93,1.95,n*.93,.26,.42,.26,slate,255);b(m*.93,2.2,n*.93,.34,.07,.34,brass,255);b(m*.93,1.68,n*.93,.34,.07,.34,brass,255)}}
   b(-1.9,.28,-2.2,1.5,.5,.6,plank,64);lump(-1.5,.66,-2.2,.42,.16,.3,flag);lump(1.5,.3,-2.6,.95,.66,.8,slate);gem(1.5,.9,-2.6,.4,.5,.4,brass);stop(1.5,-2.6,.9);candle(-2.3,.54,-2.2)
  },
  // Frostmere. A whole ship, upright, two hundred metres from any shore.
  ()=>{
   const L=8.6,W=t=>3.7*(1-max(0,t)**2.6*.93)*(1-max(0,-t-.5)*.7),up=t=>3.9+1.9*t*t
   const P=(e,t,j)=>{const f=j/5;return [e*W(t)*(.72+.28*sin(f*PI/2)),-.4+f*(up(t)+.4),-t*L]},N=14
   for(const e of [-1,1])for(let i=0;i<N;i++){
    const t=i/N*2-1,q=(i+1)/N*2-1,open=e>0&&(i===6||i===7)
    for(let j=0;j<5;j++)if(!(open&&j<4))both(P(e,t,j),P(e,q,j),P(e,q,j+1),P(e,t,j+1),j===4?0xf4e6c8:j===3?flag:mix(0x35607c,0x7fb2c4,.25+.2*(j%2)+.1*sin(i*3)),64,.8,1.15)
    rod(P(e,t,5),P(e,q,5),.26,oak);if(i%2&&!open)rod(P(e,t,0),P(e,t,5),.2,oak)
    if(!open){const s=P(e,(t+q)/2,2);stop(s[0],s[2],.72)}
   }
   for(const m of [-1.6,0,1.6])stop(m,L*.98,.9)
   both(P(-1,-1,0),P(1,-1,0),P(1,-1,5),P(-1,-1,5),0x4b7d96,64);rod([0,4.4,-L+.2],[0,8,-L-3.6],.36,oak);gem(0,8.2,-L-3.8,.3,.7,.3,gold)
   const M=[0,0,-1.4];rod([0,-.3,M[2]],[0,18.5,M[2]],.5,oak);stop(0,M[2],.5);rod([-4.6,13.4,M[2]],[4.6,13.4,M[2]],.26,oak);rod([-3.6,8,M[2]],[3.6,8,M[2]],.22,oak)
   setFabric(true);for(let i=0;i<6;i++){const w=i/6*2-1,q=(i+1)/6*2-1,B=s=>-.9*(1-s*s),low=i===4?10.6:8.2;both([w*3.5,low,M[2]+B(w)*.6],[q*3.5,low,M[2]+B(q)*.6],[q*4.3,13.2,M[2]],[w*4.3,13.2,M[2]],i%2?cream:flag,255,.9,1.25)}
   both([0,18.3,M[2]],[2.6,17.8,M[2]+.4],[2.4,17,M[2]+.2],[0,17,M[2]],flag,255,1,1.4);setFabric(false)
   for(const e of [-1,1])for(const t of [-.6,.45])rod([0,15.6,M[2]],P(e,t,5),.07,slate,255);rod([0,17,M[2]],[0,8,-L-3.4],.07,slate,255)
   for(let i=0;i<9;i++){const q=P(i%2?1:-1,i/9*1.7-.8,5);gem(q[0],q[1]-.5,q[2],.1,.6,.1,ice,1.5)}
   spin(-1.9,-4.6,[[0,.55],[.2,.5,slate],[1.1,.5,0x232a3c],[1.2,.6,brass],[1.22,.15,slate],[4.6,.14,slate]],8);gem(-1.9,.6,-4.1,.2,.22,.1,0xffa03a,2.4);glow(-1.9,.8,-3.9,1);stop(-1.9,-4.6,.6)
   for(let i=0;i<5;i++){const s=.55+i*.12;for(const e of [-1,1])b(-2.3+e*.12*s,.16*s+.05,-2.2+i*.62,.15*s,.34*s,.3*s,i%2?0x9b4d2f:flag)}
   table(1.7,-4.5,1.3,1.8);stop(1.7,-4.5,.85);candle(1.4,.93,-4.9);b(1.8,.97,-4.3,.6,.08,.8,cream);b(1.8,.99,-4.3,.05,.1,.8,oak);rod([-2.5,1.9,2.6],[-1,1.7,5.2],.5,0xd8a75e,255);crate(1.7,4.4,.9);crate(1.5,5.4,.7,0,.4);stop(1.6,4.8,.9)
  },
  // Starfall. The star that fell here, and the chair of whoever sat with it.
  ()=>{
   for(let i=0;i<13;i++){
    const w=(i+1)*TAU/14,q=i%3===0?1.5:1,h=q*range(3.6,5.4),s=R-.3+range(-.3,.4),lean=.24
    gem(sin(w)*s,h*.55,cos(w)*s,q*.95,h,q*.95,i%2?flag:mix(flag,0xff9cf0,.5),1.35+.3*(i%2),w,0,lean);lump(sin(w)*(s+.5),.1,cos(w)*(s+.5),1.3,.7,1.2,stone);stop(sin(w)*s,cos(w)*s,1.05*q);if(i%4===1)glow(sin(w)*(s-1),1.6,cos(w)*(s-1),.7)
   }
   gem(0,7.6,-R-1.2,2.6,9.4,2.6,mix(flag,0xffffff,.22),1.75,.3,.1,-.1);gem(1.9,4,-R-.6,1.5,5.6,1.5,flag,1.5,.8,-.3);gem(-2.3,3.6,-R-.4,1.4,5,1.4,0xff9cf0,1.4,0,.34);stop(0,-R-1,2.8);glow(0,3,-R+1.6,1.3)
   for(let i=0;i<12;i++){const w=i*2.4,s=1.5+i*.36;gem(sin(w)*s,.08,cos(w)*s,.12,.2,.12,0xe8b8ff,1.8,w)}
   for(const e of [-1,0,1])rod([e*.9-1.1,0,.5+(e?0:.9)],[-1.1,1.6,.6],.1,oak);rod([-1.1,1.75,.9],[-.8,2.3,-1.4],.34,brass,255);rod([-1.16,1.65,1.3],[-1.1,1.75,.9],.2,slate,255);gem(-.78,2.33,-1.55,.2,.2,.08,ice,2);stop(-1.1,.6,.6)
   b(1,.55,.9,.9,.12,.9,oak,64);b(1,1.15,1.32,.9,1.2,.12,plank,64);for(const e of [-.38,.38])for(const f of [.55,1.25])b(1+e,.27,f,.1,.55,.1,oak,64);lump(1,.68,.86,.45,.13,.45,0x6c4fd0);b(1.3,1.1,1.22,.22,.3,.03,cream);stop(1,1,.55)
   b(2.5,.22,-.6,1,.44,.7,plank,64);candle(2.3,.44,-.6);spin(2.75,-.6,[[.44,.1],[.62,.12,cream]],7);lump(3.1,.2,.8,.6,.24,.5,flag)
  },
  // Goldsteppe. The bones of something that walked out of the sea.
  ()=>{
   for(let i=0;i<8;i++){
    const n=6.6-i*2.05,s=1-.11*abs(i-2.6),w=5.1*s,h=9.6*s
    for(const e of [-1,1]){
     if(e>0&&i===6)continue
     let last=[e*w*.86,-.4,n];for(let j=1;j<=7;j++){const q=j/7*PI*.52,A=[e*(w*cos(q*1.02)+.55*s*sin(q*2)),h*sin(q),n-j*.09];rod(last,A,(.62-j*.045)*s,mix(bone,0xd9b98a,j<2?.55:.05*j),255);last=A}
     stop(e*w*.9,n,.68)
    }
    b(0,h+.05,n-.7,1.05*s,.9*s,1.35,bone,255);gem(0,h+.9*s,n-.7,.24,1.05*s,.5,bone,1.1)
   }
   const S=-12.6;lump(0,2.5,S,2.7,2.3,3,bone,1.1,0,255);lump(0,1.5,S+2.9,1.7,1.4,2.4,bone,1.08,0,255);for(const e of [-1,1]){gem(e*1.75,2.9,S+1.3,.62,.72,.5,pitch,.6);let l=[e*1.5,1.2,S+3.6];for(let j=1;j<6;j++){const A=[e*(1.5+1.7*sin(j*.5)),1.2+j*j*.19,S+3.6-1.5*sin(j*.42)];rod(l,A,.52-j*.07,0xfff3dd,255);l=A}}stop(0,S,2.6);stop(0,S+3,1.9)
   for(let i=0;i<30;i++){const s=i/29,q=s*PI,m=-4.2+8.4*s,h=6.6-1.5*sin(q);if(i%2){setFabric(true);both([m,h,1],[m+.3,h,1],[m+.34,h-.9-.4*(i%3),1.1],[m+.05,h-.8-.4*(i%3),1.1],[flag,gold,0x2fa6a0,cream,0xe0672f][i%5],255,1,1.3);setFabric(false)}if(i<29){const m2=m+8.4/29,h2=6.6-1.5*sin((i+1)/29*PI);rod([m,h,1],[m2,h2,1],.06,oak)}}
   spin(0,-1.4,[[0,.9],[.3,.85,stone],[.32,.5,pitch]],9);for(let i=0;i<4;i++)rod([.5*sin(i*1.6),.25,-1.4+.5*cos(i*1.6)],[0,.75,-1.4],.13,oak);gem(0,.8,-1.4,.22,.5,.22,0xff9a34,2.3);glow(0,1.1,-1.4,1.1);stop(0,-1.4,.7)
   for(const [m,n,q,t] of [[-2.4,-.4,flag,.2],[2.4,-.6,0x2fa6a0,-.3],[2.2,-3.2,gold,-.8]]){b(m,.12,n,1,.18,2.1,q,240,0,0,1,t);b(m,.26,n-.8,.8,.2,.45,cream,0,0,0,1,t)}
   for(let j=0;j<7;j++)rod([-2.9+.09*sin(j*2),.3+j*.42,-4.3],[-2.9+.09*sin(j*2+2),.72+j*.42,-4.3],.24-.01*j,j%2?0x9fae55:0x7d8d3e);
   rod([-3.2,3.3,-4.3],[-2.6,3.3,-4.3],.2,0x9fae55)
  },
  // Thornwild. A living tree with a room in it.
  ()=>{
   const bark=0x6a4a34,moss=p[3]
   shell([[-.7,6.6],[.6,5.6,bark,64],[2.4,4.9,0x7a563b,64],[5,4.5,bark,64],[8,4.1,0x7a563b,64],[11,3.7,bark,64],[14,3.9,0x7a563b,64]],15,{gap:.36,door:4.8,miss:(i,j)=>j===3&&(i===5||i===10)||j===4&&i===8,tone:(q,i,j)=>i%4===1?mix(q,moss,.32):mix(q,0x3d2a22,.14*(i%3))})
   for(let i=0;i<9;i++){const w=(i+.5)*TAU/9;if(abs(atan2(sin(w),cos(w)))<.5)continue;let l=[sin(w)*5,2.2,cos(w)*5];for(let j=1;j<5;j++){const s=5+j*1.05,A=[sin(w+.05*j)*s,2.2-j*.62,cos(w+.05*j)*s];rod(l,A,1.2-j*.2,j%2?bark:0x7a563b);l=A}}
   for(let i=0;i<8;i++){
    const w=i*TAU/8+.3,s=range(5.4,7.6),h=range(15.2,18.8);rod([sin(w)*3,12.4,cos(w)*3],[sin(w)*s,h,cos(w)*s],.95,bark);const q=at(sin(w)*s,h+1.2,cos(w)*s);foliage(...q,4.3,2.7,4.3,p[2],p[3],8,10)
    setLod(1);for(let j=0;j<2;j++)rod([sin(w+j*.4)*(s-.6),h,cos(w+j*.4)*(s-.6)],[sin(w+j*.4)*(s-.5),h-range(3,6),cos(w+j*.4)*(s-.5)],.09,moss,192);setLod(0)
   }
   foliage(...at(0,20.6,0),5.6,3.4,5.6,p[2],p[3],10,18)
   for(let i=0;i<9;i++){const e=i%2,h=.95+i*.26+(i>7?2.6:0);b(-3.3+e*.55,h,-3.1+.05*i-e*.38,.42,.07,.1,e?gold:cream,255,0,0,1.25,.85)}
   for(const e of [-.45,.45])rod([1.6+e,8.6,-1.2],[1.6+e,1,-1.2],.06,0xcdb27a);b(1.6,.98,-1.2,1.2,.1,.5,plank,64)
   for(const [w,h] of [[2.2,2.2],[2.7,3.4],[3.7,2.7],[4.3,3.9]]){const m=sin(w)*4.1,n=cos(w)*4.1;b(m*.98,h,n*.98,1.4,.1,.6,plank,64,0,0,1,w);for(let j=0;j<3;j++)spin(m*.95-cos(w)*(j-1)*.4,n*.95+sin(w)*(j-1)*.4,[[h+.05,.1],[h+.3+.08*j,.12,[flag,gold,p[8]][j]],[h+.32+.08*j,.05,cream]],6)}
   table(-1,-2.5,1.6,1);stop(-1,-2.5,.8);candle(-1.3,.93,-2.5);b(-.7,.97,-2.4,.5,.06,.36,cream);for(let i=0;i<5;i++){const w=i*1.3,h=5+i*1.15;gem(sin(w)*2,h,cos(w)*2,.13,.2,.13,0xffe58a,2.6);glow(sin(w)*2,h,cos(w)*2,.55)}
   for(let i=0;i<7;i++){const w=1+i*.75,q=[sin(w)*4,cos(w)*4];spin(q[0],q[1],[[0,.09],[.3,.08,cream],[.31,.32,p[8]],[.5,0,p[8]]],7)}
  },
  // Ashen Rift. A smith of iron and stone, kneeling over something small.
  ()=>{
   const iron=0x4b4658,rust=0x8a4a3c,T=(m,h,n,w,t,l,color=iron,...q)=>b(m,h,n,w,t,l,color,255,...q)
   for(const e of [-1,1]){
    T(e*4.6,1.2,1.4,2.6,2.6,5.4,iron);T(e*4.6,3.3,-.6,2.4,3.2,2.5,0x5a5468,e*.06,.35);T(e*4.6,2.7,3.6,2.9,1.2,1.5,rust);T(e*4.6,.5,-3.6,2.2,1.4,4.6,0x403c4c)
    for(const n of [3.4,1.4,-.6,-3,-5])stop(e*4.6,n,1.35)
   }
   T(0,5.6,-3.4,9.4,2.4,3.4,iron,0,.12);T(0,9,-2.4,8.4,5.2,4,0x5a5468,0,.26);T(0,11.8,-1.3,10.6,1.7,3.8,rust,0,.2);T(0,9.2,-.2,3.4,3.2,.5,rust,0,.26);gem(0,9.3,.15,.8,1.1,.4,0xff6a24,2.3);glow(0,8.6,1,1.5)
   for(const e of [-1,1])for(let j=0;j<3;j++)gem(e*(1.1+j*1.1),10.6-j*.7,.15+.1*j,.16,.16,.16,brass,1.2)
   T(0,13.7,.3,2.7,2.9,2.8,iron,0,.4);T(0,14.6,1,3,.7,1.8,rust,0,.4);for(const e of [-1,1]){gem(e*.62,13.5,1.85,.28,.14,.12,0xffa04a,2.4);T(e*1.5,15.4,-.2,.5,1.8,.7,rust,-e*.3)}T(0,12.5,1.6,1.7,1.3,.8,0x37323f,0,.4)
   for(const e of [-1,1]){lump(e*5.9,11.3,-1.2,1.9,1.7,1.9,0x5a5468,1,0,255)}
   rod([6,11,-1],[8.2,7.2,1.6],1.7,iron,255);rod([8.2,7.2,1.6],[7.6,5.2,5.6],1.5,rust,255);lump(7.6,5.1,5.9,1.05,1,1.05,iron,1,0,255)
   rod([7.6,-.4,6.1],[7.6,12.6,5.7],.55,oak);T(7.6,1.2,6.1,3,3.2,4.4,0x37323f);T(7.6,1.2,6.1,3.2,1,4.6,brass);stop(7.6,5,1.7);stop(7.6,7,1.7);gem(7.6,13,5.7,.5,.8,.5,gold)
   rod([-6,11,-1],[-6.6,6.6,1.8],1.7,iron,255);rod([-6.6,6.6,1.8],[-1.6,2.9,-1.6],1.35,rust,255)
   T(-.6,2.65,-2.2,2.3,.55,2,iron,.1);for(let i=0;i<4;i++)rod([-1.3+i*.52,2.6,-1.3],[-1.2+i*.48,1.5,-.6],.36,0x5a5468,255)
   lump(-.2,.12,-1.9,1.2,.3,1.1,0x5b7a42);for(let i=0;i<5;i++)blade(at(-.2+.04*i,.3,-1.9),at(-.12+.04*i,.3,-1.86),at(-.2+.34*sin(i*1.5),1.05,-1.9+.34*cos(i*1.5)),0x8fe04e,192,1,1.1,1.6);gem(-.2,1.14,-1.9,.09,.14,.09,0xfff2a0,2.4);glow(-.2,1,-1.6,.7);stop(-.2,-2.1,.75)
   for(let i=0;i<9;i++){const w=i*2.4,s=.9+i*.22;lump(sin(w)*s,.06,cos(w)*s-1,.5,.13,.45,i%3?0x5b7a42:0x7da04f)}
   for(const [m,n] of [[2,-3],[-2.5,1.8],[2.4,1.6]])candle(m,.1,n,1.3)
  },
  // Dawnspire. A choir with its dome half raised and its organ in tune.
  ()=>{
   for(let i=0;i<9;i++){
    const w=(i-4)*.62+PI,m=sin(w)*6.4,n=cos(w)*6.4,h=i===0?4.4:i===8?6:9;spin(m,n,[[-.5,.95],[.5,.9,p[7]],[.6,.6,gold],[.9,.52,cream],[h-.5,.44,cream],[h-.4,.7,gold],[h,.86,p[7]],[h+.04,0,p[7]]],10);stop(m,n,.95)
   }
   const D=[[9,6.5],[9.6,6.7,p[7]],[11.6,6,cream],[13.6,4.5,p[7]],[15,2.5,cream]]
   for(let i=0;i<10;i++){const A=PI-2.17+i*.434,B=A+.434;for(let j=0;j<4-(i<2?2-i:0)-(i>7?i-7:0);j++){const [h0,r0]=D[j],[h1,r1,q]=D[j+1];both([sin(A)*r0,h0,cos(A)*r0],[sin(B)*r0,h0,cos(B)*r0],[sin(B)*r1,h1,cos(B)*r1],[sin(A)*r1,h1,cos(A)*r1],j===0?gold:i%2?q:mix(q,flag,.35),0,.9,1.2)}rod([sin(A)*6.6,9.3,cos(A)*6.6],[sin(B)*6.6,9.3,cos(B)*6.6],.34,gold,255)}
   for(let i=-5;i<6;i++){const h=8.6-abs(i)*.75+(i%2?.4:0),n=-4.6+abs(i)*.1;spin(i*.6,n,[[1.6,.07],[2.1,.26,gold],[2.2,.25,gold],[h,.25,mix(gold,cream,.3)],[h+.1,.3,brass],[h+.12,.18,pitch]],8);b(i*.6,2.35,n+.25,.18,.24,.06,pitch,255)}
   b(0,.8,-4.4,7,1.7,1.3,oak,64);b(0,1.66,-4.4,7.3,.16,1.5,gold,255);b(0,1.15,-3.55,2.6,.12,.6,cream);for(let i=0;i<12;i++)if(i%7!==2)b(-1.2+i*.22,1.24,-3.55,.1,.07,.36,pitch);for(const m of [-2.4,0,2.4])stop(m,-4.4,1.25);rod([0,1.7,-3.9],[0,2.3,-3.75],.08,brass,255);b(0,2.3,-3.7,.9,.6,.05,cream,0,0,-.2)
   for(let i=0;i<8;i++){const w=PI/2-.1+i*.48+(i>3?.02:0)-PI/2+PI-1.6,m=sin(w)*3.5,n=cos(w)*3.5+1.4;if(abs(m)<.01)continue;b(m,.42,n,1.25,.14,.5,cream,0,0,0,1,w);for(const e of [-.45,.45])b(m+cos(w)*e,.2,n-sin(w)*e,.16,.42,.42,p[7],0,0,0,1,w);if(i===5)b(m,.56,n,.8,.16,.42,flag,240,0,0,1.1,w);else candle(m,.5,n)}
   glow(0,3.4,-2.6,1.4)
  }
 ]
 make[k]()
}
const sqrtish=q=>Math.sqrt(q+.02)

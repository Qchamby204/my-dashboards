// Seven settlements, one for each region beyond Sunvale. Every people builds
// with what its land gives: kiln brick, boat hulls, glass domes, silk, living
// trees, basalt and marble. Geometry is baked into world.js sector buffers.
// Positions are metres from a town's centre. Roads leave it north, east, south
// and west, and along both northern diagonals, so buildings stand between them.
import {townClear} from './sunvale.js';
const {PI,sin,cos,abs,max,min,atan2,hypot}=Math,TAU=PI*2;
const cream=0xffedc6,oak=0x673524,pitch=0x33232c,gold=0xffbb40,brass=0xc47a2d,slate=0x313b56,copper=0xd0673a,patina=0x4fa58c;

// kind, east, south, scale, facing point
export const layouts=[null,
 [['kiln',13,-26,1.15],['kiln',19.5,-31,1.4],['kiln',11.5,-34.5,1],['headframe',-15.5,-30,1],
  ['log',-15.5,10.5,1,-15.5,0],['log',-28.5,11,1.08,-28.5,0],['log',17,11,1.05,17,0],['log',31,11.5,.95,31,0],['log',-28,-10.5,.95,-28,0],['log',29,-10.5,1.05,29,0],['log',-14.5,28,.9,0,28],['ore',14.5,27,1]],
 [['hull',-17.5,12.5,1.05,-4,4],['hull',19,13,1.15,4,2],['hull',-28,-11,.95,-26,2],['hull',29,-11.5,1.1,27,2],['hull',-13,-30,1.05,-2,-29],['hull',14,-31,1.25,0,-28],['ribs',0,31,1],
  ['rack',-15,28,1],['rack',15.5,29,1],['rack',-30,13,1],['bell',32,13,1]],
 [['observatory',15,-32,1],['dome',-17.5,12.5,1.1,-3,3],['dome',19,13.5,1.25,3,3],['dome',-28,-11.5,1.05,-26,0],['dome',29,-11,.9,27,0],['dome',-15.5,29,.9,-2,27],['dome',31,16,.8,24,6],['orrery',-14.5,-29,1],['prisms',15.5,29,1]],
 [['tent',16.5,11.5,1.05,23,20],['tent',32,13,.95,24,20],['tent',16,28.5,.95,24,20],['tent',31.5,28,1.1,24,20],['fire',24,20,1],['tent',-28,-11,1,-26,0],['tent',29,-11,1.1,27,0],
  ['court',-20,18,1],['catcher',-15.5,-30,1.1],['catcher',-20.5,-34.5,.8],['well',14.5,-29.5,1]],
 [['heart',15.5,-32,1],['stump',-17,12.5,1.1,-3,3],['stump',-29.5,20.5,.95,-18,30],['stump',18,13,1.05,3,3],['stump',30.5,20.5,1,20,30],['stump',-28.5,-11.5,1.1,-26,0],['stump',29,-11,.9,27,0],['cap',-14.5,-29,1.2],['cap',-15,29,.9],['cap',16,30,1],
  ['bridge',-17,12.5,1,-29.5,20.5],['bridge',18,13,1,30.5,20.5]],
 [['forge',15.5,-32,1],['anvil',-14.5,-29,1],['basalt',-17,12,1.05,-3,3],['basalt',18.5,12.5,1.15,3,3],['basalt',-29,-11,1.1,-27,0],['basalt',29,-11.5,1,27,0],['basalt',-15.5,29,.95,0,29],['basalt',31.5,17,.9,22,6],['crucible',15.5,29,1]],
 [['keep',0,0,1],['villa',-17,12,1.1,-3,3],['villa',18.5,12.5,1.15,3,3],['villa',-28.5,-11,1,-27,0],['villa',30,-11,1.05,28,0],['rotunda',-14.5,-30,1.1],['villa',-31,14,.9,-22,5],['colonnade',-8.4,30,1],['colonnade',8.4,30,1],['rotunda',18,30,.8]]
];
// Radii kept clear of wild trees, per town.
export const townClearings=layouts.map(l=>l?l.filter(q=>!['ribs','keep','bridge'].includes(q[0])).map(([kind,u,v,s])=>[u,v,(kind==='court'?10:kind==='heart'||kind==='observatory'||kind==='forge'?9:6)*s+1.6]):[]);
// The lot of each town's inn, east and south of its centre.
export const inns=[[17,27],[17,11],[14,-31],[19,13.5],[31.5,28],[18,13],[18.5,12.5],[18.5,12.5]];
const lodging=new Set(['log','hull','dome','tent','stump','basalt','villa']);
// Doorsteps for townsfolk, replacing the shared list in townsfolk.js.
export function townPlaces(k,[cx,cz]){
  const out=[];
  for(const {0:kind,1:u,2:v,3:s,4:tu=0,5:tv=0} of layouts[k])if(lodging.has(kind)){
    const a=atan2(tu-u,tv-v);out.push([u===inns[k][0]&&v===inns[k][1]?'inn':'home',u+sin(a)*5.6*s,v+cos(a)*5.6*s]);
  }
  out.push(['forge',-9.5,5],['stall',8.4,12.6],['well',8,-5.5],['bench',-8,-5.4],['square',3.4,5],['square',-4,-3.2],['square',5,-2.6],['post',3.9,17],['post',-24,3],['post',24,2.6]);
  return out.map(([kind,x,z])=>({kind,x:cx+x,z:cz+z}));
}

// Metres from a spot, given from the town's centre, to the nearest house or place where people stand.
export const townGap=(k,x,z)=>{
  const walls=(k?townClearings[k]:townClear).map(([u,v,r])=>hypot(x-u,z-v)-r),doors=(k?townPlaces(k,[0,0]):[]).map(q=>hypot(x-q.x,z-q.z)-8);
  return Math.min(hypot(x,z)-26,...walls,...doors);
};

// Regions whose town is replaced by a modelled one once it loads. Drying racks and rope bridges stay.
const modelled=new Set([1,2,3,4,5,6,7]);
export function buildTown(kit,k,p,[CX,CZ]){
  const {height,select,block,shadow,box,part,line,turn,tri,face,blade,lancet,pennant,lamp,foliage,lamplight,shapes,setLod,setFabric,mix,tint,castle}=kit,{cube,oct,rock,tube,spike}=shapes;
  let seed=7919*k+31;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd();
  const stone=p[4],flag=p[5],wall=p[7];
  const glass=[0,0xff9024,0xffc85c,0x60eaff,0xffae42,0xc8fa55,0xff6414,0xaafff6][k];
  // A local frame. u is right, h up and v forward, toward the door.
  function site(u,v,a,s,r,sx=1.6){
    const x=CX+u,z=CZ+v,y=height(x,z),c=cos(a),d=sin(a);select(x,z);
    if(r){block(x,z,r*s);shadow(x+1.6,z+1.9,r*s*1.75,r*s*1.7,.66);shadow(x,z,r*s*1.35,r*s*1.35,.7)}
    const at=(m,h,n)=>[x+(m*c+n*d)*s,y+h*s,z+(n*c-m*d)*s];
    const b=(m,h,n,w,t,l,color,kind=0,rz=0,rx=0,light=1,turnBy=0)=>box(...at(m,h,n),w*s,t*s,l*s,color,a+turnBy,rz,rx,light,kind);
    const rod=(A,B,w,color,kind=64)=>line(at(...A),at(...B),w*s,color,kind);
    const gem=(m,h,n,w,t,l,color,light=1.5)=>part(oct,...at(m,h,n),w*s,t*s,l*s,color,a,0,0,light);
    const spin=(m,n,rows,count=12,phase=0)=>{const {0:X,2:Z}=at(m,0,n);turn(X,y,Z,rows.map(([h,r,...q])=>[h*s,r*s,...q]),count,phase)};
    const quad=(A,B,C,D,color,kind,lo,hi)=>face(at(...A),at(...B),at(...C),at(...D),color,kind,lo,hi);
    const both=(A,B,C,D,color,kind,lo,hi)=>{quad(A,B,C,D,color,kind,lo,hi);quad(B,A,D,C,color,kind,lo*.8,hi*.8)};
    return {x,y,z,a,s,at,b,rod,gem,spin,quad,both};
  }
  const glow=(S,m,h,n,q=.6)=>lamplight.push([...S.at(m,h,n),q*S.s]);
  function door(S,m,n,w=1.7,h=2.8,color=oak,frame=stone){
    const L=(q,W,H,c,kind,light=1)=>lancet(...S.at(m,.08,n+q),W*S.s,H*S.s,S.a,c,kind,light);
    L(0,w*1.42,h*1.16,frame,0,1.12);L(.05,w*1.16,h*1.06,pitch,64);L(.1,w,h,color,64);
    for(const q of [.8,1.9])S.b(m,q,n+.13,w*.92,.12,.06,slate,255);
    S.gem(m+w*.3,1.3,n+.2,.09,.11,.09,gold,1.3);
    for(let j=0;j<2;j++)S.b(m,.05-j*.16,n+.55+j*.45,w*1.6+j*.4,.24,.6,stone,0,0,0,1.15);
  }
  function pane(S,m,h,n,w,t,light=1.7,frame=oak){
    const L=(q,W,H,c,kind,g=1)=>lancet(...S.at(m,h-(H-t)*.5,n+q),W*S.s,H*S.s,S.a,c,kind,g);
    L(0,w*1.36,t+.36,frame,64);L(.05,w,t,glass,255,light);
    S.b(m,h+t*.44,n+.09,.07,t*.86,.05,frame,64);S.b(m,h+t*.4,n+.09,w*.95,.07,.05,frame,64);
    S.b(m,h-.18,n+.16,w*1.5,.14,.4,frame,64);glow(S,m,h+t*.4,n+.2);
  }
  // Two slopes, laid in courses. The eave rises toward both gable ends.
  function gable(S,w,l,h0,h1,tone,light,kind,{sweep=.5,over=.8,rows=5,cols=8,edge=brass}={}){
    for(const side of [-1,1]){
      const P=(i,j)=>{const a=(i/cols-.5)*2,b=j/rows;return [side*(w+over)*(1-b),h0-.35+(h1-h0+.35)*(b-.13*sin(b*PI))+sweep*a**4*(1-b*.5),a*(l+over)]};
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const f=(side>0?.8:1.06)+.09*sin(i*5.3+j*2.9),c=mix(tone,light,(j%2?.14:.4)+.12*sin(i*2.7+j));
        const q=side>0?[P(i+1,j),P(i,j),P(i,j+1),P(i+1,j+1)]:[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];
        S.quad(...q,c,kind,f*.74,f*1.22);
        if(!j){const d=q.map(v=>[v[0],v[1]-.2,v[2]]);S.quad(d[0],d[1],q[1],q[0],edge,255,.8,1.1);S.quad(d[1],d[0],[d[0][0]*.7,d[0][1]+.3,d[0][2]],[d[1][0]*.7,d[1][1]+.3,d[1][2]],pitch,64,.5,.6)}
      }
      for(const e of [0,cols])for(let j=0;j<rows;j++){const A=P(e,j),B=P(e,j+1);S.rod(A,B,.24,edge,255)}
    }
    for(const e of [-1,1]){
      const A=[-w,h0-.1,e*l],B=[w,h0-.1,e*l],C=[0,h1-.15,e*l];
      e>0?tri(S.at(...A),S.at(...B),S.at(...C),wall,0,.8,.8,1.05):tri(S.at(...B),S.at(...A),S.at(...C),wall,0,.7,.7,.9);
    }
    S.rod([0,h1+.04,-l-over],[0,h1+.04,l+over],.3,edge,255);
  }

  const make={
    // Copperwood. Stacked logs on brick footings under beaten copper.
    log(S){
      S.b(0,.1,0,6.6,1.8,7.4,stone);
      for(let j=0;j<6;j++){
        const h=1.25+j*.46,c=j%2?0x8a4a2a:0xa55c33;
        for(const e of [-1,1]){S.rod([e*3,h,-3.95],[e*3,h,3.95],.48,c);S.rod([-3.6,h+.2,e*3.35],[3.6,h+.2,e*3.35],.46,c)}
      }
      S.b(0,2.4,0,5.9,2.9,6.5,0x74402a,64);
      gable(S,3.2,3.5,3.9,7.7,0xa9482c,0xe98748,128,{sweep:.25,over:1});
      for(const e of [-1,1]){S.rod([e*2.2,3.8,3.75],[0,7.2,3.75],.26,oak);S.rod([e*1.4,8.3,4.6],[e*-.5,6.9,4.6],.2,oak)}
      door(S,0,3.62,1.7,2.9,0xb8542c);for(const e of [-1,1])pane(S,e*2.1,1.75,3.6,.9,1.3);pane(S,0,4.9,3.62,1,1.3);
      // A pot chimney, bound in copper and never quite straight.
      S.b(2,5.8,-1.6,1,4.4,1,0xa8553c,0,.03);S.b(2,7.9,-1.6,1.25,.26,1.25,patina,255);S.spin(2,-1.6,[[8,.4],[8.9,.3,0xb8542c,0],[8.92,0,pitch]],7);
      setLod(1);for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)S.rod([-4.1-.15*j,.35+j*.42,-2.2+i*.46+j*.22],[-5.3+.1*j,.35+j*.42,-2.2+i*.46+j*.22],.4,i+j&1?0xc98a52:0xa86a3c);setLod(0);
    },
    kiln(S){
      S.spin(0,0,[[-1,3.1],[.8,3.05,stone,0],[1,2.85,brass],[1.2,2.8,0xa14f36,0],[3.6,2.65,0xb95e3c,0,1.1],[3.8,2.72,patina],[4.1,2.6,patina],[5.6,1.9,0xa14f36,0],[7.4,1.12,0xb95e3c,0,1.1],[7.55,1.2,patina],[7.9,1.12,patina],[9.8,.86,0x8d452f,0],[10,1.05,copper],[10.4,1,copper],[10.42,.7,pitch],[10.1,0,0xff8a30,255,2,2]],14);
      for(let i=0;i<3;i++){
        const a=i*TAU/3,x=S.x+sin(a)*2.78*S.s,z=S.z+cos(a)*2.78*S.s;
        lancet(x,S.y+.2,z,1.7*S.s,2.4*S.s,a,stone,0,1.1);lancet(x+sin(a)*.06,S.y+.25,z+cos(a)*.06,1.2*S.s,1.95*S.s,a,0xff7a22,255,1.9);
        lamplight.push([x+sin(a)*.6,S.y+1.4,z+cos(a)*.6,1]);
      }
      for(let i=0;i<9;i++){const a=i*2.4;part(rock,S.x+sin(a)*3.7*S.s,S.y+.1,S.z+cos(a)*3.7*S.s,.5,.34,.46,i%3?0xb5654a:0x5a4640,a)}
    },
    // The winding wheel over the deep seam. It can be seen from every road.
    headframe(S){
      for(const e of [-1,1])for(const f of [-1,1]){S.rod([e*2.6,-.3,f*2.8],[e*1.1,11.4,f*1.1],.5,oak);S.spin(e*2.6,f*2.8,[[-.6,.7],[.5,.62,stone,0],[.52,0,brass]],7)}
      for(const [h,w] of [[3,2.25],[6,1.8],[9,1.4]])for(const e of [-1,1]){S.rod([-w,h,e*w],[w,h,e*w],.28,oak);S.rod([e*w,h,-w],[e*w,h,w],.28,oak);S.rod([-w,h,e*w],[w*.8,h+2.8,e*w*.8],.2,0x8a4a2a)}
      S.b(0,11.5,0,3.2,.34,3.2,oak,64);
      for(let i=0;i<16;i++){const a=i*TAU/16,b=a+TAU/16;S.rod([.0,13.3+cos(a)*2.3,sin(a)*2.3],[.0,13.3+cos(b)*2.3,sin(b)*2.3],.3,copper,255);if(i%2)S.rod([0,13.3,0],[0,13.3+cos(a)*2.2,sin(a)*2.2],.14,brass,255)}
      S.gem(0,13.3,0,.5,.5,.5,gold);for(const e of [-1,1])S.rod([e*.9,11.5,0],[e*.5,13.4,0],.3,oak);
      S.rod([0,13,2.3],[0,.5,.4],.07,slate,255);S.spin(0,0,[[-.3,1.7],[.9,1.6,stone,0],[1,1.7,copper],[1.02,1.2,pitch],[.2,0,pitch]],10);
      S.rod([0,13.3,-2.3],[0,2.6,-6.6],.07,slate,255);S.b(0,1.4,-6.8,3,2.6,2.2,0x8a4a2a,64);S.b(0,2.9,-6.8,3.6,.3,2.8,copper,128);
      block(S.x,S.z,2.4);
    },
    ore(S){
      for(const e of [-.5,.5])S.rod([-5,.12,e],[5,.12,e],.12,slate,255);for(let i=-4;i<5;i++)S.b(i*1.1,.05,0,.3,.12,1.7,oak,64);
      for(const m of [-2.6,1]){
        S.b(m,.95,0,2.3,1.1,1.5,0x7a4a3a,64);S.b(m,1.5,0,2.5,.18,1.7,copper,255);
        for(const e of [-.7,.7])for(const f of [-1,1])part(tube,...S.at(m+e,.38,f*.72),.34,.12,.34,slate,S.a,0,PI/2);
        for(let i=0;i<6;i++)part(rock,...S.at(m-.7+i*.28,1.66+.1*sin(i*3),.3*sin(i*5)),.42,.36,.4,i%2?copper:0x9c5a44,i,0,0,i%2?1.35:1);
      }
      block(S.x,S.z,1.6);block(S.x-2.6,S.z,1.5);
    },
    // Frostmere. Retired boats, turned keel up and lit from inside.
    hull(S){
      S.b(0,-.1,0,6.4,1.5,8.6,stone);S.b(0,.72,0,6.7,.2,8.9,0xdff2fa);
      const N=9,M=6,W=t=>3.35*(1-max(0,-t)**3.2*.94)*(1-max(0,t-.4)*.12),H=t=>5.6+.7*t*t+(t<0?1.1*t*t:0);
      const P=(i,j)=>{const t=i/N*2-1,a=j/M*PI/2;return [cos(a)*W(t),.8+sin(a)**.86*(H(t)-.8),t*4.7]};
      for(const e of [-1,1])for(let i=0;i<N;i++)for(let j=0;j<M;j++){
        const m=(q)=>[q[0]*e,q[1],q[2]],q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)].map(m),f=(e>0?.78:1.05)+.07*sin(i*3+j*5);
        const c=j===M-1?0xf1fbff:mix(0x356783,0x79adc0,(j%2?.2:.55)+.1*sin(i*4));
        e>0?S.quad(q[1],q[0],q[3],q[2],c,j===M-1?0:64,f*.72,f*1.2):S.quad(q[0],q[1],q[2],q[3],c,j===M-1?0:64,f*.72,f*1.2);
      }
      for(let i=0;i<N;i++){const h=t=>H(t/N*2-1)+.05;S.rod([0,h(i),(i/N*2-1)*4.7],[0,h(i+1),((i+1)/N*2-1)*4.7],.42,0x7a4630)}
      for(const i of [2,5,8])for(const e of [-1,1])for(let j=0;j<M-1;j++){const A=P(i,j),B=P(i,j+1);S.rod([A[0]*e*1.02,A[1],A[2]],[B[0]*e*1.02,B[1],B[2]],.2,0x7a4630)}
      // The plank wall at the stern, with a round door lamp and a figurehead.
      for(let j=0;j<M;j++){const A=P(N,j),B=P(N,j+1);S.quad([-A[0],A[1],4.6],[A[0],A[1],4.6],[B[0],B[1],4.6],[-B[0],B[1],4.6],j%2?0x9c5f3c:0xb4744a,64,.8,1.05)}
      door(S,0,4.62,1.8,2.9,0x2a86a0,0x7a4630);for(const e of [-1,1])pane(S,e*1.95,1.8,4.62,.8,1.2);S.gem(0,4.75,4.7,.62,.62,.16,glass,1.8);
      for(let i=0;i<5;i++)S.gem(-1.6+i*.8,5.9-.32*abs(i-2)-.4,5.1,.09,.5+.2*sin(i*4),.09,0xc9f2ff,1.3);
      S.rod([0,H(1),4.7],[0,H(1)+1.7,6.1],.34,0x7a4630);S.gem(0,H(1)+1.9,6.3,.3,.5,.34,gold);
    },
    // The bones of the last leviathan, set along the south road.
    ribs(S){
      for(let i=0;i<5;i++){
        const n=-11+i*4.6,h=8.2+1.2*sin(i*1.4),w=5.6;
        for(const e of [-1,1]){
          let A=null;for(let j=0;j<=7;j++){const t=j/7,a=t*1.62,B=[e*w*cos(a*.97)*(1+.16*sin(a*2)),-.5+h*sin(a*.97),n+.8*sin(t*PI)];if(A)S.rod(A,B,.62-.38*t,j%2?0xf3ead6:0xe2dccb,0);A=B}
          const {0:X,2:Z}=S.at(e*w,0,n);block(X,Z,.75);shadow(X,Z,1.6,1.5,.6);part(rock,X,height(X,Z)+.1,Z,1,.6,.9,0xeaf7ff);
        }
        if(i%2===0){S.rod([0,h-.6,n+.4],[0,h-2,n+.4],.05,slate,255);S.gem(0,h-2.3,n+.4,.26,.4,.26,glass,1.9);glow(S,0,h-2.3,n+.4,1)}
      }
    },
    rack(S){
      for(const e of [-1,1])for(const f of [-1,1])S.rod([e*2.4,-.2,f*1.1],[e*2.3,3.5,-f*.15],.18,0x7a4630);
      for(const h of [2,3.2])S.rod([-2.8,h,0],[2.8,h,0],.13,oak);
      for(const h of [2,3.2])for(let i=0;i<8;i++){const m=-2.1+i*.6;S.gem(m,h-.45,0,.16,.42,.09,i%3?0x9cc7d4:0xe8a27c,1.15);S.gem(m,h-.9,0,.17,.12,.05,0x6f9cae,1)}
      for(let i=0;i<4;i++)S.spin(-1.5+i*1.05,1.8,[[0,.36],[.45,.44,0x8a5634,64],[.9,.36,0x8a5634,64],[.92,.3,0xcfeaf5]],8);
      block(S.x,S.z,1.7);shadow(S.x,S.z,3,2.4,.5);
    },
    bell(S){
      S.spin(0,0,[[-1,2.3],[.8,2.2,stone,0],[1,2.3,0xeaf7ff],[1.05,1.7,slate],[6.5,1.2,0x79adc0,64],[6.7,1.5,brass]],8);
      for(let i=0;i<4;i++){const a=(i+.5)*PI/2;S.rod([sin(a)*1.3,6.7,cos(a)*1.3],[sin(a)*1.2,9.4,cos(a)*1.2],.24,0x7a4630)}
      S.spin(0,0,[[7.4,.85],[7.6,.8,gold],[8.5,.5,gold],[8.9,.1,brass]],10);S.spin(0,0,[[9.3,2],[9.5,1.95,0xeaf7ff,0],[11.6,.12,0x4d86a4,128],[12.8,.04,gold]],8);
      block(S.x,S.z,2.3);
    },
    // Starfall. Glass domes that open to the night.
    dome(S){dome(S,3.5,2.7,false)},
    observatory(S){
      dome(S,6.6,6.8,true);
      for(let i=0;i<8;i++){const a=S.a+(i+.5)*TAU/8,X=S.x+sin(a)*7.7,Z=S.z+cos(a)*7.7,Y=height(X,Z);turn(X,Y,Z,[[-1,.7],[.6,.66,stone,0],[.7,.5,brass],[5.4,.36,wall,0],[5.6,.6,gold]],7);line([X,Y+5.5,Z],[S.x+sin(a)*6.4,Y+7,S.z+cos(a)*6.4],.4,stone,0);part(oct,X,Y+6.4,Z,.3,.8,.3,glass,0,0,0,1.9)}
    },
    orrery(S){
      S.spin(0,0,[[-1,2.7],[.5,2.6,stone,0],[.7,2.7,gold],[.75,1.1,slate],[2.8,.4,wall,0],[3,.7,brass],[3.1,0,slate]],12);
      S.gem(0,5.6,0,.95,1.15,.95,0xffd37a,1.8);glow(S,0,5.6,0,1.4);
      for(const [r,q,c] of [[2,.5,gold],[3.1,-.35,brass],[4.2,.2,gold]]){
        const P=t=>[sin(t)*r,5.6+cos(t)*r*sin(q),cos(t)*r*cos(q)];for(let i=0;i<24;i++)S.rod(P(i*TAU/24),P((i+1)*TAU/24),.13,c,255);
        const o=P(r*2.2);S.gem(...o,.36,.36,.36,r>3?glass:0xd98cff,1.6);
      }
      block(S.x,S.z,2.7);
    },
    prisms(S){
      for(let i=0;i<7;i++){const a=i*TAU/7,r=i?2.6:0,h=i?2.2+1.2*sin(i*4):5;S.gem(sin(a)*r,h*.7,cos(a)*r,.5+h*.06,h*.8,.5+h*.06,i%2?0xc06bff:glass,1.5)}
      block(S.x,S.z,2.6);glow(S,0,2.4,0,1.2);
    },
    // Goldsteppe. Silk pavilions pitched in circles.
    tent(S){
      const N=16,rows=[[2.15,3.55],[2.5,3.9],[3.6,2.5],[4.8,1.35],[6.2,.5],[6.7,.12]],P=(i,h,r)=>{const a=i*TAU/N;return [sin(a)*r,h+(r>3.8?.16*cos(i*PI):0),cos(a)*r]};
      S.spin(0,0,[[-.8,3.75],[.16,3.7,0xb77a45,0],[.2,3.4,0xe0ab62,0],[.21,0,0xb5533a]],N);
      setFabric(true);
      for(let i=0;i<N;i++){
        const c=i%2?flag:cream,f=1.0-.22*sin(i*TAU/N)-.1*cos(i*TAU/N);
        if(i>0&&i<N-1||false)S.both(P(i,0,3.4),P(i+1,0,3.4),P(i+1,2.3,3.55),P(i,2.3,3.55),i%2?0xe8c389:cream,255,f*.7,f);
        for(let j=1;j<rows.length-1;j++)S.quad(P(i,...rows[j]),P(i+1,...rows[j]),P(i+1,...rows[j+1]),P(i,...rows[j+1]),c,255,f*.82,f*1.2);
        const A=P(i,...rows[1]),B=P(i+1,...rows[1]),C=[(A[0]+B[0])*.51,1.75,(A[2]+B[2])*.51];tri(S.at(...A),S.at(...C),S.at(...B),i%2?gold:flag,255,1.1,.8,1.1);tri(S.at(...C),S.at(...A),S.at(...B),i%2?gold:flag,255,.8,1,1);
      }
      // The door flap, tied back on two lances.
      for(const e of [-1,1]){S.both([e*.25,2.35,3.6],[e*1.5,2.35,3.5],[e*1.75,.1,3.6],[e*1.35,.9,3.7],cream,255,.8,1.1)}
      setFabric(false);
      for(const e of [-1,1]){S.rod([e*1.9,-.2,5.2],[e*1.9,3.1,5.2],.14,oak);S.gem(e*1.9,3.4,5.2,.13,.4,.13,gold)}
      setFabric(true);for(let i=0;i<6;i++){const u=-1.9+i*.633;S.both([u,3,5.2],[u+.633,3,5.2],[u+.633,2.75,3.5],[u,2.75,3.5],i%2?flag:gold,255,.8,1.1)}setFabric(false);
      S.b(0,1.3,2.6,2,2.4,.2,0x6e2f2a,64);glow(S,0,1.7,3.2,1.1);S.gem(0,2.2,3.5,.2,.28,.2,0xffc85c,2);
      S.gem(0,7.2,0,.26,.62,.26,gold,1.5);S.rod([0,6.6,0],[0,8.6,0],.08,brass,255);
      setLod(1);for(let i=0;i<4;i++)S.b(-.9+i*.6,.26,4.4+(i%2)*.5,.8,.18,.8,i%2?flag:0xffc24d,255,0,0,1,i);setLod(0);
    },
    fire(S){
      for(let i=0;i<10;i++){const a=i*TAU/10;part(rock,...S.at(sin(a)*1.3,.12,cos(a)*1.3),.42,.34,.4,stone,a)}
      for(let i=0;i<5;i++){const a=i*1.26;S.rod([sin(a)*.9,.1,cos(a)*.9],[-sin(a)*.1,1.1,-cos(a)*.1],.2,oak);S.gem(sin(a)*.25,.9+.2*sin(i*3),cos(a)*.25,.24,.8,.24,i%2?0xffc23a:0xff7a22,2)}
      glow(S,0,1.2,0,2);block(S.x,S.z,1.4);
      for(let i=0;i<5;i++){const a=i*TAU/5+.4;S.b(sin(a)*3.1,.22,cos(a)*3.1,1.5,.3,.8,i%2?flag:gold,255,0,0,1,a)}
    },
    // A walled court for wagons, open toward the crossroads.
    court(S){
      const W=(m,n,w,l)=>{S.b(m,1.3,n,w,3.4,l,wall);S.b(m,3.05,n,w+.3,.3,l+.3,p[6],128)};
      W(-7,1,.9,13);W(0,7.4,14,.9);W(6.6,3.6,.9,7);
      for(let i=0;i<8;i++)S.b(-6.4+i*1.8,3.5,7.4,.8,.7,.9,wall);
      for(const [m,n] of [[-7,7.4],[6.6,7.4],[-7,-5.4],[6.6,0]]){S.spin(m,n,[[-1,1.35],[4.4,1.2,wall,0,1.1],[4.6,1.45,gold],[5,1.4,p[6],128],[6.3,.7,p[6],128],[6.9,.08,gold]],9);const {0:X,2:Z}=S.at(m,0,n);block(X,Z,1.4)}
      for(let i=0;i<7;i++)block(S.x-7,S.z-5+i*2,.9);for(let i=0;i<8;i++)block(S.x-6+i*1.8,S.z+7.4,.9);for(let i=0;i<4;i++)block(S.x+6.6,S.z+1+i*2,.9);
      for(const [m,n,t] of [[-3.4,3.8,.3],[2.4,4.4,-.4]]){
        const {0:X,2:Z}=S.at(m,0,n),o=site(X-CX,Z-CZ,t,1,1.9);
        o.b(0,1.1,0,2.1,.7,3.8,0x9c4f2c,64);for(const e of [-1,1])for(const f of [-1.2,1.2]){part(tube,...o.at(e*1.2,.72,f),.72,.16,.72,oak,o.a,PI/2);o.gem(e*1.32,.72,f,.16,.16,.16,gold)}
        setFabric(true);for(let i=0;i<6;i++){const A=i*PI/6,B=A+PI/6,q=a=>[cos(a)*1.15,1.45+sin(a)*1.6];o.both([...q(B),-1.9],[...q(A),-1.9],[...q(A),1.9],[...q(B),1.9],i%2?flag:cream,255,.85,1.15)}setFabric(false);
      }
      pennant(...S.at(6.6,3.4,-1.4),1.3,2.4,p);
    },
    // Tall vents that drink the wind and cool the wells below.
    catcher(S){
      S.b(0,4.6,0,4.2,11,4.2,wall,0,0,0,1.05);S.b(0,.2,0,4.8,1.6,4.8,stone);
      for(const e of [-1,1])for(const f of [-1,1])S.b(e*2,5,f*2,.6,11.8,.6,tint(wall,.86));
      for(let i=0;i<4;i++)for(let j=-1;j<2;j++){const a=i*PI/2,c=cos(a),d=sin(a);S.b(d*2.14+j*c*1,7.9,c*2.14-j*d*1,.62,3.4,.08,pitch,0,0,0,1,a);}
      for(const h of [3.2,5.8,10.1])S.b(0,h,0,4.6,.26,4.6,p[6],128);S.b(0,10.6,0,5,.3,5,gold,255);
      for(let i=0;i<8;i++){const a=i*PI/4;S.rod([sin(a)*1.4,5,cos(a)*2.3],[sin(a)*1.4,5,cos(a)*2.9],.14,oak)}
      door(S,0,2.4,1.5,2.5,0xb5533a);block(S.x,S.z,3);pennant(...S.at(0,4.7,2.5),1.6,2.6,p);
    },
    well(S){
      S.spin(0,0,[[-1,3.5],[.2,3.4,stone,0],[.4,3.3,gold],[.45,2.2,cream,0],[1.2,2.1,cream,0],[1.3,2.3,gold],[1.32,1.8,0x2fb7c4,255,1.4,1.4],[1.2,0,0x2fb7c4,255,1.4,1.4]],16);
      for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;S.spin(sin(a)*2.9,cos(a)*2.9,[[.3,.3],[.8,.28,gold],[4.4,.2,cream,0],[4.7,.36,gold]],7)}
      S.spin(0,0,[[4.6,3.5],[4.9,3.6,gold],[5.1,3.3,p[6],128],[6.6,2.5,0xffc64a],[8,1.2,0xffb02e],[9,.3,0xffd05c],[10.6,.05,gold]],16);
      block(S.x,S.z,3.5);glow(S,0,2.4,0,1.2);
    },
    // Thornwild. Homes hollowed from living trunks.
    stump(S){
      const N=11;trunk(S,3.1,7.4,N);
      door(S,0,3.12,1.6,2.7,0x3f7f4e,0x4c3426);for(const e of [-1,1])pane(S,e*1.9,2.3,2.55,.8,1.25,1.7,0x4c3426);pane(S,0,4.7,2.75,.9,1.2,1.7,0x4c3426);
      // A round deck and a leaf roof with blossoms at its hem.
      S.spin(0,0,[[5.1,2.5],[5.15,4.2,0x8a5a34,64],[5.35,4.2,0xa8713f,64],[5.36,2.4,0x9a6539,64]],14);
      for(let i=0;i<14;i++){const a=i*TAU/14;S.rod([sin(a)*4.05,5.3,cos(a)*4.05],[sin(a)*4.05,6.15,cos(a)*4.05],.12,oak);S.rod([sin(a)*4.05,6.1,cos(a)*4.05],[sin(a+TAU/14)*4.05,6.1,cos(a+TAU/14)*4.05],.1,0xa8713f)}
      for(let i=0;i<6;i++){const a=i*TAU/6+.4;foliage(...S.at(sin(a)*2.3,8.3+.4*sin(i*3),cos(a)*2.3),2.2*S.s,1.5*S.s,2.2*S.s,p[2],mix(p[2],p[3],.75),6,3)}
      foliage(...S.at(0,9.6,0),3*S.s,2*S.s,3*S.s,p[2],p[3],7,5);
      for(let i=0;i<7;i++){const a=i*2.4;S.gem(sin(a)*3.6,7.4+.5*sin(i*4),cos(a)*3.6,.2,.3,.2,i%2?p[8]:glass,1.6)}
    },
    bridge(S,tu,tv){
      const du=tu-S.u,dv=tv-S.v,L=hypot(du,dv),a=atan2(du,dv),o=site(S.u,S.v,a,1,0),y2=height(CX+tu,CZ+tv)-o.y,m=8;
      let A=null;for(let i=0;i<=m;i++){const t=i/m,n=3.9+(L-7.8)*t,h=5.5+y2*t-1.1*sin(t*PI),B=[0,h,n];
        for(let q=0;q<2&&i<m;q++)o.b(0,h-.12*q*0,n+q*(L-7.8)/m/2,1.6,.13,(L-7.8)/m/2-.06,i+q&1?0xa8713f:0x8a5a34,64);
        if(A)for(const e of [-1,1]){o.rod([e*.85,A[1]+.95,A[2]],[e*.85,h+.95,n],.09,0x9fae5e);o.rod([e*.85,A[1],A[2]],[e*.85,h+.95,n],.05,0x9fae5e)}A=B}
      o.gem(0,5.2+y2*.5,L/2,.18,.3,.18,glass,1.9);glow(o,0,5+y2*.5,L/2,.8);
    },
    cap(S){
      S.spin(0,0,[[-.6,1.7],[.3,1.35,cream,0],[3.4,.95,cream,0,1.15],[3.6,1.2,0xe8d3b0,0],[3.4,3.5,0xd7a98c,0,.8,.7],[3.9,3.7,p[8],255,1.2],[5.2,2.9,p[8],255,1.25],[6.2,1.5,tint(p[8],1.15),255,1.2],[6.5,0,tint(p[8],1.2),255,1.2]],13);
      for(let i=0;i<9;i++){const a=i*2.4,r=i%3?2.75:1.7,h=i%3?5.25:6.05;part(oct,...S.at(sin(a)*r,h,cos(a)*r),.4*S.s,.16*S.s,.4*S.s,cream,a,0,0,1.4)}
      for(let i=0;i<5;i++){const a=i*TAU/5+.7,q=.5+.2*sin(i*5);S.spin(sin(a)*2.7,cos(a)*2.7,[[-.2,.24*q],[1.5*q,.18*q,cream,0],[1.4*q,.9*q,0xd7a98c,0],[2.1*q,.5*q,glass,255,1.6],[2.3*q,0,glass,255,1.6]],8)}
      block(S.x,S.z,1.8);shadow(S.x,S.z,4.4,4.2,.6);glow(S,0,3,1.6,.9);
    },
    // The oldest tree in Ilyra, with Ashra's hall between its roots.
    heart(S){
      trunk(S,5.2,15,15);
      for(let i=0;i<8;i++){const a=i*TAU/8+.39;let A=[sin(a)*4,3.4,cos(a)*4];for(const [r,h] of [[6.2,2.6],[7.9,.9],[9.3,-.6]]){const B=[sin(a+.03*r)*r,h,cos(a+.03*r)*r];S.rod(A,B,1.5-r*.1,0x5e3f2a);A=B}}
      door(S,0,5.2,2.8,4.8,0x3f7f4e,0x4c3426);
      for(let i=0;i<9;i++){const a=i*2.4,h=6.4+i*.85;S.gem(sin(a)*4.6,h,cos(a)*4.6,.3,.55,.3,i%2?glass:p[8],1.8)}
      for(let i=0;i<9;i++){const a=i*TAU/9,r=6.4;S.rod([sin(a)*3,12.5,cos(a)*3],[sin(a)*r,16.5+sin(i*4),cos(a)*r],.9,0x5e3f2a);foliage(...S.at(sin(a)*(r+.7),17.6+sin(i*4),cos(a)*(r+.7)),4.3,3,4.3,p[2],mix(p[2],p[3],.7),7,5);if(i%2)S.rod([sin(a)*(r+1),16.5,cos(a)*(r+1)],[sin(a)*(r+1),10.5+sin(i),cos(a)*(r+1)],.12,p[3],192)}
      foliage(...S.at(0,20.8,0),7,4.4,7,p[2],p[3],9,8);
      glow(S,0,3,6.4,1.6);
    },
    // Ashen Rift. Basalt blocks that lean into the heat.
    basalt(S){
      const Q=[[-3.3,3.1],[3.3,3.1],[3.3,-3.1],[-3.3,-3.1]],T=.74,H=5.4;
      for(let i=0;i<4;i++){const [a,b]=Q[i],[c,d]=Q[(i+1)%4],f=[1.05,.72,.7,1][i];for(let j=0;j<3;j++){const q=j/3,r=(j+1)/3,m=t=>1-(1-T)*t;S.quad([a*m(q),-.8+(H+.8)*q,b*m(q)],[c*m(q),-.8+(H+.8)*q,d*m(q)],[c*m(r)*.99,-.8+(H+.8)*r,d*m(r)*.99],[a*m(r)*.99,-.8+(H+.8)*r,b*m(r)*.99],j%2?0x5a5262:0x6d6472,0,f*.8,f*1.15)}}
      S.b(0,5.5,0,5.6,.5,5.2,slate);S.b(0,5.86,0,6,.26,5.6,copper,255);
      for(const e of [-1,1])for(const f of [-1,1]){S.gem(e*2.5,6.6,f*2.3,.3,1.1,.3,0x3c3644,1);S.rod([e*3.35,-.4,f*3.15],[e*2.45,5.4,f*2.3],.42,slate,255)}
      // Heat escapes through slots cut between the courses.
      for(const e of [-1,1])for(let j=0;j<3;j++)S.b(e*(1.5+.35*j),2.1+j*.95,2.93-j*.22,.9-.12*j,.24,.12,glass,255,0,0,2.1);
      door(S,0,2.98,1.7,2.7,0x7b3426,slate);glow(S,0,3.4,3.6,1.1);
      S.spin(-1.3,-1,[[5.6,.95],[8.6,.7,0x5a5262,0],[8.8,.95,copper],[9.2,.9,slate],[9.22,.6,0xff6a1e,255,2,2],[9,0,0xffa23a,255,2,2]],8);
      S.b(1.3,6.4,-.6,1.6,1.1,1.9,0x5a5262);S.b(1.3,7,-.6,1.9,.2,2.2,copper,255);
      for(let i=0;i<5;i++){const a=i*1.3+2.2;part(rock,...S.at(sin(a)*4,.1,cos(a)*4),.6,.5,.55,0x3c3644,a)}
    },
    // Three stacks over a hearth big enough to cast a bell tower.
    forge(S){
      S.b(0,2.4,0,13,7,9.4,0x5a5262);S.b(0,6.1,0,13.8,.6,10.2,slate);S.b(0,6.5,0,14.2,.3,10.6,copper,255);
      for(let i=0;i<7;i++)S.b(-6+i*2,7,4.8,1.1,1.1,.9,0x6d6472);
      for(const [m,h] of [[-4.2,15],[0,19.5],[4.2,16]]){S.spin(m,-1.4,[[6,2],[h*.5,1.5,0x6d6472,0],[h*.52,1.75,copper],[h*.56,1.5,slate],[h*.92,1.15,0x5a5262,0],[h*.94,1.6,copper],[h,1.5,slate],[h+.02,1,0xff5a18,255,2,2],[h-.3,0,0xffb347,255,2,2]],10);S.gem(m,h+1.2,-1.4,.6,1.8,.6,0xff6a1e,2)}
      const L=(q,w,h,c,kind,g=1)=>lancet(...S.at(0,-.1,4.72+q),w,h,S.a,c,kind,g);L(0,6.4,6.4,slate,0,1.2);L(.06,5.5,5.9,copper,255);L(.12,4.9,5.4,0x4a1a18,255);L(.18,3.9,4.2,0xff6418,255,1.7);L(.24,2.4,2.9,0xffc452,255,2);
      for(const e of [-1,1]){pane(S,e*4.6,1.6,4.72,1.2,2.4,2,slate);pennant(...S.at(e*4.6,5.2,5),1.4,2.1,p);S.spin(e*3.4,5.4,[[-.6,.9],[1,.8,stone,0],[1.2,1,copper],[1.25,.7,0xff6a1e,255,2,2],[1.2,0,0xffb347,255,2,2]],8);glow(S,e*3.4,1.8,5.4,1.2)}
      for(let i=0;i<5;i++)S.b(0,.02-i*.02,5.6+i*1,2.2+.3*sin(i*4),.16,1.1,i%2?0xff6418:0xff8a2c,255,0,0,1.7);
      glow(S,0,2.6,6.4,2);
      for(const m of [-4.4,0,4.4])for(const n of [-2,2]){const {0:X,2:Z}=S.at(m,0,n);block(X,Z,3.6)}shadow(S.x,S.z,12,10,.75);
    },
    anvil(S){
      S.b(0,.1,0,5.6,1.6,4.6,stone);S.b(0,1.1,0,4.6,.7,3.6,slate);
      S.b(0,2,0,2.4,1.4,1.8,0x4a4656,255);S.b(0,3.2,0,4.6,1.3,2.2,0x6a6478,255,0,0,1.2);S.b(0,3.9,0,4.9,.2,2.4,copper,255);
      part(oct,...S.at(-3.2,3.3,0),2.1,.6,.8,0x6a6478,S.a,0,0,1.1);
      // The hammer rests where it was last set down.
      S.rod([1.2,4.6,.2],[4.8,7,.6],.34,oak);S.b(.7,4.9,.1,1.9,1.4,1.4,0x4a4656,255,.58,0,1.25);S.b(.7,4.9,.1,.5,1.5,1.5,copper,255,.58);
      block(S.x,S.z,2.9);shadow(S.x,S.z,5,4.4,.66);
      for(const e of [-1,1]){S.gem(e*2.3,1.7,1.9,.24,.6,.24,0xff7a22,2);glow(S,e*2.3,1.8,2.1,.9)}
    },
    crucible(S){
      S.spin(0,0,[[-.8,3.1],[.5,3,stone,0],[.7,3.1,copper],[.75,2.5,slate],[.3,2.4,0xff6418,255,1.6,1.6],[.32,0,0xffa23a,255,1.8,1.8]],14);
      for(const e of [-1,1]){S.rod([e*3.2,-.3,0],[e*2.6,7,0],.5,slate,255);S.rod([e*2.6,7,0],[0,8,0],.4,slate,255)}
      S.rod([0,8,0],[0,5.8,0],.12,brass,255);S.spin(0,0,[[2.9,.5],[3.4,1.2,0x4a4656],[4.9,1.4,0x5c566a],[5,1.6,copper],[5.2,1.5,copper],[5.21,1.2,0xffb347,255,2,2],[5,0,0xffd36a,255,2,2]],11);
      block(S.x,S.z,3.1);glow(S,0,1.6,0,2);glow(S,0,5.4,0,1.2);
    },
    // Dawnspire. Marble halls with gilded domes, under the old keep.
    keep(){castle(CX,CZ,p,k)},
    villa(S){
      S.b(0,-.1,0,7.6,1.5,7,stone);S.b(0,.72,0,7.9,.2,7.3,gold,255);S.b(0,2.8,-.6,6.6,4.2,5.2,wall,0,0,0,1.08);
      for(let i=0;i<4;i++){const m=-2.9+i*1.93;S.spin(m,2.9,[[.8,.46],[1.05,.42,gold],[1.15,.32,cream,0],[4.3,.27,cream,0,1.2],[4.5,.46,gold]],9)}
      S.b(0,4.8,.4,7.5,.5,6.6,cream);S.b(0,5.12,.4,7.8,.18,6.9,gold,255);
      const A=[-3.8,5.2,3.8],B=[3.8,5.2,3.8],C=[0,7,3.8];tri(S.at(...A),S.at(...B),S.at(...C),cream,0,.9,.9,1.15);
      for(const e of [-1,1])for(let j=0;j<4;j++){const t=j/4,q=(j+1)/4,P=(t,n)=>[e*4.1*(1-t),5.15+1.95*t,n];const r=[P(t,4.2),P(t,-3.4),P(q,-3.4),P(q,4.2)];e>0?S.quad(...r,mix(0x1d8fb0,0x5cd0dd,j%2?.2:.5),128,.7,1.1):S.quad(r[1],r[0],r[3],r[2],mix(0x1d8fb0,0x5cd0dd,j%2?.2:.5),128,.85,1.25)}
      S.gem(0,6,3.9,.5,.5,.14,gold,1.7);
      S.spin(0,-.9,[[6,2.3],[7.2,2.2,wall,0],[7.35,2.4,gold],[8.4,2.05,0xf0a834],[9.4,1.3,0xffbf45],[10.1,.4,0xffd66e],[10.3,.16,gold],[11.8,.04,gold]],14);
      door(S,0,2.02,1.7,3,0x1d8fb0,gold);for(const e of [-1,1])pane(S,e*2.2,1.7,2.03,.9,1.9,1.6,gold);
      for(const e of [-1,1]){S.spin(e*3.9,4.2,[[-.4,.5],[.6,.62,cream,0],[.7,.5,gold],[.72,0,0x5b4a3a]],8);foliage(...S.at(e*3.9,1.3,4.2),.75,.9,.75,p[2],p[3],6,2)}
    },
    rotunda(S){
      S.spin(0,0,[[-1,4],[.3,3.9,stone,0],[.5,3.8,gold],[.55,0,cream,0]],16);
      for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;S.spin(sin(a)*3.1,cos(a)*3.1,[[.5,.42],[.8,.38,gold],[4.6,.28,cream,0,1.2],[4.9,.5,gold]],8)}
      S.spin(0,0,[[4.8,3.7],[5.4,3.7,cream,0],[5.6,3.85,gold],[7.2,3,0x2aa3bf,128],[8.4,1.6,0x5cd0dd,128],[9,.4,gold],[11,.05,gold]],16);
      S.gem(0,2.6,0,.6,1.3,.6,glass,1.9);S.spin(0,0,[[.5,.9],[1.1,.7,gold],[1.15,0,cream]],8);glow(S,0,2.6,0,1.6);
      block(S.x,S.z,3.5);shadow(S.x,S.z,6,6,.66);
    },
    colonnade(S){
      for(let i=0;i<5;i++){const n=-8+i*4,{0:X,2:Z}=S.at(0,0,n),g=height(X,Z)-S.y;S.spin(0,n,[[g-.8,.8],[g+.5,.76,stone,0],[g+.65,.62,gold],[g+.8,.42,cream,0],[5.4,.34,cream,0,1.2],[5.7,.66,gold],[6,.6,cream,0]],9);block(X,Z,.75);if(i<4){S.b(0,6.2,n+2,.9,.44,4.2,cream);S.b(0,6.5,n+2,1.05,.16,4.3,gold,255)}if(i%2)pennant(...S.at(0,4,n+.0),1.1,2.3,p)}
      for(const n of [-8,8])S.gem(0,7.3,n,.32,.9,.32,glass,1.8);
    }
  };
  // Bark with buttress roots. Shared by the stump houses and the heart tree.
  function trunk(S,r,h,N){
    const R=[[-.8,1.5],[.5,1.26],[1.6,1.05],[h*.45,.92],[h*.75,.9],[h,1.04]],P=(j,i)=>{const a=i*TAU/N,[y,q]=R[j],w=1+(.11-.012*y)*sin(i*3.7)+(j<2?.16*max(0,sin(i*2.5)):0);return [sin(a)*r*q*w,y,cos(a)*r*q*w]};
    for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const a=(i+.5)*TAU/N,f=.95-.3*sin(a+S.a)-.14*cos(a+S.a);S.quad(P(j,i),P(j,i+1),P(j+1,i+1),P(j+1,i),mix(0x5e3f2a,0x8a5f3a,.3+.3*sin(i*5+j)),64,f*.7,f*1.15)}
    for(let i=0;i<N;i++)tri(S.at(...P(5,i)),S.at(...P(5,(i+1)%N)),S.at(0,h+.1,0),0xb98952,64,.9,.9,1.1);
  }
  function dome(S,r,h,great){
    const N=great?20:14;
    S.spin(0,0,[[-1,r*1.13],[.7,r*1.1,stone,0],[.9,r*1.12,gold],[1,r,wall,0],[h,r*.98,wall,0,1.12],[h+.15,r*1.1,brass],[h+.45,r*1.08,slate],[h+.6,r*1.02,gold]],N,PI/N);
    const M=5,O=j=>{const a=j/M*PI/2;return [h+.6+sin(a)*r*.98,cos(a)*r*1.0]};
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){
      const A=i*TAU/N-PI/N,B=A+TAU/N,slit=i===0,[y0,r0]=O(j),[y1,r1]=O(j+1),f=1-.26*sin(A+S.a)-.12*cos(A+S.a);
      const q=(a,y,w)=>[sin(a)*w,y,cos(a)*w];
      S.quad(q(A,y0,r0),q(B,y0,r0),q(B,y1,r1),q(A,y1,r1),slit?0x1c1440:mix(0x5b2f9c,0x8d6bf0,(i%2?.15:.5)+.1*j),slit?255:128,f*.74,f*1.3);
      if(j<4)S.rod(q(A,y0,r0*1.01),q(A,y1,r1*1.01),great?.17:.12,brass,255);
    }
    // The telescope looks out through the open slit.
    const g=great?1.75:.85,Y=h+.6+r*.45;
    S.rod([0,Y-.2*g,r*.2],[0,Y+1.5*g,r*.72+1.3*g],.62*g,brass,255);S.rod([0,Y+1.4*g,r*.72+1.2*g],[0,Y+2.2*g,r*.72+1.9*g],.84*g,gold,255);S.gem(0,Y+2.35*g,r*.72+2.05*g,.4*g,.4*g,.34*g,glass,2);
    door(S,0,r*1.0,great?2.4:1.6,great?4:2.45,0x3a2a7a,gold);
    for(const e of great?[-.75,.75,1.5,-1.5]:[-.85,.85]){const x=S.x+sin(S.a+e)*r*S.s,z=S.z+cos(S.a+e)*r*S.s,w=S.s*(great?1.3:.85),y=S.y+(great?2.2:1.15)*S.s,t=(great?3:1.3)*S.s;lancet(x,y-.15,z,w*1.4,t+.34,S.a+e,gold,255);lancet(x+sin(S.a+e)*.07,y,z+cos(S.a+e)*.07,w,t,S.a+e,glass,255,1.6);lamplight.push([x+sin(S.a+e)*.4,y+t*.5,z+cos(S.a+e)*.4,.7])}
    S.gem(0,h+.6+r+.5,0,.3,.7,.3,gold,1.4);
  }
  const girth={log:3.9,hull:4,dome:3.8,tent:3.7,stump:3.7,basalt:3.7,villa:4.1,kiln:3.1,observatory:7.2,heart:6};
  for(const {0:kind,1:u,2:v,3:s=1,4:tu=0,5:tv=0} of layouts[k]){
    const facing=['kiln','headframe','ore','rack','bell','ribs','court','fire','prisms','cap','keep','bridge','colonnade','crucible'].includes(kind)?0:kind==='observatory'||kind==='heart'||kind==='forge'?-.42:kind==='catcher'||kind==='anvil'||kind==='orrery'||kind==='well'||kind==='rotunda'?0:atan2(tu-u,tv-v);
    if(modelled.has(k)&&kind!=='rack'&&kind!=='bridge')kit.setPlain(k+1);
    const S=site(u,v,facing,s,girth[kind]||0);S.u=u;S.v=v;make[kind](S,tu,tv);
    kit.setPlain(0);
  }
  // The leviathan's jaws, beside the south road. frostmere.js builds them.
  if(k===2){block(CX-14,CZ+50,7.4)}
  // The copper giant's fists and shins, the pick and the ore by it. copperwood.js builds them.
  if(k===1){const x=CX+15.4,z=CZ+44;block(x,z,6.6);block(x-26,z+1,1.5);block(x-26,z-8,2);block(x+10.5,z-3,2)}
  // The two stone hands. starfall.js builds them.
  if(k===3)block(CX-12,CZ+45.5,6.6);
  // The feet of the elephant. goldsteppe.js builds it.
  if(k===4)for(const v of [-6,0,6])block(CX-14+.39*v,CZ+51+.92*v,5.2);
  // The hooves of the Antler King. thornwild.js builds it.
  if(k===5)for(const u of [-4.2,4.2])block(CX-14.5+u*.88,CZ+45-u*.48,5);
  // The plinths of the two knights. dawnspire.js builds them.
  if(k===7)for(const d of [-1,1])block(CX+4+d*8.2,CZ+47,3.4);
  // The feet of the tusk gate and its walls, which emberhold.js builds.
  if(k===6)for(const d of [-1,1]){block(CX+1.6+d*6.1,CZ+36,2.2);for(let i=0;i<4;i++)block(CX+1.6+d*(9.3+i*2.3),CZ+36-i*.5,1.2)}
  if(modelled.has(k))kit.setPlain(k+1);
  for(const d of [-1,1]){lamp(CX+4.5*d,CZ+15,p,1.1);lamp(CX+(d>0?22.5:-22.5),CZ-4.3,p,.9)}
  kit.setPlain(0);
}

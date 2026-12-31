// Sunvale, the courier town. Golden thatch, sun-disc gables and a beacon post
// house set it apart from the stone keeps of the other seven regions.
// Geometry is baked into world.js sector buffers, so the town adds no draws
// apart from the Dial of Eight, which relights as the hero recovers shards.
import * as T from './three.js';

const {PI,sin,cos,abs,max,min,atan2,hypot,sqrt}=Math,TAU=PI*2;
export const heart=[-270,90];
const [CX,CZ]=heart;
const at0=(u,v,kind)=>({x:CX+u,z:CZ+v,kind});
// Anchor points for townsfolk, in world coordinates. Each is on open ground.
export const places=[
  at0(-7.1,-2.4,'well'),at0(7.1,6.5,'stall'),at0(-7.1,7.2,'stall'),at0(13.9,23.2,'inn'),
  at0(-13.1,21.7,'forge'),at0(5.6,-8.6,'bench'),at0(-5.2,-9.3,'bench'),at0(12,-20.6,'post'),at0(0,-3.8,'dial')
];
// The broken gate, its mail cart and the start of the trail.
export const gate={x:CX+2.8,z:CZ+35};
export const arrival={x:CX+3.9,z:CZ+45};
export const drain={x:CX-19,z:CZ-46.5};
export const cellarDoor={x:CX-46,z:CZ-40};
// Wolf tracks and torn mail run from the gate to the cellar. Each leg is
// walkable and stays on a road, so the trail works with the HUD hidden.
export const trail=[[2.6,32],[1.5,24],[.6,16],[-2.7,9],[-4.6,2.5],[-6.4,-5.6],[-13,-13.4],[-21,-20.6],[-29.5,-28],[-37.5,-35.6],[-44,-39.5]];

const cream=0xffedc6,thatch=0xdca03a,straw=0xf6cd63,umber=0x7c4a22,oak=0x673524,pitch=0x3f2a2c,
  gold=0xffbb40,brass=0xc47a2d,blue=0x1c5fb8,navy=0x203663,flag=0xc9402c,slate=0x3c4760,glow=0xffbf4a,shard=0x7df0ff;

const dialColours=[];let dialMesh,crown=null,shining=0;
// The sculpted Dial takes over once its pieces have loaded.
export function crownDial(d){crown=d;d.userData.light(shining);if(dialMesh)dialMesh.visible=false}
export function setDial(lit=0){
  shining=lit;crown?.userData.light(lit);
  if(!dialMesh)return;
  const a=dialMesh.geometry.attributes.color;
  for(let i=0;i<dialColours.length;i++){
    const {seg,on,off}=dialColours[i];
    a.setXYZ(i,...(seg<lit?on:off));
  }
  a.needsUpdate=true;
}
// Eight arc-shaped fragments of a sun, slightly out of true.
function buildDial(scene,height){
  const p=[],n=8,x=CX,z=CZ-7.4,y=height(x,z)+4.75;dialColours.length=0;
  const sun=new T.Color(0xffc648),dark=new T.Color(0x5a4434),core=new T.Color(0xa8f6ff),dead=new T.Color(0x44506a);
  function quad(seg,a,b,c,d,f,gem){
    for(const v of [a,b,c,a,c,d]){
      p.push(...v);
      const on=gem?core:sun,off=gem?dead:dark,k=gem?1.5*f:1.25*f;
      dialColours.push({seg,on:[on.r*k,on.g*k,on.b*k],off:[off.r*f,off.g*f,off.b*f]});
    }
  }
  for(let i=0;i<n;i++){
    const mid=(i+.5)*TAU/n,drift=.12+.07*sin(i*4.1),ox=sin(mid)*drift,oy=cos(mid)*drift,tilt=.05*sin(i*7);
    const P=(a,r,d)=>[x+ox+sin(a)*r,y+oy+cos(a)*r,z+d+tilt*r*.6];
    for(let j=0;j<4;j++){
      const a=mid-.34+j*.17,b=a+.17,f=.82+.22*cos(a-.6);
      for(const s of [1,-1]){
        const d=.17*s,q=[P(a,1.9,d),P(b,1.9,d),P(b,2.62,d),P(a,2.62,d)];
        s>0?quad(i,...q,f):quad(i,q[1],q[0],q[3],q[2],f*.8);
      }
      quad(i,P(a,2.62,.17),P(b,2.62,.17),P(b,2.62,-.17),P(a,2.62,-.17),f*1.15);
      quad(i,P(b,1.9,.17),P(a,1.9,.17),P(a,1.9,-.17),P(b,1.9,-.17),f*.6);
    }
    // A ray on each fragment and the shard seated in its root.
    const tip=P(mid,3.72+(i%2?-.28:.12),0),l=P(mid-.17,2.6,0),r=P(mid+.17,2.6,0),fr=P(mid,2.74,.24),bk=P(mid,2.74,-.24);
    quad(i,l,fr,tip,tip,1.1);quad(i,fr,r,tip,tip,.84);quad(i,r,bk,tip,tip,.7);quad(i,bk,l,tip,tip,.9);
    const g=[P(mid-.085,2.26,.2),P(mid,2.0,.2),P(mid+.085,2.26,.2),P(mid,2.52,.2)],peak=P(mid,2.26,.36);
    for(let j=0;j<4;j++)quad(i,g[j],g[(j+1)%4],peak,peak,.8+.2*j/3,true);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(p.length),3));
  g.computeBoundingSphere();
  dialMesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  dialMesh.name='Dial of Eight';scene.add(dialMesh);setDial(0);
}

export function buildSunvale(kit,p){
  const {scene,height,road,select,block,shadow,box,part,line,turn,tri,face,blade,lancet,pennant,lamp,mill,cobble,
    lamplight,shapes,setLod,setFabric,mix,tint}=kit,{cube,oct,rock,tube,spike}=shapes;
  let seed=4171;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd();
  const G=(u,v)=>height(CX+u,CZ+v);
  // A walled rectangle, as a row of round colliders. a is the way its front faces.
  const walls=(u,v,a,W,D)=>{
    const c=cos(a),d=sin(a),r=1.15,X=max(0,W/2-r+.15),Z=max(0,D/2-r+.15),n=Math.ceil(X/.9)||1,m=Math.ceil(Z/.9)||1;
    for(let i=-n;i<=n;i++)for(let j=-m;j<=m;j++){const e=X*i/n,f=Z*j/m;if(abs(i)===n||abs(j)===m||(i+j)%2===0)block(CX+u+e*c+f*d,CZ+v+f*c-e*d,r)}
  };
  const frame=(x,y,z,a,s=1)=>{const c=cos(a),d=sin(a);return (u,h,v)=>[x+(u*c+v*d)*s,y+h*s,z+(v*c-u*d)*s]};

  // A sun with eight rays. The town mark on gables, doors and the mail cart.
  function sunburst(at,r,tone=gold,back=blue){
    const q=(a,R,d)=>at(sin(a)*R,cos(a)*R,d);
    for(let i=0;i<16;i++){
      const a=i*TAU/16,b=a+TAU/16;
      tri(at(0,0,0),q(b,r,0),q(a,r,0),back,255,1.05,.72,.8);
      tri(q(a,r,0),q(b,r,0),q(b,r*1.12,.03),brass,255,1,1,1.3);tri(q(a,r,0),q(b,r*1.12,.03),q(a,r*1.12,.03),brass,255,1,1.3,1.3);
    }
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      tri(q(a-.3,r*.4,.05),q(a+.3,r*.4,.05),q(a,r*(i%2?.72:.92),.05),tone,255,.95,1.12,1.45);
      tri(q(a+.3,r*.4,.05),q(a-.3,r*.4,.05),q(a,r*(i%2?.72:.92),.05),tone,255,.95,1.12,1.45);
      tri(at(0,0,.09),q(a+PI/8+.4,r*.42,.05),q(a+PI/8-.4,r*.42,.05),0xffe39a,255,1.5,1,1);
      tri(at(0,0,.09),q(a+PI/8-.4,r*.42,.05),q(a+PI/8+.4,r*.42,.05),0xffe39a,255,1.5,1,1);
    }
  }
  function window(x,y,z,w,h,a,warm=1){
    const f=(d)=>[x+sin(a)*d,z+cos(a)*d];
    let [X,Z]=f(0);lancet(X,y-.13,Z,w*1.36,h+.32,a,oak,64);
    [X,Z]=f(.03);lancet(X,y-.03,Z,w*1.12,h+.12,a,0xb56a30,64);
    [X,Z]=f(.06);lancet(X,y,Z,w*.92,h,a,glow,255,1.75);
    [X,Z]=f(.1);box(X,y+h*.44,Z,.06,h*.86,.06,oak,a);box(X,y+h*.4,Z,w*.92,.06,.06,oak,a);
    [X,Z]=f(.2);box(X,y-.13,Z,w*1.5,.13,.42,oak,a);
    if(warm){const [A,B]=f(.16);lamplight.push([A,y+h*.45,B,.6*warm])}
  }
  function flowers(x,y,z,w,a){
    setLod(1);
    for(let i=0;i<5;i++){
      const u=(i-2)*w*.24,X=x+cos(a)*u,Z=z-sin(a)*u;
      part(rock,X,y+.07,Z,.19,.16,.2,tint(p[2],1.6),i,0,0,1.1,192);
      part(oct,X,y+.23+.05*sin(i*4),Z,.105,.1,.1,i%2?0xffd94f:0xff7a45,i,0,0,1.5);
    }
    setLod(0);
  }
  // Round house beneath a bell-shaped thatch. The eave dips over each window
  // and lifts at the door, so no two roofs share an outline.
  function roundhouse(u,v,a,s=1,o={}){
    const x=CX+u,z=CZ+v,y=height(x,z);
    select(x,z);
    shadow(x+1.7,z+1.8,6.6*s,6.3*s,.7);shadow(x,z,4.8*s,4.8*s,.72);
    const N=20,tall=o.tall||0,wall=3.2+tall;
    turn(x,y,z,[[-1.2,3.5*s],[.5*s,3.42*s,p[4],0],[.72*s,3.3*s,tint(cream,.72),0],[.8*s,3.12*s,brass],[wall*.6*s,3.05*s,cream,0,1.17,.98],[wall*1.12*s,3.08*s,tint(cream,.9),0]],N,PI/N);
    const post=(t,r,h0,h1,w)=>{const A=[x+sin(t)*r,y+h0,z+cos(t)*r];line(A,[A[0],y+h1,A[2]],w,oak)};
    for(let i=0;i<10;i++)post(a+i*TAU/10+.31,3.1*s,.6*s,wall*s,.2*s);
    // Thatch. Rows alternate shade so the courses read from the street.
    const rows=16,lift=t=>{let d=Math.atan2(sin(t-a),cos(t-a));return .62*Math.exp(-d*d*5)-.12*cos(3*(t-a))},
      R=[[4.55,-.42],[4.36,.1],[3.72,.92],[2.9,1.9],[1.98,2.95],[1.14,3.92],[.52,4.72]];
    const ring=(j,i)=>{
      const t=a+i*TAU/rows,[r,h]=R[j],k=1-j/6,w=1+.03*sin(i*5+j*2);
      return [x+sin(t)*r*s*w,y+(wall+h+lift(t)*k)*s,z+cos(t)*r*s*w];
    };
    for(let j=0;j<6;j++)for(let i=0;i<rows;i++){
      const t=a+(i+.5)*TAU/rows,f=.86+max(-.2,-.3*sin(t)-.2*cos(t))+.07*sin(i*7.3+j*3.1);
      const tone=mix(thatch,straw,(j%2?.62:.2)+.12*sin(i*3.3));
      face(ring(j,i),ring(j,i+1),ring(j+1,i+1),ring(j+1,i),tone,64,f*.78,f*1.24);
    }
    for(let i=0;i<rows;i++){
      const A=ring(0,i),B=ring(0,i+1),t=a+(i+.5)*TAU/rows,q=(P,d)=>[x+(P[0]-x)*d,P[1]-.34*s,z+(P[2]-z)*d];
      face(q(A,.965),q(B,.965),B,A,umber,64,.72,1.05);
      face(q(B,.965),q(A,.965),q(A,.66),q(B,.66),pitch,64,.6,.42);
      setLod(1);
      line(ring(2,i),[ring(2,i)[0],ring(2,i)[1]+.03,ring(2,i)[2]],.16*s,umber);
      line(ring(2,i),ring(2,i+1),.12*s,umber);line(ring(4,i),ring(4,i+1),.1*s,umber);
      setLod(0);
    }
    const top=y+(wall+4.6)*s;
    turn(x,top,z,[[-.42*s,.98*s],[-.2*s,1.03*s,brass],[.1*s,.86*s,blue,128],[1.15*s,.3*s,blue,128,1.3],[1.2*s,.36*s,gold],[1.42*s,.1*s,gold],[2.3*s,.05*s,brass]],10);
    part(oct,x,top+2.4*s,z,.2*s,.3*s,.2*s,gold,0,0,0,1.6);
    sunburst(frame(x,top+1.95*s,z,a),.42*s);
    // Door, porch and worn step.
    const F=(d,h=0,side=0)=>[x+sin(a)*d*s+cos(a)*side*s,y+h*s,z+cos(a)*d*s-sin(a)*side*s];
    const door=o.door||0x1f5da4;
    for(const [d,w,h,c,k] of [[3.12,2.1,3.0,p[4],0],[3.18,1.8,2.82,oak,64],[3.22,1.52,2.62,door,64]])lancet(...F(d,.12),w*s,h*s,a,c,k);
    for(const j of [-1,1]){
      for(const h of [.75,1.9])box(...F(3.27,h,j*.36),.58*s,.11*s,.06*s,slate,a);
      line(F(3.0,.2,j*1.28),F(4.5,.0,j*1.28),.01,oak);
      const base=F(4.28,-.25,j*1.22),head=F(4.28,2.9,j*1.22);
      line(base,head,.2*s,oak);part(oct,...F(4.28,2.96,j*1.22),.17*s,.22*s,.17*s,gold,a);
      lamplight.push([...F(4.2,2.35,j*1.22),.52]);
      box(...F(4.28,2.32,j*1.22),.26*s,.36*s,.26*s,glow,a,0,0,2,255);box(...F(4.28,2.54,j*1.22),.36*s,.09*s,.36*s,slate,a);
    }
    line(F(4.28,2.84,-1.4),F(4.28,2.84,1.4),.17*s,oak);
    part(oct,...F(3.3,1.32,.46),.09*s,.09*s,.09*s,gold,a);
    sunburst((e,h,d)=>F(3.3+d,2.02+h,e),.27*s,gold,navy);
    for(let j=0;j<2;j++)box(...F(3.75+j*.5,.04-.15*j),(2.3+j*.4)*s,.22*s,.7*s,p[4],a,0,0,1.15,0);
    for(const j of o.windows||[-1.05,1.05,2.3,-2.3]){
      const t=a+j,r=3.1*s,X=x+sin(t)*r,Z=z+cos(t)*r;
      window(X,y+1.3*s,Z,.98*s,1.5*s,t,abs(j)<2?1:0);
      flowers(x+sin(t)*(r+.26),y+1.2*s,z+cos(t)*(r+.26),1.4*s,t);
    }
    // Chimney with a lean and a thread of brick bands.
    const c=F(-1.7,0,1.5);
    box(c[0],y+(wall+2.2)*s,c[2],.82*s,3.4*s,.82*s,tint(p[4],1.1),a,.04,0,1,0);
    box(c[0],y+(wall+3.9)*s,c[2],1.02*s,.24*s,1.02*s,brass,a,.04);
    turn(c[0],y+(wall+4.0)*s,c[2],[[0,.3*s],[.5*s,.24*s,0xa8542c,0],[.52*s,0,pitch]],7);
    if(o.sign){
      const S=F(4.28,2.55,2.1);line(F(4.28,3.0,1.2),F(4.28,3.0,2.7),.1*s,slate);
      box(...S,.95*s,.8*s,.1*s,oak,a);
      const m=(e,h,d)=>F(4.36+d,2.55+h,2.1+e);
      if(o.sign==='inn'){box(...m(0,-.05,.02),.32*s,.42*s,.1,gold,a,0,0,1.3);box(...m(0,.2,.03),.4*s,.12*s,.12,cream,a,0,0,1.3);box(...m(.24,-.04,.02),.1*s,.26*s,.08,gold,a)}
      else{box(...m(0,-.08,.02),.5*s,.16*s,.1,slate,a,0,0,1.6);box(...m(-.03,.14,.03),.14*s,.42*s,.1,0xb98350,a,.5)}
    }
  }

  // The post house. An arcaded sorting hall below a beacon that every rider
  // in Avenor steers by. Dove lofts ring the lantern.
  function postHouse(u,v){
    const x=CX+u,z=CZ+v,y=height(x,z),f=frame(x,y,z,0);
    select(x,z);
    walls(u-3.2,v-1.4,0,13.6,9.1);walls(u+8,v-2,0,7.4,7.4);
    shadow(x+2,z+3,13,9,.6);shadow(x,z,11,7,.62);
    box(...f(0,2.2,-1),18.6,8.2,7,cream,0,0,0,1.06,0);
    box(...f(0,-.2,-.8),19.2,2.2,7.8,p[4],0,0,0,.9,0);box(...f(0,.94,-.8),19.5,.2,7.9,brass);
    for(let i=0;i<=8;i++)box(...f(-9.1+i*2.275,3.6,-1),.32,5.4,7.2,oak);
    box(...f(0,5.92,-1),19,.34,7.35,oak);
    // Arcade: five open bays with lamplit sorting desks behind.
    for(let i=0;i<5;i++){
      const a=(i-2)*3.7;
      lancet(...f(a,.9,2.53),2.7,3.9,0,oak,64);lancet(...f(a,.95,2.56),2.4,3.62,0,i===2?0x1f5da4:0x3a2432,64,i===2?1.05:.9);
      if(i!==2){
        lancet(...f(a,1.95,2.58),2.05,2.5,0,glow,255,1.6);
        for(let k=0;k<3;k++)for(let j=0;j<4;j++)box(...f(a-.72+j*.48,2.05+k*.52,2.64),.4,.42,.09,k+j&1?cream:0x9b5c30,0,0,0,k+j&1?1.05:.95,64);
        box(...f(a,1.84,2.8),2.4,.16,.7,oak);lamplight.push([...f(a,3.2,2.8),.9]);
      }else{
        for(const s of [-1,1])for(const h of [1.5,3.1])box(...f(s*.6,h,2.64),1,.14,.08,slate);
        sunburst((e,h,d)=>f(e,3.35+h,2.68+d),.52,gold,navy);
      }
    }
    for(let i=0;i<6;i++){
      const a=(i-2.5)*3.7;
      turn(x+a,y,z+4.7,[[-.8,.52],[.42,.5,p[4],0],[.5,.42,brass],[.62,.3,cream,0],[3.1,.26,cream,0,1.15],[3.2,.4,gold],[3.46,.46,tint(p[4],1.2),0]],8);
      line(f(a,3.2,4.7),f(a+(i<5?.9:-.9),4.15,4.7),.2,oak);if(i&&i<5)line(f(a,3.2,4.7),f(a-.9,4.15,4.7),.2,oak);
    }
    box(...f(0,4.3,4.7),19.6,.4,.5,oak);box(...f(0,4.55,4.96),19.6,.12,.14,gold);
    for(let i=0;i<4;i++)box(...f(0,.3-i*.17,5.2+i*.5),19-(i?6:0)+i*.4,.26,.9,tint(p[4],1.15),0,0,0,1,0);
    // Lean-to and main roof in blue tile with a sweeping, gold-edged hem.
    const roof=(P,cols,rowsN,tone)=>{
      for(let j=0;j<rowsN;j++)for(let i=0;i<cols;i++){
        const q=(a,b)=>P(a/cols,b/rowsN),f=.92+.09*sin(i*5.1+j*2.7),c=mix(tone,0x56b2ee,(j%2?.12:.3)+.08*sin(i*2.2+j));
        face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),c,128,f*.76,f*1.3);
        const d=a=>[a[0],a[1]-.13,a[2]];if(!j)face(d(q(i,0)),d(q(i+1,0)),q(i+1,0),q(i,0),gold,255,.9,1.2);
      }
    };
    roof((a,b)=>f((a-.5)*20.6,4.36+b*1.75-.35*sin(b*PI),5.6-b*3.1),14,3,blue);
    const main=(side)=>(a,b)=>{const s=a-.5;return f(s*(21.2-b*1.4)*side,6.0+4.9*b-.9*sin(b*PI)+1.0*(2*s)**4*(1-b*.4),-1+side*(4.9*(1-b)))};
    roof(main(1),16,6,blue);roof(main(-1),16,6,navy);
    for(const s of [-1,1]){
      tri(f(s*9.3,6,2.4),f(s*9.3,6,-4.4),f(s*9.3,10.5,-1),cream,0,.9,.8,1);tri(f(s*9.3,6,-4.4),f(s*9.3,6,2.4),f(s*9.3,10.5,-1),cream,0,.8,.9,1);
      for(let i=0;i<8;i++){
        line(f(s*(1.2+i*1.15),10.86+.12*i*i/12,-1),f(s*(2.35+i*1.15),10.86+.12*(i+1)**2/12,-1),.42,brass);
      }
      part(oct,...f(s*10.5,12.1,-1),.34,.9,.34,gold,0,0,0,1.4);
      pennant(...f(s*8.2,3.15,5.1),1.5,2.5,p);
    }
    // Central gable carries the great sun.
    const gy=5.1;
    for(const s of [-1,1]){
      const P=(a,b)=>f(s*(4.3*(1-b)),gy+.1+b*4.6-.45*sin(b*PI),5.75-a*6.4);
      for(let j=0;j<5;j++)for(let i=0;i<5;i++){
        const A=P(i/5,j/5),B=P((i+1)/5,j/5),C=P((i+1)/5,(j+1)/5),D=P(i/5,(j+1)/5),t=mix(thatch,straw,(j%2?.5:.1));
        s>0?face(A,B,C,D,t,64,.85,1.3):face(B,A,D,C,t,64,.95,1.35);
      }
      for(let j=0;j<5;j++)line(P(-.02,j/5),P(-.02,(j+1)/5),.3,oak);
      for(let j=0;j<5;j++)line(P(-.045,j/5),P(-.045,(j+1)/5),.12,gold,255);
    }
    tri(f(-3.8,gy,5.3),f(3.8,gy,5.3),f(0,gy+4.35,5.3),cream,0,1.05,1.05,.9);
    sunburst((e,h,d)=>f(e,gy+1.75+h,5.36+d),1.42);
    part(oct,...f(0,gy+5.0,5.75),.26,.8,.26,gold,0,0,0,1.4);
    // Tower.
    const tx=x+4.4,tz=z-3.6;select(tx,tz);shadow(tx+2,tz+3,6,7,.4);
    turn(tx,y,tz,[[-1,3.3],[1.5,3.25,p[4],0],[1.7,2.95,brass],[11,2.6,cream,0,1.2,.95],[11.3,3.0,p[4],0],[11.6,3.12,gold],[12.2,2.8,cream,0],[15.4,2.72,cream,0,1.1],[15.6,3.2,brass],[16.1,3.3,p[4],0],[16.25,0,slate]],12,PI/12);
    for(let i=0;i<12;i++){
      const a=i*TAU/12,X=tx+sin(a)*2.76,Z=tz+cos(a)*2.76;
      if(i%2)window(tx+sin(a)*2.72,y+7.2,tz+cos(a)*2.72,.8,2.1,a,i===1||i===11?1:0);
      // Dove holes, each with a perch and a sleeping bird.
      for(let j=0;j<2;j++){
        lancet(X,y+12.6+j*1.4,Z,.56,.86,a,pitch,0);box(tx+sin(a)*2.95,y+12.5+j*1.4,tz+cos(a)*2.95,.7,.08,.4,oak,a);
        if((i*3+j)%4===0){part(rock,tx+sin(a)*3,y+12.75+j*1.4,tz+cos(a)*3,.13,.13,.2,0xffffff,a,0,0,1.3);part(rock,tx+sin(a)*3.12,y+12.93+j*1.4,tz+cos(a)*3.12,.08,.08,.09,0xffffff,a,0,0,1.3)}
      }
      if(i%2===0){const b=a,c=[tx+sin(b)*2.5,tz+cos(b)*2.5];line([c[0],y+16.1,c[1]],[c[0],y+19.2,c[1]],.3,cream,0)}
    }
    // Beacon, an amber lens under a golden bell of thatch.
    turn(tx,y+16.2,tz,[[0,.9],[.4,1.0,brass],[.6,1.35,glow,255,2.1,1.6],[1.8,1.45,0xffe08a,255,2.4,2],[2.5,.9,glow,255,2],[2.7,1,brass],[3,0,brass]],10);
    for(let i=0;i<3;i++)lamplight.push([tx,y+17.6,tz+(i-1)*1.4,2.6]);
    const dome=[[0,3.55],[.12,3.62,umber,64],[.35,3.5,thatch,64],[1.0,2.75,straw,64,1.25,.8],[1.9,2.1,thatch,64,1.2],[3.0,1.45,straw,64,1.3],[4.1,.78,thatch,64,1.3],[4.3,.86,gold],[5.3,.3,blue,128,1.4],[6.6,.06,gold]];
    turn(tx,y+19.1,tz,dome,14);
    sunburst(frame(tx,y+26.3,tz,0),.85);
    line([tx,y+25.4,tz],[tx,y+26,tz],.12,brass);
    const face3=(a)=>{const F=frame(tx,y+9.6,tz,a);sunburst((e,h,d)=>F(e,h,2.72+d),1.12,gold,navy)};
    face3(0);face3(PI/2);face3(-PI/2);
  }

  // Dovecote on the north lane, a small answer to the beacon.
  function dovecote(u,v){
    const x=CX+u,z=CZ+v,y=height(x,z);select(x,z);block(x,z,1.7);shadow(x+1,z+1,3,3,.6);
    turn(x,y,z,[[-1,1.5],[.7,1.5,p[4],0],[.8,1.3,brass],[4.6,1.12,cream,0,1.2],[4.7,1.5,oak,64],[4.85,1.5,oak,64],[4.9,1.2,cream,0],[6.6,1.2,cream,0,1.1],[6.7,1.95,umber,64],[6.95,1.85,thatch,64],[8.0,1.0,straw,64,1.3],[9.3,.3,thatch,64,1.3],[9.4,.36,gold],[10.2,.05,gold]],10);
    for(let i=0;i<10;i+=1){const a=i*TAU/10;lancet(x+sin(a)*1.2,y+5.2,z+cos(a)*1.2,.42,.8,a,pitch,0);if(i%3===0){part(rock,x+sin(a)*1.42,y+5.02,z+cos(a)*1.42,.13,.13,.19,0xffffff,a,0,0,1.3)}}
    lancet(x,y+.1,z+1.33,1.1,2.1,0,oak,64);lancet(x,y+.12,z+1.37,.85,1.9,0,0x1f5da4,64);
  }

  function stall(u,v,a,stripe,goods){
    const x=CX+u,z=CZ+v,y=height(x,z),f=frame(x,y,z,a);select(x,z);block(x,z,1.35);shadow(x+.5,z+.6,2.8,2.4,.6);
    box(...f(0,.62,0),2.9,1.0,1.2,0xa8622f,a,0,0,1,64);box(...f(0,1.16,.05),3.1,.12,1.45,oak,a);
    for(const i of [-1,1])for(const j of [-1,1])line(f(i*1.42,-.3,j*.95),f(i*1.42,j>0?2.55:3.15,j*.95),.12,oak);
    setFabric(true);
    for(let i=0;i<6;i++){
      const l=-1.75+i*.584,r=l+.584,c=i%2?cream:stripe,q=(e,t)=>f(e,3.25-.75*t-.12*sin(t*PI),-1.15+t*2.5);
      for(let j=0;j<2;j++){const A=q(l,(j+1)/2),B=q(r,(j+1)/2),C=q(r,j/2),D=q(l,j/2);face(A,B,C,D,c,255,1.02,1.25);face(B,A,D,C,c,255,.6,.66)}
      const A=q(l,1),B=q(r,1),M=[(A[0]+B[0])/2,A[1]-.42,(A[2]+B[2])/2];blade(A,B,M,c,255,1.1,1.1,.85);
    }
    setFabric(false);
    for(let i=0;i<3;i++){
      const e=(i-1)*.92;box(...f(e,1.34,.12),.8,.26,.9,0x8a5128,a,0,.12,1.05,64);
      for(let j=0;j<6;j++)part(rock,...f(e-.24+(j%3)*.24,1.53+.02*(j%2),-.08+.3*(j>2)),.15,.14,.15,goods[(i+j)%goods.length],j,0,0,1.25,255);
    }
    for(const i of [-1,1])part(rock,...f(i*1.85,.24,.9),.4,.48,.38,0xd9b36c,i,0,0,1,64);
  }
  function well(u,v){
    const x=CX+u,z=CZ+v,y=height(x,z);select(x,z);block(x,z,1.15);shadow(x+.4,z+.4,2.2,2.2,.6);
    turn(x,y,z,[[-.5,1.15],[.75,1.1,p[4],0],[.92,1.22,cream,0],[.95,.8,cream,0],[.6,.78,slate,0,.6,.5],[.61,0,0x2f8ec0]],10);
    for(const s of [-1,1])line([x+s*.95,y+.8,z],[x+s*.95,y+2.7,z],.16,oak);
    line([x-1.1,y+2.3,z],[x+1.1,y+2.3,z],.14,oak);
    turn(x,y+2.5,z,[[0,1.6],[.1,1.66,umber,64],[.35,1.5,thatch,64],[1.0,.8,straw,64,1.3],[1.7,.12,thatch,64,1.3],[1.75,.16,gold],[2.1,.03,gold]],8,PI/8);
    line([x,y+2.3,z],[x,y+1.35,z],.04,cream);turn(x,y+1.0,z,[[0,.2],[.36,.26,oak,64],[.37,0,pitch]],7);
  }
  function bench(u,v,a){
    const x=CX+u,z=CZ+v,y=height(x,z),f=frame(x,y,z,a);select(x,z);shadow(x,z,1.4,1,.4);
    box(...f(0,.5,0),2,.12,.55,0xa8622f,a,0,0,1,64);box(...f(0,.98,-.3),2,.34,.09,0xa8622f,a,0,-.14,1,64);
    for(const s of [-1,1]){box(...f(s*.8,.2,0),.14,.55,.5,slate,a);line(f(s*.8,.4,-.26),f(s*.8,1.12,-.36),.1,oak)}
  }
  function sunflower(u,v,h=1.7){
    const x=CX+u,z=CZ+v,y=height(x,z);kit.plant?.('bloom',x,z,h);select(x,z,1);
    const lean=.12*sin(u*7+v),X=x+lean,Z=z+.18,Y=y+h;
    blade([x-.045,y-.1,z],[x+.045,y-.1,z],[X,Y,Z-.06],0x4c8a2c,192,.6,.7,1);
    for(const s of [-1,1])blade([x+lean*.5,y+h*.4,z],[x+lean*.5,y+h*.52,z],[x+s*.42,y+h*.56,z+.12],0x5a9c30,192,.7,.9,1.3);
    const r=.33;
    for(let i=0;i<9;i++){
      const a=i*TAU/9,P=(t,R,d=0)=>[X+sin(t)*R,Y+cos(t)*R*.94,Z+d-.12*cos(t)*R];
      blade(P(a-.26,r*.42),P(a+.26,r*.42),P(a,r,.05),0xffc21c,255,1,1.1,1.45);
    }
    part(oct,X,Y,Z+.03,.15,.15,.08,0x5b2f16,0,0,0,1);
  }
  function sunflowers(u,v,w,d,n){for(let i=0;i<n;i++){const a=u+range(-w,w),b=v+range(-d,d);if(road(CX+a,CZ+b)>2.6)sunflower(a,b,range(1.25,2.05))}}
  function haystack(u,v,s=1){
    const x=CX+u,z=CZ+v,y=height(x,z);select(x,z);block(x,z,1.1*s);shadow(x+.5,z+.5,2.2*s,2*s,.6);
    turn(x,y,z,[[-.3,1.3*s],[.5*s,1.45*s,thatch,64,1.05,.8],[1.3*s,1.2*s,straw,64,1.2],[2.1*s,.6*s,thatch,64,1.3],[2.5*s,.08*s,straw,64,1.4]],10,.3);
    line([x,y+2.3*s,z],[x,y+3*s,z],.08,oak);
  }
  function wall(u0,v0,u1,v1,h0,h1){
    const n=Math.ceil(hypot(u1-u0,v1-v0)/.95);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=u0+(u1-u0)*t,v=v0+(v1-v0)*t,x=CX+u,z=CZ+v,y=height(x,z),h=h0+(h1-h0)*t+range(-.12,.12),a=atan2(-(v1-v0),u1-u0);
      select(x,z);block(x,z,.72);shadow(x+.4,z+.5,1.2,1.3,.4);
      for(let j=0;j*.52<h;j++)box(x+range(-.05,.05),y+j*.52,z,1.0,.5,.95-.05*j,tint(p[4],range(.92,1.32)),a+range(-.05,.05),range(-.03,.03),0,1,0);
      if(h>1.2)box(x,y+Math.ceil(h/.52)*.52-.16,z,1.08,.16,1.06,tint(cream,.86),a,0,0,1,0);
    }
  }
  function letter(x,z,a,open){
    const y=height(x,z)+.1;select(x,z,1);
    const f=frame(x,y,z,a),w=.31,d=.21;
    face(f(-w,.0,d),f(w,.02,d),f(w,.05,-d),f(-w,.03,-d),0xfff4d8,255,1.12,1.3);
    tri(f(-w,.035,-d),f(0,.045,.03),f(w,.055,-d),open?0xe2cfa4:0xf1dfb8,255,1,.86,1);
    part(oct,...f(0,.055,.03),.055,.03,.055,flag,a,0,0,1.3);
  }
  function print(x,z,a,s=1){
    select(x,z,1);
    const o=(u,v)=>{const X=x+u*cos(a)+v*sin(a),Z=z+v*cos(a)-u*sin(a);return [X,height(X,Z)+.078,Z]},c=0x6b5138;
    const pad=(u,v,r,R)=>{const m=o(u,v);for(let i=0;i<6;i++){const b=i*TAU/6,d=b+TAU/6;tri(m,o(u+sin(b)*r,v+cos(b)*R),o(u+sin(d)*r,v+cos(d)*R),c,255,.9)}};
    pad(0,-.05*s,.17*s,.15*s);for(let i=-1;i<=1;i++)pad(i*.15*s,(.2-.04*abs(i))*s,.065*s,.1*s);
  }
  function scrap(x,z,a,s=1){
    const y=height(x,z);select(x,z);setFabric(true);
    const f=frame(x,y+.12,z,a,s);
    for(let i=0;i<3;i++){const A=f(-.4+i*.3,.02,.3),B=f(-.1+i*.3,.08,.34),C=f(-.12+i*.3,.12,-.3+.1*i),D=f(-.42+i*.3,.05,-.28);face(A,B,C,D,0x7e2620,255,.55,1.1);face(B,A,D,C,0x7e2620,255,.5,.7)}
    setFabric(false);
  }

  function brokenGate(){
    const x=gate.x,z=gate.z,y=height(x,z);select(x,z);shadow(x,z,7,2.4,.45);
    const w=4.5,h=4.2;
    for(const s of [-1,1]){
      const X=x+s*w,Y=height(X,z);walls(X-CX+s*2.2,z-CZ,0,4.6,4.6);
      for(let j=0;j<5;j++)box(X+.04*sin(j*5),Y+j*.94-.1,z,1.75-.05*j,.92,1.9-.05*j,tint(p[4],1.02+.16*(j%2)),.03*sin(j*9),0,0,1,0);
      box(X,Y+.1,z,2.2,.9,2.35,slate,0,0,0,1.15,0);box(X,Y+4.5,z,2.05,.3,2.2,brass);
      sunburst(frame(X,Y+3.1,z+.95,0),.58);
      pennant(X,Y+1.72,z+1.02,.95,1.7,p);
    }
    // Two thirds of the arch still stands. The rest lies in the road verge.
    for(let i=-5;i<=5;i++){
      const a=i*PI/11;if(i>=1&&i<=3)continue;
      box(x+sin(a)*w,y+h+.5+cos(a)*w*.62,z,1.42,i===4?.9:1.24,1.5,tint(i===-1||i===0?gold:p[4],i%2?.98:1.22),0,-a*.86,0,1,0);
    }
    for(const [a,b,s,r] of [[3.1,-2.2,1,.5],[4.4,-3.3,.8,1.4],[5.5,-1.9,1.1,2.4],[2.6,-3.6,.6,.2]]){
      const X=x+a,Z=z+b;box(X,height(X,Z)+.28*s,Z,1.35*s,.95*s,1.2*s,tint(p[4],1.15),r,.32,.2,1,0);shadow(X,Z,1.2,1.2,.4);if(s>.7)block(X,Z,.75*s);
    }
    // Claw marks across the west pier and red cloth caught on the break.
    for(let i=0;i<4;i++)line([x-w+.35+i*.2,y+3.0-i*.06,z+1.03],[x-w-.35+i*.2,y+1.3,z+1.06],.055,0x241a28);
    setFabric(true);
    const hang=(X,Y,Z,W,L)=>{for(let i=0;i<4;i++){const q=(a,b)=>[X+(a-.5)*W+.12*sin(b*5+a*3),Y-b*L*(1-.35*abs(sin(a*9))),Z+.16*sin(b*4+a*5)],a=i/4,b=a+.25;for(let j=0;j<3;j++){const A=q(a,(j+1)/3),B=q(b,(j+1)/3),C=q(b,j/3),D=q(a,j/3);face(A,B,C,D,flag,255,.95,1.25);face(B,A,D,C,flag,255,.72,.95)}}};
    hang(x-.4,y+7.15,z+.86,1.5,2.7);hang(x+w-.6,y+4.8,z+1.12,.8,1.5);
    setFabric(false);
    wall(-3.1,35.2,-15,33.6,1.9,1.1);wall(8.7,35.2,19,34,1.9,.9);
    // The mail cart: a courier's blue-painted wagon thrown against the pier.
    const cx=x-2.35,cz=z+1.9,cy=height(cx,cz);select(cx,cz);block(cx,cz,1.35);shadow(cx,cz,3.1,2.4,.62);
    const A=.62,f0=frame(cx,cy+.98,cz,A),roll=.42,f=(u,h,v)=>f0(u,h*cos(roll)-v*sin(roll)*.9,v*cos(roll)+h*sin(roll));
    const B=(u,h,v,w,H,d,c,k=64,b=1)=>box(...f(u,h,v),w,H,d,c,A,0,-roll,b,k);
    for(let i=-2;i<=2;i++)B(0,0,i*.32,3.3,.13,.3,i%2?0xa8622f:0x8c4b26);
    for(const s of [-1,1]){B(0,.42,s*.82,3.3,.72,.1,blue,64,1.15);B(0,.8,s*.84,3.4,.1,.16,gold,255);B(s*1.66,.42,0,.1,.72,1.6,blue,64,1.15);for(let i=-1;i<=1;i++)B(i*1.1,.4,s*.89,.12,.86,.06,brass,255)}
    sunburst((e,h,d)=>f(e,.42+h,.9+d),.33);
    const wheel=(X,Y,Z,r,yaw,lay)=>{const q=frame(X,Y,Z,yaw),P=(a,R,d=0)=>q(sin(a)*R,cos(a)*R*cos(lay)-d*sin(lay),cos(a)*R*sin(lay)+d*cos(lay));for(let i=0;i<12;i++){const a=i*TAU/12;line(P(a,r),P(a+TAU/12,r),.13,oak);line(P(a,r*1.07),P(a+TAU/12,r*1.07),.07,slate);if(i%2)line(P(a,.1),P(a,r),.07,0xa8622f)}part(oct,...P(0,0),.15,.15,.15,gold)};
    wheel(...f(-1.05,-.15,1.02),.62,A,-.3);wheel(...f(1.05,-.15,-.98),.62,A,-.3);wheel(cx+3.6,height(cx+3.6,cz+1.9)+.16,cz+1.9,.6,.4,1.45);
    for(let i=0;i<4;i++)line(f(1.6+i*.0,.05,(i%2?.4:-.4)),f(3.1,-.62+(i>1?.1:0),(i%2?.3:-.3)),.09,oak);
    // Mail sacks and a burst satchel.
    for(const [a,b,s,t] of [[.1,1.7,.5,0],[1.1,2.3,.42,1],[-1.3,1.95,.46,2]]){const X=cx+a,Z=cz+b,Y=height(X,Z);select(X,Z);part(rock,X,Y+.25,Z,s,.42,s*.8,0xd8b174,t,.2,0,1.1,64);line([X-.1,Y+.62,Z],[X+.12,Y+.68,Z],.16,flag,255);shadow(X,Z,.8,.7,.4)}
    kit.setPlain(false);
    for(let i=0;i<22;i++){const a=range(0,TAU),r=range(1.2,4.8);letter(cx+1+sin(a)*r,cz+1.6+cos(a)*r*.75,range(0,TAU),i%3===0)}
    kit.setPlain(true);
  }

  function tracks(){
    let left=1,since=0;
    for(let i=0;i<trail.length-1;i++){
      const [a,b]=trail[i],[c,d]=trail[i+1],n=Math.round(hypot(c-a,d-b)/.92),h=atan2(c-a,d-b);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=a+(c-a)*t+.24*sin((i*9+j)*.6),v=b+(d-b)*t;left=-left;
        print(CX+u+cos(h)*.24*left,CZ+v-sin(h)*.24*left,h+range(-.13,.13),1.15);
        if(++since%5===0)letter(CX+u+cos(h)*range(-1.3,1.3),CZ+v-sin(h)*range(-1.3,1.3),range(0,TAU),true);
        if(since%11===4)scrap(CX+u-cos(h)*.95,CZ+v+sin(h)*.95,range(0,TAU),.95);
        // Splinters shed by the shard in the wolf's jaw.
        if(since%7===2){const X=CX+u+cos(h)*.8,Z=CZ+v-sin(h)*.8;select(X,Z,1);part(oct,X,height(X,Z)+.12,Z,.07,.2,.07,shard,j,.3,.2,2.4);part(oct,X+.13,height(X,Z)+.08,Z+.06,.045,.12,.045,shard,j,-.4,.1,2.2)}
      }
    }
  }

  // The cellar. A farmhouse went down when the shard fell. The oak that grew
  // through it is still holding up the hatch.
  function rootCellar(){
    const u=-46,v=-45,x=CX+u,z=CZ+v,y=height(x,z+2);select(x,z);
    shadow(x,z-1,8,7,.72);shadow(x,z+2.6,3.2,2.6,.6);
    // The foot of the Dawn Oak, which hamlet.js grows.
    block(-292,50,4.2);
    block(x,z-4.2,4.5);block(x-3.5,z-1,1.9);block(x+3.5,z-1,1.9);
    // Earth bank and turf.
    for(let i=0;i<13;i++){
      const a=-1.75+i*.29,r=3.9+.5*sin(i*3),X=x+sin(a)*r,Z=z-3.2-cos(a)*2.6;
      part(rock,X,y+.7+.5*sin(i*2),Z,2.3,2.2,2.1,mix(p[4],0x6a5238,.55),a,.1,0,.95);
      part(rock,X,y+1.9+.4*sin(i*2),Z,2.05,.9,1.9,mix(p[2],p[3],.45),a,.12,0,1.05,192);
    }
    // Stone cheeks, lintel, steps into the dark, and two thrown-back leaves.
    lancet(x,y-.35,z+.15,3.7,4.5,0,0x120d1c,255,.7);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)box(x+s*2.2,y+j*.86+.1,z+.3-j*.06,1.2,.84,1.7,tint(p[4],.95+.2*(j%2)),.05*sin(j*4+s),0,0,1,0);
      box(x+s*2.15,y+3.62,z+.2,1.5,.3,1.8,umber,0,0,0,1,64);
      const f=frame(x+s*1.75,y+.25,z+2.05,s*.98);
      for(let i=0;i<4;i++)box(...f(s*(.25+i*.42),1.25,0),.4,2.9-.12*i,.13,i%2?0x8c4b26:0xa8622f,s*.98,s*.05,0,1,64);
      for(const h of [.45,1.95])box(...f(s*.9,h,.09),1.7,.14,.06,slate,s*.98);
      for(let i=0;i<3;i++)line(f(s*(.4+i*.3),2.3,.12),f(s*(.65+i*.3),.9,.12),.05,0x241a28);
      // Lanterns left burning.
      const X=x+s*3.05,Z=z+2.7,Y=height(X,Z);line([X,Y-.2,Z],[X,Y+2.4,Z],.13,oak);line([X,Y+2.3,Z],[X-s*.6,Y+2.3,Z],.1,oak);
      box(X-s*.55,Y+1.95,Z,.26,.36,.26,glow,0,0,0,2.1,255);box(X-s*.55,Y+2.16,Z,.36,.08,.36,slate);lamplight.push([X-s*.55,Y+1.95,Z,.85]);
    }
    for(let j=0;j<4;j++)box(x,y-.02-j*.19,z+1.9-j*.46,3.1,.22,.6,tint(p[4],1.15-.2*j),0,0,0,1,0);
    // The oak. Roots straddle the hatch and grip the lintel.
    const limb=(pts,w)=>{for(let i=0;i<pts.length-1;i++){const t=i/(pts.length-1);line(pts[i],pts[i+1],w*(1-.68*t),i%2?0x5b3524:0x6b4029)}};
    const top=[x+.4,y+5.2,z-1.2];
    turn(x+.4,y+3.6,z-1.6,[[-.6,2.3],[.6,1.75,0x5b3524,64],[2.2,1.3,0x6b4029,64],[4.6,1.05,0x5b3524,64],[6.4,1.25,0x6b4029,64],[6.8,.2,0x5b3524,64]],9,.4);
    for(const [a,b,c] of [[-3.6,.2,2.1],[3.4,.1,2.3],[-2.6,-.1,3.6],[2.7,-.15,3.9],[-5.6,0,-.6],[5.8,.1,-.4]]){
      const e=[x+a,height(x+a,z+c)+b,z+c];
      limb([top,[x+a*.42,y+4.55,z-1+c*.22],[x+a*.78,y+2.9,z-.4+c*.6],[x+a*.98,y+1.1,z+c*.9],e,[e[0]+a*.22,e[1]-.3,e[2]+.5]],.82);
    }
    const crown=[[-3.9,10.6,-2.2,2.6],[3.9,11.1,-2.6,2.7],[0,12.9,-2.2,3.1],[-1.7,11.2,.6,2.3],[2.2,11.5,.5,2.3],[.3,11,-4.6,2.6]];
    for(const [a,h,c,r] of crown){
      limb([[x+.4,y+9.6,z-1.6],[x+a*.55,y+h-1.7,z-1.6+(c+1.6)*.5],[x+a,y+h-.4,z+c]],.7);
      kit.foliage(x+a,y+h,z+c,r,r*.78,r,0xa96a16,0xffd142,8,8);
    }
    // Ribs of the lost farmhouse.
    for(const s of [-1,1]){
      const X=x+s*6.8,Z=z-1.5,Y=height(X,Z);line([X,Y-.3,Z],[X-s*.5,Y+4.4,Z-.4],.34,oak);line([X-s*.5,Y+4.3,Z-.4],[X-s*2.5,Y+6.6,Z-1],.28,oak);line([X,Y+2,Z],[X-s*2.4,Y+2.4,Z-.7],.2,0x8c4b26);
      wall(u+s*6.2,v+1.6,u+s*8.8,v-2.8,1.4,.5);
    }
    kit.setPlain(false);select(x,z);part(oct,x,y+3.95,z+1.32,.36,.58,.24,shard,0,0,0,2.3);
    for(const s of [-1,1])part(oct,x+s*.5,y+3.8,z+1.05,.15,.32,.14,shard,0,s*.5,0,2);
    for(let i=0;i<9;i++)letter(x+range(-2.4,2.4),z+range(2.8,6.5),range(0,TAU),true);
  }
  function drainMouth(){
    const x=drain.x,z=drain.z-3.4,y=height(x,z+2);select(x,z);shadow(x,z,3.6,3,.6);block(x,z-.4,2.1);
    for(let i=0;i<9;i++){const a=-1.5+i*.375;part(rock,x+sin(a)*2.5,y+1.1+cos(a)*1.3,z-.9,1.15,1,1.5,tint(p[4],range(.8,1.15)),i,.2);part(rock,x+sin(a)*2.6,y+1.8+cos(a)*1.4,z-1.1,1.1,.45,1.4,mix(p[2],p[3],.4),i,0,0,1,192)}
    for(let i=0;i<9;i++){const a=(i-4)*PI/9.2;box(x+sin(a)*1.45,y+.95+cos(a)*1.45,z+.35,.52,.5,.9,tint(p[4],i%2?1.3:1.05),0,-a,0,1,0)}
    part(tube,x,y+.95,z+.1,1.3,.3,1.3,0x101425,0,0,PI/2);
    for(let i=-2;i<=2;i++)line([x+i*.46,y-.1,z+.5],[x+i*.46,y+.95+sqrt(max(0,1.69-(i*.46)**2)),z+.5],.09,slate);
    line([x-1.2,y+.95,z+.52],[x+1.2,y+.95,z+.52],.09,slate);
    face([x-.8,y-.02,z+3],[x+.8,y-.02,z+3],[x+.7,y+.06,z+.4],[x-.7,y+.06,z+.4],0x2f9fc4,255,1,1.2);
    sunburst(frame(x,y+2.68,z+.82,0),.32);
  }

  function bunting(a,b,n,sag){
    let q=a;setLod(0);
    for(let i=1;i<=n;i++){
      const t=i/n,c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];
      select(q[0],q[2]);line(q,c,.035,cream,255);
      const m=[(q[0]+c[0])/2,(q[1]+c[1])/2-.52,(q[2]+c[2])/2];
      setFabric(true);blade([q[0],q[1]-.02,q[2]],[c[0],c[1]-.02,c[2]],m,[0x1f4a80,0xcdb88c,0x8e2a24,0xb97a22][i%4],255,1.1,1.1,.5);setFabric(false);q=c;
    }
  }
  function square(){
    // Radiating setts out to the sun-ring kerb, then the plinth of the Dial.
    for(let j=1;j<11;j++){
      const r=j*.97,n=Math.round(r*6.6);
      for(let i=0;i<n;i++){
        const a=(i+.5*(j%2))*TAU/n,x=CX+sin(a)*r,z=CZ+cos(a)*r,ray=abs(((a/TAU*8+.5)%1)-.5)<.13&&j>2&&j<9;
        if(rnd()<(j>8?.32:.05))continue;
        cobble(x,z,.43,.43,ray?mix(gold,cream,.35):j===9||j===3?tint(blue,1.45):mix(p[4],0xf1d2a0,range(.5,.85)));
      }
    }
    const x=CX,z=CZ-7.4,y=height(x,z);select(x,z);block(x,z,2.75);shadow(x+.6,z+1,3.2,2.6,.62);
    turn(x,y,z,[[-.5,2.1],[.3,2.05,p[4],0],[.34,1.75,cream,0],[.66,1.7,tint(p[4],1.2),0],[.7,1.4,brass],[1.25,.95,cream,0,1.15],[1.4,1.1,gold],[1.55,.6,slate,0],[1.6,0,slate]],12,PI/12);
    for(const s of [-1,1]){line([x+s*.42,y+1.4,z],[x+s*1.35,y+2.9,z],.24,brass,255);part(oct,x+s*.95,y+1.75,z+.4,.2,.3,.2,gold,0,0,0,1.3)}
    // Fallen gnomon, sheared off the night the sun broke.
    line([x-.1,y+1.5,z],[x+.05,y+2.55,z+.1],.2,gold,255);line([x+1.2,y+.5,z+2.1],[x+2.9,y+.24,z+1.5],.2,gold,255);
    const poles=[[-10.3,5.6],[10.3,5.2],[9.6,-7.2],[-10.6,-6.2]],top=([u,v],h=4.7)=>[CX+u,G(u,v)+h,CZ+v];
    for(const q of poles){const [X,Y,Z]=top(q,0);select(X,Z);line([X,Y-.4,Z],[X,Y+4.9,Z],.17,oak);part(oct,X,Y+5.1,Z,.2,.34,.2,gold,0,0,0,1.4);shadow(X,Z,.7,.7,.4)}
    kit.setPlain(false);bunting(top(poles[0]),top(poles[1]),24,1.0);bunting(top(poles[2]),top(poles[3]),22,.7);
    bunting(top(poles[1]),top(poles[2]),14,.7);bunting(top(poles[0]),top(poles[3]),14,.7);kit.setPlain(true);
  }

  kit.setPlain(true);
  postHouse(12,-30);
  roundhouse(-15.5,11.5,2.05+.02,1.1,{windows:[-1.1,1.1,2.4]});walls(-15.5,11.5,2.07,6.7,6.7);
  roundhouse(16,12.6,-2.08,1.02,{door:0x9e3527});walls(16,12.6,-2.08,6.7,4.5);
  roundhouse(-20.5,-8.5,1.3,.94,{door:0x9e3527});walls(-20.5,-8.5,1.3,4.5,6.7);
  roundhouse(22.5,-9.2,-1.1,1.12,{tall:.5});walls(22.5,-9.2,-1.1,6.7,6.7);
  roundhouse(17,27,-2.35,1.2,{tall:1.1,sign:'inn',door:0x2f7a4a});walls(17,27,-2.35,6.6,8.8);
  roundhouse(-16.8,25.6,2.35,1.05,{sign:'forge'});walls(-16.8,25.6,2.35,6.7,6.7);
  mill(CX-31,CZ+13,[...p.slice(0,6),p[6],p[7],p[8]]);
  dovecote(-6.4,-18);
  kit.setPlain(true);
  stall(8.6,4.4,-1.05,blue,[0xe9582c,0xffb52e,0x8cc63f]);stall(-8.7,5.0,1.02,flag,[0xffd95c,0xf4efe0,0xc97a3a]);
  well(-8.8,-3.6);bench(5.6,-9.6,-.35);bench(-5.2,-10.3,.45);
  for(const d of [-1,1]){lamp(CX+4.7*d,CZ+20,p,1.1);lamp(CX+27*d,CZ-4.3,p,.9);lamp(CX+4.4*d,CZ-15,p,.95)}
  square();brokenGate();rootCellar();kit.setPlain(false);drainMouth();tracks();kit.setPlain(true);
  // Forge yard: anvil, quench trough and racks.
  {const x=CX-11.2,z=CZ+24.2,y=height(x,z);select(x,z);block(x,z,.7);shadow(x,z,1.3,1.2,.5);part(tube,x,y+.3,z,.42,.8,.42,oak);box(x,y+.86,z,1.15,.32,.42,slate,.5,0,0,1.5);part(spike,x+.7,y+.9,z-.38,.17,.6,.17,slate,.5,-1.57,0,1.4)}
  haystack(-26.4,19.5,1.1);haystack(-24.2,17.2,.8);haystack(27.4,20.4,1);
  sunflowers(-30,22.4,5.4,2.6,54);sunflowers(-37.5,14,1.8,5,30);sunflowers(25.4,14.2,2.2,2.4,20);
  for(const [u,v] of [[-19.7,15.6],[-11.2,14.7],[20.6,16.2],[12.4,16.4],[-24.4,-5],[26.6,-5.6],[21.6,24],[-21.2,22.6]])sunflowers(u,v,.9,.8,7);
  for(const s of [-1,1])sunflowers(12+s*8.4,-24.2,2,.5,9);
  kit.setPlain(false);
  buildDial(scene,height);
}
// How thoroughly the ground is paved, 0 to 1: the square, the street to the gate,
// the post house forecourt and a path to every door.
const paths=[[-15.5,11.5,2.07,0],[16,12.6,-2.08,-2.2],[-20.5,-8.5,1.3,-1.1],[22.5,-9.2,-1.1,2.2],[17,27,-2.35,0],[-16.8,25.6,2.35,-2.2]].map(([u,v,a,e])=>{
  const x=u+e*cos(a)+4*sin(a),z=v-e*sin(a)+4*cos(a),r=hypot(x,z);return v>20?[x,z,0,z-3]:[x,z,x/r*9,z/r*9]});
export function paving(x,z,road){
  const u=x-CX,v=z-CZ;if(abs(u)>38||v>60||v<-32)return 0;
  const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)},rough=.5*sin(x*1.7+sin(z*1.1)*2)*sin(z*1.9+x*.6)+.22*sin(x*4.1+z*3.3),r=hypot(u,v);
  let p=ease((11.4-r+rough*.6)/1.5);
  const lane=ease((3.1-road(x,z)+rough)/1.3)*min(1-ease((v-40)/14),1-ease((abs(u)-20)/14),ease((v+31)/4));
  p=max(p,lane,ease(min(9.6-abs(u-9),5.2-abs(v+20.5))+rough)*.98);
  for(const [a,b,c,d] of paths){const X=c-a,Z=d-b,t=max(0,min(1,((u-a)*X+(v-b)*Z)/(X*X+Z*Z)));p=max(p,.93*ease((1.55-hypot(u-a-X*t,v-b-Z*t)+rough*.7)/1.1))}
  return p;
}
// Local clear zones [u,v,radius]. Trees and boulders keep out of the town.
export const townClear=[[-15.5,11.5,7],[16,12.6,7],[-20.5,-8.5,6.6],[22.5,-9.2,7.4],[17,27,7.6],[-16.8,25.6,7],[-31,13,9],[-6.4,-18,3.4],
  [3,36,10],[3.9,45,7.5],[4,54,5],[-12,34,4],[15,34,4],[-46,-43,11],[-19,-48,5.5],[12,-29,14],[-30,22,6],[-37,14,4],[27,20,4]];

// The Root Cellar. Three connected chambers, a hidden pantry, a patrol that
// hunts by sight and sound, and a boss whose charge brings the roof down.
// This module owns the space and the encounter. main.js lends it the tools of
// the game through `g`, so combat, loot and saves keep a single source.
import * as T from './three.js'
import {Mason,shapes,STONE,WOOD,MOSS,PLAIN} from './mason.js'
import {clearView} from './world.js'
import {dressCellar} from './crypts.js'
const {PI,sin,cos,abs,max,min,hypot,sqrt,atan2,floor}=Math,TAU=PI*2
const {cube,rock,gem,tube,cone}=shapes
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,f)=>a+(b-a)*f
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Walkable floor, already inset from the walls: [x0,x1,z0,z1].
const DEN={x:0,z:-56,r:15.6}
const floors={
  store:[-6.4,6.4,.6,16.3],hall:[-1.45,1.45,-6,1.4],flood:[-7.4,7.4,-32.4,-5.6],slot:[-11,-7,-23.2,-20.8],
  pantry:[-20.4,-10.6,-27.4,-16.6],throat:[-2,2,-42,-31.8]
}
const rooms=Object.values(floors)
// Trimmed oak trunks brace the den. Each can be broken once.
export const posts=[0,1,2,3,4,5].map(i=>{const a=(i+.5)*TAU/6;return {x:DEN.x+sin(a)*8.7,z:DEN.z-cos(a)*8.7}})
const pillars=[[-4.9,-11.5],[4.9,-11.5],[-4.9,-19],[4.9,-19],[-4.9,-26.5],[4.9,-26.5]]
const breach={x:0,z:-71.6}
export const map={rects:rooms,den:DEN}
export const entry={door:{x:0,z:11.2,angle:PI,yaw:0},drain:{x:-16.3,z:-22,angle:PI/2,yaw:PI/2}}

const stone=0x8d8794,paleStone=0xb3a89c,brick=0x7a6f7c,earth=0x7d6653,oak=0x7a4a2e,bark=0x5d3b2b,root=0x8a5a3a,iron=0x4a5068,amber=0xffb84a,shard=0x7df0ff,cream=0xf4e4c0,moss=0x6f9a3e

function build(scene,done){
  let seed=90417
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd()
  const lamps=[
    [-5.4,3.1,12.6,0xffb055,1.7,11],[5.4,3.0,4.4,0xffa445,1.6,11],[0,4.8,17,0xfff1cf,1.9,12],[0,2.9,-4.6,0xffa445,.75,7],
    [-7.2,1.1,-12.4,0x4ff0d8,1.05,8.5],[7.2,1.1,-19.6,0x4ff0d8,1.05,8.5],[-6.9,1.1,-29,0x4ff0d8,.9,8],[6.9,2.6,-8.4,0xffa445,1.1,8],[-7.6,2.7,-22,0xffb055,1.15,7],
    [-15.4,2.9,-21.4,0xffc066,1.9,10.5],[0,3,-36.5,0x59d6ff,.8,7],
    [0,2.6,-62,0x58d9ff,1.35,16],[-13.4,2.2,-52,0xff9d42,1.35,11],[13.4,2.2,-60,0xff9d42,1.35,11],[11,2.4,-45.6,0xff9d42,.9,9],[-11,2.4,-67,0x58d9ff,.9,9],[0,5,-70.4,0xfff0cc,1.25,11]
  ]
  const m=new Mason(lamps,(x,y,z)=>z<-41?[.25,.27,.38]:z<-5.5?[.21,.3,.36]:[.3,.27,.31])
  const material=clearView(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  const add=(origin)=>{const o=m.mesh(material,origin);if(!origin)o.userData.fixed=true;scene.add(o);return o}
  const lights=[]

  // Flagstones sit on a one-metre grid and are lit at their corners.
  function pave(x0,x1,z0,z1,tone,wet){
    for(let x=x0;x<x1-.01;x+=1)for(let z=z0;z<z1-.01;z+=1){
      const a=min(x+1,x1),b=min(z+1,z1),q=.025,k=new T.Color(tone).multiplyScalar(range(.84,1.12)),h=wet?ground:()=>0
      if(rnd()<.07)k.lerp(new T.Color(moss),.45)
      m.face([x+q,h(x,z),b-q],[a-q,h(a,b),b-q],[a-q,h(a,z),z+q],[x+q,h(x,z),z+q],k,STONE)
      m.face([x,h(x,z)-.03,b],[a,h(a,b)-.03,b],[a,h(a,z)-.03,z],[x,h(x,z)-.03,z],0x2a2632,STONE)
    }
  }
  // Coursed masonry with a crumbling head. n points into the room.
  function wall(x0,z0,x1,z1,h=5.2,tone=stone){
    const L=hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,a=atan2(-uz,ux),rows=Math.round(h/.74)
    for(let j=0;j<rows;j++){
      let s=j%2?-.5:0
      while(s<L){
        const w=min(range(.95,1.45),L-s+.05),mid=max(s,0)+w/2
        if(!(j===rows-1&&rnd()<.35)){
          const k=.86+.2*rnd()-(j<1?.12:0),x=x0+ux*mid,z=z0+uz*mid
          m.box(x+range(-.05,.05)*uz,j*.74+.35,z+range(-.05,.05)*ux,w-.05,.7,.8,rnd()<.08?0x7d8c64:tone,a,range(-.012,.012),0,STONE,0,k)
        }
        s+=w
      }
    }
    m.box(x0+ux*L/2,.1,z0+uz*L/2,L,.5,1.02,brick,a)
  }
  function arch(x,z,w,h,a=0){
    const c=cos(a),s=sin(a),at=(u,v)=>[x+u*c,v,z-u*s]
    for(const d of [-1,1])for(let j=0;j<4;j++)m.box(...at(d*(w/2+.35),h*(j+.5)/4),.8,h/4-.04,1.35,paleStone,a,0,0,STONE,0,j%2?.95:1.1)
    for(let i=-4;i<=4;i++){const t=i*PI/9;m.box(...at(sin(t)*(w/2+.35),h+cos(t)*w*.32),w*.2+.16,.72,1.35,i?paleStone:0xd9a84e,a,-t*.8,0,STONE,0,i%2?.95:1.12)}
  }
  function lantern(x,y,z,c=amber){
    m.line([x,y+1.4,z],[x,y+.3,z],.045,iron,PLAIN);m.box(x,y+.32,z,.4,.09,.4,iron,.4,0,0,PLAIN)
    m.box(x,y,z,.27,.44,.27,c,.4,0,0,PLAIN,1.7);m.box(x,y-.27,z,.38,.08,.38,iron,.4,0,0,PLAIN)
    lights.push([x,y,z,c===amber?1:.8])
  }
  function barrel(x,z,s=1,y=0){
    m.turn(x,y,z,[[0,.38*s],[.06*s,.42*s,iron,PLAIN],[.16*s,.45*s,oak,WOOD],[.6*s,.51*s,0x94603a,WOOD],[.66*s,.52*s,iron,PLAIN],[1.02*s,.46*s,0x94603a,WOOD],[1.12*s,.44*s,iron,PLAIN],[1.14*s,.38*s,oak,WOOD],[1.08*s,0,bark,WOOD]],9)
  }
  function crate(x,z,s=1,a=0,y=0){
    m.box(x,y+.45*s,z,.9*s,.9*s,.9*s,0x94603a,a,0,0,WOOD)
    for(const h of [.07,.83])m.box(x,y+h*s,z,.98*s,.13*s,.98*s,oak,a,0,0,WOOD)
    const c=cos(a),d=sin(a);for(const i of [-1,1])for(const j of [-1,1])m.box(x+(i*c+j*d)*.43*s,y+.45*s,z+(j*c-i*d)*.43*s,.13*s,.9*s,.13*s,oak,a,0,0,WOOD)
  }
  function sack(x,z,s=1){m.part(rock,x,.3*s,z,.5*s,.42*s,.46*s,0xc9a771,x*3,.1,0,WOOD);m.line([x,.62*s,z],[x+.08,.86*s,z],.15*s,0xc9a771,WOOD)}
  function letter(x,z){const a=range(0,TAU),y=ground(x,z)+.05;m.box(x,y,z,.46,.03,.32,cream,a,0,0,PLAIN,0,1.35);m.box(x,y+.03,z,.09,.03,.09,0xc9402c,a,0,0,PLAIN,0,1.4)}
  function paw(x,z,a){for(const [u,v,r] of [[0,-.06,.17],[-.15,.17,.07],[0,.23,.07],[.15,.17,.07]])m.part(tube,x+u*cos(a)+v*sin(a),ground(x,z)+.02,z+v*cos(a)-u*sin(a),r,.03,r,0x211a26,0,0,0,PLAIN)}
  function fungus(x,z){for(let i=0;i<6;i++){const u=x+range(-.6,.6),w=z+range(-.7,.7),h=range(.18,.62),y=ground(u,w);m.line([u,y,w],[u+.05,y+h,w],.07,0xbdeadf,PLAIN);m.part(cone,u+.05,y+h+.07,w,.2,.2,.2,0x4ff0d8,0,0,0,PLAIN,1.25)}lights.push([x,.7,z,.75,1])}
  const wild=(x,z,n,reach,up)=>{for(let i=0;i<n;i++){const a=range(0,TAU),r=range(.4,1)*reach;m.limb([[x,up,z],[x+sin(a)*r*.3,up*.72,z+cos(a)*r*.3],[x+sin(a)*r*.7,up*.3,z+cos(a)*r*.7],[x+sin(a)*r,.02,z+cos(a)*r]],range(.12,.26),i%2?root:bark)}}

  // --- Storeroom -------------------------------------------------------
  pave(-7,7,0,17,0x9a8c86);
  wall(-7.3,17,-7.3,0);wall(7.3,0,7.3,17);wall(-7,-.3,-1.9,-.3);wall(1.9,-.3,7,-.3);wall(7,17.4,2.2,17.4);wall(-2.2,17.4,-7,17.4)
  arch(0,-.3,3.4,3)
  for(let i=0;i<7;i++)m.box(0,.12+i*.42,16.6+i*.62,4.1,.44,.75,paleStone,0,0,0,STONE,0,1+i*.05)
  for(const s of [-1,1])wall(s*2.4,17.2,s*2.4,21,6)
  m.box(0,4.6,21.2,4.4,5,.2,0xfff3cf,0,0,0,PLAIN,1.5)
  // Tall racks of preserves, one of them pulled over by the pack.
  const jars=[0xd9583a,0xe8b23c,0x7fa63f,0xb26ad0,0xe08a3c]
  function rack(x,z,a,n=3){
    const c=cos(a),d=sin(a),at=(u,h,v)=>[x+u*c+v*d,h,z+v*c-u*d]
    for(const s of [-1,1])for(const v of [-.32,.32])m.line(at(s*1.5,0,v),at(s*1.5,3.1,v),.14,oak)
    for(let j=0;j<n;j++){
      m.box(...at(0,.55+j*.95,0),3.2,.1,.8,0x94603a,a,0,0,WOOD)
      for(let i=0;i<7;i++){if(rnd()<.24)continue;const [X,Y,Z]=at(-1.25+i*.42,.62+j*.95,range(-.1,.1));m.turn(X,Y,Z,[[0,.13],[.03,.16,jars[(i*3+j)%5],PLAIN],[.3,.16,jars[(i*3+j)%5],PLAIN],[.38,.09,cream,PLAIN],[.45,.1,oak,WOOD],[.46,0,oak,WOOD]],7)}
    }
  }
  rack(-6.3,8.6,PI/2);rack(-6.3,4.4,PI/2);rack(6.3,11,-PI/2);rack(4.6,.65,0)
  {const at=[5.2,0,6.6];m.line([3.7,.2,7.5],[6.7,.9,6.1],.16,oak);m.line([3.9,.2,8.2],[6.9,.9,6.8],.16,oak);for(let i=0;i<4;i++)m.line([4.1+i*.75,.32+i*.17,7.3-i*.34],[4.3+i*.75,.32+i*.17,8-i*.34],.12,0x94603a);for(let i=0;i<14;i++)m.part(rock,at[0]+range(-1.8,1.4),.07,at[2]+range(-.4,2.4),.09,.05,.1,jars[i%5],i,0,0,PLAIN)}
  for(const [x,z,s] of [[-5.9,14.8,1],[-4.8,15.5,.9],[-5.8,13.6,.85],[5.8,15.4,1.05],[4.7,15.7,.85],[-5.9,1.6,1]])barrel(x,z,s)
  barrel(-5.4,15.1,.8,1.1);crate(5.8,14,1,.2);crate(5.9,13,.8,-.3);crate(5.7,14,.7,.5,.9);crate(-4.6,1.3,.95,.3);sack(-3.6,1.1);sack(-3,1.5,.8);sack(3.6,15.8,1.1);sack(2.9,15.5,.8)
  lantern(-5.4,3.1,12.6);lantern(5.4,3,4.4)
  for(let i=0;i<4;i++){const z=2.2+i*4.4;for(const s of [-1,1]){m.line([s*7,0,z],[s*7,5.4,z],.42,oak);m.line([s*6.9,3.7,z],[s*5.4,5.5,z],.26,bark)}if(i!==2)m.box(0,5.75,z,14.4,.4,.42,oak,0,0,0,WOOD)}
  wild(6.6,1.8,5,3.2,3.4);wild(-6.9,6.5,4,2.6,4.2)

  // --- Hall and flooded cistern ------------------------------------------
  pave(-2,2,-5.6,0,0x8a7f80);wall(-2.3,0,-2.3,-5.4,4.4);wall(2.3,-5.4,2.3,0,4.4)
  pave(-8,8,-33,-5.6,0x84848c,true)
  wall(-8.3,-5,-8.3,-20.6);wall(-8.3,-23.4,-8.3,-33);wall(8.3,-33,8.3,-5);wall(-8,-5.2,-2.1,-5.2);wall(2.1,-5.2,8,-5.2);wall(-8,-33.3,-2.5,-33.3);wall(2.5,-33.3,8,-33.3)
  arch(0,-5.3,3.4,3);arch(0,-33.2,4.2,3.6);arch(-8.3,-22,2.5,2.7,PI/2)
  for(const s of [-1,1])for(let z=-32.6;z<-6;z+=1.05)m.box(s*4.05,-.14,z,.55,.36,1,paleStone,range(-.04,.04),0,0,STONE,0,range(.85,1.12))
  for(const [x,z] of pillars){
    m.turn(x,0,z,[[0,1.05],[.5,1.02,paleStone],[.62,.78,brick],[1.6,.72,stone],[1.72,.8,paleStone],[3.4,.7,stone],[3.5,.95,paleStone],[4.1,1.15,brick],[6.4,1.3,stone]],8)
    if((x>0)===(z<-15))wild(x,z,3,2.1,3.2)
  }
  for(let z=-11.5;z>-30;z-=7.5)for(const s of [-1,1])for(let i=0;i<5;i++){const t=i/5*PI/2;m.box(s*(4.9*cos(t)),4.5+sin(t)*2.1,z,1.7,.55,.7,i%2?paleStone:stone,0,s*(t-.2),0,STONE,0,.8)}
  lantern(6.9,2.6,-8.4);lantern(-7.55,2.7,-19.7)
  fungus(-7.1,-12.4);fungus(7.1,-19.6);fungus(-6.9,-29.4);fungus(1.6,-27.6);fungus(7.2,-30.6)
  for(const [x,z,s] of [[6.6,-6.7,1],[7.2,-7.7,.8]])barrel(x,z,s)
  for(let i=0;i<5;i++)m.box(range(-2.5,2.5),-.07,-9-i*4.4+range(-1,1),range(.8,1.4),.08,.22,0x94603a,range(0,3),0,0,WOOD)

  // --- Odile's pantry, behind the roots -------------------------------------
  pave(-21,-10,-28,-16,0x9a8c86);pave(-11,-8,-23.4,-20.6,0x8a7f80)
  wall(-21.3,-16,-21.3,-20.4);wall(-21.3,-23.6,-21.3,-28);wall(-21,-15.7,-10,-15.7);wall(-10,-28.3,-21,-28.3);wall(-9.7,-15.7,-9.7,-20.4);wall(-9.7,-23.6,-9.7,-28.3)
  m.part(tube,-21.7,1.5,-22,1.75,1,1.75,0x1c2636,0,PI/2,0,PLAIN);for(let i=0;i<12;i++){const t=i*TAU/12;m.box(-21.1,1.5+cos(t)*1.75,-22+sin(t)*1.75,.6,.5,.82,paleStone,0,0,-t)}
  m.box(-20.4,.02,-22,1.8,.03,2,0x2b7f94,0,0,0,PLAIN,0,1.4)
  lantern(-15.4,3.4,-21.4);rack(-13,-16.6,0);rack(-17.4,-16.6,0);rack(-20.4,-26,PI/2)
  crate(-11,-17.4,.9,.2);crate(-10.9,-26.9,1,.3);crate(-12,-27.2,.8,-.2);sack(-19.9,-17.4);sack(-19.2,-17,.8);barrel(-20.2,-18.6,.9)
  // A bedroll, a stool and a writing board. Someone hid here for days.
  m.box(-18.2,.12,-26.8,2.3,.2,1,0x7f3c37,0,0,0,WOOD);m.box(-19.1,.27,-26.8,.5,.22,.8,cream,0,0,0,WOOD);m.box(-15.8,.62,-19,1.5,.1,.8,0x94603a,.1,0,0,WOOD);for(const s of [-1,1])m.box(-15.8+s*.6,.3,-19,.1,.6,.7,oak,.1,0,0,WOOD)
  for(let i=0;i<5;i++)m.box(-16.2+i*.22,.7,-19+range(-.2,.2),.3,.02,.22,cream,range(-1,1),0,0,PLAIN,0,1.3)

  // --- Throat and root chamber ---------------------------------------------
  pave(-2.4,2.4,-42,-33,0x776c74);wall(-2.7,-33,-2.7,-41,4.8,brick);wall(2.7,-41,2.7,-33,4.8,brick)
  for(let i=0;i<4;i++){const z=-34.5-i*2;m.limb([[-2.6,.2,z],[-2.3,2.6,z+.2],[-.9,4.1,z],[1,4.2,z-.2],[2.4,2.7,z],[2.6,.1,z+.3]],.26,i%2?root:bark,WOOD,.8)}
  for(let r=0;r<17;r+=1.05){
    const n=max(6,Math.round(r*5.6)),R=min(r+1.05,17.2)
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n,P=(t,q)=>[DEN.x+sin(t)*q,0,DEN.z+cos(t)*q],k=new T.Color(r>14?earth:rnd()<.3?0x8b7a70:0x96887e).multiplyScalar(range(.84,1.1))
      if(r===0)m.tri(P(0,0),P(a,R),P(b,R),k);else m.face(P(a,r),P(a,R),P(b,R),P(b,r),k,STONE)
    }
  }
  for(let i=0;i<44;i++){
    const a=i*TAU/44,near=abs(((a+PI)%TAU)-PI)
    if(near<.2||abs(a-PI)<.2)continue
    const x=DEN.x+sin(a)*18,z=DEN.z+cos(a)*18
    for(let j=0;j<3;j++)m.part(rock,x+range(-.4,.4),.7+j*2.3,z+range(-.4,.4),range(1.7,2.3),range(1.6,2.1),range(1.5,2),j%2?stone:earth,a+j,range(-.2,.2),0,STONE,0,range(.8,1.05))
    if(i%2){const s=range(.24,.5),h=range(4.8,7);m.limb([[x*.97,h,DEN.z+(z-DEN.z)*.97],[x*.92,h*.62,DEN.z+(z-DEN.z)*.9],[x*.93,h*.26,DEN.z+(z-DEN.z)*.92],[x*.84,.12,DEN.z+(z-DEN.z)*.83],[x*.78,.02,DEN.z+(z-DEN.z)*.77]],s,i%4===1?root:bark)}
  }
  for(let i=0;i<12;i++){const a=(i+.5)*TAU/12;m.limb([[sin(a)*17,6.4,DEN.z+cos(a)*17],[sin(a)*13,8.4,DEN.z+cos(a)*13],[sin(a+.2)*7,9.6,DEN.z+cos(a+.2)*7],[sin(a+.4)*2,10.4,DEN.z+cos(a+.4)*2]],.6,i%2?bark:root,WOOD,.5)}
  for(const [x,z] of [[-13.6,-52],[13.6,-60],[11.2,-45.4]]){m.turn(x,0,z,[[0,.42],[.2,.36,iron,PLAIN],[1.7,.12,iron,PLAIN],[1.8,.46,iron,PLAIN],[2.05,.5,iron,PLAIN],[2.06,0,bark,WOOD]],8);for(let i=0;i<4;i++)m.part(gem,x+sin(i*2)*.15,2.35+i*.1,z+cos(i*2)*.15,.16,.42,.16,i%2?0xffd166:0xff8a2a,i,0,0,PLAIN,1.7);lights.push([x,2.5,z,1.4])}
  // Splinters of the shard have taken root where the beast lay.
  for(let i=0;i<13;i++){const a=i*2.4,r=13.2+range(-1,1.4);if(abs(sin(a))<.25)continue;const x=sin(a)*r,z=DEN.z+cos(a)*r;for(let j=0;j<3;j++)m.part(gem,x+j*.25-.2,.3+.1*j,z+.15*j,.13,range(.35,.8),.13,shard,i,range(-.4,.4),0,PLAIN,1.15)}
  for(let i=0;i<9;i++){const a=range(.6,5.6),r=range(9.5,14);m.limb([[sin(a)*r,.1,DEN.z+cos(a)*r],[sin(a)*r+range(-.7,.7),.14,DEN.z+cos(a)*r+.5]],.09,cream,PLAIN,.8)}
  // Mail and prints lead the way when the interface is hidden.
  for(const [x,z] of [[.8,12],[-1.3,9.4],[.6,6.2],[-.7,2.4],[.4,-2.6],[-5.6,-9.2],[-6.2,-15.6],[-5.4,-24],[-3.2,-30.6],[.7,-35.2],[-.8,-38.6],[1.6,-43.4],[-2.4,-46]])letter(x,z)
  for(let i=0,s=1;i<34;i++){s=-s;const z=12-i*1.28,x=z<-7&&z>-31?-5.9+.3*sin(i):sin(i*.7)*.4;if(z<-31&&z>-7)continue;paw(x+s*.25,z,PI)}
  const plain=add()

  // --- Moving parts ----------------------------------------------------------
  // The breach: planks and roots over an old coal chute, backed by daylight.
  for(let i=0;i<7;i++)m.box(-2.4+i*.8,2.5,-72.7+.1*(i%2),.7,5.2-abs(i-3)*.3,.24,0x94603a,0,range(-.05,.05),0,WOOD)
  for(const h of [1.2,3.6])m.box(0,h,-72.45,6,.34,.2,oak,0,range(-.06,.06),0,WOOD)
  m.limb([[-3.1,.1,-72.1],[-1,1.9,-72],[.8,3.3,-72.2],[2.9,5.2,-72.4]],.32,root);m.limb([[3,.1,-72],[1.2,1.5,-71.9],[-1,3.6,-72.2],[-2.8,5,-72.5]],.28,bark)
  const planks=add([0,0,-72.4])
  for(let i=-3;i<=3;i++)m.box(i*.98,2.9-abs(i)*.32,-74.2,1.02,6-abs(i)*.65,.1,0xffeec2,0,0,0,PLAIN,1.6)
  const day=add([0,3,-74.2]);day.material=material.clone();day.material.color.setHex(0x5a4326)
  // Living roots close the throat behind the hero, and cover the pantry.
  function gate(x,z,w,a,h){
    const c=cos(a),d=sin(a),P=(u,v,k=0)=>[x+u*c+k*d,v,z+k*c-u*d]
    for(let i=0;i<9;i++){const u=(i/8-.5)*w;m.limb([P(u,-.2,range(-.1,.1)),P(u+range(-.3,.3),h*.35,range(-.2,.2)),P(u*.8+range(-.4,.4),h*.72,0),P(u*.6,h,0)],range(.16,.27),i%2?root:bark)}
    for(let j=0;j<3;j++)m.limb([P(-w*.55,.7+j*h*.26),P(0,1.1+j*h*.26,.22),P(w*.55,.5+j*h*.28)],.17,root,WOOD,.8)
    return add([x,0,z])
  }
  const rear=gate(0,-40.6,4.6,0,4.2),pantry=gate(-8.5,-22,2.9,PI/2,3)
  rear.scale.y=.001;rear.visible=false
  const braces=posts.map((q,i)=>{
    const {x,z}=q,a=range(0,TAU)
    m.turn(x,0,z,[[0,1.02],[.42,1,paleStone],[.55,.74,iron,PLAIN],[.72,.64,oak,WOOD],[2.7,.6,0x94603a,WOOD],[2.8,.7,iron,PLAIN],[3.05,.7,iron,PLAIN],[3.1,.58,oak,WOOD],[7.4,.55,0x94603a,WOOD]],9)
    for(let j=0;j<4;j++){const t=a+j*PI/2;m.line([x+sin(t)*.5,5.3,z+cos(t)*.5],[x+sin(t)*2.3,7.6,z+cos(t)*2.3],.3,bark)}
    for(let j=0;j<4;j++){const t=j*PI/2+PI/4;m.part(gem,x+sin(t)*.68,1.7,z+cos(t)*.68,.16,.34,.1,amber,t,0,0,PLAIN,1.35);m.box(x+sin(t)*.66,1.7,z+cos(t)*.66,.44,.5,.06,iron,t,PI/4,0,PLAIN)}
    const whole=add([x,0,z])
    m.turn(x,0,z,[[0,1.02],[.42,1,paleStone],[.55,.74,iron,PLAIN],[.72,.64,oak,WOOD],[.98,.6,0x94603a,WOOD],[.9,0,0xd8a56c,WOOD]],9)
    for(let j=0;j<7;j++){const t=j*TAU/7;m.part(cone,x+sin(t)*.42,1.12,z+cos(t)*.42,.15,range(.4,.95),.15,0xd8a56c,t,range(-.2,.2),0,WOOD)}
    const stump=add([x,0,z]);stump.visible=false
    // The fallen upper trunk pivots from its base.
    m.turn(0,0,0,[[0,.5,0xd8a56c,WOOD],[.1,.58,oak,WOOD],[2.2,.56,0x94603a,WOOD],[2.3,.66,iron,PLAIN],[2.55,.66,iron,PLAIN],[2.6,.55,oak,WOOD],[5.4,.5,0x94603a,WOOD],[5.45,0,0xd8a56c,WOOD]],8)
    const trunk=m.mesh(material);trunk.position.set(x,1.1,z);trunk.visible=false;scene.add(trunk)
    return {x,z,whole,stump,trunk,broken:0}
  })
  // Loose stores in the den. The charge goes straight through them.
  const props=[[-6.6,-46.4,0],[-7.7,-47.2,1],[7.2,-47.6,1],[11.6,-54,0],[12.2,-52.8,0],[-12.4,-58.6,1],[-11.6,-60,0],[5.6,-67.6,0],[-5.2,-67.4,1],[-6.3,-66.8,0]].map(([x,z,k])=>{
    k?crate(x,z,1.05,x):barrel(x,z,1.1);return {x,z,mesh:add([x,0,z]),broken:false}})
  m.box(-17.2,.42,-24.8,1.5,.72,.9,0x94603a,0,0,0,WOOD);m.box(-17.2,.86,-24.8,1.6,.3,1,oak,0,0,0,WOOD);for(const s of [-.6,0,.6])m.box(-17.2+s,.55,-24.8,.14,1,1.04,0xe0a13f,0,0,0,PLAIN);m.box(-17.2,.68,-24.25,.3,.32,.1,0xffd76a,0,0,0,PLAIN,1.2)
  const hoard=add([-17.2,0,-24.8])
  // One full crate of pears survived, on the ledge outside the den.
  crate(-6.3,-31.2,1,.3);for(const [u,v] of [[-.22,-.18],[.24,-.1],[0,.24]]){m.turn(-6.3+u,1,-31.2+v,[[0,.13,0xffc53d,PLAIN],[.27,.15,0xffc53d,PLAIN],[.31,.1,0xffe08a,PLAIN],[.38,.12,0xb65a33,PLAIN],[.4,0,0xb65a33,PLAIN]],7,1.35)}
  const jam=add([-6.3,0,-31.2])
  const water=new T.Mesh(new T.PlaneGeometry(8.1,27.2,1,1),new T.MeshBasicMaterial({color:0x23828f,transparent:true,opacity:.5,depthWrite:false}))
  water.rotation.x=-PI/2;water.position.set(0,-.13,-19.3);scene.add(water)
  const glints=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xa5fff0,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending}),34)
  glints.frustumCulled=false;scene.add(glints)
  const halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{flameColor:{value:new T.Color(0xffb35a)}},
    vertexShader:`varying vec2 spot;varying vec3 hue;void main(){spot=uv-.5;hue=instanceColor;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      float s=instanceMatrix[0][0];c.xy+=position.xy*4.4*s;c.z+=.3;gl_Position=projectionMatrix*c;}`,
    fragmentShader:`varying vec2 spot;varying vec3 hue;uniform vec3 flameColor;void main(){float r=max(0.,1.-length(spot)*2.);gl_FragColor=vec4(hue,r*r*.5+pow(r,9.)*.4);
      #include <colorspace_fragment>
    }`}),lights.length)
  const mat=new T.Matrix4();halo.frustumCulled=false
  lights.forEach(({0:x,1:y,2:z,3:s,4:cool},i)=>{halo.setMatrixAt(i,mat.makeScale(s,s,s).setPosition(x,y,z));halo.setColorAt(i,new T.Color(cool?0x3fe8d0:0xffa648))});scene.add(halo)
  return {plain,halo,lamps,planks,day,rear,pantry,braces,props,hoard,jam,water,glints,material,m}
}
// The cistern floor drops beneath the water line. Everything else is level.
export function ground(x,z){
  if(z>-6.6||z<-32.4||abs(x)>4.3||x<-9)return 0
  return -.42*ease((4.3-abs(x))/.7)*ease((-6.6-z)/1.2)*ease((z+32.4)/1.2)
}
const inside=(x,z,pad=0)=>{
  if((x-DEN.x)**2+(z-DEN.z)**2<(DEN.r+pad)**2)return true
  for(const [a,b,c,d] of rooms)if(x>a-pad&&x<b+pad&&z>c-pad&&z<d+pad)return true
  return false
}

// Dust is a soft round smudge that always faces the lens and thins out near it.
const haze=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{hue:{value:new T.Color(0xbba78f)}},
  vertexShader:'varying vec2 at;varying float near;void main(){at=uv*2.-1.;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);near=smoothstep(1.2,5.,-c.z);c.xy+=position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*c;}',
  fragmentShader:'varying vec2 at;varying float near;uniform vec3 hue;void main(){float a=1.-smoothstep(0.,1.,length(at));gl_FragColor=vec4(hue*.82,.38*a*near);\n#include <colorspace_fragment>\n}'})
export function buildCellar(scene,g,{route='door',first=false,lantern=false,opened=false}={}){
  scene.fog=new T.FogExp2(0x1b2232,.021);scene.background=new T.Color(0x0b0e18)
  const hemi=new T.HemisphereLight(0xcfe0ff,0x6a4a44,1.65),key=new T.DirectionalLight(0xffdcae,1.75),rim=new T.DirectionalLight(0x74d8ff,.75)
  key.position.set(-4,9,5);rim.position.set(3,5,-8);scene.add(hemi,key,rim)
  const art=build(scene),look=g.plain?null:dressCellar(scene,art,{ground,posts,pillars,den:DEN}),{braces,props,rear,pantry,planks,day,water,glints}=art
  let pantryOpen=opened,sealed=false,cine=null,beast=null,phase='wait',since=0,next=0,shake=0,nap=0,dir={x:0,z:1},hit=false,charges=0,double=0,howled=false,rocks=[],rockAt=0,pell=null,told={},shaft=null,open=0,exposedUntil=0,lane=null,time=0,wet=false,mark=null
  pantry.visible=!opened
  // A single pool of tumbling timber and stone, and a pool of dust puffs.
  const bits=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),84),bit=[],dummy=new T.Object3D(),dust=new T.InstancedMesh(new T.PlaneGeometry(2.6,2.6),haze(),46),puffs=[]
  bits.frustumCulled=dust.frustumCulled=false;scene.add(bits,dust)
  dummy.scale.setScalar(0);dummy.updateMatrix();for(let i=0;i<84;i++){bits.setMatrixAt(i,dummy.matrix);bits.setColorAt(i,new T.Color(oak))}for(let i=0;i<46;i++)dust.setMatrixAt(i,dummy.matrix)
  function burst(x,y,z,n,colour,speed=4,size=.35,away){
    for(let i=0;i<n;i++){
      if(bit.length>=84)bit.shift()
      const a=Math.random()*TAU,s=speed*(.35+Math.random()*.8)
      bit.push({x,y:y+Math.random()*1.4,z,vx:sin(a)*s+(away?away.x*speed:0),vy:2+Math.random()*speed,vz:cos(a)*s+(away?away.z*speed:0),r:Math.random()*6,w:(Math.random()-.5)*11,sx:size*(.4+Math.random()),sy:size*(.25+Math.random()*.5),sz:size*(.5+Math.random()*1.4),c:new T.Color(colour).multiplyScalar(.7+Math.random()*.5),born:time})
    }
  }
  function puff(x,y,z,n=5,s=1){for(let i=0;i<n;i++){if(puffs.length>=46)puffs.shift();const a=Math.random()*TAU;puffs.push({x,y,z,vx:sin(a)*1.5*s,vz:cos(a)*1.5*s,vy:.4+Math.random()*.9,s:s*(.4+Math.random()*.7),born:time-Math.random()*.12,life:.9+Math.random()*.7})}}
  function dustfall(n=5){for(let i=0;i<n;i++)puff(g.p.x+(Math.random()-.5)*8,4.4+Math.random()*1.5,g.p.z-2-Math.random()*5,1,.45);g.play('dustfall',g.p)}
  function debris(dt){
    for(let i=0;i<84;i++){
      const b=bit[i];if(!b){dummy.scale.setScalar(0)}
      else{
        b.vy-=14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
        const f=ground(b.x,b.z)+b.sy*.5
        if(b.y<f){b.y=f;b.vy=abs(b.vy)>1.4?-b.vy*.32:0;b.vx*=.62;b.vz*=.62;b.w*=.55}
        b.r+=b.w*dt;const age=time-b.born,k=age>7?max(0,1-(age-7)):1
        dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(b.r,b.r*.7+i,b.r*.3);dummy.scale.set(b.sx*k,b.sy*k,b.sz*k);bits.setColorAt(i,b.c)
      }
      dummy.updateMatrix();bits.setMatrixAt(i,dummy.matrix)
    }
    bits.instanceMatrix.needsUpdate=true;if(bits.instanceColor)bits.instanceColor.needsUpdate=true
    for(let i=0;i<46;i++){
      const b=puffs[i],q=b?(time-b.born)/b.life:1
      if(q>=1||q<0)dummy.scale.setScalar(0)
      else{const k=1-.6*q;dummy.position.set(b.x+b.vx*q*k,b.y+(b.y>3?-3.4*q*q:b.vy*q),b.z+b.vz*q*k);dummy.scale.setScalar(b.s*(q<.25?q*4:1-(q-.25)/.75))}
      dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)
    }
    dust.instanceMatrix.needsUpdate=true
  }

  // --- Space -------------------------------------------------------------
  function free(x,z){
    if(!inside(x,z))return false
    if(sealed&&z>-42.2&&z<-38.6&&abs(x)<4)return false
    if(!pantryOpen&&x>-10.2&&x<-7.6&&z<-20&&z>-24)return false
    for(const [a,b] of pillars)if((a-x)**2+(b-z)**2<1.15)return false
    for(const b of braces)if((b.x-x)**2+(b.z-z)**2<(b.broken?.7:1.0))return false
    for(const b of props)if(!b.broken&&(b.x-x)**2+(b.z-z)**2<.62)return false
    return true
  }
  // Sight and the camera ignore stores and braces, but not walls or roots.
  const solid=(x,z,pad=.3)=>!inside(x,z,pad)||!pantryOpen&&x>-9.2&&x<-8&&z<-20&&z>-24||sealed&&z>-41.2&&z<-40.2&&abs(x)<4
  function clear(a,b,pad=.3){
    const d=gap(a,b),n=Math.ceil(d/.6)
    for(let i=1;i<n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
      if(solid(x,z,pad))return false
      if(z>-33&&z<-5)for(const [u,v] of pillars)if((u-x)**2+(v-z)**2<.55)return false
    }
    return true
  }
  // Breadth-first field on a metre grid, cached for the goal's cell.
  const OX=-22,OZ=-73,W=40,H=92,field=new Int16Array(W*H),queue=new Int16Array(W*H);let goal=-1
  const cell=o=>floor(o.x-OX)+W*floor(o.z-OZ)
  function flood(o){
    const c=cell(o);if(c===goal)return;goal=c;field.fill(-1);field[c]=0;queue[0]=c
    for(let i=0,n=1;i<n;i++){const q=queue[i];for(const d of [1,-1,W,-W]){const k=q+d;if(k<0||k>=W*H||field[k]>=0||!free(OX+k%W+.5,OZ+floor(k/W)+.5))continue;field[k]=field[q]+1;queue[n++]=k}}
  }
  // A straight walk needs shoulder room around every post and pillar.
  function open_(a,b){
    if(!clear(a,b,0))return false
    const d=gap(a,b)||1,ux=(b.x-a.x)/d,uz=(b.z-a.z)/d
    const blocks=(x,z,r)=>{r=min(r,hypot(x-a.x,z-a.z)*.985);const s=(x-a.x)*ux+(z-a.z)*uz;return s>0&&s<d-r*.5&&abs((x-a.x)*uz-(z-a.z)*ux)<r}
    return !pillars.some(([x,z])=>blocks(x,z,1.12))&&!braces.some(q=>blocks(q.x,q.z,q.broken?.85:1.05))&&!props.some(q=>!q.broken&&blocks(q.x,q.z,.82))
  }
  function steer(a,b){
    if(open_(a,b))return null
    flood(b);let k=cell(a),best=null
    if(field[k]<0){let v=1e4;for(const d of [1,-1,W,-W,W+1,W-1,1-W,-1-W])if(field[k+d]>=0&&field[k+d]<v){v=field[k+d];best=k+d}if(best==null)return null;k=best}
    // Follow the route downhill and aim for the farthest cell in plain reach.
    const at=k=>({x:OX+k%W+.5,z:OZ+floor(k/W)+.5});let far=null
    for(let s=0;s<9;s++){
      let v=field[k],to=k;for(const d of [1,-1,W,-W])if(field[k+d]>=0&&field[k+d]<v){v=field[k+d];to=k+d}
      if(to===k)break
      k=to;if(!far||open_(a,at(k)))far=at(k)
    }
    return far||at(k)
  }

  // --- Residents ------------------------------------------------------------
  const wolf=(x,z,o={})=>g.unit({x,z,i:0,enemy:true,kind:0,name:'Briarwolf',level:g.level,factor:.95,force:.62,
    // Asleep until someone comes close, or strikes first.
    script(e){if(!e.active&&e.hp>=e.max&&gap(e,g.p)>6.2)return false},...o})
  function populate(){
    wolf(-3.4,4.6);wolf(3.6,2.6)
    if(route==='drain')wolf(-12,-18)
    wolf(5.9,-29.6,{factor:.85})
    // Howler. It walks the channel, sees ahead of itself and hears splashing.
    const h=wolf(0,-10,{name:'Rootbound Howler',elite:true,kind:0,level:g.level+1,factor:2.1,force:.95})
    Object.assign(h,{leg:1,stop:0,lost:0,script(e,dt){
      const d=gap(e,g.p),seen=clear(e,g.p,.1)
      if(e.active){
        e.lost=seen||d<9?0:e.lost+dt
        if(e.lost>4.5&&e.hp>e.max*.35){e.active=false;e.lost=0;g.remove(e.zone);e.zone=null;g.say('','The howler loses your scent.')}
        return
      }
      const ahead=((g.p.x-e.x)*sin(e.m.rotation.y)+(g.p.z-e.z)*cos(e.m.rotation.y))/(d||1)
      if(seen&&(d<4.6||d<9.5&&ahead>.62||wet&&d<11.5)){e.active=true;g.play('growlBig',e);g.announce('It heard you','The Rootbound Howler gives chase.');return true}
      if(d<15&&seen&&!told.howler){told.howler=1;g.say('','Keep to the ledges. It hears every splash.')}
      if(time<e.stop){e.m.rotation.y+=sin(time*1.3)*dt*.7;return false}
      const to={x:0,z:e.leg>0?-29.5:-9}
      if(gap(e,to)<.5){e.leg*=-1;e.stop=time+1.9;return false}
      return g.chase(e,to,2.05,dt,.3)
    }})
    beast=g.unit({x:-8,z:-49,i:0,enemy:true,boss:true,kind:0,name:'Cairnmaw',level:g.level+1,factor:g.party?19:14.2,force:.72,escape:true})
    beast.script=boss;beast.soak=.8
    if(first){pell=g.unit({x:route==='door'?-12.6:0,z:route==='door'?-60.5:-69.2,i:0,cls:2,race:4,name:'Pell',trade:'none',ally:'Damage',guest:true,held:true})}
  }
  function posture(kind,length){if(beast?.m)beast.m.userData.stance=kind?{kind,start:g.t,length}:null}
  function drop(o){if(o)g.remove(o)}
  // --- Encounter ---------------------------------------------------------------
  const laneMat=new T.MeshBasicMaterial({color:0xff4a22,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide})
  function drawLane(){
    const p=[],quad=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),w=1.75
    quad([-w,0,0],[w,0,0],[w,0,1],[-w,0,1])
    const arrows=[];for(let i=0;i<9;i++){const z=(i+.4)/9,h=.055;for(const s of [-1,1])arrows.push([0,.02,z+h],[0,.02,z+h*.35],[s*1.15,.02,z-h*.35],[0,.02,z+h],[s*1.15,.02,z-h*.35],[s*1.15,.02,z+h*.3])}
    const o=new T.Group(),make=(list,mat)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(list.flat(),3));const e=new T.Mesh(q,mat);o.add(e);return e}
    make(p,laneMat);o.fill=make(p.slice(),laneMat.clone());o.marks=make(arrows,new T.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide}))
    o.fill.material.opacity=.42;o.position.y=.07;scene.add(o);return o
  }
  function reach(e,d){let s=2;for(;s<30;s+=.4){const x=e.x+d.x*s,z=e.z+d.z*s;if(hypot(x-DEN.x,z-DEN.z)>14.4)break;if(braces.some(b=>!b.broken&&hypot(b.x-x,b.z-z)<1.7))break}return s}
  function brace(e){
    phase='brace';since=time;hit=false;charges++
    nap=charges===1?2.15:double>0?1.0:1.55
    lane??=drawLane();lane.visible=true;posture('brace',nap);e.cast={n:'Charge',say:'Get behind a marked post',from:g.t,to:g.t+nap,free:true,fixed:true};g.windup(e,4,nap);g.play('growlBig',e)
    if(charges===1)g.say(pell&&!pell.held?'Pell':'',pell&&!pell.held?'Get a post between you. Let it hit the timber!':'It lowers its shoulder. Put a marked post between you.')
  }
  function smash(b,d){
    b.broken=1;b.whole.visible=false;b.stump.visible=true;b.trunk.visible=true;b.fell=time;b.dir={...d};goal=-1
    burst(b.x,1.3,b.z,20,0xb57a48,5.2,.55,d);burst(b.x,.4,b.z,8,stone,3,.4);puff(b.x,1,b.z,12,1.7)
    for(let i=0;i<5;i++)puff(b.x+(Math.random()-.5)*4,7,b.z+(Math.random()-.5)*4,1,.9)
    shake=max(shake,.85);g.play('beamCrack',b);g.play('rumble',b)
  }
  function shatter(b,d){b.broken=true;b.mesh.visible=false;burst(b.x,.5,b.z,9,0x94603a,4,.4,d);puff(b.x,.5,b.z,4,.8);g.play('beamCrack',{...b,gain:.4});goal=-1}
  function expose(e,b){
    phase='stun';since=time;nap=(lantern?6.6:4.8)-(howled?.5:0);exposedUntil=time+nap
    mark??=(()=>{const o=new T.Group();o.add(g.ring(0x7df0ff,4.6,.9),g.ring(0x7df0ff,4.6,.14,true));scene.add(o);return o})();mark.visible=true
    e.soak=2;posture('stunned',nap);g.flinch(e);g.announce('The shard is exposed','Strike now',1700)
    const left=braces.filter(b=>!b.broken).length
    if(left===2&&!told.few){told.few=1;g.say(pell&&!pell.held?'Pell':'','Two posts left. Make them count.')}
    if(!left)told.none=1
  }
  function boss(e,dt){
    const p=g.p,d=gap(e,p),k=e.hp/e.max
    if(phase==='wait'){
      // An arrow from the doorway wakes it as surely as a footstep.
      if(p.z<-44.5||e.hp<e.max){e.hp=e.max;p.x=clamp(p.x,-6,6);if(p.z>-44.5)p.x=clamp(p.x,-1.5,1.5);intro(e);return false}
      // Seen from the cistern, it crosses the doorway and lies down.
      if(!told.shadow&&p.z<-19&&p.z>-41&&abs(p.x)<8){told.shadow=1;since=time;shake=.3;dustfall(7);g.play('growlBig',{...e,gain:.6})}
      if(told.shadow&&gap(e,{x:0,z:-60})>1){const to=e.x<5&&!told.crossed?{x:6.5,z:-50}:(told.crossed=1,{x:0,z:-60});return g.chase(e,to,to.x?4.2:2.4,dt,.6)}
      return false
    }
    if(phase==='flee'||phase==='gone')return false
    if(!howled&&k<.55){
      howled=true;e.cast=null;phase='howl';since=time;nap=1.7;posture('roar',nap);g.play('roar',e);g.announce('Cairnmaw calls the pack','',1700);shake=.6;dustfall(6);if(lane)lane.visible=false;if(mark)mark.visible=false;e.soak=.8
      for(const x of [-5,5]){const w=wolf(x,-45.4,{factor:.42,force:.45,name:'Briarwolf whelp'});w.active=true}
      return false
    }
    if(phase==='howl'){if(time>since+nap){phase='prowl';next=time+2.6;posture(null)}return false}
    if(phase==='stun'){
      // The bright ring closes as the opening runs out.
      const k=max(.12,1-(time-since)/nap);mark.position.set(e.x,.1,e.z);mark.scale.set(k,1,k)
      if(time>since+nap){mark.visible=false;phase='prowl';e.soak=told.none?1.15:.8;posture(null);next=time+(howled?4:5);double=0}
      return false
    }
    if(phase==='brace'){
      const q=(time-since)/nap
      if(q<.62||double&&q<.45){const a=atan2(p.x-e.x,p.z-e.z);dir={x:sin(a),z:cos(a)}}
      const a=atan2(dir.x,dir.z);e.m.rotation.y=a
      const L=reach(e,dir);lane.position.set(e.x,.07,e.z);lane.rotation.y=a;lane.scale.z=L;lane.fill.scale.set(1,1,clamp(q));lane.marks.material.opacity=q>.62?.65+.35*sin(time*26):.8
      if(Math.random()<dt*9)puff(e.x-dir.x*2,.2,e.z-dir.z*2,1,.8)
      if(q>=1){phase='charge';since=time;posture('charge',1.6);lane.visible=false;g.play('roar',{...e,gain:.6})}
      return false
    }
    if(phase==='charge'){
      let run=24*dt
      while(run>0){
        const s=min(run,.4);run-=s;e.x+=dir.x*s;e.z+=dir.z*s
        const nose={x:e.x+dir.x*1.5,z:e.z+dir.z*1.5}
        for(const b of props)if(!b.broken&&hypot(b.x-nose.x,b.z-nose.z)<2.1)shatter(b,dir)
        if(!hit&&!g.evading()&&hypot(p.x-nose.x,p.z-nose.z)<2.05){
          hit=true;const side=(p.x-e.x)*dir.z-(p.z-e.z)*dir.x>0?1:-1
          for(let i=0;i<9;i++)g.move(p,dir.z*side*.4+dir.x*.12,-dir.x*side*.4+dir.z*.12)
          g.damage(e,e.dmg*2.7);shake=max(shake,.6);if(g.dead())return false
        }
        const post=braces.find(b=>!b.broken&&hypot(b.x-nose.x,b.z-nose.z)<1.5)
        if(post){smash(post,dir);expose(e,post);return false}
        if(hypot(nose.x-DEN.x,nose.z-DEN.z)>14.3){
          shake=max(shake,.5);puff(nose.x,1,nose.z,7,1.2);burst(nose.x,1,nose.z,6,stone,2.4,.4);g.play('rumble',nose)
          if(howled&&k<.34&&double<1){double=1;phase='turn';since=time;nap=.35;return false}
          double=0;phase='skid';since=time;nap=1.25;posture('brace',.1);return false
        }
      }
      puff(e.x-dir.x,.2,e.z-dir.z,1,1);return true
    }
    if(phase==='turn'){if(time>since+nap)brace(e);return false}
    if(phase==='skid'){if(time>since+nap){phase='prowl';posture(null);next=time+(howled?4.6:6)}return false}
    if(e.afraid>g.t)return false
    // Prowling: bites up close, and picks its line when the hero gives it room.
    if(time>next&&d>3){brace(e);return false}
    if(time>next+3){brace(e);return false}
    if(g.chase(e,p,howled?4.5:4,dt,4))return true
    e.m.rotation.y=atan2(p.x-e.x,p.z-e.z)
    if(g.t>=e.next){e.next=g.t+(howled?1.95:2.25);g.attack(e,p,0,()=>g.damage(e,e.dmg))}
    return false
  }
  function rockfall(){
    if(phase==='wait'||phase==='flee'||phase==='gone')return
    const broken=braces.filter(b=>b.broken).length
    if(broken>1&&time>rockAt){
      rockAt=time+(told.none?4.4:8.5)-broken*.3
      for(let i=0;i<(broken>3?3:2);i++){
        const x=g.p.x+(i?(Math.random()-.5)*9:0),z=g.p.z+(i?(Math.random()-.5)*9:0)
        if(hypot(x-DEN.x,z-DEN.z)>14)continue
        const mark=g.ring(0xff6a2a,2.1,.55,true);mark.position.set(x,.09,z);scene.add(mark)
        const mesh=new T.Mesh(new T.IcosahedronGeometry(.85,0),new T.MeshLambertMaterial({color:0x8d8794,flatShading:true}));mesh.position.set(x,11,z);scene.add(mesh)
        rocks.push({x,z,mark,mesh,at:time+1.5+i*.2})
      }
      dustfall(4)
    }
    for(let i=rocks.length-1;i>=0;i--){
      const r=rocks[i],q=1-(r.at-time)/1.5;r.mesh.position.y=.6+10.4*(1-clamp(q)**2.6);r.mesh.rotation.x=q*3;r.mark.material.opacity=.3+.4*q
      if(time>=r.at){
        drop(r.mark);drop(r.mesh);rocks.splice(i,1);burst(r.x,.3,r.z,7,stone,3.2,.42);puff(r.x,.3,r.z,5,1);shake=max(shake,.25);g.play('rumble',{...r,gain:.4})
        if(hypot(g.p.x-r.x,g.p.z-r.z)<2.1){g.damage(beast,beast.dmg*1.5);if(g.dead())return}
      }
    }
  }

  // --- Scenes ---------------------------------------------------------------
  // Keep the lens out of the posts, wherever a scene begins.
  function film(x,y,z,...look){
    for(const b of braces){const d=hypot(x-b.x,z-b.z)||.01;if(!b.broken&&d<1.7){x=b.x+(x-b.x)/d*1.7;z=b.z+(z-b.z)/d*1.7}}
    g.camera(x,y,z,...look)
  }
  const cam=(from,to,q)=>from.map((v,i)=>mix(v,to[i],q))
  function intro(e){
    phase='intro';sealed=true;goal=-1;rear.visible=true;g.select(null);e.x=0;e.z=-60;e.active=true
    // Allies and pets come through with the hero.
    for(const f of g.friends())if(!f.guest){f.x=g.p.x+(f.pet?1.5:-1.5);f.z=g.p.z+1}
    // A hero who slipped past the pack arrives with less experience. Meet them there.
    if(g.p.level<=g.level){e.max=e.hp=Math.round(e.max*.68);e.dmg*=.8}
    const long=first||!g.p.wins.Dungeon,len=long?5.6:2.6,p=g.p;g.play('rumble',{x:0,z:-41})
    if(p.z>-45){p.z=-45}
    cine={start:time,len,letter:true,update(q,s){
      rear.scale.y=ease(s/.7)
      // Reduced motion holds one framing and cuts.
      const h=g.reduced?1:long?ease((s-.3)/2.3):ease(s/1.2),out=g.reduced?0:ease((s-len+1)/1)
      const at=cam([p.x+1.9,2.1,p.z+4.6],[2.5,1.6,-50.4],h),see=cam([0,1.4,-58],[-.4,2.9,-60],h)
      const back=[p.x,3.5,p.z+6.6],look=[p.x,1.7,p.z-1.9]
      film(...cam(at,back,out),...cam(see,look,out))
      e.m&&(e.m.rotation.y=atan2(p.x-e.x,p.z-e.z))
      if(!this.roar&&s>(long?1.9:.6)){this.roar=1;posture('roar',2.2);g.play('roar',e);shake=1;dustfall(12);for(let i=0;i<7;i++)puff((Math.random()-.5)*14,6.6,-58+(Math.random()-.5)*12,1,.8);g.announce('Cairnmaw',long?'The Hunger under the Roots':'It has found another way in',2700)}
    },end(){rear.scale.y=1;posture(null);phase='prowl';next=time+3.4;e.bigAt=Infinity;g.select(e)
      if(pell&&route==='door'){pell.held=false;pell.ally='Damage';pell.x=p.x+3;pell.z=p.z-1.5;g.say('Pell','You came! The shard is in its jaw. I still have three good stones.')}
      else if(lantern)g.say('','Odile’s lantern flares. The shard will stay exposed for longer.')
    }}
  }
  // Beaten, but not finished. It tears its way back to the surface.
  function flee(e){
    phase='flee';e.hp=1;e.locked=true;e.soak=0;g.select(null);if(lane)lane.visible=false;if(mark)mark.visible=false
    for(const r of rocks){drop(r.mark);drop(r.mesh)}rocks=[]
    g.sweep();const p=g.p,from={x:e.x,z:e.z};let last=false
    cine={start:time,len:6.2,letter:true,update(q,s,dt){
      const run=ease((s-2.1)/.95),x=mix(from.x,0,ease((s-1)/1.1)),z=mix(from.z,-60,ease((s-1)/1.1))
      e.x=mix(x,0,run);e.z=mix(z,-77,run)
      if(e.m){e.m.rotation.y=s<1?atan2(p.x-e.x,p.z-e.z):run>0?PI:atan2(0-from.x,-60-from.z);e.m.visible=e.z>-75}
      if(!this.a){this.a=1;posture('stunned',1);g.play('shardBreak',e);g.burst(e,9);shake=.5;g.announce('The shard tears free','',2200)}
      if(!this.b&&s>1){this.b=1;posture('charge',2.4);g.play('roar',e)}
      if(!this.c&&e.z<-70){this.c=1;planks.visible=false;day.material.color.setHex(0xffffff);burst(0,1.5,-72,34,0x94603a,6,.75,{x:0,z:.7});burst(0,2,-72,12,stone,4,.6);for(let i=0;i<14;i++)puff((Math.random()-.5)*6,1+Math.random()*3,-71,1,1.6);shake=1.2;g.play('beamCrack',breach);g.play('rumble',breach);light()}
      open=ease((s-2.9)/1.2)
      const a=[mix(from.x,0,.5)+6,3.2,mix(from.z,-60,.4)+9],b=[2.6,2.5,-57]
      const h=g.reduced?1:ease((s-1.6)/2.2);film(...cam(a,b,h),...cam([e.x,1.7,max(e.z,-72)],[0,2.7,-73],g.reduced?1:ease((s-2.6)/1)))
    },end(){phase='gone';g.retire(e);if(pell)pell.held=false;won()}}
  }
  function light(){
    if(shaft)return
    // Daylight falls through the breach across the floor of the den.
    const p=[],c=[],q=(a,b,d,e,k)=>{for(const [v,f] of [[a,k],[b,k],[d,0],[a,k],[d,0],[e,0]]){p.push(...v);c.push(f,f*.9,f*.66)}}
    for(let i=0;i<5;i++){const u=-2.4+i*1.2;q([u-.5,5.4-.5*abs(i-2),-73.6],[u+.6,5.4-.5*abs(i-2),-73.6],[u*1.5+.9,0,-58-i%2*2.4],[u*1.5-.7,0,-58-i%2*2.4],.34)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
    shaft=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));scene.add(shaft)
    const pool=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}))
    pool.rotation.x=-PI/2;pool.position.set(0,.05,-61);pool.scale.set(4.4,6.4,1);scene.add(pool);shaft.pool=pool
  }
  function won(){g.win()}
  // The hero stands in the light while the shard finds its setting.
  function reward(){
    const p=g.p;bit.length=0;p.x=0;p.z=-61;p.angle=0;goal=-1;light();open=1
    for(const f of g.friends()){f.x=f.guest?-2.7:f.pet?2.3:3+Math.random();f.z=-63.2}
    if(pell){pell.x=-3.4;pell.z=-58.7;if(pell.m)pell.m.rotation.y=atan2(3.4,-2.3)}
    cine={start:time,len:Infinity,reward:true,update(q,s){
      // Rest on the back of the cloak, where the reward is worn.
      const a=g.reduced?PI:PI*(.14+.86*ease(s/3.4))+.32*sin(max(0,s-3.4)*.42),r=innerWidth<innerHeight?7.4:4.7
      g.face(0);film(sin(a)*r,2.35,p.z+cos(a)*r,innerWidth<innerHeight?0:-1.15*cos(a),1.25,p.z+1.15*sin(a)*(innerWidth<innerHeight?0:1))
    },end(){}}
  }
  function step(dt){
    time=g.t;wet=g.moving()&&ground(g.p.x,g.p.z)<-.2
    if(first&&!told.start){told.start=1;g.say('',route==='drain'?'The drain opens into a pantry. Someone has been hiding here.':'The hatch slams above you. Something large shifts below.');shake=.35;dustfall(5)}
    if(!told.throat&&g.p.z<-33.5){told.throat=1;shake=.55;dustfall(12);g.play('rumble',{x:0,z:-45})}
    if(wet&&Math.random()<dt*5)g.play('splash',g.p)
    if(pell&&!pell.held&&phase==='gone')pell.ally='Damage'
    rockfall()
  }
  function scene_(dt){
    time=g.t
    if(!cine)return false
    const c=cine,s=time-c.start
    c.update(s/c.len,s,dt)
    if(s>=c.len){cine=null;c.end()}
    return true
  }
  function tick(t,camera){
    const dt=clamp(t-(tick.last??t),0,.12);tick.last=t;time=t
    debris(dt)
    // A post beside the lens would cover half the picture.
    if(camera)for(const b of braces)if(!b.broken)b.whole.visible=hypot(b.x-camera.position.x,b.z-camera.position.z)>(b.whole.visible?1.7:2)
    for(const b of braces)if(b.broken&&b.trunk.visible){
      const q=clamp((time-b.fell)/.85),a=(q*q)*1.44+(q>=1?.03*Math.exp(-(time-b.fell-.85)*6)*sin((time-b.fell)*30):0)
      b.trunk.rotation.set(b.dir.z*a,0,-b.dir.x*a);b.trunk.position.y=1.1-.62*q
      if(q>=1&&!b.landed){b.landed=1;shake=max(shake,.4);for(let i=1;i<5;i++)puff(b.x+b.dir.x*i*1.2,.3,b.z+b.dir.z*i*1.2,2,1)}
      if(time-b.fell>9){const k=clamp((time-b.fell-9)/1.4);b.trunk.position.y=.48-1.5*k;if(k>=1)b.trunk.visible=false}
    }
    for(let i=0;i<34;i++){
      const a=i*2.4,z=-7.4-((i*7.31+time*.22)%24.6),x=sin(a*3.1)*3.5+.2*sin(time*.8+i),w=.2+.5*abs(sin(time*.9+i*1.7))
      dummy.position.set(x,-.115,z);dummy.rotation.set(-PI/2,0,.3*sin(i));dummy.scale.set(w,.045,1);dummy.updateMatrix();glints.setMatrixAt(i,dummy.matrix)
    }
    look?.tick(time,g.p,camera,g.detail)
    glints.instanceMatrix.needsUpdate=true;water.material.opacity=.44+.05*sin(time*1.4)
    if(pantryOpen&&pantry.visible){pantry.scale.y=max(.001,pantry.scale.y-dt*1.6);if(pantry.scale.y<.01)pantry.visible=false}
    // Each room keeps its own temperature on the people who walk through it.
    const z=g.p.z,store=ease((z+4)/6),den=ease((-34-z)/8)
    key.color.setRGB(mix(mix(.62,1,store),1,den),mix(mix(.86,.8,store),.78,den),mix(mix(.92,.58,store),.62,den))
    key.intensity=1.6+.8*open;hemi.intensity=1.6+.5*open;rim.intensity=.6+.6*den
    if(shaft){shaft.material.opacity=.36*open;shaft.pool.material.opacity=.2*open}
    if(shake>0){shake=max(0,shake-dt*1.7);if(!g.reduced&&camera){const k=shake*shake*.16;camera.position.x+=sin(time*71)*k;camera.position.y+=sin(time*83)*k}}
  }
  const uses=[
    {x:-6.3,z:-31.2,prompt:'Eat the honeyed pears',ok:()=>!told.jam,act(){told.jam=1;art.jam.visible=false;g.play('chest',g.p);g.heal();g.say('','Honeyed pears, sealed in summer. Your health is restored.')}},
    {x:-17.2,z:-24.8,prompt:'Open Odile’s chest',ok:()=>!told.hoard,act(){told.hoard=1;art.hoard.scale.y=.72;g.hoard()}},
    {x:-9.6,z:-22,prompt:'Cut the roots away',ok:()=>!pantryOpen&&g.p.x<-8.6,act(){pantryOpen=true;goal=-1;g.play('doorCreak',g.p);burst(-8.5,1.2,-22,12,root,2.6,.3);g.opened()}},
    {x:-7.2,z:-22,prompt:'Look through the roots',ok:()=>!pantryOpen&&g.p.x>-8.6,act(){g.say('','A lantern burns in there, and a chest. These roots only cut from the far side.')}},
    {x:0,z:15.4,prompt:'Climb out',ok:()=>phase==='wait',act(){g.leave()}},
    {x:-19.6,z:-22,prompt:'Leave by the drain',ok:()=>phase==='wait'&&(route==='drain'),act(){g.leave()}}
  ]
  return {
    route,first,free,ground,steer,clear,step,tick,reward,populate,flee,map,
    scene:scene_,get cine(){return cine},get phase(){return phase},get beast(){return beast},get pantryOpen(){return pantryOpen},get sealed(){return sealed},braces,
    skip(){if(cine&&isFinite(cine.len)&&time-cine.start>.5){const c=cine;c.update(1,c.len,.02);cine=null;c.end()}},
    use:()=>cine?null:uses.find(u=>u.ok()&&gap(u,g.p)<2.6)||null,
    exposed:()=>phase==='stun',
    // Keep the lens on the hero's side of every wall.
    pull(from,x,z){
      const d=hypot(x-from.x,z-from.z);if(d<.01)return 1
      for(let s=.4;s<d;s+=.2)if(solid(from.x+(x-from.x)*s/d,from.z+(z-from.z)*s/d,-.15))return max(.24,(s-.35)/d)
      return 1
    },
    warning(){
      if(phase==='brace')return 'Charge · Get behind a marked post'
      if(phase==='stun')return 'Shard exposed · Strike'
      if(rocks.some(r=>gap(r,g.p)<2.6))return 'Falling stone · Move'
      return ''
    },
    objective(){
      const left=braces.filter(b=>!b.broken).length
      if(phase==='gone')return 'The way out is open'
      if(phase!=='wait')return left?'Lure it into a post · '+left+' left':'The posts are gone. Dodge and strike'
      if(g.p.x<-8.6)return pantryOpen?'Go through to the cistern':'Search, then cut the roots'
      return g.p.z>-5?'Follow the mail north':g.p.z>-33?'Slip past the howler, or fight it':'Something is breathing ahead'
    },
    target(){return phase==='wait'?(g.p.x<-8.6&&!pantryOpen?{x:-9.6,z:-22}:g.p.z>-5?{x:0,z:-4}:{x:0,z:-46}):beast?.m?beast:null}
  }
}

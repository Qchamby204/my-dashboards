// Seven dungeons to walk through, one below each region past Sunvale. A plan
// lists rooms on a metre grid. Walls, light and collision are drawn from it.
// Each has its own way to open the keeper's door, its own hazard and a hidden
// room. main.js lends it the tools of the game through `g`, as it does for the
// Root Cellar.
import * as T from './three.js'
import {Mason,shapes,STONE,WOOD,MOSS,PLAIN} from './mason.js'
import {clearView} from './world.js'
import {dressDelve} from './crypts.js'
const {PI,sin,cos,abs,max,min,hypot,atan2,floor,ceil,round}=Math,TAU=PI*2,ROOF=128
const {cube,rock,gem,tube,cone}=shapes
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,f)=>a+(b-a)*f,gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const gold=0xffc14d,iron=0x4a5068,cream=0xf6e8cb
// Rooms and passages are [x0,x1,z0,z1]. The hero enters at the south, z 9.
// hall is the keeper's round chamber. gate is the passage it seals.
// keys are the things that open the gate. packs are [x,z,how many].
// What each region's mechanisms and hazards sound like.
export const works=['','kilnLight','chainWheel','lensTurn','bell','thornCut','quench','dawnFlare'],traps=['','burst','iceCreak','starfall','sandPour','swingHeavy','steam','lightBeam']
export const plans=[null,
 {rooms:[[-6,6,0,12],[-2,2,-6,0],[-14,14,-20,-6],[-18,-14,-15,-11],[-30,-18,-20,-6],[14,18,-15,-11],[18,30,-20,-6],[-3,3,-32,-20]],
  hall:[0,-48],gate:[-3,3,-29,-28],hidden:{rooms:[[22,25,-26,-20],[18,30,-36,-26]],wall:[22,25,-22,-21],chest:[24,-33]},
  keys:[[-9,-17.5],[-27,-13],[27,-13]],packs:[[0,-13,2],[-24,-13,2],[24,-13,1]],elite:[0,-24],hazards:[[-14,-3,-14,-12],[3,14,-14,-12],[-18,-14,-15,-11],[14,18,-15,-11]],
  tone:{alt:0x5fe0c0,floor:0x9a8a80,wall:0xa8553c,trim:0xd98a4a,glow:0xff8a2e,lamp:0xffa648,dark:0x3a2026,fog:0x2a1520,ambient:[.34,.24,.24],hot:0xff6a1c},
  goal:'Light the kilns',key:'Open the damper',done:'The kiln roars awake.',hint:'Three kilns are cold. The keeper’s door runs on their heat.',secret:'Warm air slips between these bricks.',danger:'Kiln fire · Wait, then cross'},
 {rooms:[[-6,6,0,12],[-2,2,-3,0],[-10,10,-30,-3],[-14,-10,-22,-18],[-24,-14,-27,-14],[10,14,-10,-6],[14,24,-14,-3],[-3,3,-41,-30]],
  hall:[0,-57],gate:[-3,3,-38,-37],hidden:{rooms:[[10,14,-26,-23],[14,24,-30,-19]],wall:[11,12,-26,-23],chest:[21,-25]},
  keys:[[-21,-24],[21,-6]],packs:[[-4,-9,1],[4,-19,2],[-19,-20,2],[19,-8,1]],elite:[0,-26],hazards:[[-8,-3,-15,-11],[2,8,-15,-11],[-3,3,-24,-20]],
  tone:{alt:0xffc07a,floor:0xb9c4cc,wall:0x6f93b5,trim:0xe8f8ff,glow:0x72e0ff,lamp:0x8fe6ff,dark:0x1c2b45,fog:0x18263c,ambient:[.32,.4,.52],hot:0xbdf3ff},
  goal:'Free the chain wheels',key:'Turn the chain wheel',done:'Chains drag ice from the door.',hint:'Two chain wheels hold the vault shut. Cold has seized them both.',secret:'There is a hollow behind this ice.',danger:'Falling ice · Keep out of its shadow'},
 {rooms:[[-6,6,0,12],[-2,2,-3,0],[-7,7,-25,-3],[-10,10,-22,-6],[-20,-10,-17,-11],[10,20,-17,-11],[-3,3,-37,-25]],
  hall:[0,-53],gate:[-3,3,-34,-33],hidden:{rooms:[[15,18,-11,-6],[12,24,-6,5]],wall:[15,18,-9,-8],chest:[18,1]},
  keys:[[-17.5,-14,PI/2],[17.5,-14,-PI/2],[0,-22.5,0]],packs:[[-5,-9,1],[5,-18,2],[-14,-14,1],[14,-14,1]],elite:[0,-29],hazards:[[-9,-5,-20,-8],[5,9,-20,-8]],turn:true,
  tone:{alt:0xffc36a,floor:0x6f7fae,wall:0x8a7fb0,trim:0xffcf70,glow:0xb06aff,lamp:0x7fc8ff,dark:0x1f1640,fog:0x1c1238,ambient:[.34,.3,.5],hot:0xd48cff},
  goal:'Aim the lenses at the prism',key:'Turn the lens',done:'The light strikes home.',hint:'Turn each lens until its light finds the great prism.',secret:'Starlight shows through a seam in this wall.',danger:'Falling starlight · Keep moving'},
 {rooms:[[-6,6,0,12],[-2,2,-8,0],[-12,12,-22,-8],[-20,-12,-17,-13],[-32,-20,-30,-9],[-28,-24,-40,-30],[-34,-10,-51,-40],[-10,-2,-48,-43]],
  hall:[14,-45.5],gate:[-6,-5,-48,-43],hidden:{rooms:[[12,16,-17,-14],[16,27,-22,-9]],wall:[13,14,-17,-14],chest:[24,-15.5]},
  keys:[[-22,-45.5,1],[-29.5,-12,2],[9,-19.5,3]],packs:[[0,-15,2],[-26,-20,2],[-18,-46,2]],elite:[-26,-35],hazards:[[-28,-24,-39,-31],[-20,-13,-17,-13]],order:true,
  tone:{alt:0x3fd0c8,floor:0xcdb796,wall:0xc4925a,trim:0xffc84a,glow:0xffc63d,lamp:0xffcf6b,dark:0x4a2c22,fog:0x38241c,ambient:[.42,.34,.25],hot:0xffb02e},
  goal:'Ring the bells in order',key:'Ring the bell',done:'The note hangs in the well.',hint:'Three bells, and candles under each. The well likes to be counted down to.',secret:'Gold dust has gathered below this wall.',danger:'Pouring sand · Wait for it to stop'},
 {rooms:[[-6,6,0,12],[-2,2,-3,0],[-17,17,-12,-3],[-16,-12,-25,-12],[12,16,-25,-12],[-20,-7,-37,-25],[7,20,-37,-25],[-7,7,-33,-29],[-3,3,-44,-33]],
  hall:[0,-60],gate:[-3,3,-42,-41],hidden:{rooms:[[-24,-20,-33,-29],[-35,-24,-37,-25]],wall:[-22,-21,-33,-29],chest:[-32,-31]},
  keys:[[-14,-4.6],[17.5,-34.5],[-17.5,-27]],packs:[[0,-8,2],[14,-19,1],[-13,-31,2],[13,-31,2]],elite:[0,-31],hazards:[[-16,-12,-21,-16],[12,16,-23,-18],[-6,-2,-33,-29]],waken:true,
  tone:{alt:0xff8ac8,floor:0x8a8a6a,wall:0x4f7a4c,trim:0x8a6238,glow:0x9dfb4e,lamp:0xc3ff72,dark:0x1b2c1f,fog:0x14261a,ambient:[.28,.38,.27],hot:0xff5fae},
  goal:'Cut out the thorn hearts',key:'Cut the thorn heart',done:'The briars let go of the door.',hint:'The court grew shut. Three thorn hearts feed the briars.',secret:'These briars are hollow.',danger:'Lashing briars · Wait, then cross'},
 {rooms:[[-6,6,0,12],[-2,2,-3,0],[-12,12,-15,-3],[-16,-12,-10,-6],[-28,-16,-15,-2],[-3,3,-25,-15],[-14,14,-39,-25],[-3,3,-49,-39]],
  hall:[0,-65],gate:[-3,3,-47,-46],hidden:{rooms:[[14,18,-34,-30],[18,29,-39,-26]],wall:[15,16,-34,-30],chest:[26,-32]},
  keys:[[-25,-12],[11.5,-27]],packs:[[4,-9,1],[-22,-8,2],[-8,-32,2],[8,-34,2]],elite:[0,-29],hazards:[[-10,-4,-37,-34],[4,10,-32,-29]],lava:[[-3,3,-24,-16],[-3,3,-45,-40]],
  tone:{alt:0x5fb8ff,floor:0x77707e,wall:0x584d60,trim:0xc8693a,glow:0xff6a1e,lamp:0xff8c3a,dark:0x241a26,fog:0x261318,ambient:[.34,.25,.27],hot:0xff4a12},
  goal:'Turn the quench valves',key:'Turn the quench valve',done:'Water screams across the slag. The crossing is cool.',hint:'Slag covers the crossings. Each quench valve cools the one ahead.',secret:'The rivets on this plate are loose.',danger:'Steam vent · Wait for it to pass'},
 {rooms:[[-6,6,0,12],[-2,2,-2,0],[-9,9,-34,-2],[-18,-9,-13,-6],[9,18,-13,-6],[-18,-9,-29,-22],[9,18,-29,-22],[-4,4,-43,-34]],
  hall:[0,-59],gate:[-4,4,-40,-39],hidden:{rooms:[[-21,-18,-27,-24],[-32,-21,-31,-20]],wall:[-20,-19,-27,-24],chest:[-29,-25.5]},
  keys:[[-15.5,-9.5],[15.5,-9.5],[-15.5,-25.5],[15.5,-25.5]],packs:[[0,-8,2],[-13,-10,1],[13,-26,2],[-4,-22,2]],elite:[0,-31],hazards:[[-8,-3,-19,-15],[3,8,-19,-15]],timed:26,
  tone:{alt:0x7fd8ff,floor:0xe0d4bd,wall:0xcbbfae,trim:0xffc93f,glow:0xfff0a0,lamp:0xffe49a,dark:0x35406a,fog:0x2a3558,ambient:[.42,.42,.48],hot:0xffe06a},
  goal:'Light all four dawn braziers',key:'Light the brazier',done:'Dawn takes hold.',hint:'A lit brazier fades within half a minute. All four must burn together.',secret:'Morning light leaks from under this wall.',danger:'Burning light · Step out of the beam'}]
const within=([a,b,c,d],x,z)=>x>=a&&x<=b&&z>=c&&z<=d
export const HALL=15.6
// The shell: which ground exists, before gates and props are considered.
export function shell(plan){
 const all=[...plan.rooms,...plan.hidden.rooms],[hx,hz]=plan.hall
 return (x,z)=>(x-hx)**2+(z-hz)**2<16.6**2||all.some(r=>within(r,x,z))
}

function build(scene,i,plan){
 const {tone}=plan,[hx,hz]=plan.hall,floored=shell(plan),all=[...plan.rooms,...plan.hidden.rooms],blocks=[],lights=[],placed=[]
 let seed=6151*i+77
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+(b-a)*rnd()
 const big=all.filter(([a,b,c,d])=>b-a>5&&d-c>5),lamps=[]
 // Every other lamp burns in a second colour, so rooms are not one hue.
 const hue=(x,z)=>(floor(x*.31+40)+floor(z*.23+40))%2?tone.lamp:tone.alt
 for(const [a,b,c,d] of big)for(const [x,z] of [[a+.9,c+.9],[b-.9,d-.9],...((b-a)*(d-c)>200?[[a+.9,d-.9],[b-.9,c+.9]]:[])])lamps.push([x,2.9,z,hue(x,z),1.5,12])
for(let k=0;k<6;k++){const a=(k+.5)*TAU/6;lamps.push([hx+sin(a)*14.4,3,hz+cos(a)*14.4,k%2?tone.glow:tone.lamp,1.35,13])}
 for(const [x,z] of plan.keys)lamps.push([x,2,z,tone.glow,.9,7])
 const ambient=(x,y,z)=>tone.ambient
 const m=new Mason(lamps,ambient),material=clearView(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 const add=origin=>{const o=m.mesh(material,origin);if(!origin)o.userData.fixed=true;scene.add(o);return o}
 const solid=(x,z,r)=>{blocks.push({x,z,r})}
 const wood=i===5?WOOD:STONE

 // Floor, one tile to a metre, lit at its corners.
 const tiles=new Set()
 const cells=(f)=>{for(const [a,b,c,d] of all)for(let x=a;x<b;x++)for(let z=c;z<d;z++){const id=x+','+z;if(!tiles.has(id)){tiles.add(id);f(x,z)}}
  for(let x=floor(hx-18);x<hx+18;x++)for(let z=floor(hz-18);z<hz+18;z++){const id=x+','+z;if(!tiles.has(id)&&hypot(x+.5-hx,z+.5-hz)<17.6){tiles.add(id);f(x,z)}}}
 cells((x,z)=>{
  const c=new T.Color(tone.floor).multiplyScalar(range(.84,1.12)),r=hypot(x+.5-hx,z+.5-hz)
  if(r<17&&(abs(r-13)<.7||abs(r-6)<.6))c.lerp(new T.Color(tone.trim),.55)
  if(i===5&&rnd()<.3)c.lerp(new T.Color(0x9bbf57),.4)
  if(i===7&&(x+z&1))c.multiplyScalar(.86)
  m.face([x+.02,0,z+.98],[x+.98,0,z+.98],[x+.98,0,z+.02],[x+.02,0,z+.02],c,STONE)
 })
 const grout=new T.Color(tone.floor).lerp(new T.Color(tone.dark),.6);m.turn(hx,-.06,hz,[[0,.01],[0,17.6,grout]],30);for(const [a,b,c,d] of all)m.box((a+b)/2,-.1,(c+d)/2,b-a,.1,d-c,grout)

 // Every tile edge with nothing beyond it gets a wall, in the region's own manner.
 const H=i===7?6.4:i===1?5:5.4
 function panel(x,z,a,w){
  const c=cos(a),s=sin(a),at=(u,h,n=0)=>[x+u*c+n*s,h,z-u*s+n*c],k=()=>range(.86,1.08)
  if(i===5){
   // Woven trunks with leaves along the head.
   for(let j=0;j<2;j++){const u=(j-.5)*w*.5;m.limb([at(u,0,-.3),at(u+range(-.25,.25),1.9,-.4),at(u+range(-.4,.4),3.7,-.2),at(u+range(-.4,.4),5.2,-.5)],range(.28,.42),j%2?0x5e4630:0x71543a,WOOD,.7,5)}
   m.box(...at(0,2.2,-.75),w+.1,4.6,.3,tone.wall,a,0,0,MOSS,0,k()*.8)
   for(let j=0;j<2;j++)m.part(rock,...at(range(-.5,.5)*w,range(4.4,5.6),-.4),range(.7,1.1),range(.5,.8),.7,rnd()<.2?0xd8669a:0x5f9a48,rnd()*6,0,0,MOSS,0,k())
   return
  }
  const rows=i===2?2:i===7?3:i===6?3:5,h=H/rows
  for(let j=0;j<rows;j++){const part=i===2?range(.9,1.25):1;m.box(...at(range(-.03,.03),h*(j+.5),-.45+(i===2?range(-.2,.15):0)),w-.03,h-.04,.9*part,j===rows-1&&i!==2?new T.Color(tone.wall).lerp(new T.Color(tone.trim),.18):tone.wall,a,i===2?range(-.05,.05):0,0,STONE,0,k())}
  m.box(...at(0,.22,-.1),w,.44,.5,tone.dark,a);m.box(...at(0,H+.1,-.4),w,.28,1.15,i===2?0xf4fcff:tone.trim,a,0,0,i===6||i===4||i===7?PLAIN:STONE)
  if(i===2&&rnd()<.6)m.part(cone,...at(range(-.3,.3),H-.6,.15),.16,range(.6,1.3),.16,0xdff8ff,0,PI,0,PLAIN,1.05)
  if(i===3&&rnd()<.3)m.part(gem,...at(0,range(2.4,3.8),.05),.14,.3,.1,tone.glow,a,0,0,PLAIN,1.4)
  if(i===6)for(const e of [-.35,.35])m.box(...at(e*w,H*.62,.04),.13,.13,.1,0xd58a55,a,0,0,PLAIN)
  if(i===1&&rnd()<.2)m.box(...at(0,2.2,.02),w*.7,.5,.12,0x4fa58c,a,0,0,PLAIN)
 }
 const edge=(x,z)=>tiles.has(x+','+z)
 // Runs of straight wall become panels about two metres wide.
 for(const [dx,dz,a] of [[0,-1,0],[0,1,PI],[-1,0,PI/2],[1,0,-PI/2]]){
  const runs=new Map()
  for(const id of tiles){
   const [x,z]=id.split(',').map(Number);if(edge(x+dx,z+dz)||hypot(x+.5-hx,z+.5-hz)<17.7&&!all.some(r=>within(r,x+.5,z+.5)))continue
   if(hypot(x+dx+.5-hx,z+dz+.5-hz)<17.6)continue
   const line=dx?x+dx*.5+.5:z+dz*.5+.5,k=line+'';(runs.get(k)||runs.set(k,[]).get(k)).push(dx?z:x)
  }
  for(const [k,list] of runs){
   list.sort((p,q)=>p-q);let from=0
   for(let j=1;j<=list.length;j++)if(j===list.length||list[j]!==list[j-1]+1){
    const lo=list[from],len=list[j-1]+1-lo,n=max(1,round(len/1.9)),w=len/n
    for(let q=0;q<n;q++){const u=lo+w*(q+.5);dx?panel(+k,u,a,w):panel(u,+k,a,w)}
    from=j
   }
  }
 }
 // The keeper's hall is round, with an opening where the passage meets it.
 const N=40;for(let k=0;k<N;k++){
  const a=(k+.5)*TAU/N,x=hx+sin(a)*17.5,z=hz+cos(a)*17.5
  if(plan.rooms.some(([p,q,r,s])=>x>p-.8&&x<q+.8&&z>r-.8&&z<s+.8))continue
  panel(x,z,a+PI,TAU*17.6/N+.08)
 }
 // An arch over the keeper's door.
 {const [a,b,c,d]=plan.gate,wide=b-a>d-c,x=(a+b)/2,z=(c+d)/2,w=wide?b-a:d-c,t=wide?0:PI/2,at=(u,h)=>[x+u*cos(t),h,z-u*sin(t)]
  for(const s of [-1,1])for(let j=0;j<4;j++)m.box(...at(s*(w/2-.1),.55+j*1.1),.8,1.05,1.5,j%2?tone.trim:tone.wall,t)
  for(let j=-4;j<=4;j++){const q=j*PI/9;m.box(...at(sin(q)*w*.5,4.3+cos(q)*w*.24),w*.2,.8,1.5,j?j%2?tone.wall:tone.trim:gold,t,-q*.8,0,j?STONE:PLAIN)}
  m.part(gem,...at(0,4.35+w*.24),.4,.62,1.7,tone.glow,t,0,0,PLAIN,1.5)}

 // --- Furniture -------------------------------------------------------------
 function lamp(x,z,y=2.9){
  const own=hypot(x-hx,z-hz)<16.4?tone.lamp:hue(x,z)
  if(i===5){m.limb([[x,0,z],[x+.1,1.3,z],[x,2.5,z]],.12,0x71543a,WOOD,.6);m.part(rock,x,y-.1,z,.3,.36,.3,own,0,0,0,PLAIN,1.6)}
  else if(i===2||i===3){m.turn(x,0,z,[[0,.5],[.3,.42,tone.wall],[.4,.2,tone.trim],[1.6,.16,tone.wall],[1.7,.34,tone.trim],[1.8,.1,tone.dark]],7);m.part(gem,x,y-.3,z,.3,.75,.3,own,.4,0,0,PLAIN,1.6)}
  else{m.turn(x,0,z,[[0,.45],[.2,.4,tone.dark],[.3,.14,iron,PLAIN],[2,.12,iron,PLAIN],[2.1,.45,tone.trim,PLAIN],[2.4,.5,tone.trim,PLAIN],[2.42,0,tone.dark]],8);for(let j=0;j<4;j++)m.part(gem,x+sin(j*2)*.16,2.6+j*.12,z+cos(j*2)*.16,.17,.42-.06*j,.17,j%2?0xfff0a8:own,j,0,0,PLAIN,1.7)}
  placed.push(['lamp',x,z,own]);lights.push([x,y-.2,z,own]);solid(x,z,.55)
 }
 for(const [a,b,c,d] of big)for(const [x,z] of [[a+.9,c+.9],[b-.9,d-.9],...((b-a)*(d-c)>200?[[a+.9,d-.9],[b-.9,c+.9]]:[])])if(floored(x,z))lamp(x,z)
 for(let k=0;k<6;k++){const a=(k+.5)*TAU/6,x=hx+sin(a)*15.9,z=hz+cos(a)*15.9;lamp(x,z)}
 const near=(x,z,r)=>plan.keys.some(q=>hypot(q[0]-x,q[1]-z)<r)||plan.hazards.some(q=>within([q[0]-.8,q[1]+.8,q[2]-.8,q[3]+.8],x,z))||hypot(plan.hidden.chest[0]-x,plan.hidden.chest[1]-z)<3||plan.packs.some(q=>hypot(q[0]-x,q[1]-z)<1.6)
 // Passage mouths stay clear for a hero, three allies and a camera.
 const seams=[];for(const p of all)for(const q of all){
  const a=max(p[0],q[0]),b=min(p[1],q[1]),c=max(p[2],q[2]),d=min(p[3],q[3])
  if(p!==q&&(a===b&&d>c||c===d&&b>a))seams.push([a-2.6,b+2.6,c-2.6,d+2.6])
 }
 const mouth=(x,z)=>seams.some(q=>within(q,x,z))
 function column(x,z){
  placed.push(['column',x,z])
  if(i===5){m.limb([[x,0,z],[x+.2,2.4,z],[x-.2,4.4,z+.2],[x,6.6,z]],.85,0x5e4630,WOOD,.75,8);for(let j=0;j<5;j++){const a=j*TAU/5;m.limb([[x,1.2,z],[x+sin(a)*.9,.4,z+cos(a)*.9],[x+sin(a)*1.5,.02,z+cos(a)*1.5]],.26,0x71543a,WOOD)}for(let j=0;j<4;j++)m.part(rock,x+sin(j*2)*1.4,6.4+.3*j,z+cos(j*2)*1.4,1.5,.8,1.4,0x5f9a48,j,0,0,MOSS)}
  else if(i===2)for(let j=0;j<4;j++)m.part(gem,x+sin(j*2.1)*.45*(j>0),2.4-j*.5,z+cos(j*2.1)*.45*(j>0),.75-j*.1,3.2-j*.7,.75-j*.1,j?0xaee8fb:0xd6f6ff,j,range(-.12,.12),0,PLAIN,.85+.12*j)
  else m.turn(x,0,z,[[0,1.05],[.5,1,tone.wall],[.7,.8,tone.trim,i===3||i===4||i===7?PLAIN:STONE],[.8,.62,tone.wall],[i===6?2.4:4.2,.56,tone.wall],[i===6?2.6:4.4,.8,tone.trim,PLAIN],[4.6,i===6?.56:.92,tone.trim,PLAIN],[5,1.05,tone.wall],[7,1.1,tone.wall]],i===6?6:10)
  solid(x,z,1)
 }
 for(const [a,b,c,d] of big)if((b-a)*(d-c)>230){const nx=max(2,floor((b-a)/9)+1),nz=max(2,floor((d-c)/9)+1);for(let u=0;u<nx;u++)for(let v=0;v<nz;v++){const x=a+3.4+(b-a-6.8)*u/(nx-1),z=c+3.4+(d-c-6.8)*v/(nz-1);if(abs(x-(a+b)/2)>2.4&&!near(x,z,2.8)&&!mouth(x,z))column(x,z)}}
 // Goods along the walls, chosen by region.
 function goods(x,z){
  placed.push(['goods',x,z])
  const s=range(.8,1.15),a=rnd()*6
  if(i===1){if(rnd()<.5)for(let j=0;j<5;j++)m.part(rock,x+range(-.5,.5),.25+j*.12,z+range(-.5,.5),.4,.32,.36,j%2?0xd0673a:0x7a4a3a,a+j);else m.turn(x,0,z,[[0,.4*s],[.5*s,.6*s,0xc06a44],[.9*s,.5*s,0xd98a5a],[1.1*s,.28*s,0xc06a44],[1.25*s,.36*s,0x4fa58c,PLAIN],[1.2*s,0,tone.dark]],9)}
  else if(i===2)for(let j=0;j<4;j++)m.part(gem,x+range(-.5,.5),.4+j*.1,z+range(-.5,.5),.2,range(.5,1.2),.2,0xb8f0ff,j,range(-.4,.4),range(-.3,.3),PLAIN,1.05)
  else if(i===3){if(rnd()<.5){m.turn(x,0,z,[[0,.6],[.1,.5,gold,PLAIN],[.9,.12,tone.wall],[1,.6,gold,PLAIN],[1.05,0,tone.dark]],8);m.part(gem,x,1.6,z,.42,.42,.42,0x7fd8ff,a,0,0,PLAIN,1.3)}else for(let j=0;j<4;j++)m.box(x,.12+j*.2,z,.9-.1*j,.18,.7,[0x7a4a9c,0xc9883c,0x3f6db0,0xa84a5c][j],a+j*.3,0,0,PLAIN)}
  else if(i===4){m.part(cone,x,.45*s,z,1*s,.9*s,1*s,0xffc02e,a,0,0,PLAIN,0,1.1);for(let j=0;j<8;j++)m.part(tube,x+range(-1,1),.06,z+range(-1,1),.13,.05,.13,0xffd760,0,range(-.4,.4),0,PLAIN,1.2);if(rnd()<.5)m.turn(x+.3,.5,z,[[0,.2],[.3,.36,0xd9862a,PLAIN],[.6,.14,0xffcf4d,PLAIN],[.8,.24,0xffcf4d,PLAIN],[.8,0,tone.dark]],8)}
  else if(i===5){for(let j=0;j<3;j++){const u=x+range(-.6,.6),w=z+range(-.6,.6),h=range(.4,1.1);m.line([u,0,w],[u,h,w],.13,cream,PLAIN);m.part(cone,u,h+.1,w,.4*s,.3,.4*s,j%2?0xff6fae:tone.glow,0,0,0,PLAIN,1.1)}}
  else if(i===6){if(rnd()<.5){m.box(x,.5,z,1.3,1,1,0x6a5d6c,a);m.box(x,1.05,z,1.4,.16,1.1,0xc8693a,a,0,0,PLAIN)}else for(let j=0;j<3;j++)m.part(tube,x,.3+j*.42,z,.5,.4,.5,j%2?0x4a4050:0x8a5a48,0,0,0,PLAIN)}
  else{m.turn(x,0,z,[[0,.5],[.4,.6,cream],[.55,.42,gold,PLAIN],[1,.62,cream],[1.1,.5,gold,PLAIN],[1.1,0,0x5b4a3a]],9);for(let j=0;j<4;j++)m.part(rock,x+sin(j*2)*.3,1.45+.1*j,z+cos(j*2)*.3,.5,.45,.5,0x58b7a5,j,0,0,MOSS)}
  solid(x,z,.75)
 }
 for(const [a,b,c,d] of big)for(let k=0;k<(b-a+d-c)/4;k++){const side=floor(rnd()*4),x=side<2?range(a+1.4,b-1.4):side===2?a+1.1:b-1.1,z=side>1?range(c+1.4,d-1.4):side?c+1.1:d-1.1;if(!near(x,z,2.6)&&!mouth(x,z)&&hypot(x,z-9)>3.4&&!blocks.some(q=>hypot(q.x-x,q.z-z)<q.r+1.7))goods(x,z)}
 // Ribs cross each room overhead, hung with what the place is known for.
 for(const [a,b,c,d] of all){
  const wide=b-a<=d-c,L=wide?b-a:d-c,D=wide?d-c:b-a,n=max(1,round(D/6))
  for(let k=0;k<n;k++){
   const v=(wide?c:a)+D*(k+.5)/n,P=(u,h)=>wide?[(a+b)/2+u,h,v]:[v,h,(c+d)/2+u]
   if(hypot(P(0,0)[0]-hx,P(0,0)[2]-hz)<18)continue
   if(i===5)m.limb([P(-L/2-.4,4.4),P(-L/4,6.2),P(L/4,6.5),P(L/2+.4,4.5)],.34,0x5e4630,WOOD,.8)
   else{m.line(P(-L/2-.4,H+.1),P(L/2+.4,H+.1),i===6?.5:.42,i===1||i===4?0x7a4430:tone.wall,i===1||i===4?WOOD:STONE);for(const e of [-1,1])m.line(P(e*(L/2-.1),H-1.3),P(e*(L/2-1.4),H),.26,tone.trim,PLAIN)}
   if(L<5)continue
   for(const e of L>14?[-.3,0,.3]:[-.22,.22]){
    const [x,y,z]=P(e*L,H-.1),turn=wide?0:PI/2
    if(i===1)m.turn(x,y-1.3,z,[[0,.1],[.1,.4,0xd0673a,PLAIN],[.4,.45,0xe8894a,PLAIN],[.44,.05,tone.dark],[1.3,.03,iron,PLAIN]],8)
    else if(i===2)for(let j=-1;j<2;j++)m.part(cone,x+j*.3,y-.7+abs(j)*.2,z,.14,1.3-abs(j)*.5,.14,0xe2f8ff,0,PI,0,PLAIN,1)
    else if(i===3){m.line([x,y,z],[x,y-.9,z],.04,gold,PLAIN);m.part(gem,x,y-1.2,z,.3,.42,.12,0xffdf8a,turn,0,0,PLAIN,1.5)}
    else if(i===4||i===7){m.box(x,y-1.05,z,1,1.9,.06,i===4?0xb8402e:0x2a8fb4,turn,0,0,PLAIN,0,1.25);m.box(x,y-2.05,z,1.06,.16,.09,gold,turn,0,0,PLAIN);m.part(gem,x,y-1,z,.24,.4,.1,gold,turn,0,0,PLAIN,1.2)}
    else if(i===5)m.limb([[x,5.9,z],[x+.2,5,z],[x-.1,4.1,z]],.09,0x86b455,MOSS,.3)
    else{m.line([x,y,z],[x,y-1.1,z],.07,iron,PLAIN);m.turn(x,y-1.7,z,[[0,.2],[.15,.45,iron,PLAIN],[.55,.5,iron,PLAIN],[.56,0,0xff8a2e,PLAIN,1.8]],8)}
   }
  }
 }
 // The way in, with daylight behind the hero.
 m.box(0,2.5,12.05,4,5,.12,0xfff3cf,0,0,0,PLAIN,1.5);for(const s of [-1,1])m.box(s*2.3,2.6,11.8,.7,5.2,.8,tone.trim);m.box(0,5.1,11.8,5.3,.7,.9,tone.trim)
 // Each region's own centrepiece in the hall's floor or walls.
 for(let k=0;k<8;k++){
  const a=(k+.5)*TAU/8+.39;if(abs(cos(a))>.92&&plan.gate[1]-plan.gate[0]>2&&cos(a)>0)continue
  const x=hx+sin(a)*17.1,z=hz+cos(a)*17.1
  if(plan.rooms.some(([p,q,r,s])=>x>p-1.6&&x<q+1.6&&z>r-1.6&&z<s+1.6))continue
  if(i===1){m.turn(x,0,z,[[0,1.9],[1.6,1.8,tone.wall],[1.8,1.9,0x4fa58c,PLAIN],[4,1.2,0xb95e3c],[6.4,.7,tone.wall],[6.6,.85,0xd0673a,PLAIN]],10);m.part(gem,hx+sin(a)*15.3,.9,hz+cos(a)*15.3,.5,.9,.2,0xff8a2e,a,0,0,PLAIN,1.8)}
  else if(i===4)m.turn(x,0,z,[[0,1],[.6,1,tone.trim,PLAIN],[.8,.7,cream],[5,.6,cream],[5.4,1,gold,PLAIN],[6.6,.2,0xb5533a,ROOF],[7.4,.04,gold,PLAIN]],10)
  else if(i===6){m.turn(x,0,z,[[0,1.2],[4.4,1,0x584d60],[4.6,1.3,0xc8693a,PLAIN],[8,1,0x4a4050]],8);m.box(hx+sin(a)*16.1,1.6,hz+cos(a)*16.1,.9,1.3,.2,0xff7a22,a,0,0,PLAIN,1.7)}
  else if(i===3){m.turn(x,0,z,[[0,1.1],[.5,1,tone.wall],[.7,.7,gold,PLAIN],[5,.5,tone.wall],[5.2,.9,gold,PLAIN]],9);m.part(gem,x,6.3,z,.6,1.3,.6,k%2?0x7fd8ff:tone.glow,a,0,0,PLAIN,1.4)}
  else column(x,z)
 }
 const plain=add()

 // --- Moving parts ------------------------------------------------------------
 const {gate}=plan,gw=gate[1]-gate[0]>gate[3]-gate[2],gx=(gate[0]+gate[1])/2,gz=(gate[2]+gate[3])/2,span=gw?gate[1]-gate[0]:gate[3]-gate[2],ga=gw?0:PI/2
 const GP=(u,h,n=0)=>[gx+u*cos(ga)+n*sin(ga),h,gz-u*sin(ga)+n*cos(ga)]
 for(let j=0;j<ceil(span/.75);j++){
  const u=-span/2+.45+j*.75;if(u>span/2-.2)break
  if(i===5)m.limb([GP(u,0),GP(u+.3,1.4,.2),GP(u-.3,2.8,-.2),GP(u+.1,4.2)],.24,j%2?0x5e4630:0x71543a,WOOD,.6)
  else if(i===2)m.part(gem,...GP(u,2),.42,2.6,.42,j%2?0xaee8fb:0xdff8ff,j,0,0,PLAIN,.95)
  else{m.line(GP(u,0),GP(u,4.2),.2,j%2?tone.trim:iron,PLAIN);m.part(gem,...GP(u,4.4),.18,.4,.18,tone.trim,0,0,0,PLAIN)}
 }
 if(i!==2)for(const h of [1.1,3])m.line(GP(-span/2,h),GP(span/2,h),.2,i===5?0x5e4630:tone.trim,i===5?WOOD:PLAIN)
 m.part(gem,...GP(0,2.1),.6,.8,.35,tone.glow,ga,0,0,PLAIN,1.6);const bars=add([gx,0,gz])
 // A false wall across the hidden passage. Light under it gives it away.
 const w=plan.hidden.wall,ww=w[1]-w[0]>w[3]-w[2],wx=(w[0]+w[1])/2,wz=(w[2]+w[3])/2,wl=ww?w[1]-w[0]:w[3]-w[2]
 for(let j=0;j<5;j++)for(let k=0;k<ceil(wl/1.1);k++){const u=-wl/2+.55+k*1.1;m.box(wx+(ww?u:0),.5+j*1.02,wz+(ww?0:u),ww?1.06:.7,.98,ww?.7:1.06,tone.wall,0,0,0,i===5?MOSS:STONE,0,range(.72,.94))}
 m.box(wx,.06,wz,ww?wl:1.7,.05,ww?1.7:wl,tone.glow,0,0,0,PLAIN,1.2)
 const secret=add([wx,0,wz])
 {const [x,z]=plan.hidden.chest;m.box(x,.42,z,1.5,.74,.95,i===5?0x71543a:0x8a4e30,0,0,0,WOOD);m.box(x,.9,z,1.6,.32,1.05,tone.trim,0,0,0,PLAIN);for(const s of [-.6,0,.6])m.box(x+s,.56,z,.14,1,1.1,gold,0,0,0,PLAIN);m.box(x,.72,z+.55,.3,.34,.12,0xffe28a,0,0,0,PLAIN,1.4);solid(x,z,.8)}
 const chest=add([plan.hidden.chest[0],0,plan.hidden.chest[1]])
 const keys=plan.keys.map(({0:x,1:z,2:extra},n)=>{
  const o={x,z,extra,n,done:false,until:0,spin:0}
  if(i===1){m.turn(x,0,z,[[0,1.5],[1.1,1.4,tone.wall],[1.25,1.5,0x4fa58c,PLAIN],[2.7,.9,0xb95e3c],[3.9,.5,tone.wall],[4,.62,0xd0673a,PLAIN],[4,0,tone.dark]],10);solid(x,z,1.5)}
  else if(i===4){for(const s of [-1,1])m.line([x+s*1.1,0,z],[x+s*.9,3.4,z],.24,0x8a4e30);m.line([x-1.2,3.4,z],[x+1.2,3.4,z],.3,gold,PLAIN);m.turn(x,1.5,z,[[0,.75],[.15,.7,gold,PLAIN],[.9,.45,0xffd05c,PLAIN],[1.3,.1,gold,PLAIN],[1.9,.05,iron,PLAIN]],10);for(let j=0;j<extra;j++){const u=(j-(extra-1)/2)*.6;m.turn(x+u,0,z+1.15,[[0,.16],[.5,.13,cream,PLAIN],[.5,0,cream,PLAIN]],6);m.part(gem,x+u,.72,z+1.15,.1,.22,.1,0xffd060,0,0,0,PLAIN,1.9)}solid(x,z,.9)}
  else if(i===5){for(let j=0;j<6;j++){const a=j*TAU/6;m.limb([[x+sin(a)*1.5,0,z+cos(a)*1.5],[x+sin(a+.4)*1.1,1.2,z+cos(a+.4)*1.1],[x+sin(a+.9)*.5,2.3,z+cos(a+.9)*.5]],.22,0x5e3040,WOOD,.3)}solid(x,z,1)}
  else if(i===2||i===6){m.box(x,.7,z,1.1,1.4,1.1,tone.wall);m.box(x,1.46,z,1.3,.16,1.3,tone.trim,0,0,0,PLAIN);solid(x,z,1)}
  else m.turn(x,0,z,[[0,1],[.3,.95,tone.wall],[.45,.7,tone.trim,PLAIN],[.6,.45,tone.wall],[1.3,.4,tone.wall],[1.45,.8,tone.trim,PLAIN],[1.7,.85,tone.trim,PLAIN],[1.7,0,tone.dark]],10),solid(x,z,1)
  o.base=add([x,0,z])
  // The part that answers: a flame, a wheel, a lens or a heart.
  if(i===2||i===6){for(let j=0;j<12;j++){const a=j*TAU/12,b=a+TAU/12;m.line([sin(a)*.75,cos(a)*.75,0],[sin(b)*.75,cos(b)*.75,0],.13,tone.trim,PLAIN)}for(let j=0;j<4;j++){const a=j*PI/2;m.line([0,0,0],[sin(a)*.75,cos(a)*.75,0],.1,iron,PLAIN)}m.part(gem,0,0,0,.2,.2,.26,tone.glow,0,0,0,PLAIN,1.5)}
  else if(i===3){m.turn(0,0,0,[[-.1,.4],[.1,.4,gold,PLAIN],[.1,0,gold,PLAIN]],8);for(let j=0;j<14;j++){const a=j*TAU/14,b=a+TAU/14;m.line([sin(a)*.8,1+cos(a)*.8,0],[sin(b)*.8,1+cos(b)*.8,0],.14,gold,PLAIN)}m.part(gem,0,1,0,.62,.62,.14,0x9fe6ff,0,0,0,PLAIN,1.3)}
  else if(i===5)for(let j=0;j<3;j++)m.part(gem,sin(j*2)*.16,j*.2,cos(j*2)*.16,.5-j*.1,.65-j*.1,.5-j*.1,j%2?0xff8ac4:0xff3d8a,j,0,0,PLAIN,1.4)
  else for(let j=0;j<5;j++)m.part(gem,sin(j*2.1)*.2,.2+j*.16,cos(j*2.1)*.2,.26,.62-.07*j,.26,j%2?0xfff0a8:tone.glow,j,0,0,PLAIN,1.8)
  o.part=m.mesh(material);o.part.position.set(i===1?x+(x<hx?1:-1)*.0:x,i===1?.6:i===2||i===6?2.3:i===3?1.7:i===5?1.3:i===4?2.1:1.8,i===1?z:z)
  if(i===2||i===6){o.part.position.z=z+.0;o.part.rotation.y=0}
  scene.add(o.part);if(i===1||i===4||i===7)o.part.visible=false
  if(i===1)o.part.scale.set(3.6,2.4,3.6)
  if(plan.turn){
   const beam=new T.Mesh(new T.BoxGeometry(.16,.16,1),new T.MeshBasicMaterial({color:0xa8ecff,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));beam.name='beam';scene.add(beam);o.beam=beam
   o.want=extra;o.steps=1+(n*2+1)%3;o.face=o.want+o.steps*PI/2;o.shown=o.face
  }
  return o
 })
 let prism=null
 if(plan.turn){m.turn(0,0,0,[[0,1.4],[.4,1.3,tone.wall],[.6,.9,gold,PLAIN],[.8,.5,tone.wall]],10);m.part(gem,0,3,0,.9,1.9,.9,0xcdb4ff,.4,0,0,PLAIN,1.2);prism=m.mesh(material);prism.position.set(0,0,-14);scene.add(prism);solid(0,-14,1.3)}
 // Lamplight glows as soft sprites, all in one draw.
 const halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{flameColor:{value:new T.Color(tone.lamp)}},
  vertexShader:`varying vec2 spot;varying vec3 hue;void main(){spot=uv-.5;hue=instanceColor;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*4.2;c.z+=.3;gl_Position=projectionMatrix*c;}`,
  fragmentShader:`varying vec2 spot;varying vec3 hue;uniform vec3 flameColor;void main(){float r=max(0.,1.-length(spot)*2.);gl_FragColor=vec4(hue,r*r*.45+pow(r,9.)*.4);
   #include <colorspace_fragment>
  }`}),lights.length),mat=new T.Matrix4()
 halo.frustumCulled=false;lights.forEach(([x,y,z,c],j)=>{halo.setMatrixAt(j,mat.makeTranslation(x,y,z));halo.setColorAt(j,new T.Color(c))});scene.add(halo)
 return {plain,halo,placed,lamps,bars,secret,chest,keys,prism,blocks,gw,gx,gz}
}

export function buildDelve(scene,g,i,{deep=false}={}){
 const plan=plans[i],{tone,gate}=plan,[hx,hz]=plan.hall,base=shell(plan),centre={x:hx,z:hz}
 scene.fog=new T.FogExp2(tone.fog,.019);scene.background=new T.Color(tone.fog).multiplyScalar(.6)
 const hemi=new T.HemisphereLight(0xe6efff,tone.wall,1.75),key=new T.DirectionalLight(0xffe6c4,1.7),rim=new T.DirectionalLight(tone.glow,.8)
 key.position.set(-4,9,5);rim.position.set(3,5,-8);scene.add(hemi,key,rim)
 const art=build(scene,i,plan),look=g.plain?null:dressDelve(scene,i,plan,art),{keys,blocks,bars,secret}=art
 let open=deep,sealed=false,found=false,phase='wait',cine=null,beast=null,time=0,shake=0,told={},wins=0,rung=0,looted=false,hurtAt=0
 if(deep)for(const k of keys)k.done=true
 bars.position.y=open?-4.9:0

 // --- Hazards: a strip that warns, then strikes, then rests -----------------
 const strip=(r,opacity)=>{const o=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:tone.hot,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));o.rotation.x=-PI/2;o.position.set((r[0]+r[1])/2,.07,(r[2]+r[3])/2);o.scale.set(r[1]-r[0],r[3]-r[2],1);scene.add(o);return o}
 const hazards=plan.hazards.map((r,n)=>({r,mark:strip(r,.12),shift:n*1.7,live:false}))
 const lava=(plan.lava||[]).map((r,n)=>({r,mark:strip(r,.9),cool:0,n}))
 const spikes=new T.InstancedMesh(i===2||i===5?new T.ConeGeometry(.3,1,5):new T.OctahedronGeometry(.42,0),new T.MeshBasicMaterial({color:tone.hot,transparent:true,opacity:.86}),hazards.length*18),dummy=new T.Object3D()
 spikes.frustumCulled=false;scene.add(spikes)
 const PERIOD=4.6,WARN=1.3,LIVE=.95
 function sting(n){
  if(time<hurtAt||g.dead()||cine||phase==='gone')return
  hurtAt=time+.8;if(!g.evading())g.damage({x:g.p.x,z:g.p.z,name:'',level:g.level},(6+1.25*g.level)*n)
 }

 // --- Space -----------------------------------------------------------------
 const shut=()=>!open||sealed
 const barred=(x,z,pad=.7)=>shut()&&within([gate[0]-(art.gw?1:pad),gate[1]+(art.gw?1:pad),gate[2]-(art.gw?pad:1),gate[3]+(art.gw?pad:1)],x,z)
 const w=plan.hidden.wall,ww=w[1]-w[0]>w[3]-w[2],veiled=(x,z,pad=.6)=>!found&&within([w[0]-(ww?1:pad),w[1]+(ww?1:pad),w[2]-(ww?pad:1),w[3]+(ww?pad:1)],x,z)
 function free(x,z){
  const q=.55
  if(hypot(x-hx,z-hz)>HALL)for(const [a,b] of [[q,q],[-q,q],[q,-q],[-q,-q]])if(!base(x+a,z+b))return false
  if(barred(x,z)||veiled(x,z))return false
  for(const b of blocks)if((b.x-x)**2+(b.z-z)**2<b.r*b.r)return false
  return true
 }
 const solid=(x,z,pad=0)=>!base(x+pad,z+pad)||!base(x-pad,z-pad)||barred(x,z,.1)||veiled(x,z,.1)
 function clear(a,b){
  const d=gap(a,b),n=ceil(d/.6)
  for(let k=1;k<n;k++)if(solid(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false
  return true
 }
 const xs=[...plan.rooms,...plan.hidden.rooms],OX=floor(min(hx-18,...xs.map(r=>r[0]))-1),OZ=floor(min(hz-18,...xs.map(r=>r[2]))-1),W=ceil(max(hx+18,...xs.map(r=>r[1]))+1)-OX,H=ceil(max(...xs.map(r=>r[3]))+1)-OZ
 // Route maps are kept for the last few goals, since the hero, the friends and
 // the foes all ask in turn. A door that opens or shuts clears them.
 const maps=Array.from({length:6},()=>({goal:-1,used:0,field:new Int16Array(W*H)})),ways=new Uint8Array(W*H);let field=maps[0].field,surveyed=false,asked=0
 const forget=()=>{surveyed=false;for(const m of maps)m.goal=-1}
 const queue=new Int16Array(W*H),cell=o=>floor(o.x-OX)+W*floor(o.z-OZ),mid=k=>({x:OX+k%W+.5,z:OZ+floor(k/W)+.5})
 function flood(o){
  const c=cell(o);let m=maps.find(m=>m.goal===c)
  if(m){m.used=++asked;field=m.field;return}
  if(!surveyed){surveyed=true;for(let j=0;j<W*H;j++){const s=mid(j);ways[j]=+free(s.x,s.z)}}
  m=maps.reduce((a,b)=>b.used<a.used?b:a);m.goal=c;m.used=++asked;field=m.field;field.fill(-1);field[c]=0;queue[0]=c;let n=1
  // A goal inside a pillar or a wall is reached from the ground around it.
  if(!free(mid(c).x,mid(c).z))for(let u=-3;u<4;u++)for(let v=-3;v<4;v++){const j=c+u+v*W;if(j<0||j>=W*H||field[j]>=0)continue;const s=mid(j);if(gap(s,o)<2.6&&free(s.x,s.z)){field[j]=1;queue[n++]=j}}
  for(let k=0;k<n;k++){const q=queue[k];for(const d of [1,-1,W,-W]){const j=q+d;if(j<0||j>=W*H||field[j]>=0)continue;if(!ways[j])continue;field[j]=field[q]+1;queue[n++]=j}}
 }
 function straight(a,b){
  const d=gap(a,b)||1,n=ceil(d/.5),sx=(b.z-a.z)/d*.4,sz=-(b.x-a.x)/d*.4
  for(let k=1;k<n;k++){const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n;if(k*d/n>.7&&d-k*d/n>.8&&(!free(x+sx,z+sz)||!free(x-sx,z-sz))||d-k*d/n>.8&&!free(x,z))return false}
  return true
 }
 function steer(a,b){
  if(straight(a,b))return null
  flood(b);let k=cell(a),far=null
  // In a notch between a pillar and a wall, step out to ground that can be reached first, not to the far side of the pillar.
  if(field[k]<0){let v=1e4,best=null;for(const d of [1,-1,W,-W,W+1,W-1,1-W,-1-W])if(field[k+d]>=0){const q=field[k+d]+(straight(a,mid(k+d))?0:500);if(q<v){v=q;best=k+d}}if(best==null)return null;k=best;far=mid(k)}
  for(let s=0;s<10;s++){let v=field[k],to=k;for(const d of [1,-1,W,-W])if(field[k+d]>=0&&field[k+d]<v){v=field[k+d];to=k+d}if(to===k)break;k=to;if(!far||straight(a,mid(k)))far=mid(k)}
  return far||mid(k)
 }

 // --- Residents ---------------------------------------------------------------
 const hard=g.heroic,grip=hard?.grip||(g.party?1.8:1),might=(g.party?1.45:1)*(hard?.hp||1),hit=hard?.hit||1
 function foe(x,z,o={}){
  if(!free(x,z))out:for(let q=.6;q<5;q+=.6)for(let a=0;a<12;a++){const u=x+sin(a*PI/6)*q,v=z+cos(a*PI/6)*q;if(free(u,v)){x=u;z=v;break out}}
  const e=g.unit({x,z,i,enemy:true,name:g.beast,kind:g.kind,level:g.level,factor:1.25*might,force:.66*hit,affix:hard?.guard,script(e){if(!e.active&&e.hp>=e.max&&!(gap(e,g.p)<7&&clear(e,g.p)))return false},...o});e.grip=grip;return e
 }
 function populate(){
  if(!deep){
   plan.packs.forEach(([x,z,n],j)=>{
    // Together a pack is about as tough as the pair it replaced.
    const size=n+2
    for(let k=0;k<size;k++){const r=g.ranks(k,size),w=k*TAU/(size-1);foe(x+(k?1.7*sin(w):0),z+(k?1.5*cos(w):0),{...r,factor:r.factor*might*(n>1?.8:.65),force:r.force*hit*.9,mates:'delve'+j})}
   })
   const [x,z]=plan.elite,guard=foe(x,z,{name:g.guard,elite:true,level:g.level+1,factor:2.3*might,force:.9*hit,kind:g.kind}),rest=guard.script,taught=g.lesson(guard)
   guard.script=(e,dt)=>{const r=rest(e,dt);return r===undefined?taught(e,dt):r}
  }
  beast=g.unit({x:hx,z:hz-(art.gw?5:0),i,enemy:true,boss:true,name:g.keeper,kind:4,level:g.level,factor:(hard?.keeper||4.2+g.depth*.3)*might,force:1.4*hit,affix:hard?.boss});beast.grip=grip
  if(!art.gw)beast.x=hx+5
  const fight=beast.script
  beast.script=(e,dt)=>{
   if(phase==='wait'){if(gap(g.p,centre)<14.6||e.hp<e.max){e.hp=e.max;intro(e)}return false}
   return fight(e,dt)
  }
  beast.script.beats=fight.beats;beast.script.pools=fight.pools;beast.script.since=fight.since
 }
 const stance=(kind,length)=>{if(beast?.m)beast.m.userData.stance=kind?{kind,start:time,length}:null}
 function intro(e){
  phase='intro';sealed=true;forget();g.select(null);const p=g.p
  const inX=art.gw?hx:hx-13.4,inZ=art.gw?hz+13.4:hz
  if(gap(p,centre)>14.8){p.x=inX;p.z=inZ}
  for(const f of g.friends()){f.x=p.x+(f.pet?1.3:-1.3);f.z=p.z+(art.gw?.6:0)}
  // Whoever is left outside the closed gate is out of the fight.
  for(const f of g.foes())if(f.enemy&&f!==e&&!f.wait&&!clear(p,f))g.sweep(f)
  g.play('rumble',{x:art.gx,z:art.gz});stance('roar',2.2)
  const a=atan2(p.x-e.x,p.z-e.z),r=innerWidth<innerHeight?8.8:7.8;let roared=false
  cine={len:g.reduced?1.6:2.9,start:time,letter:true,update(q,s){
   bars.position.y=mix(-4.9,0,ease(s/.5))
   const w=g.reduced?.35:mix(.75,.2,ease(s/2.6)),far=r*(g.reduced?1:mix(1.25,1,ease(s/2.6)))
   g.camera(e.x+sin(a+w)*far,1.5,e.z+cos(a+w)*far,e.x,2.3,e.z);if(e.m)e.m.rotation.y=a
   if(!roared&&s>.5){roared=true;g.play('roar',e);shake=.8;g.announce(g.keeper,g.title,2400)}
  },end(){bars.position.y=0;stance(null);phase='fight';e.active=true;g.select(e)}}
 }
 // --- Things to do --------------------------------------------------------------
 function unlock(){
  if(open)return;open=true;forget();g.play('doorCreak',{x:art.gx,z:art.gz});shake=.4;g.announce('The keeper’s door is open','',2200)
 }
 function finish(k){k.done=true;k.part.visible=true;g.play(works[i],k);g.pulse(k,tone.glow)}
 function touch(k){
  if(plan.turn){
   k.steps=(k.steps+3)%4;k.face=k.want+k.steps*PI/2;g.play('stone',k)
   if(!k.steps){finish(k);g.say('',keys.every(q=>q.done)?'The great prism wakes. Its light melts the seal.':plan.done)}
  }else if(plan.order){
   k.lit=time+1.6;k.part.visible=true;g.play('bell',{x:k.x,z:k.z,pitch:1.3-.18*k.extra})
   if(k.extra===3-rung){rung++;k.done=true;g.pulse(k,tone.glow);if(rung<3)g.say('',plan.done)}
   else{rung=0;for(const q of keys){q.done=false;q.part.visible=false}g.say('','A sour note. The bells fall silent.');if(!told['sour'+k.n]){told['sour'+k.n]=1;const e=foe(k.x+(k.x>-20?-2.4:2.4),k.z+2.4,{factor:.8*might});if(!free(e.x,e.z)){e.x=k.x;e.z=k.z+2.6}e.active=true}}
  }else if(plan.timed){k.done=true;k.until=time+plan.timed;k.part.visible=true;g.play(works[i],k);g.pulse(k,tone.glow);if(!told.fade){told.fade=1;g.say('','It will not burn for long. Find the others.')}}
  else{
   finish(k);k.spin=time;g.say('',plan.done)
   if(plan.lava)lava[k.n].cool=time
   if(plan.waken){k.part.visible=false;k.base.scale.y=.45;for(const s of [-1,1]){let x=k.x+s*2.2,z=k.z-2;for(const [u,v] of [[0,0],[0,4],[-s*4.4,0],[-s*4.4,4],[-s*2,2]])if(free(x+u,z+v)){x+=u;z+=v;break}if(free(x,z)){const e=foe(x,z,{factor:.7*might,name:g.beast});e.active=true}}}
  }
  if(keys.every(q=>q.done)){for(const q of keys)q.until=0;unlock()}
 }
 const uses=[
  ...keys.map(k=>({x:k.x,z:k.z,reach:3.1,prompt:plan.key,ok:()=>!k.done&&!open,act(){touch(k)}})),
  {x:(w[0]+w[1])/2,z:(w[2]+w[3])/2,reach:2.8,prompt:i===5?'Part the briars':'Push the loose wall',ok:()=>!found,act(){found=true;forget();told.sink=time;g.play('doorCreak',g.p);shake=.3;g.say('',plan.secret+' It gives way.')}},
  {x:plan.hidden.chest[0],z:plan.hidden.chest[1],reach:2.6,prompt:'Open the hidden chest',ok:()=>!looted,act(){looted=true;art.chest.scale.y=.7;g.play('chest',g.p);g.pulse({x:plan.hidden.chest[0],z:plan.hidden.chest[1]},gold);g.hoard()}},
  {x:0,z:10.6,reach:2,prompt:'Leave',ok:()=>phase==='wait',act(){g.leave()}}
 ]
 // In three dungeons there is a hole in the floor of the hidden room. Nobody mentions it.
 if(g.down){
  const {0:x,1:z}=g.down.at,o=new T.Group(),ring=new T.Mesh(new T.TorusGeometry(1.35,.3,6,11),new T.MeshLambertMaterial({color:tone.wall})),hole=new T.Mesh(new T.CircleGeometry(1.35,24),new T.MeshBasicMaterial({color:0x03191c})),shine=new T.Mesh(new T.CircleGeometry(.8,20),new T.MeshBasicMaterial({color:0x3fe0bf,transparent:true,opacity:.5}))
  ring.scale.z=.55;hole.position.z=.04;shine.position.z=.06;o.add(ring,hole,shine);o.rotation.x=-PI/2;o.position.set(x,.05,z);scene.add(o)
  if(!g.down.ready)for(const s of [-.7,0,.7]){const b=new T.Mesh(new T.BoxGeometry(3.1,.46,.12),new T.MeshLambertMaterial({color:0x6b4a30}));b.position.set(0,s,.3);b.rotation.z=.12*s+.05;o.add(b)}
  uses.unshift({x,z,reach:2.3,prompt:g.down.ready?'Climb down':'Look through the boards',ok:()=>phase==='wait',act(){g.down.ready?g.down.go():g.say('','Boards, nailed down from this side. Warm air comes up between them, then stops, then comes again. Come back at level '+g.down.level+'.',5200)}})
 }
 function step(dt){
  time=g.t;const p=g.p
  if(!told.start&&!deep){told.start=1;g.say('',plan.hint)}
  if(!found&&!told.secret&&hypot(p.x-(w[0]+w[1])/2,p.z-(w[2]+w[3])/2)<5.5&&clear(p,{x:(w[0]+w[1])/2+(ww?0:p.x<w[0]?-1.2:1.2),z:(w[2]+w[3])/2+(ww?p.z<w[2]?-1.2:1.2:0)})){told.secret=1;g.say('',plan.secret)}
  for(const k of keys)if(k.until&&time>k.until){k.until=0;k.done=false;k.part.visible=false;g.play('deny',k)}
  for(const h of hazards)if(h.live&&within(h.r,p.x,p.z))sting(1.5)
  for(const l of lava)if(!l.cool&&!open&&within(l.r,p.x,p.z)){sting(1.2);if(!told.lava){told.lava=1;g.say('','The slag is still hot. Find the quench valve.')}}
  if(wins&&time>wins){wins=0;g.win()}
 }
 function scene_(){
  time=g.t;if(!cine)return false
  const c=cine,s=time-c.start;c.update(s/c.len,s);if(s>=c.len){cine=null;c.end()}return true
 }
 function tick(t,camera){
  const dt=clamp(t-(tick.last??t),0,.12);tick.last=t;time=t
  look?.tick(t,g.p,camera,g.detail,{open,sealed,phase})
  bars.position.y+=((open&&!sealed?-4.9:0)-bars.position.y)*min(1,dt*2.6)
  if(found&&secret.visible){secret.position.y=-5.4*ease((t-told.sink)/1.6);if(secret.position.y<-5.3)secret.visible=false}
  let n=0
  for(const h of hazards){
   const [a,b,c,d]=h.r,q=(t+h.shift)%PERIOD,quiet=phase==='gone',warn=!quiet&&q<WARN;h.live=!quiet&&q>=WARN&&q<WARN+LIVE
   h.mark.material.opacity=warn?.14+.34*q/WARN:h.live?.5:.1
   if(h.live&&!h.was&&!cine&&within([a-7,b+7,c-7,d+7],g.p.x,g.p.z))g.play(traps[i],{x:(a+b)/2,z:(c+d)/2,gain:.5})
   h.was=h.live
   for(let k=0;k<18;k++){
    const x=a+(b-a)*((k*.618+.31)%1),z=c+(d-c)*((k*.382+.17)%1),v=h.live?(q-WARN)/LIVE:0
    if(!h.live)dummy.scale.setScalar(0)
    else if(i===2||i===3){dummy.position.set(x,mix(6,.5,min(1,v*2.4+k%3*.08)),z);dummy.rotation.set(i===2?PI:0,k,0);dummy.scale.setScalar(v>.86?(1-v)*7:1.15)}
    else{const s=sin(v*PI);dummy.position.set(x,(i===4?2.4:.5)*s+(i===1||i===6?v*1.4:0),z);dummy.rotation.set(0,k+t*3,.2*sin(k));dummy.scale.set(.8*s,(i===7?6:2.4+k%3*.6)*s,.8*s)}
    dummy.updateMatrix();spikes.setMatrixAt(n++,dummy.matrix)
   }
  }
  spikes.instanceMatrix.needsUpdate=true
  for(const l of lava){const q=l.cool||open?ease((t-(l.cool||t-9))/1.4):0;l.mark.material.color.setHex(tone.hot).lerp(cold,q);l.mark.material.opacity=mix(.82+.12*sin(t*2.1+l.n),.55,q)}
  for(const k of keys){
   if(plan.turn){k.shown+=(k.face-k.shown+(k.face<k.shown-PI?TAU:0))*min(1,dt*7);if(k.shown>TAU*2)k.shown-=TAU;k.part.rotation.y=k.shown;const L=k.done?gap(k,{x:0,z:-14}):4;k.beam.scale.set(1,1,L);k.beam.position.set(k.x+sin(k.shown)*L/2,2.7,k.z+cos(k.shown)*L/2);k.beam.rotation.y=k.shown;k.beam.material.opacity=k.done?.85:.45}
   else if(i===2||i===6){k.part.position.z=k.z+.7;k.part.rotation.z=k.spin?4.2*ease((t-k.spin)/1.6):0}
   else if(i===5)k.part.scale.setScalar(1+.09*sin(t*4+k.n))
   else if(i===4){if(!k.done&&k.lit&&t>k.lit)k.part.visible=false}
   else if(k.part.visible){const s=(k.until?mix(.4,1,clamp((k.until-t)/8)):1)*(1+.08*sin(t*9+k.n));if(i===1)k.part.scale.set(4.6*s,2.4*s,4.6*s);else k.part.scale.setScalar(1.35*s)}
  }
  if(art.prism)art.prism.rotation.y=t*(open?.9:.2)
  if(shake>0){shake=max(0,shake-dt*1.7);if(!g.reduced&&camera){const k=shake*shake*.16;camera.position.x+=sin(t*71)*k;camera.position.y+=sin(t*83)*k}}
 }
 const cold=new T.Color(0x4a4658),left=()=>keys.filter(k=>!k.done)
 return {
  plan,free,ground:()=>0,steer,clear,step,tick,populate,scene:scene_,keys,get braces(){return keys.map(k=>({x:k.x,z:k.z,broken:k.done||open}))},map:{rects:plan.rooms,den:{x:hx,z:hz,r:16}},
  entry:deep?art.gw?{x:gate[0]/2+gate[1]/2,z:gate[3]+3,angle:PI,yaw:0}:{x:gate[0]-3,z:art.gz,angle:PI/2,yaw:PI/2}:{x:0,z:8.4,angle:PI,yaw:0},
  get cine(){return cine},get phase(){return phase},get beast(){return beast},get open(){return open},get found(){return found},get sealed(){return sealed},
  slain(e){if(e!==beast)return;phase='gone';sealed=false;forget();wins=time+1.5;for(const f of g.foes())if(f.enemy&&!f.wait&&f!==e)g.sweep(f)},
  skip(){if(cine&&time-cine.start>.4){const c=cine;c.update(1,c.len);cine=null;c.end()}},
  use:()=>cine||g.dead()?null:uses.find(u=>u.ok()&&gap(u,g.p)<u.reach)||null,
  exposed:()=>false,
  pull(from,x,z){
   const d=hypot(x-from.x,z-from.z);if(d<.01)return 1
   for(let s=.4;s<d;s+=.2){const u=from.x+(x-from.x)*s/d,v=from.z+(z-from.z)*s/d;if(solid(u,v,.2))return max(.24,(s-.35)/d)}
   return 1
  },
  warning(){const p=g.p;if(phase==='wait'&&hazards.some(h=>within([h.r[0]-1,h.r[1]+1,h.r[2]-1,h.r[3]+1],p.x,p.z)&&(time+h.shift)%PERIOD<WARN+LIVE))return plan.danger;return ''},
  objective(){
   if(phase==='gone')return 'The keeper has fallen'
   if(phase!=='wait')return 'Defeat '+g.keeper
   if(open)return 'Face '+g.keeper
   const n=keys.length-left().length,fade=plan.timed&&min(...keys.filter(k=>k.until).map(k=>k.until-time))
   return plan.goal+' · '+n+'/'+keys.length+(fade&&isFinite(fade)?' · '+ceil(fade)+' s':'')
  },
  target(){
   if(phase!=='wait')return beast?.m?beast:null
   if(open)return {x:art.gw?hx:hx-14,z:art.gw?hz+14:hz}
   const rest=left();if(plan.order)return null
   return rest.sort((a,b)=>gap(a,g.p)-gap(b,g.p))[0]||null
  }
 }
}

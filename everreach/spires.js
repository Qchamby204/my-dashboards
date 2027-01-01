// The six rooms of the Tower, from the chains that hold it to the ground up to the open Crown.
// back is how far out the camera may stand, where it differs from the wall.
// spire.js decides what happens in them. posts are the pillars a hero can shelter behind.
import * as T from './three.js'
import {Hall,metal,wood,cloth} from './halls.js'
import {horn,sheet} from './carve.js'
import {brazier,lantern,mushroom,ball,pebble,hoop,tube,stud,link} from './crypts.js'
import {ROCK,TIMBER,METAL,GLOW,CRYSTAL,LEAF} from './vault.js'
const {PI,sin,cos,abs,max,min,hypot,round,floor}=Math,TAU=PI*2,Y=[0,1,0],gold='#e0a848',iron='#5a6178',dark='#2a2438'
const circle=R=>(x,z)=>hypot(x,z)<R,box=(a,b)=>(x,z)=>abs(x)<a&&abs(z)<b
const around=(n,r,off=0)=>Array.from({length:n},(_,k)=>{const a=(k+off)*TAU/n;return [sin(a)*r,cos(a)*r,a]})

export const rooms=[
 {name:'The Anchor Hall',walk:box(12.4,12.4),wall:box(13,13),back:box(21,21),posts:[[-6.4,-6.4,1.25],[6.4,-6.4,1.25],[-6.4,6.4,1.25],[6.4,6.4,1.25]],lee:12.4},
 {name:'The Bell Loft',walk:circle(13.6),wall:circle(14.4),back:circle(22),posts:around(4,6.6,.5).map(([x,z])=>[x,z,.95]),lee:13},
 {name:'The Long Library',walk:box(9.4,14.6),wall:box(10.6,15.8),back:box(18,23),posts:[[-5,-7,.85],[5,-7,.85],[-5,1,.85],[5,1,.85],[-5,8,.85],[5,8,.85]],lee:9.4},
 {name:'The Hanging Garden',walk:circle(13.8),wall:circle(15.4),back:circle(22),posts:around(5,7.2,.5).map(([x,z])=>[x,z,.8]),lee:13},
 {name:'The Windward Walk',walk:box(9.4,14.2),wall:()=>true,posts:[-9,-3,3,9].flatMap(z=>[[-6.2,z,.9],[6.2,z,.9]]),lee:9.4},
 {name:'The Crown',walk:circle(15.4),wall:()=>true,posts:around(4,8,.5).map(([x,z])=>[x,z,1.05]),lee:15}
]
export async function raiseRoom(n,{hue,tier=1,plain=false}){
 const h=await [anchor,loft,library,garden,walkway,crown][n](rooms[n],hue,tier,plain);h.group.name='room '+n;return h
}
const bookHues=['#7a3f9c','#c08434','#3a68ac','#a8465c','#2f8a80','#d8c090','#5c7a3c']

// Four chains as thick as a cottage hold the whole tower down.
async function anchor(R,hue,tier,plain){
 const stone=['#71809a','#7e8ca6','#64728c','#8894ac','#6b7892'],trim='#a8b2c4'
 const h=new Hall({box:[-15,15,-15,15],hold:R.wall,open:{x:12.5,z:12.5},seed:311,gloss:.75,alt:'#8894ac',dim:[.33,.37,.48],moss:'#3f7a70',grown:-.07,
  lamps:[...[[-11,-11],[11,-11],[-11,11],[11,11]].map(([x,z])=>[x,2.4,z,'#ffb45a',1.5,11]),[0,5,0,hue,1.2,14],[0,3,-12,hue,1,9]]},plain),{q}=h
 q.slab([0,-.09,0],[1,0,0],[0,0,-1],Y,46,46,'#2a3140',{bevel:.01,sink:0});h.paving({rects:[[-13,13,-13,13]]},{tones:['#75839a','#8492a8','#69778f','#8d9ab0'],trim});await h.pour()
 for(const [a,b] of [[[13,-13],[-13,-13]],[[13,13],[13,-13]],[[-13,13],[13,13]],[[-13,-13],[-13,13]]]){
  // Low arched niches with a barred light in each.
  const w=h.wall(b,a,9,{tones:stone,trim,course:[.9,1.3],long:[1.4,2.5],bevel:.1})
  for(let k=0;k<4;k++){const u=3.25+k*6.5;q.slab(w.at(u,2.5,.12),w.U,Y,w.N,2.5,3.2,k%2?hue:'#ff9a3a',{kind:GLOW,glow:.55,bevel:.02,sink:.06});for(const e of [0,1,2,3])q.slab(w.at(u,4.1+e*.28,.12),w.U,Y,w.N,2.3-e*.6,.29,k%2?hue:'#ff9a3a',{kind:GLOW,glow:.55,bevel:.01,sink:.06})
   for(const e of [-.8,-.27,.27,.8])h.limb([w.at(u+e,.8,.3),w.at(u+e,abs(e)>.5?4.5:5,.3)],.08,.08,iron,METAL,{rings:2,sides:5});for(const y of [1.6,3])h.limb([w.at(u-1.3,y,.32),w.at(u+1.3,y,.32)],.07,.07,iron,METAL,{rings:2,sides:5});q.block(w.at(u,.7,.3),w.U,Y,w.N,3.3,.34,.6,trim,'ft',{bevel:.06});h.out.lights.push([...w.at(u,2.8,.5),k%2?hue:'#ff9a3a',1.1])
   for(const e of [-1.45,1.45])for(let j=0;j<4;j++)q.block(w.at(u+e,1.25+j*.72,.22),w.U,Y,w.N,.5,.71,.5,j%2?trim:'#8894ac','flr',{bevel:.06})
   h.arch([w.at(u-1.45,0,.22)[0],w.at(u-1.45,0,.22)[2]],[w.at(u+1.45,0,.22)[0],w.at(u+1.45,0,.22)[2]],4.05,1.35,{tone:trim,n:7,w:.55,d:.6})}
  await h.pour()
 }
 // The ceiling: a well of stone narrowing to the light of the floor above.
 for(let r=0;r<5;r++){const s=13-r*2.1,y=8.6+r*1.3;for(let k=0;k<4;k++){const c=[0,1,0,-1][k],d=[-1,0,1,0][k];for(let u=-s;u<s-.1;u+=2.6){const m=u+1.3;q.block([c?c*(s-1):m,y+.4,c?m:d*(s-1)],c?[0,0,1]:[1,0,0],Y,c?[-c,0,0]:[0,0,-d],2.6,1.5,2.1,h.pick(stone),'fu',{bevel:.1,sink:.1})}}}
 q.box(0,15.4,0,6,.2,6,hue,0,{kind:GLOW,glow:1.1});q.slab([0,15.2,0],[1,0,0],[0,0,1],[0,-1,0],6,6,hue,{kind:GLOW,glow:1.2,bevel:.01,sink:0});await h.pour()
 for(const [x,z] of R.posts){
  q.turn(x,0,z,[[0,1.7,trim],[.4,1.6,'#64728c'],[.8,1.3,iron,METAL],[1.05,1.3,iron,METAL],[1.1,1.05,'#5a6880'],[2.2,.98,gold,METAL],[2.5,.98,gold,METAL],[2.55,.92,'#5a6880'],[3.2,0]],{sides:16})
  // Links as tall as a man climb from each block to the middle of the vault.
  for(let k=0;k<8;k++){const f=k/8,u=x*(1-f*.86),w=z*(1-f*.86),y=3.3+k*1.36;q.add(link,[u,y,w],k%3===1?'#8a93ab':'#6d7690',{kind:METAL,s:[.62,.98,1.15],ry:PI/4*(x*z>0?1:-1)+(k%2)*PI/2,rx:-z/abs(z)*.32,rz:x/abs(x)*.3})}
 }
 for(const [x,z] of [[-11,-11],[11,-11],[-11,11],[11,11]])brazier(q,x,z,'#ffac4a',h.out,{h:1.7,r:.6,s:1.2})
 q.add(hoop,[0,.05,0],gold,{kind:METAL,rx:PI/2,s:[3.4,3.4,.6]});for(let k=0;k<8;k++){const a=k*PI/4;q.gem(sin(a)*3.4,.06,cos(a)*3.4,.2,1.2,hue,{kind:GLOW,glow:1,rx:PI/2,ry:a,sides:4,root:.8})}
 h.out.shafts.push([0,15,0,2.6,0,0,4.6,hue,.24]);return h.finish({dust:'#bcd4ff'})
}

// A bell the size of a barn, hung in a cage of oak above a floor of planks.
async function loft(R,hue,tier,plain){
 const oak=['#94603a','#a36c42','#865632','#ad774a'],stone=['#a88a78','#b69884','#98796a','#c0a48e'],trim='#d8b890'
 const h=new Hall({box:[-16,16,-16,16],hold:R.wall,open:{r:13.1},seed:523,gloss:.35,alt:'#b69884',dim:[.62,.52,.50],
  lamps:[...around(6,11.8,0).map(([x,z])=>[x,2.8,z,'#ffb050',1.25,9]),[0,5,0,'#ffd08a',1.2,13],[0,2,-12,hue,.9,9]]},plain),{q}=h
 q.slab([0,-.09,0],[1,0,0],[0,0,-1],Y,48,48,'#4a3226',{kind:TIMBER,bevel:.01,sink:0});for(let x=-15;x<15;x+=1.05){const l=2*Math.sqrt(max(0,14.8**2-(x+.5)**2));let z=-l/2;while(z<l/2-.2){const n=min(h.r(3,5.5),l/2-z);q.slab([x+.5,h.r(-.012,.012),z+n/2],[0,0,1],[1,0,0],Y,n,1.03,h.pick(oak),{kind:TIMBER,bevel:.03,sink:.06,rough:.004,joint:.3});z+=n}}
 await h.pour()
 h.round(14.6,11.5,{tones:stone,trim,facets:16,course:[.7,1],long:[1.1,2],hole:(u,y,k)=>k%2===0&&y>1.2&&y<8.2&&abs(u-2.85)<1.95});await h.pour()
 for(let k=0;k<16;k+=2){
  // Tall openings with slats, and the evening behind them.
  const a=(k+.5)*TAU/16,x=sin(a)*14.35,z=cos(a)*14.35,U=[cos(a),0,-sin(a)],N=[-sin(a),0,-cos(a)]
  h.arch([x-U[0]*2.1,z-U[2]*2.1],[x+U[0]*2.1,z+U[2]*2.1],7.7,1.9,{tone:trim,key:gold,n:9,w:.7,d:.8});for(let j=0;j<4;j++)q.block([x,1.9+j*.5,z],U,[N[0]*.5,.86,N[2]*.5],[N[0]*.86,-.5,N[2]*.86],4,.42,.09,h.pick(oak),'fbt',wood)
  q.block([x,1.35,z],U,Y,N,4.6,.4,.9,trim,'ft',{bevel:.07})
 }
 for(const [x,z,a] of around(8,13.6,0)){h.limb([[x,0,z],[x*.98,8,z*.98],[x*.7,12.4,z*.7],[x*.1,14.6,z*.1]],.42,.34,oak[1],TIMBER,{rings:8,sides:4});h.limb([[x*.99,6,z*.99],[x*.66,11.6,z*.66]],.2,.2,oak[2],TIMBER,{rings:2,sides:4})}
 for(const [r,y] of [[9.7,11.9],[5.4,13.4]])for(let k=0;k<8;k++){const a=k*TAU/8,b=a+TAU/8;h.limb([[sin(a)*r,y,cos(a)*r],[sin(b)*r,y,cos(b)*r]],.24,.24,oak[k%2],TIMBER,{rings:2,sides:4})}
 await h.pour()
 for(const [x,z] of R.posts){q.box(x,.35,z,1.7,.7,1.7,'#8c7264',PI/4,{bevel:.1});q.box(x,4.6,z,1,8,1,oak[2],PI/4,{...wood,bevel:.08});for(const y of [.95,3.1,7.8])q.box(x,y,z,1.12,.3,1.12,iron,PI/4,metal);lantern(q,x*.8,3.3,z*.8,'#ffb850',h.out,1.2);h.limb([[x,3.2,z],[x*.8,4.55,z*.8]],.07,.05,iron,METAL,{rings:3,sides:5})}
 for(const s of [-1,1]){h.limb([[s*4.7,8.4,-4.7],[s*4.7,8.4,4.7]],.42,.42,oak[1],TIMBER,{rings:2,sides:4});h.limb([[-4.7,8.8,s*4.7],[4.7,8.8,s*4.7]],.42,.42,oak[1],TIMBER,{rings:2,sides:4})}
 // The great bell. spire.js swings it when it tolls.
 h.bell=new T.Object3D();h.bell.position.set(0,12.6,0);h.group.add(h.bell)
 h.part(p=>{p.turn(0,-7.1,0,[[0,3.5,gold,METAL],[.1,3.75,'#d89a4a',METAL],[.45,3.55,gold,METAL],[.7,3.15,'#c88a44',METAL],[1.6,2.7,gold,METAL],[1.8,2.72,'#c88a44',METAL],[3.6,2.2,gold,METAL],[3.8,2.24,'#d89a4a',METAL],[4.7,1.8,'#c88a44',METAL],[5.4,.9,gold,METAL],[5.7,.4,gold,METAL],[7.1,.3]],{sides:24});p.turn(0,-7.05,0,[[.0,3.5,'#3a2418',METAL],[3,2.3,'#2a1a18'],[4.6,0]],{sides:16});p.turn(0,-7.9,0,[[0,.2,iron,METAL],[.4,.66,iron,METAL],[.9,.5,iron,METAL],[1.2,.14,iron,METAL],[4,.12]],{sides:10})
  for(let k=0;k<8;k++){const a=k*PI/4;p.gem(sin(a)*2.66,-4.9,cos(a)*2.66,.26,.95,hue,{kind:GLOW,glow:1.1,ry:a,sides:4,root:.8})}},h.bell)
 for(const [x,z,a] of around(8,10.8,.5))q.turn(x,8.6,z,[[0,.6,gold,METAL],[.15,.62,'#c88a44',METAL],[.9,.4,gold,METAL],[1.15,.12,iron,METAL],[4,.05]],{sides:12})
 h.out.shafts.push([-9,8,-9,1.6,-2,-3,3.2,'#ffc47a',.26],[10,8,-7,1.5,4,-1,3,'#ffc47a',.22]);h.out.lights.push([0,5.2,0,'#ffc070',1.6])
 return h.finish({dust:'#ffdca0',sky:{top:'#4a4a92',haze:'#ffab72',low:'#8a5a86',cloud:1,sun:'#ff9a4a'}})
}

// Two storeys of books, ladders on rails, and planets turning under the roof.
async function library(R,hue,tier,plain){
 const oak=['#7d4c30','#8b5838','#6e4229'],stone=['#57548c','#65629c','#4b487c','#706cab'],trim=gold
 const h=new Hall({box:[-12,12,-17,17],hold:R.wall,open:{x:9.6,z:14.9},seed:907,gloss:.8,alt:'#706cab',dim:[.46,.40,.58],
  lamps:[...[-10,-2,6].flatMap(z=>[[-8,2.4,z,'#ffc070',1.4,8],[8,2.4,z,'#ffc070',1.4,8]]),[0,4,-13.5,hue,2,12],[0,6,2,'#ffd890',.9,14]]},plain),{q}=h
  // The camera may stand outside, since walls are open from behind. The floor runs on under it.
 q.slab([0,-.09,0],[1,0,0],[0,0,-1],Y,40,50,'#211d38',{bevel:.01,sink:0})
 h.paving({rects:[[-10.6,10.6,-15.8,15.8]]},{tones:['#4c4a80','#5a588f','#434172','#64619c'],trim})
 // A carpet with a gold edge runs to the window.
 q.slab([0,.02,0],[0,0,1],[1,0,0],Y,29,3.6,'#7c2f52',{...cloth,sink:0});for(const s of [-1,1])q.slab([s*1.65,.03,0],[0,0,1],[1,0,0],Y,29,.16,gold,{...metal,sink:0});await h.pour()
 for(const s of [-1,1]){
  h.wall(s<0?[-10.6,15.8]:[10.6,-15.8],s<0?[-10.6,-15.8]:[10.6,15.8],13,{tones:stone,trim:'#8f7a52',foot:9.4,course:[.8,1.1],plinth:false})
  for(let b=0;b<8;b++){const z=-13.8+b*3.95,x=s*10.35
   for(const e of [-1.95,1.95])q.block([x-s*.28,4.7,z+e],[0,0,s],Y,[-s,0,0],.26,9.4,1,oak[2],'flr',wood)
   for(let r=0;r<8;r++){const y=.55+r*1.1+(r>3?.25:0);q.block([x-s*.28,y,z],[0,0,s],Y,[-s,0,0],3.7,.12,.95,oak[1],'ft',wood);let u=-1.7;while(u<1.6){const w=h.r(.16,.42),l=h.r(.55,.86);if(h.rnd()<.93)q.block([x-s*.34+h.r(-.05,.05),y+.06+l/2,z+u+w/2],[0,0,s],Y,[-s,0,0],w-.02,l,.5,h.pick(bookHues),h.rnd()<.5?'ft':'f',{...cloth,bevel:.03});u+=w}}
   if(b%3===2)await h.pour()
  }
  // A gallery half way up, with a rail and ladders.
  q.block([s*9.3,4.85,0],[0,0,1],Y,[-s,0,0],31.4,.24,1.5,oak[0],'fu',wood);h.limb([[s*8.6,5.85,-15.6],[s*8.6,5.85,15.6]],.06,.06,gold,METAL,{rings:2,sides:5});for(let k=0;k<17;k++)q.turn(s*8.6,4.95,-15.4+k*1.93,[[0,.07,gold,METAL],[.3,.04,gold,METAL],[.9,.06]],{sides:5})
  for(const z of [-4,11]){for(const e of [-.35,.35])h.limb([[s*7.9,0,z*s+e],[s*8.6,5.6,z*s+e]],.06,.06,oak[1],TIMBER,{rings:2,sides:4});for(let k=1;k<10;k++)h.limb([[s*(7.9+k*.07),k*.56,z*s-.35],[s*(7.9+k*.07),k*.56,z*s+.35]],.035,.035,oak[1],TIMBER,{rings:2,sides:4})}
 }
 await h.pour()
 // The north window: tall coloured glass round a many-pointed star.
 for(const z of [-15.8,15.8]){const s=z<0?1:-1,w=h.wall(z<0?[-10.6,z]:[10.6,z],z<0?[10.6,z]:[-10.6,z],13,{tones:stone,trim:'#8f7a52'});if(z>0){q.block([0,1.9,15.6],[-1,0,0],Y,[0,0,-1],3.4,3.8,.3,oak[2],'f',wood);h.arch([-1.9,15.5],[1.9,15.5],3.6,1.6,{tone:gold,n:9,w:.5,d:.6,kind:METAL})}}
 for(let i=-3;i<4;i++)for(let j=0;j<7;j++){const x=i*1.12,y=2.5+j*1.25,d=hypot(x,y-6.6);if(d<1.9||abs(x)>3.8)continue;q.slab([x,y,-15.62],[1,0,0],Y,[0,0,1],1.05,1.18,[hue,'#5a7cff','#c06aff','#ffb84a','#4ad0d8'][(i*3+j*2+30)%5],{kind:GLOW,glow:d<3?.95:.62,bevel:.05,sink:.02})}
 for(let k=0;k<12;k++){const a=k*TAU/12;q.gem(0,6.6,-15.6,.42,k%2?1.4:2.1,k%2?'#ffe6a0':hue,{kind:GLOW,glow:1.2,rz:a,sides:4,root:.9})}
 for(let i=-2;i<3;i++)for(let j=0;j<2;j++){const x=i*1.12,y=11.25+j*.95;if(abs(i)+j>2)continue;q.slab([x,y,-15.62],[1,0,0],Y,[0,0,1],1.05,.9,j?hue:'#ffb84a',{kind:GLOW,glow:.7,bevel:.05,sink:.02})}
 q.slab([0,6.6,-15.66],[1,0,0],Y,[0,0,1],3.6,3.6,'#241c4a',{bevel:.05});for(const s of [-1,1])for(let j=0;j<8;j++)q.block([s*4.2,2.3+j*1.05,-15.5],[1,0,0],Y,[0,0,1],.5,1,.5,j%2?gold:'#8f7a52','flr',metal);for(const y of [1.75,2.0])q.box(0,y,-15.4,9.6-(y-1.75)*4,.25,.9,'#8f7a52',0,{bevel:.05})
 h.arch([-4.2,-15.5],[4.2,-15.5],10.2,2.9,{tone:gold,key:hue,n:15,w:.55,d:.55,kind:METAL});await h.pour()
 for(const [x,z] of R.posts){q.turn(x,0,z,[[0,1.05,trim,METAL],[.25,1,'#4b487c'],[.6,.72,trim,METAL],[.75,.6,'#706cab'],[5.6,.5,trim,METAL],[5.8,.7,trim,METAL],[5.95,.5,'#706cab'],[10.8,.46,trim,METAL],[11.1,.9,trim,METAL],[11.6,1.2,'#4b487c'],[12.6,1.3]],{sides:14});h.arch([x,z],[x,z+(z<8?8:7.4)],11.4,1.4,{tone:'#65629c',key:gold,n:9,w:.6,d:.7})}
 for(let z=-15;z<16;z+=2.2)for(let k=0;k<9;k++){const t=(k+.5)*PI/9-PI/2,x=sin(t)*10.6,y=12.4+cos(t)*3.4;q.slab([x,y,z],[cos(t),-sin(t)*.35,0],[0,0,1],[-sin(t)*.5,-cos(t),0],3.7,2.16,h.pick(stone),{bevel:.08,sink:.08})}
 await h.pour()
 for(const [x,z] of [[-8,-10],[8,-10],[-8,-2],[8,-2],[-8,6],[8,6]])lantern(q,x*.94,3.2,z+.2,'#ffc468',h.out,1.3)
 const hub=h.part(p=>p.add(ball,[0,0,0],'#ffc64a',{kind:GLOW,glow:1.5,s:.8}));hub.position.set(0,9.4,0)
 for(const [k,[r,s,c]] of [[2.1,.28,'#7fd0ff'],[3.2,.42,'#ff8a6a'],[4.3,.34,'#8ff0b8']].entries()){const o=h.part(p=>{p.add(new T.TorusGeometry(r,.05,5,40).rotateX(PI/2),[0,0,0],gold,{kind:METAL});p.add(ball,[0,0,r],c,{kind:CRYSTAL,glow:1.3,s})});o.position.set(0,9.4,0);o.rotation.x=[.16,-.12,.1][k];h.turning.push([o,.34-k*.09])}
 h.out.lights.push([0,9.4,0,'#ffd070',2.4],[0,6.6,-15,hue,3]);h.out.shafts.push([0,8.5,-15,2.4,0,-7,4.4,hue,.26])
 return h.finish({dust:'#e8d0ff'})
}

// A glasshouse with its panes long gone. Everything planted here kept growing.
async function garden(R,hue,tier,plain){
 const stone=['#b8b49a','#c6c2a8','#a8a48a','#d0ccb2'],leaf=['#4f9a3c','#66b048','#3f8636','#7cc052'],bloom=[hue,'#ff8ac0','#ffd86a']
 const h=new Hall({box:[-18,18,-18,18],hold:circle(16.4),open:{r:13.2,low:.14},seed:1201,gloss:.3,moss:'#5e8a3c',grown:-.06,alt:'#c6c2a8',dim:[.46,.50,.47],lamps:[...around(5,11,0).map(([x,z])=>[x,2.4,z,'#fff0b0',.7,8]),[0,4,0,'#fff6d0',.5,14]]},plain),{q}=h
 h.paving({R:12.4},{tones:['#b4b096','#c4c0a6','#a4a086','#cfcbb0'],trim:'#8fae6a',ring:'#7fa858',inlay:[4.6]});await h.pour()
 q.turn(0,0,0,[[.1,12.6,'#4f8438',LEAF],[.101,21]],{sides:32})
 // Beds all round, thick with ferns and flowers.
 q.turn(0,-.02,0,[[0,12.3,'#4a7a34',LEAF],[.12,12.9,'#5c8e3c',LEAF],[.32,15,'#4f8438',LEAF],[.5,17,'#3f7030',LEAF],[-.6,17.4]],{sides:40})
 for(let k=0;k<150;k++){const a=k*2.4,r=h.r(12.9,16.4),x=sin(a)*r,z=cos(a)*r,s=h.r(.4,1.05);q.add(pebble,[x,.35+s*.25,z],h.pick(leaf),{kind:LEAF,s:[s,s*.7,s],ry:k,fine:k%3===2});if(k%2)for(let j=0;j<2;j++)q.gem(x+h.r(-.4,.4),.65+s*.4,z+h.r(-.4,.4),.17,.34,h.pick(bloom),{kind:LEAF,rx:h.r(-.5,.5),root:.8})}
 await h.pour()
 h.round(16.6,2.2,{tones:stone,trim:'#d8d4ba',facets:20,course:[.5,.8],long:[1,2]})
 // White iron ribs rise to a crown, with a few panes still in place.
 const N=20;for(let k=0;k<N;k++){const a=k*TAU/N,s=sin(a),c=cos(a),p=(r,y)=>[s*r,y,c*r];h.limb([p(16.6,2),p(16.4,6),p(14,10.6),p(9.4,14.2),p(3,16)],.2,.13,'#e6ece4',METAL,{rings:10,sides:5});const b=(k+1)*TAU/N;for(const [r,y] of [[16.4,6],[14,10.6],[9.4,14.2],[3,16]])h.limb([p(r,y),[sin(b)*r,y,cos(b)*r]],.1,.1,'#d4dcd0',METAL,{rings:2,sides:4})
  if(k%3===0){const m=(k+.5)*TAU/N;q.slab([sin(m)*16.2,4.1,cos(m)*16.2],[cos(m),0,-sin(m)],Y,[-sin(m),0,-cos(m)],4.6,3.6,['#9fe0d0','#bfe8f0','#d8f0c0'][k%9/3],{kind:CRYSTAL,glow:.8,bevel:.05,sink:.02})}}
 await h.pour()
 for(const [x,z] of R.posts){const n=q.rnd()*6
  for(let k=0;k<4;k++){const a=k*TAU/4+n;h.limb([[x+sin(a)*1.3,.02,z+cos(a)*1.3],[x+sin(a)*.4,.8,z+cos(a)*.4],[x+sin(a+1)*.32,3,z+cos(a+1)*.32],[x+sin(a+2)*.4,5.6,z+cos(a+2)*.4],[x+sin(a+2.2)*2.2,7.4,z+cos(a+2.2)*2.2]],.36,.12,k%2?'#8a6a4c':'#77583e',TIMBER,{rings:10,sides:6})}
  for(let k=0;k<13;k++){const a=k*2.4,r=k?h.r(.8,3):0;q.add(ball,[x+sin(a)*r,7.6+h.r(-.5,.9),z+cos(a)*r],k%4===3?bloom[k%3]:h.pick(leaf),{kind:LEAF,s:[h.r(1,1.7),h.r(.6,1),h.r(1,1.6)],ry:k})}
  for(let k=0;k<5;k++){const a=k*1.3+n,r=h.r(1.2,2.6),u=x+sin(a)*r,w=z+cos(a)*r,l=h.r(1.2,2.8);h.limb([[u,7.2,w],[u+.1,7.2-l*.5,w],[u,7.2-l,w]],.04,.02,'#5f8a3c',TIMBER,{rings:3,sides:4});q.gem(u,7-l,w,.2,.42,bloom[k%3],{kind:LEAF,rx:PI,root:.8})}}
 for(const [x,z] of around(5,11.2,0)){lantern(q,x,2.6,z,'#ffeaa0',h.out,.4);h.limb([[x*1.09,0,z*1.09],[x*1.07,2.6,z*1.07],[x*1.03,3.3,z*1.03],[x,3,z]],.1,.05,'#e6ece4',METAL,{rings:8,sides:6})}
 h.out.shafts.push([-7,14,-6,2.2,-2,-2,4.4,'#fff4c0',.22],[6,14,-9,1.8,4,-4,3.6,'#fff4c0',.2])
 return h.finish({dust:'#ffd0e4',sky:{top:'#2f78c8',haze:'#74b4cc',low:'#5890b4',cloud:.9}})
}

// A covered walk above the clouds. The south wind has had the banners for years.
async function walkway(R,hue,tier,plain){
 const stone=['#c2c6d6','#d0d4e2','#b0b5c8','#dadeea'],trim='#eef0f6'
 const h=new Hall({box:[-13,13,-18,18],hold:box(12,17),seed:1709,gloss:.6,alt:'#d0d4e2',dim:[.34,.39,.55],lamps:[...[-12,-4,4,12].flatMap(z=>[[-8,3,z,hue,.6,7],[8,3,z,hue,.6,7]]),[0,4,-14,'#fff0c8',.4,10]]},plain),{q}=h
 h.paving({rects:[[-10.6,10.6,-15.4,15.4]]},{tones:['#a9aec2','#b8bdd0','#9ca1b8','#c4c8da'],trim});q.box(0,-1,0,21.6,1.9,31.2,'#7c8298',0,{bevel:.1});await h.pour()
 for(const s of [-1,1]){
  // Broken rail, then nothing.
  for(let k=0;k<15;k++){if((k*7+s)%5===2)continue;const z=-14.6+k*2.1;q.turn(s*10.1,0,z,[[0,.34,trim],[.2,.2,h.pick(stone)],[.6,.28,h.pick(stone)],[1,.16,trim],[1.1,.3,trim],[1.3,.3,trim],[1.32,0]],{sides:9});if((k*7+s)%5!==1)q.block([s*10.1,1.2,z+1.05],[0,0,1],Y,[-s,0,0],2.1,.24,.5,trim,'fbt',{bevel:.05})}
  for(let k=0;k<5;k++){const z=-12+k*6;if(k<4)h.arch([s*6.2,z-.0],[s*6.2,z+6],6.6,2.4,{tone:'#d0d4e2',key:gold,n:11,w:.75,d:1.1})}
  for(let k=0;k<4;k++){const z=[-9,-3,3,9][k];h.banner(s*8.6,7.4,z,s*-PI/2,4.2,1.5,k%2?'#2f4a8c':'#8c2f4e',gold,hue)}
 }
 for(const [x,z] of [...R.posts,[-6.2,15,1],[6.2,15,1],[-6.2,-15,1],[6.2,-15,1]])q.turn(x,0,z,[[0,1.15,trim],[.3,1.1,h.pick(stone)],[.55,.78,gold,METAL],[.7,.68,stone[1]],[2.6,.64,stone[0]],[4.6,.58,stone[1]],[6.1,.56,gold,METAL],[6.3,.8,trim],[6.6,1.15,trim],[7,1.2]],{sides:16})
 await h.pour()
 // Half the roof is still up. Its ribs cross the rest.
 for(const z of [-15,-9,-3,3,9,15]){h.arch([-6.2,z],[6.2,z],7,4.4,{tone:'#c2c6d6',key:gold,n:13,w:.8,d:1})}
 for(const [a,b] of [[-15,-9],[3,9]])for(let k=0;k<11;k++){const t=(k+.5)*PI/11-PI/2;for(let v=a;v<b;v+=2){if(h.rnd()<.2)continue;q.block([sin(t)*6.4,7.5+cos(t)*4.5,v+1],[cos(t),-sin(t)*.7,0],[0,0,1],[sin(t),cos(t),0],2,1.98,.3,h.pick(stone),'fb',{bevel:.07})}}
 await h.pour()
 // Gates at both ends, and other towers standing in the cloud.
 for(const s of [-1,1]){for(const e of [-1,1]){q.box(e*8.4,4.6,s*15.6,4.6,9.2,1.6,'#b0b5c8',0,{bevel:.12});q.gem(e*8.4,9.2,s*15.6,1.5,4.2,'#5a6fae',{kind:METAL,sides:6,neck:.05,root:.9})}h.arch([-5.4,s*15.6],[5.4,s*15.6],6.2,3.4,{tone:'#d0d4e2',key:hue,n:15,w:1.1,d:1.5});for(let j=0;j<3;j++)q.box(0,.14+j*.28,s*(16.2+j*.5),9-j*1.6,.29,2.6-j*.7,trim,0,{bevel:.06});q.turn(0,.8,s*17,[[0,1,gold,METAL],[.2,.9,stone[0]],[.4,.6,stone[1]],[1.3,.5,gold,METAL],[1.5,1,gold,METAL],[1.6,0]],{sides:12});q.gem(0,2.5,s*17,.8,3.4,hue,{glow:1.6,root:.7});h.out.lights.push([0,4,s*17,hue,1.5])
  for(const e of [-1,1]){h.limb([[e*1.2,1.4,s*17],[e*3.4,2.6,s*17],[e*4.4,5,s*17],[e*3.2,7.4,s*17]],.34,.06,gold,METAL,{rings:12,sides:6});h.limb([[e*1.2,1.8,s*17],[e*2.4,3.2,s*17],[e*2.8,5,s*17],[e*2,6.4,s*17]],.22,.05,gold,METAL,{rings:10,sides:6})}}
 for(const [x,z,k] of [[-44,-30,1.3],[38,-52,1.6],[-30,-78,1.9],[52,-8,1.1],[-58,20,1.5],[40,42,1.3]]){q.turn(x,-40,z,[[0,7*k,'#8c93b4'],[34,4.4*k,'#a2a8c6'],[36,5.4*k,'#b4bad4'],[40,5.2*k,'#b4bad4'],[40.4,5.8*k,'#5a6fae',METAL],[40+15*k,0]],{sides:10});for(let j=0;j<5;j++){const a=j*TAU/5;q.box(x+sin(a)*4.7*k,-7,z+cos(a)*4.7*k,.9,2.4,.4,'#ffd890',a,{kind:GLOW,glow:1})}}
 h.out.shafts.push([-10,11,6,2,-1,3,4,'#fff0d0',.2],[-10,11,-6,2,-1,-8,4,'#fff0d0',.18])
 return h.finish({dust:'#dce8ff',sky:{top:'#3c5cb0',haze:'#7298d8',low:'#5674b4',cloud:1,sun:'#ffd8a0'}})
}

// The top of the tower: an open ring under the stars, held in eight great claws.
async function crown(R,hue,tier,plain){
 const stone=['#4e4a78','#5c5888','#423e6a','#686496'],trim=gold
 const h=new Hall({box:[-19,19,-19,19],hold:circle(18),seed:2203,gloss:.9,alt:'#5c5888',dim:[.52,.50,.78],lamps:[...around(8,13.5,.5).map(([x,z],k)=>[x,2,z,k<tier?hue:'#8f8ac0',1.1,8]),[0,5,0,hue,1.6,14]]},plain),{q}=h
 h.paving({R:16.2},{tones:['#56527f','#64608f','#4a4672','#706c9e'],trim,ring:trim,ringKind:METAL,inlay:[4.6,9.8,14.6]});await h.pour()
 for(let k=0;k<8;k++){const a=(k+.5)*TAU/8,s=sin(a),c=cos(a);for(const [w,l,y,t] of [[1.5,4.4,.035,trim],[1,3.3,.05,k<tier?hue:'#7c78b0']])q.add(new T.CircleGeometry(1,4).rotateX(-PI/2),[s*7.2,y,c*7.2],t,{kind:t===hue?GLOW:METAL,glow:.9,s:[w*.6,1,l*.5],ry:a})}
 q.turn(0,-5,0,[[0,11,'#38345c'],[2.6,15.4,'#423e6a'],[4,16.8,trim,METAL],[4.4,17.1,'#4e4a78'],[4.9,17.1,trim,METAL],[5.0,16.2]],{sides:40})
 // A broken parapet, so the drop is never far away.
 for(let k=0;k<32;k++){if(k%4===3)continue;const a=(k+.5)*TAU/32;q.block([sin(a)*16.6,.65,cos(a)*16.6],[cos(a),0,-sin(a)],Y,[-sin(a),0,-cos(a)],2.9,1.3,.9,h.pick(stone),'fbtlr',{bevel:.1});if(k%2)q.block([sin(a)*16.6,1.75,cos(a)*16.6],[cos(a),0,-sin(a)],Y,[-sin(a),0,-cos(a)],1.5,.95,.8,h.pick(stone),'fbtlr',{bevel:.1})}
 await h.pour()
 for(const [x,z,a] of around(8,17,.5)){const s=sin(a),c=cos(a),p=(r,y)=>[s*r,y,c*r];h.limb([p(16.6,-3),p(19.6,3),p(19.4,9),p(15.6,14.6),p(9.6,17.2),p(5,16.2)],1.15,.12,'#7a74b0',METAL,{rings:18,sides:8,bands:4});h.limb([p(17.7,-2),p(20.8,3.4),p(20.5,9.4),p(16.4,15.4),p(10,18.2)],.4,.1,trim,METAL,{rings:12,sides:5});q.gem(...p(18.2,8.6),.6,2,k8(a,tier)?hue:'#8f8ac0',{glow:1.4,rx:-c*.4,rz:s*.4})}
 await h.pour()
 for(const [x,z] of R.posts){q.turn(x,0,z,[[0,1.3,trim,METAL],[.3,1.2,'#423e6a'],[.55,.95,trim,METAL],[.7,.86,'#5c5888'],[2.5,.8,'#686496'],[2.6,1,trim,METAL],[2.9,1.05,trim,METAL],[3,.7,'#2a2438'],[2.9,0]],{sides:8});q.gem(x,3,z,.42,1.6,hue,{glow:1.7,root:.7});h.out.lights.push([x,3.7,z,hue,1.2])}
 const heart=h.part(p=>{for(const r of [0,PI])p.gem(0,0,0,1.5,3.6,hue,{glow:1.8,rx:r,root:.9,neck:.12});for(let k=0;k<8;k++){const a=k*PI/4;p.gem(sin(a)*2.8,-.6,cos(a)*2.8,.28,1.3,k<tier?hue:'#8f8ac0',{glow:1.5})}});heart.position.set(0,12.4,0);h.turning.push([heart,.22])
 for(const [r,v,x] of [[4.4,.16,.3],[5.6,-.12,-.26]]){const o=h.part(p=>{p.add(new T.TorusGeometry(r,.1,5,48).rotateX(PI/2),[0,0,0],trim,{kind:METAL});for(let k=0;k<12;k++){const a=k*TAU/12;p.box(sin(a)*r,0,cos(a)*r,.16,.44,.36,k%3?trim:hue,a,k%3?metal:{kind:GLOW,glow:1.2})}});o.position.set(0,12.4,0);o.rotation.x=x;h.turning.push([o,v])}
 for(const [x,z,k,y] of [[-40,-46,1.2,-6],[34,-60,1.5,2],[-64,-8,1,4],[56,6,1.1,-4],[20,58,1.4,0]]){q.turn(x,y-9*k,z,[[0,0,'#38345c'],[6*k,4*k,'#4e4a78'],[9*k,6*k,'#6a8a5a',LEAF],[9.6*k,4*k,'#7a9a62',LEAF],[9.8*k,0]],{sides:9});q.gem(x,y+.4*k,z,1.2*k,6*k,hue,{glow:1.2})}
 h.out.lights.push([0,12.4,0,hue,5]);h.out.shafts.push([0,12,0,1.4,0,0,3.6,hue,.24])
 return h.finish({dust:hue,sky:{top:'#0c0a30',haze:'#5a4a9a',low:'#3a3478',stars:1.2,cloud:.9,sun:'#7a5ad0'}})
}
const k8=(a,tier)=>round(a/TAU*8)<tier

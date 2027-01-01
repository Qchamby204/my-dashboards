// What stands in each dungeon once vault.js has laid the stone: goods, lamps, roots,
// machines and the one great sight each keeper guards. Nothing here changes where a
// hero can walk. cellar.js and delve.js hand over their plan and their moving parts.
import * as T from './three.js'
import {request} from './sculpt.js'
import {TOWN} from './hamlet.js'
import {openKit,Joiner,thin} from './joiner.js'
import {horn,sheet} from './carve.js'
import {flesh} from './flesh.js'
import {paintTile} from './water.js'
import {lightField,stoneMaterial,lampKit,lit,Quarry,layShell,layFloor,air,settle,ROCK,TIMBER,METAL,GLOW,CRYSTAL,LEAF} from './vault.js'
const {PI,sin,cos,abs,max,min,hypot,sqrt,floor,ceil,round,atan2}=Math,TAU=PI*2
const oak='#8a5a38',bark='#5d4130',iron='#5a6178',gold='#e0a848',cream='#f0dfba'
const ball=new T.IcosahedronGeometry(1,2),pebble=new T.IcosahedronGeometry(1,1),ring=new T.TorusGeometry(1,.09,7,28),tube=new T.CylinderGeometry(1,1,1,10)
const link=new T.TorusGeometry(1,.17,4,8),stud=new T.OctahedronGeometry(1,0)
ball.userData.far=new T.IcosahedronGeometry(1,1);pebble.userData.far=new T.IcosahedronGeometry(1,0);ring.userData.far=new T.TorusGeometry(1,.1,4,12);tube.userData.far=new T.CylinderGeometry(1,1,1,5)

// The parts that move keep their own object. Its old shape goes and a new one hangs from it.
const none=new T.BufferGeometry();none.setAttribute('position',new T.Float32BufferAttribute([],3))
function reshape(o,material,make){
 const q=new Quarry(31);q.near='one';make(q);o.geometry.dispose();o.geometry=none;return q.raise(o,material,{name:'part',cast:true})
}
function root(q,points,r0,r1,tone=bark,o={}){
 const rings=o.rings??max(5,points.length*3),sides=o.sides??7,g=horn(points,r0,r1,{rings,sides});g.userData.far=horn(points,r0,r1,{rings:max(3,ceil(rings/2)),sides:4});q.add(g,[0,0,0],tone,{kind:TIMBER,...(o.fine?{fine:true}:{})});g.dispose();g.userData.far.dispose()
}
function lantern(q,x,y,z,hue,out,drop=1.3){
 q.turn(x,y+.36,z,[[0,.05,iron,METAL],[drop,.03]],{sides:5});q.turn(x,y+.2,z,[[0,.27,iron,METAL],[.07,.25,iron,METAL],[.2,.06,iron,METAL],[.24,0]],{sides:6});q.turn(x,y-.3,z,[[0,.1,iron,METAL],[.06,.25,iron,METAL],[.1,.25,iron,METAL],[.1,.0]],{sides:6})
 for(let k=0;k<4;k++){const a=k*PI/2+.4;q.box(x+sin(a)*.21,y,z+cos(a)*.21,.045,.46,.045,iron,a,{kind:METAL,bevel:.01,sink:.01})}
 q.turn(x,y-.2,z,[[0,.1,hue,GLOW,1.25],[.18,.15,hue,GLOW,1.7],[.38,.08,hue,GLOW,1.4],[.4,0]],{sides:8});out.lights.push([x,y,z,hue,.85])
}
function brazier(q,x,z,hue,out,{h=1.7,r=.5,tone=iron,s=1}={}){
 for(let k=0;k<3;k++){const a=k*TAU/3+x;q.add(horn([[x+sin(a)*.55*s,.02,z+cos(a)*.55*s],[x+sin(a)*.2*s,h*.45,z+cos(a)*.2*s],[x+sin(a)*.42*s,h+.12,z+cos(a)*.42*s]],.07*s,.035*s,{rings:7,sides:5}),[0,0,0],tone,{kind:METAL})}
 q.turn(x,h-.25,z,[[0,.1,tone,METAL],[.12,r*.7*s,tone,METAL],[.36,r*s,gold,METAL],[.44,r*1.06*s,gold,METAL],[.45,r*.86*s,'#2a1a18',ROCK],[.38,0]],{sides:14})
 for(let k=0;k<6;k++)q.add(pebble,[x+sin(k*2.4)*.24*s,h+.14,z+cos(k*2.4)*.24*s],hue,{kind:GLOW,glow:k%2?1.2:.55,s:[.14*s,.1*s,.13*s],ry:k})
 out.flames.push([x,h+.1,z,hue,1.15*s]);out.lights.push([x,h+.6,z,hue,1.25*s])
}
function jar(q,x,y,z,tone){q.turn(x,y,z,[[0,.13,tone,CRYSTAL,1],[.05,.17,tone,CRYSTAL,1],[.27,.17,tone,CRYSTAL,1],[.35,.1,cream,LEAF],[.4,.13,cream,LEAF],[.45,.1,cream,LEAF],[.46,0]],{sides:8})}
function shelf(q,x,z,a,n=3,seed=0){
 const c=cos(a),s=sin(a),at=(u,h,v)=>[x+u*c+v*s,h,z+v*c-u*s],o={kind:TIMBER,bevel:.025,sink:.02,rough:.004}
 for(const e of [-1.5,0,1.5])for(const v of [-.34,.34])q.box(...at(e,1.6,v),.14,3.2,.14,bark,a,o)
 for(let j=0;j<=n;j++){q.box(...at(0,.52+j*.92,0),3.3,.09,.86,oak,a,o);if(j<n)for(let i=0;i<7;i++){if(q.rnd()<.2)continue;const [X,Y,Z]=at(-1.28+i*.42+q.range(-.05,.05),.57+j*.92,q.range(-.12,.14));jar(q,X,Y,Z,['#e0602c','#f0b43a','#8fb03c','#b46ad8','#e8904a'][(i*3+j+seed)%5])}}
 q.box(...at(0,3.36,0),3.5,.1,.96,oak,a,o)
}
function sack(q,x,z,s=1){q.add(ball,[x,.34*s,z],'#c8a874',{kind:LEAF,s:[.46*s,.4*s,.42*s],rz:.12,ry:x*3});q.turn(x+.03,.62*s,z,[[0,.2*s,'#c8a874',LEAF],[.12*s,.09*s,'#9a7040',LEAF],[.18*s,.09*s,'#d8bc8a',LEAF],[.32*s,.2*s]],{sides:8})}
function mushroom(q,x,y,z,h,r,cap,lean=0){
 q.turn(x,y,z,[[0,r*.3,'#e8f4ea',LEAF],[h*.3,r*.2,'#e8f4ea',LEAF],[h,r*.17]],{sides:8,lean})
 q.turn(x+lean*h,y+h-.02,z,[[r*.02,r*.18,cap,GLOW,.5],[-r*.05,r*.92,cap,GLOW,.75],[r*.04,r,cap,GLOW,1.05],[r*.28,r*.86,cap,GLOW,.9],[r*.52,r*.5,cap,GLOW,1.1],[r*.62,0]],{sides:14})
}
function letter(q,x,y,z,a,o={}){q.box(x,y+.02,z,.46,.025,.32,cream,a,{kind:LEAF,bevel:.012,sink:.01,...o});q.turn(x,y+.03,z,[[0,.06,'#c8382a',CRYSTAL],[.025,.05,'#c8382a',CRYSTAL],[.03,0]],{sides:7})}
function chestLook(q,tone=oak,trim=gold){
 const o={kind:TIMBER,bevel:.03,sink:.03};q.box(0,.4,0,1.5,.74,.95,tone,0,o)
 // The lid is half a barrel, bound with metal.
 for(let k=0;k<6;k++){const t=(k+.5)*PI/6-PI/2;q.block([0,.78+cos(t)*.32,sin(t)*.44],[1,0,0],[0,-sin(t),cos(t)],[0,cos(t),sin(t)],1.52,.26,.1,tone,'flr',o)}
 for(const e of [-.62,0,.62]){q.box(e,.41,0,.15,.82,1.02,trim,0,{kind:METAL,bevel:.02,sink:.02});for(let k=0;k<6;k++){const t=(k+.5)*PI/6-PI/2;q.block([e,.79+cos(t)*.35,sin(t)*.47],[1,0,0],[0,-sin(t),cos(t)],[0,cos(t),sin(t)],.16,.28,.08,trim,'flr',{kind:METAL,bevel:.02,sink:.02})}}
 q.box(0,.7,.5,.34,.38,.1,trim,0,{kind:METAL,bevel:.04,sink:.04});q.gem(0,.6,.52,.09,.2,'#ffd86a',{glow:1.6,kind:GLOW})
}
// Loads the kit's furniture and sets it out once it is here.
async function furnish(scene,field,fill){
 const asset=await request(TOWN);if(!asset)return null
 const kit=lampKit(field,openKit(asset)),j=new Joiner(kit,()=>-9,30);j.frame(0,0,0);fill(j,kit);const g=j.raise(scene,{cast:true});g.name='goods';return {group:g,kit}
}
// One kit piece of its own, for things that break or open.
function piece(kit,name,s=1,y=0){const g=new T.Group();for(const o of kit.parts.get(name)||[]){const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(o.p,3));b.setAttribute('normal',new T.BufferAttribute(o.n,3));b.setAttribute('uv',new T.BufferAttribute(o.u,2));b.setAttribute('color',new T.BufferAttribute(o.c||new Float32Array(o.p.length).fill(1.2),3));b.setIndex(new T.BufferAttribute(o.i,1));g.add(new T.Mesh(b,kit.materials.get(o.m)))}g.scale.setScalar(s);g.position.y=y;return g}
const pierOf=({w=.62,d=.34,base,shaft,cap,kind=ROCK,taper=0})=>(q,[x,z,nx,nz,end,top])=>{
 const U=[nz,0,-nx],Y=[0,1,0],N=[nx,0,nz],b=(y,h,ww,dd,tone,k=ROCK)=>q.block([x+nx*dd/2,y+h/2,z+nz*dd/2],U,Y,N,ww,h,dd,tone,'fblrt'.replace('b',''),{bevel:.07,sink:.05,rough:.012,kind:k})
 b(0,.5,w*1.5,d*1.5,base);b(.5,.22,w*1.25,d*1.25,base);let y=.72;while(y<top-.62){const h=min(q.range(.6,.95),top-.6-y);if(h<.1)break;b(y,h,w,d,typeof shaft==='string'?shaft:shaft[floor(q.rnd()*shaft.length)],kind);y+=h}
 b(top-.62,.2,w*1.2,d*1.25,cap);b(top-.42,.42,w*1.6,d*1.75,cap)
}

// --- The Root Cellar -------------------------------------------------------------------
export function dressCellar(scene,art,{ground,posts,pillars,den}){
 const rects=[[-7,7,0,17],[-2,2,-5.6,0],[-8,8,-33,-5.6],[-10,-8,-23.4,-20.6],[-21,-10,-28,-16],[-2.4,2.4,-42,-33]],hall={x:den.x,z:den.z,r:16.7},stubs=[[-2,2,17,22.4],[-3.1,3.1,-76,-71.4]]
 const plan={rects,hall,stubs},hold=(x,z)=>hypot(x-hall.x,z-hall.z)<hall.r||[...rects,...stubs].some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
 const lamps=[...art.lamps,[0,5,-57,'#ff9a35',1.15,15],[-15.4,3,-25.5,'#ffc066',.8,8]]
 const field=lightField([-24,20,-78,24],hold,lamps,[.20,.21,.30]),stone=stoneMaterial(field,{moss:'#5f7a34',grown:0,gloss:.34}),out={lights:[],flames:[]}
 const style={stone:['#948a94','#a2958f','#837c8c','#a99b8c','#8c8490','#9c8c84'],trim:'#b8a48c',key:'#d2a45c',floor:['#97897f','#a39488','#8a7f7c','#ab9a86','#80797c'],ring:'#c0a884',inlay:[6,13],course:[.5,.8],long:[.75,1.55],spring:4.3,rise:.3,door:3,dome:[5.6,6.6],eye:2.6,rib:true,stubWalls:true,bay:4.6,pier:pierOf({base:'#a89a8a',shaft:['#948a94','#a2958f'],cap:'#b8a48c'})}
 const q=new Quarry(417);layShell(q,plan,style);layFloor(q,plan,style,ground)
 q.raise(scene,stone)
 // Grout and earth under the flags.
 const grout=(x,y,z,w,d)=>q.slab([x,y,z],[1,0,0],[0,0,-1],[0,1,0],w,d,'#3c3438',{bevel:.01,sink:0});for(const [a,b,c,d] of rects)grout((a+b)/2,c===-33?-.5:-.075,(c+d)/2,b-a,d-c);q.turn(hall.x,-.075,hall.z,[[0,0,'#3c3438'],[0,17.4]].reverse().map((r,k)=>k?r:[...r.slice(0,2),'#3c3438']),{sides:30})
 // The stair down from the hatch.
 for(let i=0;i<8;i++)for(const s of [-1,0,1])q.box(s*1.33,.1+i*.4,17.1+i*.6,1.34,.42,.72,['#a89a8a','#b8a894'][i+s&1],0,{bevel:.06,sink:.05,rough:.01})
 q.box(0,5,22.1,4.4,5,.2,'#fff0c8',0,{kind:GLOW,glow:1.5})
 // Storeroom.
 shelf(q,-6.3,8.6,PI/2,3,0);shelf(q,-6.3,4.4,PI/2,3,2);shelf(q,6.3,11,-PI/2,3,1);shelf(q,4.6,.65,0,3,3)
 {const o={kind:TIMBER,bevel:.025,sink:.02};for(const [z,y] of [[7.5,0],[6.75,0]])q.block([5.2,.55,z-.4],[.95,.25,-.18],[-.25,.96,0],[.18,0,.98],3.5,.15,.15,oak,'fblrtu',o);for(let i=0;i<5;i++)q.box(4+i*.65,.28+i*.16,7-i*.12,.12,.1,.9,bark,.15,o);for(let i=0;i<16;i++)q.gem(5+q.range(-1.8,1.4),.02,6.8+q.range(-.6,2.2),q.range(.05,.12),q.range(.06,.2),['#e0602c','#f0b43a','#8fb03c'][i%3],{rx:q.range(-1.2,1.2)})}
 sack(q,-3.6,1.1);sack(q,-3,1.5,.8);sack(q,3.6,15.8,1.1);sack(q,2.9,15.5,.8);sack(q,-19.9,-17.4);sack(q,-19.2,-17,.8)
 for(const [x,y,z] of [[-5.4,3.1,12.6],[5.4,3,4.4],[6.9,2.7,-8.4],[-7.4,2.8,-19.7],[-15.4,3.3,-21.4]])lantern(q,x,y,z,'#ffb24a',out)
 // Roots break in through the vault and run down the walls.
 const down=(x,z,X,Z,r,top=5)=>{const m=q.range(-.5,.5);root(q,[[x*1.02,top,z],[x+(X-x)*.2+m*.3,top*.62,z+(Z-z)*.2+m],[x+(X-x)*.45-m*.3,top*.25,z+(Z-z)*.45],[x+(X-x)*.8,.12,z+(Z-z)*.8],[X,.02,Z]],r,r*.18,q.rnd()<.5?bark:'#7a5540')}
 for(const [x,z,n,t] of [[-6.8,6.5,4,5],[6.8,1.8,5,5],[-6.8,14.6,3,5],[6.8,14.5,3,5],[7.8,-14,4,5],[-7.8,-11,3,5],[7.8,-25,4,5],[-7.8,-30,4,5],[-11,-16.4,3,5],[-20.6,-20,3,5]])for(let k=0;k<n;k++)down(x,z+q.range(-1,1),x-Math.sign(x+(x<-9?15:0))*q.range(1,2.4),z+q.range(-2.4,2.4),q.range(.12,.3),t)
 for(let k=0;k<7;k++){const z=2+k*2.1;root(q,[[-7,q.range(4.4,5.6),z],[-3.5,q.range(6.6,7.6),z+q.range(-1.5,1.5)],[0,q.range(7.2,7.9),z+q.range(-2,2)],[3.6,q.range(6.4,7.2),z+q.range(-1.5,1.5)],[7,q.range(4.4,5.4),z+q.range(-1.5,1.5)]],q.range(.12,.24),.09,k%2?bark:'#7a5540',{rings:12})}
 // Cistern: drum piers, lily stones and glowing caps.
 for(const [x,z] of pillars){const t='#9c9294',b='#b4a490';q.turn(x,-.45,z,[[0,1.1,b],[.62,1.08,b],[.72,.98,b],[.95,.94,b],[1.02,.74,'#5a525c'],[1.06,.78,t],[2.1,.76,'#5a525c'],[2.15,.79,t],[3.2,.76,'#5a525c'],[3.25,.78,t],[4.3,.75,'#5a525c'],[4.36,.88,b],[4.6,1.0,b],[4.8,1.02,b],[4.9,.9,t],[5.5,1.15,t],[8.3,1.7]],{sides:16})
  if((x>0)===(z<-15))for(let k=0;k<4;k++){const a=k*1.7+x;root(q,[[x+sin(a)*.8,3.8,z+cos(a)*.8],[x+sin(a+.7)*.95,2.4,z+cos(a+.7)*.95],[x+sin(a+1.3)*.95,1,z+cos(a+1.3)*.95],[x+sin(a+1.6)*1.7,.05,z+cos(a+1.6)*1.7]],.2,.05,'#6c4a36')}}
 for(const [x,z] of [[-7.1,-12.4],[7.1,-19.6],[-6.9,-29.4],[1.6,-27.6],[7.2,-30.6],[-7.2,-26],[6.8,-13]]){const wall=abs(x)>4;for(let k=0;k<6;k++){const u=x+q.range(-.6,.6)*(wall?.8:1),w=z+q.range(-1,1),big=k===0&&wall?1.7:q.range(.35,.9);mushroom(q,u,ground(u,w),w,big,big*.52,'#38dcc4',q.range(-.12,.12))}out.lights.push([x,1.3,z,'#35dcc4',1.15])}
 for(let z=-32.4;z<-6.4;z+=1.05)for(const s of [-1,1])q.box(s*4.05,-.13,z,.6,.4,1.02,'#b4a490',q.range(-.03,.03),{bevel:.07,sink:.05,rough:.015})
 for(let i=0;i<6;i++)q.box(q.range(-2.5,2.5),-.07,-9-i*3.8,q.range(.9,1.5),.07,.24,oak,q.range(0,3),{kind:TIMBER,bevel:.02,sink:.02})
 // Odile's hiding place.
 shelf(q,-13,-16.6,0,3,2);shelf(q,-17.4,-16.6,0,3,4);shelf(q,-20.4,-26,PI/2,3,1)
 q.add(ball,[-18.2,.14,-26.8],'#8c3a36',{kind:LEAF,s:[1.15,.16,.52]});q.add(ball,[-19.05,.3,-26.8],cream,{kind:LEAF,s:[.3,.15,.4]})
 for(let i=0;i<14;i++)letter(q,-16.4+q.range(-1.6,1.6),i%3?.02:.03,-19.2+q.range(-1.6,2),q.range(0,3))
 q.turn(-20.95,1.5,-22,[[0,0]],{});for(let i=0;i<14;i++){const t=i*TAU/14;q.block([-20.85,1.55+cos(t)*1.65,-22+sin(t)*1.65],[0,-sin(t),cos(t)],[0,cos(t),sin(t)],[1,0,0],.72,.5,.4,i%2?'#b4a490':'#9c9294','fulr',{bevel:.07,sink:.05})}
 q.add(tube,[-20.95,1.55,-22],'#0c1420',{kind:GLOW,glow:1,s:[1.5,.1,1.5],rz:PI/2})
 // The throat: roots braid over the passage.
 for(let i=0;i<6;i++){const z=-33.8-i*1.35;root(q,[[-2.5,.1,z],[-2.2,2.3,z+.2],[-1,3.9,z-.1],[1,4,z+.2],[2.2,2.4,z-.1],[2.5,.1,z+.3]],.27,.2,i%2?'#6c4a36':bark,{rings:14})}
 // --- The den. A taproot as wide as a house hangs from the eye of the dome, and in its
 // grip burns a heart of old amber. Every letter that never arrived is caught in the roots.
 const X=hall.x,Z=hall.z
 for(let k=0;k<9;k++){const a=k*TAU/9+.2,o=q.range(.7,1.3);root(q,[[X+sin(a)*o,13.4,Z+cos(a)*o],[X+sin(a+.5)*1.5,11.6,Z+cos(a+.5)*1.5],[X+sin(a+1)*1.9,10,Z+cos(a+1)*1.9],[X+sin(a+1.5)*1.75,8.3,Z+cos(a+1.5)*1.75],[X+sin(a+1.9)*.9,6.9,Z+cos(a+1.9)*.9],[X+sin(a+2.4)*.35,5.9,Z+cos(a+2.4)*.35]],q.range(.5,.72),.07,k%2?'#6c4a36':'#7a5540',{rings:18,sides:8})}
 for(let k=0;k<10;k++){const a=(k+.5)*TAU/10,s=q.range(-.25,.25);root(q,[[X+sin(a)*1.4,12.2,Z+cos(a)*1.4],[X+sin(a+s)*5,11.5,Z+cos(a+s)*5],[X+sin(a+s*2)*9.6,9.6,Z+cos(a+s*2)*9.6],[X+sin(a+s)*13.8,7,Z+cos(a+s)*13.8],[X+sin(a)*15.9,4,Z+cos(a)*15.9],[X+sin(a)*15.8,1.2,Z+cos(a)*15.8],[X+sin(a+.06)*14.9,.05,Z+cos(a+.06)*14.9]],q.range(.5,.7),.16,k%2?bark:'#6c4a36',{rings:22,sides:8})}
 for(let k=0;k<9;k++){const a=k*2.4;q.gem(X+sin(a)*.45*(k>0),9.7-k*.08,Z+cos(a)*.45*(k>0),k?.42:.95,k?2.2+q.range(0,.8):4.1,'#ff9418',{glow:1.9,rx:PI,rz:k?sin(a)*.3:0,ry:a,root:.5})}
 out.lights.push([X,8.2,Z,'#ff9c2e',3.2])
 for(let k=0;k<72;k++){const a=k*2.4,r=1.6+13*sqrt(q.rnd()),h=12.4-r*.42-q.range(.4,2.6),x=X+sin(a)*r,z=Z+cos(a)*r;if(h<4.6)continue;q.box(x,h,z,.34,.48,.02,cream,q.range(0,6),{kind:LEAF,bevel:.012,sink:.01,glow:1});if(k%3===0)q.turn(x,h+.24,z,[[0,.012,bark,LEAF],[q.range(.6,1.4),.012]],{sides:3})}
 for(const [x,z] of [[-13.6,-52],[13.6,-60],[11.2,-45.4]])brazier(q,x,z,'#ff9a3c',out)
 for(let i=0;i<22;i++){const a=i*2.4,r=q.range(13.4,15.2);if(abs(sin(a))<.25)continue;const x=X+sin(a)*r,z=Z+cos(a)*r;if(i%2)for(let j=0;j<3;j++)q.gem(x+q.range(-.3,.3),0,z+q.range(-.3,.3),q.range(.09,.17),q.range(.6,1.5),'#58dcff',{rx:q.range(-.4,.4),rz:q.range(-.4,.4),glow:1});else for(let j=0;j<5;j++)q.add(pebble,[x+q.range(-.8,.8),q.range(0,.18),z+q.range(-.8,.8)],j%2?'#8c8490':'#a2958f',{s:[q.range(.16,.5),q.range(.12,.36),q.range(.16,.45)],ry:q.range(0,6)})}
 for(let i=0;i<8;i++){const a=.7+i*.7,x=X+sin(a)*14.2,z=Z+cos(a)*14.2;q.add(horn([[x-.6,.05,z],[x,.5,z+.2],[x+.6,.05,z+.1]],.07,.05,{rings:8,sides:6}),[0,0,0],'#dccba4');q.add(horn([[x-.3,.05,z+.5],[x+.2,.62,z+.6],[x+.8,.05,z+.4]],.06,.04,{rings:8,sides:6}),[0,0,0],'#dccba4')}
 // The trail of post.
 for(const [x,z] of [[.8,12],[-1.3,9.4],[.6,6.2],[-.7,2.4],[.4,-2.6],[-5.6,-9.2],[-6.2,-15.6],[-5.4,-24],[-3.2,-30.6],[.7,-35.2],[-.8,-38.6],[1.6,-43.4],[-2.4,-46]])for(let k=0;k<3;k++){const u=x+q.range(-.5,.5)*(k>0),w=z+q.range(-.5,.5)*(k>0);letter(q,u,ground(u,w)+k*.012,w,q.range(0,6))}
 const still=q.raise(scene,stone,{cast:true})
 // --- Moving parts --------------------------------------------------------------------
 art.plain.visible=false;art.halo.visible=false;art.glints.visible=false
 const plank={kind:TIMBER,bevel:.04,sink:.04,rough:.02}
 reshape(art.planks,stone,q=>{for(let i=0;i<8;i++)q.box(-2.7+i*.77,2.4,-.2+.12*(i%2),.74,4.9-abs(i-3.5)*.35,.2,i%3?oak:'#7a4e34',0,plank);for(const h of [1.1,3.4])q.box(0,h,.05,6,.36,.2,bark,0,plank);for(const x of [-2.4,-.8,.8,2.4])for(const h of [1.1,3.4])q.turn(x,h-.05,.16,[[0,.08,iron,METAL],[.1,.08,iron,METAL],[.1,0]],{sides:6});root(q,[[-3.1,.1,.3],[-1,1.9,.4],[.8,3.3,.25],[2.9,5,.1]],.34,.2);root(q,[[3,.1,.4],[1.2,1.5,.5],[-1,3.6,.2],[-2.8,4.9,0]],.3,.16,'#6c4a36')})
 const weave=(q,w,h,a)=>{const c=cos(a),d=sin(a),P=(u,v,k=0)=>[u*c+k*d,v,k*c-u*d];for(let i=0;i<11;i++){const u=(i/10-.5)*w;root(q,[P(u,-.2,q.range(-.15,.15)),P(u+q.range(-.4,.4),h*.35,q.range(-.25,.25)),P(u*.85+q.range(-.5,.5),h*.72,q.range(-.2,.2)),P(u*.6,h,0)],q.range(.15,.3),.08,i%2?'#7a5540':bark)}for(let j=0;j<4;j++)root(q,[P(-w*.55,.5+j*h*.24),P(-w*.1,1+j*h*.22,.25),P(w*.55,.4+j*h*.25)],.17,.12,'#6c4a36')}
 reshape(art.rear,stone,q=>weave(q,4.9,4.4,0));reshape(art.pantry,stone,q=>weave(q,2.9,3.4,PI/2))
 const post=(q,y0,y1,r,open)=>{let y=y0;while(y<y1-.05){const h=min(1.5,y1-y);q.turn(0,y,0,[[0,r*.96,'#8a5a38',TIMBER],[h*.5,r*1.03,'#9a6844',TIMBER],[h,r*.98]],{sides:14});y+=h}if(open)for(let j=0;j<9;j++){const t=j*TAU/9;q.gem(sin(t)*r*.6,y1-.1,cos(t)*r*.6,r*.3,q.range(.4,1.1),'#d8a468',{kind:TIMBER,rx:q.range(-.2,.2),sides:4,root:.8})}}
 const collar=(q,y,r)=>q.turn(0,y,0,[[0,r,iron,METAL],[.05,r*1.09,iron,METAL],[.24,r*1.09,iron,METAL],[.29,r]],{sides:14}),foot=q=>{q.turn(0,0,0,[[0,1.02,'#a89a8a'],[.3,1.0,'#b8a894'],[.42,.86,'#a89a8a'],[.6,.8,'#5a525c'],[.62,.6]],{sides:14})}
 for(const b of art.braces){
  reshape(b.whole,stone,q=>{foot(q);post(q,.55,9.2,.58);collar(q,.6,.6);collar(q,2.75,.6);collar(q,5.2,.6)
   // Four amber marks at eye height tell the player which timbers will hold.
   for(let j=0;j<4;j++){const t=j*PI/2+PI/4;q.block([sin(t)*.6,1.72,cos(t)*.6],[cos(t)*.707,.707,-sin(t)*.707],[-cos(t)*.707,.707,sin(t)*.707],[sin(t),0,cos(t)],.52,.52,.1,gold,'flrtu',{kind:METAL,bevel:.06,sink:.05});q.gem(sin(t)*.64,1.46,cos(t)*.64,.13,.52,'#ffb42e',{kind:GLOW,glow:1.7,root:.75})}
   for(let j=0;j<5;j++){const t=j*TAU/5+b.x;root(q,[[sin(t)*.4,6,cos(t)*.4],[sin(t)*1.1,7.6,cos(t)*1.1],[sin(t)*2.7,9.2,cos(t)*2.7]],.3,.12)}})
  reshape(b.stump,stone,q=>{foot(q);post(q,.55,1,.58,true)});reshape(b.trunk,stone,q=>{post(q,0,5.3,.56,true);collar(q,2.2,.57)})
 }
 reshape(art.hoard,stone,q=>chestLook(q));art.day.position.y=2.6
 // Water that carries the lamps on its skin.
 {const w=art.water;w.material.dispose();w.material=lit(field,new T.MeshBasicMaterial({color:'#1f7f88',transparent:true,opacity:.80,depthWrite:false}),'pool',{body:`
   vec2 q=vAt.xz;float a=texture2D(strokes,q*.16+vec2(now*.012,now*.021)).r,b=texture2D(strokes,q*.23-vec2(now*.017,now*.008)).r,g=texture2D(strokes,q*.09+now*.006).g;
   float line=(1.-smoothstep(.02,.16,a))*.6+(1.-smoothstep(.02,.13,b))*.5;vec3 bump=normalize(vec3((a-.5)*.35,1.,(b-.5)*.35));
   vec3 lamp=lampAt(vAt+vec3(0.,.5,0.),base,bump,1.1,close);float rim=pow(1.-max(0.,normalize(cameraPosition-vAt).y),3.);
   diffuseColor.rgb=mix(vec3(.01,.09,.13),vec3(.03,.27,.29),g)*(.45+lamp)+line*lamp*vec3(.30,.62,.58)*.6;diffuseColor.a=.62+.34*rim;`});w.userData.surface=null}
 const sky=air(scene,{...out,shafts:[[0,5.1,21.6,1.5,0,13.6,2.6,'#ffe6b0',.34],[-1.5,7.6,-13,.35,-2.2,-14.6,1.5,'#9fe8e0',.26,-.1],[2.2,7.6,-24,.35,1.6,-25.6,1.4,'#9fe8e0',.24,-.1],[X,12,Z,2.4,X+1,Z+1,5.4,'#ffae52',.15]],dust:'#ffdca0'})
 // Barrels, crates and tables come from the kit.
 let goods=null;furnish(scene,field,j=>{
  for(const [x,z,s] of [[-5.9,14.8,1],[-4.8,15.5,.9],[-5.8,13.6,.85],[5.8,15.4,1.05],[4.7,15.7,.85],[-5.9,1.6,1],[6.6,-6.7,1],[7.2,-7.7,.8],[-20.2,-18.6,.9]])j.put('Barrel',x,0,z,x*3,{s:1.15*s})
  for(const [x,y,z,s,a] of [[5.8,0,14,1,.2],[5.9,0,13,.8,-.3],[5.7,.95,14,.7,.5],[-4.6,0,1.3,.95,.3],[-11,0,-17.4,.9,.2],[-10.9,0,-26.9,1,.3],[-12,0,-27.2,.8,-.2]])j.put(q.rnd()<.5?'Crate_Wooden':'Prop_Crate',x,y,z,a,{s:1.05*s})
  j.put('FarmCrate_Apple',2.4,0,1.1,.3,{s:1.2}).put('FarmCrate_Carrot',-2.4,0,15.9,2,{s:1.2}).put('Table_Large',-15.8,0,-19,.1,{s:.8}).put('Bucket_Wooden_1',-14.3,0,-19.4,0,{s:1.3}).put('Cauldron',-17.6,0,-20.6,0,{s:1}).put('Bench',-15.8,0,-20.4,.1,{s:.8}).put('Rope_1',3.4,0,8.6,1,{s:1.4}).put('Banner_1',0,5.6,.32,0,{s:.9})
 }).then(r=>{if(!r)return;goods=r;for(const p of art.props){const box=p.mesh.geometry.attributes.position.count<400;p.mesh.geometry.dispose();p.mesh.geometry=none;p.mesh.add(piece(r.kit,box?'Crate_Wooden':'Barrel',box?1.15:1.25))}
  art.jam.geometry.dispose();art.jam.geometry=none;art.jam.add(piece(r.kit,'FarmCrate_Apple',1.3))})
 return {field,still,tick(t,p,camera,level=1){field.now.value=t;sky.tick(t,p.x,p.z);if(camera)settle(stone,camera,level);if(goods&&camera)thin(goods.group,camera,level)}}
}

// --- Seven dungeons -----------------------------------------------------------------------
// Falling sand, slag and light: strokes that run down a sheet.
function flow(hue,hot,speed=.5,solid=1,now){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{now,strokes:{value:paintTile()},hue:{value:new T.Color(hue)},hot:{value:new T.Color(hot)}},vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float now;uniform sampler2D strokes;uniform vec3 hue,hot;varying vec2 at;void main(){vec2 q=vec2(at.x*1.3,at.y*.35+now*${speed.toFixed(3)});float a=texture2D(strokes,q).g,b=texture2D(strokes,q*vec2(3.1,1.7)).g,e=min(at.x,1.-at.x)*2.;float k=smoothstep(.02,.35,e+(a-.5)*.9);gl_FragColor=vec4(mix(hue,hot,smoothstep(.42,.66,a*.6+b*.4)),k*${solid.toFixed(2)});
   #include <colorspace_fragment>
  }`});return m
}
const strip=(w,h)=>new T.PlaneGeometry(w,h,1,1)
const looks=[null,
 {stone:['#a4563c','#8f4634','#b5684a','#9c4c3a','#7d4038'],trim:'#c9a07a',key:'#4fb39a',floor:['#8f7a70','#a08a7c','#7d6a64','#94806a'],ring:'#b8653e',course:[.42,.56],long:[.9,1.5],bevel:.05,spring:4.4,dome:[5.8,6.4],pier:pierOf({w:.8,base:'#8f7a70',shaft:['#7d4038','#8f4634'],cap:'#4a9a86'}),gloss:.35,air:'#ffb070',dim:.66},
 {stone:['#7f9fbe','#93b2cc','#6d8cae','#a5c3d8','#7894b8'],trim:'#d4e8f4',key:'#a8f0ff',floor:['#8fa6b8','#a4bac8','#7d94aa','#b4c8d2'],ring:'#7fd0ea',course:[.8,1.2],long:[1.2,2.2],bevel:.12,rough:.07,spring:4.4,dome:[5.8,6.8],pier:pierOf({w:.8,d:.4,base:'#a5c3d8',shaft:['#93b2cc','#a5c3d8'],cap:'#dff2fa'}),gloss:.95,air:'#c8f0ff',dim:.62},
 {stone:['#6a6298','#7a70aa','#5c568a','#8478b4','#665e94'],trim:'#c9a24e',key:'#ffd87a',floor:['#565e8c','#666e9e','#4c527e','#747cac'],ring:'#d0a84e',ringKind:METAL,course:[.7,.95],long:[1.3,2.1],bevel:.05,rough:.01,spring:4.6,dome:[5.8,7],ribKind:METAL,pier:pierOf({w:.7,base:'#c9a24e',shaft:['#7a70aa','#8478b4'],cap:'#c9a24e'}),gloss:.85,air:'#cfc0ff',dim:.66},
 {stone:['#c08a52','#d09a60','#b07a48','#d8a870','#b88450'],trim:'#e4b04a',key:'#5fd0c8',floor:['#bfa27c','#cfb48c','#ae906c','#d8c098'],ring:'#e4b04a',ringKind:METAL,course:[.7,.95],long:[1.2,1.9],bevel:.06,spring:4.6,dome:[5.8,6.6],pier:pierOf({w:.8,base:'#d8a870',shaft:['#c08a52','#d09a60'],cap:'#e4b04a'}),gloss:.5,air:'#ffe09a',dim:.62},
 {stone:['#6e7a62','#7e8a6e','#5e6a58','#88927a','#6a725c'],trim:'#8a8468',key:'#ff8ac0',floor:['#7e8068','#8c8e74','#6e705c','#98987e'],ring:'#8f7a5a',course:[.6,.9],long:[.9,1.7],bevel:.09,rough:.05,spring:4.4,dome:[5.6,6.8],pier:pierOf({w:.7,base:'#8a8468',shaft:['#6e7a62','#7e8a6e'],cap:'#8a8468'}),gloss:.2,moss:'#5e7a40',grown:.05,air:'#d6ff9a',dim:.72},
 {stone:['#564c5c','#645868','#4a4252','#6e6070','#524656'],trim:'#b8683c',key:'#ff9a4a',floor:['#68606e','#766c7a','#5a5260','#7e7280'],ring:'#b8683c',ringKind:METAL,course:[.9,1.3],long:[1.3,2.2],bevel:.09,spring:4.6,dome:[5.8,6.6],ribKind:METAL,pier:pierOf({w:.9,d:.4,base:'#4a4252',shaft:'#8a5648',cap:'#b8683c',kind:METAL}),gloss:.7,air:'#ff9a50',dim:.62},
 {stone:['#c8bca8','#d8ccb6','#bcae9c','#e2d8c2','#c4b8a8'],trim:'#e0b048',key:'#7fd8ff',floor:['#c8bca4','#dcd0b8','#b8aa96','#e4dac6'],ring:'#e0b048',ringKind:METAL,course:[.8,1.1],long:[1.3,2.1],bevel:.05,rough:.01,spring:5,dome:[6.2,7],ribKind:METAL,pier:pierOf({w:.8,base:'#e2d8c2',shaft:['#d8ccb6','#e2d8c2'],cap:'#e0b048'}),gloss:.8,air:'#fff0b8',dim:.62}]
const flameOf=[0,'#ff8a34','#6fe0ff','#a884ff','#ffc04a','#b8ff5a','#ff7a2a','#ffd46a']
export function dressDelve(scene,i,plan,art){
 const L=looks[i],{tone,gate}=plan,[hx,hz]=plan.hall,rects=[...plan.rooms,...plan.hidden.rooms],hall={x:hx,z:hz,r:17},stubs=[[-2,2,12,14.6]],P={rects,hall,stubs}
 const style={rib:true,stubWalls:true,rise:.3,bay:4.8,inlay:[5.6,12.6],eye:2.6,door:3.3,...L}
 const hold=(x,z)=>hypot(x-hx,z-hz)<hall.r||[...rects,...stubs].some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
 const xs=[...rects,...stubs,[hx-18,hx+18,hz-18,hz+18]],box=[min(...xs.map(r=>r[0]))-3,max(...xs.map(r=>r[1]))+3,min(...xs.map(r=>r[2]))-3,max(...xs.map(r=>r[3]))+3]
 // The far end of the hall, as the hero walks in.
 const [fx,fz]=art.gw?[0,-1]:[1,0],sx=-fz,sz=fx,F=(u,y,r)=>[hx+fx*r+sx*u,y,hz+fz*r+sz*u],face=art.gw?0:-PI/2
 // Lamps keep only part of their hue, so stone, tile and gold keep their own colours.
 const calm=(hue,k=i===5?.72:.5)=>'#'+new T.Color(hue).lerp(new T.Color('#ffe9cf'),k).getHexString()
 const flame=flameOf[i],lamps=[...art.lamps.map(([x,y,z,c,k,r])=>[x,y,z,c,k*1.05,r]),[hx,6,hz,tone.glow,.8,15],[hx+fx*13.5,3,hz+fz*13.5,flame,1.3,11],[0,3,11,'#fff0d0',.9,8]].map(([x,y,z,c,k,r])=>[x,y,z,calm(c),k*(i===7?.72:i===4?.88:1),r])
 const field=lightField(box,hold,lamps,plan.tone.ambient.map((v,k,a)=>(v*.55+(a[0]+a[1]+a[2])*.15)*L.dim)),stone=stoneMaterial(field,{moss:L.moss,grown:L.grown??0,gloss:L.gloss}),out={lights:[],flames:[]},spin=[],q=new Quarry(911*i+5,16),R=(a,b)=>q.range(a,b)
 const shell=layShell(q,P,style);layFloor(q,P,style)
 for(const [a,b,c,d] of rects)q.slab([(a+b)/2,-.075,(c+d)/2],[1,0,0],[0,0,-1],[0,1,0],b-a,d-c,tone.dark,{bevel:.01,sink:0});q.turn(hx,-.075,hz,[[0,17.6,tone.dark],[.001,0]],{sides:30})
 q.raise(scene,stone)
 q.box(0,2.6,14.4,4.2,5.2,.2,'#fff0cc',0,{kind:GLOW,glow:1.45})
 const metal={kind:METAL,bevel:.03,sink:.03},wood={kind:TIMBER,bevel:.03,sink:.03}
 // --- Lamps, columns and goods, exactly where the plan put them -----------------------------
 function lamp(x,z,hue){
  if(i===2||i===3){const t=i===2?'#c8e4f2':gold,k=i===2?ROCK:METAL;q.turn(x,0,z,[[0,.5,t,k],[.16,.46,t,k],[.24,.3,L.stone[1]],[1.5,.2,L.stone[3]],[1.58,.36,t,k],[1.74,.42,t,k],[1.8,.12]],{sides:12});for(let k=0;k<4;k++)q.gem(x+sin(k*2.1)*.17*(k>0),1.74,z+cos(k*2.1)*.17*(k>0),k?.12:.22,k?.75:1.5,hue,{glow:1.9,root:.8,rx:k?cos(k*2.1)*.3:0,rz:k?-sin(k*2.1)*.3:0});out.lights.push([x,2.5,z,hue,1.05])}
  else if(i===5){root(q,[[x-.3,0,z+.1],[x+.15,1.2,z],[x-.05,2.5,z-.1],[x+.35,3.3,z],[x+.5,2.95,z]],.13,.05,'#6a5238');mushroom(q,x+.5,2.4,z,.34,.4,hue);q.turn(x+.5,2.2,z,[[0,.05,hue,GLOW,1.6],[.2,.26,hue,GLOW,1.7],[.42,.2,hue,GLOW,1.2],[.5,0]],{sides:9});out.lights.push([x+.5,2.5,z,hue,1.15])}
  else brazier(q,x,z,i===7?'#ffd978':hue,out,{h:1.9,r:.52,tone:i===7||i===4?'#d8a040':iron})
 }
 function column(x,z){
  const top=max(6,shell.over(x,z,null)),a=L.stone[1],b=L.trim,mk=i===3||i===4||i===7?METAL:ROCK
  if(i===2){for(let k=0;k<6;k++){const u=k*2.4;q.gem(x+sin(u)*.5*(k>0),0,z+cos(u)*.5*(k>0),k?.42:.85,k?R(1.8,3.6):top+.3,k%2?'#8fd8f2':'#b4e8fa',{rx:k?cos(u)*.22:0,rz:k?-sin(u)*.22:0,neck:k?.7:.82,root:.45})}return}
  if(i===5){for(let k=0;k<5;k++){const u=k*TAU/5+x;root(q,[[x+sin(u)*1.5,0,z+cos(u)*1.5],[x+sin(u)*.75,.7,z+cos(u)*.75],[x+sin(u+.7)*.5,2.6,z+cos(u+.7)*.5],[x+sin(u+1.4)*.5,4.6,z+cos(u+1.4)*.5],[x+sin(u+1.9)*1.5,top-.4,z+cos(u+1.9)*1.5],[x+sin(u+2)*3,top-.1,z+cos(u+2)*3]],.46,.2,k%2?'#5c4a36':'#6e5840',{rings:12})}for(let k=0;k<5;k++)q.add(pebble,[x+sin(k*2.4)*1.7,top-.5+R(-.3,.2),z+cos(k*2.4)*1.7],k%4?'#4f9a3c':'#e070a4',{kind:LEAF,s:[R(.9,1.4),R(.5,.8),R(.9,1.3)],ry:k});return}
  if(i===6){q.turn(x,0,z,[[0,1.05,'#4a4252'],[.5,1,'#564c5c'],[.62,.72,'#6a5a68',METAL],[2.3,.72,'#b8683c',METAL],[2.4,.82,'#b8683c',METAL],[2.6,.82,'#b8683c',METAL],[2.7,.7,'#6a5a68',METAL],[top-1.6,.7,'#b8683c',METAL],[top-1.5,1,'#4a4252'],[top,1.3]],{sides:8});for(let k=0;k<8;k++){const u=(k+.5)*TAU/8;for(const y of [1.1,1.9,3.3,4.2])q.add(stud,[x+sin(u)*.7,y,z+cos(u)*.7],'#c87a4c',{kind:METAL,s:.08,fine:true})}return}
  const n=max(2,round((top-2.6)/1.3)),rows=[[0,1.06,b,mk],[.3,1.06,a],[.42,.94,b,mk],[.6,.92,L.stone[3]],[.72,.72,L.dark]];let y=.76;for(let k=0;k<n;k++){const h=(top-2.4)/n;rows.push([y,.7,k%2?a:L.stone[3]],[y+h-.05,.66,tone.dark],[y+h-.03,.62,tone.dark]);y+=h}
  rows.push([y,.74,b,mk],[y+.16,.82,b,mk],[y+.3,.7,L.stone[3]],[y+.9,1.15,b,mk],[y+1.1,1.2,b,mk],[top+.2,1.3]);q.turn(x,0,z,rows,{sides:16});if(i===1)q.turn(x,2,z,[[0,.73,'#4fb39a',METAL],[.5,.73]],{sides:16})
 }
 const kitSpots=[]
 function goods(x,z){
  const k=q.rnd(),a=R(0,6),s=R(.9,1.15)
  if(i===1){if(k<.4)for(let j=0;j<3;j++){const u=x+R(-.45,.45),w=z+R(-.45,.45),r=j?.7:1.1;q.turn(u,0,w,[[0,.26*r,'#b8603c'],[.3*r,.46*r,'#d07c4c'],[.66*r,.42*r,'#4fb39a',METAL],[.76*r,.4*r,'#c86c44'],[.98*r,.2*r,'#c86c44'],[1.1*r,.27*r,'#4fb39a',METAL],[1.14*r,.2*r,'#2a1a18'],[1.0*r,0]],{sides:14})}
   else if(k<.7){for(let j=0;j<9;j++)q.add(pebble,[x+R(-.55,.55),.14+j*.06,z+R(-.55,.55)],j%3?'#4a3438':'#ff7a2a',{kind:j%3?ROCK:GLOW,glow:.8,s:[R(.2,.36),R(.16,.28),R(.2,.34)],ry:j})}
   else for(let j=0;j<9;j++)q.box(x+(j%3-1)*.44,.14+floor(j/3)*.27,z+R(-.05,.05),.42,.25,.8,L.stone[j%5],a*.05,{bevel:.03,sink:.03})}
  else if(i===2){if(k<.35)kitSpots.push(['Barrel',x,z,a,1.2],);for(let j=0;j<6;j++)q.gem(x+R(-.6,.6),0,z+R(-.6,.6),R(.1,.24),R(.5,1.7),j%2?'#8fdcf6':'#c4f2ff',{rx:R(-.4,.4),rz:R(-.4,.4)});q.add(ball,[x,-.1,z],'#dcecf6',{kind:LEAF,s:[1.1,.34,1]})}
  else if(i===3){if(k<.45){q.turn(x,0,z,[[0,.6,gold,METAL],[.12,.5,L.stone[2]],[.24,.16,gold,METAL],[.9,.12,gold,METAL],[1,.5,gold,METAL],[1.06,.5,gold,METAL],[1.08,0]],{sides:12});q.add(ball,[x,1.6,z],'#7fd0ff',{kind:CRYSTAL,glow:1.4,s:.36});for(let j=0;j<2;j++)q.add(ring,[x,1.6,z],gold,{kind:METAL,s:.56,rx:.6+j*1.1,ry:a})}
   else{for(let j=0;j<6;j++)q.box(x+R(-.12,.12),.1+j*.17,z+R(-.1,.1),R(.7,.95),.15,R(.55,.75),['#7a3f9c','#c08434','#3a68ac','#a8465c','#2f8a80'][j%5],a+R(-.4,.4),{kind:LEAF,bevel:.025,sink:.02});kitSpots.push(['Scroll_1',x,z,a,1.6,1.12])}}
  else if(i===4){q.add(ball,[x,-.15,z],'#f0b838',{kind:METAL,s:[1.05*s,.62*s,1*s]});for(let j=0;j<16;j++){const u=j*2.4,r=R(.2,1.2);q.add(tube,[x+sin(u)*r,max(.04,.45-.42*r),z+cos(u)*r],'#ffd45a',{kind:METAL,s:[.11,.025,.11],rx:R(-.7,.7),rz:R(-.7,.7)})}
   if(k<.4)q.turn(x+.2,.42,z,[[0,.2,'#e0982a',METAL],[.24,.34,'#4fc8bc',METAL],[.36,.34,'#e0982a',METAL],[.62,.13,'#ffd45a',METAL],[.76,.22,'#ffd45a',METAL],[.78,0]],{sides:12,lean:.2});else if(k<.7)for(let j=0;j<3;j++)q.gem(x+R(-.5,.5),.3,z+R(-.5,.5),.13,.34,['#ff4a5a','#4ae0c0','#7a8aff'][j],{glow:1.3,rx:R(-.6,.6)});else kitSpots.push(['Vase_2',x,z,a,1.7,.2])}
  else if(i===5){for(let j=0;j<5;j++)mushroom(q,x+R(-.6,.6),0,z+R(-.6,.6),R(.35,1.3),R(.22,.5),j%2?'#ff7ab4':'#a8f05a',R(-.1,.1));for(let j=0;j<4;j++)q.add(pebble,[x+R(-.8,.8),.12,z+R(-.8,.8)],'#4f9440',{kind:LEAF,s:[R(.3,.6),R(.2,.36),R(.3,.55)],ry:j})}
  else if(i===6){if(k<.35)kitSpots.push([k<.12?'Anvil_Log':k<.24?'WeaponStand':'Workbench',x,z,a,1.3]);else if(k<.7){q.box(x,.45,z,1.3,.9,1,'#5e5264',a,{bevel:.06});for(let j=0;j<4;j++)q.box(x+R(-.4,.4),.98+j*.05,z+R(-.25,.25),.5,.13,.2,j%2?'#ff8a34':'#c07048',a+R(-.3,.3),j%2?{kind:GLOW,glow:1.1,bevel:.03,sink:.03}:metal)}else for(let j=0;j<4;j++){q.add(ring,[x+R(-.3,.3),.12+j*.18,z+R(-.3,.3)],'#6e6478',{kind:METAL,s:[.5,.5,1.4],rx:PI/2+R(-.12,.12)})}}
  else{q.turn(x,0,z,[[0,.48,L.stone[3]],[.2,.42,gold,METAL],[.3,.36,L.stone[1]],[.7,.6,gold,METAL],[.82,.66,L.stone[3]],[1,.62,'#4a3a30'],[1.0,0]],{sides:14});for(let j=0;j<7;j++)q.add(pebble,[x+sin(j*2.4)*.34,1.2+.1*(j%3),z+cos(j*2.4)*.34],j%3?'#4fae96':'#ffe08a',{kind:LEAF,s:[R(.2,.36),R(.2,.36),R(.2,.34)],ry:j})}
 }
 for(const {0:kind,1:x,2:z,3:hue} of art.placed)kind==='lamp'?lamp(x,z,hue):kind==='column'?column(x,z):goods(x,z)
 // What each place is known for hangs from its vaults.
 for(const r of rects){const [a,b,c,d]=r,wide=b-a<=d-c,w=wide?b-a:d-c,len=wide?d-c:b-a;if(w<5||hypot((a+b)/2-hx,(c+d)/2-hz)<14)continue
  const n=max(1,round(len/4.8));for(let k=0;k<n;k++)for(const e of [-.27,.27]){const v=len*(k+.5)/n,x=wide?(a+b)/2+e*w:a+v,z=wide?c+v:(c+d)/2+e*w,y=shell.over(x,z,null)-.1;if(y<5.6)continue
   if(i===1){q.turn(x,y-2.1,z,[[0,.12,'#c86c44',METAL],[.12,.42,'#d8824c',METAL],[.5,.46,'#e09a5c',METAL],[.56,.03,iron,METAL],[2.1,.03]],{sides:12})}
   else if(i===2)for(let j=0;j<5;j++)q.gem(x+R(-.8,.8),y+.1,z+R(-.8,.8),R(.09,.2),R(.8,2.2),'#c8f0ff',{rx:PI,root:.7})
   else if(i===3){q.turn(x,y-1.7,z,[[0,.012,gold,METAL],[1.7,.012]],{sides:4});for(let j=0;j<4;j++)q.gem(x,y-1.7,z,.1,.5,'#ffe49a',{kind:GLOW,glow:1.2,rx:j*PI/2,ry:face})}
   else if(i===4||i===7){kitSpots.push(['Banner_'+(1+k%2),x,z,wide?0:PI/2,1.1,y-1.6])}
   else if(i===5){for(let j=0;j<3;j++){const u=x+R(-1,1),t=z+R(-1,1),l=R(1,2.6);root(q,[[u,y+.2,t],[u+R(-.3,.3),y-l*.5,t],[u,y-l,t]],.05,.02,'#5f8a3c',{sides:4,rings:5});q.add(pebble,[u,y-l,t],j?'#5fa848':'#ff8ac4',{kind:LEAF,s:[.2,.26,.2]})}}
   else for(let j=0;j<6;j++)q.add(link,[x,y-.18-j*.3,z],'#6e6478',{kind:METAL,s:[.13,.19,.3],ry:j%2*PI/2})}}
 const drift=(hue,kind,h)=>{for(const [a,b,c,d] of rects)for(let k=0;k<(b-a+d-c)/3.2;k++){const s=floor(q.rnd()*4),x=s<2?R(a,b):s===2?a:b,z=s>1?R(c,d):s?c:d;if(shell.openings.some(o=>hypot(o[0]-x,o[1]-z)<o[4]/2+1.4))continue;q.add(ball,[x,-.1,z],hue,{kind,s:[R(.7,1.5),R(.2,h),R(.7,1.4)]})}}
 if(i===2)drift('#dcecf6',LEAF,.6);if(i===4)drift('#dcae5e',LEAF,.7)
 // --- One great sight in each keeper's hall -------------------------------------------------
 const now=field.now,pin=(u,y,r)=>{const p=F(u,y,r);p[1]=min(y,shell.dome(p[0],p[2])-.55);return p}
 // A leaning frame against the far wall: u across, v up it, n out towards the hero.
 const lean=(y,r,t,s=1)=>(u,v,n=0)=>F(u*s,y+(v*cos(t)-n*sin(t))*s,r-(v*sin(t)+n*cos(t))*s)
 const sculpt=(rows,step,blend,at,hue,{s=1,tilt=0,...o})=>{const m=flesh(rows,{step,blend});m.geometry.rotateX(tilt);q.add(m.geometry,at,hue,{ry:face,s,...o});m.geometry.dispose()}
 const moving=make=>{const o=new T.Object3D(),p=new Quarry(77);p.near='one';make(p);p.raise(o,stone,{cast:false});scene.add(o);return o}
 if(i!==3)q.turn(hx,style.dome[0]+style.dome[1]+.9,hz,[[0,3.1,L.air,GLOW,1.25],[.01,0]],{sides:20}),q.slab([hx,style.dome[0]+style.dome[1]+.8,hz],[1,0,0],[0,0,1],[0,-1,0],5.6,5.6,L.air,{kind:GLOW,glow:1.25,bevel:.01,sink:0})
 const shafts=[[hx,12.2,hz,2.4,hx+1.2,hz+1,5.6,L.air,.2],[0,4.6,14.2,1.6,0,8.4,2.4,'#fff0cc',.2]]
 for(const r of plan.rooms){const w=min(r[1]-r[0],r[3]-r[2]);if(w>9&&hypot((r[0]+r[1])/2-hx,(r[2]+r[3])/2-hz)>18){const x=(r[0]+r[1])/2+w*.16,z=(r[2]+r[3])/2-w*.1;shafts.push([x-1,shell.over(x,z,null)-.2,z+1,.6,x,z,2.1,L.air,.2])}}
 if(i===1){
  // The Hart Kiln: a copper stag's head over a furnace mouth, its antlers holding up the dome.
  const h=[['ball','#c86c3c',0,0,0,3.4,3.6,3.2],['limb','#c86c3c',0,-.2,.6,0,-1.5,2.5,1.15,.6],['ball','#c86c3c',0,-1.75,2.8,1.3,1,1.2],['limb','#c86c3c',0,-.8,-.8,0,-1.4,-3.4,1.5,1.9],...[-1,1].flatMap(k=>[['ball','#c86c3c',k*1.05,.55,1.05,1,.6,1],['limb','#c86c3c',k*1.5,1.1,-.2,k*3.5,1.7,-.3,.5,.16]])]
  const H=lean(7.4,14.3,.12,1.5);sculpt(h,.24,.35,F(0,7.4,14.3),'#e08a54',{kind:METAL,s:1.5,tilt:.12})
  for(const k of [-1,1]){const br=(p,a,b)=>q.add(horn(p.map(([u,y,r])=>pin(k*u,y,r)),a,b,{rings:14,sides:7,bands:3}),[0,0,0],'#f0c078',{kind:METAL})
   br([[1.3,9,14.4],[3.6,9.6,13.4],[6.4,9.8,11.4],[8.6,10.4,8],[7.8,11.4,4.6]],.5,.1);br([[3.2,9.6,13.6],[4,10.6,11],[3,11.4,8.4]],.32,.05);br([[5.6,9.8,12],[5.4,10.8,9],[5.6,11.6,6]],.32,.05);br([[7.2,10,10.4],[10,9,9],[12.4,7.6,7.4]],.3,.05);br([[5.6,9.7,12],[8.6,8.4,12],[11,6.6,11.2]],.3,.05);q.gem(...H(k*1.02,.05,1.72),.36,.7,'#ffb040',{kind:GLOW,glow:1.8,rx:.4,root:.9});q.gem(...H(k*.3,-1.6,3.3),.14,.26,'#3a1a14',{kind:METAL,root:.9});q.add(horn([H(k*1.35,.72,1.1),H(k*.9,.62,1.78),H(k*.42,.1,1.95)],.16,.05,{rings:5,sides:5}),[0,0,0],'#4fb39a',{kind:METAL});for(let j=0;j<3;j++)q.gem(...H(k*(.12+j*.16),.9-j*.1,1.5-j*.12),.16,.7,'#4fb39a',{kind:METAL,rx:.3,sides:4,root:.9})}
  for(let k=0;k<13;k++){const t=k*PI/12-PI/2,p=F(sin(t)*2.6,.2+max(0,cos(t))*4,16.3);q.block(p,[sx*cos(t),-sin(t),sz*cos(t)],[sx*sin(t),cos(t),sz*sin(t)],[-fx,0,-fz],1.05,.8,.9,k%2?'#4fb39a':'#c9a07a','fulr',{bevel:.1,sink:.1,kind:k%2?METAL:ROCK})}
  for(const s of [-1,1])for(let k=0;k<3;k++)q.turn(...F(s*(4.6+k*2),0,15.9-k*.75-(k>1?.4:0)),[[0,.9,L.stone[2]],[1.2,.8,'#4fb39a',METAL],[1.4,.82,L.stone[0]],[3.4,.44,L.stone[2]],[3.6,.52,'#d07848',METAL],[3.8,.3,'#2a1a18'],[3.8,0]],{sides:12})
  const fire=new T.Mesh(strip(4.8,3.9),flow('#e8380c','#ffd05a',-.55,1,now));fire.position.set(...F(0,1.95,16.62));fire.rotation.y=face;scene.add(fire);for(let k=0;k<5;k++)out.flames.push([...F((k-2)*.85,.1,16.1),'#ff9434',2+k%2*.9]);out.lights.push([...F(0,2,15.8),'#ff7a2a',3]);out.lights.push([...F(0,7.6,11.4),'#ffb040',1])
 }else if(i===2){
  // A longship, caught when the lake froze, hangs keel-down in the ice of the dome.
  const hull=(k)=>sheet((u,v)=>{const x=(u-.5)*17,w=2.5*sqrt(max(0,1-(abs(u-.5)*2)**2.4)),a=v*PI/2,lift=abs(u-.5)**3*22;return [k*w*sin(a)**.8,-2.1*cos(a)*(1-.4*abs(u-.5)*2)+lift,x]},22,7,{both:true})
  const at=[hx,9.4,hz-1];for(const k of [-1,1])q.add(hull(k),at,'#c08e64',{kind:TIMBER,rz:.14,ry:face+.5})
  const ship=(x,y,z)=>{const v=new T.Vector3(x,y,z).applyEuler(new T.Euler(0,face+.5,.14,'YXZ'));return [at[0]+v.x,at[1]+v.y,at[2]+v.z]}
  for(const e of [-1,1]){q.add(horn([ship(0,-.6,e*7.4),ship(0,2,e*8.9),ship(0,3.4,e*9.2),ship(0,3.9,e*8.3),ship(0,3.3,e*7.8)],.34,.14,{rings:14,sides:7}),[0,0,0],'#7a5238',{kind:TIMBER})}
  q.add(horn([ship(0,-2.15,-6.6),ship(0,-2.35,0),ship(0,-2.15,6.6)],.2,.2,{rings:10,sides:6}),[0,0,0],'#5c4030',{kind:TIMBER})
  for(let k=-3;k<4;k++)for(const s of [-1,1]){const p=ship(s*2.5*sqrt(1-(k/4.4)**2),.15,k*1.7);q.add(ball,p,k%2?'#c04438':'#d8b458',{kind:k%2?LEAF:METAL,s:[.14,.62,.62],ry:face+.5});if(k%2)q.add(horn([p,ship(s*4.6,-1.7,k*1.7+.3)],.07,.09,{rings:3,sides:5}),[0,0,0],'#a07850',{kind:TIMBER})}
  for(let k=0;k<30;k++){const a=k*2.4,r=1+8.6*sqrt(q.rnd()),x=hx+sin(a)*r,z=hz+cos(a)*r;q.gem(x,shell.dome(x,z)+.3,z,R(.25,.75),R(2,5.4),k%3?'#9fe4fa':'#d0f4ff',{rx:PI+R(-.08,.08),root:.75})}
  for(let k=0;k<26;k++){const a=k*TAU/26,r=R(15.9,16.8),x=hx+sin(a)*r,z=hz+cos(a)*r;if(shell.openings.length&&plan.rooms.some(([A,B,C,D])=>x>A-1&&x<B+1&&z>C-1&&z<D+1))continue;q.gem(x,0,z,R(.3,.6),R(1.2,4.4),k%2?'#7fd0ee':'#b8ecfc',{rx:-cos(a)*R(0,.25),rz:sin(a)*R(0,.25)})}
  out.lights.push([hx,8,hz,'#8fe6ff',2.4])
 }else if(i===3){
  // The great orrery turns under a dome of glass.
  const night=new T.Mesh(new T.SphereGeometry(16,28,10,0,TAU,0,PI/2),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{now,strokes:{value:paintTile()}},vertexShader:'varying vec3 at;void main(){at=position/16.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float now;uniform sampler2D strokes;varying vec3 at;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){vec2 q=at.xz/(at.y+.5);float a=texture2D(strokes,q*.35+now*.001).g,b=texture2D(strokes,q*.8-now*.0015).g;vec3 c=mix(vec3(.02,.02,.09),vec3(.26,.10,.46),smoothstep(.4,.7,a));c=mix(c,vec3(.12,.44,.78),smoothstep(.52,.74,b)*.7);c+=vec3(1.,.62,.85)*smoothstep(.60,.78,a*.55+b*.5)*.8;vec2 g=q*17.,i=floor(g);float s=h(i);vec2 o=g-i-.5-.3*vec2(h(i+3.)-.5,h(i+7.)-.5);if(s>.72)c+=(.6+.4*sin(now*2.+s*90.))*exp(-dot(o,o)*(140.-110.*step(.96,s)))*vec3(1.,.95,.85);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));night.position.set(hx,6.3,hz);night.scale.y=.5;night.name='night';night.userData.shadow=true;scene.add(night)
  const sun=moving(p=>{p.add(ball,[0,0,0],'#ffc64a',{kind:GLOW,glow:1.5,s:1.15});for(let k=0;k<12;k++){const a=k*TAU/12;p.gem(sin(a)*1.2,0,cos(a)*1.2,.2,k%2?1:1.7,'#ffd87a',{kind:METAL,rx:PI/2,ry:a,root:.8})}});sun.position.set(hx,8.2,hz);spin.push([sun,.12,0])
  for(const [k,[r,s,hue,tilt]] of [[3.4,.42,'#7fd0ff',.16],[5.4,.7,'#ff8a6a',-.12],[7.6,.55,'#8ff0b8',.1],[10,.95,'#c89aff',-.07]].entries()){const o=moving(p=>{p.add(new T.TorusGeometry(r,.075,6,64).rotateX(PI/2),[0,0,0],gold,{kind:METAL});for(let j=0;j<4+k*2;j++){const a=j*TAU/(4+k*2);p.box(sin(a)*r,0,cos(a)*r,.12,.3,.3,gold,a,metal)}p.add(ball,[0,0,r],hue,{kind:CRYSTAL,glow:1.35,s});if(k>1)p.add(new T.TorusGeometry(s*1.7,s*.09,5,32),[0,0,r],'#ffe09a',{kind:METAL,rx:1.2});p.add(ball,[r*.8,0,-r*.6],'#cfd8ff',{kind:CRYSTAL,glow:1.1,s:.2})});o.position.set(hx,8.2,hz);o.rotation.z=tilt;spin.push([o,.32/(k+1)*(k%2?-1:1),k])}
  q.turn(hx,8.2,hz,[[1.1,.1,gold,METAL],[5,.1]],{sides:8})
  for(const s of [-1,0,1]){const p=F(s*5.2,0,16.1-abs(s)*.8);q.turn(...p,[[0,1.05,L.stone[3]],[.4,.95,gold,METAL],[.55,.5,L.stone[1]],[1.7,.4,gold,METAL],[1.85,.6,gold,METAL],[1.95,0]],{sides:12});q.gem(p[0],2,p[2],s?.5:.8,s?3:5,s?'#7fc8ff':'#c89aff',{glow:1.7,root:.6});out.lights.push([p[0],3.6,p[2],s?'#7fc8ff':'#c89aff',1.8])}
  out.lights.push([hx,8.2,hz,'#ffd070',3.4])
 }else if(i===4){
  // The Sovereign of the Well: a golden face as tall as the hall, weeping sand.
  const g='#e8b040',rows=[['ball',g,0,0,0,7,9.4,4.6],['ball',g,0,-2.6,.5,5,4.4,4],['limb',g,0,1.6,2.1,0,-1,3.1,.42,.72],['ball',g,0,-1.15,2.9,1.7,.8,1.2],['ball',g,0,-2.6,2.5,2.4,.62,1],['ball',g,0,-3.1,2.3,1.9,.6,1],['ball',g,0,-4.4,1.7,2,1.4,1.6],...[-1,1].flatMap(k=>[['limb',g,k*.5,2,2.2,k*2.6,1.7,1.4,.42,.3],['ball',g,k*2.1,-1.2,1.5,1.9,1.9,1.4],['ball',g,k*1.45,.75,1.75,1.5,.6,.8]])]
  const W=lean(5.1,15,.34,1.4);sculpt(rows,.26,.3,F(0,5.1,15),'#f0be54',{kind:METAL,s:1.4,tilt:.34})
  // Rays of a crown fan out across the vault.
  for(const s of [-1,1]){const line=(p,a,b,c)=>q.add(horn(p.map(([u,v,n])=>W(s*u,v,n)),a,b,{rings:9,sides:6}),[0,0,0],c,{kind:METAL})
   line([[.42,1.25,2.75],[1.3,1.75,2.55],[2.3,1.5,2.0],[2.9,.95,1.3]],.3,.1,'#2f8f8a');line([[.55,.3,2.45],[1.4,.02,2.42],[2.3,.35,1.9],[3,.2,1.2]],.13,.05,'#2f8f8a');line([[.55,.45,2.45],[1.4,.98,2.42],[2.3,.6,1.9]],.13,.07,'#2f8f8a');line([[0,-2.38,3.12],[.6,-2.45,2.95],[1.25,-2.75,2.5]],.26,.08,'#c4803a');line([[0,-3.05,3.0],[.6,-3,2.85],[1.2,-2.8,2.5]],.28,.08,'#c4803a')
   for(let k=0;k<7;k++)q.block(W(s*(3.2+.12*(k%2)),1.9-k*.95,.7-k*.03),W(1,0,0).map((v,j)=>v-W(0,0,0)[j]).map(v=>v/1.4),[0,1,0],[-fx,0,-fz],1.25,1.2,.9,k%2?'#2f8f8a':'#f0be54','fulrtb',{kind:METAL,bevel:.12,sink:.1})}
  for(let k=-5;k<6;k++){const t=k*.27,e=k%2?6.2:8.6,p=pin(sin(t)*4.4,12,13.6-cos(t)*1.6),m=pin(sin(t)*(4.4+e/2),12.5,13-cos(t)*(e/2+1)),o=pin(sin(t)*(4.4+e),13,12.4-cos(t)*(e+1));q.add(horn([p,m,o],k%2?.42:.62,.04,{rings:6,sides:5}),[0,0,0],k%2?'#4fc8bc':'#ffd060',{kind:METAL})}
  for(const s of [-1,1]){q.gem(...W(s*1.45,.42,2.2),.46,.7,'#5ff0e0',{kind:GLOW,glow:1.6,root:.9});const f=new T.Mesh(strip(1.1,5.3),flow('#d89a3c','#ffe8a0',.6,.95,now));f.position.set(...F(s*2.05,2.5,11.6));f.rotation.y=face;scene.add(f);q.add(ball,F(s*2.05,-.25,11.7),'#e8b856',{kind:LEAF,s:[1.5,.6,1.1],ry:face});out.lights.push([...W(s*1.45,.42,2.6),'#6ff0e0',1])}
  for(let k=0;k<30;k++){const a=k*TAU/30,x=hx+sin(a)*16.6,z=hz+cos(a)*16.6;if(plan.rooms.some(([A,B,C,D])=>x>A-1.4&&x<B+1.4&&z>C-1.4&&z<D+1.4))continue;q.add(ball,[x,-.2,z],k%2?'#f0b838':'#e8b856',{kind:k%2?METAL:LEAF,s:[R(1.4,2.2),R(.6,1.5),1.2],ry:a});if(k%2)for(let j=0;j<7;j++)q.add(tube,[x+R(-1.4,1.4)-sin(a)*.5,R(.1,1),z+R(-1.4,1.4)-cos(a)*.5],'#ffd860',{kind:METAL,s:[.14,.03,.14],rx:R(-.8,.8),rz:R(-.8,.8)})}
  out.lights.push([...F(0,6,13),'#ffd060',2.2])
 }else if(i===5){
  // The Mother Bloom opens downward from the roof, and the whole court grows out of it.
  const petal=(w,l,c)=>sheet((u,v)=>{const s=(v-.5)*2,wide=w*sin(PI*min(1,u*.86+.1))**.7;return [s*wide,-c*u*u*l*.4+abs(s)**2*wide*.34,u*l]},9,6,{both:true})
  const heart=moving(p=>{for(const [n,w,l,c,rx,hue,y] of [[8,1.9,6.2,.3,.12,'#c82a72',0],[8,1.6,4.8,.5,.42,'#e8488e',-.25],[6,1.2,3.5,.4,.8,'#ff7ab0',-.5],[5,.75,2.4,.2,1.15,'#ffb0d0',-.7]])for(let k=0;k<n;k++)p.add(petal(w,l,c),[0,y,0],hue,{kind:LEAF,ry:k*TAU/n+y*3,rx});for(let k=0;k<16;k++){const a=k*2.4,r=.1+.045*k;p.turn(sin(a)*r,-3.1+.05*k,cos(a)*r,[[0,.12,'#fff08a',GLOW,1.7],[.2,.05,'#d8ff7a',GLOW,1],[2.4,.03]],{sides:5})}});heart.position.set(hx,10.6,hz);spin.push([heart,.035,0,'breathe'])
  for(let k=0;k<11;k++){const a=(k+.5)*TAU/11,s=R(-.25,.25);root(q,[[hx+sin(a)*.6,12.6,hz+cos(a)*.6],[hx+sin(a+s)*5,11.7,hz+cos(a+s)*5],[hx+sin(a+s*2)*10,9.4,hz+cos(a+s*2)*10],[hx+sin(a+s)*14.4,6.2,hz+cos(a+s)*14.4],[hx+sin(a)*16.2,2.8,hz+cos(a)*16.2],[hx+sin(a+.05)*16,.1,hz+cos(a+.05)*16]],R(.45,.7),.22,k%2?'#4c5a34':'#5c4a36',{rings:20,sides:7});for(let j=0;j<9;j++){const f=.18+j*.09,r=16.2*min(1,f*1.15),y=12.4-9.5*f**2.1,x=hx+sin(a+s*(1-abs(f-.5)))*r,z=hz+cos(a+s*(1-abs(f-.5)))*r;q.gem(x,y-.3,z,.13,.75,'#8a6a4a',{kind:TIMBER,rx:PI+R(-.8,.8),rz:R(-.8,.8),sides:4,root:.8});if(j%2)q.add(pebble,[x+R(-.6,.6),y+.1,z+R(-.6,.6)],j%4===1?'#4f9a3c':'#d85a94',{kind:LEAF,s:[R(.5,.9),R(.3,.5),R(.5,.9)],ry:j})}}
  for(let k=0;k<24;k++){const a=k*TAU/24+.1,x=hx+sin(a)*16.4,z=hz+cos(a)*16.4;if(plan.rooms.some(([A,B,C,D])=>x>A-1.2&&x<B+1.2&&z>C-1.2&&z<D+1.2))continue;q.add(pebble,[x,R(.2,.8),z],'#48903a',{kind:LEAF,s:[R(.8,1.4),R(.6,1.2),R(.6,1)],ry:k});if(k%2)for(let j=0;j<3;j++)q.gem(x-sin(a)*.6+R(-.7,.7),R(.6,1.4),z-cos(a)*.6+R(-.7,.7),.2,.36,j?'#ff7ab4':'#ffd0e4',{kind:LEAF,rx:R(-.6,.6),root:.8})}
  out.lights.push([hx,7.6,hz,'#ff8ac8',3.2])
 }else if(i===6){
  // The Bellows' forge: a crucible the size of a house pours without end, and its wheels never stop.
  const c=F(0,6.9,12.7);q.turn(...c,[[-3.7,.7,'#7a6a78',METAL],[-3.2,2.1,'#6e6274',METAL],[-1.5,3.1,'#d07c4c',METAL],[-1.1,3.25,'#d07c4c',METAL],[-.7,3.1,'#7a6a78',METAL],[1,3.2,'#d07c4c',METAL],[1.3,3.5,'#d07c4c',METAL],[1.7,3.5,'#5a5062',METAL],[1.7,3,'#ff8a2a',GLOW,1.3],[1.4,0]],{sides:20})
  for(let k=0;k<12;k++){const a=k*TAU/12;q.add(pebble,[c[0]+sin(a)*3.25,c[1]-.9,c[2]+cos(a)*3.25],'#d88a58',{kind:METAL,s:.2})}
  for(const s of [-1,1]){const p=F(s*3.5,7.6,12.7);q.add(tube,p,'#8a5648',{kind:METAL,s:[.4,.7,.4],rz:art.gw?PI/2:0,rx:art.gw?0:PI/2});for(let k=0;k<6;k++)q.add(link,[p[0]+sx*s*.4,p[1]+.3+k*.46,p[2]+sz*s*.4],'#7a7086',{kind:METAL,s:[.24,.34,.55],ry:k%2*PI/2})}
  for(let k=-3;k<4;k++){const a=k*.4+(k%2?.13:-.05),f=(u,y,r)=>F(sin(a)*r,y,12.7-cos(a)*r),l=[.9,2.7,1.3,3,.7,2.1,1.1][k+3];q.add(horn([f(0,8.6,3.3),f(0,8.2,3.72),f(0,8.2-l,3.55)],.22,k%2?.1:.17,{rings:6,sides:6}),[0,0,0],k%2?'#ff7a1e':'#ffb040',{kind:GLOW,glow:1.5})}
  // The pour falls behind the crucible's lip into a trough along the wall.
  const melt=new T.Mesh(strip(3.6,7.6),flow('#ff4a10','#fff0a0',.42,1,now));melt.position.set(...F(0,4,15.9));melt.rotation.y=face;scene.add(melt);for(const s of [-1.6,1.6]){const n=melt.clone();n.position.set(...F(s,3.8,15.7));n.rotation.y=face+s*.4;scene.add(n)}
  for(let k=-6;k<7;k++){const a=k*.075,p=[hx+(fx*cos(a)+sx*sin(a))*16.1,.45,hz+(fz*cos(a)+sz*sin(a))*16.1],U=[sx*cos(a)-fx*sin(a),0,sz*cos(a)-fz*sin(a)],N=[-(fx*cos(a)+sx*sin(a)),0,-(fz*cos(a)+sz*sin(a))];q.block(p,U,[0,1,0],N,1.24,.95,.35,'#4a4252','ft',{bevel:.08});q.slab([p[0]-N[0]*.6,.72,p[2]-N[2]*.6],U,N,[0,1,0],1.24,.9,'#ff7a1e',{kind:GLOW,glow:1.35,bevel:.01,sink:0})}
  const wheel=(r,n)=>p=>{p.add(new T.TorusGeometry(r,.3,6,36),[0,0,0],'#a86444',{kind:METAL,s:[1,1,1.5]});for(let k=0;k<n;k++){const a=k*TAU/n;p.block([sin(a)*(r+.42),cos(a)*(r+.42),0],[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1],r*3.1/n,.62,.7,'#b8744c','fulrtb',metal)}for(let k=0;k<6;k++){const a=k*PI/3;p.block([sin(a)*r*.5,cos(a)*r*.5,0],[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1],.34,r,.4,'#6e5e6c','flrb',metal)}p.add(ball,[0,0,.1],'#d88a58',{kind:METAL,s:[.7,.7,.5]})}
  for(const [u,y,r,rad,n,v] of [[-8.2,4.9,11.9,3.3,20,.2],[8.2,4.9,11.9,3.3,20,-.2],[-13,3.6,9.4,2.2,14,-.33],[13,3.6,9.4,2.2,14,.33]]){const o=moving(wheel(rad,n)),h=new T.Object3D(),p=F(u,y,r);h.position.set(...p);h.rotation.y=atan2(hx-p[0],hz-p[2]);h.add(o);scene.add(h);spin.push([o,v,0,'wheel'])}
  out.lights.push([...F(0,1.6,15),'#ff6a1e',3.4],[...F(0,8.8,12),'#ff9a3a',2]);for(let k=-2;k<3;k++)out.flames.push([...F(k*2,.8,16.5),'#ff8a34',1.4])
 }else{
  // The Dawn Window. Beneath it a broken crown turns, waiting for its shards.
  const pane=new T.Mesh(new T.CircleGeometry(4.8,48).rotateX(.5),new T.ShaderMaterial({side:T.DoubleSide,uniforms:{now,strokes:{value:paintTile()}},vertexShader:'varying vec2 at;void main(){at=vec2(position.x,position.y/cos(.5))/4.8;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float now;uniform sampler2D strokes;varying vec2 at;
   void main(){float r=length(at),a=atan(at.x,at.y)/6.2831853;float n=r<.24?1.:r<.5?12.:r<.78?24.:36.,k=a*n+(r>.5&&r<.78?.5:0.),i=floor(k),f=abs(fract(k)-.5);float ringed=min(min(abs(r-.24),abs(r-.5)),min(abs(r-.78),abs(r-.985)));float petal=r<.24?9.:(.5-f)*6.2831853*r/n;
    float h=fract(sin(i*12.9+floor(r*4.1)*7.7)*437.5);vec3 c=r<.24?vec3(.98,.80,.40):r<.5?mix(vec3(1.,.60,.12),vec3(1.,.80,.28),h):r<.78?mix(vec3(.95,.26,.22),vec3(1.,.48,.52),h):mix(vec3(.10,.42,.90),vec3(.16,.72,.82),h);
    float g=texture2D(strokes,at*.9+i*.13).g;c*=.55+.7*smoothstep(.3,.7,g);c*=1.15+.12*sin(now*.5+i);float lead=smoothstep(.010,.022,min(petal,ringed));gl_FragColor=vec4(mix(vec3(.10,.07,.06),c,lead),1.);
    #include <colorspace_fragment>
   }`}));const V=lean(5.9,13.9,.5);pane.position.set(...V(0,0));pane.rotation.y=face;pane.name='window';scene.add(pane)
  for(let k=0;k<32;k++){const a=k*TAU/32,c=cos(a),d=sin(a),p=V(d*5.05,c*5.05,-.1),o=V(0,0),X=V(c,-d),Y=V(d,c),Z=V(0,0,1),U=X.map((v,j)=>v-o[j]),T1=Y.map((v,j)=>v-o[j]),N1=Z.map((v,j)=>v-o[j]);q.block(p,U,T1,N1,1.04,.7,.9,k%4?L.stone[3]:'#f0c050','fulrtb',{bevel:.1,kind:k%4?ROCK:METAL})}
  for(let k=0;k<16;k++){const a=k*TAU/16,c=cos(a),d=sin(a),p=V(d*5.75,c*5.75,0),o=V(0,0),X=V(c,-d),Y=V(d,c),Z=V(0,0,1),U=X.map((v,j)=>v-o[j]),T1=Y.map((v,j)=>v-o[j]),N1=Z.map((v,j)=>v-o[j]);q.block(p,U,T1,N1,.36,k%2?.9:1.6,.3,'#f0c050','fblrt',{kind:METAL,bevel:.12,sink:.1})}
  const crown=moving(p=>{for(let k=0;k<8;k++){const a=k*TAU/8,o=k===2?.7:0;p.block([sin(a)*2.6,o,cos(a)*2.6],[cos(a),0,-sin(a)],[0,1,0],[sin(a),0,cos(a)],1.75,.55,.24,'#f0c050','fbtulr',metal);p.gem(sin(a)*2.6,.2+o,cos(a)*2.6,.3,k%2?1.5:2.2,'#ffe08a',{kind:METAL,sides:4,root:.9});p.gem(sin(a)*2.76,-.2+o,cos(a)*2.76,.18,.46,['#ff6a5a','#ffb03a','#8ff0ff','#c08aff','#ffe45a','#6af0b0','#ff8a3a','#fff6c0'][k],{glow:1.8,root:.9})}});crown.position.set(hx,7.6,hz);spin.push([crown,.16,0,'float'])
  for(const [u,w] of [[-3,1.3],[0,1.8],[3,1.3]]){const a=V(u,1.5,.2),b=F(u*1.7,0,3.5+abs(u)*.8);shafts.push([a[0],a[1],a[2],w,b[0],b[2],w*1.9,u?u<0?'#ff9a8a':'#8accff':'#ffe08a',.30])}
  for(const s of [-1,1]){const p=F(s*8.6,0,14.4);// Two winged guardians kneel beside the window.
   const g='#ece2cc',r=[['ball',g,0,1.5,0,1.5,2,1.3],['limb',g,0,2.4,0,0,4.1,.1,.75,.5],['ball',g,0,5,.2,.8,1,.85],['limb',g,-.6,3.8,.1,-.35,2.6,.95,.26,.2],['limb',g,.6,3.8,.1,.35,2.6,.95,.26,.2],['ball',g,0,.5,.3,2,1.1,1.8]],m=flesh(r,{step:.2,blend:.2});q.add(m.geometry,p,g,{ry:atan2(hx-p[0],hz-p[2]),glow:1});m.geometry.dispose()
   const ry=atan2(hx-p[0],hz-p[2]);for(const w of [-1,1])for(let k=0;k<6;k++){const t=.35+k*.23,ox=w*(.5+sin(t)*1.5),X=p[0]+ox*cos(ry)-.4*sin(ry),Z=p[2]-ox*sin(ry)-.4*cos(ry);q.block([X,4.1+cos(t)*1.6,Z],[cos(ry)*cos(t)*1,-sin(t)*w,-sin(ry)*cos(t)],[w*sin(t)*cos(ry),cos(t),-w*sin(t)*sin(ry)],[sin(ry),0,cos(ry)],.5,3-k*.22,.16,k%2?g:'#e8c878','fblrt',{bevel:.12,sink:.06})}
   q.block([p[0]+sin(ry)*1.05,2.6,p[2]+cos(ry)*1.05],[cos(ry),0,-sin(ry)],[0,1,0],[sin(ry),0,cos(ry)],.3,4.6,.14,'#f0c050','fblrt',{kind:METAL,bevel:.1,sink:.05});q.gem(p[0]+sin(ry)*1.05,4.7,p[2]+cos(ry)*1.05,.2,.6,'#ffe08a',{kind:GLOW,glow:1.7})}
  out.lights.push([...V(0,0,1.4),'#ffd080',1.6],[hx,7.6,hz,'#ffe49a',2.4])
 }
 q.raise(scene,stone,{cast:true})
 // --- Moving parts ---------------------------------------------------------------------------
 art.plain.visible=art.halo.visible=false
 const [ga,gb,gc,gd]=gate,span=art.gw?gb-ga:gd-gc,gt=art.gw?0:PI/2,G=(u,y,n=0)=>[u*cos(gt)+n*sin(gt),y,-u*sin(gt)+n*cos(gt)]
 reshape(art.bars,stone,q=>{
  if(i===5){for(let k=0;k<12;k++){const u=(k/11-.5)*span,s=R(-.5,.5);root(q,[G(u,-.2),G(u+s,1.4,.25),G(u-s,2.9,-.25),G(u*.7,4.6)],.2,.09,k%2?'#4c5a34':'#6a4a48');for(let j=0;j<4;j++)q.gem(...G(u+R(-.3,.3),.6+j,.1),.07,.45,'#a88a6a',{kind:TIMBER,rx:R(-1.5,1.5),rz:R(-1.5,1.5),sides:4,root:.9})}q.gem(...G(0,1.7),.5,1.2,'#ff5aa0',{glow:1.8,root:.7})}
  else if(i===2){for(let k=0;k<9;k++){const u=(k/8-.5)*span;q.gem(...G(u,-.2,k%2*.25-.12),.44,k%2?4.6:3.7,k%2?'#8fd8f4':'#c8f2ff',{rz:R(-.08,.08),root:.5})}for(let k=0;k<5;k++)q.gem(...G((k/4-.5)*span*.8,4.8,.2),.3,2.4,'#b4ecff',{rx:PI,root:.7})}
  else{const n=round(span/.62),t=i===6?'#7a6876':i===4||i===7?'#e8b848':i===3?'#d8ac50':iron;for(let k=0;k<=n;k++){const u=(k/n-.5)*(span-.2);q.box(...G(u,2.2),.13,4.5,.13,t,gt+PI/4,metal);q.gem(...G(u,4.3),.13,.55,L.trim,{kind:METAL,sides:4,root:.8});q.gem(...G(u,.1),.11,.4,t,{kind:METAL,rx:PI,sides:4,root:.8})}
   for(const y of [.7,2.1,3.6])q.box(...G(0,y),span,.24,.24,L.trim,gt,{kind:i===1?ROCK:METAL,bevel:.05,sink:.05});q.add(ring,G(0,2.1),L.trim,{kind:METAL,s:[1.05,1.05,2],ry:gt});for(let k=0;k<8;k++){const a=k*PI/4;for(const f of [-1,1])q.gem(...G(sin(a)*.5,2.1+cos(a)*.5,f*.12),.12,.62,L.trim,{kind:METAL,ry:gt,rz:-a,sides:4,root:.9})}q.gem(...G(0,1.62),.36,.96,tone.glow,{glow:1.9,root:.8})}})
 {const w=plan.hidden.wall,ww=w[1]-w[0]>w[3]-w[2],l=ww?w[1]-w[0]:w[3]-w[2],n=max(2,round(l/1.1));reshape(art.secret,stone,q=>{for(let j=0;j<6;j++)for(let k=0;k<n+(j%2);k++){const a=max(-l/2,-l/2+(k-(j%2)/2)*l/n),b=min(l/2,-l/2+(k+1-(j%2)/2)*l/n),u=(a+b)/2;if(b-a>.1)q.box(ww?u:0,.45+j*.88,ww?0:u,b-a,.87,.8,i===5?'#5c8a40':L.stone[(j+k)%5],ww?0:PI/2,{bevel:.1,sink:.1,rough:.04,kind:i===5?LEAF:ROCK})}q.box(0,.03,0,ww?l:1.9,.05,ww?1.9:l,tone.glow,0,{kind:GLOW,glow:1.1,bevel:.01,sink:.01})})}
 reshape(art.chest,stone,q=>chestLook(q,i===5?'#6e5840':'#8a5236',L.trim==='#d4e8f4'?'#8fb8d0':gold))
 for(const k of art.keys){
  reshape(k.base,stone,q=>{
   if(i===1){q.turn(0,0,0,[[0,1.5,L.stone[2]],[.35,1.45,L.stone[0]],[1.1,1.4,'#4fb39a',METAL],[1.3,1.46,L.stone[1]],[2.6,.95,L.stone[2]],[3.6,.5,'#d07848',METAL],[3.9,.62,'#d07848',METAL],[4,.42,'#2a1a18'],[3.9,0]],{sides:16});for(let j=0;j<4;j++){const a=j*PI/2+PI/4;for(let e=-2;e<3;e++){const t=e*.55;q.block([sin(a)*1.4+cos(a)*sin(t)*.55,.42+cos(t)*.45,cos(a)*1.4-sin(a)*sin(t)*.55],[cos(a)*cos(t),-sin(t),-sin(a)*cos(t)],[cos(a)*sin(t),cos(t),-sin(a)*sin(t)],[sin(a),0,cos(a)],.32,.26,.26,'#c9a07a','flrtu',{bevel:.04,sink:.04})}q.box(sin(a)*1.4,.35,cos(a)*1.4,.72,.6,.1,'#1c1012',a,{bevel:.02,sink:.02})}}
   else if(i===4){for(const s of [-1,1]){q.box(s*1.05,1.7,0,.3,3.5,.34,'#8a5236',0,wood);q.turn(s*1.05,0,0,[[0,.4,L.stone[3]],[.3,.34,gold,METAL],[.42,.2]],{sides:10})}q.box(0,3.5,0,2.9,.36,.42,gold,0,metal);q.turn(0,1.35,0,[[0,.84,gold,METAL],[.12,.86,'#f0c050',METAL],[.3,.7,'#4fc8bc',METAL],[.42,.68,'#f0c050',METAL],[1.1,.44,gold,METAL],[1.35,.14,gold,METAL],[1.95,.07]],{sides:18});for(let j=0;j<k.extra;j++){const u=(j-(k.extra-1)/2)*.6;q.turn(u,0,1.15,[[0,.18,cream,LEAF],[.06,.15,cream,LEAF],[.52,.13,cream,LEAF],[.5,0]],{sides:10})}}
   else if(i===5){for(let j=0;j<8;j++){const a=j*TAU/8;root(q,[[sin(a)*1.6,0,cos(a)*1.6],[sin(a+.3)*1.35,1.1,cos(a+.3)*1.35],[sin(a+.8)*.7,2.3,cos(a+.8)*.7],[sin(a+1.4)*.2,2.8,cos(a+1.4)*.2]],.2,.05,j%2?'#6a3a4a':'#4c5a34');q.gem(sin(a+.3)*1.4,1.1,cos(a+.3)*1.4,.07,.5,'#a88a6a',{kind:TIMBER,rx:cos(a)*1.2,rz:-sin(a)*1.2,sides:4,root:.9})}}
   else if(i===2||i===6){q.turn(0,0,0,[[0,.95,L.stone[2]],[.3,.9,L.trim,i===6?METAL:ROCK],[.42,.6,L.stone[1]],[1.7,.52,L.trim,i===6?METAL:ROCK],[1.85,.72,L.trim,i===6?METAL:ROCK],[2.05,0]],{sides:8});q.add(tube,[0,2.3,.35],iron,{kind:METAL,s:[.14,.8,.14],rx:PI/2});q.box(0,2.2,0,.5,.7,.5,L.stone[3],0,{bevel:.08})}
   else q.turn(0,0,0,[[0,1.02,L.stone[3]],[.28,.96,gold,METAL],[.42,.62,L.stone[1]],[1.2,.42,gold,METAL],[1.36,.72,gold,METAL],[1.62,.84,gold,METAL],[1.72,.8,'#3a2a24'],[1.6,0]],{sides:16})})
  if(i===4)k.part.position.y=.72
  reshape(k.part,stone,q=>{
   if(i===2||i===6){const t=i===6?'#d07848':'#a8c8dc';q.add(ring,[0,0,0],t,{kind:METAL,s:[.8,.8,1.6]});for(let j=0;j<8;j++){const a=j*PI/4;q.block([sin(a)*.5,cos(a)*.5,0],[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1],.12,1,.14,t,'fblr',metal);q.add(pebble,[sin(a)*1.02,cos(a)*1.02,0],L.trim,{kind:METAL,s:.13})}q.gem(0,-.2,.1,.24,.5,tone.glow,{glow:1.8,root:.9})}
   else if(i===3){q.turn(0,0,0,[[-.1,.42,gold,METAL],[.1,.36,gold,METAL],[.14,0]],{sides:12});q.add(ring,[0,1,0],gold,{kind:METAL,s:[.86,.86,1.8]});q.add(ball,[0,1,0],'#9fe6ff',{glow:1.5,s:[.76,.76,.16]});for(let j=0;j<8;j++){const a=j*PI/4;q.gem(sin(a)*.86,1+cos(a)*.86,0,.07,.3,gold,{kind:METAL,rz:-a,sides:4,root:.9})}}
   else if(i===5){for(let j=0;j<7;j++)q.gem(sin(j*2.1)*.2,-.3+R(0,.2),cos(j*2.1)*.2,.28,1,j%2?'#ff6ab0':'#ff2f80',{glow:1.7,rx:cos(j*2.1)*.5,rz:-sin(j*2.1)*.5,root:.6})}
   else if(i===1)for(let j=0;j<8;j++){const a=j*PI/4;q.gem(sin(a)*.32,-.18,cos(a)*.32,.045,j%2?.42:.3,j%2?'#ffd060':'#ff7a24',{kind:GLOW,glow:1.5,root:.8})}
   else if(i===4)for(let j=0;j<k.extra;j++){const u=((j-(k.extra-1)/2)*.6)/1.35;q.gem(u,-.12,1.15/1.35,.06,.3,'#ffd060',{kind:GLOW,glow:1.8,root:.9})}
   else for(let j=0;j<6;j++)q.gem(sin(j*2.1)*.16*(j>0),-.1,cos(j*2.1)*.16*(j>0),j?.13:.2,j?.62:1.05,j%2?'#fff0a0':'#ffb83a',{kind:GLOW,glow:1.7,root:.8})})
 }
 if(art.prism)reshape(art.prism,stone,q=>{q.turn(0,0,0,[[0,1.4,L.stone[3]],[.35,1.3,gold,METAL],[.55,.85,L.stone[1]],[.8,.5,gold,METAL],[1,.6,gold,METAL],[1.05,0]],{sides:14});q.gem(0,1.1,0,.85,3.9,'#c8a8ff',{glow:1.5,root:.6});for(let j=0;j<5;j++){const a=j*TAU/5;q.gem(sin(a)*.55,1,cos(a)*.55,.22,1.5,'#8ad0ff',{glow:1.4,rx:cos(a)*.45,rz:-sin(a)*.45})}})
 const sky=air(scene,{...out,shafts,dust:L.air})
 let goodsSet=null;furnish(scene,field,j=>{for(const {0:name,1:x,2:z,3:a,4:s,5:y=0} of kitSpots)j.put(name,x,y,z,a,{s})}).then(r=>{goodsSet=r})
 return {field,tick(t,p,camera,level=1){
  field.now.value=t;sky.tick(t,p.x,p.z);if(camera)settle(stone,camera,level);if(goodsSet&&camera)thin(goodsSet.group,camera,level)
  for(const {0:o,1:v,2:k,3:way} of spin){if(way==='wheel')o.rotation.z=t*v;else o.rotation.y=t*v+k;if(way==='breathe')o.scale.setScalar(1+.025*sin(t*.8));if(way==='float')o.position.y=7.6+.25*sin(t*.7)}
 }}
}
// Pieces the level 60 places in halls.js, spires.js and courts.js also set out.
export {brazier,lantern,root,mushroom,flow,ball,pebble,ring as hoop,tube,stud,link}

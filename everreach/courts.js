// Ten great halls, each with a floor 17 metres across for the fight and one huge thing to
// remember it by. The first eight are the Vaults, one for each land. Then the grand court of
// the short Raid and the Hall of Echoes, and the old press house of Sunvale's Heroic.
// Everything solid stands outside the 17 metres, so nothing here can block a hero.
import * as T from './three.js'
import {Hall,metal,wood,cloth} from './halls.js'
import {brazier,lantern,mushroom,ball,pebble,hoop,tube,link} from './crypts.js'
import {horn} from './carve.js'
import {ROCK,TIMBER,METAL,GLOW,CRYSTAL,LEAF} from './vault.js'
const {PI,sin,cos,abs,max,min,hypot,floor}=Math,TAU=PI*2,Y=[0,1,0],gold='#e0a848',iron='#5a6178',lit={kind:GLOW,glow:1.15}
const smooth={kind:GLOW,glow:.9,bevel:.02,sink:.02}
// Angles run from north, the wall a hero sees first, round by the east.
const at=(a,r,y=0)=>[sin(a)*r,y,-cos(a)*r]
const spread=(n,off=0)=>Array.from({length:n},(_,k)=>(k+off)*TAU/n)
const turned=a=>Math.atan2(-sin(a),cos(a))
// A block that faces the middle of the room.
const stand=(q,a,r,y,w,h,d,tone,sides='ftlr',o)=>q.block(at(a,r,y),[cos(a),0,sin(a)],Y,[-sin(a),0,cos(a)],w,h,d,tone,sides,o)
export const names=['Hollow Forge','Small Hours','Altar of Snow','The Dark Lens','The Salt Tomb','The Last Nest','The Ember Gate','The Dawn Mirror','The Grand Court','The Press House']

// Light for the people in it, and a camera that stays inside the walls.
const airs=[['#2a1614','#ffd2a8'],['#1a1c3c','#e4dcff'],['#a8c8e8','#f0f8ff'],['#2a1c50','#dcc8ff'],['#382624','#ffe0c0'],['#8fc4a4','#fff4d0'],['#1e1418','#ffc49a'],['#ffd8b8','#fff0d8'],['#1c1826','#ffe4c4'],['#241a16','#ffdcb0']]
export function openCourt(scene,n,{hue,tier,region,plain,hero,detail}){
 const [mist,warm]=airs[n],hemi=new T.HemisphereLight(warm,mist,2),key=new T.DirectionalLight(warm,1.9),rim=new T.DirectionalLight(hue,.8);key.position.set(-7,13,6);rim.position.set(4,6,-9)
 scene.background=new T.Color(mist);scene.fog=new T.FogExp2(mist,.006);scene.add(hemi,key,rim);let hall=null
 raiseCourt(n,{hue,tier,region,plain}).then(h=>{hall=h;scene.add(h.group)}).catch(e=>console.error(e))
 return (t,camera)=>hall?.tick(t,hero(),camera,detail())
}
export function within(p,x,z,R=27){let f=1;while(f>.42&&hypot(p.x+(x-p.x)*f,p.z+(z-p.z)*f)>R)f-=.04;return f}
export async function raiseCourt(n,{hue,tier=1,region=0,plain=false}){
 const h=await [forge,hours,snow,lens,salt,nest,ember,mirror,court,press][n]({hue,tier,region,plain});h.group.name='court '+n;return h
}
// The shell most rooms share: a paved round floor, a kerb and a wall with bays.
async function shell(o){
 const R=o.R??21,{stone,trim,lamps=[],open=0}=o
 const h=new Hall({box:[-27,27,-27,27],hold:(x,z)=>hypot(x,z)<R+3,open:{r:17.3,low:.8},seed:o.seed,gloss:o.gloss??.5,moss:o.moss,grown:o.grown,alt:stone[1],dim:o.dim,lamps:[...spread(8,.5).map(a=>{const {0:x,2:z}=at(a,17.6);return [x,2.6,z,o.fire,1.25*(o.glare||1),10]}),[0,5,0,o.heart||o.hue,o.glare||1,15],...lamps]},o.plain),{q}=h
 h.paving({R:17.6},{tones:o.paving,trim,ring:o.ring||trim,ringKind:o.ringKind,inlay:o.inlay||[4.6,12.8]});await h.pour()
 // A step up to the walk beyond the fight.
 q.turn(0,-.4,0,[[.4,17.9,trim,o.ringKind??ROCK],[.72,18,trim,o.ringKind??ROCK],[.74,R+.6]],{sides:48});q.turn(0,0,0,[[.33,18,o.paving[1]],[.331,R+.6]],{sides:48})
 if(o.high>3)q.turn(0,0,0,[[.3,R,o.stone[2]],[.301,32]],{sides:32})
 if(o.high){const N=o.facets||24;h.round(R,o.high,{tones:stone,trim,facets:N,course:o.course||[.8,1.2],long:o.long||[1.3,2.3],bevel:o.bevel,rough:o.rough,hole:o.hole});await h.pour()}
 return h
}
// Piers between the bays, and ribs that meet above.
function piers(h,list,{r=20.2,top=11,w=1.1,shaft,base,cap,kind=ROCK,rib,eye=5,crown=17}){const {q}=h
 for(const a of list){
  stand(q,a,r,.7,w*1.7,1.4,w*1.7,base,'ftlr',{bevel:.1,kind});stand(q,a,r,1.6,w*1.35,.42,w*1.35,cap,'ftlr',{bevel:.08,kind:METAL})
  for(let y=1.8,k=0;y<top-1;y+=1.5,k++)stand(q,a,r,y+.75,w,1.5,w,Array.isArray(shaft)?shaft[k%shaft.length]:shaft,'flr',{bevel:.09,kind})
  stand(q,a,r,top-.75,w*1.35,.4,w*1.35,cap,'ftlru',{bevel:.08,kind:METAL});stand(q,a,r-.1,top-.2,w*1.8,.8,w*1.9,base,'ftlru',{bevel:.1,kind})
  if(rib)h.limb([at(a,r,top),at(a,r*.86,top+(crown-top)*.5),at(a,r*.58,top+(crown-top)*.86),at(a,eye,crown)],w*.42,w*.3,rib,METAL,{rings:9,sides:6})
 }}
const fires=(h,list,hue,o={})=>{for(const a of list){const {0:x,2:z}=at(a,18.8);brazier(h.q,x,z,hue,h.out,{h:1.9,r:.6,s:1.2,...o})}}
// A wide stair and stage on the north side for whatever the room was built round.
const stage=(q,tone,trim,{w=9,r=20,n=3}={})=>{for(let k=0;k<n;k++)for(let u=0;u<3;u++)q.box((u-1)*(w-k*1.1)/3,.55+k*.4,-r-k*.5+.4,(w-k*1.1)/3,.42,3.4-k*.6,k===n-1?trim:tone,0,{bevel:.07})}
const roof=(h,tone,{R=21.4,y=11,top=18,eye=5}={})=>{const rows=5;for(let k=0;k<rows;k++){const f=k/rows,g=(k+1)/rows,c=v=>cos(v*PI/2),s=v=>sin(v*PI/2),r0=eye+(R-eye)*c(f),r1=eye+(R-eye)*c(g),y0=y+(top-y)*s(f),y1=y+(top-y)*s(g),n=24;for(const a of spread(n,.5)){const m=(r0+r1)/2,l=hypot(r0-r1,y1-y0),V=at(a,(r1-r0)/l,(y1-y0)/l),N=at(a,-(y1-y0)/l,(r1-r0)/l);h.q.slab(at(a,m,(y0+y1)/2),[cos(a),0,sin(a)],V,N,TAU*m/n+.12,l+.05,h.pick(tone),{bevel:.1,sink:.12,rough:.02})}}}

// The smith left the hammer hanging. It still falls, and the anvil still rings with light.
async function forge({hue,tier,plain}){
 const stone=['#8c5444','#9c6250','#7c4a3e','#a8705a'],trim='#c89468'
 const h=await shell({R:21,high:11,seed:611,glare:0.85,stone,trim,paving:['#7c6a66','#8c7872','#6e5e5c','#968480'],ring:gold,ringKind:METAL,fire:'#ff9a3a',heart:'#ffb060',dim:[.52,.40,.40],plain,lamps:[[0,3,-17,'#ff8a3a',1.1,13]]}),{q}=h
 roof(h,['#5c4040','#684a48','#503a3c'],{eye:4.6});await h.pour()
 piers(h,spread(8,.5),{shaft:stone,base:'#7c4a3e',cap:gold,rib:iron})
 // Furnace mouths in every third bay.
 for(const a of spread(8,.0).filter(a=>a)){for(let k=0;k<3;k++)stand(q,a,20.55,1.7+k*1.9,4.2,1.9,.1,['#ff6a1a','#ff9430','#ffc060'][2-k],'f',{kind:GLOW,glow:1-k*.16,bevel:.02,sink:.02});for(let k=-1;k<2;k++)h.limb([at(a+k*.055,20.3,.6),at(a+k*.055,20.3,6.9)],.13,.13,iron,METAL,{rings:2,sides:5});stand(q,a,20.3,7.2,5,.8,1.2,gold,'fulr',metal);for(const e of [-.12,.12])for(let y=0;y<4;y++)stand(q,a+e,20.4,1.2+y*1.6,.8,1.56,1,stone[y],'flr',{bevel:.1});h.out.lights.push([...at(a,20,3.2),'#ff8a34',1.8])}
 stage(q,'#7c6a66',gold,{w:11});await h.pour()
 // The anvil, as big as a barn.
 const z=-20.6,anvil=h.part(q=>{const z=0;q.box(0,2.4,z,5,1.6,3,'#4e566e',0,{...metal,bevel:.16});q.box(0,3.6,z,3.2,1.2,2.1,'#5a6480',0,{...metal,bevel:.12});q.box(0,5,z,7,1.7,3,'#727e9e',0,{...metal,bevel:.18});q.box(0,5.92,z,6.6,.16,2.7,'#aab6d4',0,metal)
 q.add(horn([[3.2,5.1,z],[5.2,5.35,z],[7.4,5.9,z]],1,.12,{rings:8,sides:9}),[0,0,0],'#727e9e',{kind:METAL});q.add(horn([[-3.4,5.4,z],[-5.2,5.5,z]],.8,.62,{rings:3,sides:4}),[0,0,0],'#727e9e',{kind:METAL});for(let k=-2;k<3;k++)q.gem(k*1.15,5,z+1.52,.28,.95,k+3<=tier||tier>5?hue:'#ff9a40',{...lit,sides:4,rx:.05,root:.9})
 q.box(0,6.12,z,2.6,.22,.7,'#ffb040',.3,{...lit,glow:1.5});});anvil.scale.setScalar(1.35);anvil.position.set(0,-.9,z);h.out.lights.push([0,8.6,z+1,'#ffa040',2])
 const hammer=h.part(p=>{p.box(0,0,0,4.6,2.5,2.5,'#7c88a8',0,{...metal,bevel:.2});for(const e of [-2.1,2.1])p.box(e,0,0,.7,2.9,2.9,gold,0,{...metal,bevel:.14});p.gem(0,-.7,1.3,.5,1.5,hue,{...lit,sides:4,root:.9});p.box(0,4.4,0,.7,6.6,.7,'#7a4e34',0,wood);for(const y of [1.5,4.2,7])p.box(0,y,0,.95,.4,.95,gold,0,metal)});hammer.position.set(0,9.4,z);hammer.scale.setScalar(1.2)
 h.ticks.push(t=>{const f=(t*.24)%1;hammer.position.y=f<.12?13.4-4*(f/.12)**2:f<.3?9.4:9.4+4*(1-cos((f-.3)/.7*PI))/2})
 fires(h,spread(8,.5),'#ffa040')
 // Finished blades wait along the walls, with buckets and coal.
 for(const a of spread(8,.25)){for(let k=-1;k<2;k++){const b=a+k*.05;stand(q,b,20.4,2.5,.34,3.2,.12,'#aeb8d0','flr',metal);q.gem(...at(b,20.4,4.05),.26,.9,'#c8d2e8',{kind:METAL,sides:4,root:.8});stand(q,b,20.35,.95,1,.18,.24,gold,'ftlr',metal)}}
 for(const a of spread(8,.75)){const {0:x,2:zz}=at(a,19.4);q.turn(x,.33,zz,[[0,.6,'#7a4e34',TIMBER],[.3,.66,iron,METAL],[.42,.66,'#7a4e34',TIMBER],[.95,.72,iron,METAL],[1.05,.72],[1.04,0]],{sides:10});for(let k=0;k<4;k++)q.add(pebble,[x+h.r(-.4,.4),1.35,zz+h.r(-.4,.4)],k%2?'#3a3440':'#ff7a30',{kind:k%2?ROCK:GLOW,s:.3})}
 h.out.shafts.push([0,17,0,2.4,0,0,5,'#ffb870',.2]);return h.finish({dust:'#ff9a50'})
}

// A clock that has said ten to three for a hundred years, though its wheels never stop.
async function hours({hue,tier,plain}){
 const stone=['#4a5684','#566296','#3f4a76','#6470a4'],trim='#c89a4c'
 const h=await shell({R:21,high:12,seed:733,stone,trim,paving:['#58608c','#666e9c','#4c547e','#727aa8'],ring:gold,ringKind:METAL,inlay:[3.4,8.8,14.4],fire:'#ffc46a',dim:[.40,.42,.60],gloss:.8,plain,lamps:[[0,8,-17,'#ffe0a0',.6,15]]}),{q}=h
 roof(h,['#2c3260','#343a6c','#262c56'],{y:12,top:19,eye:.6});for(let k=0;k<70;k++){const a=k*2.4,f=h.r(.1,.92),r=20.6*cos(f*PI/2);q.gem(...at(a,r,12.1+6.5*sin(f*PI/2)-.4),.1,.24,k%4?'#fff0c0':hue,{...lit,glow:1.4,sides:4})}await h.pour()
 piers(h,spread(8,.5),{top:12,shaft:stone,base:'#3f4a76',cap:gold,rib:gold,crown:18.4,eye:1})
 // Hours are marked across the floor.
 for(let k=0;k<12;k++){const a=k*TAU/12;q.add(new T.CircleGeometry(1,4).rotateX(-PI/2),at(a,11.4,.035),k%3?gold:hue,{kind:k%3?METAL:GLOW,glow:.9,s:[.26,1,k%3?.6:.8],ry:-a})}
 const c=[0,8.2,-19.9],face=(r,z,tone,kind,glow)=>{const d=new T.CylinderGeometry(r,r,.4,40);q.add(d,[c[0],c[1],c[2]+z],tone,{kind,glow,rx:PI/2})}
 face(7,0,gold,METAL);face(6.5,.12,'#f0dcac',GLOW,.6);face(2.5,.2,gold,METAL);face(2.2,.24,'#3a4478',ROCK)
 for(let k=0;k<12;k++){const a=k*TAU/12,s=sin(a),y=cos(a);q.block([s*5.4,c[1]+y*5.4,c[2]+.45],[y,-s,0],[s,y,0],[0,0,1],k%3?.34:.6,1.5,.16,k%3?'#4a3a5a':'#2c2450','ftlrb',metal);q.gem(s*6.75,c[1]+y*6.75-.3,c[2]+.3,.3,.7,k<tier?hue:'#b0a8c8',{...lit,sides:4})}
 const hand=(l,w,tone,turn)=>{const o=h.part(p=>{p.box(0,l*.42,0,w,l*.9,.14,tone,0,metal);p.gem(0,l*.82,0,w*1.3,l*.24,tone,{kind:METAL,sides:4,root:.8});p.gem(0,l*.44,.1,w*.8,.9,hue,{...lit,sides:4})});o.position.set(c[0],c[1],c[2]+.62);o.rotation.z=turn;return o}
 hand(3.4,.5,'#3a2c58',-1.45);const long=hand(5.2,.34,'#3a2c58',1.05);h.ticks.push(t=>{long.rotation.z=1.05+.05*(floor(t)%2)*(1-min(1,(t%1)*6))})
 const bob=h.part(p=>{p.box(0,-2.4,0,.24,4.8,.16,gold,0,metal);p.add(new T.CylinderGeometry(1.1,1.1,.3,24),[0,-5.2,0],gold,{kind:METAL,rx:PI/2});p.add(new T.CylinderGeometry(.72,.72,.36,20),[0,-5.2,.03],hue,{...lit,rx:PI/2})});bob.position.set(0,7.8,-18.9);h.ticks.push(t=>{bob.rotation.z=.34*sin(t*1.57)})
 stage(q,'#58608c',gold,{w:9,r:20.4,n:2})
 // Wheels turn in every bay, each driving the next.
 const wheel=(r,teeth,tone)=>h.part(p=>{p.add(new T.TorusGeometry(r,.22*r**.3,5,28),[0,0,0],tone,{kind:METAL});for(let k=0;k<teeth;k++){const a=k*TAU/teeth;p.block([sin(a)*(r+.24),cos(a)*(r+.24),0],[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1],.4,.5,.4,tone,'ftlr',metal)}for(let k=0;k<5;k++){const a=k*TAU/5;p.block([sin(a)*r*.5,cos(a)*r*.5,0],[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1],.3,r,.2,tone,'flr',metal)}p.add(ball,[0,0,.1],hue,{...lit,s:.36})})
 for(const [k,a] of spread(8).entries()){if(!k)continue;for(const [j,[u,y,r]] of [[-.055,4,1.7],[.1,6.6,1.15]].entries()){const o=wheel(r,j?10:14,(k+j)%2?gold:'#c07a4c'),g=new T.Group();g.position.set(...at(a+u,20.35,y));g.rotation.y=turned(a+u);g.add(o);h.group.add(g);h.turning.push([o,(j?-.42:.29)*(k%2?1:-1),'z'])}}
 for(const a of spread(8,.5)){const {0:x,2:z}=at(a,18.6);q.turn(x,.33,z,[[0,.62,gold,METAL],[.2,.5,gold,METAL],[.24,.42,'#a8e0f0',CRYSTAL],[.8,.4,'#a8e0f0',CRYSTAL],[1.2,.1,'#ffe2a0',CRYSTAL],[1.6,.4,'#a8e0f0',CRYSTAL],[2.2,.42,gold,METAL],[2.24,.5,gold,METAL],[2.4,.62,gold,METAL],[2.42,0]],{sides:10});lantern(q,...at(a,18.7,5.2),'#ffd07a',h.out,1.6)}
 h.out.lights.push([c[0],c[1],c[2]+1,'#ffe0a0',1.6]);h.out.shafts.push([0,17,-4,2.4,0,2,5,'#cfd8ff',.18]);return h.finish({dust:'#ffe2a0'})
}

// Pilgrims carried the altar up here in pieces. The mountain has been adding to it since.
async function snow({hue,tier,plain}){
 const stone=['#a8c4dc','#bcd4e8','#94b2ce','#d0e2f0'],ice='#8fdcff'
 const h=await shell({R:21,high:2.6,seed:907,glare:0.75,stone,trim:'#e4f2fc',paving:['#a4bcd2','#b8cee0','#92acc6','#c8dae8'],ring:'#7fd0ea',inlay:[4.6,10.4],fire:'#a8e4ff',heart:'#ffffff',dim:[.38,.44,.60],gloss:.8,plain,lamps:[[0,4,-18,hue,.8,13]]}),{q}=h
 // Snow lies along the walk and against the wall.
 for(let k=0;k<70;k++){const a=k*2.4,r=h.r(18.8,22);q.add(ball,at(a,r,.3),k%3?'#eef7ff':'#dcecfa',{kind:LEAF,s:[h.r(1,2.2),h.r(.3,.9),h.r(.8,1.6)],ry:k})}
 for(let k=0;k<40;k++){const a=k*2.4,r=16.9+h.r(0,.8);q.add(ball,at(a,r,-.02),'#e8f4ff',{kind:LEAF,s:[h.r(.6,1.4),.12,h.r(.4,.8)],ry:k})}await h.pour()
 for(const [k,a] of spread(10,.5).entries()){const broken=k%4===2,t=broken?4.6:9.6;const {0:x,2:z}=at(a,19.6);q.turn(x,.3,z,[[0,1.3,'#e4f2fc'],[.5,1.15,'#a8c4dc'],[.8,.86,'#bcd4e8'],[t*.5,.8,'#c8dcec'],[t,.76,'#e4f2fc'],[t+.1,1.1,'#e4f2fc'],[t+.7,1.2,'#d0e2f0'],[t+.75,.2]],{sides:8,lean:broken?.05:0});q.add(ball,[x,t+1.1,z],'#f4faff',{kind:LEAF,s:[1.25,.45,1.25]});for(let j=0;j<5;j++)q.gem(x+sin(j*1.3)*1,t+.4,z+cos(j*1.3)*1,.16,h.r(.8,1.9),ice,{kind:CRYSTAL,rx:PI,root:.7,sides:5})}
 await h.pour()
 stage(q,'#bcd4e8','#e4f2fc',{w:12,r:20});const z=-21.2;q.box(0,2,z,5.4,1.1,2.4,'#d0e2f0',0,{bevel:.12});q.box(0,2.72,z,6.2,.4,3,'#f0f8ff',0,{bevel:.1});for(let k=-2;k<3;k++)q.slab([k,2,z+1.22],[1,0,0],Y,[0,0,1],.5,.7,k+3<=tier||tier>5?hue:ice,smooth)
 // A crown of ice stands over it.
 for(const [u,g,r,w] of [[0,11,1.5,0],[-2.3,8,1.1,.16],[2.3,8.4,1.1,-.16],[-4.4,5.6,.95,.3],[4.4,5.8,.95,-.3],[-6.2,3.6,.8,.44],[6.2,3.6,.8,-.44]])q.gem(u,1.4,z-1.9+abs(u)*.12,r,g,u?ice:hue,{glow:u?1.15:1.5,rz:w,root:.55,neck:.6});h.out.lights.push([0,6,z,hue,4])
 const star=h.part(p=>{for(let k=0;k<6;k++){const a=k*PI/3;p.gem(sin(a)*.3,cos(a)*.3,0,.26,2.2,'#e8fbff',{...lit,glow:1.6,rz:-a,sides:4,root:1});for(const e of [-.6,.6])p.gem(sin(a)*1.4,cos(a)*1.4,0,.13,.8,hue,{...lit,rz:-a+e,sides:4,root:1})}});star.position.set(0,14.6,z);h.turning.push([star,.24,'z'])
 await h.pour()
 // Pines and peaks beyond the wall.
 for(let k=0;k<30;k++){const a=k*TAU/30+h.r(-.08,.08),r=h.r(27,44),s=h.r(1,1.9),{0:x,2:zz}=at(a,r);if(abs(a-PI)<.5&&r<32)continue;for(let j=0;j<3;j++)q.turn(x,-1+j*2*s,zz,[[0,(2.4-j*.6)*s,'#4f8088',LEAF],[.7*s,(1.8-j*.5)*s,'#e8f4ff',LEAF],[2.7*s,0]],{sides:8})}
 q.turn(0,-1.2,0,[[0,21.5,'#dcebf8',LEAF],[.01,60,'#cfe2f4',LEAF],[-6,110]],{sides:32});for(let k=0;k<18;k++){const a=k*TAU/18;q.gem(...at(a,h.r(85,105),-14),h.r(16,26),h.r(34,62),k%2?'#9cb8dc':'#b4cbe8',{kind:GLOW,glow:.9,ry:k,sides:6,neck:.1,root:.62})}
 for(const a of spread(10,.0).filter(a=>a>.4&&a<5.9)){const {0:x,2:zz}=at(a,18.8);brazier(q,x,zz,'#8fe0ff',h.out,{h:1.7,r:.55,s:1.15,tone:'#8fa6c0'})}
 return h.finish({dust:'#ffffff',sky:{top:'#1a3a78',haze:'#a8c8e8',low:'#c8dcf0',stars:.5,cloud:1,sun:'#ffe8d0'}})
}

// Whoever ground the lens wanted to see the dark itself. It has been looking back.
async function lens({hue,tier,plain}){
 const stone=['#443c70','#504880','#3a3262','#5c548e'],trim='#b8a0e0'
 const h=await shell({R:21,high:4,seed:1013,stone,trim:gold,paving:['#4c4678','#585286','#423c6a','#645e94'],ring:'#8a6ad8',inlay:[3.4,7.6,13.6],fire:'#b48aff',dim:[.46,.42,.70],gloss:.95,plain,lamps:[[0,7,-17,hue,2,16]]}),{q}=h
 piers(h,spread(12,.5).filter(a=>a>.4&&a<5.9),{top:7.4,w:.95,shaft:['#5c548e','#504880'],base:'#3a3262',cap:gold});for(const a of spread(12,.5))q.gem(...at(a,20.2,7.6),.5,2,'#b48aff',{glow:1.3});await h.pour()
 // Star charts inlaid in the floor.
 for(let k=0;k<26;k++){const a=k*2.4,r=h.r(5,16);q.add(new T.CircleGeometry(1,4).rotateX(-PI/2),at(a,r,.035),k%3?'#d8c8ff':hue,{kind:GLOW,glow:1,s:h.r(.1,.3),ry:k});const b=a+h.r(.2,.5),r2=min(16.4,r+h.r(-2,2)),A=at(a,r),B=at(b,r2),L=hypot(A[0]-B[0],A[2]-B[2]);q.add(new T.PlaneGeometry(1,1).rotateX(-PI/2),[(A[0]+B[0])/2,.03,(A[2]+B[2])/2],'#8a7ac8',{kind:GLOW,glow:.8,s:[.05,1,L],ry:Math.atan2(B[0]-A[0],B[2]-A[2])})}
 stage(q,'#504880',gold,{w:12,r:20.4});const c=[0,10.2,-22]
 // The great glass in its yoke.
 for(const e of [-1,1])h.limb([[e*3,1.2,c[2]],[e*7.2,4.4,c[2]],[e*8.1,9.6,c[2]],[e*7.4,14,c[2]]],.9,.4,gold,METAL,{rings:12,sides:7,bands:3})
 const glass=h.part(p=>{p.add(new T.TorusGeometry(6.2,.5,8,48),[0,0,0],gold,{kind:METAL});p.add(new T.TorusGeometry(5.6,.16,6,48),[0,0,.3],hue,lit);p.add(new T.CircleGeometry(5.6,48),[0,0,.05],'#120a34',{kind:CRYSTAL,glow:1.5});for(const [r,w,t] of [[4.6,.05,'#6a4ad8'],[3.5,.07,'#a07aff'],[2.3,.1,hue]])p.add(new T.TorusGeometry(r,w,4,40),[0,0,.16],t,lit);p.gem(0,-1.5,.2,.5,3,'#ffffff',{...lit,glow:1.5,sides:4,neck:.5,root:1});for(let k=0;k<16;k++){const a=k*TAU/16;p.block([sin(a)*6.7,cos(a)*6.7,.1],[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1],.4,.7,.5,k%2?gold:k<tier*2?hue:'#7a70b0','ftlr',k%2?metal:{...lit})}})
 glass.position.set(...c);h.ticks.push(t=>{glass.rotation.x=.16+.05*sin(t*.4);glass.rotation.y=.12*sin(t*.23)});h.out.lights.push([...c.slice(0,2),c[2]+1,hue,6])
 for(const [r,v,x,y] of [[8,.13,.32,15],[10,-.1,-.24,15],[12,.07,.14,15]]){const o=h.part(p=>{p.add(new T.TorusGeometry(r,.13,5,56).rotateX(PI/2),[0,0,0],gold,{kind:METAL});for(let k=0;k<3;k++){const a=k*TAU/3+r;p.add(ball,[sin(a)*r,0,cos(a)*r],['#ffb870','#8fd8ff','#d89aff'][k],{...lit,s:.5+k*.16})}});o.position.set(0,y,-3);o.rotation.x=x;h.turning.push([o,v])}
 for(const a of spread(6,.5)){const {0:x,2:z}=at(a,18.9);brazier(q,x,z,'#b48aff',h.out,{h:1.8,r:.55,s:1.15,tone:'#6a608c'})}
 for(const a of spread(12).filter((_,k)=>k%3)){stand(q,a,20.6,1.8,1.6,2.8,1,'#3a3262','ftlr',wood);for(let j=0;j<3;j++)for(let k=-2;k<3;k++)stand(q,a+k*.013,20.08,.95+j*.85,.2,.62,.2,h.pick(['#7a5ac8','#c08434','#3a68ac','#a8465c']),'ft',cloth)}
 return h.finish({dust:'#c8b0ff',sky:{top:'#0a0628',haze:'#4a2f8a',low:'#241a50',stars:1.5,cloud:.8,sun:'#8a4ad8'}})
}

// Kings of the steppe were buried in salt so that nothing of them would be lost.
async function salt({hue,tier,plain}){
 const stone=['#dcc0b4','#e8d0c4','#ccaca2','#f0dcd0'],rose='#f0a898'
 const h=await shell({R:21,high:9.5,seed:1129,glare:0.62,stone,trim:gold,paving:['#ccb0a4','#dcc4b8','#bc9e94','#e6d2c6'],ring:'#58b8b0',inlay:[4.6,13.4],fire:'#ffc070',heart:'#ffe0c0',dim:[.38,.30,.33],gloss:.7,plain,lamps:[[0,4,-16,'#ffd890',.3,13]]}),{q}=h
 roof(h,['#b8948c','#c8a49a','#a8847e'],{y:9.5,top:16,eye:5});await h.pour()
 for(const [k,a] of spread(16,.5).entries()){const {0:x,2:z}=at(a,20.6);for(let j=0;j<5;j++){const b=j*1.9+k,d=j?h.r(.5,1.2):0;q.gem(x+sin(b)*d,.2,z+cos(b)*d,h.r(.4,.8),(j?h.r(1.4,3.4):h.r(4.4,7.4)),j%2?'#ffe8e0':rose,{glow:1,rz:-sin(b)*.3*d,rx:cos(b)*.3*d,root:.6,sides:6})}for(let j=0;j<3;j++)q.gem(...at(a+h.r(-.1,.1),h.r(13,19),15.4-j),h.r(.3,.6),h.r(2,4.6),j%2?rose:'#ffeee6',{rx:PI,root:.7})}
 await h.pour()
 // Guards of salt stand in the niches.
 for(const a of spread(8).filter(a=>a>.1)){const p=(u,y,r=19.9)=>{const {0:x,2:z}=at(a,r);return [x+cos(a)*u,y,z+sin(a)*u]};const {0:x,2:z}=p(0,0);stand(q,a,20.65,3.2,4.2,5.4,.1,'#7a5a5c','f');q.turn(x,.3,z,[[0,1,gold,METAL],[.4,.85,'#e8d0c4'],[2.6,.62,'#f0dcd0'],[3.2,.9,'#f0dcd0'],[3.7,.45,gold,METAL],[3.85,.36,'#f0dcd0'],[4.5,.38,gold,METAL],[4.7,.44,gold,METAL],[5.3,0]],{sides:10});h.limb([p(-.9,3.3,19.6),p(-.2,2.7,19.1),p(0,2.6,19)],.22,.18,'#e8d0c4',ROCK);h.limb([p(.9,3.3,19.6),p(.2,2.7,19.1),p(0,2.6,19)],.22,.18,'#e8d0c4',ROCK);h.limb([p(0,.5,18.9),p(0,4.4,18.9)],.1,.1,gold,METAL,{rings:2,sides:5});q.gem(...p(0,4.3,18.9),.3,1.1,hue,{...lit,sides:4,root:.8})}
 stage(q,'#dcc4b8',gold,{w:12,r:20});const z=-19.6
 // The king's tomb stands on end: a mask of gold taller than a house.
 q.box(0,2.4,z,8,1.6,2.6,'#c8a49a',0,{bevel:.14});q.box(0,3.3,z,8.6,.3,3,gold,0,metal)
 for(const [y,w,d,t,o] of [[4.6,5.6,1.6,'#e8d0c4',{bevel:.2}],[6.8,6.4,1.8,gold,{...metal,bevel:.2}]])q.box(0,y,z-.3,w,2.3,d,t,0,o)
 q.add(ball,[0,9.2,z-.1],gold,{kind:METAL,s:[1.9,2.3,1.3]});for(const e of [-1,1]){for(let k=0;k<6;k++)q.box(e*(2.15+k*.07),10.8-k*.75,z-.35,.95,.66,1.3,k%2?'#2f8f94':gold,-e*.2,k%2?{bevel:.05}:metal);q.gem(e*.72,9.35,z+1.02,.36,.3,'#eafcff',{...lit,sides:6,rz:e*.1,root:1});q.gem(e*.72,9.4,z+1.14,.16,.24,hue,{...lit,glow:1.5,sides:4,root:1})}q.gem(0,8.5,z+1.2,.24,1,'#f8d080',{kind:METAL,sides:4,root:.8});q.box(0,8.1,z+1.05,.8,.16,.2,'#a86a34',0,metal);q.box(0,7.2,z+.98,.5,1.5,.4,'#2f8f94',0,{bevel:.06})
 for(let k=-3;k<4;k++)q.gem(k*.72,11,z-.1,.34,abs(k)===3?1.4:3.2-abs(k)*.45,k===0?hue:gold,{kind:k?METAL:GLOW,glow:1.3,sides:4,rz:-k*.16,root:.8});for(let k=0;k<8;k++)q.gem((k-3.5)*.66,6.6,z+.62,.2,.8,k<tier?hue:'#c89a8a',{...lit,sides:4,root:.9});h.out.lights.push([0,8.6,z+1.4,'#ffd890',.5])
 for(const a of spread(8,.5)){const {0:x,2:zz}=at(a,18.7);for(let k=0;k<7;k++){const u=x+sin(k*2.4)*.16*k,w=zz+cos(k*2.4)*.16*k,t=.5+h.r(0,.9);q.turn(u,.33,w,[[0,.13,'#fff2dc',LEAF],[t,.12,'#fff2dc',LEAF],[t+.01,0]],{sides:6});h.out.flames.push([u,.33+t,w,'#ffc060',.3])}h.out.lights.push([x,1.4,zz,'#ffb860',1.8])}
 h.out.shafts.push([0,15,2,2.6,0,-2,5,'#ffe2c0',.24]);return h.finish({dust:'#ffe2d0'})
}

// Something enormous lived at the top of the oldest tree. It left in a hurry.
async function nest({hue,tier,plain}){
 const bark=['#7a5a44','#8a6850','#6a4e3c'],leaf=['#4f9a4c','#66b058','#3f8646','#8ac05a']
 const h=await shell({R:21,seed:1301,glare:0.6,stone:['#7e8a6e','#8c987a'],trim:'#8a6a4c',paving:['#7c7a58','#8a8864','#6e6c4e','#96926c'],ring:'#5f8a3c',moss:'#5e9a3c',grown:-.03,gloss:.25,fire:'#ffe08a',heart:'#f0ffd0',dim:[.40,.45,.40],plain,lamps:[[0,4,-18,hue,1.6,12]]}),{q}=h
 // The nest wall, woven from limbs as thick as a horse.
 for(let k=0;k<96;k++){const a=k*TAU/96+h.r(-.03,.03),l=h.r(.24,.5),r=h.r(18.8,21),y=h.r(.3,2.9)*(k%3?1:.6);const s=k%2?1:-1;h.limb([at(a-l*s,r+.6,y-.5),at(a,r-.4,y+.4),at(a+l*s,r+.7,y+h.r(.3,1.5))],h.r(.2,.42),h.r(.06,.16),h.pick(bark),TIMBER,{rings:5,sides:5})}
 await h.pour();for(let k=0;k<34;k++){const a=k*TAU/34+h.r(-.05,.05);h.limb([at(a,20.4,1.6),at(a+h.r(-.08,.08),21.6,3.6),at(a+h.r(-.14,.14),21.2,h.r(4.6,6.4))],.2,.03,h.pick(bark),TIMBER,{rings:5,sides:5});if(k%2)q.add(pebble,at(a,20.6,2.8),h.pick(leaf),{kind:LEAF,s:[h.r(.6,1.2),h.r(.4,.8),h.r(.6,1)],ry:k})}
 // Down and straw soften the floor's edge.
 for(let k=0;k<110;k++){const a=k*2.4,r=h.r(15.4,18.6);q.add(ball,at(a,r,.02),h.pick(['#e8d8a0','#d8c486','#f4eccc']),{kind:LEAF,s:[h.r(.5,1.3),.13,h.r(.16,.4)],ry:k*1.7})}await h.pour()
 // Eggs, one hatched.
 for(const [a,r,s,t] of [[-.32,20,1.6,0],[0,21.4,2.4,1],[.34,20.2,1.75,0],[2.3,20,1.2,0],[4.2,20,1.3,0]]){const {0:x,2:z}=at(a,r),c=t?'#7fc0b0':['#8ab8c8','#b89cd0','#d0a884'][floor(s*10)%3];q.add(ball,[x,s*1.25,z],c,{kind:CRYSTAL,glow:.9,s:[s,s*1.38,s],rz:t?0:.14,rx:t?0:-.1,shade:(u,y)=>.8+.3*y});for(let k=0;k<12;k++){const b=k*2.4,y=h.r(-.6,.7),w=Math.sqrt(1-y*y);q.add(pebble,[x+sin(b)*w*s*.97,s*1.25+y*s*1.38,z+cos(b)*w*s*.97],k%3?hue:'#5aa88a',{kind:GLOW,glow:.85,s:[.2*s,.24*s,.2*s]})}h.out.lights.push([x,s*1.3,z,hue,.7*s])}
 for(let k=0;k<9;k++){const a=1.25+h.r(-.13,.13),{0:x,2:z}=at(a,h.r(18.7,20.4));q.gem(x,.4,z,h.r(.5,.9),h.r(.8,1.7),'#e8f4ec',{kind:CRYSTAL,rz:h.r(-1,1),rx:h.r(-1,1),sides:5,root:.8})}
 // Feathers as tall as doors.
 for(const [k,a] of [.72,-.74,1.9,-1.9,2.75,-2.75].entries()){const b=at(a,20.6,.6),p=(f,u)=>[b[0]*(1+f*.06)+cos(a)*u,b[1]+f*7.6,b[2]*(1+f*.06)+sin(a)*u];h.limb([p(0,0),p(.5,.3),p(1,1.2)],.12,.03,'#f4eccc',TIMBER,{rings:6,sides:4});for(let j=0;j<11;j++){const f=.2+j*.075,w=1.1*sin(min(1,(j+2)/9)*PI*.8+.3);for(const e of [-1,1]){const o=p(f,.3*f*2+e*w*.5);q.block(o,[cos(a)*.93,e*.37,sin(a)*.93],[-cos(a)*e*.37,.93,-sin(a)*e*.37],[-sin(a),0,cos(a)],w,.52,.04,j>8?hue:j%3===1?'#f0d8a0':k%2?'#3f9a9a':'#c86a4a','fb',cloth)}}}
 await h.pour()
 // The tree itself: four great limbs, and a canopy with the sky in it.
 for(const a of spread(5,.5)){h.limb([at(a,25,-14),at(a+.1,24.4,0),at(a+.16,24,8),at(a+.05,20,14),at(a-.2,13,18)],2.3,.5,h.pick(bark),TIMBER,{rings:12,sides:8});h.limb([at(a+.14,24,7),at(a+.42,25,12),at(a+.6,21,16)],1.1,.3,h.pick(bark),TIMBER,{rings:7,sides:6});for(let k=0;k<10;k++){const b=a+h.r(-.65,.65),r=h.r(12,26);q.add(ball,at(b,r,18+h.r(-1.5,2.5)),h.pick(leaf),{kind:LEAF,s:[h.r(2.2,4),h.r(1.2,2),h.r(2.2,3.6)],ry:k})}for(let k=0;k<3;k++)lantern(q,...at(a-.3+k*.3,19,8.4+k),k%2?hue:'#ffe08a',h.out,3)}
 for(const [k,a] of spread(9,.5).entries()){const {0:x,2:z}=at(a,18.9);if(k%2)mushroom(q,x,.3,z,h.r(1,1.7),h.r(.8,1.2),k%4===1?hue:'#ffb870')}
 q.turn(0,-3,0,[[0,3,'#6a4e3c',TIMBER],[1.4,21,'#7a5a44',TIMBER],[3.2,22.4,'#5f8a3c',LEAF],[3.4,21]],{sides:30});for(let k=0;k<30;k++)q.add(ball,at(k*2.4,h.r(40,95),h.r(-20,-9)),h.pick(leaf),{kind:LEAF,s:[h.r(8,14),h.r(5,8),h.r(8,14)],ry:k})
 h.out.shafts.push([-6,17,-8,2.4,-2,-2,4.6,'#fff4c0',.22],[7,17,-4,2,3,2,4,'#fff4c0',.18]);return h.finish({dust:'#ffd0f0',sky:{top:'#2a6a9a',haze:'#a8d8b8',low:'#5a9a78',cloud:1,sun:'#fff0b0'}})
}

// The gate opens on the fire under the world. Nobody has found out how to shut it.
async function ember({hue,tier,plain}){
 const stone=['#564c5c','#645868','#4a4252','#6e6070'],copper='#c8703c'
 const h=await shell({R:21,high:10,seed:1409,stone,trim:copper,paving:['#5e5664','#6c6472','#524a58','#766c7a'],ring:copper,ringKind:METAL,inlay:[4.6,9.6,15],fire:'#ff8a3a',heart:'#ff9a50',dim:[.44,.36,.42],plain,lamps:[[0,4,-17,'#ff6a20',1.6,15]],hole:(u,y,k,a)=>abs(a-PI)<.34&&y<9.4}),{q}=h
 roof(h,['#3a3240','#443a4a','#322a38'],{y:10,top:17,eye:4.6});await h.pour()
 piers(h,spread(8,.5),{top:10,w:1.3,shaft:stone,base:'#4a4252',cap:copper,rib:copper})
 // Cracks of fire run in from the walls.
 for(let k=0;k<14;k++){const a=k*TAU/14+.2;let r=17.4,b=a;for(let j=0;j<4;j++){const l=h.r(1,1.7),c=b+h.r(-.08,.08),A=at(b,r),B=at(c,r-l),L=hypot(A[0]-B[0],A[2]-B[2]);q.add(new T.PlaneGeometry(1,1).rotateX(-PI/2),[(A[0]+B[0])/2,.034,(A[2]+B[2])/2],j<2?'#ff9a3a':'#e84a1a',{kind:GLOW,glow:1.3-j*.15,s:[.2-j*.04,1,L+.1],ry:Math.atan2(B[0]-A[0],B[2]-A[2])});r-=l;b=c}}
 await h.pour();const z=-20.6
 for(let k=0;k<7;k++)q.slab([0,.9+k*1.4,-23.6],[1,0,0],Y,[0,0,1],11.4,1.42,['#fff0b0','#ffd070','#ffb040','#ff8c28','#f46a1c','#d84a18','#a83018'][k],{kind:GLOW,glow:1.2-k*.07,bevel:.01,sink:0})
 const curtain=h.part(p=>{for(let k=0;k<26;k++){const u=(k-12.5)*.42;p.gem(u,0,h.r(-.5,.5),.36,h.r(3.4,8),k%3?'#ff8a2a':'#ffc860',{...lit,glow:1.1,sides:4,neck:.25,root:1.2})}});curtain.position.set(0,.6,-22.4);h.ticks.push(t=>{curtain.scale.y=1+.09*sin(t*5.3)+.05*sin(t*8.7);curtain.scale.x=1+.02*sin(t*3.1)})
 // Pillars, horns and a lintel with a face in it.
 for(const e of [-1,1]){for(let y=0,k=0;y<9;y+=1.5,k++)q.box(e*6.3,y+.8,z,2.4-k*.1,1.46,2.6,stone[k%4],0,{bevel:.14});for(const y of [2.6,5.6,8.6])q.box(e*6.3,y,z,2.7,.34,2.9,copper,0,metal);h.limb([[e*6.3,9.4,z],[e*8.6,11.2,z+.4],[e*8.8,14,z+1.2],[e*6.8,16.4,z+1.8]],1.1,.06,'#3a3240',METAL,{rings:14,sides:7,bands:5});for(let k=0;k<4;k++)q.gem(e*6.3,1.2+k*1.9,z+1.35,.34,1.1,k*2+(e>0?1:0)<tier?hue:'#ff7a30',{...lit,sides:4,root:.9});for(let k=0;k<7;k++)q.add(link,[e*(4.6-k*.12),9-k*1,z+1.5],iron,{kind:METAL,s:[.3,.5,.5],ry:(k%2)*PI/2})}
 q.box(0,10,z,15.4,2.2,3,'#564c5c',0,{bevel:.2});q.box(0,8.75,z,14,.36,3.2,copper,0,metal);q.box(0,11.25,z,15.8,.36,3.3,copper,0,metal);q.add(ball,[0,10.6,z+1.2],'#6e6070',{s:[1.9,2,1.1]});for(const e of [-1,1]){q.gem(e*.7,10.7,z+2.1,.4,.5,'#ffd060',{...lit,glow:1.6,sides:4,rz:e*.5,root:1});h.limb([[e*1.3,11.8,z+1.2],[e*2.6,13,z+1.4],[e*2.6,14.6,z+1.9]],.45,.04,'#3a3240',METAL,{rings:8,sides:6})}for(let k=-3;k<4;k++)q.gem(k*.42,9.8,z+2,.2,.9,'#f0dcc0',{kind:ROCK,rx:PI,sides:4,root:.9})
 for(let k=0;k<3;k++)for(let u=-2;u<3;u++)q.box(u*2.2,.45+k*.12,-18.9-k*.9,2.16,.3,1.1,'#5e5664',0,{bevel:.06});h.out.lights.push([0,4,-21,'#ff8a34',7],[0,8,-21,'#ff6a20',4])
 await h.pour()
 // Fire falls down the wall in four bays.
 for(const a of [PI*.42,-PI*.42,PI*.75,-PI*.75]){for(let y=0;y<9;y+=1.5)stand(q,a,20.7,y+.9,1.5-(y%2)*.2,1.52,.3,y>6?'#e84a1a':y>3?'#ff7a28':'#ffb040','flr',{kind:GLOW,glow:1.05,bevel:.1,sink:.1});stand(q,a,20.4,9.8,2.4,.9,1.6,copper,'fulr',metal);h.out.lights.push([...at(a,20,3),'#ff8030',3]);for(let k=0;k<5;k++)q.add(pebble,at(a+h.r(-.08,.08),h.r(18.6,20),.4),k%2?'#ff7a28':'#3a3240',{kind:k%2?GLOW:ROCK,s:h.r(.3,.6)})}
 for(const a of spread(16,.25))if(abs(((a+PI)%TAU)-PI)>.5)for(let k=0;k<2;k++)q.gem(...at(a+k*.05,19.8,.2),h.r(.3,.6),h.r(1.6,3.6),k?'#4a4252':'#6e6070',{kind:ROCK,rx:-cos(a)*.3,rz:-sin(a)*.3,sides:5,root:.6});fires(h,spread(8,.5),'#ff9040')
 return h.finish({dust:'#ff8040'})
}

// The mirror keeps every sunrise it has ever been shown.
async function mirror({hue,tier,plain}){
 const stone=['#d8ccb6','#e6dac4','#c8bca6','#f0e6d2']
 const h=await shell({R:21,high:1.6,seed:1511,glare:0.68,stone,trim:gold,paving:['#d0c4ae','#e0d4be','#c0b49e','#eae0cc'],ring:gold,ringKind:METAL,inlay:[3.4,8.6,14.6],fire:'#ffc880',heart:'#ffe0b0',dim:[.40,.37,.42],gloss:.95,plain,lamps:[[0,7,-16,'#ffe0a0',.5,16]]}),{q}=h
 for(let k=0;k<16;k++){const a=k*TAU/16;q.add(new T.CircleGeometry(1,4).rotateX(-PI/2),at(a,6.1,.035),k%2?gold:hue,{kind:k%2?METAL:GLOW,glow:.85,s:[.5,1,k%2?1.4:2.2],ry:-a})}
 for(const [k,a] of spread(14,.5).entries()){const {0:x,2:z}=at(a,19.8);q.turn(x,.3,z,[[0,1.15,gold,METAL],[.3,1.05,'#d8ccb6'],[.7,.72,'#f0e6d2'],[5,.66,'#e6dac4'],[8.6,.62,gold,METAL],[8.8,.9,gold,METAL],[9.1,1,'#f0e6d2'],[9.7,.2]],{sides:12});for(const y of [2.4,6.4])q.turn(x,y,z,[[0,.78,gold,METAL],[.24,.78,gold,METAL],[.25,.6]],{sides:12})}
 await h.pour();for(const a of spread(14)){if(a<.1)continue;const A=at(a-TAU/28,19.8),B=at(a+TAU/28,19.8);h.arch([A[0],A[2]],[B[0],B[2]],9.6,2,{tone:'#f0e6d2',key:gold,n:9,w:.7,d:1});stand(q,a,19.8,12.4,8.9,.7,1.2,'#e6dac4','fbtu',{bevel:.1});stand(q,a,19.8,12.85,9,.2,1.4,gold,'fbtu',metal);if(floor(a*4)%2)h.banner(...at(a,19.2,9.4),turned(a),4.4,1.6,'#f4ecd8',gold,hue)}
 await h.pour();stage(q,'#e0d4be',gold,{w:13,r:20});const c=[0,9.4,-22]
 const rim=new T.TorusGeometry(6.8,.55,8,48);q.add(rim,c,gold,{kind:METAL});q.add(new T.TorusGeometry(6,.18,6,48),[c[0],c[1],c[2]+.35],'#fff0c0',lit)
 // What the glass holds: bands of a sky at dawn, and the sun half risen.
 for(let k=0;k<10;k++){const y=(k-4.5)*1.2,w=2*Math.sqrt(max(.2,36-y*y));q.slab([0,c[1]+y,c[2]+.1],[1,0,0],Y,[0,0,1],w,1.21,['#4a6ab0','#7a86c4','#c89ac0','#f4b0a0','#ffc890','#ffdca0','#c8dce8','#8fc0ec','#6aa6e4','#4a86d0'][k],{kind:GLOW,glow:.95,bevel:.01,sink:0})}
 q.add(new T.CircleGeometry(1.9,32),[0,c[1]-.4,c[2]+.2],'#fff6d0',{...lit,glow:1.5});for(let k=0;k<13;k++){const a=(k-6)*.25;q.gem(sin(a)*2.3,c[1]-.4+cos(a)*2.3,c[2]+.2,.16,k%2?1.4:2.4,'#fff0b0',{...lit,rz:-a,sides:4,root:1})}
 for(let k=0;k<24;k++){const a=k*TAU/24;q.gem(sin(a)*7.2,c[1]+cos(a)*7.2,c[2],.42,k%3?1.5:3,k%3?gold:floor(k/3)<tier?hue:'#e8d8b0',{kind:k%3?METAL:GLOW,glow:1.3,rz:-a,sides:4,root:.9})}
 for(const e of [-1,1]){h.limb([[e*3,1.6,c[2]],[e*6.4,2.4,c[2]],[e*8,5,c[2]],[e*7.6,8,c[2]]],.8,.3,gold,METAL,{rings:10,sides:7,bands:3});q.turn(e*8.6,.3,-19.6,[[0,.9,gold,METAL],[.3,.7,'#f0e6d2'],[1.6,.5,gold,METAL],[1.8,.9,gold,METAL],[2,.7]],{sides:12});h.out.flames.push([e*8.6,2.3,-19.6,'#ffd890',1.7])}h.out.lights.push([0,9,-21,'#ffe0a0',1.6])
 for(const a of spread(7,.5)){if(a<.5||a>5.8)continue;const {0:x,2:z}=at(a,18.7);brazier(q,x,z,'#ffd890',h.out,{h:1.7,r:.55,s:1.15,tone:gold})}
 q.turn(0,-6,0,[[0,8,'#c8bca6'],[4,19,'#d8ccb6'],[5.4,22,gold,METAL],[5.9,22.2,'#e6dac4'],[6.1,21]],{sides:36});for(const [x,z,k,y] of [[-46,-54,1.6,-10],[50,-64,1.8,-6],[-74,6,1.4,-8],[70,14,1.4,-12],[16,76,1.7,-10]]){q.turn(x,y-9*k,z,[[0,0,'#c8bca6'],[6*k,4*k,'#d8ccb6'],[9*k,6*k,'#8fb06a',LEAF],[9.6*k,4*k,'#9fc078',LEAF],[9.8*k,0]],{sides:9});q.turn(x,y,z,[[0,1.2*k,'#f0e6d2'],[5*k,1*k,gold,METAL],[5.4*k,1.3*k,gold,METAL],[8*k,0]],{sides:8})}
 h.out.shafts.push([0,12,-16,1.8,0,-2,6,'#fff0c0',.22]);return h.finish({dust:'#fff0c0',sky:{top:'#4a86d8',haze:'#ffd8b8',low:'#e8c8c0',cloud:1.1,sun:'#ffe0a0'}})
}

// Where the realm once judged its champions. Each land brings its own stone and its own glass.
const lands=[{s:['#8a7a68','#9a8a76','#7a6c5c'],g:'#ffc24a'},{s:['#7a4c3c','#8c5a48','#6a4034'],g:'#ff9a50'},{s:['#6c88a8','#7e9aba','#5c7898'],g:'#9fe4ff'},{s:['#524a7c','#60588c','#463e6c'],g:'#b48aff'},{s:['#a88458','#b89468','#96744a'],g:'#ffe07a'},{s:['#5c7460','#6c8470','#4e6452'],g:'#7af0b0'},{s:['#504654','#5e5262','#443a48'],g:'#ff7a40'},{s:['#b8ac98','#c8bca8','#a89c88'],g:'#ffeaa0'}]
async function court({hue,tier,region,plain}){
 const L=lands[region]||lands[0],glass=L.g
 const h=await shell({R:21,high:15,seed:1601+region,stone:L.s,trim:gold,paving:[L.s[0],L.s[1],L.s[2],L.s[1]],ring:gold,ringKind:METAL,inlay:[3.4,9.2,14.8],fire:'#ffc070',heart:'#fff0d8',dim:[.44,.42,.48],gloss:.85,plain,lamps:[[0,4,-18,hue,1.8,13]],facets:20}),{q}=h
 // Tall windows, each with a sun in the glass.
 for(const a of spread(20,.5)){if(a<.3||a>5.9)continue;for(let k=0;k<6;k++)stand(q,a,20.45,5.3+k*1.5,3.5,1.52,.1,k%2?glass:new T.Color(glass).lerp(new T.Color(hue),.6),'f',{kind:GLOW,glow:.62+.07*k,bevel:.02,sink:.02});for(const e of [-.028,.028])stand(q,a+e,20.35,9,.16,9,.2,iron,'f',metal);for(const y of [7.4,10.4])stand(q,a,20.35,y,3.5,.18,.2,iron,'f',metal);q.add(new T.TorusGeometry(1.05,.16,5,20),at(a,20.3,11.4),gold,{kind:METAL,ry:turned(a)});q.add(new T.CircleGeometry(.8,16),at(a,20.35,11.4),'#fff4cc',{...lit,ry:turned(a)})}
 await h.pour();roof(h,L.s.map(c=>'#'+new T.Color(c).multiplyScalar(.6).getHexString()),{y:15,top:22,eye:5});await h.pour()
 piers(h,spread(10),{top:15,w:1.2,shaft:L.s,base:L.s[2],cap:gold,rib:gold,crown:21.6})
 for(const [k,a] of spread(10,.5).entries()){if(k%2===0)h.banner(...at(a,20.2,13.4),turned(a),7,2.4,k%4?'#3a3468':'#'+new T.Color(hue).multiplyScalar(.5).getHexString(),gold,hue);const {0:x,2:z}=at(a,18.9);brazier(q,x,z,'#ffc060',h.out,{h:2,r:.65,s:1.25,tone:gold})}
 await h.pour()
 // Eight champions in stone stand between the pillars; one for every armour order won here is lit.
 for(const [k,a] of [.5,-.5,1.2,-1.2,1.9,-1.9,2.6,-2.6].entries()){const {0:x,2:z}=at(a,19.9),on=k<tier,p=(u,y,r=19.9)=>{const v=at(a,r);return [v[0]+cos(a)*u,y,v[2]+sin(a)*u]};q.turn(x,.3,z,[[0,1.2,gold,METAL],[.3,1.1,L.s[1]],[1.1,1.1,gold,METAL],[1.3,.8,L.s[0]],[3.6,.55,L.s[1]],[4.4,.95,L.s[1]],[4.9,.4,L.s[1]],[5.05,.38,gold,METAL],[5.7,.42,L.s[1]],[6,.2,gold,METAL],[6.4,0]],{sides:10});for(const e of [-1,1]){q.add(ball,p(e*.95,4.6),gold,{kind:METAL,s:[.5,.42,.5]});h.limb([p(e*1,4.4),p(e*.8,3.4,19.3),p(0,3.2,18.95)],.24,.2,L.s[1],ROCK,{rings:4})}h.limb([p(0,1.4,18.9),p(0,3.6,18.9)],.12,.2,on?hue:'#8a90a8',on?GLOW:METAL,{rings:3,sides:4});q.block(p(0,3.5,18.9),[cos(a),0,sin(a)],Y,[-sin(a),0,cos(a)],1.1,.18,.24,gold,'ftlrb',metal);h.limb([p(0,3.6,18.9),p(0,4.5,18.9)],.1,.1,gold,METAL,{rings:2,sides:4});if(on)h.out.lights.push([...p(0,3,18.6),hue,1.8])}
 // The judge's seat.
 stage(q,L.s[1],gold,{w:11,r:19.8,n:4});const z=-19,seat=h.part(q=>{const z=0;q.box(0,2.6,z,3.4,1.5,2.4,'#3a3458',0,{bevel:.14});q.box(0,3.42,z+.2,2.8,.24,2,'#a83a4c',0,cloth);q.box(0,6,z-1,3.6,6,.6,'#4a4470',0,{bevel:.14});for(const e of [-1,1]){q.box(e*1.6,4,z+.2,.6,1.2,2.2,gold,0,metal);q.box(e*2,6,z-.9,.5,7,.8,gold,0,metal);q.gem(e*2,9.4,z-.9,.4,1.6,hue,{...lit,sides:4});q.add(horn([[e*2.1,7,z-1],[e*4.6,8.4,z-1],[e*6,11,z-1]],.4,.05,{rings:8,sides:5}),[0,0,0],gold,{kind:METAL});q.add(horn([[e*2.1,5.6,z-1],[e*5,6.4,z-1],[e*7,8.6,z-1]],.34,.05,{rings:8,sides:5}),[0,0,0],gold,{kind:METAL})}
 q.add(new T.CylinderGeometry(1.7,1.7,.3,28),[0,9.6,z-.8],gold,{kind:METAL,rx:PI/2});q.add(new T.CylinderGeometry(1.2,1.2,.36,24),[0,9.6,z-.74],hue,{...lit,rx:PI/2});for(let k=0;k<12;k++){const a=k*TAU/12;q.gem(sin(a)*1.7,9.6+cos(a)*1.7,z-.8,.24,k%2?.9:1.7,gold,{kind:METAL,rz:-a,sides:4,root:.9})}});seat.scale.setScalar(1.32);seat.position.set(0,-.9,z);h.out.lights.push([0,11.6,z+1,hue,2])
 const crown=h.part(p=>{for(const [r,y] of [[4.2,0],[2.8,1.5]]){p.add(new T.TorusGeometry(r,.16,5,40).rotateX(PI/2),[0,y,0],gold,{kind:METAL});const n=round8(r);for(let k=0;k<n;k++){const a=k*TAU/n;p.turn(sin(a)*r,y,cos(a)*r,[[-.3,.05,gold,METAL],[.1,.3,gold,METAL],[.2,.14,'#fff2dc',LEAF],[.8,.12,'#fff2dc',LEAF],[.81,0]],{sides:6});p.gem(sin(a)*r,y+.8,cos(a)*r,.12,.5,'#ffd070',{...lit,glow:1.7,sides:4,root:1})}}p.gem(0,-1.9,0,.9,3.4,hue,{...lit,glow:1.4,neck:.6,root:.9});for(let k=0;k<4;k++){const a=k*PI/2;p.box(sin(a)*2.1,0,cos(a)*2.1,.12,.12,4.2,gold,a,metal)}});crown.position.set(0,14,0);h.turning.push([crown,.07]);for(let k=0;k<5;k++)q.add(link,[0,16.4+k*1.1,0],iron,{kind:METAL,s:[.4,.6,.7],ry:(k%2)*PI/2});h.out.lights.push([0,14,0,'#ffd890',5])
 for(let k=0;k<3;k++)h.out.shafts.push([...at(.6+k*2.1,13,14),1.4,...(({0:x,2:zz})=>[x,zz])(at(.6+k*2.1,5)),3.4,glass,.12]);return h.finish({dust:'#ffe2b0'})
}
const round8=r=>r>3?12:8

// Under the farm, past the Root Cellar: the great press, and roots that have found the cider.
async function press({hue,tier,plain}){
 const stone=['#94806c','#a4907a','#847260','#b09c84'],oak=['#8a5a38','#9a6842','#7a4e30']
 const h=await shell({R:21,high:7.5,seed:1709,stone,trim:'#c0a480',paving:['#97897f','#a39488','#8a7f7c','#ab9a86'],ring:'#b87a44',moss:'#6f8a34',grown:0,fire:'#ffb050',heart:'#ffc890',dim:[.40,.36,.38],plain,lamps:[[0,4,-18,hue,1.8,13]]}),{q}=h
 roof(h,['#6a5a4e','#786656','#5c4e44'],{y:7.5,top:15,eye:.6});await h.pour()
 piers(h,spread(8,.5),{top:7.8,w:1.1,shaft:oak,base:'#7a4e30',cap:iron,kind:TIMBER,rib:'#7a4e30',crown:14.6,eye:.8})
 // Barrels the size of cottages lie in the bays.
 const barrel=(x,y,z,r,l,ry)=>{const c=cos(ry),s=sin(ry),F=[s,0,c],R=[c,0,-s],p=(u,v,w)=>[x+R[0]*u+F[0]*w,y+v,z+R[2]*u+F[2]*w];for(let k=0;k<14;k++){const a=k*TAU/14;for(const [w,f] of [[-.3,.95],[.3,.95]])q.block(p(sin(a)*r*f,cos(a)*r*f,l*w),[R[0]*cos(a),-sin(a),R[2]*cos(a)],F,[R[0]*sin(a),cos(a),R[2]*sin(a)],TAU*r/14,l*.42,.2,oak[k%3],'f',wood);q.block(p(sin(a)*r*.98,cos(a)*r*.98,l*.36),[R[0]*cos(a),-sin(a),R[2]*cos(a)],F,[R[0]*sin(a),cos(a),R[2]*sin(a)],TAU*r/13.6,.26,.26,iron,'ftu',metal)}q.add(new T.CircleGeometry(r*.92,20),p(0,0,l*.47),'#b07c4c',{kind:TIMBER,ry});q.add(new T.TorusGeometry(r*.94,.16,5,24),p(0,0,l*.49),iron,{kind:METAL,ry});for(let k=-2;k<3;k++)q.block(p(k*r*.34,0,l*.475),R,Y,F,.05,r*1.7*Math.sqrt(1-(k*.34)**2),.05,'#7a4e30','flr',wood);q.block(p(0,-r*.5,l*.56),R,Y,F,.3,.3,.7,gold,'ftlru',metal);q.gem(...p(0,-r*.2,l*.5),.2,.6,hue,{...lit,sides:4})}
 for(const a of spread(8).filter(a=>a>.1)){const {0:x,2:z}=at(a,21.6);barrel(x,2.6,z,2,4.2,turned(a))}await h.pour()
 for(const a of spread(16,.25)){const {0:x,2:z}=at(a,19.2);if(h.rnd()<.6)q.turn(x,.33,z,[[0,.55,oak[1],TIMBER],[.2,.62,iron,METAL],[.32,.64,oak[0],TIMBER],[.85,.64,iron,METAL],[.97,.6,oak[1],TIMBER],[1.15,.54,'#c84a34',LEAF],[1.3,0]],{sides:10});else for(let k=0;k<7;k++)q.add(ball,[x+sin(k*2.4)*.4,.5+(k===6?.35:0),z+cos(k*2.4)*.4],k%3?'#d84a34':'#e8a83a',{kind:LEAF,s:.26})}
 // The press: two posts, a screw as thick as an oak, and a tub glowing with what it makes.
 stage(q,'#a3907c','#b87a44',{w:12,r:20});const z=-19.8;for(const e of [-1,1]){for(let y=0;y<4;y++)q.box(e*5,1.8+y*2.6,z,1.5,2.56,1.6,oak[y%3],0,wood);for(const y of [2.6,6.6,10.6])q.box(e*5,y,z,1.8,.4,1.9,iron,0,metal);for(let k=0;k<3;k++)q.gem(e*5,3.4+k*2.4,z+.9,.3,1,k*2+(e>0?1:0)<tier?hue:'#ffb050',{...lit,sides:4,root:.9})}q.box(0,11.4,z,12.6,1.6,2,'#7a4e30',0,{...wood,bevel:.14});for(const e of [-3,0,3])q.box(e,11.4,z,.5,1.9,2.3,iron,0,metal)
 q.turn(0,1.5,z,[[0,3,oak[2],TIMBER],[.4,3.1,iron,METAL],[.7,3.1,oak[0],TIMBER],[1.7,3.25,iron,METAL],[2,3.3,oak[1],TIMBER],[2.5,3.35],[2.4,2.9,'#ffb040',GLOW,1],[2.41,0]],{sides:16});h.out.lights.push([0,4.6,z+1,'#ffb040',4])
 const screw=h.part(p=>{p.add(tube,[0,3.4,0],'#a8764a',{kind:TIMBER,s:[.8,7.4,.8]});for(let k=0;k<11;k++)p.add(new T.TorusGeometry(.86,.16,5,14).rotateX(PI/2),[0,.4+k*.6,0],'#c89058',{kind:TIMBER,rz:.12});p.turn(0,-.9,0,[[0,2.5,oak[0],TIMBER],[.4,2.5,iron,METAL],[.6,2.4,oak[1],TIMBER],[.9,1.2,iron,METAL],[1.1,.9]],{sides:14});p.box(0,1.1,0,6.4,.4,.4,oak[2],0,wood)});screw.position.set(0,5,z);h.ticks.push(t=>{const f=.5+.5*sin(t*.3);screw.position.y=4.7+f*1.5;screw.rotation.y=f*7})
 await h.pour()
 // Roots break through the roof and walls, with small lights among them.
 for(let k=0;k<16;k++){const a=k*2.4,r=h.r(19.6,20.8);h.limb([at(a,r-7,14),at(a+.1,r-3,11.4),at(a+.04,r,7),at(a+h.r(-.2,.2),r-.6,2.6),at(a+h.r(-.3,.3),18.4,.3)],h.r(.4,.75),.08,k%3?'#6d4a34':'#7e5a40',TIMBER,{rings:11,sides:6});if(k%2)mushroom(q,...at(a+.12,18.6,.3),h.r(.6,1.3),h.r(.5,.9),k%4===1?hue:'#58d8d0')}
 for(const a of spread(8,.5))lantern(q,...at(a,18.4,5),'#ffbf5e',h.out,3);fires(h,spread(4,.5),'#ffb050')
 h.out.shafts.push([0,14,0,2,0,0,4.6,'#ffd090',.2]);return h.finish({dust:'#ffd9a0'})
}

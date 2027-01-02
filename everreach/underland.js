// Undermere itself: one wide cavern with a lake in the middle and five places round it. Rules and words are in
// undermere.js. main.js lends its combat as `g`, as it does for the Tower, with: level, start (which lift), prize(),
// carry(id), lift(k), runs(k), work(node), woke(), lands.
// The Sleeper cannot be fought. It snores, and then it holds its breath and listens: whoever moves then wakes it.
import * as T from './three.js'
import {Hall} from './halls.js'
import {ball,pebble,mushroom,lantern} from './crypts.js'
import {ROCK,TIMBER,METAL,GLOW,CRYSTAL,LEAF} from './vault.js'
import {paintTile} from './water.js'
import {lone} from './wares.js'
import {request} from './sculpt.js'
import {build} from './props.js'
import {fileFor} from './beasts.js'
import {still} from './trophyhall.js'
import {raiseNode} from './harvest.js'
import {seconds,secondKinds} from './lore.js'
import {ways,treasures} from './undermere.js'
const {PI,sin,cos,abs,max,min,hypot,atan2,floor,ceil}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),gap=(a,b)=>hypot(a.x-b.x,a.z-b.z),mix=(a,b,f)=>a+(b-a)*f
// --- The lie of the land ---------------------------------------------------------------------
export const places=[['The lift yard',0,45,10],['Glowcap Wood',-37,-6,15],['The sunken street',36,6,15],['The old workings',27,-38,12],['The Hollow',-13,-50,18]]
export const lake=14,shore=24
export const passes=[[0,21,0,38,3.6],[12,-17,23,-31,3.2],[-4,-20,-9,-36,3.8],[19,-41,2,-47,2.8],[36,-6,31,-29,2.8],[-19,-3,-31,-5,5.5],[19,3,29,5,5.5]]
export const lifts=[[0,49.5],[-46.5,-9],[46.5,8]]
const along=(x,z,{0:a,1:b,2:c,3:d})=>{const u=c-a,v=d-b,q=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v));return hypot(x-a-u*q,z-b-v*q)}
// How far inside the walkable ground a point is. Below nought it is rock.
export const depth=(x,z)=>max(shore-hypot(x,z),...places.map(a=>a[3]-hypot(x-a[1],z-a[2])),...passes.map(a=>a[4]-along(x,z,a)))
// Houses that came down with the street: [x, z, turn, lean, how deep it sank, land].
const houses=[[28.5,15.5,2.5,.1,.7,7],[39.5,17,3.3,-.07,1.1,3],[45.5,-2.5,-1.2,.13,.5,1],[29.5,-4.5,.5,-.09,1.4,2]]
// The Sleeper lies along the back wall with its chin on the ground.
export const sleeper={x:-16,z:-58,head:[-8.5,-48.5]}
const bed=[[-21.5,-47.5],[-3,-52.5],[-16.5,-45]]
// Large mushrooms that stand on the floor: [x, z, height, cap].
const caps=[[-31,1,7.4,3.4],[-42,2,9.2,4.3],[-44.5,-14.5,8,3.6],[-33,-15,10,4.6],[-27.5,-8,6.4,2.8],[-38.5,-7.5,11.5,5],[14,18,8.4,3.8],[-16.5,15.5,9.4,4.2],[20.5,-9,7.6,3.2],[-20,-11,6.8,3],[6,41,7.2,3],[-7,48,8.6,3.6],[23.5,11,8.8,3.8],[19,-34,7,3]]
const rims=[];for(let k=0;k<600&&rims.length<40;k++){const a=k*2.4,d=26+(k*13.7)%44,x=sin(a)*d,z=cos(a)*d-6,u=depth(x,z);if(u<-1.9||u>-.7||rims.some(r=>hypot(r[0]-x,r[1]-z)<7)||gap({x,z},{x:-16,z:-56})<14)continue;rims.push([x,z,2.6+(k*.37)%2.2])}
export const seams=[['mine',2,20,-44],['mine',3,24.5,-47],['mine',4,30.5,-47.5],['mine',5,35.5,-43.5],['mine',6,37,-37],['mine',7,34.5,-31.5],['mine',7,28,-38],['mine',6,22,-36.5],
 ['herb',2,-29,4],['herb',3,-35.5,6],['herb',4,-45,-3],['herb',5,-39,-17.5],['herb',6,-31,-10],['herb',7,-44,-11.5],['herb',7,-37,-1]]
export const shoals=[[3,[[0,11],[4,10.3],[-4,10.3]]],[5,[[11,1],[10.4,-3.5],[10.4,4.5]]],[6,[[-11,-1],[-10.4,3.5],[-10.4,-4.5]]],[7,[[0,-11],[4,-10.3],[-4,-10.3]]]]
const blocks=[...houses.map(h=>({x:h[0],z:h[1],r:4.1})),...caps.map(c=>({x:c[0],z:c[1],r:.45+c[3]*.13})),...seams.filter(s=>s[0]==='mine').map(s=>({x:s[2],z:s[3],r:.55})),
 {x:-16,z:-58,r:7.6},{x:-25,z:-57,r:5},{x:-10.5,z:-53.5,r:3.6},{x:sleeper.head[0],z:sleeper.head[1],r:2.6}]
export const open=(x,z)=>{const d=hypot(x,z);return d>lake+.8&&depth(x,z)>.9&&!(z<-58.5&&x<2)&&!blocks.some(b=>(x-b.x)**2+(z-b.z)**2<b.r*b.r)}
const line=(a,b)=>{const n=ceil(gap(a,b)/.25);for(let k=1;k<n;k++)if(!open(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false;return true}
// The same with elbow room, so nobody snags on a corner they can see past.
const wide=(a,b)=>{const d=gap(a,b)||1,n=ceil(d/.4),u=(b.z-a.z)/d*.4,v=-(b.x-a.x)/d*.4;for(let k=1;k<n;k++){const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n;if(!open(x,z)||min(k,n-k)*d/n>.7&&(!open(x+u,z+v)||!open(x-u,z-v)))return false}return true}
// Everyone who can't walk straight to somebody follows a map of steps counted outwards from the goal. The last few are kept.
const X0=-56,Z0=-74,W=112,H=134,mid=c=>({x:X0+c%W+.5,z:Z0+floor(c/W)+.5}),cell=o=>clamp(floor(o.x-X0),0,W-1)+W*clamp(floor(o.z-Z0),0,H-1)
const maps=Array.from({length:6},()=>({goal:-1,used:0,field:null}));let walk=null,asked=0
function flood(o){
 if(!walk){walk=new Uint8Array(W*H);for(let c=0;c<W*H;c++){const {x,z}=mid(c);walk[c]=+(x>X0+1&&x<X0+W-1&&z>Z0+1&&z<Z0+H-1&&[[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].every(q=>open(x+q[0],z+q[1])))}}
 const goal=cell(o);let m=maps.find(m=>m.goal===goal);if(m){m.used=++asked;return m.field}
 m=maps.reduce((a,b)=>b.used<a.used?b:a);m.goal=goal;m.used=++asked;const f=m.field??=new Int16Array(W*H),queue=[goal];f.fill(-1);f[goal]=0
 // A goal hard against a trunk or a wall is reached from the ground beside it.
 if(!walk[goal])for(let u=-3;u<4;u++)for(let v=-3;v<4;v++){const c=goal+u+v*W;if(walk[c]&&f[c]<0&&line(mid(c),o)){f[c]=1;queue.push(c)}}
 for(let k=0;k<queue.length;k++){const c=queue[k];for(const d of [1,-1,W,-W])if(walk[c+d]&&f[c+d]<0){f[c+d]=f[c]+1;queue.push(c+d)}}
 return f
}
export function route(a,b){
 if(wide(a,b))return null
 const f=flood(b);let c=cell(a),via=null
 if(f[c]<0){let best=1e9,n=c;for(let u=-2;u<3;u++)for(let v=-2;v<3;v++){const k=c+u+v*W;if(f[k]>=0){const s=f[k]+gap(a,mid(k))*3+(line(a,mid(k))?0:60);if(s<best){best=s;n=k}}}if(best===1e9)return null;c=n;via=mid(c)}
 if(f[c]<2)return null
 const own=mid(c)
 for(let s=0;s<26;s++){let to=c;for(const d of [1,-1,W,-W])if(f[c+d]>=0&&f[c+d]<f[to])to=c+d;if(to===c)break;c=to;const q=mid(c);if(wide(a,q)||s<2&&line(a,q))via=q;else if(s>6)break}
 return via||own
}
// --- How it looks ------------------------------------------------------------------------------
const glow=['#43e6c6','#4fb8ff','#8f7bff','#5ff0a0'],stone=['#35505c','#2c434f','#40606a','#2a3c4a'],earth='#35585e',moss='#2f7a68'
function water(){
 const now={value:0},m=new T.Mesh(new T.CircleGeometry(lake+1.2,56).rotateX(-PI/2),new T.ShaderMaterial({uniforms:{now,strokes:{value:paintTile()}},vertexShader:'varying vec3 at;void main(){at=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float now;uniform sampler2D strokes;varying vec3 at;void main(){vec2 q=at.xz*.055;float r=length(at.xz)/${(lake+1.2).toFixed(1)};float a=texture2D(strokes,q+vec2(now*.006,now*.004)).g,b=texture2D(strokes,q*2.3-vec2(now*.01,-now*.007)+a*.12).g;
   float w=a*.6+b*.45;vec3 c=mix(vec3(.004,.022,.04),vec3(.012,.13,.17),smoothstep(.3,.75,w));c+=vec3(.25,.95,.85)*smoothstep(.69,.82,w)*.35;c+=vec3(.12,.5,.5)*smoothstep(.82,1.,r)*(.5+.5*sin(r*60.-now*1.4+a*6.));
   // Something pale goes round, a long way down.
   float e=now*.11;vec2 f=vec2(sin(e),cos(e*1.3))*6.5-at.xz;c+=vec3(.3,.6,.62)*exp(-dot(f,f)*.22)*.3;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));m.position.y=-.1;m.name='lake';return {m,now}
}
// A cage on a rope. It stands in the world above, too.
export function liftModel(rope=7){
 const o=['#6b4a30','#57402e'],b=[['box',o[0],0,.1,0,2.5,.2,2.5]];for(const x of [-1.1,1.1])for(const z of [-1.1,1.1])b.push(['box','#4d5866',x,1.45,z,.14,2.7,.14])
 for(const s of [-1,1])b.push(['box','#4d5866',s*1.1,2.8,0,.16,.16,2.4],['box','#4d5866',0,2.8,s*1.1,2.4,.16,.16],['box',o[1],s*1.1,.75,0,.08,.1,2.2])
 b.push(['box',o[1],0,.75,-1.1,2.2,.1,.08],['tube','#c9b083',0,2.8+rope/2,0,.1,rope,.1],['gem','#8fffe0',0,2.45,0,.34,.5,.34],['box','#3c4653',.95,1.1,1.1,.1,.7,.1],['ball','#e0a24a',.95,1.5,1.1,.2,.2,.2])
 return build(b)
}
async function raise(plain){
 const lamps=[...caps.map((c,k)=>[c[0],c[2]*.6,c[1],glow[k%4],1.5,c[3]*3.2]),...rims.map(r=>[r[0],1.6,r[1],glow[abs(floor(r[0]*7+r[1]))%4],1.5,8]),...lifts.map(([x,z])=>[x,2.4,z,'#ffcf8a',1.8,9]),[0,3,0,'#48d8d0',1.3,20],[-13,4,-46,'#8f9bff',1.7,18],[30,3,-40,'#ffb35a',1.2,11],[37,3,3,'#ffcf8a',1,12]]
 const h=new Hall({box:[-62,62,-78,64],hold:(x,z)=>depth(x,z)>-1.5,lamps,seed:409,gloss:.5,moss,grown:.02,alt:stone[2],dim:[.74,.8,.86]},plain),{q}=h
 q.slab([0,-.5,-7],[1,0,0],[0,0,-1],[0,1,0],150,160,'#14242c',{bevel:.01,sink:0});await h.pour()
 for(const {1:x,2:z,3:r} of places)q.turn(x,-.5,z,[[0,r+1.3,earth],[.44,r+.9,earth,LEAF],[.45,0]],{sides:30})
 q.turn(0,-.5,0,[[0,lake-.4,earth],[.3,lake-.2,stone[0]],[.47,lake+.7,stone[2]],[.47,shore+.9,earth,LEAF],[0,shore+1.4,earth]],{sides:44})
 for(const a of passes){const L=hypot(a[2]-a[0],a[3]-a[1]);q.box((a[0]+a[2])/2,-.28,(a[1]+a[3])/2,a[4]*2+1.4,.5,L,earth,atan2(a[2]-a[0],a[3]-a[1]),{kind:LEAF,bevel:.1})}
 // Ground cover over everything that can be walked on.
 for(let k=0;k<900;k++){const x=h.r(-54,54),z=h.r(-70,56),d=depth(x,z);if(d<.2||hypot(x,z)<lake+1)continue;const s=h.r(.5,1.5);q.add(pebble,[x,-.07,z],k%5===0?stone[k%4]:k%2?moss:'#2a5f5c',{kind:k%5?LEAF:ROCK,s:[s,.1,s*h.r(.6,1)],ry:k})}
 await h.pour()
 for(let k=0;k<800;k++){const x=h.r(-54,54),z=h.r(-70,56),d=depth(x,z);if(d<-.4||hypot(x,z)<lake+1)continue
  if(k%7===0){const s=h.r(.25,.6);mushroom(q,x,-.05,z,s*1.5,s*.7,glow[k%4],h.r(-.15,.15))}
  else for(let u=0;u<3;u++)q.gem(x+sin(u*2.1)*.13,-.04,z+cos(u*2.1)*.13,.05,h.r(.25,.6),k%6?'#3f9c84':glow[k%4],{kind:k%6?LEAF:GLOW,glow:.9,rx:h.r(-.4,.4),rz:h.r(-.4,.4),sides:3,root:.5})}
 await h.pour()
 // The edge: boulders shoulder to shoulder, and stone teeth behind them.
 for(let x=-58;x<58;x+=2.1)for(let z=-74;z<60;z+=2.1){const X=x+h.r(-.7,.7),Z=z+h.r(-.7,.7),d=depth(X,Z);if(d>-.5||d<-4.6)continue;const s=h.r(1.3,2)+min(1.6,-d*.35)
  q.add(pebble,[X,-.2+s*.2,Z],stone[abs(floor(x*3+z))%4],{s:[s,s*h.r(.6,1.15),s*h.r(.8,1)],ry:X*3,rz:h.r(-.3,.3)});if(d<-3&&h.r(0,1)<.16){const t=h.r(3,7);q.turn(X,-.3,Z,[[0,1.3,stone[0]],[t*.35,.75,stone[1]],[t*.75,.3,stone[2]],[t,0]],{sides:7,lean:h.r(-.08,.08)})}}
 await h.pour()
 // The big ones on the floor, and bigger ones in the dark all round.
 const grow=(x,z,tall,r,hue,far)=>{const l=h.r(-.06,.06);q.turn(x,-.3,z,[[0,r*.34,'#8fb0ae',LEAF],[tall*.2,r*.2,'#a9c8c2',LEAF],[tall*.8,r*.15,'#b9d8d0',LEAF],[tall+.3,r*.2]],{sides:far?7:10,lean:l})
  const X=x+l*tall,dark='#'+new T.Color(hue).multiplyScalar(.42).getHexString(),y=tall
  q.turn(X,y,z,[[0,r*.2,hue,GLOW,.75],[-r*.1,r*.9,hue,GLOW,.6],[-r*.02,r,hue,GLOW,1],[r*.1,r*1.0,dark,CRYSTAL],[r*.34,r*.78,dark,CRYSTAL],[r*.54,r*.42,dark,CRYSTAL],[r*.62,0]],{sides:far?12:20})
  for(let k=0;k<(far?5:9);k++){const a=k*2.4+x,d=.3+.55*((k*.37)%1),e=Math.sqrt(1-d*d*.8);q.add(pebble,[X+sin(a)*r*d,y+r*.62*e-.03*r,z+cos(a)*r*d],hue,{kind:GLOW,glow:1.2,s:[r*.1,r*.05,r*.1]})}
  if(!far){h.out.lights.push([X,y-.6,z,hue,1.5]);for(let k=0;k<4;k++){const a=k*TAU/4+x;q.turn(X+sin(a)*r*.7,y-r*.1-h.r(.5,1.4),z+cos(a)*r*.7,[[0,.02,hue,GLOW,1.3],[.12,.05,hue,GLOW,1.3],[1.4,.012]],{sides:4})}}}
 caps.forEach((c,k)=>grow(c[0],c[1],c[2],c[3],glow[k%4]));await h.pour()
 const far=[];for(let k=0;k<900&&far.length<58;k++){const x=h.r(-74,74),z=h.r(-88,70),u=depth(x,z);if(u>-8||u<-30||far.some(f=>hypot(f[0]-x,f[1]-z)<8.5))continue;far.push([x,z]);grow(x,z,h.r(8,19),h.r(3.4,7.2),glow[k%4],true)}
 await h.pour()
 // Middling ones along the edge light the way between places.
 for(const {0:x,1:z,2:t} of rims)grow(x,z,t,t*.52,glow[abs(floor(x*7+z))%4],true)
 await h.pour()
 // Teeth in the roof, out of reach of any lamp but their own.
 for(let k=0;k<26;k++){const a=k*2.4,d=8+((k*11.7)%50),x=sin(a)*d,z=cos(a)*d-7,L=h.r(8,17),top=40;q.turn(x,top-L,z,[[0,0],[L*.3,.5,stone[2]],[L*.7,1.4,stone[1]],[L,2.6,stone[0]]],{sides:7});q.gem(x,top-L-.5,z,.16,.7,glow[k%4],{kind:GLOW,glow:1.4})}
 // The workings: props, a broken track and lamps somebody still fills.
 for(const [x,z,a] of [[20,-31,.6],[36,-40,-1],[27,-49,0]]){const c=cos(a),s=sin(a);for(const u of [-1.7,1.7])q.box(x+c*u,1.6,z-s*u,.34,3.3,.34,'#6b4a30',a,{kind:TIMBER,bevel:.03});q.box(x,3.3,z,4.3,.36,.42,'#7c573a',a,{kind:TIMBER,bevel:.03});lantern(q,x,2.5,z,'#ffb35a',h.out,.5)}
 for(let k=0;k<15;k++){const f=k/14,x=mix(14,26,f),z=mix(-20,-41,f);q.box(x,.0,z,1.7,.1,.3,'#57402e',.52,{kind:TIMBER,bevel:.02})}for(const s of [-.55,.55])q.box(20+s*.87,.1,-30.5-s*.5,.09,.12,24,'#7d8894',-.52,{kind:METAL,bevel:.02})
 // Lamps along the sunken street, and paving that stops where the lake begins.
 for(let k=0;k<22;k++){const x=22+k*1.15;for(const s of [-1,0,1])if((k*3+s)%7)q.box(x+h.r(-.1,.1),-.02,5+s*1.15+h.r(-.1,.1),1.05,.16,1.05,stone[(k+s+1)%4],h.r(-.1,.1),{bevel:.05,rx:0})}
 for(const [x,z] of [[26,8.6],[33,1.4],[41,8.8]]){q.turn(x,0,z,[[0,.28,'#3c4653',METAL],[.3,.1,'#3c4653',METAL],[3.1,.08,'#3c4653',METAL],[3.2,.0]],{sides:7});lantern(q,x,3.1,z,'#ffcf8a',h.out,.1)}
 // What the Sleeper lies on: coins, mostly, and things people were fond of.
 for(let k=0;k<230;k++){const a=k*2.4,d=Math.sqrt(k/230)*12.5,x=-16+sin(a)*d*1.15,z=-55+cos(a)*d*.72,y=max(0,1.1-d*.1);if(depth(x,z)<-1)continue;q.turn(x,y-.06,z,[[0,.17,'#e0a848',METAL],[.06,.17,'#f0c86a',METAL],[.061,0]],{sides:7,lean:.5*sin(k)})}
 await h.finish({dust:'#8fffe0',sky:{top:'#01090f',haze:'#0a3640',low:'#041a22',stars:1.7,cloud:.15}})
 return h
}
// The same animal the trophy hall can hang on a wall, as a hill. Body and head are two still shapes, so the head can lift.
async function beast(){
 const def=fileFor({name:'The Glass Drake'}),a=await request(def.url);if(!a)return null;a.url=def.url
 const body=still(a,'bulk',n=>n!=='head',0),head=still(a,'skull',n=>n==='head',0)
 // Lichen and dust: its own colours, a good deal darker, with a light in the cracks.
 const hide=new Map(),dress=o=>o.traverse(m=>{if(!m.isMesh)return;let c=hide.get(m.material);if(!c){c=m.material.clone();c.color?.multiply(new T.Color('#86c4bc'));if(c.emissive){c.emissive.set('#0c5a52');c.emissiveIntensity=.5}hide.set(m.material,c)}m.material=c;m.castShadow=true})
 dress(body);dress(head);return {body,head,clear:()=>{for(const c of hide.values())c.dispose()}}
}

export function underland(scene,g){
 const p=g.p,[sx,sz]=lifts[g.start],face=atan2(-sx,-sz-(g.start?0:4)),SNORE=5.6,HUSH=3.4
 scene.background=new T.Color('#062028');scene.fog=new T.FogExp2('#082c36',.0085)
 const hemi=new T.HemisphereLight(0xa8fff0,0x1c3040,1.75),key=new T.DirectionalLight(0xd0f4ff,1.5),rim=new T.DirectionalLight(0x8f7bff,1.1);key.position.set(-4,10,6);rim.position.set(5,5,-8);scene.add(hemi,key,rim)
 const pool=water();scene.add(pool.m)
 let land=null,left=false,time=g.t,last=null,cine=null,shake=0,stir=0,wake=0,held=null,spot=0,told=new Set(),cur=-1,falls=[],next=0,px=p.x,pz=p.z,hurtAt=0,asleepAt=time,giant=null,eye=null,nose=null,lull=0
 raise(g.plain).then(h=>{if(left)return h.clear();land=h;scene.add(h.group)}).catch(e=>console.error(e))
 const cages=lifts.map(([x,z],k)=>{const m=liftModel(30);m.position.set(x,0,z);m.rotation.y=atan2(-x,-z);scene.add(m);return m})
 if(!g.plain){
  houses.forEach(async(h,k)=>{const o=await lone(k===1?'inn':'house',h[5]);if(!o||left)return;const q=new T.Group();q.position.set(h[0],-h[4],h[1]);q.rotation.set(h[3],h[2],h[3]*.7);o.scale.multiplyScalar(.8);q.add(o);scene.add(q)})
  beast().then(b=>{if(!b||left)return b?.clear();giant=b;const size=24/b.body.userData.size[2],rig=new T.Group();b.body.scale.setScalar(size);b.head.scale.setScalar(size*1.12);rig.add(b.body);rig.position.set(sleeper.x,b.body.userData.size[1]*size*.16,sleeper.z);rig.rotation.y=PI/2+.28;scene.add(rig);b.rig=rig;b.size=size
   const top=new T.Group();top.add(b.head);top.position.set(sleeper.head[0],b.head.userData.size[1]*size*.42,sleeper.head[1]);top.rotation.y=.35;scene.add(top);b.top=top
   eye=new T.Mesh(new T.SphereGeometry(.34,14,10),new T.MeshBasicMaterial({color:'#ffd24a'}));eye.visible=false;top.add(eye)})
 }
 const puff=new T.Mesh(new T.RingGeometry(.82,1,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#8fffe0',transparent:true,opacity:0,depthWrite:false}));puff.position.set(sleeper.head[0],.14,sleeper.head[1]);puff.userData.shadow=true;scene.add(puff)
 // --- The treasure ---
 const thing={bell:()=>build([['cone','#d8a545',0,.5,0,.8,.9,.8],['tube','#f0c86a',0,.12,0,.9,.12,.9],['ball','#f0c86a',0,1,0,.2,.2,.2],['ball','#7a5a24',0,.05,0,.22,.22,.22]]),crown:()=>build([['tube','#e0b048',0,.35,0,.8,.2,.8],...[0,1,2,3,4,5].map(k=>['cone','#f0c86a',sin(k*TAU/6)*.36,.62,cos(k*TAU/6)*.36,.17,.44,.17]),...[0,1,2].map(k=>['gem','#8fffe0',sin(k*TAU/3)*.41,.37,cos(k*TAU/3)*.41,.16,.2,.16])]),lamp:()=>build([['tube','#5a6178',0,.1,0,.6,.14,.6],['gem','#bfa2ff',0,.52,0,.46,.66,.46],['tube','#5a6178',0,.92,0,.5,.12,.5],['ball','#8d96a8',0,1.05,0,.2,.16,.2]]),gold:()=>build([0,1,2,3,4,5,6,7,8].map(k=>['tube',k%2?'#e0a848':'#f0c86a',sin(k*2.4)*.14*Math.sqrt(k),.08+(k%3)*.09,cos(k*2.4)*.14*Math.sqrt(k),.34,.08,.34,.2*sin(k),0,.2*cos(k)]))}
 let loot=null,sheen=null
 function lay(){
  if(loot){loot.m.removeFromParent();loot=null}if(sheen)sheen.visible=false
  const a=g.prize();if(!a)return
  spot=(max(0,treasures.findIndex(q=>q.id===a.id))+(a.id==='gold'?floor(g.random()*3):0))%3;const {0:x,1:z}=bed[spot],m=thing[a.id]();m.scale.setScalar(1.25);m.position.set(x,.1,z);scene.add(m);loot={...a,x,z,m}
  if(!sheen){sheen=new T.Mesh(new T.RingGeometry(.9,1.15,36).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.7,depthWrite:false}));sheen.userData.shadow=true;scene.add(sheen)}
  sheen.visible=true;sheen.material.color.set(a.tint);sheen.position.set(x,.13,z)
 }
 lay()
 // --- Snoring ---
 const inside=(o=p)=>hypot(o.x+13,o.z+50)<18.6,beat=()=>(time-asleepAt)%(SNORE+HUSH),hush=()=>!wake&&beat()>SNORE
 function rouse(){
  if(wake)return;wake=time;stir=1;g.woke();g.select(null);shake=1;g.play('roar',{x:sleeper.head[0],z:sleeper.head[1]});next=time+2.6
  const {0:x,1:z}=sleeper.head
  cine={start:time,len:g.reduced?1.4:2.6,letter:true,update(q){if(eye)eye.visible=true;const k=1-(1-q)**2;g.camera(8-3*k,7.5-1.5*k,-29-3*k,x-1,3.5+3*k,z-2);shake=max(shake,.5)},end(){g.turn(PI-atan2(-9-p.x,-34-p.z));g.announce('It is awake','Get out of the Hollow',2600)}}
 }
 function fall(x,z){const a=g.ring(0xff5a8c,2.2,.2,true),b=g.ring(0xffffff,2.2,.8,false),s=build([['cone','#40606a',0,0,0,1.5,3.6,1.5,PI]]);a.position.set(x,.12,z);b.position.set(x,.14,z);s.position.set(x,30,z);scene.add(a,b,s);falls.push({x,z,a,b,s,at:time+1.35})}
 const clearFalls=()=>{for(const f of falls){g.remove(f.a);g.remove(f.b);g.remove(f.s)}falls=[]}
 function hollow(dt,moved){
  const fast=dt>0?moved/dt:0,quiet=hush(),loud=g.foes().some(e=>e.active&&inside(e)&&!e.dead)
  if(quiet&&beat()>SNORE+.55&&fast>.8)stir+=dt*(fast>4?1.15:.7);else if(!quiet)stir-=dt*.05
  if(loud)stir+=dt*.2
  stir=clamp(stir);if(stir>=1)return rouse()
  if(stir>.5&&!told.has('half')){told.add('half');g.say('','Its ear turned. Stand still while it listens.',3800)}
 }
 // --- Who lives here ---
 const second=k=>({i:k,name:seconds[k],kind:secondKinds[k]})
 function pack(x,z,list,mates){list.forEach((o,j)=>{const a=j*TAU/list.length;let X=x+sin(a)*2.4,Z=z+cos(a)*2.4;if(!open(X,Z)){X=x;Z=z}const e=g.unit({x:X,z:Z,enemy:true,level:g.level,share:.8,mates,leader:!j,...o,factor:j?.9:1.45,force:j?.6:.8});e.grip=1})}
 function populate(){
  for(const s of seams)raiseNode(p,s,g.unit,g.work,{deep:true})
  for(const {0:i,1:spots} of shoals)raiseNode(p,['fish',i,0,0],g.unit,g.work,{spots,water:-.02,deep:true})
  pack(-36,-11.5,[second(5),second(5),second(5),second(5)],'wood');pack(36,4.5,[second(3),second(0),second(0)],'street');pack(30,-41.5,[second(1),second(6),second(6)],'works');pack(-18.5,3,[second(5),second(2)],'west');pack(18.5,-3.5,[second(0),second(0),second(3)],'east')
  g.announce('Undermere','A country underneath the country',4200);told.add(0);cur=0
 }
 const nearLift=()=>lifts.findIndex(([x,z])=>hypot(p.x-x,p.z-z)<3.4)
 function uses(){
  if(loot&&!held&&!wake&&gap(p,loot)<2.3)return {x:loot.x,z:loot.z,prompt:'Lift it, very slowly',act(){held=loot;loot.m.removeFromParent();loot=null;sheen.visible=false;g.play('chest',{x:p.x,z:p.z,gain:.4});stir=max(stir,.35);g.announce(held.n,held.say,4200)}}
  const k=nearLift();if(k>=0&&!wake){const can=g.runs(k);return {x:lifts[k][0],z:lifts[k][1],prompt:can?'Ride up to '+g.lands[k]:'A lift to '+g.lands[k]+' · Locked',act:()=>can?g.lift(k):g.say('','The chain is locked from above. Walk in '+g.lands[k]+' first.',3600)}}
  return null
 }
 const trips=new WeakMap()
 const unload=()=>{const a=held;held=null;g.carry(a.id);lay()}
 return {
  title:'Undermere',entry:{x:sx+sin(face)*3.2,z:sz+cos(face)*3.2,angle:face,yaw:PI-face},free:open,ground:()=>0,clear:(a,b)=>gap(a,b)<4||line(a,b),
  steer(e,o){const w=trips.get(e);if(w&&time<w.at&&gap(e,w.to)>1&&gap(o,w.o)<3)return w.to;const via=route(e,o);via?trips.set(e,{to:via,at:time+1.2,o:{x:o.x,z:o.z}}):trips.delete(e);return via},
  label:()=>'Undermere',get cine(){return cine},get stir(){return stir},get awake(){return !!wake},get held(){return held},get loot(){return loot},get hush(){return hush()},get giant(){return giant},get land(){return land},
  map:{rects:[...places.flatMap(({1:x,2:z,3:r})=>[[1,.4],[.75,.75],[.4,1]].map(([a,b])=>[x-r*a,x+r*a,z-r*b,z+r*b])),[-shore,-lake,-shore*.7,shore*.7],[lake,shore,-shore*.7,shore*.7],[-shore*.7,shore*.7,-shore,-lake],[-shore*.7,shore*.7,lake,shore],...passes.map(a=>[min(a[0],a[2])-a[4]*.7,max(a[0],a[2])+a[4]*.7,min(a[1],a[3]),max(a[1],a[3])])],den:{x:-13,z:-50,r:18}},braces:[],
  surface:-.02,shore:q=>hypot(q.x,q.z)<lake+2.4,populate,rejoin:()=>({start:g.start}),close(){left=true;giant?.clear()},slain(){},
  step(dt){
   time=g.t;const moved=hypot(p.x-px,p.z-pz);px=p.x;pz=p.z
   const k=places.findIndex(a=>hypot(p.x-a[1],p.z-a[2])<a[3])
   if(k>=0&&k!==cur){cur=k;if(!told.has(k)){told.add(k);g.announce(places[k][0],['','The spores know you are here','It came down all at once, one night. The lamps are still lit','Whoever dug here stopped in the middle of a day','Something very large is asleep'][k],3600);if(k===4)g.say('','Move while it snores. Stand still when it holds its breath.',7000)}}else if(k<0&&cur>=0&&gap(p,{x:places[cur][1],z:places[cur][2]})>places[cur][3]+4)cur=-1
   if(inside()){lull=time;if(!wake&&!cine)hollow(dt,moved)}
   else{if(held&&!cine)unload();if(wake&&time-lull>7){wake=0;stir=0;asleepAt=time;if(eye)eye.visible=false;g.announce('It is asleep again','',1800)}if(!wake)stir=max(0,stir-dt*.12)}
   if(wake&&!cine&&inside()&&time>next){next=time+.85;const a=p.angle;fall(p.x+sin(a)*1.6+(g.random()-.5)*2,p.z+cos(a)*1.6+(g.random()-.5)*2);const b=g.random()*TAU;fall(p.x+sin(b)*6,p.z+cos(b)*6);g.play('stone',p)}
   for(let j=falls.length;j--;){const f=falls[j],q=clamp(1-(f.at-time)/1.35);f.a.material.opacity=.15+.4*q;f.b.scale.setScalar(max(.05,1-q));f.s.position.y=1.4+28*(1-q*q);if(q>=1){falls.splice(j,1);for(const m of [f.a,f.b,f.s])g.remove(m);g.burst(f.x,f.z,1.3,6);g.play('burst',{x:f.x,z:f.z,gain:.5});shake=max(shake,.25);if(gap(f,p)<2.2&&time>hurtAt&&!g.dead()){hurtAt=time+.8;if(!g.evading())g.damage({x:p.x,z:p.z,name:'The roof',level:g.level},g.max()*.13,true)}}}
   if(!wake&&!inside()&&falls.length)clearFalls()
  },
  scene(){time=g.t;if(!cine)return false;const c=cine,q=clamp((time-c.start)/c.len);c.update(q);if(q>=1&&cine===c){cine=null;c.end()}return true},
  skip(){},
  tick(t,camera){
   const dt=clamp(t-(last??t),0,.12);last=t;time=t;pool.now.value=t;land?.tick(t,p,camera,g.detail)
   const b=beat(),out=wake?0:b<SNORE?sin(b/SNORE*PI):0
   if(giant?.rig){const s=1+.022*out+(wake?.012*sin(t*7):0);giant.rig.scale.set(s,1+(s-1)*1.9,s);const up=wake?clamp((t-wake)/.9):clamp(1-(t-asleepAt)/1.6)*(told.has('up')?1:0);if(wake)told.add('up');const y=giant.head.userData.size[1]*giant.size*.42;giant.top.position.y=y+3.4*up*up*(3-2*up)+.12*out;giant.top.rotation.x=-.28*up;giant.top.rotation.y=wake?mix(giant.top.rotation.y,atan2(p.x-sleeper.head[0],p.z-sleeper.head[1]),.06):mix(giant.top.rotation.y,.35,.03);if(eye){const {0:w,1:h,2:d}=giant.head.userData.size,k=giant.size;eye.position.set(w*k*.24,h*k*.1,d*k*.2)}}
   // Its breath goes over the floor while it snores. When the rings stop, so should you.
   const near=hypot(p.x+13,p.z+50)<26;puff.visible=near&&!wake;if(puff.visible){const q=(b%1.4)/1.4,on=b<SNORE;puff.scale.setScalar(on?2+11*q:4.5);puff.material.color.set(on?'#8fffe0':'#ff5a6c');puff.material.opacity=on?.5*(1-q):.35+.25*sin(t*9)}
   if(loot){loot.m.rotation.y=t*.5;sheen.material.opacity=.45+.3*sin(t*3)}
   if(shake>0){shake=max(0,shake-dt*1.5);if(!g.reduced&&camera){const k=shake*shake*.2;camera.position.x+=sin(t*71)*k;camera.position.y+=sin(t*83)*k}}
   if(camera)for(const m of cages){const u=camera.position.x-p.x,v=camera.position.z-p.z,l=hypot(u,v)||1,d=((m.position.x-p.x)*u+(m.position.z-p.z)*v)/l;m.visible=d<.6||gap(m.position,p)>12}
  },
  use:()=>cine||g.dead()?null:uses(),exposed:()=>false,
  warning:()=>wake&&inside()?'Run for the way out':inside()&&!wake?hush()?'It is listening · Stand still':stir>.5?'It is sleeping badly':'':'',pull:()=>1,
  objective(){
   if(wake&&inside())return 'Get out of the Hollow'
   if(held)return 'Carry it out of the Hollow'
   if(inside())return loot?'Creep up to '+(loot.id==='gold'?'the gold':'what it guards')+' · '+(hush()?'Stand still':'Move now'):'Leave it to sleep'
   return cur>=0?places[cur][0]:'The black lake'
  },
  target(){if(held||wake&&inside())return {x:-7.5,z:-30};if(inside()&&loot)return {x:loot.x,z:loot.z};return null}
 }
}

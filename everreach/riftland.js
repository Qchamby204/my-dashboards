// Inside a night rift: five islands in the air, torn from one land, and a small one off to the side. Each inside
// has its own way across and its own danger. Plans, names and pay are in rifts.js. main.js lends its combat as `g`,
// as it does for the Tower, with: i (the land), beast, second, keeper, me (the hero's double), hoard, start.
import * as T from './three.js'
import {Hall} from './halls.js'
import {ball,pebble} from './crypts.js'
import {ROCK,TIMBER,METAL,GLOW,CRYSTAL,LEAF} from './vault.js'
import {lone,stand} from './wares.js'
import {treeFiles} from './groves.js'
import {request} from './sculpt.js'
import {build} from './props.js'
import {darken} from './shade.js'
import {insides,insideOf,plans,casts,keyOf} from './rifts.js'
const {PI,sin,cos,abs,max,min,hypot,atan2,floor,ceil,round}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,f)=>a+(b-a)*f,gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
// How much of an island falls away in the falling land.
const EDGE=2.6
// Ground, rock, light and sky of each land, as the night has them.
const looks=[
 {grass:'#7da53e',tuft:'#a7c850',earth:'#6b4a30',rock:'#8b7c66',glow:'#ffd46a',sky:['#1b1a52','#c97a6a','#4a3a86']},
 {grass:'#b8692e',tuft:'#e39a3c',earth:'#6a3a26',rock:'#96604a',glow:'#ff9a3c',sky:['#2a1440','#d8784a','#6a3048']},
 {grass:'#dbeaf4',tuft:'#a9d6ea',earth:'#6f88a4',rock:'#7f98b4',glow:'#8ef0ff',sky:['#0c1a4a','#5a94c4','#2c4a86']},
 {grass:'#6f62a8',tuft:'#b58cf0',earth:'#3c3468',rock:'#5d5590',glow:'#d28cff',sky:['#0a0828','#7a4ab0','#2e2466']},
 {grass:'#d0a848',tuft:'#f0d070',earth:'#8a5c34',rock:'#b08a5c',glow:'#ffe07a',sky:['#2c1c50','#e0a05a','#7a5060']},
 {grass:'#4f8f4a',tuft:'#ff8ac8',earth:'#3f3a2c',rock:'#5f6a54',glow:'#b8ff6a',sky:['#0c2440','#4a9a86','#234a56']},
 {grass:'#5a4a52',tuft:'#ff6a2c',earth:'#3a2a30',rock:'#564a54',glow:'#ff6a30',sky:['#180a20','#b0402c','#4a1a2a']},
 {grass:'#dcd0a4',tuft:'#fff0a8',earth:'#a08a72',rock:'#c4b8a4',glow:'#ffeaa0',sky:['#1c2a66','#d8b0a0','#6a70a8']}
]
// --- The tear itself -----------------------------------------------------------------------
// A torn edge of light round a piece of somewhere else. It hangs above the ground and leans a little.
export function rent(hue='#b48cff',size=1){
 const o=new T.Group(),edge=(r,w,c,a,wob)=>{const n=44,p=[],q=[];for(let k=0;k<=n;k++){const t=k*TAU/n,s=1+wob*sin(t*7+r)+wob*.7*sin(t*13+2),y=1.9*s;p.push(sin(t)*r*s,cos(t)*r*y,0,sin(t)*(r*s+w*(.4+abs(sin(t*5)))),cos(t)*(r*y+w*(.6+abs(cos(t*4)))),0);if(k)q.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(q);return new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:a<1,opacity:a,side:T.DoubleSide,depthWrite:false,fog:false,blending:a<1?T.AdditiveBlending:T.NormalBlending}))}
 const hole=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:'#0b0620',side:T.DoubleSide,fog:false}));hole.scale.set(.98,1.86,1);o.add(hole)
 const swirl=[0,1,2].map(k=>{const m=edge(.72-k*.22,.1,k%2?'#ffffff':hue,.5,.1);m.position.z=.02+k*.01;o.add(m);const b=m.clone();b.position.z*=-1;o.add(b);return [m,b,(k%2?-1:1)*(.5+k*.3)]})
 const rim=edge(.96,.16,'#ffffff',1,.05),halo=edge(1,.55,hue,.45,.09);rim.position.z=.03;o.add(rim,halo)
 const bits=build(Array.from({length:12},(_,k)=>{const a=k*TAU/12+.2,r=1.5+(k%3)*.22;return ['gem',k%3?'#5a5470':hue,sin(a)*r,cos(a)*r*1.7,(k%4-1.5)*.2,.16+(k%2)*.1,.26,.16,a,k,0]}));o.add(bits)
 for(const m of [hole,rim,halo,...swirl.flatMap(s=>s.slice(0,2))])m.userData.shadow=true
 o.scale.setScalar(size);o.name='rent'
 const root=new T.Group();root.add(o);o.position.y=2.35*size
 root.userData.turn=t=>{for(const {0:a,1:b,2:v} of swirl){a.rotation.z=b.rotation.z=t*v}halo.material.opacity=.38+.14*sin(t*2.3);bits.rotation.z=sin(t*.4)*.12;o.position.y=2.35*size+.08*sin(t*1.3)}
 // Nobody drives a model that only stands in the world, so the tear keeps its own time there.
 halo.onBeforeRender=()=>root.userData.turn(performance.now()/1000)
 return root
}

// --- The land ------------------------------------------------------------------------------
async function raise(kind,i,plan,plain,parts){
 const L=looks[i],{isles,nook}=plan,all=[...isles,nook],xs=all.flatMap(a=>[a[0]-a[2]-5,a[0]+a[2]+5]),zs=all.flatMap(a=>[a[1]-a[2]-5,a[1]+a[2]+5]),box=[min(...xs),max(...xs),min(...zs),max(...zs)]
 const hold=(x,z)=>all.some(([a,b,r])=>hypot(x-a,z-b)<r+1.2)||parts.links.some(l=>l.near(x,z,2.6))
 const h=new Hall({box,hold,seed:191+i*7,gloss:.25,moss:L.grass,grown:-.1,alt:L.rock,dim:[.66,.63,.74],lamps:all.flatMap(([x,z,r],k)=>[[x+r*.5,2.4,z-r*.3,L.glow,.9,r*1.3],[x-r*.55,2.4,z+r*.4,k%2?'#a98cff':L.glow,.7,r*1.2]])},plain),{q}=h
 // The mason's lamplight thinks the floor is at nought. Here every island has its own.
 if(!plain){const m=h.stone,was=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);m.onBeforeCompile=s=>{was.call(m,s);const a=s.fragmentShader.indexOf('vec3 lampAt('),b=s.fragmentShader.indexOf('\n }',a);if(a>=0)s.fragmentShader=s.fragmentShader.slice(0,a)+s.fragmentShader.slice(a,b).replaceAll('p.y','1.1')+s.fragmentShader.slice(b)};m.customProgramCacheKey=()=>key()+'|rift'}
 const away=(k,a,w)=>parts.links.some(l=>(l.a===k||l.b===k)&&abs(atan2(sin(a-(l.a===k?atan2(l.u,l.v):atan2(-l.u,-l.v))),cos(a-(l.a===k?atan2(l.u,l.v):atan2(-l.u,-l.v)))))<w)
 const ground=(p,x,y,z,r,deep)=>{p.turn(x,y,z,[[-r*deep,.3,L.rock],[-r*deep*.66,r*.34,L.earth],[-r*deep*.3,r*.74,L.rock],[-.9,r*.99,L.earth],[-.3,r*1.02,L.grass,LEAF],[0,r*.985,L.grass,LEAF],[.001,0]],{sides:22})}
 const rocks=(p,k,x,y,z,r,skip)=>{const n=round(r*2.6);for(let j=0;j<n;j++){const a=(j+.5)*TAU/n;if(skip&&away(k,a,.3))continue;const s=h.r(.35,.85);p.add(pebble,[x+sin(a)*r*.99,y+h.r(-.25,.1),z+cos(a)*r*.99],j%3?L.rock:L.earth,{s:[s,s*h.r(.6,1.1),s],ry:j*2})}}
 for(let k=0;k<all.length;k++){
  const [x,z,r,y]=all[k],crumbs=kind===3&&k>0&&k<4,ri=crumbs?r-EDGE:r
  ground(q,x,y,z,ri,1.05)
  // Loose rock under the island, and light caught in it.
  for(let j=0;j<r*1.6;j++){const a=j*2.4,d=h.r(.15,.8)*ri,v=-(1-d/ri)*r*.8-h.r(.6,1.6),s=h.r(.7,1.7);q.add(pebble,[x+sin(a)*d,y+v,z+cos(a)*d],j%2?L.rock:L.earth,{s:[s,s*1.3,s],ry:j});if(j%4===1)q.gem(x+sin(a)*d,y+v-.4,z+cos(a)*d,.3,1.5,L.glow,{kind:CRYSTAL,glow:1.2,rx:PI+h.r(-.3,.3)})}
  // Ground cover: patches of two greens, flat stones, tufts.
  for(let j=0;j<r*3.2;j++){const a=j*2.4,d=Math.sqrt(h.r(.02,.95))*(ri-.6),s=h.r(.5,1.3);q.add(pebble,[x+sin(a)*d,y-.06,z+cos(a)*d],j%5===0?L.rock:j%2?L.grass:L.tuft,{kind:j%5?LEAF:ROCK,s:[s,.1,s*h.r(.6,1)],ry:j})}
  for(let j=0;j<r*5;j++){const a=j*2.4+1,d=Math.sqrt(h.r(.05,1))*(ri-.5);for(let u=0;u<3;u++)q.gem(x+sin(a)*d+u*.1,y-.02,z+cos(a)*d+(u%2)*.1,.06,h.r(.25,.55),j%6?L.tuft:L.glow,{kind:j%6?LEAF:GLOW,glow:.9,rx:h.r(-.35,.35),rz:h.r(-.35,.35),sides:3,root:.5})}
  if(crumbs){const o=h.part(p=>{p.turn(0,0,0,[[-1.5,ri*.96,L.earth],[-.9,r*.97,L.rock],[-.3,r*1.02,L.grass,LEAF],[0,r*.985,L.grass,LEAF],[.001,ri*.9]],{sides:22});rocks(p,k,0,0,0,r,true)});o.position.set(x,y,z);parts.rims[k]=o}
  else rocks(q,k,x,y,z,r,true)
  await h.pour()
 }
 // --- Ways across ---
 for(const l of parts.links){
  const A=all[l.a],n=max(4,round((l.to-l.from)/1.15)),W=3.2,len=(l.to-l.from)/n
  l.o=h.part(p=>{for(let j=0;j<n;j++){const d=l.from+(j+.5)*len,y=l.height(d),x=A[0]+l.u*d,z=A[1]+l.v*d,ry=atan2(l.u,l.v)
   if(kind===0){const s=h.r(.3,.8);p.add(pebble,[x+h.r(-2,2),y+h.r(-1,2.4),z+h.r(-1,1)],j%2?L.rock:L.earth,{s,ry:j});if(j%2)p.gem(x+h.r(-.6,.6),y+1+2.6*sin((j+.5)/n*PI),z,.14,.5,L.glow,{kind:GLOW,glow:1.4})}
   else if(kind===1){p.box(x,y-.14,z,W,.26,len*.86,j%2?'#d8cfe8':'#c0b6d8',ry,{bevel:.06});p.box(x,y+.0,z,W*.72,.05,.1,L.glow,ry,{kind:GLOW,glow:1.2})}
   else if(kind===2){p.box(x,y-.1,z,W,.2,len*.92,j%2?'#bfe8f4':'#9fd0ec',ry,{kind:CRYSTAL,glow:.5,bevel:.05});for(const s of [-1,1])p.gem(x+cos(ry)*s*W*.52,y,z-sin(ry)*s*W*.52,.1,.5,L.glow,{kind:GLOW,glow:1.2})}
   else {p.box(x+h.r(-.1,.1),y-.13,z,W+h.r(-.4,.3),.32,len*.95,j%3?L.rock:L.earth,ry+h.r(-.07,.07),{bevel:.1,rough:.03});p.box(x,y+.01,z,1.2,.06,len*.7,L.tuft,ry,{kind:LEAF,bevel:.01})}
  }});l.o.visible=false
 }
 const [tx,tz,tr,ty]=isles[4];for(let k=0;k<9;k++){const a=k*TAU/9+.35;if(away(4,a,.45))continue;const x=tx+sin(a)*(tr-1),z=tz+cos(a)*(tr-1);h.limb([[x,ty-.3,z],[x-sin(a)*.5,ty+2.6,z-cos(a)*.5],[x-sin(a)*1.6,ty+4.8,z-cos(a)*1.6]],.5,.06,L.rock,ROCK,{rings:7,sides:6});q.gem(x-sin(a)*1.7,ty+5.2,z-cos(a)*1.7,.2,.8,L.glow,{kind:CRYSTAL,glow:1.5});h.out.lights.push([x-sin(a)*1.7,ty+5.5,z-cos(a)*1.7,L.glow,.6])}
 // The roots to hold on to when the ground turns over.
 if(kind===0)for(const s of parts.roots){const y=all[s.k][3];for(let j=0;j<5;j++){const a=j*TAU/5+s.k;h.limb([[s.x+sin(a)*1.6,y-.25,s.z+cos(a)*1.6],[s.x+sin(a)*1.15,y+.5,s.z+cos(a)*1.15],[s.x+sin(a+.8)*1.35,y+.28,s.z+cos(a+.8)*1.35],[s.x+sin(a+1.3)*1.7,y-.2,s.z+cos(a+1.3)*1.7]],.17,.1,j%2?'#7a5638':'#8c6644',TIMBER,{rings:8,sides:5})}}
 // A clock without numbers under the last island of the stopped land, and hands that do not move.
 if(kind===1){const R=21.5;for(let k=0;k<12;k++){const a=k*TAU/12;q.box(sin(a)*R,-4,cos(a)*R,k%3?1:1.8,1,k%3?3:5,k%3?'#8f86b0':L.glow,a,k%3?{bevel:.1}:{kind:GLOW,glow:1})}for(const [a,l,w] of [[-PI/2,15,1.5],[PI/2+.1,19,.9]])q.box(sin(a)*l/2,-5.4,cos(a)*l/2,w,.5,l,'#d8cfe8',a,{bevel:.1})}
 await h.finish({dust:L.glow,sky:{top:L.sky[0],haze:L.sky[1],low:L.sky[2],stars:1.1,cloud:.9,sun:L.glow}})
 return h
}
// Houses and trees of the land, hung wrong. They come when their files do, one at a time.
async function scatter(into,kind,i,plan,gone,moving){
 const s0=(7+i*13)*48271,box={s:s0},r=(a,b)=>{box.s=box.s*48271%2147483647;return a+(b-a)*box.s/2147483647},far=plan.isles.slice(1)
 const put=(o,x,y,z,size,flip,more={})=>{if(!o||gone())return;const g=new T.Group();g.position.set(x,y,z);o.scale.multiplyScalar(size);g.add(o);g.rotation.set(flip?PI:0,r(0,TAU),0);into.add(g);moving.push({g,x,y,z,seed:r(0,9),...more})}
 const tree=async k=>{const fs=treeFiles(i),a=await request(fs[k%fs.length]);return a?[stand(a,m=>m,[0,18]),a.height||1]:[null,1]}
 const free=(x,z,m)=>[...plan.isles,plan.nook].every(a=>hypot(x-a[0],z-a[1])>a[2]+m)
 for(let k=0;k<far.length&&!gone();k++){
  const [X,Z,R,Y]=far[k]
  for(let j=0;j<4&&!gone();j++){
   let x,z,n=0;do{const a=r(-1.9,1.9)+PI,d=R+r(7,20);x=X+sin(a)*d;z=Z+cos(a)*d}while(!free(x,z,6)&&n++<14);if(!free(x,z,5))continue
   const what=j===0?(k===1?'landmark':k===2?'inn':'house'):'tree',high=Y+r(-3,7)
   const o=what==='tree'?await tree(j+k):[await lone(what,i),1]
   const size=what==='tree'?r(8,11)/o[1]:what==='landmark'?.8:1
   if(kind===0)put(o[0],x,high+12,z,size,true,{bob:.3})
   else if(kind===1)put(o[0],x,high,z,size,false,{tip:r(-.5,.5)})
   else if(kind===2){put(o[0],x,high,z,size,false,{});if(o[0]&&!gone()){const m=o[0].clone();put(m,x,high-.3,z,1,true,{})}}
   else put(o[0],x,high,z,size,false,{fall:r(.5,1.3),tip:r(-.3,.3)})
  }
 }
}

export function riftland(scene,g){
 const i=g.i,kind=insideOf(i),inside=insides[kind],plan=plans[kind],{isles,nook}=plan,all=[...isles,nook],L=looks[i],p=g.p
 scene.background=new T.Color(L.sky[1]).multiplyScalar(.5);scene.fog=new T.FogExp2(new T.Color(L.sky[1]).lerp(new T.Color(L.sky[0]),.45),.0075)
 const hemi=new T.HemisphereLight(0xe8e4ff,L.rock,1.9),key=new T.DirectionalLight(0xfff0dc,1.9),rim=new T.DirectionalLight(L.glow,1);key.position.set(-5,11,7);rim.position.set(6,4,-9);scene.add(hemi,key,rim)
 const link=(a,b)=>{const A=all[a],B=all[b],lost=[a,b].map(n=>kind===3&&n>0&&n<4?EDGE:0),k=keyOf(A,B,lost),h0=A[3],h1=B[3],l={a,b,...k,open:false,at:0,o:null}
  l.along=(x,z)=>(x-A[0])*k.u+(z-A[1])*k.v;l.side=(x,z)=>abs((x-A[0])*k.v-(z-A[1])*k.u);l.near=(x,z,w=1.5)=>{const d=l.along(x,z);return d>k.from-.6&&d<k.to+.6&&l.side(x,z)<w}
  l.height=d=>mix(h0,h1,clamp((d-A[2])/(k.d-A[2]-B[2])));l.foot={x:A[0]+k.u*(A[2]-lost[0]-1.6),z:A[1]+k.v*(A[2]-lost[0]-1.6)};l.land={x:B[0]-k.u*(B[2]-lost[1]-2),z:B[1]-k.v*(B[2]-lost[1]-2)};return l}
 const links=[0,1,2,3].map(k=>link(k,k+1)),aside=link(nook[4],5),parts={links:[...links,aside],rims:{},roots:[]},shrunk={}
 for(let k=1;k<5;k++)for(let j=0;j<3;j++){const {0:x,1:z,2:r}=isles[k],a=j*TAU/3+k*1.1+.5;parts.roots.push({k,x:x+sin(a)*r*.52,z:z+cos(a)*r*.52})}
 let time=g.t,phase='walk',cine=null,land=null,left=false,cam=null,cur=clamp(floor(g.start)||0,0,3),flight=null,heave=0,heaved=-9,hurtAt=0,wins=0,shake=0,danger=null,told=new Set(),looted=false,leftAt=0,boss=null
 const moving=[],radius=k=>all[k][2]-(shrunk[k]?EDGE:0)
 raise(kind,i,plan,g.plain,parts).then(h=>{if(left)return h.clear();land=h;scene.add(h.group);for(const l of parts.links)l.o.visible=l.open;if(!g.plain)scatter(h.group,kind,i,plan,()=>left,moving)}).catch(e=>console.error(e))
 const home=rent(L.glow,1),wound=rent('#ffffff',1.9);home.position.set(isles[0][0],isles[0][3],isles[0][1]+isles[0][2]-2.2);{const {0:x,1:z,2:r,3:y}=isles[4];wound.position.set(x+links[3].u*(r-3),y,z+links[3].v*(r-3));wound.rotation.y=atan2(-links[3].u,-links[3].v)}scene.add(home,wound)
 const chest=build([['box','#6b4428',0,.34,0,1.15,.62,.74],['box','#7d5232',0,.74,0,1.2,.26,.8],['box','#e0b04a',-.42,.5,0,.1,.86,.84],['box','#e0b04a',.42,.5,0,.1,.86,.84],['box','#ffe08a',0,.58,.4,.2,.24,.06]]);chest.position.set(nook[0],nook[3],nook[1]);chest.rotation.y=atan2(-aside.u,-aside.v);scene.add(chest)
 // --- Space ---
 const isleAt=(x,z,m=0)=>all.findIndex(a=>hypot(x-a[0],z-a[1])<a[2]+m)
 const beat=l=>(time-l.at)%7.8,solid=l=>l.open&&kind!==0&&(kind!==1||phase==='gone'||beat(l)<5.6)
 const linkAt=(x,z,w)=>parts.links.find(l=>l.open&&l.near(x,z,w))
 function free(x,z){
  const k=isleAt(x,z);if(k>=0&&hypot(x-all[k][0],z-all[k][1])<radius(k)-.55)return !(k===5&&hypot(x-nook[0],z-nook[1])<.95)
  return parts.links.some(l=>solid(l)&&l.near(x,z,1.35))
 }
 function level(x,z){
  const k=isleAt(x,z);if(k>=0)return all[k][3]
  const l=parts.links.find(l=>l.near(x,z,2));if(l)return l.height(l.along(x,z))
  let best=0,b=1e9;for(const a of all){const d=hypot(x-a[0],z-a[1])-a[2];if(d<b){b=d;best=a[3]}}return best
 }
 const rooted=(x,z)=>parts.roots.some(s=>s.k===cur&&hypot(x-s.x,z-s.z)<2.3)
 function ground(x,z){
  if(flight&&hypot(x-p.x,z-p.z)<.05)return flight.y
  return level(x,z)+(heave&&!rooted(x,z)?heave:0)
 }
 const clear=(a,b)=>{const u=isleAt(a.x,a.z),v=isleAt(b.x,b.z);return u===v||u<0||v<0}
 // --- Who waits ---
 const alive=k=>g.foes().filter(e=>e.enemy&&e.isle===k&&!e.dead&&!e.wait&&e.hp>0)
 function foe(k,dx,dz,o){const {0:x,1:z}=all[k],e=g.unit({x:x+dx,z:z+dz,i,enemy:true,isle:k,level:g.level,share:.7,...o});e.grip=1;return e}
 function people(k){
  const cast=casts[k];if(!cast)return;const {0:what,1:n}=cast,b=g.beast,s=g.second,u=links[k-1].u,v=links[k-1].v,at=(f,w)=>[u*f+v*w,v*f-u*w],mates='rift'+k
  if(what==='pack')for(let j=0;j<n;j++)foe(k,...at(j?2.2:3.4,(j-1)*2.6),{...b,factor:j===1?1.9:1.2,force:j===1?1:.75,mates,leader:j===1})
  if(what==='mixed')for(let j=0;j<n;j++)foe(k,...at(2.6,(j-1)*3),{...(j===1?s:b),factor:j===1?1.9:1.5,force:.9,mates,leader:j===1})
  if(what==='guard'){foe(k,...at(3,-2),{...b,factor:4,force:1.2,mates,elite:true,share:2});foe(k,...at(3.6,3),{...s,factor:1.6,force:.85,mates})}
  if(what==='keeper'){boss=kind===2?foe(k,...at(3,0),{...g.me,self:1,shade:1,bg:true,rival:true,factor:9,force:1.3,share:4}):foe(k,...at(3,0),{name:g.keeper,kind:4,boss:true,shade:1,factor:9,force:1.4,share:4})}
 }
 function unlock(l){if(l.open)return;l.open=true;l.at=time;if(l.o)l.o.visible=true;if(l.b<5)people(l.b);g.arrive();leftAt=time;g.play('stone',l.foot)}
 // --- Dangers, one for each inside ------------------------------------------------------
 function sting(share,label){if(time<hurtAt||g.dead()||cine||phase==='gone')return false;hurtAt=time+.8;if(!g.evading())g.damage({x:p.x,z:p.z,name:label,level:g.level},g.max()*share,true);shake=max(shake,.35);return true}
 const mark=(hue,r,a,full=true)=>{const m=g.ring(hue,r,a,full);scene.add(m);return m},put=(m,x,z,y=.12)=>m.position.set(x,level(x,z)+y,z)
 const dangers=[
  function over(k){
   const rings=parts.roots.filter(s=>s.k===k).map(s=>{const m=mark(0x8dffb0,2,.0);put(m,s.x,s.z);return m});let at=time+8,hit=false
   return {warning:()=>at-time<2.6?inside.warn:'',step(){const near=at-time<2.6;for(const m of rings)m.material.opacity=near?.35+.2*sin(time*12):.12;if(at-time<1.4&&at-time>0)shake=max(shake,.18);if(time>at){at=time+11;heaved=time;hit=false;shake=.7;g.play('burst',p)}
     const q=(time-heaved)/.95;heave=q<1&&!g.reduced?sin(q*PI)*2.3:0;if(q<.5&&!hit&&q>.05){hit=true;if(!rooted(p.x,p.z))sting(.15,'The ground')}},
    end(){heave=0;for(const m of rings)g.remove(m)}}
  },
  function hour(k){
   const {0:x,1:z,2:r,3:y}=all[k],o=new T.Group(),bar=new T.Mesh(new T.BoxGeometry(.34,.5,r-1.6),new T.MeshBasicMaterial({color:L.glow})),glow=new T.Mesh(new T.PlaneGeometry(1.5,r-1.4).rotateX(-PI/2),new T.MeshBasicMaterial({color:L.glow,transparent:true,opacity:.35,depthWrite:false}));bar.position.set(0,.45,r/2);glow.position.set(0,.07,r/2);bar.userData.shadow=glow.userData.shadow=true;o.add(bar,glow);o.position.set(x,y,z);scene.add(o)
   let a=atan2(p.x-x,p.z-z)+PI,dir=1,turned=0,rest=time+3
   const off=()=>{const d=atan2(p.x-x,p.z-z)-a;return atan2(sin(d),cos(d))*dir}
   return {warning:()=>time<rest?'':(d=>d>0&&d<.95&&hypot(p.x-x,p.z-z)>1.2?inside.warn:'')(off()),step(dt){if(time<rest){bar.material.color.set(L.glow).multiplyScalar(.5);return}bar.material.color.set(L.glow);const was=off();a+=dir*dt*.95;turned+=dt*.95;const now=off();if(was>0&&now<=0&&was<1&&hypot(p.x-x,p.z-z)>1.2)sting(.13,'The hand');if(turned>TAU){turned=0;dir=-dir;rest=time+3.2}o.rotation.y=a},end(){o.removeFromParent();for(const m of [bar,glow]){m.geometry.dispose();m.material.dispose()}}}
  },
  function mirror(k){
   const live=[];let at=time+4,n=0
   return {warning:()=>live.some(s=>gap(s,p)<s.r)?inside.warn:'',step(){if(time>at){at=time+2.5;n++;live.push({x:p.x,z:p.z,r:2.3,at:time+1.45,a:mark(0xff5a8c,2.3,.2),b:mark(0xffffff,2.3,.8,false)});const s=live.at(-1);put(s.a,s.x,s.z);put(s.b,s.x,s.z,.14)}
     for(let j=live.length;j--;){const s=live[j],q=clamp(1-(s.at-time)/1.45);s.a.material.opacity=.15+.4*q;s.b.scale.setScalar(max(.05,1-q));if(q>=1){live.splice(j,1);g.remove(s.a);g.remove(s.b);g.burst(s.x,s.z,1.2,6);g.play('burst',{x:s.x,z:s.z,gain:.5});if(gap(s,p)<s.r)sting(.13,'Your reflection')}}},
    end(){for(const s of live){g.remove(s.a);g.remove(s.b)}live.length=0}}
  },
  function dark(k){
   const r=all[k][2],at=time+7;let m=null,done=!!shrunk[k]||k===4,gusts=time+9
   return {warning:()=>!done&&at-time<2.8?inside.warn:'',step(){if(done){if(k===4&&time>gusts){gusts=time+9;shake=.5;g.play('stone',p)}return}
     if(at-time<2.8){if(!m){m=mark(0xff5a3c,r,.3,false);put(m,all[k][0],all[k][1])}m.material.opacity=.5+.4*sin(time*14);shake=max(shake,.16)}
     if(time>at){done=true;shrunk[k]=time;shake=.8;g.play('burst',p);if(m){g.remove(m);m=null}
      const c={x:all[k][0],z:all[k][1]};for(const e of [...g.foes(),...g.friends()]){const d=gap(e,c);if(isleAt(e.x,e.z)===k&&d>r-EDGE-.8){const f=(r-EDGE-1)/d;e.x=c.x+(e.x-c.x)*f;e.z=c.z+(e.z-c.z)*f}}
      if(gap(p,c)>r-EDGE-.6)drop({x:c.x+(p.x-c.x)*.45,z:c.z+(p.z-c.z)*.45})}},end(){if(m)g.remove(m)}}
  }
 ]
 // --- Crossing and falling ----------------------------------------------------------------
 const follow=(k=.14,hi=3.2)=>{if(!cam)return;const a=p.angle,x=p.x-sin(a)*6.6,z=p.z-cos(a)*6.6,y=(flight?flight.y:level(p.x,p.z));g.camera(mix(cam.position.x,x,k),mix(cam.position.y,y+hi,k),mix(cam.position.z,z,k),p.x,y+1.3,p.z)}
 const gather=()=>{for(const o of g.friends())if(isleAt(o.x,o.z)!==isleAt(p.x,p.z)){o.x=p.x-sin(p.angle)*1.3+.6;o.z=p.z-cos(p.angle)*1.3}}
 function leap(l,back){
  const A={x:p.x,z:p.z,y:level(p.x,p.z)},B=back?l.foot:l.land,y1=level(B.x,B.z),peak=max(A.y,y1)+3.4;p.angle=atan2(B.x-A.x,B.z-A.z);g.turn(PI-p.angle);g.select(null);g.play('swingHeavy',p)
  cine={start:time,len:g.reduced?.7:1.25,update(q){p.x=mix(A.x,B.x,q);p.z=mix(A.z,B.z,q);flight={y:(1-q)**2*A.y+2*q*(1-q)*(2*peak-(A.y+y1)/2)+q*q*y1};follow()},end(){flight=null;gather();g.burst(p.x,p.z,.8,5);land_()}}
 }
 function drop(to){
  const A={y:level(p.x,p.z)};g.select(null);g.play('fall',p)
  cine={start:time,len:1,update(q){flight={y:A.y-13*q*q};if(cam)cam.lookAt(p.x,flight.y+1,p.z)},end(){flight=null;p.x=to.x;p.z=to.z;gather();hurtAt=0;g.announce('You catch the edge','and climb back up',1800);if(!g.dead())g.damage({x:p.x,z:p.z,name:'The fall',level:g.level},g.max()*.1,true)}}
 }
 const land_=()=>{const k=isleAt(p.x,p.z);if(k>=0)arriveOn(k)}
 function arriveOn(k){
  if(k===cur)return;cur=k;danger?.end();danger=null
  if(k===5){if(!told.has('nook')){told.add('nook');g.announce('A quiet corner','Somebody left a chest here',2600)}return}
  if(alive(k).length&&!told.has(k)){told.add(k);g.announce(k===4?(kind===2?'The bottom':'The top'):'Island '+(k+1)+' of 5',k===4?(kind===2?'You were here first':'Something is holding the rift open'):'',2800);if(k===1)g.say('',inside.lesson,6500)}
 }
 for(let k=0;k<cur;k++){links[k].open=true;links[k].at=-99}
 const facing=cur?atan2(links[cur].u,links[cur].v):PI
 const near=l=>{const d=gap(p,l.foot);return d<2.7?[l,false]:l.open&&gap(p,l.land)<2.7?[l,true]:null}
 function uses(){
  const out=parts.links.filter(l=>l.open&&kind===0).map(near).find(Boolean);if(out)return {x:p.x,z:p.z,prompt:out[1]?'Leap back':'Leap',act:()=>leap(out[0],out[1])}
  if(cur===5&&!looted&&hypot(p.x-nook[0],p.z-nook[1])<2.6)return {x:nook[0],z:nook[1],prompt:'Open the chest',act(){looted=true;chest.children[0].rotation.x=-.12;g.play('chest',p);g.hoard()}}
  if(cur===0&&gap(p,home.position)<2.8)return {x:p.x,z:p.z,prompt:'Step back outside',act:()=>g.leave()}
  return null
 }
 return {
  title:inside.n(g.land),plan,kind,links,aside,isles:all,parts,free,ground,clear,steer:(e,o)=>{const a=isleAt(e.x,e.z),b=isleAt(o.x,o.z);if(!e.ally||a===b)return null;const l=parts.links.find(l=>solid(l)&&(l.a===a&&l.b===b||l.b===a&&l.a===b));return l?(l.a===a?gap(e,l.foot)>1?l.foot:l.land:gap(e,l.land)>1?l.land:l.foot):null},
  entry:{x:all[cur][0],z:all[cur][1]+(cur?0:2),angle:facing,yaw:PI-facing},label:()=>'Night rift',
  get cine(){return cine},get phase(){return phase},get isle(){return cur},get danger(){return danger},get boss(){return boss},get hall(){return land},
  map:{rects:all.flatMap(([x,z,r])=>[[1,.4],[.75,.75],[.4,1]].map(([a,b])=>[x-r*a,x+r*a,z-r*b,z+r*b])),den:{x:isles[4][0],z:isles[4][1],r:isles[4][2]}},braces:[],
  populate(){unlock(links[cur]);g.announce(inside.n(g.land),inside.say,4600);if(!cur)g.say('',inside.top+'. The far end is '+(kind===2?'down there':'up there')+'.',5200)},
  // After a fall the hero starts on the last island they cleared.
  rejoin:()=>{let k=0;while(k<3&&links[k+1].open)k++;return {isle:k}},close(){left=true},
  slain(e){
   const k=e.isle;if(k==null||alive(k).length)return
   danger?.end();danger=null;leftAt=time
   if(k===4){phase='gone';wins=time+1.9;shake=1;g.burst(wound.position.x,wound.position.z,3,9);g.play('burst',p);return}
   g.rest();unlock(links[k]);if(k===nook[4])unlock(aside)
   g.announce(['','The way on is clear','The way on is clear','Nearly there'][k],kind===0?'Walk to the edge and leap':kind===1?'Cross while the bridge is solid':kind===3?'Don’t wait here':'',2600)
  },
  step(dt){
   time=g.t;const k=isleAt(p.x,p.z);if(k>=0&&k!==cur)arriveOn(k)
   if(phase==='walk'){
    if(!danger&&cur>0&&cur<5&&alive(cur).some(e=>e.active))danger=dangers[kind](cur)
    danger?.step(dt)
    // A bridge that goes out from under the hero.
    if(!cine&&kind===1&&!free(p.x,p.z)){const l=linkAt(p.x,p.z,2);if(l&&!solid(l))drop(l.along(p.x,p.z)<(l.from+l.to)/2?l.foot:l.b===5||alive(l.b).length===0?l.land:l.foot)}
    // The dark below comes up for anybody who waits.
    if(kind===3&&cur>0&&cur<4&&!danger&&!alive(cur).length&&time-leftAt>30&&sting(.05,'The dark'))hurtAt=time+2
   }
   if(wins&&time>wins){wins=0;g.win()}
  },
  scene(){time=g.t;if(!cine)return false;const c=cine,q=clamp((time-c.start)/c.len);c.update(q);if(q>=1&&cine===c){cine=null;c.end()}return true},
  skip(){},
  tick(t,camera){
   const dt=clamp(t-(this.last??t),0,.12);this.last=t;time=t;cam=camera;land?.tick(t,p,camera,g.detail)
   if(boss?.m)darken(boss.m,1);home.userData.turn(t);wound.userData.turn(t);if(camera){const u=camera.position.x-p.x,v=camera.position.z-p.z,l=hypot(u,v)||1,d=(home.position.x-p.x)*u/l+(home.position.z-p.z)*v/l;home.visible=d<.4}if(phase==='gone')wound.scale.setScalar(max(.02,1-(t-(wins||t)+1.9)/1.9))
   for(const l of parts.links)if(l.o&&l.open){const q=ease((t-l.at)/1.3);l.o.position.y=kind===0?sin(t*.8)*.15:-7*(1-q);if(kind===1){const b=beat(l);l.o.visible=phase==='gone'||b<5.6&&(b<4.4||sin(t*26)>-.3)}}
   for(const k in parts.rims){const at=shrunk[k];if(at){const s=t-at;parts.rims[k].position.y=all[k][3]-s*s*7;parts.rims[k].rotation.z=s*.12;parts.rims[k].visible=s<3}}
   for(const m of moving){if(m.fall){m.g.position.y=m.y+14-((t*m.fall+m.seed*6)%34);m.g.rotation.z=m.tip*sin(t*.2+m.seed)}else if(m.bob)m.g.position.y=m.y+m.bob*sin(t*.5+m.seed);else if(m.tip)m.g.rotation.z=m.tip}
   if(shake>0){shake=max(0,shake-dt*1.7);if(!g.reduced&&camera){const k=shake*shake*.16;camera.position.x+=sin(t*71)*k;camera.position.y+=sin(t*83)*k}}
  },
  use:()=>cine||g.dead()||phase==='gone'?null:uses(),exposed:()=>false,
  warning:()=>danger?.warning()||(kind===3&&phase==='walk'&&cur>0&&cur<4&&!alive(cur).length&&time-leftAt>24?'The dark is rising · Keep climbing':kind===1&&!cine?(l=>l&&beat(l)>4.4?'The bridge is going':'')(linkAt(p.x,p.z,1.6)):''),pull:()=>1,
  objective(){
   if(phase==='gone')return 'The rift is closing';const n=alive(cur).length
   if(cur===5)return looted?'Go back to the path':'Open the chest';if(n)return cur===4?'Defeat '+(boss?.name||'what holds the rift open'):'Island '+(cur+1)+' of 5 · '+n+' left'
   const l=links[min(cur,3)];return kind===0?'Go to the edge and leap':kind===1&&!solid(l)?'Wait for the bridge to come back':'Cross to island '+(min(cur,3)+2)+' of 5'
  },
  target(){if(phase==='gone'||cine)return null;const n=alive(cur)[0];if(n)return {x:n.x,z:n.z};const l=links[min(cur,3)];return cur===5?{x:aside.land.x,z:aside.land.z}:{x:l.foot.x,z:l.foot.z}}
 }
}

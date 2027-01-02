// The seven keepers beyond Sunvale fight in their own way. A move is a list of
// beats. Each beat paints a shape on the ground, waits, then lands. Every move
// can be walked out of, and tests/keepers.mjs checks that.
import {zoneSkin,edgeSkin} from './decals.js'
import * as T from './three.js'
import {keepers} from './lore.js'
import {slamLead} from './motion.js'
const {sin,cos,atan2,hypot,abs,min,max,PI,ceil}=Math,wrap=a=>atan2(sin(a),cos(a))
export const dot=(x,z,r,o)=>({kind:'arc',x,z,r0:0,r1:r,a:0,half:PI,...o})
export const band=(x,z,r0,r1,o)=>({kind:'arc',x,z,r0,r1,a:0,half:PI,...o})
export const wedge=(x,z,a,half,r,o)=>({kind:'arc',x,z,r0:0,r1:r,a,half,...o})
export const lane=(x,z,a,len,w,o)=>({kind:'lane',x,z,a,len,w,...o})
export function inside(s,x,z){
 const u=x-s.x,v=z-s.z
 if(s.safe&&hypot(x-s.safe.x,z-s.safe.z)<=s.safe.r)return false
 if(s.kind==='lane'){const f=u*sin(s.a)+v*cos(s.a),q=u*cos(s.a)-v*sin(s.a);return f>=0&&f<=s.len&&abs(q)<=s.w}
 const d=hypot(u,v);return d>=s.r0&&d<=s.r1&&(s.half>=PI||d<.4||abs(wrap(atan2(u,v)-s.a))<=s.half)
}
// Each move receives the keeper (e), the hero (p), the angle between them (a),
// a random source and whether the keeper is furious. A beat's shape is drawn
// when it appears, so later beats follow a hero who has moved.
export const at=(when,warn,force,draw,more)=>({at:when,warn,force,draw,...more})
export const aim=(e,p)=>atan2(p.x-e.x,p.z-e.z)
export const charge=(when,warn,force=2.2,len=15)=>at(when,warn,force,(e,p)=>[lane(e.x,e.z,aim(e,p),len,1.75)],{dash:true})
export const under=(when,warn,r,force,o)=>at(when,warn,force,(e,p)=>[dot(p.x,p.z,r,o)])
// Shelter always opens ahead or to the side, where the hero can see it.
const haven=(when,warn,force,reach)=>at(when,warn,force,(e,p,rnd,free)=>{
 let x=p.x,z=p.z;const side=rnd()<.5?-1:1,turn=.9+rnd()*.7
 // Try the other side, then closer, until it opens on ground the hero can reach.
 for(const [s,k] of [[1,1],[-1,1],[1,.6],[-1,.6],[0,.6]]){const w=aim(e,p)+PI+side*s*turn,X=p.x+sin(w)*reach*k,Z=p.z+cos(w)*reach*k;if(free(X,Z)&&free((X+p.x)/2,(Z+p.z)/2)){x=X;z=Z;break}}
 return [dot(p.x,p.z,12,{safe:{x,z,r:2.7}})]},{haven:true})
export const fights=[null,
 {hue:0,color:0xff5a24,fury:'The crown is burning. It will charge twice.',moves:[
  {n:'Antler charge',say:'Step out of its path',pose:'brace',wind:2.4,beats:f=>f?[charge(0,1.5),charge(2.05,1.15)]:[charge(0,1.5)]},
  {n:'Falling crown',say:'Keep moving',pose:'roar',beats:f=>[0,.55,1.1,1.65,...f?[2.2]:[]].map(q=>under(q,1.45,2.5,1.5))},
  {n:'Hoofquake',say:'Get clear, then step in',pose:'brace',beats:f=>[at(0,1.9,2.4,e=>[dot(e.x,e.z,5.6)]),...f?[at(1.7,1.75,2,e=>[band(e.x,e.z,5.6,11)])]:[]]}]},
 {hue:4,color:0x2f7dff,fury:'Skeld’s ice cracks. The breath comes twice.',moves:[
  {n:'Winter breath',say:'Move to its side',pose:'roar',beats:f=>[0,...f?[1.95]:[]].map(q=>at(q,1.85,2.4,(e,p)=>[wedge(e.x,e.z,aim(e,p),.6,13)]))},
  {n:'Whiteout',say:'Shelter at its feet',pose:'roar',wind:2.2,beats:()=>[at(0,2.7,2.7,e=>[band(e.x,e.z,4,14)])]},
  {n:'Ice spears',say:'Stand between the spears',pose:'brace',beats:()=>{let a;return [at(0,1.7,1.7,(e,p)=>{a=aim(e,p);return [-1.1,-.55,0,.55,1.1].map(q=>lane(e.x,e.z,a+q,15,.95))}),at(1.5,1.6,1.7,e=>[-.825,-.275,.275,.825].map(q=>lane(e.x,e.z,a+q,15,.95)))]}}]},
 {hue:9,color:0xb25cff,fury:'Vesper folds the sky. Two moons will rise.',moves:[
  {n:'Moonrise',say:'Stand in the moonlight',pose:'roar',haven:true,beats:f=>[haven(0,2.6,2.7,4.4),...f?[haven(2.6,2.3,2.7,4.4)]:[]]},
  {n:'Folding wings',say:'Slip to its side, then back',pose:'brace',beats:()=>{let a;return [at(0,1.8,2.1,(e,p)=>{a=aim(e,p);return [wedge(e.x,e.z,a,.95,10)]}),at(1.75,1.75,2.1,e=>[wedge(e.x,e.z,a+PI/2,.62,10),wedge(e.x,e.z,a-PI/2,.62,10)])]}},
  {n:'Falling stars',say:'Find a gap',pose:'roar',wind:2,beats:f=>[0,1.3,...f?[2.6]:[]].map(q=>at(q,1.6,1.5,(e,p,rnd)=>{const w=rnd()*6;return [dot(p.x,p.z,2.4),...[0,1,2,3].map(j=>dot(p.x+sin(w+j*PI/2)*6,p.z+cos(w+j*PI/2)*6,2.1))]}))}]},
 {hue:8,color:0xff5a1c,fury:'Aurum’s mane catches fire. The winds turn twice.',moves:[
  {n:'Pounce',say:'Leave the mark, then get clear',pose:'brace',wind:2.4,beats:()=>[at(0,1.5,2.3,(e,p)=>[dot(p.x,p.z,3.3)],{dash:true}),at(2,1.55,2,e=>[dot(e.x,e.z,5)])]},
  {n:'Noon',say:'Stand in its shadow',pose:'roar',beats:()=>[at(0,2.5,2.6,(e,p,rnd)=>{const g=aim(e,p)+(rnd()<.5?-1:1)*1.15;return [wedge(e.x,e.z,g+PI,PI-.5,12)]})]},
  {n:'Four winds',say:'Stand between the winds',pose:'roar',beats:f=>{let a;return [0,1,...f?[2]:[]].map(j=>at(j*1.5,1.7,1.8,(e,p)=>{a??=aim(e,p);return [0,1,2,3].map(q=>lane(e.x,e.z,a+q*PI/2+(j%2)*PI/4,14,1.35))}))}}]},
 {hue:7,color:0xff4a9c,fury:'The thicket wakes. More brambles are coming.',moves:[
  {n:'Root lash',say:'Stand between the roots',pose:'brace',beats:()=>[at(0,1.85,2.2,(e,p)=>[-2,-1,0,1,2].map(q=>lane(e.x,e.z,aim(e,p)+q*.66,14,.95)))]},
  {n:'Bramble bed',say:'Do not stand in the brambles',pose:'roar',beats:f=>[0,.85,1.7,...f?[2.55]:[]].map(q=>under(q,1.6,1.9,1.3,{linger:4.5}))},
  {n:'Last blossom',say:'Stand in the blossom',pose:'roar',wind:2.4,haven:true,beats:()=>[haven(0,2.6,2.7,4.6)]}]},
 {hue:10,color:0xff4a18,fury:'The Bellows draws a deeper breath. The floor is venting.',moves:[
  {n:'Exhale',say:'Move to its side',pose:'brace',wind:2.4,beats:()=>[at(0,1.85,2.6,(e,p)=>[wedge(e.x,e.z,aim(e,p),.8,12)])]},
  {n:'Vents',say:'Step onto cooled stone',pose:'roar',beats:f=>{let c;return [0,1,...f?[2]:[]].map(j=>at(j*1.45,1.6,1.7,(e,p)=>{c??={x:p.x,z:p.z};const o=[];for(let u=-2;u<3;u++)for(let v=-2;v<3;v++)if((u+v&1)===j%2)o.push(dot(c.x+u*3.4,c.z+v*3.4,1.75));return o}))}},
  {n:'Slag',say:'Leave the burning ground',pose:'brace',beats:f=>[0,.85,1.7,...f?[2.55]:[]].map(q=>under(q,1.6,1.9,1.4,{linger:4}))}]},
 {hue:1,color:0xff6a24,fury:'Asterion lowers the last horn. The maze is closing.',moves:[
  {n:'Three horns',say:'Step aside, three times',pose:'brace',wind:3,beats:()=>[charge(0,1.4,1.9),charge(1.95,1.15,1.9),charge(3.65,1.15,1.9)]},
  {n:'Labyrinth',say:'Find the open path',pose:'roar',beats:f=>{let a,c;return [0,1,...f?[2]:[]].map(j=>at(j*1.5,1.7,1.8,(e,p)=>{if(!c){a=aim(e,p);c={x:p.x,z:p.z}}const w=a+(j%2)*PI/2,q=j===2?2:0;return [-2,-1,0,1,2].map(k=>lane(c.x-sin(w)*10+cos(w)*(k*4+q),c.z-cos(w)*10-sin(w)*(k*4+q),w,20,1.15))}))}},
  {n:'The eighth light',say:'Out, then in, then out',pose:'roar',beats:f=>[at(0,1.8,2,e=>[dot(e.x,e.z,5)]),at(1.7,1.7,2,e=>[band(e.x,e.z,5,11)]),...f?[at(3.4,1.7,2,e=>[dot(e.x,e.z,5)])]:[]]}]},
 // The Long Shadow, chapter nine. It fights like something learning its own size.
 {hue:9,color:0x8a5cff,fury:'The Long Shadow is afraid. It reaches further.',moves:[
  {n:'Long hours',say:'Walk ahead of the sweep',pose:'brace',beats:f=>{let a,d;return [0,.8,1.6,2.4,...f?[3.2,4]:[]].map((q,j)=>at(q,1.75,1.7,(e,p,rnd)=>{a??=aim(e,p)-.7*(d=rnd()<.5?-1:1);return [lane(e.x,e.z,a+d*j*.52,17,1.5),lane(e.x,e.z,a+d*j*.52+PI,17,1.5)]}))}},
  {n:'The last light',say:'Stand in the light',pose:'roar',wind:2.6,haven:true,beats:f=>[haven(0,2.7,2.7,4.6),...f?[haven(2.7,2.4,2.7,5)]:[]]},
  {n:'Your own shadow',say:'Leave it behind you',pose:'roar',beats:f=>[0,1,2,...f?[3]:[]].map(q=>under(q,1.75,2.1,1.4,{linger:4}))},
  {n:'Nightfall',say:'In close, then away',pose:'brace',beats:f=>[at(0,2.1,2.3,e=>[band(e.x,e.z,4.6,14)]),at(1.9,1.8,2.2,e=>[dot(e.x,e.z,5)]),...f?[at(3.7,1.8,2.2,e=>[band(e.x,e.z,4.6,14)])]:[]]}]}
]
// A shape laid over the ground. A second skin fills it as the blow approaches.
export function paint(s,color,ground){
 const group=new T.Group(),grid=(N,M,at)=>{
  const pos=[],index=[],uv=[]
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const [x,z]=at(i/N,j/M);pos.push(x,ground(x,z)+.14,z);uv.push(i/N,j/M)}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;index.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);return g
 }
 const skin=(g,opacity,tone=color,art=null)=>{const m=new T.Mesh(g,art||new T.MeshBasicMaterial({color:tone,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));m.frustumCulled=false;group.add(m);return m}
 let body,edges,rows,cols
 if(s.kind==='lane'){
  const P=(f,q)=>[s.x+sin(s.a)*f+cos(s.a)*q,s.z+cos(s.a)*f-sin(s.a)*q]
  rows=ceil(s.len/.8);cols=2;body=(i,j)=>P(i*s.len,(j*2-1)*s.w)
  edges=[-1,1].map(e=>[rows,1,(i,j)=>P(i*s.len,e*(s.w+.05-j*.2))])
 }else{
  const A=v=>s.a-s.half+v*s.half*2,P=(r,v)=>[s.x+sin(A(v))*r,s.z+cos(A(v))*r]
  rows=max(2,ceil((s.r1-s.r0)/.9));cols=max(s.half<PI?6:20,ceil(s.half*2*s.r1/1.1));body=(i,j)=>P(s.r0+i*(s.r1-s.r0),j)
  edges=[[1,cols,(i,j)=>P(s.r1+.05-i*.2,j)]]
  if(s.r0)edges.push([1,cols,(i,j)=>P(s.r0+i*.14,j)])
  if(s.half<PI)for(const e of [0,1])edges.push([rows,1,(i,j)=>{const [x,z]=P(i*s.r1,e),w=A(e);return [x+(e?-1:1)*cos(w)*j*.14,z-(e?-1:1)*sin(w)*j*.14]}])
 }
 const level={value:0},wash=zoneSkin(color,level,s.kind==='lane'?s.w*2:s.half*2*s.r1*.6)
 skin(grid(rows,cols,body),.24,color,wash);const fill=wash?null:skin(grid(rows,cols,body),.3);for(const q of edges)skin(grid(...q),.95,color,edgeSkin(color)).renderOrder=1
 if(s.safe){const {x,z,r}=s.safe;for(const [N,f,o] of [[2,(i,j)=>[x+sin(j*PI*2)*r*i,z+cos(j*PI*2)*r*i],.62],[1,(i,j)=>[x+sin(j*PI*2)*(r-i*.2),z+cos(j*PI*2)*(r-i*.2)],1]]){const m=skin(grid(N,24,f),o,0x42fcbd);m.position.y=.05;m.renderOrder=2}}
 group.fill=q=>wash?level.value=min(1,max(0,q)):fill.geometry.setDrawRange(0,Math.round(min(1,max(0,q))*rows)*cols*6)
 group.fill(0);return group
}
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const keeperIndex=e=>e.grand?8:e.boss&&e.enemy?max(0,keepers.indexOf(e.name)):0
// g is a bridge to the running game, supplied by main.js.
// With a region number, a lesser foe teaches that keeper's first move: once at a
// time, lighter, with longer rests and no second phase.
// With a fight of its own, an ordinary beast uses one move the same way, but quietly:
// no speech, no second phase, and one beast of a pack at a time. See beastmoves.js.
const met=new Set()
export function keeperFight(e,g,lesson=0,own=null){
 const who=lesson||keeperIndex(e),minor=!!(lesson||own),fight=own||e.duel||(lesson?fights[who]&&{...fights[who],moves:fights[who].moves.slice(0,1)}:fights[who]);if(!fight)return null
 let cast=null,next=0,turn=0,fury=false,pools=[]
 const stance=(kind,length)=>{if(e.m)e.m.userData.stance=kind?{kind,start:g.t,length}:null}
 const clear=()=>{g.remove(e.zone);e.zone=null;e.warn=null;e.cast=null;cast=null}
 const drop=()=>{pools=[];g.remove(e.safe);e.safe=null}
 const blast=s=>{
  const n=s.kind==='lane'?4:1
  for(let i=0;i<n;i++){const f=s.kind==='lane'?(i+.6)*s.len/n:s.half<PI?s.r1*.55:0;g.burst(s.x+sin(s.a)*f,s.z+cos(s.a)*f,s.kind==='lane'?.8:min(1.6,.5+(s.half<PI?s.half*2:s.r1)*.22),fight.hue)}
 }
 // The bar over its head follows one blow at a time.
 function show(b){
  const k=cast.beats.indexOf(b),from=cast.start+b.at
  if(b&&e.cast?.b!==b)e.cast={b,n:cast.move.n,say:cast.move.say,k:k+1,of:cast.beats.length,from,to:from+b.warn,hits:b.haven?null:o=>b.state===1&&b.shapes.some(s=>inside(s,o.x,o.z))}
 }
 function begin(){
  const move=fight.moves[turn++%fight.moves.length]
  cast={move,start:g.t,hits:0,beats:move.beats(fury).map(b=>({...b,state:0}))}
  e.zone=new T.Group();e.zone.name='telegraph';g.scene.add(e.zone)
  e.pattern=move.haven?2:1;e.warn=!own||own.tell(move)?move.n+' · '+move.say:''
  if(lesson&&!met.has(who)){met.add(who);g.announce(e.name,'It fights the way '+keepers[who].replace(/^The/,'the')+' does',2600)}
  const first=cast.beats[0];show(first);stance(move.pose,first.warn);g.windup(e,move.haven?0:turn%2?3:1,first.warn)
 }
 function land(b){
  const p=own?g.hero:g.p,on=o=>b.shapes.some(s=>inside(s,o.x,o.z)),hit=on(p)
  b.shapes.slice(0,9).forEach(blast)
  if(hit){if(g.evading())g.float('Dodged','#9df0ff');else{g.strike(e,e.dmg*b.force*(lesson?.8:1)*(cast.hits++?.6:1))}}
  else if(b.haven)g.heal(.1)
  if(own)for(const f of g.friends())if(!f.down&&on(f))g.hurtAlly(e,f,e.dmg*b.force)
  // The blow can come back and end the foe that threw it.
  b.state=2;if(!e.zone)return
  g.shake(b.shapes[0],own?.12:b.dash?.5:.35);if(!own)g.boom?.(b.shapes[0],who,!!b.dash)
  for(const s of b.shapes)if(s.linger){
   if(!e.safe){e.safe=new T.Group();g.scene.add(e.safe)}
   const m=paint(s,fight.color,g.ground);m.fill(1);e.safe.add(m);pools.push({s,m,until:g.t+s.linger,next:g.t+.9})
  }
  e.zone.remove(b.mark);g.remove(b.mark)
  if(b.dash){const s=b.shapes[0];b.to=s.kind==='lane'?{x:s.x+sin(s.a)*s.len,z:s.z+cos(s.a)*s.len}:{x:s.x-sin(b.a)*1.6,z:s.z-cos(b.a)*1.6};b.until=g.t+.55;stance('charge',.55)}
 }
 function script(self,dt){
  const {t,p}=g
  if(e.active&&!own)e.bigAt=Infinity
  // Broken, frightened, defeated or led too far from home.
  if(cast&&(!e.zone||!e.active||g.over()||e.afraid>t)){clear();stance(null);next=t+6;e.soak=1}
  if(!e.active||g.over()){if(pools.length)drop();if(!e.active){fury=false;turn=0;next=0;e.winded=0;e.soak=1}return}
  // A grimmer world leaves shorter rests between moves, a gentler one longer ones.
  if(!cast&&next>t&&g.pace)next-=dt*(g.pace()-1)
  if(pools.length){
   if(!e.safe)pools=[]
   for(const q of pools)if(t>q.until){q.done=true;e.safe.remove(q.m);g.remove(q.m)}
   else if(t>q.next&&inside(q.s,(own?g.hero:p).x,(own?g.hero:p).z)){q.next=t+.9;if(!g.evading())g.damage(e,e.dmg*.45)}
   pools=pools.filter(q=>!q.done);if(!pools.length)drop()
  }
  if(e.afraid>t)return
  next||=t+(own?own.first*(.6+g.random()*.8):3.2)
  if(!minor&&!fury&&e.hp<e.max*.5){
   fury=true;g.announce(e.name,fight.fury,3000)
   // The last fight stops here, while the shadow lets go of the hero's shape.
   if(e.grand){clear();drop();next=t+3;stance('roar',2.6);g.unveil?.(e)}else next=min(next,t+1.8)
  }
  if(e.winded){if(t<e.winded)return false;e.winded=0;e.soak=1;stance(null)}
  // A keeper drawing breath to roar keeps its burning ground but starts nothing new.
  if(!cast){if(e.breath||t<next||gap(e,p)>(own?own.reach:lesson?11:15)||minor&&g.sees&&!g.sees(e,p)||own&&!own.ready(e,p))return;begin()}
  let moving=false,busy=false
  const coming=cast.beats.find(b=>b.state<2);if(coming)show(coming);else e.cast=null
  for(const b of cast.beats){
   const s=t-cast.start-b.at
   if(b.state===0){busy=true;if(s>=0){
    b.a=aim(e,p);b.shapes=b.draw(e,p,g.random,g.free);b.state=1;b.mark=new T.Group();for(const q of b.shapes)b.mark.add(paint(q,fight.color,g.ground));e.zone.add(b.mark)
    e.zone.position.set(0,0,0);if(e.m){e.m.rotation.y=b.a;if(b!==cast.beats[0]&&b.dash){stance(cast.move.pose,b.warn);g.windup(e,3,b.warn)}}
   }}
   if(b.state===1){busy=true;for(const m of b.mark.children)m.fill(s/b.warn);
    // The body comes down with the blow. A charge has its own motion.
    if(!b.dash&&!b.swung&&s>=b.warn-slamLead){b.swung=true;stance('slam',.85)}
    if(s>=b.warn)land(b)}
   if(b.state===2&&b.to){
    const d=gap(e,b.to);if(t>b.until||d<.3){b.to=null;stance(null)}
    else{busy=true;moving=true;const k=min(d,32*dt),u=(b.to.x-e.x)/d,v=(b.to.z-e.z)/d;for(let i=0;i<4;i++)g.move(e,u*k/4,v*k/4)}
   }
   if(!cast||!e.zone)return false
  }
  if(!busy){
   const {move}=cast;clear();stance(null);next=t+(own?own.rest*(.85+g.random()*.3):lesson?7:fury?4.4:5.4)+(move.wind||0)
   if(move.wind){e.winded=t+move.wind;e.soak=1.3;stance('stunned',move.wind)}
   e.next=max(e.next||0,t+.7)
  }
  return moving
 }
 // Read by the fairness test.
 script.beats=()=>cast?.beats;script.since=()=>cast?.start;script.pools=()=>pools.map(q=>q.s)
 return script
}

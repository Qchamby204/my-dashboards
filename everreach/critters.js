// Small wild animals that belong to no quest. They graze, look up and bolt,
// and birds feed on the ground until somebody walks too close. Each kind is
// drawn with a few instanced meshes: a body, a head and legs or wings.
import * as T from './three.js'
import {build} from './props.js'
import {allowed,centres,road,poolAt,height} from './world.js'
const {sin,cos,atan2,hypot,abs,min,max,random,PI,floor}=Math
// Rows are [shape, colour, x, y, z, width, height, depth, rx, ry, rz]. Animals face +z.
// Heads and legs are drawn around their own joint.
const hare=(fur,pale)=>({size:1,pace:7.6,gait:'hop',shy:6.5,neck:[0,.33,.2],hips:[[.09,.14,.16],[-.09,.14,.16],[.11,.17,-.14],[-.11,.17,-.14]],
 body:[['ball',fur,0,.27,-.04,.3,.32,.52],['ball',fur,0,.29,-.17,.34,.36,.34],['ball',pale,0,.3,-.35,.15,.15,.13]],
 head:[['ball',fur,0,.06,.08,.2,.2,.27],['ball',pale,0,.02,.18,.12,.1,.12],['ball',fur,.05,.28,-.02,.07,.34,.05,-.25,0,-.14],['ball',fur,-.05,.28,-.02,.07,.34,.05,-.25,0,.14],['ball','#20161a',.085,.09,.13,.04,.05,.04],['ball','#20161a',-.085,.09,.13,.04,.05,.04]],
 leg:[['ball',fur,0,-.06,.03,.08,.18,.14]]})
const fox=(fur,sock)=>({size:1.05,pace:8.4,gait:'run',shy:8,neck:[0,.52,.34],hips:[[.1,.42,.26],[-.1,.42,.26],[.1,.42,-.26],[-.1,.42,-.26]],
 body:[['ball',fur,0,.48,0,.27,.3,.8],['ball','#f3e2c8',0,.42,.26,.2,.22,.3],['ball',fur,0,.44,-.62,.2,.2,.6,.35],['ball','#f3e2c8',0,.34,-.9,.13,.13,.22,.35]],
 head:[['ball',fur,0,.08,.1,.26,.23,.28],['cone',fur,0,.04,.29,.13,.26,.11,1.57],['ball','#f3e2c8',0,0,.22,.14,.1,.2],['cone',fur,.09,.24,.05,.11,.19,.06],['cone',fur,-.09,.24,.05,.11,.19,.06],['ball','#20161a',0,.04,.42,.05,.05,.05],['ball','#20161a',.09,.11,.2,.04,.05,.04],['ball','#20161a',-.09,.11,.2,.04,.05,.04]],
 leg:[['ball',fur,0,-.12,0,.1,.28,.11],['tube',sock,0,-.31,.01,.065,.24,.065]]})
const deer=(fur,pale,horn,spots)=>({size:1,pace:10.5,gait:'run',shy:11,neck:[0,1.13,.44],hips:[[.15,.86,.36],[-.15,.86,.36],[.15,.86,-.36],[-.15,.86,-.36]],
 body:[['ball',fur,0,1,0,.44,.48,1.16],['ball',pale,0,.88,0,.36,.34,.96],['ball',pale,0,1.1,-.58,.2,.24,.16],...(spots?[-.3,-.08,.16].flatMap(z=>[-1,1].map(s=>['ball',spots,s*.16,1.13,z,.1,.09,.11])):[])],
 head:[['tube',fur,0,.22,.12,.2,.6,.22,.5],['ball',fur,0,.53,.3,.23,.24,.34,.2],['ball',pale,0,.47,.45,.15,.14,.2],['ball','#20161a',0,.49,.55,.07,.06,.05],['ball',fur,.17,.63,.2,.2,.09,.07,0,0,.35],['ball',fur,-.17,.63,.2,.2,.09,.07,0,0,-.35],['ball','#20161a',.1,.57,.37,.05,.06,.05],['ball','#20161a',-.1,.57,.37,.05,.06,.05],
  ...(horn?[-1,1].flatMap(s=>[['cone',horn,s*.13,.86,.14,.06,.5,.06,-.3,0,-s*.35],['cone',horn,s*.23,.93,.2,.045,.27,.045,.6,0,-s*.5]]):[])],
 leg:[['ball',fur,0,-.17,0,.15,.42,.18],['tube',fur,0,-.5,0,.075,.46,.075],['ball','#3a2a28',0,-.8,.02,.1,.12,.13]]})
const gazelle={...deer('#d99a4e','#f6e3bd','#3b2c2a',''),size:.8,pace:12,shy:13}
const lizard={size:1,pace:6.5,gait:'scurry',shy:6,neck:[0,.12,.26],hips:[[.13,.11,.16],[-.13,.11,.16],[.13,.11,-.16],[-.13,.11,-.16]],
 body:[['ball','#4a3a46',0,.13,0,.22,.17,.62],['cone','#4a3a46',0,.1,-.52,.15,.62,.1,-1.57],...[-.18,-.04,.1].map(z=>['gem','#ff8a1c',0,.22,z,.08,.12,.1])],
 head:[['ball','#5a4550',0,.02,.09,.19,.13,.26],['ball','#ff8a1c',.075,.07,.13,.045,.045,.045],['ball','#ff8a1c',-.075,.07,.13,.045,.045,.045]],
 leg:[['ball','#5a4550',0,-.04,0,.1,.13,.1]]}
const bird=(back,belly,beak,size=1,tail=back)=>({size,shy:7,
 body:[['ball',back,0,.17,0,.17,.18,.32,-.25],['ball',belly,0,.14,.05,.14,.14,.22],['ball',back,0,.28,.13,.13,.13,.14],['cone',beak,0,.27,.23,.045,.1,.045,1.57],['box',tail,0,.16,-.22,.09,.02,.2,.2],['ball','#17131c',.05,.3,.17,.025,.03,.025],['ball','#17131c',-.05,.3,.17,.025,.03,.025],['tube',beak,.035,.04,.02,.015,.1,.015],['tube',beak,-.035,.04,.02,.015,.1,.015]],
 wing:[['ball',back,.13,0,-.03,.28,.03,.2],['ball',tail,.28,0,-.06,.2,.02,.14]]})
// Per region: the grazers, how many, when they are out, and the birds.
export const wildlife=[
 [hare('#a8794f','#f4e6cf'),4,'any',bird('#b0763f','#f1d9a8','#e0a03c',.95),'bird0'],
 [fox('#c8562a','#3a2430'),2,'any',bird('#2b2c3c','#3c3d50','#1b1a22',1.5),'crow'],
 [hare('#eef4fa','#ffffff'),4,'any',bird('#e8eef4','#ffffff','#51525e',1.25,'#51525e'),'bird2'],
 [deer('#5a5a9a','#a9b4e8','#a8f0ff','#b8e8ff'),3,'any',bird('#6a6ac0','#c0d0ff','#e6d58a',1),'bird2'],
 [gazelle,5,'any',bird('#c89a5c','#efd9ac','#7a5a3a',1.15),'bird3'],
 [deer('#9a5a34','#f0dcc0','#d8c4a0','#f6e8d0'),4,'any',bird('#2fa45a','#ffd23f','#e8642c',1.25,'#d8362c'),'bird1'],
 [lizard,6,'any',bird('#33303c','#4c4654','#1b1a22',1.55),'crow'],
 [deer('#f2ece2','#ffffff','#e8b84a',''),3,'any',bird('#f4f4f8','#ffffff','#e0906a',1.25),'bird3']]
const FLOCK=8,m=new T.Matrix4(),n=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3(),s=new T.Vector3()
const turn=(a,b,k)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return a+d*min(1,k)}
const shade=new T.MeshBasicMaterial({color:0x1b203b,transparent:true,opacity:.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
const open=(x,z)=>allowed(x,z)&&poolAt(x,z)>2.5
export class Critters{
 constructor(scene,play=()=>{},see=()=>{}){this.see=see;this.watch=[0,0];this.scene=scene;this.play=play;this.zone=-1;this.herd=[];this.flock=[];this.meshes={};this.moved=0}
 clear(){for(const o of Object.values(this.meshes)){this.scene.remove(o);o.geometry.dispose();o.dispose?.()}this.meshes={};this.herd=[];this.flock=[];this.zone=-1}
 mesh(name,rows,count){
  const made=build(rows).children[0],o=new T.InstancedMesh(made.geometry,made.material,count);o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);this.scene.add(o);this.meshes[name]=o
 }
 settle(zone,hero){
  this.clear();this.zone=zone;const [beast,count,,fowl]=this.kind=wildlife[zone]
  this.mesh('body',beast.body,count);this.mesh('head',beast.head,count);this.mesh('leg',beast.leg,count*4)
  const pool=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-PI/2),shade,count+FLOCK);pool.frustumCulled=false;pool.count=0;this.scene.add(pool);this.meshes.pool=pool
  this.mesh('bird',fowl.body,FLOCK);this.mesh('wing',fowl.wing,FLOCK*2)
  this.herd=Array.from({length:count},(_,k)=>({k,x:0,z:0,yaw:random()*6,mood:'graze',next:0,phase:random()*6,speed:0,head:0,grow:0,size:beast.size*(k?.8+random()*.25:1.08)}))
  this.flock=Array.from({length:FLOCK},(_,k)=>({k,x:0,z:0,y:0,yaw:random()*6,phase:random()*9,fly:0,grow:0}))
  this.graze(hero);this.perch=null;this.up=false;this.next=0
 }
 // Open ground out of the hero's way: not on the road, in a pool or in a street.
 spot(hero,near,far,street){
  for(let i=0;i<24;i++){
   const a=random()*PI*2,r=near+random()*(far-near),x=hero.x+sin(a)*r,z=hero.z+cos(a)*r,[u,w]=centres[this.zone],town=hypot(x-u,z-w)
   if(open(x,z)&&road(x,z)>(street?0:4)&&(street?town<30:town>36)&&abs(x-u)<84&&abs(z-w)<84)return {x,z}
  }
 }
 graze(hero){const at=this.spot(hero,24,42);this.home=at;if(at)for(const a of this.herd)this.place(a,at,2+a.k*1.3)}
 place(a,at,r){
  for(let i=0;i<8;i++){const w=random()*PI*2,x=at.x+sin(w)*r,z=at.z+cos(w)*r;if(open(x,z)||i===7){a.x=x;a.z=z;break}}
  a.grow=0;a.mood='graze';a.speed=0;a.next=0
 }
 land(hero){
  const [u,w]=centres[this.zone],at=this.spot(hero,hypot(hero.x-u,hero.z-w)<34?9:18,34,hypot(hero.x-u,hero.z-w)<34);this.perch=at;this.up=false
  if(at)for(const b of this.flock){this.place(b,at,.5+random()*2.6);b.y=0;b.fly=0;b.hop=0}
 }
 // view: x, z, zone, night, rain, fight, level (0 to 2)
 update(dt,t,view){
  if(view.zone!==this.zone)this.settle(view.zone,view)
  const [beast,count,,fowl,song]=this.kind,shown=view.level?count:Math.ceil(count/2)
  let gone=true;const herd=this.herd.slice(0,shown)
  for(const a of herd){
   const d=hypot(a.x-view.x,a.z-view.z);if(d<58)gone=false
   a.grow=min(1,a.grow+dt*1.6)
   const scare=beast.shy*(view.fight?1.9:view.quick?1:.72)
   if(a.mood!=='flee'&&d<scare){
    a.mood='flee';a.until=t+2.6+random()*1.6;a.yaw=atan2(a.x-view.x,a.z-view.z)+(random()-.5)*.9
    // One runs and the rest go with it.
    for(const b of herd)if(b!==a&&b.mood!=='flee'&&hypot(a.x-b.x,a.z-b.z)<11){b.mood='flee';b.until=t+2.4+random()*2;b.wait=.08+random()*.3;b.yaw=atan2(b.x-view.x,b.z-view.z)+(random()-.5)*.7}
    this.play('grass',{x:a.x,z:a.z,gain:1.6,pitch:.9})
   }else if(a.mood==='graze'&&d<scare*1.75){a.mood='alert';a.until=t+2.2}
   let want=0
   if(a.mood==='flee'){
    if(a.wait>0)a.wait-=dt;else want=beast.pace
    if(t>a.until&&d>beast.shy*1.7){a.mood='graze';a.next=t+2}
   }else if(a.mood==='alert'){a.yaw=turn(a.yaw,atan2(view.x-a.x,view.z-a.z),dt*5);if(t>a.until&&d>scare*1.75)a.mood='graze'}
   else if(t>a.next){
    a.stroll=random()<.5?0:.5+random()*.5;a.next=t+1.5+random()*4
    // Drift back toward the others.
    a.yaw+=this.home&&hypot(a.x-this.home.x,a.z-this.home.z)>9?0:(random()-.5)*2;if(this.home&&a.stroll&&random()<.5)a.aim=atan2(this.home.x-a.x,this.home.z-a.z)+(random()-.5)*1.6;else a.aim=a.yaw
   }
   if(a.mood==='graze'&&a.stroll){want=a.stroll;a.yaw=turn(a.yaw,a.aim??a.yaw,dt*2)}
   a.speed+=(want-a.speed)*min(1,dt*(want>a.speed?7:4))
   if(a.speed>.05){
    let ok=false
    for(const w of [0,.5,-.5,1.1,-1.1,2,-2]){const x=a.x+sin(a.yaw+w)*a.speed*dt,z=a.z+cos(a.yaw+w)*a.speed*dt;if(open(x+sin(a.yaw+w)*.4,z+cos(a.yaw+w)*.4)){a.x=x;a.z=z;if(w)a.yaw+=w*min(1,dt*9);ok=true;break}}
    if(!ok)a.yaw+=2.4
   }
   a.phase+=dt*(a.speed>.05?(beast.gait==='scurry'?9:4)+a.speed*(beast.gait==='hop'?.75:1.05):0)
   a.head+=((a.mood==='graze'&&!(a.speed>.3)?.95+.12*sin(t*3+a.k*2):a.mood==='flee'?.3:0)-a.head)*min(1,dt*5)
  }
  if(gone||!this.home){this.lost=(this.lost??0)+dt;if(this.lost>1.5){this.lost=0;this.graze(view)}}else this.lost=0
  // Someone who stands quietly nearby gets a good look.
  const calm=!view.quick&&!view.fight&&!view.busy,close=(list,far)=>list.some(a=>hypot(a.x-view.x,a.z-view.z)<far)
  this.look(0,dt,calm&&!!this.home&&close(herd.filter(a=>a.mood!=='flee'),beast.shy*1.3+3));this.look(1,dt,calm&&!!this.perch&&!this.up&&close(this.flock,fowl.shy+5))
  this.draw(beast,shown,t)
  this.birds(dt,t,view,fowl,song)
 }
 look(k,dt,ok){const was=this.watch[k];this.watch[k]=ok?was+dt:0;if(was<1.4&&this.watch[k]>=1.4)this.see(this.zone,k)}
 pose(x,y,z,yaw,pitch,size,roll=0){return m.compose(v.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,roll)),s.set(size,size,size))}
 draw(beast,shown,t){
  const {body,head,leg,pool}=this.meshes,wide=beast.shy>10?.42:.24;let k=0
  if(this.home)for(const a of this.herd.slice(0,shown)){
   const run=min(1,a.speed/beast.pace*1.6),hop=beast.gait==='hop',bound=beast.gait==='scurry'?0:max(0,sin(a.phase))*(hop?.34:.26)*(hop?min(1,a.speed*1.2):run)
   const pitch=beast.gait==='scurry'?0:-cos(a.phase)*(hop?.34:.16)*run,size=a.size*a.grow,wag=beast.gait==='scurry'?sin(a.phase*2)*.22*run:0
   this.pose(a.x,height(a.x,a.z)+bound,a.z,a.yaw+wag,pitch,size);body.setMatrixAt(k,m)
   pool.setMatrixAt(k,n.compose(v.set(a.x+.12*size,height(a.x,a.z)+.04,a.z-.1*size),q.setFromEuler(e.set(0,a.yaw,0)),s.set(wide*size,1,wide*2.1*size)))
   n.compose(v.set(...beast.neck),q.setFromEuler(e.set(a.head*(beast.gait==='scurry'?.2:beast.shy>10?2:.6),sin(t*.7+a.k*3)*.3*(1-run)-wag*1.6,0)),s.set(1,1,1)).premultiply(m);head.setMatrixAt(k,n)
   beast.hips.forEach((h,j)=>{
    const swing=hop?(j<2?-1:1)*cos(a.phase)*1.1*run:beast.gait==='scurry'?sin(a.phase*2+(j===0||j===3?0:PI))*.8*run:a.speed>2.5?sin(a.phase+(j<2?0:PI*.75)+j%2*.35)*.95*run:sin(a.phase*1.6+(j===0||j===3?0:PI))*.42*min(1,a.speed*1.4)
    n.compose(v.set(...h),q.setFromEuler(e.set(swing,0,0)),s.set(1,1,1)).premultiply(m);leg.setMatrixAt(k*4+j,n)
   })
   k++
  }
  body.count=head.count=this.cast=k;leg.count=k*4;body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=leg.instanceMatrix.needsUpdate=true
 }
 birds(dt,t,view,fowl,song){
  const {bird,wing,pool}=this.meshes,roost=view.night>.7||view.rain>.3
  // Everyone leaves at once when somebody comes near, a fight starts or it gets dark.
  if(this.perch&&!this.up){
   const d=hypot(this.perch.x-view.x,this.perch.z-view.z)
   if(d<fowl.shy*(view.fight?1.8:view.quick?1:.7)||roost){
    this.up=true;this.left=t;const away=atan2(this.perch.x-view.x,this.perch.z-view.z)
    for(const b of this.flock){b.wait=random()*.35;b.yaw=away+(random()-.5)*1.1;b.climb=3.4+random()*1.6;b.bend=(random()-.5)*.5}
    if(d<40){this.play('flutter',{...this.perch,gain:1,reach:14});this.play(song,{...this.perch,gain:2.4,reach:14,delay:.15})}
   }else if(d>62)this.perch=null
  }
  if(this.up&&t>this.left+9){this.perch=null;this.up=false;this.next=t+(roost?20:10+random()*22)}
  if(!this.perch&&!roost&&t>(this.next??0)){this.next=t+4;this.land(view)}
  let k=0
  if(this.perch)for(const b of this.flock.slice(0,view.level?FLOCK:4)){
   b.grow=min(1,b.grow+dt*2);let pitch=0,flap=0,spread=.12
   if(this.up&&(b.wait-=dt)<0){
    b.fly=min(1,b.fly+dt*2.5);b.yaw+=b.bend*dt;b.y+=b.climb*b.fly*dt;b.x+=sin(b.yaw)*8.5*b.fly*dt;b.z+=cos(b.yaw)*8.5*b.fly*dt
    b.phase+=dt*30;flap=sin(b.phase)*.95;spread=1;pitch=-.35;b.grow=min(b.grow,max(0,(this.left+9-t)/1.5))
   }else{
    // Peck, look about, hop a little.
    const w=sin(t*2.1+b.phase*7);pitch=w>.25?.75*abs(sin(t*9+b.phase)):0
    b.hop=max(0,(b.hop??0)-dt);if(random()<dt*.55){b.hop=.22;b.yaw+=(random()-.5)*2.4}
    if(b.hop>0){const x=b.x+sin(b.yaw)*dt*1.3,z=b.z+cos(b.yaw)*dt*1.3;if(open(x,z)){b.x=x;b.z=z}}
    b.y=0
   }
   const size=fowl.size*b.grow,y=height(b.x,b.z)+b.y+(b.hop>0?sin(b.hop/.22*PI)*.09:0)
   this.pose(b.x,y,b.z,b.yaw,pitch,size);bird.setMatrixAt(k,m)
   if(b.y<2)pool.setMatrixAt(this.cast++,n.compose(v.set(b.x,height(b.x,b.z)+.04,b.z),q.setFromEuler(e.set(0,b.yaw,0)),s.set(.1*size,1,.17*size)))
   for(const side of [0,1]){
    n.compose(v.set(side?-.05:.05,.2,.02),q.setFromEuler(e.set(0,side?PI:0,spread<1?-1.25:flap)),s.set(spread<1?.62:1.35,1,1)).premultiply(m);wing.setMatrixAt(k*2+side,n)
   }
   k++
  }
  pool.count=this.cast;pool.instanceMatrix.needsUpdate=true;bird.count=k;wing.count=k*2;bird.instanceMatrix.needsUpdate=wing.instanceMatrix.needsUpdate=true
 }
}

// Small wild animals that belong to no quest. They graze, look up and bolt,
// and birds feed on the ground until somebody walks too close. Each kind is
// drawn with a few instanced meshes: a body, a head and legs or wings.
import * as T from './three.js'
import {flesh,spar} from './flesh.js'
import {allowed,centres,road,poolAt,height} from './world.js'
const {sin,cos,atan2,hypot,abs,min,max,random,PI,floor}=Math
// Bodies are modelled by flesh.js. Animals face +z. Heads and legs are drawn
// around their own joint, and the body fills in behind each joint.
const DARK='#1a1216',both=f=>[-1,1].flatMap(f)
// An eye with a spark of light in it.
const eye=(x,y,z,r)=>both(k=>[['!ball',DARK,k*x,y,z,r,r*1.15,r],['!gem','#ffffff',k*(x+r*.3),y+r*.3,z+r*.26,r*.34,r*.34,r*.34]])
const hare=(fur,pale)=>({size:1,pace:7.6,gait:'hop',shy:6.5,neck:[0,.33,.2],hips:[[.08,.14,.16],[-.08,.14,.16],[.12,.15,-.12],[-.12,.15,-.12]],fine:.036,
 body:[['ball',fur,0,.27,-.15,.34,.38,.42],['ball',fur,0,.26,.08,.25,.3,.32],['limb',fur,0,.28,.12,0,.36,.2,.1,.09],...both(k=>[['ball',fur,k*.12,.2,-.15,.14,.28,.3]]),['ball',pale,0,.32,-.37,.15,.16,.14],['paint',pale,0,.1,.06,.24,.16,.5]],
 head:[['ball',fur,0,.06,.06,.19,.2,.24],['ball',fur,0,.03,.15,.13,.13,.15],...both(k=>[['ball',fur,k*.05,.26,-.04,.075,.36,.05,-.3,0,-k*.17],['paint','#e8a898',k*.056,.28,-.012,.045,.27,.04,-.3,0,-k*.17]]),['paint',pale,0,-.01,.17,.15,.09,.16],['paint',pale,.09,.09,.12,.08,.09,.08],['paint',pale,-.09,.09,.12,.08,.09,.08],['!ball','#c96f6a',0,.055,.225,.035,.028,.03],...eye(.083,.09,.13,.045)],
 leg:[['limb',fur,0,.02,0,0,-.08,.01,.055,.035],['limb',pale,0,-.115,0,0,-.12,.09,.03,.034]]})
const fox=(fur,sock)=>({size:1.05,pace:8.4,gait:'run',shy:8,neck:[0,.55,.32],hips:[[.085,.43,.25],[-.085,.43,.25],[.085,.43,-.27],[-.085,.43,-.27]],fine:.043,
 body:[['limb',fur,0,.5,.26,0,.5,-.26,.135,.115],['ball',fur,0,.45,.24,.26,.34,.32],...both(k=>[['ball',fur,k*.07,.43,-.27,.15,.3,.27],['ball',fur,k*.075,.44,.24,.13,.28,.2]]),['limb',fur,0,.51,.28,0,.57,.36,.125,.11],
  ['limb',fur,0,.52,-.36,0,.45,-.62,.05,.115],['limb',fur,0,.45,-.62,0,.42,-.98,.12,.035],['paint','#f7ead6',0,.42,-.96,.3,.3,.3],['paint','#f7ead6',0,.36,.36,.18,.34,.3],['paint','#f7ead6',0,.33,0,.16,.12,.6]],
 head:[['limb',fur,0,-.03,-.03,0,.07,.08,.115,.1],['ball',fur,0,.09,.11,.27,.23,.24],...both(k=>[['ball',fur,k*.09,.04,.12,.13,.13,.16],['paint','#f7ead6',k*.1,.005,.18,.13,.12,.16],['limb',fur,k*.085,.17,.06,k*.115,.335,.03,.058,.012],['paint',sock,k*.12,.34,.02,.09,.13,.09]]),['limb',fur,0,.06,.19,0,.015,.38,.075,.03],['paint','#f7ead6',0,-.03,.3,.13,.09,.26],['!ball',DARK,0,.03,.415,.052,.046,.05],...eye(.082,.115,.2,.044)],
 leg:[['limb',fur,0,.02,0,0,-.17,-.01,.07,.04],['limb',sock,0,-.17,-.01,0,-.375,.01,.04,.031],['limb',sock,0,-.395,.015,0,-.4,.06,.036,.034]]})
const antler=(hue,k)=>[spar(hue,[k*.06,.66,.22],[k*.2,.86,.12],.05,'!tube'),spar(hue,[k*.2,.85,.12],[k*.27,1.16,.2],.05),spar(hue,[k*.15,.79,.15],[k*.17,.93,.33],.036),spar(hue,[k*.21,.9,.14],[k*.38,1.05,.12],.036)]
const deer=(fur,pale,horn,spots,short)=>({size:1,pace:10.5,gait:'run',shy:11,neck:[0,1.08,.42],hips:[[.12,.88,.33],[-.12,.88,.33],[.12,.88,-.37],[-.12,.88,-.37]],fine:.058,
 body:[['limb',fur,0,1,.3,0,1.03,-.34,.215,.2],['ball',fur,0,.95,.27,.4,.54,.5],...both(k=>[['ball',fur,k*.1,.95,-.38,.24,.48,.42],['ball',fur,k*.11,.93,.31,.2,.46,.3]]),['limb',fur,0,1.02,.36,0,1.1,.43,.15,.105],['limb',fur,0,1.12,-.54,0,1.0,-.68,.055,.03],
  ['paint',pale,0,.72,-.02,.3,.2,1],['paint',pale,0,1,-.68,.24,.34,.2],...(spots?[-.4,-.22,-.04,.14].flatMap((z,i)=>both(k=>[['paint',spots,k*(.12+i%2*.05),1.17-i%2*.07,z,.075,.1,.08]])):[])],
 head:[['limb',fur,0,-.04,-.02,0,.46,.17,.155,.085],['ball',fur,0,.55,.24,.19,.2,.25],['limb',fur,0,.54,.3,0,.45,.5,.078,.05],...both(k=>[['ball',fur,k*.17,.66,.16,.09,.24,.055,-.2,k*.4,-k*1.05],['paint',pale,k*.18,.66,.19,.05,.18,.05,-.2,k*.4,-k*1.05]]),['paint',pale,0,.3,.22,.13,.3,.14,.4],['paint',pale,0,.4,.46,.11,.08,.2],
  ['!ball',DARK,0,.462,.55,.07,.052,.05],...eye(.083,.575,.315,.05),...(horn?both(k=>short?[spar(horn,[k*.05,.63,.22],[k*.08,1.02,.02],.05)]:antler(horn,k)):[])],
 leg:[['limb',fur,0,.04,0,0,-.36,-.015,.095,.05],['limb',fur,0,-.36,-.015,0,-.74,.01,.047,.034],['limb','#33242a',0,-.78,.015,0,-.835,.035,.04,.05]]})
const gazelle={...deer('#d99a4e','#f6e3bd','#3b2c2a','',true),size:.8,pace:12,shy:13}
gazelle.body.push(['paint','#5a3422',.2,.86,-.02,.12,.09,.62],['paint','#5a3422',-.2,.86,-.02,.12,.09,.62])
const lizard={size:1,pace:6.5,gait:'scurry',shy:6,neck:[0,.13,.24],hips:[[.11,.11,.16],[-.11,.11,.16],[.11,.11,-.16],[-.11,.11,-.16]],fine:.036,
 body:[['limb','#4a3a46',0,.13,.2,0,.13,-.18,.085,.09],['ball','#4a3a46',0,.12,0,.24,.15,.4],['limb','#4a3a46',0,.12,-.22,0,.07,-.55,.07,.035],['limb','#4a3a46',0,.07,-.55,.05,.05,-.84,.035,.012],['paint','#8a5a4a',0,.04,0,.2,.08,.7],...[-.24,-.13,-.02,.09,.19].map((z,i)=>['!gem','#ff8a1c',0,.21-abs(i-2)*.012,z,.05,.1,.085,.3])],
 head:[['limb','#5a4550',0,0,-.02,0,.02,.1,.08,.085],['ball','#5a4550',0,.015,.14,.16,.1,.18],['!ball','#ff8a1c',.07,.065,.12,.046,.046,.046],['!ball','#ff8a1c',-.07,.065,.12,.046,.046,.046],['!ball',DARK,.085,.068,.135,.024,.036,.024],['!ball',DARK,-.085,.068,.135,.024,.036,.024]],
 leg:[['limb','#5a4550',0,.01,0,0,-.08,.02,.04,.028],['limb','#5a4550',0,-.09,.02,0,-.095,.06,.026,.022]]}
const bird=(back,belly,beak,size=1,tail=back)=>({size,shy:7,
 body:[['ball',back,0,.17,-.01,.17,.17,.31,-.3],['ball',back,0,.285,.125,.125,.125,.135],['limb',back,0,.2,.07,0,.26,.11,.065,.05],['limb',tail,0,.15,-.14,0,.12,-.3,.045,.022],['paint',belly,0,.12,.08,.16,.2,.24],['!cone',beak,0,.28,.215,.04,.09,.036,1.57],...eye(.05,.3,.16,.028),...both(k=>[['!tube',beak,k*.035,.05,.01,.013,.1,.013],['!box',beak,k*.035,.006,.03,.045,.01,.06]])],
 // Shoulder, then long feathers that step back toward the tip.
 wing:[['!nut',back,.11,0,-.01,.24,.035,.15],['!nut',back,.2,-.004,-.05,.2,.022,.13,0,.3],['!nut',tail,.28,-.008,-.08,.2,.016,.075,0,.5],['!nut',tail,.23,-.01,-.12,.17,.016,.07,0,.75],['!nut',tail,.15,-.012,-.13,.15,.016,.07,0,1.05]]})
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
const frustum=new T.Frustum(),ball=new T.Sphere()
const open=(x,z)=>allowed(x,z)&&poolAt(x,z)>2.5
export class Critters{
 constructor(scene,play=()=>{},see=()=>{}){this.see=see;this.watch=[0,0];this.scene=scene;this.play=play;this.zone=-1;this.herd=[];this.flock=[];this.meshes={};this.moved=0}
 clear(){for(const o of Object.values(this.meshes)){this.scene.remove(o);(o.userData.full||o.geometry).dispose();o.userData.far?.dispose();o.dispose?.()}this.meshes={};this.herd=[];this.flock=[];this.zone=-1}
 mesh(name,rows,count,step=.029){
  const made=flesh(rows,{step,blend:min(.04,step*1.5)}),far=flesh(rows,{step:step*2,blend:min(.05,step*1.6),plain:true}),o=new T.InstancedMesh(made.geometry,made.material,count);o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);this.scene.add(o);this.meshes[name]=o;o.userData={full:made.geometry,far:far.geometry}
 }
 settle(zone,hero){
  this.clear();this.zone=zone;const {0:beast,1:count,3:fowl}=this.kind=wildlife[zone]
  this.mesh('body',beast.body,count,beast.fine);this.mesh('head',beast.head,count,beast.fine*.8);this.mesh('leg',beast.leg,count*4,beast.fine*.8)
  const pool=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-PI/2),shade,count+FLOCK);pool.frustumCulled=false;pool.count=0;this.scene.add(pool);this.meshes.pool=pool
  this.mesh('bird',fowl.body,FLOCK,.036);this.mesh('wing',fowl.wing,FLOCK);this.mesh('wing2',fowl.wing.map(({0:a,1:c,2:x,3:y,4:z,5:w,6:h,7:d,8:rx=0,9:ry=0,10:rz=0})=>[a,c,-x,y,z,w,h,d,rx,-ry,-rz]),FLOCK)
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
  a.x=at.x;a.z=at.z
  for(let i=0;i<8;i++){const w=random()*PI*2,x=at.x+sin(w)*r,z=at.z+cos(w)*r;if(open(x,z)){a.x=x;a.z=z;break}}
  a.grow=0;a.mood='graze';a.speed=0;a.next=0
 }
 land(hero){
  const [u,w]=centres[this.zone],at=this.spot(hero,hypot(hero.x-u,hero.z-w)<34?9:18,34,hypot(hero.x-u,hero.z-w)<34);this.perch=at;this.up=false
  if(at)for(const b of this.flock){this.place(b,at,.5+random()*2.6);b.y=0;b.fly=0;b.hop=0}
 }
 // view: x, z, zone, night, rain, fight, level (0 to 2)
 update(dt,t,view){
  if(view.zone!==this.zone)this.settle(view.zone,view)
  const {0:beast,1:count,3:fowl,4:song}=this.kind,shown=view.level?count:Math.ceil(count/2)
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
    for(const w of [0,.5,-.5,1.1,-1.1,2,-2]){const x=a.x+sin(a.yaw+w)*a.speed*dt,z=a.z+cos(a.yaw+w)*a.speed*dt;if(open(x,z)&&open(x+sin(a.yaw+w)*.4,z+cos(a.yaw+w)*.4)){a.x=x;a.z=z;if(w)a.yaw+=w*min(1,dt*9);ok=true;break}}
    if(!ok)a.yaw+=2.4
   }
   a.phase+=dt*(a.speed>.05?(beast.gait==='scurry'?9:4)+a.speed*(beast.gait==='hop'?.75:1.05):0)
   a.head+=((a.mood==='graze'&&!(a.speed>.3)?.95+.12*sin(t*3+a.k*2):a.mood==='flee'?.3:0)-a.head)*min(1,dt*5)
  }
  if(gone||!this.home){this.lost=(this.lost??0)+dt;if(this.lost>1.5){this.lost=0;this.graze(view)}}else this.lost=0
  // Someone who stands quietly nearby gets a good look.
  const calm=!view.quick&&!view.fight&&!view.busy,close=(list,far)=>list.some(a=>hypot(a.x-view.x,a.z-view.z)<far)
  this.look(0,dt,calm&&!!this.home&&close(herd.filter(a=>a.mood!=='flee'),beast.shy*1.3+3));this.look(1,dt,calm&&!!this.perch&&!this.up&&close(this.flock,fowl.shy+5))
  this.eye=view.camera;this.level=view.level;if(this.eye)frustum.setFromProjectionMatrix(m.multiplyMatrices(this.eye.projectionMatrix,this.eye.matrixWorldInverse))
  this.draw(beast,shown,t)
  this.birds(dt,t,view,fowl,song)
 }
 // Nothing behind the camera is drawn, and a distant herd uses its simpler bodies.
 seen(a,y){return !this.eye||frustum.intersectsSphere(ball.set(v.set(a.x,y+.7,a.z),2.2))}
 detail(near,names){for(const k of names){const o=this.meshes[k];o.geometry=near<(this.level?15:7)?o.userData.full:o.userData.far}}
 look(k,dt,ok){const was=this.watch[k];this.watch[k]=ok?was+dt:0;if(was<1.4&&this.watch[k]>=1.4)this.see(this.zone,k)}
 pose(x,y,z,yaw,pitch,size,roll=0){return m.compose(v.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,roll)),s.set(size,size,size))}
 draw(beast,shown,t){
  const {body,head,leg,pool}=this.meshes,wide=beast.shy>10?.42:.24;let k=0,near=99
  if(this.home)for(const a of this.herd.slice(0,shown)){
   if(!this.seen(a,height(a.x,a.z)))continue
   if(this.eye)near=min(near,hypot(a.x-this.eye.position.x,a.z-this.eye.position.z))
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
  this.detail(this.eye?near:0,['body','head','leg'])
  body.count=head.count=this.cast=k;leg.count=k*4;body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=leg.instanceMatrix.needsUpdate=true
 }
 birds(dt,t,view,fowl,song){
  const {bird,wing,wing2,pool}=this.meshes,roost=view.night>.7||view.rain>.3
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
  let k=0,near=99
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
   if(!this.seen(b,height(b.x,b.z)+b.y))continue
   if(this.eye)near=min(near,hypot(b.x-this.eye.position.x,b.z-this.eye.position.z))
   const size=fowl.size*b.grow,y=height(b.x,b.z)+b.y+(b.hop>0?sin(b.hop/.22*PI)*.09:0)
   this.pose(b.x,y,b.z,b.yaw,pitch,size);bird.setMatrixAt(k,m)
   if(b.y<2)pool.setMatrixAt(this.cast++,n.compose(v.set(b.x,height(b.x,b.z)+.04,b.z),q.setFromEuler(e.set(0,b.yaw,0)),s.set(.1*size,1,.17*size)))
   // Folded, a wing lies back along the flank like one half of a roof.
   for(const side of [1,-1]){
    n.compose(v.set(side*(spread<1?.055:.05),spread<1?.235:.2,spread<1?.07:.02),q.setFromEuler(spread<1?e.set(-.8,side*1.44,side*-.12):e.set(0,0,side*flap)),spread<1?s.set(.82,1,.62):s.set(1.35,1,1.15)).premultiply(m);(side>0?wing:wing2).setMatrixAt(k,n)
   }
   k++
  }
  this.detail(this.eye?near:0,['bird','wing','wing2'])
  pool.count=this.cast;pool.instanceMatrix.needsUpdate=true;bird.count=k;wing.count=wing2.count=k;bird.instanceMatrix.needsUpdate=wing.instanceMatrix.needsUpdate=wing2.instanceMatrix.needsUpdate=true
 }
}

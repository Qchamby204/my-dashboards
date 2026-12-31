// Small things that happen whether or not anyone looks: boats on the channel,
// fish that jump, and footprints that fill in behind the people who made them.
import * as T from './three.js'
import {build} from './props.js'
import {height} from './world.js'
import {feel} from './feel.js'
const {sin,cos,hypot,max,min,random,PI}=Math,WATER=.1
const hull=(paint,sail,mark)=>[
 ['box',paint,0,.3,0,1.3,.5,3],['cone',paint,0,.3,1.95,1.3,1,.5,1.571],['box','#6b4129',0,.57,-.05,1.12,.06,2.8],['box',paint,0,.62,-1.45,1.3,.34,.16],...[-1,1].map(s=>['box','#e8d3a4',s*.65,.56,0,.07,.09,3]),
 ['tube','#5a3626',0,2.1,.3,.11,3.3,.11],['tube','#5a3626',0,1.15,-.42,.07,1.7,.07,1.571],
 ...[0,1,2,3,4].map(k=>['box',k===mark?'#f6efdc':sail,.02,1.42+k*.44,-.42+k*.155,.05,.43,1.44-k*.3]),
 ['tube','#b98a52',.3,.78,-.95,.4,.44,.4],['box','#a67a45',-.3,.72,-.8,.42,.32,.42],['box','#ffb13a',0,.8,1.38,.15,.2,.15]]
// x, first z, last z, paint, sail, striped panel. The bridges stand at z = 90 and -90.
const lanes=[[-5.5,-76,76,'#2f5d8f','#d8452e',2],[5.6,-70,78,'#8a3f2c','#e9b23a',3],[4.6,103,166,'#3d6b58','#4fa5c4',1],[-4.8,-166,-103,'#5b4a7a','#e6e0f2',9]]
const SPLASH=10,PRINTS=110,soft={snow:['#4d6f96',.62],sand:['#6e4218',.5],ash:['#241a22',.55],wade:null}
export class Incidental{
 // surface(x,z) names the ground under a foot, as the footstep sounds do.
 constructor(scene,{play=()=>{},surface=()=>'grass'}={}){
  this.play=play;this.boats=lanes.map(([x,a,b,...look],k)=>{const m=build(hull(...look));m.position.set(x,WATER,a+(b-a)*(.2+k*.17));scene.add(m);return {m,x,a,b,dir:k%2?1:-1,yaw:k%2?0:PI,k}})
  const drop=new T.MeshBasicMaterial({color:0xd8f2ff,transparent:true,opacity:.6,depthWrite:false})
  this.rings=new T.InstancedMesh(new T.RingGeometry(.8,1,18).rotateX(-PI/2),drop,SPLASH);this.fish=build([['ball','#8fb4cf',0,0,0,.14,.2,.5],['ball','#e6eef2',0,-.05,.02,.11,.12,.4],['cone','#7393ad',0,0,-.32,.05,.24,.22,1.571]]);this.fish.visible=false;scene.add(this.fish)
  this.steps=new T.InstancedMesh(new T.CircleGeometry(1,9).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),PRINTS)
  for(const o of [this.rings,this.steps]){o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o)}
  this.steps.setColorAt(0,new T.Color());this.ripples=[];this.prints=[];this.jump=null;this.nextJump=4;this.t=0;this.on=true
  feel.on('step',e=>{
   if(!this.on||e.model.userData.rig?.beast||e.heavy||hypot(e.x-this.x,e.z-this.z)>26)return
   const name=surface(e.x,e.z);if(name==='wade'){this.ripple(e.x,e.z,.9,height(e.x,e.z)+.12);return}
   const kind=soft[name];if(!kind)return
   const yaw=e.model.rotation.y,side=e.foot?.13:-.13
   this.prints.push({x:e.x+cos(yaw)*side,z:e.z-sin(yaw)*side,yaw,born:this.t,life:kind[1]*36,colour:kind[0]});if(this.prints.length>PRINTS)this.prints.shift()
  })
  this.m=new T.Matrix4();this.q=new T.Quaternion();this.v=new T.Vector3();this.s=new T.Vector3();this.c=new T.Color();this.e=new T.Euler(0,0,0,'YXZ')
 }
 ripple(x,z,size,y=WATER+.04){this.ripples.push({x,z,y,size,born:this.t});if(this.ripples.length>SPLASH)this.ripples.shift()}
 update(dt,view){
  this.t+=dt;this.x=view.x;this.z=view.z;const {t,m,q,v,s,e}=this,wind=view.wind??.3
  for(const b of this.boats){
   const {m:o}=b,near=hypot(o.position.x-view.x,o.position.z-view.z)<130;o.visible=near
   // Come about at the end of a run, slowly.
   const want=b.dir>0?0:PI,turn=want-b.yaw;b.yaw+=max(-dt*.35,min(dt*.35,turn));const ahead=max(0,cos(b.yaw)*b.dir)
   o.position.z+=b.dir*(1+wind*1.4)*ahead*dt;if(o.position.z>b.b)b.dir=-1;else if(o.position.z<b.a)b.dir=1
   if(!near)continue
   o.position.x=b.x+sin(b.yaw)*1.6;o.position.y=WATER-.06+.06*sin(t*1.1+b.k);o.rotation.set(.025*sin(t*.9+b.k),b.yaw,.05*sin(t*.8+b.k*2)+.05*wind)
   if((b.wake=(b.wake??0)-dt)<0&&ahead>.6){b.wake=1.5;this.ripple(o.position.x,o.position.z-b.dir*1.7,1.5)}
  }
  // A fish leaps where the hero can see it.
  if(!this.jump&&(this.nextJump-=dt)<0){
   this.nextJump=5+random()*11
   if(Math.abs(view.x)<52){const z=view.z+(random()-.5)*34;if(Math.abs(Math.abs(z)-90)>7&&Math.abs(z)<168){const x=(random()-.5)*15;this.jump={x,z,age:0,yaw:random()*6};this.ripple(x,z,.8);this.play('splash',{x,z,gain:.5,pitch:1.3,reach:12})}}
  }
  const f=this.jump;this.fish.visible=!!f
  if(f){
   f.age+=dt;const u=f.age/.9;this.fish.position.set(f.x+sin(f.yaw)*u*1.6,WATER+1.15*4*u*(1-u)-.1,f.z+cos(f.yaw)*u*1.6);this.fish.rotation.set(-1.1+2.2*u,f.yaw,0,'YXZ')
   if(u>=1){this.ripple(this.fish.position.x,this.fish.position.z,1.1);this.play('splash',{x:f.x,z:f.z,gain:.7,pitch:1.15,reach:12});this.jump=null}
  }
  let n=0;this.ripples=this.ripples.filter(r=>t-r.born<1.7)
  for(const r of this.ripples){const k=(t-r.born)/1.7,size=r.size*(.25+k);m.compose(v.set(r.x,r.y,r.z),q.identity(),s.set(size,1,size));this.rings.setMatrixAt(n++,m)}
  this.rings.count=n;this.rings.instanceMatrix.needsUpdate=true
  n=0;this.prints=this.prints.filter(p=>t-p.born<p.life)
  for(const p of this.prints){
   const k=min(1,(p.life-(t-p.born))/5),y=height(p.x,p.z),a=height(p.x+sin(p.yaw)*.3,p.z+cos(p.yaw)*.3)-y
   m.compose(v.set(p.x,y+.035,p.z),q.setFromEuler(e.set(-Math.atan2(a,.3),p.yaw,0)),s.set(.1*k,1,.19*k));this.steps.setMatrixAt(n,m);this.steps.setColorAt(n++,this.c.set(p.colour))
  }
  this.steps.count=n;this.steps.instanceMatrix.needsUpdate=true;this.steps.instanceColor.needsUpdate=true
 }
}

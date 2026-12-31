// Lantern night: a town strings up lights, dances to its bard, and sends paper
// lanterns and fireworks over the roofs. Everything here is for show.
import * as T from './three.js'
import {build} from './props.js'
import {height,allowed} from './world.js'
const {sin,cos,abs,max,min,random,PI,floor}=Math,TAU=PI*2
const hues=['#ff5a4a','#ffd23f','#ff9adf','#7fd8ff','#ffa23a','#fff0c8'],SPARKS=54,SHELLS=5,PAPER=26
const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3(),c=new T.Color(),up=new T.Vector3(0,1,0)
export class Festival{
 constructor(scene,play=()=>{}){this.scene=scene;this.play=play;this.at=null;this.shells=[];this.paper=[]}
 // at is the bard's stage. towards is the middle of town.
 start(at,towards){
  this.stop();this.at=at;const poles=[]
  for(let k=0;k<7;k++){const a=k/7*TAU+.3;for(const r of [7,6.2,7.8,5.4]){const x=at.x+sin(a)*r,z=at.z+cos(a)*r;if(allowed(x,z)){poles.push([x-at.x,height(x,z)-height(at.x,at.z),z-at.z]);break}}}
  const rows=poles.flatMap(([x,y,z],k)=>[['tube','#5a3626',x,y+1.8,z,.12,3.6,.12],['ball','#c99340',x,y+3.65,z,.2,.2,.2]])
  poles.forEach(([x,y,z],k)=>{
   const [u,w,o]=poles[(k+1)%poles.length],n=7
   for(let j=0;j<n;j++){
    const f=(j+.5)/n,sag=1-(2*f-1)**2,X=x+(u-x)*f,Y=y+3.55+(w-y)*f-sag*.75,Z=z+(o-z)*f,turn=Math.atan2(u-x,o-z)
    rows.push(['box','#4a3a34',X,Y,Z,.025,.025,Math.hypot(u-x,o-z)/n*1.04,Math.atan((w-y)/8+(2*f-1)*-.42)*-1,turn,0],[j%2?'ball':'tube',hues[(k*3+j)%6],X,Y-.2,Z,.23,.27,.23])
   }
  })
  this.lights=build(rows);this.lights.position.set(at.x,height(at.x,at.z),at.z);this.scene.add(this.lights)
  this.sky=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff,fog:false}),SHELLS*SPARKS)
  this.boats=new T.InstancedMesh(new T.CylinderGeometry(.2,.14,.46,8),new T.MeshBasicMaterial({color:0xffb45a,fog:false}),PAPER)
  for(const o of [this.sky,this.boats]){o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);this.scene.add(o)}
  this.sky.setColorAt(0,c.set('#fff'));this.next=3;this.away={x:at.x-(towards.x-at.x)*.4,z:at.z-24}
 }
 stop(){
  if(!this.at)return
  for(const o of [this.lights,this.sky,this.boats]){this.scene.remove(o);o.traverse(n=>n.geometry?.dispose());o.dispose?.()}
  for(const o of [this.sky,this.boats])o.material.dispose()
  this.at=null;this.shells=[];this.paper=[]
 }
 release(x,z){if(this.paper.length>=PAPER)this.paper.shift();this.paper.push({x,y:height(x,z)+1.7,z,age:0,sway:random()*6,rise:.9+random()*.5})}
 shell(){
  const a=random()*TAU,x=this.away.x+(random()-.5)*34,z=this.away.z-random()*16,ground=height(this.at.x,this.at.z),two=floor(random()*6)
  this.shells.push({x,z,y:ground+17+random()*10,age:-1.1,hue:hues[two],alt:hues[(two+2)%6],ring:random()<.3,size:5+random()*3.4,seed:random()*9});if(this.shells.length>SHELLS)this.shells.shift()
  this.play('firework',{x,z,reach:44});return a
 }
 update(dt,time,wind=.2){
  if(!this.at)return
  if((this.next-=dt)<0){this.next=random()<.25?.35:2.4+random()*4;this.shell()}
  let n=0
  for(const b of this.shells){
   b.age+=dt
   if(b.age<0){ // Climbing.
    const y=b.y+b.age*15;m.compose(v.set(b.x,y,b.z),q.identity(),s.set(.07,.4,.07));this.sky.setMatrixAt(n,m);this.sky.setColorAt(n++,c.set('#ffd9a0'));continue
   }
   if(b.age>2.3)continue
   const reach=b.size*(1-Math.exp(-b.age*2.6)),fade=max(0,1-b.age/2.3)
   for(let k=0;k<SPARKS;k++){
    const h=1-2*(k+.5)/SPARKS,w=k*2.39996+b.seed,r=b.ring?1:Math.sqrt(1-h*h),y=b.ring?.25*sin(w):h,size=.15*fade*(k%3?1:1.5)*(fade<.4?.5+abs(sin(time*31+k*7)):1)
    m.compose(v.set(b.x+cos(w)*r*reach,b.y+y*reach-b.age*b.age*1.5,b.z+sin(w)*r*reach),q.identity(),s.set(size,size,size));this.sky.setMatrixAt(n,m);this.sky.setColorAt(n++,c.set(k%3?b.hue:b.alt))
   }
  }
  this.sky.count=n;this.sky.instanceMatrix.needsUpdate=true;this.sky.instanceColor.needsUpdate=true
  let k=0
  for(const p of this.paper){
   p.age+=dt;p.y+=p.rise*dt*min(1,p.age);p.x+=(wind*.7+.3*sin(p.age*.6+p.sway))*dt;p.z-=.35*dt
   const size=min(1,p.age*2)*max(0,min(1,(46-p.age)/6))*(1+.05*sin(time*9+p.sway));m.compose(v.set(p.x,p.y,p.z),q.setFromAxisAngle(up,p.sway),s.set(size,size,size));this.boats.setMatrixAt(k++,m)
  }
  this.paper=this.paper.filter(p=>p.age<46);this.boats.count=k;this.boats.instanceMatrix.needsUpdate=true
 }
}

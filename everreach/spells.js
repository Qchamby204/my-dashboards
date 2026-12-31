// One dynamic, depth-tested additive pass for the entire party. No per-spark
// scene nodes, textures or draw calls. The software path reads the same quads.
import * as T from './three.js'
import {illuminate} from './light.js'
const cap=768, PI=Math.PI, tau=PI*2, {sin,cos,min,max}=Math
const sat=x=>max(0,min(x,1)),smooth=x=>sat(x)**2*(3-2*sat(x))
const frac=x=>x-Math.floor(x),rand=i=>frac(sin(i*73.941+5.76)*496.47)
const hues=[0xff9f48,0xffd251,0xace855,0xd984ff,0xff741c,0xac59ff,0xffea99,0x42ffa7,0x50c7ff,0x71ebff,0xff583a,0xf9f3d1,0x81ffbd,0xb184ff]
const burst=[1,2,2,1,0,7,2,8,5,6,1,2,8,7]
const rgb=hues.map(n=>[n>>16,(n>>8)&255,n&255])
const v=new T.Vector3()
const vertexShader=`
attribute vec4 dye;
varying vec4 glow;
varying vec2 tex;
void main(){
 glow=dye;tex=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader=`
uniform sampler2D atlas;
uniform float ready;
varying vec4 glow;
varying vec2 tex;
void main(){
 float f=1.;
 if(tex.x>=0.){
   vec2 cell=fract(tex*3.);
   float border=1.-smoothstep(.41,.5,max(abs(cell.x-.5),abs(cell.y-.5)));
   float val=texture2D(atlas,tex).r;
   f=mix(pow(max(0.,1.-length(cell-.5)*2.),2.),max(val-.025,0.)*border,ready);
 }
 gl_FragColor=vec4(glow.rgb,glow.a*f);
}`
export class SpellBatch{
 constructor(){
  const g=new T.BufferGeometry(),ids=new Uint16Array(cap*6)
  for(let i=0;i<cap;i++){const j=i*4;ids.set([j,j+1,j+2,j,j+2,j+3],i*6)}
  g.setIndex(new T.BufferAttribute(ids,1))
  this.kinds=new Int8Array(cap);this.inks=new Int8Array(cap)
  const attribute=(key,size)=>{
   let a=new T.BufferAttribute(new Float32Array(size*4*cap),size)
   g.setAttribute(key,a.setUsage(T.DynamicDrawUsage));return a.array
  }
  this.p=attribute('position',3);this.uv=attribute('uv',2);this.dye=attribute('dye',4)
  const atlas=new T.Texture(),ready={value:0}
  this.tints=new Map()
  if(typeof Image!=='undefined'){
   const img=new Image();this.img=img;img.onload=()=>{atlas.image=img;atlas.needsUpdate=true;ready.value=1};img.src='sorcery.webp'
  }
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{atlas:{value:atlas},ready},
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  mat.forceSinglePass=true;mat.userData.shared=true
  this.mesh=new T.Mesh(g,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=40;this.mesh.visible=false
  this.mesh.name='Spell light';this.events=[];this.total=0
 }
 reset(){
  illuminate(0,0,0,0,0)
  this.mesh.removeFromParent();this.mesh.visible=false;this.events.length=0;this.total=0
 }
 // A quad is defined by a centre and two half-axes, in world space.
 quad(x,y,z,ax,ay,az,bx,by,bz,tile,id,strength,tip=1){
  if(strength<.018||this.total>=cap)return
  const n=this.total++,p=this.p,uv=this.uv,t=this.dye,co=rgb[id],origin=(tile%3)/3,base=1-Math.floor(tile/3)/3
  this.kinds[n]=tile;this.inks[n]=id
  let k=n*12,u=n*8,j=n*16
  for(let i=0;i<4;i++){
   const a=i===0||i===3?-1:1,b=i<2?-1:1,d=b*(a===1?tip:1)
   p[k++]=x+ax*a+bx*d;p[k++]=y+ay*a+by*d;p[k++]=z+az*a+bz*d
   uv[u++]=tile<0?-1:origin+(a===1?.332:.001);uv[u++]=base-(b===1?.001:.332)
   t[j++]=co[0]/255;t[j++]=co[1]/255;t[j++]=co[2]/255;t[j++]=strength
  }
 }
 sprite(x,y,z,r,tile,id,power,angle=0,squash=1){
  const a=this.axes,c=cos(angle)*r,s=sin(angle)*r
  this.quad(x,y,z,c*a[0]+s*a[4],c*a[1]+s*a[5],c*a[2]+s*a[6],
   (c*a[4]-s*a[0])*squash,(c*a[5]-s*a[1])*squash,(c*a[6]-s*a[2])*squash,tile,id,power)
 }
 floor(x,y,z,r,tile,id,power,angle){
  this.quad(x,y,z,r*cos(angle),0,r*sin(angle),-r*sin(angle),0,r*cos(angle),tile,id,power)
 }
 line(x,y,z,X,Y,Z,r,id,power,end=.2){
  const a=this.axes,dx=(X-x)*.5,dy=(Y-y)*.5,dz=(Z-z)*.5
  const u=dy*a[10]-dz*a[9],b=dz*a[8]-dx*a[10],c=dx*a[9]-dy*a[8],f=r/Math.sqrt(u*u+b*b+c*c+.00001)
  this.quad(x+dx,y+dy,z+dz,dx,dy,dz,f*u,f*b,f*c,-1,id,power,end)
 }
 event(e){if(this.events.length>=36)this.events.shift();this.events.push(e)}
 update(scene,cam,time,quality,castZones,shield){
  this.total=0;this.quality=quality
  this.light=0;this.eye=cam.position
  illuminate(0,0,0,0,0)
  cam.updateMatrixWorld()
  this.axes=cam.matrixWorld.elements
  if(this.mesh.parent!==scene)scene.add(this.mesh)
  for(const e of castZones){
   if(!e.zone)continue
   const pos=e.zone.position,remaining=sat((e.resolve-time)/(e.pattern===3?1.55:2.35))
   const r=e.zone.scale.x
   this.floor(pos.x,pos.y+.035,pos.z,r*1.08,3,10,.68+sin(time*14)*.25,-time*.48)
   this.floor(pos.x,pos.y+.08,pos.z,r*remaining*1.37,4,0,.92,.3*time)
   if(e.safe)this.floor(pos.x,pos.y+.10,pos.z,3.25,3,7,1.18,time*.5)
  }
  if(shield){
   const a=shield.position
   this.floor(a.x,a.y+.095,a.z,1.38,3,9,.69,time*.47)
   for(let i=0;i<5;i++){
    const q=time*3+i*tau/5
    this.sprite(a.x+.89*cos(q),a.y+.74+.37*sin(2*q+time),a.z+.89*sin(q),.18,2,9,.87,q)
   }
  }
  for(let i=this.events.length-1;i>=0;i--){
   const e=this.events[i]
   if(time>e.end){this.events.splice(i,1);continue}
   this.emit(e,time)
  }
  const g=this.mesh.geometry
  this.mesh.visible=this.total>0;g.setDrawRange(0,this.total*6)
  if(!this.total)return
  for(const attr of Object.values(g.attributes)){
   attr.clearUpdateRanges();attr.addUpdateRange(0,this.total*4*attr.itemSize);attr.needsUpdate=true
  }
 }
 shine(x,y,z,hue,power){
  if(!this.quality)return
  const d=(this.eye.x-x)**2+(this.eye.y-y)**2+(this.eye.z-z)**2
  const score=power/(d+55)
  if(score<=this.light||d>1100)return
  this.light=score
  illuminate(x,y,z,hues[hue],power)
 }
 emit(e,t){
  const {origin,target,start,land,hue,action,flight,variant,scale}=e,weak=e.weak
  const pre=sat((t-start)/max(.001,land-start)),after=t-land
  if(t<start)return
  const k=action===2?1.35:action===1?1.12:.86
  let x=target.x,y=target.y,z=target.z
  if(!e.support&&e.focus?.parent&&after<=0){
   const q=e.focus.position
   target.x=x=q.x;target.y=y=q.y+e.height;target.z=z=q.z
  }
  // Track the bow, casting palm or axe in world space until release.
  // Freeze the launch point for the rest of the projectile's flight.
  if(flight&&e.limbs&&!e.released){
   const palm=e.limbs[1],grip=e.limbs[0]?.weapon
   if(grip&&(hue===2||hue===8)){
    grip.updateWorldMatrix(true,false)
    origin.set(0,hue===2?.06:.67,.05).applyMatrix4(grip.matrixWorld)
   }else if(palm){
    const m=palm.elbow||palm.arm
    m.updateWorldMatrix(true,false)
    origin.set(0,palm.elbow?-.275:-.566,palm.elbow?.155:.18).applyMatrix4(m.matrixWorld)
   }
   if(t>=land-flight)e.released=true
  }
  const sx=origin.x,sy=origin.y,sz=origin.z,dx=x-sx,dz=z-sz
  const d=Math.max(.001,Math.sqrt(dx*dx+dz*dz)),nx=dx/d,nz=dz/d
  const sl=variant?-1:1
  const magic=hue===4||hue===5||hue===6||hue===7||hue===8||hue===9||hue===13
  const size=k*scale
  if(e.support){
   const p=sat((t-start)/(e.end-start)),a=e.focus?.position||origin,r=(.5+smooth(3*p))*scale
   const pulse=sin(PI*p)
   this.shine(a.x,a.y+1,a.z,hue,pulse*.56)
   this.floor(a.x,a.y+.13,a.z,r*1.36,3,hue,pulse*1.14,sl*p*1.41)
   this.sprite(a.x,a.y+1.05,a.z,1.11*scale,action===3?5:8,hue,.75*pulse,p*2.3)
   for(let i=0,n=9+this.quality*4;i<n;i++){
    const r=frac(p+rand(i+6)),angle=t+i*2.4,R=.78+.18*cos(i)
    this.sprite(a.x+R*cos(angle),a.y+.1+2.5*r,a.z+R*sin(angle),.18*scale,2,i%3?hue:11,pulse*sin(PI*r),-angle*.8)
   }
   return
  }
  // Gather light at the hand, then follow the parabolic path to contact.
  if(after<0&&flight){
   const q=sat((t-(land-flight))/flight),r=pre*size
   const X=sx+dx*q,Y=sy+(y-sy)*q+sin(PI*q)*min(1.04,.12*d),Z=sz+dz*q
   this.shine(X,Y,Z,hue,r*.74)
   if(hue===8){
    let px=sx,py=sy,pz=sz
    for(let i=1;i<=9;i++){
     const f=q*i/9,j=sin(f*PI),d=rand(i+Math.floor(t*27))-.5
     const tx=sx+f*dx+d*j*nz,ty=sy+(y-sy)*f+sin(PI*f)*.5+.95*j*(rand(i+t)-.5),tz=sz+f*dz-d*j*nx
     this.line(px,py,pz,tx,ty,tz,.08,hue,.52,.64)
     this.line(px,py,pz,tx,ty,tz,.028,11,.96,.81)
     px=tx;py=ty;pz=tz
    }
   }else if(hue===2){
    this.line(X,Y,Z,X-nx*1.05,Y-(y-sy)/d-PI*cos(PI*q)*min(.12,1.04/d),Z-nz*1.05,.038,11,1,.64)
    this.line(X,Y,Z,X-nx*1.29,Y-(y-sy)*1.22/d-.28*cos(PI*q),Z-nz*1.29,.12,2,.47,.04)
    if(action===2)for(const s of [-1,1]){
     const f=s*sin(q*PI)*.88
     this.line(X+nz*f,Y+.18,Z-nx*f,X+nz*f-nx,Y+.18-(y-sy)/d,Z-nx*f-nz,.04,hue,.92)
    }
   }else{
    for(let i=1;i<=5+this.quality*2;i++){
     const u=q-i*.032;if(u<=0)break
     this.sprite(sx+dx*u,sy+(y-sy)*u+sin(PI*u)*min(1.04,.12*d),sz+dz*u,r*.44*(1-i*.079),burst[hue],hue,.74-i*.066,t*7-i*.5)
    }
   }
   this.sprite(X,Y,Z,r*(hue===2?.34:.65),burst[hue],hue,1.28,t*4)
   this.sprite(X,Y,Z,r*.34,2,11,1.35,-t)
  }
  if(!flight&&after>-.18&&after<.21){
   const q=sat((after+.18)/.39),strength=sin(PI*q)
   const blade=sl*(e.enemy?-1:1),span=Math.min(d,2.48)
   if(e.weapon){
    e.weapon.updateWorldMatrix(true,false)
    const top=hue===3?.67:hue===1||hue===8?.69:hue===0?1.22:1.04
    v.set(0,top,.01).applyMatrix4(e.weapon.matrixWorld)
    this.sprite(v.x,v.y,v.z,.37*size,2,hue,strength*.8,t*2)
    if(e.last){this.line(e.last.x,e.last.y,e.last.z,v.x,v.y,v.z,.056*size,hue,.53*strength,.8);e.last.copy(v)}
    else e.last=v.clone()
   }
   for(let j=0;j<(hue===3||action===2?2:1);j++){
    let px,py,pz
    for(let i=0,n=10+this.quality*3;i<=n;i++){
     let u=i/n,b=blade*(j?-1:1)*(1.86*q-1.82*u-.21),side=sin(b)*span*.87
     const ahead=cos(b)*span*.94,X=sx+nx*ahead+nz*side,Y=sy+sin(b)*(j?.61:-.64)+.14*j,Z=sz+nz*ahead-nx*side
     if(i){
      this.line(px,py,pz,X,Y,Z,.128*size*(1-u),hue,.51*strength*(1-u),.84)
      this.line(px,py,pz,X,Y,Z,.031*size*(1-u),11,.97*strength*(1-u),.83)
     }
     px=X;py=Y;pz=Z
    }
   }
  }
  if(after<0)return
  const q=sat(after/(e.end-land)),inv=(1-q)**2,P=weak?.69:1
  const rad=(.62+.58*smooth(q*2))*size
  this.shine(x,y,z,hue,inv*P*size*1.68)
  this.sprite(x,y,z,rad,burst[hue],hue,1.24*inv*P,sl*q*1.21)
  this.sprite(x,y,z,rad*.75,2,11,1.6*inv*P,.35-sl*q*.57)
  if(hue===1||hue===6){
   this.sprite(x,y+.18,z,rad*1.2,2,hue,1.04*inv,.05,2.13)
   this.line(x,y+5,z,x,y-.69,z,.123,hue,.57*inv,1.48)
  }
  if(action===2||e.fall){
   const a=action===2?3.71:1.21
   this.floor(x,y-e.height+.13,z,a*(.18+.95*smooth(q*1.6)),4,hue,.94*(1-q),t*.2)
   if(magic&&!e.fall)this.floor(x,y-e.height+.14,z,a*.8,3,hue,.81*inv,-.7*q)
  }
  const n=(weak?4:action===2?15:8)*(1+this.quality*.36)
  for(let i=0;i<n;i++){
   const angle=2.4*i+start,vel=(.42+rand(i)*1.65)*size,up=rand(i+8)*2.78*size
   const X=x+cos(angle)*vel*q,Y=y+q*(up-2.25*q),Z=z+sin(angle)*vel*q
   if(Y<y-e.height)continue
   if(i%3===1)this.sprite(X,Y,Z,(.09+.21*rand(i))*size,hue===9?6:2,hue,1-q,q*5+angle)
   else this.line(X,Y,Z,X-.11*vel*cos(angle),Y-.09*(up-4.5*q),Z-.11*vel*sin(angle),.032*size,i%3?hue:11,.93*(1-q))
  }
 }
 // Only used when WebGL2 is unavailable. Project the same ribbons and decals.
 tint(which,id){
  if(!this.img?.naturalWidth)return null
  const key=which*16+id
  if(this.tints.has(key))return this.tints.get(key)
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),u=this.img.naturalWidth/3
  ctx.drawImage(this.img,which%3*u,Math.floor(which/3)*u,u,u,0,0,128,128)
  const lum=ctx.getImageData(0,0,128,128),a=lum.data,colour=rgb[id]
  for(let i=0;i<128*128;i++){
   const k=i*4,edge=min(i%128,127-i%128,i>>7,127-(i>>7)),opacity=max(0,a[k]-6)*min(1,edge*.14)
   a[k]=colour[0];a[k+1]=colour[1];a[k+2]=colour[2];a[k+3]=opacity
  }
  ctx.putImageData(lum,0,0);this.tints.set(key,c);return c
 }
 software(renderer){
  const {ctx,w:width,h:height,view,depth}=renderer
  if(!this.total||!ctx.drawImage)return
  const arr=this.coords??=new Float32Array(8)
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let n=0;n<this.total;n++){
   const kind=this.kinds[n],id=this.inks[n]
   let ok=true,dist=0
   for(let j=0;j<4;j++){
    v.fromArray(this.p,n*12+j*3)
    const a=view.elements;dist+=.25*(a[3]*v.x+a[7]*v.y+a[11]*v.z+a[15])
    v.applyMatrix4(view)
    if(v.z>=1||v.z<0){ok=false;break}
    arr[j*2]=width*.5*(v.x+1);arr[j*2+1]=height*.5*(1-v.y)
   }
   if(!ok)continue
   const X=(arr[0]+arr[4])*.5,Y=(arr[1]+arr[5])*.5
   if(X<0||X>=width||Y<0||Y>=height||depth[(Y|0)*width+(X|0)]>1/Math.max(.11,dist-1.17))continue
   const alpha=this.dye[n*16+3]
   ctx.globalAlpha=min(1,alpha)
   const pic=kind>=0&&this.tint(kind,id)
   if(pic){
    ctx.setTransform((arr[4]-arr[6])/128,(arr[5]-arr[7])/128,(arr[0]-arr[6])/128,(arr[1]-arr[7])/128,arr[6],arr[7])
    ctx.drawImage(pic,0,0)
   }else{
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#'+hues[id].toString(16).padStart(6,'0')
    ctx.beginPath();ctx.moveTo(arr[0],arr[1]);ctx.lineTo(arr[2],arr[3]);ctx.lineTo(arr[4],arr[5]);ctx.lineTo(arr[6],arr[7]);ctx.closePath();ctx.fill()
   }
  }
  ctx.restore()
 }
}

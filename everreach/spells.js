// One dynamic, depth-tested pass of painted shapes for the entire party. No per-spark
// scene nodes, textures or draw calls. The software path reads the same quads.
import * as T from './three.js'
import {illuminate} from './light.js'
const cap=768, PI=Math.PI, tau=PI*2, {sin,cos,min,max}=Math
const sat=x=>max(0,min(x,1)),smooth=x=>sat(x)**2*(3-2*sat(x))
const frac=x=>x-Math.floor(x),rand=i=>frac(sin(i*73.941+5.76)*496.47)
const hues=[0xff9f48,0xffd251,0xace855,0xd984ff,0xff741c,0xac59ff,0xffea99,0x42ffa7,0x50c7ff,0x71ebff,0xff583a,0xf9f3d1,0x81ffbd,0xb184ff,0x5a4a5c,0xc4a478,0x7fe04a]
// Tiles of sorcery.webp. From lick onwards the art points along the first axis of its quad.
const lick=9,puff=10,crystal=11,claws=12,rift=13,curtain=14,brush=15
const smoke=14,dust=15,fel=16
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
 // The art is a height map. Its strength also wears it away, so shapes break up like paint
 // drying instead of fading, and keep a dark saturated edge that holds against bright grass.
 float h=.7,root=1.;
 if(tex.x>=0.){
   vec2 cell=fract(tex*4.);
   float border=1.-smoothstep(.47,.5,max(abs(cell.x-.5),abs(cell.y-.5)));
   // Fire has no hard foot. It melts into whatever it burns on.
   if(abs(tex.x-.375)<.125&&abs(tex.y-.375)<.125)root=smoothstep(.03,.42,cell.x);
   h=mix(pow(max(0.,1.-length(cell-.5)*2.),2.),max(texture2D(atlas,tex).r-.03,0.)*border,ready);
 }
 float s=glow.a,worn=max(0.,1.-s);
 float v=clamp(h*(.72+.5*min(s,1.4))-worn*.62,0.,1.);
 float hi=max(glow.r,max(glow.g,glow.b)),lo=min(glow.r,min(glow.g,glow.b)),tone=smoothstep(.12,.42,hi-lo);
 float matte=step(hi,.86)*(1.-step(hi,.0));
 float a=smoothstep(.03,.15,v)*min(1.,s*3.5);
 vec3 c=glow.rgb,edge=mix(c*c*vec3(.60,.36,.52),c*vec3(1.,.80,.56),smoothstep(.25,.58,lo)*tone),light=mix(c,vec3(1.,.97,.88),.5);
 vec3 paint=mix(edge,c,smoothstep(.07,.36,v));
 paint=mix(paint,light,smoothstep(.52,.80,v));
 paint=mix(paint,vec3(1.,.99,.95),smoothstep(.84,1.,v));
 // Smoke and dust are pigment, not light.
 vec3 body=mix(c*.42,c*1.18,smoothstep(.1,.85,h));
 paint=mix(paint,body,matte);
 float cover=a*mix(tone*.92,.62,matte);
 vec3 halo=c*h*h*s*.34*(1.-matte);
 gl_FragColor=vec4(paint*a*mix(1.,.62,matte)+halo,cover)*root;
}`
// Six points reused while a weapon trail is drawn.
const strip=Array.from({length:6},()=>[0,0,0])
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
   const img=new Image();this.img=img;img.onload=()=>{atlas.image=img;atlas.needsUpdate=true;ready.value=1};img.src='sorcery.webp?v=07a21ce49972'
  }
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{atlas:{value:atlas},ready},
   transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,depthWrite:false,side:T.DoubleSide})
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
  const n=this.total++,p=this.p,uv=this.uv,t=this.dye,co=rgb[id],origin=(tile%4)/4,base=1-Math.floor(tile/4)/4
  this.kinds[n]=tile;this.inks[n]=id
  let k=n*12,u=n*8,j=n*16
  for(let i=0;i<4;i++){
   const a=i===0||i===3?-1:1,b=i<2?-1:1,d=b*(a===1?tip:1)
   p[k++]=x+ax*a+bx*d;p[k++]=y+ay*a+by*d;p[k++]=z+az*a+bz*d
   uv[u++]=tile<0?-1:origin+(a===1?.249:.001);uv[u++]=base-(b===1?.001:.249)
   t[j++]=co[0]/255;t[j++]=co[1]/255;t[j++]=co[2]/255;t[j++]=strength
  }
 }
 sprite(x,y,z,r,tile,id,power,angle=0,squash=1){
  const a=this.axes,c=cos(angle)*r,s=sin(angle)*r
  this.quad(x,y,z,c*a[0]+s*a[4],c*a[1]+s*a[5],c*a[2]+s*a[6],
   (c*a[4]-s*a[0])*squash,(c*a[5]-s*a[1])*squash,(c*a[6]-s*a[2])*squash,tile,id,power)
 }
 floor(x,y,z,r,tile,id,power,angle){
  // Lie along the slope, or a hillside would swallow half the mark.
  const c=r*cos(angle),d=r*sin(angle),h=this.land,w=min(r,2)
  let u=0,v=0;if(h&&power>.02){u=(h(x+w,z)-h(x-w,z))/(2*w);v=(h(x,z+w)-h(x,z-w))/(2*w);u=max(-.8,min(.8,u));v=max(-.8,min(.8,v))}
  this.quad(x,y,z,c,c*u+d*v,d,-d,c*v-d*u,c,tile,id,power)
 }
 line(x,y,z,X,Y,Z,r,id,power,end=.2,tile=-1){
  const a=this.axes,dx=(X-x)*.5,dy=(Y-y)*.5,dz=(Z-z)*.5
  const u=dy*a[10]-dz*a[9],b=dz*a[8]-dx*a[10],c=dx*a[9]-dy*a[8],f=r/Math.sqrt(u*u+b*b+c*c+.00001)
  this.quad(x+dx,y+dy,z+dz,dx,dy,dz,f*u,f*b,f*c,tile,id,power,end)
 }
 // Something that stands on the ground and faces the viewer.
 stand(x,y,z,w,h,tile,id,power,lean=0){
  const a=this.axes,c=a[0]*lean*h,e=a[2]*lean*h
  this.line(x,y,z,x+c,y+h,z+e,w,id,power,1,tile)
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
   // Keepers beyond Sunvale paint their own warnings.
   if(!e.zone||e.zone.name==='telegraph')continue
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
  if(e.rise){this.rise(e,after,t);return}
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
   }else if(grip&&e.cls>3&&e.cls<8&&(variant||e.combo===2)){
    // The off beat and the last of three are led by the staff, not the palm.
    grip.updateWorldMatrix(true,false)
    origin.set(0,1.04,.13).applyMatrix4(grip.matrixWorld)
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
   // A wash of the class's own element climbs the body. It stays low so the hero is never hidden.
   if(action===3)this.sprite(a.x,a.y+1.05,a.z,1.11*scale,5,hue,.6*pulse,p*2.3)
   else for(let i=0,n=7;i<n;i++){
    const w=i*tau/n+p*1.6*sl,tile=hue===9?crystal:hue===4||hue===5||hue===0?lick:hue===1||hue===6?curtain:brush
    this.stand(a.x+.95*scale*cos(w),a.y+.05,a.z+.95*scale*sin(w),.26*scale,(.7+.5*rand(i))*scale*pulse,tile,hue,1.15*pulse)
   }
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
    // A comet: a painted tail along the path, a head that tumbles, flecks shed behind.
    const u=max(0,q-.34),tx=sx+dx*u,ty=sy+(y-sy)*u+sin(PI*u)*min(1.04,.12*d),tz=sz+dz*u
    if(q>.04){
     this.line(X,Y,Z,tx,ty,tz,r*.62,hue,1.35,.5,hue===9||hue===8?brush:lick)
     this.line(X,Y,Z,X+(tx-X)*.62,Y+(ty-Y)*.62,Z+(tz-Z)*.62,r*.30,hue===5?fel:hue===4?1:11,1.2,.4,lick)
     if(hue===9)this.line(X-nx*.3,Y,Z-nz*.3,X+nx*.62,Y-(y-sy)/d*-.5,Z+nz*.62,r*.36,9,1.5,1,crystal)
    }
    for(let i=1;i<=3+this.quality*2;i++){
     const w=q-i*.05;if(w<=0)break
     this.sprite(sx+dx*w+.16*(rand(i+3)-.5),sy+(y-sy)*w+sin(PI*w)*min(1.04,.12*d)+.2*(rand(i)-.5),sz+dz*w,r*.17*(1.3-i*.12),hue===4?puff:2,hue===4?smoke:hue,.95-i*.1,t*7-i)
    }
   }
   this.sprite(X,Y,Z,r*(hue===2?.34:.65),burst[hue],hue,1.28,t*4)
   this.sprite(X,Y,Z,r*.34,2,11,1.35,-t)
  }
  if(!flight&&after>-.24&&after<.24)this.trail(e,after,size,hue,action,sl,sx,sy,sz,nx,nz,d)
  if(after<0)return
  if(e.struck&&!flight)this.cut(e,after,x,y,z,nx,nz,sl,size,hue)
  this.impact(e,after,x,y,z,nx,nz,sl,size,hue)
 }
 // Every school of magic breaks in its own way. Shapes arrive at full strength within
 // a tenth of a second and then wear away, larger and slower for the heavier skills.
 // A pillar of painted light around a hero who has gained a level or a rare find.
 rise(e,after,t){
  const b=e.focus?.parent?e.focus.position:e.origin,q=sat(after/(e.end-e.land)),k=e.scale,hue=e.hue,g=b.y
  const grow=1-(1-sat(after/.45))**3,fade=1-sat((q-.5)/.5)
  this.floor(b.x,g+.12,b.z,(.4+1.5*grow)*k,3,hue,1.35*fade,after*.7)
  this.floor(b.x,g+.10,b.z,2.7*k*sat(after/.6),0,hue,1.2*(1-sat(after/.6)),-after)
  // Brushed ribbons wind up from the ground, wide at the head and thin at the tail.
  const steps=this.quality?22:12
  for(let arm=0;arm<3;arm++){
   const head=sat(after/((e.end-e.land)*.72))*1.35-arm*.09,turn=arm*tau/3+after*.8
   for(let i=0;i<steps;i++){
    const u=i/steps,w=(i+1)/steps,edge=(q,out,drop)=>{
     const y=max(0,head-.62*(1-q)),a=turn+y*6.4,R=(1.02-.34*sat(y/1.35))*k
     out[0]=b.x+cos(a)*R;out[1]=g+.04+max(0,y*2.5-drop)*k;out[2]=b.z+sin(a)*R
    }
    if(head-.62*(1-w)<=0)continue
    const wide=q=>.07+.52*sin(PI*min(1,q*.8+.1))
    edge(u,strip[0],wide(u));edge(u,strip[1],0);edge(w,strip[2],wide(w));edge(w,strip[3],0)
    this.ribbon(strip[0],strip[1],strip[3],strip[2],hue,(.35+1.35*u)*fade,(.35+1.35*w)*fade,u,w)
    edge(u,strip[0],.06);edge(w,strip[2],.06)
    this.ribbon(strip[0],strip[1],strip[3],strip[2],11,1.1*u*u*fade,1.1*w*w*fade)
   }
  }
  const n=this.quality?14:7
  for(let i=0;i<n;i++){
   const s=(after*(.55+.4*rand(i+20))+rand(i+40))%1,w=i*2.4+after*(1.6+rand(i)),r=(.55+.55*rand(i+9))*k
   this.sprite(b.x+cos(w)*r,g+.1+s*2.7*k,b.z+sin(w)*r,(.05+.07*rand(i+5))*(1-s*.5),i%3?2:5,i%4?hue:e.spark,1.3*fade*sin(PI*s),w)
  }
  this.shine(b.x,g+1,b.z,hue,.5*fade)
 }
 impact(e,after,x,y,z,nx,nz,sl,size,hue){
  const {action,start}=e,weak=e.weak,P=weak?.8:1,life=e.end-e.land,q=sat(after/life),g=y-e.height+.13
  const pop=1-(1-sat(after/.13))**3,fade=1-smooth(q),big=action===2?1.45:action===1?1.12:.8,s=size/(action===2?1.35:action===1?1.12:.86)*big
  const heavy=action===2||e.fall,n=weak?3:action===2?7:action===1?5:3,hot=max(0,1-after/.16)
  this.shine(x,y,z,hue,(1-q)**2*P*s*1.9)
  // A white flash for two frames sells the contact.
  if(hot>0)this.sprite(x,y,z,s*(.6+.5*pop),2,11,1.5*hot*P,.35*sl)
  const spray=(tile,id,count,r,reach,rise,drop,spin=3)=>{
   for(let i=0;i<count;i++){
    const a=2.4*i+start*9,k=.45+rand(i+start)*.75,o=reach*s*k*(1-(1-q)**2)
    const Y=y+(rise*k*q-drop*q*q)*s;if(Y<g-.05)continue
    this.sprite(x+cos(a)*o,Y,z+sin(a)*o,r*s*(.7+.6*rand(i+4)),tile,id,1.25*fade,a+q*spin*(i%2?1:-1))
   }
  }
  const sparks=(id,count,reach)=>{
   for(let i=0;i<count;i++){
    const a=2.4*i+start*5,k=.5+rand(i+7),v=reach*s*k,up=(.5+1.9*rand(i+3))*s,X=x+cos(a)*v*q,Y=y+up*q-2.1*q*q*s,Z=z+sin(a)*v*q
    if(Y>g)this.line(X,Y,Z,X-.24*v*cos(a),Y-.2*(up-4.2*q*s),Z-.24*v*sin(a),.045*s,i%3?id:11,1.3*(1-q),.1,brush)
   }
  }
  const ring=(tile,id,from,to,power=1)=>this.floor(x,g,z,s*(from+(to-from)*(1-(1-q)**3)),tile,id,power*fade,.4*q*sl)
  const crown=(tile,id,count,r,w,h,grow=1)=>{
   for(let i=0;i<count;i++){
    const a=i*tau/count+start*3,k=.7+.55*rand(i+start),o=r*s*(.55+.45*pop)*grow,l=h*s*k*pop*(1-.25*q)
    this.stand(x+cos(a)*o,g-.03-(tile===lick?.05*l:.03),z+sin(a)*o,w*s*k,l,tile,id,1.35*fade+.1*sin(after*30+i)*fade,.2*(cos(a)*this.axes[0]+sin(a)*this.axes[2]))
   }
  }
  switch(hue){
  case 4: // Fire stands up, licks and leaves smoke.
   if(q>.16)spray(puff,smoke,n,.36,.55,1.9,-.3,1)
   ring(rift,4,.7,1.05,heavy?1.2:.7)
   crown(lick,4,n+4,heavy?.95:.36,.62,heavy?1.25:1.1)
   crown(lick,4,n,heavy?.5:.15,.7,heavy?1.75:1.2);crown(lick,1,n,heavy?.6:.2,.42,heavy?1:.8)
   this.sprite(x,y,z,s*(.5+.55*pop),0,4,1.3*(1-q)**2,sl*q)
   sparks(1,weak?3:9,1.9);break
  case 9: // Ice grows out of the ground in one snap.
   ring(4,9,.5,heavy?2.2:1.2,.9)
   crown(crystal,9,n+2,heavy?.85:.36,.30,heavy?1.75:1.05)
   this.sprite(x,y+.1,z,s*(.5+.4*pop),6,9,1.4*(1-q),.5*q)
   spray(crystal,9,n,.17,1.5,1.3,2.2);break
  case 5: // Shadow falls inward and green fire climbs out of it.
   this.floor(x,g,z,s*(heavy?1.4:.95)*(1.15-.35*q),7,5,1.3*fade,-after*5)
   crown(lick,fel,n+2,heavy?.75:.28,.55,heavy?1.35:1.05)
   this.sprite(x,y,z,s*(.95-.3*q),7,5,1.35*fade,-after*7)
   spray(puff,5,3,.22,.5,1.5,0,1);break
  case 13:
   this.sprite(x,y,z,s*(1.05-.35*q),7,13,1.35*fade,after*7)
   ring(7,13,.7,1.2);spray(puff,13,n,.24,.7,1.2,0,1);break
  case 1:case 6: // Light falls from above.
   this.stand(x,g,z,(heavy?.85:.46)*s*(1-.55*q),4.6,curtain,hue,1.3*fade)
   ring(action||heavy?3:4,hue,.6,heavy?1.9:1.1,1.15)
   this.sprite(x,y+.1,z,s*(.6+.5*pop),2,hue,1.4*(1-q),.2*q)
   spray(2,hue,n,.17,.8,2.2,.2,2);sparks(hue,weak?2:5,1.4);break
  case 8: // Lightning grounds itself.
   ring(rift,8,.7,heavy?1.9:1.1,1.3)
   this.sprite(x,y,z,s*(.55+.45*pop),5,8,1.35*(1-q),Math.floor(after*24)*1.7)
   for(let i=0;i<n;i++){
    const a=i*2.4+start,r=s*(.7+.9*rand(i+2))*pop,beat=Math.floor(after*20)
    let px=x,py=y,pz=z
    for(let k=1;k<=4;k++){
     const u=k/4,b=(rand(i*5+k+beat)-.5)*.75*(1-u*.6),X=x+cos(a+b)*r*u,Z=z+sin(a+b)*r*u,Y=k===4?g+.03:y+.42*s*sin(u*PI)*rand(i+3)+(g-y)*u*u+(rand(k+i+beat)-.5)*.3
     this.line(px,py,pz,X,Y,Z,.085*s*(1.25-u*.7),8,1.15*fade,.8);this.line(px,py,pz,X,Y,Z,.028*s,11,1.1*fade,.8);px=X;py=Y;pz=Z
    }
   }
   break
  case 7:case 12: // The wild leaves claw marks and torn leaves.
   if(!e.support)this.sprite(x-nx*.4,y,z-nz*.4,s*(.5+.25*pop),claws,7,1.45*(1-q)**1.4,sl>0?-.5:.5)
   ring(4,7,.4,heavy?1.8:1,.8)
   spray(8,7,n+3,.24,1.25,1.5,1.3,5);break
  case 2: // Wind and leaves from the bow.
   this.sprite(x,y,z,s*(.45+.5*pop),4,2,1.1*fade,after*6)
   for(const d of [-.5,.5])this.sprite(x,y,z,s*.72*pop,1,2,1.2*(1-q),d+after*9)
   if(heavy)ring(4,2,.5,2.1)
   spray(8,2,n,.17,1.2,1,1.3,5);sparks(2,weak?2:6,1.7);break
  case 3: // Crossed cuts inside a burst of dark smoke.
   spray(puff,3,n+1,.30,.55,.9,0,1)
   this.sprite(x,y,z,s*(.7+.3*pop),1,3,1.5*(1-q)**1.5,.4);this.sprite(x,y,z,s*(.7+.3*pop),1,3,1.5*(1-q)**1.5,2.2)
   sparks(3,weak?2:6,1.6);break
  case 10: // Enemies: red, brief and easy to tell from the party.
   this.sprite(x,y,z,s*(.45+.4*pop),e.variant?claws:0,10,1.3*(1-q)**1.5,sl*.4)
   if(heavy)ring(rift,10,.8,1.7)
   sparks(10,3,1.2);break
  default: // Steel: dust, broken ground and a hard orange star.
   ring(heavy?rift:4,hue,heavy?.9:.4,heavy?1.75:.9,heavy?1.3:.65)
   for(let i=0,k=heavy?7:3;i<k;i++){const a=i*tau/k+start,o=s*(.4+1.15*(1-(1-q)**2)*(heavy?1:.6));this.sprite(x+cos(a)*o,g+.16+.35*q,z+sin(a)*o,s*(.2+.22*q),puff,dust,.9*(1-q),a)}
   this.sprite(x,y,z,s*(.62+.45*pop),2,hue,1.35*(1-q)**2,.5*sl)
   if(heavy)this.sprite(x,y,z,s*(.4+.3*pop),0,hue,1.1*(1-q)**3,sl*q)
   if(action||e.combo===2)this.sprite(x,y,z,s*(.7+.3*pop),1,hue,1.4*(1-q)**2,sl>0?.5:2.6)
   sparks(1,weak?3:9,1.9)
  }
 }
 // Any four corners, with strength fading from the first edge to the second.
 ribbon(a,b,c,d,id,from,to,u0=-1,u1=0){
  if(this.total>=cap||from<.018&&to<.018)return
  const n=this.total++,p=this.p,uv=this.uv,t=this.dye,co=rgb[id]
  this.kinds[n]=-1;this.inks[n]=id
  let k=n*12,j=n*16
  if(u0<0)uv.fill(-1,n*8,n*8+8)
  else for(let i=0;i<4;i++){uv[n*8+i*2]=.76+.23*(i<2?1-u0:1-u1);uv[n*8+i*2+1]=i===0||i===3?.012:.17}
  for(let i=0;i<4;i++){
   const v=i===0?a:i===1?b:i===2?c:d
   p[k++]=v[0];p[k++]=v[1];p[k++]=v[2]
   t[j++]=co[0]/255;t[j++]=co[1]/255;t[j++]=co[2]/255
   // The inner edge of the sweep is always the fainter one.
   t[j++]=(i<2?from:to)*(i===0||i===3?u0<0?.02:.5:1)
  }
 }
 // The path the edge actually took. Recent samples of the weapon in the hand
 // are joined by a curve, so a fast cut stays round at thirty frames a second.
 trail(e,after,size,hue,action,sl,sx,sy,sz,nx,nz,d){
  const strength=sin(PI*sat((after+.24)/.48))
  if(e.weapon?.parent){
   const kind=e.cls??hue,top=kind===3?.67:kind===1||kind===8?.8:kind===0?1.24:1.1,root=kind===3?.16:kind===0?.34:.36
   e.weapon.updateWorldMatrix(true,false)
   const path=e.path??=[]
   const tip=v.set(0,top,0).applyMatrix4(e.weapon.matrixWorld).toArray(),grip=v.set(0,root,0).applyMatrix4(e.weapon.matrixWorld).toArray()
   const prior=path[path.length-1]
   if(!prior||Math.hypot(tip[0]-prior.tip[0],tip[1]-prior.tip[1],tip[2]-prior.tip[2])>.02)path.push({tip,grip,at:after})
   while(path.length>14||path.length&&after-path[0].at>.22)path.shift()
   const span=path.length-1
   const along=(k,key,u,out)=>{
    const a=path[max(0,k-1)][key],b=path[k][key],c=path[min(span,k+1)][key],f=path[min(span,k+2)][key]
    for(let i=0;i<3;i++)out[i]=.5*(2*b[i]+(c[i]-a[i])*u+(2*a[i]-5*b[i]+4*c[i]-f[i])*u*u+(3*b[i]-a[i]-3*c[i]+f[i])*u**3)
    // Weapons turn about the shoulder. Hold that radius between two frames,
    // or a fast cut would run straight across the arc.
    const far=q=>Math.hypot(q[0]-sx,q[1]-sy,q[2]-sz),want=far(b)+(far(c)-far(b))*u,k1=min(1.6,want/(far(out)||1))
    out[0]=sx+(out[0]-sx)*k1;out[1]=sy+(out[1]-sy)*k1;out[2]=sz+(out[2]-sz)*k1
   }
   const rim=(a,b,out)=>{for(let i=0;i<3;i++)out[i]=b[i]+(a[i]-b[i])*.13}
   // Older parts of the sweep draw in toward the edge, which leaves a crescent.
   const taper=(g,t,q)=>{const w=.08+.77*q*q;for(let i=0;i<3;i++)g[i]=t[i]+(g[i]-t[i])*w}
   // Each step starts where the last one ended, so the pairs swap over.
   let [g0,t0,g1,t1,r0,r1]=strip
   if(span>0){along(0,'grip',0,g0);along(0,'tip',0,t0);taper(g0,t0,0);rim(g0,t0,r0)}
   for(let k=0;k<span;k++){
    const n=3+this.quality
    for(let i=0;i<n;i++){
     const w=(i+1)/n,p=((k+i/n)/span)**1.15,q=((k+w)/span)**1.15
     along(k,'grip',w,g1);along(k,'tip',w,t1);taper(g1,t1,(k+w)/span);rim(g1,t1,r1)
     this.ribbon(g0,t0,t1,g1,hue,1.25*strength*p,1.25*strength*q,p,q)
     // A hard white edge along the outer rim.
     this.ribbon(r0,t0,t1,r1,11,.85*strength*p,.85*strength*q)
     let s=g0;g0=g1;g1=s;s=t0;t0=t1;t1=s;s=r0;r0=r1;r1=s
    }
   }
   if(action||e.combo===2)this.sprite(tip[0],tip[1],tip[2],.34*size,2,hue,strength*.9,after*20)
   return
  }
  // Claws and fangs leave three short rakes in front of the creature.
  const reach=min(d,2.3)*.86,g=sat((after+.1)/.2)
  if(after<-.1)return
  for(let j=-1;j<=1;j++){
   let px,py,pz
   for(let i=0;i<=6;i++){
    const u=i/6,a=(u-.5)*1.5*sl,X=sx+nx*reach*cos(a*.6)+nz*(a*.62+j*.13),Y=sy+.1+j*.17-a*.42*sl,Z=sz+nz*reach*cos(a*.6)-nx*(a*.62+j*.13)
    if(i&&u<=g+.17){
     const fade=strength*sin(PI*u)*(1-sat((g-u)*.8))
     this.line(px,py,pz,X,Y,Z,.05*size,hue,.6*fade,.9)
     this.line(px,py,pz,X,Y,Z,.018*size,11,fade,.9)
    }
    px=X;py=Y;pz=Z
   }
  }
 }
 // What the blow does to what it hits: a slash across the wound, then sparks
 // from plate, chips from stone or a burst of tufts from hide.
 cut(e,after,x,y,z,nx,nz,sl,size,hue){
  const big=(e.crit?1.5:1)*(e.combo===2||e.action?1.25:1)*size
  const q=sat(after/.17)
  if(q<1){
   const L=1.25*big*(.35+.65*(1-(1-q)**3)),w=.15*big*(1-q)**1.4,tilt=e.combo===2?.12:e.combo===1?1.25:.62
   const ax=nz*cos(tilt)*sl,ay=-sin(tilt),az=-nx*cos(tilt)*sl,X=x-nx*.32,Z=z-nz*.32
   // Two long spines, widest at the wound and gone at the tips.
   for(const s of [-1,1]){
    this.line(X,y,Z,X+ax*L*s,y+ay*L*s,Z+az*L*s,w*.5,11,1.25*(1-q),.02)
    this.line(X,y,Z,X+ax*L*1.15*s,y+ay*L*1.15*s,Z+az*L*1.15*s,w*1.25,hue,.55*(1-q),.02)
   }
   if(e.crit)this.sprite(X,y,Z,.95*big*(1-q*.4),1,hue,1.3*(1-q),.4*sl)
  }
  const matter=e.matter||'flesh',life=matter==='armour'?.24:.42,k=after/life
  if(k>=1)return
  const n=(matter==='armour'?9:6)+this.quality*2,ink=matter==='armour'?1:matter==='stone'?11:0
  for(let i=0;i<n;i++){
   const h=rand(i+e.start*7),a=(h-.5)*2.4,c=cos(a),s=sin(a),vx=(nx*c+nz*s)*(1.6+2.6*rand(i+3)),vz=(nz*c-nx*s)*(1.6+2.6*rand(i+3)),vy=.6+2.9*rand(i+11)
   const g=matter==='armour'?3:8.5,T=after,X=x+vx*T,Y=y+vy*T-g*.5*T*T,Z=z+vz*T,f=(1-k)*(matter==='armour'?1:.55),b=matter==='armour'?.05:.028
   this.line(X,Y,Z,X-vx*b,Y-(vy-g*T)*b,Z-vz*b,matter==='armour'?.02:.034,ink,f,.3)
  }
 }
 // Only used when WebGL2 is unavailable. Project the same ribbons and decals.
 tint(which,id){
  if(!this.img?.naturalWidth)return null
  const key=which*16+id
  if(this.tints.has(key))return this.tints.get(key)
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),u=this.img.naturalWidth/4
  ctx.drawImage(this.img,which%4*u,Math.floor(which/4)*u,u,u,0,0,128,128)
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

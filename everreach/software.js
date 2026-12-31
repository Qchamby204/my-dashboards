// Small software rasterizer for devices where WebGL is unavailable.
// The fallback uses the same camera, animated meshes, depth and AI simulation.
import * as T from './three.js'
import {artSamples} from './paint.js'
import {dayTint} from './light.js'
function sample(map,u,v){
 let x=(u*256|0)&511,y=(v*256|0)&511
 if(x>255)x=511-x;if(y>255)y=511-y
 return map[y*256+x]
}
export class SoftwareRenderer{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false})
  this.tmp=new Float32Array(65536)
  this.lightBuf=new Float32Array(8192);this.eye=new T.Matrix3();this.view=new T.Matrix4();this.model=new T.Matrix4();this.instance=new T.Matrix4();this.clip=new T.Matrix4()
  this.fr=new T.Frustum();this.col=new T.Color();this.norm=new T.Matrix3()
 }
 setPixelRatio(r){this.r=r}
 setSize(w,h){
  let f=Math.min(this.r,Math.sqrt(630000/(w*h)))
  this.w=this.canvas.width=Math.round(w*f);this.h=this.canvas.height=Math.round(h*f)
  this.column=null;this.saved=null;this.im=this.ctx.createImageData(this.w,this.h)
  this.pixels=new Uint32Array(this.im.data.buffer);this.depth=new Float32Array(this.w*this.h)
 }
 render(scene,cam){
  scene.updateMatrixWorld();cam.updateMatrixWorld();this.view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.fr.setFromProjectionMatrix(this.view);this.eye.setFromMatrix4(cam.matrixWorldInverse)
  const w=this.w,h=this.h,pix=this.pixels
  this.fog=scene.fog.color;this.density=scene.fog.density
  const data=artSamples(),isField=scene.userData.field,cacheable=isField!==undefined,sky=isField&&data.sky
  const band=data.weather&&scene.userData.skyBand||0,skyW=band?1024:1536
  const same=this.saved&&this.saved.band===band&&this.saved.scene===scene&&this.saved.rev===data.revision&&this.saved.view.equals(this.view)
  if(same){pix.set(this.saved.rgb);this.depth.set(this.saved.depth)}else{
  this.depth.fill(0)
  const top=isField?[0x2779cc,0x12334e,0x2a1955,0x56678d,0x461934][band]:0x211636
  const f=this.fog.getHex(),a=cam.matrixWorld.elements
  const column=this.column??=new Int32Array(w)
  if(sky){
   const bearing=.53+Math.atan2(-a[8],-a[10])/Math.PI
   for(let x=0;x<w;x++){
    let u=bearing+Math.atan((x*2/w-1)/cam.projectionMatrix.elements[0])/Math.PI
    u=Math.abs(u);if(u>1)u=2-u
    column[x]=Math.floor(u*(skyW-1))
   }
  }
  for(let y=0;y<h;y++){
   const dy=(1-y*2/h)/cam.projectionMatrix.elements[5]*a[5]-a[9]
   let l=Math.max(0,Math.min(1,dy*1.9+.08)),b=(f&255)*(1-l)+(top&255)*l,g=((f>>8)&255)*(1-l)+((top>>8)&255)*l,r=(f>>16)*(1-l)+(top>>16)*l
   if(isField&&dy<-.001){
    let dd=(.095-cam.position.y)/dy
    if(dd<250){
     const e=Math.exp(-dd*dd*.000075)
     r=r*(1-e)+27*e;g=g*(1-e)+(150+12*Math.sin(dd*1.4))*e;b=b*(1-e)+180*e
     this.depth.fill(1/dd,y*w,(y+1)*w)
    }
   }
   if(sky&&dy>=-.001){
    const elev=Math.max(0,1-(dy*1.34+.14)),art=band?data.weather:sky
    let row=(band?(band-1)*256+4+(elev*247|0):(elev*511|0))*skyW
    if(dy<=.5)for(let x=0;x<w;x++)pix[y*w+x]=art[row+column[x]]
    else{
     let mix=Math.min(1,(dy-.5)*6.8);mix=mix*mix*(3-2*mix)
     const k=1-mix,R=r*mix,G=g*mix,B=b*mix
     for(let x=0;x<w;x++){
      const v=art[row+column[x]]
      pix[y*w+x]=0xff000000|((B+(v>>16&255)*k)<<16)|((G+(v>>8&255)*k)<<8)|(R+(v&255)*k)
     }
    }
    continue
   }
   pix.fill(0xff000000|(b<<16)|(g<<8)|r,y*w,(y+1)*w)
  }
  if(cacheable){
   scene.traverseVisible(o=>{
    if(o.userData.staticPaint&&(!o.frustumCulled||this.fr.intersectsObject(o)))this.draw(o)
   })
   const old=this.saved
   this.saved={scene,band,rev:data.revision,view:this.view.clone(),rgb:old?.rgb||new Uint32Array(w*h),depth:old?.depth||new Float32Array(w*h)}
   this.saved.rgb.set(pix);this.saved.depth.set(this.depth)
  }
  }
  let alpha=[],lights=[]
  scene.traverseVisible(o=>{
   if(o.isSprite||o.isPoints||o.material?.uniforms?.flameColor){lights.push(o);return}
   if(cacheable&&o.userData.staticPaint||!o.isMesh||o.material.isShaderMaterial||o.material.opacity<=0)return
   if(o.frustumCulled&&!this.fr.intersectsObject(o))return
   if(o.material.transparent)alpha.push(o);else this.draw(o)
  })
  for(let a of alpha)this.draw(a)
  this.ctx.putImageData(this.im,0,0)
  // Without shaders, the hour and the weather tint the finished frame.
  if(isField&&dayTint.x+dayTint.y+dayTint.z<2.97&&this.ctx.fillRect){
   const c=this.ctx,tone=v=>Math.round(255*Math.min(1,Math.max(0,v))**.4545)
   c.save();c.globalCompositeOperation='multiply';c.fillStyle='rgb('+tone(dayTint.x)+','+tone(dayTint.y)+','+tone(dayTint.z)+')';c.fillRect(0,0,w,h);c.restore()
  }
  if(lights.length&&this.ctx.createRadialGradient)this.glow(lights)
 }
 // Billboards are composited after the geometry pass. Reject hidden sources
 // against the same inverse-depth buffer as the painted scenery.
 glow(lights){
  const ctx=this.ctx,w=this.w,h=this.h,d=this.depth
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(const o of lights){
   const m=o.material,fire=m.uniforms?.flameColor?.value,pts=o.isPoints?o.geometry.attributes.position.array:null
   const colour='#'+(fire||m.color).getHexString(),r=fire?(o.userData.glowRadius??3.5):pts?m.size:o.scale.x*.56
   const a=this.clip.multiplyMatrices(this.view,o.matrixWorld).elements
   for(let i=0,n=fire?o.count:pts?Math.min(o.geometry.drawRange.count,pts.length/3):1;i<n;i++){
    const k=fire?16*i+12:i*3,p=fire?o.instanceMatrix.array:pts
    const x=p?p[k]:0,y=p?p[k+1]:0,z=p?p[k+2]:0
    const depth=a[3]*x+a[7]*y+a[11]*z+a[15]
    if(depth<1||depth>70)continue
    const X=(1+(a[0]*x+a[4]*y+a[8]*z+a[12])/depth)*w*.5,Y=(1-(a[1]*x+a[5]*y+a[9]*z+a[13])/depth)*h*.5
    if(X<0||X>=w||Y<0||Y>=h||d[(Y|0)*w+(X|0)]>1/Math.max(.06,depth-(fire?1.25:.23)))continue
    const R=Math.min(pts?2.6:120,h*r/depth)
    if(pts){
     ctx.fillStyle=colour+'a0';ctx.fillRect(X,Y,R,R)
    }else{
     const glow=ctx.createRadialGradient(X,Y,0,X,Y,R)
     glow.addColorStop(0,colour+'de');glow.addColorStop(.31,colour+'58');glow.addColorStop(1,colour+'00')
     ctx.fillStyle=glow;ctx.fillRect(X-R,Y-R,R*2,R*2)
    }
   }
  }
  ctx.restore()
 }
 draw(o){
  if(o.isInstancedMesh){
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,this.instance);this.model.multiplyMatrices(o.matrixWorld,this.instance)
    if(o.instanceColor)o.getColorAt(i,this.col)
    this.mesh(o,this.model,o.instanceColor?this.col:o.material.color)
   }
  }else this.mesh(o,o.matrixWorld,o.material.color)
 }
 mesh(o,m,c){
  const g=o.geometry,p=g.attributes.position.array,mat=o.material,base=g.attributes.color?.array,idx=g.index?.array,norm=g.attributes.normal?.array
  const sc=g.attributes.color?.normalized?1/255:1,lit=!mat.isMeshBasicMaterial
  const a=this.clip.multiplyMatrices(this.view,m).elements,normal=lit?this.norm.getNormalMatrix(m).elements:null
  if(!g.drawRange.count)return
  if(this.tmp.length<p.length)this.tmp=new Float32Array(p.length)
  let v=base
  // Interpolate colour after the key, reflected sky and metallic edge glints.
  // The inspection turntable uses this pass even on a WebGL phone.
  const litActor=norm&&mat.isMeshPhongMaterial&&base&&sc===1&&a[15]<21
  if(litActor){
   const e=this.eye.elements
   if(this.lightBuf.length<p.length)this.lightBuf=new Float32Array(p.length)
   v=this.lightBuf
   for(let k=0;k<p.length;k+=3){
    let x=norm[k],y=norm[k+1],z=norm[k+2]
    let X=normal[0]*x+normal[3]*y+normal[6]*z,Y=normal[1]*x+normal[4]*y+normal[7]*z,Z=normal[2]*x+normal[5]*y+normal[8]*z
    let len=1/Math.sqrt(X*X+Y*Y+Z*Z+.000001)
    x=(e[0]*X+e[3]*Y+e[6]*Z)*len
    y=(e[1]*X+e[4]*Y+e[7]*Z)*len
    z=(e[2]*X+e[5]*Y+e[8]*Z)*len
    const diffuse=.44+Math.max(0,.81*y+.43*z-.42*x)*.92+.18*y
    const rim=Math.max(0,1-Math.abs(z))**3*(.76+.62*y)
    let glass=Math.max(0,-.396*x+.54*y+.742*z)
    glass*=glass;glass*=glass;glass*=glass;glass*=glass
    const glint=glass*(.08+.77*Math.max(base[k],base[k+2]))
    v[k]=base[k]*diffuse+rim*.11+glint
    v[k+1]=base[k+1]*diffuse+rim*.21+glint*.86
    v[k+2]=base[k+2]*(.14+diffuse*.85)+rim*.32+glint*.62
   }
  }
  let buf=this.tmp,w=this.w,h=this.h,zd=this.depth,pix=this.pixels
  for(let k=0;k<p.length;k+=3){
   const x=p[k],y=p[k+1],z=p[k+2],d=a[3]*x+a[7]*y+a[11]*z+a[15]
   buf[k+2]=d>.12?1/d:-1
   buf[k]=(1+(a[0]*x+a[4]*y+a[8]*z+a[12])/d)*w*.5
   buf[k+1]=(1-(a[1]*x+a[5]*y+a[9]*z+a[13])/d)*h*.5
  }
  const tag=o.userData.surface,terrain=tag==='terrain',type=g.attributes.surfaceType?.array,road=g.attributes.road?.array
  const maps=artSamples().maps,walkway=maps?.[1],shade=o.userData.shadow
  const length=Math.min(g.drawRange.count,idx?idx.length:p.length/3),density=mat.fog===false?0:this.density
  for(let k=0;k<length;k+=3){
   let u=idx?idx[k]*3:k*3,b=idx?idx[k+1]*3:u+3,f=idx?idx[k+2]*3:u+6
   const z0=buf[u+2],z1=buf[b+2],z2=buf[f+2]
   if(z0<0||z1<0||z2<0)continue
   let x=buf[u],y=buf[u+1],x1=buf[b],y1=buf[b+1],x2=buf[f],y2=buf[f+1]
   let l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),r=Math.min(w-1,Math.floor(Math.max(x,x1,x2)))
   if(l>r)continue
   let top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),btm=Math.min(h-1,Math.floor(Math.max(y,y1,y2)))
   if(top>btm)continue
   const area=(x1-x)*(y2-y)-(y1-y)*(x2-x)
   if(Math.abs(area)<.08||area>0&&mat.side===0)continue
   const d=3/(z0+z1+z2)
   if(tag==="scenery"&&d<3.2)continue
   let light=1
   if(lit&&norm&&!litActor){
    let nx=norm[u],ny=norm[u+1],nz=norm[u+2]
    let ox=nx*normal[0]+ny*normal[3]+nz*normal[6],oy=nx*normal[1]+ny*normal[4]+nz*normal[7],oz=nx*normal[2]+ny*normal[5]+nz*normal[8]
    light=.62+.77*Math.max(0,(-ox*.6+oy*.8+oz*.35)/(Math.sqrt(ox*ox+oy*oy+oz*oz)||1))
   }
   let fog=1-Math.exp(-d*d*density*density),factor=light*(1-fog)
   let red=(v?(v[u]+v[b]+v[f])*sc/3:c.r)*factor+this.fog.r*fog
   let green=(v?(v[u+1]+v[b+1]+v[f+1])*sc/3:c.g)*factor+this.fog.g*fog
   let blue=(v?(v[u+2]+v[b+2]+v[f+2])*sc/3:c.b)*factor+this.fog.b*fog
   let cr=Math.min(255,Math.sqrt(red)*260)|0,cg=Math.min(255,Math.sqrt(green)*260)|0,cb=Math.min(255,Math.sqrt(blue)*260)|0
   let color=0xff000000|cr|(cg<<8)|(cb<<16),op=mat.opacity
   const surface=type?type[u/3]:0
   const texture=terrain?(p[u]<-180&&p[u+2]<0?7:p[u]>0&&p[u]<180&&p[u+2]>0?8:0):surface===192?5:surface===128?6:surface===64?3:2
   const paint=tag&&maps&&d<68?(maps[texture]||maps[0]):null
   const fade=surface===255?.18:Math.min(1,(69-d)/44)
   const grad=v&&d<46&&Math.abs(area)>3
   let bx=(y2-y)/area,by=(x-x2)/area,cx=(y-y1)/area,cy=(x1-x)/area
   for(let yy=top;yy<=btm;yy++){
    let B=(l-x)*bx+(yy-y)*by,C=(l-x)*cx+(yy-y)*cy,j=yy*w+l
    for(let xx=l;xx<=r;xx++,j++,B+=bx,C+=cx){
     if(B<-.000001||C<-.000001||B+C>1.000001)continue
     let z=z0+(z1-z0)*B+(z2-z0)*C
     if(z<=zd[j])continue
     if(paint||shade||grad){
      const k1=B*z1/z,k2=C*z2/z,k0=1-k1-k2
      let bright=1
      if(paint||shade){
       const X=p[u]*k0+p[b]*k1+p[f]*k2,Y=p[u+1]*k0+p[b+1]*k1+p[f+1]*k2,Z=p[u+2]*k0+p[b+2]*k1+p[f+2]*k2
       if(shade){op=mat.opacity*Math.max(0,1-X*X-Y*Y)**1.65}
       else if(terrain){
        let edge=road?(road[u/3]*k0+road[b/3]*k1+road[f/3]*k2)/255:0
        const grass=texture===0?sample(paint,X*.246,-Z*.246):sample(paint,X*.146,-Z*.146)
        bright=grass
        if(walkway&&edge>.012)bright+=(sample(walkway,X*.205,-Z*.205)-grass)*edge
       }else bright=texture===6?sample(paint,(X+Z)*.24,-Y*.34):sample(paint,X*.247+Z*.122,-Y*.253-Z*.21)
       bright=1+(bright-1)*fade
      }
      if(grad){
       cr=Math.min(255,Math.sqrt((v[u]*k0+v[b]*k1+v[f]*k2)*factor*sc+this.fog.r*fog)*260*bright)|0
       cg=Math.min(255,Math.sqrt((v[u+1]*k0+v[b+1]*k1+v[f+1]*k2)*factor*sc+this.fog.g*fog)*260*bright)|0
       cb=Math.min(255,Math.sqrt((v[u+2]*k0+v[b+2]*k1+v[f+2]*k2)*factor*sc+this.fog.b*fog)*260*bright)|0
       color=0xff000000|cr|(cg<<8)|(cb<<16)
      }else if(paint)color=0xff000000|Math.min(255,cr*bright)|(Math.min(255,cg*bright)<<8)|(Math.min(255,cb*bright)<<16)
     }
     if(op<1){
      let old=pix[j],q=1-op
      pix[j]=0xff000000|(((old&255)*q+cr*op)|0)|((((old>>8)&255)*q+cg*op)<<8)|((((old>>16)&255)*q+cb*op)<<16)
     }else pix[j]=color
     if(mat.depthWrite)zd[j]=z
    }
   }
  }
 }
}

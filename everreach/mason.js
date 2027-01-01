// Interior mesh builder. Every surface of a room is baked into one coloured
// buffer with its lamplight already painted in, so a dungeon costs a handful
// of draws and no real-time lights on a phone.
import * as T from './three.js'
const {PI,sin,cos,max,min,hypot,sqrt,atan2}=Math,TAU=PI*2
const forms={}
function form(name,make){
  if(!forms[name]){
    const src=make(),g=src.index?src.toNonIndexed():src
    g.computeVertexNormals()
    forms[name]=[g.attributes.position.array,g.attributes.normal.array]
  }
  return forms[name]
}
const cube=form('cube',()=>new T.BoxGeometry()),rock=form('rock',()=>new T.IcosahedronGeometry(1,0)),
  gem=form('gem',()=>new T.OctahedronGeometry(1,0)),tube=form('tube',()=>new T.CylinderGeometry(1,1,1,9)),cone=form('cone',()=>new T.ConeGeometry(1,1,7))
export const shapes={cube,rock,gem,tube,cone}
// Surface ids select the painted texture: stone, wood, roof tile, moss, none.
export const STONE=0,WOOD=64,MOSS=192,PLAIN=255

export class Mason{
  // lamps: [x,y,z,colour,strength,reach]. floor: ambient light by position.
  constructor(lamps=[],ambient=()=>[.2,.22,.3]){
    this.lamps=lamps.map(([x,y,z,c,k,r])=>{const q=new T.Color(c);return {x,y,z,r:q.r*k,g:q.g*k,b:q.b*k,reach:r}})
    this.ambient=ambient;this.p=[];this.c=[];this.t=[];this.col=new T.Color();this.m=new T.Matrix4();this.e=new T.Euler()
  }
  shade(x,y,z,nx,ny,nz){
    let [r,g,b]=this.ambient(x,y,z)
    const sky=.8+.28*ny;r*=sky;g*=sky;b*=sky
    for(const l of this.lamps){
      const dx=l.x-x,dy=l.y-y,dz=l.z-z,d2=dx*dx+dy*dy+dz*dz,R=l.reach*l.reach
      if(d2>R)continue
      const f=(1-d2/R)**2*max(.16,.24+.9*(nx*dx+ny*dy+nz*dz)/(sqrt(d2)+.05))
      r+=l.r*f;g+=l.g*f;b+=l.b*f
    }
    return [r,g,b]
  }
  vert(x,y,z,n,c,glow,f=1){
    this.p.push(x,y,z)
    if(glow){this.c.push(c.r*glow,c.g*glow,c.b*glow);return}
    const l=this.shade(x,y,z,n[0],n[1],n[2]);this.c.push(c.r*l[0]*f,c.g*l[1]*f,c.b*l[2]*f)
  }
  part(mesh,x,y,z,sx,sy,sz,color,ry=0,rz=0,rx=0,kind=STONE,glow=0,bright=1){
    const [P,N]=mesh,c=this.col.set(color).multiplyScalar(bright),m=this.m.makeRotationFromEuler(this.e.set(rx,ry,rz,'YXZ')).elements,n=[0,0,0]
    for(let i=0;i<P.length;i+=3){
      const a=N[i]/sx,b=N[i+1]/sy,d=N[i+2]/sz
      let u=m[0]*a+m[4]*b+m[8]*d,v=m[1]*a+m[5]*b+m[9]*d,w=m[2]*a+m[6]*b+m[10]*d;const q=1/(hypot(u,v,w)||1)
      n[0]=u*q;n[1]=v*q;n[2]=w*q
      const X=P[i]*sx,Y=P[i+1]*sy,Z=P[i+2]*sz
      this.vert(x+m[0]*X+m[4]*Y+m[8]*Z,y+m[1]*X+m[5]*Y+m[9]*Z,z+m[2]*X+m[6]*Y+m[10]*Z,n,c,glow,.93+.12*P[i+1])
      this.t.push(kind)
    }
  }
  box(...a){this.part(cube,...a)}
  tri(a,b,c,color,kind=STONE,glow=0){
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],q=1/(hypot(...n)||1);n[0]*=q;n[1]*=q;n[2]*=q
    const k=this.col.set(color);for(const p of [a,b,c]){this.vert(...p,n,k,glow);this.t.push(kind)}
  }
  face(a,b,c,d,color,kind,glow){this.tri(a,b,c,color,kind,glow);this.tri(a,c,d,color,kind,glow)}
  line(a,b,w,color,kind=WOOD,glow=0){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz)
    this.part(cube,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len,w,color,atan2(dx,dz),0,atan2(hypot(dx,dz),dy),kind,glow)
  }
  // Tapered tube through a list of points. Used for roots, chains and pipes.
  limb(points,w,color,kind=WOOD,end=.25,sides=6,glow=0){
    let last;const n=points.length-1
    for(let i=0;i<=n;i++){
      const p=points[i],a=points[max(0,i-1)],b=points[min(n,i+1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
      const s=new T.Vector3().crossVectors(d,Math.abs(d.y)>.92?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),u=new T.Vector3().crossVectors(s,d)
      const r=w*(1-(1-end)*i/n),ring=[]
      for(let j=0;j<sides;j++){const t=j*TAU/sides+i*.3,x=cos(t)*r,y=sin(t)*r;ring.push([p[0]+s.x*x+u.x*y,p[1]+s.y*x+u.y*y,p[2]+s.z*x+u.z*y])}
      if(last)for(let j=0;j<sides;j++){const k=(j+1)%sides;this.face(last[j],last[k],ring[k],ring[j],color,kind,glow)}
      last=ring
    }
  }
  turn(x,y,z,rows,n=10){
    let last
    for(const {0:h,1:r,2:color,3:kind=STONE,4:glow=0} of rows){
      const ring=Array.from({length:n},(_,i)=>[x+sin(i*TAU/n)*r,y+h,z+cos(i*TAU/n)*r])
      if(last&&color!=null)for(let i=0;i<n;i++){const k=(i+1)%n;this.face(last[i],last[k],ring[k],ring[i],color,kind,glow)}
      last=ring
    }
  }
  mesh(material,origin){
    const g=new T.BufferGeometry(),p=new Float32Array(this.p)
    if(origin)for(let i=0;i<p.length;i+=3){p[i]-=origin[0];p[i+1]-=origin[1];p[i+2]-=origin[2]}
    const c=new Uint8Array(this.c.length)
    for(let i=0;i<c.length;i++)c[i]=min(255,max(0,this.c[i]*255))
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('color',new T.BufferAttribute(c,3,true))
    g.setAttribute('surfaceType',new T.BufferAttribute(new Uint8Array(this.t),1,true))
    g.computeBoundingSphere()
    const m=new T.Mesh(g,material);m.userData.surface='scenery'
    if(origin)m.position.set(...origin)
    this.p=[];this.c=[];this.t=[];return m
  }
}

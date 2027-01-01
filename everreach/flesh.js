// Smooth bodies from a few overlapping masses, the way a sculptor blocks in clay.
// Rows that blend: ['ball',hue,x,y,z,w,h,d,rx,ry,rz], ['limb',hue,x,y,z,X,Y,Z,r,R].
// ['paint',hue,x,y,z,w,h,d] only colours what it covers. A row whose shape starts
// with ! is a hard piece from props.js: an eye, a claw, a horn.
import * as T from './three.js'
import {build} from './props.js'
import {paintTile} from './water.js'
import {lightShader} from './light.js'
const {min,max,exp,log,sqrt,ceil,hypot,asin,atan2}=Math,clamp=v=>min(1,max(0,v))
const strokes={value:null}
export const hide=new T.MeshLambertMaterial({vertexColors:true});hide.userData.shared=true
hide.onBeforeCompile=shader=>{
 lightShader(shader,'step(.97,max(vColor.r,vColor.b))*.85');strokes.value??=paintTile();shader.uniforms.strokes=strokes
 shader.vertexShader='varying vec3 coat;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n coat=position;')
 // Brush marks run along the back and down the legs. Edges catch the sky.
 shader.fragmentShader='varying vec3 coat;uniform sampler2D strokes;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float hair=texture2D(strokes,vec2(coat.z*.42+coat.y*.12,(coat.y+abs(coat.x)*.8)*1.3)).g,lock=texture2D(strokes,vec2(coat.z*1.1+coat.x*.5,coat.y*2.9)).g;
  diffuseColor.rgb*=.62+.62*smoothstep(.28,.70,hair)*.7+.5*smoothstep(.3,.68,lock)*.62;`).replace('#include <opaque_fragment>',`
  float edge=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);outgoingLight+=(diffuseColor.rgb*.5+.05)*edge*edge*edge;
  #include <opaque_fragment>`)
}
// A tapering bar between two points, for horns and beaks.
export function spar(hue,a,b,w,shape='!cone'){
 const d=b.map((v,k)=>v-a[k]),l=hypot(...d);return [shape,hue,...a.map((v,k)=>(v+b[k])/2),w,l,w,atan2(d[2],d[1]),0,-asin(d[0]/l)]
}
const turn=new T.Euler(),place=new T.Matrix4(),tone=new T.Color()
export function flesh(rows,{step=.035,blend=.05,plain=false}={}){
 const soft=[],paint=[],hard=[],lo=[9,9,9],hi=[-9,-9,-9]
 for(const row of rows){
  let [shape,hue,x,y,z]=row;if(shape[0]==='!'){if(plain&&max(...row.slice(5,8))<.045)continue;if(plain&&/ball|tube|cone/.test(shape))shape=shape==='!ball'?'!nut':'!gem';hard.push([shape.slice(1),...row.slice(1)]);continue}
  const c=tone.set(hue).toArray()
  if(shape==='limb'){
   const {5:X,6:Y,7:Z,8:r,9:R}=row,A=[x,y,z],B=[X,Y,Z],d=B.map((v,k)=>v-A[k]),l=d[0]**2+d[1]**2+d[2]**2
   for(let k=0;k<3;k++){lo[k]=min(lo[k],A[k]-r,B[k]-R);hi[k]=max(hi[k],A[k]+r,B[k]+R)}
   soft.push({c,at:(u,v,w)=>{const t=clamp(((u-x)*d[0]+(v-y)*d[1]+(w-z)*d[2])/l);return hypot(u-x-d[0]*t,v-y-d[1]*t,w-z-d[2]*t)-r-(R-r)*t}})
  }else{
   const {5:w,6:h,7:d,8:rx=0,9:ry=0,10:rz=0}=row,m=place.makeRotationFromEuler(turn.set(rx,ry,rz)).elements.slice(),R=[w/2,h/2,d/2],small=min(...R)
   const at=(u,v,q)=>{u-=x;v-=y;q-=z;const a=(u*m[0]+v*m[1]+q*m[2])/R[0],b=(u*m[4]+v*m[5]+q*m[6])/R[1],e=(u*m[8]+v*m[9]+q*m[10])/R[2],n=hypot(a,b,e),g=hypot(a/R[0],b/R[1],e/R[2]);return n<.0001?-small:n*(n-1)/g}
   if(shape==='paint'){paint.push({c,at});continue}
   soft.push({c,at});[x,y,z].forEach((v,k)=>{const r=hypot(m[k]*R[0],m[k+4]*R[1],m[k+8]*R[2]);lo[k]=min(lo[k],v-r);hi[k]=max(hi[k],v+r)})
  }
 }
 if(!soft.length){lo.fill(0);hi.fill(0)}
 const field=(x,y,z)=>{let s=0;for(const p of soft)s+=exp(-p.at(x,y,z)/blend*2.2);return -log(s+1e-30)*blend/2.2}
 const pad=step*1.6+blend*.4,o=lo.map(v=>v-pad),N=hi.map((v,k)=>ceil((v+pad-o[k])/step)+1),grid=new Float32Array(N[0]*N[1]*N[2]),id=(i,j,k)=>i+N[0]*(j+N[1]*k)
 for(let k=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++)grid[id(i,j,k)]=field(o[0]+i*step,o[1]+j*step,o[2]+k*step)
 // One vertex in every cell the surface crosses, one quad on every crossed edge.
 const cell=new Int32Array(grid.length).fill(-1),at=[],up=[],hue=[],index=[]
 for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){
  let n=0,x=0,y=0,z=0
  for(let e=0;e<12;e++){
   const axis=e>>2,p=e&1,r=e>>1&1,a=axis===0?[0,p,r]:axis===1?[p,0,r]:[p,r,0],b=a.slice();b[axis]=1
   const A=grid[id(i+a[0],j+a[1],k+a[2])],B=grid[id(i+b[0],j+b[1],k+b[2])];if(A<0===B<0)continue
   const t=A/(A-B);x+=a[0]+(b[0]-a[0])*t;y+=a[1]+(b[1]-a[1])*t;z+=a[2]+(b[2]-a[2])*t;n++
  }
  if(!n)continue
  const X=o[0]+(i+x/n)*step,Y=o[1]+(j+y/n)*step,Z=o[2]+(k+z/n)*step,h=step*.4
  let nx=field(X+h,Y,Z)-field(X-h,Y,Z),ny=field(X,Y+h,Z)-field(X,Y-h,Z),nz=field(X,Y,Z+h)-field(X,Y,Z-h);const l=hypot(nx,ny,nz)||1
  let R=0,G=0,B=0,W=0;for(const p of soft){const w=exp(-max(-.02,p.at(X,Y,Z))/blend*5);R+=p.c[0]*w;G+=p.c[1]*w;B+=p.c[2]*w;W+=w}
  R/=W;G/=W;B/=W;for(const p of paint){const w=clamp(.5-p.at(X,Y,Z)/(step*1.7));R+=(p.c[0]-R)*w;G+=(p.c[1]-G)*w;B+=(p.c[2]-B)*w}
  // Darker beneath, a little lighter on top.
  const lit=.92+.2*ny/l;cell[id(i,j,k)]=at.length/3;at.push(X,Y,Z);up.push(nx/l,ny/l,nz/l);hue.push(R*lit,G*lit,B*lit)
 }
 for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){
  const A=grid[id(i,j,k)]<0
  for(let a=0;a<3;a++){
   if(A===grid[id(i+(a===0),j+(a===1),k+(a===2))]<0)continue
   const u=[0,0,0],v=[0,0,0];u[(a+1)%3]=1;v[(a+2)%3]=1
   const p=cell[id(i-u[0]-v[0],j-u[1]-v[1],k-u[2]-v[2])],q=cell[id(i-v[0],j-v[1],k-v[2])],r=cell[id(i,j,k)],s=cell[id(i-u[0],j-u[1],k-u[2])]
   if(A)index.push(p,q,r,p,r,s);else index.push(p,r,q,p,s,r)
  }
 }
 if(hard.length){const g=build(hard).children[0].geometry,n=at.length/3;at.push(...g.attributes.position.array);up.push(...g.attributes.normal.array);hue.push(...g.attributes.color.array);for(let i=0;i<g.attributes.position.count;i++)index.push(n+i);g.dispose()}
 const g=new T.BufferGeometry();g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setAttribute('color',new T.Float32BufferAttribute(hue,3));g.computeBoundingSphere()
 return new T.Mesh(g,hide)
}

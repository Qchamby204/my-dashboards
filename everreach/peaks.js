// Painted mountains: ridged, snow-capped and lit by the same sun as the ground.
// Each is a polar height field. All those of one stretch of map share a mesh.
import * as T from './three.js'
import {paintTile} from './water.js'
import {lightShader} from './light.js'
const {sin,cos,abs,min,max,floor,PI,hypot}=Math,TAU=PI*2
const fade=t=>t*t*(3-2*t)
// Smooth noise that wraps once round the mountain.
function around(rnd,n){const v=Array.from({length:n},rnd);return a=>{const x=((a/TAU)%1+1)%1*n,i=floor(x),t=fade(x-i);return v[i%n]*(1-t)+v[(i+1)%n]*t}}
export function peakShape(rnd,w,h){
 const spurs=5+floor(rnd()*3),turn=rnd()*TAU,skew=(rnd()-.5)*1.5,wide=around(rnd,7),rough=around(rnd,23),fine=around(rnd,41),lift=around(rnd,spurs),lean=[(rnd()-.5)*.34*w,(rnd()-.5)*.24*w],tooth=.86+rnd()*.26
 // The top is a broken crest, not a point: two or three summits with saddles between them.
 const long=(.52+.3*abs(skew))*w,teeth=2.1+turn%1.3,face=turn*.37,cf=cos(face),sf=sin(face)
 const crestAt=u=>{const k=abs(((u*.5+.5)*teeth+turn)%1*2-1);return 1-.3*(1-k)**1.3-.2*u*u-.13*(u+skew*.6)**2}
 return (r,a)=>{
  const bend=a+skew*r+(wide(a)-.5)*1.1,k=((bend+turn)/TAU*spurs%1+1)%1,crest=1-abs(k*2-1),own=lift(bend+turn)
  // Spurs run down from the summit. Gullies between them cut deepest halfway.
  const cut=4.6*r*(1-r),side=abs(((bend*2.7+turn)/TAU*spurs%1+1)%1*2-1)
  let y=(1-r)**tooth*(1-.42*cut*(1-crest**.8))+cut*(own-.5)*.24*crest
  y+=cut*((rough(a+r*2)-.5)*.15+(fine(a-r*3)-.5)*.09+(side-.5)*.07)
  const R=r*w*1.13*(.86+.3*wide(a+1)),s=1-r
  const u=sin(a),out=u*(R+long*s*s),deep=cos(a)*R*.8,top=1-(1-crestAt(u))*s**.7
  return [out*cf+deep*sf+lean[0]*s,y*h*top,deep*cf-out*sf+lean[1]*s]
 }
}
export function makePeaks(scene,list,sun,clear){
 const groups=new Map()
 const meshes=[]
 for(const m of list){const id=m.near?'near'+floor((m.x+360)/60)+'/'+floor((m.z+180)/60):'far'+floor((m.x+420)/140)+'/'+floor((m.z+260)/140);if(!groups.has(id))groups.set(id,[]);groups.get(id).push(m)}
 const mat=clear(new T.MeshBasicMaterial({vertexColors:true}),3.1),before=mat.onBeforeCompile,strokes={value:paintTile()}
 mat.customProgramCacheKey=()=>'peaks'
 mat.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);shader.uniforms.strokes=strokes
  lightShader(shader,'0.')
  // Far ranges turn blue before they fade, and keep some of their drawing.
  shader.fragmentShader=shader.fragmentShader.replace('gl_FragColor.rgb=mix(gl_FragColor.rgb,air,murk);','air*=mix(vec3(.60,.74,.94),vec3(.42,.48,.62),nightGlow);gl_FragColor.rgb=mix(gl_FragColor.rgb,air,min(murk,.72));')
  // Snow keeps back after dark, or it would outshine the sky.
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.-.42*nightGlow;\n#include <opaque_fragment>')
  shader.vertexShader='attribute vec2 how;attribute vec3 facing;varying vec2 vHow;varying vec3 vFace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHow=how;vFace=facing;')
  shader.fragmentShader='varying vec2 vHow;varying vec3 vFace;uniform sampler2D strokes;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec3 at=seePos,n=abs(normalize(vFace));float side=smoothstep(.35,.65,n.x/(n.x+n.z+.001));
   // Long strokes fall down the slope, short ones break them up.
   vec2 A=vec2(at.z,at.y),B=vec2(at.x,at.y);
   float wash=mix(texture2D(strokes,B*vec2(.017,.008)).g,texture2D(strokes,A*vec2(.017,.008)).g,side);
   vec3 run=mix(texture2D(strokes,B*vec2(.043,.015)+wash*.12).rgb,texture2D(strokes,A*vec2(.043,.015)+wash*.12).rgb,side);
   float dab=mix(texture2D(strokes,B*vec2(.15,.062)).g,texture2D(strokes,A*vec2(.15,.062)).g,side);
   float l=vHow.x+(run.g-.5)*.55+(dab-.5)*.34+(run.b-.45)*.16;
   float bright=smoothstep(.30,.42,l)*.5+smoothstep(.55,.68,l)*.5;
   vec3 rockTone=diffuseColor.rgb*vColor;
   vec3 stoneTone=mix(rockTone*vec3(.40,.46,.66),rockTone*vec3(1.22,1.12,.98),bright);
   stoneTone*=.86+.3*dab;stoneTone*=1.-.3*(1.-smoothstep(.02,.13,run.r));
   float white=smoothstep(-.03,.03,vHow.y+(run.g-.5)*.46+(dab-.5)*.26);
   vec3 snowTone=mix(vec3(.36,.50,.80),vec3(1.02,1.,.96),smoothstep(.24,.36,l)*.55+smoothstep(.45,.6,l)*.45);
   diffuseColor.rgb=mix(stoneTone,snowTone,white);
  `)
 }
 for(const [id,set] of groups){
  const at=[],colour=[],how=[],facing=[],index=[],light=[]
  for(const m of set){
   const N=m.near?24:16,M=m.near?8:4,shape=peakShape(m.rnd,m.w,m.h),base=at.length/3,rows=[]
   for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const r=(j/M)**1.15,p=shape(r,i/N*TAU+(j%2)*PI/N);at.push(m.x+p[0],m.y+p[1],m.z+p[2]);rows.push(p)}
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=(i+1)%N,a=base+j*N+i,b=base+j*N+k,c=base+j*N+N+i,d=base+j*N+N+k;if(j%2)index.push(a,c,d,a,d,b);else index.push(c,b,a,c,d,b)}
   if(!m.near)for(let j=0;j<M;j+=2)for(let i=0;i<N;i++){const k=(i+1)%N,a=base+j*N+i,b=base+j*N+k,c=a+2*N,d=b+2*N;light.push(a,c,d,a,d,b)}
   if(m.near)for(let j=0;j<M;j+=2)for(let i=0;i<N;i+=2){const k=(i+2)%N,a=base+j*N+i,b=base+j*N+k,c=a+2*N,d=b+2*N;light.push(a,c,d,a,d,b)}
   // Slopes from the neighbours, then light with some shade in the gullies.
   for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
    const q=(J,I)=>rows[min(M,max(0,J))*N+(I+N)%N],a=q(j,i-1),b=q(j,i+1),c=q(j-1,i),d=q(j+1,i),me=q(j,i)
    let nx,ny,nz
    {const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];nx=v[1]*u[2]-v[2]*u[1];ny=v[2]*u[0]-v[0]*u[2];nz=v[0]*u[1]-v[1]*u[0];const s=(ny<0?-1:1)/(hypot(nx,ny,nz)||1);nx*=s;ny*=s;nz*=s}
    const dip=((a[1]+b[1]+c[1]+d[1])/4-me[1])/m.h,t=me[1]/m.h,light=.5+.74*(nx*sun.x+ny*sun.y*.55+nz*sun.z)-max(-.12,min(.3,dip*2.4))
    facing.push(nx,ny,nz);how.push(light,m.snow?t-(m.snowline??.56)+ny*.22-.1:-1)
    const foot=min(1,max(0,(t-(m.near?.2:.05))/.2)),c0=m.foot,c1=m.tone;colour.push(c0.r+(c1.r-c0.r)*foot,c0.g+(c1.g-c0.g)*foot,c0.b+(c1.b-c0.b)*foot)
   }
  }
  const g=new T.BufferGeometry();g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.setAttribute('how',new T.Float32BufferAttribute(how,2));g.setAttribute('facing',new T.Float32BufferAttribute(facing,3));g.computeBoundingSphere()
  const mesh=new T.Mesh(g,mat);mesh.name='peaks';scene.add(mesh)
  mesh.userData.full=g.index;mesh.userData.light=new T.BufferAttribute(new Uint16Array(light),1);mesh.userData.near=id.startsWith('near');meshes.push(mesh)
 }
 // Only the slopes close by are drawn in full, and on the lowest setting the far ranges get fewer rows too.
 return (x,z,level)=>{const reach=[0,46,70][level];for(const m of meshes){const s=m.geometry.boundingSphere,want=hypot(s.center.x-x,s.center.z-z)-s.radius<reach||level&&!m.userData.near?m.userData.full:m.userData.light;if(m.geometry.index!==want)m.geometry.setIndex(want)}}
}

// The look of the eight dungeons: laid stone, vaulted ceilings, lamplight and air.
// cellar.js and delve.js own the plan, the collisions and everything that moves.
// They pass the same plan here, and this file builds what the player sees of it.
import * as T from './three.js'
import {clearView} from './world.js'
import {lightShader} from './light.js'
import {paintTile} from './water.js'
const {PI,sin,cos,abs,max,min,hypot,sqrt,floor,ceil,round,atan2,exp}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)}
// Surface kinds the shader paints: laid stone, timber, metal, light, crystal, growth.
export const ROCK=0,TIMBER=1,METAL=2,GLOW=3,CRYSTAL=4,LEAF=5

// --- Light ---------------------------------------------------------------------
// Lamplight is worked out once over the floor plan: its colour, where it comes from
// and how close the walls are. Every surface reads it, so rooms glow with no real lights.
const CELL=.5
export function lightField(box,open,lamps,ambient){
 const [x0,x1,z0,z1]=box,W=ceil((x1-x0)/CELL),H=ceil((z1-z0)/CELL),n=W*H,floored=new Uint8Array(n),rgb=new Float32Array(n*3),way=new Float32Array(n*3)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)floored[i+j*W]=+open(x0+(i+.5)*CELL,z0+(j+.5)*CELL)
 const see=(i,j,u,v)=>{const d=max(abs(u-i),abs(v-j));for(let s=2;s<d;s+=2){const f=s/d;if(!floored[round(i+(u-i)*f)+round(j+(v-j)*f)*W])return false}return true}
 const c=new T.Color()
 for(const {0:x,2:z,3:hue,4:k,5:reach} of lamps){
  c.set(hue);const u=clamp(floor((x-x0)/CELL),0,W-1),v=clamp(floor((z-z0)/CELL),0,H-1),R=ceil(reach/CELL)
  for(let j=max(0,v-R);j<min(H,v+R);j++)for(let i=max(0,u-R);i<min(W,u+R);i++){
   const q=i+j*W;if(!floored[q])continue
   const dx=(u-i)*CELL,dz=(v-j)*CELL,d2=dx*dx+dz*dz;if(d2>reach*reach||!see(i,j,u,v))continue
   const f=(1-d2/(reach*reach))**2*k,w=f*(c.r+c.g+c.b),d=sqrt(d2)+.6
   rgb[q*3]+=c.r*f;rgb[q*3+1]+=c.g*f;rgb[q*3+2]+=c.b*f;way[q*3]+=dx/d*w;way[q*3+1]+=dz/d*w;way[q*3+2]+=w
  }
 }
 // Soften, then carry the light a little way into the walls so their faces can read it.
 const spread=(a)=>{const o=a.slice();for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const q=i+j*W;for(let k=0;k<3;k++){let s=0,m=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const e=q+u+v*W;if(floored[q]?floored[e]:a[e*3+k]!==0){s+=a[e*3+k];m++}}if(m)o[q*3+k]=s/m}}return o}
 let L=rgb,D=way;for(let k=0;k<3;k++){L=spread(L);D=spread(D)}
 // Distance to the nearest wall darkens the foot of it.
 const near=new Float32Array(n).fill(0);for(let q=0;q<n;q++)near[q]=floored[q]?9:0
 for(let p=0;p<5;p++)for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const q=i+j*W;if(near[q])near[q]=min(near[q],near[q-1]+1,near[q+1]+1,near[q-W]+1,near[q+W]+1)}
 const a=new Uint8Array(n*4),b=new Uint8Array(n*4)
 for(let q=0;q<n;q++){
  for(let k=0;k<3;k++)a[q*4+k]=255*sqrt(min(1,L[q*3+k]/4))
  a[q*4+3]=255*min(1,near[q]/5);const w=D[q*3+2]||1
  b[q*4]=127.5+127.5*clamp(D[q*3]/w,-1,1);b[q*4+1]=127.5+127.5*clamp(D[q*3+1]/w,-1,1);b[q*4+3]=255
 }
 const make=d=>{const t=new T.DataTexture(d,W,H);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
 return {light:{value:make(a)},way:{value:make(b)},plot:{value:new T.Vector4(x0,z0,1/(W*CELL),1/(H*CELL))},dim:{value:new T.Color(...ambient)},now:{value:0},strokes:{value:paintTile()}}
}
// Reads the field at a point. bump is a height painted on the surface.
const reading=`uniform sampler2D field,wayTo,strokes;uniform vec4 plot;uniform vec3 dim;uniform float now;
 vec3 lampAt(vec3 p,vec3 n,vec3 b,float gloss,out float close){
  vec2 q=(p.xz+n.xz*.55-plot.xy)*plot.zw;vec4 f=texture2D(field,q);vec2 w=texture2D(wayTo,q).xy*2.-1.;
  vec3 L=f.rgb*f.rgb*4.,d=normalize(vec3(w.x,(3.1-p.y)*.2+.22,w.y)+.0001);close=f.a;
  float high=smoothstep(3.6,9.5,p.y),flick=1.+.045*sin(now*7.3+p.x*.7)+.035*sin(now*11.9+p.z*.9);
  float face=dot(b,d),lit=.30+.95*max(0.,face)+.22*max(0.,-face*.4);
  vec3 v=normalize(cameraPosition-p),h=normalize(v+d);
  float shine=pow(max(0.,dot(b,h)),mix(14.,46.,gloss))*gloss;
  float corner=mix(.52,1.,smoothstep(.0,.75,f.a))*mix(.72,1.,smoothstep(-.1,1.3,p.y));
  return (dim*(.74+.30*b.y)*mix(1.,.42,high)+L*(lit+shine*2.4)*flick*mix(1.,.34,high))*corner;
 }`
export function lit(field,m,key,paint){
 clearView(m,.7);const was=m.onBeforeCompile
 m.onBeforeCompile=s=>{
  was.call(m,s);lightShader(s,'0.')
  Object.assign(s.uniforms,{field:field.light,wayTo:field.way,plot:field.plot,dim:field.dim,now:field.now,strokes:field.strokes})
  s.vertexShader=`varying vec3 vAt,vFace;${paint.attr||''}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec4 q=vec4(position,1.);vec3 n=normal;
   #ifdef USE_INSTANCING
    q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
   #endif
   vAt=(modelMatrix*q).xyz;vFace=mat3(modelMatrix)*n;}${paint.vertex||''}`)
  s.fragmentShader=`varying vec3 vAt,vFace;${paint.vary||''}\n${reading}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 base=normalize(vFace);float close;${paint.body}`)
 }
 m.customProgramCacheKey=()=>'vault:'+key;m.userData.finished=true;return m
}
// Turns painted light and dark into relief.
const relief=`
 vec3 dpx=dFdx(vAt),dpy=dFdy(vAt),r1=cross(dpy,base),r2=cross(base,dpx);float det=dot(dpx,r1);
 vec3 grad=sign(det)*(dFdx(tall)*r1+dFdy(tall)*r2);float away=length(vAt-cameraPosition);
 vec3 bump=normalize(abs(det)*base-grad*deep*(1.-smoothstep(12.,34.,away)));`
export function stoneMaterial(field,{moss='#5d7a34',grown=0,gloss=.3}={}){
 const m=lit(field,new T.MeshBasicMaterial({vertexColors:true}),'stone',{
  attr:'attribute vec2 sort;varying vec2 vSort;',vertex:'vSort=sort;',vary:'varying vec2 vSort;uniform vec3 moss;uniform float grown,gloss;',
  body:`
   float kind=floor(vSort.x+.5);vec3 k=abs(base);
   vec2 q=k.y>max(k.x,k.z)?vAt.xz:k.x>k.z?vAt.zy:vAt.xy;q+=vec2(vAt.y*.13,vAt.x*.07);
   float tall=0.,deep=.0,shiny=gloss,own=0.;vec3 hue=diffuseColor.rgb;
   if(kind<.5){
    // Broad brush strokes, a finer grain, and a crack here and there.
    float a=texture2D(strokes,q*.19).g,b=texture2D(strokes,q*.71+a*.2).g,c=texture2D(strokes,q*2.3).g,e=texture2D(strokes,q*.17+b*.06).r;
    float crack=(1.-smoothstep(.0,.075,e))*smoothstep(.50,.60,a);
    hue*=.74+.40*smoothstep(.26,.74,a)+.27*(smoothstep(.26,.74,b)-.5)+.20*(c-.5);
    hue*=mix(vec3(.93,.97,1.08),vec3(1.06,1.01,.93),smoothstep(.30,.68,b));
    hue*=1.-.5*crack;tall=b*.055+c*.010+a*.05;deep=1.;
    if(grown>0.){float g=smoothstep(.50,.66,texture2D(strokes,q*.11+.37).g*.72+c*.22+.16*max(0.,base.y)+.10*(1.-smoothstep(0.,1.6,vAt.y))-.10+grown);
     hue=mix(hue,moss*(.45+1.0*b),g*.92);tall+=g*.05;shiny*=1.-g;}
    shiny*=smoothstep(.42,.62,b)*.8+.2;
   }else if(kind<1.5){
    vec2 w=k.y>.8?q.xy*vec2(.9,.16):q.xy*vec2(.95,.15);float a=texture2D(strokes,w).g,b=texture2D(strokes,w*3.1).g;
    hue*=.42+.95*smoothstep(.28,.70,a)*.8+.42*b;tall=a*.06+b*.03;deep=.9;shiny=.12;
   }else if(kind<2.5){
    float a=texture2D(strokes,q*.55).g,b=texture2D(strokes,q*2.7).g;
    hue*=.62+.7*smoothstep(.3,.68,a)+.3*(b-.5);tall=b*.014+a*.02;deep=1.;shiny=1.15;
   }else if(kind<3.5){own=1.;}
   else if(kind<4.5){
    float a=texture2D(strokes,q*.33).g,e=texture2D(strokes,q*.24+a*.1).r;float rim=1.-abs(dot(normalize(cameraPosition-vAt),base));
    hue=mix(hue*.42,hue*1.1,smoothstep(.3,.7,a))+hue*(1.-smoothstep(.0,.07,e))*.6+mix(hue,vec3(1.),.45)*rim*rim*.7;shiny=1.2;tall=a*.03;deep=.7;own=vSort.y*.5;
   }else{
    float a=texture2D(strokes,q*.42).g,b=texture2D(strokes,q*1.7).g;hue*=.32+.95*smoothstep(.3,.68,a)+.6*(b-.45);tall=b*.1+a*.05;deep=1.;shiny=.05;
   }
   ${relief}
   vec3 lamp=lampAt(vAt,base,bump,shiny,close);
   // Metal takes the colour of what it mirrors.
   if(kind>1.5&&kind<2.5){float m=smoothstep(-.4,.9,bump.y+.4*sin(dot(bump,vec3(3.,5.,2.))));lamp*=.7+.8*m;}
   diffuseColor.rgb=own>.99?hue*vSort.y:hue*mix(lamp,vec3(1.)*max(vSort.y,1.),own);`})
 const was=m.onBeforeCompile;m.onBeforeCompile=s=>{was.call(m,s);s.uniforms.moss={value:new T.Color(moss)};s.uniforms.grown={value:grown};s.uniforms.gloss={value:gloss}}
 return m
}
// The kits' painted barrels, tables and doors, lit by the same lamps.
export function lampKit(field,kit){
 const materials=new Map()
 for(const [name,o] of kit.materials){
  const m=lit(field,new T.MeshBasicMaterial({map:o.map||null,color:o.map?0xffffff:o.color,vertexColors:true,alphaTest:o.alphaTest||0,side:o.side}),'kit',{body:`
   float tall=dot(diffuseColor.rgb,vec3(.3,.55,.15))*.06,deep=.8;${relief}
   diffuseColor.rgb*=lampAt(vAt,base,bump,.16,close);`})
  m.name=name;materials.set(name,m)
 }
 return {parts:kit.parts,materials}
}

// --- Laying stone ----------------------------------------------------------------
// Everything still is poured into a few buffers, one for each district of the plan.
export class Quarry{
 constructor(seed=7,cell=19){this.piles=new Map();this.cell=cell;this.s=seed;this.col=new T.Color();this.m=new T.Matrix4();this.e=new T.Euler();this.v=new T.Vector3();this.n3=new T.Matrix3();this.near=null}
 rnd(){return (this.s=Math.imul(this.s,1664525)+1013904223>>>0)/4294967296}
 range(a,b){return a+(b-a)*this.rnd()}
 pile(x,z){const id=this.near??floor(x/this.cell)+'/'+floor(z/this.cell);let p=this.piles.get(id);if(!p)this.piles.set(id,p={p:[],n:[],c:[],k:[],i:[],r:[],f:[]});return p}
 // One dressed stone seen from the front: a flat face with worn, lighter edges and dark joints.
 // o centre of the face, U and V along it, N out of it.
 slab(o,U,V,N,w,h,tone,{bevel=.07,sink=.1,kind=ROCK,glow=1,rough=0,edge=1.22,joint=.34}={}){
  // Faces wind the right way whichever way round U and V were given.
  if((U[1]*V[2]-U[2]*V[1])*N[0]+(U[2]*V[0]-U[0]*V[2])*N[1]+(U[0]*V[1]-U[1]*V[0])*N[2]<0)U=[-U[0],-U[1],-U[2]]
  const g=this.pile(o[0],o[2]),b=min(bevel,w*.3,h*.3),c=this.col.set(tone),B=g.p.length/3
  const put=(u,v,d,n,f)=>{g.p.push(o[0]+U[0]*u+V[0]*v+N[0]*d,o[1]+U[1]*u+V[1]*v+N[1]*d,o[2]+U[2]*u+V[2]*v+N[2]*d);g.n.push(n[0],n[1],n[2]);g.c.push(c.r*f,c.g*f,c.b*f);g.k.push(kind,glow)}
  const tu=this.range(-1,1)*rough,tv=this.range(-1,1)*rough,at=(u,v)=>tu*u/w*2+tv*v/h*2,fn=[N[0]-U[0]*tu*2/w-V[0]*tv*2/h,N[1]-U[1]*tu*2/w-V[1]*tv*2/h,N[2]-U[2]*tu*2/w-V[2]*tv*2/h]
  const inner=[[-w/2+b,-h/2+b],[w/2-b,-h/2+b],[w/2-b,h/2-b],[-w/2+b,h/2-b]].map(([u,v])=>[u+this.range(-.4,.4)*b*(rough?1:0),v+this.range(-.4,.4)*b*(rough?1:0)]),outer=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]
  for(const [u,v] of inner)put(u,v,at(u,v),fn,1)
  g.i.push(B,B+1,B+2,B,B+2,B+3)
  for(let k=0;k<4;k++){
   const l=(k+1)%4,s=k===0?[0,-1]:k===1?[1,0]:k===2?[0,1]:[-1,0],n=[0,1,2].map(j=>(N[j]+U[j]*s[0]+V[j]*s[1])*.707),q=g.p.length/3
   put(...outer[k],-sink,n,joint);put(...outer[l],-sink,n,joint);put(...inner[l],at(...inner[l]),n,edge);put(...inner[k],at(...inner[k]),n,edge);g.i.push(q,q+1,q+2,q,q+2,q+3)
  }
  // The same stone without its bevel, for when it is far away.
  const q=g.p.length/3;const j=min(.006,w*.1,h*.1);for(const [u,v] of outer)put(u-Math.sign(u)*j,v-Math.sign(v)*j,at(u,v),fn,.94);g.f.push(q,q+1,q+2,q,q+2,q+3)
  return this
 }
 // A squared block with the faces that show. sides: f front, b back, u under, t top, l left, r right.
 block(o,U,V,N,w,h,d,tone,sides='fblr',opt){
  const at=(a,A,b=0,B=A)=>[0,1,2].map(k=>o[k]+A[k]*a+B[k]*b),neg=a=>a.map(v=>-v)
  if(sides.includes('f'))this.slab(at(d/2,N),U,V,N,w,h,tone,opt);if(sides.includes('b'))this.slab(at(-d/2,N),neg(U),V,neg(N),w,h,tone,opt)
  if(sides.includes('u'))this.slab(at(-h/2,V),U,N,neg(V),w,d,tone,opt);if(sides.includes('t'))this.slab(at(h/2,V),U,neg(N),V,w,d,tone,opt)
  if(sides.includes('l'))this.slab(at(-w/2,U),N,V,neg(U),d,h,tone,opt);if(sides.includes('r'))this.slab(at(w/2,U),neg(N),V,U,d,h,tone,opt)
  return this
 }
 box(x,y,z,w,h,d,tone,ry=0,opt){return this.block([x,y,z],[cos(ry),0,-sin(ry)],[0,1,0],[sin(ry),0,cos(ry)],w,h,d,tone,'fblrt',opt)}
 // Any other shape.
 add(geo,[x,y,z],tone,{kind=ROCK,glow=1,s=1,rx=0,ry=0,rz=0,shade,fine=false,list}={}){
  // A shape with a coarser twin wears the twin at a distance. Fine things are only there up close.
  if(geo.userData.far&&!list){const o={kind,glow,s,rx,ry,rz,shade};this.add(geo,[x,y,z],tone,{...o,list:'i'});return fine?this:this.add(geo.userData.far,[x,y,z],tone,{...o,list:'f'})}
  list??=fine?'i':'r'
  const P=geo.attributes.position,N=geo.attributes.normal,[a,b,d]=Array.isArray(s)?s:[s,s,s],c=this.col.set(tone)
  const m=this.m.makeRotationFromEuler(this.e.set(rx,ry,rz,'YXZ')).scale(this.v.set(a,b,d)).setPosition(x,y,z);this.n3.getNormalMatrix(m)
  // Filed where the shape itself lies, since roots and horns are given in room coordinates.
  this.v.fromBufferAttribute(P,0).applyMatrix4(m);const g=this.pile(this.v.x,this.v.z),B=g.p.length/3
  for(let i=0;i<P.count;i++){
   const f=shade?shade(P.getX(i),P.getY(i),P.getZ(i)):1
   this.v.fromBufferAttribute(P,i).applyMatrix4(m);g.p.push(this.v.x,this.v.y,this.v.z);this.v.fromBufferAttribute(N,i).applyMatrix3(this.n3).normalize();g.n.push(this.v.x,this.v.y,this.v.z);g.c.push(c.r*f,c.g*f,c.b*f);g.k.push(kind,glow)
  }
  if(geo.index)for(const i of geo.index.array)g[list].push(B+i);else for(let i=0;i<P.count;i++)g[list].push(B+i)
  return this
 }
 // A turned shape. rows: [height, radius, tone, kind, glow]. A row colours the band above it.
 turn(x,y,z,rows,{sides=14,lean=0}={}){
  const g=this.pile(x,z)
  for(let j=0;j<rows.length-1;j++){
   const {0:h0,1:r0,2:tone,3:kind=ROCK,4:glow=1}=rows[j],[h1,r1]=rows[j+1];if(tone==null)continue
   const l=hypot(h1-h0,r1-r0)||1,ny=(r0-r1)/l,nr=(h1-h0)/l,B=g.p.length/3,c=this.col.set(tone),foot=kind===GLOW?1:.78
   for(let i=0;i<=sides;i++){const a=i*TAU/sides,s=sin(a),k=cos(a);g.p.push(x+s*r0+lean*h0,y+h0,z+k*r0,x+s*r1+lean*h1,y+h1,z+k*r1);g.n.push(s*nr,ny,k*nr,s*nr,ny,k*nr);g.c.push(c.r*foot,c.g*foot,c.b*foot,c.r*1.08,c.g*1.08,c.b*1.08);g.k.push(kind,glow,kind,glow)
    if(i){const q=B+i*2;(sides%2?g.r:g.i).push(q-2,q,q-1,q,q+1,q-1);if(sides%2===0&&i%2===0)g.f.push(q-4,q,q-3,q,q+1,q-3)}}
  }
  return this
 }
 // A cut crystal: six faces and a tip off centre, dark at the root.
 gem(x,y,z,r,h,tone,{kind=CRYSTAL,glow=1,ry=0,rx=0,rz=0,sides=6,neck=.7,root=.3}={}){
  const p=[],n=[],f=[];const tri=(a,b,c)=>{const e=b.map((v,k)=>v-a[k]),d=c.map((v,k)=>v-a[k]),m=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]],l=hypot(...m)||1;for(const v of [a,b,c]){p.push(...v);n.push(m[0]/l,m[1]/l,m[2]/l)}}
  const w=Array.from({length:sides},()=>this.range(.78,1.18)),at=(i,t,k)=>{const a=i%sides*TAU/sides;return [sin(a)*r*k*w[i%sides],t*h,cos(a)*r*k*w[i%sides]]},tip=[r*this.range(-.3,.3),h,r*this.range(-.3,.3)]
  for(let i=0;i<sides;i++){const a=at(i,0,.72),b=at(i+1,0,.72),c=at(i+1,neck,1),d=at(i,neck,1);tri(a,b,c);tri(a,c,d);tri(d,c,tip)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  return this.add(g,[x,y,z],tone,{kind,glow,ry,rx,rz,shade:(a,v)=>root+(1.15-root)*v/h})
 }
 raise(scene,material,{name='vault',cast=false}={}){
  const out=[],laid=material.userData.laid??=[]
  for(const q of this.piles.values()){
   const g=new T.BufferGeometry(),n=q.p.length/3
   g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(q.n,v=>clamp(round(v*127),-127,127)),3,true))
   g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));g.setAttribute('sort',new T.Float32BufferAttribute(q.k,2));const I=q.i.concat(q.r,q.f);g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));g.setDrawRange(0,q.i.length+q.r.length);g.computeBoundingSphere()
   const m=new T.Mesh(g,material);m.name=name;m.userData.shadow=!cast;scene.add(m);out.push(m);if(q.i.length)laid.push({m,near:[0,q.i.length+q.r.length],far:[q.i.length,q.r.length+q.f.length]})
  }
  this.piles.clear();return out
 }
}

// Stones a long way off lose their bevels, sooner on a slower phone.
export function settle(material,camera,level=1){
 const reach=[.3,16,28][level]??16,c=camera.position
 for(const {m,near,far} of material.userData.laid||[]){
  const b=m.geometry.boundingBox??(m.geometry.computeBoundingBox(),m.geometry.boundingBox),e=m.matrixWorld.elements,still=m.parent?.isScene
  const x=still?c.x:0,z=still?c.z:0,d=still?hypot(max(b.min.x-x,0,x-b.max.x),max(b.min.z-z,0,z-b.max.z)):hypot(e[12]-c.x,e[14]-c.z)-m.geometry.boundingSphere.radius
  const [a,n]=d>reach?far:near;m.geometry.setDrawRange(a,n)
 }
}

// --- The shell ----------------------------------------------------------------------
// plan: {rects:[[x0,x1,z0,z1]], hall:{x,z,r}, stubs:[rects with no floor], gaps:[[angle,width]] in the hall wall}
// style: {stone:[tones], trim, course:[low,high], long:[low,high], spring, rise, floor:[tones], inlay, post, ...}
const inside=([a,b,c,d],x,z)=>x>a&&x<b&&z>c&&z<d
export function layShell(q,plan,style){
 const {rects,hall,stubs=[],gaps=[]}=plan,all=[...rects,...stubs],R=hall.r,Y=[0,1,0]
 const inHall=(x,z,pad=0)=>hypot(x-hall.x,z-hall.z)<R+pad
 const {stone,trim,course=[.55,.85],long=[.8,1.6],bevel=.075,rough=.03,sink=.12}=style,tone=()=>stone[floor(q.rnd()*stone.length)],opt={bevel,rough,sink}
 const rise=w=>min(style.tall??4.2,w*(style.rise??.3)),spring=w=>w<5?min(style.spring,3.6):style.spring
 // Height of the ceiling over a point: the tallest vault of the rooms that hold it.
 const vault=(r,x,z)=>{const [a,b,c,d]=r,wide=b-a<=d-c,w=wide?b-a:d-c,u=(wide?x-(a+b)/2:z-(c+d)/2)/(w/2);return spring(w)+rise(w)*sqrt(max(0,1-u*u))}
 const dome=(x,z)=>{const u=min(1,hypot(x-hall.x,z-hall.z)/R);return style.dome[0]+style.dome[1]*sqrt(1-u*u)}
 const over=(x,z,not)=>{let h=0;for(const r of all)if(r!==not&&inside(r,x,z))h=max(h,vault(r,x,z));if(not!==hall&&inHall(x,z))h=max(h,dome(x,z));return h}
 // The arch in an opening w wide, at u from its middle.
 const arch=(u,w)=>min(3.5,style.door??3.3)+w*.3*sqrt(max(0,1-(u/(w/2))**2))
 // A run of wall between two heights. from(u) and to(u) follow openings and vaults.
 function wall(ox,oz,ux,uz,len,from,to){
  const N=[uz,0,-ux],P=(u,h,d=0)=>[ox+ux*u+N[0]*d,h,oz+uz*u+N[2]*d],U=[ux,0,uz];let y=0,row=0,top=0
  for(let u=0;u<=len;u+=.5)top=max(top,to(u))
  while(y<top-.05){
   const plinth=row===0&&!style.bare,h=plinth?.62:q.range(...course);let u=row%2?-q.range(.2,.6):0
   while(u<len-.02){
    let w=q.range(...long)*(plinth?1.3:1);if(len-u-w<long[0]*.55)w=len-u;const a=max(0,u),b=min(len,u+w),m=(a+b)/2
    if(b-a>.08){
     const lo=max(y,min(from(a+.02),from(m),from(b-.02))),hi=min(y+h,max(to(a+.02),to(m),to(b-.02)))
     if(hi-lo>.07){const f=plinth?trim:tone();style.face?.(P,U,N,m,(lo+hi)/2,b-a,hi-lo,row,opt)||q.slab(P(m,(lo+hi)/2,plinth?.09:q.range(-.03,.05)),U,Y,N,b-a,hi-lo,f,opt)}
    }
    u+=w
   }
   y+=h;row++
  }
 }
 // Ring of dressed stones around an opening, seen from the side N faces.
 function hood(cx,cz,ux,uz,w){
  const N=[uz,0,-ux],base=min(3.5,style.door??3.3)
  for(const s of [-1,1])for(let j=0,y=0;y<base-.1;j++){const h=min(q.range(.62,.86),base-y),wide=j%2?.62:.46;q.block([cx+ux*s*(w/2+wide/2-.08)+N[0]*.1,y+h/2,cz+uz*s*(w/2+wide/2-.08)+N[2]*.1],[ux,0,uz],Y,N,wide,h,.44,j%2?trim:tone(),'flr',{...opt,bevel:.08});y+=h}
  const n=max(5,round(w*1.5)|1)
  for(let i=0;i<n;i++){const t=(i+.5)/n*PI-PI/2,k=i===n>>1,r=w/2+.2,h=w*.3+.2,c=[cx+ux*sin(t)*r+N[0]*(k?.2:.12),base+cos(t)*h,cz+uz*sin(t)*r+N[2]*(k?.2:.12)],a=atan2(sin(t)*h,cos(t)*r),A=[ux*cos(a),-sin(a),uz*cos(a)],B=[ux*sin(a),cos(a),uz*sin(a)];q.block(c,A,B,N,PI*(r+h)/2/n+.03,k?.86:.56,k?.6:.46,k?style.key??trim:i%2?trim:tone(),'fulr',{...opt,bevel:.08})}
 }
 const posts=[],openings=[]
 for(const r of all){
  const [a,b,c,d]=r,stub=stubs.includes(r)
  // Each side runs left to right as seen from inside the room.
  for(const [ox,oz,ux,uz,len] of [[a,c,1,0,b-a],[b,c,0,1,d-c],[b,d,-1,0,b-a],[a,d,0,-1,d-c]]){
   const N=[-uz,0,ux],n=round(len*2),state=[]
   for(let k=0;k<n;k++){const u=(k+.5)*len/n,x=ox+ux*u-N[0]*.3,z=oz+uz*u-N[2]*.3,X=ox+ux*u+N[0]*.3,Z=oz+uz*u+N[2]*.3;state.push(inHall(X,Z,-.1)||rects.some(p=>p!==r&&inside(p,X,Z)&&inside(p,x,z))?'gone':inHall(x,z,-.4)||all.some(p=>p!==r&&inside(p,x,z))?'open':'wall')}
   let s=0;for(let k=1;k<=n;k++)if(k===n||state[k]!==state[s]){
    const u0=s*len/n,L=(k-s)*len/n,X=ox+ux*u0,Z=oz+uz*u0,head=u=>max(0,over(X+ux*u+N[0]*.25,Z+uz*u+N[2]*.25,null)+.12)
    if(state[s]==='wall'){
     if(!stub||style.stubWalls)wall(X+ux*L,Z+uz*L,-ux,-uz,L,()=>0,u=>head(L-u))
     const m=max(1,round(L/(style.bay??4.6)));if(!stub)for(let j=0;j<=m;j++)if(L>2.4)posts.push([X+ux*L*j/m,Z+uz*L*j/m,N[0],N[2],j===0||j===m?1:0,spring(b-a<=d-c?b-a:d-c)])
    }else if(state[s]==='open'){
     wall(X+ux*L,Z+uz*L,-ux,-uz,L,u=>arch(u-L/2,L),u=>head(L-u))
     if(L<8&&!stub)hood(X+ux*L/2,Z+uz*L/2,-ux,-uz,L);openings.push([X+ux*L/2,Z+uz*L/2,N[0],N[2],L])
    }
    s=k
   }
  }
 }
 // The keeper's hall is round.
 const K=44,seg=2*R*Math.tan(PI/K)
 for(let k=0;k<K;k++){
  const a=(k+.5)*TAU/K,x=hall.x+sin(a)*R,z=hall.z+cos(a)*R,ux=cos(a),uz=-sin(a),u0=u=>[x+ux*(u-seg/2),z+uz*(u-seg/2)]
  if(gaps.some(([g,w])=>abs(((a-g+3*PI)%TAU)-PI)*R<w/2))continue
  const hole=u=>{const [X,Z]=u0(u),o=1.0;let h=0;for(const r of all){const f=[X+sin(a)*o,Z+cos(a)*o];if(inside(r,...f)){const [p,s,c,d]=r,along=abs(cos(a))>.7,w=along?s-p:d-c;h=max(h,arch(along?X-(p+s)/2:Z-(c+d)/2,w))}}return h}
  wall(...u0(0),ux,uz,seg,hole,()=>style.dome[0]+.1)
  if(k%(style.hallBay??4)===0&&!all.some(r=>inside([r[0]-1.2,r[1]+1.2,r[2]-1.2,r[3]+1.2],x+sin(a)*.8,z+cos(a)*.8)))posts.push([x-ux*seg/2,z-uz*seg/2,-sin(a-PI/K),-cos(a-PI/K),0,style.dome[0],a-PI/K])
 }
 for(const r of rects)if(!inHall((r[0]+r[1])/2,(r[2]+r[3])/2))for(const [mx,mz,ux,uz,w] of [[(r[0]+r[1])/2,r[3],1,0,r[1]-r[0]],[(r[0]+r[1])/2,r[2],-1,0,r[1]-r[0]],[r[1],(r[2]+r[3])/2,0,-1,r[3]-r[2]],[r[0],(r[2]+r[3])/2,0,1,r[3]-r[2]]])if(w<9&&abs(hypot(mx-hall.x,mz-hall.z)-R)<2.6){const a=atan2(mx-hall.x,mz-hall.z);if(inHall(mx,mz,1.2))hood(hall.x+(ux?mx-hall.x:sin(a)*R),hall.z+(uz?mz-hall.z:cos(a)*R),cos(a),-sin(a),w)}
 // Piers carry the ribs.
 for(const p of posts)style.pier?.(q,p)
 // --- Ceilings -----------------------------------------------------------------------
 for(const r of all){
  const [a,b,c,d]=r,wide=b-a<=d-c,w=wide?b-a:d-c,L=wide?d-c:b-a,S=spring(w),H=rise(w),n=max(7,round(w*.95)),P=(t,v)=>{const u=sin(t)*w/2,y=S+cos(t)*H;return wide?[(a+b)/2+u,y,c+v]:[a+v,y,(c+d)/2+u]}
  for(let i=0;i<n;i++){
   const t0=-PI/2+i*PI/n,t1=t0+PI/n,A=P(t0,0),B=P(t1,0),D=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=hypot(...D),U=D.map(v=>v/l),V=wide?[0,0,1]:[1,0,0]
   let N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];if(N[1]>0||abs(N[1])<.001&&(wide?N[0]*(A[0]-(a+b)/2):N[2]*(A[2]-(c+d)/2))>0)N=N.map(v=>-v)
   const F=N[0]*(U[1]*V[2]-U[2]*V[1])+N[1]*(U[2]*V[0]-U[0]*V[2])+N[2]*(U[0]*V[1]-U[1]*V[0])>0
   let v=i%2?-.7:0;while(v<L-.05){let g=q.range(1.2,2.3);if(L-v-g<.6)g=L-v;const e=max(0,v),f=min(L,v+g),m=P((t0+t1)/2,(e+f)/2)
    if(f-e>.1&&over(m[0],m[2],r)<m[1]+.05&&!style.sky?.(m[0],m[2],r))F?q.slab(m,U,V,N,l+.02,f-e,tone(),opt):q.slab(m,V,U,N,f-e,l+.02,tone(),opt);v+=g}
  }
  // Ribs across the room at every bay.
  if(style.rib&&!stubs.includes(r)){const m=max(1,round(L/(style.bay??4.6)));for(let j=0;j<=m;j++){const v=clamp(L*j/m,.35,L-.35);for(let i=0;i<n;i++){const t=-PI/2+(i+.5)*PI/n,o=P(t,v);o[1]-=.1;if(over(o[0],o[2],r)>o[1]+.3)continue;const A=P(t-PI/n/2,v),B=P(t+PI/n/2,v),D=B.map((x,k)=>x-A[k]),l=hypot(...D),U=D.map(x=>x/l),W=wide?[0,0,1]:[1,0,0],V=[W[1]*U[2]-W[2]*U[1],W[2]*U[0]-W[0]*U[2],W[0]*U[1]-W[1]*U[0]],up=V[1]>=0?V:V.map(x=>-x),X=up===V?U:U.map(x=>-x);q.block(o,X,up,W,l+.06,.5,style.ribWide??.62,i===n>>1?style.key??trim:trim,'ufb',{...opt,bevel:.09,kind:style.ribKind??ROCK})}}}
 }
 // The dome, open at the top where the light comes in.
 const rings=8,[D0,D1]=style.dome,eye=style.eye??2.6
 for(let j=0;j<rings;j++){
  const p0=j/rings*(PI/2-eye/R),p1=(j+1)/rings*(PI/2-eye/R),r0=cos(p0)*R,r1=cos(p1)*R,y0=D0+sin(p0)*D1,y1=D0+sin(p1)*D1,n=max(12,round(TAU*(r0+r1)/2/2.1))
  for(let i=0;i<n;i++){
   const a=(i+(j%2)*.5)*TAU/n,rm=(r0+r1)/2,x=hall.x+sin(a)*rm,z=hall.z+cos(a)*rm,y=(y0+y1)/2;if(style.sky?.(x,z,hall)||over(x,z,hall)>y+.6)continue
   const l=hypot(r0-r1,y1-y0),V=[-sin(a)*(r0-r1)/l,(y1-y0)/l,-cos(a)*(r0-r1)/l],U=[-cos(a),0,sin(a)],N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]]
   q.slab([x,y,z],U,V,N,TAU*rm/n+.02,l+.02,tone(),opt)
  }
 }
 if(style.rib)for(let k=0;k<(style.ribs??8);k++){const a=(k+.5)*TAU/(style.ribs??8);for(let j=0;j<10;j++){const p=(j+.5)/10*(PI/2-eye/R),r=cos(p)*(R-.1),o=[hall.x+sin(a)*r,D0+sin(p)*D1-.1,hall.z+cos(a)*r],dr=-sin(p)*R,dy=cos(p)*D1,l=hypot(dr,dy),X=[sin(a)*dr/l,dy/l,cos(a)*dr/l],W=[cos(a),0,-sin(a)];let V=[W[1]*X[2]-W[2]*X[1],W[2]*X[0]-W[0]*X[2],W[0]*X[1]-W[1]*X[0]],U=X;if(V[1]<0){V=V.map(v=>-v);U=X.map(v=>-v)}q.block(o,U,V,W,l*(PI/2-eye/R)/10+.08,.6,.7,trim,'ufb',{...opt,bevel:.1,kind:style.ribKind??ROCK})}}
 for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,y=D0+D1*.985;q.block([hall.x+sin(a)*(eye+.1),y,hall.z+cos(a)*(eye+.1)],[-cos(a),0,sin(a)],Y,[-sin(a),0,-cos(a)],TAU*eye/16+.1,.9,.6,style.key??trim,'fu',{...opt,bevel:.1})}
 return {vault,dome,over,inHall,posts,openings,wall,hood}
}
// Floors: flags of several sizes, and rings of stone in the round hall.
export function layFloor(q,plan,style,ground=()=>0){
 const {rects,hall}=plan,taken=new Set(),R=hall.r,{floor:tones,bevel=.05}=style,tone=()=>tones[floor(q.rnd()*tones.length)],Y=[0,1,0],id=(x,z)=>x+','+z
 const cells=[];for(const r of rects)for(let x=floor(r[0]);x<r[1];x++)for(let z=floor(r[2]);z<r[3];z++)if(hypot(x+.5-hall.x,z+.5-hall.z)>R-.2&&!taken.has(id(x,z))){taken.add(id(x,z));cells.push([x,z])}
 const free=new Set(taken),level=(x,z)=>abs(ground(x+.5,z+.5))<.001&&abs(ground(x-.5,z-.5))<.001&&abs(ground(x+1.5,z+1.5))<.001
 for(const [x,z] of cells){
  if(!free.has(id(x,z)))continue
  const k=q.rnd();let w=1,d=1
  if(k<.3&&level(x,z)&&free.has(id(x+1,z))&&free.has(id(x,z+1))&&free.has(id(x+1,z+1)))w=d=2;else if(k<.55&&level(x,z)&&free.has(id(x+1,z)))w=2;else if(k<.78&&level(x,z)&&free.has(id(x,z+1)))d=2
  for(let i=0;i<w;i++)for(let j=0;j<d;j++)free.delete(id(x+i,z+j))
  const h=ground(x+w/2,z+d/2),gx=(ground(x+1,z+.5)-ground(x,z+.5)),gz=(ground(x+.5,z+1)-ground(x+.5,z)),l=hypot(1,gx),m=hypot(1,gz),U=[1/l,gx/l,0],V=[0,-gz/m,-1/m],N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]]
  if(style.tile?.(q,x,z,w,d,h))continue
  q.slab([x+w/2,h+q.range(-.018,.012),z+d/2],U,V,N,w*l+.01,d*m+.01,tone(),{bevel,sink:.055,rough:.008,edge:1.16,joint:.36})
 }
 let r=1.7;const inlay=style.inlay??[6,13]
 if(!style.medal)q.turn(hall.x,-.03,hall.z,[[.03,1.7,tones[0]],[.031,0]],{sides:24})
 while(r<R+.2){
  const ring=inlay.some(v=>abs(v-r-.3)<.7),w=ring?.6:min(q.range(1.1,1.6),R+.5-r),n=max(8,round(TAU*(r+w/2)/(ring?1.2:q.range(1.3,1.9)))),off=q.rnd()
  for(let i=0;i<n;i++){const a=(i+off)*TAU/n,x=hall.x+sin(a)*(r+w/2),z=hall.z+cos(a)*(r+w/2);q.slab([x,q.range(-.018,.012),z],[cos(a),0,-sin(a)],[-sin(a),0,-cos(a)],Y,TAU*(r+w/2)/n+.02,w+.01,ring?style.ring??style.trim:tone(),{bevel,sink:.055,rough:.006,edge:1.16,joint:.36,kind:ring?style.ringKind??ROCK:ROCK})}
  r+=w
 }
}

// --- Air ----------------------------------------------------------------------------
const billboard=`varying vec2 spot;varying vec3 hue;varying float seed;void main(){spot=uv-.5;hue=instanceColor;vec4 at=instanceMatrix*vec4(0.,0.,0.,1.);seed=at.x*1.7+at.z*2.3;vec4 c=modelViewMatrix*at;float s=instanceMatrix[0][0];`
// Flames, their glow, falling dust and shafts of light. One draw each.
export function air(scene,{lights=[],flames=[],shafts=[],mist=null,dust=0xffe2b0,span=12}){
 const now={value:0},mat=new T.Matrix4(),c=new T.Color(),out=[]
 const sprites=(list,m,name)=>{const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,max(1,list.length));o.count=list.length;o.frustumCulled=false;o.name=name;list.forEach(({0:x,1:y,2:z,3:hue,4:s=1},i)=>{o.setMatrixAt(i,mat.makeScale(s,s,s).setPosition(x,y,z));o.setColorAt(i,c.set(hue))});scene.add(o);out.push(o);return o}
 const shader=(o)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{now,strokes:{value:paintTile()}},...o})
 sprites(lights,shader({vertexShader:billboard+'c.xy+=position.xy*4.6*s;c.z+=.35;gl_Position=projectionMatrix*c;}',fragmentShader:`uniform float now;varying vec2 spot;varying vec3 hue;varying float seed;void main(){float r=max(0.,1.-length(spot)*2.),f=1.+.10*sin(now*7.3+seed)+.06*sin(now*13.7+seed*2.);gl_FragColor=vec4(hue,(r*r*.34+pow(r,7.)*.30)*f);
  #include <colorspace_fragment>
 }`}),'halo')
 // Painted flame: a teardrop whose edge is pushed about by rising strokes.
 if(flames.length)sprites(flames,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{now,strokes:{value:paintTile()}},vertexShader:billboard+'c.xy+=vec2(position.x,position.y+.42)*s*vec2(1.,1.5);gl_Position=projectionMatrix*c;}',
  fragmentShader:`uniform float now;uniform sampler2D strokes;varying vec2 spot;varying vec3 hue;varying float seed;void main(){vec2 p=spot*vec2(2.,1.)+vec2(0.,.5);
   float t=floor(now*14.)/14.,a=texture2D(strokes,vec2(p.x*.22+seed,p.y*.34-t*.62)).g-.5,b=texture2D(strokes,vec2(p.x*.5-seed,p.y*.6-t*1.1)).g-.5;p.x+=(a*1.1+b*.6)*p.y;
   float w=.62*sqrt(max(0.,p.y+.03))*(1.-p.y)*1.9,e=w-abs(p.x)+(a+b)*.22*p.y;float body=smoothstep(.0,.05,e);if(body<.02)discard;
   float core=smoothstep(.12,.34,e-p.y*.12);vec3 k=mix(hue*vec3(.95,.62,.6),mix(hue,vec3(1.),.18)*1.25,smoothstep(.04,.16,e));k=mix(k,mix(hue,vec3(1.,.98,.86),.82)*1.35,core);gl_FragColor=vec4(k,body);
   #include <colorspace_fragment>
  }`}),'flames')
 // A shaft falls from one ring to a wider one, with dust turning in it. [x,y,z,r top,X,Z,r foot,hue,strength,y foot]
 const beams=shafts.map(({0:x,1:y,2:z,3:r,4:X,5:Z,6:R,7:hue,8:k=.3,9:foot=.04})=>{
  const n=20,p=[],u=[],i=[];for(let j=0;j<=n;j++){const a=j*TAU/n;p.push(x+sin(a)*r,y,z+cos(a)*r,X+sin(a)*R,foot,Z+cos(a)*R);u.push(j/n,1,j/n,0);if(j)i.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i)
  // Worked out from the angle, so no seam shows where the ring closes.
  g.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:n*2+2},(_,k)=>{const a=(k>>1)*TAU/n;return [sin(a),0,cos(a)]}).flat(),3))
  const power={value:k},o=new T.Mesh(g,shader({side:T.DoubleSide,uniforms:{now,strokes:{value:paintTile()},hue:{value:new T.Color(hue)},power},vertexShader:'varying vec2 at;varying vec3 n,e;void main(){at=uv;vec4 p=modelMatrix*vec4(position,1.);n=normal;e=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`uniform float now,power;uniform vec3 hue;uniform sampler2D strokes;varying vec2 at;varying vec3 n,e;void main(){float f=pow(abs(dot(normalize(n.xz),normalize(e.xz))),1.7),s=texture2D(strokes,vec2(at.x*2.+now*.006,at.y*.05)).g,d=texture2D(strokes,vec2(at.x*2.,at.y*.9-now*.02)).g;
    gl_FragColor=vec4(hue,power*f*smoothstep(.32,.66,s)*(.65+.5*d)*smoothstep(.0,.16,at.y)*(.45+.55*at.y)*smoothstep(1.2,5.,length(e)));
    #include <colorspace_fragment>
   }`}));o.name='shaft';o.frustumCulled=true;scene.add(o);out.push(o)
  // Where it lands, the floor is bright.
  const pool=new T.Mesh(new T.CircleGeometry(R*1.12,28).rotateX(-PI/2),shader({uniforms:{hue:{value:new T.Color(hue)},power,now,strokes:{value:paintTile()}},vertexShader:'varying vec2 at;void main(){at=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 hue;uniform float power;uniform sampler2D strokes;varying vec2 at;void main(){float r=length(at)+.16*(texture2D(strokes,at*.35).g-.5);gl_FragColor=vec4(hue,power*1.25*(1.-smoothstep(.55,1.,r)));
    #include <colorspace_fragment>
   }`,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));pool.position.set(X,foot+.02,Z);pool.name='pool';scene.add(pool);out.push(pool)
  return {o,pool,power,set(v){power.value=v;o.visible=pool.visible=v>.004}}})
 // Specks that hang in the air around the hero.
 const N=90,at=new Float32Array(N*3);let s=5;const r=()=>(s=s*48271%2147483647)/2147483647;for(let i=0;i<N*3;i++)at[i]=r()
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));const hero={value:new T.Vector3()}
 const specks=new T.Points(g,shader({uniforms:{now,hero,hue:{value:new T.Color(dust)}},vertexShader:`uniform float now;uniform vec3 hero;varying float a;void main(){vec3 q=position*vec3(22.,6.,22.);q+=vec3(sin(now*.21+position.y*40.)*.8,mod(now*.07*(.4+position.x),6.),cos(now*.17+position.x*50.)*.8);q.y=mod(q.y,6.);q.xz=mod(q.xz-hero.xz,22.)-11.+hero.xz;vec4 c=viewMatrix*vec4(q,1.);a=(.35+.65*pow(.5+.5*sin(now*(.6+position.z)+position.x*70.),3.))*smoothstep(1.5,4.,-c.z)*(1.-smoothstep(9.,12.,length(q.xz-hero.xz)));gl_Position=projectionMatrix*c;gl_PointSize=(18.+26.*position.z)/max(1.,-c.z)*1.6;}`,
  fragmentShader:`uniform vec3 hue;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(hue,a*.55*(1.-smoothstep(.1,1.,r)));
   #include <colorspace_fragment>
  }`}));specks.frustumCulled=false;specks.name='specks';scene.add(specks);out.push(specks)
 return {beams,out,tick(t,x,z){now.value=t;hero.value.set(x,0,z)}}
}

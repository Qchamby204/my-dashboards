// Shapes the building kits do not have: horns, blades, beams and shells, carved here
// and laid with the kits' own painted textures. The towns past Sunvale share them.
import * as T from './three.js'
import {lightShader,carveRelief} from './light.js'
import {breeze} from './joiner.js'
const {PI,sin,cos,max,min,abs,hypot}=Math

// A strip of each trim sheet that is plain grain or plain stone, as [top, height].
const strip={WoodTrim:[.02,.26],RockTrim:[.35,.2],Silk:[0,1],Scale:[0,1]}
// A curved, tapering horn along a path of points. r0 may be a function of the way along. bands adds raised rings.
export function horn(points,r0,r1,{rings=14,sides=8,bands=0,flat=1}={}){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),frames=path.computeFrenetFrames(rings,false),long=path.getLength(),p=[],i=[],uv=[],row=sides+1
 for(let k=0;k<=rings;k++){
  const t=k/rings,at=path.getPoint(t),r=(r0.call?r0(t):r0+(r1-r0)*t**.8)*(bands&&k%bands===0&&k<rings-2?1.16:1),N=frames.normals[k],B=frames.binormals[k]
  for(let s=0;s<row;s++){const a=s*PI*2/sides,u=cos(a)*r,v=sin(a)*r*flat;p.push(at.x+N.x*u+B.x*v,at.y+N.y*u+B.y*v,at.z+N.z*u+B.z*v);uv.push(t*long/3.4,abs(s/sides*2-1))}
  if(k)for(let s=0;s<sides;s++){const a=(k-1)*row+s,b=a+1,c=a+row,d=b+row;i.push(a,b,c,b,d,c)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();g.userData.strip=uv;return g
}
export function slab(points,depth,bevel=.12){
 const s=new T.Shape(points.map(p=>new T.Vector2(...p)))
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel*1.6,bevelSegments:1,curveSegments:5});g.translate(0,0,-depth/2);return g
}
// A squared timber from one point to another, with the grain running along it.
const up=new T.Vector3(0,1,0)
export function beam(a,b,w=.3,t=w,twist=0){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),long=A.distanceTo(B),g=new T.BoxGeometry(w,long,t).toNonIndexed(),P=g.attributes.position,N=g.attributes.normal,uv=[],off=abs(sin(a[0]*7+a[1]*3+b[2]*5))
 for(let k=0;k<P.count;k++)uv.push(P.getY(k)/3+off,((abs(N.getX(k))>.5?P.getZ(k)/t:P.getX(k)/w)+.5)*min(1,.3+w)*.9+off*.05)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,B.clone().sub(A).normalize()).multiply(new T.Quaternion().setFromAxisAngle(up,twist))));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);g.userData.strip=uv;return g
}
// A sheet of points, rows by columns. Used for hulls, skulls and drifts.
export function sheet(at,rows,cols,{both=false,flip=false,wide=3}={}){
 const p=[],i=[],uv=[];let run=0
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){p.push(...at(r/rows,c/cols));uv.push(r/rows*wide,c/cols)
  if(r&&c){const d=r*(cols+1)+c,b=d-1,e=d-cols-1,a=e-1;flip?i.push(a,e,b,b,e,d):i.push(a,b,e,b,d,e);if(both)flip?i.push(a,b,e,b,d,e):i.push(a,e,b,b,e,d)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);const n=both?null:0
 if(both){const q=g.toNonIndexed();q.computeVertexNormals();q.userData.strip=i.flatMap(k=>[uv[k*2],uv[k*2+1]]);return q}
 g.computeVertexNormals();g.userData.strip=uv;return g
}
// Adds a carved piece to the kit, as [shape, material, texture size, colour].
export function carve(kit,name,list){
 kit.parts.set(name,list.map(({0:g,1:m,2:tile=3,3:colour})=>{
  const p=g.attributes.position.array,n=g.attributes.normal.array,c=p.length/3,u=new Float32Array(c*2),s=g.userData.strip,row=strip[m]
  for(let k=0;k<c;k++){
   if(s&&row){u[k*2]=s[k*2];u[k*2+1]=m==='Silk'||m==='Scale'?s[k*2+1]:row[0]+row[1]*max(0,min(1,s[k*2+1]));continue}
   const [x,y,z]=[p[k*3],p[k*3+1],p[k*3+2]],[a,b,d]=[abs(n[k*3]),abs(n[k*3+1]),abs(n[k*3+2])];u[k*2]=(a>b&&a>d?z:x)/tile;u[k*2+1]=-(b>a&&b>d?z:y)/tile
  }
  // The smooth stone strip is a cool grey. Bone and horn need it warmer and lighter.
  let dye=null;const bony=s&&m==='RockTrim';if(colour||bony){const q=new T.Color(colour||'#ffffff');if(bony)q.multiply(new T.Color(1.75,1.52,1.2));dye=new Float32Array(c*3);for(let k=0;k<c;k++)q.toArray(dye,k*3)}
  return {p:new Float32Array(p),n:new Float32Array(n),u,c:dye,i:g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:c},(_,i)=>i),m}
 }))
}
// How much of the ground is paved: a round square, then the roads out of it, fading at the edge of town.
export const yard=([CX,CZ])=>(x,z,road)=>{
 const u=x-CX,v=z-CZ;if(abs(u)>44||v>58||v<-42)return 0
 const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)},rough=.7*sin(x*1.3+sin(z*.9)*2)*sin(z*1.5+x*.6)+.3*sin(x*3.7+z*3.1)
 return max(ease((11.6-hypot(u,v)+rough)/1.6),ease((2.8-road(x,z)+rough)/1.4)*(1-ease((v-44)/12))*(1-ease((abs(u)-26)/14))*ease((v+38)/5))
}
// Paving laid over the ground. cover(x,z) says how much, 0 to 1. paint is the shader that colours it.
export function lay(kit,h,[CX,CZ],cover,{key,map='RockTrim',paint,glow='',reach=45}){
 const p=[],c=[],idx=[],ids=new Map(),q=.8,n=Math.ceil(reach*2/q),X0=CX-reach,Z0=CZ-reach,at=(i,k)=>cover(X0+i*q,Z0+k*q),vert=(i,k)=>{const id=i+k*400;if(!ids.has(id)){const x=X0+i*q,z=Z0+k*q;ids.set(id,p.length/3);p.push(x,h(x,z)+.035,z);c.push(at(i,k))}return ids.get(id)}
 for(let i=0;i<n;i++)for(let k=0;k<n+14;k++){if(at(i,k)+at(i+1,k)+at(i,k+1)+at(i+1,k+1)<=0)continue;const a=vert(i,k),b=vert(i,k+1),d=vert(i+1,k),e=vert(i+1,k+1);idx.push(a,b,d,b,e,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('paved',new T.Float32BufferAttribute(c,1));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({roughness:.7,metalness:0,envMapIntensity:.7,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 m.onBeforeCompile=s=>{
  lightShader(s,'0.');carveRelief(s,'float h0=tall,d1=dFdx(tall),d2=dFdy(tall);',1.3);s.uniforms.grain={value:kit.materials.get(map).map};s.uniforms.breeze=breeze
  s.vertexShader='attribute float paved;varying float vPaved,vShade;varying vec2 vLay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPaved=paved;vLay=position.xz;vShade=.86+.26*fract(sin(dot(vLay,vec2(12.98,78.2)))*437.5);')
  s.fragmentShader='varying float vPaved,vShade;varying vec2 vLay;uniform sampler2D grain;uniform float breeze;float joint,fire,tall;\n'+s.fragmentShader.replace('#include <map_fragment>',paint+`
   // Read the painted stone as high and low, give each patch its own shade, and dirty the untrodden edge.
   tall=dot(diffuseColor.rgb,vec3(.3,.55,.15))*.6;
   diffuseColor.rgb*=vShade;
   diffuseColor.rgb=mix(diffuseColor.rgb*diffuseColor.rgb*vec3(1.05,1.,.98),diffuseColor.rgb,.62);
   diffuseColor.rgb*=mix(vec3(.78,.80,.74),vec3(1.),smoothstep(.25,.9,vPaved));
   if(diffuseColor.a<.01)discard;`).replace('#include <emissivemap_fragment>',glow)
 }
 m.customProgramCacheKey=()=>key+'|worn'
 const mesh=new T.Mesh(g,m);mesh.name='Paving';mesh.renderOrder=-1;return mesh
}
// Turning pieces stay out of the merged town, one mesh for each material.
export function moving(kit,name){
 const by=new Map();for(const q of kit.parts.get(name)){if(!by.has(q.m))by.set(q.m,[]);by.get(q.m).push(q)}
 const group=new T.Group();for(const [m,list] of by){const p=[],n=[],c=[],i=[];for(const q of list){const o=p.length/3;p.push(...q.p);n.push(...q.n);for(let k=0;k<q.p.length/3;k++)c.push(...(q.c?q.c.slice(k*3,k*3+3):[1,1,1]));i.push(...Array.from(q.i,v=>v+o))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(list.flatMap(q=>Array.from(q.u)),2));g.setIndex(i);group.add(new T.Mesh(g,kit.materials.get(m)))}
 return group
}

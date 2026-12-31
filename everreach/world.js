import * as T from './three.js';
import {buildSunvale,townClear} from './sunvale.js';
import {dayTint,nightGlow} from './light.js';

// World units are metres. The two coasts share one height field. Contact queries
// use the same triangle split as the terrain, including both bridge landings.
export const centres=[[-270,90],[-90,90],[-270,-90],[-90,-90],[90,-90],[270,-90],[90,90],[270,90]];
const {PI,sin,cos,abs,max,min,floor,sqrt,hypot,atan2}=Math,TAU=PI*2;
const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v)),smooth=(v)=>{v=clamp(v);return v*v*(3-2*v)};
export function zoneAt(x,z){
  return (z<0?[2,3,4,5]:[0,1,6,7])[clamp(floor((x+360)/180),0,3)];
}
// low/meadow, light/meadow, darker leaf, lighter leaf, mineral, pennant, roof, wall, blossom
const palette=[
 ['#4f953d','#b6d847','#154f4b','#a4d83e','#6e7e92','#1759c5','#1d5290','#ffdf9e','#ffde49'],
 ['#b87838','#eeb951','#a94321','#f48e23','#705d57','#cf3821','#8a392a','#f4c88e','#ffce37'],
 ['#94bad1','#ecfbff','#255b6c','#46978f','#60859c','#30b9ca','#32709d','#c7e9e9','#a1e9ff'],
 ['#604995','#b16fac','#523295','#bd65d9','#635389','#8457ff','#672988','#e4c8f4','#efbcff'],
 ['#d79b4c','#ffe497','#987227','#eabc33','#bb7047','#d74322','#bc4726','#ffe3ae','#ff7149'],
 ['#377b4b','#82b945','#075549','#29af7d','#587772','#27bc9e','#22725e','#e1cc90','#fd728f'],
 ['#5f4554','#974439','#5f1722','#e9511e','#594956','#ec3210','#792439','#aaa0a2','#ffaa22'],
 ['#64beb1','#d4e66a','#1e849e','#64ccca','#8baebe','#28cdec','#d68f29','#fff4dd','#fffcb1']
].map(row=>row.map(c=>new T.Color(c)));
const step=1.5,W=480,H=240,S=W+1,heights=new Float32Array(S*(H+1));
const colliders=new Map(),blockKey=(x,z)=>floor((x+360)/12)+64*floor((z+180)/12);
export function block(x,z,r){
  for(let i=floor((x+360-r)/12);i<=floor((x+360+r)/12);i++)
    for(let j=floor((z+180-r)/12);j<=floor((z+180+r)/12);j++){
      let id=i+j*64;
      if(!colliders.has(id))colliders.set(id,[]);
      colliders.get(id).push([x,z,r*r]);
    }
}
const shore=(x,z)=>min(abs(x)-13,360-abs(x),180-abs(z));
const span=(z)=>abs(abs(z)-90);
export function allowed(x,z){
  if(!Number.isFinite(x+z)||abs(x)>354||abs(z)>174)return false;
  if(abs(x)<19 && span(z)>3.45)return false;
  const cells=colliders.get(blockKey(x,z));
  if(cells)for(let i=0;i<cells.length;i++){
    const [a,b,r]=cells[i];
    if((a-x)**2+(b-z)**2<r)return false;
  }
  return true;
}
// Where the camera looks: the hero's chest in world space. Set w to 0 to turn the clearing off.
export const heroView={value:new T.Vector4()};
// How far a line of sight runs from the hero before it enters a building.
// Trees and posts are thin, so they fade instead of pushing the camera.
export function clearance(x,z,dx,dz,reach){
  let near=reach;const seen=new Set();
  for(let s=0;s<=reach;s+=3){
    const id=blockKey(x+dx*s,z+dz*s);
    if(seen.has(id))continue;
    seen.add(id);
    for(const [a,b,r] of colliders.get(id)||[]){
      if(r<2.6)continue;
      const u=a-x,v=b-z,along=u*dx+v*dz,off=u*u+v*v-along*along;
      if(along>0&&off<r)near=min(near,max(0,along-sqrt(r-off)));
    }
  }
  return near;
}
export function road(x,z){
  const [a,b]=centres[zoneAt(x,z)],u=x-a,v=z-b;
  const s=sin(u*PI/90),t=sin(v*PI/90);
  const east=abs(v-5*s*s*sin(x*.06)),north=abs(u-4*t*t*sin(z*.057));
  const branch=v<0&&abs(u)<48&&v>-48?abs(abs(u)+v+1.65*sin((-v+abs(u))*.14))*.83+.6:100;
  return min(east,north,branch,hypot(u,v)-4.5);
}
// The shattered aqueduct above each valley feeds a shallow, fordable basin.
// The lip, the visible water and ground queries use one coordinate system.
const pools=centres.map(([x,z],k)=>[x+[ -7.7,-14,-16,-12,-20,-11,-14,-8.7 ][k],z-[53,58,53,64,62,60,54,57][k]]);
function inBasin(x,z,k=zoneAt(x,z)){
  const [a,b]=pools[k];
  return (x-a)**2*.045+(z-b)**2*.074;
}
// Zero at the middle of a region's pool, about 1.5 at the waterline.
export function poolAt(x,z){return inBasin(x,z)}
poolAt.centre=k=>pools[k];
function land(x,z){
  const [cx,cz]=centres[zoneAt(x,z)],u=x-cx,v=z-cz;
  let r=smooth((hypot(u,v)-14)/30);
  let h=2.9+r*(.68*sin(x*.112+z*.048)+.81*sin(z*.14)*cos(x*.118)
    +1.3*cos(x*.048-z*.056)+.14*sin(x*.53)*sin(z*.58));
  // Soft ridge lines separate biomes, with gaps for the trails.
  h+=smooth((max(abs(u),abs(v))-57)/23)*smooth((min(abs(u),abs(v))-11)/32)*(5+1.7*sin(x*.14+z*.12)+1.5*cos(x*.26-z*.055));
  const pond=inBasin(x,z);
  if(pond<4)h+=(2.32-h)*(1-smooth((pond-1.16)/2.84));
  const coast=shore(x,z);
  h=-2.75+(2.75+h)*smooth((coast+3)/14);
  if(abs(x)<38)h+=(3.08-h)*(1-smooth((span(z)-4.5)/6))*(1-smooth((abs(x)-19)/19));
  return h;
}
for(let j=0;j<=H;j++)for(let i=0;i<=W;i++)heights[i+j*S]=land(i*step-360,j*step-180);
export function height(x,z){
  if(abs(x)<=18.5&&span(z)<4)return 3.15;
  let a=clamp((x+360)/step,0,W-.0001),b=clamp((z+180)/step,0,H-.0001),
    i=floor(a),j=floor(b),n=j*S+i,u=a-i,v=b-j;
  return u+v<1?heights[n]*(1-u-v)+heights[n+1]*u+heights[n+S]*v:
    heights[n+S+1]*(u+v-1)+heights[n+S]*(1-u)+heights[n+1]*(1-v);
}

export function buildWorld(scene){
  colliders.clear();
  let seed=96856;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
    range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[floor(rnd()*a.length)];
  scene.background=new T.Color(0xb8e4ec);
  scene.fog=new T.FogExp2(0xadcfe6,.0074);
  const sunDir=new T.Vector3(-.53,.88,-.52).normalize();
  const sun=new T.DirectionalLight(0xffe7bc,2.25);
  sun.position.copy(sunDir).multiplyScalar(60);
  scene.add(sun,new T.HemisphereLight(0xebfaff,0xc2a1c9,2.03));

  const sky=new T.Mesh(new T.SphereGeometry(365,36,20),new T.ShaderMaterial({
    depthWrite:false,side:T.BackSide,
    vertexShader:`varying vec3 direction;
    void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 direction;
    void main(){
      vec3 d=normalize(direction);
      vec3 c=mix(vec3(.53,.86,.95),vec3(.034,.29,.68),smoothstep(-.06,.51,d.y));
      c=mix(c,vec3(.043,.118,.4),smoothstep(.43,1.,d.y));
      float l=max(0.,dot(d,normalize(vec3(-.60,.345,-1.))));
      c+=vec3(.51,.30,.069)*pow(l,13.)+vec3(.8,.51,.18)*pow(l,290.)+vec3(1.)*smoothstep(.99924,.99933,l);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }));
  sky.name='sky';sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky);
  const lut=new Map();
  function col(hex){
    if(hex?.isColor)return hex;
    if(!lut.has(hex))lut.set(hex,new T.Color(hex));
    return lut.get(hex);
  }
  const mix=(a,b,f)=>col(a).clone().lerp(col(b),f),tint=(a,f)=>col(a).clone().multiplyScalar(f);

  // Bake directional light and an ambient gradient into one vertex-coloured
  // mesh per sector. All small items in the sector share one draw call.
  const material=new T.MeshBasicMaterial({vertexColors:true});
  const cutout=material.clone();
  cutout.onBeforeCompile=(shader)=>{
    shader.uniforms.heroView=heroView;
    shader.vertexShader='varying vec3 seePos;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      seePos=(modelMatrix*vec4(transformed,1.)).xyz;`);
    shader.fragmentShader='varying vec3 seePos;uniform vec4 heroView;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      float keep=1.;
      #ifdef USE_FOG
      keep=smoothstep(3.1,4.1,vFogDepth);
      #endif
      // Clear a widening path from the camera to the hero.
      if(heroView.w>0.){
        vec3 sight=heroView.xyz-cameraPosition,part=seePos-cameraPosition;
        float len=dot(sight,sight),f=dot(part,sight)/len;
        if(f>0.&&f<1.-.75/sqrt(len)){
          part-=sight*f;part.y*=.72;
          float wide=.3+.8*f;
          keep=min(keep,smoothstep(wide*.8,wide*1.3,length(part)));
        }
      }
      if(keep<1.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))>=keep)discard;`);
  };
  class Triples {
    constructor(ArrayType){this.data=new ArrayType(2304);this.n=0}
    push(x,y,z){
      if(this.n===this.data.length){
        let next=new this.data.constructor(this.n*2);
        next.set(this.data);
        this.data=next;
      }
      this.data[this.n++]=x; this.data[this.n++]=y; this.data[this.n++]=z;
    }
    trim(){return this.data.slice(0,this.n)}
  }
  // During construction only, the low two bits identify optional trim.
  // After indexing, those bits are reclaimed for the shader's surface ID.
  let lod=0,fabric=false;
  // Wind weights live on foliage tips and cloth. Keep all buildings rigid.
  const windTime={value:0},windScale={value:1};
  function wind(material){
    const base=material.onBeforeCompile;
    material.onBeforeCompile=function(shader,renderer){
      base.call(this,shader,renderer);
      shader.uniforms.gustTime=windTime;shader.uniforms.gustScale=windScale;
      shader.vertexShader='attribute float windWeight; uniform float gustTime, gustScale;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        if(windWeight>.001&&gustScale>.01){
          float t=gustTime+dot(position.xz,vec2(.37,.243));
          float n=sin(t*1.74+position.y*.36)+.41*sin(t*3.6-position.y*.79);
          float f=windWeight*gustScale;
          transformed.x+=f*n*.081;
          transformed.z+=f*(n*.046+.045*sin(position.y*.92-t*2.8));
          transformed.y+=f*.024*sin(t*2.45);
        }`);
    };
  }
  wind(cutout);
  const lamplight=[],streams=[];
  // One byte per vertex identifies the surface for the painterly material pass.
  class Types {
    constructor(){this.data=new Uint8Array(768);this.n=0}
    add(id,n=3){
      if(this.n+n>this.data.length){const q=new Uint8Array(max(this.n+n,this.data.length*2));q.set(this.data);this.data=q}
      this.data.fill((fabric?240:id&252)|lod,this.n,this.n+n);this.n+=n;
    }
  }
  function bucket(){return {p:new Triples(Float32Array),c:new Triples(Uint8Array),types:new Types()}}
  const sectors=new Map(),detail=[],all=[],moving=[];
  let store=bucket();
  function select(x,z,small=0){
    let width=small?30:60,i=floor((x+360)/width),j=floor((z+180)/width),id=i+j*32+small*1000;
    if(!sectors.has(id))sectors.set(id,{...bucket(),x:(i+.5)*width-360,z:(j+.5)*width-180,small});
    store=sectors.get(id);
  }
  // Weld exactly matching positions, colours and surface IDs in place.
  // Reuse one scratch table instead of retaining dictionaries per sector.
  const lookup=new Int32Array(32768);
  function bake(b,mat=material){
    const g=new T.BufferGeometry(),src=b.p.data,bits=new Int32Array(src.buffer);
    const n=b.p.n/3,colours=b.c.data,types=b.types.data;
    if(b.types.n!==n)throw Error('Surface tag lengths must match geometry');
    const lengths=[0,0,0];
    for(let i=0;i<n;i+=3)lengths[types[i]&3]+=3;
    const offsets=[0,lengths[0],lengths[0]+lengths[1]];
    const indices=n<65536?new Uint16Array(n):new Uint32Array(n);
    lookup.fill(-1);
    let unique=0;
    for(let i=0;i<n;i++){
      let q=3*i,level=types[i]&3,kind=types[i]&252;
      if(kind===252)kind=255;
      const hash=(Math.imul(bits[q],1070159)^Math.imul(bits[q+1],8432191)^Math.imul(bits[q+2],632471)^colours[q])>>>17;
      let j=lookup[hash],r=3*j;
      if(j===-1||bits[r]!==bits[q]||bits[r+1]!==bits[q+1]||bits[r+2]!==bits[q+2]||
        colours[r]!==colours[q]||colours[r+1]!==colours[q+1]||colours[r+2]!==colours[q+2]||types[j]!==kind){
        lookup[hash]=j=unique++;r=j*3;
        src[r]=src[q];src[r+1]=src[q+1];src[r+2]=src[q+2];
        colours[r]=colours[q];colours[r+1]=colours[q+1];colours[r+2]=colours[q+2];
        types[j]=kind;
      }
      indices[offsets[level]++]=j;
    }
    const weights=new Uint8Array(unique);
    for(let j=0;j<unique;j++){
      if(types[j]===240){types[j]=255;weights[j]=202}
      else if(types[j]===192){
        const k=3*j;
        weights[j]=min(252,max(0,max(colours[k],colours[k+1],colours[k+2])-24)*1.23);
      }
    }
    g.setAttribute('windWeight',new T.BufferAttribute(weights,1,true));
    g.setAttribute('position',new T.BufferAttribute(src.slice(0,3*unique),3));
    g.setAttribute('color',new T.BufferAttribute(colours.slice(0,3*unique),3,true));
    g.setAttribute('surfaceType',new T.BufferAttribute(types.slice(0,unique),1,true));
    g.setIndex(new T.BufferAttribute(n>=65536&&unique<65536?new Uint16Array(indices):indices,1));
    g.computeBoundingSphere();
    const m=new T.Mesh(g,mat);m.userData.surface='scenery';m.userData.lodCounts=offsets;
    scene.add(m);
    return m;
  }
  function template(geo){
    let raw=geo.index?geo.toNonIndexed():geo;
    raw.computeVertexNormals();
    let p=raw.attributes.position.array,n=raw.attributes.normal.array;
    raw.dispose();geo.dispose();return [p,n];
  }
  const cube=template(new T.BoxGeometry()),rock=template(new T.IcosahedronGeometry(1,0)),
    oct=template(new T.OctahedronGeometry(1,0));
  const tube=template(new T.CylinderGeometry(1,1,1,8)),spike=template(new T.ConeGeometry(1,1,7)),
    tower=template(new T.CylinderGeometry(.78,1,1,8)),
    flat=template(new T.CylinderGeometry(1,1,1,5));
  const rot=new T.Euler(),matrix=new T.Matrix4();
  function part(mesh,x,y,z,sx,sy,sz,color,ry=0,rz=0,rx=0,bright=1,kind=-1){
    const [positions,normals]=mesh, c=col(color);
    if(kind===-1)kind=color===wood||color===bark?64:mesh===rock?0:255;
    store.types.add(kind,positions.length/3);
    let r=c.r*255*bright,g=c.g*255*bright,b=c.b*255*bright;
    let m=matrix.makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ')).elements;
    const p=store.p,cc=store.c;
    for(let i=0;i<positions.length;i+=9){
      const a=normals[i]/sx,d=normals[i+1]/sy,e=normals[i+2]/sz;
      let nx=m[0]*a+m[4]*d+m[8]*e,ny=m[1]*a+m[5]*d+m[9]*e,nz=m[2]*a+m[6]*d+m[10]*e;
      const inv=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);
      let shade=max(0,(nx*sunDir.x+ny*sunDir.y+nz*sunDir.z)*inv),ao=.55+.24*ny*inv;
      let cr=min(255,r*(ao*.83+shade*.95)),cg=min(255,g*(ao*.97+shade*.68)),cb=min(255,b*(ao*1.32+shade*.4));
      for(let j=i;j<i+9;j+=3){
        let X=positions[j]*sx,Y=positions[j+1]*sy,Z=positions[j+2]*sz;
        p.push(x+m[0]*X+m[4]*Y+m[8]*Z,y+m[1]*X+m[5]*Y+m[9]*Z,z+m[2]*X+m[6]*Y+m[10]*Z);
        const edge=.91+.12*positions[j+1]+.04*positions[j];
        cc.push(min(255,cr*edge),min(255,cg*edge),min(255,cb*edge));
      }
    }
  }
  const box=(...arg)=>part(cube,...arg);
  const shades=new Float32Array((H+1)*S).fill(1);
  function shadow(x,z,w,d,str=.58){
    for(let j=max(0,Math.ceil((z+180-d)/step));j<=min(H,(z+180+d)/step);j++){
      let q=((j*step-180-z)/d)**2;
      for(let i=max(0,Math.ceil((x+360-w)/step));i<=min(W,(x+360+w)/step);i++){
        let t=((i*step-360-x)/w)**2+q;
        if(t<1)shades[i+j*S]*=1-str*(1-t)**.8;
      }
    }
  }
  const wood=0x673524,bark=0x472328,gold=0xffbb40,cream=0xffedb8,slate=0x313b56,brass=0xc47a2d;
  // Low-poly shapes use gradients at each vertex for the colour of the sun,
  // overhead sky and cold shadows. All pieces share the sector vertex buffer.
  function pt(v,c,a=1){
    store.p.push(v[0],v[1],v[2]);
    const k=a*255;
    store.c.push(min(c.r*k,255),min(c.g*k,255),min(c.b*k,255));
  }
  function tri(a,b,d,color,kind=255,l=1,m=l,n=l){
    const c=col(color);pt(a,c,l);pt(b,c,m);pt(d,c,n);store.types.add(kind);
  }
  function face(a,b,c,d,tone,kind=255,lo=.68,hi=1){
    tri(a,b,c,tone,kind,lo,lo,hi);tri(a,c,d,tone,kind,lo,hi,hi);
  }
  function blade(a,b,d,color,kind=192,l=1,m=l,n=l){
    tri(a,b,d,color,kind,l,m,n);tri(b,a,d,color,kind,m,l,n);
  }
  function line(a,b,w,color,kind=64){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz);
    part(cube,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,len,w,color,atan2(dx,dz),0,atan2(hypot(dx,dz),dy),1,kind);
  }
  // Sweep a profile along a tower, flared spire or lantern.
  function turn(x,y,z,rows,count=12,phase=0){
    let last=[];
    for(let j=0;j<rows.length;j++){
      const [v,w,tone,kind=255,illum=.98,low=.69]=rows[j],ring=[];
      for(let i=0;i<count;i++){
        let a=TAU*i/count+phase;ring.push([x+sin(a)*w,y+v,z+cos(a)*w]);
      }
      if(j&&tone!=null)for(let i=0;i<count;i++){
        const a=TAU*(i+.5)/count+phase,h=(i+1)%count;
        let f=.72+max(-.18,-.41*sin(a)-.22*cos(a));
        if(kind===128)f*=1+.074*sin(i*43);
        face(last[i],last[h],ring[h],ring[i],tone,kind,f*low,f*illum);
      }
      last=ring;
    }
  }
  // Pointed lancet windows, doors and trim share the same rise.
  function lancet(x,y,z,w,h,a,c,kind=255,glow=1){
    let map=(u,v)=>[x+u*cos(a),y+v,z-u*sin(a)],mm=h-.55*w;
    face(map(-w*.5,0),map(w*.5,0),map(w*.5,mm),map(-w*.5,mm),c,kind,.5*glow,glow);
    const left=map(-w*.5,mm),right=map(w*.5,mm),peak=map(0,h);
    tri(left,right,peak,c,kind,glow,glow,glow*.83);
    for(let k of [-1,1]){
      let mid=map(k*.35*w,mm+.31*w);
      if(k===-1)tri(left,peak,mid,c,kind,glow,glow*.83,glow);
      else tri(peak,right,mid,c,kind,glow*.83,glow,glow);
    }
  }

  function groundIndex(pitch){
    const idx=[];
    for(let j=0;j<40;j+=pitch)for(let i=0;i<40;i+=pitch){
      const a=j*41+i,b=a+41*pitch,c=b+pitch,d=a+pitch;
      if(pitch===1||i>0&&i+pitch<40&&j>0&&j+pitch<40){idx.push(a,b,d,b,c,d);continue}
      // Walk the boundary of a coarse cell around its centre. Vertices on
      // outer edges keep full resolution, so mixed LODs never open a crack.
      const middle=a+21*pitch;
      for(const [v,w,step,edge] of [[a,b,41,i===0],[b,c,1,j+pitch===40],[c,d,-41,i+pitch===40],[d,a,-1,j===0]]){
        if(edge)for(let k=v;k!==w;k+=step)idx.push(middle,k,k+step);
        else idx.push(middle,v,w);
      }
    }
    return new T.Uint16BufferAttribute(idx,1);
  }
  const terrainIndex=[groundIndex(1),groundIndex(2),groundIndex(4)];
  function paintGround(){
    const colours=new Float32Array((H+1)*S*3),worn=new Uint8Array((H+1)*S);
    const pigments=[0xd8ab77,0xdaa66f,0x89aabb,0xd79f97,0xd68747,0xd5a053,0x9e8370,0xf2d395];
    for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
      let x=i*step-360,z=j*step-180,k=i+j*S,region=zoneAt(x,z),p=palette[region],h=heights[k];
      let f=.46+.13*sin(x*.34+z*.14)+.12*cos(z*.21-x*.071)+.19*sin(z*.083-x*.059)+range(-.117,.117);
      let c=mix(p[0],p[1],clamp(f)),track=col(pigments[region]);
      if(h>4.8)c.lerp(p[4],.81*smooth((h-4.8)*.22));
      const dist=road(x,z);
      let path=smooth((3.48-dist+range(-.54,.54))/1.85);worn[k]=floor(path*255);
      // Streaks of the neighbouring biome gather in wind-blown pockets on
      // both sides of a pass. Region ownership and quest triggers stay exact.
      if(abs(z)<19||abs(abs(x)-180)<19){
        let bx=x+sin(.171*z)*3+sin(.724*z),bz=z+sin(.181*x)*3.3+sin(.852*x);
        let ax=x>0?180:-180,tx=smooth(.5+(bx-ax)/25),tz=smooth(.5+bz/25);
        let west=x>0?4:2,east=west+1,l=x>0?6:0,r=l+1;
        const biome=(array)=>mix(mix(array[west],array[east],tx),mix(array[l],array[r],tx),tz);
        c=biome(palette.map(q=>mix(q[0],q[1],clamp(f))));
        if(h>4.8)c.lerp(biome(palette.map(q=>q[4])),.81*smooth((h-4.8)*.22));
        if(path>0)track=biome(pigments);
      }
      if(path>0)c.lerp(track,path*(.86+.14*smooth(dist)));
      if(h<1.5)c.lerp(col(region===6?0x785866:0xeac586),smooth((1.5-h)/1.15));
      let dx=heights[k+(i===W?0:1)]-heights[k-(i===0?0:1)],dz=heights[k+(j===H?0:S)]-heights[k-(j===0?0:S)];
      let light=clamp(.95+.17*dx+.14*dz,.57,1.24)*max(.27,shades[k])*range(.94,1.05);
      if(light<.91)c.lerp(col(0x536484),(.91-light)*.39);
      c.multiplyScalar(light);c.toArray(colours,k*3);
    }
    for(let sy=0;sy<H;sy+=40)for(let sx=0;sx<W;sx+=40){
      let positions=[],colors=[],roads=[];
      for(let j=sy;j<=sy+40;j++)for(let i=sx;i<=sx+40;i++){
        let k=i+j*S;
        positions.push(i*step-360,heights[k],j*step-180);
        colors.push(colours[3*k],colours[3*k+1],colours[3*k+2]);roads.push(worn[k]);
      }
      let g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(terrainIndex[0]);
      g.setAttribute('road',new T.Uint8BufferAttribute(roads,1,true));
      let t=new T.Mesh(g,material);t.userData.surface='terrain';scene.add(t);
      all.push({mesh:t,x:sx*step-330,z:sy*step-150,terrain:true});
    }
  }
  // A different skyline and heraldry for each keeper's seat.
  function pennant(x,y,z,w,h,p){
    // A bowed silken banner with a split hem and gold piping.
    const side=sin(x*.141+z)>.1?1:-1;
    const at=(u,v,d=0)=>[x+w*(u+.11*v*v*side+.039*sin(4.2*v)),y+h*(.5-v+v*v*(.136*abs(u)-.064*cos(7*u))),z+w*(d+.083*cos(8.3*u+2.3*v)+.13*v)];
    let colA=p[5],colB=tint(p[5],1.52);
    fabric=true;
    const us=[-.5,-.448,-.29,-.125,0,.125,.29,.448,.5];
    for(let i=0;i<us.length-1;i++){
      let l=us[i],r=us[i+1],c=i===0||i===7?gold:i===2||i===3?colB:colA;
      for(let [u,v] of [[0,.35],[.35,.73],[.73,.949],[.949,1]]){
        const a=at(l,v),b=at(r,v),d=at(r,u),e=at(l,u),tone=u===.949?gold:c;
        face(a,b,d,e,tone,255,.75+u*.17,1.25-u*.37);face(b,a,e,d,tone,255,.76,1.14);
      }
    }
    fabric=false;
    line(at(-.62,-.01),at(.62,-.01),.09*w,brass);
    lod=1;
    for(let side of [-1,1]){
      const a=at(side*.63,-.01);
      part(oct,...a,.083*w,.12*w,.083*w,gold);
      fabric=true;
      // Stylized wings of the eight-pointed dawn.
      const A=at(side*.03,.52,.22),B=at(side*.35,.27,.22),C=at(side*.25,.5,.22);
      blade(A,B,C,cream,255,.87,1.4,1);
      blade(at(side*.04,.55,.22),at(side*.24,.54,.22),at(side*.16,.635,.22),gold,255,1,1.13,1.24);
    }
    for(let j=0;j<8;j++){
      const a=TAU*j/8;
      const ray=(t,r)=>at(r*sin(t),.51+r*.57*cos(t),.235);
      blade(ray(a-.13,.16),ray(a,.24),ray(a+.13,.16),gold,255,1,1.65,1);
    }
    part(oct,...at(0,.54,.226),.143*w,.298*h,.08*w,gold,0,0,0,1.66);
    part(oct,...at(0,.51,.296),.078*w,.137*h,.04*w,0x98f6ff,0,0,0,2.2);
    lod=0;fabric=false;
  }
  function lamp(x,z,p,s=1){
    select(x,z);
    const y=height(x,z),a=x<centres[zoneAt(x,z)][0]?1:-1;
    const at=(u,v,d=0)=>[x+a*s*u,y+s*v,z+s*d];
    shadow(x,z,1.63,1.39,.58);shadow(x+.7,z+1.15,.86,1.5,.44);
    turn(x,y,z,[[-.3,.51],[.21,.49,slate,0],[.25,.47,brass],[.72,.36,p[4],0],[.82,.38,cream],[.96,.26,brass],
      [1.09,.23,bark,64],[1.16,.23,gold],[4.48*s,.163,wood,64],[4.53*s,.21,gold],[4.7*s,.2,brass],[4.94*s,.07,slate]],8,.2);
    turn(x,y,z,[[1.09,.23],[1.3,.224,brass],[1.43,.215,gold],[1.55,.214,slate],[1.61,.202,brass],[3.52*s,.178,wood,64],[3.67*s,.24,brass],[3.79*s,.26,bark],[3.86*s,.236,gold]],8,.2);
    part(oct,...at(0,5),.171,.47,.171,gold);
    line(at(-1.5,4.3),at(1.23,4.3),.183,wood);
    line(at(-1.37,4.39),at(1.15,4.39),.068,brass);
    line(at(.1,3.63),at(.62,4.26),.096,wood);
    line(at(-.14,3.55),at(-.78,4.28),.109,wood);
    for(let i of [-1.54,1.27])part(oct,...at(i,4.31),.17,.19,.17,gold);
    line(at(1,4.32),at(1,3.42),.055,slate);
    const lx=x+a*s;
    turn(lx,y+3*s,z,[[-.61,0],[-.28,.272,slate],[-.21,.292,gold],[-.052,.316,0xff9c1e,255,3.4,2.11],[.31,.246,0xffd734,255,2.33,3.54],[.37,.368,brass],[.44,.398,gold],[.53,.214,p[6],128],[.73,.068,slate],[.81,.093,brass]],6,PI/6);
    lamplight.push([lx,y+3*s+.058,z,.99]);
    lod=1;
    for(let k=0;k<6;k++){
      const theta=TAU*k/6+PI/6;
      const D=sin(theta),E=cos(theta);
      let point=(w,h)=>[lx+D*w,y+3*s+h,z+E*w];
      line(point(.291,-.22),point(.337,-.053),.034,bark);
      line(point(.337,-.053),point(.248,.324),.037,0x382237);
      line(point(.397,.426),point(.083,.726),.02,brass,255);
    }
    part(oct,lx,y+3*s-.614,z,.089,.184,.09,brass);
    for(let side of [-1,1]){
      const curl=t=>at(side*(.18+.79*t**1.91),3.55+.707*t+.047*sin(t*PI),.078);
      for(let j=0;j<5;j++)line(curl(j/5),curl((j+1)/5),.055,gold,255);
      part(oct,...at(side*.517,4.021,.087),.063,.108,.09,gold);
    }
    part(oct,...at(0,4.3,.16),.172,.258,.15,gold);
    part(oct,...at(0,4.3,.26),.084,.177,.093,p[5],0,0,0,2.35);
    lod=0;
    pennant(...at(-.79,3.218,.12),1.028*s,1.98*s,p);
  }
  function cottage(x,z,p,angle=0,scale=1){
    select(x,z);
    let y=height(x,z),s=scale,c=cos(angle),d=sin(angle);
    const style=zoneAt(x,z),market=style===4||style===1,enchanted=style===3||style===7;
    const timber=[wood,0x662720,0x314053,0x482848,0xa65527,0x523125,0x301c29,0x7c573a][style];
    const glass=[0xffaf35,0xff9024,0xffc85c,0x60eaff,0xf18732,0xbafa35,0xff6414,0xaafff6][style];
    const at=(u,v,l)=>[x+(u*c+l*d)*s,y+v*s,z+(l*c-u*d)*s];
    function unit(a,b,e,w,h,v,color,r=0,kind=64){
      box(...at(a,b,e),w*s,h*s,v*s,color===wood?timber:color,angle,r,0,1,kind);
    }
    function beam(u,v,j,a,b,k,w,tone=timber){line(at(u,v,j),at(a,b,k),s*w,tone)}
    block(x,z,s*3.34);
    shadow(x+2,z+2,7.7*s,7.13*s,.72);shadow(x,z,5.1*s,5.1*s,.76);
    const under=tint(p[4],.56),plaster=tint(p[7],1.13);
    unit(0,1.95,0,7.04,4.56,5.22,plaster,0,0);
    unit(0,.01,0,7.25,2.0,5.44,under,0,0);
    lod=1;
    for(let row=0;row<2;row++)for(let j=-3;j<=3;j++){
      let offset=row?.14:-.08;
      unit(j*1.01+offset,.253+row*.45,2.62,.975,.421,.35,tint(p[4],.67+.17*cos(row+j*3.1)),.032*cos(row+j),0);
    }
    lod=0;
    for(let a of [-3.49,-1.17,1.17,3.49])unit(a,2.52,0,.24,3.79,5.53,wood);
    for(let h of [1.04,3.86,4.31])unit(0,h,0,7.33,.22,5.52,wood);
    for(let a of [-3.46,3.46])for(let j of [-2.53,2.53])unit(a,2.51,j,.43,4.21,.48,bark);
    // Arched carved oak, lintel stones and two glazed, mullioned bay windows.
    const arch=(u,v,j,w,h,color,light=1,kind=255)=>lancet(...at(u,v,j),w*s,h*s,angle,color,kind,light);
    arch(0,.24,2.858,2.26,3.55,bark,1,64);arch(0,.26,2.88,2.01,3.35,0x88502a,1,64);
    arch(0,.3,2.899,1.722,3.01,0x2c1e2c);
    arch(0,.31,2.925,1.57,2.88,0x985326,1.1,64);
    for(let j=-2;j<=2;j++)unit(j*.269,1.41,2.944,.026,2.2,.04,wood);
    for(let h of [.69,2.33])unit(0,h,2.971,1.65,.105,.064,slate);
    unit(0,2.79,2.99,.358,.358,.113,brass,.785,255);unit(0,2.79,3.046,.24,.24,.118,0xffd652,.785,255);
    part(oct,...at(.5,1.54,3.081),.16*s,.16*s,.16*s,gold,angle);
    for(let j=0;j<3;j++)unit(0,.28-j*.16,3.18+.39*j,2.94+j*.24,.24,1,tint(p[4],1.21-.08*j),0,0);
    for(let side of [-1,1]){
      let a=side*2.3;
      arch(a,1.47,2.78,1.79,2.18,bark);
      arch(a,1.56,2.796,1.51,1.91,0xb56530);
      arch(a,1.66,2.812,1.29,1.68,glass,1.91);
      unit(a,2.375,2.85,.073,1.56,.09,wood);
      unit(a,2.44,2.86,1.34,.091,.11,wood);
      unit(a,1.5,2.9,1.9,.15,.64,wood);
      unit(a,1.31,3.0,1.73,.37,.47,0x955031);
      lod=2;
      for(let i=-2;i<=2;i++){
        let px=a+.31*i;
        part(rock,...at(px,1.55+.07*cos(i*2),3.21),.29*s,.237*s,.31*s,tint(p[2],1.5),angle);
        for(let j of [-1,1])part(oct,...at(px+j*.078,1.7+.134*sin(j+.22*i),3.39),.109*s,.094*s,.098*s,i%2?p[8]:0xff9151,angle,0,0,1.5);
      }
      lod=0;
      unit(side*3.54,2.44,0,.19,1.82,1.99,bark);
      unit(side*3.68,2.44,0,.09,1.5,1.62,0xffb04f,0,255);
      unit(side*3.77,2.44,0,.1,.13,1.68,wood);
      unit(side*3.77,2.44,0,.1,1.6,.115,wood);
      for(let sign of [-1,1])beam(side*3.59,1.04,sign*1.09,side*3.59,3.79,sign*2.56,.2);
      if(!enchanted)lamplight.push([...at(a,2.38,2.93),.71*s]);
      // Carved window canopies. Silk shades for the caravan stops, heavy
      // snow guards in Frostmere, bronze braces and lamps on the Rift.
      if(market||style===0||style===2){
        const depth=market?1.29:.73;
        for(let i=0;i<6;i++){
          const L=a+(i-3)*.33,R=L+.337;
          const edge=(w,t)=>at(w,3.93-t*.28-.092*sin(t*PI),2.79+t*depth);
          const tone=market?(i%2?cream:p[5]):style===2?0xcfe7f5:p[6];
          const A=edge(L,0),B=edge(R,0),C=edge(R,1),D=edge(L,1);
          face(B,A,D,C,tone,market?255:128,.68,1.17);
          face(A,B,C,D,bark,64,.43,.77);
          const P=at(L+.169,market?3.35:3.52,2.81+depth);
          blade(C,D,P,market?tone:brass,255,1.08,.93,.64);
        }
        beam(a-.97,3.66,2.81+depth,a+.97,3.66,2.81+depth,.067,brass);
      }else if(enchanted||style===6){
        for(let j of [-1,1]){
          const u=a+j*.798;
          unit(u,2.6,2.98,.078,1.87,.11,brass,0,255);
          part(oct,...at(u,3.61,2.98),.129*s,.376*s,.158*s,glass,angle,0,0,1.95);
        }
      }
    }
    // Long upturned eaves, layered hand-cut shingles and a carved bargeboard.
    for(let sign of [-1,1]){
      const A=at(-3.5*sign,4.17,2.601*sign),B=at(3.5*sign,4.17,2.601*sign),C=at(0,8,2.601*sign);
      tri(A,B,C,plaster,0,1.06,1.04,.51);
      for(let side of [-1,1])beam(side*2.93,4.23,2.677*sign,0,7.27,2.677*sign,.181);
    }
    unit(0,5.86,2.66,.247,3.36,.18,bark);
    for(let side of [-1,1]){
      const archLift=[0,.21,.44,.69,.51,.38,-.14,.71][style];
      const atRoof=(t,v,h=0)=>at(side*t*(4.44+.32*archLift),8.06-5.7*t+1.78*t*t+.036*v*v+h+archLift*(1.45*sin(t*PI)+t*t*t*.6),v);
      let roof=style===2?mix(p[6],0xe0f2fd,.76):p[6];
      for(let j=0;j<7;j++){
        const l=j/7,u=(j+1)/7;
        let tone=tint(roof,(side>0?.91:1.25)*(1.46-.089*j));
        for(let v=0;v<7;v++){
          let v1=v-3.5,v2=v1+1,drop=.058*sin(9*j-v*5);
          let q=tint(tone,.92+.115*cos(j*43+v*11));
          const A=atRoof(u,v1,drop),B=atRoof(u,v2,drop),C=atRoof(l,v2,-.081),D=atRoof(l,v1,-.081);
          if(side>0)face(B,A,D,C,q,128,1.14,.51);
          else face(A,B,C,D,q,128,1.17,.57);
          const E=atRoof(u,v1,-.14),F=atRoof(u,v2,-.14);
          if(side>0)face(F,E,A,B,under,128);
          else face(E,F,B,A,under,128);
        }
        for(let sign of [-1,1]){
          line(atRoof(l,3.45*sign,-.15),atRoof(u,3.45*sign,-.15),.3*s,bark);
          line(atRoof(l,3.62*sign,-.104),atRoof(u,3.62*sign,-.104),.091*s,brass);
        }
      }
      for(let v=-3;v<=3;v++){
        line(atRoof(1,v-.53,-.09),atRoof(1,v+.53,-.09),.34*s,wood);
        lod=1;
        line(atRoof(1,v-.57,.042),atRoof(1,v+.57,.042),.085*s,brass);
        lod=0;
      }
    }
    for(let i=-3;i<=3;i++)line(at(0,8.1+.036*(i-.56)**2,i-.56),at(0,8.1+.036*(i+.56)**2,i+.56),.44*s,tint(p[6],.98+.17*sin(i)),128);
    for(let sign of [-1,1])part(oct,...at(0,8.76,3.63*sign),.21*s,.73*s,.21*s,brass,angle);
    arch(0,4.47,2.81,1.65,1.96,bark);arch(0,4.64,2.85,1.34,1.57,0xffbe5d,1.88);
    unit(0,5.3,2.91,.109,1.48,.12,wood);unit(0,5.14,2.91,1.5,.09,.12,wood);
    unit(0,4.58,2.89,1.91,.169,.61,wood);
    for(let j of [-1,1])beam(j*.96,4.55,2.67,j*1.82,5.73,2.67,.17);
    unit(-2.41,6.55,-1.44,.98,4.04,1,p[4],-.053,0);
    for(let i of [7.89,8.43])unit(-2.32,i,-1.44,1.22,.24,1.24,brass,-.053,0);
    unit(-2.29,8.65,-1.44,1.03,.2,1.08,slate,0,0);
    // The trade sign hangs from an iron bracket beyond the gable.
    if(scale<1.06){
      beam(1.06,4.16,2.77,1.06,4.16,4.35,.122,slate);
      beam(1.06,3.42,2.77,1.06,4.17,3.64,.103,slate);
      const u=1.06;
      for(let j of [-1,1])beam(u,4.11,3.868+j*.211,u,3.71,3.868+j*.211,.033,brass);
      const [X,Y,Z]=at(u,3.32,3.868);
      part(tube,X,Y,Z,.53*s,.14*s,.53*s,brass,angle,PI/2,0,1.27);
      part(tube,X,Y,Z,.45*s,.175*s,.45*s,slate,angle,PI/2);
      for(let j of [-1,1]){
        part(oct,...at(u+j*.106,3.32,3.868),.055*s,.341*s,.233*s,gold,angle,0,0,1.85);
        part(oct,...at(u+j*.165,3.32,3.868),.036*s,.169*s,.12*s,p[5],angle,0,0,2.78);
      }
    }
    if(enchanted||style===6){
      for(let side of [-1,1]){
        beam(3.49*side,3.92,2.94,4.33*side,5.07,3.12,.234,brass);
        part(oct,...at(4.33*side,5.26,3.12),.261*s,.922*s,.222*s,style===6?slate:glass,angle,-side*.32,0,1.87);
      }
    }
    if(style===2||style===5)for(let i=0;i<17;i++){
      const t=i/8-1,top=7.98-5.69*abs(t)+1.76*t*t+.28;
      const v=style===2?0xbdfaff:p[2];
      const l=style===2?.27+.22*cos(i*3.77):.72+.53*cos(i*3.77);
      part(oct,...at(t*4.21,top-l*.46,3.54),.133*s,l*s,.12*s,v,angle,0,0,1.64);
    }
    // The inn keeps water in a pair of coopered oak barrels by the stoop.
    if(scale>.85)return;
    for(let i=0;i<2;i++){
      let [X,,Z]=at(-2.85+i*.66,0,3.76+i*.86),Y=height(X,Z),r=i?.39:.48;
      shadow(X,Z,.89,.94,.42);
      turn(X,Y,Z,[[-.23,r*.84],[.13,r*.89,wood,64],[.16,r*.95,brass],[.24,r*.965,slate],
        [.61,r*1.047,0xbc7240,64],[.964,r*.964,0x95502b,64],[1.06,r*.977,slate],
        [1.098,r*.922,brass],[1.216,r*.855,wood,64],[1.247,r*.807,0xac6138,64],[1.205,r*.754,bark,64],[1.194,0,0x385568]],10,.33);
      lod=2;
      for(let k=0;k<10;k++){
        let a=k*TAU/10+.33;
        const side=(f,v)=>[X+r*f*sin(a),Y+v,Z+r*f*cos(a)];
        line(side(.95,.24),side(1.05,.61),.021,bark);
        line(side(1.05,.61),side(.955,.96),.021,bark);
      }
      lod=0;
    }
  }
  function spire(x,z,r,h,p,roof=true,base=height(x,z)){
    let y=base,k=zoneAt(x,z),tier=r>3,stone=p[4],cap=tier?gold:brass;
    select(x,z);
    shadow(x+2,z+3,r*2.36,r*2.66,.74);shadow(x,z,r*1.7,r*1.7,.78);
    block(x,z,r+.16);
    const n=tier?16:12;
    turn(x,y,z,[
      [-2,1.19*r],[.116*h,1.19*r,stone,0],[.164*h,1.029*r,cream,0],
      [.193*h,1.048*r,slate,0],[.209*h,.98*r,cap],[.741*h,.94*r,p[7],0,1.25,.8],
      [.753*h,1.024*r,slate,0],[.763*h,1.04*r,cap],[.893*h,.99*r,p[7],0],
      [.935*h,1.139*r,stone,0],[.952*h,1.182*r,cream,0],[.987*h,1.194*r,stone,0],[h,1.219*r,cap],[h,0,slate]
    ],n,PI/n);
    for(let i=0;i<n;i++){
      let a=TAU*i/n,at=(f,v)=>[x+sin(a)*r*f,y+v*h,z+cos(a)*r*f];
      if(i%2===0){
        lancet(...at(.951,.365),.364*r,.328*h,a,slate,0);
        lancet(...at(.971,.388),.238*r,.274*h,a,0xffcd67,255,1.5);
        box(...at(.992,.497),.257*r,.092*r,.098*r,stone,a,0,0,1,0);
        box(...at(.989,.356),.42*r,.089*r,.142*r,stone,a,0,0,1,0);
      }else{
        box(...at(.965,.494),.1*r,.495*h,.119*r,tint(p[7],1.11),a,0,0,1,0);
        part(oct,...at(1.006,.702),.084*r,.247*r,.12*r,cap,a);
      }
      box(...at(1.058,.929),.211*r,.447*r,.39*r,p[7],a,0,0,1,0);
      box(...at(1.137,.958),.26*r,.099*r,.295*r,cap,a);
      lancet(...at(.973,.773),.188*r,.111*h,a,slate,0);
    }
    if(!roof){
      for(let i=0;i<n;i++){
        let a=TAU*i/n;
        for(let [v,w,hh,tone] of [[.269,.36,.5,p[7]],[.551,.411,.13,stone]])box(x+sin(a)*1.05*r,y+h+v*r,z+cos(a)*1.05*r,w*r,hh*r,.368*r,tone,a,0,0,1,0);
      }
      return;
    }
    const ratio=[tier?.91:.796,.72,1.11,1.03,.56,.77,.61,.83][k];
    const tone=k===2?mix(p[6],0xe1f6fb,.82):p[6];
    const rows=[[0,1.21*r],[.1*r,1.465*r,slate,0],[.17*r,1.497*r,cap]];
    const ht=t=>r*(.175+ratio*(t*2.71+1.04*t*t));
    const radius=t=>r*(.049+(k===4||k===7?1.42*cos(PI*.5*t)+.24*sin(2*PI*t):
      k===1||k===5?1.44*(1-t)**1.22+.112*sin(4*PI*t):k===6?1.38*(1-.81*t):1.426*(1-t)**1.516));
    for(let q=0;q<7;q++){
      const tt=(q+1)/7;
      rows.push([ht(tt),radius(tt)*.944,tint(tone,1.33+tt*.42),128,1.18,.49]);
      rows.push([ht(tt)+.036*r,radius(tt)*1.03,q===3||q===6?cap:slate,128]);
    }
    if(k===6)rows.push([ht(1)+.06*r,0,0xff7227,255,2.18]);
    turn(x,y+h,z,rows,n,PI/n);
    if(k===1||k===6||k===3||k===7){
      for(let j=0;j<8;j++){
        let a=j*TAU/8;
        const D=sin(a),E=cos(a),tone=k===6?slate:k===1?brass:p[5];
        const q=k===6?1.66:1.47;
        branch([x+D*r*1.04,y+h-.35*r,z+E*r*1.04],[x+D*r*q,y+h+.38*r,z+E*r*q],.143*r,.103*r,cap,5);
        part(oct,x+D*q*r,y+h+.44*r,z+E*q*r,.154*r,(k===6?.96:.424)*r,.12*r,tone,a,0,.33,1.84);
      }
    }
    let tip=y+h+ht(1);
    lod=1;
    for(let i=0;i<n;i+=3){
      let a=TAU*i/n+PI/n;
      let at=t=>[x+sin(a)*radius(t),y+h+ht(t)+.044*r,z+cos(a)*radius(t)];
      for(let j=0;j<4;j++)line(at(j/4),at((j+1)/4),.04*r,cap,255);
      part(oct,...at(.02),.135*r,.469*r,.136*r,cap,a);
    }
    lod=0;
    part(oct,x,tip,z,r*.164,r*.48,r*.164,gold);
    part(flat,x,tip+r*.5,z,.032*r,1.8*r,.032*r,wood);
    if(k===3||k===7)part(oct,x,tip+1.66*r,z,.349*r,.796*r,.349*r,p[5],0,0,0,2.55);
    // Four billowing folds and a forked tail keep the skyline irregular.
    fabric=true;
    const hem=(t,v)=>[x+1.85*r*t,tip+r*(1.28-v*.696-.143*sin(6*t)+.093*sin(t*11)),z+.205*r*sin(t*8.8)];
    for(let f=0;f<6;f++){
      let l=f/6,q=(f+1)/6;
      let A=hem(l,1),B=hem(q,1),C=hem(q,0),D=hem(l,0);
      face(A,B,C,D,p[5],255,.96,1.42);face(B,A,D,C,p[5],255,.78,1.23);
    }
    blade(hem(1,1),hem(1.33,1.08),hem(1,.5),p[5],255,1.32);
    blade(hem(1,.5),hem(1.36,0),hem(1,0),p[5],255,1.44);
    fabric=false;
  }
  function mill(x,z,p){
    select(x,z);block(x,z,3.7);shadow(x,z+1,7,7,.59);
    let y=height(x,z);
    part(tower,x,y+4.7,z,3.57,12.3,3.57,p[7]);
    for(let a of [2.1,6.5,10.5])part(tube,x,y+a,z,3.86-a*.068,.42,3.86-a*.068,wood);
    turn(x,y,z,[[10.24,3.1],[10.71,4.24,wood,64],[10.94,4.28,brass],
      [11.81,3.01,p[6],128],[11.92,3.22,slate],[13.67,1.63,p[6],128],[13.74,1.76,slate],
      [15.61,.32,p[6],128],[15.78,.49,brass],[16.95,.07,gold]],12,.25);
    lancet(x,y-.39,z+3.37,2.23,4.06,0,bark,64);
    lancet(x,y-.39,z+3.44,1.88,3.79,0,0x99522d,64);
    for(let i=0;i<8;i++){
      let a=TAU*i/8;
      lancet(x+sin(a)*3.37,y+4.14,z+cos(a)*3.37,1.36,2.2,a,bark,64);
      lancet(x+sin(a)*3.43,y+4.27,z+cos(a)*3.43,1.06,1.87,a,0xffcc52,255,1.78);
      box(x+sin(a)*3.47,y+5.16,z+cos(a)*3.47,.09,1.88,.11,wood,a);
    }
    const b=bucket();store=b;
    part(oct,0,0,.23,.87,.87,.87,gold);
    for(let i=0;i<4;i++){
      let a=i*PI/2,c=cos(a),s=sin(a);
      box(-s*4,c*4,0,.23,8.13,.24,wood,0,a);
      box(c*.84-s*5.16,s*.84+c*5.16,0,1.57,5.6,.13,cream,0,a);
      box(c*.84-s*7.11,s*.84+c*7.11,.08,1.57,.65,.14,p[5],0,a);
      for(let j=2;j<9;j+=2)box(c*.87-s*j,s*.87+c*j,.1,1.88,.11,.14,wood,0,a);
    }
    let sails=bake(b);sails.position.set(x,y+9.23,z+3.98);moving.push(sails);
  }
  function castle(cx,cz,p,k){
    let x=cx+11,z=cz-31,y=height(x,z);
    select(x,z);
    shadow(x+2,z+4,12,10,.54);
    box(x,y+3,z-3,17,12,11,p[7],0,0,0,1,0);
    for(let [a,b,h,c] of [[.0,17.65,2.63,p[4]],[1.42,17.89,.33,slate],[1.75,17.83,.29,cream],[7.83,17.56,.24,brass],[8.2,17.86,.5,slate],[8.54,18.05,.25,cream],[8.9,18.07,.6,p[4]],[9.32,18.28,.28,gold]]){
      box(x,y+a,z-3,b,h,11+(b-17)*.82,c,0,0,0,1,c===gold||c===brass?255:0);
    }
    for(let i=-5;i<=5;i++){
      let u=x+i*1.51;
      box(u,y+7.55,z+2.56,.49,1.57,.69,p[4],0,0,0,1,0);
      box(u,y+8.02,z+2.62,.58,.36,.91,cream,0,0,0,1,0);
      for(let d of [-1,1]){
        box(u,y+9.99,z-3+d*5.51,.9,1.36,1.01,p[7],0,0,0,1,0);
        box(u,y+10.59,z-3+d*5.51,1.08,.35,1.15,p[4],0,0,0,1,0);
      }
    }
    // The lords of the Cinder Reach keep spearpoints over the lintel.
    if(k===6||k===3||k===7)for(let i=-3;i<=3;i++){
      let u=x+1.5*i;
      part(oct,u,y+11.19,z+2.47,.46,k===6?2.16:1.34,.48,k===6?slate:p[5],0,-.063*i,0,1.96);
    }
    for(let i of [-1,1]){
      block(x+4.5*i,z-2,5.9);spire(x+i*8.33,z+2,2.44,11.1+(i>0?2:0),p,true,y);
      spire(x+i*5,z-7,1.82,i>0?17:14,p,k!==6,y);
    }
    spire(x,z-2,3.21,15.7+(k===7?6:0),p,true,y);
    select(x,z);
    // A layered pointed portal with a double oak gate beneath the arms.
    for(let [u,v,h,c,kind] of [[2.64,5.73,8.09,slate,0],[2.79,5.32,7.86,p[4],0],[2.89,4.72,7.49,cream,0],[3.02,4.22,7.1,slate,0],[3.12,3.8,6.88,bark,64],[3.19,3.54,6.5,0x99552a,64]]){
      lancet(x,y-.49,z+u,v,h,0,c,kind);
    }
    for(let i=-5;i<=5;i++){
      let h=5.77-.244*abs(i);
      box(x+i*.31,y+h*.5,z+3.21,i===0?.132:.055,h,.051,i===0?slate:bark);
    }
    for(let i of [-1,1]){
      for(let v of [.69,2.79,4.09]){
        box(x+.966*i,y+v,z+3.304,1.62,.181,.075,slate);
        for(let w of [.337,1.23])part(oct,x+w*i,y+v,z+3.39,.093,.097,.075,gold);
      }
      part(oct,x+.33*i,y+2,z+3.381,.2,.269,.16,brass);
      const u=x+i*2.57;
      turn(u,y,z+2.86,[[-1,.53],[1.61,.524,p[4],0],[1.77,.52,gold],[1.94,.393,slate,0],[4.54,.354,cream,0],[4.81,.537,p[4],0],[5.01,.51,brass],[5.38,.21,slate]],8,.24);
      pennant(x+i*4.25,y+5.1,z+3.28,2.01,4.79,p);
      for(let j=0;j<3;j++)box(x+i*(2.18-.6*j),y+5.49+.71*j,z+2.963,.604,.976,.364,p[4],0,i*(.39+.33*j),0,1.3,0);
    }
    part(oct,x,y+7.61,z+3.279,.65,1,.45,gold,0,0,0,1.55);
    part(oct,x,y+7.61,z+3.505,.378,.61,.37,p[5],0,0,0,2.41);
    for(let i=0;i<3;i++){
      box(x,y+.1-i*.173,z+3.41+i*.532,5.72+i*.45,.245,1,p[4],0,0,0,1,0);
    }
  }
  function arch(x,z,p,isRuin){
    const y=height(x,z);
    select(x,z);shadow(x,z-1,7,5,.65);
    if(!isRuin){
      // A recessed dark threshold, framed in individually cut keystones.
      for(let i=0;i<15;i++){
        let a=range(-1.5,1.51),r=range(3,6);
        part(rock,x+sin(a)*5,y+range(.2,3.85),z-5-rnd()*3,r,r*.98,r,tint(p[4],range(.49,1.07)),a);
      }
      block(x,z-6,4.25);
      box(x,y+1.45,z-1.09,5.35,4.65,1,0x19152b);
      part(tube,x,y+3.27,z-1.09,2.67,1,2.67,0x19152b,0,0,PI/2);
      for(let i=-2;i<=2;i++)box(x+i,y+1.7,z-.54,.12,4,.13,0x332253);
    }
    let w=isRuin?4.2:3.04,h=isRuin?5.4:3;
    for(let i of [-1,1]){
      let u=x+i*w;
      block(u,z,.91);
      for(let j=0;j<4;j++)box(u,y+(j+.5)*h/4-.26,z,1.35,h*.242+.33,1.82,tint(p[4],j%2?.86:1.19));
      box(u,y+.26,z,2.11,1.55,2.23,slate);
      box(u,y+h,z,1.6,.38,2.1,brass);
      part(oct,u,y+2.1,z+.94,.33,.69,.21,p[5],0,0,0,2.5);
      if(isRuin){
        for(let j of [-1,1]){
          let xx=x+j*8.4,zz=z+i*7.9,hh=range(2,6);
          part(tower,xx,height(xx,zz)+hh/2-.6,zz,.98,hh+1,.98,p[4]);
          part(tube,xx,height(xx,zz)+hh-.12,zz,1.21,.56,1.21,slate);
          shadow(xx,zz,2.1,2);
        }
      }
    }
    for(let i=-5;i<=5;i++){
      let a=i*PI/11;
      box(x+sin(a)*w,y+h+cos(a)*w,z,w*.302,i===0?1.97:1.48,1.78,i===0?gold:tint(p[4],i%2?.86:1.25),0,-a);
    }
    part(oct,x,y+h+w,z+.96,.59,1,.42,p[5],0,0,0,2.3);
  }
  const kit={scene,height,road,select,block,shadow,box,part,line,turn,tri,face,blade,lancet,pennant,lamp,mill,foliage,lamplight,mix,tint,
    cobble:(...a)=>cobble(...a),shapes:{cube,oct,rock,tube,spike},setLod:v=>{lod=v},setFabric:v=>{fabric=v}};
  for(let k=0;k<8;k++){
    let [x,z]=centres[k],p=palette[k];
    // Sunvale has its own town. The other seven regions share a keep.
    if(k===0){buildSunvale(kit,p);continue}
    castle(x,z,p,k);
    cottage(x-16,z+8,p,.72,1.13);
    cottage(x+16,z+10,p,-.54,.94);
    cottage(x-20,z-6,p,1.69,.9);
    cottage(x+22,z-5,p,-1.84,1.16);
    cottage(x+11,z+26,p,-1.79,.75);
    if(k%2===0)mill(x-20,z-27,p);
    else spire(x-20,z-27,3,15,p,k!==5);
    if(k===0||k===7){
      spire(x-9,z-12,2.28,9.1,p,false);
      let y=height(x-9,z-12);
      pennant(x-9,y+4.44,z-9.62,1.86,3.86,p);
      turn(x-9,y,z-12,[[9.06,.12],[13.67,.063,brass]],5);
      const wave=(u,v)=>[x-9+u*3.1,y+13.51-v*1.24+.12*sin(u*8),z-12+.31*sin(u*6)];
      for(let f=0;f<6;f++){
        let a=f/6,b=(f+1)/6;
        let A=wave(a,1),B=wave(b,1),C=wave(b,0),D=wave(a,0);
        face(A,B,C,D,p[5]);face(B,A,D,C,p[5]);
      }
      blade(wave(1,1),wave(1.43,1),wave(1,.49),gold);
      blade(wave(1,.5),wave(1.39,0),wave(1,0),gold);
    }
    for(let d of [-1,1]){
      lamp(x+4.5*d,z+20,p,1.1);
      lamp(x+27*d,z-4.3,p,.9);
    }
    arch(x-46,z-45,p,false);arch(x+46,z-45,p,true);
  }
  // Branches are tapered tubes between arbitrary points. Each ring carries
  // different values for bark facing the sun, side-light and rim.
  function branch(start,end,wa,wb,tone,count=5,lo=.52,hi=1.23,kind=64){
    const [x,y,z]=start,[u,v,w]=end;
    let dx=u-x,dy=v-y,dz=w-z,r=hypot(dx,dz)||.0001;
    let ct=dx/r,st=dz/r,le=hypot(r,dy),dd=r/le,c=dy/le;
    if(abs(dx)+abs(dz)<1e-6){ct=1;st=0}
    let a,b,l;
    for(let j=0;j<=count;j++){
      const theta=j*TAU/count,k=cos(theta),s=sin(theta);
      const ex=s*c*ct-k*st,ey=-dd*s,ez=s*c*st+k*ct;
      const aa=[x+wa*ex,y+wa*ey,z+wa*ez],bb=[u+wb*ex,v+wb*ey,w+wb*ez];
      const m=.94-.44*ex-.26*ez+.22*ey;
      if(j>0){
        tri(a,aa,bb,tone,kind,l*lo,m*lo,m*hi);tri(a,bb,b,tone,kind,l*lo,m*hi,l*hi);
      }
      a=aa;b=bb;l=m;
    }
  }
  // Folded sprays and twisting ivy are kept in the nearest detail level.
  // Two independent curves describe a stem's sweep and the central vein.
  function leaflet(P,a,w,h,tip,tone,double=false){
    const [x,y,z]=P,dx=sin(a),dz=cos(a);
    const at=(u,v,r)=>[x+dx*r+dz*u,y+v,z+dz*r-dx*u];
    const L=at(-w,h*.46,tip*.33),R=at(w,h*.37,tip*.42),C=at(0,h*.68,tip*.47),E=at(0,h,tip);
    const leaf=double?tri:blade;
    leaf(P,L,C,tone,192,.41,.83,1.12);leaf(L,E,C,tone,192,.84,1.17,1.19);
    leaf(P,C,R,tone,192,.41,.96,.71);leaf(R,C,E,tone,192,.74,1.06,1.17);
  }
  function climbingIvy(x,y,z,u,v,s,p,k){
    lod=2;
    const phase=x*2.412,at=t=>{
      let a=t*9.41+phase,q=s*(.514-.137*t);
      return [x+(u-x)*t+sin(a)*q,y+s*t*2.17,z+(v-z)*t+cos(a)*q];
    };
    const green=mix(p[2],p[3],.45),light=mix(p[3],0xd1ee5b,k===0?.19:.024);
    let last=at(.03);
    for(let j=1;j<=32;j++){
      const t=j/32,a=9.41*t+phase,A=at(t);
      branch(last,A,.042*s,.045*s,p[2],4,.92,1.24,192);last=A;
      const dir=a+(j%2===0?.53:-.59);
      leaflet(A,dir,s*(.131+.045*cos(t*14)),s*(-.11+.17*sin(j*2.39)),s*(.27+.09*cos(t*27)),j%3?green:light);
      if(j%5===1){
        const color=j%2?0xffb65c:0xffefe1;
        part(oct,A[0]+sin(a)*s*.14,A[1]+.038,A[2]+cos(a)*s*.14,s*.079,s*.107,s*.089,color,a,.44,.3,1.35);
      }
    }
    lod=0;
  }
  function fern(x,z,s,p){
    select(x,z,1);lod=2;
    const y=height(x,z)-.034;
    const tip=mix(p[3],p[1],.318),green=mix(p[2],p[3],.356);
    for(let j=0;j<5;j++){
      const a=TAU*(j/5+x*.09),dx=sin(a),dz=cos(a),h=s*(.58+.25*cos(3.79*j));
      const at=(t,u=0)=>[x+s*(dx*t+dz*u),y+h*(2.46*t-1.81*t*t),z+s*(dz*t-dx*u)];
      for(let l=0;l<5;l++){
        const t=l/5,b=(l+1)/5;
        face(at(t,-.017),at(t,.017),at(b,.012),at(b,-.012),green,192,.46+t*.63,.94);
        if(!l)continue;
        for(let d of [-1,1]){
          const w=d*(.272-.182*t);
          tri(at(t),at(t+.158,w),at(b),j%2===0?tip:green,192,.33+t*.53,1.42,.75+t*.33);
          tri(at(t+.158,w),at(t+.236,.759*w),at(b),tip,192,.97,1.17,.71);
        }
      }
    }
    shadow(x,z,s,s,.32);lod=0;
  }
  // Small masses of overlapping leaves, with warmer shoulders and darker
  // hanging tips. Broad leaflets change the outline when viewed from below.
  function foliage(x,y,z,w,h,d,shadowTone,lightTone,count=7,fringe=0){
    const phase=rnd()*TAU,top=[x+.14*w,y+.85*h,z-.17*d],base=[x,y-.61*h,z+.03*d];
    const points=[];
    for(let i=0;i<count;i++){
      let a=TAU*i/count+phase,dx=sin(a),dz=cos(a),r=range(.83,1.18),v=range(-.1,.16);
      const hi=.92-.28*dx-.19*dz,lo=.63-.182*dx-.12*dz;
      points.push({
        top:[x+dx*w*.72*r,y+(.47+v)*h,z+dz*d*r*.72],
        edge:[x+dx*w*r,y+(v-.161)*h,z+dz*d*r],hi,lo
      });
    }
    for(let i=0;i<count;i++){
      let a=points[i],b=points[(i+1)%count];
      tri(base,b.edge,a.edge,shadowTone,192,.31,b.lo,a.lo);
      tri(a.edge,b.edge,b.top,shadowTone,192,a.lo,b.lo,b.hi*1.31);
      tri(a.edge,b.top,a.top,shadowTone,192,a.lo,b.hi*1.31,a.hi*1.31);
      tri(a.top,b.top,top,lightTone,192,a.hi,b.hi,1.4);
    }
    lod=1;
    for(let j=0;j<fringe;j++){
      const a=phase+TAU/1.618*j,dx=sin(a),dz=cos(a);
      let v=range(-.48,.48),r=1-.52*abs(v),light=v>.05||rnd()>.67,shade=light?lightTone:shadowTone;
      const at=(u,dy,t)=>[x+w*((t+r)*dx-u*dz),y+(v+dy)*h,z+d*((t+r)*dz+u*dx)];
      let w1=range(.105,.28),h1=range(.09,.39),f=range(.23,.37),l=range(.8,1.41)-dx*.42;
      const t=at(range(-.14,.14),-h1,f),basePoint=at(0,.214,-.063),ridge=at(.039,.068,f*.72);
      const L=at(-w1,.04,.079),R=at(w1*.9,.038,.095);
      blade(L,basePoint,ridge,shade,192,l*.51,l,l*.96);
      blade(L,ridge,t,shade,192,l*.52,l,l*.68);
      blade(basePoint,R,ridge,shade,192,l,l*.71,l*.82);
      blade(R,t,ridge,shade,192,l*.68,l*.52,l*.79);
      // Smaller, curled leaflets along the outside edge of old trees.
      if(fringe>=9){
        lod=2;
        if(j%3===0&&count===7&&w<1.34){
          const berry=at(.113,.093,.269);
          const tone=j%2===0?0xffc846:0xff7386;
          for(let u=-1;u<=1;u++){
            part(oct,berry[0]+u*.073,berry[1]+(u===0?0:.086),berry[2]+u*.032,.058,.07,.074,tone,a,.051,.13,1.48);
          }
        }
        for(let j=-1;j<=1;j++){
          const b=(j+.2)*.088,h=.12*sin(j*9.14+a)-.13,tint=j===0?shade:lightTone;
          const A=at(.55*b,.054,.068),B=at(b-.06,h+.066,.22),
            C=at(b*1.68,h-.064,.312),D=at(b+.052,h+.068,.202);
          blade(A,B,C,tint,192,.32*l,.82*l,l*.665);
          blade(A,C,D,tint,192,.3*l,l*.723,l*.562);
        }
        lod=1;
      }
    }
    lod=0;
  }
  function firTree(x,y,z,s,p,k,major){
    const high=major?5:4,n=major?13:8,phase=rnd()*TAU;
    for(let band=0;band<high;band++){
      const q=band/(high-1),w=s*(1-q*.58)*2.2,low=y+(1.4+q*5.7)*s;
      const green=mix(p[2],p[3],.032+q*.51),blue=mix(p[2],0x193863,.35);
      const apex=[x,low+(4.7-q*1.71)*s,z],core=[x,low+.51*s,z];
      let points=[];
      for(let i=0;i<n;i++){
        let a=TAU*i/n+q*1.93+phase,dr=range(.88,1.11)*w,dc=cos(a),ds=sin(a),z0=range(-.25,.47);
        points.push({a:[x+ds*dr,low+z0*s,z+dc*dr],b:[x+ds*dr*.54,low+(1.26+.42*z0)*s,z+dc*dr*.54],l:1.04-.31*ds-.23*dc});
      }
      for(let i=0;i<n;i++){
        const A=points[i],B=points[(i+1)%n];
        let a=TAU*(i+.5)/n+q*1.93+phase,dr=range(.98,1.13)*w;
        const twig=[x+sin(a)*dr,low+range(-.36,.02)*s,z+cos(a)*dr],l=range(.73,1.13);
        tri(core,B.a,A.a,blue,192,.18,B.l*.7,A.l*.7);
        tri(A.a,twig,A.b,green,192,A.l,l,A.l*.67);
        tri(twig,B.b,A.b,k===2?0xcaedff:green,192,l*.58,B.l*.8,A.l*.8);
        tri(twig,B.a,B.b,green,192,l,B.l,B.l*.67);
        tri(A.b,B.b,apex,k===2?0xedfdff:green,192,A.l,B.l,band===high-1?1.57:.41);
        tri(A.a,B.a,twig,blue,192,.47,.55,.84);
      }
    }
  }
  function tree(x,z,s,p,k,fir=false,major=false){
    let y=height(x,z),u=x+s*range(-.16,.16),v=z+s*range(-.18,.18);
    select(x,z);shadow(x+s*.5,z+s*.4,2.71*s,2.64*s,.63);
    shadow(x,z,1.56*s,1.5*s,.71);
    if(major){
      block(x,z,.52*s);
      for(let j=0;j<18;j++)shadow(x+s*range(-.76,4.72),z+s*range(.68,5.31),range(.6,1.62)*s,range(.62,1.93)*s,range(.22,.5));
    }
    const tintBark=k===2?0x6e4d3c:k===3?0x453553:k===7?0x94513b:k===5?0x59362b:0x78412f;
    const foot=[x,y-.28*s,z],trunk=[u,y+2.11*s,v],crown=[x+.08*s,y+(fir?7.66:4.99)*s,z-.092*s];
    branch(foot,trunk,.49*s,.311*s,tintBark,major?9:5,.39,1.13);
    branch(trunk,crown,.311*s,.12*s,tintBark,major?9:5,1.13,.59);
    if(major){
      for(let j=0;j<7;j++){
        let a=j*TAU/7,px=x+sin(a)*s*1.3,pz=z+cos(a)*s*1.3;
        branch([px,height(px,pz)-.18*s,pz],[x+.14*s*sin(a),y+s*range(.52,1.22),z+.14*s*cos(a)],.28*s,.304*s,tintBark,5,.32,1.05);
      }
      for(let j=0;j<12;j++){
        let a=j*TAU/12,px=sin(a),pz=cos(a);
        const at=(low,r,d)=>[x+(u-x)*low+s*(r*px+d*pz),y+low*2.11*s,z+(v-z)*low+s*(pz*r-px*d)];
        blade(at(.1,.49,0),at(.23,.46,.071),at(.91,.331,.046),j%2?bark:0x975837,64,.71,.68,1.26);
      }
    }
    if(major&&!fir)climbingIvy(x,y,z,u,v,s,p,k);
    if(fir){firTree(x,y,z,s,p,k,major);return}
    const leaf=mix(p[2],p[3],range(.31,.63)),broad=k===4?1.44:k===5?1.13:1;
    const n=major?7:4,phase=rnd()*6.28;
    for(let i=0;i<n;i++){
      const a=phase+TAU*i/n,dx=sin(a),dz=cos(a);
      const b=1.28*s*range(.72,1.17),r=(major?2.54:1.91)*s*broad*range(.73,1.04);
      const joint=[u+b*dx,y+s*range(2.69,3.34),v+b*dz];
      const tip=[x+r*dx,y+s*range(3.9,5.17),z+r*dz];
      const shade=mix(p[2],leaf,.42+.31*dx);
      branch(trunk,joint,.239*s,.153*s,tintBark,major?6:4,.98,.84);
      branch(joint,tip,.15*s,.058*s,tintBark,major?6:4,.9,.71);
      const l=mix(leaf,p[3],.37+rnd()*.57);
      if(major){
        const leafGold=mix(l,k===0?0xefbe40:p[8],k===0?.35:.21);
        const backlit=mix(leaf,l,.437);
        // Short trailing sprays trace the lower canopy and catch the light.
        lod=2;
        for(let j=0;j<3;j++){
          let g=a+(j-1)*.64,q=sin(g),b=cos(g);
          let root=[tip[0]+q*s*1.19,tip[1]-.26*s,tip[2]+b*s*1.18];
          let end=[tip[0]+q*s*1.89,tip[1]-s*(.88+.37*sin(14.9*i+3.71*j)),tip[2]+b*s*1.89];
          branch(root,end,.032*s,.017*s,bark,3);
          for(let f=0;f<5;f++){
            const R=f*.25;
            let P=[root[0]*(1-R)+end[0]*R,root[1]*(1-R)+end[1]*R,root[2]*(1-R)+end[2]*R];
            leaflet(P,g+(f%2===0?.772:-.86),s*(.147-.04*R),-(.17+.213*R)*s,.379*s,f%3===0?leafGold:backlit);
          }
        }
        lod=0;
      }
      foliage(...tip,s*broad*1.8,1.49*s,1.77*s,shade,l,major?8:5,major?14:1);
      if(major){
        let tx=tip[0]-dz*.94*s,tz=tip[2]+dx*.94*s;
        let b=[tx,tip[1]+.82*s,tz];
        branch(joint,b,.116*s,.078*s,bark,5);
        foliage(...b,1.54*s,1.48*s,1.54*s,leaf,l,7,10);
        if(k===5||k===3||k===7)for(let j=0;j<4;j++){
          const A=tip[0]+dx*s*1.1+range(-.67,.67),B=tip[2]+dz*s+range(-.67,.67);
          const top=[A,tip[1]-.26*s,B],end=[A-.16*s,tip[1]-range(1.2,2.98)*s,B+.32*s];
          branch(top,end,.115*s,.031*s,k===5?p[3]:mix(l,p[8],.48),4,.67,1.78,192);
        }
      }
    }
    foliage(x,y+5.93*s,z,2.47*s*broad,(k===4?1.36:2.2)*s,2.54*s,leaf,p[3],major?10:6,major?24:3);
  }
  function stone(x,z,s,p,k){
    select(x,z);
    let y=height(x,z);
    shadow(x,z,1.35*s,1.28*s,.5);
    if(k===3||k===6||k===7){
      for(let i=-1;i<=1;i++){
        let h=range(1.8,3.5)*s;
        part(oct,x+i*.59*s,y+h*.27,z+.74*s*abs(i),.61*s,h*.91,.68*s,
          i===0?p[5]:mix(p[5],p[4],.35),0,-i*.38);
      }
    }
    part(rock,x,y+.14*s,z,s,range(.66,1.31)*s,s,tint(p[4],range(.74,1.11)),range(0,4),range(-.29,.25));
    part(rock,x+s*.89,y,z+.47*s,s*.78,s*.55,s*.66,tint(p[4],1.1),.4);
    if(k===2)part(rock,x,y+.82*s,z,s,.61*s,s,0xe7f7ff);
  }
  // Obstacles stay clear of quest staging areas and both bridge approaches.
  const clearings=[[53,11,6],[-32,-62,6],[8,58,6],[-57,-9,6],[38,35,4],[-48,42,5],[24,-22,3],[-26,22,3]];
  for(let j=3;j<25;j++){
    let a=j*2.4,r=19+j*2.13;
    clearings.push([sin(a)*r,cos(a)*r,2.5]);
  }
  let town=false;
  function wild(u,v){
    if(hypot(u,v)<=31||hypot(abs(u)-46,v+43)<=13)return false;
    if(abs(u)<17&&v>25&&v<44||abs(u-11)<13&&v<-22&&v>-44)return false;
    for(let [x,z,r] of clearings)if((x-u)**2+(z-v)**2<r*r)return false;
    if(town)for(let [x,z,r] of townClear)if((x-u)**2+(z-v)**2<r*r)return false;
    return true;
  }
  for(let k=0;k<8;k++){
    let [cx,cz]=centres[k],p=palette[k];
    town=k===0;
    for(let i=0;i<158;i++){
      let u=range(-83,83),v=range(-83,83),x=cx+u,z=cz+v;
      if(road(x,z)<5.7||!wild(u,v)||shore(x,z)<12||inBasin(x,z)<2.23)continue;
      let chance=rnd(),s=range(.69,1.61);
      if(chance<(k===6?.76:k===4?.51:.215))stone(x,z,s*1.19,p,k);
      else tree(x,z,s,p,k,k===2||rnd()<.35);
    }
    if(town){
      // Oaks behind the gate wall and orchard rows frame the approach.
      for(const [u,v,q,big] of [[-13.5,40,1.5,true],[15.5,40.5,1.5,true],[-9.5,21.5,1.05,false],[29.5,2.2,1.3,false],[-28,1.5,1.2,false],[-3,-23,1,false],[-12.5,48,1.2,false],[13.5,51,1.25,false],[27,-19,1.3,true],[-8.5,-29,1.2,false]])tree(cx+u,cz+v,q,p,k,false,big);
    }else for(let d of [-1,1]){
      tree(cx+d*9.17,cz+21.87,k===2?1.17:1.43,p,k,k===2,true);
      tree(cx+d*24,cz+12,1.43,p,k,false,false);
      tree(cx+d*17.52,cz-14.5,1.17,p,k,true,true);
      tree(cx+d*13,cz+36,1.55,p,k,false,false);
      tree(cx+d*8.5,cz+45,1.1,p,k,true);
      for(let j=0;j<5;j++){
        let x=cx+d*range(4.5,8),z=cz+range(24,27.8);
        select(x,z,1);
        foliage(x,height(x,z)+.33,z,1.12,.87,1.02,mix(p[2],p[3],.15),mix(p[2],p[3],range(.39,.91)),7,9);
        shadow(x,z,1.4,1.2,.4);
      }
    }
    // Silver bark and jewel gardens around the keeper's threshold.
    if(!town)for(let i=0;i<11;i++){
      let a=TAU*i/11,t=range(7.1,9.2),x=cx-46+cos(a)*t,z=cz-45+sin(a)*t;
      if(z<cz-44||x<cx-52)tree(x,z,range(.82,1.53),p,k,true);
    }
    for(let i=0;i<96;i++){
      let u=range(-77,77),v=range(-77,77),x=u+cx,z=v+cz;
      if(abs(x)<26||road(x,z)<4.25||!wild(u,v)||inBasin(x,z)<1.55)continue;
      select(x,z);shadow(x,z,1.59,1.55,.29);
      foliage(x,height(x,z)+.18,z,range(.61,1.16),range(.5,1.12),.92,p[2],mix(p[2],p[3],range(.36,.89)),5,2);
    }
  }

  // Split rails follow the grade between hand-hewn posts, interrupted where
  // the road meets each cottage. The short rails do not impede movement.
  function fence(x,z,u,v,n){
    let prev;
    for(let i=0;i<=n;i++){
      let X=x+(u-x)*i/n,Z=z+(v-z)*i/n,Y=height(X,Z),f=range(.86,1.03);
      select(X,Z);shadow(X,Z,.94,.95,.39);
      turn(X,Y,Z,[[-.36,.175],[.22,.173,bark,64],[.77*f,.136,0xa35831,64],[.812*f,.16,slate],[.9*f,.161,slate],[.917*f,.17,brass],[1.075*f,.132,0x9d5937,64],[1.225*f,.036,0xb36a39,64]],5,.3);
      if(prev){
        for(let j of [.34,.714]){
          line([prev[0],prev[1]+j*prev[3],prev[2]],[X,Y+j*f,Z],j<.7?.117:.15,j<.7?0x803b2b:0xa85d36);
        }
        shadow((X+prev[0])*.5,(Z+prev[2])*.5,.9,.919,.21);
      }
      prev=[X,Y,Z,f];
    }
  }
  // Each weathered paving stone sits flush on the terrain plane. A narrow
  // bevel gives the sun a highlight along broken edges.
  function cobble(x,z,w,d,tone){
    select(x,z,1);
    const X=range(-.13,.13),Z=range(-.12,.12),center=[x+X*w,height(x,z)+.060,z+Z*d];
    let last,low,top;
    const n=6;
    const R=range(.32,.65);
    for(let i=0;i<=n;i++){
      let a=i*TAU/n+R,dx=sin(a),dz=cos(a),
        u=dx*w*(i===0||i===n?.94:range(.83,1.05)),v=dz*d*(i===0||i===n?.91:range(.8,1));
      let foot=[x+u,height(x+u,z+v)+.003,z+v];
      let high=[x+u*.86,height(x+u*.86,z+v*.86)+.038,z+v*.86];
      let m=.899-.18*dx-.105*dz;
      if(i>0){
        tri(center,last,high,tone,0,1.02,top,m);
        tri(low,foot,high,tone,0,.38,.45,m*m);
        tri(low,high,last,tone,0,.38,m*m,top*top);
      }
      last=high;low=foot;top=m;
    }
  }
  function trail(cx,cz,p,k){
    const track=v=>cx+4*sin(v*PI/90)**2*sin((v+cz)*.057);
    for(let j=0;j<62;j++){
      let v=-6+j*.78,h=v>6?.47:.93;
      for(let i=-2;i<=2;i++){
        if(rnd()>(v>34?.16:i===0?h*.68:h))continue;
        let x=track(v)+(i+(j%2)*.46-.21)*.884+range(-.044,.044),z=cz+v+range(-.064,.064);
        const t=mix(p[4],k===2?0xd2e3e8:0xf1c084,range(.39,.86)),f=(v>8?range(.42,1):1);
        cobble(x,z,range(.399,.482)*f,range(.41,.49)*f,t);
      }
    }
    for(let j=0;j<124;j++){
      let v=range(4,43),u=track(v)+range(.88,2.56)*(j%2?1:-1),z=cz+v,s=range(.037,.16);
      select(u,z,1);
      part(rock,u,height(u,z)-.008,z,s,.396*s,.657*s,mix(p[4],0xf4c588,range(.35,.88)),rnd()*PI,0,.11,1.28);
    }
  }
  function blossom(x,y,z,f,tone,spike=false){
    const e=range(-.27,.27)*f,a=x+e,b=y+f*range(.84,1.21),c=z+f*range(-.1,.144);
    tri([x-.049*f,y,z],[x+.049*f,y,z],[a,b,c],0x699734,192,.46,.6,1.27);
    if(spike){
      for(let i=0;i<5;i++){
        let r=.166*f*(1-.094*i);
        part(oct,a+e*i*.31,b+i*.185*f,c,r,.198*f,r,tone,0,-e,.11,1.23+i*.19);
      }
      return;
    }
    const phase=rnd()*TAU;
    for(let i=0;i<5;i++){
      let angle=phase+TAU*i/5,q=sin(angle),r=cos(angle);
      let pt=(d,t,h)=>[a+f*(d*q+t*r),b+f*(h-.57*(d*r-t*q)),c+f*(d*r-t*q)];
      const A=pt(0,0,0),B=pt(.195,-.109,.064),C=pt(.273,0,.116),D=pt(.195,.109,.071);
      tri(A,B,C,tone,255,.72,1.24,1.91);tri(A,C,D,tone,255,.73,1.91,1.34);
    }
    part(oct,a,b+.036*f,c,.091*f,.099*f,.091*f,0xffac11,0,0,.17,1.79);
  }
  // Two-sided tapered meadow leaves. Larger clumps by the road get folded
  // leaves, seed heads and small flowers with cupped petals.
  function grass(x,z,f,p,bloom,rich=false){
    if(inBasin(x,z)<1.06)return;
    let y=height(x,z)-.051;
    select(x,z,1);
    const c=mix(p[2],p[3],range(.31,.92)),tip=mix(p[1],cream,.16);
    let n=rich?7:4;
    for(let j=0;j<n;j++){
      let a=TAU*j/n+range(-.42,.42),dx=sin(a),dz=cos(a),reach=f*range(.42,1.13),rise=f*range(.55,1.2);
      let at=(t,v,u)=>[x+t*dx+u*dz,y+v,z+t*dz-u*dx];
      let w=range(.078,.136)*f,end=at(reach,rise,0),A=at(.163*f,0,-w),B=at(.163*f,0,w);
      if(rich){
        let M=at(reach*.47,rise*.694,-w*.62),N=at(reach*.47,rise*.694,w*.65);
        face(A,B,N,M,c,192,.44,1.19);
        tri(M,N,end,tip,192,.71,.74,1.34);
      }else{
        tri(A,B,end,c,192,.37,.58,1.89);
      }
    }
    if(bloom){
      lod=2;
      const tone=pick([p[8],0xfff8eb,p[8],0xff8461,0xcda1ff]);
      blossom(x,y,z,f,tone,rich&&rnd()>.74);
      if(rich)blossom(x-.29*f,y,z-.163*f,.731*f,tone);
      lod=0;
    }
  }
  for(let k=0;k<8;k++){
    let [cx,cz]=centres[k],p=palette[k];
    if(k)trail(cx,cz,p,k);
    for(let d of k?[-1,1]:[]){
      fence(cx+d*4.38,cz+24.21,cx+d*5.28,cz+31.88,4);
      for(let j=0;j<9;j++)fern(cx+d*(4.62+.551*sin(j*3.74)),cz+21.33+j*1.26,.749+.163*cos(j*3.26),p);
      for(let j=0;j<6;j++)fern(cx+d*(8.36+1.88*sin(j*1.75)),cz+23.34+1.61*cos(j*1.75),.86,p);
      fence(cx+d*5.54,cz+17.31,cx+d*11.34,cz+17.05,3);
      // A scattered front row of tall wildflowers frames the play camera.
      for(let j=0;j<15;j++){
        let z=cz+31.35+.68*cos(j*6.813);
        let x=cx+d*(3.33+.46*sin(j*8))+2.08*sin(z*.057);
        const f=.36+.089*sin(j*1.17);
        grass(x,z,f,p,j%3===0,true);
      }
      for(let i=0;i<98;i++){
        let u=range(2.81,5.83),v=range(17.65,32.85);
        if(i%5===0){u=range(2.4,4);v=range(26.17,31.91)}
        let x=cx+u*d,z=cz+v;
        if(road(x,z)<2.36)continue;
        const f=range(.179,.491)*(u>4.21?1.34:1);
        grass(x,z,f,p,rnd()<.46,true);
      }
    }
    for(let i=0;i<797;i++){
      let x=cx+range(-86,86),z=cz+range(-86,86);
      if(shore(x,z)<6||road(x,z)<2.9)continue;
      let tuft=rnd()<.076;
      for(let j=0;j<3;j++)grass(x+range(-.67,.67),z+range(-.67,.67),range(.24,.64),p,tuft);
    }
    for(let i=0;i<340;i++){
      let v=range(-58,64),d=rnd()<.5?1:-1,x=cx+d*range(1.74,4.87)+4*sin(v*PI/90)**2*sin((v+cz)*.057),z=cz+v;
      if(i%4!==0){if(road(x,z)>2.29)grass(x,z,range(.2,.56),p,rnd()<.42)}
      else{
        select(x,z,1);
        let s=range(.078,.27);
        part(oct,x,height(x,z),z,s,.31*s,s*.67,mix(p[4],cream,.4));
      }
    }
  }
  for(let z of [-90,90]){
    let p=palette[z<0?3:6];
    select(0,z);
    box(0,2.61,z,37,1.02,8.66,slate);
    for(let i=-18;i<=18;i++)box(i,3,z,.98,.3,8.75,i%2===0?0xb78b62:0xb68452);
    for(let q of [-1,1]){
      box(0,4.13,z+q*4.27,37,.26,.27,wood);
      box(0,3.65,z+q*4.27,37,.21,.22,wood);
      for(let i=-18;i<=18;i+=6){
        part(tube,i,1.41,z+q*4.27,.58,6.66,.58,p[4]);
        part(tube,i,4.7,z+q*4.27,.69,.43,.69,brass);
        part(oct,i,5.26,z+q*4.27,.36,.67,.36,p[5],0,0,0,1.7);
      }
      for(let i of [-19,19])spire(i,z+q*6.48,2.13,8.5,p);
    }
  }

  // A broken ridge on each side of the northern pass, with a colour break
  // halfway up the rock face. Its lower slopes are part of the walkable land.
  function mountain(x,y,z,w,h,tone,snow){
    select(x,z);
    // Each spur has its own height and snow line. A single lifted summit
    // avoids the pinched, identical silhouettes of regular geometric cones.
    const n=w<17?9:13,phase=range(0,TAU),dx=range(-.39,.39)*w,dz=range(-.19,.19)*w;
    const head=[x+dx,y+h,z+dz],ridge=[];
    for(let j=0;j<n;j++){
      const a=phase+TAU*j/n,si=sin(a),co=cos(a),f=range(.67,1.18);
      const at=(r,t,a=0)=>[x+t*dx+(si*r+co*a)*w*f,y+h*t,z+t*dz+(co*r-si*a)*w*f*.75];
      let top=range(.54,.81),shade=.84-.4*si-.18*co;
      ridge.push({bottom:at(1.15,-.19),mid:at(.68,range(.23,.43),range(-.1,.1)),top:at(.74*(1-top)+.11,top,.055),
        tip:at(range(.063,.199),range(.863,.939),-.034),shade});
    }
    for(let i=0;i<n;i++){
      let A=ridge[i],B=ridge[(i+1)%n],l=A.shade*(i%2?.94:1.13);
      const faceTone=snow?0xe8f7ff:mix(tone,0xb7d5f2,.22);
      face(A.bottom,B.bottom,B.mid,A.mid,tone,0,l*.29,l*.78);
      face(A.mid,B.mid,B.top,A.top,tone,0,l*.711,l);
      tri(A.top,B.top,A.tip,faceTone,0,l*.7,l*.785,l);
      tri(A.tip,B.top,B.tip,faceTone,0,l,l*.73,l*.964);
      tri(A.tip,B.tip,head,faceTone,0,l*.936,l*1.17,l*1.2);
    }
  }
  for(let i=0;i<83;i++){
    let x=range(-406,406),z=(i%2===0?1:-1)*range(198,245);
    mountain(x,-9,z,range(17,42),range(21,67),pick([0x7197b4,0x568398,0x857da8]),i%3!==0);
  }
  for(let q of [-1,1])for(let i=0;i<18;i++)mountain(q*range(384,416),-6,range(-193,193),range(20,47),range(22,59),0x6593a8,i%2!==0);
  for(let k=0;k<8;k++){
    let [cx,cz]=centres[k],p=palette[k];
    for(let d of [-1,1]){
      for(let i=0;i<6;i++){
        let x=cx+d*range(28,68),z=cz-(k===0||k===1||k===6||k===7?range(92,102):range(102,132));
        if(shore(x,z)<6&&abs(z)<180)continue;
        let w=range(7.65,15.5),h=range(12,34);
        mountain(x,height(x,z)-4.5,z,w,h,p[4],k===0||k===2||k===7);
        if(abs(z)<174)block(x,z,w*.64);
      }
    }
  }
  // An inlaid ring viewed from both sides. The tilt of the orbit and the
  // missing arcs distinguish surviving fragments of the original sky road.
  function orbit(x,y,z,r,w,tilt,twist,tones,gap=0,n=34){
    const c=cos(tilt),s=sin(tilt),u=cos(twist),v=sin(twist);
    function pt(angle,R,depth){
      const X=sin(angle)*R,Y=cos(angle)*R;
      return [x+X*c-(v*Y+depth*u)*s,y+Y*u-depth*v,z+X*s+c*(Y*v+depth*u)];
    }
    for(let i=0;i<n;i++){
      if(gap>0&&(i%gap===0||i%gap===1))continue;
      const a=i*TAU/n,b=(i+1)*TAU/n,q=tones[i%tones.length];
      const A=pt(a,r-w,0),B=pt(b,r-w,0),C=pt(a,r+w,0),D=pt(b,r+w,0);
      for(let side of [-1,1]){
        const E=pt(a,r,w*side),F=pt(b,r,w*side),h=.69+.31*cos(a+.77);
        if(side===1){face(A,B,F,E,q,255,h,h*1.31);face(E,F,D,C,q,255,h*1.7,h)}
        else{face(B,A,E,F,q,255,h,h*1.18);face(F,E,C,D,q,255,h*1.1,h)}
      }
    }
  }
  function fragments(k,x,y,z,p){
    // Shapes follow the history of each keeper.
    const stone=p[4],crystal=p[5];
    if(k===0||k===5){
      // A wind-swept old oak carries the spring above Sunvale.
      const w=k===5?1.61:1;
      const foot=[x-1.36,y-.47,z-.38],knee=[x-1.23,y+2.97*w,z+.19],crown=[x+.24,y+5.46*w,z];
      branch(foot,knee,1.28*w,.81*w,wood,9);branch(knee,crown,.81*w,.56*w,wood,8);
      for(let j=0;j<12;j++){
        const a=TAU*j/12,q=sin(a),r=cos(a);
        const b=[x+q*2.49*w,y+w*range(4.7,6.3),z+r*2.44*w];
        const c=[x+q*4.16*w,y+w*range(6.3,8.64),z+r*3.91*w];
        branch(j%2?crown:knee,b,.412*w,.293*w,wood,5);branch(b,c,.304*w,.18*w,wood,5);
        foliage(...c,2.89*w,2.71*w,2.64*w,k===0?0xa96a16:p[2],k===0?0xffd142:p[3],7,5);
        if(k===5)branch(c,[c[0]-.37,c[1]-6,c[2]],.27,.08,p[3],5,1,.74,192);
      }
      foliage(x-1,y+8.81*w,z,4.13*w,2.84*w,3.44*w,k===0?0xc28213:p[2],k===0?0xffe05e:0xbbff80,9,7);
      if(k===0)orbit(x,y+6.86,z-1.43,7.09,.215,.04,.08,[brass,gold,gold],13,52);
    }else if(k===1||k===6){
      // Kiln chimneys and the furnace's petalled black crown.
      for(let j=0;j<6;j++){
        let a=j*TAU/6,u=x+sin(a)*3.84,v=z+cos(a)*3.1,h=(k===1?8:12)+3.7*sin(j*7.2);
        turn(u,y-.3,v,[[0,1.26],[h*.37,1.08,stone,0],[h*.43,1.26,brass],[h*.5,.92,slate],[h*.86,.71,stone,0],[h*.91,.91,brass],[h,.86,slate],[h+.07,0,0xff8832]],8);
        if(k===6)part(oct,u,y+h+.7,v,.68,2.64,.68,0xff4a12,0,-.22*sin(a),0,2);
      }
      turn(x,y,z,[[0,2.2],[6,1.51,stone,0],[7,1.66,brass],[9,.14,crystal,255,2.32]]);
    }else if(k===2){
      for(let j=-3;j<=3;j++){
        let h=8.3-.86*abs(j)+1.53*cos(j*3.1);
        part(oct,x+j*1.37,y+h*.4,z+cos(j*4)*1.4,1.91,h,1.61,j%2?0x89f1ff:0xd4faff,0,-.144*j,0,1.38);
      }
    }else if(k===3||k===7){
      for(let j=-1;j<=1;j++)orbit(x,y+5.8,z,5.64+j*.49,.214,j*.989,j*.67,[brass,cream,gold],j===0?11:0);
      part(oct,x,y+5.9,z,1.66,4.1,1.66,crystal,0,0,0,3.9);
      for(let j=0;j<9;j++){
        let a=j*TAU/9;
        part(oct,x+sin(a)*7,y+cos(a)*7+5.9,z,.6,1.57,.47,gold,0,-a);
      }
    }else{
      for(let side of [-1,1]){
        let u=x+side*3.1;
        turn(u,y,z,[[-1,1.79],[.66,1.73,stone,0],[1.44,1.18,gold],[8,.74,p[7],0],[8.53,1.57,brass],[9.11,1.46,stone,0],[13,.05,gold]],6);
      }
      orbit(x,y+6.1,z,3.94,.47,0,0,[brass,gold,p[7]]);
      part(oct,x,y+5.9,z,1.45,2.54,1.45,p[5],0,0,0,1.7);
    }
  }

  function spring(k){
    const [x,z]=pools[k],p=palette[k],y=[16,20,18,24,18,18,21,20][k],cz=z-7.23;
    const water=[0x26cff9,0x7de7bf,0xbef8ff,0xbb90ff,0x41ded9,0x33e9bf,0xff520c,0xffdf4c][k];
    const froth=k===6?0xffd42a:k===7?0xfff4be:0xeffdff,riverDark=mix(water,p[2],.57);
    select(x,cz);
    shadow(x+1,cz+4,9,10,.64);shadow(x,cz,6,5,.55);
    const bank=k===6?p[4]:k===2?p[1]:p[3];
    const N=17;
    // A torn shelf of basalt, with suspended boulders and trailing roots.
    turn(x,y,cz,[[-7.51,.02],[-4.76,3.26,slate,0],[-1.43,5.49,p[4],0],[-.74,5.78,p[2],192],[.01,5.24,bank,192],[.06,0,bank,192]],12);
    for(let i=0;i<N;i++){
      let a=i*TAU/N,dx=sin(a),dz=cos(a),r=range(4.84,5.91);
      if(dz>.88)continue;
      const X=x+dx*r,Z=cz+dz*r,depth=range(2.1,4.45);
      part(rock,X,y-depth+.09,Z,2.1,depth*1.08,1.96,tint(p[4],range(.74,1.15)),a,-dx*.27);
      part(rock,X,y-.15,Z,2.24,.88,2.08,bank,a,.14,0,1.18,192);
      for(let j=0;j<3;j++){
        const u=X+dx*1.62+dz*(j-1)*.48,v=Z+dz*1.62-dx*(j-1)*.48;
        if(k===5||k===0)branch([u,y,v],[u-.53,y-range(1.4,4.81),v],.23,.031,p[3],4,.89,.51,192);
        if(k===2||k===7)part(oct,u,y-1.31,v,.29,range(1.34,3.7),.41,water);
      }
      if(i%2)part(rock,x+dx*9,y-range(3,8),cz+dz*9.7,1.17,1.8,1.18,p[4],a);
    }
    fragments(k,x,y,cz,p);
    select(x,z);
    const lip=2.362;
    for(let j=0;j<28;j++){
      let a=j*TAU/28,b=(j+1)*TAU/28;
      const edge=(A,r)=>[x+4.61*sin(A)*r,lip,z+3.61*cos(A)*r];
      tri([x,lip,z],edge(a,.48),edge(b,.48),riverDark,255,.61,1.33,1.33);
      face(edge(a,.89),edge(b,.89),edge(b,.48),edge(a,.48),water,255,1.16,.62);
      face(edge(a,.96),edge(b,.96),edge(b,.89),edge(a,.89),water,255,.62,1.23);
      face(edge(a,1),edge(b,1),edge(b,.96),edge(a,.96),froth);
      if(j%5===1){
        const P=edge(a,1.037);
        for(let t=0;t<12;t++){
          const G=t*2.41,length=.52+.24*sin(t*4.311);
          leaflet(P,G,.092,length,.39,p[3]);
        }
      }
      if(j%4!==0){
        const point=edge(a,1.066),r=range(.44,1.06);
        part(rock,...point,r,r*.71,r,p[4],a);
        shadow(point[0],point[2],r*1.62,r*1.6,.44);
      }
      const w=1.31+.219*sin(a*5),foam=mix(water,froth,.51+.429*cos(a*3));
      part(rock,x+sin(a)*w,lip+.071,z+cos(a)*1.07,.64,range(.13,.49),.51,foam,a,0,0,1.39,255);
      for(let d of [1,2]){
        const t=a+d*.051,U=1.71+.33*d+.243*sin(3.65*j+d);
        part(oct,x+sin(t)*U,lip+.026,z+cos(t)*U*.76,.21,.052,.09,foam,-a,0,0,1.71);
      }
    }
    // Fall ribbons arc out from a spring in the lip, accelerating as they drop.
    function flowing(u,t,offset=0,dest=[0,0,0],i=0){
      dest[i]=x+u*(.926-.184*sin(PI*t)+.22*t*t)+.092*sin(t*8.13+u*3.57);
      dest[i+1]=y+.51-(y-1.72)*t*t;
      dest[i+2]=cz+4.8+2.67*t+.22*cos(u*3.1+t*2.58)+offset;
      return dest;
    }
    const marks=[];
    for(let j=-7;j<7;j++){
      const u=.227*j;
      const colour=j===-7||j===6?mix(water,froth,.44):mix(water,riverDark,.46+.364*sin(j*8.21));
      for(let band=0;band<7;band++){
        const a=band/7,b=(band+1)/7,A=flowing(u,b),B=flowing(u+.227,b),C=flowing(u+.227,a),D=flowing(u,a);
        face(A,B,C,D,colour,255,1.39-.73*sin(PI*b),1.37-.73*sin(PI*a));
        face(B,A,D,C,colour,255,.81,1.03);
      }
    }
    for(let j=0;j<20;j++)marks.push([range(-1.52,1.42),range(.057,.19),range(.017,.093),rnd()]);
    streams.push({x,y,z,flowing,marks,tone:col(froth),ice:k===2});
  }
  for(let k=0;k<8;k++)spring(k);
  // A single nearby sheet of water carries all the moving white streaks.
  // Pool ripples, spray, swifts and butterflies share a single vertex stream.
  const flockLength=(7*12+9*18)*3;
  const ambient=new Float32Array(flockLength+20*18+24*18+32*9);
  const flow=ambient.subarray(flockLength);
  let activeStream;
  function cascade(time,x,z){
    let best=Infinity,target;
    for(let j=0;j<streams.length;j++){
      const s=streams[j],d=(s.x-x)**2+(s.z-z)**2;
      if(d<best){best=d;target=s}
    }
    flight.drawRange.count=(best<130*130?ambient.length:flockLength)/3;
    if(best>=130*130)return;
    const {flowing,tone,marks,ice}=target;
    if(activeStream!==target){
      for(let i=flockLength;i<ambient.length;i+=3)tone.toArray(flightColours,i);
      flight.attributes.color.needsUpdate=true;
      activeStream=target;
    }
    for(let j=0;j<marks.length;j++){
      let [u,h,w,f]=marks[j],t=(time*(ice?.061:.61)+f)%1;
      const a=clamp(t*(1+h)-h),b=clamp(t*(1+h)),i=j*18;
      flowing(u-w,b,.087,flow,i);flowing(u+.38*w,b,.087,flow,i+3);
      flowing(u+.82*w,a,.087,flow,i+6);flow.copyWithin(i+9,i,i+3);
      flow.copyWithin(i+12,i+6,i+9);flowing(u-.24*w,a,.087,flow,i+15);
    }
    // Broken concentric ripples and parabolic droplets at the plunge pool.
    let index=marks.length*18;
    function pt(u,y,v){
      flow[index++]=target.x+u;flow[index++]=2.404+y;flow[index++]=target.z+v;
    }
    for(let j=0;j<24;j++){
      const a=j*TAU/12+.11*time+1.14*floor(j/12),b=a+.41;
      const age=(time*.641+.47*floor(j/12))%1;
      const r=1.49+age*2.64+.069*sin(13.64*j),w=.074*sin(age*PI);
      const l=r+w,n=r-w;
      pt(sin(a)*r,0,cos(a)*r*.785);pt(sin(b)*l,0,cos(b)*l*.785);pt(sin(b)*n,0,cos(b)*n*.785);
      pt(sin(b)*l,0,cos(b)*l*.785);pt(sin(b+.13)*r,0,cos(b+.13)*r*.785);pt(sin(b)*n,0,cos(b)*n*.785);
    }
    for(let j=0;j<32;j++){
      const a=j*2.39996,t=(time*(ice?.233:1.25)+j*.282)%1;
      const r=.96+t*1.72,h=3.97*t*(1-t)*(.72+.286*sin(j*1.99)),w=.044*(1.1-t);
      const u=sin(a)*r,v=cos(a)*r*.82;
      pt(u-w,h,v);pt(u+w,h,v);pt(u,h+.131*(1-t),v+.021);
    }
  }

  paintGround();
  const meadowMat=material.clone();
  meadowMat.side=T.DoubleSide;wind(meadowMat);
  for(const [id,b] of sectors){
    let mesh=bake(b,b.small?meadowMat:cutout);
    (b.small?detail:all).push({mesh,x:b.x,z:b.z});
    sectors.delete(id);
  }
  sectors.clear();
  const water=new T.Mesh(new T.PlaneGeometry(1700,1300),new T.ShaderMaterial({
    uniforms:{clock:{value:0},mist:{value:scene.fog.color},dayTint:{value:dayTint}},
    vertexShader:`varying vec2 uvSea;varying float fog;
      void main(){vec4 p=modelMatrix*vec4(position,1.);uvSea=p.xz;
      vec4 cameraSpace=viewMatrix*p;fog=max(0.,-cameraSpace.z);gl_Position=projectionMatrix*cameraSpace;}`,
    fragmentShader:`uniform float clock; uniform vec3 mist,dayTint;varying vec2 uvSea;varying float fog;
      void main(){vec2 q=uvSea;
        float crest=sin(q.y*4.+sin(q.x*1.29+clock*1.2)+clock*1.05)+sin(q.y*7.6+q.x*.22-clock*1.34);
        float shore=min(abs(q.x)-13.,min(360.-abs(q.x),180.-abs(q.y)));
        float nearBeach=smoothstep(-7.,3.,shore+.59*crest);
        vec3 c=mix(vec3(.015,.24,.51),vec3(.09,.72,.72),nearBeach);
        c+=vec3(.23,.24,.19)*smoothstep(1.62,1.92,crest);
        c=mix(c,vec3(.87,1.,1.),smoothstep(2.8,4.1,shore+.51*crest)*.76);
        c*=dayTint;
        c=mix(c,mist,1.-exp(-fog*fog*.0000757));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  water.rotation.x=-PI/2;water.position.y=.095;
  scene.add(water);
  // Amber glass and firelit window bloom share one draw. Each billboard
  // sits just in front of its source, still depth tested against foreground.
  const halos=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{flameColor:{value:new T.Color(0xffaf43)},lightTime:{value:0},nightGlow},
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 spot;varying float flicker;uniform float lightTime,nightGlow;
      void main(){
        vec4 v=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        float f=instanceMatrix[0][0];
        float t=lightTime*5.74+instanceMatrix[3][0];
        flicker=(.73+.035*sin(t)+.049*sin(t*2.62))*smoothstep(1.5,5.,-v.z)*(.72+.75*nightGlow);
        spot=uv-.5;
        v.xy+=position.xy*3.87*f;
        v.z+=.43*f;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`varying vec2 spot;varying float flicker;uniform vec3 flameColor;
      void main(){
        float d=length(spot)*2.,r=max(0.,1.-d);
        float strength=flicker*(.55*r*r*r+.45*exp(-51.*d*d));
        gl_FragColor=vec4(flameColor,strength);
        #include <colorspace_fragment>
      }`
  }),lamplight.length);
  const lampMatrix=new T.Matrix4();
  halos.userData.glowRadius=1.32;halos.frustumCulled=false;
  halos.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(halos);
  let lightX=Infinity,lightZ=Infinity;
  function sunlight(time,x,z){
    halos.material.uniforms.lightTime.value=time;
    if(abs(x-lightX)+abs(z-lightZ)<3)return;
    lightX=x;lightZ=z;
    let n=0;
    for(let j=0;j<lamplight.length;j++){
      const [u,v,w,s]=lamplight[j];
      if((u-x)**2+(w-z)**2>60*60)continue;
      halos.setMatrixAt(n++,lampMatrix.makeScale(s,s,s).setPosition(u,v,w));
    }
    halos.count=n;halos.visible=n>0;halos.instanceMatrix.needsUpdate=true;
  }
  // A flock of swifts banks over the northern gate. One dynamic mesh
  // carries all of their silhouettes and wings.
  const flight=new T.BufferGeometry(),wings=ambient;
  const flightColours=new Float32Array(wings.length);
  for(let i=0;i<flockLength;i+=3){
    let j=floor((i/3-7*12)/18);
    col(j<0?0x332338:[0xffe588,0x84e4ff,0xff8627][j%3]).toArray(flightColours,i);
  }
  flight.setAttribute('color',new T.BufferAttribute(flightColours,3));
  const wingBuffer=new T.BufferAttribute(wings,3).setUsage(T.DynamicDrawUsage);
  flight.setAttribute('position',wingBuffer);
  const birds=new T.Mesh(flight,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  birds.frustumCulled=false;scene.add(birds);
  function soar(time,x,z){
    const [u,v]=centres[zoneAt(x,z)];
    let offset=0;
    for(let i=0;i<7;i++){
      const a=time*.216+i*.08+.25*sin(i*13.43),s=sin(a),c=cos(a),f=sin(time*11.1+2.34*i)*.46+.07;
      const px=u+s*(22+i*.65)-3.7+1.88*cos(i*3.21),py=16.8+sin(a*3.3+i)*1.61,pz=v-27+c*(13+i*.8);
      const at=(l,h,d)=>{
        wings[offset++]=px+l*s+d*c;wings[offset++]=py+h-.2*l;wings[offset++]=pz+l*c-d*s;
      };
      for(let d of [-1,1]){
        at(0,0,.23);at(0,0,-.42);at(.48*d,.17,.1);
        at(.48*d,.17,.1);at(0,0,-.29);at(.84*d,f,-.23);
      }
    }
    // Flower meadows attract migrating amber and blue butterflies.
    for(let i=0;i<9;i++){
      const a=i*3.721+time*.923,d=i%2===0?1:-1;
      const dx=(3.71+.77*sin(a*1.17))*d,dz=19.72+i*1.52+.484*cos(a);
      const y0=height(u+dx,v+dz)+1.14+.36*sin(a*2.04);
      const flap=.413+sin(time*14.35+7.324*i)*.721,arc=cos(flap),lift=sin(flap);
      const dir=sin(a*.74),c=cos(a*.74);
      const at=(r,s)=>{
        wings[offset++]=u+dx+r*arc*c+s*dir;
        wings[offset++]=y0+abs(r)*lift+.24*s;
        wings[offset++]=v+dz-r*arc*dir+s*c;
      };
      for(let side of [-1,1]){
        at(0,.049);at(side*.113,.102);at(side*.097,.003);
        at(0,.049);at(side*.097,.003);at(0,-.046);
        at(0,-.046);at(side*.096,.003);at(side*.079,-.08);
      }
    }
    wingBuffer.needsUpdate=true;
    birds.material.color.setRGB(dayTint.x,dayTint.y,dayTint.z);
  }
  // The same point stream carries each region's airborne particles. Use
  // stable world-space seeds so the flakes don't pan with the camera.
  const motes=new T.BufferGeometry(),positions=new Float32Array(380*3);
  for(let j=0;j<positions.length;j+=3){
    positions[j]=range(-14,14);positions[j+1]=range(0,10);positions[j+2]=range(-14,14);
  }
  const seeds=positions.slice()
  motes.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  const pollen=new T.Points(motes,new T.PointsMaterial({color:0xffed92,size:.075,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));
  pollen.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <logdepthbuf_vertex>', 'gl_PointSize=clamp(gl_PointSize,1.,7.);\n#include <logdepthbuf_vertex>');
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 local=gl_PointCoord*2.-1.;
      diffuseColor.a*=1.-smoothstep(.06,.99,dot(local,local));
      #include <opaque_fragment>`);
  }
  pollen.frustumCulled=false;scene.add(pollen);
  // Count, tint, size, vertical speed and gust speed.
  const air=[
    [62,0xffed92,.064,.11,.17],[84,0xffab4f,.076,-.37,.63],
    [380,0xcfefff,.104,-1.11,.53],[119,0x9b85ff,.084,.27,-.08],
    [85,0xffde8a,.058,-.09,1.01],[80,0x58ffac,.062,.14,.13],
    [148,0xff6325,.09,.88,.46],[76,0xffef99,.073,.23,.22]
  ]
  function weather(time,x,z,quality){
    const index=zoneAt(x,z),[amount,tint,size,speed,breeze]=air[index]
    const total=Math.round(amount*(quality===0?.38:quality===1?.76:1))
    pollen.material.color.setHex(tint);pollen.material.size=size
    motes.setDrawRange(0,total)
    const surface=height(x,z)
    for(let j=0;j<total*3;j+=3){
      const f=time*(1+.36*seeds[j+1]/10)
      const X=seeds[j]+f*breeze+.56*sin(.94*f+j)
      const Y=seeds[j+1]+f*speed+.28*cos(.8*f-j)
      const Z=seeds[j+2]-.37*f*breeze+.31*cos(1.3*f+j)
      positions[j]=X+28*Math.round((x-X)/28)
      positions[j+1]=surface+Y-10*Math.floor(Y/10)-.4
      positions[j+2]=Z+28*Math.round((z-Z)/28)
    }
    motes.attributes.position.needsUpdate=true
  }
  function stepWorld(time,camera,quality=1){
    const {x,z}=camera.position;
    sky.position.copy(camera.position);
    windTime.value=time;windScale.value=quality===0?0:1;

    water.material.uniforms.clock.value=time;
    for(let k=0;k<moving.length;k++){
      let m=moving[k];
      m.visible=(m.position.x-x)**2+(m.position.z-z)**2<190*190;
      m.rotation.z=-time*.31+k;
    }
    const radius=quality===0?166:quality===1?202:219;
    const fine=quality===0?43:quality===1?70:90;
    for(let i=0;i<all.length;i++){
      const b=all[i],m=b.mesh,dist=(b.x-x)**2+(b.z-z)**2;
      m.visible=dist<radius*radius;
      if(!m.visible)continue;
      if(b.terrain){
        const index=terrainIndex[dist<fine*fine?0:dist<(fine+45)**2?1:2];
        if(m.geometry.index!==index)m.geometry.setIndex(index);
      }else{
        const counts=m.userData.lodCounts;
        m.geometry.drawRange.count=counts[dist<fine*fine?2:dist<(fine+43)**2?1:0];
      }
    }
    const local=quality===0?39:quality===1?51:66;
    for(let i=0;i<detail.length;i++){
      const b=detail[i],m=b.mesh,dist=(b.x-x)**2+(b.z-z)**2;
      m.visible=dist<local*local;
      if(!m.visible)continue;
      m.geometry.drawRange.count=m.userData.lodCounts[dist<(local-13)**2?2:1];
    }
    soar(time,x,z);
    cascade(time,x,z);
    sunlight(time,x,z);
    weather(time,x,z,quality)
  }
  stepWorld.lamps=lamplight;
  return stepWorld;
}

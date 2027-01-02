// Puts modelled pieces together into whole streets. A kit is one .glb whose
// named parts share a few painted textures. Every piece placed here is merged
// by texture and by district, so a street of forty houses costs a few draws.
import * as T from './three.js'
import {CASTER} from './sun.js'
import {carveRelief} from './light.js'
import {clearView} from './world.js'
const {max,min,floor,hypot,abs}=Math,smooth=v=>{v=max(0,min(1,v));return v*v*(3-2*v)}

// Leaves and cloth sway. Buildings never do.
export const breeze={value:0}
const evenLight=T.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - 1\.0/,'1.0')
export function dressMaterial(m,{leaf=0,view=true}={}){
 if(m.userData.joined)return m
 // How deep the relief is carved is all that a name decides. Every different key is one more program for the phone to build.
 const carve=m.map&&!leaf&&/Brick|Rock|Tiles|WoodTrim|Plaster/.test(m.name)?/Brick|Tiles/.test(m.name)?1.35:/Plaster/.test(m.name)?.6:/Wood/.test(m.name)?.55:1:0
 m.userData.joined=true;m.vertexColors=true;m.metalness=0;m.roughness=leaf?1:.94;m.envMapIntensity=leaf?.35:.5
 const base=m.onBeforeCompile,key=m.customProgramCacheKey?.()||''
 let cut=()=>{}
 if(view){const was=m.alphaToCoverage;clearView(m,leaf?2.6:1.5);cut=m.onBeforeCompile;if(leaf)m.alphaToCoverage=was}
 m.onBeforeCompile=(s,r)=>{
  base?.call(m,s,r);cut(s,r)
  if(carve)carveRelief(s,'float h0=dot(sampledDiffuseColor.rgb,weigh),d1=dFdx(h0),d2=dFdy(h0);',carve)
  if(!leaf)return
  s.uniforms.breeze=breeze
  s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec4 w=vec4(position,1.);
   #ifdef USE_INSTANCING
    w=instanceMatrix*w;
   #endif
   float g=${leaf.toFixed(3)}*smoothstep(.2,5.,position.y+${leaf>.09?'2.':'0.'});
   transformed.x+=g*(sin(breeze*1.5+w.x*.5+w.z*.3)+.45*sin(breeze*3.7+w.x*2.1+w.y));
   transformed.z+=g*.7*(sin(breeze*1.2+w.z*.6)+.4*sin(breeze*3.1+w.z*1.9+w.y*1.3));}`)
  // A leaf card lit the same on both faces reads as part of a round crown.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',evenLight)
 }
 m.customProgramCacheKey=()=>key+'|joined4'+carve+'|'+leaf+view
 return m
}

// Lets a frame be drawn between two heavy steps, once this frame has done its share of work. Where frames are
// long anyway the share is larger, so a slow device does not wait a minute for a town. A hidden page draws no
// frames, so a timer stands in.
let began=0,beat=16,hurry=0
// Someone is already standing in the town: finish it at once rather than let them watch the plain one.
export const rush=()=>{hurry=performance.now()+15000}
export const breath=()=>{
 const now=performance.now();if(now<hurry||began&&now-began<min(60,max(5,beat*.35)))return
 return new Promise(done=>{
  let over=false;const go=()=>{if(over)return;over=true;const t=performance.now();beat=beat*.6+min(400,t-now)*.4;began=t;done()}
  globalThis.requestAnimationFrame?.(go);setTimeout(go,500)
 })
}
// Shows a finished town. It is first drawn far below the ground, a few pieces a frame, so its shapes reach
// the graphics chip in small loads. Then it comes up whole, and world.js takes the plain town away.
export async function unveil(scene,group){
 const list=group.children.flatMap(c=>c.isGroup?c.children:[c]).filter(c=>c.visible),culled=[]
 for(const c of list){c.visible=false;c.traverse(m=>{if(m.isMesh&&m.frustumCulled){m.frustumCulled=false;culled.push(m)}})}
 const y=group.position.y;group.position.y=y-600;scene.add(group)
 for(let k=0;k<list.length;k+=4){for(const c of list.slice(k,k+4))c.visible=true;began=0;await breath();for(const c of list.slice(k,k+4))c.visible=false}
 for(const c of list)c.visible=true;for(const m of culled)m.frustumCulled=true
 group.position.y=y;group.updateMatrixWorld(true)
}

// Reads every named part out of a loaded kit once.
const opened=new WeakMap()
export function openKit(asset){
 const known=opened.get(asset);if(known)return {parts:new Map(known.parts),materials:new Map(known.materials)}
 const parts=new Map(),materials=new Map(),v=new T.Vector3(),n3=new T.Matrix3()
 asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{
  if(!o.isMesh)return
  let name=o.name,q=o;while(q.parent&&q.parent!==asset.scene){q=q.parent;if(q.name)name=q.name}
  const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,C=g.attributes.color,n=P.count
  const p=new Float32Array(n*3),q3=new Float32Array(n*3),u=new Float32Array(n*2),c=C?new Float32Array(n*3):null
  n3.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<n;i++){
   v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);p.set([v.x,v.y,v.z],i*3)
   v.fromBufferAttribute(N,i).applyMatrix3(n3).normalize();q3.set([v.x,v.y,v.z],i*3)
   if(U){u[i*2]=U.getX(i);u[i*2+1]=U.getY(i)}
   if(c){c[i*3]=C.getX(i);c[i*3+1]=C.getY(i);c[i*3+2]=C.getZ(i)}
  }
  const t=o.material.map?.matrix
  if(t&&!t.equals(new T.Matrix3()))for(let i=0;i<n;i++){const a=u[i*2],b=u[i*2+1];u[i*2]=t.elements[0]*a+t.elements[3]*b+t.elements[6];u[i*2+1]=t.elements[1]*a+t.elements[4]*b+t.elements[7]}
  materials.set(o.material.name,o.material)
  if(!parts.has(name))parts.set(name,[])
  // Nobody goes inside, so the room side of a wall is left out.
  let i=g.index.array
  if(/^Wall_(Plaster|Uneven)/.test(name))i=i.filter((_,k)=>{k-=k%3;const a=[i[k],i[k+1],i[k+2]];return !(a.every(q=>q3[q*3+2]<-.7)&&a.some(q=>p[q*3+2]<-.05))})
  parts.get(name).push({p,n:q3,u,c,i,m:o.material.name})
 })
 opened.set(asset,{parts,materials})
 return {parts:new Map(parts),materials:new Map(materials)}
}
// A lighter list of triangles over the same points, for a part seen from afar.
// Points that share a small box and face the same way fold into one.
const coarse={RoundTiles:.4,RockTrim:.36,Gold:.2,Trim_Metal:.22,Trim_Props:.2,Trim_Cloth:.22,WindowGlass:.3}
// Landmark skins, whose carved shapes are large.
const broad={Copper:.26,Moonstone:.26,Hide:.3,Bark:.24,Marble:.24,Scale:.26,Silk:.24,Snow:.24}
// A tower can lose more than a barrel before anybody notices.
const bulk=p=>{let r=0;for(let k=0;k<p.length;k+=3)r=max(r,hypot(p[k],p[k+1],p[k+2]));return min(2.4,max(1,r/6))}
function plain({p,n,i,m},wall,wide=1){
 const box=(coarse[m]||broad[m]||.15)*wide,round=coarse[m]||wide>1
 const seen=new Map(),to=new Uint32Array(p.length/3),out=[]
 for(let v=0;v<to.length;v++){
  const k=v*3,id=Math.round(p[k]/box)+'/'+Math.round(p[k+1]/box)+'/'+Math.round(p[k+2]/box)+(round?'':'/'+Math.round(n[k]*.9)+Math.round(n[k+1]*.9)+Math.round(n[k+2]*.9))
  if(!seen.has(id))seen.set(id,v);to[v]=seen.get(id)
 }
 for(let k=0;k<i.length;k+=3){
  // From afar nobody sees the narrow top and underside of a beam set into a wall.
  if(wall&&abs(n[i[k]*3+1])>.9)continue
  const a=to[i[k]],b=to[i[k+1]],c=to[i[k+2]];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
 return out
}

// Pulls each painted texture towards Everreach's warm, saturated palette.
const gain={UnevenBrick:[1.42,1.27,1.08],Brick:[1.4,1.26,1.06],RockTrim:[1.4,1.27,1.08],Plaster:[1.36,1.22,.98],RoundTilesGold:[1.5,1.16,.62],RoundTilesBlue:[.86,1.12,1.5],WoodTrim:[1.3,1.0,.78],WoodTrim_Wear:[1.3,1.0,.78],Trim_Furniture:[1.35,1.06,.82],Banner:[1.45,1.4,1.5],Vine:[1.5,1.7,.8]},plainGain=[1,1,1]
// Trim and furniture are only drawn from nearby. Walls, roofs and windows always are.
const small=/^(Barrel|Bag|Bench|Crate|Farm|Anvil|Whetstone|Weapon|Workbench|Cauldron|Table|Stool|Vase|Rope|Bucket|Scroll|Pouch|Torch|Lantern|Balcony|DoorFrame|Prop_(Vine|Brick|Crate|Support|Wooden)|WindowShutters|Roof_Support)/
export class Joiner{
 constructor(kit,ground,cell=60){
  this.kit=kit;this.ground=ground;this.cell=cell;this.piles=new Map()
  this.at=new T.Matrix4();this.a=new T.Matrix4();this.b=new T.Matrix4();this.e=new T.Euler();this.v=new T.Vector3();this.tone=new T.Color(1,1,1)
  this.swap={};this.eave=null
 }
 // Later pieces are placed in this frame: x and z in metres, a the way it faces.
 frame(x,y,z,a=0,s=1){this.at.makeRotationY(a).scale(this.v.set(s,s,s)).setPosition(x,y,z);this.x=x;this.z=z;return this}
 spot(x,y,z){return this.v.set(x,y,z).applyMatrix4(this.at)}
 // One pile for each texture and district. Inside it, every spot keeps its own list of
 // triangles in full and light form, so each house can change detail without extra draws.
 pile(m,fine=false){
  const c=this.cell,id=m+'/'+floor(this.x/c)+'/'+floor(this.z/c),spot=floor(this.x/7)+'/'+floor(this.z/7)+fine
  if(!this.piles.has(id))this.piles.set(id,{m,p:[],n:[],u:[],c:[],spots:new Map()})
  const pile=this.piles.get(id)
  if(!pile.spots.has(spot))pile.spots.set(spot,{fine,x:(floor(this.x/7)+.5)*7,z:(floor(this.z/7)+.5)*7,full:[],light:[],bare:[]})
  const s=pile.spots.get(spot);pile.i=s.full;pile.far=s.light;pile.bare=s.bare;return pile
 }
 put(name,x=0,y=0,z=0,ry=0,{s=1,rx=0,rz=0,tint,only,skip,shade=1}={}){
  const list=this.kit.parts.get(name);if(!list){console.warn('No part named '+name);return this}
  const [a,b,c]=Array.isArray(s)?s:[s,s,s],m=this.a.makeRotationFromEuler(this.e.set(rx,ry,rz,'YXZ'))
  m.scale(this.v.set(a,b,c)).setPosition(x,y,z);m.premultiply(this.at)
  const e=m.elements,flip=a*b*c<0,tone=tint?new T.Color(tint):this.tone
  for(const o of list){
   if(only&&o.m!==only||skip===o.m)continue
   const pile=this.pile(this.swap[o.m]||o.m,max(a,b,c)<2.8&&(small.test(name)||o.m==='WoodTrim'&&name.startsWith('Window_'))),base=pile.p.length/3,[gr,gg,gb]=gain[this.swap[o.m]||o.m]||plainGain
   for(let k=0;k<o.p.length;k+=3){
    const X=o.p[k],Y=o.p[k+1],Z=o.p[k+2],px=e[0]*X+e[4]*Y+e[8]*Z+e[12],py=e[1]*X+e[5]*Y+e[9]*Z+e[13],pz=e[2]*X+e[6]*Y+e[10]*Z+e[14]
    pile.p.push(px,py,pz)
    const nx=o.n[k]/(a*a),ny=o.n[k+1]/(b*b),nz=o.n[k+2]/(c*c);let q=e[0]*nx+e[4]*ny+e[8]*nz,r=e[1]*nx+e[5]*ny+e[9]*nz,t=e[2]*nx+e[6]*ny+e[10]*nz;const l=1/(hypot(q,r,t)||1)
    pile.n.push(q*l,r*l,t*l)
    // Painted-in shade: darker where a wall meets the grass and under the eaves.
    let f=shade*(.70+.30*smooth((py-this.ground(px,pz)+.05)/1.5))
    if(this.eave!==null)f*=1-.26*smooth((py-this.eave+1.5)/1.4)*(o.m==='RoundTiles'?0:1)
    pile.c.push(tone.r*f*gr*(o.c?o.c[k]:1),tone.g*f*gg*(o.c?o.c[k+1]:1),tone.b*f*gb*(o.c?o.c[k+2]:1))
   }
   for(const w of o.u)pile.u.push(w)
   o.far??=plain(o,/^(Wall_|Roof_Front|Corner_Exterior_Wood)/.test(name))
   // The lightest list is for weak phones, and only past the nearest houses. Walls and roofs would tear, so they keep the light one.
   const big=max(a,b,c)>=2.8;if(!big)o.bare??=/^(Wall|Corner|Window|Door|Roof|Stair|Floor)/.test(name)&&bulk(o.p)===1?o.far:plain(o,false,1.9*bulk(o.p))
   for(const [from,to] of [[o.i,pile.i],[big?o.i:o.far,pile.far],[big?o.far:o.bare,pile.bare]])for(let k=0;k<from.length;k+=3)flip?to.push(base+from[k],base+from[k+2],base+from[k+1]):to.push(base+from[k],base+from[k+1],base+from[k+2])
  }
  return this
 }
 // A turned shape, wrapped in one of the kit's tiling textures. rows are [height, radius, shade].
 lathe(material,x,y,z,rows,{sides=20,tile=2.4,tint,cap=true,arc=Math.PI*2,from=0}={}){
  const pile=this.pile(material),dye=gain[material]||plainGain,tone=new T.Color(tint||'#ffffff').multiply(new T.Color(...dye)),at=this.v,run=[0]
  for(let j=1;j<rows.length;j++)run.push(run[j-1]+hypot(rows[j][0]-rows[j-1][0],rows[j][1]-rows[j-1][1]))
  for(let j=0;j<rows.length-1;j++){
   const base=pile.p.length/3,{0:h0,1:r0,2:s0=1}=rows[j],{0:h1,1:r1,2:s1=1}=rows[j+1],nl=hypot(h1-h0,r1-r0)||1,ny=(r0-r1)/nl,nr=(h1-h0)/nl,flat=nr<.3,wide=Math.max(1,Math.round(max(r0,r1)*arc/tile))
   for(let i=0;i<=sides;i++){
    const a=from+i*arc/sides,sn=Math.sin(a),cs=Math.cos(a)
    for(const [h,r,s,d] of [[h0,r0,s0,run[j]],[h1,r1,s1,run[j+1]]]){
     at.set(x+sn*r,y+h,z+cs*r).applyMatrix4(this.at);pile.p.push(at.x,at.y,at.z)
     at.set(sn*nr,ny,cs*nr).transformDirection(this.at);pile.n.push(at.x,at.y,at.z)
     if(flat)pile.u.push(sn*r/tile,cs*r/tile);else if(material==='WoodTrim')pile.u.push(d/3,.02+.26*abs(i/sides*2-1));else pile.u.push(i/sides*wide,-d/tile)
     pile.c.push(tone.r*s,tone.g*s,tone.b*s)
    }
    if(i){const k=base+i*2;const t=[k-2,k,k-1,k,k+1,k-1];pile.i.push(...t)
     if(sides<7||i%4===0||i===sides){const w=sides<7?1:i%4||4,b=k-2*w;pile.bare.push(b,k,b+1,k,k+1,b+1)}
     // From afar a round wall needs half as many sides.
     if(sides<7)pile.far.push(...t);else if(i%2===0||i===sides){const b=i%2?k-2:k-4;pile.far.push(b,k,b+1,k,k+1,b+1)}}
   }
  }
  return this
 }
 mesh(q,cast){
  const g=new T.BufferGeometry(),n=q.p.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(q.p,3))
  g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(q.n,v=>Math.round(v*127)),3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2))
  g.setAttribute('color',new T.Float32BufferAttribute(q.c,3))
  const Kind=n>65535?Uint32Array:Uint16Array,span=s=>{let r=0;for(const k of s.full)r=max(r,hypot(q.p[k*3]-s.x,q.p[k*3+2]-s.z));return r},spots=[...q.spots.values()].map(s=>({...s,r:span(s),full:Kind.from(s.full),light:Kind.from(s.light),bare:Kind.from(s.bare),now:null})),room=spots.reduce((a,s)=>a+max(s.full.length,s.light.length,s.bare.length),0)
  const index=new T.BufferAttribute(new Kind(room),1);index.setUsage(T.DynamicDrawUsage);g.setIndex(index)
  g.computeBoundingSphere()
  const m=new T.Mesh(g,this.kit.materials.get(q.m));m.name=q.m;m.matrixAutoUpdate=false
  if(cast)m.layers.enable(CASTER)
  m.userData.spots=spots;fill(m,s=>s.full)
  return m
 }
 raise(scene,{cast=true}={}){
  const group=new T.Group();for(const q of this.piles.values())group.add(this.mesh(q,cast))
  this.piles.clear();scene.add(group);return group
 }
 // The same, a few milliseconds of work a frame, for a street that rises while the player walks.
 async raiseSlowly(scene,{cast=true}={}){
  const group=new T.Group()
  for(const q of this.piles.values()){await breath();group.add(this.mesh(q,cast))}
  this.piles.clear();scene.add(group);return group
 }
}

// Writes the chosen list of every spot into the one that is drawn.
function fill(m,choose){
 let changed=false;for(const s of m.userData.spots){const want=choose(s);if(want!==s.now){s.now=want;changed=true}}
 if(!changed)return
 const g=m.geometry;let n=0;for(const s of m.userData.spots)if(s.now){g.index.array.set(s.now,n);n+=s.now.length}
 g.index.needsUpdate=true;g.setDrawRange(0,n);m.visible=n>0
}
// Near houses are drawn in full and far ones light. Trim and furniture fade out first.
// What stands well behind the camera is left out: not even its shadow reaches the view.
const facing=new T.Vector3()
export function thin(group,camera,level=1){
 const u=group.userData,at=camera.position,f=camera.getWorldDirection(facing);f.y=0;f.normalize()
 const last=u.last;if(last&&last.level===level&&hypot(at.x-last.x,at.z-last.z)+(level?10:30)*(1-f.x*last.dx-f.z*last.dz)<1.4)return
 u.last={x:at.x,z:at.z,dx:f.x,dz:f.z,level}
 // Weak phones draw no shadows here, so what is off to the side can go too, with room to turn.
 const side=level?-1:Math.cos(min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.36))
 const reach=[14,31,60][level],near=[6,13,30][level],close=[4,9,18][level]
 for(const m of group.children)if(m.userData.spots)fill(m,s=>{
  const x=s.x-at.x,z=s.z-at.z,d=hypot(x,z);if(d>26&&x*f.x+z*f.z<-d*.1||!level&&d>s.r+4&&x*f.x+z*f.z<d*side-s.r-2)return null
  // In the next town over, only the outline is left to see.
  if(!s.fine&&d>[13,95,95][level])return s.bare
  return s.fine?d<close?s.full:d<reach?s.light:null:d<near?s.full:s.light})
}
// Many copies of a few plants. Near ones are drawn in full and far ones light.
export class Grove{
 constructor(kit,scene,spots,{near=26,far=130}={}){
  this.near=near;this.far=far;this.kinds=new Map();this.group=new T.Group();scene.add(this.group);this.last=null
  const e=new T.Euler(),q=new T.Quaternion()
  for(const s of spots){
   if(!this.kinds.has(s.kind))this.kinds.set(s.kind,{list:[],full:null,light:null,bare:null})
   s.matrix=new T.Matrix4().compose(new T.Vector3(s.x,s.y,s.z),q.setFromEuler(e.set(s.rx||0,s.turn||0,s.rz||0)),new T.Vector3(...(Array.isArray(s.size)?s.size:[s.size,s.size,s.size])))
   this.kinds.get(s.kind).list.push(s)
  }
  for(const [name,k] of this.kinds)for(const [slot,part] of [['full',name],['light',name+'_far'],['bare',name+'_bare']]){
   const pieces=kit.parts.get(part);if(!pieces)continue
   k[slot]=pieces.map(o=>{
    const g=new T.BufferGeometry(),leafy=/^Lea[fv]|^Flower|^Bough/.test(o.m)
    g.setAttribute('position',new T.BufferAttribute(o.p,3));g.setAttribute('normal',new T.BufferAttribute(o.n,3));g.setAttribute('uv',new T.BufferAttribute(o.u,2));g.setIndex(new T.BufferAttribute(o.i,1))
    g.setAttribute('color',new T.BufferAttribute(crown(o),3));g.computeBoundingSphere()
    const m=new T.InstancedMesh(g,kit.materials.get(o.m),k.list.length);m.count=0;m.frustumCulled=false;m.name=part
    m.userData.leafy=leafy;m.setColorAt(0,new T.Color(1,1,1))
    if(slot==='full')this.group.add(this.shade(m,k.list))
    this.group.add(m);return m
   })
  }
 }
 // What throws the shadows is chosen by where the sun's map lies, never by where the camera looks: otherwise
 // the shade of a whole tree comes and goes as the view turns. sun.js calls gather as it starts a new map.
 shade(m,list){
  const o=new T.InstancedMesh(m.geometry,m.material,list.length);o.count=0;o.frustumCulled=false;o.name=m.name+' shade';o.layers.set(CASTER)
  o.userData.gather=at=>{let n=0;for(const s of list)if(hypot(s.x-at.x,s.z-at.z)<(s.reach?24:38))o.setMatrixAt(n++,s.matrix);o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true}
  return o
 }
 // Sorts copies by distance and drops those behind the camera. Cheap enough to run a few times a second.
 sort(camera,level=1){
  const at=camera.position,dir=camera.getWorldDirection(new T.Vector3());dir.y=0;dir.normalize()
  const move=this.last?hypot(at.x-this.last.x,at.z-this.last.z)+(level?12:36)*(1-(dir.x*this.last.dx+dir.z*this.last.dz)):99
  if(move<.8&&this.last.level===level)return
  this.last={x:at.x,z:at.z,dx:dir.x,dz:dir.z,level}
  // Without shadows, plants beside the picture need not be sent either.
  const side=level?-1:Math.cos(min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.3))
  const near=this.near*[.4,1,1.35][level],white=new T.Color(1,1,1)
  for(const [name,k] of this.kinds){
   // A struggling phone gets every other fern, flower and mushroom, and far copies of the great trees sooner.
   const small=!level&&/Fern|Flower|Mushroom|Clover|Grass/.test(name),all=[...k.full||[],...k.light||[],...k.bare||[]];let turn=0;for(const m of all)m.count=0
   for(const s of k.list){
    if(small&&turn++%2)continue
    const dx=s.x-at.x,dz=s.z-at.z,d=hypot(dx,dz);if(!s.vast&&d>(s.reach||this.far)*(level?1:.6))continue
    // Behind the camera only what can throw a shadow into view is kept.
    if(d>(s.vast?45:14)&&dx*dir.x+dz*dir.z<d*.25)continue
    if(d>12&&dx*dir.x+dz*dir.z<d*side-5)continue
    const full=s.vast||d<(s.reach?near*.35:near*(s.big||1))||!k.light
    // On the lowest setting the great trees keep their own trunk under a lighter crown.
    const set=!full?(k.bare&&d>[26,52,70][level]?k.bare:k.light):s.vast&&!level&&k.light?[...k.full.filter(m=>!m.userData.leafy),...k.light.filter(m=>m.userData.leafy)]:k.full
    for(const m of set){const n=m.count++;m.setMatrixAt(n,s.matrix);m.setColorAt(n,m.userData.leafy&&s.tone||white)}
   }
   for(const m of all){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
}
// Light gathers at the top and outside of a crown. The middle stays cool and dark.
function crown(o){
 const n=o.p.length/3,c=new Float32Array(n*3).fill(1),leaf=/^Lea[fv]es_|^Leaf/.test(o.m)
 // Painted trees carry their own light and dark: only the foot and the top are pushed a little.
 if(/^Bough/.test(o.m)){let top=0;for(let i=0;i<n;i++)top=max(top,o.p[i*3+1]);for(let i=0;i<n;i++){const f=.8+.26*smooth(o.p[i*3+1]/top),up=o.n[i*3+1];c[i*3]=f*(1+.3*up);c[i*3+1]=f*(1+.16*up);c[i*3+2]=f*(1-.12*up)}return c}
 if(!leaf){if(/Bark/.test(o.m))for(let i=0;i<n;i++)c.fill(.72+.28*smooth(o.p[i*3+1]/2.2),i*3,i*3+3);return c}
 const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9]
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){lo[j]=min(lo[j],o.p[i*3+j]);hi[j]=max(hi[j],o.p[i*3+j])}
 for(let i=0;i<n;i++){
  const h=(o.p[i*3+1]-lo[1])/(hi[1]-lo[1]),q=[0,2].map(j=>(o.p[i*3+j]-(lo[j]+hi[j])/2)/((hi[j]-lo[j])/2)),out=min(1,hypot(...q,(h-.5)*1.7))
  const f=.34+.4*smooth(h*1.05)+.42*out*out*(.45+.55*h)
  c[i*3]=f*(.86+.2*h);c[i*3+1]=f;c[i*3+2]=f*(1.12-.34*h)
 }
 return c
}

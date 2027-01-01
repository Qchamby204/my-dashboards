// The light a named weapon earns from its deeds. It is a second, glowing skin over the weapon already in hand:
// first runes that run along it, then an edge that burns, then a trail behind every swing.
import * as T from './three.js'
const {max,min,abs}=Math
const clock={value:0},skins=new Map(),measured=new WeakMap()
// How far along the weapon each point lies, from the grip to the far end, and where that end is.
function measure(mesh){
 const g=mesh.geometry;if(measured.has(g))return measured.get(g)
 const at=g.attributes.position,bone=g.attributes.skinIndex,inv=mesh.skeleton.boneInverses,v=new T.Vector3(),n=at.count,run=new Float32Array(n),ends=new Map()
 for(let i=0;i<n;i++){const b=bone.getX(i);v.fromBufferAttribute(at,i).applyMatrix4(inv[b]);const d=run[i]=v.length();let e=ends.get(b);if(!e)ends.set(b,e={far:0,tip:new T.Vector3()});if(d>e.far){e.far=d;e.tip.copy(v)}}
 for(let i=0;i<n;i++)run[i]/=ends.get(bone.getX(i)).far||1
 g.setAttribute('along',new T.BufferAttribute(run,1));g.computeBoundingBox()
 const s=g.boundingBox.getSize(v),out={ends,size:max(s.x,s.y,s.z)};measured.set(g,out);return out
}
function skin(tint,stage,size){
 const key=tint+stage+size.toFixed(2);if(skins.has(key))return skins.get(key)
 const m=new T.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})
 m.userData={shared:true};m.dispose=()=>{}
 m.onBeforeCompile=s=>{
  s.uniforms.air=clock
  s.vertexShader='attribute float along;varying float vAlong;varying vec3 vSpot;varying vec3 vFace;varying vec3 vEye;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAlong=along;vFace=transformedNormal;vSpot=position*'+(9/size).toFixed(3)+';transformed+=normal*'+(size*(stage>1?.011:.005)).toFixed(5)+';')
   .replace('#include <project_vertex>','#include <project_vertex>\n vEye=-mvPosition.xyz;')
  s.fragmentShader=`uniform float air;varying float vAlong;varying vec3 vSpot;varying vec3 vFace;varying vec3 vEye;
   float kh(vec3 q){return fract(sin(dot(q,vec3(41.3,289.1,97.7)))*43758.5);}
   float kn(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
   `+s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
   {float rim=pow(1.-abs(dot(normalize(vFace),normalize(vEye))),2.2),n=kn(vSpot*1.7);
   // Runes: thin lines where the noise crosses its middle, with a slow pulse from grip to tip.
   float line=smoothstep(.055,.0,abs(n-.5)),pulse=.45+.75*pow(.5+.5*sin(vAlong*7.-air*2.4),3.);
   float glow=line*pulse*smoothstep(.12,.3,vAlong)*${stage>1?'1.15':'1.5'};
   ${stage>1?'float lick=kn(vSpot*2.6-vec3(0.,air*2.6,air*.7));glow+=rim*(.35+1.5*lick*lick)*smoothstep(.2,.45,vAlong);':''}
   ${stage>2?'glow+=.5*smoothstep(.72,1.,vAlong)*(.7+.3*sin(air*5.));':''}
   gl_FragColor=vec4(mix(diffuse,vec3(1.),clamp(glow*.45-.25,0.,.75))*glow,min(1.,glow));}`)
 }
 m.customProgramCacheKey=()=>'kindle'+stage+size.toFixed(2);skins.set(key,m);return m
}
// Two edges of light from where the weapon has just been. Each keeps its last moments in world space.
const long=16,streaks=new Map()
function streak(tint){
 if(streaks.has(tint))return streaks.get(tint)
 const m=new T.MeshBasicMaterial({color:tint,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false});m.userData={shared:true};m.dispose=()=>{};streaks.set(tint,m);return m
}
class Trail{
 constructor(bone,end,tint,body){
  const g=this.g=new T.BufferGeometry(),ix=[];this.bone=bone;this.tip=end.tip.clone();this.root=end.tip.clone().multiplyScalar(.42);this.body=body;this.at=0;this.past=[];this.last=new T.Vector3();this.home=new T.Vector3();this.heat=0
  this.P=new Float32Array(long*6);this.C=new Float32Array(long*6);for(let i=0;i<long-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  g.setAttribute('position',new T.BufferAttribute(this.P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(this.C,3).setUsage(T.DynamicDrawUsage));g.setIndex(ix)
  const m=this.mesh=new T.Mesh(g,streak(tint));m.frustumCulled=false;m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;m.name='relic';m.userData.shadow=true
 }
 step(now){
  const dt=(now-this.at)/1000;if(dt<.008)return;this.at=now
  const a=this.root.clone().applyMatrix4(this.bone.matrixWorld),b=this.tip.clone().applyMatrix4(this.bone.matrixWorld),home=new T.Vector3().setFromMatrixPosition(this.body.matrixWorld)
  // Walking carries the weapon along. Only a swing counts.
  const v=dt>.3?0:b.clone().sub(this.last).sub(home.clone().sub(this.home)).length()/dt;this.last.copy(b);this.home.copy(home)
  this.heat+=(min(1,max(0,(v-4.5)/7))-this.heat)*min(1,dt*(v>6?22:9))
  this.past.unshift({a,b,w:this.heat});this.past.length=min(this.past.length,long);if(dt>.3)this.past.length=1
  for(let i=0;i<long;i++){const q=this.past[min(i,this.past.length-1)],f=q.w*(1-i/(long-1))**1.5;q.a.toArray(this.P,i*6);q.b.toArray(this.P,i*6+3);this.C.fill(f*.12,i*6,i*6+3);this.C.fill(f*.95,i*6+3,i*6+6)}
  this.g.attributes.position.needsUpdate=this.g.attributes.color.needsUpdate=true;this.mesh.visible=this.past.some(q=>q.w>.03)
 }
}
// held: the meshes of the weapon just put in the hand. stage: how many deeds are done.
export function kindle(model,held,{stage,tint}){
 if(!stage||typeof document==='undefined')return
 const made=[],trails=[]
 for(const m of held){
  if(m.userData.lod>1)continue
  const {ends,size}=measure(m),g=new T.SkinnedMesh(m.geometry,skin(tint,stage,size));g.bind(m.skeleton,m.bindMatrix);g.frustumCulled=false;g.name='relic';g.userData.shadow=true;g.userData.lod=m.userData.lod;g.visible=m.visible;g.renderOrder=3
  m.parent.add(g);made.push([m,g])
  if(stage>2&&!m.userData.lod)for(const [b,end] of ends)if(!trails.some(o=>o.bone===m.skeleton.bones[b])&&end.far>0){const o=new Trail(m.skeleton.bones[b],end,tint,model);trails.push(o);m.parent.add(o.mesh)}
  g.onBeforeRender=()=>{const now=performance.now();clock.value=now/1000%600;for(const o of trails)o.step(now)}
 }
 return ()=>{for(const [m,g] of made)g.visible=m.visible}
}

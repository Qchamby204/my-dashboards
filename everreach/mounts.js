// Mounts. Beating a keeper wins the beast that follows it, for looks and a little speed.
// The beasts are the creatures of the roads at riding size, with a saddle made here, and they
// keep their own walk and gallop. The rider sits by bending the legs after the usual pose.
//   p.steed  = the mount in use        p.steeds = mounts given as rewards
import * as T from './three.js'
import {makeBeast} from './models.js'
import {fleshed,fileFor} from './beasts.js'
import {request} from './sculpt.js'
import {keepers} from './lore.js'
import {remember} from './tidy.js'
import {ninthDone} from './ninth.js'
// size: shoulder height against the file's own. seat: where the rider sits, in the beast's own metres.
export const mounts=[
 {name:'Briarfang',say:'A road wolf that outgrew its pack',as:'Briarwolf',kind:0,i:0,size:1.62,seat:[0,1.13,-.12],cloth:'#3f6b3a',trim:'#c9a04a'},
 {name:'Copperhorn',say:'A young hart with copper in its coat',as:'The Copper Hart',kind:4,i:1,boss:true,size:1.28,seat:[0,1.42,-.3],cloth:'#1f6f66',trim:'#e09a55'},
 {name:'Rimestrider',say:'It runs on snow without sinking',as:'Iceclaw',kind:2,i:2,size:1.5,seat:[0,1.32,-.22],cloth:'#24406f',trim:'#cfe4f2'},
 {name:'Duskwing',say:'A moon owl with a lion’s patience',as:'Vesper',kind:4,i:3,boss:true,size:1.35,seat:[0,1.2,-.32],cloth:'#d9c7ff',trim:'#f0c96a'},
 {name:'Gilded Pride',say:'The last cub of a golden line',as:'Aurum',kind:4,i:4,boss:true,size:1.45,seat:[0,1.14,-.5],cloth:'#8e1626',trim:'#ffd76a'},
 {name:'Petalclaw',say:'Flowers open along its back in the rain',as:'Vinefang',kind:2,i:5,size:1.5,seat:[0,1.32,-.22],cloth:'#a51f63',trim:'#e6c46a'},
 {name:'Cinderhide',say:'Warm to ride, hard to groom',as:'Coalhide',kind:1,i:6,size:1.72,seat:[0,1.08,-.25],cloth:'#2b2228',trim:'#ff8a3c'},
 {name:'Dawnstag',say:'White as the first light over the spire',as:'The Copper Hart',kind:4,i:7,boss:true,size:1.34,seat:[0,1.42,-.3],cloth:'#2f62c4',trim:'#ffd76a',pale:true},
 // These three are won by other deeds. `won` reads what the save already remembers.
 {name:'Gravemane',say:'It answers only to those who outlast the dark',as:'Gravemane',kind:4,i:3,size:1.35,seat:[0,1.2,-.34],reach:0.46,cloth:'#2a1846',trim:'#9a6bff',from:'Finish chapter nine',won:p=>ninthDone(p)},
 {name:'Emberwing',say:'Hatched in the heat above the Tower',as:'Emberwing',kind:4,i:6,size:1.35,seat:[0,1.2,-0.25],reach:0.4,cloth:'#3a1216',trim:'#ff9a3c',from:'Clear floor 20 of the Tower',won:p=>p.spire>=20},
 {name:'Marrowfang',say:'Old bones that still love a chase',as:'Marrowfang',kind:4,i:2,size:1.35,seat:[0,1.2,-0.5],reach:0.5,cloth:'#16343f',trim:'#8fe6ff',from:'Defeat all eight rare champions',won:p=>p.rares?.length>=8}
].map((m,id)=>({...m,id,from:m.from||'Defeat '+keepers[id]}))
export const pace=1.35
const earned=(p,m)=>m.won?!!m.won(p):!!p.bosses?.includes(m.id)||!!p.trial&&m.id===0
export const hasMount=(p,id)=>!!mounts[id]&&(earned(p,mounts[id])||!!p.steeds?.includes(id))
export const stable=p=>mounts.filter(m=>hasMount(p,m.id))
export const chosen=p=>hasMount(p,p.steed)?p.steed:stable(p).at(-1)?.id??null
// White coat and golden horns for the last one, from the same painting.
const washed=remember(new Map())
function wash(m){
 if(washed.has(m))return washed.get(m)
 const c=m.clone(),before=m.onBeforeCompile,key=m.customProgramCacheKey();c.userData={...m.userData,shared:true}
 c.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 k=pow(max(diffuseColor.rgb,0.),vec3(.4545));float l=dot(k,vec3(.34,.5,.16)),hi=max(k.r,max(k.g,k.b)),sat=(hi-min(k.r,min(k.g,k.b)))/(hi+.001);
   float shine=smoothstep(.5,.66,hi)*smoothstep(.45,.6,sat);
   vec3 coat=mix(vec3(.34,.36,.5),vec3(1.,.985,.95),smoothstep(.04,.5,l)),horn=vec3(1.,.76,.3)*(.35+.95*l);
   diffuseColor.rgb=pow(mix(coat,horn,shine),vec3(2.2));}`)}
 c.customProgramCacheKey=()=>key+'-pale';washed.set(m,c);return c
}
const tack=new Map(),paint=(c,metal=0)=>{const k=c+metal;if(!tack.has(k)){const m=new T.MeshStandardMaterial({color:c,roughness:metal?.36:.82,metalness:metal?.55:0,side:2});m.userData.shared=true;tack.set(k,m)}return tack.get(k)}
// The beast's own outline under the saddle: how far the coat reaches at each angle round the
// spine, every few centimetres along it. The blanket is laid just outside that.
const SPAN=.36,ROWS=7,RAYS=17,ARC=1.95
const coats=new Map()
function outline(m,figure,back){
 if(coats.has(m.id))return coats.get(m.id)
 // Files are packed, so points are read through the back's own joint, which also puts them in its space.
 const skin=figure.meshes.find(o=>!o.userData.lod),at=skin.geometry.attributes.position,inv=skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(back)]
 const mid=m.seat[2]-back.position.z,v=new T.Vector3(),near=[];let top=-9
 for(let n=0;n<at.count;n++){
  v.fromBufferAttribute(at,n).applyMatrix4(inv);v.z-=mid;if(Math.abs(v.z)>SPAN+.06)continue
  near.push(v.x,v.y,v.z);if(Math.abs(v.x)<.07&&Math.abs(v.z)<.14)top=Math.max(top,v.y)
 }
 const cy=top-(m.deep||.34),far=Array.from({length:ROWS},()=>Array(RAYS).fill(0))
 for(let n=0;n<near.length;n+=3){
  const x=near[n],y=near[n+1]-cy,z=near[n+2],a=Math.atan2(x,y),r=Math.hypot(x,y);if(Math.abs(a)>ARC+.1||r>(m.reach||.62))continue
  const i=(z+SPAN)/(2*SPAN)*(ROWS-1),j=(a+ARC)/(2*ARC)*(RAYS-1)
  for(const u of [Math.floor(i),Math.ceil(i)])for(const w of [Math.floor(j),Math.ceil(j)])if(far[u]?.[w]!=null)far[u][w]=Math.max(far[u][w],r)
 }
 // Cloth bridges the hollows, hangs the same on both sides and falls straight once it is past the widest place.
 const even=far.map(row=>row.map((r,j)=>Math.max(r,row[RAYS-1-j],.16)))
 const soft=even.map((row,i)=>row.map((r,j)=>{let sum=0,w=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const q=even[i+u]?.[j+v];if(q){const k=u||v?1:2;sum+=q*k;w+=k}}return Math.max(r*.96,sum/w)+.018}))
 const c={far:soft,cy,mid,top:soft[ROWS>>1][RAYS>>1]+cy};coats.set(m.id,c);return c
}
// One strip of cloth over the back, from z0 to z1 and as far round as arc.
function sheet(c,z0,z1,arc0,arc1,lift=0){
 const P=[],I=[],cols=18,rows=6
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const z=z0+(z1-z0)*i/rows,a=arc0+(arc1-arc0)*j/cols,u=Math.min(ROWS-1.001,Math.max(0,(z+SPAN)/(2*SPAN)*(ROWS-1))),v=Math.min(RAYS-1.001,Math.max(0,(a+ARC)/(2*ARC)*(RAYS-1)))
  const U=u|0,V=v|0,f=c.far,g=(x,y)=>f[x][y],r=(g(U,V)*(1-v+V)+g(U,V+1)*(v-V))*(1-u+U)+(g(U+1,V)*(1-v+V)+g(U+1,V+1)*(v-V))*(u-U)+lift
  P.push(Math.sin(a)*r,c.cy+Math.cos(a)*r,z)
 }
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const q=i*(cols+1)+j;I.push(q,q+cols+1,q+1,q+1,q+cols+1,q+cols+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g
}
// A fitted blanket with a bright hem, a padded seat with a high back, a girth and a horn to hold.
function saddle(m,figure,back_){
 const g=new T.Group(),c=outline(m,figure,back_),y=c.top,k=1/m.size
 const put=(geo,mat,x=0,y=0,z=0,rx=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;o.userData.sculpted=true;g.add(o);return o}
 const cloth=paint(m.cloth),trim=paint(m.trim,1),hide=paint('#4a2c1d')
 const hem=1.42
 put(sheet(c,-.34,.3,-hem,hem),cloth)
 for(const [a,b] of [[-.36,-.315],[.275,.32]])put(sheet(c,a,b,-hem-.03,hem+.03,.006),trim)
 for(const s of [-1,1])put(sheet(c,-.34,.3,s*hem,s*(hem+.08),.006),trim)
 put(sheet(c,-.06,.02,-ARC,ARC,.012),hide)
 const seat=new T.SphereGeometry(.25*k,18,12);seat.scale(.86,.4,1.3);put(seat,hide,0,y+.01,-.02)
 put(new T.TorusGeometry(.19*k,.055*k,8,16,Math.PI),hide,0,y-.01,-.34*k,-.3);put(new T.TorusGeometry(.2*k,.02*k,6,16,Math.PI),trim,0,y+.035*k,-.36*k,-.3)
 put(new T.SphereGeometry(.06*k,12,8),trim,0,y+.15*k,.34*k);put(new T.CylinderGeometry(.03*k,.05*k,.14*k,8),hide,0,y+.07*k,.34*k)
 g.userData.top=y;g.userData.spread=Math.max(.5,Math.min(.95,.22+1.05*m.size*c.far[ROWS>>1][RAYS-4]));g.position.z=c.mid;return g
}
// Fetches the chosen beast before it is called.
export const whistle=p=>{const m=mounts[chosen(p)],def=m&&fileFor({name:m.as,kind:m.kind,i:m.i===7?1:m.i,boss:!!m.boss});if(def)request(def.url)}
// The beast, standing where the hero stands.
export function makeMount(id){
 const m=mounts[id],model=makeBeast(m.kind,m.i===7?1:m.i,!!m.boss,m.as),f=model.userData.rig
 const ready=()=>{
  clearTimeout(late);show();if(model.userData.saddled)return;model.userData.saddled=true
  model.scale.setScalar(m.size/(f.rig.scale.y||1))
  if(m.pale)for(const o of model.userData.figure.meshes)o.material=wash(o.material)
  const s=saddle(m,model.userData.figure,f.body);f.body.add(s);model.userData.seat=s
 }
 f.ridden=true;model.userData.dressed=ready
 // The plain shape stays out of sight while the file travels, unless it is very late.
 const show=()=>{f.rig.visible=true},late=setTimeout(show,15000);late.unref?.();f.rig.visible=false
 fleshed(model,{name:m.as,kind:m.kind,i:m.i===7?1:m.i,boss:!!m.boss})
 if(model.userData.figure)ready()
 return model
}
const hip=new T.Vector3(),spot=new T.Vector3()
// Puts the rider in the saddle. Call after both have been posed.
export function sit(rider,beast,time){
 const f=rider.userData.rig,s=beast.userData.seat;if(!f||!s)return 0
 beast.updateMatrixWorld(true);spot.set(0,s.userData.top,-.05).applyMatrix4(s.matrixWorld)
 const k=f.rig.scale.y*rider.scale.y,leg=f.limbs[0].leg
 hip.set(0,leg.position.y*k+f.rig.position.y*rider.scale.y,0)
 rider.position.set(spot.x,spot.y-hip.y+.03*k,spot.z)
 const go=beast.userData.rig.gait||0,beat=Math.sin(beast.userData.rig.flow?.phase||0)
 f.body.rotation.set(.1+.13*go+.05*beat*go,0,0);f.head.rotation.x=-.08-.1*go-.04*beat*go
 f.limbs.forEach((l,i)=>{
  const side=i?1:-1
  l.leg.rotation.set(-1.02,0,side*s.userData.spread);if(l.shin)l.shin.rotation.x=1.18;if(l.ankle)l.ankle.rotation.set(-.16,0,-side*.3)
  l.arm.rotation.set(-.3+.05*beat*go,0,side*.1);if(l.elbow)l.elbow.rotation.set(-.85,-side*.45,0)
  if(l.weapon&&!l.stowed){l.stowed=true;l.weapon.scale.multiplyScalar(1e-4)}
 })
 return rider.position.y-beast.position.y
}
export function dismount(rider){
 rider?.userData.rig?.limbs.forEach(l=>{if(l.stowed){l.stowed=false;l.weapon.scale.multiplyScalar(1e4)}if(l.elbow)l.elbow.rotation.set(0,0,0)})
}

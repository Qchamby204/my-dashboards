// One cat or dog for every town. They potter about by day, sleep after dark,
// and will keep you company for a while once you have said hello properly.
import * as T from './three.js'
import {build} from './props.js'
import {request,ready} from './sculpt.js'
export const coats={dog:'models/pet-dog.glb?v=cf7527dc1d2f',cat:'models/pet-cat.glb?v=d8a0857ae881',goat:'models/pet-goat.glb?v=64d52f9eb543'}
const {sin,cos,max,min,PI}=Math
export const pets=[
 {name:'Biscuit',kind:'dog',fur:'#c98f4f',pale:'#f6e6c8',ear:'#8a5a30',tag:'#2867b8'},
 {name:'Cinder',kind:'cat',fur:'#3a3038',pale:'#c8602c',ear:'#2a2228',tag:'#d0673a'},
 {name:'Barnacle',kind:'dog',fur:'#7c8798',pale:'#f4f7fb',ear:'#5a6478',tag:'#3fa3bd'},
 {name:'Comet',kind:'cat',fur:'#cdbff0',pale:'#f6f2fb',ear:'#8a78c8',tag:'#ffd23f'},
 {name:'Saffron',kind:'dog',fur:'#e2b46c',pale:'#f8ead0',ear:'#b07a3c',tag:'#cf4a2a'},
 {name:'Moss',kind:'cat',fur:'#8a6a44',pale:'#e6d6b0',ear:'#5a4a2c',tag:'#2f9a7a'},
 {name:'Clinker',kind:'dog',fur:'#3c3640',pale:'#a87850',ear:'#26222a',tag:'#ff8a1c'},
 {name:'Duchess',kind:'cat',fur:'#f6f1ea',pale:'#fbe6dc',ear:'#e8c8b0',tag:'#ffbb40'}]
// The sculpted animals are painted in code colours: blue for the coat, grey for the pale
// parts and green for the collar. One picture then serves every animal of its kind.
const dyes=new Map()
function dyed(m,{fur,pale,tag}){
 const key=m.uuid+fur+pale+tag;if(dyes.has(key))return dyes.get(key)
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey(),u={coatHue:{value:new T.Color(fur)},paleHue:{value:new T.Color(pale)},tagHue:{value:new T.Color(tag)}}
 c.userData={...m.userData};c.onBeforeCompile=(s,r)=>{base.call(m,s,r);Object.assign(s.uniforms,u)
  s.fragmentShader='uniform vec3 coatHue,paleHue,tagHue;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {vec3 q=diffuseColor.rgb;float hi=max(q.r,max(q.g,q.b)),lo=min(q.r,min(q.g,q.b)),sat=(hi-lo)/(hi+.001),blue=smoothstep(.12,.34,(q.b-q.r)/(q.b+.001)),green=smoothstep(.15,.4,(q.g-max(q.r,q.b))/(q.g+.001)),grey=(1.-smoothstep(.2,.4,sat))*(1.-blue);
   diffuseColor.rgb=mix(mix(mix(q,paleHue*hi*1.5,grey),coatHue*(.28+hi*1.25),blue),tagHue*hi*1.5,green);}`)}
 c.customProgramCacheKey=()=>name+'-pet';dyes.set(key,c);return c
}
function sculpt(root,kind,colours){
 const f=root.userData.pet,put=asset=>{
  if(!asset||root.userData.gone)return
  const joint={body:f.spine,head:f.head,tail:f.tail,forep:f.legs[0],foren:f.legs[1],hindp:f.legs[2],hindn:f.legs[3]},list=[],half=new T.Matrix4().makeScale(.5,.5,.5)
  // At rest every joint stands straight, so its own place is all that has to be undone.
  const rest={body:[0,0,0],head:[0,.54,.31],tail:[0,.5,-.3],forep:[.09,.39,.2],foren:[-.09,.39,.2],hindp:[.09,.39,-.22],hindn:[-.09,.39,-.22]}
  asset.scene.updateMatrixWorld(true);asset.scene.traverse(o=>{if(o.isSkinnedMesh)list.push(o)})
  root.traverse(o=>{if(o.isMesh)o.visible=false})
  const lod=new T.LOD(),shade=root.children[root.children.length-1];if(shade.isMesh)shade.visible=true
  for(const m of list){
   const names=m.skeleton.bones.map(b=>b.name.toLowerCase()),inv=m.skeleton.bones.map((b,i)=>{const [x,y,z]=rest[names[i]]||rest.body;return new T.Matrix4().makeTranslation(-x,-y,-z).multiply(half).multiply(b.matrixWorld).multiply(m.skeleton.boneInverses[i])})
   const g=new T.SkinnedMesh(m.geometry,dyed(m.material,colours));g.bind(new T.Skeleton(names.map(n=>joint[n]||f.spine),inv),new T.Matrix4());g.frustumCulled=false;g.castShadow=!m.userData.lod;g.receiveShadow=true
   lod.addLevel(g,[0,8,17][m.userData.lod||0])
  }
  root.add(lod)
 }
 const got=ready(coats[kind]);if(got)put(got);else request(coats[kind]).then(put)
 return root
}
export function makePet(i){const root=petFrame(i);return sculpt(root,pets[i].kind,pets[i])}
function petFrame(i){
 const {kind,fur,pale,ear,tag}=pets[i],dog=kind==='dog',eye=dog?'#1c1418':'#7fd04a',root=new T.Group(),spine=new T.Group();root.add(spine)
 const part=(rows,x,y,z,to=spine)=>{const g=build(rows);g.position.set(x,y,z);to.add(g);return g}
 part([['ball',fur,0,0,0,.27,.29,.68],['ball',pale,0,-.03,.24,.22,.26,.24],...(dog?[]:[-.16,0,.14].map(z=>['box',ear,0,.12,z,.17,.05,.05]))],0,.44,0)
 const head=part([['ball',fur,0,.1,.06,.29,.27,.28],['ball',pale,0,.03,.2,.15,.13,dog?.26:.13],['ball','#1c1418',0,.07,dog?.33:.265,.06,.045,.05],
  ...[-1,1].flatMap(s=>[['ball',eye,s*.08,.14,.18,.05,.06,.04],dog?['ball',ear,s*.15,.1,.02,.08,.24,.13,0,0,s*.25]:['cone',ear,s*.09,.27,.04,.11,.17,.07,0,0,-s*.14]]),
  ['tube',tag,0,-.05,0,.2,.06,.22]],0,.54,.31)
 const legs=[[.09,.2],[-.09,.2],[.09,-.22],[-.09,-.22]].map(([x,z])=>part([['ball',fur,0,-.07,0,.11,.24,.13],['ball',fur,0,-.2,0,.08,.26,.09],['ball',pale,0,-.35,.02,.1,.08,.13]],x,.39,z))
 const tail=part(dog?[['ball',fur,0,.14,-.05,.09,.34,.1,-.35],['ball',pale,0,.29,-.12,.09,.13,.1]]:[['ball',fur,0,.18,-.04,.065,.44,.07,-.2],['ball',ear,0,.4,-.05,.07,.12,.07]],0,.5,-.3)
 const blot=new T.Mesh(new T.CircleGeometry(1,12).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x1b203b,transparent:true,opacity:.2,depthWrite:false}));blot.scale.set(.2,1,.4);blot.position.y=.04;root.add(blot)
 root.userData.pet={spine,head,legs,tail,dog,phase:0,sit:0,nap:0,point:0};root.scale.setScalar(.78);return root
}
// A goat shares the skeleton, so the same poses move it.
export function makeGoat(k=0){
 const fur=['#e9e2d4','#b98f62','#6a5a50','#d8c8aa'][k%4],horn='#5a4a3c',root=petFrame(1),f=root.userData.pet
 const swap=(g,rows)=>{const n=build(rows).children[0],o=g.children[0];o.geometry.dispose();o.geometry=n.geometry}
 swap(f.spine.children[0],[['ball',fur,0,.03,0,.36,.4,.8],['ball',fur,0,.13,.2,.26,.3,.34]])
 swap(f.head,[['ball',fur,0,.16,.1,.2,.24,.34,.35],['ball','#f2ece0',0,.08,.25,.13,.13,.14],['ball',fur,.15,.18,.02,.16,.06,.09,0,0,-.3],['ball',fur,-.15,.18,.02,.16,.06,.09,0,0,.3],['cone',horn,.06,.36,-.03,.055,.26,.055,-.5],['cone',horn,-.06,.36,-.03,.055,.26,.055,-.5],['cone',fur,0,-.03,.24,.07,.16,.05,3.14],['ball','#1c1418',.09,.2,.17,.04,.04,.05],['ball','#1c1418',-.09,.2,.17,.04,.04,.05]])
 for(const l of f.legs)swap(l,[['ball',fur,0,-.06,0,.13,.26,.15],['tube',fur,0,-.22,0,.065,.26,.065],['ball',horn,0,-.36,.01,.085,.08,.1]])
 swap(f.tail,[['ball',fur,0,.06,-.02,.08,.16,.07,-.4]]);root.scale.setScalar(1.12);return sculpt(root,'goat',{fur,pale:'#f2ece0',tag:'#b5452f'})
}
// mood: walk, sit, nap or happy. speed is in metres a second.
export function posePet(m,dt,t,mood,speed){
 const f=m?.userData.pet;if(!f)return
 const ease=(k,to,rate=5)=>f[k]+=(to-f[k])*min(1,dt*rate)
 ease('sit',mood==='sit'||mood==='happy'&&!f.dog?1:0);ease('nap',mood==='nap'?1:0,2);f.phase+=dt*speed*4.6
 const go=min(1,speed/1.2)*(1-f.sit)*(1-f.nap),swing=speed>2.4?.95:.55
 f.spine.position.y=-.29*f.nap-.03*f.sit+max(0,sin(f.phase*2))*.03*go+(mood==='happy'&&f.dog?Math.abs(sin(t*9))*.07:0)
 f.spine.rotation.set(-.46*f.sit,0,.12*f.nap);f.spine.position.z=-.06*f.sit
 f.legs.forEach((l,k)=>{l.rotation.x=sin(f.phase*2+(k===0||k===3?0:PI))*swing*go+(k>1?-1.05*f.sit-1.5*f.nap:.46*f.sit-1.4*f.nap);l.position.y=.39-(k>1?.02*f.sit:0)})
 ease('point',mood==='point'?1:0,6)
 f.head.rotation.set(.4*f.sit+.5*f.nap+(mood==='happy'?-.25:mood==='graze'?1.15:0),f.nap*.7+(1-f.nap)*.25*sin(t*.8),mood==='happy'?.16*sin(t*3):0);f.head.position.y=.54-.05*f.nap+.01*sin(t*2)
 // Pointing: nose out, one paw up, tail straight behind and still.
 if(f.point>.01){const k=f.point;f.head.rotation.x+=(-.12-f.head.rotation.x)*k;f.head.rotation.y*=1-k;f.head.position.z=.31+.05*k;f.legs[0].rotation.x+=(-.85-f.legs[0].rotation.x)*k}else f.head.position.z=.31
 f.tail.rotation.set(f.nap*-1.3-.5*f.sit,0,f.dog?sin(t*(mood==='happy'?17:7))*(mood==='happy'?.7:.25)*(1-f.nap):.35*sin(t*1.6))
}

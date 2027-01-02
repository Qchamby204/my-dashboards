// The trophy hall: one long room that fills with what a hero has won. Rules and words first, then the room.
//   p.hall = {stand:[6], arm:[4], mount:id}   what the player put where; anything else is filled in order
// main.js lends the running game as `g`, as it does for the Tower, with: dress(gear), take(unit), pick(kind,k), book(), steed(id), person gear.
import {gate,opensAt} from './opens.js'
import * as T from './three.js'
import {Hall,metal,wood,cloth} from './halls.js'
import {brazier,lantern} from './crypts.js'
import {TIMBER,METAL,GLOW,LEAF} from './vault.js'
import {build} from './props.js'
import {request} from './sculpt.js'
import {bodies,armsFor} from './figures.js'
import {fileFor} from './beasts.js'
import {wearCape} from './skillcape.js'
import {remember} from './tidy.js'
import {armedSets,foundOf} from './wardrobe.js'
import {troves} from './troves.js'
import {arsenal,armName,hasArm} from './families.js'
import {fishList} from './fishing.js'
import {mounts,hasMount,makeMount} from './mounts.js'
import {capes,capeName} from './skills.js'
import {keepers,rare,land} from './lore.js'
const {PI,sin,cos,hypot,min,max,cbrt}=Math,Y=[0,1,0],gold='#d8a548'
export const hallLevel=gate.hall,stands=6,racks=4,pegs=24
// --- What has been won ---------------------------------------------------------------------
const orders=['Wayfarer','Copperthorn','Winterglass','Astral','Sunlion','Wildroot','Cinder','Firstlight']
// Four pieces of a set are enough to fill a stand. What is missing stays off it.
export const setsWon=p=>armedSets.filter(s=>foundOf(p,s).length>=4)
export const setName=s=>troves[s]?.n||orders[s-1]||'What you wear today'
export const armsWon=p=>Object.keys(arsenal).filter(id=>hasArm(p,id))
export const mountsWon=p=>mounts.filter(m=>hasMount(p,m.id)).map(m=>m.id)
// The heaviest fish from each land, or nothing.
export const bestFish=p=>land.map((_,i)=>fishList.filter(f=>f.i===i).map(f=>({...f,grams:+p.fishing?.records?.[f.id]?.best||0})).filter(f=>f.grams>0).sort((a,b)=>b.grams-a.grams)[0]||null)
const kinds={stand:[stands,setsWon],arm:[racks,armsWon],mount:[1,mountsWon]}
// What stands where: first what the player chose, then whatever has no place yet.
export function placed(p,kind){
 const {0:n,1:won}=kinds[kind],have=won(p),h=p.hall?.[kind],mine=Array.from({length:n},(_,k)=>{const v=Array.isArray(h)?h[k]:undefined;return v==='none'||v==='now'&&kind==='stand'||have.some(o=>o===v)?v:null})
 const spare=have.filter(o=>!mine.includes(o))
 return mine.map((v,k)=>v==='none'?null:v??spare.shift()??(kind==='stand'&&!k&&!mine.includes('now')?'now':null))
}
// Everything that could stand at a spot, for the list a tap opens.
export function choices(p,kind){
 const now=placed(p,kind),name={stand:setName,arm:id=>armName(id,p.cls),mount:id=>mounts[id].name}[kind]
 return [...(kind==='stand'?['now']:[]),...kinds[kind][1](p)].map(id=>({id,n:name(id),at:now.indexOf(id)}))
}
// Putting something somewhere takes it from where it stood, so nothing is ever shown twice.
export function put(p,kind,k,id){
 const list=choices(p,kind);if(!kinds[kind]||!(k>=0&&k<kinds[kind][0])||id!=='none'&&!list.some(o=>o.id===id))return false
 const now=placed(p,kind).map(v=>v??'none'),from=now.indexOf(id);if(from>=0&&id!=='none')now[from]=now[k];now[k]=id;(p.hall??={})[kind]=now;return true
}
export function mendHall(h){
 if(!h.hall)return
 const ok=h.hall&&typeof h.hall==='object'&&!Array.isArray(h.hall),out={}
 if(ok)for(const kind in kinds){const a=h.hall[kind];if(Array.isArray(a))out[kind]=a.slice(0,kinds[kind][0]).map(v=>typeof v==='string'&&v.length<24||Number.isInteger(v)&&v>=0&&v<40?v:null)}
 if(Object.keys(out).length)h.hall=out;else delete h.hall
}
export function tally(p){
 return [['Keepers',p.bosses?.filter(i=>i>=0&&i<8).length||0,8],['Rare champions',p.rares?.filter(i=>i>=0&&i<8).length||0,8],['Lands with a fish',bestFish(p).filter(Boolean).length,8],['Armour',min(stands,setsWon(p).length),stands],['Weapons',min(racks,armsWon(p).length),racks],['Capes',min(pegs,capes(p).length),pegs]]
}
export const hallCard=(p,btn)=>{
 if(p.level<opensAt(p,'hall'))return '<div class="tile"><small class="eyebrow">Your trophy hall</small><p>Somebody has left you a very long room. The key arrives at level '+hallLevel+'.</p></div>'
 const t=tally(p),n=t.reduce((a,q)=>a+q[1],0),of=t.reduce((a,q)=>a+q[2],0)
 return '<div class="tile hallCard"><small class="eyebrow">Your trophy hall</small><h3>'+(n?n+' of '+of+' places filled':'All walls and no trophies')+'</h3><p>Keepers’ heads, the heaviest fish of each land, armour, named weapons and every cape you earn. They go up as you win them.</p>'+btn('hall-go','Walk in','btn')+'</div>'
}
const headText=[
 'It looks smaller without the den around it. It still doesn’t look small.','The antlers hum a little when it rains. You’ve decided that’s the antlers.','Frost keeps coming back to the beard. You have stopped wiping it off.',
 'The eyes follow you, but only after sunset.','A golden mane, brushed once a week by nobody you have hired.','Something is growing out of the left side. You water it.','Still warm. Good for drying gloves.','Of all of them, this one looks the least surprised to be here.']
const rareText=['It ran for most of a day before you caught it.','The tusks were red before you met.','A feather falls off every winter. Another grows back.','At night you can see a star where its eye should be.','It smells of truffles. Visitors ask about it.','It seems to be listening for something.','The teeth still glow if you talk about the weather.','Look through it and the wall behind is a different colour.']
const sizeText=g=>g>=1000?(g/1000).toFixed(1)+' kg':g+' g'

// --- The room ------------------------------------------------------------------------------
export const floor=[-7,7,-15,15],entry={x:0,z:13,angle:PI,yaw:0}
export const standAt=[[-3.5,6],[3.5,6],[-3.5,0.5],[3.5,0.5],[-3.5,-5],[3.5,-5]],dais=[0,-10.2],bookAt=[2.5,11.3]
const row=k=>-12.25+k*3.5
const blocks=[...standAt.map(([x,z])=>[x-.95,x+.95,z-.95,z+.95]),[-2,2,dais[1]-2.1,dais[1]+2.1],[bookAt[0]-.5,bookAt[0]+.5,bookAt[1]-.4,bookAt[1]+.4],[-6.9,-5.6,12.6,14],[5.6,6.9,12.6,14],[-6.9,-5.6,-14.4,-13],[5.6,6.9,-14.4,-13]]
export const open=(x,z)=>x>floor[0]+.9&&x<floor[1]-.9&&z>floor[2]+.9&&z<floor[3]-.7&&!blocks.some(b=>x>b[0]-.3&&x<b[1]+.3&&z>b[2]-.3&&z<b[3]+.3)
// Part of a sculpted creature or weapon as a still shape: the triangles that follow the named joints. Picture and points are shared with the live one.
const cuts=remember(new Map())
export function still(asset,key,keep,lod=0){
 const name=asset.url+key+lod;if(cuts.has(name))return cuts.get(name).clone()
 const out=new T.Group(),v=new T.Vector3(),box=new T.Box3();asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{
  if(!o.isSkinnedMesh||(o.userData.lod||0)!==lod)return
  const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,names=o.skeleton.bones.map(b=>b.name.toLowerCase()),hold=new Uint8Array(si.count),lay=new T.Matrix4().multiplyMatrices(o.skeleton.bones[0].matrixWorld,o.skeleton.boneInverses[0]).multiply(o.bindMatrix)
  for(let i=0;i<si.count;i++){let w=0;for(let c=0;c<4;c++)if(keep(names[si.getComponent(i,c)]))w+=sw.getComponent(i,c);hold[i]=w>.45?1:0}
  const ix=g.index.array,list=[];for(let i=0;i<ix.length;i+=3)if(hold[ix[i]]&&hold[ix[i+1]]&&hold[ix[i+2]])list.push(ix[i],ix[i+1],ix[i+2])
  if(!list.length)return
  const cut=new T.BufferGeometry();for(const n in g.attributes)cut.setAttribute(n,g.attributes[n]);cut.setIndex(list);cut.userData.shared=true
  for(const i of new Set(list))box.expandByPoint(v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(lay))
  cut.boundingSphere=new T.Sphere(new T.Vector3(),1e4)
  const m=new T.Mesh(cut,o.material);m.matrixAutoUpdate=false;m.matrix.copy(lay);m.castShadow=false;m.frustumCulled=false;out.add(m)
 })
 const mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());for(const m of out.children)m.matrix.premultiply(new T.Matrix4().makeTranslation(-mid.x,-mid.y,-mid.z))
 out.userData.size=size.toArray();out.userData.count=out.children.reduce((n,m)=>n+m.geometry.index.count/3,0);cuts.set(name,out);return out.clone()
}
const tones=[['#7c8f6a','#d9c48a'],['#b5713a','#f0c080'],['#9cc4d8','#f2fbff'],['#6a5a9a','#d8c8ff'],['#d8a840','#fff0b8'],['#4c8f52','#d8f0a0'],['#b8452c','#ffb070'],['#e0b0c8','#fff4f0']]
export const fishModel=(i,rank=0)=>{const {0:a,1:b}=tones[i%8],c=rank===3?gold:b;return build([['ball',a,0,0,0,1,.36,.2],['ball',b,.04,-.07,0,.8,.24,.19],['ball',a,.36,.01,0,.34,.27,.19],['cone',c,-.56,.1,0,.16,.34,.04,0,0,.95],['cone',c,-.56,-.1,0,.16,.34,.04,0,0,2.2],['cone',c,.02,.2,0,.34,.2,.03,0,0,.35],['cone',c,-.1,-.19,0,.16,.16,.03,0,0,2.9],['cone',c,.16,-.03,.1,.14,.2,.03,.7,0,1.9],['ball','#f6f2e2',.4,.05,.075,.07,.07,.04],['ball','#14141c',.41,.05,.092,.036,.036,.03],...(rank>1?[0,1,2,3].map(k=>['ball',c,-.25+k*.14,.07,.085,.07,.05,.02]):[])])}
async function raise(hue,plain){
 const lamps=[[0,5,9,'#ffd08a',2,12],[0,5,1,'#ffd08a',2,12],[0,5,-7,'#ffd08a',2,12],[0,3,-13,hue,1.4,9],...[-1,1].flatMap(s=>[-10,-3,4,11].map(z=>[s*5.4,3.6,z,'#ffb765',1.3,8]))]
 const h=new Hall({box:[-9,9,-17,17],hold:(x,z)=>x>-7.2&&x<7.2&&z>-15.2&&z<15.2,lamps,seed:83,gloss:.5,alt:'#6f4a32',dim:[.46,.42,.46],open:{x:6.9,z:14.9}},plain),{q}=h
 const H=7,oak=['#6f4228','#7c4b2e','#633a24'],stone=['#3d3a4c','#454156','#353243']
 q.slab([0,-.09,0],[1,0,0],[0,0,-1],Y,40,50,'#15121d',{bevel:.01,sink:0})
 for(let x=-7;x<6.9;x+=.7){let z=-15;while(z<14.9){const n=min(h.r(2,4),15-z);q.slab([x+.35,0,z+n/2],[0,0,1],[1,0,0],Y,n-.01,.69,h.pick(oak),{kind:TIMBER,bevel:.02,sink:.03});z+=n}}
 await h.pour()
 // Stone below, panels and a gilded rail above, and a beam over every second bay.
 for(const [a,b] of [[[-7,15],[-7,-15]],[[7,-15],[7,15]],[[-7,-15],[7,-15]],[[7,15],[-7,15]]]){const w=h.wall(a,b,H,{tones:stone,trim:'#57526a',course:[.7,1],long:[1.1,2.1]});for(const [y,s,o] of [[1.05,.12,.16],[H-.2,.3,.3]])q.block(w.at(w.L/2,y,o/2),w.U,Y,w.N,w.L,s,o,y>3?gold:oak[2],'ftu',y>3?metal:wood)}
 await h.pour()
 for(let z=-14;z<=14.1;z+=7)for(const s of [-1,1]){q.box(s*6.72,H/2,z,.5,H,.7,oak[2],0,wood);q.box(s*6.66,H-.55,z,.9,.35,.9,gold,0,metal);h.limb([[s*6.5,H-1.4,z],[s*5.2,H-.3,z],[s*3,H+.25,z]],.2,.16,oak[0],TIMBER,{rings:6,sides:5})}
 // The carpet leads to the far end.
 for(const [w,c,y] of [[2.9,'#a67a2e',.02],[2.72,'#3a1030',.03],[2.3,'#a67a2e',.036],[2.22,'#4a1434',.042]])q.slab([0,y,2.7],[1,0,0],[0,0,-1],Y,w,21.4,c,{...cloth,sink:0})
 // Boards for heads and fish, a brass plate under each.
 for(const s of [-1,1])for(let k=0;k<8;k++){const z=row(k)
  q.box(s*6.86,4.15,z,.14,2.1,1.9,oak[1],0,wood);q.box(s*6.8,4.15,z,.14,1.7,1.5,oak[2],0,wood);q.gem(s*6.78,5.3,z,.2,.5,gold,{kind:METAL,sides:4});q.box(s*6.76,2.92,z,.08,.2,.8,gold,0,metal)
  if(s<0||k%2===0){q.box(s*6.86,1.98,z,.12,1,2.2,oak[0],0,wood);q.box(s*6.8,1.98,z,.1,.78,1.96,'#2b2233',0,cloth);q.box(s*6.76,1.36,z,.08,.14,.7,gold,0,metal)}}
 for(const [x,z] of standAt){q.box(x,.14,z,1.9,.28,1.9,'#8d8392',0,{bevel:.06});q.box(x,.3,z,1.6,.06,1.6,'#4a1430',0,cloth);q.box(x-Math.sign(x)*.97,.16,z,.05,.14,.9,gold,0,metal)}
 q.turn(dais[0],0,dais[1],[[0,2.1,'#8d8392'],[.2,2.1,'#a59aa8'],[.22,1.9,gold,METAL],[.28,1.85,'#4a1430',LEAF],[.281,0]],{sides:24})
 // A rail with a peg for every cape.
 for(const y of [5.5,3.25]){q.box(0,y,-14.78,12.9,.14,.16,oak[2],0,wood);for(let k=0;k<12;k++)q.box(-5.9+k*1.073,y,-14.64,.07,.07,.2,gold,0,metal)}
 q.box(bookAt[0],.6,bookAt[1],.4,1.2,.34,oak[1],0,wood);q.slab([bookAt[0],1.26,bookAt[1]],[1,0,0],[0,.45,-.9],[0,.9,.45],.8,.6,oak[2],wood);q.slab([bookAt[0],1.32,bookAt[1]+.02],[1,0,0],[0,.45,-.9],[0,.9,.45],.66,.46,'#f3ead2',cloth)
 q.box(0,1.9,15,2.9,3.8,.14,oak[0],0,wood);for(const s of [-1,1])q.box(s*.3,1.9,14.94,.05,3.6,.05,oak[2],0,wood)
 for(const s of [-1,1]){for(const z of [13.3,-13.7])brazier(q,s*6.1,z,'#ffb35a',h.out,{h:1.5,r:.45,s:1,tone:'#8d8392'});for(const z of [-7,0,7])lantern(q,s*6.2,3.1,z,'#ffc468',h.out,1);h.banner(s*2.9,6.6,-14.5,0,1,.9,'#4a1430',gold)}
 for(const z of [9,1,-7]){h.limb([[0,H+.4,z],[0,5.7,z]],.03,.03,'#3b3540',METAL,{rings:2,sides:4});for(let j=0;j<8;j++){const a=j*PI/4,b=a+PI/4;h.limb([[sin(a),5.5,z+cos(a)],[sin(b),5.5,z+cos(b)]],.05,.05,gold,METAL,{rings:2,sides:5});q.gem(sin(a),5.75,z+cos(a),.05,.18,'#ffdf8a',{kind:GLOW,glow:1.6,sides:6})}h.out.lights.push([0,5.6,z,'#ffcf86',2])}
 await h.finish({dust:'#ffe2b8'})
 return h
}
export function trophyHall(scene,g){
 scene.background=new T.Color('#120f1c');scene.fog=new T.FogExp2('#2a2030',.004)
 const hemi=new T.HemisphereLight(0xffeedd,0x5a4658,1.9),key=new T.DirectionalLight(0xffdcb0,1.8),rim=new T.DirectionalLight(0xbfd0ff,.7);key.position.set(3,10,7);rim.position.set(-5,6,-8);scene.add(hemi,key,rim)
 const p=g.p,walls=[],shown={stand:[],arm:[],mount:[]},fish=bestFish(p),hung=capes(p).slice(0,pegs)
 let hall=null,left=false
 raise(g.hue,g.plain).then(h=>{if(left)return h.clear();hall=h;scene.add(h.group)}).catch(e=>console.error(e))
 const onWall=(o,x,y,z)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=x<-6?PI/2:x>6?-PI/2:0;q.add(o);scene.add(q);walls.push(q);return q}
 // --- Heads, fish and capes go up once ---
 const head=(who,x,z,size)=>{const def=fileFor(who);if(def)request(def.url).then(a=>{if(left||!a)return;a.url=def.url;const of=n=>n==='head'||n==='jaw',thin=still(a,'head',of,1),m=thin.userData.count>450?thin:still(a,'head',of,0),{0:w,1:h,2:d}=m.userData.size;if(!w)return;const k=size/max(w,h*.9);m.scale.setScalar(k);m.position.z=d*k/2-.12;onWall(m,x,4.2,z)})}
 for(let k=0;k<8;k++){
  if(p.bosses?.includes(k))head({name:keepers[k],kind:4,i:k,boss:true},-6.7,row(k),2)
  if(p.rares?.includes(k))head({name:rare[k],kind:0,i:k},6.7,row(k),1.7)
 }
 // Fish hang on the west wall. Weapons take every second place on the east one.
 fish.forEach((f,k)=>{if(!f)return;const m=fishModel(f.i,f.rank),n=min(1.75,.42+.58*cbrt(f.grams/1000));m.scale.setScalar(n);m.position.z=.1;onWall(m,-6.72,2,row(k))})
 hung.forEach((id,k)=>{const o=new T.Group();o.userData.rig={cape:new T.Group()};o.add(o.userData.rig.cape);wearCape(o,{id,trim:false,tier:/^land/.test(id)?4:0});o.rotation.y=PI;o.scale.setScalar(1.15);onWall(o,-5.9+(k%12)*1.073,k<12?5.4:3.15,-14.5)})
 // --- What can be swapped ---
 const armSpot=k=>({x:6.72,y:2,z:row(k*2+1)})
 function weapon(k,id){
  shown.arm[k]?.removeFromParent();const old=walls.indexOf(shown.arm[k]);if(old>=0)walls.splice(old,1);shown.arm[k]=null;if(!id)return
  const url=bodies[armsFor({cls:p.cls,gear:{weapon:{slot:'weapon',arm:id}}})],at=armSpot(k),hold=onWall(new T.Group(),at.x,at.y,at.z);shown.arm[k]=hold
  if(url)request(url).then(a=>{if(left||!a||shown.arm[k]!==hold)return;a.url=url;const pair=['handr','handl'].map(n=>still(a,n,b=>b.replace(/[^a-z]/g,'')===n,0)).filter(m=>m.children.length)
   pair.forEach((m,j)=>{const {0:w,1:h,2:d}=m.userData.size,long=max(w,h,d),flat=w<d,size=(pair.length>1?1.35:2.1)/long,q=new T.Group();m.scale.setScalar(size);if(flat)m.rotation.y=PI/2;q.add(m);q.rotation.z=h>max(w,d)*1.3?(pair.length>1&&j?-1:1)*(PI/2-(pair.length>1?.75:.16)):0;q.position.set(pair.length>1&&h<=max(w,d)*1.3?0:0,0,.12+j*.1);hold.add(q)})})
 }
 function figure(k,id){
  if(shown.stand[k])g.take(shown.stand[k]);shown.stand[k]=null;if(!id)return
  const {0:x,1:z}=standAt[k];shown.stand[k]=g.unit({x,z,i:0,poi:'guest',stand:k,cls:p.cls,race:p.race,name:setName(id),build:()=>{const m=g.dress(id);m.userData.stuffed=true;return m}})
 }
 function beast(id){if(shown.mount[0])scene.remove(shown.mount[0]),g.scrap(shown.mount[0]);shown.mount[0]=null;if(id==null)return;const m=makeMount(id);m.position.set(dais[0],.28,dais[1]);m.rotation.y=.5;scene.add(m);shown.mount[0]=m}
 const show={stand:figure,arm:weapon,mount:(k,id)=>beast(id)}
 const fill=kind=>placed(p,kind).forEach((id,k)=>{if(shown[kind].was?.[k]!==id)show[kind](k,id);(shown[kind].was??=[])[k]=id})
 const uses=()=>{
  const out=[],near=(x,z,prompt,act,reach=2.6)=>{const d=hypot(p.x-x,p.z-z);if(d<reach)out.push([d,{x,z,prompt,act}])}
  standAt.forEach(([x,z],k)=>near(x,z,shown.stand.was?.[k]?'Change this armour':'An empty stand',()=>g.pick('stand',k),2.3))
  near(dais[0],dais[1]+1.9,'Choose who stands here',()=>g.pick('mount',0),1.9);near(...bookAt,'Open your field notes',g.book,1.9)
  for(let k=0;k<racks;k++){const at=armSpot(k);near(at.x,at.z,shown.arm.was?.[k]?'Change this weapon':'An empty rack',()=>g.pick('arm',k),2.1)}
  for(let k=0;k<8;k++){const z=row(k),won=p.bosses?.includes(k),f=fish[k],r=p.rares?.includes(k)
   near(-6.6,z,won?'Look at '+keepers[k].replace(/^The /,'the '):f?'Look at the fish':'An empty board',()=>g.say(won?keepers[k]:land[k],(won?headText[k]:'This board is for '+keepers[k]+', who still needs it.')+(f?' Below it: '+f.name+', '+sizeText(f.grams)+'.':' The small board below is for a fish from '+land[k]+'.'),6500),2)
   if(k%2===0)near(6.6,z,r?'Look at '+rare[k].replace(/^The /,'the '):'An empty board',()=>g.say(r?rare[k]:land[k],r?rareText[k]:'This board is for '+rare[k]+', somewhere in '+land[k]+'.',5600),1.9)
   else if(r)near(5.2,z+1.2,'Look at '+rare[k].replace(/^The /,'the '),()=>g.say(rare[k],rareText[k],5600),1.2)}
  near(0,-14,'Look at the capes',()=>g.say('The long rail',hung.length?'You have earned '+hung.length+': '+hung.map(k=>capeName(k)).join(', ')+'.':'Twenty-four pegs. Take any skill to 99 and the first one is used.',7000),2.6)
  return out.sort((a,b)=>a[0]-b[0])[0]?.[1]||null
 }
 return {
  title:'The trophy hall',entry,free:open,ground:(x,z)=>standAt.some(([a,b])=>hypot(x-a,z-b)<.8)?.33:0,steer:()=>null,clear:()=>true,cine:null,get hall(){return hall},shown,walls,fill,label:()=>'Trophy hall',
  map:{rects:[floor],den:{x:0,z:0,r:0}},braces:[],
  populate(){fill('stand');fill('arm');fill('mount')},
  close(){left=true},slain(){},step(){},scene:()=>false,skip(){},
  tick(t,camera){
   hall?.tick(t,p,camera,g.detail)
   const u=camera?camera.position.x-p.x:0,v=camera?camera.position.z-p.z:0,l=hypot(u,v)||1,out=camera&&(Math.abs(camera.position.x)>6.4||Math.abs(camera.position.z)>14.3)
   // What hangs on a wall the camera looks through is left undrawn with the wall.
   for(const o of walls){const d=(o.position.x-p.x)*u/l+(o.position.z-p.z)*v/l;o.visible=!(out&&d>.2&&(Math.abs(o.position.x)>6?Math.abs(camera.position.x)>6.4&&o.position.x*camera.position.x>0:camera.position.z<-14.3))}
   {const m=shown.mount[0];if(m){const {0:x,1:z}=dais;m.visible=!(camera&&((x-p.x)*u+(z-p.z)*v)/l>.8&&Math.abs((x-p.x)*v-(z-p.z)*u)/l<2.2)}}
   for(const e of shown.stand)if(e?.m){e.m.rotation.y=e.x<0?PI/2-.35:-PI/2+.35;const f=e.m.userData.figure;if(f&&!f.bald){f.bald=true;for(const m of f.meshes)if(m.userData.face){m.material=blank;}}
    const d=((e.x-p.x)*u+(e.z-p.z)*v)/l;e.m.visible=!(camera&&d>.6&&Math.abs((e.x-p.x)*v-(e.z-p.z)*u)/l<1.1)}
  },
  use:()=>g.dead()?null:uses(),exposed:()=>false,warning:()=>'',pull:()=>1,objective:()=>'Look around, or tap a stand, a rack or the round step to change what is there',target:()=>null
 }
}
// A head of plain dark wood under the helm.
const blank=new T.MeshStandardMaterial({color:'#4a3022',roughness:.7});blank.userData={shared:true}

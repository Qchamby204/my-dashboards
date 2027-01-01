// Where the five crafts are worked: an anvil, a carpenter's bench, a sewing table, a cooking pot and a brewing
// bench. Built in code to the measure of the motions in motion.js (`crafts`), so hands and work always meet: a
// stand is as tall as the hero who uses it. The hero stands at the origin and looks along +Z.
import * as T from './three.js'
import {crafted} from './tools.js'
import {Chips} from './harvest.js'
const {sin,cos,PI,max,min,floor}=Math
// What the work is made of, by grade: metal, wood, leather, a dish and a draught.
const metals=['#c98a4a','#9aa4b0','#a9bccf','#b9b0e6','#f0b030','#2f8a5c','#8a3a20','#7a1c2c'],hot=['#ffb04a','#ff9a3c','#ffb878','#e6b8ff','#ffe070','#9affb0','#ff7a2a','#ff4a5a']
const woods=['#c89a62','#b8743c','#c9c4b4','#a688c8','#d8b04a','#8a6a44','#6a3a2c','#e0cfa0'],cloths=['#8a5a34','#a0522d','#8fa3b4','#6a5a9c','#c08a34','#4a6a3c','#7a2e22','#d8c8f0']
const broths=['#c9843a','#d8a24a','#c8b890','#b08ad0','#e0a030','#7a9a3a','#d8502a','#f0dca0'],draughts=['#ff5a6a','#ff9a3c','#6ad8ff','#b88aff','#ffe05a','#5affa0','#ff6a1c','#fff0c0']
const iron='#454d5c',dark='#2a2f3b',oak='#5e3b24',plank='#7d5233',brass='#d9a045',stone='#3d4250'
const lit=(hue,opacity=1)=>new T.MeshBasicMaterial({color:hue,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
const disc=(r,hue,o)=>{const m=new T.Mesh(new T.CircleGeometry(r,22).rotateX(-PI/2),lit(hue,o));return m}
// Tongues of fire that flicker each in their own time.
function flames(n,wide,high){
 const g=new T.Group(),hues=['#ff6a1c','#ffa030','#ffe08a']
 for(let i=0;i<n;i++){const k=i%3,m=new T.Mesh(new T.ConeGeometry(.05+.02*(2-k),1,6,1,true).translate(0,.5,0),lit(hues[k],.86)),a=i*2.4;m.position.set(sin(a)*wide*(1-.25*k),0,cos(a)*wide*(1-.25*k));m.userData.high=high*(1-.24*k);g.add(m)}
 g.userData.step=t=>g.children.forEach((m,i)=>{m.scale.y=m.userData.high*(.72+.28*sin(t*(9+i%4)+i*1.9));m.rotation.z=.12*sin(t*6+i)});return g
}
// Each answers {solid, parts, step(t, phase, busy)}. `phase` is that of the hero's own motion.
const make={
 smith(g){
  const solid=crafted(s=>{
   s.lathe([[.27,0],[.28,.08],[.24,.1],[.225,.5],[.25,.52],[.25,.56]],oak,{z:.66,sides:12});for(const y of [.14,.44])s.lathe([[.25,y],[.258,y+.02],[.25,y+.06]],iron,{z:.66,sides:12,metal:.8})
   s.block(0,.6,.66,.44,.09,.28,iron,{metal:.8,top:.82});s.block(0,.7,.66,.26,.13,.17,iron,{metal:.8,top:1.15});s.block(0,.87,.66,.5,.22,.25,'#59616f',{metal:.85});s.block(0,.978,.66,.5,.016,.25,'#a7b1bf',{metal:.95})
   s.bar([[.22,.9,.66],[.36,.92,.66],[.52,.965,.66]],[.1,.07,.008],'#59616f',{sides:10,metal:.85});s.block(-.3,.93,.66,.16,.1,.2,'#59616f',{metal:.85,top:.9})
   // The hearth behind it and a barrel to quench in.
   s.block(.82,.36,.95,.62,.72,.6,stone);s.block(.82,.75,.95,.7,.08,.68,dark);s.block(.82,1.15,1.2,.62,.72,.12,stone,{top:.8});s.block(.82,1.5,1.2,.5,.06,.16,iron,{metal:.8})
   s.lathe([[.17,0],[.2,.25],[.17,.52],[.15,.5],[.15,.44]],plank,{x:-.78,z:.8,sides:12});for(const y of [.1,.38])s.lathe([[.197,y],[.203,y+.03],[.197,y+.06]],iron,{x:-.78,z:.8,sides:12,metal:.8})
  }),bar=crafted(s=>{s.block(-.02,1.008,.62,.1,.034,.26,hot[g],{lit:.85,rz:.0});s.block(-.02,1.008,.77,.07,.03,.06,metals[g],{lit:.3,metal:.8})})
  // Tongs: the jaws on the bar, the handles in the left hand.
  const tongs=crafted(s=>{for(const d of [-1,1])s.bar([[.02,1.02+.014*d,.58],[.11,1.05,.535],[.27,1.1-.012*d,.455+.006*d],[.37,1.13-.02*d,.405+.012*d]],[.012,.014,.012,.013],iron,{sides:6,metal:.8})})
  const fire=flames(9,.17,.36);fire.position.set(.82,.78,.92);const coals=disc(.27,'#ff6a1c');coals.position.set(.82,.795,.92)
  const sparks=new Chips(.02,true,.55);let struck=-1
  return {solid,parts:[bar,tongs,fire,coals,sparks.mesh],step(t,phase,busy,dt){
   fire.userData.step(t);const n=floor(phase-.46),ring=max(0,1-(phase-.46-n)*6);bar.position.y=tongs.position.y=-.006*ring
   if(n>struck){if(struck>=0&&busy!==null)sparks.burst(-.02,1.03,.62,PI*(n%2?.8:1.2),n%3?hot[g]:'#fff2c8',12);struck=n}
   sparks.step(dt)
  },flare:phase=>max(0,1-(((phase-.46)%1+1)%1)*3.2)}
 },
 carve(g){
  const solid=crafted(s=>{
   s.block(0,1.0,.56,1.5,.07,.44,plank);for(const x of [-.64,.64])for(const z of [.4,.72])s.block(x,.48,z,.085,.97,.085,oak);s.block(0,.28,.56,1.3,.05,.34,oak);s.block(0,.9,.36,1.34,.1,.04,oak)
   s.block(-.02,1.065,.5,1.16,.05,.17,woods[g]);for(let i=0;i<5;i++)s.block(-.02,1.0915,.435+i*.03,1.14,.0015,.006,oak)
   s.block(.6,1.09,.5,.05,.11,.2,iron,{metal:.8});s.bar([[.62,1.1,.5],[.76,1.1,.5]],.018,iron,{metal:.8})
   // Spare boards, and a saw on the shelf.
   for(let i=0;i<3;i++)s.block(-.1+.05*i,.33+.05*i,.56,.9,.045,.2,woods[g],{ry:.06*i});s.block(-.55,1.06,.68,.12,.05,.12,brass,{metal:.8,ry:.4})
  }),chips=new Chips(.03,false,.5)
  // Curls of wood that gather on the bench.
  const curls=Array.from({length:7},(_,i)=>{const m=new T.Mesh(new T.TorusGeometry(.028+.007*(i%3),.011,4,10,5),new T.MeshLambertMaterial({color:woods[g],side:T.DoubleSide}));m.position.set(-.4+.15*i,1.055,.68+.03*(i%2));m.rotation.set(i,i*2,0);return m})
  let cut=-1
  return {solid,parts:[...curls,chips.mesh],step(t,phase,busy,dt){
   const q=phase%1,n=floor(phase*12);if(q>.16&&q<.5&&n!==cut&&busy){cut=n;const u=(q-.1)/.42;chips.burst(-.25+.5*u,1.17,.47,-PI/2+.5,woods[g],2)}
   chips.step(dt);curls.forEach((m,i)=>m.visible=phase>1+i*1.5)
  }}
 },
 sew(g){
  const solid=crafted(s=>{
   s.block(0,1.02,.6,1.3,.06,.56,plank);for(const x of [-.56,.56])for(const z of [.38,.82])s.bar([[x,0,z],[x,.5,z],[x,1,z]],[.03,.045,.035],oak)
   // The cloth lies across the table and hangs over its edge.
   s.block(.03,1.058,.56,.86,.018,.46,cloths[g]);s.block(.03,.9,.318,.84,.32,.02,cloths[g],{rx:-.1});for(const x of [-.36,.42])s.block(x,1.07,.56,.02,.008,.44,brass,{metal:.6});s.block(.03,.755,.3,.84,.02,.022,brass,{metal:.6})
   s.block(.1,1.075,.68,.4,.02,.16,cloths[g],{ry:.3});for(let i=0;i<3;i++){s.lathe([[.03,0],[.03,.012],[.016,.016],[.016,.07],[.03,.074],[.03,.086]],oak,{x:-.5+.09*i,y:1.05,z:.77,sides:10});s.lathe([[.026,.018],[.028,.045],[.026,.068]],['#e8d8b0',cloths[g],'#b8402e'][i],{x:-.5+.09*i,y:1.05,z:.77,sides:10})}
   // A stand with the finished coat.
   s.lathe([[.17,0],[.16,.03],[.03,.06],[.025,.75]],oak,{x:.92,z:.95,sides:10});s.lathe([[.24,.62],[.2,.8],[.14,1.02],[.2,1.28],[.17,1.44],[.05,1.5],[.045,1.58],[.001,1.61]],cloths[g],{x:.92,z:.95,sides:12});s.lathe([[.148,1],[.155,1.03],[.148,1.06]],brass,{x:.92,z:.95,sides:12,metal:.7})
  }),thread=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:10},()=>new T.Vector3())),new T.LineBasicMaterial({color:'#fff3d0'}));thread.frustumCulled=false
  const seam=Array.from({length:5},(_,i)=>{const m=new T.Mesh(new T.BoxGeometry(.022,.006,.008),lit('#fff3d0'));m.position.set(-.13+.035*i,1.071,.45);return m}),eye=new T.Vector3(),hole=new T.Vector3()
  return {solid,parts:[thread,...seam],after(tool,group,phase){
   // From the eye of the needle to the last stitch, hanging a little.
   const n=floor(phase)%5,q=phase%1;seam.forEach((m,i)=>m.visible=i<n||i===n&&q>.2);hole.set(-.13+.035*n,1.072,.45);if(q<.16&&n)hole.x-=.035
   thread.visible=!!tool;if(!tool)return;group.worldToLocal(tool.localToWorld(eye.set(0,-.07,0)));const far=eye.distanceTo(hole),p=thread.geometry.attributes.position,sag=.13*max(0,1-far/.5)
   for(let i=0;i<10;i++){const k=i/9;p.setXYZ(i,eye.x+(hole.x-eye.x)*k+sag*.8*sin(k*PI),eye.y+(hole.y-eye.y)*k-sag*.25*sin(k*PI),eye.z+(hole.z-eye.z)*k+sag*.5*sin(k*PI))}p.needsUpdate=true
  }}
 },
 cook(g){
  const solid=crafted(s=>{
   for(let i=0;i<9;i++){const a=i*PI*2/9;s.block(sin(a)*.42,.06,.66+cos(a)*.42,.2,.15,.14,stone,{ry:a+.3*(i%2),top:.8})}
   for(let i=0;i<5;i++){const a=i*1.26;s.bar([[sin(a)*.34,.05,.66+cos(a)*.34],[0,.17,.66]],[.045,.03],i%2?oak:plank)}
   for(let i=0;i<3;i++){const a=i*2.1+1;s.bar([[sin(a)*.36,0,.66+cos(a)*.36],[sin(a)*.31,.55,.66+cos(a)*.31]],.022,iron,{metal:.8})}
   s.lathe([[.001,.36],[.18,.38],[.31,.5],[.35,.66],[.325,.8],[.3,.86],[.345,.9],[.345,.93],[.3,.93],[.28,.85],[.27,.8]],iron,{z:.66,sides:18,metal:.75});s.lathe([[.352,.64],[.362,.66],[.352,.68]],brass,{z:.66,sides:18,metal:.8})
   for(const d of [-1,1])s.bar([[.34*d,.8,.66],[.44*d,.84,.66],[.34*d,.89,.66]],.016,brass,{metal:.8})
   // A board with what goes in.
   s.block(.82,.56,.78,.5,.05,.42,plank);for(const x of [.62,1.02])for(const z of [.62,.94])s.bar([[x,0,z],[x,.55,z]],.025,oak);s.lathe([[.05,0],[.12,.04],[.13,.1],[.11,.06],[.001,.05]],'#b89a70',{x:.72,y:.585,z:.72,sides:12});s.gem(.74,.68,.72,.05,.04,.05,'#8fd06a');s.gem(.69,.67,.74,.04,.04,.04,'#e2603a');s.bar([[.9,.62,.7],[1,.63,.82],[1.05,.62,.9]],[.05,.065,.02],'#d8783a');s.gem(.88,.63,.9,.05,.05,.05,'#e8d8b0')
  }),fire=flames(11,.2,.3),soup=disc(.29,broths[g]),rings=[disc(.2,'#fff0c8',.16),disc(.11,'#fff0c8',.16)],steam=Array.from({length:6},()=>disc(.09,'#dfe8f0',.1)),herbs=new Chips(.016,true)
  fire.position.set(0,.14,.66);soup.position.set(0,.845,.66);rings.forEach((m,i)=>m.position.set(.03*i,.85+.003*i,.66));const bits=Array.from({length:6},(_,i)=>{const m=new T.Mesh(new T.IcosahedronGeometry(.026,0),new T.MeshLambertMaterial({color:['#8fd06a','#e2603a','#e8d8b0'][i%3]}));return m});let fell=-1
  steam.forEach(m=>m.geometry.rotateX(PI/2))
  return {solid,parts:[fire,soup,...rings,...bits,...steam,herbs.mesh],step(t,phase,busy,dt){
   fire.userData.step(t);const turn=phase*PI*2;bits.forEach((m,i)=>{const a=turn*.6+i*1.05,r=.1+.022*i;m.position.set(sin(a)*r,.853+.006*sin(t*3+i),.66+cos(a)*r);m.rotation.set(a,i,0)});rings.forEach((m,i)=>m.scale.setScalar(.8+.3*((phase*.9+i*.5)%1)))
   steam.forEach((m,i)=>{const k=(t*.22+i/6)%1;m.position.set(.12*sin(i*2.3+t*.4),.92+k*.75,.66+.08*cos(i*3));m.scale.setScalar(.6+1.7*k);m.material.opacity=.13*sin(k*PI)})
   const n=floor(phase/4*9),k=(phase/4)%1;if(k>.16&&k<.36&&n!==fell&&busy){fell=n;herbs.burst(.1,1.28,.6,0,'#b8f07a',3);for(const q of herbs.list)if(q.life===.8){q.u*=.1;q.w*=.1;q.v=0;q.life=.28}}
   herbs.step(dt)
  }}
 },
 brew(g){
  const hue=draughts[g],solid=crafted(s=>{
   s.block(0,1.0,.62,1.36,.07,.5,'#3a2c3c');for(const x of [-.56,.56])s.block(x,.48,.62,.1,.96,.38,'#2b2030',{top:.84});s.block(0,.96,.38,1.3,.05,.03,brass,{metal:.8})
   // A brass ring on three legs holds the round flask over a small flame.
   for(let i=0;i<3;i++){const a=i*2.1+.5;s.bar([[.1+sin(a)*.17,1.035,.53+cos(a)*.13],[.1+sin(a)*.12,1.13,.53+cos(a)*.1]],.011,brass,{sides:5,metal:.85})}s.lathe([[.105,1.12],[.12,1.13],[.105,1.14]],brass,{x:.1,z:.53,metal:.85})
   s.lathe([[.06,1.035],[.06,1.05],[.02,1.06]],brass,{x:.1,z:.53,sides:10,metal:.8})
   // Bottles, a mortar and a book.
   for(let i=0;i<4;i++){const c=[draughts[(g+2)%8],draughts[(g+5)%8],draughts[(g+3)%8],draughts[(g+7)%8]][i],x=.36+.1*i,z=.72-.03*(i%2);s.lathe([[.038,0],[.042,.06],[.036,.1],[.014,.13]],c,{x,y:1.035,z,sides:9,lit:.5});s.lathe([[.014,.13],[.014,.17],[.02,.175]],'#cfe6ee',{x,y:1.035,z,sides:8,lit:.15});s.gem(x,1.22,z,.014,.02,.014,oak)}
   s.lathe([[.05,0],[.045,.02],[.07,.05],[.085,.11],[.07,.1],[.001,.05]],stone,{x:-.52,y:1.035,z:.66,sides:12});s.bar([[-.5,1.1,.66],[-.43,1.24,.7]],[.022,.014],'#9aa0ae');s.block(-.28,1.05,.76,.24,.03,.17,'#6a2230',{ry:.3});s.block(-.28,1.068,.76,.22,.012,.155,'#e8dcc0',{ry:.3})
  }),glass=new T.Mesh(new T.LatheGeometry([[.001,1.1],[.07,1.11],[.115,1.16],[.12,1.2],[.08,1.265],[.032,1.3],[.026,1.33],[.026,1.44],[.04,1.462]].map(q=>new T.Vector2(q[0],q[1])),18),new T.MeshStandardMaterial({color:'#cfeaf4',transparent:true,opacity:.3,roughness:.08,metalness:.3,side:T.DoubleSide,depthWrite:false}))
  glass.position.set(.1,0,.53);const fill=new T.Mesh(new T.SphereGeometry(.105,14,8,0,PI*2,PI*.42,PI*.58).translate(0,0,0),lit(hue,.92)),top=disc(.1,hue),halo=new T.Mesh(new T.SphereGeometry(.16,12,8),lit(hue,.1)),flame=flames(4,.02,.1),stream=new T.Mesh(new T.CylinderGeometry(.007,.01,1,6).translate(0,-.5,0),lit(hue))
  fill.position.set(.1,1.2,.53);top.position.set(.1,1.205,.53);halo.position.set(.1,1.2,.53);flame.position.set(.1,1.05,.53);const puffs=Array.from({length:5},()=>{const m=disc(.05,hue,.2);m.geometry.rotateX(PI/2);return m}),bubbles=Array.from({length:5},()=>new T.Mesh(new T.SphereGeometry(.009,6,4),lit('#ffffff',.7)))
  return {solid,parts:[flame,fill,top,halo,...bubbles,stream,...puffs,glass],step(t,phase){
   const q=phase%1,pour=max(0,min(1,(q-.34)/.05))*max(0,min(1,(.64-q)/.05)),stir=max(0,1-Math.abs(q-.7)/.3)*(phase>.3?1:0);flame.userData.step(t)
   stream.visible=pour>.02;stream.position.set(.1,1.5,.53);stream.scale.set(pour,.27,pour);halo.material.opacity=.07+.16*stir+.03*sin(t*4);halo.scale.setScalar(1+.25*stir);top.position.y=1.205+.012*pour
   bubbles.forEach((m,i)=>{const k=(t*(.5+.5*stir)+i/5)%1;m.position.set(.1+.05*sin(i*2.2),1.12+.085*k,.53+.05*cos(i*2.9))})
   puffs.forEach((m,i)=>{const k=(t*.5+i/5)%1;m.position.set(.1+.03*sin(t+i*2),1.47+.4*k,.53);m.scale.setScalar(.5+1.6*k);m.material.opacity=.3*stir*sin(k*PI)})
  },flare:phase=>{const q=phase%1;return phase>.3?max(0,1-Math.abs(q-.68)/.14)*.5:0}}
 }
}
export const crafts=Object.keys(make)
export function station(skill,g=0){
 const group=new T.Group(),s=make[skill](max(0,min(7,g)));group.add(s.solid,...s.parts);group.name='station'
 return {group,step:s.step||(()=>{}),after:s.after||(()=>{}),flare:s.flare||(()=>0),
  drop(){group.parent?.remove(group);group.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();if(o.material&&!o.material.userData.shared)o.material.dispose()})}}
}

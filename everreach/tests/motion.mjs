// Run with node tests/motion.mjs. No browser, scene loop or game save needed.
import assert from 'node:assert/strict'
import {Vector3,Box3} from '../three.js'
import {makeHero,makeBeast} from '../models.js'
import {pose} from '../motion.js'
import {kinds} from '../lore.js'
import {keeperKinds} from '../keepers.js'
import {trades} from '../villagers.js'

let samples=0
function verify(model,label){
  const f=model.userData.rig
  const nodes=[]
  f.rig.traverse(n=>{if(n.isGroup)nodes.push(n)})
  const prev=nodes.map(n=>n.quaternion.clone())
  const snapshot=()=>nodes.flatMap(n=>[...n.position.toArray(),...n.quaternion.toArray()])
  const check=(a,b,msg)=>assert.ok(a.every((v,i)=>Math.abs(v-b[i])<1e-6),label+' '+msg)
  const bow=f.cls===2?f.limbs[0].weapon.children.find(n=>n.isMesh).geometry.attributes.position:null
  const original=bow?.array.slice()
  const base=()=>{pose(model,8,false);return snapshot()}
  const start=base()
  for(const variant of [0,1])for(const action of (f.beast?[0]:[0,1,2,3,4])){
    for(let frame=0;frame<=100;frame++){
      const p=frame/100
      pose(model,9+p,false,p,action,0,0,variant)
      samples++
      for(let j=0;j<nodes.length;j++){
        const bone=nodes[j]
        assert.ok(Number.isFinite(bone.position.lengthSq()))
        assert.ok(Math.abs(bone.quaternion.lengthSq()-1)<.0001)
        if(frame>0)assert.ok(prev[j].angleTo(bone.quaternion)<.82,
          [label,variant,action,frame,bone.name,'rotation discontinuity'].join(' '))
        prev[j].copy(bone.quaternion)
      }
      if(!f.beast&&f.limbs[0].ankle&&frame%4===0){
        model.updateMatrixWorld()
        const ground=Math.min(...f.limbs.map(l=>new Box3().setFromObject(l.ankle,true).min.y))
        assert.ok(Math.abs(ground)<.025,label+' lost foot contact '+ground)
      }
      if(bow&&action===0&&frame===40)assert.ok(original.some((v,i)=>v-bow.array[i]>.32))
      if(!action&&frame===48&&[0,1,3,8].includes(f.cls)){
        model.updateMatrixWorld()
        const hand=f.limbs[f.cls===3?variant:0].weapon
        const tip=new Vector3(0,f.cls===0?1.25:.671,0).applyMatrix4(hand.matrixWorld)
        assert.ok(tip.z>1.12&&Math.abs(tip.x)<.29&&tip.y>.65,label+' contact')
      }
    }
    if(bow)assert.deepEqual(bow.array,original,'release must restore bow geometry')
  }
  // Repeated poses should not integrate into the next, even after an
  // interruption, reaction, collapse or an abrupt transition to idle.
  const impact=()=>{pose(model,12,false,.412,1,.36,0,1);return snapshot()}
  check(impact(),impact(),'pose accumulated')
  for(const progress of [.03,.19,.4,.65,.83,1])pose(model,13+progress,false,0,-1,0,progress,1)
  model.updateMatrixWorld()
  const box=new Box3()
  f.rig.traverse(o=>{
    if(o.isMesh&&o.parent.name!=='cape')box.expandByObject(o,true)
  })
  assert.ok(Math.abs(box.min.y)<.01,label+' floating after fall '+box.min.y)
  check(start,base(),'baseline after fall')
  pose(model,14,true,.337,0,.211,0)
  pose(model,14.08,true,.344,2,0,0,1)
  check(start,base(),'baseline after interruption')
  assert.equal(model.position.lengthSq(),0)
  assert.equal(model.quaternion.w,1)
}

// Chain finishers, named moves, rolls, tells and real locomotion. Each must
// stay finite, move smoothly and hand back an untouched resting pose.
function flourishes(model,label){
  const f=model.userData.rig,nodes=[]
  f.rig.traverse(n=>{if(n.isGroup)nodes.push(n)})
  const snap=()=>nodes.flatMap(n=>[...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray()])
  pose(model,8,false);const rest=snap()
  const run=(name,limit,at)=>{
    let prev
    for(let i=1;i<100;i++){
      at(i/100,30+i/60)
      const now=nodes.map(n=>n.quaternion.clone())
      assert.ok(snap().every(Number.isFinite),label+' '+name)
      if(prev)now.forEach((q,j)=>assert.ok(prev[j].angleTo(q)<limit,label+' '+name+' snaps at '+i+' '+nodes[j].name))
      prev=now
    }
    model.userData.stance=null;model.position.set(0,0,0);model.rotation.y=0
    pose(model,8,false)
    const back=snap();assert.ok(rest.every((v,i)=>Math.abs(v-back[i])<1e-6),label+' '+name+' leaves a trace')
  }
  if(f.beast)for(const kind of ['brace','charge','stunned','roar'])run(kind,.5,(p,t)=>{model.userData.stance={kind,start:30,length:1.65};pose(model,t,kind==='charge')})
  else{
    run('finisher',.9,(p,t)=>pose(model,t,false,p,0,0,0,2))
    for(const move of ['leap','spin','slam','channel'])run(move,.9,(p,t)=>pose(model,t,false,p,1,0,0,0,{move}))
    if(f.limbs[0].ankle)run('roll',.9,(p,t)=>pose(model,t,true,0,-1,0,0,0,{roll:p}))
  }
  run('travel',.8,(p,t)=>{model.position.x+=(f.beast?3.4:7.6)/60*Math.min(1,p*3);model.rotation.y=Math.sin(p*5);pose(model,t,p<.8)})
}
for(let cls=0;cls<9;cls++)flourishes(makeHero({cls,race:cls,gear:{back:{tier:8,rarity:3},weapon:{rarity:3}}}),'class '+cls)
for(let kind=0;kind<5;kind++)flourishes(makeBeast(kind,1,true),'boss '+kind)
for(const name of Object.keys(keeperKinds))flourishes(makeBeast(4,1,true,name),name)
flourishes(makeBeast(0,0),'Briarwolf');flourishes(makeBeast(4,0,true,'Cairnmaw'),'Cairnmaw')
{
  // Packmates share buffers and nothing else.
  const a=makeBeast(0,0),b=makeBeast(0,0)
  assert.equal(a.userData.rig.head.children[0].geometry,b.userData.rig.head.children[0].geometry)
  pose(a,9,true,.4,0);assert.notDeepEqual(a.userData.rig.head.quaternion.toArray(),b.userData.rig.head.quaternion.toArray())
}
console.log('Finishers, rolls, tells and locomotion passed')

for(const simple of [false,true]){
  for(let cls=0;cls<9;cls++){
    const gear={chest:{tier:5},weapon:{rarity:4},back:{tier:5},shoulders:{tier:5}}
    verify(makeHero({race:cls,cls,simple,gear}),'class '+cls+' simple '+simple)
  }
  for(let kind=0;kind<5;kind++)verify(makeBeast(kind,kind,!simple),'beast '+kind+' boss '+!simple)
  if(!simple)for(const [i,name] of Object.keys(keeperKinds).entries())verify(makeBeast(4,i+1,true,name),name)
}
{
  // Animals of one litter share vertices, never a stride.
  const pack=[0,1,2,3].map(i=>{const m=makeBeast(0,0);m.position.x=i*3;return m})
  assert.equal(new Set(pack.map(m=>m.userData.rig.flow)).size,4)
  for(const m of pack)pose(m,5,true)
  const start=pack.map(m=>m.userData.rig.flow.phase)
  for(let i=1;i<=60;i++)for(const m of pack){m.position.z+=3.4/60;pose(m,5+i/60,true)}
  pack.forEach((m,i)=>{const gone=m.userData.rig.flow.phase-start[i];assert.ok(gone>9&&gone<14,'pack stride '+gone)})
}
console.log('Motion passed for 9 classes and 5 creature types at both detail levels,',samples,'attack frames')
{
  // Townspeople share every pose, and trade a plain head for a living face.
  for(const trade of trades){
    const m=makeHero({race:1,trade}),f=m.userData.rig
    assert.equal(f.trade,trade);assert.ok(!f.face)
    assert.ok(m.userData.meet(true));assert.ok(!m.userData.meet(true));assert.ok(f.face)
    pose(m,2,false);for(let i=1;i<40;i++)pose(m,2+i*.06,i>20,i/40,0)
    for(const v of f.face.attr.array)assert.ok(Number.isFinite(v))
    pose(m,5,false,0,-1,0,.8);assert.ok(f.face.now[0]>.9,'eyes close on defeat')
    m.userData.meet(false);assert.ok(!f.face);pose(m,6,true)
  }
  // A face built in the middle of a hit flash must not keep the glow.
  const m=makeHero({race:0,simple:true}),cool=new Set();m.traverse(o=>o.isMesh&&cool.add(o.material))
  m.userData.flash(.5);m.userData.meet(true);m.userData.flash(0)
  m.traverse(o=>{if(o.isMesh)assert.ok(cool.has(o.material))})
  console.log('Townspeople and faces passed')
}
{
  // Every class chains three different blows, and the last one flows as
  // smoothly as the others and comes back to rest.
  const turns=(m,v,p)=>{pose(m,9,false,p,0,0,0,v);const out=[];m.userData.rig.rig.traverse(n=>n.isGroup&&out.push(n.quaternion.clone()));return out}
  for(let cls=0;cls<9;cls++)for(const simple of [false,true]){
    const m=makeHero({race:0,cls,simple,gear:{weapon:{tier:0,rarity:4,level:60}}}),gap=(a,b)=>Math.max(...a.map((q,i)=>q.angleTo(b[i])))
    const at=[0,1,2].flatMap(v=>[.3,.5].map(p=>turns(m,v,p)))
    for(const [a,b] of [[0,1],[1,2],[0,2]])assert.ok(Math.max(gap(at[a*2],at[b*2]),gap(at[a*2+1],at[b*2+1]))>.2,`class ${cls} blows ${a} and ${b} look alike`)
    let last=turns(m,2,0);const rest=last
    for(let i=1;i<=100;i++){const now=turns(m,2,i/100);const g=gap(last,now);assert.ok(g<.82,`class ${cls} finisher jumps ${g} at ${i}`);last=now}
    assert.ok(gap(rest,last)<.01,'finisher returns to rest')
  }
  console.log('Three distinct blows for every class')
}
{
  // Habits and cheers start, end and give way to a blow without a jump.
  for(let cls=0;cls<9;cls++)for(const simple of [false,true]){
    const m=makeHero({race:0,cls,simple}),f=m.userData.rig;m.userData.idles=true
    const now=()=>{const out=[];f.rig.traverse(n=>n.isGroup&&out.push(n.quaternion.clone()));return out},seen=new Set()
    let last,t=20,widest=0
    const step=(phase=0,move=false)=>{t+=1/60;pose(m,t,move,phase,phase?0:-1);const a=now();if(last)widest=Math.max(widest,...a.map((q,i)=>q.angleTo(last[i])));last=a;if(f.rest?.kind)seen.add(f.rest.kind)}
    // The same two blows from plain rest set how fast a joint may turn.
    m.userData.idles=false;for(let i=0;i<30;i++)step()
    for(let i=1;i<24;i++)step(i/24);for(let i=0;i<30;i++)step();for(let i=1;i<=40;i++)step(i/40)
    const fastest=widest;widest=0;m.userData.idles=true
    for(let i=0;i<60*48;i++)step()
    assert.deepEqual([...seen].sort(),['gaze','heft','stretch'],'every habit is seen')
    // Asked for while the winning blow is still swinging, the cheer waits for it.
    m.userData.gesture={kind:'triumph',start:t+.2,length:1.9}
    for(let i=1;i<24;i++)step(i/24)
    let peak=0;for(let i=0;i<30;i++){step();peak=Math.max(peak,f.rest.w)}
    assert.ok(peak>.9,'cheer follows the blow')
    // Then it is cut short by another.
    for(let i=1;i<=40;i++)step(i/40)
    for(let i=0;i<60;i++)step(0,true)
    assert.ok(!f.rest.kind,'walking off ends it')
    assert.ok(widest<Math.max(.82,fastest*1.02),`class ${cls} jumps ${widest} against ${fastest}`)
    m.userData.ready=true;seen.clear();for(let i=0;i<60*15;i++)step();assert.equal(seen.size,0,'no habits on guard')
  }
  console.log('Habits and cheers passed')
}
{
  // A warning shows in full however far a creature's breathing is offset.
  for(const offset of [0,2.7,7.9]){
    const m=makeBeast(0,0,true,'Cairnmaw'),body=m.userData.rig.body
    pose(m,30,false,0,-1,0,0,0,{offset});const rest=body.rotation.x
    m.userData.stance={kind:'brace',start:30,length:1.55}
    pose(m,30.8,false,0,-1,0,0,0,{offset});assert.ok(body.rotation.x-rest>.2,'brace at offset '+offset)
  }
  // The archer's last shot is drawn low with both boots on the ground.
  for(const simple of [false,true]){
    const m=makeHero({cls:2,simple})
    for(const p of [0,.2,.4,.5,.6,.8]){
      pose(m,9,false,p,0,0,0,2);m.updateMatrixWorld(true)
      const low=Math.min(...m.userData.rig.limbs.map(l=>new Box3().setFromObject(l.ankle||l.leg,true).min.y))
      assert.ok(low>-.09,`boot ${low} under ground at ${p}, simple ${simple}`)
    }
  }
  // A cheer asked for during a habit takes over without a snap.
  const m=makeHero({cls:0}),f=m.userData.rig;m.userData.idles=true
  let t=40,arm=f.limbs[0].arm,last,most=0
  const step=()=>{t+=1/60;pose(m,t,false);if(last)most=Math.max(most,last.angleTo(arm.quaternion));last=arm.quaternion.clone()}
  while(f.rest?.kind!=='heft'||f.rest.w<.9)step()
  m.userData.gesture={kind:'triumph',start:t,length:1.9};for(let i=0;i<70;i++)step()
  assert.equal(f.rest.kind,'triumph');assert.ok(f.rest.w>.9&&most<.3,'handover turned '+most)
  console.log('Warnings, planted draw and gesture handover passed')
}
{
  // Every keeper comes down with its blow, and no change of tell snaps a joint.
  for(const [i,name] of Object.keys(keeperKinds).entries()){
    const m=makeBeast(kinds[i+1],i+1,true,name),f=m.userData.rig,bones=[];f.rig.traverse(n=>n.isGroup&&bones.push(n))
    let t=50,last=null,most=0,low=0,high=0
    const step=()=>{t+=1/60;pose(m,t,false);const now=bones.map(b=>b.quaternion.clone());if(last)most=Math.max(most,...now.map((q,j)=>q.angleTo(last[j])));last=now;return f.body.rotation.x}
    const rest=step(),tell=(kind,length,wait)=>{m.userData.stance=kind?{kind,start:t,length}:null;for(let k=0;k<wait*60;k++){const x=step()-rest;low=Math.min(low,x);high=Math.max(high,x)}}
    tell('brace',1.7,1.5);tell('slam',.85,.3);tell('roar',1.6,.5);tell(null,0,.4);low=high=0
    assert.ok(Math.abs(step()-rest)<.08,name+' settles')
    tell('slam',.85,.9);assert.ok(low<-.2&&high>.2,`${name} slam moves ${low} ${high}`)
    assert.ok(most<.6,`${name} snaps ${most}`)
  }
  console.log('Keeper blows passed')
}
{
  // Seen from behind, a full hand is out beside the body and what it holds is not pointing away from
  // the player. Otherwise the body hides hand and haft, and a hammer's head floats by the shoulder.
  for(let cls=0;cls<9;cls++)for(const way of ['rest','guard','run']){
    if(cls===2)continue                                        // a bow hangs on the back
    const m=makeHero({cls}),f=m.userData.rig;m.userData.figure={};m.userData.ready=way==='guard'
    for(let i=0;i<90;i++){if(way==='run')m.position.z+=.1;pose(m,20+i/60,way==='run')}
    m.updateMatrixWorld(true)
    f.limbs.forEach((l,i)=>{
      if(!l.weapon||i&&cls!==3)return
      const at=l.weapon.getWorldPosition(new Vector3()),up=new Vector3(0,1,0).transformDirection(l.weapon.matrixWorld)
      assert.ok(at.x*(i?1:-1)>(way==='run'?.33:.35),`class ${cls} ${way}: hand ${i} is ${at.x} from the middle`)
      assert.ok(Math.hypot(up.x,up.y)>.38,`class ${cls} ${way}: weapon ${i} points away from the player`)
    })
  }
  console.log('Weapons show in the hand from behind')
}

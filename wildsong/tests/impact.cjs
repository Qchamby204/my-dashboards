// Run with node tests/impact.cjs. Deterministic stage geometry and a mock
// frame clock exercise the real movement, paint and battle-effect functions.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
assert(scripts.includes('impact.js'));
assert(scripts.includes('choreography.js'));
const node=()=>({style:{setProperty(){}},dataset:{},classList:{toggle(){}},append(){},setAttribute(){},
 getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this}});
const elements={},context=vm.createContext({console,assert,performance,setTimeout:f=>f(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,localStorage:{setItem(){}},
 document:{getElementById:id=>elements[id]??=node(),createElement:node}});
for(const mod of scripts)vm.runInContext(read(mod),context,{filename:mod});
async function test(){
 const rig=battleMotion,{hit,duration}=rig;
 const layouts=[
  [390,481,[.02,.53,.48,.44],[.55,.37,.39,.30]],
  [320,287,[0,.53,.51,.44],[.53,.49,.32,.24]],
  [844,190,[.26,.27,.23,.67],[.52,.17,.21,.62]],
  [1728,680,[.16,.45,.22,.52],[.62,.36,.17,.4]]
 ];
 const rect=(w,h,[x,y,dx,dy])=>({left:x*w,top:y*h,bottom:(y+dy)*h,width:dx*w,height:dy*h});
 const styles=new Set(),all=Object.values(moves).filter(m=>m.p);
 let count=0;
 for(const [w,h,left,right] of layouts){
  const field={left:0,top:0,width:w,height:h};
  const a=rig.anchor(rect(w,h,left),field),b=rig.anchor(rect(w,h,right),field);
  for(const own of [true,false])for(const m of all)for(const blocked of [false,true]){
   const id=/^s\d+$/.test(m.key)?+m.key.slice(1):4;
   const p=rig.plan(id,m,own,true,blocked,field,own?a:b,own?b:a);
   count++;styles.add(p.kind);
   const first=p.frames[0],last=p.frames.at(-1);
   assert.equal(first.ms,0);assert.equal(last.ms,duration);assert(!last.x&&!last.y&&!(last.turn%360));
   let prior=-1;
   for(const f of p.frames){
    assert(f.ms>prior);prior=f.ms;
    for(const v of Object.values(f))assert(Number.isFinite(v));
    assert(f.x+p.a.x>=.48*p.a.size&&f.x+p.a.x<=w-.48*p.a.size);
    assert(f.y+p.a.floor>=.96*p.a.size&&f.y+p.a.floor<=h)
   }
   const [x,y]=rig.sample(p,hit);
   if(p.melee){
    assert(Math.abs(x-p.x1)<p.a.size*.39,m.key+' stopped short');
    assert(Math.abs(y-p.y1)<p.a.size*.26,m.key+' missed the body')
   }else{
    const end=rig.position(p,1);
    assert(Math.abs(end[0]-p.x1)<.001&&Math.abs(end[1]-p.y1)<.001)
   }
  }
 }
 assert.equal(styles.size,14);
 assert.equal(rig.style(moves.s3),'roots');assert.equal(rig.style(moves.s6),'fault');assert.equal(rig.style(moves.s9),'breaker');
 console.log(count,'attack paths on four stage sizes, including all signatures, both sides and blocks.');
 const frames=[],timers=[],motions=[],marks=[],surfaces=[];
 let now=0,depth=0,draws=0,loaded=true;
 performance={now:()=>now};
 globalThis.requestAnimationFrame=fn=>frames.push(fn);
 globalThis.setTimeout=(fn,delay)=>timers.push({fn,at:now+delay});
 function record(...args){draws++;for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg))}
 function gradient(...args){record(...args);return {addColorStop:record}}
 const z=new Proxy({save(){depth++},restore(){assert(--depth>=0)},
  arc(...args){assert(args[2]>=0);record(...args)},ellipse(...args){assert(args[2]>=0&&args[3]>=0);record(...args)},
  createRadialGradient:gradient,createLinearGradient:gradient},{get:(obj,k)=>obj[k]??record});
 function element(id){
  const sub={};
  return {id,dataset:{},classList:{toggle(k,v){marks.push([id,k,v,now])},contains(){return false}},
   get naturalWidth(){return loaded?360:0},
   get naturalHeight(){return loaded?300:0},
   querySelector:k=>sub[k]??=element(id+k),
   animate(f,opt){
    const o={};motions.push({id,f,opt,now});
    setTimeout(()=>o.onfinish?.(),opt.duration);return o
   },append(canvas){canvas.isConnected=true;surfaces.push(canvas)}
  }
 }
 const [w,h,ownBox,foeBox]=layouts[0];
 const dom={};document.getElementById=id=>dom[id]??=element(id);
 document.createElement=tag=>({tag,getContext:()=>z,remove(){this.isConnected=false}});
 $('field').getBoundingClientRect=()=>({left:0,top:0,width:w,height:h});
 $('friend').getBoundingClientRect=()=>rect(w,h,ownBox);
 $('enemy').getBoundingClientRect=()=>rect(w,h,foeBox);
 Math.random=()=>{throw Error('Motion consumed a combat roll')};
 const friend={id:3},foe={id:6};
 const samples=[];
 seaScore.fx=(part,hz,duration,level,delay,bend)=>{
  assert(['block','sand','anvil','water','clash','drum'].includes(part));
  assert.equal(hz,0);assert(duration>0&&duration<.4&&level>0&&level<.15);
  assert(delay>=0&&delay<.1&&Number.isFinite(bend));samples.push([part,now])
 };
 tone=()=>assert.fail('Pitched attack sound');
 for(let i=0;i<types.length;i++){
  battleSfx.launch(i,false);battleSfx.impact(i,true,false);
  assert(samples.some(([part])=>part==='drum'));samples.length=0;
  battleSfx.impact(i,true,true);assert.equal(samples.map(([part])=>part).join(),'block,anvil');samples.length=0
 }
 heavyTurn=()=>true;
 B={kind:'wild',powered:true,ally:0,index:0,foes:[foe]};S={team:[friend]};
 async function step(ms){
  now=ms;
  for(const f of frames.splice(0))f(now);
  for(let i=timers.length-1;i>=0;i--)if(timers[i].at<=ms)timers.splice(i,1)[0].fn();
  await Promise.resolve();
 }
 async function run(k,own,guard,fast,still){
  now=0;motions.length=marks.length=surfaces.length=draws=0;
  quick=fast;motionLow=still;B.guarding=guard;
  const before=JSON.stringify(B),actor=own?'friend':'enemy',target=own?'enemy':'friend';
  const clock=quick?.31:1;
  samples.length=0;
  const pending=fx(own,moves[k]);
  assert(samples.length&&samples.every(([,at])=>at===0));
  // Personal signatures share the finale's longer wind-up. Inspect both
  // the contact frame and recovery rather than assuming a normal lunge.
  if(!fast&&!still&&k===(own?'s3':'s6')){
   for(const ms of [0,120,305,520,690,750,780,844,1000,1180,1325,1600])await step(ms);
   await pending;
   assert(samples.some(([,at])=>at===780));
   assert(motions.some(a=>a.id===target+'.fightTravel'&&a.now===780));
   assert(motions.some(a=>a.id==='duelPlane'&&a.opt.duration===1320));
   assert(draws>0&&surfaces.length===1&&!surfaces[0].isConnected);
   assert(!timers.length&&!frames.length&&depth===0);
   assert.equal(JSON.stringify(B),before);
   return
  }
  for(const ms of [0,56,120,180,234,288,304,305,327,350,400,430,480,550,610,670,700,860])await step(ms*clock);
  assert.equal(timers.length,0);await pending;
  assert.equal(frames.length,0);assert.equal(depth,0);assert.equal(JSON.stringify(B),before);
  if(still){
   assert.equal(draws,0);assert.equal(motions.length,1);assert(motions[0].f[0].outline);return
  }
  assert(draws>0);assert.equal(surfaces.length,1);
  assert(!surfaces[0].isConnected&&surfaces[0].width*surfaces[0].height<1355000);
  const flight=motions.find(a=>a.id===actor+'.fightTravel'),recoil=motions.find(a=>a.id===target+'.fightTravel');
  assert.equal(flight.opt.duration,duration*clock);
  assert.equal(recoil.now,hit*clock);
  assert(marks.some(([id,k,v])=>id===actor&&k==='onStrike'&&!v));
  assert.equal(marks.some(([,k,v])=>k==='strike'&&v),loaded);
  assert.equal(marks.some(([,k,v])=>k==='coiling'&&v),loaded);
  assert.equal(motions.some(a=>a.id===target+'.guardShell'),guard)
  assert.equal(motions.some(a=>a.id==='duelPlane'),!fast&&rig.style(moves[k])!=='tap')
 }
 for(const key of ['s3','s4','s5','s6','s9','s11','s120','s52','s132','s276','s280','s282','tap','soft','lesson_mirror','a3','a1','b5','b6','a7','v2','b8','b9','a4']){
  await run(key,true,false,false,false);await run(key,false,true,true,false)
 }
 await run('s6',false,false,false,false);await run('s3',true,false,true,false);
 loaded=false;await run('s9',true,false,false,false);await run('tap',false,false,false,true);
 for(const key of ['rest','clean','aegis','power']){
  now=0;motions.length=draws=0;motionLow=false;
  const pending=fx(true,moves[key]);
  for(const ms of [70,160,250,320,510])await step(ms);
  await pending;
  assert(draws>0&&!frames.length&&!timers.length&&depth===0);
  assert.equal(motions[0].id,'friend.fightTravel');assert.equal(motions.length,1)
 }
 loaded=true;motionLow=false;quick=false;
 const before=JSON.stringify(B),field=$('field').getBoundingClientRect();
 const left=rig.anchor($('friend').getBoundingClientRect(),field),right=rig.anchor($('enemy').getBoundingClientRect(),field);
 for(let t=0;t<10;t++)for(const d of [1,-1])for(const blocked of [true,false]){
  const a=d===1?left:right,b=d===1?right:left;
  const spec={w,h,x0:a.x,y0:a.y,x1:b.x,y1:b.y,r:b.size*.46,d,t,id:3,art:element('cutIn'),a,b,heavy:true,m:{t},blocked};
  for(const v of [.01,.2,.32,.44,.53,.59,.601,.72,.85,.99])paintFinale(z,spec,v);
  assert.equal(depth,0)
 }
 for(const own of [true,false]){
  now=0;draws=motions.length=surfaces.length=0;
  const pending=fx(own,{...moves[own?'s3':'s6'],finale:true});
  for(const ms of [0,60,204,305,500,647,780,810,884,967,1252,1325,1600])await step(ms);
  await pending;
  assert(motions.some(a=>a.id==='duelPlane'&&a.opt.duration===1320));
  assert(motions.some(a=>a.id===(own?'enemy':'friend')+'.fightTravel'&&a.now===780));
  assert(draws>0&&!frames.length&&!timers.length&&depth===0);
  assert.equal(surfaces.length,1);
  assert(!surfaces[0].isConnected&&surfaces[0].width*surfaces[0].height<1355000);
 }
 // Cover both on-screen directions and short, wide battlefields. The
 // canvas mock checks for infinite coordinates, negative radii and leaks.
 const featured=Array.from({length:speciesTotal},(_,j)=>j+1).filter(hasCoilPose);
 assert.equal(featured.length,19);
 for(const [w,h,l,r] of layouts)for(const id of featured)for(const d of [-1,1]){
  const field={left:0,top:0,width:w,height:h};
  const a=rig.anchor(rect(w,h,d>0?l:r),field),b=rig.anchor(rect(w,h,d>0?r:l),field);
  const spec={id,w,h,t:affinity[id],r:Math.min(145,b.size*.46),a,b,d,x0:a.x,y0:a.y,x1:b.x,y1:b.y};
  const render=id>=276||id===49||id===50?starStrike:primalStrike;
  for(const v of [.25,.35,.46,.55,.59,.61,.66,.71,.85,.98]){
   const start=draws;
   render(z,spec,v);
   assert.equal(depth,0);assert(draws>start,'missing signature '+id+' at '+v)
  }
 }
 console.log('19 special signatures in both directions at four viewport sizes passed.');
 const outcomes=[];
 for(const caught of [true,false]){
  now=0;draws=surfaces.length=0;
  fieldEffect($('enemy'),$('enemy'),9,false,false,true,0,null,caught);
  for(const ms of [0,200,525,820,941,1059,1061])await step(ms);
  assert(draws>0&&!frames.length&&!surfaces.at(-1).isConnected&&depth===0);
  outcomes.push(draws)
 }
 assert.notEqual(outcomes[0],outcomes[1]);
 now=0;draws=0;
 battleCoda.down(false,6,1);await step(101);await step(590);
 assert(draws>0&&!frames.length&&!surfaces.at(-1).isConnected&&depth===0);
 motionLow=true;battleCoda.down(true,3,2);assert(!frames.length);
 motionLow=false;
 assert.equal(JSON.stringify(B),before);
 const originalBattle=B,originalSave=S;
 B=null;S=null;now=0;draws=motions.length=0;
 const p=rig.windup($('friend'),$('enemy'),3,moves.s3,true,true,false);
 fieldEffect($('friend'),$('enemy'),1,true,false,false,3,p);
 for(const ms of [1,135,306,555,670,708])await step(ms);
 assert(draws>0&&!frames.length&&!surfaces.at(-1).isConnected&&depth===0);
 const exhibition=playFinale(false,moves.s282,false,{id:282,targetId:3});
 for(const ms of [805,910,1200,1488,1734,2099])await step(ms);
 await exhibition;
 assert(motions.some(a=>a.id==='friend.fightTravel'&&a.now===1488));
 assert(!frames.length&&!timers.length&&!surfaces.at(-1).isConnected&&depth===0);
 const cancelled=playFinale(true,moves.s3,false,{id:3,targetId:282});
 await step(2330);seq++;await step(2470);await step(3450);await cancelled;
 assert(!frames.length&&!timers.length&&!surfaces.at(-1).isConnected&&depth===0);
 assert(!motions.some(a=>a.id==='enemy.fightTravel'));
 assert(!B&&!S);B=originalBattle;S=originalSave;
 console.log('Finale geometry, camera, capture outcomes and knockout effects passed.');
 now=0;draws=0;motions.length=0;
 rig.brace();assert.equal(motions[0].id,'friend.fightTravel');await step(390);
 const pending=fx(true,moves.s6);
 await step(432);assert(draws>0);
 seq++;await step(600);assert(!surfaces.at(-1).isConnected);
 await step(695);await step(1500);await pending;
 assert(!frames.length&&!timers.length&&depth===0);
 console.log('Contact timing, painted effects, shields, support, scene changes, poses, missing images, quick mode and reduced motion passed.')
}
vm.runInContext('('+test.toString()+')()',context).catch(err=>{console.error(err);process.exitCode=1});

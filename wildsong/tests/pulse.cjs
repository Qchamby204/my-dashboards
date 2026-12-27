'use strict';
// Timing rules, neutral fallbacks, damage limits, streaks, ranks, scale and stealth.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
let now=0;const store={},listeners={};
const el=()=>({style:{setProperty(){}},dataset:{},isConnected:true,append(){},remove(){},querySelector:()=>null,animate(){},
 classList:{add(){},remove(){}},getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true}),
 getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:560,width:390,height:560})});
const nodes={field:el(),enemy:el(),friend:el()};
const mon=id=>({id,hp:100,lv:10});
const ctx={console,Element:class{getBoundingClientRect(){return {left:0,top:0,right:100,bottom:100,width:100,height:100}}},Math,Number,Promise,document:{createElement:el,addEventListener:(k,f)=>listeners[k]=f},
 window:{addEventListener:(k,f)=>listeners[k]=f},navigator:{},devicePixelRatio:2,performance:{now:()=>now},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v)},setTimeout:f=>{f();return 1},requestAnimationFrame(){},
 $:id=>nodes[id],lim:(x,a,b)=>Math.max(a,Math.min(b,x)),accents:Array(10).fill('#ffffff'),starters:[1,4,7],ev:{4:10,5:24},
 battleMotion:{hit:305,anchor:()=>({x:200,y:200,size:180,floor:280})},wildRush:{warm:()=>null,feature:()=>false},firstStrikes:{warm:()=>null},
 hasCoilPose:()=>false,surgeActive:()=>false,seaScore:{fx(){}},battleSfx:{impact(){}},battleCoda:{down(){}},
 ancestry:id=>id<=6&&id>=4?[4,5,6]:[id],DOMRect:class{constructor(x,y,w,h){Object.assign(this,{x,y,width:w,height:h})}},
 S:{i:0,coins:0,flags:{taught:1}},B:null,mode:'battle',quick:false,motionLow:false,heavyTurn:()=>false,legendFight:()=>false,
 name:m=>'M'+m.id,save(){},toast(){},shown:null,ended:null};
vm.createContext(ctx);
vm.runInContext(`
let log='',tell=t=>{log=t};let ally=()=>B.a,opponent=()=>B.f;
let battleStrikeFx=async()=>{};let updateBattle=()=>{};
let tacticalDamage=(own,d)=>Math.min((own?B.f:B.a).hp-(B.keep?1:0),Math.max(1,Math.round(d)));
let finish=r=>{ended=r};let msg=(t,h)=>{shown=h};const battleReport={show:o=>{shown=o.extra}};
let startBattle=(k,ids)=>{B=S.battle={kind:k,a:{id:4,hp:9},f:{id:ids[0],hp:9},them:{},us:{},h:0}};
`,ctx);
for(const f of ['pulse.js','heft.js','stalk.js'])vm.runInContext(read(f),ctx,{filename:f});
const run=code=>vm.runInContext(code,ctx);
(async()=>{
 const fight=()=>{ctx.B={kind:'road',a:mon(4),f:mon(23),turn:1,them:{},us:{},h:0};run('pulse.reset()')};
 const move={p:40,t:2,key:'tap'};
 // Each strike opens a ring; tap at an offset from the ideal moment.
 async function strike(own,off){
  ctx.move=move;ctx.own=own;now+=1e4;
  const open=run('pulse.open');run('battleStrikeFx');
  const p=run('battleStrikeFx(own,move)');
  if(off!==null){
   // Lead promise resolves on a microtask, so tap before yielding.
   const total=Math.max(305+(own?150:210),own?860:1060)+(Number(store['ws.pulseTaught']||0)<3?220:0);
   const start=now;now=start+total-70+off;run('pulse.tap()')
  }
  await p;return run('tacticalDamage(own,50,false,move)')
 }
 fight();
 assert.equal(await strike(true,null),50,'an ignored ring is an ordinary hit');
 assert.equal(await strike(true,-400),50,'an early tap costs nothing');
 assert.equal(await strike(true,-130),53,'good');
 assert.equal(ctx.B.h,0);
 assert.equal(await strike(true,0),55,'perfect');assert.equal(ctx.B.h,0,'timing an ordinary attack is damage only');
 assert.equal(await strike(true,10),56);for(let j=0;j<7;j++)await strike(true,0);
 assert.equal(await strike(true,0),58,'streak is capped at 15 percent');
 assert.equal(await strike(false,0),31,'parry');assert.equal(ctx.B.h,0);assert.equal(await strike(false,-140),41,'block');
 assert.equal(await strike(false,130),41,'a tap a moment late still blocks');assert.equal(await strike(false,230),50,'far too late does not');
 run('heavyTurn=()=>true');ctx.B.h=0;ctx.twin=1;now+=1e4;
 {const p=run('battleStrikeFx(own=false,move)');const start=now;now=start+1240-70-430;run('pulse.tap()');now=start+1240-70;run('pulse.tap()');await p;assert.equal(ctx.B.h,1,'a heavy parry earns charge')}
 run('heavyTurn=()=>false');run('tacticalDamage(false,50,false,move)');
 // A perfect parry refuses side effects. A good one does not. Older effects stay.
 fight();ctx.B.us={burn:2};await strike(false,0);ctx.B.us.stun=true;ctx.B.us.def=-1;run('tell("X used Y! Dazed!")');
 assert(!ctx.B.us.stun);assert(!ctx.B.us.def);assert.equal(ctx.B.us.burn,2);assert.equal(run('log'),'X used Y! Parried clean!');
 await strike(false,-140);ctx.B.us.stun=true;run('tell("X used Y! Dazed!")');assert.equal(ctx.B.us.stun,true);
 fight();
 // Previews never see or consume a grade. Two damage rolls cannot both use it.
 await strike(true,null);
 assert.equal(run('tacticalDamage(true,50,false,move,true)'),50);
 assert.equal(run('tacticalDamage(true,50,false,move)'),50);
 // "Leave at 1 HP" wins over any bonus.
 ctx.B.keep=true;ctx.B.f.hp=20;assert.equal(await strike(true,0),19);
 // No ring while guarding, on status moves, at fast pace, in reduced motion or when off.
 const quiet=async(set,undo,own=false)=>{fight();run(set);const d=await strike(own,0);run(undo);assert.equal(d,50,set);assert.equal(ctx.B.pulse,undefined,set)};
 await quiet('B.guarding=true','0');
 // Fast pace shortens the ring and reduced motion replaces it with lamps. Both still count.
 for(const flag of ['quick','motionLow']){fight();run(flag+'=true');now+=1e4;ctx.own=true;const p=run('battleStrikeFx(true,move)');const start=now;now=start+(flag==='quick'?620:860)-70;run('pulse.tap()');await p;assert.equal(run('tacticalDamage(true,50,false,move)'),55,flag);run(flag+'=false')}
  await quiet('pulse.toggle()','pulse.toggle()',true);assert.equal(store['ws.pulse'],'on');
 await quiet('move.p=0','move.p=40',true);
 // Two beats: both must be clean for a perfect. One clean beat is a Good.
 const twin=(a,b)=>{now+=1e4;run('pulse.open({own:true,type:2,hit:305,tempo:"twin"})');const t=now;ctx.R=null;if(a!==null){now=t+1240-70-430+a;run('pulse.tap()')}if(b!==null){now=t+1240-70+b;run('pulse.tap()')}return run('pulse.peek()')};
 assert.equal(twin(0,0),'perfect');assert.equal(twin(null,0),'good');assert.equal(twin(0,null),null);assert.equal(twin(-150,0),'good');assert.equal(twin(-400,-400),'early');
 assert.equal(run('pulse.rhythm(true,{p:40},4,true)'),'twin');
 // Difficulty narrows the window.
 fight();ctx.S.veteran=true;assert.equal(await strike(true,-70),53);delete ctx.S.veteran;assert.equal(await strike(true,-70),55);
 // Ranks pay once, for wins only.
 for(const [log,rank] of [[{n:4,perfect:4,good:0},'S'],[{n:4,perfect:2,good:2},'A'],[{n:4,perfect:1,good:1},'B'],[{n:4,perfect:1,good:0},null],[{n:1,perfect:1,good:0},null]])
  {ctx.L=log;assert.equal(run('pulseDuel.rank(L)?.[0]??null'),rank)}
 fight();ctx.B.pulse={n:3,perfect:3,good:0};ctx.S.coins=0;run("finish('win')");assert.equal(ctx.S.coins,40);
 run(`msg('Victory!','<p class="mt">ok</p>')`);assert.match(ctx.shown,/rankS/);
 run(`msg('Next','<p class="mt">ok</p>')`);assert.doesNotMatch(ctx.shown,/rankS/);
 for(const end of ["finish('loss')","finish('run')","finish('win',true)"]){ctx.S.coins=0;run(end);assert.equal(ctx.S.coins,0,end)}
 // Later forms are larger, and the pair always fits the stage.
 assert(run('heft.stature(4)<heft.stature(5)&&heft.stature(5)<heft.stature(6)&&heft.stature(6)<heft.stature(280)'));
 run('heft.size(4,280)');assert(Number(nodes.friend.dataset.stature)<Number(nodes.enemy.dataset.stature));assert(Number(nodes.enemy.dataset.stature)<=1.12);
 // Moving close, or lingering beside it, while its eyes are open gives you away.
 run('var tx=0,ty=0;var q={phase:.3,mon:55}');now=50000;while(!run('stalk.watching(q)')||run('((performance.now()+.3*977)%4050)/4050')<.1)now+=20;
 run('stalk.track(q,2.5,performance.now())');now+=20;run('tx=.5;stalk.track(q,2.5,performance.now())');assert.equal(run('stalk.noticed(q)'),true);
 while(run('stalk.watching(q)'))now+=20;run('stalk.note(q);startBattle("wild",[55])');assert.equal(ctx.B.them.stun,undefined);
 run('stalk.track(q,5,performance.now())');assert.equal(run('stalk.noticed(q)'),false);
 run('q.dozing=true');for(let j=0;j<50;j++){now+=113;assert.equal(run('stalk.watching(q)'),false)}
 // Stealth only applies to the creature you approached, only while it looks away.
 ctx.p={phase:.3,mon:55};
 for(let k=0,seen=new Set();k<200;k++){now+=97;seen.add(run('stalk.watching(p)'));if(k===199)assert.equal(seen.size,2)}
 while(run('stalk.watching(p)'))now+=50;
 run('stalk.note(p);startBattle("wild",[55])');assert.equal(ctx.B.them.stun,true);assert.equal(ctx.B.h,1);
 run('startBattle("wild",[55])');assert.equal(ctx.B.them.stun,undefined);
 run('stalk.note(p);startBattle("road",[55])');assert.equal(ctx.B.them.stun,undefined);
 while(!run('stalk.watching(p)'))now+=50;
 run('stalk.note(p);startBattle("wild",[55])');assert.equal(ctx.B.them.stun,undefined);
 // Arena: bonuses are applied to a settled exchange and a finishing blow is safe.
 const src=read('isles.js');vm.runInContext(src.slice(src.indexOf('function timedOutcome'),src.indexOf('function islandTour')),ctx);
 run('pulse.reset()');
 const out=(o,own,g,hp=60)=>{ctx.o=o;ctx.s={hp};ctx.g=g;ctx.own=own;run('timedOutcome(s,o,own,g,true)');return ctx.o};
 let r=out({dealt:50,taken:20,enemy:8,rival:8,hp:40,sparks:0},true,'perfect');assert.deepEqual([r.enemy,r.rival,r.hp],[3,3,40]);
 r=out({dealt:50,taken:20,enemy:4,rival:4,hp:40,sparks:0},true,'perfect');assert.deepEqual([r.enemy,r.rival,r.hp],[0,0,60]);
 r=out({dealt:20,taken:20,enemy:80,rival:80,hp:40,sparks:3},false,'perfect');assert.deepEqual([r.hp,r.sparks],[48,3]);
 r=out({dealt:20,taken:40,enemy:80,rival:80,hp:0,sparks:0},false,'perfect',10);assert.deepEqual([r.hp,r.sparks],[0,1]);
 r=out({dealt:20,taken:20,enemy:80,rival:80,hp:40,sparks:1},true,'early');assert.deepEqual([r.enemy,r.hp],[80,40]);
 console.log('Timing, parries, limits, streaks, ranks, creature scale, stealth and Arena bonuses passed.')
})().catch(err=>{console.error(err);process.exitCode=1});

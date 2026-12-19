'use strict';
// Use the same clock, dialog and image loader doubles as The Great Squall.
// The quest names and creature IDs come from the actual side jobs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const {environment,settled}=require('./squall.cjs');
const file=name=>path.resolve(__dirname,'..',name);
function setup(){
 const env=environment();
 for(const name of ['harbour-west','harbour-east','chapters','quest','camp','camp-west','camp-east']){
  const script=name+'.js';
  vm.runInContext(fs.readFileSync(file(script),'utf8'),env.ctx,{filename:script})
 }
 Object.assign(env.ctx,{mode:'map',$:()=>null,crestArt:i=>'crests/'+(i+1)+'.webp',
  areas:['Bellhaven','Coral Key','Cinder Cay','Fernwild','Voltridge','Snowcap','Gloam Isle','Sunspire'].map(n=>({n}))});
 return env
}
function button(shell,action){
 const film=Number.isInteger(action);
 const b={dataset:film?{film:String(action)}:{},className:film?'':action,matches:selector=>selector==='.'+action};
 shell.onclick({target:{closest:()=>b}})
}
function inspect(env,film){
 const art=Object.fromEntries(Object.entries(film.assets).map(([key,src])=>[key,{width:430,height:396,src}]));
 let sample=[];
 const c=new Proxy(env.c,{get(o,key){
  const value=o[key];
  if(typeof value!=='function')return value;
  return (...args)=>{
   if(key!=='fillText')sample.push([key,...args]);
   return value(...args)
  }
 }});
 function frame(w,h,t,still=false){
  sample=[];c.globalAlpha=1;
  film.draw(c,art,t,w,h,still,true);
  assert.equal(env.depth,0,'unbalanced save and restore');
  return JSON.stringify(sample)
 }
 const frames=[];
 for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]]){
  for(let shot=0;shot<4;shot++){
   const t=shot*4;
   assert.equal(film.cue(t)[0],t);assert(film.cue(t)[2]);
   const early=frame(w,h,t+.62),late=frame(w,h,t+2.69);
   assert(early!==late,'animation should advance between cuts');
   assert(frame(w,h,t+.62)===early,'a seek must reproduce the frame');
   assert(frame(w,h,t+.1,true)===frame(w,h,t+3.89,true),'reduced motion holds its frame');
   frames.push(late)
  }
 }
 return frames
}
async function screening(env,film,how){
 const {cinema,at,get,el}=env;
 const before=JSON.stringify(env.ctx.S),calls=[],prior=get('chapterSound');
 assert(cinema.open((...state)=>calls.push(state),false,film,{muted:true}));
 assert(!cinema.open(null,false,film,{muted:true}),'only one player at a time');
 await settled();
 if(how!=='offline'){
  assert(env.dialog.open&&cinema.active());assert.equal(env.dialog['aria-label'],film.title);
  assert(!el('.filmBar').hidden);assert(get('chapterSound'));
  at(1100);el('.filmPause').onclick();at(17000);assert.equal(el('input').value,1.1);
  for(const t of [9,5,0,15]){
   el('input').value=t;el('input').oninput();
   assert.equal(el('.filmRead').textContent,film.cue(t).slice(1).filter(Boolean).join('. '))
  }
  if(how==='end'){el('.filmPause').onclick();at(1030)}
  else el('.filmExit').onclick()
 }
 at(20000);
 assert.deepEqual(calls,[[how==='offline',how==='end',true]],'one handoff after '+how);
 assert(!cinema.active()&&env.dialog.removed);
 assert.equal(get('chapterSound'),prior);
 assert(!env.events.has('visibilitychange')&&!env.events.has('keydown'));
 assert.equal(JSON.stringify(env.ctx.S),before)
}
async function verify(){
 const env=setup(),{ctx,get,at,el}=env;
 const library=get('storyCinema'),jobs=get('sideJobs'),scores=new Set();
 const S=ctx.S;
 S.flags.coda=true;S.crests=8;S.coins=123;S.items={seed:8};
 for(let i=0;i<8;i++){
  S.flags['villager'+i]=1;
  assert(!library.unlocked(18+i),'older completed jobs have no gift yet')
 }
 library.library();
 const shelf=env.dialog;
 assert(!shelf.innerHTML.includes('data-film="18"'));
 button(shelf,'cinemaReveal');
 assert.equal((shelf.innerHTML.match(/data-film="/g)||[]).length,34);
 button(shelf,'cinemaClose');
 assert(!S.harbourTales,'preview must not create gifts');
 S.harbourTales={};
 for(let i=0;i<8;i++){
  const k=18+i;
  for(const bad of [undefined,null,false,-1,2,'1']){
   S.harbourTales[i]={gift:bad};
   assert(!library.unlocked(k),'unearned gift unlocked')
  }
  let first;
  for(const gift of [0,1]){
   S.i=i;S.chapter[i]={choice:1-gift};S.harbourTales[i]={gift};
   // Re-open a serialized save. A neighbouring island or opposite story
   // decision must never override the resident's recorded gift.
   const saved=JSON.stringify(S);ctx.S=JSON.parse(saved);
   assert(library.unlocked(k));assert.equal(library.choice(k),gift);
   const film=library.feature(k);
   assert.equal(film.title,jobs[i][0]);assert.equal(film.duration,16);
   assert(Object.values(film.assets).includes('roster/'+jobs[i][2]+'.webp'));
   assert(fs.statSync(file(film.score)).size>0);scores.add(film.score);
   assert.notDeepEqual(film.lines,library.feature(k,1-gift).lines);
   const frames=inspect(env,film);
   if(!gift)first=frames;
   else for(let n=0;n<frames.length;n++){
    if(n%4===1||n%4===3)assert(frames[n]!==first[n],'the handmade gift and outcome must differ visually')
   }
   await screening(env,film,'end');await screening(env,film,'skip');
   assert.equal(JSON.stringify(ctx.S),saved)
  }
  S.harbourTales[i]={gift:i%2}
 }
 assert.equal(scores.size,8);
 for(let i=0;i<8;i++){
  const k=26+i;
  assert(!library.unlocked(k),'requires a real night at camp');
  S.flags['fire'+i]=1;
  for(let j=0;j<2;j++){
   S.chapter[i].fire=j;S.harbourTales[i].gift=1-j;
   const saved=JSON.stringify(S);ctx.S=JSON.parse(saved);
   assert(library.unlocked(k));assert.equal(library.choice(k),j);
   const film=library.feature(k);
   assert.equal(film.title,get('camps')[i][1]);assert.equal(film.duration,16);
   assert.notDeepEqual(film.lines,library.feature(k,1-j).lines);
   assert(fs.statSync(file(film.score)).size>100000);scores.add(film.score);
   inspect(env,film);
   await screening(env,film,'end');await screening(env,film,'skip');
   assert.equal(JSON.stringify(ctx.S),saved)
  }
  S.chapter[i].fire=i%2;S.harbourTales[i].gift=i%2
 }
 assert.equal(scores.size,16);
 for(const id of [1,4,7,133,276,282]){
  ctx.S.chapter[4].campPartner=id;
  assert.equal(library.feature(30,0).assets.friend,(id<10?'first/':'roster/')+id+'.webp')
 }
 const saved=JSON.stringify(S);ctx.S=JSON.parse(saved);
 library.library();
 const shelf2=env.dialog;
 assert(shelf2.innerHTML.includes('34 films · 10:20'));
 assert.equal((shelf2.innerHTML.match(/data-film="/g)||[]).length,34);
 for(let alt=0;alt<2;alt++){
  if(alt)button(shelf2,'cinemaPath');
  for(let i=0;i<16;i++){
   const film=library.feature(18+i,(i%2)^alt);
   button(shelf2,18+i);await settled();at(5200);
   assert.equal(el('.filmRead').textContent,film.cue(5).slice(1).filter(Boolean).join('. '));
   el('.filmExit').onclick();assert(shelf2.open);
   assert.equal(JSON.stringify(ctx.S),saved)
  }
 }
 // The automatic queue must carry the player past the lighthouse finale
 // into the harbour and campfire stories, then return to the library exactly once.
 button(shelf2,'cinemaPath');
 button(shelf2,'cinemaMarathon');
 for(let k=0;k<34;k++){
  await settled();
  const film=library.feature(k);
  assert.equal(env.dialog['aria-label'],film.title);
  at(film.duration*1000+50)
 }
 await settled();assert(!env.cinema.active()&&shelf2.open);
 assert.equal(JSON.stringify(ctx.S),saved);
 button(shelf2,'cinemaClose');
 // A cold miss must release the player, keep the gift, and invalidate the
 // failed cache entry so the same ending can be replayed after reconnect.
 for(let i=0;i<8;i++){
  const cold=setup(),Image=cold.ctx.Image;
  cold.ctx.S=JSON.parse(saved);
  const film=cold.get('storyCinema').feature(18+i);
  cold.ctx.Image=class extends Image{
   set src(url){if(url==='roster/'+jobs[i][2]+'.webp')this.onerror();else super.src=url}
  };
  await screening(cold,film,'offline');
  cold.ctx.Image=Image;
  await screening(cold,film,'end');
  assert.equal(JSON.stringify(cold.ctx.S),saved)
 }
 console.log('All 16 harbour and camp films passed both gifts, four layouts, reduced motion, replay, saved choices, seeking, skipping and offline recovery.')
}
verify().catch(err=>{console.error(err);process.exitCode=1});

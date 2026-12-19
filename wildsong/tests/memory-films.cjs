'use strict';
// Replay both outcomes of the eight handovers with a deterministic clock.
// Compare drawings without the caption layer so subtitles alone cannot
// count as a different scene.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const packed=JSON.parse(source('art-index.json')).art;
const context=vm.createContext({});
for(const file of ['squall.js','memory-films.js'])vm.runInContext(source(file),context,{filename:file});
const create=vm.runInContext('memoryFilm',context);
function frame(film,art,time,w,h,still=false){
 const calls=[],stack=[];
 const gradient=()=>({addColorStop(){}});
 const c=new Proxy({
  globalAlpha:1,
  save(){stack.push(this.globalAlpha)},
  restore(){assert(stack.length);this.globalAlpha=stack.pop()},
  createRadialGradient:gradient,createLinearGradient:gradient,
  measureText:text=>({width:14*text.length})
 },{get(o,k){
  return o[k]??((...args)=>{
   for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),String(k));
   if(k==='ellipse'||k==='arc')assert(args[2]>=0);
   if(k==='ellipse')assert(args[3]>=0);
   calls.push([k,...args])
  })
 }});
 film.draw(c,art,time,w,h,still,true);
 assert.equal(stack.length,0);assert(calls.length>30);
 return JSON.stringify(calls)
}
const titles=new Set();
for(let i=0;i<8;i++){
 const a=create(i),b=create(i,1),shots=[];
 assert.equal(a.title,b.title);titles.add(a.title);
 assert.notDeepEqual(a.lines,b.lines);
 for(const film of [a,b]){
  assert.equal(film.duration,12);assert.equal(film.lines.length,3);
  assert.equal(film.assets.crest,'crests/'+(i+1)+'.webp');
  const art=Object.fromEntries(Object.entries(film.assets).map(([id,file])=>{
   assert(packed[file],file);return [id,{id:file,width:544,height:512}]
  }));
  for(const [w,h] of [[390,844],[844,390],[1280,720]]){
   for(const start of [0,4,8]){
    assert.equal(film.cue(start)[0],start);assert(film.cue(start)[2].trim());
    const render=(sec,still)=>frame(film,art,start+sec,w,h,still);
    assert.notEqual(render(.9),render(3.5));
    assert.equal(render(.1,true),render(3.9,true));
    assert.equal(render(1.7),render(1.7));
    frame(film,{},start,w,h)
   }
  }
  shots.push(frame(film,art,6.24,390,844))
 }
 assert.notEqual(shots[0],shots[1],a.title)
}
assert.equal(titles.size,8);
console.log('All 16 crest memories passed animation, branch, asset, cue, seek and reduced motion checks in three layouts.');

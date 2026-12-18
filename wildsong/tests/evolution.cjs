// Drive the real evolution timeline with deterministic timestamps and a
// recording context. No browser, real save or network required.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let markCount=0,focus,slow=false,token=0;
const marks=new Set(),frames=new Map(),timers=new Map(),els={};
const tick=now=>{const callbacks=[...frames.values()];frames.clear();for(const f of callbacks)f(now)};
const numeric=(...args)=>{for(const a of args)if(typeof a==='number')assert(Number.isFinite(a))};
const gradient=(...a)=>{numeric(...a);return {addColorStop:numeric}};
function painter(){
 let depth=0;
 return {
  setTransform:numeric,beginPath(){},clearRect:numeric,arc:numeric,stroke:numeric,fillRect:numeric,
  lineTo:numeric,quadraticCurveTo:numeric,translate:numeric,scale:numeric,moveTo:numeric,rotate:numeric,
  ellipse:(x,y,r,h)=>{numeric(x,y,r,h);assert(r>=0&&h>=0)},createLinearGradient:gradient,createRadialGradient:gradient,
  save(){depth++},restore(){assert(--depth>=0)},get depth(){return depth},
  fill(p){if(p){markCount++;marks.add(p.data)}}
 }
}
function element(){
 const children={},applied=new Set();
 return {dataset:{},style:{setProperty(){}},isConnected:true,innerHTML:'',getContext(){return this.ctx??=painter()},
  classList:{toggle(key,set){if(set)applied.add(key);else applied.delete(key)},contains:key=>applied.has(key)},
  focus(){focus=this},setAttribute(){},append(){},querySelector:s=>children[s]??=element()}
}
const context=vm.createContext({console,assert,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 document:{getElementById:id=>els[id]??=element(),createElement:element},
 requestAnimationFrame:fn=>{frames.set(++token,fn);return token},cancelAnimationFrame:k=>frames.delete(k),
 setTimeout:fn=>{timers.set(++token,fn);return token},clearTimeout:k=>timers.delete(k),
 Path2D:class{constructor(data){this.data=data}},
 tick,frames,timers,element,focused:()=>focus,countMarks:()=>markCount
});
const html=read('index.html');
assert(html.includes('href="evolution.css'));assert(html.includes('src="evolution.js'));
for(const m of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(m[1]),context,{filename:m[1]});
vm.runInContext(`
const cries=[],crossings=Object.keys(ev).map(Number).map(id=>[id,id+1]).concat([[109,110],[109,111]]);
cry=id=>cries.push(id);song=()=>{};tone=()=>{};
S={flags:{},tune:[2,3,4]};
const saved=JSON.stringify(S);let advances=0;
function run(from,id,slow=false){
 const stage=element();over.querySelector=()=>stage;
 if(slow)for(const image of ['.riseBefore','.riseAfter'])stage.querySelector(image).decode=()=>new Promise(()=>{});
 showEvolution({from,id,nick:'Pip',origin:'Home <bay>',memory:'Crew <returned>'},()=>advances++);
 assert.match(over.innerHTML,/Home &lt;bay&gt;/);assert.match(over.innerHTML,/Crew &lt;returned&gt;/);
 assert(over.innerHTML.includes(wildlingSrc(from))&&over.innerHTML.includes(wildlingSrc(id)));
 assert(over.innerHTML.includes(moves['s'+id].name));
 return stage
}
for(const [from,id] of crossings){
 const prior=advances,stage=run(from,id),old=evolutionNext,n=countMarks();
 assert(finishRise);assert.equal(focused(),stage.querySelector('.skipRise'));
 for(const ms of [0,95,800,1260])tick(ms);
 const before=stage.querySelector('.riseFrom').style.clipPath,after=stage.querySelector('.riseTo').style.clipPath;
 assert.match(before,/inset/);assert.match(after,/inset/);assert(!before.includes('NaN')&&!after.includes('NaN'));
 for(const ms of [1650,1810,1940,2160,2410,3110])tick(ms);
 assert.equal(frames.size,0);assert.equal(finishRise,null);assert(countMarks()>n);
 assert(stage.classList.contains('unveiled')&&stage.classList.contains('risen'));
 assert.equal(focused(),stage.querySelector('.riseFoot .primary'));assert.equal(cries.at(-1),id);
 assert.equal(stage.querySelector('.riseBehind').ctx.depth,0);assert.equal(stage.querySelector('.riseFront').ctx.depth,0);
 assert.equal(advances,prior);skipRise();old();assert.equal(advances,prior+1)
}
for(const [speed,low] of [[true,false],[false,true],[true,true]]){
 quick=speed;motionLow=low;const count=countMarks();run(2,3);
 assert.equal(count,countMarks());assert(!frames.size&&!timers.size&&!finishRise);
 assert.match(over.innerHTML,/riseStage still/);skipRise()
}
quick=motionLow=false;
run(1,2);tick(0);tick(375);const stale=[...frames.values()][0],prior=evolutionNext;
skipRise();assert(evolutionNext&&!finishRise&&!frames.size);skipRise();
run(2,3);const newest=finishRise;stale(3030);prior();assert.equal(finishRise,newest);
tick(0);motionLow=true;tick(20);assert(!frames.size&&!finishRise);skipRise();motionLow=false;
run(109,111,true);assert.equal(timers.size,1);skipRise();assert(!timers.size&&!finishRise);skipRise();
run(109,110);tick(0);const len=cries.length;tick(12000);
assert.equal(cries.length,len+1);assert.equal(cries.at(-1),110);assert(!frames.size&&!finishRise);skipRise();
assert.equal(JSON.stringify(S),saved);assert.equal(chapterSound,false);
`,context);
assert.equal(marks.size,9);
console.log('Evolution passed. All 166 level changes, both Tollit branches, nine elements, quick, reduced motion, slow images, delayed frames, skip and interrupted callbacks.');

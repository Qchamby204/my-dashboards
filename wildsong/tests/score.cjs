const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const readLocal=file=>fs.readFileSync(require('node:path').join(__dirname,'..',file));
const modfiles=Array.from(readLocal('index.html').toString().matchAll(/<script src="([^"]+)"/g),m=>m[1].split('?')[0]);
assert(modfiles.includes('score.js'));
const nodes={},el={value:'Rowan',innerHTML:'',style:{setProperty(){}},setAttribute(){},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return null},classList:{toggle(){}},dataset:{}};
let timer,storage={},events=[],cries=[];
class Param{
 value=0; vals=[];
 setValueAtTime(...a){assert(a.every(Number.isFinite),'bad parameter');this.value=a[0];this.vals.push(a)}
 linearRampToValueAtTime(...a){this.setValueAtTime(...a)}
 exponentialRampToValueAtTime(...a){this.setValueAtTime(...a)}
 setTargetAtTime(...a){this.setValueAtTime(...a)}
 cancelScheduledValues(){}
}
class Node{
 gain=new Param();threshold=new Param();knee=new Param();ratio=new Param();delayTime=new Param();pan=new Param();frequency=new Param();playbackRate=new Param();
 connect(n){this.node=n}
 start(t,offset){if(this.buffer?.samples)cries.push(this.buffer.samples);this.t=t;this.offset=offset}
 stop(t){assert.ok(t>this.t);events.push({t:this.t,offset:this.offset,length:t-this.t,rate:this.playbackRate.vals[0]?.[0],vol:this.node.gain.vals[1][0]})}
}
class AudioContext{
 destination=new Node(); state='running';currentTime=0;
 createGain(){return new Node()}
 createDynamicsCompressor(){return new Node()}
 createDelay(){return new Node()}
 createBiquadFilter(){return new Node()}
 createStereoPanner(){return new Node()}
 createOscillator(){return new Node()}
 createBufferSource(){return new Node()}
 createBuffer(channels,n,rate){
  assert.equal(channels,1);assert(rate>=16000&&n/rate<.4);
  return {samples:new Float32Array(n),getChannelData(){return this.samples}}
 }
 async decodeAudioData(data){assert(data.length>200000);return {duration:40}}
}
const context=vm.createContext({console,assert,setTimeout,clearTimeout,innerWidth:400,innerHeight:760,devicePixelRatio:1,performance,localStorage:{setItem(k,v){storage[k]=v},getItem(k){return storage[k]}},
 window:{AudioContext},document:{getElementById:k=>k==='lastVerse'?null:nodes[k]??={...el},createElement:()=>({...el}),addEventListener(){}},
 setInterval(fn){timer=fn;return 1},clearInterval(){timer=null},fetch:async name=>({ok:true,arrayBuffer:async()=>readLocal(name)})});
const run=code=>vm.runInContext(code,context);
for(const file of modfiles)vm.runInContext(readLocal(file).toString(),context,{filename:file});
run('document.body={};music()');
assert(nodes.over.innerHTML.includes('Welcome to Wildfront'));
assert.doesNotMatch(nodes.over.innerHTML,/notes|whistle|tune|wildling calls/i);
run('beginSound(false)');assert.equal(storage['ws.sound'],'off');
run('music()');assert(!nodes.over.innerHTML.includes('scoreGate'));
run('document.body=null;setSound(true)');
setImmediate(()=>{
 const advance=(seconds)=>{
  const ctx=run('ctx'),end=ctx.currentTime+seconds;
  while(ctx.currentTime<end){timer();ctx.currentTime+=.068}
 };
 run('S={i:0,crests:0,chapter:{},flags:{},tune:[1,3,0]};mode="map"');
 let total=0;
 for(let id=0;id<14;id++){
  run(`if(${id}<8){S.i=${id}}else if(${id}===11){reel={title:'The last crossing'};chapterSound=true;B=null;mode='map'}
   else if(${id}===13){mode='title';B=null;document.querySelector=s=>s.includes('relayFight')}
   else if(${id}===12){reel=null;chapterSound=false;B=null;mode='title'}
   else {mode='battle';B={kind:${id}===8?'wild':'gym',foes:[{id:10}],index:0};S.i=${id}===10?7:0}
   S.chapter[S.i]={choice:${id}%2};`);
  assert.equal(run('seaScore.cue()'),id);
  events=[];const start=run('ctx.currentTime');advance(63);
  for(const e of events){
   assert(e.rate>0&&e.rate<5&&e.length>0&&e.offset>=0&&e.offset<40);
   assert((e.length-.005)*e.rate+e.offset%2.5<2.45);
   e.t-=start
  }
  assert(events.length>90,'background score plays in area '+id);
  assert(!events.some(e=>Math.floor(e.offset/2.5)===6),'no stored whistle inserted in theme '+id);
  console.log('theme',id,events.length,'events');
  total+=events.length;
 }
 run('document.querySelector=()=>null');assert.equal(run('seaScore.cue()'),12);
 events=[];run('for(let id=1;id<=speciesTotal;id++)cry(id);');
 assert.equal(events.length,0);assert.equal(cries.length,282);
 for(const wave of cries){
  assert.equal(Math.abs(wave[0]),0);assert.equal(Math.abs(wave.at(-1)),0);
  assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<.65));
  assert(wave.some(x=>x>.05)&&wave.some(x=>x<-.05))
 }
 assert.equal(new Set(cries.map(a=>a[152])).size,282);
 run('document.hidden=true;cry(1);document.hidden=false');
 run('setSound(false);cry(1,true);fieldCue("metal")');
 assert.equal(events.length,0);assert.equal(cries.length,282);assert.equal(storage['ws.sound'],'off');
 run('setSound(true);mode="map";S.i=0;S.flags={};S.crests=0;S.chapter={};seaScore.cut()');
 events=[];advance(6);const before=events.length;
 events=[];run('S.crests=1;S.chapter[0]={choice:1};seaScore.cut()');advance(6);
 assert(events.length>before);console.log('added layers',before,'to',events.length);
 run("chapterSound=true;reel={title:'On the shore',underscore:null}");events=[];advance(2);assert.equal(events.length,0);
 for(const mood of ['angry','hurt','laughing','resolved']){
  run(`reel.underscore={mood:'${mood}',isle:4}`);const at=events.length;advance(8);
  assert(events.length>at);assert(events.every(e=>e.rate>0&&e.rate<5))
 }
 run('reel=null;chapterSound=false');
 const loaded=events.length;run('musicOnlyOff=true');advance(5);assert.equal(events.length,loaded);run('cry(1,true)');assert.equal(events.length,loaded);assert.equal(cries.length,283);assert.deepEqual(cries.at(-1),cries[0]);
 console.log(total,'score events, all cries, mute and layering passed')
})

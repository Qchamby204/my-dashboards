'use strict';
// Run from any directory with node wildsong/tests/closeup.cjs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {art}=JSON.parse(read('art-index.json'));
const nodes={},S={i:0,flags:{},crests:0,hero:'Sky'};
let now=0,focus,listenerBeats=0;
const context=vm.createContext({S,performance:{now:()=>now},motionLow:false,sound:false,departure:null,
 clearTimeout(){},tipTimer:null,closeUI(){},focusOverlay(){},over:{},keys:new Set(),ib:()=>'',btn:s=>'<button>'+s+'</button>',
 paintedTitle:()=>'',skyWeather(){},crestArt:()=>'',flare:'',areas:Array(8).fill({n:'Harbour'}),
 $:id=>nodes[id]??={style:{},dataset:{},animate(){},querySelector(){return {dataset:{}}}}});
for(const f of ['story','chapters','cast','recollections','spirits','director','closeup'])
 vm.runInContext(read(f+'.js'),context,{filename:f+'.js'});
vm.runInContext('let targetTile,onArrival,path;',context);
const get=s=>vm.runInContext(s,context);
const {shot,reading}=get('storyDirection');
const opts={pair:[4,0],expression:'hurt'};
assert.equal(shot(4,'',opts,2).opts.reaction,2);
assert.equal(opts.reaction,undefined);
assert.equal(shot(4,'',{...opts,reaction:0},2).opts.reaction,0);
for(const flag of ['pet','playCall','pull','input','chimes','choices']){
 assert.notEqual(reading({[flag]:true},'Next','...'),'line')
}
assert.equal(reading({},'Battle • Lv. 12','...'),'action');
assert.equal(reading({},'Next','<button>Play</button>'),'guided');
assert.equal(reading({},'Continue','Ordinary speech'),'line');

function target(kind){
 return {matches:q=>q.split(',').includes(kind),focus(){focus=this},
  closest(q){return kind==='button'&&q.includes('button')||kind==='tools'&&q.includes('.sceneTools')?this:null}}
}
const buttons=[target('button'),target('button')],artwork=target('figure'),line=target('p');
function scene(rows,done,opts={}){
 const events={};
 const stage=nodes.scriptStage={...target('div'),dataset:{},
  addEventListener(name,fn){assert(!events[name]);events[name]=fn},
  querySelectorAll:()=>buttons,querySelector:q=>q.includes('speaking')?{animate(){listenerBeats++}}:buttons[0]};
 context.reelStart('Scene',2,rows,done,opts);
 const tap=(t,delay=300,dx=0)=>{
  now+=delay;
  let blocked=false;
  events.pointerdown({clientX:5,clientY:5,target:t});
  events.click({target:t,clientX:5+dx,clientY:5,detail:1,preventDefault(){},stopImmediatePropagation(){blocked=true}});
  return blocked
 };
 const key=(key,repeat=false)=>events.keydown({key,repeat,target:focus,preventDefault(){},stopPropagation(){}});
 return {stage,tap,key}
}
let ended=0,picked=0;
const {stage,tap,key}=scene([[4,'Look.'],[0,'There?'],[4,'Which?',{pair:[4,0],choices:[
 ['Wait',()=>false],['Go',()=>{picked++}]]}],[4,'Ready.']],()=>ended++);
tap(target('tools'));tap(artwork,300,35);assert.equal(get('reel.n'),0);
tap(artwork);tap(line,75);assert.equal(get('reel.n'),1);
tap(line);assert.equal(get('reel.n'),2);assert.equal(listenerBeats,1);
assert(tap(buttons[0],55),'reject landing on the next page’s answer');
assert(tap(buttons[0],300,28),'drag across a reply');
tap(artwork);tap(line);context.nextLine();context.nextLine(0);assert.equal(get('reel.n'),2);
key('ArrowDown');assert.equal(focus,buttons[0]);key('ArrowRight');assert.equal(focus,buttons[1]);
assert(!tap(buttons[1]));assert.equal(picked,0); // Only the real button invokes its callback.
context.nextLine(1);assert.equal(picked,1);assert.equal(focus,stage);
tap(artwork,60);key('Enter',true);assert.equal(ended,0);
key(' ');assert.equal(ended,1);
let cancelled=0;
const guide=scene([[4,'Your name?',{input:true}]],()=>ended++,{exit:()=>cancelled++});
guide.tap(artwork);guide.tap(line);assert.equal(ended,1);
context.exitReel();assert.equal(cancelled,1);
for(const [i,chapter] of get('books').entries())for(let j=0;j<2;j++){
 S.i=i;
 const before=JSON.stringify(S);
 let chosen=-1;
 const sceneOpts={choices:chapter.choice.map((label,index)=>[label,()=>{chosen=index}])};
 const response=scene([[4,'Which?',sceneOpts],['A decision',()=>chapter.answer[chosen]]],()=>{});
 context.nextLine(j);assert.equal(chosen,j);
 assert.equal(response.stage.dataset.response,'yes');
 assert.equal(response.stage.dataset.blocking,'solo');
 assert(nodes.speech.innerHTML.includes(chapter.answer[j]));
 const src=nodes.castFrame.innerHTML.match(/src="([^"]+)"/)[1];
 assert(art[src],src);context.nextLine();assert.equal(JSON.stringify(S),before)
}
console.log('Story direction passed taps, double taps, drag, keys, choices, exits and all 16 reaction shots.');

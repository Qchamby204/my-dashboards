// Run with node tests/arena-controls.cjs. Use the normal islandTour handlers and
// a manual timer for long holds. There is no campaign, audio or tab storage.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const nodes={},timers=new Map();
let serial=0;
function element(id){
 const classes=new Set();
 return {id,isConnected:true,dataset:{},style:{setProperty(){}},
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),
   toggle(k,v=!classes.has(k)){if(v)classes.add(k);else classes.delete(k);return v}},
  set innerHTML(markup){
   this.markup=markup;
   if(id!=='over')return;
   if(nodes.isleRoot)nodes.isleRoot.isConnected=false;
   if(nodes.field)nodes.field.isConnected=false;
   for(const [,name] of markup.matchAll(/ id="([^"]+)"/g))nodes[name]=element(name)
  },
  get innerHTML(){return this.markup||''},
  click(){if(!this.disabled)return this.work=this.onclick({detail:0})},
  setPointerCapture(pointerId){this.capture=pointerId},
  getBoundingClientRect(){return {top:10,bottom:80,left:0,right:100}},
  getContext(){return this},focus(){document.activeElement=this},querySelector(){return this},
  setAttribute(){},append(){},remove(){},drawImage(){},fillRect(){},animate(){return {cancel(){}}}
 }
}
const document={getElementById:id=>nodes[id]??=element(id),createElement:element,activeElement:element('title')};
const context=vm.createContext({document,console,assert,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 setTimeout(f,ms){if(ms===360||ms===2300){timers.set(++serial,{f,ms});return serial}f()},
 clearTimeout(id){timers.delete(id)},
 tick(ms){for(const [id,t] of timers)if(t.ms===ms){timers.delete(id);t.f()}},
 localStorage:{getItem(){return null},setItem(){throw Error('Arena wrote to save')}}});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
async function exercise(){
 quick=true;motionLow=true;
 const key=(key,options={})=>{
  let consumed=false;
  $('isleRoot').onkeydown({key,...options,preventDefault(){consumed=true},stopPropagation(){}});
  return consumed
 };
 const down={pointerId:7,isPrimary:true,clientX:34,clientY:50,button:0};
 const action=k=>$('trialAction'+k);
 const at=()=>document.activeElement.id;
 const text=()=>$('trialTell').textContent;
 const round=()=>$('trialRound').textContent;
 const guard=()=>action(1);
 const swipe=(dx,dy,button=false)=>{
  const body=$('isleBody');
  body.ontouchstart({target:{closest:()=>button},touches:[{identifier:0,clientX:90,clientY:75}]});
  body.ontouchend({touches:[],changedTouches:[{identifier:0,clientX:90+dx,clientY:75+dy}]})
 };
 islandTour();
 swipe(-79,1,true);swipe(-71,-124);
 assert.match(over.innerHTML,/Challenge Piper/);
 swipe(-66,0);
 assert(over.innerHTML.includes('Challenge '+areas[1].keeper));
 key('ArrowLeft');$('islePlay').click();$('trial3').click();
 assert.equal(at(),'trialAction0');key('ArrowLeft');assert.equal(at(),'trialAction1');
 key('ArrowRight');assert.equal(at(),'trialAction0');
 const before=text();
 guard().onpointerdown(down);assert.equal(guard().capture,7);tick(360);
 assert.equal(text(),'You 97 HP · Rival 108 HP · 1 spark');
 guard().onpointerup(down);guard().onlostpointercapture(down);
 await guard().onclick({detail:1});
 assert.match(round(),/Round 1/);tick(2300);assert.equal(text(),before);
 // Dragging outside and system cancellation both veto a later synthesized tap.
 guard().onpointerdown(down);guard().onpointermove({...down,clientX:108});tick(360);
 await guard().onclick({detail:1});assert.equal(text(),before);
 guard().onpointerdown(down);tick(360);guard().onpointercancel(down);
 await guard().onclick({detail:1});assert.equal(text(),before);
 assert.match(round(),/Round 1/);assert.equal(key('1',{ctrlKey:true}),false);
 key('1',{repeat:true});key('3');assert.match(round(),/Round 1/);
 key('2');assert(action(0).disabled);key('1');await action(1).work;
 assert.match(round(),/Round 2/);assert.equal(at(),'trialAction1');
 assert.equal(action(2).disabled,true);assert.equal($('trialHint2').textContent,'Need 1 spark');
 // A normal tap executes immediately. No long-press timer can survive it.
 guard().onpointerdown(down);guard().onpointerup(down);
 await guard().onclick({detail:1});tick(360);assert.match(round(),/Round 3/);
 assert.equal(action(2).disabled,false);key('ArrowRight');assert.equal(at(),'trialAction2');
 key('3');await action(2).work;assert.equal(at(),'trialAction0');
 assert.match(round(),/Round 4/);assert(action(2).disabled);
 key('Escape');key('Escape');
 cupBattle({team:[3,6,9],rivals:[278,279,280],i:2,round:1,back:closeUI,finish:closeUI});
 key('4');assert.match(over.innerHTML,/Switch before your move/);
 key('Escape');guard().onpointerdown(down);key('Escape');tick(360);
 assert.equal(over.innerHTML,'');assert(!S&&!B);
 console.log('Standalone battles passed hold forecasts, slide-off, touch cancellation, normal taps, command keys, turn lock, focus return, swipes and Cup switch.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});

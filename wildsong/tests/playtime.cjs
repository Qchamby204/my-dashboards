// Run the entire roster through both interaction paths, including transitions
// between the gallery, a photo, a live rally and a campaign companion.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const nodes={},frames=new Map(),artwork=require('../art-index.json').art;
let id=0,depth=0;
const finite=(...a)=>{for(const n of a)if(typeof n==='number')assert(Number.isFinite(n))};
const paintContext={save(){depth++},restore(){assert(--depth>=0)},translate:finite,rotate:finite,scale:finite,
 createRadialGradient(...a){finite(...a);return {addColorStop:finite}},
 drawImage(img,...a){assert(img.width>0);finite(...a)},stroke(){},fill(){},beginPath(){},closePath(){},
 arc:finite,ellipse:finite,lineTo:finite,moveTo:finite,quadraticCurveTo:finite,bezierCurveTo:finite,
 setTransform:finite,fillRect:finite,fillText:finite,clearRect:finite};
function node(key){
 const parts={};
 return {id:key,value:'',closest(){return this},style:{setProperty(){}},dataset:{},classList:{toggle(){},add(){},remove(){}},children:[],
  setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},focus(){document.activeElement=this},
  isConnected:true,clientWidth:390,clientHeight:576,width:390,height:576,append(){},remove(){},click(){this.onclick?.()},
  getContext(){return paintContext},toDataURL(){return 'data:image/png;base64,abc'},querySelector(q){return parts[q]??=node(q)},
  replaceChildren(el){this.firstElementChild=el},get firstElementChild(){return this.first||{}},set firstElementChild(n){this.first=n}}
}
const document={createElement:node,getElementById:k=>nodes[k]??=node(k)};
const nextTestFrame=ms=>{assert.equal(frames.size,1);const [num,f]=frames.entries().next().value;frames.delete(num);f(ms)};
const loadArtStub=p=>{
 assert(artwork[p]||fs.existsSync(path.join(__dirname,'..',p)),p);
 return {width:440,height:440,src:p}
};
const context=vm.createContext({assert,document,console,performance,devicePixelRatio:2,loadArtStub,nextTestFrame,paintContext,frames,
 clearTimeout(){},setTimeout(){},localStorage:{getItem:()=>null,setItem(){assert.fail('Preview changed storage')}},
 requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:k=>frames.delete(k),
 Image:class{set src(p){Object.assign(this,{width:loadArtStub(p).width,height:440})}}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),context,{filename:file});
function run(){
 for(let id=1;id<=speciesTotal;id++){
  const pics=clearingArt(id,id%8,loadArtStub);
  assert.equal(!!pics.joy,starters.includes(id));
  for(const low of [true,false]){
   let rewards=0;
   const g=clearingGame(id,low,()=>{rewards++;return '+4 bond'});
   const paint=()=>assert(clearingPaint(paintContext,id%2?320:990,id%2?600:204,pics,g.state()));
   g.tick(.12);paint();g.patHead();g.patHead(-.8);paint();assert.equal(g.state().count,1);
   g.feed();g.tick(.54);paint();g.tick(.14);paint();assert.equal(g.state().count,2);
   g.serve();g.tick(.84);paint();g.tick(1.02);paint();assert.equal(g.state().r.label,'Return');
   g.serve();g.tick(.23);paint();assert.equal(g.state().count,3);assert.equal(g.state().done,'+4 bond');
   g.tick(5);g.feed();g.tick(1);g.patHead();assert.equal(rewards,1);
   const a=clearingGame(id,low);a.serve();
   for(let n=1;n<=3;n++){a.tick(1.86-.58*(n-1)/12);a.serve();assert.equal(a.state().count,n)}
  }
 }
 let returned=false;
 S={i:7,team:[{id:7}],won:3,steps:102};
 const before=JSON.stringify(S);
 wildPlaytime(4,()=>{returned=true});nextTestFrame(0);
 $('pfNext').click();assert.equal($('pfName').querySelector('span').textContent,names[7]);
 $('pfIsle').click();assert.equal($('pfIsle').querySelector('span').textContent,areas[1].n);
 $('pfPet').click();$('pfBerry').click();for(let i=1;i<=12;i++)nextTestFrame(i*70);
 $('pfBall').click();nextTestFrame(910);
 $('pfPhoto').click();assert.equal($('pfPrint').hidden,false);
 assert.equal($('pfSave').download,'Wildfront-Pipplash-Coral-Key.png');
 nextTestFrame(9500);esc();assert.equal($('pfPrint').hidden,true);nextTestFrame(9999);
 assert.equal($('pfBall').querySelector('span').textContent,'Wait');
 for(let i=1;i<=26;i++)nextTestFrame(9999+i*70);
 $('pfCanvas').onpointerdown({isPrimary:true,button:0,preventDefault(){}});
 assert.equal($('pfReward').textContent,'Three hearts!');
 $('pfName').click();assert.equal(frames.size,0);
 $('wildSearch').value='282';$('wildSearch').oninput();$('wildFilters').onsubmit({preventDefault(){}});
 nextTestFrame(15000);assert.equal($('pfName').querySelector('span').textContent,names[282]);
 $('pfClose').click();assert(returned);assert.equal(frames.size,0);assert.equal(JSON.stringify(S),before);
 mode='map';motionLow=true;let awarded=0;
 playtimeBond=m=>{assert.equal(m,S.team[0]);awarded++;return '+4 bond'};
 playWithFriend(0,()=>{});nextTestFrame(0);$('pfBerry').click();$('pfPet').click();$('pfBall').click();$('pfBall').click();
 assert.equal($('pfReward').textContent,'+4 bond');assert.equal(awarded,1);esc();assert.equal(frames.size,0)
}
vm.runInContext('('+run+')()',context);
assert.equal(depth,0);
console.log('All 282 playmates, eight locations, both interaction modes, hearts, photos, picker, controls and save isolation passed.');

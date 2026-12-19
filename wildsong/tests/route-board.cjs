// Run with node tests/route-board.cjs. Exercise the journal on generated campaign maps.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const elements={},storage=new Map();
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},dataset:{},classList:{toggle(){}},
 setAttribute(k,v){this[k]=v},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},
 animate(){return {}},querySelector(){return this},querySelectorAll(){return []},scrollIntoView(){},focus(){}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 setTimeout:f=>f(),clearTimeout(){},document:{getElementById:id=>elements[id]??=element(),createElement:element,querySelectorAll:()=>[]},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),context,{filename:file});
function test(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 motionLow=true;
 let seed=42;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 titleScreen();const title=over.innerHTML;roadPatrol.journal();assert.equal(over.innerHTML,title);
 choice=4;newAdventure();
 for(let i=0;reel;i++){assert(i<40);nextLine(reel.rows[reel.n][2]?.answer??0)}
 S.intro=false;S.flags.firstWild=S.flags.taught=true;closeUI();
 const search=expeditionMap.search;
 let runs=0;
 expeditionMap.search=(...args)=>{runs++;return search(...args)};
 function browse(){
  const state=JSON.stringify(S),slot=localStorage.getItem(key),before=runs;
  const sites=landmarks.filter(p=>p.roadWatch);
  assert.equal(sites.length,isPassage()?8:18);
  const field=search(W,H,S.x,S.y,passable,terrain,false);
  const distance=p=>field.plan(p.x,p.y,true)?.steps.length??Infinity;
  sites.sort((p,q)=>distance(p)-distance(q)||p.trainer-q.trainer);
  const filter=k=>$('rbFilter'+k).onclick();
  roadPatrol.journal();
  assert.equal(esc,isPassage()?windJournal:journal);
  assert.match(over.innerHTML,/Trail captain/);
  assert(!/undefined|NaN/.test(over.innerHTML));
  assert.equal($('rbFilter0')['aria-pressed'],'true');
  assert($('rbPrev').disabled);
  function pages(expected){
   const shown=[];
   do{
    const html=$('rbRows').innerHTML;
    assert(!/undefined|NaN|Infinity/.test(html));
    const rows=html.match(/<article .*?<\/article>/g)||[];
    assert(rows.length<=4,'only one page of cards should be mounted');
    for(const row of rows){
     const n=Number(row.match(/id="rbGo(\d+)"/)[1]),p=thingsMap.get('coach'+n);
     assert(p?.roadWatch);
     const d=has('trainer'+n+'-')?routeRematch.data(n):roadPatrol.data(n);
     assert(row.includes(d.title)&&row.includes(wildfrontVisual.personUrl(d.actor)));
     assert(d.ids.every(id=>row.includes(wildlingThumb(id))));
     assert.equal(row.includes('Advanced won'),routeRematch.won(n));
     const steps=distance(p);
     if(steps===Infinity)assert(row.includes('disabled')&&row.includes('Route closed'));
     else assert(row.includes(steps?steps+'+ steps':'Meet now'));
     shown.push(n)
    }
    if($('rbNext').disabled)break;
    assert(shown.length<sites.length);$('rbNext').onclick()
   }while(true);
   assert.deepEqual(shown,expected.map(p=>p.trainer))
  }
  pages(sites);
  $('rbPrev').onclick();assert(!$('rbNext').disabled);
  filter(1);assert($('rbPrev').disabled);
  pages(sites.filter(p=>!has('trainer'+p.trainer+'-')));
  filter(2);pages(sites.filter(p=>has('trainer'+p.trainer+'-')));
  if(!roadPatrol.count())assert.match($('rbRows').innerHTML,/unlock/);
  filter(0);assert.equal(runs,before+1,'filters and pages should share one route search');
  assert.equal(JSON.stringify(S),state);assert.equal(localStorage.getItem(key),slot);
  return sites[0]
 }
 const first=browse();
 assert(landmarks.some(p=>p.roadWatch&&!bestTrail(p)),'expected unreachable trainers beyond the first crossing');
 closeUI();
 flag('trainer'+first.trainer+'-');routeRematch.claim(first.trainer);
 const other=landmarks.find(p=>p.roadWatch&&p!==first);
 flag('trainer'+other.trainer+'-');
 browse();assert.match(over.innerHTML,/Moon nectar in 2 more advanced wins/);
 $('rbGo'+first.trainer).onclick();assert.equal(onArrival,first.id);assert(path.length>0);
 for(let i=0;i<8;i++){
  if(i){S.crests=i;travel(i);browse();closeUI()}
  S.area='passage';resetTrailPosition();showMap();browse();closeUI()
 }
 S.area='vault';const old=runs;roadPatrol.journal();assert.equal(runs,old);
 console.log('Route journal passed 16 maps, nearest-first paging, standard and advanced teams, milestone, closed crossings, single-search browsing and travel.')
}
vm.runInContext('('+test.toString()+')()',context)

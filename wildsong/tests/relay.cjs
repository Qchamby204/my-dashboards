// Exercise the Cup through the same turn handlers as the browser.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const nodes={};
function el(id){
 const classes=new Set();
 return {id,dataset:{},style:{setProperty(){}},isConnected:true,
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),
   toggle(k,v=!classes.has(k)){if(v)classes.add(k);else classes.delete(k);return v}},
  set innerHTML(markup){
   this.markup=markup;
   if(id==='over'){
    for(const e of Object.values(nodes))e.isConnected=false;
    for(const [,key] of markup.matchAll(/ id="([^"]+)"/g))nodes[key]=el(key)
   }
  },
  get innerHTML(){return this.markup||''},
  getContext(){return this},querySelector(){return this},focus(){document.activeElement=this},
  setAttribute(k,v){this[k]=v},append(){},remove(){},drawImage(){},fillRect(){},animate(){return {cancel(){}}}
 }
}
const document={getElementById:id=>nodes[id]??=el(id),createElement:el,activeElement:el('picker')};
const context=vm.createContext({document,console,assert,performance,setTimeout:fn=>fn(),clearTimeout(){},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,
 Image:class{},
 localStorage:{getItem(){return null},setItem(){assert.fail('Cup battle wrote to storage')}}});
for(const [,src] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});


async function exercise(){
 const rivals=crownCup.circuits[0].legs.map(q=>q[2]),team=Object.freeze([6,9,3]);
 const el=n=>$(n),click=n=>el(n).onclick(),move=k=>click('trialAction'+k);
 const start=(round=1,t=team)=>cupBattle({team:t,rivals:rivals[round-1],i:2,round,
  back(){exits++;closeUI()},finish(result){results.push(result);closeUI()}});
 let exits=0,results=[];
 const act=(s,k)=>{
  const out=trialOutcome(s,k);
  if(out.burst&&hasCoilPose(s.id))s.usRaised=true;
  if(trialIntent(s).heavy&&hasCoilPose(s.foe))s.themRaised=true;
  Object.assign(s,{hp:out.hp,rival:out.rival,sparks:out.sparks,round:s.round+1});
  return relayAdvance(s)
 };
 const pick=(s,mode)=>mode==='bad'?0:trialIntent(s).heavy?1:s.sparks>=2?2:trialIntent(s).ward?1:0;
 // Reject bad input before the view or the existing data is touched.
 for(const t of [[1,1,2],[0,1,2],[1,2],[1,2,283],[1,2,'3'],[1,,3],null])start(2,t);
 start(4);assert.equal(over.innerHTML,'');
 S={i:2,flags:{},team:[{id:3,hp:3}],battle:{turn:4},crests:1,seen:[1,2],caught:[1,2]};
 circuitWins.add(6);
 const saved=JSON.stringify(S);
 // Test all 282 leads across all legs of both Cups, including lineups
 // with a shared weakness.
 let runs=0;
 const health=new Map();
 for(const course of crownCup.circuits)for(let lead=1;lead<=speciesTotal;lead++)for(let leg=1;leg<=3;leg++){
  const [i,,foes]=course.legs[leg-1];
  const s=relayState([lead,lead%282+1,(lead+1)%282+1],foes,i,leg);
  let result;
  while(s.round<50&&!result){
   assert.equal(trialIntent(s).damage,relayIntent(s).damage);
   const next=act(s,pick(s));
   if(next==='choose')assert(relayTake(s,s.cup.hp.findIndex(Boolean)));
   else if(next!=='continue')result=next
  }
  assert(result?.won,JSON.stringify(s));
  assert.equal(result.kos,3);assert(result.remaining>0);runs++;
  assert(foes.every(id=>relayPatterns[id]));
  if(!health.has(course))health.set(course,[0,0,0]);
  health.get(course)[leg-1]+=result.hp.reduce((a,b)=>a+b,0)
 }
 for(const [a,b,c] of health.values())assert(a>b&&b>c);
 start();
 assert.match(over.innerHTML,/relayFight/);assert.match(over.innerHTML,/Pyroclast/);
 assert.equal(el('trialNumUs').textContent,'120 / 120');
 assert.equal(el('trialNumThem').textContent,'108 / 108');
 const current=el('trialTell').textContent;
 click('relaySwap');assert.match(over.innerHTML,/Switch before your move/);
 back();assert.equal(el('trialTell').textContent,current);
 const work=move(0);assert(el('relaySwap').disabled);
 click('relaySwap');await move(0);await work;assert.equal(el('trialNumUs').textContent,'104 / 120');
 click('relaySwap');const old=el('relayPick1');click('relayPick1');old.onclick();
 assert.equal(el('trialNumUs').textContent,'120 / 120');
 assert.equal(el('trialRound').textContent,'Match 1 · Turn 2');
 assert(el('relaySwap').disabled);assert.match(el('trialEnergy').innerHTML,/1\/3/);
 click('relaySwap');assert.match(over.innerHTML,/relayFight/);
 await move(0);assert.match(el('trialTell').textContent,/Heavy hit/);
 click('relaySwap');click('relayPick0');
 assert.equal(el('trialNumUs').textContent,'104 / 120');
 assert.match(el('trialHint2').textContent,/42/);
 await move(2);assert.match(el('trialTagUs').textContent,/Awakened/);
 assert.match(el('trialTagThem').textContent,/Crowned/);
 click('relaySwap');click('relayPick2');assert.match(over.innerHTML,/mythRaised/);
 await move(1);click('relaySwap');click('relayPick0');assert.match(over.innerHTML,/sunCrown/);
 assert.equal(el('trialNumUs').textContent,'68 / 120');
 back();assert.equal(exits,1);
 // A pending turn cannot write into a freshly entered leg.
 start();await move(0);await move(0);const animation=move(2);back();start(3);await animation;
 assert.equal(el('trialNumUs').textContent,'120 / 120');
 assert.equal(el('trialNumThem').textContent,'144 / 144');
 assert.equal(el('trialRound').textContent,'Match 3 · Turn 1');
 back();
 let mandatory=0,optional=0;
 for(const leg of [1,2,3])for(const mode of ['best','bad']){
  motionLow=leg===2;quick=leg===1;
  const s=relayState(team,rivals[leg-1],2,leg);
  const n=results.length;
  start(leg);
  while(s.round<50&&results.length===n){
   assert.equal(el('trialRound').textContent,'Match '+leg+' · Turn '+(s.round+1));
   assert.equal(el('trialNumUs').textContent,s.hp+' / 120');
   assert.equal(el('trialNumThem').textContent,s.rival+' / '+s.max);
   assert.equal(el('trialAction2').disabled,s.sparks<2);
   const k=pick(s,mode);
   await move(k);
   const next=act(s,k);
   if(next==='choose'){
    assert.match(over.innerHTML,/relayPanel/);
    if(!s.hp){
     mandatory++;const who=s.cup.active;
     click('relayPick'+who);assert.match(over.innerHTML,/relayPanel/)
    }else optional++;
    const replacement=s.hp?s.cup.active:s.cup.hp.findIndex(Boolean);
    click('relayPick'+replacement);assert(relayTake(s,replacement))
   }else if(next&&next!=='continue'){
    assert.deepEqual(results[n],next);assert.equal(next.won,mode==='best')
   }
  }
  assert.equal(results.length,n+1)
 }
 assert(mandatory&&optional);assert.equal(results.length,6);
 assert.equal(JSON.stringify(S),saved);assert.equal([...circuitWins].join(','),'6');
 assert.equal(mode,'title');assert(!B);
 console.log(runs+' Crown Cup lineups passed. All three legs won and lost. Switches, HP, forms, knockouts, turn lock, cancellation and save isolation passed.')
}
vm.runInContext('('+exercise.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1});

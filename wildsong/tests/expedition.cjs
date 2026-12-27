// Run with node tests/expedition.cjs. Exercise the real route and HUD state
// together, replacing only the canvas and browser storage.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const index=read('index.html');
assert(index.includes('expedition.css'));
const elements={},storage=new Map();
const element=()=>({value:'Rowan',style:{setProperty(){}},dataset:{},classList:{toggle(){}},
 setAttribute(k,v){this[k]=v},append(){},getContext(){return this},fillRect(){},remove(){},animate(){return {}},querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 setTimeout:f=>f(),clearTimeout(){},document:{getElementById:id=>elements[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of index.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
function checkField(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 motionLow=true;Math.random=()=>.5;
 assert.equal(battleAction('chime'),ico('chime'));
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 function inspect(){
  const markup=screenEl.innerHTML;
  assert(markup.includes('aria-describedby="zone goalName range"'));
  assert.equal(markup.includes('aria-label="Hide trail"'),guiding);
  assert(!/undefined|NaN/.test(markup));
  const ids=Array.from(markup.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ['expeditionHUD','goalName','zone','compass','range','prompt','goKey'])assert(ids.includes(id),id);
  for(const id of ['survey','surveyMini','skyClock','areaTitle'])assert.equal(ids.includes(id),onMainland(),id);
  assert.equal(ids.includes('trail'),guiding);
  assert.equal(markup.includes('onclick="mountPanel()"'),ridable()&&!!(S.i||S.crests||has('meet')));
  for(const f of ['teamUI','journal','quickGo','changeLens'])assert(markup.includes('onclick="'+f+'()"'),f);
  // The everyday buttons arrive with the first wildling.
  for(const f of ['expeditionMap.open','guideUI','bagUI'])assert.equal(markup.includes('onclick="'+f+'()"'),!firstSteps(),f);
  assert(markup.includes('aria-label="'+(wideView?'Zoom in':'Zoom out')+'"'));
  assert(markup.includes(crestArt(S.i)));
  assert.equal($('goalName').textContent,walkingGoal());
  assert.equal($('zone').textContent,zoneName());
  assert.equal($('goKey')['aria-label'],'Walk to objective')
 }
 inspect();pointToGoal();inspect();assert($('trail').textContent);
 assert(firstSteps());assert(!screenEl.innerHTML.includes('festivalKey'));
 S.flags.firstWild=true;hud();inspect();assert(!screenEl.innerHTML.includes('festivalKey'));
 S.flags.meet0=1;hud();inspect();assert(screenEl.innerHTML.includes('festivalKey'));
 S.flags.taught=true;S.crests=8;
 for(let i=0;i<8;i++){
  travel(i);inspect();
  const html=screenEl.innerHTML;
  assert.equal(html.includes('id="festivalKey"'),i<4);
  if(i>=4)assert(html.includes('class="railPass'));
  for(const ride of ['run','fly','swim']){
   S.ride=ride;hud();inspect();assert(screenEl.innerHTML.includes('folk/ride-'+ride+'-1.webp'))
  }
  S.ride='';changeLens();inspect();changeLens();inspect();
  const saved=JSON.stringify(S);
  onArrival='port';path=[1,0];routeFeedback();assert.equal($('goKey')['aria-label'],'Stop walking');
  quickGo();assert.equal(path.length,0);assert.equal(onArrival,null);inspect();
  assert.equal(JSON.stringify(S),saved);
  enterVault();inspect();leaveVault();inspect()
 }
 console.log('Exploration passed. All eight coasts and vaults, bearings, island actions, survey, zoom, trail, mounts, party and walk cancellation.')
}
vm.runInContext('('+checkField.toString()+')()',context)

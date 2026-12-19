// In a single browser context, alternate the old and experimental terrain
// algorithms without restarting the page or re-decoding its artwork. Test
// instrumentation only: the original and candidate are read from disk.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const [port,baseline,candidate]=process.argv.slice(2);assert(port&&baseline&&candidate);
const old=fs.readFileSync(baseline+'/wildsong/terrain-detail.js','utf8');
const current=fs.readFileSync(candidate+'/wildsong/terrain-detail.js','utf8');
const originalTide=old.slice(old.indexOf(' function tide('),old.indexOf(' function draw(t,X,Y,u,current,view){')).replace('function tide(','function originalTide(');
let experiment=current.replace('function indexSectionActors(source){','function indexSectionActors(source){\n  if(!window.__terrainExperiment)return source;').replace("actors.get(x+','+y)||[]","(Array.isArray(actors)?actors:actors.get(x+','+y)||[])").replace(' function draw(t,X,Y,u,current,view){',originalTide+' function draw(t,X,Y,u,current,view){').replaceAll('   tide(t,X,Y,u,','   (window.__terrainExperiment?tide:originalTide)(t,X,Y,u,').replace('  tide(t,X,Y,u,left-1','  (window.__terrainExperiment?tide:originalTide)(t,X,Y,u,left-1');
assert(experiment.includes('originalTide(t,X,Y,base')&&experiment.includes('window.__terrainExperiment?tide:originalTide'));
// Emit into a disposable checkout only; regenerate its catalog before serving.
if(process.argv.includes('--emit')){process.stdout.write(experiment);process.exit(0)}
const q=(a,p)=>+a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*p)].toFixed(2);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));

 await p.addInitScript(()=>{localStorage.setItem('ws.sound','off');Math.random=()=>.61;window.__terrainExperiment=false});
 await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
 const setup=await p.evaluate(()=>{if(!islandLandscape.draw.toString().includes('window.__terrainExperiment'))throw Error('Serve the instrumented disposable checkout (see README)');choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.safe=10000;showMap();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();for(const p of landmarks)if(p.trainer!==undefined)flag('trainer'+p.trainer+'-');S.safe=10000;S.ride='';motionLow=false;const routes=landmarks.filter(p=>p.y>34&&p.id&&!p.mon&&!p.trainer).map(p=>({p,r:bestTrail(p)})).filter(v=>v.r&&v.r.length>=28).sort((a,b)=>a.r.length-b.r.length);window.__route=routes[0].r.slice();window.__save=JSON.stringify(S);return {route:__route.length,x:S.x,y:S.y}});
 console.log(JSON.stringify({setup}));await p.waitForTimeout(3500);
 // ABBA BAAB: each variant sees the same starting state and the same route.
 const order=[false,true,true,false,true,false,false,true];
 for(let trial=0;trial<order.length;trial++){
  const exp=order[trial];
  const r=await p.evaluate(async exp=>{
   haltRoute();closeUI();window.__terrainExperiment=exp;S=JSON.parse(__save);islandLandscape.release();showMap();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();S.safe=10000;motionLow=false;
   await new Promise(resolve=>setTimeout(resolve,600));
   const frames=[],render=[],landscape=[],compass=[],saves=[];let last;
   const orig=renderMap,land=islandLandscape.draw,comp=redrawCompass,stored=save;
   renderMap=function(t){const now=performance.now();try{return orig(t)}finally{render.push(performance.now()-now)}};
   islandLandscape.draw=function(...a){const now=performance.now();try{return land.apply(this,a)}finally{landscape.push(performance.now()-now)}};
   redrawCompass=function(...a){const now=performance.now();try{return comp(...a)}finally{compass.push(performance.now()-now)}};
   save=function(...a){const now=performance.now();try{return stored(...a)}finally{saves.push(performance.now()-now)}};
   const before=S.steps;path=__route.slice();onArrival=null;targetTile=path.reduce(([x,y],d)=>[x+dirs[d][0],y+dirs[d][1]],[S.x,S.y]);beginTapRoute();
   await new Promise(resolve=>{let start;function tick(t){start??=t;if(last!=null)frames.push(t-last);last=t;if(t-start<4200)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)});
   const count=S.steps-before,after=mode;haltRoute();renderMap=orig;islandLandscape.draw=land;redrawCompass=comp;save=stored;return {frames,render,landscape,compass,saves,count,after};
  },exp);
  assert.equal(r.after,'map');assert.equal(r.count,setup.route);assert.deepEqual(errors,[]);
  const metrics={};for(const k of ['frames','render','landscape','compass','saves'])metrics[k]={n:r[k].length,p50:q(r[k],.5),p95:q(r[k],.95)};
  console.log(JSON.stringify({trial,exp,count:r.count,...metrics}));
 }
 await ctx.close();}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

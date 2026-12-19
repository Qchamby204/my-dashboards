// Run against two disposable local servers, using the real Bellhaven map.
// The closed north-bank objective is deliberate; no live saves are used.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const ports=process.argv.slice(2).map(Number);
const pctl=(v,p)=>+v.slice().sort((a,b)=>a-b)[Math.floor((v.length-1)*p)].toFixed(3);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(let run=0;run<3;run++)for(const port of (run%2?ports.slice().reverse():ports)){
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('ws.sound','off'));
  await page.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
  const setup=await page.evaluate(()=>{
   choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();
   S.flags.firstWild=S.flags.taught=true;S.ride='';S.safe=200;showMap();
   while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();
   const targets=landmarks.filter(p=>p.id&&p.y<20&&!p.mon).sort((a,b)=>a.y-b.y);
   const closed=targets.find(p=>bestTrail(p)===null);
   const accessible=landmarks.filter(p=>p.id&&p.y>30&&!p.mon).find(p=>bestTrail(p)?.length>15);
   if(!closed||!accessible)throw Error('Expected ordinary accessible and closed destinations');
   window.trailTargets={closed,accessible};
   return {closed:closed.id,accessible:accessible.id,position:[S.x,S.y],size:[W,H]}
  });
  await page.waitForTimeout(2500);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const samples=await page.evaluate(()=>{
   const {closed,accessible}=trailTargets,blocked=[],reachable=[];
   for(let j=0;j<60;j++){const t=performance.now();if(bestTrail(closed)!==null)throw Error('Closed route opened');blocked.push(performance.now()-t)}
   for(let j=0;j<30;j++){trailCache=null;const t=performance.now();const r=bestTrail(accessible);if(!r?.length)throw Error('Reachable route lost');reachable.push(performance.now()-t)}
   return {blocked,reachable}
  });
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  const scene=await page.evaluate(async()=>{
   const original=walkingTarget,render=renderMap;walkingTarget=()=>trailTargets.closed;guiding=true;trailCache=null;
   const cost=[],frames=[];let last;
   renderMap=function(t){const before=performance.now();const r=render(t);cost.push(performance.now()-before);return r};
   try{await new Promise(resolve=>{const before=performance.now();function tick(t){if(last)frames.push(t-last);last=t;if(t-before<2400)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})}
   finally{renderMap=render;walkingTarget=original;guiding=false;trailCache=null}
   return {cost,frames};
  });
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({port,run,...setup,blockedP50:pctl(samples.blocked,.5),blockedP95:pctl(samples.blocked,.95),uncachedReachableP50:pctl(samples.reachable,.5),uncachedReachableP95:pctl(samples.reachable,.95),closedGuideRenderP50:pctl(scene.cost,.5),closedGuideRenderP95:pctl(scene.cost,.95),closedGuideFrameP95:pctl(scene.frames,.95)}));
  await ctx.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

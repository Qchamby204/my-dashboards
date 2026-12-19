// Mobile Chromium on the same reconciled game and a deterministic path.
// Full-speed animation, no changes to production gameplay or saved games.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const ports=process.argv.slice(2,4).map(Number),trials=+(process.argv[4]||3);
const percentile=(list,p)=>+list.slice().sort((a,b)=>a-b)[Math.floor((list.length-1)*p)].toFixed(2);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(let trial=0;trial<trials;trial++)for(const port of (trial%2?ports.slice().reverse():ports)){
   const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{localStorage.setItem('ws.sound','off');Math.random=()=>.61});
   await page.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
   const start=await page.evaluate(()=>{
    choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();
    S.flags.firstWild=S.flags.taught=true;S.safe=10000;showMap();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();
    for(const p of landmarks)if(p.trainer!==undefined)flag('trainer'+p.trainer+'-');
    S.safe=10000;S.ride='';motionLow=false;
    const routes=landmarks.filter(p=>p.y>34&&p.id&&!p.mon&&!p.trainer).map(p=>({p,r:bestTrail(p)})).filter(v=>v.r&&v.r.length>=28).sort((a,b)=>a.r.length-b.r.length);
    const chosen=routes[0];if(!chosen)throw Error('No sustained route');
    window.__route=chosen.r.slice();return {x:S.x,y:S.y,goal:chosen.p.id,routeLength:chosen.r.length,trees:trees.length,alpha:c.getContextAttributes?.().alpha}
   });
   await page.waitForTimeout(2700);
   const selection=await page.evaluate(()=>{
    // Count and time the exact real-tree selection on a stable camera.
    const old=view=>trees.filter(p=>view.visible(p.y)&&Math.abs(p.x-tx)<innerWidth/(view.scale(p.y)*2)+p.w+1).sort((a,b)=>a.y-b.y);
    let calls=0;const base=coastlineCamera.view(),view={...base,visible(y){calls++;return base.visible(y)}};
    const select=typeof visibleScenery==='function'?()=>visibleScenery(trees,view,unit,innerWidth,innerHeight):()=>old(view);
    const expected=old(view);select();calls=0;
    const then=performance.now();let result;
    for(let i=0;i<400;i++)result=select();
    const elapsed=performance.now()-then;
    if(result.length!==expected.length||result.some((p,i)=>p!==expected[i]))throw Error('Scenery selection changed');
    return {callsPerSelection:calls/400,msPerSelection:elapsed/400,visible:result.length}
   });
   const raw=await page.evaluate(async()=>{
    const original=renderMap;let stats=null;renderMap=function(t){let before=performance.now();const r=original(t);if(stats)stats.render.push(performance.now()-before);return r};
    const collect=ms=>new Promise(resolve=>{stats={frames:[],render:[]};let initial,last;function tick(t){initial??=t;if(last!=null)stats.frames.push(t-last);last=t;if(t-initial<ms)requestAnimationFrame(tick);else{const data=stats;stats=null;resolve(data)}}requestAnimationFrame(tick)});
    const idle=await collect(2400);
    const before=S.steps;path=__route.slice();onArrival=null;targetTile=path.reduce(([x,y],d)=>[x+dirs[d][0],y+dirs[d][1]],[S.x,S.y]);beginTapRoute();
    const walk=await collect(4200);const count=S.steps-before,modeAfter=mode;haltRoute();renderMap=original;
    return {idle,walk,count,modeAfter}
   });
   assert.equal(raw.modeAfter,'map');assert(raw.count>=12,'normal route made insufficient progress');assert.deepEqual(errors,[]);
   const metrics=r=>({samples:r.frames.length,frameP50:percentile(r.frames,.5),frameP95:percentile(r.frames,.95),renderP50:percentile(r.render,.5),renderP95:percentile(r.render,.95),framesOver33:r.frames.filter(x=>x>33.4).length/r.frames.length});
   console.log(JSON.stringify({port,trial,...start,selection,idle:metrics(raw.idle),walking:metrics(raw.walk),tilesWalked:raw.count,errors}));
   await context.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

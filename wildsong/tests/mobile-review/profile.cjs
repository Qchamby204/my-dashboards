const {chromium}=require('playwright');const fs=require('fs');
const port=+(process.argv[2]||8765), runs=+(process.argv[3]||1);
const percentile=(a,p)=>{const s=a.slice().sort((a,b)=>a-b);return +s[Math.floor((s.length-1)*p)].toFixed(2)};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(let trial=0;trial<runs;trial++){
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 const page=await ctx.newPage(), cdp=await ctx.newCDPSession(page);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().split('/').slice(-2).join('/'))});
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:10e6/8,uploadThroughput:5e6/8});
 await cdp.send('Performance.enable');
 await page.addInitScript(()=>{localStorage.setItem('ws.sound','off');window.longTasks=[];new PerformanceObserver(l=>window.longTasks.push(...l.getEntries().map(e=>e.duration))).observe({type:'longtask',buffered:true});performance.setResourceTimingBufferSize(5000)});
 const start=Date.now();await page.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});
 await page.waitForSelector('.beginStory',{timeout:90000});await page.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
 const title=Date.now()-start;
 await page.waitForTimeout(2500);
 const startup=await page.evaluate(()=>({dcl:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,titleResources:performance.getEntriesByType('resource').length,initialImageRequests:performance.getEntriesByType('resource').filter(r=>r.initiatorType==='img').length,longTasks:longTasks.length,blocking:longTasks.reduce((a,b)=>a+Math.max(0,b-50),0),transfer:performance.getEntriesByType('resource').reduce((a,b)=>a+b.transferSize,0),css:document.querySelectorAll('link[rel=stylesheet]').length,scripts:document.querySelectorAll('script[src]').length}));
 const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage');return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576*100)/100};
 startup.heapMB=await heap();
 // Measure frame rendering separately without synthetic CPU scheduling slowdown.
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await page.evaluate(()=>{choice=4;newAdventure();let n=0;while(reel&&n++<100)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.safe=100;showMap();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI()});
 await page.waitForTimeout(3500);
 const map=await page.evaluate(async()=>{const frames=[], render=[];let last;const orig=renderMap;renderMap=function(t){const s=performance.now();const v=orig(t);render.push(performance.now()-s);return v};await new Promise(resolve=>{const start=performance.now();function step(t){if(last)frames.push(t-last);last=t;if(t-start<2500)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)});renderMap=orig;return {frames,render,loc:[S.x,S.y],cache:harbourIllustrations.size,decodedIllustrationMiB:[...harbourIllustrations.values()].reduce((n,i)=>n+(i.naturalWidth||0)*(i.naturalHeight||0)*4,0)/1048576}});

 const touch=await page.evaluate(()=>{let a=[];for(let j=0;j<80;j++){const t=performance.now();const p=touchpoints.plan((j*13)%W,(j*17)%H);a.push(performance.now()-t)}return a});
 // real touch on traversable tile closest to player, excluding sprite/label hits.
 const point=await page.evaluate(()=>{const v=coastlineCamera.active;for(let r=1;r<=4;r++)for(let d of [3,1,0,2]){const x=S.x+dirs[d][0]*r,y=S.y+dirs[d][1]*r;if(!passable(x,y))continue;const pos=v?[v.X(x,y),v.Y(y)]:[innerWidth/2+(x-camX)*unit,innerHeight/2+(y-camY)*unit];
 const target=touchpoints.capture({clientX:pos[0],clientY:pos[1],pointerType:'touch'});
 if(pos[0]>45&&pos[0]<345&&pos[1]>180&&pos[1]<650&&!target.subject&&target.plan?.steps.length)return pos}return null});
 let tap=null, touchHandler=null;
 if(point){
  await page.evaluate(()=>{window.__touchTiming={};canvas.addEventListener('pointerup',e=>{__touchTiming.release=performance.now()},true);const orig=walk;walk=function(d){if(__touchTiming.release!=null&&__touchTiming.step==null)__touchTiming.step=performance.now();return orig(d)}});
  const before=await page.evaluate(()=>S.steps);await page.touchscreen.tap(...point);
  try{await page.waitForFunction(n=>S.steps>n,before,{timeout:4000,polling:'raf'});tap=await page.evaluate(()=>__touchTiming.step-__touchTiming.release)}catch{}
 }
 map.heapMB=await heap();
 await page.evaluate(()=>{closeUI();firstClash(4);document.getElementById('spar4').click()});
 await page.waitForTimeout(3000);
 const battle=await page.evaluate(async()=>{const frames=[];let last;await new Promise(resolve=>{const start=performance.now();function step(t){if(last)frames.push(t-last);last=t;if(t-start<2500)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)});return {frames,rigs:document.querySelectorAll('.motionRig').length,ready:document.querySelectorAll('.motionRigReady').length,scene:document.querySelector('#field,.firstScene')?.className}});
 battle.heapMB=await heap();
 const summary={port,trial,titleMs:title,startup,map:{...map,frames:undefined,render:undefined,frameP50:percentile(map.frames,.5),frameP95:percentile(map.frames,.95),renderP50:percentile(map.render,.5),renderP95:percentile(map.render,.95)},touch:{routePlanP50:percentile(touch,.5),routePlanP95:percentile(touch,.95),touchToFirstStepMs:tap},battle:{...battle,frames:undefined,frameP50:percentile(battle.frames,.5),frameP95:percentile(battle.frames,.95)},errors:errors.slice(0,20)};
 console.log(JSON.stringify(summary));fs.appendFileSync(port+'-final-results.jsonl',JSON.stringify(summary)+'\n');await ctx.close();
 }await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});

// Time real cold terrain section generation using the current island artwork.
// Each trial clears only disposable render caches, never saved games or art.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const ports=process.argv.slice(2,4).map(Number),median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{for(const port of ports){
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{Math.random=()=>.61;localStorage.setItem('ws.sound','off')});
  await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
  await p.evaluate(()=>{choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();S.flags.firstWild=S.flags.taught=true;S.safe=1000;motionLow=true;renderMap=()=>{}});
  await p.waitForTimeout(2500);
  const out=await p.evaluate(()=>{
   const samples=[];
   for(const [x,y] of [[32,42],[32,42],[26.3,47.7],[45.4,36.2],[32,42],[26.3,47.7],[45.4,36.2]]){
    tx=camX=x;ty=camY=y;islandLandscape.release();
    const v=coastlineCamera.view(),old=v.ground;let sections=0,ms=0;
    v.ground=function(get,span,px){return old.call(this,(x,y)=>{const t=performance.now(),r=get(x,y);ms+=performance.now()-t;sections++;return r},span,px)};
    const then=performance.now();islandLandscape.draw(0,v.X,v.Y,unit,ground,v);const total=performance.now()-then;
    samples.push({x,y,sections,ms,total});
   }
   return samples.slice(1);
  });
  assert.deepEqual(errors,[]);console.log(JSON.stringify({port,samples:out,sectionMs:median(out.map(s=>s.ms)),totalMs:median(out.map(s=>s.total)),errors}));await ctx.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

'use strict';
// Same-page comparison of cold section builds and actual waterfall art.
// Expose private builders only in a disposable eval closure; never publish
// the instrumentation in the production game.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const [port,baseline,candidate]=process.argv.slice(2);assert(port&&baseline&&candidate);
const read=(root,file)=>fs.readFileSync(root+'/wildsong/'+file,'utf8');
const rework=(file,start,end,replacement,exposed)=>{
 const prior=read(baseline,file),current=read(candidate,file);
 const fn=prior.slice(prior.indexOf(start),prior.indexOf(end)).replace(replacement[0],replacement[1]);
 assert(fn.startsWith(' function '));return current.replace(start,fn+start).replace(exposed[0],exposed[1]);
};
const terrain=rework('terrain-detail.js',' function section(x,y,names){',' function shoal(',['function section(','function originalSection('],['return {draw,prepare,release}','return {draw,prepare,release,section,originalSection,swatches}']);
const river=rework('landforms.js',' function river(t,X,Y,unit,view){',' return {prepare,ready,release',['function river(','function originalRiver('],['return {prepare,ready,release,shelf,ridges,onLip,garden,terrace,river}','return {prepare,ready,release,shelf,ridges,onLip,garden,terrace,river,originalRiver,getArt:()=>art}']);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('ws.sound','off');Math.random=()=>.61});
 await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
 await p.evaluate(({terrainSource,riverSource})=>{
  window.__testLand=eval(terrainSource+'\nislandLandscape');window.__testRiver=eval(riverSource+'\nlandforms');
  choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.crests=8;motionLow=true;renderMap=()=>{};
 },{terrainSource:terrain,riverSource:river});
 for(let i=0;i<8;i++){
  await p.evaluate(i=>{travel(i);while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();S.safe=1000;S.ride='';wideView=false;showMap();__testLand.prepare(i);__testRiver.prepare(i)},i);
  await p.waitForFunction(i=>landforms.ready(i)&&__testRiver.ready(i),i,{timeout:15000});
  const r=await p.evaluate(async i=>{
   await Promise.all(Object.values(__testLand.swatches).map(im=>im.decode().catch(()=>{})));await __testRiver.getArt().decode();
   camX=bridgeX;camY=25;const names=__testLand.prepare(i),v=coastlineCamera.view();
   __testLand.draw(0,v.X,v.Y,unit,ground,v);
   await Promise.all([...harbourIllustrations.values()].map(im=>im.decode().catch(()=>{})));
   __testLand.draw(0,v.X,v.Y,unit,ground,v);
   const digest=async(el,z)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',z.getImageData(0,0,el.width,el.height).data))).map(x=>x.toString(16).padStart(2,'0')).join('');
   const spots=[[Math.floor(bridgeX/10)*10,20],[Math.floor(south()/10)*10,40],[0,0],[-10,30]];
   const originals=[],candidates=[];let oldReads=0,newReads=0;
   for(const [x,y] of spots){
    for(const [variant,hashes] of [[false,originals],[true,candidates]]){
     let reads=0;const original=terrain;terrain=(...a)=>{reads++;return original(...a)};
     let el;try{el=(variant?__testLand.section:__testLand.originalSection)(x,y,names)}finally{terrain=original}
     if(variant)newReads+=reads;else oldReads+=reads;
     hashes.push(await digest(el,el.getContext('2d')));el.width=el.height=0
    }
   }
   const samples=[];
   // Alternate paired variants against the same decoded sheets and board.
   for(const variant of [false,true,true,false,true,false,false,true]){
    const start=performance.now();
    for(const [x,y] of spots){const el=(variant?__testLand.section:__testLand.originalSection)(x,y,names);el.width=el.height=0}
    samples.push({variant,ms:performance.now()-start})
   }
   const riverOld=[],riverNew=[];
   for(const still of [false,true])for(const t of [123,1180,8533]){
    motionLow=still;
    for(const [variant,hashes] of [[false,riverOld],[true,riverNew]]){
     c.save();c.fillStyle='#274565';c.fillRect(0,0,innerWidth,innerHeight);
     (variant?__testRiver.river:__testRiver.originalRiver)(t,v.X,v.Y,unit,v);c.restore();
     hashes.push(await digest(canvas,c))
    }
   }
   const riverSamples=[];motionLow=false;
   for(const variant of [false,true,true,false,true,false,false,true]){
    const start=performance.now();for(let j=0;j<80;j++){(variant?__testRiver.river:__testRiver.originalRiver)(j*33,v.X,v.Y,unit,v)}
    riverSamples.push({variant,ms:performance.now()-start});
    c.clearRect(0,0,innerWidth,innerHeight)
   }
   motionLow=true;return {i,originals,candidates,riverOld,riverNew,oldReads,newReads,samples,riverSamples}
  },i);
  assert.deepEqual(r.candidates,r.originals,'Section pixels island '+i);
  assert.deepEqual(r.riverNew,r.riverOld,'Waterfall pixels island '+i);
  assert(new Set(r.riverOld.slice(0,3)).size>1,'Waterfall must be animated');
  assert(r.newReads<r.oldReads,'Terrain reads did not improve');
  assert.deepEqual(errors,[]);
  delete r.originals;delete r.candidates;delete r.riverOld;delete r.riverNew;console.log(JSON.stringify(r))
 }
 await ctx.close()
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

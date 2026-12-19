// Compare full-resolution terrain under identical camera coordinates on all
// eight islands and both lenses. This captures the actual game canvas, not
// screenshots of the UI. No source files, saves or artwork are changed.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ports=process.argv.slice(2,4).map(Number),out=process.argv[4]||'terrain-visual';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const port of ports){
   const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{localStorage.setItem('ws.sound','off');Math.random=()=>.61});
   await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
   await p.evaluate(()=>{
    choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.crests=8;motionLow=true;
    // Prevent ambient RAF rendering between controlled snapshots. Keep
    // production renderMap intact and explicitly call it below.
    window.__render=renderMap;renderMap=()=>{};
   });
   for(let i=0;i<8;i++){
    await p.evaluate(i=>{travel(i);while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();S.safe=1000;S.ride='';motionLow=true;wideView=false;showMap();__render(0)},i);
    await p.waitForTimeout(750);
    for(const wide of [false,true]){
     await p.evaluate(wide=>{wideView=wide;sizeMap();renderMap=()=>{};__render(0);__render(0);__render(0)},wide);
     await p.waitForTimeout(350);
     const data=await p.evaluate(async()=>{
      // At a fractional centre we exercise actual tile projection and
      // immutable snapshot promotion. First wait for asynchronous art.
      tx=S.x+.213;ty=S.y-.367;camX=tx;camY=ty;__render(0);__render(0);
      await new Promise(resolve=>setTimeout(resolve,200));
      __render(0);
      const bytes=c.getImageData(0,0,canvas.width,canvas.height).data;let transparent=0;for(let j=3;j<bytes.length;j+=4)if(bytes[j]!==255)transparent++;
      const png=canvas.toDataURL('image/png').split(',')[1];
      return {png,transparent,dimensions:[canvas.width,canvas.height],pos:[S.x,S.y],lens:wideView};
     });
     const name=port+'-'+i+'-'+Number(wide)+'.png';fs.writeFileSync(path.join(out,name),Buffer.from(data.png,'base64'));delete data.png;
     console.log(JSON.stringify({port,island:i,...data,name}));
    }
   }
   assert.deepEqual(errors,[]);await ctx.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})

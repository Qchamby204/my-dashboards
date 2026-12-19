const {chromium}=require('playwright'); const fs=require('fs');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});let rows=[];
for(const port of process.argv.length>=4?process.argv.slice(2,4).map(Number):[8765,8766]){
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});const p=await ctx.newPage();
 await p.addInitScript(()=>localStorage.setItem('ws.sound','off'));await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
 await p.evaluate(()=>{choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.safe=100;showMap();closeUI();
 window.samples=[];let sample;canvas.addEventListener('pointerdown',()=>{sample={down:performance.now()};samples.push(sample)},true);
 canvas.addEventListener('pointerdown',()=>{if(sample)sample.downMs=performance.now()-sample.down});
 canvas.addEventListener('pointerup',()=>{if(sample)sample.up=performance.now()},true);
 canvas.addEventListener('pointerup',()=>{if(sample)sample.upMs=performance.now()-sample.up});
 const orig=walk;walk=function(d){if(sample?.up!=null&&sample.stepMs==null)sample.stepMs=performance.now()-sample.up;return orig(d)}
 });await p.waitForTimeout(1500);
 for(let t=0;t<12;t++){
  await p.waitForFunction(()=>!clock&&!path.length&&!reel&&!over.innerHTML,null,{timeout:4000}).catch(()=>{});
  const point=await p.evaluate((t)=>{if(reel||over.innerHTML||mode!=='map')return null;
   const v=coastlineCamera.active;for(let i=0;i<4;i++){const d=(i+t)%4,x=S.x+dirs[d][0],y=S.y+dirs[d][1];if(!passable(x,y))continue;
    for(const oy of [0,.18,-.18]){const pos=v?[v.X(x,y+oy),v.Y(y+oy)]:[innerWidth/2+(x-camX)*unit,innerHeight/2+(y+oy-camY)*unit];const target=touchpoints.capture({clientX:pos[0],clientY:pos[1],pointerType:'touch'});
    if(!target.subject&&target.plan?.steps.length===1&&pos[0]>45&&pos[0]<345&&pos[1]>180&&pos[1]<650)return pos}
   }return null},t);
  if(!point)break;
  await p.touchscreen.tap(...point);
  await p.waitForFunction(()=>samples.at(-1)?.stepMs!=null,null,{timeout:4000}).catch(()=>{});
  await p.waitForTimeout(110+(t*19)%97)
 }
 rows.push({port,samples:await p.evaluate(()=>samples)});await ctx.close();
}
for(const row of rows){if(row.samples.length<8||row.samples.some(s=>s.stepMs==null))throw Error('Insufficient successful tap samples: '+row.port)}
console.log(JSON.stringify(rows));fs.writeFileSync('touch-lab-results.json',JSON.stringify(rows,null,2));await browser.close()})().catch(e=>{console.error(e);process.exit(1)})

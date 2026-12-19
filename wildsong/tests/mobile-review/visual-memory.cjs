const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
const rows=[];
for(const port of process.argv.length>=4?process.argv.slice(2,4).map(Number):[8765,8766]){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});const p=await ctx.newPage();
 const cdp=await ctx.newCDPSession(p);p.on('pageerror',e=>console.log('PAGEERROR',e.message));await p.addInitScript(()=>localStorage.setItem('ws.sound','off'));await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
 const row=await p.evaluate(async()=>{
  // Same full-resolution source WebP, dimensions, nontrivial parent
  // transform, position, time and poses on both releases.
  const digests=[],pixels=[];
  for(const id of [4,10,282]){
   const im=await new Promise((ok,no)=>{const im=new Image;im.onload=()=>ok(im);im.onerror=no;im.src='presence/'+id+'.webp'});
   const n=im.naturalWidth/2;
   const cv=document.createElement('canvas');cv.width=cv.height=320;const z=cv.getContext('2d');
   for(const pose of ['idle','coil','strike']){
    z.setTransform(1,0,0,1,0,0);z.clearRect(0,0,320,320);z.setTransform(-.85,.07,.13,.9,290,10);
    const old=z.getTransform();creatureMotion.draw(z,im,n,0,n,n,20,20,220,220,id,1234,pose);
    if(JSON.stringify(old.toJSON())!==JSON.stringify(z.getTransform().toJSON()))throw Error('Caller transform changed');
    const bytes=z.getImageData(0,0,320,320).data;
    pixels.push(Array.from(bytes));digests.push([...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join(''));
   }
  }
  // Same 8-region visual workload, no real save or campaign advancement.
  // Test exact cache retention separately from process/GPU memory.
  for(let i=0;i<8;i++){
   if(typeof retainIslandIllustrations==='function')retainIslandIllustrations(i);
   wildfrontVisual.warm(i);
   for(let id=16+i*8;id<16+(i+1)*8;id++)wildfrontVisual.person(id);
   await Promise.all([...harbourIllustrations.values()].map(im=>im.decode().catch(()=>{})));
  }
  const bytes=[...harbourIllustrations.values()].reduce((n,im)=>n+im.naturalWidth*im.naturalHeight*4,0);
  return {digests,pixels,cacheCount:harbourIllustrations.size,rgbaEstimateMiB:bytes/1048576};
 });
 await cdp.send('HeapProfiler.collectGarbage');row.jsHeapMiB=(await cdp.send('Runtime.getHeapUsage')).usedSize/1048576;
 rows.push(row);await ctx.close();
}
const compare=rows[0].pixels.map((a,i)=>{
 const b=rows[1].pixels[i];let changed=0,large=0,sum=0,max=0;
 for(let j=0;j<a.length;j+=4){let diff=0;for(let k=0;k<4;k++)diff=Math.max(diff,Math.abs(a[j+k]-b[j+k]));changed+=diff>0;large+=diff>8;sum+=diff;max=Math.max(max,diff)}
 return {changed,large,max,mean:sum/(a.length/4),pixels:a.length/4}
});rows.forEach(r=>delete r.pixels);
for(const row of compare){assert(row.changed/row.pixels<.001,'More than 0.1% pixels changed');assert(row.max<=16,'Unexpected maximum channel difference')}
 assert(rows[1].cacheCount<rows[0].cacheCount,'Previous-region visual references were not released');
 console.log(JSON.stringify({rows,compare},null,2));fs.writeFileSync('visual-memory-results.json',JSON.stringify({rows,compare},null,2));await b.close();
})().catch(e=>{console.error(e);process.exit(1)})

// An actual service-worker update at the same origin, with both save slots
// and recovery records already present. Use a disposable server symlink.
// Usage: node in-place-update.cjs PORT BASELINE CANDIDATE SERVED_SYMLINK
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const [port,baseline,candidate,link]=process.argv.slice(2);
assert(port&&baseline&&candidate&&link);
const version=dir=>/\/\/ Wildfront ([a-f0-9]+)/.exec(fs.readFileSync(path.join(dir,'wildfront/sw.js'),'utf8'))[1];
const old=version(baseline),next=version(candidate);assert.notEqual(old,next);
function swap(dir){
 const temp=link+'.next';fs.symlinkSync(path.resolve(dir),temp,'dir');fs.renameSync(temp,link)
}
(async()=>{
 swap(baseline);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:'+port+'/wildfront/';
 await p.addInitScript(()=>localStorage.setItem('ws.sound','off'));
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
 // Wait for a controlling worker, not simply for the title screen; the
 // first install may still be activating on a cold mobile context.
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000});
 const fixture=await p.evaluate(()=>{choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.safe=100;save();
 const raw=localStorage.getItem(saveKey(0)),second=JSON.parse(raw);second.hero='Second fixture';second.coins+=321;
 localStorage.setItem(saveKey(1),JSON.stringify(second));localStorage.setItem(undoKey(0),raw);titleScreen();
 return Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('wildsong.sea.v1')).map(k=>[k,localStorage.getItem(k)]))});
 assert(Object.keys(fixture).length>=4);
 const ask=type=>p.evaluate(type=>new Promise((ok,fail)=>{const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();fail(Error('No worker reply: '+type))},180000);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();ok(e.data)};navigator.serviceWorker.controller.postMessage({type},[ch.port2])}),type);
 assert.equal(await ask('wildfront-install'),'ready');
 const artwork=async v=>p.evaluate(async v=>{const name=(await caches.keys()).find(k=>k.startsWith('wildfront:')&&k.endsWith(v));assertName(name);return (await (await caches.open(name)).keys()).filter(r=>r.url.endsWith('.zip')).length;function assertName(n){if(!n)throw Error('Cache unavailable: '+v)}},v);
 const before=await artwork(old);
 await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
 assert.equal(await ask('wildfront-check'),'ready');
 await ctx.setOffline(false);
 swap(candidate);
 // The game's supported upgrade path, with a waiting worker, not forced
 // controller injection or clearing all website data.
 await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(reg=>reg.update()));
 await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!r.waiting},null,{timeout:30000});
 await p.goto(url+'play.html',{waitUntil:'domcontentloaded'});
 await p.waitForURL(url,{timeout:90000});await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
 // On a slow device the launcher can time out before hundreds of packs
 // finish migrating. Wait for the activation/copy (and old cache cleanup),
 // then reopen once if the launcher returned the old cached shell.
 await p.waitForFunction(async({old,next})=>{
  const keys=await caches.keys(),reg=await navigator.serviceWorker.getRegistration();
  return !keys.some(k=>k.startsWith('wildfront:')&&k.endsWith(old))&&
   keys.some(k=>k.startsWith('wildfront:')&&k.endsWith(next))&&reg.active?.state==='activated'
 },{old,next},{timeout:90000});
 const reopened=await p.locator('link[rel="stylesheet"]').count()!==1;
 if(reopened){await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000})}
 assert.equal(await p.locator('link[rel="stylesheet"]').count(),1);
 const reused=await artwork(next);assert.equal(reused,before,'All artwork packages reused by update');
 assert(await p.evaluate(f=>Object.entries(f).every(([k,v])=>localStorage.getItem(k)===v),fixture),'Save bytes changed during upgrade');
 assert.equal(await ask('wildfront-install'),'ready');
 await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
 assert.equal(await ask('wildfront-check'),'ready');
 assert(await p.evaluate(f=>Object.entries(f).every(([k,v])=>localStorage.getItem(k)===v),fixture),'Save bytes changed on offline restart');
 const legend=await p.evaluate(async()=>{const r=await fetch('presence/282.webp');if(!r.ok)throw Error('Legend missing');return (await r.arrayBuffer()).byteLength});
 assert(legend>1000);
 await p.evaluate(()=>{resume();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI()});
 const map=await p.evaluate(()=>({mode,area:S.area,partner:S.team[0].id,steps:S.steps}));assert.equal(map.mode,'map');assert.equal(map.partner,4);assert.deepEqual(errors,[]);
 let skyline;
 if(process.argv.includes('--skyline')){
  skyline=await p.evaluate(async()=>{
   // Stop field-frame preparation while testing the isolated cache's visit order.
   const oldMode=mode;mode='title';
   try{
    const hash=async im=>{
     await im.decode();
     const canvas=document.createElement('canvas');canvas.width=im.naturalWidth;canvas.height=im.naturalHeight;
     if(canvas.width!==1774||canvas.height!==439)throw Error('Skyline resolution changed');
     const c=canvas.getContext('2d');c.drawImage(im,0,0);
     const data=await crypto.subtle.digest('SHA-256',c.getImageData(0,0,canvas.width,canvas.height).data);
     return Array.from(new Uint8Array(data),x=>x.toString(16).padStart(2,'0')).join('');
    };
    const first=coastlineCamera.prepare(0),original=await hash(first);
    for(let i=1;i<8;i++)await hash(coastlineCamera.prepare(i));
    const revisited=coastlineCamera.prepare(0);
    return {islands:8,width:revisited.naturalWidth||1774,height:revisited.naturalHeight||439,evicted:revisited!==first,original,revisited:await hash(revisited)};
   }finally{mode=oldMode}
  });
  assert(skyline.evicted);assert.equal(skyline.original,skyline.revisited,'Offline skyline pixels changed on revisit');
  assert.deepEqual(errors,[]);
 }
 const result={old,next,before,reused,reopened,records:Object.keys(fixture).length,legend,map,skyline,errors};
 console.log(JSON.stringify(result));fs.writeFileSync('in-place-update-results.json',JSON.stringify(result,null,2));
 }finally{await browser.close();swap(baseline)}
})().catch(e=>{console.error(e);process.exit(1)})

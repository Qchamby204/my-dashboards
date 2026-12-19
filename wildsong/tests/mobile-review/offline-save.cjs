const {chromium}=require('playwright');const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const [baseline,candidate]=process.argv.length>=4?process.argv.slice(2,4).map(Number):[8765,8766];
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>localStorage.setItem('ws.sound','off'));
await p.goto('http://127.0.0.1:'+baseline+'/wildfront/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
const fixture=await p.evaluate(()=>{choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.safe=100;save();const raw=localStorage.getItem(saveKey(0));const second=JSON.parse(raw);second.hero='Second fixture';second.coins+=321;localStorage.setItem(saveKey(1),JSON.stringify(second));localStorage.setItem(undoKey(0),raw);titleScreen();return Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('wildsong.sea.v1')).map(k=>[k,localStorage.getItem(k)]))});
console.log('Baseline save fixture created:',Object.keys(fixture).length,'records');
await p.goto('http://127.0.0.1:'+candidate+'/wildfront/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
await p.evaluate(fixture=>{for(const [k,v] of Object.entries(fixture))localStorage.setItem(k,v);titleScreen()},fixture);
const check=await p.evaluate(fixture=>Object.entries(fixture).every(([k,v])=>localStorage.getItem(k)===v),fixture);assert(check);
const result=await p.evaluate(()=>new Promise(resolve=>{const channel=new MessageChannel();channel.port1.onmessage=e=>resolve(e.data);navigator.serviceWorker.controller.postMessage({type:'wildfront-install'},[channel.port2])}));assert.equal(result,'ready');console.log('Full offline install:',result);
await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
const offline=await p.evaluate(async(fixture)=>{
 const channel=new MessageChannel(),status=await new Promise(resolve=>{channel.port1.onmessage=e=>resolve(e.data);navigator.serviceWorker.controller.postMessage({type:'wildfront-check'},[channel.port2])});
 const match=Object.entries(fixture).every(([k,v])=>localStorage.getItem(k)===v);
 const image=await fetch('presence/282.webp');return {status,match,saved:S?.team[0]?.id,legendBytes:(await image.arrayBuffer()).byteLength,cacheEntries:await Promise.all((await caches.keys()).filter(k=>k.startsWith('wildfront:')).map(async k=>(await (await caches.open(k)).keys()).length))};
},fixture);
assert.equal(offline.status,'ready');assert(offline.match);assert.equal(offline.saved,4);assert(offline.legendBytes>1000);
await p.evaluate(()=>{resume();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI()});
await p.waitForTimeout(1000);
const map=await p.evaluate(()=>({mode,area:S.area,partner:S.team[0].id,steps:S.steps,width:canvas.width}));assert.equal(map.mode,'map');assert.equal(map.partner,4);assert.deepEqual(errors,[]);
const summary={install:result,offline,map,errors};fs.writeFileSync('offline-browser-results.json',JSON.stringify(summary,null,2));console.log(summary);await b.close();
})().catch(e=>{console.error(e);process.exit(1)})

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
 // Optional real artwork working-set comparison. The test holds the
 // returned rows only for identity and byte-estimate calculations; it
 // measures application cache retention, not process or GPU memory.
 const attackCache=()=>p.evaluate(async()=>{
  const priorMode=mode,priorQuick=quick,priorLow=motionLow;mode='title';quick=false;motionLow=false;
  try{
   const load=async id=>{const row=wildRush.warm(id);if(!row)throw Error('Missing pose set '+id);await Promise.all(row.filter(Boolean).map(im=>im.decode()));return row};
   const size=row=>row.filter(Boolean).reduce((n,im)=>n+im.naturalWidth*im.naturalHeight*4,0);
   const digest=async row=>{
    const hashes=[];
    for(const im of row.filter(Boolean)){
     const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
     const z=cv.getContext('2d');z.drawImage(im,0,0);
     const hash=await crypto.subtle.digest('SHA-256',z.getImageData(0,0,cv.width,cv.height).data);
     hashes.push([cv.width,cv.height,Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')]);cv.width=cv.height=0;
    }
    return hashes;
   };
   const rows=[];for(let id=100;id<112;id++)rows.push(await load(id));
   let retained=0,rgba=0;
   // Probe most recent first; diagnostic misses cannot change a later hit.
   for(let i=11;i>=0;i--){const row=wildRush.warm(100+i);if(row===rows[i]){retained++;rgba+=size(row)}}
   const original=await digest(rows[0]),revisit=await load(100),revisited=await digest(revisit);
   const partner=await load(10);
   for(let id=20;id<35;id++){wildRush.warm(10);await load(id)}
   return {retained,rgbaMiB:rgba/1048576,hotPartner:wildRush.warm(10)===partner,original,revisited};
  }finally{mode=priorMode;quick=priorQuick;motionLow=priorLow}
 });
 let oldAttack,newAttack,attackTurn;
 const before=await artwork(old);
 await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.getElementById('launch'));
 assert.equal(await ask('wildfront-check'),'ready');
 if(process.argv.includes('--attack-cache'))oldAttack=await attackCache();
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
 if(process.argv.includes('--attack-cache')){
  newAttack=await attackCache();
  assert.equal(oldAttack.retained,12);assert.equal(newAttack.retained,8);
  assert(newAttack.rgbaMiB<oldAttack.rgbaMiB);assert(!oldAttack.hotPartner);assert(newAttack.hotPartner);
  assert.deepEqual(newAttack.original,oldAttack.original);
  assert.deepEqual(newAttack.original,newAttack.revisited,'Evicted pose pixels changed offline');
  // A real attack with a recently evicted full-size nonstarter set, on the
  // same offline resumed game, must launch its painted canvas and finish.
  const initial=await p.evaluate(async()=>{
   closeUI();motionLow=false;quick=false;S.team=[joinCrew(make(100,20),'Bellhaven')];S.team[0].skills=['tap','soft','b5','s100'];
   const d=roadPatrol.data(20);chapterState().challenger=20;startBattle('road',d.ids,20,d.title,false,null,{routeId:20});closeUI();B.intent='tap';B.them.stun=true;opponent().trained=2;opponent().hp=maxhp(opponent());updateBattle();
   await Promise.all(wildRush.warm(100).filter(Boolean).map(im=>im.decode()));
   window.__paintedAttack=false;
   const observer=new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(n.classList?.contains('castEffect')&&$('friend').strikeLayer===n)window.__paintedAttack=true});
   observer.observe($('vfx'),{childList:true});
   return {turn:B.turn,used:ally().used.s100||0};
  });
  await p.locator('.moveBtn[data-move="s100"]').tap();
  await p.waitForFunction(n=>mode==='battle'&&B.turn>n&&!busy,initial.turn,{timeout:20000});
  attackTurn=await p.evaluate(()=>({turn:B.turn,used:ally().used.s100,painted:__paintedAttack}));
  assert.equal(attackTurn.turn,initial.turn+1);assert.equal(attackTurn.used,initial.used+1);assert(attackTurn.painted,'Full painted attack did not launch offline');assert.deepEqual(errors,[]);
 }
 const result={old,next,before,reused,reopened,records:Object.keys(fixture).length,legend,map,skyline,oldAttack,newAttack,attackTurn,errors};
 console.log(JSON.stringify(result));fs.writeFileSync('in-place-update-results.json',JSON.stringify(result,null,2));
 }finally{await browser.close();swap(baseline)}
})().catch(e=>{console.error(e);process.exit(1)})

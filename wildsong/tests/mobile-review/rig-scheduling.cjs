'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const [base,candidate]=process.argv.slice(2).map(Number);assert(base&&candidate);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 let reference;
 try{for(const port of [base,candidate]){
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   localStorage.setItem('ws.sound','off');const raf=window.requestAnimationFrame;window.rigCallbacks=0;
   window.requestAnimationFrame=function(fn){const rig=fn.name==='tick'&&fn.toString().includes('motionRigReady');return raf.call(this,t=>{if(rig)rigCallbacks++;fn(t)})}
  });
  await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});
  await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
  const pixels=await p.evaluate(async()=>{
   const load=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error(src));im.src=src});
   const digest=async cv=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',cv.getContext('2d').getImageData(0,0,320,320).data))].map(x=>x.toString(16).padStart(2,'0')).join('');
   const hashes=[];
   for(const id of [6,10,20,282]){
    const im=await load('presence/'+id+'.webp'),n=im.naturalWidth/2;
    for(const pose of ['idle','coil','strike']){
     const cv=document.createElement('canvas');cv.width=cv.height=320;const z=cv.getContext('2d');z.setTransform(-.85,.07,.13,.9,290,10);
     creatureMotion.draw(z,im,n,0,n,n,20,20,220,220,id,1234,pose);hashes.push(await digest(cv));
    }
   }
   for(const id of [4,22,54,83]){
    const im=await load('people-map/'+id+'.webp');
    for(const pace of [0,.8]){
     const cv=document.createElement('canvas');cv.width=cv.height=320;const z=cv.getContext('2d');z.setTransform(-.85,.07,.13,.9,290,10);
     creatureMotion.person(z,im,120,240,128,214,1234,id,pace,1.3);hashes.push(await digest(cv));
    }
   }
   return hashes
  });
  if(!reference)reference=pixels;else assert.deepEqual(pixels,reference,'Fixed-time creature/NPC pixels changed');
  await p.evaluate(async()=>{
   const root=document.createElement('section');root.id='rigFixture';root.style.cssText='position:fixed;inset:100px 0 auto;display:grid;grid-template-columns:1fr 1fr;z-index:99999;background:#122238';
   document.body.append(root);window.fixtureRigs=[];
   for(const [id,crowned] of [[6,false],[282,false],[6,true],[282,true]]){
    const box=document.createElement('div');box.style.cssText='position:relative;width:180px;height:180px;overflow:hidden;display:'+(crowned?'none':'block');root.append(box);
    const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=no;a.src='presence/'+id+(crowned?'-crown':'')+'.webp'});
    im.className='restFrames';box.append(im);creatureMotion.mount(im,id,crowned);
    fixtureRigs.push({box,im,crowned,cv:box.querySelector('.motionRig')});
   }
  });
  await p.waitForFunction(()=>fixtureRigs.slice(0,2).every(r=>r.box.classList.contains('motionRigReady')),null,{timeout:15000});
  await p.waitForTimeout(300);
  const sizes=await p.evaluate(()=>fixtureRigs.map(r=>({width:r.cv.width,height:r.cv.height,ready:r.box.classList.contains('motionRigReady')})));
  assert(sizes.slice(0,2).every(s=>s.width===320&&s.height===320&&s.ready));
  assert(sizes.slice(2).every(s=>s.width===(port===candidate?0:320)&&!s.ready));
  const backingBytes=sizes.reduce((n,s)=>n+s.width*s.height*4,0);
  await p.evaluate(()=>document.getElementById('rigFixture').style.display='none');
  await p.waitForTimeout(250);
  const hidden=[];
  for(let i=0;i<3;i++){const before=await p.evaluate(()=>rigCallbacks);await p.waitForTimeout(1000);hidden.push(await p.evaluate(n=>rigCallbacks-n,before))}
  if(port===candidate)assert(hidden.every(n=>n===0),'Hidden rig loop still scheduled');else assert(hidden.some(n=>n>0));
  await p.evaluate(()=>{document.getElementById('rigFixture').style.display='grid';for(const r of fixtureRigs)r.box.style.display=r.crowned?'block':'none'});
  await p.waitForFunction(()=>fixtureRigs.slice(2).every(r=>r.box.classList.contains('motionRigReady')&&r.cv.width===320),null,{timeout:15000});
  await p.evaluate(()=>document.getElementById('rigFixture').style.display='none');await p.waitForTimeout(250);
  await p.evaluate(()=>document.getElementById('rigFixture').remove());
  await p.waitForFunction(()=>fixtureRigs.every(r=>r.cv.width===0&&r.cv.height===0),null,{timeout:5000});
  await p.waitForTimeout(100);const before=await p.evaluate(()=>rigCallbacks);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>rigCallbacks),before);
  assert.deepEqual(errors,[]);console.log(JSON.stringify({port,pixelFixtures:pixels.length,backingBytes,sizes,hidden,revealed:true,cleanup:true,errors}));await ctx.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});

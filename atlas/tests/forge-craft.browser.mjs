// Isolated records; responsive browser review is separate from physical iPhone sign-off.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=process.env.ATLAS_SCREENSHOTS||'/tmp/forge-craft';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.ttf':'font/ttf','.json':'application/json','.png':'image/png'};
const server=createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true}),reports=[];
const ready=async p=>{await p.waitForFunction(()=>!!window.ForgeGoals&&!!window.CoreAppFinish);await p.evaluate(()=>document.fonts.ready);};
try{
 for(const [theme,width,size] of [['light',393,16],['dark',393,16],['light',320,16],['dark',852,16],['light',393,32],['dark',320,32]]){
  const ctx=await browser.newContext({viewport:{width,height:width===852?393:852},colorScheme:theme,reducedMotion:'reduce',timezoneId:'America/Winnipeg',contrast:size===32?'more':'no-preference'}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
  await ctx.route('https://qchamby204.github.io/my-dashboards/**',async route=>{try{const file=new URL(route.request().url()).pathname.replace('/my-dashboards/','');await route.fulfill({body:readFileSync(path.join(root,file)),contentType:types[path.extname(file)]||'text/plain'});}catch{await route.abort();}});
  await p.goto(origin+'/workout-forge.html');await ready(p);
  if(size===32)await p.addStyleTag({content:'html.atlas-neumo,html.atlas-neumo body{font-size:32px!important}'});
  const check=async(view,selector)=>{
   const hero=p.locator(selector);assert(await hero.isVisible());const g=await hero.evaluate(n=>{const b=n.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(n.querySelector('h1,h2'));return {top:b.top,background:getComputedStyle(n).backgroundColor,titleFits:[...r.getClientRects()].every(x=>x.left>=b.left-1&&x.right<=b.right+1),overflow:document.documentElement.scrollWidth>innerWidth+1};});
   assert(g.top<(size===32?650:400),'opening stays near the start');assert(!g.overflow,view+' fits the viewport');assert(g.titleFits);// Daylight (December 30): Home's opening card sits straight on the sky; goal plan openings stay on the ground. Neither carries equipment art.
   const daylight=await p.evaluate(()=>document.documentElement.dataset.forgeLook==='daylight');
   if(daylight){if(view==='home'){assert.equal(g.background,'rgba(0, 0, 0, 0)','the opening card sits on the sky');assert.equal(await p.locator('.fd-sky').count(),1,'one sky behind the opening');}}
   else{assert.equal(g.background,'rgb(12, 30, 38)');assert.equal(await hero.locator('.fg-feature-art').count(),1);const art=await hero.locator('.fg-feature-art').boundingBox();assert(art.width>=Math.min(220,width-90)&&art.height>=112,'the title illustration is the opening image');}
   for(const button of await hero.locator('button').all()){const box=await button.boundingBox();assert(box.height>=44&&box.width>=44,'opening actions retain targets');}
   await p.screenshot({path:path.join(out,`${view}-${theme}-${width}-${size}.png`)});reports.push({view,theme,width,size,...g});
  };
  const initial=await p.evaluate(()=>localStorage.getItem('forge:goals:v1'));await check('home','.fg-starting-point');assert.equal(await p.locator('.fg-card:visible').count(),0);await p.locator('.fg-optional-plans>summary').click();assert.equal(await p.locator('.fg-card:visible').count(),4);assert.equal(await p.locator('.fg-activity-days li').count(),7);assert.equal(await p.evaluate(()=>localStorage.getItem('forge:goals:v1')),initial,'viewing an opening does not create goal records');
  for(const goal of ['bench','deadlift','dunk','run']){
   await p.evaluate(id=>{location.hash='goal-'+id;},goal);await p.waitForFunction(id=>document.querySelector('.fg-detail')?.getAttribute('aria-label')===ForgeGoalPlans[id].title+' plan',goal);await p.evaluate(()=>scrollTo(0,0));
   await check(goal,'.fg-current-session');assert.equal(await p.locator('.fg-current-session .fg-feature-art').getAttribute('data-illustration'),goal);assert.equal(await p.locator('.fg-detail h1').textContent(),await p.evaluate(id=>ForgeGoalPlans[id].title,goal));
   const done=await p.evaluate(id=>JSON.stringify(ForgeGoals.snapshot().plans[id].done),goal);await p.locator('.fg-current-session [data-goal-action="next-set"]').click();const editor=p.locator('.fg-editor');assert(await editor.isVisible());
   assert(await editor.evaluate(n=>{const b=n.getBoundingClientRect();return [...n.querySelectorAll('input,select,button')].filter(el=>el.checkVisibility()).every(el=>{const r=el.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1;});}),'set editor controls fit');
   await p.screenshot({path:path.join(out,`editor-${goal}-${theme}-${width}-${size}.png`)});await editor.locator('[data-goal-action="close-editor"]').click();assert.equal(await p.evaluate(id=>JSON.stringify(ForgeGoals.snapshot().plans[id].done),goal),done,'opening and closing set editors preserves logged sets');
  }
  await p.locator('[data-goal-action="home"]').click();
  for(const key of ['PUSH','LEGS','PULL','ENGINE']){
   // Home cards open each workout's own page, so each workout starts from Home.
   if(await p.evaluate(()=>location.hash.startsWith('#workout-')))await p.evaluate(()=>{location.hash='';});
   await p.locator('.forge-day-card[data-key="'+key+'"]').click();await p.waitForFunction(k=>location.hash==='#workout-'+k.toLowerCase(),key);await p.locator('[data-act="live"][data-key="'+key+'"]').click();const live=p.locator('.forge-focus');await live.waitFor({state:'visible'});
   // The next exercise follows the prescription and precedes the working controls.
   const record=live.locator('.ff-stage');assert(await record.isVisible());assert(await p.locator('#atlas-page-navigation').isHidden(),'page navigation clears the active workout');assert.equal(await live.locator('.ff-track .is-now').count(),1);
   // HUD: a solid dark stage. Daylight: the sky's dark ground colour, opaque, under its own sky layer (or an older dark gradient).
   assert(await live.evaluate(n=>{const c=getComputedStyle(n);if(c.backgroundColor==='rgb(5, 7, 13)')return true;const solid=c.backgroundColor.match(/rgba?\(([^)]+)\)/)?.[1].split(',').map(Number);if(solid&&(solid[3]??1)===1&&(0.2126*solid[0]+0.7152*solid[1]+0.0722*solid[2])<80)return true;const stops=[...c.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].map(m=>m[1].split(',').map(Number));return c.backgroundImage.startsWith('linear-gradient')&&stops.length>=2&&stops.every(([r,g,b,a=1])=>a===1&&(0.2126*r+0.7152*g+0.0722*b)<80);}),'the workout stage is opaque and dark');
   assert(await record.evaluate(n=>{const b=n.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&n.scrollWidth<=n.clientWidth+1;}),'regular exercise record fits');
   const exerciseNav=live.getByRole('navigation',{name:'Exercise navigation'});
   assert(await exerciseNav.evaluate(nav=>nav.previousElementSibling?.matches('.ff-rx')&&
     !!(nav.compareDocumentPosition(nav.parentNode.querySelector('.ff-primary'))&Node.DOCUMENT_POSITION_FOLLOWING)),
     'Up next sits between the prescription and the current action');
   if(key==='PUSH'){
     const worth=live.locator('.ff-rx .fs-exercise-worth');
     assert.equal(await worth.innerText(),'2.9 pts possible');
     const minutes=live.locator('[data-act="forgemin"]');
     const workoutLeft=live.locator('.fs-balance');
     await minutes.fill('5');
     assert.equal(await worth.innerText(),'2 pts possible');
     assert.equal(await workoutLeft.innerText(),'99 pts left');
     await live.locator('[data-act="cmin"][data-delta="5"]').click();
     assert.equal(await worth.innerText(),'1 pt possible');
     await minutes.fill('5');
     assert.equal(await worth.innerText(),'2 pts possible','correcting minutes restores the balance');
     await minutes.fill('15');
     assert.equal(await worth.innerText(),'0 pts possible');
     assert.equal(await workoutLeft.innerText(),'97.1 pts left');
     await live.locator('.fs-award').waitFor();
     assert(await live.locator('.fs-meter').evaluate(m=>{
       const remaining=m.querySelector('.fs-balance').getBoundingClientRect();
       const award=m.querySelector('.fs-award').getBoundingClientRect();
       const card=m.getBoundingClientRect();
       return remaining.bottom<=award.top && award.right<=card.right && award.bottom<=card.bottom;
     }),'the points pickup has its own space below the workout balance');
     await live.locator('[data-ff="go"][data-i="6"]').click();
     assert.equal(await worth.innerText(),'11.8 pts possible');
     await live.locator('[data-ff-field="w"]').fill('60');
     await live.locator('[data-ff-field="r"]').fill('3');
     await live.locator('[data-ff="log"]').click();
     assert.equal(await worth.innerText(),'8.8 pts possible','a short set leaves three sets available');
     await live.locator('[data-ff="go"][data-i="0"]').click();
     assert.equal(await worth.innerText(),'0 pts possible');
   }
   const advertised=await exerciseNav.locator('.ff-upnext b').textContent();
   await exerciseNav.getByRole('button',{name:'Skip for now'}).click();
   assert.equal(await live.locator('.ff-name').textContent(),advertised,'Up next names the exercise reached by skipping');
   await exerciseNav.getByRole('button',{name:'Previous exercise'}).click();
   assert(await live.locator('.ff-primary').evaluate(n=>{const r=n.getBoundingClientRect();return r.height>=44&&r.bottom<=innerHeight;}),'the primary action is reachable without scrolling');
   await p.screenshot({path:path.join(out,`regular-${key}-${theme}-${width}-${size}.png`)});
   await live.getByRole('button',{name:'Workout options',exact:true}).click();await live.getByRole('button',{name:'Cancel workout',exact:true}).click();await p.getByRole('dialog',{name:'Cancel this workout?',exact:true}).getByRole('button',{name:'Discard workout',exact:true}).click();await p.waitForFunction(()=>!document.querySelector('.forge-focus'));
  }
  assert.deepEqual(errors,[]);await ctx.close();
 }
 // Desktop places the equipment next to its readout and supports incomplete sets.
 const desktop=await browser.newContext({viewport:{width:1440,height:980},colorScheme:'dark'}),desk=await desktop.newPage();
 await desk.goto(origin+'/workout-forge.html');await ready(desk);
 const hero=desk.locator('.fg-starting-point');
 // Daylight draws no equipment art on the sky; the HUD look places it beside the copy.
 if(await desk.evaluate(()=>document.documentElement.dataset.forgeLook==='daylight'))assert((await hero.boundingBox()).width>760,'the opening spans the desktop column');
 else{const copy=await hero.locator('.fg-feature-copy').boundingBox(),equipment=await hero.locator('.fg-feature-art').boundingBox();
 assert(equipment.x>=copy.x+copy.width && (await hero.boundingBox()).width>760);}
 await desk.screenshot({path:path.join(out,'home-desktop.png')});
 await desk.goto(origin+'/workout-forge.html#goal-bench');await ready(desk);
 const register=desk.locator('.fg-current-session .fg-register');
 assert.equal(await register.locator('.is-logged').count(),0);
 await desk.locator('.fg-current-session [data-goal-action="next-set"]').click();
 const form=desk.locator('.fg-editor');
 const benchBadge=desk.locator('.fg-exercise').filter({has:form}).locator('.fs-exercise-worth');
 const benchIndex=await benchBadge.getAttribute('data-exercise-index');
 const initialBalance=parseFloat(await benchBadge.innerText());
 const savedBadge=desk.locator('.fg-exercise .fs-exercise-worth[data-exercise-index="'+benchIndex+'"]');
 await form.locator('[name="w"]').fill('135');await form.locator('[name="r"]').fill('5');
 await form.locator('[type="submit"]').click();await desk.waitForFunction(()=>document.querySelectorAll('.fg-register .is-logged').length===1);
 assert.match(await register.innerText(),/1 \/ \d+ logged/);
 const savedBalance=parseFloat(await savedBadge.innerText());
 assert(savedBalance<initialBalance,'saving a goal set reduces that exercise’s available points');
 await desk.reload();await ready(desk);assert.equal(await register.locator('.is-logged').count(),1);
 assert.equal(parseFloat(await savedBadge.innerText()),savedBalance,'the saved exercise balance survives reload');
 await desk.screenshot({path:path.join(out,'bench-saved-set-desktop.png')});await desktop.close();
 // Saved regular records and their progress must retain a visible fill.
 const ctx=await browser.newContext({viewport:{width:393,height:852}}),p=await ctx.newPage();await p.goto(origin+'/workout-forge.html');await ready(p);
 const record={id:'saved-craft-session',date:'2026-10-18',type:'PUSH',dur:30,items:{'push-bench':{name:'Bench press',done:true,sets:[{w:135,r:6}]}}};await p.evaluate(r=>localStorage.setItem('forge:sessions:v2',JSON.stringify([{...r,date:todayISO()}])),record);await p.reload();await ready(p);const before=await p.evaluate(()=>localStorage.getItem('forge:sessions:v2'));
 assert.equal(await p.locator('.fg-activity-days li[aria-current="date"]').getAttribute('data-state'),'done');assert.equal(await p.locator('.fg-activity-days li[aria-current="date"] strong').textContent(),'P');assert.match(await p.locator('.fg-activity .fg-readout strong').textContent(),/^1 of \d done$/);
 assert(await p.locator('.forge-season-ring .fill').evaluate(n=>getComputedStyle(n).stroke!=='none'&&parseFloat(n.getAttribute('stroke-dasharray'))>0),'saved progress is visible');
 await p.locator('[data-act="section"][data-key="log"]').click();assert(await p.locator('.forge-log-record').isVisible());assert.equal(await p.evaluate(()=>localStorage.getItem('forge:sessions:v2')),before);await p.screenshot({path:path.join(out,'saved-records.png')});await ctx.close();
 console.log(engine+': '+reports.length+' Forge opening states, all four goal editors and saved records passed');
}finally{writeFileSync(path.join(out,'craft-report.json'),JSON.stringify(reports,null,2));await browser.close();await new Promise(r=>server.close(r));}

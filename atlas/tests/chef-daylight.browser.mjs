// Le Chef in Daylight on a phone: the sky at four times of day in both materials, the sun kept
// clear of the app name and titles, the older kitchen look still one address away, and the
// moments (a planned prep, a ticked step, a finished prep, a planned week, a done list) that
// follow a verified save. Pictures and moment frames go to ATLAS_SCREENSHOTS.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=path.join(process.env.ATLAS_SCREENSHOTS||'/tmp/chef-daylight','chef-daylight');mkdirSync(path.join(out,'frames'),{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.ttf':'font/ttf','.woff2':'font/woff2','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const server=createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true});
// The sun or moon must not touch the app name, the top buttons or a page title.
const clear=p=>p.evaluate(()=>{
  const orb=document.querySelector('.cd-sky-page .cd-orb').getBoundingClientRect(),hit=[];
  // The words themselves and the top buttons, not the empty width of their blocks.
  const range=document.createRange(),over=r=>r.width&&orb.right>r.left&&orb.left<r.right&&orb.bottom>r.top&&orb.top<r.bottom;
  for(const el of document.querySelectorAll('.topbar .back,.topbar .icon-btn'))if(over(el.getBoundingClientRect()))hit.push(el.className);
  for(const el of document.querySelectorAll('.topbar-title,#view>.large-title h1,#view>.large-title .eyebrow')){range.selectNodeContents(el);if([...range.getClientRects()].some(over))hit.push(el.className||el.tagName);}
  return hit;
});
async function frames(p,name,ms=2400,step=110){
  const t0=Date.now();let i=0;
  while(Date.now()-t0<ms){await p.screenshot({path:path.join(out,'frames',name+'-'+String(i++).padStart(3,'0')+'.png')});await p.waitForTimeout(step);}
}
try{
  // Still pictures, Reduce Motion on so every frame is the finished picture.
  for(const card of ['light','dark']){
    const c=await browser.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:engine!=='firefox',hasTouch:true,reducedMotion:'reduce',timezoneId:'America/Winnipeg'});
    await c.clock.install({time:new Date('2026-12-28T15:00:00Z')});
    const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    for(const sky of [9,13,17,21]){
      await p.goto(origin+'/the-chef.html?sky='+sky+'&card='+card+'#week');await p.waitForSelector('.today');await p.waitForTimeout(300);
      assert.equal(await p.evaluate(()=>document.documentElement.dataset.chefLook),'daylight','Daylight is the default look');
      assert.equal(await p.locator('.cd-sky-page').count(),1,'one sky on the page');
      assert.equal(await p.evaluate(()=>localStorage.getItem('chef:state')),null,'opening the app writes nothing');
      assert.deepEqual(await clear(p),[],'the '+sky+':00 sun stays clear of the app name and the title ('+card+')');
      await p.screenshot({path:path.join(out,'week-'+card+'-'+sky+'.png')});
    }
    for(const tab of ['prep','shop','recipes']){
      await p.goto(origin+'/the-chef.html?sky=13&card='+card+'#'+tab);await p.waitForSelector('#view .large-title');await p.waitForTimeout(300);
      assert.deepEqual(await clear(p),[],tab+' keeps the sun clear');
      await p.screenshot({path:path.join(out,tab+'-'+card+'-13.png')});
    }
    await p.goto(origin+'/the-chef.html?look=kitchen#week');await p.waitForSelector('.today');
    assert.equal(await p.evaluate(()=>document.documentElement.dataset.chefLook),'kitchen');assert.equal(await p.locator('.cd-sky').count(),0,'?look=kitchen keeps the older look');
    assert.deepEqual(errors,[],'no page errors');
    await c.close();
  }

  // Moments, with motion on.
  const c=await browser.newContext({viewport:{width:393,height:852},isMobile:engine!=='firefox',hasTouch:true,reducedMotion:'no-preference',timezoneId:'America/Winnipeg'});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/the-chef.html?sky=13&moments=1#week');await p.waitForSelector('.today');
  await frames(p,'arrive',1800,100);
  await p.locator('.tabbar [data-tab="prep"]').click();await p.waitForSelector('.plan-card');await frames(p,'tab',700,90);
  await p.locator('.plan-card[data-plan="souvlaki"]').click();await p.waitForSelector('#sheet[open] .plan-hero');
  await p.locator('#sheet [data-act="plan-save"]').click();
  await p.waitForSelector('.cd-moment');assert.match(await p.locator('.cd-moment').textContent(),/Sunday prep planned/);
  await frames(p,'planned',2600);
  await p.locator('.cd-moment').click();await p.waitForSelector('.cd-moment',{state:'detached'});
  await p.screenshot({path:path.join(out,'prep-planned-light-13.png')});

  // Prep mode: a tick rises from Done; half way gets a tag; the last step gets the sky.
  await p.locator('[data-act="prep-start"]').click();await p.waitForSelector('#prepmode[open] .now');await p.waitForTimeout(700);
  await p.screenshot({path:path.join(out,'prep-mode-light-13.png')});
  await p.locator('#prepmode [data-act="prep-done"]').click();
  await p.waitForSelector('#prepmode .cd-tick');await frames(p,'step',1200,90);
  let halfway=false;
  for(let i=0;i<80;i++){
    const done=p.locator('#prepmode [data-act="prep-done"]');if(!await done.count())break;
    await done.click();if(!halfway&&await p.locator('.cd-tag').count()){halfway=true;await p.screenshot({path:path.join(out,'prep-halfway.png')});}
    if(await p.locator('.cd-moment').count())break;
  }
  assert(halfway,'half way through the prep gets a tag');
  await p.waitForSelector('#prepmode .cd-moment');assert.match(await p.locator('.cd-moment').textContent(),/Prep done/);
  await frames(p,'prep-done',2600);
  await p.keyboard.press('Escape');await p.waitForSelector('.cd-moment',{state:'detached'});
  assert(await p.locator('#prepmode[open]').count(),'Escape closes the moment, not prep mode');
  await p.locator('#prepmode [data-act="prep-finish"]').click();

  // Groceries: the box pops, the row slides down, and the last item gets the sky.
  await p.locator('.tabbar [data-tab="shop"]').click();await p.waitForSelector('.checklist');await p.waitForTimeout(600);
  await p.locator('.checklist .check-row').first().click();await frames(p,'check',900,80);
  for(let i=0;i<200;i++){const row=p.locator('#view .aisle:not(.staples) .check-row:not(.on)');if(!await row.count())break;await row.first().click();}
  await p.waitForSelector('.cd-moment');assert.match(await p.locator('.cd-moment').textContent(),/Shopping done/);
  await frames(p,'shop-done',2400);
  await p.locator('.cd-moment').click();await p.waitForSelector('.cd-moment',{state:'detached'});

  // A planned week: fill every lunch and dinner of the next seven days, the last by the page's own planning.
  await p.locator('.tabbar [data-tab="week"]').click();await p.waitForSelector('.today');
  await p.evaluate(()=>{const t=today(),week=cloneWeek();let last=null;
    for(let i=0;i<7;i++)for(const m of ['lunch','dinner']){const d=datePlus(t,i);if(!slotAt(d,m,week)){if(last)placeIn(week,last[0],last[1],{k:'cook',r:'b02',s:2,id:newId('m')});last=[d,m];}}
    setState({week});if(last)planRecipe('kitchen-gochujang-pork',last[0],last[1],2,0);});
  await p.waitForSelector('.cd-moment');assert.match(await p.locator('.cd-moment').textContent(),/Your week is planned/);
  await frames(p,'week',2600);
  await p.locator('#toast [data-act="undo"]').click({force:true}).catch(()=>{});
  assert.deepEqual(errors,[],'no page errors with motion on');
  await c.close();
  console.log(engine+': Le Chef Daylight looks, sun placement and moments passed');
}finally{await browser.close();server.close();}

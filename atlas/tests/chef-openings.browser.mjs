// Walk the rebuilt Le Chef end to end on a phone: plan a Sunday prep, check the week,
// cook through prep mode, shop, add a recipe with leftovers, and keep saved records honest.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=process.env.ATLAS_SCREENSHOTS||'/tmp/chef-openings';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.ttf':'font/ttf','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const server=createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true});
const record=p=>p.evaluate(()=>localStorage.getItem('chef:state'));
async function audit(p,label){
  // No sideways scrolling, every control has a name, and touch targets are at least 36 by 36.
  const r=await p.evaluate(()=>{
    const bad=[];for(const el of document.querySelectorAll('button,a[href],input:not([type=hidden])')){
      const b=el.getBoundingClientRect(),cs=getComputedStyle(el);if(!b.width||!b.height||cs.visibility==='hidden'||el.closest('[hidden],dialog:not([open])'))continue;
      const name=(el.getAttribute('aria-label')||el.textContent||el.getAttribute('placeholder')||el.title||'').trim();
      if(!name&&el.type!=='file')bad.push('no name: '+el.outerHTML.slice(0,80));
      if((b.width<36||b.height<36)&&!el.classList.contains('skip'))bad.push('small: '+name.slice(0,30)+' '+Math.round(b.width)+'x'+Math.round(b.height));
    }
    return {bad,overflow:document.documentElement.scrollWidth>innerWidth+1};
  });
  assert.deepEqual(r.bad,[],label+' controls');assert.equal(r.overflow,false,label+' fits the width');
}
try{
  for(const theme of ['dark','light'])for(const width of [320,393]){
    const c=await browser.newContext({viewport:{width,height:852},isMobile:engine!=='firefox',hasTouch:true,reducedMotion:'reduce',colorScheme:theme,timezoneId:'America/Winnipeg'});
    await c.clock.install({time:new Date('2026-12-28T15:00:00Z')});
    const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    const shot=n=>p.screenshot({path:path.join(out,'chef-'+n+'-'+theme+'-'+width+'.png')});
    await p.goto(origin+'/the-chef.html');await p.waitForSelector('.today');
    assert.equal(await record(p),null,'opening the app writes nothing');
    await audit(p,'week');await shot('week');

    // A prep plan, previewed then saved.
    await p.locator('.tabbar [data-tab="prep"]').click();await p.waitForSelector('.plan-card');await audit(p,'prep');await shot('prep-plans');
    await p.locator('.plan-card[data-plan="souvlaki"]').click();await p.waitForSelector('#sheet[open] .plan-hero');
    await p.locator('#sheet [data-act="plan-set"][data-k="breakfast"][data-v="prep-ad-oats"]').click();
    await p.locator('#sheet [data-act="plan-toggle"][data-k="hearty"]').click();
    assert.equal(await record(p),null,'previewing a plan writes nothing');await audit(p,'plan sheet');await shot('plan');
    await p.locator('#sheet [data-act="plan-save"]').click();await p.waitForSelector('.prep-hero');
    const saved=JSON.parse(await record(p)),sid=Object.keys(saved.sessions)[0];
    assert.equal(saved.sessions[sid].date,'2027-01-03','a Monday plan defaults to the coming Sunday');
    assert.equal(Object.values(saved.week).filter(d=>d.lunch?.k==='prep').length,5);
    await p.locator('[data-act="prep-view"][data-view="meals"]').click();await p.waitForSelector('.meal-days');
    assert.match(await p.locator('.meal-days').textContent(),/Freezer/,'Friday lunch is marked for the freezer');
    await p.locator('[data-act="prep-view"][data-view="timeline"]').click();await shot('prep-timeline');

    // Prep mode: step through, start a timer, undo a step.
    await p.locator('[data-act="prep-start"]').click();await p.waitForSelector('#prepmode[open] .now');
    assert.match(await p.locator('#prepmode .now-text').textContent(),/oven/i,'the oven heats first');
    await p.locator('#prepmode [data-act="prep-done"]').click();
    assert.equal(await p.locator('#prepmode .timer-chip').count(),1,'heating the oven starts a timer');
    await p.locator('#prepmode [data-act="prep-done"]').click();await p.locator('#prepmode [data-act="prep-undo"]').click();
    assert.equal(Object.keys(JSON.parse(await record(p)).prepRun.done).length,1,'undo takes back one step');
    await audit(p,'prep mode');await shot('prep-mode');
    await p.locator('#prepmode [data-act="prep-close"]').click();

    // The week shows the prep from next Monday.
    await p.locator('.tabbar [data-tab="week"]').click();await p.locator('[data-act="week-shift"][data-dir="1"]').click();
    const monday=p.locator('.day').first();assert.match(await monday.textContent(),/Chicken souvlaki bowl/);assert.match(await monday.textContent(),/Protein overnight oats/);
    await monday.locator('[data-meal="lunch"]').click();await p.waitForSelector('#sheet[open] .callout');
    assert.match(await p.locator('#sheet .sheet-body').textContent(),/Microwave/);await audit(p,'meal sheet');await shot('meal');
    await p.locator('#sheet [data-act="sheet-close"]').click();

    // Shopping: aisles, one tick, staples apart, and the shared text.
    await p.locator('.tabbar [data-tab="shop"]').click();await p.waitForSelector('.checklist');
    const aisles=await p.locator('.aisle-head').allTextContents();assert.deepEqual(aisles.slice(0,3),['Produce','Meat and seafood','Dairy and eggs']);
    const before=await p.locator('.shop-hero .hud-label').textContent();
    await p.locator('.checklist .check-row').first().click();assert.notEqual(await p.locator('.shop-hero .hud-label').textContent(),before);
    assert.equal(await p.locator('.staples').count(),1);
    assert.match(await p.evaluate(()=>shopText()),/Boneless skinless chicken breasts, 3 kg/,'hearty portions scale the chicken');
    await audit(p,'shop');await shot('shop');

    // A recipe with leftovers, from the recipe sheet.
    await p.locator('.tabbar [data-tab="recipes"]').click();await p.locator('#recipe-search').fill('gochujang pork');await p.waitForTimeout(250);
    await p.locator('.recipe-row').first().click();await p.waitForSelector('#sheet[open] .recipe-title');await audit(p,'recipe');await shot('recipe');
    await p.locator('#sheet [data-act="cook-view"][data-view="method"]').click();await p.locator('#sheet .step').first().click();
    assert.equal(await p.locator('#sheet .step.done').count(),1);
    await p.locator('#sheet [data-act="add"]').click();await p.waitForSelector('#sheet .day-picker');
    assert.match(await p.locator('#sheet .summary-line').textContent(),/leftovers for tomorrow's lunch/);
    const beforeAdd=await record(p);await p.locator('#sheet [data-act="sheet-close"]').click();assert.equal(await record(p),beforeAdd,'closing the sheet saves nothing');
    await p.locator('.recipe-row').first().click();await p.locator('#sheet [data-act="add"]').click();await p.locator('#sheet [data-act="add-save"]').click();
    const w=JSON.parse(await record(p)).week;assert.equal(w['2026-12-28'].dinner.r,'kitchen-gochujang-pork');assert.equal(w['2026-12-29'].lunch.k,'left');
    await p.locator('#toast [data-act="undo"]').click();assert.equal(JSON.parse(await record(p)).week['2026-12-28'],undefined,'Undo removes the dinner and its leftovers');

    // Reload keeps everything.
    await p.goto(origin+'/the-chef.html#week');await p.reload();await p.waitForSelector('.today');assert.match(await p.locator('.prep-banner').textContent(),/Sunday is prep day/);
    assert.deepEqual(errors,[],'no page errors');
    await c.close();
  }
  console.log(engine+': Le Chef prep planning, prep mode, week, groceries, recipes and saved records passed');
}finally{await browser.close();server.close();}

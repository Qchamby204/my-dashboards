import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {extname} from 'node:path';
import {validateHeraldRecords} from '../herald-records.mjs';

const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const engines=[chromium,webkit].filter(e=>!process.env.HERALD_BROWSER||e.name()===process.env.HERALD_BROWSER);
assert.ok(engines.length,'Unknown Herald browser');
await mkdir('herald-previews',{recursive:true});
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!/^\/(the-herald\.html|shared\/[\w/-]+\.(js|json|css|png|ttf))$/.test(path)){res.writeHead(404);res.end();return;}
  try{
    const page=await readFile('.'+path);
    res.setHeader('Content-Type',({'.css':'text/css','.js':'text/javascript','.json':'application/json','.html':'text/html','.png':'image/png','.ttf':'font/ttf'})[extname(path)]);
    res.end(page);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/the-herald.html';

// All data below lives in isolated Playwright contexts on localhost.
async function check(engine,browser,width){
  const page=await browser.newPage({viewport:{width,height:852},timezoneId:'America/Winnipeg',reducedMotion:'reduce',colorScheme:width===320?'dark':'light'});
  page.setDefaultTimeout(18000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin===new URL(url).origin)return r.continue();
    if(u.origin==='https://qchamby204.github.io'&&u.pathname.startsWith('/my-dashboards/shared/')){
      return r.fulfill({path:u.pathname.slice('/my-dashboards/'.length),headers:{'access-control-allow-origin':'*'}}).catch(()=>r.abort());
    }
    return r.abort();
  });
  const raw=()=>page.evaluate(()=>localStorage.getItem('herald:v1'));
  const week=page.locator('#hw'),agenda=week.locator('#hw-list'),planner=week.locator('#hw-plan');
  const action=name=>week.locator('[data-hw="'+name+'"]').first();
  const day=date=>week.locator('[data-hw-day="'+date+'"]').first();
  const filter=kind=>week.locator('[data-hw-filter="'+kind+'"]').first();
  const task=kind=>agenda.locator('[data-hw-task="'+kind+'"][data-vid]');
  const totals=()=>week.locator('#hw-progress [data-hw-total]').allTextContents();
  const capture=async(name,anchor=week)=>{
    await page.evaluate(()=>document.fonts.ready);
    if(anchor)await anchor.evaluate(el=>{
      const height=document.querySelector('.appbar')?.getBoundingClientRect().height||0;
      window.scrollBy({top:el.getBoundingClientRect().top-Math.max(78,height+14),behavior:'instant'});
    });
    await page.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-week-'+name+'.png'});
    if(!anchor)return;
    const overflow=await week.evaluate(root=>[root,...root.querySelectorAll('button,select,input,h1,h2,h3,summary')]
      .filter(n=>n.clientWidth&&(n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left< -1||
        (!n.matches('input,select')&&n.scrollWidth>n.clientWidth+2)))
      .slice(0,6).map(n=>[n.nodeName,n.className,n.clientWidth,n.scrollWidth]));
    assert.deepEqual(overflow,[],'overflow on '+name+' '+JSON.stringify(overflow));
  };
  try{
    // Wednesday afternoon in Winnipeg. No dependence on the day CI happens to run.
    await page.clock.setFixedTime(new Date('2026-12-16T19:00:00Z'));
    const today='2026-12-16';
    await page.goto(url);
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    const initial=await raw();
    await page.locator('[data-hc=week]').first().click();
    await week.waitFor();
    assert.equal(new URL(page.url()).hash,'#week');
    await capture('empty');
    assert.equal(await raw(),initial,'Opening the week must not seed records');
    await week.locator('[data-hc=pilot]').first().click();
    const pilot=await raw();
    const original=validateHeraldRecords(JSON.parse(pilot));
    assert.equal(original.videos.length,1);
    const id=original.videos[0].id;
    await page.goto(url+'?test=week#week');
    await planner.waitFor();
    assert.equal(await raw(),pilot,'Opening the week must preserve the pilot');
    const date=planner.locator('#hw-record-day');
    assert.equal(await planner.locator('#hw-campaign').inputValue(),id);
    assert.equal(await date.inputValue(),today);
    await capture('draft');

    const campaign=async()=>JSON.parse(await raw()).videos[0].campaign;
    await date.fill('2026-12-17');
    await action('save').click();
    assert.equal((await campaign()).recordDay,'2026-12-17');
    await page.reload();
    await planner.waitFor();
    assert.equal(await date.inputValue(),'2026-12-17');
    await capture('plan',planner);
    await action('clear').click();
    assert.ok(!(await campaign()).recordDay);
    await date.fill(today);
    await action('save').click();
    assert.equal((await campaign()).recordDay,today);
    assert.deepEqual((await campaign()).review,original.videos[0].campaign.review);

    // Four distinct tasks on one campaign. A posted clip with a matching
    // planned date must count once. The planned episode has not been posted.
    await page.evaluate(date=>{
      const data=JSON.parse(localStorage.getItem('herald:v1'));
      const v=data.videos[0],c=v.campaign;
      v.sched=date;
      c.followDay=date;
      c.trials[0]={posted:new Date(Date.now()-76*3600000).toISOString()};
      c.live[1]=date;
      c.plans[1]=date;
      localStorage.setItem('herald:v1',JSON.stringify(data));
    },today);
    const mixed=await raw();
    validateHeraldRecords(JSON.parse(mixed));
    await page.reload();
    await agenda.waitFor();
    assert.deepEqual(await totals(),['0 / 1','1 / 2','0 / 1']);
    await capture('home');
    await capture('agenda',agenda);
    await action('next').click();
    await day('2026-12-23').waitFor();
    assert.deepEqual(await totals(),['0 / 1','0 / 2','0 / 1']);
    await action('prev').click();
    await day(today).waitFor();
    await action('prev').click();
    await day('2026-12-09').waitFor();
    await action('today').click();
    await day(today).waitFor();
    await day('2026-12-17').click();
    assert.equal(await task('follow').count(),0);
    await day(today).click();
    await task('follow').first().waitFor();
    assert.equal(await raw(),mixed,'Calendar and filter changes must not edit the records');

    const routes={record:'#hc-approval',publish:'#hc-approval',measure:'#hc-measure0',follow:'#hf #hf-day'};
    for(const [kind,target] of Object.entries(routes)){
      await filter(kind).click();
      const row=task(kind).first();
      await row.waitFor();
      assert.equal(await row.getAttribute('data-vid'),id);
      for(const other of Object.keys(routes))if(other!==kind)assert.equal(await task(other).count(),0);
      if(kind==='follow')await capture('track',filter(kind));
      await row.click();
      await page.locator(target).waitFor();
      if(kind==='measure')assert.ok(await page.locator('[data-hc-field=views0]').isEnabled());
      if(kind==='follow')assert.equal(await page.locator(target).inputValue(),today);
      await page.goBack();
      await week.waitFor();
      assert.equal(new URL(page.url()).hash,'#week');
      await filter('all').click();
      assert.equal(await raw(),mixed,'Opening '+kind+' must not change the campaign');
    }
    assert.deepEqual(errors,[]);
    console.log('Passed weekly command centre',engine.name(),width);
  }catch(e){
    await capture('failed',null).catch(()=>{});
    console.error((await page.locator('body').innerText()).slice(0,1200));
    throw e;
  }finally{await page.close();}
}
try{
  for(const engine of engines){
    const browser=await engine.launch();
    try{for(const width of [393,1280,320])await check(engine,browser,width);}
    finally{await browser.close();}
  }
}finally{server.close();}

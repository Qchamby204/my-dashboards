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
  page.on('console',event=>{
    // This local-only test deliberately aborts requests for third-party resources.
    if(event.type()==='error'&&event.args().length)errors.push(event.text());
  });
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin===new URL(url).origin)return r.continue();
    if(u.origin==='https://qchamby204.github.io'&&u.pathname.startsWith('/my-dashboards/shared/')){
      return r.fulfill({path:u.pathname.slice('/my-dashboards/'.length),headers:{'access-control-allow-origin':'*'}}).catch(()=>r.abort());
    }
    return r.abort();
  });
  const raw=()=>page.evaluate(()=>localStorage.getItem('herald:v1'));
  const root=page.locator('#he'),detail=root.locator('#he-detail'),audience=root.locator('#he-audience');
  const weeks=root.locator('[data-he-week]'),week=i=>root.locator('[data-he-week="'+i+'"]');
  const action=name=>root.locator('[data-he="'+name+'"]').first();
  const preview=page.locator('#he-preview');
  const title=async()=>(await detail.locator('h2').first().innerText()).trim();
  const enter=async()=>{
    await page.locator('#hw [data-hc=editorial]').first().click();
    await detail.waitFor();
    assert.equal(new URL(page.url()).hash,'#editorial');
    assert.equal(await weeks.count(),6);
  };
  const capture=async(name,anchor=root)=>{
    await page.evaluate(()=>document.fonts.ready);
    if(anchor)await anchor.evaluate(el=>{
      const height=document.querySelector('.appbar')?.getBoundingClientRect().height||0;
      window.scrollBy({top:el.getBoundingClientRect().top-Math.max(78,height+14),behavior:'instant'});
    });
    await page.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-editorial-'+name+'.png'});
    if(!anchor)return;
    const overflow=await root.evaluate(root=>[root,...root.querySelectorAll('button,select,input,h1,h2,h3,summary')]
      .filter(n=>n.clientWidth&&(n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left< -1||
        (!n.matches('input,select')&&n.scrollWidth>n.clientWidth+2)))
      .slice(0,6).map(n=>[n.nodeName,n.className,n.clientWidth,n.scrollWidth]));
    assert.deepEqual(overflow,[],'overflow on '+name+' '+JSON.stringify(overflow));
  };
  try{
    // A Wednesday in Winnipeg. A six-week plan crosses the year boundary.
    await page.clock.setFixedTime(new Date('2026-12-16T19:00:00Z'));
    await page.goto(url+'#week');
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    const initial=await raw();
    await enter();
    await capture('home');
    assert.equal(await raw(),initial,'Viewing suggestions must not create records');

    await page.goto(url+'#campaigns');
    await page.locator('[data-hc=pilot]').first().click();
    const pilot=await raw();
    const original=validateHeraldRecords(JSON.parse(pilot));
    assert.equal(original.videos.length,1);
    const cpp=original.videos[0];
    await page.goto(url+'?sample=cpp#week');
    await enter();
    await week(0).click();
    assert.equal(await title(),cpp.title);
    await capture('draft',detail);
    await week(5).click();
    assert.notEqual(await title(),cpp.title);
    await audience.selectOption('owner');
    assert.equal(await audience.inputValue(),'owner');
    await capture('audience',audience.locator('..').locator('..'));
    if(width<440)assert.ok(await audience.evaluate(el=>el.clientWidth>220),'Show the full audience on phones');
    await audience.selectOption('mix');
    await week(0).click();
    assert.equal(await title(),cpp.title);
    await detail.locator('[data-he=swap]').click();
    assert.notEqual(await title(),cpp.title,'Swap should preview another idea');
    await action('reset').click();
    await week(0).click();
    assert.equal(await title(),cpp.title);
    assert.equal(await raw(),pilot,'Browsing, swapping and resetting must preserve every record');

    await action('preview').click();
    await preview.waitFor();
    await capture('preview',preview);
    assert.equal(await raw(),pilot,'Preview must be read-only');
    await action('cancel').click();
    await preview.waitFor({state:'hidden'});
    assert.equal(await raw(),pilot,'Cancelling must leave the pilot untouched');
    const apply=async()=>{
      await action('preview').click();
      await preview.waitFor();
      await action('confirm').click();
      await action('undo').waitFor();
    };
    // Change the backing store without updating this tab's in-memory copy.
    const externalEdit=async before=>{
      const other=JSON.parse(before);
      other.videos[0].title='A newer draft from another tab';
      const rawOther=JSON.stringify(other);
      await page.evaluate(s=>localStorage.setItem('herald:v1',s),rawOther);
      return rawOther;
    };
    if(width===393){
      await action('preview').click();
      const newer=await externalEdit(pilot);
      await action('confirm').click();
      assert.match(await root.locator('.he-notice').innerText(),/newer records/);
      assert.equal(await raw(),newer,'Confirm must protect newer records');
      await page.evaluate(s=>localStorage.setItem('herald:v1',s),pilot);
    }
    await apply();
    if(width===393){
      await action('undo').click();
      assert.deepEqual(validateHeraldRecords(JSON.parse(await raw())),original,'Undo restores the undated pilot');
      await apply();
    }
    await capture('saved');
    const saved=await raw(),data=validateHeraldRecords(JSON.parse(saved));
    assert.equal(data.videos.length,6);
    assert.equal(new Set(data.videos.map(v=>v.title)).size,6);
    const existing=data.videos.find(v=>v.id===cpp.id);
    assert.equal(existing.script,cpp.script,'Preserve the original episode');
    assert.deepEqual(existing.campaign.hooks,cpp.campaign.hooks);
    assert.deepEqual(existing.campaign.review,cpp.campaign.review);
    const mondays=[];
    const instant=day=>Date.parse(day+'T00:00:00Z');
    for(const v of data.videos){
      const c=v.campaign;
      assert.equal(v.status,'draft');
      assert.ok(!v.publishedDay&&!c.live.some(Boolean)&&!c.review?.checked);
      assert.equal(new Date(instant(c.recordDay)).getUTCDay(),1);
      mondays.push(c.recordDay);
      const dates=[v.sched,...c.plans];
      assert.equal(dates.length,4);
      assert.equal(new Set(dates).size,4);
      for(const d of dates){
        const offset=(instant(d)-instant(c.recordDay))/86400000;
        assert.ok(offset>=0&&offset<7,'Every piece should be in the recording week');
      }
    }
    mondays.sort();
    assert.equal(mondays[0],existing.campaign.recordDay);
    for(let i=1;i<6;i++)assert.equal(instant(mondays[i])-instant(mondays[i-1]),7*86400000);
    assert.deepEqual(data.leads,[]);
    if(width===393){
      const newer=await externalEdit(saved);
      await action('undo').click();
      assert.match(await root.locator('.he-notice').innerText(),/newer records/);
      assert.equal(await raw(),newer,'Undo must protect newer records');
      await page.evaluate(s=>localStorage.setItem('herald:v1',s),saved);
    }
    await page.reload();
    await week(0).click();
    assert.equal(await title(),cpp.title);
    assert.equal(await raw(),saved,'Reload must preserve saved dates and avoid duplicate drafts');
    await action('open').click();
    await page.locator('#hc .hc-nav').waitFor();
    assert.equal(new URL(page.url()).hash,'#campaigns');
    assert.equal(await page.locator('#hc h1').innerText(),cpp.title);
    assert.equal(await raw(),saved,'Opening a planned campaign must be read-only');
    assert.deepEqual(errors,[]);
    console.log('Passed six-week editorial plan',engine.name(),width);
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

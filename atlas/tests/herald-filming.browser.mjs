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
  const page=await browser.newPage({serviceWorkers:'block',viewport:{width,height:852},timezoneId:'America/Winnipeg',reducedMotion:'reduce',colorScheme:width===320?'dark':'light'});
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
  const root=page.locator('#hfilm');
  const campaign=async()=>validateHeraldRecords(JSON.parse(await raw())).videos[0];
  const action=name=>root.locator('[data-shoot="'+name+'"]').first();
  const click=name=>action(name).click();
  const script=root.locator('#film-script'),clock=root.locator('#film-clock');
  const clean=value=>value.replace(/\s+/g,' ').trim();
  const checkLine=async expected=>{
    await script.waitFor();
    assert.equal(clean(await script.innerText()),clean(expected),'Prompt must match the saved spoken copy');
  };
  const reload=async()=>{
    await page.reload();
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await action('start').waitFor();
  };
  const progress=()=>page.evaluate(()=>{
    const data=JSON.parse(localStorage.getItem('herald:v1'));
    const v=data.videos[0],logic=window.HeraldCampaigns;
    return {...logic.filmProgress(v),approved:logic.approved(v)};
  });
  const capture=async(name,anchor=root)=>{
    await page.evaluate(()=>document.fonts.ready);
    if(anchor)await anchor.evaluate(el=>{
      const bar=document.querySelector('.appbar')?.getBoundingClientRect().height||0;
      window.scrollBy({top:el.getBoundingClientRect().top-Math.max(78,bar+14),behavior:'instant'});
    });
    await page.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-filming-'+name+'.png'});
    if(!anchor)return;
    const overflow=await root.evaluate(el=>[el,...el.querySelectorAll('button,select,input,textarea,h1,h2,h3,summary,blockquote')]
      .filter(n=>n.clientWidth&&(n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left< -1||
        (!n.matches('input,select,textarea')&&n.scrollWidth>n.clientWidth+2)))
      .slice(0,6).map(n=>[n.nodeName,n.className,n.clientWidth,n.scrollWidth]));
    assert.deepEqual(overflow,[],'overflow on '+name+' '+JSON.stringify(overflow));
  };
  try{
    await page.goto(url+'#campaigns');
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await page.locator('[data-hc=pilot]').first().click();
    const pilot=await raw(),v=await campaign(),c=v.campaign;
    assert.deepEqual(c.picks,[0,3,6]);
    assert.equal(v.status,'draft');
    await page.goto(url+'?test=filming#week');
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await page.locator('#hw-plan [data-hc=filming]').first().click();
    await root.waitFor();
    assert.equal(new URL(page.url()).hash,'#filming');
    await capture('overview');
    assert.equal(await raw(),pilot,'Opening the filming guide must not write a recording date');

    // A draft can be rehearsed. None of the actions count as filmed takes.
    await click('start');
    await checkLine(c.hooks[0]);
    await clock.waitFor();
    await capture('practice');
    if(width===393){
      const initial=await clock.textContent();
      await page.waitForFunction(before=>document.getElementById('film-clock')?.textContent!==before,initial,{timeout:6000});
    }
    await click('mark');
    await checkLine(c.hooks[3]);
    await click('pause');
    await action('resume').waitFor();
    await capture('paused');
    const resume=await action('resume').boundingBox();
    assert.ok(resume.height>=44&&resume.height<80&&resume.width>=130,'Keep Resume a thumb-sized button');
    if(width===393&&await clock.isVisible()){
      const frozen=await clock.textContent();
      await page.waitForTimeout(1200);
      assert.equal(await clock.textContent(),frozen,'A paused session must not consume time');
    }
    await click('resume');
    await checkLine(c.hooks[3]);
    await click('exit');
    await action('start').waitFor();
    assert.equal(await raw(),pilot,'Practice must not change takes, content, approval or dates');

    // Simulate an already reviewed campaign only in this isolated browser.
    await page.evaluate(()=>{
      const data=JSON.parse(localStorage.getItem('herald:v1'));
      const v=data.videos[0],c=v.campaign,d=new Date();
      const today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
      v.status='approved';
      c.cut='Fixture v1';
      c.recordDay=today;
      c.review={ref:'TEST',checked:true,on:today,snapshot:window.HeraldCampaigns.revision(v)};
      localStorage.setItem('herald:v1',JSON.stringify(data));
    });
    const approved=await raw();
    await reload();
    assert.deepEqual(await progress(),{done:0,total:7,next:0,approved:true});
    await capture('ready');
    await root.locator('.film-extras summary').first().click();
    await root.locator('[data-film-ready]').first().check();
    await capture('setup',root.locator('.film-extras'));
    await capture('list',root.locator('.film-list'));
    assert.equal(await raw(),approved,'Setup checks are local to the filming session');
    await click('start');
    await checkLine(c.hooks[0]);
    await click('skip');
    await checkLine(c.hooks[3]);
    await capture('recording');
    assert.equal(await raw(),approved,'Skipping an opening cannot mark it complete');
    await click('mark');
    assert.equal((await progress()).done,1);
    assert.deepEqual(Object.keys((await campaign()).campaign.takes),['Outcome 1']);
    await click('undo');
    assert.equal((await progress()).done,0,'Undo must reverse the single recorded take');
    assert.deepEqual(JSON.parse(await raw()),JSON.parse(approved),'Undo restores the original record');
    await checkLine(c.hooks[3]);
    await click('mark');
    const partial=await raw();
    assert.equal((await progress()).done,1);
    await reload();
    assert.equal(await raw(),partial,'Reload keeps recorded progress');
    await click('start');
    await checkLine(c.hooks[0]);
    if(width===393){
      // Outcome 1 is already done. The dashboard must not ask for it again.
      const remaining=[c.hooks[0],c.hooks[6],[c.intro,c.point1,c.point2,c.point3].join('\n\n'),c.cta,c.clip2,v.script];
      for(const [index,copy] of remaining.entries()){
        await checkLine(copy);
        if(copy===v.script){
          await capture('episode');
          await page.setViewportSize({width:844,height:390});
          await capture('landscape');
          await click('size');
          await click('pace');
          await click('scroll');
          assert.equal(await action('scroll').getAttribute('aria-pressed'),'true');
          await click('pause');
          await click('resume');
          await checkLine(copy);
          await page.setViewportSize({width,height:852});
        }
        await click('mark');
        assert.equal((await progress()).done,index+2);
      }
      await root.locator('#film-wrap').waitFor();
      await capture('wrap',root.locator('#film-wrap'));
      const complete=await raw(),records=JSON.parse(complete);
      validateHeraldRecords(records);
      assert.equal((await progress()).approved,true,'Filming cannot invalidate signed wording');
      delete records.videos[0].campaign.takes;
      assert.deepEqual(records,JSON.parse(approved),'Recording only changes the take checklist');
      await click('assemble');
      const files=page.locator('#ha-files');
      await files.waitFor();
      for(const slot of ['body','cta','hook0','hook3','hook6'])assert.equal(await files.locator('[data-slot="'+slot+'"]').count(),1);
      assert.equal(await raw(),complete,'Opening the editor does not publish, schedule, or edit the records');
    }
    if(width===1280){
      const newer=JSON.parse(partial);
      newer.videos[0].title='Updated by another browser tab';
      await page.evaluate(value=>localStorage.setItem('herald:v1',value),JSON.stringify(newer));
      await click('mark');
      assert.deepEqual(JSON.parse(await raw()),newer,'The filming guide must not overwrite newer work in another tab');
    }
    assert.deepEqual(errors,[]);
    console.log('Passed filming guide',engine.name(),width);
  }catch(e){
    await capture('failed',null).catch(()=>{});
    console.error((await page.locator('body').innerText()).slice(0,1500));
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

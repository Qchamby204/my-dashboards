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
  const hc=name=>page.locator('[data-hc="'+name+'"]').first();
  const campaign=async()=>validateHeraldRecords(JSON.parse(await raw())).videos[0];
  const capture=async(name,anchor=root)=>{
    await page.evaluate(()=>document.fonts.ready);
    if(anchor)await anchor.evaluate(el=>{
      const bar=document.querySelector('.appbar')?.getBoundingClientRect().height||0;
      window.scrollBy({top:el.getBoundingClientRect().top-Math.max(78,bar+14),behavior:'instant'});
    });
    await page.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-studio-'+name+'.png'});
    if(!anchor)return;
    const overflow=await root.evaluate(el=>[el,...el.querySelectorAll('button,select,input,textarea,h1,h2,h3,summary,blockquote')]
      .filter(n=>n.clientWidth&&(n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left< -1||
        (!n.matches('input,select,textarea')&&n.scrollWidth>n.clientWidth+2)))
      .slice(0,6).map(n=>[n.nodeName,n.className,n.clientWidth,n.scrollWidth]));
    assert.deepEqual(overflow,[],'overflow on '+name+' '+JSON.stringify(overflow));
  };
  const root=page.locator('#hs'),hook=root.locator('#hs-hook'),intro=root.locator('#hs-intro');
  const action=name=>root.locator('[data-hs="'+name+'"]').first();
  const script=root.locator('#hs-script'),confirmation=root.locator('#hs-confirm');
  const reload=async()=>{
    await page.reload();
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await hook.waitFor();
  };
  const review=async()=>{
    await action('review').click();
    await confirmation.waitFor();
  };
  const commit=async()=>confirmation.locator('[data-hs=save]').click();
  try{
    if(width===320){
      await page.goto(url+'#studio');
      await hook.waitFor();
      assert.ok(await hook.inputValue(),'A new device can preview the CPP pilot without creating records');
      assert.equal(await raw(),null,'No records created on visiting the example');
    }
    await page.goto(url+'#campaigns');
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await hc('pilot').click();
    await hc('studio').waitFor();
    const original=await raw(),pilot=await campaign(),c=pilot.campaign;
    assert.deepEqual(c.picks,[0,3,6]);
    await hc('studio').click();
    await hook.waitFor();
    assert.equal(new URL(page.url()).hash,'#studio');
    assert.equal(await hook.inputValue(),c.hooks[0]);
    await capture('home');
    assert.equal(await raw(),original,'Opening Script Studio must preserve the campaign');

    await action('fresh').click();
    const suggested=await hook.inputValue();
    assert.ok(suggested.trim()&&suggested!==c.hooks[0],'Fresh set should stage a new spoken opening');
    const spoken='When your last paycheque lands, how will you cover your next grocery bill?';
    await hook.fill(spoken);
    if(width===393){
      await action('back').click();
      assert.equal(await hook.inputValue(),spoken,'Undo suggestion must keep later typed words');
      await action('fresh').click();
      await hook.fill(spoken);
    }
    await action('bridge').click();
    await action('method').click();
    const method=await intro.inputValue();
    assert.ok(method.trim()&&method!==c.intro,'A prepared bridge should be available');
    await action('identity').click();
    const bridge=await intro.inputValue();
    assert.match(bridge,/Quinton Chambers/);
    await capture('bridge',intro.locator('..'));
    await action('hooks').click();
    assert.equal(await hook.inputValue(),spoken,'Keep the working line between steps');
    await action('rehearse').click();
    await script.waitFor();
    const clean=s=>s.replace(/\s+/g,' ').trim();
    const assembled=clean(await script.innerText());
    let cursor=0;
    for(const line of [spoken,bridge,c.point1,c.point2,c.point3,c.cta]){
      const at=assembled.indexOf(clean(line),cursor);
      assert.ok(at>=cursor,'Missing or misplaced in rehearsal: '+line);
      cursor=at+clean(line).length;
    }
    if(width===393){
      await action('timer').click();
      await action('finish').waitFor();
      await capture('timing',action('finish').locator('..'));
      await action('finish').click();
      await action('finish').waitFor({state:'hidden'});
    }
    await capture('rehearse',script);
    await review();
    await capture('review',confirmation);
    assert.equal(await raw(),original,'Editing, rehearsing and reviewing must be read-only until Save');
    await action('cancel').click();
    await script.waitFor();
    assert.equal(clean(await script.innerText()),assembled,'Cancel should preserve the working script');
    assert.equal(await raw(),original);

    await review();
    await commit();
    await action('undo').waitFor();
    await capture('saved',action('undo').locator('..'));
    const saved=await raw(),data=validateHeraldRecords(JSON.parse(saved));
    assert.equal(data.videos.length,1,'An untested pilot can be edited in place');
    const revised=data.videos[0],updated=revised.campaign;
    assert.equal(revised.id,pilot.id);
    assert.equal(revised.status,'draft');
    assert.equal(revised.script,pilot.script,'Preserve the long episode');
    assert.equal(updated.intro,bridge);
    assert.equal(updated.hooks[0],spoken);
    assert.deepEqual(updated.picks,[0,3,6]);
    for(let i=0;i<9;i++){
      if(c.picks.includes(i))assert.ok(updated.hooks[i].trim()&&updated.hooks[i]!==c.hooks[i]);
      else assert.equal(updated.hooks[i],c.hooks[i],'Unselected openings must survive');
    }
    for(const key of ['point1','point2','point3','cta','clip2','caption','caption2','linkedin','evidence','plans','live','trials']){
      assert.deepEqual(updated[key],c[key],'Preserve '+key);
    }
    assert.ok(!updated.review?.checked&&!revised.publishedDay);
    assert.deepEqual(data.leads,[]);
    if(width===320){
      await action('undo').click();
      assert.deepEqual(JSON.parse(await raw()),JSON.parse(original),'Undo must restore the original pilot');
    }else{
      await reload();
      assert.equal(await hook.inputValue(),spoken,'Keep the new hook after reload');
      await action('bridge').click();
      assert.equal(await intro.inputValue(),bridge);
      assert.equal(await raw(),saved,'Reload must not alter the saved campaign');
      const takes=await page.evaluate(()=>{
        const v=JSON.parse(localStorage.getItem('herald:v1')).videos[0];
        return window.HeraldCampaigns.recording(v);
      });
      assert.equal(takes.find(([name])=>name==='Pain 1')?.[1],spoken);
      assert.equal(takes.find(([name])=>name==='Clip 1 · Shared body')?.[1],[bridge,c.point1,c.point2,c.point3].join('\n\n'));
    }
    if(width===393){
      // Existing results belong to the exact lines that were tested.
      const fixture=JSON.parse(original),tested=fixture.videos[0];
      tested.campaign.trials[0]={posted:'2026-10-01T12:00',views:'150',text:c.hooks[0]};
      await page.evaluate(s=>localStorage.setItem('herald:v1',s),JSON.stringify(fixture));
      await reload();
      await hook.fill(spoken);
      await action('rehearse').click();
      await review();
      await capture('trial',confirmation);
      assert.deepEqual(JSON.parse(await raw()),fixture,'Testing a change must never revise a past result');
      await commit();
      const records=JSON.parse(await raw());
      validateHeraldRecords(records);
      assert.equal(records.videos.length,2,'Create a separate draft for a tested campaign');
      assert.deepEqual(records.videos.find(v=>v.id===tested.id),tested,'Preserve the tested version exactly');
      const separate=records.videos.find(v=>v.id!==tested.id),copy=separate.campaign;
      assert.equal(separate.status,'draft');
      assert.equal(copy.hooks[0],spoken);
      assert.ok(!copy.review?.checked&&!copy.review?.ref&&!copy.recordDay&&!separate.sched&&!separate.publishedDay);
      assert.ok(!copy.plans?.some(Boolean)&&!copy.live?.some(Boolean));
      assert.equal(Object.keys(copy.trials||{}).length,0,'A new draft should have no trials');
    }
    if(width===1280){
      await action('rehearse').click();
      await action('reader').click();
      await page.locator('#hc-take').waitFor();
      assert.equal(await raw(),saved,'Opening the reader cannot mark a take or approve the draft');
      await hc('exitRead').click();
      await hc('studio').click();
      await action('hooks').click();
      await hook.fill('What if my paycheque lands after the mortgage comes out?');
      await action('rehearse').click();
      await review();
      const newer=JSON.parse(saved);
      newer.videos[0].title='Revised in another tab';
      await page.evaluate(s=>localStorage.setItem('herald:v1',s),JSON.stringify(newer));
      await commit();
      assert.match(await root.locator('#hs-message').innerText(),/newer Herald/);
      assert.deepEqual(JSON.parse(await raw()),newer,'Refuse to overwrite newer records');
    }
    assert.deepEqual(errors,[]);
    console.log('Passed Script Studio',engine.name(),width);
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

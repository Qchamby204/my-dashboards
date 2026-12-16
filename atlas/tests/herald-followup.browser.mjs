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
  const page=await browser.newPage({viewport:{width,height:852},reducedMotion:'reduce',colorScheme:width===320?'dark':'light'});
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
  const flow=page.locator('#hf');
  const tab=name=>flow.locator('[data-hf-tab="'+name+'"]');
  const action=name=>flow.locator('[data-hf="'+name+'"]');
  const count=name=>flow.locator('[data-hf-count="'+name+'"]');
  const keyword=flow.locator('#hf-keyword');
  const capture=async(name,anchor=flow)=>{
    await page.evaluate(()=>document.fonts.ready);
    if(anchor)await anchor.evaluate(el=>{
      const bar=document.querySelector('.appbar');
      const offset=Math.max(78,(bar?.getBoundingClientRect().height||0)+14);
      window.scrollBy({top:el.getBoundingClientRect().top-offset,behavior:'instant'});
    });
    await page.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-flow-'+name+'.png'});
    if(!anchor)return;
    const overflow=await flow.evaluate(el=>[el,...el.querySelectorAll('button,select,h2,h3,summary,input,textarea')]
      .filter(n=>n.clientWidth&&(n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left< -1||
        (!n.matches('input,textarea')&&n.scrollWidth>n.clientWidth+2)))
      .slice(0,6).map(n=>[n.nodeName,n.className,n.clientWidth,n.scrollWidth]));
    assert.deepEqual(overflow,[],'overflow on '+name+' '+JSON.stringify(overflow));
  };
  try{
    await page.goto(url+'#campaigns');
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await page.locator('[data-hc=pilot]').click();
    const pilot=await raw();
    const original=validateHeraldRecords(JSON.parse(pilot));
    assert.equal(original.videos.length,1);
    const clip=original.videos[0].campaign;
    assert.doesNotMatch(clip.cta,/CPPMAP/);
    await page.goto(url+'?fixture=map#follow-up');
    await tab('offer').waitFor();
    await keyword.waitFor();
    assert.equal(await keyword.inputValue(),'CPPMAP');
    assert.equal(await flow.locator('#hf-resource').inputValue(),'Retirement Income Map');
    assert.match(await flow.locator('#hf-delivery').inputValue(),/Expected CPP payment/i);
    await capture('offer');
    assert.equal(await raw(),pilot,'Suggested copy must not update the saved campaign on open');

    await action('preview').click();
    const sheet=page.locator('#hm-map[open]');
    await sheet.waitFor();
    assert.match(await sheet.innerText(),/retirement income map/i);
    assert.equal(await sheet.locator('tbody tr').count(),6);
    assert.ok(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'Worksheet overflows the dialog');
    await capture('worksheet',null);
    const contrast=await sheet.evaluate(el=>{
      const luminance=colour=>colour.match(/[0-9.]+/g).slice(0,3).map(num=>+num/255)
        .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
      const a=luminance(getComputedStyle(el.querySelector('thead th')).color);
      const b=luminance(getComputedStyle(el).backgroundColor);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    });
    assert.ok(contrast>=4.5,'Worksheet header contrast '+contrast);
    if(width===1280){
      // Check the print action and stylesheet without opening a system print dialog.
      await page.evaluate(()=>{window.print=()=>{window.printRequested=true;};});
      await sheet.locator('[data-hm=print]').click();
      assert.equal(await page.evaluate(()=>window.printRequested),true);
      await page.emulateMedia({media:'print'});
      const paper=page.locator('#hm-paper');
      await paper.waitFor();
      assert.equal(await flow.isVisible(),false,'Do not include campaign data in the printout');
      assert.match(await paper.innerText(),/Expected CPP payment/i);
      await page.emulateMedia({media:'screen'});
    }
    await page.keyboard.press('Escape');
    await sheet.waitFor({state:'hidden'});
    await page.locator('#hm-paper').waitFor({state:'detached'});
    assert.equal(await raw(),pilot,'Preview must be read-only');

    await keyword.fill('X');
    await keyword.blur();
    if(await action('apply').isEnabled()){
      await action('apply').click();
      assert.ok(await keyword.evaluate(el=>!el.validity.valid||el.getAttribute('aria-invalid')==='true')||
        /too short|at least|letters|characters|longer/i.test(await flow.innerText()),'Explain invalid keywords');
    }
    assert.equal(JSON.parse(await raw()).videos[0].campaign.cta,clip.cta,'Invalid keyword must not reach the script');
    await keyword.fill('CPPMAP');
    await action('apply').click();
    const applied=await raw();
    const updated=validateHeraldRecords(JSON.parse(applied));
    assert.equal(updated.videos.length,1);
    const video=updated.videos[0];
    assert.equal(video.id,original.videos[0].id);
    assert.match(video.campaign.cta,/CPPMAP/);
    assert.equal(video.script,original.videos[0].script);
    assert.equal(video.campaign.clip2,clip.clip2);

    await tab('practice').click();
    await action('near').click();
    await action('restart').click();
    await action('start').click();
    await action('no').click();
    await action('restart').click();
    await action('start').click();
    await action('yes').click();
    const prompt=await flow.innerText();
    await action('invalid').click();
    assert.notEqual(await flow.innerText(),prompt,'Invalid email must give feedback and allow retry');
    await action('valid').click();
    await action('skip').waitFor();
    await capture('practice',tab('practice'));
    await action('consent').click();
    await action('restart').waitFor();
    await capture('complete',action('restart').locator('..').locator('..').locator('.hf-preview'));
    await action('restart').click();
    await action('start').click();
    await action('yes').click();
    await action('valid').click();
    await action('skip').click();
    await action('restart').waitFor();
    assert.equal(await raw(),applied,'Practice replies must never change the campaign, totals or leads');

    await tab('track').click();
    const totals={total0:'5',delivered:'3',total1:'1'};
    for(const [key,value] of Object.entries(totals))await count(key).fill(value);
    const saved=await raw();
    const tracked=validateHeraldRecords(JSON.parse(saved));
    assert.deepEqual(tracked.leads,[]);
    assert.equal(String(tracked.videos[0].campaign.total0),'5');
    assert.equal(String(tracked.videos[0].campaign.total1),'1');
    await page.reload();
    await tab('track').click();
    for(const [key,value] of Object.entries(totals))assert.equal(await count(key).inputValue(),value);
    await capture('track',tab('track'));
    assert.equal(await raw(),saved,'Reopening Track must preserve the saved record');
    if(width===393){
      // This entire review and check-off uses the isolated local fixture only.
      const hc=name=>page.locator('#hc [data-hc="'+name+'"]').first();
      const field=k=>page.locator('[data-hc-field="'+k+'"]');
      const state=async()=>JSON.parse(await raw()).videos[0];
      await flow.locator('#hf-day').fill('2020-01-01');
      await flow.locator('#hf-day').blur();
      await hc('all').click();
      assert.match(await hc('resume').innerText(),/Review follow-up/);
      await hc('resume').click();
      await action('done').click();
      assert.equal((await state()).campaign.followDay,'');
      await hc('report').click();
      assert.equal(await field('total0').inputValue(),'5');
      await hc('followUp').click();
      assert.equal(await tab('track').getAttribute('aria-pressed'),'true');
      await tab('offer').click();
      await hc('openReview').click();
      await field('cut').fill('Local sample');
      await field('ref').fill('TEST ONLY');
      await page.locator('[data-hc-check="verified"]').check();
      await hc('confirm').click();
      assert.equal((await state()).status,'approved');
      await hc('followUp').click();
      await tab('practice').click();
      await action('verify').click();
      assert.ok((await state()).campaign.followTest.day);
      assert.equal((await state()).status,'approved');
      await tab('track').click();
      await count('handled').fill('0');
      assert.equal((await state()).status,'approved');
      await tab('offer').click();
      await keyword.fill('CPPMAP2');
      await action('apply').click();
      assert.equal((await state()).campaign.review.outdated,true);
      assert.equal((await state()).campaign.followTest,undefined);
      await action('detach').click();
      assert.equal((await state()).campaign.cta,clip.cta);
      assert.equal((await state()).campaign.total0,'5');
    }
    assert.deepEqual(errors,[]);
    console.log('Passed follow-up dashboard',engine.name(),width);
  }catch(e){
    await capture('failed',null).catch(()=>{});
    console.error((await page.locator('body').innerText()).slice(0,1100));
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

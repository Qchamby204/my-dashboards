import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {extname} from 'node:path';
import {validateHeraldRecords} from '../herald-records.mjs';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
await mkdir('herald-previews',{recursive:true});
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!/^\/(the-herald\.html|shared\/[\w/-]+\.(js|css|png|ttf))$/.test(path)){res.writeHead(404);res.end();return;}
  try{
    const page=await readFile('.'+path);
    res.setHeader('Content-Type',({'.css':'text/css','.js':'text/javascript','.html':'text/html','.png':'image/png','.ttf':'font/ttf'})[extname(path)]);
    res.end(page);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port;
try{
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
 for(const width of [393,1280,320]){
  const p=await browser.newPage({viewport:{width,height:852},reducedMotion:'reduce',colorScheme:width===320?'dark':'light'});
  p.setDefaultTimeout(18000);
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await p.route('https://qchamby204.github.io/my-dashboards/**',r=>r.fulfill({path:new URL(r.request().url()).pathname.replace('/my-dashboards/',''),headers:{'access-control-allow-origin':'*'}}).catch(()=>r.abort()));
  const click=async act=>p.locator('[data-hc="'+act+'"]').first().click();
  const page=i=>p.locator('.hc-nav [data-index="'+i+'"]').click();
  const input=k=>p.locator('[data-hc-field="'+k+'"]');
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('herald:v1')));
  const capture=async name=>{
   await p.evaluate(()=>document.fonts.ready);
   await p.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-'+name+'.png'});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+name);
  };
  try{
   await p.goto(url+'/the-herald.html');
   await p.waitForFunction(()=>!!window.HeraldImprovements);
   await capture('landing');
   assert.deepEqual(await p.locator('.hc-week-totals strong').allTextContents(),['0 / 1','0 / 2','0 / 1']);
   assert.ok((await p.locator('.hc-week [data-hc="all"]').boundingBox()).y<280);
   await click('pilotInfo');await p.waitForSelector('[data-hc="pilot"]');
   await click('back');
   await p.getByRole('button',{name:'Write a script',exact:true}).click();
   await p.fill('#nv-title','Keep this record');
   await p.fill('#nv-script','Original content');
   await p.getByRole('button',{name:'Add to vault',exact:true}).click();
   const before=await state();
   await click('pickSource');
   assert.equal(await p.locator('#hc-source').inputValue(),before.videos[0].id);
   assert.deepEqual(await state(),before);
   await click('back');
   await click('all');await capture('home');
   await p.reload();await p.waitForSelector('[data-hc="pilot"]');
   assert.equal(await p.locator('.hc-head').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(17, 36, 42)');
   assert.ok(await p.locator('.hc-eyebrow').evaluate(el=>el.offsetHeight<=52),'wrapped campaign label');
   assert.deepEqual(await state(),before);
   await click('pilot');await capture('brief');
   assert.equal((await state()).videos.length,2);
   await input('views').fill('500');await input('followers').fill('100');
   assert.match(await p.locator('#hc-ratios').innerText(),/^Outlier/);
   await page(1);await capture('hooks');
   await p.locator('[data-hc-check="pick1"]').click();
   assert.equal(await p.locator('[data-hc-check="pick1"]').isChecked(),false);
   await p.locator('[data-hc-check="pick0"]').uncheck();
   await p.locator('[data-hc-check="pick1"]').check();
   await page(2);await capture('scripts');
   await click('read');await capture('reader');
   await click('filmSize');await click('filmSpeed');await click('filmPlay');
   assert.equal(await p.locator('[data-hc="filmPlay"]').innerText(),'Pause');
   await p.waitForFunction(()=>document.querySelector('.hc-reading').scrollTop>0);
   await p.locator('.hc-reading').dispatchEvent('pointerdown');
   assert.equal(await p.locator('[data-hc="filmPlay"]').innerText(),'Play');
   await click('filmDone');await click('nextTake');
   assert.match(await p.locator('.hc-reading').innerText(),/break-even/);
   await click('exitRead');await click('read');
   assert.match(await p.locator('.hc-reading').innerText(),/break-even/);
   await click('previous');
   assert.equal(await p.locator('[data-hc="filmDone"]').getAttribute('aria-pressed'),'true');
   await click('exitRead');await page(3);await capture('review');
   await p.selectOption('[data-hc-stage]','published');
   assert.equal((await state()).videos[1].status,'draft');
   await input('cut').fill('Sample 1');await input('ref').fill('TEST ONLY');
   await p.locator('[data-hc-check="verified"]').check();
   assert.equal(await p.locator('.hc-slot').count(),4);
   await p.locator('#hc-planner').scrollIntoViewIfNeeded();await capture('calendar-preview');
   await input('anchor').fill('2099-12-28');
   await click('planFill');
   assert.equal(await input('plan1').inputValue(),'2099-12-29');
   assert.equal(await input('plan2').inputValue(),'2100-01-01');
   assert.equal(await input('ref').inputValue(),'TEST ONLY');
   assert.ok(await p.locator('[data-hc-check="verified"]').isChecked());
   assert.equal((await state()).videos[1].status,'draft');
   await p.locator('#undoToast button').click();
   assert.equal(await input('plan1').inputValue(),'');
   assert.equal(await input('ref').inputValue(),'TEST ONLY');
   await click('confirm');
   assert.equal((await state()).videos[1].status,'approved');
   const today=await input('live0').getAttribute('max');
   for(const key of ['plan0','plan1','plan2','plan3'])await input(key).fill(today);
   assert.equal(await p.locator('#season .scell').nth(2).locator('.v').innerText(),'4');
   await p.evaluate(()=>go('vault'));await capture('today');
   assert.equal(await p.locator('.hc-latest span').innerText(),'Check publication');
   assert.deepEqual(await p.locator('.hc-week-totals strong').allTextContents(),['0 / 1','0 / 2','0 / 1']);
   await click('resume');await page(3);
   await click('liveToday');
   await p.selectOption('[data-hc-stage]','draft');
   assert.equal((await state()).videos[1].publishedDay,today);
   for(const key of ['live1','live2','live3'])await input(key).fill(today);
   await page(4);await capture('results');
   assert.equal(await input('views1').isEnabled(),false);
   await input('baseline').fill('100 '.repeat(20));await input('posted1').fill('2020-01-01T12:00');await input('views1').fill('300');
   assert.match(await p.locator('#hc-trial1').innerText(),/3.00×/);
   const saved=await state();validateHeraldRecords(saved);
   assert.deepEqual(saved.videos[0],before.videos[0]);
   await p.reload();await click('resume');await page(3);
   assert.equal(await input('live3').inputValue(),today);
   await p.evaluate(()=>go('cadence'));
   assert.deepEqual(await p.locator('.hc-stats strong').allTextContents(),['1 / 1','2 / 2','1 / 1']);
   await p.evaluate(()=>go('calendar'));
   assert.equal(await p.evaluate(day=>schedOn(day).length,today),4);
   await p.evaluate(()=>go('vault'));await capture('vault');
   assert.deepEqual(await p.locator('.hc-week-totals strong').allTextContents(),['1 / 1','2 / 2','1 / 1']);
   await click('resume');
   await page(2);await input('intro').fill('Revised wording');
   assert.equal((await state()).videos[1].campaign.review.outdated,true);
   assert.equal((await state()).videos[1].publishedDay,today);
   await p.evaluate(()=>go('vault'));
   await p.locator("select[data-herald-switch]").selectOption(saved.videos[1].id);
   await p.locator('select[data-herald-stage="'+saved.videos[1].id+'"]').first().selectOption('scheduled');
   assert.equal((await state()).videos[1].status,'published');
   await p.waitForSelector('[data-hc-stage]');
   await click('all');await p.locator('#hc-source').evaluate(el=>el.closest('details').open=true);
   await click('from');
   assert.equal((await state()).videos[2].script,'Original content');
   assert.deepEqual((await state()).videos[0],before.videos[0]);
   await p.getByText('Draft the campaign with AI',{exact:true}).click();
   await input('draftPaste').fill(JSON.stringify({episode:'Do not replace',linkedin:'Sample post',hooks:Array.from({length:9},(_,i)=>'Opening '+i)}));
   await click('draftPreview');await capture('preview');
   assert.equal((await state()).videos[2].campaign.linkedin,undefined);
   await click('draftApply');
   assert.equal((await state()).videos[2].script,'Original content');
   assert.equal((await state()).videos[2].campaign.linkedin,'Sample post');
   assert.deepEqual(errors,[]);
   console.log('Passed',engine.name(),width);
  }catch(e){await capture('failed').catch(()=>{});console.error((await p.locator('body').innerText()).slice(0,600));throw e;}
  finally{await p.close();}
 }
 }finally{await browser.close();}
}
}finally{server.close();}

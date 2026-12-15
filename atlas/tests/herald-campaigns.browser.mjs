import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {extname} from 'node:path';
import {validateHeraldRecords} from '../herald-records.mjs';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const snapshot=JSON.parse(await readFile('shared/herald-ideas.json','utf8'));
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
  await p.route('https://raw.githubusercontent.com/Qchamby204/my-dashboards/herald-discovery-data/ideas.json*',r=>r.abort());
  const click=async act=>p.locator('[data-hc="'+act+'"]').first().click();
  const page=i=>p.locator('.hc-nav [data-index="'+i+'"]').click();
  const input=k=>p.locator('[data-hc-field="'+k+'"]');
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('herald:v1')));
  const capture=async name=>{
   await p.evaluate(()=>document.fonts.ready);
   await p.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-'+name+'.png'});
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?
    [...document.querySelectorAll('#view *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(el=>[el.tagName,el.id,el.className,el.getBoundingClientRect().right]):null);
   assert.equal(overflow,null,'overflow '+name+' '+JSON.stringify(overflow));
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
   // Public feed offline. Freeze time at the bundled scan so the age filter remains deterministic.
   await p.clock.setFixedTime(new Date(snapshot.checked));
   const original=await state();
   const idea=action=>p.locator('[data-idea="'+action+'"]').first();
   const cards=p.locator('#hd-list article'),firstIdea=cards.first();
   const oasLink='#hd-list article a[href="https://www.youtube.com/watch?v=rchsi07DQU8"]';
   await p.evaluate(()=>go('vault'));
   const preview=p.locator('.hc-week .hd-link').filter({hasText:'19.58×'});
   await preview.waitFor();await capture('discovery-home');
   await preview.click();
   assert.equal(new URL(p.url()).hash,'#ideas');
   await p.waitForSelector('#hd-list [data-idea="build"]');
   await capture('discovery');
   await firstIdea.locator('summary').first().click();
   assert.match(await firstIdea.innerText(),/Old Age Security|OAS/);
   await firstIdea.scrollIntoViewIfNeeded();
   await capture('discovery-expanded');
   assert.deepEqual(await state(),original,'browsing ideas must leave records untouched');
   await firstIdea.locator('[data-idea="hide"]').click();
   await p.reload();await p.waitForSelector('#hd-list [data-idea="build"]');
   assert.equal(await p.locator(oasLink).count(),0,'hidden source returned to Picks on reload');
   await idea('hidden').click();
   assert.equal(await cards.count(),1);
   await firstIdea.locator('summary').first().click();
   await p.locator(oasLink).waitFor();
   await firstIdea.locator('[data-idea="restore"]').click();
   await idea('picks').click();
   await idea('all').click();
   await p.selectOption('#hd-source',{label:'Canada Retirement Plans'});
   const credits=await cards.locator('.hd-credit').allTextContents();
   assert.ok(credits.length>1&&credits.every(text=>text.includes('Canada Retirement Plans')),'unexpected source in filtered results');
   await capture('discovery-filtered');
   await idea('picks').click();
   assert.equal(await p.locator(oasLink).count(),1,'restored source missing from Picks');
   assert.deepEqual((await state()).videos,original.videos,'hiding or restoring an idea must not edit a campaign');
   await firstIdea.locator('[data-idea="save"]').click();
   assert.deepEqual((await state()).videos,original.videos,'saving an idea must not create a draft');
   await p.reload();await idea('saved').click();
   await p.waitForSelector('#hd-list [data-idea="build"]');
   assert.equal(await p.locator('#hd-list article').count(),1);
   await firstIdea.locator('[data-idea="build"]').click();
   await input('source').waitFor();
   const built=await state();validateHeraldRecords(built);
   assert.equal(built.videos.length,original.videos.length+1);
   assert.deepEqual(built.videos.slice(0,-1),original.videos);
   const draft=built.videos.at(-1),campaign=draft.campaign;
   assert.equal(draft.status,'draft');
   assert.ok(campaign.discoveryId);
   assert.equal(campaign.source,'https://www.youtube.com/watch?v=rchsi07DQU8');
   assert.equal(campaign.creator,'Canada Retirement Plans');
   assert.equal(await input('evidence').inputValue(),'');
   assert.ok(!campaign.review?.checked);
   assert.match(await p.locator('#hc-ratios').innerText(),/^Outlier.*19\.58× median/);
   assert.ok(campaign.add&&campaign.change&&campaign.pushback);
   await p.evaluate(()=>go('vault'));await click('ideas');await idea('saved').click();
   await firstIdea.locator('[data-idea="build"]').click();
   await input('source').waitFor();
   assert.equal(await input('source').inputValue(),campaign.source);
   assert.deepEqual((await state()).videos,built.videos,'reopening a source must reuse its campaign');
   await click('previewPack');
   await p.locator('#hc-kit-detail summary').first().click();
   await capture('draft-preview');
   assert.deepEqual((await state()).videos,built.videos,'preview must not change the draft');
   await click('fillPack');
   const withPack=(await state()).videos.at(-1);
   assert.equal(withPack.campaign.picks.length,3);
   assert.ok(withPack.campaign.evidence.includes('recovery-tax.html'));
   assert.equal(withPack.status,'draft');
   assert.equal(withPack.campaign.source,campaign.source);
   assert.ok(withPack.script.length>500);
   await p.locator('#hc-added button').click();
   assert.deepEqual((await state()).videos,built.videos,'undo restores original fields');
   await input('takeaway').fill('Keep this wording.');
   await click('previewPack');await click('fillPack');
   assert.equal((await state()).videos.at(-1).campaign.takeaway,'Keep this wording.');
   await page(2);await capture('prepared');


   // A manual review works even if no local video is selected.
   await page(2);
   const editAction=op=>p.locator('#hc [data-edit="'+op+'"]').first().click();
   await editAction('open');
   const editTime=p.locator('#hc-edit-time'),editText=p.locator('#hc-edit-text');
   const editSample='Keep captions clear of my face.';
   await editTime.fill('00:65');await editText.fill(editSample);await editAction('add');
   assert.match(await p.locator('#hc-edit-status').innerText(),/minutes and seconds/);
   await editTime.fill('00:14');await editAction('add');
   assert.equal((await state()).videos.at(-1).campaign.editLog.at(-1).sec,14);
   await p.locator('#hc-edit-list').scrollIntoViewIfNeeded();
   await capture('editor-notes');
   await editAction('rule');
   assert.ok((await state()).heraldEditRules.includes(editSample));
   assert.equal(await p.locator('#hc-edit [data-edit="rule"]').count(),0);
   await editAction('toggle');
   assert.equal((await state()).videos.at(-1).campaign.editLog.at(-1).done,true);
   await page(1);await page(2);
   assert.match(await p.locator('#hc-edit-list').innerText(),/Reopen/);
   await editAction('toggle');
   assert.equal((await state()).videos.at(-1).campaign.editLog.at(-1).done,false);
   assert.ok((await input('rules').inputValue()).includes(editSample));
   if(engine.name()==='chromium'&&width===393){
    // 18 seconds of solid colour, generated with ffmpeg's colour filter. No device file is used.
    const sample=Buffer.from('GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAV3EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggEjTbuMU6uEHFO7a1OsggVh7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjEuNy4xMDNXQYxMYXZmNjEuNy4xMDNEiYhA0ZQAAAAAABZUrmvIrgEAAAAAAAA/14EBc8WIXT/w/QhCaK+cgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4Q7msoA4JCwgYC6gUiagQJVsIRVuYEBElTDZ/tzc59jwIBnyJlFo4dFTkNPREVSRIeMTGF2ZjYxLjcuMTAzc3PWY8CLY8WIXT/w/QhCaK9nyKFFo4dFTkNPREVSRIeUTGF2YzYxLjE5LjEwMSBsaWJ2cHhnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjE4LjAwMDAwMDAwMAAfQ7Z1QUzngQCjzYEAAIDQBACdASqAAEgAAEcIhYWImYSIAgICdaoD+AIGpxtPqb3EXlgGupvcReWAa6m9wuD++2iX/0mzxNnibPkkf/tH37R9+0ff+0Ego7CBA+gA8QIABRCsABgAGOf0DAAFi1gVawKtYFWsCAD+6mX5zw8zw8zFv/CrcMQydACjsIEH0ADxAgAFEKwAGAAY5/QMAAWLWBVrAq1gVawIAP7qZfnPDzPDzMW/8KtwxDJ0AKOwgQu4APECAAUQrAAYABjn9AwABYtYFWsCrWBVrAgA/upl+c8PM8PMxb/wq3DEMnQAo7CBD6AA8QIABRCsABgAGOf0DAAFi1gVawKtYFWsCAD+6mX5zw8zw8zFv/CrcMQydACjsIETiADxAgAFEKwAGAAY5/QMAAWLWBVrAq1gVawIAP7qZfnPDzPDzMW/8KtwxDJ0AB9DtnVBMOeCF3CjsIEAAADxAgAFEKwAGAAY5/QMAAWLWBVrAq1gVawIAP7qZfnPDzPDzMW/8KtwxDJ0AKOwgQPoAPECAAUQrAAYABjn9AwABYtYFWsCrWBVrAgA/upl+c8PM8PMxb/wq3DEMnQAo7CBB9AA8QIABRCsABgAGOf0DAAFi1gVawKtYFWsCAD+6mX5zw8zw8zFv/CrcMQydACjsIELuADxAgAFEKwAGAAY5/QMAAWLWBVrAq1gVawIAP7qZfnPDzPDzMW/8KtwxDJ0AKOwgQ+gAPECAAUQrAAYABjn9AwABYtYFWsCrWBVrAgA/upl+c8PM8PMxb/wq3DEMnQAo7CBE4gA8QIABRCsABgAGOf0DAAFi1gVawKtYFWsCAD+6mX5zw8zw8zFv/CrcMQydAAfQ7Z1QTDngi7go7CBAAAA8QIABRCsABgAGOf0DAAFi1gVawKtYFWsCAD+6mX5zw8zw8zFv/CrcMQydACjsIED6ADxAgAFEKwAGAAY5/QMAAWLWBVrAq1gVawIAP7qZfnPDzPDzMW/8KtwxDJ0AKOwgQfQAPECAAUQrAAYABjn9AwABYtYFWsCrWBVrAgA/upl+c8PM8PMxb/wq3DEMnQAo7CBC7gA8QIABRCsABgAGOf0DAAFi1gVawKtYFWsCAD+6mX5zw8zw8zFv/CrcMQydACjsIEPoADxAgAFEKwAGAAY5/QMAAWLWBVrAq1gVawIAP7qZfnPDzPDzMW/8KtwxDJ0AKOwgROIAPECAAUQrAAYABjn9AwABYtYFWsCrWBVrAgA/upl+c8PM8PMxb/wq3DEMnQAHFO7a5G7j7OBALeK94EB8YIBo/CBAw==','base64');
    await p.setInputFiles('#hc-edit-file',{name:'sample.webm',mimeType:'video/webm',buffer:sample});
    await p.waitForSelector('[data-edit="stamp"]:visible');
    await editAction('seek');
    await p.waitForFunction(()=>Math.abs(document.querySelector('#hc-edit video').currentTime-14)<.5);
    await editAction('stamp');assert.equal(await editTime.inputValue(),'00:14');
    assert.ok(!JSON.stringify(await state()).includes('sample.webm'));
    await editAction('close');assert.equal(await p.locator('#hc-edit video').getAttribute('src'),null);
   }
   await click('all');
   await p.selectOption('#hc-library',{index:1});
   await p.locator('#hc-library-preview').scrollIntoViewIfNeeded();
   await capture('library');
   await click('libraryOpen');
   assert.equal((await state()).videos.at(-1).campaign.creator,'Herald draft library');
   const fromLibrary=(await state()).videos.at(-1);
   assert.equal(fromLibrary.status,'draft');
   assert.equal(fromLibrary.campaign.hooks.length,9);
   assert.ok(fromLibrary.script.length>500);
   await click('all');await p.selectOption('#hc-library',{index:1});await click('libraryOpen');
   assert.equal((await state()).videos.at(-1).id,fromLibrary.id);


   await page(2);
   const savedBefore=await state();
   const work=key=>p.locator('#ha [data-ha="'+key+'"]').first();
   await click('assemble');
   await p.waitForSelector('#ha:not([hidden])');
   await capture('assembly');
   assert.equal(await p.locator('#ha [data-file]').count(),5);
   assert.ok(await work('build').isDisabled());
   await p.check('#ha-combined');assert.ok(await p.locator('[data-slot="cta"]').isHidden());
   await p.uncheck('#ha-combined');
   await p.locator('#ha-captions').scrollIntoViewIfNeeded();await capture('assembly-options');
   if(engine.name()==='chromium'&&width===393){
    // A generated 0.92 s teal WebM with a 350 Hz tone.
    const footage=Buffer.from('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','base64');
    for(const slot of ['body','cta','hook0','hook3']){
      await p.setInputFiles('[data-file="'+slot+'"]',{name:slot+'.webm',mimeType:'video/webm',buffer:footage});
      await p.waitForSelector('[data-slot="'+slot+'"] details:not([hidden])',{state:'attached'});
    }
    const body=p.locator('#ha [data-slot="body"]');
    await body.locator('summary').click();
    await body.locator('.ha-in').fill('4');assert.ok(await work('build').isDisabled());
    await body.locator('.ha-in').fill('0.15');
    await body.scrollIntoViewIfNeeded();await capture('assembly-trim');
    await p.selectOption('#ha-captions','lower');
    assert.equal(await work('build').innerText(),'Make 2 videos');
    await work('build').click();
    await p.locator('.ha-result').nth(1).waitFor({timeout:25000});
    assert.equal(await p.locator('.ha-result .ha-download[href^="blob:"]').count(),2);
    assert.equal(await p.locator('.ha-result [download$=".srt"]').count(),2);
    await p.locator('.ha-result').first().evaluate(el=>el.scrollIntoView({block:'start'}));
    await capture('assembly-output');
    await work('review').click();
    assert.equal(await p.inputValue('#hc-edit-target'),'Clip 1 · Pain 1');
    await p.waitForSelector('#hc-edit [data-edit="stamp"]:visible');
    await click('assemble');
    assert.equal(await p.locator('.ha-result').count(),2);
    await work('clear').click();await work('keep').click();
    assert.equal(await p.locator('.ha-result').count(),2);
    await work('clear').click();await work('discard').click();
    assert.equal(await p.locator('.ha-result').count(),0);
    assert.ok(await work('build').isDisabled());
   }
   await work('back').click();
   assert.ok(await p.locator('#ha').isHidden());
   assert.deepEqual(await state(),savedBefore);

   assert.deepEqual(errors,[]);
   console.log('Passed',engine.name(),width);
  }catch(e){await capture('failed').catch(()=>{});console.error((await p.locator('body').innerText()).slice(0,600));throw e;}
  finally{await p.close();}
 }
 }finally{await browser.close();}
}
}finally{server.close();}

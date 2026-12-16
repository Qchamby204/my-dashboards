import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {extname} from 'node:path';
import {footage} from './herald-video.fixture.mjs';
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
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin===new URL(url).origin)return r.continue();
    if(u.origin==='https://qchamby204.github.io'&&u.pathname.startsWith('/my-dashboards/shared/')){
      return r.fulfill({path:u.pathname.slice('/my-dashboards/'.length),headers:{'access-control-allow-origin':'*'}}).catch(()=>r.abort());
    }
    return r.abort();
  });
  const raw=()=>page.evaluate(()=>localStorage.getItem('herald:v1'));
  const root=page.locator('#ha'),panel=root.locator('#hf-cut'),importer=root.locator('#ha-import');
  const cut=op=>root.locator('[data-hfcut="'+op+'"]');
  const media=op=>importer.locator('[data-hi="'+op+'"]');
  const results=root.locator('.ha-result');
  const expected=['hook0','hook3','hook6','body','cta'];
  const files=expected.map((_,i)=>({name:'IMG_010'+i+'.webm',mimeType:'video/webm',buffer:footage}));
  const launch=()=>importer.locator('#hi-files').setInputFiles(files);
  const trims=()=>root.locator('.ha-row').evaluateAll(rows=>rows.map(row=>[
    row.querySelector('.ha-in').value,row.querySelector('.ha-out').value
  ]));
  const capture=async(name,anchor)=>{
    await page.evaluate(()=>document.fonts.ready);
    if(anchor)await anchor.evaluate(el=>{
      const bar=document.querySelector('.appbar')?.getBoundingClientRect().height||0;
      window.scrollBy({top:el.getBoundingClientRect().top-Math.max(84,bar+14),behavior:'instant'});
    });
    await page.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-first-cut-'+name+'.png'});
    if(!anchor)return;
    const overflow=await root.evaluate(el=>[el,...el.querySelectorAll('#ha-import,#hf-cut,.ha-result,button,select,h1,h2,h3,summary')]
      .filter(n=>n.clientWidth&&(n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left< -1||
        !n.matches('select')&&n.scrollWidth>n.clientWidth+2))
      .slice(0,6).map(n=>[n.nodeName,n.id,n.className,n.clientWidth,n.scrollWidth]));
    assert.deepEqual(overflow,[],'overflow on '+name+' '+JSON.stringify(overflow));
  };
  try{
    await page.goto(url+'#campaigns');
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await page.locator('[data-hc=pilot]').first().click();
    const draft=await raw(),campaign=validateHeraldRecords(JSON.parse(draft)).videos[0].campaign;
    assert.deepEqual(campaign.picks,[0,3,6]);
    await page.locator('.hc-nav [data-index="2"]').click();
    await page.locator('[data-hc=assemble]').first().click();
    await importer.waitFor();
    await capture('start',root);
    assert.equal(await raw(),draft);
    await page.goto(url+'?test=editing#editing');
    await page.waitForFunction(()=>!!window.HeraldImprovements);
    await importer.waitFor();
    assert.equal(await raw(),draft,'Opening the editor directly must leave the saved campaign unchanged');
    await launch();
    const row=i=>importer.locator('[data-hi-row="'+i+'"]');
    await row(0).waitFor();
    assert.deepEqual(await Promise.all(expected.map((_,i)=>row(i).inputValue())),expected);
    await capture('import',importer);
    await row(1).selectOption('hook0');
    assert.ok(await media('apply').isDisabled(),'Two files cannot claim one take');
    await row(1).selectOption('hook3');
    assert.ok(await media('apply').isEnabled());
    await media('cancel').click();
    assert.equal(await root.locator('.ha-row>details:not([hidden])').count(),0,'Cancel does not attach footage');

    // Linux WebKit lacks a reliable WebM encoder. Exercise actual rendering once in Chromium.
    if(engine.name()==='chromium'&&width===393){
      await launch();
      await media('apply').click();
      for(const [i,slot] of expected.entries()){
        const target=root.locator('[data-slot="'+slot+'"]');
        await target.locator(':scope>details:not([hidden])').waitFor({state:'attached'});
        assert.ok((await target.locator('.ha-meta').innerText()).includes(files[i].name));
      }
      const before=await trims();
      await capture('loaded',panel);
      await cut('scan').click();
      await page.waitForSelector('#hf-cut [data-hfcut=apply]:enabled');
      await capture('suggestions',panel);
      assert.deepEqual(await trims(),before,'Scanning must leave the original clips unchanged');
      await cut('apply').click();
      const clean=await trims();
      assert.ok(clean.length===5&&clean.every(([a,b])=>+a>.25&&+b>+a&&+b<1.8),'Trim the quiet edges on all five clips');
      await cut('undo').click();
      assert.deepEqual(await trims(),before,'Undo restores every original trim');
      await cut('apply').click();
      assert.deepEqual(await trims(),clean);
      const lead=panel.locator('#hf-lead');
      assert.equal(await lead.inputValue(),'hook0');
      await lead.selectOption('hook3');
      assert.ok(await panel.locator('#hf-brand').isChecked());
      await capture('ready',panel);
      await cut('first').click();
      await cut('rest').waitFor({timeout:25000});
      assert.equal(await results.count(),1,'Only the chosen opening should render before review');
      assert.equal(await results.first().getAttribute('data-result'),'hook3');
      assert.equal(await root.locator('#ha-captions').inputValue(),'brand');
      const preview=await results.first().locator('.ha-download').getAttribute('href');
      await capture('review',results.first());
      await cut('rest').click();
      await results.nth(2).waitFor({timeout:30000});
      assert.equal(await results.count(),3);
      assert.equal(await root.locator('[data-result=hook3] .ha-download').getAttribute('href'),preview,
        'Making the other variants must keep the first export intact');
      await capture('complete',panel);
      const common=[campaign.intro,campaign.point1,campaign.point2,campaign.point3,campaign.cta];
      for(const i of campaign.picks){
        const result=root.locator('[data-result=hook'+i+']');
        assert.match(await result.locator('p').first().innerText(),/Editorial style/);
        assert.match(await result.locator('.ha-download').getAttribute('href'),/^blob:/);
        const srt=result.locator('[download$=".srt"]');
        const [download]=await Promise.all([page.waitForEvent('download'),srt.click()]);
        const text=await readFile(await download.path(),'utf8');
        assert.ok(text.startsWith('1\n00:00:00,000 --> '));
        const script=text.trim().split(/\r?\n\r?\n/).map(cue=>cue.split(/\r?\n/).slice(2).join(' ')).join(' ');
        assert.equal(script,[campaign.hooks[i],...common].join(' '),'Each video has its own opening and the same shared footage');
      }
    }
    assert.equal(await raw(),draft,'Import, clean-up and rendering cannot change review or publication records');
    assert.deepEqual(errors,[]);
    console.log('Passed first cut',engine.name(),width);
  }catch(error){
    await capture('failed',null).catch(()=>{});
    console.error((await root.innerText({timeout:1500}).catch(()=>'' )).slice(-2300));
    throw error;
  }finally{await page.close();}
}
try{
  for(const engine of engines){
    const browser=await engine.launch();
    try{for(const width of [393,320,1280])await check(engine,browser,width);}
    finally{await browser.close();}
  }
}finally{server.close();}

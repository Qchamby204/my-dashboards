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
async function seedTrials(page){
  await page.evaluate(()=>{
    const data=JSON.parse(localStorage.getItem('herald:v1'));
    const ago=hours=>new Date(Date.now()-hours*3600000).toISOString();
    const campaign=(id,title,days,hook,views,opening)=>{
      const story=JSON.parse(JSON.stringify(data.videos[0]));
      const c=story.campaign;
      const day=ago(days*24).slice(0,10);
      Object.assign(story,{id,title,status:'published',publishedDay:day,sched:day,metrics:{ret:'62',ctr:'6.2',leads:'2'}});
      Object.assign(c,{
        pilot:false,platform:'Instagram trials',topic:'Retirement',cut:'Test cut',baseline:Array(20).fill(100).join(' '),
        trials:{[hook]:{posted:ago(days*24+96),views,text:opening}},plans:[day,'',''],live:[day,'',''],
        total0:'8',total1:'3',total2:'2',total3:'1'
      });
      c.hooks[hook]='Later wording';
      c.review={ref:'TEST ONLY',checked:true,on:day,snapshot:window.HeraldCampaigns.revision(story)};
      return story;
    };
    const first=campaign('first','The first month without a paycheque',15,0,'1000','Original hook on record');
    const second=campaign('second','How will you fund your first year?',21,3,'300','Build your first year of income.');
    first.campaign.trials[6]={posted:ago(1),views:'99999',text:'Too early to recommend'};
    const short={id:'short',fmt:'short',title:'The retirement checklist',status:'published',publishedDay:ago(96).slice(0,10),
      metrics:{ret:'84',ctr:'4.1',leads:'0'},opt:first.opt,pub:{},script:'Test clip',kw:'',vert:'General'};
    data.videos=[first,second,short];
    localStorage.setItem('herald:v1',JSON.stringify(data));
  });
}

async function check(engine,browser,width){
  const p=await browser.newPage({viewport:{width,height:852},reducedMotion:'reduce',colorScheme:width===320?'dark':'light'});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await p.route('https://qchamby204.github.io/my-dashboards/**',r=>r.fulfill({path:new URL(r.request().url()).pathname.replace('/my-dashboards/',''),headers:{'access-control-allow-origin':'*'}}).catch(()=>r.abort()));
  await p.route('https://raw.githubusercontent.com/Qchamby204/my-dashboards/herald-discovery-data/ideas.json*',r=>r.abort());
  const raw=()=>p.evaluate(()=>localStorage.getItem('herald:v1'));
  const board=p.locator('#hp-board');
  const openBoard=async name=>{
    await p.goto(url+'?fixture='+name+'#performance');
    await p.waitForFunction(()=>!!window.HeraldImprovements);
    await board.waitFor();
    assert.match(await board.innerText(),/What to record next/i);
  };
  const capture=async(name,anchor=board)=>{
    await p.evaluate(()=>document.fonts.ready);
    if(anchor)await anchor.evaluate(el=>{
      const bar=document.querySelector('.appbar');
      const offset=Math.max(78,(bar?.getBoundingClientRect().height||0)+14);
      window.scrollBy({top:el.getBoundingClientRect().top-offset,behavior:'instant'});
    });
    await p.screenshot({path:'herald-previews/'+engine.name()+'-'+width+'-performance'+(name?'-'+name:'')+'.png'});
    if(!anchor)return;
    const subject=name==='comparison'?anchor:board;
    const overflow=await subject.evaluate(el=>[el,...el.querySelectorAll('button,select,input,h2,h3,summary')]
      .filter(n=>n.clientWidth&&(n.scrollWidth>n.clientWidth+2||n.getBoundingClientRect().right>innerWidth+1))
      .slice(0,6).map(n=>[n.nodeName,n.className,n.clientWidth,n.scrollWidth]));
    assert.deepEqual(overflow,[],'overflow on '+name+' '+JSON.stringify(overflow));
  };
  try{
    await p.goto(url+'#campaigns');
    await p.waitForFunction(()=>!!window.HeraldImprovements);
    await p.locator('[data-hc=pilot]').click();
    const pilot=await raw();
    assert.equal(JSON.parse(pilot).videos.length,1);
    await openBoard('empty');
    await capture('empty');
    await board.locator('[data-hc=report]').first().click();
    for(const key of ['platform','topic','baseline','posted0'])await p.locator('[data-hc-field="'+key+'"]').waitFor();
    assert.equal(await raw(),pilot,'opening the report must not modify the pilot');

    await seedTrials(p);
    const before=await raw();
    const original=JSON.parse(before);
    validateHeraldRecords(original);
    await openBoard('trials');
    const text=await board.innerText();
    assert.match(text,/10\.00×/);
    assert.match(text,/Original hook on record/);
    assert.doesNotMatch(text,/999\.99×/);
    await capture('');
    for(const key of ['hooks','topics','formats']){
      const tab=board.locator('[data-hp-tab="'+key+'"]');
      await tab.click();
      await capture(key,tab);
      const content=await board.innerText();
      if(key==='topics')assert.match(content,/Retirement/i);
      if(key==='formats'){
        assert.match(content,/YouTube/i);
        assert.match(content,/84(?:\.0+)?\s*%/);
      }
    }
    await board.locator('[data-hp-tab="hooks"]').click();
    const results=board.locator('summary').filter({hasText:'All measured openings'});
    await results.click();await capture('measured',results);
    await results.click();
    assert.equal(await raw(),before,'exploring metrics must leave the saved record byte-for-byte unchanged');
    await board.locator('[data-hc=nextDraft]').first().click();
    await p.locator('[data-hc-field="title"]').waitFor();
    const after=JSON.parse(await raw());
    validateHeraldRecords(after);
    assert.equal(after.videos.length,original.videos.length+1);
    for(const old of original.videos)assert.deepEqual(after.videos.find(v=>v.id===old.id),old);
    const draft=after.videos.find(v=>!original.videos.some(old=>old.id===v.id));
    assert.equal(draft.status,'draft');
    assert.ok(!draft.sched&&!draft.publishedDay&&!draft.approval);
    assert.ok(Object.values(draft.metrics).every(val=>val===''));
    assert.deepEqual(draft.campaign.review,{});
    assert.deepEqual(draft.campaign.trials,{});
    assert.ok(!draft.campaign.live.some(Boolean)&&!draft.campaign.plans.some(Boolean));
    assert.ok(['total0','total1','total2','total3'].every(k=>!draft.campaign[k]));
    assert.match(JSON.stringify(draft.campaign),/Original hook on record/);
    assert.deepEqual(draft.campaign.picks,[0]);
    assert.equal(draft.campaign.hooks[0],'Original hook on record');
    await capture('draft',null);
    if(width===393){
      const tab=step=>p.locator('.hc-nav [data-index="'+step+'"]').click();
      const field=k=>p.locator('[data-hc-field="'+k+'"]');
      await tab(3);
      const min=new Date(Date.parse(original.videos[0].campaign.live[0]+'T00:00:00Z')+42*86400000).toISOString().slice(0,10);
      await field('plan1').fill(original.videos[0].campaign.live[0]);
      await field('plan1').blur();
      assert.equal(await field('plan1').inputValue(),'');
      await field('plan1').fill(min);await field('plan1').blur();
      assert.equal(JSON.parse(await raw()).videos.at(-1).campaign.plans[0],min);
      await openBoard('continue');
      await board.locator('[data-hc=nextDraft]').first().click();
      await field('title').waitFor();
      const reuse=JSON.parse(await raw()).videos.at(-1);
      assert.equal(reuse.campaign.origin.id,'second');
      assert.deepEqual(reuse.campaign.picks,[4,5]);
      await p.locator('[data-hc=editHooks]').click();
      assert.equal(await field('hook4').inputValue(),original.videos[1].campaign.hooks[4]);
      await openBoard('topics');
      await board.locator('[data-hp-tab=topics]').click();
      await board.locator('[data-hc=topicDraft]').click();
      await field('title').waitFor();
      const topic=JSON.parse(await raw()).videos.at(-1);
      assert.equal(topic.campaign.topic,'Retirement');
      assert.ok(topic.campaign.topicSource.id);
      assert.equal(topic.status,'draft');
      assert.deepEqual(topic.campaign.trials,{});
      await openBoard('reopen');
      assert.equal(await board.locator('[data-hc=nextDraft]').count(),0);
      await board.locator('[data-hc=measure]').first().click();
      await field('views0').waitFor();
      await capture('comparison',p.locator('#hc-snapshot'));
      await p.locator('[data-hc=performance]').click();
      await board.waitFor();
      assert.equal(JSON.parse(await raw()).videos.length,6);
    }
    assert.deepEqual(errors,[]);
    console.log('Passed performance dashboard',engine.name(),width);
  }catch(e){
    await capture('failed',null).catch(()=>{});
    console.error((await p.locator('body').innerText()).slice(0,850));
    throw e;
  }finally{await p.close();}
}
try{
  for(const engine of engines){
    const browser=await engine.launch();
    try{for(const width of [393,1280,320])await check(engine,browser,width);}
    finally{await browser.close();}
  }
}finally{server.close();}

// Browser regression for the approved October suite update. Uses isolated records.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=process.env.ATLAS_SCREENSHOTS||'/tmp/atlas-experience';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{try{const f=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));if(!f.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(f)]||'text/plain');res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']}),reports=[];
const expectedHubCards=[...readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<a class="hub-card" href="([^"]+)"/g)].map(m=>m[1]);
const files=['index','life-map','life-ledger','workout-forge','the-chef','baby-brain','the-hourglass','the-herald','prospecting-command-center','operations-cadence','the-aqueduct','the-library','courier','communication-trainer','neural-map','quinton-os','review'];
try{
 for(const width of [390,1440]){
   const ctx=await browser.newContext({viewport:{width,height:900},colorScheme:width===390?'dark':'light',reducedMotion:'reduce'});
   const p=await ctx.newPage();await p.goto(origin+'/index.html');await p.locator('#map-overview').waitFor();
   const shot=async phase=>{await p.evaluate(()=>window.scrollTo(0,0));const jpg=await p.screenshot({type:'jpeg',quality:50});console.log('ISLAND_VIEW_'+phase+'_'+width+' '+jpg.toString('base64'));};
   await shot('world');await p.locator('.region-port[data-region="life"]').click();await p.locator('.province-plate:visible').waitFor();await shot('life');
   if(width===390){await p.getByRole('button',{name:'Zoom in'}).click();await shot('zoom');}
   await ctx.close();
 }
 for(const [theme,width]of [['light',390],['dark',390],['light',1440],['dark',320]]){
  const context=await browser.newContext({viewport:{width,height:900},timezoneId:'America/Winnipeg',colorScheme:theme,reducedMotion:'reduce'});
  await context.route('https://qchamby204.github.io/my-dashboards/**',async r=>{const file=new URL(r.request().url()).pathname.replace('/my-dashboards/','');try{const data=readFileSync(path.join(root,file));await r.fulfill({body:data,contentType:types[path.extname(file)]||'text/plain'});}catch{await r.abort();}});
  await context.route('https://fonts.googleapis.com/**',r=>r.abort());await context.route('https://fonts.gstatic.com/**',r=>r.abort());
  for(const file of files){console.log('Checking',file,theme,width);const p=await context.newPage(),errors=[];p.setDefaultTimeout(10000);p.setDefaultNavigationTimeout(20000);p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/'+file+'.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(600);
   const info=await Promise.race([p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,width:document.documentElement.scrollWidth,bg:getComputedStyle(document.body).backgroundColor,canvas:getComputedStyle(document.documentElement).getPropertyValue('--neo-canvas').trim(),font:getComputedStyle(document.body).fontFamily,questions:document.querySelectorAll('.atlas-goal-question').length,heading:document.querySelector('h1')?.textContent})),new Promise((_,reject)=>setTimeout(()=>reject(Error(file+' evaluation stalled')),20000))]);reports.push({file,theme,width,errors,...info});
   writeFileSync(path.join(out,'audit.json'),JSON.stringify(reports,null,2));await p.screenshot({timeout:15000,path:path.join(out,file+'-'+theme+'-'+width+'.png'),fullPage:file==='index'});
   if(file==='index'){
     assert.equal(await p.locator('#map-heading').evaluate(e=>getComputedStyle(e).color),'rgb(239, 250, 255)');
     assert.equal(await p.locator('[data-branch="life"] .map-branch-title>span').evaluate(e=>getComputedStyle(e).color),'rgb(149, 244, 187)');
     const active=p.locator('#map-groups .map-node'),resources=p.locator('#map-resource-groups .map-node');
     assert.equal(await active.count(),expectedHubCards.length);
     const chart=p.getByRole('navigation',{name:'Atlas regions'}), list=p.locator('#map-groups');
     assert.equal(await list.isVisible(),false);
     assert((await resources.count())>0);
     assert.equal(await chart.locator('a').count(),5);
     assert.equal(await chart.locator('.province-cell').count(),expectedHubCards.length);
     for(const port of await chart.locator('a').all()){
       const group=await port.getAttribute('href'), portName=await port.getAttribute('aria-label');
       await port.click();
       assert.equal(await chart.isVisible(),false);
       const island=p.locator(group), pins=island.locator('[data-pin]'), nodes=island.locator('.map-node');
       assert.equal(await list.locator('.map-branch:visible').count(),1);
       assert.equal(await pins.count(),await nodes.count());
       assert.equal(await island.locator('[data-province]').count(),await nodes.count());
       assert.match(portName,new RegExp((await nodes.count())+' tools$'));
       if(group==='#map-area-life' && theme==='light' && (width===390 || width===1440)){
         await p.evaluate(()=>window.scrollTo(0,0));
         await p.screenshot({path:path.join(out,'island-life-'+width+'.png')});
       }
       const zoom=island.getByRole('button',{name:'Zoom in'}), viewport=island.locator('.province-viewport');
       await zoom.click();
       assert(await viewport.evaluate(v=>v.scrollWidth>v.clientWidth*1.8 && v.scrollLeft>0));
       await island.getByRole('button',{name:'Fit island'}).click();
       assert(await viewport.evaluate(v=>v.scrollWidth<=v.clientWidth+1));
       for(let i=0;i<await pins.count();i++){
         const pin=pins.nth(i), key=await pin.getAttribute('data-pin'), name=await nodes.nth(i).evaluate(b=>b.lastChild.textContent);
         assert.equal(await island.locator('[data-province]').nth(i).getAttribute('data-province'),key);
         await pin.locator('circle').click();
         const dialog=p.getByRole('dialog',{name,exact:true});await dialog.waitFor();
         const href=await dialog.getByRole('link').getAttribute('href');
         const original=await p.locator('#hub-directory a.hub-card').evaluateAll((cards,name)=>cards.find(c=>c.querySelector('h3').textContent.trim()===name)?.href,name);
         assert.equal(href,original);
         await p.keyboard.press('Escape');
         assert(await pin.evaluate(b=>document.activeElement===b));
       }
       const first=pins.first();
       await first.focus();await p.keyboard.press('Enter');await p.getByRole('dialog').waitFor();await p.keyboard.press('Escape');
       await first.scrollIntoViewIfNeeded();
       const point=await first.evaluate(pin=>{
         const matrix=pin.getScreenCTM();
         for(const [x,y] of [[20,0],[-20,0],[0,-20],[20,-10],[0,26]]){
           const p=new DOMPoint(x,y).matrixTransform(matrix);
           if(document.elementFromPoint(p.x,p.y)?.closest('[data-province]')?.dataset.province===pin.dataset.pin) return [p.x,p.y];
         }
       });
       assert(point,'a mapped province exposes a selectable land area');
       await p.mouse.click(...point);
       await p.getByRole('dialog',{name:await nodes.first().evaluate(b=>b.lastChild.textContent),exact:true}).waitFor();
       await p.keyboard.press('Escape');
       await p.locator('#map-region-return a').click();
       await chart.waitFor();
       assert.equal(await list.isVisible(),false);
     }
     await chart.locator('[data-region="work"]').click();
     await p.goBack();await chart.waitFor();
     await p.goForward();await p.locator('#map-region-return a').waitFor();await p.reload();await p.locator('#map-region-return a').waitFor();
     assert.equal(await list.locator('.map-branch:visible').count(),1);
     const search=p.locator('#map-query');
     await search.fill('Discern');assert.equal(await chart.isVisible(),false);
     assert.equal(await p.locator('#map-resource-groups .map-node:visible').count(),1);
     await search.fill('');await chart.waitFor();
     assert.equal(await list.isVisible(),false);
     await chart.locator('[data-region="life"]').click();
     const yearbook=p.getByRole('button',{name:'Life Map × Yearbook Studio',exact:true});
     await yearbook.focus();await p.keyboard.press('Enter');
     const preview=p.getByRole('dialog',{name:'Life Map × Yearbook Studio'});
     assert.equal(await preview.isVisible(),true);
     assert.equal(new URL(p.url()).pathname,'/index.html');
     assert.match(await preview.getByRole('link').getAttribute('href'),/life-map-yearbook-studio/);
     await p.keyboard.press('Escape');
     const q=p.getByRole('searchbox',{name:'Find a tool or resource'});
     await q.fill('Discern');assert.equal(await p.locator('#map-resource-groups .map-node:visible').count(),1);
     await p.locator('#map-resource-groups .map-node:visible').click();
     const recordLink=p.getByRole('link',{name:'View resource record'});
     const record=new URL(await recordLink.getAttribute('href'));
     assert.match(record.pathname,/neural-map.html$/);assert(record.searchParams.get('tool'));
     await p.keyboard.press('Escape');await q.fill('unlikely-missing-tool');assert(await p.locator('#map-empty').isVisible());
     await q.fill('');await p.locator('#globe-view').click();assert(await p.locator('#hub-globe-stage .hud-globe').isVisible());
     assert.equal(await p.evaluate(()=>{
       const href=document.querySelector('[data-hub-id="clearbill"]').href;
       return window.dispatchEvent(new CustomEvent('atlas:preview-tool',{cancelable:true,detail:{href}}));
     }),false);
     assert(await p.getByRole('dialog',{name:'Clearbill'}).isVisible());await p.keyboard.press('Escape');
     await p.locator('#map-globe-choice').selectOption({label:'The Forge'});assert(await p.getByRole('dialog',{name:'The Forge'}).isVisible());
     await p.keyboard.press('Escape');await p.locator('#map-view').click();
     if(width===390 && theme==='dark'){
       const referenceContext=await browser.newContext({reducedMotion:'reduce'});
       try{
         const referencePage=await referenceContext.newPage();
         await referencePage.goto(origin+record.pathname.replace('/my-dashboards','')+record.search,{waitUntil:'domcontentloaded'});
         await referencePage.waitForFunction(()=>document.querySelector('#pop.show h3')?.textContent.includes('Discern'));
       }finally{await referenceContext.close();}
     }
   }
   const palettes={'the-herald':{light:'#f3f0e9',dark:'#0d1316'},'life-map':{light:'#e7eff2',dark:'#01060a'},'communication-trainer':{light:'#eef0f8',dark:'#0b101e'},'life-ledger':{light:'#e8f1f3',dark:'#01060a'},'workout-forge':{light:'#eff5f3',dark:'#01060a'},'index':{light:'#efeae3',dark:'#01060a'}};
   const canvas=(palettes[file]||{light:'#efeae3',dark:'#1c1a2b'})[theme];
   assert.deepEqual(errors,[],file+' runtime errors');assert.match(info.font,/Figtree/,file+' shared font');assert.equal(info.canvas,canvas,file+' canvas palette');assert.equal(info.overflow,false,file+' '+width+' overflow');
   if(['life-map','life-ledger','workout-forge','communication-trainer','courier','the-library'].includes(file)){
     const tab=p.locator('#atlas-accountability-tabs button').last(),screen=p.locator('#atlas-accountability');
     const bounds=await tab.boundingBox();assert(bounds && bounds.y>=0 && bounds.y+bounds.height<900,file+' Accountability is visible on opening');
     await tab.click();await screen.waitFor({state:'visible'});
     assert.equal(await screen.locator('h1').innerText(),'Accountability');
     const meter=screen.getByRole('progressbar',{name:'Weekly goal'});
     assert(await meter.isVisible(),file+' shows its weekly goal');
     assert.equal(await meter.getAttribute('aria-valuenow'),'0',file+' opens do not earn progress');
     assert.equal(await meter.getAttribute('aria-valuemax'),String({'life-ledger':7,'life-map':6,'communication-trainer':3,'workout-forge':3,'courier':7,'the-library':3}[file]));
     const strip=screen.getByRole('group',{name:'Activity this week'});
     assert.equal(await strip.getByRole('button').count(),7,file+' has all seven days');
     assert.equal(await strip.locator('.acc-ink-mark').count(),0,file+' starts without earned marks');
     assert((await screen.locator('.acc-grid [data-date]').count())>=28,file+' has a real calendar');
     const month=await screen.locator('.acc-month h2').innerText();
     await screen.getByRole('button',{name:'Previous month'}).click();assert.notEqual(await screen.locator('.acc-month h2').innerText(),month);
     await screen.getByRole('button',{name:'Today',exact:true}).click();assert.equal(await screen.locator('.acc-month h2').innerText(),month);
     assert(await screen.evaluate(el=>el.scrollWidth<=el.clientWidth+1),file+' calendar fits');
     await p.screenshot({path:path.join(out,file+'-accountability-'+theme+'-'+width+'.png')});
     await p.goBack();await screen.waitFor({state:'hidden'});
     if(file==='life-ledger' && theme==='light' && width===390){
       const mini=tab.locator('.acc-week-mini');
       await p.locator('#ledger-habit-picker').selectOption('Read');
       await p.locator('.ledger-habit-card:not([inert]) [data-act="inc"]').first().click();
       assert.equal(await mini.evaluate(el=>el.style.getPropertyValue('--week-fill')),'0','a draft leaves the meter empty');
       await p.locator('#ledger-checkin-save [data-act="commit"]').click();
       await p.waitForFunction(()=>document.querySelector('#atlas-accountability-tabs button').title.includes('1 of 7'));
       await p.getByRole('dialog',{name:'Season Opens'}).getByRole('button',{name:'See all achievements'}).click();
       await tab.click();await meter.waitFor();
       assert.equal(await meter.getAttribute('aria-valuenow'),'1','a saved day fills one segment');
       for(const selector of ['.acc-week-strip','.acc-grid']){
         const saved=screen.locator(selector+' [aria-current="date"]');
         assert.equal(await saved.locator('.acc-ink-mark path').count(),2,'a saved day shows the two-stroke X');
         await saved.click();
         assert.match(await screen.locator('.acc-detail li').first().innerText(),/Read/);
       }
       await p.screenshot({path:path.join(out,'weekly-goal-earned.png')});
       await p.reload();await meter.waitFor();
       assert.equal(await meter.getAttribute('aria-valuenow'),'1','credit survives reload');
     }
   }
   if(file==='index'){assert.equal(await p.locator('a.hub-card').count(),expectedHubCards.length);assert.match(await p.locator('.hub-roster').textContent(),new RegExp('^'+expectedHubCards.length+' apps and tools'));const toolbar=await p.locator('.hub-toolbar').boundingBox(),brand=await p.locator('.hub-brand').boundingBox(),appearance=await p.locator('.atlas-appearance-trigger').boundingBox();assert(appearance.x>=brand.x+brand.width,'Appearance stays beside the brand');assert(Math.abs(appearance.y-brand.y)<2,'Header controls share a row');assert.equal(await p.locator('.hub-toolbar').evaluate(el=>getComputedStyle(el).boxShadow),'none','Toolbar must not inherit progress-track surfaces');assert(appearance.x+appearance.width<=toolbar.x+toolbar.width+1,'Appearance fits inside the toolbar');assert.equal(await p.locator('#hub-recents').isVisible(),false);assert.match(info.font,/Figtree/);}
   if(file==='life-map'){assert.equal(await p.locator('#atlas-daily-root .daily-grid > section').count(),3);}
   if(file==='workout-forge'){assert((await p.locator('.fg-starting-point').boundingBox()).y<350,'Forge workout split is visible first');await p.getByRole('button',{name:'Optional goal plans',exact:true}).click();await p.locator('[data-goal-action="open"][data-goal="bench"]').click();await p.locator('[data-goal-action="choose-focus"][data-goal="bench"]').click();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('forge:goals:v1')).goal),'bench');await p.reload();await p.waitForTimeout(250);assert.equal(await p.locator('[data-goal-action="choose-focus"]').count(),0);}
   if(file==='communication-trainer'){await p.locator('#communication-focus>summary').click();await p.locator('[data-communication-goal="clarity"]').click();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('mc_profile')).goal),'clarity');await p.reload();await p.waitForTimeout(400);assert.equal(await p.locator('[data-communication-goal]').count(),0);await p.goto(origin+'/'+file+'.html#investing-today');await p.waitForTimeout(400);assert.equal(await p.locator('[data-investing-goal="statements"]').count(),1);await p.locator('[data-investing-goal="statements"]').click();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('crucible:state')).goal),'statements');await p.waitForFunction(()=>document.getElementById('communicator-reference')?.value==='statements');await p.reload();await p.waitForTimeout(400);assert.equal(await p.locator('#communicator-reference').inputValue(),'statements');}
   if(file==='the-library'){await p.locator('[data-action="choose-goal"][data-goal="understand"]').click();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('atlas.library.v1')).goal),'understand');await p.reload();await p.waitForTimeout(250);assert.equal(await p.locator('[data-action="choose-goal"]').count(),0);}
   if(file==='prospecting-command-center'){assert.equal(await p.evaluate(()=>CONTACTS.length),0);assert.match(await p.locator('body').textContent(),/Import.*contact/i);}
   if(file==='the-hourglass'){const clear=await p.evaluate(()=>[...document.querySelectorAll('.hourglass-upcoming-row')].every(row=>{const a=row.querySelector('a').getBoundingClientRect(),b=row.querySelector('.hourglass-until').getBoundingClientRect();return a.width>100&&(a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right);}));assert(clear,'Hourglass planning action has its own row');const colors=await p.evaluate(()=>[getComputedStyle(document.querySelector('.hg-meter i')).backgroundColor,getComputedStyle(document.querySelector('.hg-meter')).backgroundColor]);assert.notEqual(colors[0],colors[1],'Time progress remains visible');}
   if(file==='the-chef'){await p.goto(origin+'/'+file+'.html#planner');assert.equal(await p.locator('#tab-planner').isVisible(),true);}
   await p.close();
  }
  await context.close();
 }
 // Date-boundary tests use the real mounted views, synthetic sources and no writes.
 const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Winnipeg',reducedMotion:'reduce'}),p=await context.newPage();
 await p.clock.install({time:new Date('2026-10-11T22:59:50Z')});await p.goto(origin+'/life-map.html');await p.waitForTimeout(500);assert.match(await p.locator('#atlas-daily-root').textContent(),/Prepare the day/);assert.equal(await p.locator('a[href="the-chef.html#planner"]').count(),1);
 const before=await p.evaluate(()=>localStorage.getItem('lifemap_v1'));await p.clock.fastForward('00:00:40');assert.match(await p.locator('#atlas-daily-root').textContent(),/Close the day/);assert.equal(await p.evaluate(()=>localStorage.getItem('lifemap_v1')),before);
 await p.goto(origin+'/life-ledger.html#today');await p.waitForTimeout(400);await p.locator('.atlas-appearance-trigger').click();await p.locator('[name="atlas-streak-hide"]').check();assert.equal(await p.evaluate(()=>localStorage.getItem('atlas.streaks.hidden.v1')),'true');await p.reload();await p.waitForTimeout(400);await p.locator('.atlas-appearance-trigger').click();assert.equal(await p.locator('[name="atlas-streak-hide"]').isChecked(),true);await p.goto(origin+'/index.html');await p.waitForTimeout(400);
 const recentRaw=await p.evaluate(()=>{const now=Date.now(),events=['life-ledger','life-ledger','workout-forge','courier'].map((app,i)=>({id:'fixture-'+i,app,type:'open',at:new Date(now-i*60000).toISOString()})),raw=JSON.stringify({version:1,events});localStorage.setItem('atlas:activity:v1',raw);window.dispatchEvent(new StorageEvent('storage',{key:'atlas:activity:v1',newValue:raw}));return raw;});
 assert.deepEqual(await p.locator('.hub-recent').allTextContents(),['Life Ledger','The Forge','The Courier']);assert.equal(await p.evaluate(()=>localStorage.getItem('atlas:activity:v1')),recentRaw);
 assert.equal(await p.locator('#desk-resume-title').textContent(),'Life Ledger');
 await p.locator('#desk-focus-choice').selectOption('practice');
 assert.equal(await p.locator('#desk-focus-tools .desk-row').count(),3);
 assert.match(await p.locator('#desk-focus-tools').textContent(),/Operations Cadence/);
 await p.locator('#desk-focus-choice').selectOption('board');
 assert.match(await p.locator('#desk-focus-tools').textContent(),/United Way Winnipeg/);
 const deskFixture=await p.evaluate(()=>{
   const now=new Date(),date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
   const rows={'lifemap_v1':{projects:[{task:'Review meeting agenda',due:date,status:'In progress'},{task:'Finished project',due:date,status:'Done'}]},
     'lifeledger:drafts:v1':{dayTimelines:{[date]:{items:[{key:'Reading',name:'Read chapter two',minute:now.getHours()*60+now.getMinutes(),duration:1}],reminder:null}}}};
   for(const [key,value] of Object.entries(rows))localStorage.setItem(key,JSON.stringify(value));
   window.dispatchEvent(new Event('storage'));return rows;
 });
 assert.match(await p.locator('#desk-agenda-list').textContent(),/Read chapter two/);
 assert.match(await p.locator('#desk-agenda-list').textContent(),/Review meeting agenda/);
 assert.doesNotMatch(await p.locator('#desk-agenda-list').textContent(),/Finished project/);
 for(const [key,value] of Object.entries(deskFixture))assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),JSON.stringify(value));
 await p.evaluate(()=>{
   const now=new Date(),date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
   localStorage.setItem('lifeledger:v2',JSON.stringify([{date,units:{Reading:1}}]));window.dispatchEvent(new Event('storage'));
 });
 assert.doesNotMatch(await p.locator('#desk-agenda-list').textContent(),/Read chapter two/);
 const boardLink=p.locator('#desk-focus-tools a').first(),boardName=await boardLink.locator('strong').textContent();
 await p.route(await boardLink.getAttribute('href'),route=>route.fulfill({contentType:'text/html',body:'<title>Fixture board tool</title>'}));
 await boardLink.click();await p.waitForURL(url=>url.origin!==origin);await p.goBack();
 await p.waitForFunction(name=>document.getElementById('desk-resume-title')?.textContent===name, boardName);
 assert.equal(await p.locator('#desk-focus-choice').inputValue(),'board');
 await p.goto(origin+'/index.html#group-community');await p.locator('#group-community').waitFor({state:'visible'});
 assert.equal(await p.locator('#hub-directory').evaluate(e=>e.open),true);
 await p.locator('#hub-directory>summary').click();await p.locator('#hub-browse').click();
 assert.equal(await p.locator('#hub-directory').evaluate(e=>e.open),true);
 await p.goto(origin+'/index.html');await p.locator('#hub-desk').waitFor();
 assert.equal(await p.locator('#hub-directory').evaluate(e=>e.open),false);
 await p.evaluate(()=>{localStorage.setItem('atlas:activity:v1','unreadable');window.dispatchEvent(new StorageEvent('storage',{key:'atlas:activity:v1',newValue:'unreadable'}));});assert.equal(await p.locator('#hub-recents').isVisible(),false);assert.equal(await p.evaluate(()=>localStorage.getItem('atlas:activity:v1')),'unreadable');
 await p.close();await context.close();
 console.log('All suite browser checks passed.');
}finally{writeFileSync(path.join(out,'audit.json'),JSON.stringify(reports,null,2));await browser.close();await new Promise(r=>server.close(r));}

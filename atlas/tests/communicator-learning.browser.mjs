// Focused learning/navigation journeys; physical iPhone and VoiceOver remain separate.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engine=process.env.ATLAS_BROWSER_ENGINE||'chromium',engines=createRequire(import.meta.url)('playwright');
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=process.env.ATLAS_SCREENSHOTS||'/tmp/communicator-learning';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!f.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(f)]||'text/plain');res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await engines[engine].launch({headless:true});
const records=p=>p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>/^mc_|^crucible:/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]))));
const ready=async p=>{await p.waitForFunction(()=>!!window.CommunicatorLadder&&!!window.CoreAppFinish);await p.evaluate(()=>document.fonts.ready);};
const nav=(p,name)=>p.locator('#atlas-page-navigation').getByRole('button',{name,exact:true}).click();
try{
 for(const theme of ['light','dark']){
  const ctx=await browser.newContext({viewport:{width:393,height:900},colorScheme:theme,reducedMotion:'reduce',timezoneId:'America/Winnipeg'}),p=await ctx.newPage(),errors=[];
  // Exercise the shipped font bytes without depending on an external CDN in CI.
  await ctx.route('https://qchamby204.github.io/my-dashboards/shared/fonts/**',route=>route.fulfill({body:readFileSync(path.join(root,'shared/fonts',path.basename(new URL(route.request().url()).pathname))),contentType:'font/ttf',headers:{'access-control-allow-origin':'*'}}));
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/communication-trainer.html');await ready(p);
   const untouched=await records(p);
   assert.equal(await p.locator('.cl-next').count(),1,'Today recommends one challenge');
   const primaryColor=await p.locator('.cl-actions button').first().evaluate(n=>getComputedStyle(n).backgroundColor);
   await nav(p,'Practice');assert.equal(await p.locator('.cl-next').count(),0,'Practice does not duplicate Today');
   const preview=p.locator('.communication-practice-opening');
   const drillName=await preview.getByRole('heading').innerText();
   const topic=await preview.locator('.cm-feature-copy p').innerText();
   const duration=await preview.locator('.practice-preview-meta').innerText();
   assert.match(duration,/\d+ seconds/);
   assert.equal(await preview.locator('.hud-telemetry').count(),0);
   assert(await p.getByRole('button',{name:'Go',exact:true}).count()>0,'the drill catalogue is directly available');
   assert(await p.getByRole('heading',{name:'Practise your investing knowledge',exact:true}).isVisible());
   assert.deepEqual(await p.locator('.communication-pillar').first().evaluate(n=>{const s=getComputedStyle(n);return {radius:s.borderTopLeftRadius,shadow:s.boxShadow};}),{radius:'14px',shadow:'none'},'catalogue records do not inherit raised pill styling');
   await p.screenshot({path:path.join(out,'communicator-catalogue-'+theme+'.png')});
   await nav(p,'Today');await nav(p,'Practice');
   assert.equal(await preview.getByRole('heading').innerText(),drillName);
   assert.equal(await preview.locator('.cm-feature-copy p').innerText(),topic);
   await nav(p,'Learn');assert.equal(await p.getByRole('button',{name:'Start learning',exact:true}).count(),1);
   assert.equal(await p.getByRole('button',{name:'Start learning',exact:true}).evaluate(n=>getComputedStyle(n).backgroundColor),primaryColor,'learning uses the established primary action');
   assert.equal(await p.locator('.communication-curriculum-about').getAttribute('open'),null);
   assert.equal(await records(p),untouched,'browsing does not write progress, drafts or XP');
   for(const [width,size]of [[393,16],[393,20],[393,32],[320,32],[844,32]]){
    await p.setViewportSize({width,height:900});
    const style=await p.addStyleTag({content:'html.atlas-neumo,html.atlas-neumo body{font-size:'+size+'px!important}'});
    // The dock regroups through ResizeObserver/rAF after viewport and text changes.
    // Measure its painted layout, rather than the old six-item intermediate DOM.
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));window.scrollTo(0,0);});
    const layout=await p.evaluate(()=>{
     const header=document.querySelector('.communicator-learning-header'),h=header.querySelector('h2').getBoundingClientRect(),b=header.querySelector('[data-learning-action="assessment"]').getBoundingClientRect();
     const textFits=(n,box=n)=>{const range=document.createRange();range.selectNodeContents(n);const bounds=box.getBoundingClientRect();return [...range.getClientRects()].every(r=>r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1);};
     return {overflow:document.documentElement.scrollWidth>innerWidth+1,overlap:h.left<b.right&&h.right>b.left&&h.top<b.bottom&&h.bottom>b.top,
      chromeFits:textFits(document.querySelector('.appbar>h1'))&&[...document.querySelectorAll('#atlas-page-navigation button>span:last-child')].every(n=>textFits(n,n.parentElement)),
      segments:[...header.querySelectorAll('[data-learning-action="track"]')].map(n=>{const r=document.createRange();r.selectNodeContents(n);const lines=[...r.getClientRects()].filter(r=>r.width&&r.height);return {fits:textFits(n),lines:lines.length,font:parseFloat(getComputedStyle(n).fontSize),width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height};})};
    });
    assert.equal(layout.overflow,false,'Learn fits '+width+'px at '+size+'px text');assert.equal(layout.overlap,false,'assessment never overlaps Learn');
    assert(layout.chromeFits,'header identity and navigation labels fit their controls: '+JSON.stringify({theme,width,size,layout}));
    for(const s of layout.segments){assert(s.fits,'subject text stays inside its control');assert.equal(s.lines,1,'subject words remain whole');assert(s.font>=size,'subject text follows enlargement');assert(s.width>=44&&s.height>=44);}
    await p.screenshot({path:path.join(out,'communicator-learning-'+theme+'-'+width+'-'+size+'.png')});
    await style.evaluate(n=>n.remove());
   }
   await p.setViewportSize({width:393,height:900});
   const first=await p.evaluate(()=>CURRICULUM[0].lessons[0].id),second=await p.evaluate(()=>CURRICULUM[0].lessons[1]);
   await p.getByRole('button',{name:'Start learning',exact:true}).click();
   const lesson=p.locator('#ls_'+first),title=lesson.locator('.lesson-title');
   assert.equal(await title.getAttribute('aria-expanded'),'true');assert(await title.evaluate(n=>n===document.activeElement),'continuation focuses the opened lesson');
   assert.equal(await records(p),untouched,'opening the lesson does not complete it or grant XP');
   await lesson.getByRole('button',{name:/^Complete lesson:/}).click();
   const completed=await records(p);await p.reload();await ready(p);await nav(p,'Learn');
   assert.equal(await p.locator('#communication-next-lesson').textContent(),second.title,'reload selects the next saved unfinished lesson');
   await p.getByRole('button',{name:'Continue learning',exact:true}).click();
   assert.equal(await p.locator('#ls_'+second.id+' .lesson-title').getAttribute('aria-expanded'),'true');
   assert.equal(await records(p),completed,'continuing reads saved history without rewriting it');
   await p.screenshot({path:path.join(out,'communicator-lesson-open-'+theme+'.png')});
   // The existing lesson handoff and copy action still lead to the same practice.
   await p.locator('#ls_'+second.id).getByRole('button',{name:'Practise this skill →',exact:true}).click();
   assert(await p.getByRole('button',{name:'Copy brief prompt',exact:true}).isVisible());
   const transcript='Keep this unfinished practice while I browse lessons.';await p.evaluate(()=>CommunicatorGuided.goto(3));await p.locator('#txBox').fill(transcript);
   await nav(p,'Today');assert(await p.getByRole('button',{name:'Resume practice',exact:true}).isVisible());
   await nav(p,'Learn');await nav(p,'Practice');assert.equal(await p.locator('#txBox').inputValue(),transcript);
   await p.reload();await ready(p);await nav(p,'Practice');assert.equal(await p.locator('#txBox').inputValue(),transcript,'draft survives reload after changing sections');
   await p.getByText('Practice options',{exact:true}).click();await p.getByRole('button',{name:'Save draft & leave',exact:true}).click();
   const shownTopic=await preview.locator('.cm-feature-copy p').innerText();
   const shownName=await preview.getByRole('heading').innerText();
   const shownSeconds=Number((await preview.locator('.practice-preview-meta').innerText()).match(/\d+/)[0]);
   await preview.getByRole('button',{name:'Start drill'}).click();
   await p.getByRole('button',{name:'Cancel',exact:true}).click();
   assert.equal(await p.evaluate(()=>Store.get('practiceDraft',null).tx),transcript);
   await preview.getByRole('button',{name:'Start drill'}).click();
   await p.getByRole('button',{name:'Start new practice',exact:true}).click();
   assert.equal(await p.locator('.cg .topic').innerText(),shownTopic);
   assert.deepEqual(await p.evaluate(()=>[curDrill.drill.name,curDrill.drill.time,recOn,S.reps.length]),[shownName,shownSeconds,false,0]);
   assert.equal(await p.evaluate(()=>!!timerInt),false,'the clock waits while the brief is read');
   await p.evaluate(()=>{CommunicatorGuided.goto(2);document.querySelector('#tbtn').closest('details').open=true;});await p.locator('#tbtn').click();
   assert.equal(await p.locator('#tbtn').innerText(),'Pause');
   await p.waitForFunction(()=>timerLeft<curDrill.drill.time);
   await p.locator('#tbtn').click();
   assert.equal(await p.locator('#tbtn').innerText(),'Resume');
   assert.deepEqual(errors,[]);console.log('Communicator learning and catalogue passed',theme,engine);
  }catch(error){await p.screenshot({path:path.join(out,'communicator-learning-failure-'+theme+'.png')}).catch(()=>{});throw error;}
  finally{await ctx.close();}
 }
}finally{await browser.close();server.close();}

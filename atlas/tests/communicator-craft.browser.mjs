// Isolated records; responsive browser review is separate from physical iPhone sign-off.
import {faint} from './herald-contrast.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=process.env.ATLAS_SCREENSHOTS||'/tmp/communicator-craft';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.ttf':'font/ttf','.json':'application/json','.png':'image/png'};
const server=createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true}),reports=[];
const ready=async p=>{await p.waitForFunction(()=>!!window.CommunicatorLadder&&!!window.CoreAppFinish);await p.evaluate(()=>document.fonts.ready);};
const records=p=>p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>/^mc_|^crucible:/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]))));
try{
 for(const [theme,width,size]of [['light',393,16],['dark',393,16],['light',320,16],['dark',852,16],['dark',1440,16],['light',393,32],['dark',320,32]]){
  const ctx=await browser.newContext({viewport:{width,height:width===852?393:852},colorScheme:theme,reducedMotion:'reduce',timezoneId:'America/Winnipeg',contrast:size===32?'more':'no-preference'}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
  await ctx.route('https://qchamby204.github.io/my-dashboards/**',async route=>{try{const file=new URL(route.request().url()).pathname.replace('/my-dashboards/','');await route.fulfill({body:readFileSync(path.join(root,file)),contentType:types[path.extname(file)]||'text/plain'});}catch{await route.abort();}});
  await p.goto(origin+'/communication-trainer.html');await ready(p);if(size===32)await p.addStyleTag({content:'html.atlas-neumo,html.atlas-neumo body{font-size:32px!important}'});
  const before=await records(p);
  const check=async(view)=>{
   await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));scrollTo(0,0);});const hero=p.locator('#main .cm-feature').filter({visible:true}).first();assert(await hero.isVisible());if(view==='learn'||view.startsWith('investing-'))assert(await hero.evaluate(n=>n===document.getElementById('main').firstElementChild),'Learn opens with the title image before subject controls');const g=await hero.evaluate(n=>{const b=n.getBoundingClientRect(),title=n.querySelector('.cm-feature-title'),range=document.createRange();range.selectNodeContents(title.firstElementChild);return {top:b.top,face:getComputedStyle(n).backgroundColor,overflow:document.documentElement.scrollWidth>innerWidth+1,titleFits:[...range.getClientRects()].every(r=>r.left>=b.left-1&&r.right<=b.right+1)};});
   if(g.overflow){console.log(JSON.stringify({view,theme,width,size,overflow:await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,nodes:[...document.querySelectorAll('body *')].filter(n=>n.getClientRects().length).map(n=>({tag:n.tagName,cls:n.className,text:n.textContent.slice(0,60),left:n.getBoundingClientRect().left,right:n.getBoundingClientRect().right,sw:n.scrollWidth,cw:n.clientWidth})).filter(n=>n.right>innerWidth+1||n.left<0||n.sw>n.cw+1).slice(0,25)}))}));await p.screenshot({path:path.join(out,'overflow.png'),fullPage:true});}
   assert(g.top<(size===32?650:400),view+' leads near the start');assert(!g.overflow,view+' page fits');assert(g.titleFits,view+' title fits');assert.equal(g.face,'rgba(0, 0, 0, 0)','the opening sits straight on the sky');assert.equal(await hero.locator('.cm-feature-art').count(),1);const art=await hero.locator('.cm-feature-art').boundingBox(),live=await hero.evaluate(n=>n.classList.contains('cm-feature-live'));assert(art.width>=Math.min(live?180:220,width-90)&&art.height>=(live?100:112),'the opening has a full title image, with a compact active-drill variant');
   for(const button of await hero.locator('.cm-feature-footer button').all()){const b=await button.boundingBox();assert(b.height>=44&&b.width>=44,'main actions retain targets');}
   await p.screenshot({path:path.join(out,`${view}-${theme}-${width}-${size}.png`)});reports.push({view,theme,width,size,...g});
  };
  await p.locator('.cm-stage-key').last().click();
  assert(await p.locator('.cl-roadmap').evaluate(n=>n.open));
  assert(await p.locator('.cl-stage').last().evaluate(n=>n===document.activeElement));
  assert.equal(await records(p),before,'reading a locked stage does not start a practice');
  await p.screenshot({path:path.join(out,`expanded-ladder-${theme}-${width}-${size}.png`)});
  if(width===1440){
   const copy=await p.locator('.cl-next .cm-feature-copy').boundingBox(),stage=await p.locator('.cl-next .cm-stage').boundingBox();
   assert(stage.x>=copy.x+copy.width,'desktop places the projection alongside the prompt');
  }
  for(const view of ['dash','learn','train','topics','progress']){await p.evaluate(id=>nav(id),view);await check(view);assert.equal(await p.locator('#main .cm-feature').filter({visible:true}).first().locator('.cm-feature-art').getAttribute('data-illustration'),{dash:'speak',learn:'learn',train:'practice',topics:'topics',progress:'progress'}[view]);if(view==='topics'){await p.locator('#communication-topic-open').click();const dialog=p.getByRole('dialog',{name:'Edit topics',exact:true});assert(await dialog.isVisible());assert(await dialog.evaluate(n=>{const b=n.getBoundingClientRect();return [...n.querySelectorAll('input,select,textarea,button')].filter(el=>el.checkVisibility()).every(el=>{const r=el.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1;});}),'topic editor controls fit');await p.screenshot({path:path.join(out,`topic-editor-${theme}-${width}-${size}.png`)});await dialog.getByRole('button',{name:'Cancel',exact:true}).click();}}
  await p.evaluate(()=>nav('learn'));await p.locator('[data-learning-action="track"][data-learning-value="investing"]').click();
  for(const ref of ['blocks','statements','arsenal','workflow','method','arc','today','cadence']){await p.locator('#communicator-reference').selectOption(ref);await check('investing-'+ref);}
  assert.equal(await records(p),before,'browsing every opening and cancelling an editor preserves exact progress bytes');
  await p.evaluate(()=>nav('dash'));await p.locator('.cl-next [data-ladder-start]').first().click();await check('active-practice');
  if(width===393&&theme==='dark'&&size===16){
   await p.locator('#tbtn').click();
   await p.waitForFunction(()=>Number(document.querySelector('#cm-timer-arc').getAttribute('stroke-dashoffset'))>0);
   await p.locator('#tbtn').click();
   const paused=await p.locator('#cm-timer-arc').getAttribute('stroke-dashoffset');
   await p.waitForTimeout(1100);
   assert.equal(await p.locator('#cm-timer-arc').getAttribute('stroke-dashoffset'),paused);
  }
  await p.locator('#txBox').fill('A draft retained across the updated practice layout.');await p.reload();await ready(p);await p.evaluate(()=>nav('dash'));await check('unfinished-practice');assert(await p.getByRole('button',{name:'Resume practice',exact:true}).isVisible());await p.getByRole('button',{name:'Resume practice',exact:true}).click();assert.equal(await p.locator('#txBox').inputValue(),'A draft retained across the updated practice layout.');assert.deepEqual(errors,[]);await ctx.close();
 }
 // A real saved ladder attempt retains its transcript, score and receipt after reload.
 const ctx=await browser.newContext({viewport:{width:393,height:852},colorScheme:'light',reducedMotion:'reduce'}),p=await ctx.newPage();await p.goto(origin+'/communication-trainer.html');await ready(p);await p.locator('.cl-next [data-ladder-start]').first().click();await p.locator('#txBox').fill('One clear point, one concrete example, and why it matters.');await p.locator('#gradeBox').fill('RESULT\nScore: 80/100\nGoal 1, a: 4/5\nGoal 2, b: 4/5\nGoal 3, c: 4/5\nNext: Shorter.');await p.getByRole('button',{name:'Show my score',exact:true}).click();await p.getByRole('button',{name:'Save practice (+10 XP)',exact:true}).click();assert(await p.locator('.communication-saved.cm-feature').isVisible());assert(await p.locator('.communication-saved .cl-result').evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=32),'the saved score leads its metadata');assert.equal(await p.locator('.communication-saved .cm-feature-support>.cl-emblem').count(),0,'the receipt does not repeat its decorative artwork');await p.screenshot({path:path.join(out,'saved-practice.png')});const saved=await p.evaluate(()=>S.reps.map(r=>({id:r.id,score:r.score,transcript:r.transcript})));assert.equal(saved.length,1);await p.reload();await ready(p);assert.deepEqual(await p.evaluate(()=>S.reps.map(r=>({id:r.id,score:r.score,transcript:r.transcript}))),saved);await p.evaluate(()=>nav('progress'));assert(await p.locator('.communication-career.cm-feature').isVisible());assert(await p.locator('.communication-history details').first().isVisible());assert.equal(await p.locator('.cm-trend circle').count(),1);assert.equal(await p.locator('.cm-trend strong').textContent(),saved[0].score+'/100');await p.screenshot({path:path.join(out,'saved-history.png')});await ctx.close();
 // In Home Screen mode a late stylesheet moves the page tabs; the opening picture must still clear them.
 const home=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,reducedMotion:'reduce',userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
 await home.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true,configurable:true}));await home.route('**/atlas-mobile.css*',async r=>{await new Promise(done=>setTimeout(done,900));await r.continue();});
 const late=await home.newPage();await late.goto(origin+'/communication-trainer.html');await ready(late);await late.waitForTimeout(400);
 assert(await late.evaluate(()=>document.querySelector('#atlas-page-navigation').getBoundingClientRect().top-document.querySelector('.core-opening-card').getBoundingClientRect().bottom>=16),'the opening clears the page tabs after late styles');await home.close();
 const motion=await browser.newContext({viewport:{width:1280,height:850},reducedMotion:'no-preference'}),studio=await motion.newPage();
 await studio.goto(origin+'/communication-trainer.html');await ready(studio);
 // The topic globe moves, holds still under reduced motion and picks a topic when tapped.
 const drawing=()=>studio.locator('.cm-feature-art').first().evaluate(n=>n.toDataURL());
 assert.equal(await studio.locator('.cm-feature-art').first().evaluate(n=>n.dataset.illustration),'speak');
 const early=await drawing();await studio.waitForTimeout(600);assert.notEqual(await drawing(),early,'the topic globe moves');
 await studio.emulateMedia({reducedMotion:'reduce'});await studio.waitForTimeout(200);
 const held=await drawing();await studio.waitForTimeout(500);assert.equal(await drawing(),held,'reduced motion holds the globe still');
 // Every line reads against the sky, hills and cards behind it, in both appearances.
 for(const colorScheme of ['light','dark']){await studio.emulateMedia({colorScheme});await studio.waitForTimeout(100);assert.equal(await studio.locator('meta[name="theme-color"]').getAttribute('content'),colorScheme==='dark'?'#0b3263':'#b4d9f7','the status bar matches the sky');for(const [width,height] of [[393,852],[1280,850]]){await studio.setViewportSize({width,height});for(const view of ['learn','train','topics','progress','dash']){await studio.evaluate(v=>{nav(v);scrollTo({top:0,behavior:'instant'});},view);await studio.waitForTimeout(250);assert.deepEqual(await faint(studio),[],[view,colorScheme,width].join(' ')+' is readable');}}}
 const titleBefore=await studio.locator('.cm-feature-title').first().innerText(),globe=await studio.locator('.cm-feature-art').first().boundingBox();
 // The points turn with the globe, so walk a grid finer than a point's tap radius until one picks a new topic.
 search:for(let y=.2;y<=.8;y+=.08)for(let x=.2;x<=.8;x+=.08){await studio.mouse.click(globe.x+globe.width*x,globe.y+globe.height*y);if(await studio.locator('.cm-feature-title').first().innerText()!==titleBefore)break search;}
 assert.notEqual(await studio.locator('.cm-feature-title').first().innerText(),titleBefore,'tapping a point picks its topic');
 // Achievement scenes come only from a save, take the biggest win, and leave the records alone.
 assert.equal(await studio.locator('.cx-scene').count(),0,'opening the page never celebrates');
 const module=await studio.evaluate(()=>{const lessons=CURRICULUM[0].lessons;S.lessonsDone=Object.fromEntries(lessons.slice(0,-1).map(l=>[l.id,true]));render();const quiet=document.querySelectorAll('.cx-scene').length;doneLesson(lessons.at(-1).id);return {quiet,saved:Object.keys(S.lessonsDone).length===lessons.length};});
 assert.deepEqual(module,{quiet:0,saved:true});assert.equal(await studio.locator('.cx-scene-title').innerText(),'Clarity & Structure');
 assert.equal(await studio.locator('.cx-scene.is-still').count(),1,'reduced motion shows a still card');await studio.locator('.cx-scene').click();await studio.locator('.cx-scene').waitFor({state:'detached'});
 const wins=await studio.evaluate(()=>{const base=CommunicatorMoments.measure(),won=change=>CommunicatorMoments.earned(base,{...base,...change}).map(w=>w.kind);return {none:won({}),rank:won({rank:base.rank+1,reps:base.reps+1}),streak:won({streak:3}),best:CommunicatorMoments.earned({...base,best:{a:70}},{...base,best:{a:81}}).map(w=>[w.kind,w.from,w.value]),lower:CommunicatorMoments.earned({...base,best:{a:70}},{...base,best:{a:70,b:90}}).length};});
 assert.deepEqual(wins,{none:[],rank:['rank','count'],streak:['streak'],best:[['best',70,81]],lower:0});
 await studio.evaluate(()=>{nav('progress');});const medal=studio.locator('.cx-medal').first();assert((await medal.boundingBox()).height>=44);const stored=await records(studio);await medal.click();assert.equal(await studio.locator('.cx-scene').count(),1,'a milestone replays');await studio.keyboard.press('Escape');await studio.locator('.cx-scene').waitFor({state:'detached'});assert.equal(await records(studio),stored,'replaying a milestone writes nothing');
 // Every category has its own scene, and lights, score changes and the year reel come straight from the records.
 assert.deepEqual(await studio.evaluate(()=>Object.keys(DEFAULT_TOPICS).filter(k=>!CommunicatorScenes.names.includes(k))),[],'every category has a scene');
 const facts=await studio.evaluate(()=>{
  const reps=['2025-11-02','2026-01-05','2026-01-06','2026-01-07','2026-02-03','2026-02-04'].map((d,i)=>({id:'y'+i,date:d+'T17:00:00.000Z',drill:'Explain It Back',skill:'clarity',topic:DEFAULT_TOPICS.sports.items[i],score:50+i*5,scoreOrigin:'assistant'}));
  S.reps=reps;S.grades=reps.map((r,i)=>({date:r.date,topic:r.topic,overall:r.score,scores:{clarity:5,structure:3+i}}));
  const one=CommunicatorSpace.lights(),kept=one[0].at.join();S.reps=[...reps,{...reps[0],id:'z',topic:'Something else entirely'}];const two=CommunicatorSpace.lights();S.reps=reps;
  const html=reviewBody(S.grades.at(-1)),list=CommunicatorYear.chapters(2026);nav('progress');
  return {lights:[one.length,two.length,two.some(l=>l.at.join()===kept)],years:CommunicatorYear.years(),titles:list.map(c=>c.title),improved:/is-most-improved"><dt>Structure <b>Most improved, up 1</.test(html),from:/data-score="75" data-last="70"/.test(html),empty:CommunicatorYear.chapters(2024).length};
 });
 assert.deepEqual(facts,{lights:[6,7,true],years:[2026,2025],titles:['Your 2026','5 conversations','Sports','Every score you earned','Your best: 75','Structure grew most','3 days in a row','January','That was 2026'],improved:true,from:true,empty:0});
 const reelBefore=await records(studio);await studio.locator('.cy-card .btn').first().click();assert(await studio.locator('.cy-reel').evaluate(n=>n.open&&n.getBoundingClientRect().width===innerWidth&&n.getBoundingClientRect().height===innerHeight),'the reel fills the screen');assert.equal(await studio.locator('.cy-reel [data-go="pause"]').count(),0,'reduced motion never moves on by itself');
 await studio.waitForTimeout(300);assert.deepEqual(await faint(studio),[],'the reel reads against the sky');for(const n of await studio.locator('.cy-tools button').all()){const b=await n.boundingBox();assert(b.height>=44&&b.width>=44);}
 for(let i=0;i<8;i++)await studio.locator('.cy-reel [data-go="next"]').click();assert.equal(await studio.locator('.cy-copy h2').innerText(),'That was 2026');await studio.keyboard.press('Escape');await studio.locator('.cy-reel').waitFor({state:'detached'});assert.equal(await records(studio),reelBefore,'the reel writes nothing');
 const samples=await studio.evaluate(()=>{
  S.reps=Array.from({length:9},(_,i)=>({date:'2020-01-'+String(i+1).padStart(2,'0'),score:i*10}));
  S.reps.reverse();S.reps.push({date:'2099-01-01',score:100},{date:'2020-01-09',score:98,scoreOrigin:'automated'});
  S.reps=S.reps.map((rep,i)=>({...rep,id:'trend-'+i,drill:'One point',skill:'clarity',topic:'Speak clearly'}));
  const prior=JSON.stringify(S.reps);nav('progress');
  return {scores:CommunicationImprovements.recentScores().scores,same:prior===JSON.stringify(S.reps)};
 });
 assert.deepEqual(samples,{scores:[20,30,40,50,60,70,80],same:true});
 assert.equal(await studio.locator('.cm-trend circle').count(),7);
 await motion.close();
 // The score reveal runs once, even while its figure is still rolling.
 const live=await browser.newContext({viewport:{width:393,height:852},reducedMotion:'no-preference'}),roll=await live.newPage();await live.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false,configurable:true});sessionStorage.setItem('mc_first_light','1');});
 await roll.goto(origin+'/communication-trainer.html');await ready(roll);
 await roll.evaluate(()=>{window.seen=0;new MutationObserver(l=>{for(const r of l)for(const n of r.addedNodes)if(n.className==='cx-sparks')seen++;}).observe(document.body,{childList:true});launchDrill(DRILLS.find(d=>d.id==='explainback'),{topic:allTopics()[0]});curDrill.sent=true;render();document.getElementById('gradeBox').value='Score: 84/100';saveGradePaste('gradeBox');});
 await roll.waitForFunction(()=>window.seen>0);await roll.waitForTimeout(900);assert.equal(await roll.evaluate(()=>window.seen),1,'one burst for one score');assert.equal(await roll.locator('.cg-score strong').innerText(),'84');await live.close();
 console.log(engine+': '+reports.length+' Communicator openings, all investing references, topic editors, draft recovery and saved receipt/history passed');
}finally{writeFileSync(path.join(out,'craft-report.json'),JSON.stringify(reports,null,2));await browser.close();await new Promise(r=>server.close(r));}

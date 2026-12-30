// One conversation with Claude, and the same five steps done here, on a phone.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engine=process.env.ATLAS_BROWSER_ENGINE||'chromium',engines=createRequire(import.meta.url)('playwright');
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer((req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!f.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(f)]||'text/plain');res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await engines[engine].launch({headless:true}),errors=[];
const TOPIC='Why do people accept being governed?',FIX='Give a second reason before your example.';
try{
 for(const [width,theme]of [[393,'light'],[320,'dark']]){
  const ctx=await browser.newContext({viewport:{width,height:852},colorScheme:theme,reducedMotion:'reduce',timezoneId:'America/Winnipeg'});
  await ctx.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());
  await ctx.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t;},readText:async()=>window.toPaste||''}});
   class Speech{start(){setTimeout(()=>{this.onstart?.();const e=[{transcript:'Order lets people plan their lives.'}];e.isFinal=true;this.onresult?.({resultIndex:0,results:[e]});},20);}stop(){}abort(){}}
   window.SpeechRecognition=window.webkitSpeechRecognition=Speech;
  });
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
  const ready=()=>p.waitForFunction(()=>!!window.CommunicatorGuided&&!!window.CoreAppFinish);
  const step=async(n,name)=>{assert.match(await p.locator('.cg-feed').innerText(),new RegExp('Step '+n+' of 5 · '+name));
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,name+' fits '+width+'px');
   const small=await p.locator('.cg button:visible,.cg a.btn:visible,.cg summary:visible').evaluateAll(ns=>ns.map(n=>[n.textContent,n.getBoundingClientRect().height]).filter(([,h])=>h<43.5));assert.deepEqual(small,[],name+' controls are comfortable');};
  const press=name=>p.getByRole('button',{name,exact:true}).click();
  await p.goto('http://127.0.0.1:'+server.address().port+'/communication-trainer.html');await ready();
  const before=await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith('mc_')).sort()));
  assert.equal(await p.locator('.cg-next').count(),1);await press('Another topic');
  assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith('mc_')).sort())),before,'browsing topics writes nothing');
  // One conversation: a single link out, one paste back.
  const shut=t=>p.evaluate(v=>{window.toPaste=v;},t);
  // Pinned, because a random pick could be the Winnipeg step the big ideas check needs later.
  await p.evaluate(()=>CommunicatorGuided.show(allTopics().find(t=>t.cat==='sports')));
  await press('Start practice');const topic=await p.locator('.cg .topic').innerText();
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'the Claude card fits '+width+'px');
  const start=p.getByRole('link',{name:'Start with Claude',exact:true}),href=new URL(await start.getAttribute('href'));
  assert.equal(href.origin+href.pathname,'https://claude.ai/new');assert(href.searchParams.get('q').includes(topic));assert(href.href.length<4000,'the prompt fits a link: '+href.href.length);
  const popup=p.waitForEvent('popup');await start.click();await (await popup).close();
  assert.equal(await p.evaluate(()=>window.copied),href.searchParams.get('q'),'the prompt is also copied');
  await p.getByRole('heading',{name:'Bring your score back'}).waitFor();
  await p.reload();await ready();await press('Resume practice');await p.getByRole('heading',{name:'Bring your score back'}).waitFor();
  await shut(href.searchParams.get('q'));await press('Paste result');assert.equal(await p.evaluate(()=>S.grades.length),0,'the prompt itself is not a score');
  await shut('Good work.\n\n**RESULT**\n**Topic:** Reworded by Claude\n**Score:** 71/100\n**Goal 1, The main idea came first and was accurate:** 4/5\n**Goal 2, Explained the why with an example:** 2/5\n**Clarity:** 7/10\n**Missed:** The cost; Who pays\n**Correct:** none\n**Next:** Lead with the example.\n\nWant to try again?');
  await press('Paste result');assert.match(await p.locator('.cg-score').innerText(),/71/);assert(await p.getByText('Who pays').isVisible());assert.match(await p.locator('.cg-goals').innerText(),/Explained the why with an example\s+2\/5/);assert(await p.getByText('Lead with the example.').isVisible());
  await press('Try it once more');await p.locator('#gradeBox').fill('78');await press('Show my score');assert.match(await p.locator('.cg-score').innerText(),/78/);
  await press('Finish topic (+10 XP)');assert.deepEqual(await p.evaluate(()=>[S.reps.length,S.reps[0].score,S.reps[0].scoreOrigin]),[1,78,'assistant']);
  assert.equal(await p.evaluate(t=>allTopics().some(x=>x.text===t),topic),false);
  await p.evaluate(()=>{S.reps=[];S.grades=[];save();nav('dash');});
  // The same steps without Claude's chat.
  await p.locator('[data-idea="taxes"]').click();assert.match(await p.locator('.cg-idea h3').innerText(),/Taxes/);await p.locator('[data-idea="power"]').click();
  assert.equal(await p.locator('.cg-map button').evaluateAll(ns=>ns.every(n=>{const b=n.getBoundingClientRect(),m=n.parentElement.getBoundingClientRect();return b.width>=43.5&&b.height>=43.5&&b.left>=m.left-1&&b.right<=m.right+1;})),true,'each idea is easy to tap');await press('Practice this step');await p.getByText('Practice options',{exact:true}).click();await press('Practice here without Claude');await step(1,'Brief');
  await press('Copy brief prompt');assert.match(await p.evaluate(()=>window.copied),/first principles/i);
  await p.evaluate(()=>{window.toPaste='THE IDEA: people trade some freedom for order.';});await press('Paste');
  await press('Next: make it yours');await step(2,'Synthesize');
  assert.equal(await p.getByText('people trade some freedom').count(),0,'the brief is put away');
  await p.getByLabel('Up to five keywords, separated by commas').fill('order, consent');
  await press('Next: say it out loud');await step(3,'Recite');assert.deepEqual(await p.locator('.cg-cues li').allInnerTexts(),['order','consent']);
  await press('Start speaking');await p.waitForFunction(()=>recOn&&!!timerInt&&/Order lets/.test(curDrill.tx));await press('Stop');
  await step(4,'Review');assert.match(await p.locator('#txBox').inputValue(),/Order lets people plan/);assert.equal(await p.evaluate(()=>recOn||!!timerInt),false);
  await press('Copy review prompt');const prompt=await p.evaluate(()=>window.copied);assert.match(prompt,/people trade some freedom for order/);assert.match(prompt,/Order lets people plan/);
  await step(5,'Score');assert.equal(await p.locator('input[type="range"]').count(),0,'nobody scores themselves');await p.reload();await ready();await press('Resume practice');await step(5,'Score');
  await p.evaluate(({topic,fix})=>{window.toPaste='A fair start.\n'+JSON.stringify({type:'commgrade',drill:'Explain It Back',topic,overall:64,scores:{clarity:7,structure:6,accuracy:8,coverage:5,conversation:6,reasoning:6},missed:['Legitimacy'],inaccurate:[],strongest:'Clear.',weakest:'Short.',fix});},{topic:TOPIC,fix:FIX});
  await press('Paste result');assert.match(await p.locator('.cg-score').innerText(),/64/);assert(await p.getByText('Legitimacy').isVisible());assert(await p.getByText(FIX).isVisible());await step(5,'Score');
  await press('Finish topic (+10 XP)');
  assert.deepEqual(await p.evaluate(()=>[S.reps.length,S.reps[0].score,S.reps[0].scoreOrigin,xp()]),[1,64,'assistant',10]);
  await p.reload();await ready();
  assert.equal(await p.evaluate(t=>allTopics().some(x=>x.text===t),TOPIC),false,'the topic does not come back');
  await p.locator('[data-idea="taxes"]').click();assert.match(await p.locator('.cg-idea h3').innerText(),/Taxes/);await p.locator('[data-idea="power"]').click();
  assert.equal(await p.locator('.cg-map button').evaluateAll(ns=>ns.every(n=>{const b=n.getBoundingClientRect(),m=n.parentElement.getBoundingClientRect();return b.width>=43.5&&b.height>=43.5&&b.left>=m.left-1&&b.right<=m.right+1;})),true,'each idea is easy to tap');await press('Practice this step');assert.match(await p.locator('.cg .topic').innerText(),/Winnipeg/,'the path moves from the principle to home');
  assert(await p.getByText(FIX).isVisible(),'the last recommendation opens the next practice');
  // A ladder challenge done entirely in the chat.
  await p.evaluate(()=>{curDrill=null;Store.set('practiceDraft',null);CommunicationImprovements.startChallengePractice('clear-point');});assert.equal(await p.locator('input[type="range"]').count(),0);
  const card=p.locator('.card.rubric'),out=p.waitForEvent('popup');await card.getByRole('link',{name:'Open Claude',exact:true}).click();await (await out).close();
  assert.match(await p.evaluate(()=>window.copied),/one exercise[\s\S]*Goal 3, Ended with why it matters: \[1-5\]\/5/);
  await shut('RESULT\nScore: 66/100\nGoal 1, a: 4/5\nGoal 2, b: 5/5\nGoal 3, c: 4/5\nNext: Shorter.');await press('Paste result');assert.match(await card.innerText(),/66/);
  const tight=await card.locator('button:visible,a.btn:visible').evaluateAll(ns=>ns.filter(n=>n.getBoundingClientRect().height<43.5).length);assert.equal(tight,0);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  await press('Save practice (+10 XP)');assert.match(await p.locator('.cl-receipt').innerText(),/Challenge completed/i);
  await ctx.close();console.log('Guided practice passed',width,theme,engine);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close();}

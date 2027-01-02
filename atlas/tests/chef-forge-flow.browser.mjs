import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.FLOW_BROWSER||'chromium',root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=path.join(root,'artifacts/chef-forge-flow');mkdirSync(out,{recursive:true});
const server=createServer((req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!f.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css','.png':'image/png','.ttf':'font/ttf'})[path.extname(f)]||'text/plain');res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true});
try{
 for(const theme of ['dark','light']){
 const c=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'America/Winnipeg',colorScheme:theme}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(origin+'/the-chef.html#week');await p.waitForSelector('.today');
 const chefRecord=()=>p.evaluate(()=>localStorage.getItem('chef:state'));
 const before=await chefRecord();await p.locator('.day').first().locator('[data-act="add-slot"][data-meal="dinner"]').click();await p.waitForSelector('.pick-banner');
 await p.locator('#recipe-search').fill('mushroom thyme chicken');await p.waitForTimeout(250);await p.locator('.recipe-row').first().click();
 assert.match(await p.locator('#sheet [data-act="add"]').textContent(),/tonight's dinner/);await p.screenshot({path:path.join(out,'chef-pick-'+theme+'.png')});
 await p.locator('#sheet [data-act="sheet-close"]').click();assert.equal(await chefRecord(),before,'Closing the recipe does not change saved meals');
 await p.locator('.recipe-row').first().click();await p.locator('#sheet [data-act="add"]').click();await p.waitForSelector('.today-meal');
 let saved=JSON.parse(await chefRecord());const day=Object.keys(saved.week)[0];assert.equal(saved.week[day].dinner.r,'kitchen-mushroom-chicken');assert.equal(saved.week[day].dinner.s,4,'a four-serving dinner feeds two tonight and two tomorrow');
 await p.locator('.today-meal').first().click();await p.locator('#sheet [data-act="slot-remove"]').click();assert.deepEqual(JSON.parse(await chefRecord()).week,{},'Removing the dinner removes its leftovers');
 await p.evaluate(()=>{if(document.querySelector('#sheet').open)closeSheet();});await p.waitForTimeout(100);await p.evaluate(()=>openSheet('recipe',{id:'l01'}));
 await p.locator('.ing[data-key="rice"]').click();await p.locator('.swap-row[data-to="quinoa"]').click();
 assert.match(await p.locator('.ing[data-key="rice"]').textContent(),/quinoa.*instead of rice/);assert.equal(await p.evaluate(()=>document.activeElement.dataset.key),'rice','focus returns to the swapped ingredient');
 await p.locator('.ing[data-key="corn"]').click();await p.locator('#swap-own-name').fill('Edamame');await p.locator('.swap-own button').click();
 assert.deepEqual(JSON.parse(await chefRecord()).swaps,{l01:{rice:{to:'quinoa'},corn:{own:'Edamame'}}});await p.screenshot({path:path.join(out,'chef-swap-'+theme+'.png')});
 await p.locator('#sheet [data-view="method"]').click();assert.match(await p.locator('.swap-notes').textContent(),/Quinoa instead of rice/);await p.locator('#sheet [data-view="ingredients"]').click();
 await p.locator('[data-act="swap-clear"]').click();assert.deepEqual(JSON.parse(await chefRecord()).swaps,{});await p.locator('#sheet [data-act="sheet-close"]').click();
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
 await p.goto(origin+'/workout-forge.html');await p.waitForFunction(()=>!!window.ForgeSession);
 await p.waitForSelector(".fg-home");
 await p.evaluate(()=>{state.openDay=PROGRAM[0].key;render();});await p.locator('[data-act="live"]').first().click();await p.waitForSelector('.forge-focus .forge-live-panel');
 const first=await p.evaluate(()=>{const items=orderedItems(dayBy(state.live.key)),i=items.findIndex(it=>it.track==='load');state.live.exIdx=i;const id=effId(items[i]);state.draft[id]={sets:[{w:'10',r:''}]};saveDraft();render();return {id,index:i};});
 await p.evaluate(()=>{ForgeSession.goExercise(orderedItems(dayBy(state.live.key)).length-1);});await p.locator('.ff-top [data-ff="menu"]').click();await p.locator('.ff-menu [data-act="livefinish"]').click();await p.waitForSelector('#forge-entry-error');assert.equal(await p.evaluate(()=>state.live.exIdx),first.index,'Finish takes you to incomplete exercise');assert.equal(await p.evaluate(()=>state.sessions.length),0);await p.screenshot({path:path.join(out,'forge-validation-'+theme+'.png')});
 assert.equal(await p.locator('.forge-focus [data-ff-field="w"]').inputValue(),'10','the incomplete set opens in the editor');await p.locator('.forge-focus [data-ff-field="r"]').fill('5');await p.locator('.forge-focus [data-ff="log"]').click();await p.locator('.ff-top [data-ff="menu"]').click();await p.locator('.ff-menu [data-act="livefinish"]').click();await p.waitForSelector('#forge-confirm[open]');await p.screenshot({path:path.join(out,'forge-finish-'+theme+'.png')});await p.keyboard.press('Escape');assert.equal(await p.locator('#forge-confirm').count(),0);assert(await p.locator('.ff-menu [data-act="livefinish"]').evaluate(e=>e===document.activeElement),'Escape restores focus');
 await p.locator('[data-act="livefinish"]').click();await p.locator('#forge-confirm').getByRole('button',{name:'Save and finish',exact:true}).click();await p.waitForSelector('#forge-session-summary');assert.equal(await p.evaluate(()=>state.sessions.length),1);assert.equal(await p.evaluate(()=>state.live),null);
 await p.reload();await p.waitForFunction(()=>!!window.ForgeSession);assert.equal(await p.evaluate(()=>state.sessions.length),1,'saved workout survives reload');
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));assert.deepEqual(errors,[]);await c.close();
 }
 console.log(engine+': Chef picking, cancellation and verified saving; Forge inline recovery, focus and session saving passed');
}finally{await browser.close();server.close();}

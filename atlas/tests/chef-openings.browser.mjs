// Exercise Chef's real navigation, cooking, planning and shopping handoff at phone and desktop sizes.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=process.env.ATLAS_SCREENSHOTS||'/tmp/chef-openings';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.ttf':'font/ttf','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const server=createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true}),reports=[];
async function preview(p,view){
 const data=(await p.screenshot({type:'jpeg',quality:56})).toString('base64');
 for(let i=0;i<data.length;i+=3000)console.log('CHEF-VIEW-'+view+' '+data.slice(i,i+3000));
}
async function go(page,label){
  const dock=page.locator('#atlas-page-navigation');
  const button=dock.getByRole('button',{name:label,exact:true});
  if(await button.count())await button.click();
  else{
    await dock.locator('[data-more]').click();
    await page.locator('#atlas-page-menu').getByRole('button',{name:label,exact:true}).click();
  }
}
async function listItem(page,name,quantity){
  await page.locator('#g-extra-name').fill(name);
  await page.locator('#g-extra-qty').fill(quantity);
  await page.locator('#g-add-form button').click();
}
try{
 for(const [theme,width,size] of [['light',393,16],['dark',320,32],['dark',852,16],['light',1152,16]]){
  const ctx=await browser.newContext({viewport:{width,height:width===852?393:852},colorScheme:theme,reducedMotion:'reduce',timezoneId:'America/Winnipeg'});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await ctx.route('https://qchamby204.github.io/my-dashboards/**',async route=>{
    const file=new URL(route.request().url()).pathname.replace('/my-dashboards/','');
    try{await route.fulfill({body:readFileSync(path.join(root,file)),contentType:types[path.extname(file)]||'text/plain'});}catch{await route.abort();}
  });
  await p.addInitScript(()=>{
    window.testClipboard='';
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.testClipboard=v;}}});
  });
  await p.goto(origin+'/the-chef.html');await p.waitForSelector('#k-feature-plan');
  if(size===32)await p.addStyleTag({content:'html.atlas-neumo,html.atlas-neumo body{font-size:32px!important}'});
  const record=()=>p.evaluate(()=>localStorage.getItem('chef:state'));
  const original=await record();
  assert(await p.locator('.k-feature img').evaluate(n=>n.complete&&n.naturalWidth>0));
  assert.equal(await p.locator('#cards .recipe-card').count(),24);
  const covers=p.locator('#cards img.k-thumb');
  assert.equal(await covers.count(),24);
  assert.equal(new Set(await covers.evaluateAll(images=>images.map(i=>i.src))).size,24);
  await covers.evaluateAll(images=>Promise.all(images.map(i=>{i.loading='eager';return i.decode();})));
  assert(await covers.evaluateAll(images=>images.every(i=>i.naturalWidth>0&&i.offsetWidth>150&&i.offsetHeight>=130)));
  await covers.first().scrollIntoViewIfNeeded();
  if(width===393)await preview(p,'photos'+width);
  await p.screenshot({path:path.join(out,'chef-photos-'+width+'.png')});
  assert(await p.evaluate(()=>!!window.ChefHUD&&document.documentElement.classList.contains('hud-on')));
  const firstPick=await p.locator('.k-feature h2').innerText();
  await p.locator('#k-next-pick').click();
  assert.notEqual(await p.locator('.k-feature h2').innerText(),firstPick);
  await p.locator('[data-shelf="tray"]').click();
  assert.equal(await p.locator('#cards .recipe-card').count(),3);
  await p.locator('[data-shelf="all"]').click();
  if(!await p.locator('#menu-preview').isVisible())await p.locator('.k-menu summary').click();
  await p.locator('#menu-preview').click();
  assert.equal(await p.locator('#menu-dates select').count(),3);
  await p.locator('#menu-close').click();
  assert.equal(await record(),original);
  for(const [label,view] of [['Plan','week'],['Shop','groceries'],['Saved','favourites'],['Recipes','ingredients']]){
    await go(p,label);assert.equal(await p.locator('#chef-opening').getAttribute('data-view'),view);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' fits viewport '+width);
  }
  assert.equal(await record(),original,'Navigation preserves the exact record');
  await p.screenshot({path:path.join(out,'chef-recipes-'+width+'.png')});
  await p.locator('#f-search').fill('overnight');assert((await p.locator('#cards .recipe-card').count())>0);
  await p.locator('#f-search').fill('');await p.locator('#k-more').click();assert.equal(await p.locator('#cards .recipe-card').count(),12);
  await p.locator('#k-more').click();assert.equal(await p.locator('#cards .recipe-card').count(),24);
  await p.locator('.k-feature [data-cook]').click();assert(await p.locator('#cook-title').isVisible());await p.keyboard.press('Escape');
  await p.locator('#k-feature-plan').click();await p.locator('#prep-cancel').click();assert.equal(await record(),original);
  await go(p,'Shop');await listItem(p,'Coffee beans','1 bag');
  await p.locator('.k-notes>summary').click();await p.locator('#g-notes').fill('Use my usual store. Budget $90 CAD.');await p.locator('#g-save-notes').click();
  await p.locator('#g-copy').click();let copied=await p.evaluate(()=>window.testClipboard);
  assert.match(copied,/Build a grocery cart/);assert.match(copied,/Coffee beans — 1 bag/);assert.match(copied,/Budget \$90 CAD/);
  await p.locator('[data-extra-check]').check();assert(await p.locator('#g-copy').isDisabled());
  await p.locator('#g-scope').selectOption('all');await p.locator('#g-plain').click();copied=await p.evaluate(()=>window.testClipboard);
  assert.match(copied,/Coffee beans — 1 bag/);assert(!copied.includes('Build a grocery cart'));assert(!copied.includes('Budget'));
  await p.reload();await p.waitForSelector('#groceries-view');assert(await p.locator('[data-extra-check]').isChecked());
  await go(p,'Recipes');
  await p.locator('#cards [data-id="kitchen-miso-chicken"] [data-add]').click();
  const tomorrow=await p.locator('#prep-start option').nth(1).getAttribute('value');
  await p.locator('#prep-start').selectOption(tomorrow);await p.locator('#prep-with-lunch').click();
  assert.match(await p.locator('#prep-coverage').innerText(),/4 portions to make/);
  await p.locator('#prep-save').click();assert.equal(new URL(p.url()).hash,'#planner');
  const prep=await p.evaluate(()=>Object.values(state.preparations)[0]);assert.equal(prep.startDate,tomorrow);assert.equal(prep.days,1);
  assert(await p.locator('#week img.chef-meal-art').first().isVisible());
  await p.locator('#week [data-cook]').first().click();assert.equal(await p.locator('#cook-servings').inputValue(),'4');
  await p.locator('[data-cook-view="method"]').click();await p.locator('#cook-steps input').first().check();await p.keyboard.press('Escape');
  await go(p,'Shop');await p.locator('#g-copy').click();copied=await p.evaluate(()=>window.testClipboard);
  assert.match(copied,/boneless skinless chicken thighs — 600 g/);assert(!copied.includes('Coffee beans'));
  await p.locator('[data-check="boneless skinless chicken thighs"]').check();await p.locator('#g-copy').click();assert(!(await p.evaluate(()=>window.testClipboard)).includes('chicken thighs'));
  await p.locator('#g-scope').selectOption('all');await p.locator('#g-plain').click();assert((await p.evaluate(()=>window.testClipboard)).includes('chicken thighs — 600 g'));
  await p.screenshot({path:path.join(out,'chef-shop-'+width+'.png')});
  await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')};document.execCommand=()=>false;});
  await p.locator('#g-copy').click();assert(await p.locator('#g-export').isVisible());assert.match(await p.locator('#g-result').innerText(),/selected/);
  assert(await p.locator('#g-export').evaluate(n=>n.selectionEnd-n.selectionStart===n.value.length));
  await p.locator('[data-extra-remove]').click();assert.equal(await p.locator('[data-extra-check]').count(),0);
  await p.goBack();await p.waitForSelector('#week-view');assert.equal(new URL(p.url()).hash,'#planner');
  // A returning cook may have a five-portion cookbook dinner, not a daily pick.
  assert(await p.evaluate(()=>savePreparation(daysPlan('d34',localDateKey(),1,5))));
  await go(p,'Recipes');await p.reload();await p.waitForSelector('.k-cover');
  const saved=await record();
  assert.match(await p.locator('.k-feature h2').innerText(),/Jerk Chicken/);
  assert.match(await p.locator('.k-feature-time').innerText(),/5 portions/);
  const hero=p.locator('.k-cover');
  await hero.evaluate(i=>i.decode());
  assert.match(await hero.getAttribute('src'),/chef-jerk-chicken/);
  assert(await hero.evaluate(i=>i.offsetWidth>200&&i.offsetHeight>150&&i.naturalWidth>0));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'saved dinner fits '+width);
  if(width===393||width===1152)await preview(p,'planned'+width);
  await p.screenshot({path:path.join(out,'chef-planned-'+width+'.png')});
  await p.locator('.k-feature [data-cook]').click();
  assert.equal(await p.locator('#cook-servings').inputValue(),'5');
  assert(await p.locator('#cook-photo img').isVisible());await p.keyboard.press('Escape');
  await p.locator('#k-feature-plan').click();await p.locator('#prep-cancel').click();
  assert.equal(await record(),saved);
  await p.route('**/chef-jerk-chicken.webp',route=>route.abort());
  await p.reload();
  await p.waitForSelector('.k-cover[src$="chef-prep-board.webp"]');
  await hero.evaluate(i=>i.decode());
  assert.match(await p.locator('.k-feature h2').innerText(),/Jerk Chicken/);
  assert.equal(await record(),saved);
  assert.deepEqual(errors,[]);reports.push({theme,width,size});await ctx.close();
 }
 console.log(engine+': '+reports.length+' responsive Chef cooking, plan and shopping journeys passed');
}finally{writeFileSync(path.join(out,'chef-openings-report.json'),JSON.stringify(reports,null,2));await browser.close();await new Promise(r=>server.close(r));}

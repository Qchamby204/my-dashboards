// Exercise public pages in an isolated origin with synthetic local records.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=fileURLToPath(new URL('../../',import.meta.url));
const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',json:'application/json'};
const origin='https://qchamby204.github.io/my-dashboards/';
const browser=await createRequire(import.meta.url)('playwright')[engine].launch();
try{
  const context=await browser.newContext({viewport:{width:390,height:844},colorScheme:'light',timezoneId:'America/Winnipeg',reducedMotion:'reduce',serviceWorkers:'block'});
  // No network requests or activity in a real dashboard.
  await context.route('**/*',async route=>{
    const url=route.request().url();
    if(!url.startsWith(origin))return route.abort();
    const file=path.resolve(root,new URL(url).pathname.slice('/my-dashboards/'.length)||'index.html');
    if(!file.startsWith(root))return route.abort();
    try{await route.fulfill({body:await readFile(file),contentType:types[path.extname(file).slice(1)]||'application/octet-stream'});}
    catch{await route.fulfill({status:404,body:''});}
  });
  const p=await context.newPage();
  p.setDefaultTimeout(10000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin);
  await p.evaluate(()=>{
    localStorage.setItem('operationsCadence.v1',JSON.stringify({log:[{id:'a',done:false,due:'2020-01-01',text:'Hidden title'}]}));
    localStorage.setItem('herald:v1',JSON.stringify({videos:[{id:'test',fmt:'long',title:'Example',script:'Sample text',status:'draft',opt:{},pub:{},metrics:{}}]}));
  });
  await p.locator('.ax-review').click();
  await p.locator('#pw-ops').filter({hasText:/1 overdue/}).waitFor();
  assert(!(await p.locator('#practice').innerText()).includes('Hidden title'));
  const contrast=await p.locator('#pw-next').evaluate(heading=>{
    function luminance(colour){
      const [r,g,b]=colour.match(/[\d.]+/g).slice(0,3).map(n=>{
        const c=Number(n)/255;
        return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;
      });
      return 0.2126*r+0.7152*g+0.0722*b;
    }
    const fore=luminance(getComputedStyle(heading).color);
    const back=luminance(getComputedStyle(heading.closest('.pw-lead')).backgroundColor);
    return (Math.max(fore,back)+0.05)/(Math.min(fore,back)+0.05);
  });
  assert(contrast>=4.5,'The first action is legible on the coloured card in light mode');
  await p.locator('#results summary').click();
  await p.locator('[name=meetings]').fill('0');
  await p.locator('#week-save').click();
  await p.locator('#pw-saved').filter({hasText:'1 of 6 totals saved'}).waitFor();
  await p.locator('#pw-progress').click();
  await p.getByRole('button',{name:'Record publication',exact:true}).click();
  const dialog=p.getByRole('dialog');
  const submit=dialog.getByRole('button',{name:'Save publication'});
  await submit.click();
  assert(await dialog.isVisible(),'unconfirmed publication is blocked');
  await dialog.getByRole('checkbox').check();
  await submit.click();
  await dialog.waitFor({state:'detached'});
  await p.getByRole('link',{name:'Back to practice week'}).click();
  await p.locator('#pw-progress').filter({hasText:'1 of 4 targets met'}).waitFor();
  await p.locator('#results summary').click();
  assert.equal(await p.locator('[name=meetings]').inputValue(),'0');
  assert.equal(await p.locator('[name=funded]').inputValue(),'');
  assert.equal(await p.locator('#pw-long b').textContent(),'1 / 1');
  assert.equal(await p.locator('#pw-short b').textContent(),'0 / 2');
  assert.equal(await p.locator('#pw-linkedin b').textContent(),'0 / 1');
  assert.deepEqual(errors,[]);
  console.log('Practice week and publication confirmation passed in '+engine);
}finally{await browser.close();}

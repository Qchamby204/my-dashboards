// Walk The Herald on a phone and a wide screen with invented content: load a library, build a week,
// edit, record approval, film, post, log an inquiry, export, clear and restore.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {library,brain} from './herald-sample.mjs';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=process.env.ATLAS_SCREENSHOTS||'/tmp/herald-app';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png'};
const server=createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!file.startsWith(root+path.sep))throw Error();const body=readFileSync(file);res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(body);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/the-herald.html',browser=await engines[engine].launch();
const file={name:'sample.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'herald',library,state:{schema:1,pieces:[],posts:[],inquiries:[],weeks:{},brain,settings:{name:'Sample'}}}))};
try{
 for(const [name,options] of Object.entries({phone:{viewport:{width:393,height:852},colorScheme:'dark',isMobile:true,hasTouch:true},small:{viewport:{width:320,height:640},colorScheme:'light',isMobile:true,hasTouch:true},wide:{viewport:{width:1280,height:860},colorScheme:'light'}})){
  const context=await browser.newContext({...options,reducedMotion:'reduce',acceptDownloads:true}),p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('herald:hub:v1')));
  const stage=async want=>p.waitForFunction(want=>HeraldCore.stage(JSON.parse(localStorage.getItem('herald:hub:v1')).pieces[0])===want,want);
  const load=async f=>{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.click('.view [data-act=load]')]);await chooser.setFiles(f);await p.waitForFunction(()=>!!localStorage.getItem('herald:hub:v1'));await p.waitForSelector('dialog.sheet .where');await audit('loaded');await p.click('dialog.sheet .row button:last-child');};
  // Calendar days are left out below: seven columns cannot be 44 wide on a phone, and the whole day cell takes the tap.
  const audit=async label=>{
   const r=await p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('button,a[href],input:not([type=hidden]),select')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&(b.height<43.5||b.width<43.5)&&!['checkbox','radio'].includes(e.type)&&!e.closest('.month');}).map(e=>{const b=e.getBoundingClientRect();return Math.round(b.width)+"x"+Math.round(b.height)+" "+e.outerHTML.slice(0,90);})}));
   assert(r.over<=1,name+' '+label+' scrolls sideways by '+r.over);assert.deepEqual(r.small,[],name+' '+label+' has small targets');await p.screenshot({path:path.join(out,name+'-'+label+'.png')});
  };
  await p.goto(url);await p.evaluate(()=>localStorage.setItem('herald:v1','earlier'));await audit('empty');
  await load(file);await p.goto(url+'#library/S01');await p.click('[data-act=week]');await p.click('dialog .go');await p.waitForSelector('#ptitle');
  assert.equal((await saved()).pieces.length,4,'one entry builds four drafts');
  await p.click('.para[data-line="0"]');await p.fill('#line','A new <b>first</b> line.');await p.click('[data-act=saveline]');
  assert((await saved()).pieces[0].text.startsWith('A new <b>first</b> line.'));assert.equal(await p.locator('.para b').count(),0,'script text is never treated as markup');
  await p.click('[data-act=final]');await stage('review');await p.click('[data-act=send]');await p.click('[data-act=approve]');await p.click('dialog .go');await stage('film');
  await p.fill('#ptitle','A changed title');await p.locator('#ptitle').blur();await stage('review');
  await p.click('[data-act=send]');await p.click('[data-act=approve]');await p.click('dialog .go');await stage('film');await audit('script');
  await p.click('[data-act=prompt]');await p.click('[data-p=good]');await stage('cut');await p.click('[data-act=cut]');await stage('ready');
  await p.click('[data-act=live]');await p.fill('dialog [name=url]','https://example.com/video');await p.click('dialog .go');await stage('posted');
  await p.goto(url+'#results');await p.click('.top [data-act=inquiry]');await p.click('dialog .go');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('herald:hub:v1')).inquiries.length===1);
  for(const view of ['home','scripts','library','calendar','review','film','slides','results','brain']){await p.goto(url+'#'+view);await p.waitForSelector('.view h1');await audit(view);}
  await p.goto(url+'#home');await p.reload();await p.locator('[data-suite-settings-open]:visible').first().click();await p.waitForSelector('#suite-settings-sheet[open]');
  const download=p.waitForEvent('download');await p.click('[data-act=export]');const backup=await (await download).path(),before=await saved();
  await p.click('[data-act=reset]');await Promise.all([p.waitForEvent('load'),p.click('dialog.sheet [value=yes]')]);await p.waitForSelector('.next [data-act=load]');
  assert.equal(await saved(),null);assert.equal(await p.evaluate(()=>localStorage.getItem('herald:v1')),'earlier','the earlier records are left alone');
  await load({name:'backup.json',mimeType:'application/json',buffer:readFileSync(backup)});assert.deepEqual(await saved(),before,'a backup restores the same plan');
  // A ninety-day run: one tap or arrow key on the wall picks a day, and a piece opens with its production package.
  const run=await p.evaluate(()=>{const s=HeraldCore.blank(),from=HeraldCore.monday(HeraldCore.ymd(new Date()));s.settings={startWeek:from,rhythm:'daily',pillars:['Soil','Seeds','Tools','Visits','Stories']};for(let d=0;d<90;d++)for(const kind of ['episode','story','answer'])s.pieces.push({id:kind+d,kind,title:kind+' '+d,text:'Dig a small hole.',day:HeraldCore.addDays(from,d),pillar:s.settings.pillars[d%5],tier:1,parent:kind==='episode'?undefined:'episode'+d,src:{id:'G'}});return s;});
  await p.goto(url+'#home');await p.locator('[data-suite-settings-open]:visible').first().click();{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.click('#suite-settings-sheet [data-act=load]')]);await chooser.setFiles({name:'run.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'herald',library:[{id:'G',group:'Campaign',title:'Garden',parts:[['Shot list','Hands in the soil.']]}],state:run}))});}
  // Adding keeps what is here. Replacing is a separate, deliberate step.
  const mine=(await saved()).pieces;await audit('add');await p.click('dialog.sheet [value=add]');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.length===274);
  assert.deepEqual((await saved()).pieces.slice(0,4),mine,'adding a file leaves earlier work alone');assert.match(await p.locator('dialog.sheet').innerText(),/274 scripts/);await p.click('dialog.sheet [value=scripts]');await p.waitForFunction(()=>location.hash==='#scripts');assert.match(await p.locator('.top').innerText(),/274 scripts/);
  await p.goto(url+'#library');assert.match(await p.locator(".top").innerText(),/separate from the 274 scripts/);
  // Every number leads to that many things: the piles add up to the library, a section opens in full, and the plan lists every script.
  const total=await p.evaluate(()=>[...document.querySelectorAll('.shelf h3 b')].reduce((n,b)=>n+ +b.textContent.replace(/\D/g,''),0));assert.equal(total,await p.evaluate(()=>+document.querySelector('.top p:not(.clockline)').textContent.match(/^[\d,]+/)[0].replace(',','')));
  const section=p.locator('.shelf .item').first(),size=+(await section.locator('em').innerText());await section.click();assert.equal(await p.locator('#found .results .item').count(),size);
  await p.goto(url+'#scripts');await p.waitForSelector('#sfind');assert.equal(await p.locator('.list .item').count(),60);await p.click('[data-act=moreall]');assert.equal(await p.locator('.list .item').count(),274);
  await p.goto(url+'#home');await p.waitForSelector('#guide');await p.click('[data-act=guideoff]');assert.equal(await p.locator('#guide').count(),0);
  await p.locator('[data-suite-settings-open]:visible').first().click();{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.click('#suite-settings-sheet [data-act=load]')]);await chooser.setFiles({name:'run.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'herald',library:[{id:'G',group:'Campaign',title:'Garden',parts:[['Shot list','Hands in the soil.']]}],state:run}))});}
  await p.click('dialog.sheet summary');await p.click('dialog.sheet [value=all]');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.length===270);await p.click('dialog.sheet [value=no]');
  await p.focus('#wallmap');await p.keyboard.press('Home');await p.keyboard.press('ArrowRight');assert.match(await p.getAttribute('#wallmap','aria-valuetext'),/3 pieces/);assert.equal(await p.locator('#dayrow .item').count(),3);await audit('run');
  await p.locator('#dayrow .item').first().click();await p.waitForSelector('#ptitle');assert.equal(await p.inputValue('#ptitle'),'episode 1');assert.equal(await p.locator('.set a').count(),3);await p.click('.pack summary');await audit('package');
  // Back and forward return to the same place, and agree with the browser's own buttons.
  {const back=p.locator('[data-act=navback]'),fwd=p.locator('[data-act=navforward]'),at=h=>p.waitForFunction(h=>location.hash===h&&document.querySelector('.view h1'),h),y=()=>p.evaluate(()=>Math.round(scrollY));
  const fresh=await context.newPage();await fresh.goto(url);await fresh.waitForSelector('.view h1');assert(await fresh.locator('[data-act=navback]').isDisabled(),'a first visit has nowhere to go back to');assert(await fresh.locator('[data-act=navforward]').isDisabled());await fresh.close();
  await p.click('.dock [data-nav=scripts]');await at('#scripts');await p.selectOption('#pillarpick','Soil');const item=p.locator('.list .item').nth(20);await item.scrollIntoViewIfNeeded();const was=await y(),href=await item.getAttribute('href'),box=await p.evaluate(()=>document.querySelector('.list').scrollTop);
  await item.click();await at(href);assert(await fwd.isDisabled());await back.click();await at('#scripts');
  assert.equal(await p.inputValue('#pillarpick'),'Soil','the filter comes back');assert(Math.abs(await y()-was)<=2,name+' returns to the same place in the list');assert(Math.abs(await p.evaluate(()=>document.querySelector('.list').scrollTop)-box)<=2);
  await fwd.click();await at(href);await p.goBack();await at('#scripts');await p.goForward();await at(href);assert(await fwd.isDisabled());assert(!await back.isDisabled());
  // An edit left open is saved, with the words before it kept. A title being typed is saved too.
  await p.click('.para[data-line="0"]');await p.fill('#line','Dig a deeper hole.');await back.click();await at('#scripts');let one=(await saved()).pieces.find(x=>x.id===href.split('/')[1]);assert.equal(one.text,'Dig a deeper hole.');assert.equal(one.versions.at(-1).text,'Dig a small hole.');
  await fwd.click();await at(href);await p.fill('#ptitle','A title half typed');await back.click();await at('#scripts');one=(await saved()).pieces.find(x=>x.id===one.id);assert.equal(one.title,'A title half typed');
  // A reload keeps both directions, and a new turn clears forward.
  await p.reload();await p.waitForSelector('.view h1');assert(!await fwd.isDisabled());assert(!await back.isDisabled());await p.click('.dock [data-nav=library]');await at('#library');assert(await fwd.isDisabled());
  // A library section is a stop of its own.
  if(await p.inputValue('#libg')!=='All'){await p.selectOption('#libg','All');await p.fill('#libq','');}await p.locator('.shelf .item').first().click();assert.equal(await p.locator('.shelf').count(),0);await back.click();await p.waitForSelector('.shelf');await fwd.click();await p.waitForSelector('#found .results');await audit('history');}
  // Compliance: long videos wait, a plain short does not, and a batch goes out as one document.
  await p.goto(url+'#review');await p.waitForSelector('.rulelist');await audit('compliance');const need=await p.locator('.pickrow input:checked').count();assert(need>1);await p.locator('.pickrow input').first().uncheck();
  await p.click('[data-act=pack]');const doc=p.waitForEvent('download');await p.click('[data-save]');assert.match((await doc).suggestedFilename(),/\.docx$/);assert.equal((await saved()).pieces.filter(x=>x.approval?.status==='sent').length,0,'saving the document marks nothing');
  await p.click('dialog [value=sent]');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.filter(x=>x.approval?.status==='sent').length===n,need-1);await audit('sent');
  await p.locator('.view [data-act=changes]').first().click();await p.fill('dialog [name=note]','Say it softer.');await p.click('dialog .go');await p.waitForSelector('#ptitle');assert.match(await p.locator('.whybox').innerText(),/Say it softer/);
  await p.goto(url+'#review');await p.locator('.view [data-act=approve]').first().click();await p.click('dialog .go');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.filter(x=>x.approval?.status==='approved').length>=n,need-2);
  await p.goto(url+'#scripts/story50');await p.waitForSelector('.whybox.own');await p.click('[data-act=final]');assert.equal(await p.evaluate(()=>HeraldCore.stage(JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.find(x=>x.id==='story50'))),'film','a plain short goes straight to filming');
  await p.click('[data-act=istax]');await p.waitForSelector('.whybox:not(.own)');await p.click('[data-act=nottax]');await p.waitForSelector('.whybox.own');await p.click('[data-act=place][data-key=Facebook]');assert.deepEqual((await saved()).pieces.find(x=>x.id==='story50').where,['YouTube','LinkedIn']);
  await p.goto(url+'#scripts');await p.selectOption('#pillarpick','all');await p.selectOption('#placepick','long');assert.match(await p.locator('.listtools [role=status]').innerText(),/^90 of/);
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log('The Herald walks end to end in '+engine);
}finally{await browser.close();server.close();}

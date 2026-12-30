// Walk The Herald on a phone and a wide screen with invented content: load a library, build a week,
// edit, record approval, film, post, log an inquiry, export, clear and restore.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {library,brain} from './herald-sample.mjs';
import {faint} from './herald-contrast.mjs';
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
  const load=async f=>{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('.view [data-act=load]:visible').first().click()]);await chooser.setFiles(f);await p.waitForFunction(()=>!!localStorage.getItem('herald:hub:v1'));await p.waitForSelector('dialog.sheet .where');await audit('loaded');await p.click('dialog.sheet .row button:last-child');};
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
  await stage('review');await p.click('[data-act=send]');await p.click('[data-act=approve]');await p.click('dialog .go');await stage('film');
  await p.fill('#ptitle','A changed title');await p.locator('#ptitle').blur();await stage('review');
  await p.click('[data-act=send]');await p.click('[data-act=approve]');await p.click('dialog .go');await stage('film');await audit('script');
  await p.click('[data-act=prompt]');await p.click('[data-p=good]');await stage('ready');
  await p.click('[data-act=live]');await p.fill('dialog [name=url]','https://example.com/video');await p.click('dialog .go');await stage('posted');
  await p.goto(url+'#results');await p.click('.top [data-act=inquiry]');await p.click('dialog .go');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('herald:hub:v1')).inquiries.length===1);
  for(const view of ['home','scripts','calendar','more','review','pillars','library','slides','results','brain']){await p.goto(url+'#'+view);await p.waitForSelector('.view h1');await audit(view);}
  // Words stay readable on all four skies, in light and dark, at the top of a page and part way down it.
  for(const theme of ['dark','light'])for(const sky of ['dawn','day','dusk','night'])for(const view of name==='wide'?['home','calendar']:['home','scripts','calendar']){
   await p.goto(url+'#'+view);await p.waitForSelector('.view h1');await p.evaluate(([theme,sky])=>{const d=document.documentElement.dataset;d.theme=theme;d.sky=sky;},[theme,sky]);
   // The clouds are checked where they are thickest: right over the words at the top.
   await p.evaluate(()=>document.querySelectorAll('.heaven i').forEach((c,i)=>{c.style.setProperty('--x',(i*22-12)+'vw');}));
   for(const y of [0,260]){await p.evaluate(y=>scrollTo(0,y),y);assert.deepEqual(await faint(p),[],[name,view,theme,sky,y].join(' ')+' has faint text');}
  }
  // The colour key names every colour the month uses.
  await p.goto(url+'#calendar');await p.waitForSelector('.cal .day');
  assert.deepEqual(await p.evaluate(()=>{const of=q=>new Set([...document.querySelectorAll(q)].flatMap(x=>[...x.classList].filter(c=>/^k\d$/.test(c)))),key=of('.legend .cats i');return [...of('.day .chip')].filter(k=>!key.has(k));}),[],name+' calendar key leaves out a colour');
  await p.goto(url+'#home');await p.reload();await p.locator('[data-suite-settings-open]:visible').first().click();await p.waitForSelector('#suite-settings-sheet[open]');
  const download=p.waitForEvent('download');await p.click('[data-act=export]');const backup=await (await download).path(),before=await saved();
  await p.click('[data-act=reset]');await Promise.all([p.waitForEvent('load'),p.click('dialog.sheet [value=yes]')]);await p.waitForSelector('.next [data-act=load]');
  assert.equal(await saved(),null);assert.equal(await p.evaluate(()=>localStorage.getItem('herald:v1')),'earlier','the earlier records are left alone');
  await load({name:'backup.json',mimeType:'application/json',buffer:readFileSync(backup)});assert.deepEqual(await saved(),before,'a backup restores the same plan');
  // A ninety-day run: one tap or arrow key on the wall picks a day, and a piece opens with its production package.
  const run=await p.evaluate(()=>{const s=HeraldCore.blank(),from=HeraldCore.monday(HeraldCore.ymd(new Date()));s.settings={startWeek:from,rhythm:'daily',pillars:['Soil','Seeds','Tools','Visits','Stories']};for(let d=0;d<90;d++)for(const kind of ['episode','story','answer'])s.pieces.push({id:kind+d,kind,title:kind+' '+d,text:'Dig a small hole.',day:HeraldCore.addDays(from,d),pillar:s.settings.pillars[d%5],tier:1,parent:kind==='episode'?undefined:'episode'+d,src:{id:'G'}});return s;});
  await p.goto(url+'#more');{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.click('.view [data-act=load]')]);await chooser.setFiles({name:'run.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'herald',library:[{id:'G',group:'Campaign',title:'Garden',parts:[['Shot list','Hands in the soil.']]}],state:run}))});}
  // Adding keeps what is here. Replacing is a separate, deliberate step.
  const mine=(await saved()).pieces;await audit('add');await p.click('dialog.sheet [value=add]');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.length===274);
  assert.deepEqual((await saved()).pieces.slice(0,4),mine,'adding a file leaves earlier work alone');assert.match(await p.locator('dialog.sheet').innerText(),/274 scripts/);await p.click('dialog.sheet [value=no]');await p.click('.dock [data-nav=scripts]');await p.waitForFunction(()=>location.hash==='#scripts');assert.match(await p.locator('.top').innerText(),/274 scripts/);
  await p.goto(url+'#library');assert.match(await p.locator(".top").innerText(),/separate from the 274 scripts/);
  // Every number leads to that many things: the piles add up to the library, a section opens in full, and the plan lists every script.
  const total=await p.evaluate(()=>[...document.querySelectorAll('.shelf h3 b')].reduce((n,b)=>n+ +b.textContent.replace(/\D/g,''),0));assert.equal(total,await p.evaluate(()=>+document.querySelector('.top p:not(.clockline)').textContent.match(/^[\d,]+/)[0].replace(',','')));
  const section=p.locator('.shelf .item').first(),size=+(await section.locator('em').innerText());await section.click();assert.equal(await p.locator('#found .results .item').count(),size);
  await p.goto(url+'#scripts');await p.waitForSelector('#sfind');assert.equal(await p.locator('.list .item').count(),60);await p.click('[data-act=moreall]');assert.equal(await p.locator('.list .item').count(),274);
  await p.locator('[data-suite-settings-open]:visible').first().click();{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.click('#suite-settings-sheet [data-act=restore]')]);await chooser.setFiles({name:'run.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'herald',library:[{id:'G',group:'Campaign',title:'Garden',parts:[['Shot list','Hands in the soil.']]}],state:run}))});}
  await p.click('dialog.sheet [value=yes]');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.length===270);await p.click('dialog.sheet [value=no]');
  await p.goto(url+'#results');await p.focus('#wallmap');await p.keyboard.press('Home');await p.keyboard.press('ArrowRight');assert.match(await p.getAttribute('#wallmap','aria-valuetext'),/3 pieces/);assert.equal(await p.locator('#dayrow .item').count(),3);await audit('run');
  await p.locator('#dayrow .item').first().click();await p.waitForSelector('#ptitle');assert.equal(await p.inputValue('#ptitle'),'episode 1');await p.click('[data-fold="~set"] summary');assert.equal(await p.locator('.set a').count(),3);await audit('package');
  // Back and forward return to the same place, and agree with the browser's own buttons.
  {const back=p.locator('[data-act=navback]'),fwd=p.locator('[data-act=navforward]'),at=h=>p.waitForFunction(h=>location.hash===h&&document.querySelector('.view h1'),h),y=()=>p.evaluate(()=>Math.round(scrollY));
  const fresh=await context.newPage();await fresh.goto(url);await fresh.waitForSelector('.view h1');assert(await fresh.locator('[data-act=navback]').isDisabled(),'a first visit has nowhere to go back to');assert(await fresh.locator('[data-act=navforward]').isDisabled());await fresh.close();
  await p.click('.dock [data-nav=scripts]');await at('#scripts');await p.click('[data-fold="~filters"] summary');await p.selectOption('#pillarpick','Soil');const item=p.locator('.list .item').nth(20);await item.scrollIntoViewIfNeeded();const was=await y(),href=await item.getAttribute('href'),box=await p.evaluate(()=>document.querySelector('.list').scrollTop);
  await item.click();await at(href);assert(await fwd.isDisabled());await back.click();await at('#scripts');
  assert.equal(await p.inputValue('#pillarpick'),'Soil','the filter comes back');assert(Math.abs(await y()-was)<=2,name+' returns to the same place in the list');assert(Math.abs(await p.evaluate(()=>document.querySelector('.list').scrollTop)-box)<=2);
  await fwd.click();await at(href);await p.goBack();await at('#scripts');await p.goForward();await at(href);assert(await fwd.isDisabled());assert(!await back.isDisabled());
  // An edit left open is saved, with the words before it kept. A title being typed is saved too.
  await p.click('.para[data-line="0"]');await p.fill('#line','Dig a deeper hole.');await back.click();await at('#scripts');let one=(await saved()).pieces.find(x=>x.id===href.split('/')[1]);assert.equal(one.text,'Dig a deeper hole.');assert.equal(one.versions.at(-1).text,'Dig a small hole.');
  await fwd.click();await at(href);await p.fill('#ptitle','A title half typed');await back.click();await at('#scripts');one=(await saved()).pieces.find(x=>x.id===one.id);assert.equal(one.title,'A title half typed');
  // A reload keeps both directions, and a new turn clears forward.
  await p.reload();await p.waitForSelector('.view h1');assert(!await fwd.isDisabled());assert(!await back.isDisabled());await p.click('.dock [data-nav=more]');await at('#more');await p.click('.view a[href="#library"]');await at('#library');assert(await fwd.isDisabled());
  // A library section is a stop of its own.
  if(await p.inputValue('#libg')!=='All'){await p.selectOption('#libg','All');await p.fill('#libq','');}await p.locator('.shelf .item').first().click();assert.equal(await p.locator('.shelf').count(),0);await back.click();await p.waitForSelector('.shelf');await fwd.click();await p.waitForSelector('#found .results');await audit('history');}
  // Compliance: long videos wait, a plain short does not, and a batch goes out as one document.
  await p.goto(url+'#review');await p.waitForSelector('.pickrow');await audit('compliance');const need=await p.locator('.pickrow input:checked').count();assert(need>1);await p.locator('.pickrow input').first().uncheck();
  // Chosen dates: exactly those days, in either order, and changing one leaves the date box in place.
  {const day=await p.evaluate(()=>HeraldCore.addDays(HeraldCore.monday(HeraldCore.ymd(new Date())),21)),end=await p.evaluate(d=>HeraldCore.addDays(d,2),day),ready=()=>p.locator('#batch [data-act=pack]').innerText();
  await p.selectOption('[data-change=span]','dates');assert(await p.inputValue('[data-change=sendFrom]'),'it starts filled in');await p.fill('[data-change=sendFrom]',day);await p.evaluate(()=>{document.querySelector('[data-change=sendTo]').dataset.same='1';});await p.fill('[data-change=sendTo]',end);assert.equal(await p.getAttribute('[data-change=sendTo]','data-same'),'1');
  assert.match(await ready(),/3 scripts/,'one long video a day for three days');await audit('dates');await p.fill('[data-change=sendFrom]',end);await p.fill('[data-change=sendTo]',day);assert.match(await ready(),/3 scripts/);
  await p.goto(url+'#home');assert.match(await p.locator('.stepcard').first().innerText(),/3 scripts to send for .+ to /);
  if(name==='wide'){const [x,y,z]=await p.locator('.stepcard').evaluateAll(e=>e.map(c=>c.getBoundingClientRect()).map(r=>[r.left,r.top]));assert(x[0]<y[0]&&y[0]<z[0]&&x[1]===y[1]&&y[1]===z[1],'Get approved, Film and Post sit side by side in order');}
 await p.goto(url+'#review');await p.fill('[data-change=sendFrom]','2001-01-01');await p.fill('[data-change=sendTo]','2001-01-02');assert.equal(await p.locator('#batch [data-act=pack]').count(),0);
  await p.selectOption('[data-change=span]','14');assert.equal(await p.locator('.pickrow input:checked').count(),need-1);}
  await p.click('[data-act=pack]');const doc=p.waitForEvent('download');await p.click('[data-save]');assert.match((await doc).suggestedFilename(),/\.docx$/);assert.equal((await saved()).pieces.filter(x=>x.approval?.status==='sent').length,0,'saving the document marks nothing');
  await p.click('dialog [value=sent]');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.filter(x=>x.approval?.status==='sent').length===n,need-1);await audit('sent');
  await p.locator('.view [data-act=changes]').first().click();await p.fill('dialog [name=note]','Say it softer.');await p.click('dialog .go');await p.waitForSelector('#ptitle');assert.match(await p.locator('.whybox').innerText(),/Say it softer/);
  await p.goto(url+'#review');await p.locator('.view [data-act=approve]').first().click();await p.click('dialog .go');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.filter(x=>x.approval?.status==='approved').length>=n,need-2);
  await p.goto(url+'#scripts/story50');await p.waitForSelector('.whybox.own');assert.equal(await p.evaluate(()=>HeraldCore.stage(JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.find(x=>x.id==='story50'))),'film','a plain short goes straight to filming');
  await p.click('[data-act=istax]');await p.waitForSelector('.whybox:not(.own)');await p.click('[data-act=nottax]');await p.waitForSelector('.whybox.own');await p.click('[data-fold="~when"] summary');await p.click('[data-act=place][data-key=Facebook]');assert.deepEqual((await saved()).pieces.find(x=>x.id==='story50').where,['YouTube','LinkedIn']);
  await p.goto(url+'#scripts');if(await p.locator('[data-act=showall]').count())await p.click('[data-act=showall]');await p.click('[data-act=kindcard][data-key=long]');assert.match(await p.locator('.listtools [role=status]').innerText(),/^90 of/);
  // The export opens on what the list shows, and what it says it will save is what the file holds.
  await p.click('.view [data-act=out]');await p.waitForSelector('dialog [name=form]');assert.equal(await p.inputValue('dialog [name=form]'),'long');assert.equal(await p.innerText('[data-save]'),'Save 90 scripts');await audit('export');
  const outFile=async()=>{const d=p.waitForEvent('download');await p.click('[data-save]');const f=await d;await p.waitForSelector('dialog',{state:'detached'});return [f.suggestedFilename(),readFileSync(await f.path())];};
  {const [n,b]=await outFile();assert.match(n,/\.docx$/);assert.equal(b.toString('latin1').match(/w:type="page"|<w:pageBreakBefore\/>/g)?.length,90,'one page for each script');}
  await p.click('.view [data-act=out]');await p.selectOption('dialog [name=form]','short');await p.selectOption('dialog [name=pillar]','Seeds');await p.selectOption('dialog [name=stage]','own');await p.selectOption('dialog [name=as]','csv');
  const held=+(await p.innerText('[data-save]')).match(/\d+/)[0];assert.equal(held,(await saved()).pieces.filter(x=>x.kind!=='episode'&&x.pillar==='Seeds').length);{const [n,b]=await outFile();assert.match(n,/\.csv$/);assert.equal(b.toString().split('\r\n').length-1,held);}
  await p.click('.view [data-act=out]');await p.fill('dialog [name=to]','2001-01-01');assert(await p.locator('[data-save]').isDisabled(),'nothing to save says so');await p.click('dialog [value=no]');
  // To do carries a script through: film it from here, and it moves on to Post.
  await p.goto(url+'#home');const filmIt=p.locator('[data-act=film]').first(),fid=await filmIt.getAttribute('data-id');await filmIt.click();await p.click('[data-p=good]');assert.equal(await p.evaluate(id=>HeraldCore.stage(JSON.parse(localStorage.getItem('herald:hub:v1')).pieces.find(x=>x.id===id)),fid),'ready');assert.equal(await p.locator('[data-act=live][data-id="'+fid+'"]').count(),1);
  // The rest of this walk asks for less motion, so nothing here may move. With motion on, the same steps work and leave nothing behind.
  {const running=q=>q.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').map(a=>a.animationName||a.transitionProperty||'script'));
  await p.goto(url+'#home');await p.waitForSelector('.climb .orb',{state:'attached'});assert.deepEqual((await running(p)).filter(x=>!/color|shadow/.test(x)),[],name+' holds still when asked to');
  const one=await p.evaluate(()=>{const C=HeraldCore,s=JSON.parse(localStorage.getItem('herald:hub:v1')),t=C.ymd(new Date()),w=C.monday(t),q=s.pieces.find(x=>C.stage(x)==='ready'&&!x.live);q.day=t;s.pieces=[q,...s.pieces.filter(x=>x!==q&&!x.live&&(x.day<w||x.day>C.addDays(w,6)))];s.settings.name='Bo';localStorage.setItem('herald:hub:v1',JSON.stringify(s));return q.id;});
  const live=await browser.newContext({...options,reducedMotion:'no-preference',storageState:await context.storageState()}),m=await live.newPage();m.on('pageerror',e=>errors.push('moving: '+e.message));m.setDefaultTimeout(10000);
  const high=()=>m.evaluate(()=>parseFloat(document.querySelector('.orb').style.top)),still=()=>m.waitForFunction(()=>!document.documentElement.classList.contains('gliding')&&!document.querySelector('[style*=view-transition-name]'));
  await m.goto(url+'#home');await m.waitForSelector('.climb .orb',{state:'attached'});assert((await running(m)).filter(x=>x==='drift').length===3,'three clouds drift');assert.equal(await high(),100,'the sun starts the week on the ground');
  for(const tab of ['scripts','calendar','more','scripts']){await m.click('.dock [data-nav='+tab+']');await m.waitForFunction(t=>document.querySelector('.dock [data-nav='+t+']').hasAttribute('aria-current'),tab);}await still();
  await m.locator('.list a.item').first().click();await m.waitForSelector('#ptitle');await still();await m.click('[data-act=navback]');await m.waitForSelector('#sfind');await still();
  // Quick taps land on the last one.
  await m.evaluate(()=>{for(const t of ['home','more','calendar','home'])document.querySelector('.dock [data-nav='+t+']').click();});await m.waitForSelector('.stepcard');await still();assert.equal(await m.evaluate(()=>location.hash),'#home');
  await m.locator('[data-act=live][data-id="'+one+'"]').click();await m.fill('dialog [name=url]','https://example.com/out');const box=m.locator('dialog [type=checkbox]');if(await box.count())await box.check();await m.click('dialog .go');
  await m.waitForSelector('.flier',{state:'attached'});await m.waitForSelector('.flier',{state:'detached'});await m.waitForSelector('.skyweek',{state:'detached'});assert.match(await m.locator('.toast').innerText(),/whole week/);
  await m.evaluate(()=>scrollTo(0,0));await m.waitForFunction(()=>document.querySelector('.orb').classList.contains('full'));assert.equal(await high(),8,'a finished week puts the sun at the top');
  // Filming mode counts in, rolls, follows the waveform and gives the page back.
  await m.click('.dock [data-nav=scripts]');await still();await m.locator('.list a.item').first().click();await m.waitForSelector('[data-act=prompt],[data-act=film]');await still();await m.locator('[data-act=prompt],[data-act=film]').first().click();await m.click('[data-p=play]');await m.waitForSelector('.prompt .count');await m.waitForSelector('.prompt .count',{state:'detached'});await m.waitForFunction(()=>+document.querySelector('[data-p=seek]').value>0);
  await m.click('[data-p=play]');await m.locator('[data-p=seek]').fill('1000');assert.match(await m.locator('.prompt .left').innerText(),/100%/);assert.equal(await m.locator('.wave i').evaluateAll(b=>b.every(x=>x.style.getPropertyValue('--f')==='1.0')),true,'every bar is lit at the end');
  assert(await m.evaluate(()=>[...document.querySelectorAll('.prompt button')].every(b=>{const r=b.getBoundingClientRect();return r.height>=43.5&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;})),name+' filming buttons fit');await m.screenshot({path:path.join(out,name+'-filming.png')});await m.keyboard.press('Escape');await m.waitForSelector('.prompt',{state:'detached'});assert.equal(await m.evaluate(()=>document.querySelector('main').inert),false);
  await live.close();}
  // Old addresses still land somewhere useful.
  await p.goto(url+'#film');await p.waitForSelector('.signal');
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log('The Herald walks end to end in '+engine);
}finally{await browser.close();server.close();}

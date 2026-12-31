// The Library in Daylight: the look, the shelf on the horizon, the sun kept clear of words,
// pulling a book out, the finished-book moment, and that none of it writes records.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.ATLAS_BROWSER_ENGINE||'chromium';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true});
const KEY='atlas.library.v1';
async function page(opts={}){
 const ctx=await browser.newContext({viewport:{width:opts.width||393,height:852},colorScheme:opts.theme||'light',reducedMotion:opts.motion?'no-preference':'reduce',timezoneId:'America/Winnipeg'});
 await ctx.route('https://qchamby204.github.io/my-dashboards/**',async r=>{try{const f=new URL(r.request().url()).pathname.replace('/my-dashboards/','');await r.fulfill({body:readFileSync(path.join(root,f)),contentType:types[path.extname(f)]||'text/plain'});}catch{await r.abort();}});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 return {ctx,p,errors};
}
// Invented sample records: four books finished in topic 1, one reading, two on the reading list.
async function seed(p){
 await p.goto(origin+'/the-library.html#books');await p.waitForSelector('[data-complete]');
 await p.locator('[data-complete]').first().click();await p.waitForFunction(k=>localStorage.getItem(k),KEY);
 await p.goto(origin+'/AGENTS.md');
 await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k)),t=s.catalog[0].topic,books=s.catalog.filter(b=>b.topic===t);
  books.slice(0,4).forEach((b,i)=>{s.progress[b.id]={status:'done',completedAt:'2026-12-0'+(i+1),updatedAt:'2026-12-10T00:00:00Z',takeaway:i?'':'A sample takeaway.'};});
  s.progress[books[5].id]={status:'reading',startedAt:'2026-12-01T00:00:00Z',updatedAt:'2026-12-10T00:00:00Z'};s.reading.pagesRead[books[5].id]=20;
  s.reading.list=[books[5].id,books[6].id];localStorage.setItem(k,JSON.stringify(s));},KEY);
}
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
try{
 // Looks: Daylight by default, the HUD behind ?look=hud.
 {const {ctx,p,errors}=await page();await seed(p);
  await p.goto(origin+'/the-library.html?look=hud#home');await p.waitForSelector('.library-opening');
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.libraryLook),'hud');
  assert.equal(await p.locator('.ly-sky').count(),0,'HUD look draws no sky');
  for(const hour of [7,12,17,22]){
   await p.goto(origin+`/the-library.html?sky=${hour}#home`);await p.waitForSelector('.ly-shelf .ly-spine');
   const look=await p.evaluate(()=>({look:document.documentElement.dataset.libraryLook,sky:document.documentElement.dataset.librarySky,hud:[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>/hud-core|library-hud/.test(l.href)).every(l=>l.disabled),font:getComputedStyle(document.querySelector('.library-opening h1')).fontFamily}));
   assert.equal(look.look,'daylight');assert.ok(['morning','day','evening','night'].includes(look.sky));assert.ok(look.hud,'HUD styles are off');assert.match(look.font,/Hanken Grotesk/);
  }
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('[id]')].length===new Set([...document.querySelectorAll('[id]')].map(n=>n.id)).size),true,'ids stay unique');
  assert.deepEqual(errors,[]);await ctx.close();}

 // The shelf follows each page's books, and browsing never writes a record.
 for(const [theme,width] of [['light',393],['dark',320],['light',1280]]){
  const {ctx,p,errors}=await page({theme,width});await seed(p);
  await p.goto(origin+'/the-library.html?sky=12#home');await p.waitForSelector('.ly-shelf .ly-spine');
  const before=await p.evaluate(k=>localStorage.getItem(k),KEY);
  const expect={home:{done:4,reading:1,waiting:0},books:{done:4,reading:1,waiting:0},'topic/1/all/books':{done:4,reading:1},'reading-list':{done:0,reading:1,waiting:1}};
  for(const [route,want] of Object.entries(expect)){
   await p.evaluate(h=>{location.hash=h;},route);await p.waitForTimeout(250);
   await p.waitForFunction(()=>document.querySelector('#main-content .ly-shelf'));
   const got=await p.evaluate(()=>{const c=s=>document.querySelectorAll(`#main-content .ly-shelf .ly-spine[data-state="${s}"]`).length;return {done:c('done'),reading:c('reading'),waiting:c('waiting'),sw:document.documentElement.scrollWidth,iw:innerWidth};});
   for(const k of Object.keys(want))assert.equal(got[k],want[k],`${route} ${k} spines (${theme} ${width})`);
   assert.ok(got.sw<=got.iw+1,'no sideways scroll on '+route);
   // The sun or moon keeps clear of the app name, the title and the shelf.
   const g=await p.evaluate(()=>{const r=n=>n?.getBoundingClientRect().toJSON();return {orb:r(document.querySelector('.ly-orb')),title:r(document.querySelector('.library-opening h1')),brand:r([...document.querySelectorAll('.topbar .mobile-brand,.topbar .crumb')].find(n=>n.getClientRects().length)),shelf:r(document.querySelector('#main-content .ly-shelf .ly-row'))};});
   for(const k of ['title','brand','shelf'])if(g[k]&&g[k].width)assert.ok(!overlap(g.orb,g[k]),`sun clear of the ${k} on ${route} (${theme} ${width})`);
   // The sky ends at the shelf's plank.
   const edge=await p.evaluate(()=>({sky:document.querySelector('.ly-sky').getBoundingClientRect().bottom,plank:document.querySelector('#main-content .ly-plank').getBoundingClientRect().top}));
   assert.ok(Math.abs(edge.sky-26-edge.plank)<3,'the plank meets the horizon on '+route);
  }
  // Topics: every topic card carries a small shelf of its own books; titles run down the spines; the year and Now markers lead the groups.
  await p.evaluate(h=>{location.hash=h;},'home');await p.waitForFunction(()=>document.querySelectorAll('.topic-card>.ly-mini').length===14);
  assert.equal(await p.locator('.topic-card').first().locator('.ly-mini i[data-state="done"]').count(),4,'the first topic card shows its four finished books');
  assert.ok(await p.locator('#main-content .ly-shelf .ly-title').count()>=4,'titles on the spines');
  assert.deepEqual(await p.locator('#main-content .ly-shelf .ly-mark i').allTextContents(),['2026','Now']);
  await p.evaluate(h=>{location.hash=h;},'understanding');await p.waitForSelector('[data-opening="understanding"]');await p.waitForTimeout(250);
  assert.equal(await p.locator('#main-content .ly-shelf').count(),0,'My understanding has no shelf');
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),KEY),before,'browsing keeps the exact saved records');
  assert.deepEqual(errors,[]);await ctx.close();
 }

 // Pull a book out: its card opens above the shelf and Open notes reaches the book's notes.
 {const {ctx,p,errors}=await page();await seed(p);
  await p.goto(origin+'/the-library.html?sky=12#home');await p.waitForSelector('.ly-shelf .ly-spine');
  const spine=p.locator('.ly-shelf .ly-spine[data-state="done"]').first();
  await spine.click();await p.locator('.ly-card').waitFor();
  assert.equal(await spine.getAttribute('aria-expanded'),'true');
  assert.match(await p.locator('.ly-card-status').textContent(),/^Finished /);
  await p.keyboard.press('Escape');await p.locator('.ly-card').waitFor({state:'detached'});
  assert.equal(await spine.getAttribute('aria-expanded'),'false');
  await spine.click();await p.locator('.ly-card .ly-card-open').click();
  await p.locator('#modal[open] #modal-title').waitFor();
  assert.equal(await p.locator('#modal-title').textContent(),await p.evaluate(()=>window.LibraryShelf.books()[0].title));
  assert.deepEqual(errors,[]);await ctx.close();}

 // The finished-book moment follows a saved finish only, and closes on Escape.
 {const {ctx,p,errors}=await page({motion:true});await seed(p);
  await p.goto(origin+'/the-library.html?sky=12&moments=1#books');await p.waitForSelector('[data-complete]');await p.waitForTimeout(300);
  assert.equal(await p.locator('.ly-moment').count(),0,'no moment on arrival');
  const box=p.locator('[data-complete]:not(:checked)').first(),title=await box.evaluate(n=>getComputedStyle(n)&&n.getAttribute('aria-label'));
  await box.click();await p.locator('.ly-moment').waitFor();
  assert.match(await p.locator('.ly-moment-kicker').textContent(),/^Book 5 on your shelf$/);
  assert.ok(title.includes(await p.locator('.ly-moment h2').textContent()));
  await p.keyboard.press('Escape');await p.locator('.ly-moment').waitFor({state:'detached'});
  assert.equal(await p.evaluate(()=>document.querySelectorAll('#main-content .ly-shelf .ly-spine[data-state="done"]').length),5);
  assert.deepEqual(errors,[]);await ctx.close();}

 // Automated browsers see no moment unless they ask, and reduced motion holds every animation still.
 {const {ctx,p,errors}=await page();await seed(p);
  await p.goto(origin+'/the-library.html?moment=1#books');await p.waitForSelector('.ly-shelf');await p.waitForTimeout(1300);
  assert.equal(await p.locator('.ly-moment').count(),0);
  assert.equal(await p.evaluate(()=>document.getAnimations().filter(a=>a.effect?.target?.closest?.('.ly-sky,.ly-shelf')&&a.playState==='running').length),0,'still under reduced motion');
  assert.deepEqual(errors,[]);await ctx.close();}
 console.log(engine+': Library Daylight looks, shelves, sun placement, pull-out card and finished-book moment passed');
}finally{await browser.close();await new Promise(r=>server.close(r));}

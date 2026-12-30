import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const engines=createRequire(import.meta.url)('playwright'),engine=process.env.FLOW_BROWSER||'chromium',root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),out=path.join(root,'artifacts/dashboard-flow');mkdirSync(out,{recursive:true});
const server=createServer((req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://test').pathname);if(!f.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css','.png':'image/png','.ttf':'font/ttf'})[path.extname(f)]||'text/plain');res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await engines[engine].launch({headless:true});
try{
 const c=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'America/Winnipeg',colorScheme:'dark'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await p.goto(origin+'/communication-trainer.html');await p.waitForFunction(()=>!!window.CommunicatorLearning);
 await p.evaluate(()=>nav('topics'));await p.locator('.communication-topic-refresh summary').first().click();await p.locator('#cityInput').fill('An unfinished city');await p.locator('#pasteBox').fill('{unfinished topic import');await p.evaluate(()=>window.scrollTo({top:600,behavior:'instant'}));await settle();const topicY=await p.evaluate(()=>scrollY);assert(topicY>100);
 await p.evaluate(()=>nav('progress'));
 const investing=p.locator('#communicator-investing-progress');
 assert.equal(await investing.locator('.communicator-investing-content').innerHTML(),'','closed investing history does no reference rendering');
 await investing.locator('summary').click();
 await p.locator('#communicator-progress-view').selectOption('archive');
 await p.locator('#archive-search').fill('unfinished archive search');
 await p.evaluate(()=>nav('topics'));await p.evaluate(()=>nav('progress'));
 assert.equal(await p.locator('#communicator-investing-progress').getAttribute('open'),'','expanded investing history remains open after navigation');
 assert.equal(await p.locator('#communicator-progress-view').inputValue(),'archive');
 assert.equal(await p.locator('#archive-search').inputValue(),'unfinished archive search');
 await p.evaluate(()=>nav('topics'));await settle();assert.equal(await p.locator('#cityInput').inputValue(),'An unfinished city');assert.equal(await p.locator('#pasteBox').inputValue(),'{unfinished topic import');await p.screenshot({path:path.join(out,'communicator-place.png')});const returnedY=await p.evaluate(()=>scrollY);assert(Math.abs(returnedY-topicY)<5,'Topics restores scroll: '+topicY+' → '+returnedY);
 for(let i=0;i<4;i++){
  await p.evaluate(()=>{nav('progress');nav('topics');});await settle();
  assert.equal(await p.locator('.season').count(),0,'integrated redraw never inserts the retired banner');
  assert(Math.abs(await p.evaluate(()=>scrollY)-topicY)<5,'repeated Topics visits restore the same position');
  assert.equal(await p.locator('#cityInput').inputValue(),'An unfinished city');assert.equal(await p.locator('#pasteBox').inputValue(),'{unfinished topic import');
 }
 await p.evaluate(()=>toggleCat('sports'));await settle();assert.equal(await p.locator('#cityInput').inputValue(),'An unfinished city');assert(Math.abs(await p.evaluate(()=>scrollY)-topicY)<5,'routine category update keeps position');
 await p.locator('#pasteBox').fill(JSON.stringify({sports:['A fresh topic about local hockey']}));await p.evaluate(()=>applyTopicPaste());assert.equal(await p.locator('#pasteBox').inputValue(),'','successful import clears submitted draft');await p.evaluate(()=>nav('progress'));await p.evaluate(()=>nav('topics'));assert.equal(await p.locator('#pasteBox').inputValue(),'','submitted draft does not return');
 await p.screenshot({path:path.join(out,'communicator-place.png')});
 await p.evaluate(()=>nav('train'));
 await p.locator('#communication-topic-open').click();
 const reply='{“world”:[“Who should fund overseas reconstruction?”]}';
 await p.locator('#communication-topic-text').evaluate((input,text)=>{
   const data=new DataTransfer();data.setData('text/plain',text);
   input.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
 },reply);
 assert.equal(await p.locator('#pasteBox').inputValue(),reply,'a pack pasted in Practice reaches the weekly importer');
 await p.locator('#communication-add-topics').getByRole('button',{name:'Add topics',exact:true}).click();
 assert.match(await p.locator('#communication-import-status').innerText(),/Added 1 new topic/);
 await p.goto(origin+'/the-library.html#books');await p.waitForSelector('#library-search');
 await p.locator('#library-search').fill('thinking');await p.evaluate(()=>window.scrollTo({top:400,behavior:'instant'}));await settle();const booksY=await p.evaluate(()=>scrollY);
 await p.locator('#atlas-page-navigation').getByRole('button',{name:'My understanding',exact:true}).click();await settle();await p.locator('#atlas-page-navigation').getByRole('button',{name:'All books',exact:true}).click();await settle();assert.equal(await p.locator('#library-search').inputValue(),'thinking');
 // The place returns once the list has its full height, which can take a few frames after the tab opens.
 await p.waitForFunction(y=>Math.abs(scrollY-y)<5,booksY,{timeout:3500}).catch(()=>{});const returnedBooksY=await p.evaluate(()=>scrollY);await p.screenshot({path:path.join(out,'library-place.png')});assert(Math.abs(returnedBooksY-booksY)<5,'Books restores scroll: '+booksY+' → '+returnedBooksY);
 await p.locator('#library-search').fill('');await p.getByRole('button',{name:'Add book',exact:true}).click();await p.locator('#edit-title').fill('A book to restore');await p.locator('#edit-initial-notes').fill('Keep these notes');await p.locator('#book-editor-form').getByRole('button',{name:/Add book/}).click();await p.waitForSelector('#note-notes');const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('atlas.library.v1')));let record=await get();const book=record.catalog.find(b=>b.title==='A book to restore');assert(book);
 await p.locator('#reading-total').fill('200');await p.locator('#reading-current').fill('40');await p.getByRole('button',{name:'Save pages',exact:true}).click();await p.locator('#modal [data-action="edit-book"]').click();await p.getByRole('button',{name:'Remove book',exact:true}).click();await settle();assert(!(await get()).catalog.some(b=>b.id===book.id));assert(await p.locator('#library-undo').isVisible());
 // Change an unrelated book after removal. Undo must restore only the removed record.
 const other=record.catalog.find(b=>!b.id.startsWith('custom-'));await p.locator('#library-search').fill(other.title);await p.locator(`[data-action="notes"][data-id="${other.id}"]`).first().click();await p.locator('#note-notes').fill('A newer unrelated note');await p.locator('#modal [data-action="close-modal"]').first().click();await settle();
 await p.locator('#library-undo').screenshot({path:path.join(out,'library-undo.png')});await p.locator('#library-undo').getByRole('button',{name:'Undo',exact:true}).click();await settle();record=await get();assert(record.catalog.some(b=>b.id===book.id));assert.equal(record.progress[book.id].notes,'Keep these notes');assert.equal(record.reading.pagesRead[book.id],40);assert.equal(record.reading.pageCounts[book.id],200);assert.equal(record.progress[other.id].notes,'A newer unrelated note');
 await p.reload();await p.waitForSelector('#library-search');assert.equal((await get()).reading.pagesRead[book.id],40);assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));assert.deepEqual(errors,[]);await c.close();console.log(engine+': tab position, unfinished drafts, saved draft clearing, and scoped book Undo passed');
}finally{await browser.close();server.close();}

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const root=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const window={};const context=vm.createContext({window});
for(const p of ['reading','catalog','pages','art'])vm.runInContext(read(`shared/library-${p}.js`),context);
const R=window.LibraryReading,seed=window.ATLAS_LIBRARY_CATALOG,refs=window.ATLAS_LIBRARY_PAGES;
const plain=x=>JSON.parse(JSON.stringify(x));
const books=[{id:'custom-a',title:'A'},{id:'custom-b',title:'B'}];
const scope=k=>['1:all','1:1A','1:1Xmine'].includes(k);
const summary=(reading,progress={},deadline='2026-10-07',today='2026-09-28',list=books)=>R.summary(list,progress,reading,{},[],deadline,today);
test('5000 pages over ten inclusive calendar days requires 500 pages per day',()=>{
 const r=summary({pageCounts:{'custom-a':2000,'custom-b':3000},pagesRead:{},goals:{}});
 assert.equal(r.total,5000);assert.equal(r.days,10);assert.equal(r.daily,500);assert.equal(r.remaining,5000);
});
test('completed books and partial progress reduce remaining pages and round targets up',()=>{
 const r=summary({pageCounts:{'custom-a':2000,'custom-b':3000},pagesRead:{'custom-a':100,'custom-b':101},goals:{}},{'custom-a':{status:'done'}});
 assert.equal(r.read,2101);assert.equal(r.remaining,2899);assert.equal(r.daily,290);
});
test('today, overdue deadlines, leap days and DST transitions use calendar dates',()=>{
 const reading={pageCounts:{'custom-a':5000},pagesRead:{},goals:{}};
 assert.equal(summary(reading,{},'2026-09-28').daily,5000);
 assert.equal(summary(reading,{},'2026-09-27').daily,null);
 assert.equal(summary(reading,{},'2026-09-27').overdue,true);
 assert.equal(summary(reading,{},'2026-03-09','2026-03-07').days,3);
 assert.equal(summary(reading,{},'2028-03-01','2028-02-28').days,3);
 for(const date of ['2026-02-29','2026-13-01','2026-09-31','','tomorrow','2026-9-1'])assert.equal(R.dayNumber(date),null);
});
test('unknown counts never silently become zero or make an unfinished section complete',()=>{
 const reading={pageCounts:{'custom-a':100,'custom-b':null},pagesRead:{},goals:{}};
 const r=summary(reading,{'custom-a':{status:'done'}});
 assert.equal(r.unknown,1);assert.equal(r.unknownRemaining,1);assert.equal(r.complete,false);
 assert.equal(summary(reading,{'custom-a':{status:'done'},'custom-b':{status:'done'}}).complete,true);
 assert.equal(summary(R.empty(),{},'',undefined,[]).complete,false);
});
test('progress beyond a revised page count is clamped without changing stored progress',()=>{
 const reading={pageCounts:{'custom-a':100},pagesRead:{'custom-a':200},goals:{}};
 assert.equal(summary(reading).remaining,0);assert.equal(reading.pagesRead['custom-a'],200);
});
test('reference counts remain distinguishable from user-confirmed counts and never follow renamed books',()=>{
 const book=seed.books[0],reading=R.empty();
 assert.equal(R.pageInfo(book,reading,refs,seed.books).confirmed,false);
 assert.equal(R.pageInfo(book,reading,refs,seed.books).pages,refs[book.id].pages);
 assert.equal(R.pageInfo({...book,title:'Another book'},reading,refs,seed.books).pages,null);
 assert.equal(R.pageInfo({...book,author:'Another author'},reading,refs,seed.books).pages,null);
 reading.pageCounts[book.id]=123;
 assert.equal(R.pageInfo(book,reading,refs,seed.books).confirmed,true);
 reading.pageCounts[book.id]=null;
 assert.equal(R.pageInfo(book,reading,refs,seed.books).pages,null);
});
test('old backups receive optional reading defaults; new backups round-trip custom books and scope goals',()=>{
 assert.deepEqual(plain(R.normalize(undefined,books,scope)),plain(R.empty()));
 const data={pageCounts:{'custom-a':5000,'custom-b':null},pagesRead:{'custom-a':250},goals:{'1:all':'2026-12-31','1:1A':'2026-11-30','1:1Xmine':'2027-01-01'}};
 assert.deepEqual(plain(R.normalize(JSON.parse(JSON.stringify(data)),books,scope)),data);
 assert.deepEqual(plain(R.normalize({pageCounts:{'removed-book':500}},books,scope).pageCounts),{});
});
test('malformed reading imports fail before replacement',()=>{
 for(const raw of [null,[],{pageCounts:[]},{pagesRead:[]},{goals:[]},{pageCounts:{'custom-a':0}},{pageCounts:{'custom-a':'200'}},{pageCounts:{'custom-a':-1}},{pageCounts:{'custom-a':1.5}},{pagesRead:{'custom-a':-1}},{goals:{'1:all':'2026-02-30'}},{goals:{'99:all':'2027-01-01'}}])assert.throws(()=>R.normalize(raw,books,scope));
});
test('catalogue page counts have a source or an explicit unknown reason',()=>{
 assert.equal(seed.books.length,130);assert.equal(Object.keys(refs).length,seed.books.length);
 for(const b of seed.books){const ref=refs[b.id];assert.ok(ref,b.id);if(ref.pages!==null){assert.ok(R.validPages(ref.pages),b.id);if(ref.verifiedPdf)assert.match(ref.source,/edition PDF/);else assert.match(ref.source,/^https:\/\//);assert.ok(ref.editionTitle);}else assert.ok(ref.issue,b.id);}
 assert.equal(Object.values(refs).filter(x=>x.pages!==null).length,124);
});
test('14 distinct decorative emblems have reduced-motion support and versioned assets load before the app',()=>{
 assert.equal(new Set(seed.topics.map(t=>window.LibraryArt.svg(t.id))).size,14);
 for(const t of seed.topics)assert.match(window.LibraryArt.svg(t.id),/aria-hidden="true"/);
 assert.match(read('shared/library.css'),/@media\(prefers-reduced-motion:reduce\)\{\.topic-art/);
 const html=read('the-library.html');
 for(const file of ['library-reading.js','library-pages.js','library-art.js','library.js','library.css']){
  const hash=createHash('sha256').update(read(`shared/${file}`)).digest('hex').slice(0,12);
  assert.ok(html.includes(`shared/${file}?v=${hash}`),file);
  if(file!=='library.js'&&file.endsWith('.js'))assert.ok(html.indexOf(`shared/${file}?`)<html.indexOf('shared/library.js?'));
 }
});

test('quick progress accepts exact pages and corrections, rejecting unknown totals and out-of-range entries',()=>{
 for(const value of [0,1,50,128])assert.equal(R.validProgress(value,128),true);
 for(const value of [-1,129,1.5,NaN,Infinity,'64'])assert.equal(R.validProgress(value,128),false);
 assert.equal(R.validProgress(50,null),false);
 const reading={pageCounts:{'custom-a':128},pagesRead:{'custom-a':110},goals:{}};
 reading.pagesRead['custom-a']=50;
 assert.equal(summary(reading).read,50);
 assert.equal(summary(reading).remaining,78);
});

test('section priority moves shift other ranks without changing topic IDs or mutating the prior order',()=>{
 const ids=seed.topics.map(t=>t.id),original=plain(ids);
 const moved=R.movePriority(ids,'14',1);
 assert.equal(moved[0],'14');assert.equal(moved[1],'1');assert.equal(moved.length,14);assert.equal(new Set(moved).size,14);
 assert.deepEqual(plain(ids),original);
 assert.deepEqual(plain(R.movePriority(moved,'14',14)),original);
 for(const rank of [0,15,1.5,NaN])assert.throws(()=>R.movePriority(ids,'1',rank));
 assert.throws(()=>R.movePriority(ids,'unknown',1));
});
test('priority backups accept only a complete unique order and default legacy backups to original order',()=>{
 const ids=seed.topics.map(t=>t.id);
 assert.deepEqual(plain(R.normalizeOrder(undefined,ids)),plain(ids));
 const reversed=[...ids].reverse();assert.deepEqual(plain(R.normalizeOrder(reversed,ids)),plain(reversed));
 for(const invalid of [null,{},[],ids.slice(1),ids.map(()=>ids[0]),[...ids.slice(1),'unknown']])assert.throws(()=>R.normalizeOrder(invalid,ids));
});

test('skipping excludes pages without recording them as read or changing a fixed deadline',()=>{
 const reading={pageCounts:{'custom-a':2000,'custom-b':3000},pagesRead:{'custom-a':100},goals:{'1:all':'2026-10-07'}};
 const before=JSON.stringify(reading);
 const r=summary(reading,{'custom-a':{status:'skipped'}});
 assert.equal(r.total,3000);assert.equal(r.read,0);assert.equal(r.remaining,3000);assert.equal(r.daily,300);assert.equal(r.skipped,1);
 assert.equal(JSON.stringify(reading),before);
 assert.equal(summary(reading).daily,490,'including a book restores its unread pages');
 const all=summary(reading,{'custom-a':{status:'skipped'},'custom-b':{status:'skipped'}});
 assert.equal(all.included,0);assert.equal(all.complete,false);assert.equal(all.daily,0);
});
test('skipped unknown counts do not prevent a remaining plan from completing',()=>{
 const r=summary({pageCounts:{'custom-a':100,'custom-b':null},pagesRead:{},goals:{}},{'custom-a':{status:'done'},'custom-b':{status:'skipped'}});
 assert.equal(r.unknownRemaining,0);assert.equal(r.complete,true);assert.equal(r.skipped,1);
});
test('today credit reduces the daily remainder without moving today’s target',()=>{
 const reading={pageCounts:{'custom-a':2000,'custom-b':3000},pagesRead:{},goals:{}};
 R.logProgress(reading,'custom-a',21,'2026-09-28');
 let r=summary(reading);assert.equal(r.todayRead,21);assert.equal(r.todayTarget,500);assert.equal(r.todayRemaining,479);
 R.logProgress(reading,'custom-a',21,'2026-09-28');assert.equal(summary(reading).todayRead,21);
 R.logProgress(reading,'custom-b',479,'2026-09-28');r=summary(reading);assert.equal(r.todayTarget,500);assert.equal(r.todayRemaining,0);
 R.logProgress(reading,'custom-a',22,'2026-09-28');assert.equal(summary(reading).todayRemaining,0);
 R.logProgress(reading,'custom-a',10,'2026-09-28');r=summary(reading);assert.equal(r.todayRead,489);assert.equal(r.todayTarget,500);assert.equal(r.todayRemaining,11);
});
test('new local day starts at zero; previously saved pages are not invented as today’s reading',()=>{
 const reading={pageCounts:{'custom-a':100},pagesRead:{'custom-a':21},goals:{}};
 assert.equal(summary(reading).todayRead,0);
 R.logProgress(reading,'custom-a',31,'2026-09-28');assert.equal(summary(reading).todayRead,10);
 assert.equal(summary(reading,{},'2026-10-07','2026-09-29').todayRead,0);
 R.logProgress(reading,'custom-a',36,'2026-09-29');assert.equal(summary(reading,{},'2026-10-07','2026-09-29').todayRead,5);
 assert.equal(reading.daily['2026-09-28']['custom-a'],10);
});
test('daily credit follows included books and numeric logs, not retrospective completion',()=>{
 const reading={pageCounts:{'custom-a':100,'custom-b':200},pagesRead:{'custom-a':21},daily:{'2026-09-28':{'custom-a':21}},goals:{}};
 assert.equal(summary(reading).todayRead,21);
 assert.equal(summary(reading,{'custom-a':{status:'skipped'}}).todayRead,0);
 assert.equal(summary(reading,{'custom-a':{status:'done'},'custom-b':{status:'done'}}).todayRead,21);
 assert.equal(summary(reading,{},undefined,undefined,[books[1]]).todayRead,0);
});
test('daily logs round-trip and malformed daily imports are rejected without touching source records',()=>{
 const reading={pageCounts:{'custom-a':100},pagesRead:{'custom-a':21},daily:{'2026-09-28':{'custom-a':21}},goals:{'1:all':'2026-10-07'}};
 assert.deepEqual(plain(R.normalize(reading,books,scope)),reading);
 for(const daily of [null,[],{'2026-02-30':{}},{'2026-09-28':[]},{'2026-09-28':{'custom-a':-1}},{'2026-09-28':{'custom-a':1.5}},{'2026-09-28':{'custom-a':'21'}}])assert.throws(()=>R.normalize({...reading,daily},books,scope));
 assert.equal(reading.daily['2026-09-28']['custom-a'],21);
});

const plan=(reading,deadline='2026-12-17',progress={},today='2026-12-08',order=books)=>
 R.plan(order,progress,reading,{},[],deadline,today);

test('optional ordered reading list and read-by date round-trip without changing independent topic goals',()=>{
 const data={...R.empty(),goals:{'1:all':'2027-01-31'},list:['custom-b','custom-a'],readBy:'2027-03-30'};
 assert.deepEqual(plain(R.normalize(plain(data),books,scope)),plain(data));
 for(const list of [null,{},['custom-a','custom-a'],['custom-missing'],[42]])
  assert.throws(()=>R.normalize({...data,list},books,scope));
 for(const readBy of ['2027-02-29','',null,0])assert.throws(()=>R.normalize({...data,readBy},books,scope));
});

test('list schedule splits a day across books, keeps the finish date and adjusts after a page correction',()=>{
 const data={...R.empty(),pageCounts:{'custom-a':15,'custom-b':93},pagesRead:{'custom-a':8}};
 let r=plan(data);
 assert.equal(r.total,108);assert.equal(r.average,10);assert.equal(r.days,10);
 assert.deepEqual(plain(r.period('day').parts),[{book:books[0],from:9,to:15},{book:books[1],from:1,to:3}]);
 assert.deepEqual(plain(r.rows.map(x=>[x.from,x.to])),[['2026-12-08','2026-12-08'],['2026-12-08','2026-12-17']]);
 assert.equal(r.period('week').left,60);assert.equal(r.period('month').left,100);
 R.logProgress(data,'custom-a',15,'2026-12-08');r=plan(data);
 assert.equal(r.period('day').target,10);assert.equal(r.period('day').left,3);
 assert.equal(r.period('week').logged,7);assert.equal(r.period('week').left,53);
 R.logProgress(data,'custom-a',11,'2026-12-08');r=plan(data);
 assert.equal(r.period('day').left,7);assert.equal(r.period('day').logged,3);
 assert.equal(r.period('week',r.period('week').next).left,40);
 const tomorrow=plan(data,'2026-12-17',{},'2026-12-09');
 assert.equal(tomorrow.period('day').logged,0);assert.equal(tomorrow.period('day').target,11);
 assert.equal(tomorrow.period('week').logged,3);
});

test('weekly and monthly targets stop on calendar boundaries and never double count rounded pages',()=>{
 const data={...R.empty(),pageCounts:{'custom-a':133,'custom-b':177},pagesRead:{'custom-a':6}};
 for(const [from,to] of [['2026-12-27','2027-01-05'],['2028-02-27','2028-03-15'],['2026-03-08','2026-03-08'],['2026-12-01','2028-01-31']]){
  const r=plan(data,to,{},from);
  for(const unit of ['day','week','month']){
   let n=0,a=from,prev=null;
   while(a){
    const p=r.period(unit,a);assert.equal(p.from,a);assert.equal(p.prev,prev);
    assert.equal(p.parts.reduce((sum,x)=>sum+x.to-x.from+1,0),p.left);
    n+=p.left;prev=p.to;a=p.next;
   }
   assert.equal(prev,to);assert.equal(n,r.remaining);
  }
 }
 const dec=plan(data,'2027-01-05',{},'2026-12-27');
 assert.equal(dec.period('month').left,152);assert.equal(dec.period('week').left,31);
 assert.equal(dec.period('month').next,'2027-01-01');
});

test('list with unknown counts, skipped books, completed books and past dates has no misleading schedule',()=>{
 const data={...R.empty(),pageCounts:{'custom-a':null,'custom-b':100}};
 assert.equal(plan(data).period('day'),null);
 assert.equal(plan(data,'2026-12-17',{'custom-a':{status:'skipped'}}).average,10);
 assert.equal(plan(data,'2026-12-17',{'custom-a':{status:'done'}}).period('month').left,100);
 const overdue=plan(data,'2026-12-07');assert.equal(overdue.overdue,true);assert.equal(overdue.period('day'),null);
 assert.equal(plan(data,'2026-12-17',{},'2026-12-08',[]).scheduled,false);
});

test('The Playbook uses the verified 335-page PDF in Sales and respects edition overrides',()=>{
 const b=seed.books.find(book=>book.id==='b-4C-06'),reading=R.empty();
 assert.equal(b.topic,'4');assert.equal(b.subtopic,'4C');
 assert.deepEqual(plain(R.pageInfo(b,reading,refs,seed.books)),{pages:335,confirmed:true,reference:null});
 assert.equal(R.summary([b],{},reading,refs,seed.books,'2026-12-13','2026-12-09').daily,67);
 assert.equal(R.pageInfo({...b,title:'Different book'},reading,refs,seed.books).pages,null);
 reading.pageCounts[b.id]=310;
 assert.equal(R.pageInfo(b,reading,refs,seed.books).pages,310);
});

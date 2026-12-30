import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {library,brain} from './herald-sample.mjs';
import {createBackup,parseBackup} from '../../shared/atlas-vault-core.mjs';

const html=readFileSync(new URL('../../the-herald.html',import.meta.url),'utf8');
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('root.HeraldCore'));
const context=vm.createContext({URL,console,TextEncoder});vm.runInContext(source,context);
const C=context.HeraldCore,plain=v=>JSON.parse(JSON.stringify(v));

test('one library entry fills the whole week with linked drafts',()=>{
  const week=C.weekFrom(library[0],library,'2027-03-01');
  assert.deepEqual(plain(week.map(p=>[p.kind,p.day])),[['episode','2027-03-02'],['linkedin','2027-03-03'],['story','2027-03-04'],['answer','2027-03-06']]);
  assert.equal(week[2].title,'The Tomato That Waited','the story comes from a related idea');
  assert.equal(C.stage(week[2]),'idea','a story idea still needs its words');
  assert.equal(week[0].hook,'Your garden may be thirsty because you water it.');
  assert(week.slice(1).every(p=>p.parent===week[0].id));
  assert(week.every(p=>!C.approved(p)),'nothing starts approved');
});

test('approval belongs to the exact words, and any edit asks for review again',()=>{
  for(const [field,value] of [['title','New'],['hook','New'],['text','New words'],['slides',['New']]]){
    const p=C.piece('episode',{title:'A',hook:'B',text:'Some words.'});
    assert.equal(C.stage(p),'review');
    p.approval={status:'sent',hash:C.fingerprint(p)};assert.equal(C.stage(p),'review');assert(C.step(p).waiting);
    p.approval.status='approved';assert.equal(C.stage(p),'film');
    p[field]=value;assert.equal(C.stage(p),'review',field+' changes the approved words');assert(C.approvalLapsed(p));
  }
  const post=C.piece('linkedin',{text:'Words'});post.approval={status:'approved',hash:C.fingerprint(post)};
  assert.equal(C.stage(post),'ready','a post has nothing to film');
});

test('dated figures expire with the year they were checked in',()=>{
  const p=C.piece('episode',{text:'The TFSA contribution limit is $5,000 in this invented example.',day:'2027-02-02'});
  assert.equal(C.figuresOK(p),false);p.figuresAt='2026-12-30';assert.equal(C.figuresOK(p),false);p.figuresAt='2027-01-04';assert.equal(C.figuresOK(p),true);
});

test('a Content-Library page and a Herald file both load; anything else is refused',()=>{
  const page='<details id="X1" data-g="Scripts" data-m="" data-r="R01"><summary><span>Beans &amp; peas</span></summary><h3>Recording script</h3><pre>Say &lt;this&gt;.</pre></details>';
  assert.deepEqual(plain(C.readFile('a.html',page).library[0].parts),[['Recording script','Say <this>.']]);
  assert.equal(C.readFile('a.html',page).library[0].title,'Beans & peas');
  assert.equal(C.readFile('b.json',JSON.stringify({app:'herald',library})).library.length,4);
  for(const bad of ['nope','{}','{"app":"herald"}','<p>empty</p>','{"app":"herald","state":{"schema":99}}'])assert.throws(()=>C.readFile('bad',bad));
});

test('saved records are cleaned without losing work, and only https links survive',()=>{
  const s=C.clean({schema:1,pieces:[{id:'a',kind:'story',title:'T',day:'soon',custom:1,live:{url:'javascript:alert(1)',date:'2027-01-01'}},{id:'b',kind:'unknown'}],posts:[{id:'c',url:'http://x.test',date:'2027-01-01'}],brain});
  assert.equal(s.pieces.length,1);assert.equal(s.pieces[0].day,null);assert.equal(s.pieces[0].custom,1);assert.equal(s.pieces[0].live,undefined);assert.equal(s.posts.length,0);
  assert.equal(s.brain.sections.length,2);
});

test('results count each inquiry at every step it has reached',()=>{
  const s=C.blank();s.weeks['2027-03-01']={visitsYouTube:4,visitsLinkedIn:9};s.inquiries=[{id:'1',heard:'YouTube',stage:'qualified'},{id:'2',heard:'YouTube',stage:'inquiry'},{id:'3',heard:'Elsewhere',stage:'booked'}];
  const f=plain(C.funnel(s));assert.deepEqual(f[0],{name:'YouTube',visits:4,steps:[2,1,1,0]});assert.equal(f[1].visits,9);assert.deepEqual(f[4].steps,[1,1,0,0]);
});

test('a daily run plans an episode and both Shorts every day, and survives a save',()=>{
  const s=C.clean({schema:1,pieces:[{id:'a',kind:'episode',title:'Beds',text:'x',day:'2027-05-03',pillar:'Soil',tier:2}],settings:{startWeek:'2027-05-03',rhythm:'daily',pillars:['Soil','Seeds',3,'']}});
  assert.equal(s.settings.rhythm,'daily');assert.deepEqual(plain(s.settings.pillars),['Soil','Seeds']);assert.equal(s.pieces[0].pillar,'Soil');
  assert.equal(C.weekSlots(s,'2027-05-03').length,21);assert.deepEqual(plain(C.nextGap(s,'2027-05-03')),{kind:'story',day:'2027-05-03',pieces:[],week:'2027-05-03'});
  assert.equal(C.clean({schema:1,settings:{rhythm:'hourly'}}).settings.rhythm,'weekly');assert.equal(C.weekSlots(C.blank(),'2027-05-03').length,4);
});

test('the Atlas backup covers the new Herald plan',()=>{
  const m=new Map([['herald:hub:v1',JSON.stringify(C.blank())]]);
  const store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size;}};
  assert.deepEqual(parseBackup(createBackup(store).text).entries.map(e=>[e.key,e.toolId]),[['herald:hub:v1','herald-hub']]);
});

test('the public page ships empty: no library, plan or goal is written into it',()=>{
  assert.deepEqual(plain(C.blank().pieces),[]);assert.equal(C.blank().settings.goal,'');assert.equal(C.blank().settings.ctaUrl,'');
  assert(html.length<220000,'a library embedded in the page would make it far larger');
  assert.doesNotMatch(html,/<details id=|youtu\.be\/[\w-]{11}/);
});
test('adding a file brings in what is missing and never changes work already here',()=>{
  const mine=C.blank();mine.pieces=[{id:'a',kind:'story',title:'Mine',text:'My words.',hook:'',day:null,filmed:'2026-01-01'},{id:'b',kind:'story',title:'Same',text:'Same.',hook:'',day:null}];mine.settings.goal='Mine';mine.settings.pillars=['Soil'];mine.brain.sections=[{id:'x',title:'X',lines:['Mine']}];
  const add=C.blank();add.pieces=[{id:'a',kind:'story',title:'Theirs',text:'Other words.'},{id:'b',kind:'story',title:'Same',text:'Same.'},{id:'c',kind:'answer',title:'New',text:'New.'}];Object.assign(add.settings,{goal:'Theirs',rhythm:'daily',pillars:['Seeds'],cta:'Visit'});add.brain.sections=[{id:'x',title:'X',lines:['Theirs']}];
  const before=JSON.stringify(mine),r=C.combine(mine,add);
  assert.equal(JSON.stringify(mine),before);assert.deepEqual([r.added,r.same,r.kept],[1,1,1]);assert.equal(r.state.pieces[0].text,'My words.');assert.equal(r.state.pieces[0].filmed,'2026-01-01');
  assert.equal(r.state.settings.goal,'Mine');assert.equal(r.state.settings.cta,'Visit');assert.deepEqual([...r.state.settings.pillars],['Soil']);assert.equal(r.state.settings.rhythm,'daily');assert.equal(r.state.brain.sections[0].lines[0],'Mine');
  const again=C.combine(r.state,add);assert.equal(again.added,0);assert.equal(again.state.pieces.length,3);
  assert.equal(JSON.stringify(C.combineLibrary([{id:'1',title:'old'},{id:'2'}],[{id:'1',title:'new'},{id:'3'}])),JSON.stringify([{id:'1',title:'new'},{id:'2'},{id:'3'}]));
});

test('the library piles hold every entry once, and only whole script sections count as scripts',()=>{
  const e=(id,group,...parts)=>({id,group,title:id,parts:parts.map(p=>[p,'Words.'])}),lib=[e('1','Drafts','Recording script'),e('2','Drafts','Original text'),e('3','Mixed','Recording script'),e('4','Mixed','Notes'),e('5','Campaign','Shot list')];
  assert.deepEqual(plain(C.shelves(lib)).map(o=>[o.key,o.n]),[['notes',1],['scripts',2],['other',2]]);
});

test('older drafts leave the plan with their words kept, stay out when a file is added again, and can come back',()=>{
  const old={id:'o',kind:'story',title:'Old',text:'My edit.',day:'2027-05-03',src:{id:'1'},createdAt:'2026-01-01T05:00:00.000Z'},add=C.blank();
  add.pieces=[{...old,text:'First words.'},{id:'n',kind:'story',title:'New',text:'New.',day:'2027-05-03',pillar:'Soil',createdAt:'2026-01-01T16:00:00Z'}];
  const s=C.clean({...C.blank(),pieces:[old,add.pieces[1],{...old,id:'hand',src:null},{...old,id:'late',createdAt:'2026-02-01T00:00:00Z'},{...old,id:'up',live:{url:'https://youtu.be/x',date:'2026-01-02'}}]});
  assert.deepEqual(plain(C.olderDrafts(s).map(p=>p.id)),['o']);C.setAside(s,['o']);
  const saved=C.clean(JSON.parse(JSON.stringify(s)));assert.equal(saved.pieces.length,4);assert.equal(saved.aside[0].text,'My edit.');assert.equal(C.olderDrafts(saved).length,0);
  const again=C.combine(saved,add);assert.deepEqual([again.added,again.state.pieces.length,again.state.aside.length],[0,4,1]);assert.equal(again.state.aside[0].text,'My edit.');
  assert.equal(C.combine(C.blank(),saved).state.aside.length,1);
  C.putBack(saved,['o']);assert.equal(saved.aside.length,0);assert.equal(saved.pieces.find(p=>p.id==='o').day,'2027-05-03');
  assert.deepEqual(plain(C.clean({schema:1,pieces:[]}).aside),[]);
});

test('category notes arrive from a file without replacing what is there, and a held script says why',()=>{
  const cur=C.blank(),add=C.blank();cur.settings.about={Soil:{purpose:'Mine',ask:[]}};add.settings.about={Soil:{purpose:'Theirs'},Seeds:{purpose:'Grow',ask:['Why seeds?',3,'']}};
  const m=C.combine(cur,add);assert.equal(m.notes,1);assert.equal(m.state.settings.about.Soil.purpose,'Mine');assert.deepEqual(plain(m.state.settings.about.Seeds),{purpose:'Grow',ask:['Why seeds?'],byTopic:false});
  assert.equal(C.combine(m.state,add).notes,0);assert.deepEqual(plain(C.clean({schema:1}).settings.about),{});
  const p={id:'a',kind:'answer',title:'T',text:'W.',hook:'',brief:'Note\nCheck one fact first: frost dates.'};assert.equal(C.hold(p),'Check one fact first: frost dates.');assert.equal(C.hold({...p,brief:'Ready for your review'}),'');
  assert.equal(C.hold({...p,live:{url:'https://youtu.be/x'}}),'');
});

test('a newer file can refile a script under another category without touching the work on it',()=>{
  const cur=C.blank(),add=C.blank(),p={id:'a',kind:'answer',title:'T',text:'Mine.',hook:'',pillar:'Soil',series:'One',filmed:'2026-01-01'};cur.pieces=[p,{id:'b',kind:'answer',title:'Own',text:'x'}];add.pieces=[{...p,text:'Theirs.',filmed:undefined,pillar:'Seeds',series:'Two'},{id:'b',kind:'answer',title:'Own',text:'x',pillar:'Seeds'}];
  const m=C.combine(cur,add),q=m.state.pieces[0];assert.deepEqual([q.pillar,q.series,q.text,q.filmed,m.notes],['Seeds','Two','Mine.','2026-01-01',1]);assert.equal(m.state.pieces[1].pillar,undefined);assert.equal(cur.pieces[0].pillar,'Soil');
});

test('a newer file updates a title it replaces, and leaves any title you changed, sent for review or posted',()=>{
  const p=(id,o={})=>({id,kind:'answer',title:'Old '+id,text:'Mine.',day:'2026-01-05',...o});
  const cur=C.clean({schema:2,pieces:[p('a',{filmed:true}),p('b',{title:'My own title'}),p('c',{approval:{status:'sent'}}),p('d',{live:{url:'https://youtu.be/abcdefghijk',date:'2026-01-05'}}),p('e')]});
  const add={schema:2,pieces:['a','b','c','d'].map(id=>p(id,{title:'New '+id+'?',was:'Old '+id,text:'Theirs.'})).concat(p('e'))};
  const m=C.combine(cur,add),by=Object.fromEntries(m.state.pieces.map(x=>[x.id,x]));
  assert.deepEqual([m.titled,m.added,m.same],[1,0,1]);
  assert.deepEqual([by.a.title,by.a.was,by.a.text,by.a.filmed],['New a?','Old a','Mine.',true]);
  assert.deepEqual(['b','c','d','e'].map(k=>by[k].title),['My own title','Old c','Old d','Old e']);
  assert.equal(cur.pieces[0].title,'Old a');assert.equal(C.combine(m.state,add).titled,0);
});

test('long videos and tax shorts go to compliance, and other shorts skip it',()=>{
  const at=(kind,text,o={})=>C.piece(kind,{title:'Beds',text,...o}),route=p=>C.route(p).key;
  assert.equal(route(at('episode','Dig a hole.')),'long');assert.equal(route(at('story','Dig a hole.')),'own');assert.equal(route(at('answer','The tax on seeds went up.')),'tax');
  assert.equal(route(at('answer','Dig. '.repeat(500))),'long','a short that runs long counts as long');
  assert.equal(route(at('story','Dig a hole.',{brief:'A note.\nAsk your firm first. It names a seed company.'})),'ask');
  assert.equal(C.stage(at('story','Dig a hole.')),'film');assert.equal(C.stage(at('episode','Dig a hole.')),'review');assert.equal(C.stage(at('answer','The tax on seeds went up.')),'review');
  // Written posts skip it, unless one carries its own flag for the firm.
  assert.equal(C.stage(at('linkedin','Seed tax rose.')),'ready');assert.equal(C.stage(at('linkedin','Dig.',{brief:'Ask your firm first. It names a seed company.'})),'review');
});

test('a call that a script is not about tax covers only the lines it was made on',()=>{
  const p=C.piece('answer',{title:'Beds',text:'Write down your pay after tax. Then dig.'});assert(C.route(p).firm);
  C.markTax(p,false,'','you');assert(!C.route(p).firm);p.text+=' Now dig twice.';assert(!C.route(p).firm);
  p.text+=' Claim the seeds as a deduction.';assert(C.route(p).firm,'a new tax line asks again');
  C.markTax(p,true,'','you');p.text='Dig.';assert(C.route(p).firm,'a yes stays until it is changed');
});

test('a file adds compliance labels without touching words or your own calls',()=>{
  const cur=C.blank(),add=C.blank(),mk=(id,o={})=>({...C.piece('answer',{title:id,text:'Pay after tax.'}),id,...o});
  cur.pieces=[mk('a'),mk('b',{tax:{is:true,why:'Mine',seen:[],by:'you'}}),mk('c',{text:'Tax I added.'})];
  add.pieces=['a','b','c'].map(id=>{const p=mk(id);C.markTax(p,false);return p;});
  const n=C.combine(cur,add);assert.equal(n.labels,1);assert(!C.route(n.state.pieces[0]).firm);assert.equal(n.state.pieces[1].tax.why,'Mine');assert(C.route(n.state.pieces[2]).firm,'changed words keep the safe answer');
  assert.equal(n.state.pieces[2].text,'Tax I added.');assert.equal(C.combine(n.state,add).labels,0,'loading it again changes nothing');
});

test('the review document holds the exact words and opens as a Word file',()=>{
  const p=C.piece('episode',{title:'Beds & borders',text:'Dig <deep>.\n\nThen water.',day:'2027-05-03',src:{id:'G'}});
  const blocks=C.reviewBlocks([p],new Map([['G',{parts:[['Facts, numbers and sources','Private note\n\nPages\nGarden guide: https://example.com']]}]]),'Sample','May 1');
  const text=blocks.map(b=>b[1]).join('\n');assert(text.includes('Dig <deep>.'));assert(text.includes('Garden guide'));assert(!text.includes('Private note'));assert(text.includes('always go to compliance'));
  const zip=Buffer.from(C.docx(blocks));assert.equal(zip.readUInt32LE(0),0x04034b50);assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);assert(zip.includes('Dig &lt;deep&gt;.'));assert(zip.includes('word/document.xml'));
});

test('a script skips the extra steps: words go straight to compliance or filming, then posting',()=>{
  const p=C.piece('story',{title:'Beds',text:'Dig a hole.'});assert.equal(C.stage(p),'film');p.filmed='2027-01-01';assert.equal(C.stage(p),'ready');
  // Work saved by the earlier version, with its extra marks, lands on the same step.
  assert.equal(C.stage({...p,final:'2027-01-01',cut:'2027-01-02'}),'ready');assert.equal(C.stage({...p,final:'2027-01-01',filmed:undefined}),'film');
});

test('what only you can sort is asked for once, and stays out of the way after',()=>{
  const p=C.piece('story',{title:'Beds',text:'Dig a hole.',brief:'Only film this if it is true for you.'});
  assert.match(C.needs(p),/^Only film this if/);p.final='2027-01-01';assert.equal(C.needs(p),'');
  p.text='Join on [WEBINAR DATE].';assert.match(C.needs(p),/WEBINAR DATE/);p.live={url:'https://example.com/a',date:'2027-01-02'};assert.equal(C.needs(p),'');
  const q=C.piece('episode',{title:'B',text:'Dig.',reviewNote:'Softer.'});assert.match(C.needs(q),/Softer/);
});

test('the list and the export share one set of filters',()=>{
  const mk=(id,kind,o={})=>({...C.piece(kind,{title:id,text:'Dig a hole.',pillar:'Soil',...o}),id});
  const all=[mk('long','episode',{day:'2027-01-04'}),mk('short','story',{day:'2027-01-05'}),mk('tax','answer',{day:'2027-02-01',text:'Seed tax rose.'}),mk('post','linkedin',{pillar:'Seeds'})];
  const get=f=>all.filter(p=>C.matches(p,f)).map(p=>p.id);
  assert.deepEqual(get({}),['long','short','tax','post']);assert.deepEqual(get({form:'short'}),['short','tax']);assert.deepEqual(get({place:'LinkedIn'}),['short','tax','post']);
  assert.deepEqual(get({stage:'firm'}),['long','tax']);assert.deepEqual(get({stage:'own'}),['short','post']);assert.deepEqual(get({pillar:'Seeds'}),['post']);
  assert.deepEqual(get({from:'2027-01-05',to:'2027-01-31'}),['short'],'a script with no date is left out of a date range');assert.deepEqual(get({from:'2027-01-05'}),['short','tax']);assert.deepEqual(get({find:'seed'}),['tax']);
});

test('an export holds every script asked for, word for word',()=>{
  const a=[C.piece('episode',{title:'=Beds & "borders"',text:'Dig <deep>.\n\nThen water.',day:'2027-01-04',pillar:'Soil'}),C.piece('linkedin',{title:'Post',text:'One, two.'})];
  const text=C.exportBlocks(a,'Sample','May 1').map(b=>b[1]).join('\n');for(const w of ['2 scripts','Dig <deep>.','Then water.','One, two.','YouTube','LinkedIn','Planned for 2027-01-04','Date not set'])assert(text.includes(w),w);
  assert.equal(C.exportBlocks(a,'','').filter(b=>b[0]==='page').length,2);
  const csv=C.exportSheet(a);assert.equal(csv[0],'\ufeff','Excel reads accents correctly');assert(csv.includes('"\'=Beds & ""borders"""'),'a title can never run as a formula');assert(csv.includes('"Dig <deep>.\n\nThen water."'));
});

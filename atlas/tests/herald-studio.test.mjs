import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-drafts.js';
import '../../shared/herald-campaigns.js';
import '../../shared/herald-studio-copy.js';
import '../../shared/herald-studio.js';

const studio=globalThis.HeraldStudio;
const logic=globalThis.HeraldCampaignLogic;
const drafts=globalThis.HeraldDrafts;
const cpp=drafts.find(p=>p.label==='CPP start dates');
const segments=['intro','point1','point2','point3','cta'];
function campaign(pack=cpp){
  const {episode,description,...fields}=structuredClone(pack);
  return {id:'story',title:pack.title,fmt:'long',status:'draft',script:episode,opt:{desc:{t:description}},
    campaign:{...fields,schema:1,picks:[0,3,6],plans:['','',''],live:['','',''],review:{},trials:{}}};
}
function stage(v){
  const work=studio.start(v),fresh=studio.suggest(v);
  work.slots.forEach((slot,i)=>slot.text=fresh.hooks[i]);
  work.intro=fresh.bridge;
  return work;
}

test('every library script has three fresh openings and a bridge that work with its own body',()=>{
  const before=structuredClone(drafts);
  assert.ok(drafts.length>=14);
  for(const pack of drafts){
    const v=campaign(pack),original=structuredClone(v),proposal=studio.suggest(v);
    assert.ok(proposal,pack.label);
    assert.equal(proposal.hooks.length,3,pack.label);
    assert.equal(new Set(proposal.hooks).size,3,pack.label);
    assert.ok(proposal.hooks.every(s=>s.trim()&&!pack.hooks.includes(s)),pack.label);
    assert.ok(proposal.bridge.trim(),pack.label);
    const work=stage(v);
    assert.deepEqual(studio.inspect(work,v).errors,[],pack.label);
    const saved=studio.apply(v,work);
    assert.equal(saved.campaign.intro,proposal.bridge);
    assert.deepEqual(saved.campaign.picks,[0,3,6]);
    assert.deepEqual(v,original);
  }
  assert.deepEqual(drafts,before);
});

test('the CPP pilot and renamed library campaigns retain their source suggestions',()=>{
  const v=campaign();
  v.title='CPP at 60, 65 or 70? Who pays the bills while you wait?';
  v.campaign.pilot=true;
  assert.deepEqual(studio.suggest(v),studio.suggest(campaign(cpp)));
  const pack=drafts.find(p=>p.topic==='Business'),other=campaign(pack);
  other.campaign.libraryTitle=other.title;
  other.title='My revised company question';
  assert.deepEqual(studio.suggest(other),studio.suggest(campaign(pack)));
});

test('a similar title or topic alone does not import a canned script into an original campaign',()=>{
  const v=campaign();
  v.title+=' A different question';
  delete v.campaign.label;
  const before=structuredClone(v);
  assert.equal(studio.suggest(v),null);
  assert.deepEqual(studio.inspect(studio.start(v),v).errors,[]);
  assert.deepEqual(v,before);
});

test('each family prefers its selected hook, then a nonblank hook, then its first empty slot',()=>{
  const v=campaign(),c=v.campaign;
  c.picks=[8,1,3];
  c.hooks[3]='   ';
  c.hooks.fill('',6);
  const before=structuredClone(v),work=studio.start(v);
  assert.deepEqual(work.slots.map(s=>s.index),[1,4,6]);
  assert.deepEqual(work.slots.map(s=>s.text),[c.hooks[1],c.hooks[4],'']);
  work.slots[0].text='Working draft only';
  work.intro='A different bridge';
  assert.deepEqual(v,before);
  assert.deepEqual(studio.start(v).slots.map(s=>s.text),[c.hooks[1],c.hooks[4],'']);
});

test('the three rehearsals match the saved variants and the exact separate takes in recording order',()=>{
  const v=campaign();
  v.campaign.picks=[8,2,4];
  const work=stage(v);
  work.point2='What happens to the rest of that month’s budget?';
  work.cta='Write down the next bill and its due date.';
  const saved=studio.apply(v,work),c=saved.campaign,takes=logic.recording(saved);
  assert.deepEqual(c.picks,[2,4,8]);
  assert.deepEqual(takes.map(([name])=>name),['YouTube episode','Pain 3','Outcome 2','Curiosity 3',
    'Clip 1 · Shared body','Clip 1 · Call to action','Clip 2']);
  assert.equal(takes[4][1],segments.slice(0,4).map(k=>work[k]).join('\n\n'));
  assert.equal(takes[5][1],work.cta);
  for(const [family,slot] of work.slots.entries()){
    assert.equal(takes[family+1][1],slot.text);
    const assembled=[takes[family+1][1],takes[4][1],takes[5][1]].join('\n\n');
    assert.equal(studio.script(work,family),assembled);
    assert.equal(logic.hookScript(c,slot.index),assembled);
  }
});

test('a draft update preserves unselected openings, all other deliverables and existing plans',()=>{
  const v=campaign(),c=v.campaign;
  c.picks=[2,4,6];
  c.recordDay='2027-01-04';
  v.sched='2027-01-05';
  c.plans=['2027-01-06','2027-01-08','2027-01-07'];
  const before=structuredClone(v),work=stage(v);
  for(const k of segments.slice(1))work[k]+=' An edit.';
  const staged=structuredClone(work),next=studio.apply(v,work);
  assert.deepEqual(v,before);
  assert.deepEqual(work,staged);
  assert.equal(next.script,v.script);
  assert.deepEqual(next.opt,v.opt);
  assert.equal(next.sched,v.sched);
  for(const k of ['caption','caption2','clip2','linkedin','evidence','recordDay','plans'])
    assert.deepEqual(next.campaign[k],c[k],k);
  for(const k of segments)assert.equal(next.campaign[k],work[k]);
  for(const [i,value] of c.hooks.entries())if(!c.picks.includes(i))assert.equal(next.campaign.hooks[i],value);
  next.campaign.hooks[0]='Separate copy';
  next.campaign.plans[0]='';
  next.opt.desc.t='';
  assert.deepEqual(v,before);
});

test('rehearsal trims each segment, skips blank text and estimates duration at 150 words per minute',()=>{
  const v=campaign(),work=studio.start(v);
  work.slots[0].text='  Which account first? ';
  work.intro='  Let’s check.  ';
  work.point1='List expenses.';
  work.point2='List income.';
  work.point3='Compare them.';
  work.cta='Try this.';
  assert.equal(studio.script(work,0),'Which account first?\n\nLet’s check.\n\nList expenses.\n\nList income.\n\nCompare them.\n\nTry this.');
  const report=studio.inspect(work,v);
  assert.equal(report.words,13);
  assert.equal(report.seconds,6);
  work.point2='   ';
  assert.equal(studio.script(work,0),'Which account first?\n\nLet’s check.\n\nList expenses.\n\nCompare them.\n\nTry this.');
});

test('every hook, the bridge, all three points and one CTA are required before applying',()=>{
  const v=campaign(),before=structuredClone(v);
  for(const key of [0,1,2,...segments]){
    const work=studio.start(v);
    if(typeof key==='number')work.slots[key].text='   ';
    else work[key]=' \n ';
    assert.ok(studio.inspect(work,v).errors.length,String(key));
    assert.throws(()=>studio.apply(v,work));
  }
  assert.deepEqual(v,before);
});

test('punctuation, case and extra spaces cannot turn one spoken opening into two',()=>{
  const v=campaign(),work=studio.start(v),before=structuredClone(v);
  work.slots[0].text='Which account pays the bills?';
  work.slots[2].text='WHICH account,   pays the bills!';
  assert.ok(studio.inspect(work,v).errors.length);
  assert.throws(()=>studio.apply(v,work));
  assert.deepEqual(v,before);
});

test('a long hook earns editing advice without preventing a valid draft',()=>{
  const v=campaign(),work=studio.start(v);
  work.slots[0].text='Which bill will you pay first if you receive your last paycheque on Friday and the next payment is due on Monday?';
  const report=studio.inspect(work,v);
  assert.deepEqual(report.errors,[]);
  assert.ok(report.tips.length);
  assert.equal(studio.apply(v,work).campaign.hooks[0],work.slots[0].text);
});

test('an optional episode bridge changes only the second paragraph, even with trailing spaces',()=>{
  for(const [gap,rest] of [['\n\n','\n\n'],['  \n\n','\n\n'],['\n\n','   \n\n'],['\r\n\r\n','\r\n\r\n']]){
    const v=campaign(),tail=rest+'First example.\n\nSecond example.\n\nTry it yourself.';
    v.script='Which account?'+gap+'Original bridge.'+tail;
    const before=structuredClone(v),work=studio.start(v);
    const parts=studio.episodeParts(v);
    assert.equal(parts.intro.trim(),'Original bridge.');
    assert.equal(studio.apply(v,work).script,v.script);
    work.episodeIntro='Here is how I would check.';
    assert.equal(studio.apply(v,work).script,'Which account?'+gap+work.episodeIntro+tail);
    assert.deepEqual(v,before);
  }
});

test('an ambiguous episode or blank replacement cannot erase a paragraph',()=>{
  for(const script of ['','Hook only','First line\nSecond line\nThird line','Hook\n\nBridge','Hook\n\nBridge\n\n  ']){
    const v=campaign();
    v.script=script;
    const work=studio.start(v);
    assert.equal(studio.episodeParts(v),null);
    work.episodeIntro='Replace only a known bridge.';
    assert.throws(()=>studio.apply(v,work));
    assert.equal(v.script,script);
  }
  const v=campaign(),work=studio.start(v);
  work.episodeIntro='   ';
  assert.throws(()=>studio.apply(v,work));
});

test('a resource offer stays attached to its exact call to action',()=>{
  const v=campaign();
  v.campaign.followUp={keyword:'MAPPILOT',resource:'Retirement Income Map'};
  const before=structuredClone(v),work=studio.start(v);
  work.cta='Different ending.';
  assert.throws(()=>studio.apply(v,work));
  assert.deepEqual(v,before);
});

test('published, reviewed, filmed and trial copies are protected even when a trial has zero views',()=>{
  assert.equal(studio.requiresCopy(campaign()),false);
  for(const protect of [
    v=>v.status='published',
    v=>v.status='produced',
    v=>{v.status='approved';v.campaign.review={ref:'Fixture',checked:true,snapshot:logic.revision(v)};},
    v=>v.publishedDay='2026-11-03',
    v=>v.campaign.live[2]='2026-11-06',
    v=>v.campaign.trials[0]={posted:'2026-11-01T09:00'},
    v=>v.campaign.trials[4]={views:'0'},
    v=>v.campaign.trials[8]={views:0}
  ]){
    const v=campaign();
    protect(v);
    const before=structuredClone(v),work=stage(v);
    assert.equal(studio.requiresCopy(v),true,String(protect));
    assert.throws(()=>studio.apply(v,work));
    assert.deepEqual(v,before);
  }
});

test('a revised reviewed or tested script keeps its evidence and starts with empty results',()=>{
  const v=campaign(),c=v.campaign;
  v.status='approved';v.sched='2026-12-21';
  c.recordDay='2026-12-19';
  c.trials[0]={posted:'2026-11-18T10:00',text:c.hooks[0],views:'1200'};
  c.total2='1';c.takes={'Pain 1':'old'};c.review={ref:'Test',checked:true,snapshot:logic.revision(v)};
  const before=structuredClone(v);
  const copy=studio.fork(v,({title,episode,description,...data},source)=>({
    id:'other',title,script:episode,opt:{desc:{t:description}},status:'draft',
    campaign:{schema:1,fromId:source.id,plans:['','',''],live:['','',''],review:{},trials:{},...data}
  }));
  const w=stage(v),next=studio.apply(copy,w);
  assert.equal(next.status,'draft');
  assert.equal(next.campaign.evidence,c.evidence);
  assert.equal(next.campaign.hooks[0],w.slots[0].text);
  assert.equal(next.script,v.script);
  assert.ok(!next.sched&&!next.campaign.recordDay&&!next.campaign.total2&&!next.campaign.takes);
  assert.deepEqual(next.campaign.trials,{});
  assert.ok(!logic.approved(next));
  assert.ok(logic.approved(v));
  assert.deepEqual(v,before);
});

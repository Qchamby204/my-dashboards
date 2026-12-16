import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-drafts.js';
import '../../shared/herald-performance.js';
import '../../shared/herald-week.js';
import '../../shared/herald-campaigns.js';
import '../../shared/herald-editorial.js';

const logic=globalThis.HeraldCampaignLogic;
const drafts=globalThis.HeraldDrafts;
const cpp=drafts.find(p=>p.label==='CPP start dates');
function plan(videos=[],opts={}){
  const today=opts.today||'2026-12-16';
  return globalThis.HeraldEditorial.plan(videos,logic,{
    today,now:Date.parse(today+'T12:00:00'),offset:0,audience:'mix',...opts
  });
}
function campaign(id,title,pack=cpp){
  const {episode,description,...fields}=structuredClone(pack);
  return {id,title,fmt:'long',status:'draft',script:episode,opt:{desc:{t:description}},
    campaign:{...fields,schema:1,pilot:pack===cpp,plans:['','',''],live:['','',''],trials:{},review:{},picks:[0,3,6]}};
}
const pilot=()=>campaign('cpp','CPP at 60, 65 or 70? Who pays the bills while you wait?');
const suggested=rows=>rows.filter(r=>r.state==='suggested').map(r=>r.idea);

test('six complete Monday weeks span the year boundary and include Monday when it is today',()=>{
  const expected=['2026-12-21','2026-12-28','2027-01-04','2027-01-11','2027-01-18','2027-01-25'];
  for(const today of ['2026-12-16','2026-12-20','2026-12-21']){
    const rows=plan([],{today});
    assert.deepEqual(rows.map(r=>r.start),expected);
    for(const row of rows){
      assert.equal(row.dates.length,5);
      for(const day of row.dates){
        assert.match(day,/^\d{4}-\d\d-\d\d$/);
        const delta=(Date.parse(day)-Date.parse(row.start))/86400000;
        assert.ok(delta>=0&&delta<7,'All five dates should stay in the proposed week');
      }
    }
  }
});

test('Winnipeg clock changes keep each new production week on the next local Monday',()=>{
  const prior=process.env.TZ;
  try{
    process.env.TZ='America/Winnipeg';
    for(const [today,second] of [['2026-03-02','2026-03-09'],['2026-10-26','2026-11-02']]){
      const rows=plan([],{today});
      assert.equal(rows[0].start,today);
      assert.equal(rows[1].start,second);
      assert.ok(rows.every(r=>new Date(r.start+'T12:00:00').getDay()===1));
    }
  }finally{
    if(prior==null)delete process.env.TZ;
    else process.env.TZ=prior;
  }
});

test('the saved CPP pilot leads a balanced plan without also recommending its library version',()=>{
  const v=pilot(),ideas=suggested(plan([v]));
  assert.equal(ideas.length,6);
  assert.equal(ideas[0].kind,'campaign');
  assert.equal(ideas[0].title,v.title);
  assert.equal(ideas.filter(i=>i.kind==='library').length,5);
  assert.ok(!ideas.some(i=>i.title===cpp.title));
  assert.equal(new Set(ideas.map(i=>i.key)).size,6);
  assert.equal(new Set(ideas.map(i=>i.title)).size,6);
});

test('recording, episode, clip, LinkedIn and standalone Vault dates each reserve their week',()=>{
  const v=pilot();
  v.campaign.recordDay='2026-12-27';
  v.sched='2026-12-28';
  v.campaign.plans=['2027-01-07','','2027-01-15'];
  const short={id:'short',title:'Short',status:'scheduled',fmt:'short',sched:'2027-01-19'};
  const videos=[v,short],before=structuredClone(videos);
  const rows=plan(videos);
  assert.deepEqual(rows.map(r=>r.state),['booked','booked','booked','booked','booked','suggested']);
  assert.notEqual(rows[5].idea.title,v.title);
  assert.deepEqual(videos,before);
});

test('confirmed releases reserve the current Monday without needing a planned date',()=>{
  const today='2026-12-21';
  for(const slot of ['episode','clip']){
    const v=pilot();
    if(slot==='episode'){v.status='published';v.publishedDay=today;}
    else v.campaign.live[0]=today;
    assert.equal(plan([v],{today})[0].state,'booked');
  }
});

test('a trial deadline or Salesforce check leaves room for a new editorial idea',()=>{
  const v=pilot();
  v.campaign.trials[0]={posted:'2026-12-21T09:00:00'};
  v.campaign.followDay='2026-12-29';
  const rows=plan([v],{today:'2026-12-21'});
  assert.equal(rows[0].state,'suggested');
  assert.equal(rows[1].state,'suggested');
});

test('owner focus leads with a business question when there is no history',()=>{
  const first=plan([],{audience:'owner'})[0].idea;
  assert.equal(first.kind,'library');
  assert.equal(first.topic,'Business');
});

test('meetings from a past campaign favour a fresh question on the same topic in a balanced plan',()=>{
  const pack=drafts.find(p=>p.topic==='Business');
  const v=campaign('past',pack.title,pack);
  v.status='published';
  v.publishedDay='2026-10-14';
  v.campaign.total2='3';
  const ideas=suggested(plan([v]));
  assert.equal(ideas[0].kind,'library');
  assert.equal(ideas[0].topic,'Business');
  assert.ok(ideas.every(i=>i.title!==pack.title));
});

test('when every library question has been published the plan leaves room for new ideas',()=>{
  const videos=drafts.map((pack,i)=>({...campaign(String(i),pack.title,pack),status:'published',publishedDay:'2026-10-01'}));
  assert.equal(suggested(plan(videos)).length,0);
});

test('previewing different audiences preserves the original campaign, approval and library copy',()=>{
  const v=pilot();
  v.status='approved';
  v.campaign.review={checked:true,ref:'Fixture',snapshot:logic.revision(v)};
  const videos=[v],before=structuredClone({videos,drafts});
  for(const audience of ['mix','owner','retirement','professional'])plan(videos,{audience});
  assert.deepEqual({videos,drafts},before);
  assert.ok(logic.approved(v));
});

test('a pinned idea in a later week and a skipped week survive rebuilding the other weeks',()=>{
  const pinned=plan([],{audience:'owner'})[0].idea.key;
  const choices={2:'skip',5:pinned};
  const rows=plan([],{audience:'owner',choices});
  assert.equal(rows[2].state,'skip');
  assert.equal(rows[5].idea.key,pinned);
  assert.equal(suggested(rows).filter(i=>i.key===pinned).length,1);
  assert.equal(suggested(rows).length,5);
});

test('holiday weeks still have four distinct releases after recording and none on the excluded dates',()=>{
  const excluded=['2026-12-25','2026-12-26','2027-01-01'];
  for(const row of plan().slice(0,2)){
    const [record,...releases]=row.dates;
    assert.equal(new Set(releases).size,4);
    assert.ok(releases.every(day=>day>record&&!excluded.includes(day)));
  }
});

test('a measured opening needs a group, 20 comparison posts, 72 hours and 3× the median',()=>{
  const v=pilot(),c=v.campaign,now=Date.parse('2026-12-16T12:00:00');
  v.status='published';v.publishedDay='2026-12-01';
  const trial=c.trials[0]={posted:new Date(now-72*3600000).toISOString(),views:'300'};
  c.baseline='100 '.repeat(20);
  const evidence=ms=>suggested(plan([v],{now:ms})).find(i=>i.topic==='Retirement').stats?.best;
  assert.equal(evidence(now),undefined);
  c.platform='Trial reels';
  assert.equal(evidence(now-1),undefined);
  assert.equal(evidence(now).ratio,3);
  trial.views='299';
  assert.equal(evidence(now),undefined);
  trial.views='300';c.baseline='100 '.repeat(19);
  assert.equal(evidence(now),undefined);
});

test('preparing one campaign preserves its approval and stages the correct dates without writing',()=>{
  const v=pilot();
  v.status='approved';
  v.campaign.review={checked:true,ref:'Fixture',snapshot:logic.revision(v)};
  const videos=[v],before=structuredClone(videos);
  const [row]=plan(videos),[next]=globalThis.HeraldEditorial.prepare(videos,[row]);
  assert.deepEqual(videos,before);
  assert.equal(next.id,v.id);
  assert.ok(logic.approved(next));
  assert.deepEqual([next.campaign.recordDay,next.sched,...next.campaign.plans],row.dates);
});

test('a new calendar conflict after preview prevents applying stale dates',()=>{
  const videos=[pilot()];
  const [row]=plan(videos);
  videos.push({id:'other',fmt:'short',title:'Another clip',sched:row.dates[1],status:'scheduled'});
  const before=structuredClone(videos);
  assert.throws(()=>globalThis.HeraldEditorial.prepare(videos,[row]),/calendar changed/i);
  assert.deepEqual(videos,before);
});

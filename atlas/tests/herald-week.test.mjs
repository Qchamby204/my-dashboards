import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-map.js';
import '../../shared/herald-followup.js';
import '../../shared/herald-campaigns.js';
import '../../shared/herald-performance.js';
import '../../shared/herald-week.js';

const logic=globalThis.HeraldCampaignLogic;
const today='2026-12-15',now=Date.parse(today+'T12:00:00');
const week=(videos,options={})=>globalThis.HeraldWeek.build(videos,logic,{today,now,offset:0,...options});
const rows=(report,kind)=>report.rows.filter(r=>r.kind===kind);
const campaign=(id='pilot')=>({
  id,title:'Compare CPP dates',fmt:'long',status:'draft',script:'Episode',opt:{desc:{t:'Description'}},
  campaign:{schema:1,pilot:true,plans:['','',''],live:['','',''],trials:{},review:{},audience:'Retirees',
    takeaway:'Compare monthly cash flow',evidence:'Source',hooks:['First','Second','Third'],picks:[0,1,2],
    intro:'Intro',point1:'Bills',point2:'Pensions',point3:'Savings',cta:'Use the worksheet',
    clip2:'Second clip',caption:'First caption',caption2:'Second caption',linkedin:'Post',cut:'Draft 1'}
});
function approve(v){
  v.status='approved';
  v.campaign.review={checked:true,ref:'Fixture',snapshot:logic.revision(v)};
}

test('Monday to Sunday navigation crosses a year without changing the local day',()=>{
  const opts={today:'2027-01-03',now:Date.parse('2027-01-03T12:00:00')};
  assert.deepEqual(week([],opts).days,[
    '2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03'
  ]);
  assert.equal(week([],{...opts,offset:-1}).days[0],'2026-12-21');
  assert.equal(week([],{...opts,offset:1}).days[0],'2027-01-04');
});

test('actual publications replace plans and a standalone short counts as one clip',()=>{
  const v=campaign();
  v.status='published';
  v.sched='2026-12-14';
  v.publishedDay=today;
  v.campaign.plans=[today,'2026-12-18','2026-12-16'];
  v.campaign.live=[today,'',''];
  const videos=[v,{id:'short',title:'Short',fmt:'short',status:'published',publishedDay:today}];
  const report=week(videos);
  assert.deepEqual(report.totals,[1,2,0]);
  assert.deepEqual(report.totals,logic.weekly(videos,report.days,today).totals);
  assert.deepEqual(report.planned,[0,1,1]);
  const publishing=rows(report,'publish').filter(r=>r.vid===v.id);
  assert.equal(publishing.length,4);
  assert.equal(publishing.filter(r=>r.done).length,2);
  assert.ok(publishing.every(r=>r.day!=='2026-12-14'));
});

test('this week omits a previous release and an undated published record from its totals',()=>{
  const v=campaign();
  v.status='published';
  v.publishedDay='2026-12-13';
  v.sched=today;
  const videos=[v,{id:'missing',title:'Undated',fmt:'long',status:'published'}];
  const report=week(videos);
  assert.deepEqual(report.totals,[0,0,0]);
  assert.deepEqual(report.planned,[0,0,0]);
  assert.deepEqual(week(videos,{offset:-1}).totals,[1,0,0]);
});

test('only the current week brings forward unfinished work from prior weeks',()=>{
  const old=campaign('old'),next=campaign('next');
  old.campaign.followDay='2026-12-09';
  old.campaign.plans[1]='2026-12-04';
  next.campaign.followDay='2026-12-22';
  const list=[old,next],current=week(list);
  const follow=rows(current,'follow');
  assert.equal(follow.length,1);
  assert.equal(follow[0].vid,'old');
  assert.equal(follow[0].day,'2026-12-09');
  assert.equal(follow[0].tab,5);
  assert.equal(follow[0].target,'track');
  assert.equal(follow[0].ready,true);
  assert.ok(rows(current,'publish').some(r=>r.day==='2026-12-04'&&!r.done));
  const future=week(list,{offset:1});
  assert.deepEqual(rows(future,'follow').map(r=>r.vid),['next']);
  assert.equal(rows(future,'publish').length,0);
  assert.equal(rows(week(list,{offset:-1}),'publish').length,0);
  old.campaign.followDay='';
  assert.equal(rows(week(list),'follow').length,0);
});

test('concurrent recording, publishing, measurement and follow-up each retain a separate action',()=>{
  const v=campaign();
  approve(v);
  v.campaign.recordDay=today;
  v.campaign.plans[1]=today;
  v.campaign.followDay=today;
  v.campaign.trials[0]={posted:new Date(now-72*3600000).toISOString()};
  const before=structuredClone(v);
  const report=week([v]);
  for(const kind of ['record','publish','measure','follow']){
    const group=rows(report,kind);
    assert.equal(group.length,1,kind);
    assert.equal(group[0].vid,v.id);
    assert.equal(group[0].day,today);
  }
  assert.deepEqual(v,before);
  assert.equal(logic.approved(v),true);
  assert.deepEqual(report.totals,[0,0,0]);
});

test('recording routes a complete draft to review until the signed version matches',()=>{
  const v=campaign();
  v.campaign.recordDay=today;
  const recording=()=>rows(week([v]),'record')[0];
  assert.equal(recording().tab,3);
  approve(v);
  assert.equal(recording().tab,2);
  v.campaign.point1='Revised first point';
  assert.equal(recording().tab,3);
});

test('a campaign with all pieces published does not prompt for a new recording',()=>{
  const v=campaign();
  v.status='published';
  v.publishedDay=today;
  v.campaign.live=[today,today,today];
  v.campaign.recordDay='2026-12-08';
  const report=week([v]);
  assert.deepEqual(report.totals,[1,2,1]);
  assert.equal(rows(report,'record').filter(r=>!r.done).length,0);
});

test('a trial becomes actionable exactly 72 hours after posting and stays out of the output count',()=>{
  const v=campaign();
  const trial=v.campaign.trials[0]={posted:new Date(now-72*3600000).toISOString()};
  const measure=ms=>rows(week([v],{now:ms}),'measure');
  assert.equal(measure(now-1)[0].ready,false);
  const [item]=measure(now);
  assert.equal(item.due,now);
  assert.equal(item.ready,true);
  assert.equal(item.tab,4);
  assert.equal(item.target,'hc-measure0');
  assert.deepEqual(week([v]).totals,[0,0,0]);
  assert.deepEqual(week([v]).planned,[0,0,0]);
  trial.views='0';
  assert.equal(measure(now).length,0);
  trial.recheck=true;
  assert.equal(measure(now).length,1);
});

test('Winnipeg daylight saving changes can shift the trial deadline into a different week',()=>{
  const tz=process.env.TZ;
  try{
    process.env.TZ='America/Winnipeg';
    for(const [posted,day,when] of [
      ['2025-03-06T23:30','2025-03-10','00:30'],
      ['2025-10-31T00:30','2025-11-02','23:30']
    ]){
      const v=campaign();
      v.campaign.trials[1]={posted};
      const due=Date.parse(day+'T'+when);
      const [item]=rows(week([v],{today:day,now:due}),'measure');
      assert.equal(item.day,day);
      assert.equal(item.due,due);
      assert.equal(item.target,'hc-measure1');
    }
  }finally{
    if(tz==null)delete process.env.TZ;
    else process.env.TZ=tz;
  }
});

test('undated follow-ups enter the backlog only with a known positive balance',()=>{
  const v=campaign(),c=v.campaign;
  c.total1='4';
  assert.equal(week([v]).backlog.length,0);
  c.followCounts={handled:'2'};
  const report=week([v]);
  assert.equal(report.backlog[0].pending,2);
  assert.equal(report.backlog[0].target,'track');
  c.followDay='2026-12-16';
  assert.equal(week([v]).backlog.length,0);
  assert.equal(rows(week([v]),'follow').length,1);
  c.followDay='';
  c.followCounts.handled='4';
  assert.equal(week([v]).backlog.length,0);
});

test('each campaign contributes its strongest qualifying hook to the week it reached 72 hours',()=>{
  const v=campaign(),c=v.campaign;
  c.platform='Trial Reels';
  c.baseline='100 '.repeat(20);
  c.trials={
    0:{posted:'2026-12-11T08:00',views:'300'},
    1:{posted:'2026-12-11T10:00',views:'1000'},
    2:{posted:'2026-12-10T10:00',views:'1500'}
  };
  const report=week([v]);
  assert.equal(report.signals.length,1);
  assert.equal(report.signals[0].ratio,10);
  assert.equal(report.signals[0].target,'hc-measure1');
  assert.equal(week([v],{offset:-1}).signals[0].ratio,15);
  c.trials[1].views='299';
  assert.equal(week([v]).signals[0].ratio,3);
  c.baseline='100 '.repeat(19);
  assert.equal(week([v]).signals.length,0);
});

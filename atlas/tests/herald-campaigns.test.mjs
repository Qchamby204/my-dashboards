import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-campaigns.js';
const {compare,benchmark,weekly,approved,revision,invalidate,hookScript,picked}=globalThis.HeraldCampaignLogic;
const twelve='10 11 9 10 10 10 10 10 10 10 10 10000';
const twenty=Array(20).fill(100).join(' ');
test('either external threshold qualifies, with no rounding up or partial medians',()=>{
  assert.equal(compare(500,100,'').status,'Outlier');
  assert.equal(compare(499,100,'').status,'Unconfirmed');
  assert.equal(compare(100,500,twelve).status,'Outlier');
  assert.equal(compare(99,500,twelve).status,'Below threshold');
  assert.equal(compare(500,0,'10 10').status,'Unconfirmed');
  assert.equal(compare(500,0,twelve+' 11').status,'Unconfirmed');
  assert.equal(compare(10,0,'0 '.repeat(12)).status,'Unconfirmed');
  assert.equal(compare('','',twelve).status,'Unconfirmed');
});
test('trial results use only full 72-hour windows and the median of exactly 20',()=>{
  const time='2026-01-01T12:00Z',due=Date.parse(time)+72*3600000;
  assert.equal(benchmark(twenty,1000,time,due-1).ratio,null);
  assert.equal(benchmark(twenty,1000,time,due).ratio,10);
  assert.equal(benchmark(twenty,300,time,due).result,'Reuse this opening style');
  assert.equal(benchmark('0 '.repeat(20),300,time,due).ratio,null);
  assert.equal(benchmark('2 3',300,time,due).ratio,null);
  assert.equal(benchmark(twenty,'',time,due).ratio,null);
  assert.equal(benchmark(twenty,0,time,due).ratio,0);
});
test('one body serves all selected spoken hooks',()=>{
  const c={hooks:['a','b','c'],picks:[0,2],intro:'buy-in',point1:'first',point2:'second',point3:'third',cta:'ask'};
  assert.deepEqual(picked(c),[0,2]);
  assert.equal(hookScript(c,2),'c\n\nbuy-in\n\nfirst\n\nsecond\n\nthird\n\nask');
});
test('material changes invalidate a review while metrics and schedules do not',()=>{
  for(const edit of [v=>v.script+='!',v=>v.title+='!',v=>v.campaign.hooks[1]='new',v=>v.campaign.caption='new',v=>v.opt.desc.t='new',v=>v.campaign.cut='cut 2']){
    const v={title:'Sample',script:'Text',status:'approved',opt:{desc:{t:''}},campaign:{schema:1,hooks:['a','b']}};
    v.campaign.review={checked:true,ref:'example',snapshot:revision(v)};
    v.sched='2026-10-01';v.campaign.total1='3';assert.ok(approved(v));
    edit(v);assert.equal(approved(v),false);invalidate(v);
    assert.equal(v.status,'draft');assert.equal(v.campaign.review.outdated,true);
  }
});
test('count only confirmed in-week pieces, independent of schedules and daily logs',()=>{
  const d='2026-12-14',days=[d,'2026-12-15'];
  const videos=[{status:'published',publishedDay:d,fmt:'long',campaign:{schema:1,live:[d,d,d]}},
    {status:'scheduled',sched:d},{status:'draft',publishedDay:d},{status:'published',publishedDay:days[1]},
    {status:'published',publishedDay:'2026-12-10',fmt:'short'},{status:'published',sched:d}];
  assert.deepEqual(weekly(videos,days,d).totals,[1,2,1]);
});

const {suggestDates,planDates}=globalThis.HeraldCampaignLogic;
test('episode, clip 1, clip 2 and LinkedIn hold their local days at daylight saving and year boundaries',()=>{
  assert.deepEqual(suggestDates('2026-03-07'),['2026-03-07','2026-03-08','2026-03-11','2026-03-09']);
  assert.deepEqual(suggestDates('2026-10-31'),['2026-10-31','2026-11-01','2026-11-04','2026-11-02']);
  assert.deepEqual(suggestDates('2026-12-30'),['2026-12-30','2026-12-31','2027-01-03','2027-01-01']);
  assert.equal(suggestDates('2028-02-28')[1],'2028-02-29');
});
test('invalid start dates produce no changes and cannot roll into another month',()=>{
  for(const start of [undefined,null,'','2026-2-01','2026-02-29','2026-04-31','2026-13-01','2026-03-01T12:00','0000-01-01','9999-12-28']){
    const plan=planDates(start,['2026-12-15']);
    assert.deepEqual(suggestDates(start),[]);
    assert.equal(plan.valid,false);
    assert.deepEqual(plan.dates,['2026-12-15','','','']);
    assert.equal(plan.count,0);
    assert.equal(plan.rows[1].status,'invalid');
  }
});
test('preview preserves planned and actual dates, counts other bookings, and applies only once',()=>{
  const planned=Object.freeze(['','2026-12-16','2026-12-21','']);
  const live=Object.freeze(['','','2026-12-20','2026-12-22']);
  const calendar=Object.freeze(['2026-12-15','2026-12-15','2026-12-16','2026-12-16','2026-12-21','2026-12-20','']);
  const p=planDates('2026-12-15',planned,live,calendar);
  assert.equal(p.valid,true);
  assert.equal(p.count,1);
  assert.deepEqual(p.dates,['2026-12-15','2026-12-16','2026-12-21','']);
  assert.deepEqual(p.rows.map(r=>r.day),['2026-12-15','2026-12-16','2026-12-20','2026-12-22']);
  assert.deepEqual(p.rows.map(r=>r.status),['new','planned','published','published']);
  assert.deepEqual(p.rows.map(r=>r.conflicts),[2,1,1,0]);
  const again=planDates('2026-12-17',p.dates,live,[...calendar,p.dates[0]]);
  assert.equal(again.count,0);
  assert.deepEqual(again.dates,p.dates);
});
test('new campaign can fill four dates and report a clash with an existing item in its own campaign',()=>{
  const p=planDates('2026-12-14');
  assert.equal(p.count,4);
  assert.deepEqual(p.dates,suggestDates('2026-12-14'));
  const q=planDates('2026-12-14',['','2026-12-16'],[],['2026-12-16']);
  assert.equal(q.rows[1].conflicts,0);
  assert.equal(q.rows[3].conflicts,1);
});
const {draftPrompt,draftPreview,applyDraft}=globalThis.HeraldCampaignLogic;
const writingDraft=()=>({id:'alpha',title:'An idea',status:'draft',script:'Existing episode',opt:{desc:{t:''}},
  campaign:{schema:1,audience:'Canadians',evidence:'Verified fact',review:{},hooks:['Mine',...Array(8).fill('')],picks:[0],notes:'Private edit note'}});
const draftHooks=Array.from({length:9},(_,i)=>'Hook '+i);
test('campaign import previews without writing and fills only blank copy',()=>{
  const v=writingDraft(),before=structuredClone(v),prompt=draftPrompt(v);
  assert.ok(prompt.includes('Verified fact')&&prompt.includes('Existing episode')&&!prompt.includes('Private edit note'));
  const raw=JSON.stringify({episode:'Replace',description:'Summary',hooks:draftHooks,point1:'Point',linkedin:'Post'});
  const preview=draftPreview(v,'```json\n'+raw+'\n```');
  assert.deepEqual(v,before);assert.equal(applyDraft(v,preview),4);
  assert.equal(v.script,'Existing episode');assert.equal(v.opt.desc.t,'Summary');
  assert.deepEqual(v.campaign.hooks,['Mine',...draftHooks.slice(1)]);
  assert.deepEqual(v.campaign.picks,[0]);assert.deepEqual(v.campaign.review,{});
  assert.equal(v.campaign.evidence,'Verified fact');assert.equal(v.campaign.linkedin,'Post');
});
test('malformed input, protected fields, duplicates and changed drafts cannot slip through preview',()=>{
  const v=writingDraft(),before=structuredClone(v),raw='{"point1":"Test"}';
  for(const text of ['oops','null','[]','{"review":{}}','{"__proto__":{}}','{"evidence":"Made up"}','{"cta":1}',
    '{"hooks":["a"]}',JSON.stringify({hooks:Array(9).fill('a')}),JSON.stringify({hooks:['a','mine',...draftHooks.slice(2)]})]){
    assert.throws(()=>draftPreview(v,text));
  }
  const p=draftPreview(v,raw);p.changes.point1='Switched';assert.throws(()=>applyDraft(v,p));
  assert.deepEqual(v,before);const old=draftPreview(v,raw);
  v.campaign.takeaway='Changed';assert.throws(()=>applyDraft(v,old));assert.equal(v.campaign.point1,undefined);
  v.campaign.review={outdated:true};assert.throws(()=>draftPreview(v,raw));
  v.status='published';v.campaign.review={};assert.throws(()=>draftPreview(v,raw));
});
const {filmProgress,nextTask,orderedTasks,historicViews}=globalThis.HeraldCampaignLogic;
const sample=()=>({id:'sample',title:'Title',status:'draft',script:'Long',opt:{desc:{t:'Description'}},campaign:{schema:1,plans:['','',''],live:['','',''],platform:'Trial Reels',trials:{},audience:'Business owners',takeaway:'Example',evidence:'Source',hooks:['One','Two','Three'],picks:[0,1,2],intro:'Intro',point1:'First',point2:'Second',point3:'Third',caption:'Caption',caption2:'Second caption',linkedin:'Post',cta:'Finish',clip2:'Short',cut:'Script 1'}});
test('a due piece or a trial waiting for results wins over a more recent idea',()=>{
  const v=sample(),v2=sample(),today='2026-12-15',now=Date.parse(today+'T12:00Z');
  v2.id='second';v2.campaign.audience='';
  assert.equal(nextTask(v,today).tab,3);
  assert.equal(nextTask(v2,today).tab,0);
  v.campaign.trials={1:{posted:'2026-12-12T12:00Z'}};
  assert.equal(nextTask(v,today,now-1).tab,3);
  assert.equal(nextTask(v,today,now).tab,4);
  v.campaign.plans[1]=today;
  assert.equal(nextTask(v,today,now).label,'Review before sharing');
  v.campaign.review={checked:true,ref:'Fixture',snapshot:revision(v)};
  assert.equal(orderedTasks([v2,v],today,now)[0].task.target,'hc-piece2');
  v.campaign.live[1]=today;assert.equal(nextTask(v,today,now).target,'hc-measure1');
  v.campaign.trials[1].views='0';v.status='approved';assert.equal(nextTask(v,today,now,filmProgress(v)).label,'Start recording');
  v.campaign.live=Array(3).fill(today);v.publishedDay=today;v.status='published';
  assert.equal(orderedTasks([v,v2],today,now)[0].v.id,'second');
});
test('history is limited to the last 20 matching, mature results before this campaign',()=>{
  const v=sample();v.campaign.trials[0]={posted:'2026-12-01T12:00Z'};
  const previous=Array.from({length:25},(_,i)=>{
    const x=sample();x.id='old'+i;x.campaign.platform='TRIAL REELS ';
    x.campaign.trials={0:{posted:new Date(Date.UTC(2026,10,i+1)).toISOString(),views:String(i)}};
    return x;
  });
  previous[23].campaign.platform='Organic';previous[24].campaign.trials[0].recheck=true;
  previous[22].campaign.trials[0].posted='2026-12-01T09:00Z';
  const xs=historicViews(v,[...previous,v],Date.parse('2026-12-15'));
  assert.equal(xs.length,20);assert.equal(xs[0],21);assert.equal(xs.at(-1),2);
  v.campaign.platform='';assert.deepEqual(historicViews(v,previous),[]);
});

import '../../shared/herald-discovery.js';
const discovery=globalThis.HeraldDiscovery;
const nowScan=Date.parse('2026-12-15T20:00:00Z');
const candidate={title:'Planning for CPP',id:'012345678901234567',kind:'video',source:'Test',date:'2026-12-10T01:00:00Z',url:'https://www.youtube.com/watch?v=abcdefghijk',history:Array(12).fill(100),views:1000};
const rank=rows=>discovery.rank({items:rows},compare,nowScan);
test('discovery needs a complete, positive comparison and never infers views, approval or evidence',()=>{
  const [first]=rank([candidate,candidate]);
  assert.equal(first.outlier,true);
  assert.equal(first.normal,10);
  for(const edit of [{views:999},{history:Array(11).fill(10)},{views:null},{history:Array(12).fill(0)},{history:[null,...Array(11).fill(4)]},{kind:'podcast'}]){
    assert.equal(rank([{...candidate,...edit}])[0].outlier,false);
  }
  const draft=discovery.briefData(first);
  assert.equal(draft.source,candidate.url);
  assert.notEqual(draft.title,candidate.title);
  assert.equal(draft.evidence,'');
  assert.equal(draft.review,undefined);
});
test('discovery shortlists distinct questions, rejects unsafe links and filters stale or unsuitable titles',()=>{
  for(const edit of [{url:'https://youtube.com.example.com/'},{url:'javascript:alert(1)'},{date:'2025-05-05'},{title:'401(k) in retirement'},{title:'Weather for tomorrow'}]){
    assert.equal(rank([{...candidate,...edit}]).length,0);
  }
  const items=rank([candidate,{...candidate,id:'123456789012345678',views:1,title:'CPP for retirement'}]);
  assert.equal(items.length,2);
  assert.equal(discovery.shortlist(items).length,1);
  assert.equal(discovery.discoveryAngle('Pay yourself a salary from your corporation').topic,'Business');
});
test('local wins distinguish business outcomes from mature hook comparisons',()=>{
  const t={views:'300',posted:new Date(nowScan-72*3600000).toISOString()};
  const v={title:'Retirement',id:'test',campaign:{baseline:twenty,trials:{0:t},hooks:['Hook']}};
  const wins=()=>discovery.wins([v],benchmark,nowScan);
  assert.equal(discovery.wins([v],benchmark,nowScan-1).length,0);
  assert.equal(wins()[0].opening,'Hook');
  t.recheck=true;
  assert.equal(wins().length,0);
  v.campaign.total2='1';
  assert.match(wins()[0].reason,/Meetings booked/);
  assert.equal(wins()[0].opening,undefined);
});

import '../../shared/herald-drafts.js';
import {readFileSync} from 'node:fs';
const {proposePack,fillPack}=globalThis.HeraldCampaignLogic;
const newPack=p=>({id:'example',title:p.title,status:'draft',opt:{desc:{t:''}},script:'',campaign:{schema:1,source:'original',hooks:Array(9).fill(''),picks:[],review:{},live:['','','']}});
test('each current discovery question has a complete editable pack with sources and 3 distinct selected variants',()=>{
  const seed=JSON.parse(readFileSync('shared/herald-ideas.json','utf8'));
  const picks=discovery.shortlist(discovery.rank(seed,compare,Date.parse(seed.checked)));
  assert.equal(globalThis.HeraldDrafts.length,14);
  for(const x of picks)assert.ok(globalThis.HeraldDrafts.some(p=>p.title===x.angle.question));
  for(const p of globalThis.HeraldDrafts){
    const v=newPack(p),before=structuredClone(v);
    const plan=proposePack(v);
    assert.deepEqual(v,before);
    const undo=fillPack(v,plan);
    assert.equal(v.campaign.source,'original');
    assert.deepEqual(v.campaign.picks,[0,3,6]);
    assert.equal(new Set(v.campaign.hooks).size,9);
    assert.ok(v.campaign.hooks.every(x=>x.trim()&&!x.includes('\n')));
    assert.ok(v.script.length>550&&v.opt.desc.t.length>30&&v.campaign.evidence.includes('https://'));
    for(const key of ['intro','point1','point2','point3','cta','clip2','linkedin','caption','caption2'])assert.ok(v.campaign[key]?.trim(),key);
    assert.equal(approved(v),false);
    assert.equal(proposePack(v),null);
    assert.equal(undo(),true);assert.deepEqual(v,before);
  }
});
test('editing, approvals, publication or another topic cannot silently receive a stale draft',()=>{
  const v=newPack(globalThis.HeraldDrafts[0]);
  const stale=proposePack(v);
  v.campaign.hooks[0]='Handwritten';v.campaign.picks=[0];v.campaign.evidence='Manual';v.script='Existing';
  assert.throws(()=>fillPack(v,stale));
  const restore=fillPack(v,proposePack(v));
  assert.equal(v.script,'Existing');assert.equal(v.campaign.evidence,'Manual');assert.equal(v.campaign.hooks[0],'Handwritten');assert.deepEqual(v.campaign.picks,[0]);
  v.campaign.caption='Newer';assert.equal(restore(),false);
  for(const change of [x=>x.status='approved',x=>x.campaign.review={outdated:true},x=>x.campaign.live[0]='2026-11-01',x=>x.title='Different']){
    const row=newPack(globalThis.HeraldDrafts[1]);const plan=proposePack(row);change(row);
    assert.equal(proposePack(row),null);assert.throws(()=>fillPack(row,plan));
  }
});

import '../../shared/herald-assembly.js';
test('assembly trims, file names, and estimated caption times stay within takes',()=>{
  const {trim,cues,duration,subtitles,stem}=globalThis.HeraldAssembly;
  assert.deepEqual(trim('','',10),{start:0,end:10});
  assert.deepEqual(trim('0,15','1.3',2),{start:.15,end:1.3});
  for(const [a,b] of [['1','1'],['.4','.3'],['0','3'],['-2','1'],['foo','1'],['0','0.02']])assert.equal(trim(a,b,2),null);
  assert.equal(stem('  Rétire / <plan> ?'),'retire-plan');
  assert.equal(stem('   '),'herald');
  const parts=[{start:1,end:2.1,text:'Question?'},{start:5,end:8,text:'Explain the answer.'},{start:0,end:1,text:'End.'}];
  assert.equal(duration(parts),5.1);
  assert.equal(subtitles(parts),'1\n00:00:00,000 --> 00:00:01,100\nQuestion?\n\n2\n00:00:01,100 --> 00:00:04,100\nExplain the answer.\n\n3\n00:00:04,100 --> 00:00:05,100\nEnd.\n');
  assert.match(subtitles([{start:0,end:59.9999,text:'One.'}]),/00:01:00,000/);
  assert.deepEqual(cues('',1),[]);
  const split=cues('A long introduction should have more than one caption so you can read it on your phone.',4);
  assert.ok(split.length>1);assert.equal(split[0].start,0);assert.equal(split.at(-1).end,4);
  split.slice(1).forEach((cue,i)=>assert.equal(split[i].end,cue.start));
});
test('quiet edge suggestions preserve internal pauses, short margins and uncertain audio',()=>{
  const {quietEdges}=globalThis.HeraldAssembly;
  const wave=new Float32Array(48000);
  assert.equal(quietEdges(wave,16000),null);
  wave.fill(.001,16000,32000);
  assert.equal(quietEdges(wave,16000),null);
  wave.fill(.15,16000,20000);wave.fill(.1,28000,32000);
  assert.deepEqual(quietEdges(wave,16000),{start:.82,end:2.26});
  wave.fill(.15,0,16000);
  assert.deepEqual(quietEdges(wave,16000),{start:0,end:2.26});
  wave.fill(.1,32000,48000);
  assert.equal(quietEdges(wave,16000),null);
});

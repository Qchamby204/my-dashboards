import test from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/practice-week.js';
import {snapshot, operations,priority} from '../../shared/practice-review.mjs';
import {toolFor,createBackup,parseBackup} from '../../shared/atlas-vault-core.mjs';
const P=globalThis.AtlasPractice;
const day='2026-12-14';
function storage(initial={}){
  const data=new Map(Object.entries(initial));
  return {get length(){return data.size;},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
}
test('Winnipeg weeks include Sunday, local midnight in winter and summer, and year boundaries',()=>{
  assert.equal(P.today(new Date('2025-12-15T05:59Z')),'2025-12-14');
  assert.equal(P.today(new Date('2025-12-15T06:00Z')),'2025-12-15');
  assert.equal(P.today(new Date('2026-07-06T04:59Z')),'2026-07-05');
  assert.equal(P.today(new Date('2026-07-06T05:00Z')),'2026-07-06');
  assert.equal(P.monday('2026-03-08'),'2026-03-02');
  assert.equal(P.monday('2026-11-01'),'2026-10-26');
  assert.equal(P.monday('2027-01-01'),'2026-12-28');
  assert.equal(P.valid('2026-02-29'),false);
});
test('a plan or an unknown publication date is not evidence of publication',()=>{
  const a=P.publications([{id:1,fmt:'long',status:'published',sched:day},
    {id:2,fmt:'short',status:'scheduled',sched:day},
    {id:3,fmt:'long',status:'published',publishedDay:'2026-12-15'},
    {id:4,fmt:'short',status:'published',publishedDay:'2026-12-13'}],day);
  assert.deepEqual(a.counts,{long:0,short:0,linkedin:0});
  assert.equal(a.undated,2);assert.deepEqual(a.pending,[2]);
});
test('extra episodes cannot replace a clip or post and an updated date counts once',()=>{
  const records=['long','long','short','short'].map((fmt,id)=>({fmt,id:String(id),status:'published',publishedDay:day}));
  assert.equal(P.publications(records,day).done,3);
  records[0].linkedinDay=day;
  assert.equal(P.publications(records,day).done,4);
  records[2].publishedDay='2026-12-13';
  assert.equal(P.publications(records,day).done,3);
  assert.throws(()=>P.publications(records.concat(records),day));
});
test('each copy edit invalidates review. Analytics and checklist ticks do not',()=>{
  for(const key of ['title','script','packaging']){
    const v={fmt:'long',title:'Retirement',script:'Original',status:'scheduled',opt:{title:{t:'Title'}}};
    v.releaseCheck={version:P.version(v)};v.opt.title.d=true;v.metrics={leads:1};
    assert.equal(P.invalidate(v),false);
    if(key==='packaging')v.opt.title.t='New';else v[key]='New';
    assert.equal(P.invalidate(v),true);assert.equal(v.status,'draft');assert.equal(v.releaseCheck,undefined);
  }
});
test('editing a published piece preserves its historical date but invalidates review',()=>{
  const v={fmt:'short',title:'One',status:'published',publishedDay:day,script:'Original'};
  v.releaseCheck={version:P.version(v)};v.script='Updated';
  assert.equal(P.invalidate(v),true);assert.equal(v.publishedDay,day);assert.equal(v.status,'published');
});
test('rolled, skipped and completed tasks stay out of the due list',()=>{
  const s={log:[{id:'one',done:false,due:day},{id:'two',done:true,due:day},{id:'three',done:false,due:'2026-12-13'}],
    sched:{'daily:1':day,'daily:2':day},'daily:1':{done:true,lastDone:day},
    recur:{'weekly:1':{kind:'weekday',wd:5},'monthly:1':{kind:'monthday',day:1,start:day}},
    missedOccurrences:{'log:three:2026-12-13':{action:'roll',until:'2026-12-16'},'daily:2:2026-12-14':{action:'skip'}}};
  assert.deepEqual(operations(s,day),{late:1,due:1});
});
test('summaries omit notes and names, leave storage alone, and surface unreadable sources',()=>{
  const s=storage({'lifemap_v1':JSON.stringify({projects:[{task:'Sensitive',plan:day,due:day}]}),
    'operationsCadence.v1':'{','herald:v1':'{"videos":[],"leads":[{"name":"Sensitive"}]}'});
  s.setItem=()=>assert.fail();
  const snap=snapshot(s,day);
  assert.equal(snap.life.due,1);assert.equal(snap.ops.state,'unavailable');
  assert.equal(snapshot(storage(),day).herald.state,'empty');
  assert.ok(!JSON.stringify(snap).includes('Sensitive'));
  assert.equal(priority(snap,{},false)[3],'life-map.html');
  assert.equal(priority(snap,{promises:1},false)[3],'operations-cadence.html');
});
test('Friday totals preserve zeros, refuse text and stale saves and round trip with the Vault',()=>{
  const s=storage();const raw=P.saveWeek(s,null,day,{meetings:0});
  assert.equal(toolFor(P.key).id,'practice-week');
  assert.deepEqual(P.parse(raw)[day],{meetings:0});
  const [saved]=parseBackup(createBackup(s).text).entries;
  assert.equal(saved.key,P.key);assert.equal(saved.value,raw);
  assert.throws(()=>P.saveWeek(s,null,day,{meetings:2}),/another tab/);
  for(const row of [{client:'name'},{funded:-1},{funded:0.5},{meetings:'1'}])assert.throws(()=>P.saveWeek(s,raw,day,row));
  s.setItem=()=>{};assert.throws(()=>P.saveWeek(s,raw,day,{meetings:2}),/verified/);
});
test('successful Pages deployment cannot hide a failed release check or reuse an old success',()=>{
  const sha='a'.repeat(40),base={head_sha:sha,head_branch:'main',status:'completed',conclusion:'success'};
  const runs=[{...base,name:'pages build and deployment'},{...base,name:'Release consistency',head_sha:'b'.repeat(40)}];
  assert.deepEqual(P.releaseStatus(sha,runs),{checks:'Unknown',pages:'Passed',dashboards:'Unknown',life:'Unknown'});
  runs.push({...base,name:'Release consistency',conclusion:'failure'});
  runs.push({...base,name:'Dashboard regression checks',status:'in_progress'});
  assert.deepEqual(P.releaseStatus(sha,runs),{checks:'Failed',pages:'Passed',dashboards:'Pending',life:'Unknown'});
});

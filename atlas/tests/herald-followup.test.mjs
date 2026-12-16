import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-map.js';
import '../../shared/herald-followup.js';
import '../../shared/herald-campaigns.js';

const {suggestion,problem,matches,messages,packet,apply,detach,signature,linked,tested,totals}=globalThis.HeraldFollowup;
const {revision,approved,invalidate,nextTask}=globalThis.HeraldCampaignLogic;
const pilot=()=>({
  title:'CPP',script:'Episode',kw:'Income',vert:'Retirement',opt:{desc:{t:'Description'}},status:'approved',
  campaign:{schema:1,pilot:true,resource:'Retirement Income Map',hooks:['Opening'],picks:[0],
    cta:'Check your statement.',plans:['','',''],live:['','','']}
});
const offer=()=>suggestion(pilot().campaign);
const confirm=c=>{c.followTest={signature:signature(c.followUp),day:'2026-12-14'};};

test('the pilot suggests the printable worksheet without changing the script',()=>{
  const c=pilot().campaign,before=structuredClone(c);
  const draft=suggestion(c);
  assert.deepEqual(c,before);
  assert.equal(draft.keyword,'CPPMAP');
  assert.equal(draft.resource,'Retirement Income Map');
  assert.equal(draft.delivery,globalThis.HeraldMap.text);
  assert.equal(problem(draft),'');
});

test('keywords have distinct, bounded names and match only whole comments',()=>{
  const draft=offer();
  for(const keyword of ['MAP42','A'.repeat(24)])assert.equal(problem({...draft,keyword}),'');
  for(const keyword of ['','MAP4','A'.repeat(25),'123456','CPP MAP','CPP-MAP']){
    assert.match(problem({...draft,keyword}),/\S/,keyword);
  }
  const other=pilot();
  other.campaign.followUp={...draft,keyword:'cppmap'};
  assert.match(problem(draft,[other]),/\S/);
  assert.equal(problem({...draft,keyword:'MAP42'},[other]),'');
  assert.equal(matches(draft.keyword,'  cPpMaP\n'),true);
  for(const comment of ['','CPPMAP please','My CPPMAP','CPPMAP2','CPPMAP!']){
    assert.equal(matches(draft.keyword,comment),false,comment);
  }
});

test('reject contact details and unsafe delivery links',()=>{
  const draft=offer();
  for(const delivery of ['Email me at person@example.org','http://example.org/map','javascript:alert(1)']){
    assert.match(problem({...draft,delivery}),/\S/,delivery);
  }
  assert.equal(problem({...draft,delivery:'https://example.org/map'}),'');
});

test('the firm review pack and the version signature cover every reply, including retry and opt-in',()=>{
  const draft=offer(),copy=messages(draft),pack=packet(draft),signed=signature(draft);
  for(const key of ['cta','ask','email','retry','delivery','invite','next']){
    assert.match(copy[key],/\S/);
    assert.ok(pack.includes(copy[key]),key);
    assert.ok(signed.includes(JSON.stringify(copy[key])),key);
  }
});

test('rejected offers cannot overwrite a working offer or its test record',()=>{
  const c=pilot().campaign;
  apply(c,offer());
  confirm(c);
  const before=structuredClone(c);
  assert.equal(apply(c,{...offer(),keyword:'THANKS'}),false);
  assert.deepEqual(c,before);
});

test('replacing an offer resets its test and removing it restores the original script',()=>{
  const c=pilot().campaign,original=c.cta;
  apply(c,offer());
  assert.match(c.cta,/CPPMAP/);
  assert.equal(linked(c),true);
  assert.equal(tested(c),false);
  confirm(c);
  assert.equal(tested(c),true);
  apply(c,{...offer(),keyword:'CPPMAP2',resource:'Retirement worksheet'});
  assert.equal(c.resource,'Retirement worksheet');
  assert.match(c.cta,/CPPMAP2/);
  assert.ok(!c.followTest);
  assert.equal(tested(c),false);
  detach(c);
  assert.equal(c.cta,original);
  assert.equal(c.resource,'Retirement Income Map');
  assert.equal(linked(c),false);
});

test('manual edits break the tested connection and survive removal',()=>{
  for(const [key,value] of [['cta','Read your statement first.'],['resource','A different worksheet']]){
    const c=pilot().campaign;
    apply(c,offer());
    confirm(c);
    c[key]=value;
    assert.equal(linked(c),false);
    assert.equal(tested(c),false);
    detach(c);
    assert.equal(c[key],value);
  }
});

test('legacy approval snapshots stay valid until the offer is applied',()=>{
  const v=pilot(),c=v.campaign;
  // Captured with the previous campaign serializer, independent of revision() under test.
  const snapshot='["CPP","Episode","Income","Retirement",[["desc","Description"]],null,null,null,null,null,null,null,null,["Opening"],[0],null,null,null,null,"Check your statement.",null,null,null,null,"Retirement Income Map",null]';
  c.review={checked:true,ref:'ref',snapshot};
  assert.equal(approved(v),true);
  apply(c,offer());
  assert.equal(approved(v),false);
  invalidate(v);
  assert.equal(c.review.outdated,true);
  assert.equal(v.status,'draft');
});

test('delivery changes expire both checks while tracking edits leave publication history intact',()=>{
  const v=pilot(),c=v.campaign;
  apply(c,offer());
  c.review={checked:true,ref:'ref',snapshot:revision(v)};
  confirm(c);
  c.total0='8';
  c.followCounts={delivered:'4'};
  c.followDay='2026-12-16';
  v.status='published';
  v.publishedDay='2026-12-14';
  assert.equal(approved(v),true);
  assert.equal(tested(c),true);
  c.followUp={...c.followUp,delivery:'https://example.org/new-map'};
  assert.notEqual(signature(c.followUp),c.followTest.signature);
  assert.equal(tested(c),false);
  assert.equal(approved(v),false);
  invalidate(v);
  assert.equal(c.review.outdated,true);
  assert.equal(v.status,'published');
  assert.equal(v.publishedDay,'2026-12-14');
});

test('delivery rate uses requests and pending uses qualified replies',()=>{
  const c={total0:'8',total1:'3',followCounts:{delivered:'6',handled:'1'}};
  const result=totals(c);
  assert.equal(result.pending,2);
  assert.equal(result.deliveredRate,0.75);
  assert.deepEqual(result.issues,[]);
  assert.equal(totals({total0:'0',followCounts:{delivered:'0'}}).deliveredRate,null);
  assert.equal(totals({}).pending,null);
  for(const edit of [{handled:'4'},{delivered:'9'},{delivered:'1.5'}]){
    const invalid=totals({...c,followCounts:{...c.followCounts,...edit}});
    assert.ok(invalid.issues.length>0);
  }
});

test('email sign-ups and qualifying conversations can progress independently',()=>{
  const c={total0:'8',total1:'2',followCounts:{confirmed:'6',addresses:'5',delivered:'5',optins:'4'}};
  assert.deepEqual(totals(c).issues,[]);
  c.followCounts.optins='0';
  assert.deepEqual(totals(c).issues,[]);
  c.followCounts.addresses='4';
  assert.ok(totals(c).issues.length>0);
});

test('a due follow-up takes precedence over the completed publishing checklist',()=>{
  const v=pilot(),c=v.campaign;
  apply(c,offer());
  confirm(c);
  c.review={checked:true,ref:'ref',snapshot:revision(v)};
  v.status='published';
  v.publishedDay='2026-12-09';
  c.live=['2026-12-10','2026-12-13','2026-12-11'];
  c.followDay='2026-12-15';
  assert.equal(nextTask(v,'2026-12-14').tab,4);
  assert.equal(nextTask(v,'2026-12-15').tab,5);
  assert.equal(nextTask(v,'2026-12-16').tab,5);
  c.followDay='';
  assert.equal(nextTask(v,'2026-12-16').tab,4);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-campaigns.js';
import '../../shared/herald-drafts.js';
import '../../shared/herald-discovery.js';
import '../../shared/herald-performance.js';
const logic=globalThis.HeraldCampaignLogic;
const performance=globalThis.HeraldPerformance;
const {summarise,rowsFor,followUp,existing,reshareDay,topicFor,ratioLabel}=performance;
const now=Date.parse('2026-04-01T18:00:00Z'),hour=3600000;
function trial(views,hours=72,text='Recorded opening'){
  return {text,posted:new Date(now-hours*hour).toISOString(),views};
}
const baseline=Array(20).fill(100).join(' ');
function video(id='abc',trials={0:trial('300')},changes={}){
  return {id,title:'Test idea',script:'Example',vert:'Audience',status:'published',metrics:{leads:6},publishedDay:'2026-03-17',
    campaign:{schema:1,platform:'Trials',topic:'Retirement',baseline,hooks:Array(9).fill('Edited opening'),picks:[],
      review:{ref:'ref'},trials,plans:['2026-03-01','',''],live:['2026-03-22','',''],total2:'1',total3:'0',...changes}};
}
test('only complete, mature, correctly grouped results earn recommendations',()=>{
  const v=video('abc',{0:trial(300),1:trial('1000',71.999),2:trial(0),3:trial(''),4:trial('9.8'),
    5:{...trial(1000),recheck:true},6:{views:'3000'},7:trial(299),8:trial(1000),99:trial(9999)});
  const state=JSON.stringify(v);
  const r=summarise([v],logic,'',now);
  assert.deepEqual(r.scored.map(x=>x.ratio),[10,3,2.99,0]);
  assert.equal(r.pending.length,5);
  assert.equal(r.decisions.length,1);
  assert.equal(r.shapes[0].median,1.5);
  assert.equal(r.shapes[0].hits,1);
  assert.equal(r.shapes[2].hits,1);
  assert.equal(r.decisions[0].text,'Recorded opening');
  assert.equal(r.decisions[0].family,'Curiosity');
  assert.equal(state,JSON.stringify(v));
  assert.equal(summarise([v],logic,'',now-1).scored.length,0);
});
test('missing groups, zero, incomplete or invalid baselines cannot drive new drafts',()=>{
  for(const changes of [{platform:' '},{baseline:''},{baseline:'0 '.repeat(20)},{baseline:'1 '.repeat(19)},{baseline:'1 '.repeat(21)},{baseline:baseline+' bad'}]){
    const v=video('abc',undefined,changes),row=rowsFor(v,logic,now)[0];
    assert.equal(row.ratio,null);assert.equal(followUp(row),null);
    assert.equal(summarise([v],logic,'',now).decisions.length,0);
  }
  assert.equal(followUp(rowsFor(video('a',{0:trial(299)}),logic,now)[0]),null);
  assert.equal(ratioLabel(2.9999),'Under 3×');assert.equal(ratioLabel(9.9999),'Under 10×');
  assert.equal(ratioLabel(10),'10.00×');assert.equal(ratioLabel(3),'3.00×');
});
test('test group filters only affect hooks. Each campaign counts once for a topic',()=>{
  const a=video('a',{0:trial(300),1:trial(1000)},{total0:'5',total1:'2',total2:'1'}),
    b=video('b',undefined,{platform:' trials  ',topic:'retirement ',total1:'1',total2:'0',total3:''}),
    c=video('c',undefined,{platform:'Organic',total1:'bad',total2:'',total3:'1'}),
    d=video('d',undefined,{platform:'',topic:''});
  const out=summarise([a,b,c,d],logic,'Trials',now);
  assert.equal(out.scored.length,3);
  assert.equal(out.ungrouped.length,1);
  assert.equal(out.unassigned.length,1);
  assert.equal(out.topics.length,1);assert.equal(out.topics[0].n,3);
  assert.deepEqual(out.topics[0].sums,[5,3,1,1]);assert.deepEqual(out.topics[0].measured,[1,2,2,2]);
  assert.equal(summarise([a,b,c,d],logic,'organic',now).scored.length,1);
});
test('new edits use the actual first clip release. Never count trial or planned dates as follower releases',()=>{
  assert.equal(reshareDay('2026-01-31'),'2026-03-14');
  assert.equal(reshareDay('2026-11-01'),'2026-12-13');
  for(const day of ['',undefined,'2026-02-29','2026-12-15T00:00Z'])assert.equal(reshareDay(day),'');
  const v=video('new',{3:trial('1000')},{live:['','2026-03-01','']});
  assert.equal(followUp(rowsFor(v,logic,now)[0]).origin.lastShared,'');
});
test('follow-ups reference the spoken words, never inherit approvals or performance, and can reopen the same draft',()=>{
  for(const n of [300,1000]){
    const v=video('original',{3:trial(n)},{intro:'Shared.',total0:'2',evidence:'Check this.'});
    const saved=JSON.stringify(v);
    const row=rowsFor(v,logic,now)[0],draft=followUp(row);
    assert.equal(draft.origin.remake,n===1000);
    assert.equal(draft.origin.text,'Recorded opening');
    assert.equal(draft.intro,v.campaign.intro);
    for(const field of ['baseline','total0','trials','review','cut','live','plans','publishedDay','metrics'])assert.equal(draft[field],undefined);
    const next=video('next',{},draft);
    assert.equal(existing([next],row),next);
    assert.equal(existing([next],{...row,posted:'different'}),undefined);
    assert.equal(JSON.stringify(v),saved);
    assert.equal(globalThis.HeraldDiscovery.wins([v],logic.benchmark,now)[0].opening,'Recorded opening');
  }
});
test('topic labels come from the editorial record, never the audience or a guessed title match',()=>{
  const v=video();delete v.campaign.topic;
  assert.equal(topicFor(v),'');v.campaign.pilot=true;assert.equal(topicFor(v),'Retirement');
  v.campaign.topic=' Custom ';assert.equal(topicFor(v),'Custom');
  v.campaign.topic='';assert.equal(topicFor(v),'');
  delete v.campaign.topic;delete v.campaign.pilot;const p=globalThis.HeraldDrafts[0];
  v.campaign.libraryTitle=p.title;assert.equal(topicFor(v),p.topic);
});

test('reuse only untried lines of the same kind for 3×, and restore the original hook for a remake',()=>{
  const v=video('abc',{3:trial(300),8:trial(0,73,'Tried already')});
  v.campaign.hooks=['Pain','','','Changed','Tried already','New outcome','Why?','',''];
  const draft=()=>followUp(rowsFor(v,logic,now)[0]);
  assert.deepEqual(draft().picks,[5]);assert.deepEqual(draft().hooks.filter(Boolean),['New outcome']);
  v.campaign.trials[3].views='1000';
  assert.deepEqual(draft().picks,[3]);assert.deepEqual(draft().hooks.filter(Boolean),['Recorded opening']);
  assert.equal(draft().origin.remake,true);
});
test('topic follow-up uses campaign outcomes without assigning them to a particular clip',()=>{
  const a=video('a',{}, {total0:400,total2:'',total3:''}),b=video('b',{}, {total2:'2',learned:'Next question'});
  const t=summarise([a,b],logic,'',now).topics[0];
  assert.equal(performance.topicIdea(t).v.id,'b');
  const draft=performance.topicDraft(b);
  assert.equal(draft.topicSource.id,'b');
  assert.equal(draft.add,'Next question');
  for(const field of ['origin','hooks','total2','review','publishedDay','platform','trials','baseline'])assert.equal(draft[field],undefined);
  assert.equal(performance.topicDraft(video('none',{}, {total2:0})),null);
});
test('a blank new campaign for a second test group cannot hide the previous observations by default',()=>{
  const r=summarise([video('v'),video('new',{}, {platform:'Second group'})],logic,'',now);
  assert.equal(r.group,'Trials');assert.equal(r.scored.length,1);
});

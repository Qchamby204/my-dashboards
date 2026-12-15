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

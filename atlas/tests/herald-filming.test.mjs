import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-drafts.js';
import '../../shared/herald-campaigns.js';
import '../../shared/herald-week.js';
import '../../shared/herald-filming.js';

const logic=globalThis.HeraldCampaignLogic;
const film=globalThis.HeraldFilming;
const drafts=globalThis.HeraldDrafts;
const cpp=drafts.find(pack=>pack.label==='CPP start dates');
const today='2026-12-16';
function campaign(id='pilot',pack=cpp){
  const {title,episode,description,...fields}=structuredClone(pack);
  return {id,title,fmt:'long',status:'draft',script:episode,opt:{desc:{t:description}},
    campaign:{...fields,schema:1,picks:[0,3,6],plans:['','',''],live:['','',''],review:{},trials:{},cut:'Script v1'}};
}
function approve(v){
  v.status='approved';
  v.campaign.review={checked:true,ref:'Fixture',snapshot:logic.revision(v)};
}

const plan=(v,opts)=>film.plan(v,logic,opts);
const select=videos=>film.select(videos,logic,today);
const mark=(v,take,done=true)=>film.setTake(v,take,done,logic);
const keys=p=>p.takes.map(take=>take.key);
const pending=p=>p.takes.filter(take=>!take.done).map(take=>take.key);
const full=['hook0','hook3','hook6','body','cta','second','episode'];
function complete(v){
  for(const take of plan(v).takes)v=mark(v,take);
  return v;
}

test('each prepared campaign reads the selected hooks, one shared body, one ending, second clip and episode',()=>{
  assert.ok(drafts.length>=14);
  for(const pack of drafts){
    const v=campaign('v',pack),before=structuredClone(v),c=v.campaign;
    const p=plan(v);
    assert.deepEqual(keys(p),full,pack.label);
    assert.equal(p.done,0);
    assert.equal(p.total,7);
    assert.deepEqual(p.missing,[]);
    const original=new Map(logic.recording(v));
    assert.equal(p.takes.length,original.size);
    for(const t of p.takes){
      assert.equal(t.text,original.get(t.name),t.name);
      assert.equal(t.done,false);
      assert.equal(t.words,t.text.trim().split(/\s+/).length);
      assert.equal(t.seconds,Math.ceil(t.words*60/150));
    }
    assert.equal(p.seconds,p.takes.reduce((sum,t)=>sum+t.seconds,0));
    assert.equal(p.over,false);
    const byKey=Object.fromEntries(p.takes.map(t=>[t.key,t.text]));
    for(const i of c.picks){
      assert.equal([byKey['hook'+i],byKey.body,byKey.cta].join('\n\n'),logic.hookScript(c,i));
    }
    assert.equal(byKey.episode,v.script);
    assert.equal(byKey.second,c.clip2);
    assert.deepEqual(v,before);
  }
});

test('assembly keys stay tied to the chosen hook slots even when selected in a different order',()=>{
  const v=campaign(),c=v.campaign;
  c.picks=[8,2,4];
  const p=plan(v,{scope:'clips'});
  assert.deepEqual(keys(p),['hook2','hook4','hook8','body','cta','second']);
  assert.deepEqual(p.takes.slice(0,3).map(t=>t.name),['Pain 3','Outcome 2','Curiosity 3']);
  assert.deepEqual(p.takes.slice(0,3).map(t=>t.text),[c.hooks[2],c.hooks[4],c.hooks[8]]);
  assert.equal(p.takes.find(t=>t.key==='body').text,[c.intro,c.point1,c.point2,c.point3].join('\n\n'));
  assert.equal(p.takes.find(t=>t.key==='cta').text,c.cta);
  assert.equal(p.total,6);
  assert.deepEqual(keys(plan(v,{scope:'episode'})),['episode']);
});

test('one selected opening is enough for a clips session and missing material is scoped',()=>{
  const v=campaign(),c=v.campaign;
  c.picks=[3];
  v.script='   ';
  const clips=plan(v,{scope:'clips'});
  assert.deepEqual(keys(clips),['hook3','body','cta','second']);
  assert.deepEqual(clips.missing,[]);
  assert.ok(plan(v).missing.length);
  const episode=plan(v,{scope:'episode'});
  assert.ok(episode.missing.length);
  assert.equal(episode.total,0);
  assert.equal(episode.seconds,0);
  v.script='Episode draft';
  c.picks=[];
  assert.ok(plan(v,{scope:'clips'}).missing.length);
  assert.deepEqual(plan(v,{scope:'episode'}).missing,[]);
  assert.ok(!keys(plan(v)).some(k=>k.startsWith('hook')));
});

test('a blank bridge, point, ending or second clip is called out before filming',()=>{
  for(const key of ['intro','point1','point2','point3','cta','clip2']){
    const v=campaign();
    v.campaign[key]=' \n ';
    const p=plan(v,{scope:'clips'});
    assert.ok(p.missing.length,key);
    assert.ok(p.missing.every(s=>typeof s==='string'&&s.trim()));
    assert.ok(p.takes.every(t=>t.text.trim()&&t.words>0));
    assert.deepEqual(plan(v,{scope:'episode'}).missing,[]);
  }
});

test('the time estimate counts speech once, respects pace, and flags only reads over twenty minutes',()=>{
  const v=campaign(),episode=pace=>plan(v,{scope:'episode',pace});
  v.script='  One  two\nthree four\n\nfive   ';
  assert.equal(episode(120).seconds,3);
  assert.equal(episode(150).seconds,2);
  assert.equal(episode(180).takes[0].words,5);
  v.script='word '.repeat(3000);
  assert.equal(episode(150).seconds,1200);
  assert.equal(episode(150).over,false);
  v.script+='extra';
  assert.equal(episode(150).seconds,1201);
  assert.equal(episode(150).over,true);
  assert.equal(episode(180).over,false);
  assert.equal(episode(120).over,true);
});

test('the clock accumulates only running time, handles zero start and ignores backward jumps',()=>{
  const paused={elapsed:8100,started:null};
  assert.equal(film.tick(paused,80000),8100);
  assert.equal(film.tick({elapsed:0,started:0},9000),9000);
  const running={elapsed:8100,started:100000};
  assert.equal(film.tick(running,104200),12300);
  assert.equal(film.tick(running,99500),8100);
  assert.equal(film.tick(running,1300000),1208100);
  assert.deepEqual(running,{elapsed:8100,started:100000});
  assert.deepEqual(paused,{elapsed:8100,started:null});
});

test('a take checked in the existing reader counts here and already filmed speech costs no time',()=>{
  const v=campaign(),p=plan(v);
  const episode=p.takes.find(t=>t.key==='episode');
  v.campaign.takes={[episode.name]:logic.filmVersion(episode.text)};
  const next=plan(v),one=plan(v,{scope:'episode'});
  assert.equal(next.seconds,p.seconds-episode.seconds);
  assert.deepEqual(pending(next),full.slice(0,-1));
  assert.equal(next.done,1);
  assert.equal(one.done,1);
  assert.equal(one.total,1);
  assert.equal(one.seconds,0);
  assert.equal(plan(v,{scope:'clips'}).done,0);
  assert.equal(logic.filmProgress(v).done,1);
});

test('checking and undoing a take preserve the signed version, dates, previous footage and trial results',()=>{
  const v=campaign(),c=v.campaign;
  v.sched='2026-12-17';
  c.recordDay=today;
  c.plans=['2026-12-18','2026-12-20','2026-12-19'];
  c.trials[0]={posted:'2026-11-12T10:00',text:c.hooks[0],views:'45'};
  c.takes={'Pain 2':logic.filmVersion(c.hooks[1])};
  approve(v);
  const before=structuredClone(v),take=plan(v).takes[0];
  const saved=mark(v,take);
  assert.deepEqual(v,before);
  assert.notEqual(saved,v);
  assert.notEqual(saved.campaign,v.campaign);
  assert.notEqual(saved.campaign.takes,c.takes);
  assert.deepEqual(saved.campaign.takes,{...c.takes,[take.name]:logic.filmVersion(take.text)});
  assert.ok(logic.approved(saved));
  assert.equal(logic.revision(saved),logic.revision(v));
  assert.equal(plan(saved).done,1);
  assert.equal(logic.filmProgress(saved).done,1);
  const undo=mark(saved,plan(saved).takes[0],false);
  assert.deepEqual(undo,before);
  assert.equal(plan(saved).done,1);
  assert.ok(logic.approved(undo));
});

test('weekly recording completion is reflected across both readers and does not count as a publication',()=>{
  const v=campaign();
  v.campaign.recordDay=today;
  approve(v);
  const done=complete(v),p=plan(done);
  assert.equal(p.done,p.total);
  assert.equal(p.seconds,0);
  assert.deepEqual(pending(p),[]);
  assert.equal(logic.filmProgress(done).done,7);
  assert.ok(logic.approved(done));
  const week=globalThis.HeraldWeek.build([done],logic,{today});
  assert.deepEqual(week.totals,[0,0,0]);
  assert.equal(week.rows.find(r=>r.kind==='record').done,true);
  const next=mark(done,p.takes[3],false);
  assert.deepEqual(pending(plan(next)),['body']);
  assert.equal(globalThis.HeraldWeek.build([next],logic,{today}).rows.find(r=>r.kind==='record').done,false);
});

test('editing one spoken component reopens just that take and invalidates the old sign-off',()=>{
  const v=campaign();
  approve(v);
  const done=complete(v);
  for(const [expected,edit] of [
    ['hook3',x=>x.campaign.hooks[3]+=' Revised opening.'],
    ['body',x=>x.campaign.point2+=' Revised example.'],
    ['cta',x=>x.campaign.cta+=' New closing line.'],
    ['second',x=>x.campaign.clip2+=' Another question.'],
    ['episode',x=>x.script+=' Revised long script.'],
  ]){
    const copy=structuredClone(done);
    edit(copy);
    assert.deepEqual(pending(plan(copy)),[expected]);
    assert.equal(logic.filmProgress(copy).done,6);
    assert.equal(logic.approved(copy),false);
    assert.equal(plan(copy).seconds,plan(copy).takes.find(t=>t.key===expected).seconds);
  }
  assert.equal(logic.approved(done),true);
});

test('stale or mismatched take details cannot mark a replacement as recorded',()=>{
  const v=campaign(),take=plan(v).takes[0];
  const prior=structuredClone(v);
  assert.throws(()=>mark(v,undefined));
  assert.throws(()=>mark(v,{...take,key:'episode'}));
  assert.throws(()=>mark(v,{...take,name:'Missing take'}));
  assert.throws(()=>mark(v,{...take,text:'Different wording'}));
  assert.deepEqual(v,prior);
  v.campaign.hooks[0]+=' New line.';
  assert.throws(()=>mark(v,take));
  v.campaign.hooks[0]=prior.campaign.hooks[0];
  v.campaign.picks=[1,3,6];
  assert.throws(()=>mark(v,take));
  assert.equal(v.campaign.takes,undefined);
});

test('recording selection favours open dates over undated scripts and ignores standalone Vault records',()=>{
  const older=campaign('late'),now=campaign('today'),later=campaign('later'),soon=campaign('soon'),fallback=campaign('undated');
  older.campaign.recordDay='2026-12-14';
  now.campaign.recordDay=today;
  later.campaign.recordDay='2027-01-04';
  soon.campaign.recordDay='2026-12-21';
  const standalone={id:'vault',title:'A Vault script',fmt:'long',script:'Words',status:'draft'};
  const options=[standalone,fallback,later,soon,now,older],before=structuredClone(options);
  assert.equal(select([]),null);
  assert.equal(select([standalone]),null);
  assert.equal(select(options.slice(0,2)).id,fallback.id);
  assert.equal(select(options.slice(0,4)).id,soon.id);
  assert.equal(select(options.slice(0,5)).id,now.id);
  assert.equal(select([standalone,fallback,later,older]).id,older.id);
  assert.deepEqual(options,before);
});

test('an unfinished campaign with a script comes before finished, published or empty campaigns',()=>{
  const filmed=complete(campaign('done')),published=campaign('live'),blank=campaign('blank'),open=campaign('open');
  published.status='published';
  published.publishedDay=today;
  published.campaign.live=[today,today,today];
  blank.script='';
  blank.campaign.picks=[];
  for(const k of ['intro','point1','point2','point3','cta','clip2'])blank.campaign[k]='';
  for(const v of [filmed,published,blank])v.campaign.recordDay=today;
  open.campaign.recordDay='2026-12-21';
  assert.equal(select([filmed,published,blank,open]).id,open.id);
});

test('invalid calendar dates and previously produced or scheduled episodes cannot outrank an upcoming draft',()=>{
  const upcoming=campaign('upcoming');
  upcoming.campaign.recordDay='2026-12-21';
  for(const status of ['produced','scheduled']){
    const old=campaign(status);
    approve(old);
    old.status=status;
    old.campaign.recordDay='2026-12-14';
    if(status==='scheduled')old.sched='2026-12-19';
    assert.equal(select([upcoming,old]).id,upcoming.id,status);
  }
  for(const date of ['2026-02-31','2026-02-29','2026-09-31','2026-00-11']){
    const malformed=campaign('imported');
    malformed.campaign.recordDay=date;
    assert.equal(select([upcoming,malformed]).id,upcoming.id,date);
  }
  const leap=campaign('leap');
  leap.campaign.recordDay='2024-02-29';
  assert.equal(select([upcoming,leap]).id,leap.id);
});

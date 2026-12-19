import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readdirSync,readFileSync} from 'node:fs';
import {changeRhythm,current,rhythmDay,type RhythmAction,type Phase} from '../lib/rhythm.ts';
import {writeRhythm,revisionQuery} from '../lib/rhythm-sql.ts';
import {dayBounds,type CareEvent} from '../lib/care.ts';

const day='2026-12-04',midnight=Date.parse(dayBounds(day)[0]);
const at=(minutes:number)=>new Date(midnight+minutes*60000).toISOString();
const viewer={name:'Test',id:'family'};
function journal(){
  let rows:CareEvent[]=[];
  function apply(command:RhythmAction){
    const changes=changeRhythm(rows,command,viewer,midnight+86400000);
    rows=rows.filter(e=>!changes.some(c=>c.id===e.id)).concat(changes);
    return changes;
  }
  function start(kind:Phase,m:number){
    const {window,play}=current(rows);
    return apply({action:'start',kind,at:at(m),previous:window?.id??null,playing:play?.id??null});
  }
  return {start,apply,get rows(){return rows;},get live(){return current(rows);}};
}
test('separate play windows, wind-down, sleep and automatic reset',()=>{
  const j=journal();j.start('wake',1);j.start('tummy',2);
  assert.throws(()=>j.start('upright',3));
  j.apply({action:'stop',id:j.live.play!.id,at:at(4)});
  j.start('upright',24);
  j.apply({action:'check',id:j.live.window!.id,key:'lights',checked:true});
  assert.equal(j.live.window!.subtype,'lights');
  j.start('sleep',32);
  assert.equal(j.live.play,undefined);
  j.start('wake',70);
  assert.equal(j.live.window!.subtype,'');
  const report=rhythmDay(j.rows,day,midnight+71*60000);
  assert.deepEqual([report.awake,report.play,report.asleep,report.tummy,report.upright,report.average].map(n=>n!/60000),[32,10,38,2,8,31]);
});
test('overnight timers split at local midnight without losing the full average',()=>{
  const j=journal();j.start('wake',-20);j.start('play',-5);j.start('sleep',10);
  const today=rhythmDay(j.rows,day,midnight+15*60000);
  const before=rhythmDay(j.rows,'2026-12-03',midnight+15*60000);
  assert.deepEqual([before.awake,before.play,today.awake,today.play,today.asleep,today.average].map(n=>n!/60000),[20,5,10,10,5,30]);
});
test('edits move adjoining transitions, guard overlaps and resume after accidental sleep',()=>{
  const j=journal();j.start('wake',1);j.start('tummy',4);j.start('sleep',9);
  const row=j.live.window!;
  const edit={action:'edit',id:row.id,version:row.version,end:null} as const;
  assert.throws(()=>j.apply({...edit,at:at(5)}));
  j.apply({...edit,at:at(10)});
  assert.equal(j.rows.find(e=>e.kind==='wake')!.endedAt,at(10));
  assert.throws(()=>j.apply({...edit,at:at(11)}));
  j.apply({action:'remove',id:row.id,version:2});
  assert.equal(j.live.window!.kind,'wake');
  assert.equal(j.live.play,undefined);
});
test('reject play during sleep, duplicate taps, invalid end times and future records',()=>{
  const j=journal();j.start('sleep',2);
  assert.throws(()=>j.start('tummy',3));
  assert.throws(()=>j.start('sleep',3));
  assert.throws(()=>j.apply({action:'start',previous:null,playing:null,kind:'wake',at:at(7)}));
  assert.throws(()=>j.start('wake',1442));
  assert.throws(()=>j.apply({action:'add',kind:'play',at:at(1),end:at(0)}));
  assert.throws(()=>j.apply({action:'add',kind:'wake',at:at(1),end:at(3)}));
});
test('earlier entries, overlapping legacy play and untimed observations',()=>{
 const j=journal();j.apply({action:'add',kind:'wake',at:at(3),end:at(23)});
 const [p]=j.apply({action:'add',kind:'tummy',at:at(5),end:at(10)});
 const rows=[...j.rows,{...p,id:'b',startedAt:at(7),endedAt:at(13)},{...p,id:'c',endedAt:p.startedAt,tummyObservation:'session' as const}];
 const r=rhythmDay(rows,day,midnight+86400000);
 assert.equal(r.play,8*60000);assert.equal(r.plays.length,2);
});
test('D1-compatible upsert uses existing schema, preserves details and rejects stale writes atomically',()=>{
 const db=new DatabaseSync(':memory:');
 for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+file,'utf8'));
 const revision=()=>db.prepare(revisionQuery).get()!.revision;
 const write=db.prepare(writeRhythm);
 const j=journal();
 const save=(rows:CareEvent[])=>{
   const rev=revision();
   assert.equal(write.run(JSON.stringify(rows),rev).changes,rows.length);
   assert.equal(write.run(JSON.stringify(rows),rev).changes,0);
 };
 save(j.start('wake',1));save(j.start('tummy',2));
 db.exec("UPDATE care_events SET amount=4 WHERE kind='tummy'");
 save(j.start('sleep',10));save(j.start('wake',15));
 assert.equal(db.prepare("SELECT amount FROM care_events WHERE kind='tummy'").get()!.amount,4);
 assert.equal(db.prepare("SELECT kind FROM care_events WHERE deleted=0 AND ended_at IS NULL").get()!.kind,'wake');
 save(j.apply({action:'remove',id:j.live.window!.id,version:j.live.window!.version}));
 assert.equal(db.prepare("SELECT kind FROM care_events WHERE deleted=0 AND ended_at IS NULL").get()!.kind,'sleep');
 db.close();
});
test('an earlier session in a previous day can be corrected without changing the live window',()=>{
 const j=journal();j.start('wake',0);const live=j.live.window!;
 const [old]=j.apply({action:'add',kind:'wake',at:at(-120),end:at(-80)});
 const [play]=j.apply({action:'add',kind:'upright',at:at(-100),end:at(-90)});
 j.apply({action:'edit',id:play.id,version:1,at:at(-99),end:at(-90)});
 assert.equal(j.live.window!.id,live.id);
 assert.equal(rhythmDay(j.rows,'2026-12-03',midnight).upright,9*60000);
 assert.throws(()=>j.apply({action:'edit',id:old.id,version:1,at:at(-92),end:at(-80)}));
});
test('checklist is specific to its wake and stale requests cannot check the next one',()=>{
 const j=journal();j.start('wake',1);
 const cmd={action:'check',id:j.live.window!.id,checked:true,key:'sack'} as const;
 j.apply(cmd);j.apply(cmd);
 assert.equal(j.live.window!.subtype,'sack');
 j.apply({...cmd,checked:false});assert.equal(j.live.window!.subtype,'');
 j.start('sleep',7);j.start('wake',23);
 assert.throws(()=>j.apply(cmd));assert.equal(j.live.window!.subtype,'');
});

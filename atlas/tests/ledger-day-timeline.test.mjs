import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

const sandbox={window:{},TextEncoder,Date,Intl};
runInNewContext(readFileSync(new URL('../../shared/ledger-day-timeline.js',import.meta.url),'utf8'),sandbox);
const {packet,validate}=sandbox.window.LedgerDayTimeline;
const habit=(key,minute)=>({key,name:key,emoji:'📖',minute});
const plan={items:[habit('Read',1175),habit('Morning walk',390)],reminder:null};

test('Outlook packet includes the selected date, chronological schedule, and one alarm at the first habit',()=>{
  const result=packet('2026-12-03',plan,'device');
  assert.equal(result.filename,'Life-Ledger-2026-12-03.ics');
  assert.match(result.subject,/December 3, 2026/);
  assert.match(result.body,/6:30 AM – 6:59 AM · 30 min  📖 Morning walk\n7:35 PM – 8:04 PM · 30 min  📖 Read/);
  assert.match(result.ics,/DTSTART:20261203T113000Z\r\n/);
  assert.match(result.ics,/UID:device-2026-12-03@life-ledger/);
  assert.equal(result.ics.split('BEGIN:VALARM').length,2);
  assert.match(result.ics,/TRIGGER:PT0M/);
  assert.match(result.ics.replace(/\r\n /g,''),/6:30 AM – 6:59 AM · 30 min  📖 Morning walk\\n7:35 PM – 8:04 PM · 30 min  📖 Read/);
});
test('Winnipeg reminder overrides follow daylight time and handle clock changes',()=>{
  const override=reminder=>({...plan,reminder});
  assert.match(packet('2026-07-03',override(0),'d').ics,/DTSTART:20260703T050000Z/);
  assert.match(packet('2026-11-01',override(90),'d').ics,/DTSTART:20261101T063000Z/);
  assert.match(packet('2025-12-03',override(390),'d').ics,/DTSTART:20251203T123000Z/);
  assert.throws(()=>packet('2026-03-08',override(150),'d'),/clock change/);
});
test('calendar text escapes habit names, folds UTF-8 safely, and rejects bad plans',()=>{
  const name='Read, stretch; repeat\n'+('📖'.repeat(40));
  const p=packet('2026-12-03',{items:[habit(name,1439)],reminder:null},'d');
  assert.ok(p.ics.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
  assert.ok(p.ics.replace(/\r\n /g,'').includes('Read\\, stretch\\; repeat\\n'+'📖'.repeat(40)));
  assert.throws(()=>validate({'2026-02-30':plan}));
  assert.throws(()=>validate({'2026-12-03':{items:[habit('a',-1)]}}));
  assert.throws(()=>validate({'2026-12-03':{items:[habit('a',0),habit('a',50)]}}));
  assert.throws(()=>packet('2026-12-03',{items:[]},'d'),/Place a habit/);
});

test('custom and legacy durations are included in mail and reminder without rewriting the plan',()=>{
  const late=habit('Read',1439),acrossNoon={...habit('Walk',705),duration:50};
  const p={items:[late,acrossNoon],reminder:null};
  const result=packet('2026-12-03',p,'device');
  for(const line of ['11:45 AM – 12:34 PM · 50 min','11:59 PM – 11:59 PM · 1 min']){
    assert.ok(result.body.includes(line));
    assert.ok(result.ics.replace(/\r\n /g,'').includes(line));
  }
  assert.equal(late.duration,undefined);
  for(const duration of [0,-1,1.5,2,null,'1']){
    assert.throws(()=>validate({'2026-12-03':{items:[{...late,duration}]}}),/duration/);
  }
});

test('templates merge schedules by habit without changing check-ins, reminders or saved presets',()=>{
  const {validateTemplates,applyTemplate}=sandbox.window.LedgerDayTimeline;
  const preset={id:'work',name:'Workday',plan:{items:[{...habit('Read',480),duration:10}],reminder:null}};
  const target={items:[habit('Walk',400),habit('Read',660)],reminder:450};
  validateTemplates({work:preset});
  assert.throws(()=>validateTemplates({work:preset,other:{...preset,id:'other',name:' workDAY '}}),/already exists/);
  const result=applyTemplate(preset,target);
  assert.deepEqual(Array.from(result.items,i=>[i.key,i.minute]),[['Walk',400],['Read',480]]);
  assert.equal(result.reminder,450);
  result.items[1].duration=90;
  assert.equal(preset.plan.items[0].duration,10);assert.equal(target.items[1].minute,660);
});

test('direct timeline download keeps separate, stable habit events and a single day reminder',()=>{
  const first={...habit('Read, write',720),duration:30},second={...habit('Walk',750),duration:20},last=habit('Quiet',1439);
  const getEvents=items=>{
    const result=packet('2026-12-31',{items,reminder:390},'device',new Date('2026-12-30T00:00:00Z'),'timeline');
    assert.equal(result.filename,'Life-Ledger-2026-12-31-timeline.ics');
    const unfolded=result.ics.replace(/\r\n /g,'');
    assert.equal((unfolded.match(/BEGIN:VALARM/g)||[]).length,1);
    return unfolded.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g);
  };
  const [reminder,noon,walk,midnight]=getEvents([last,second,first]);
  assert.match(reminder,/DTSTART:20261231T113000Z/);
  assert.match(reminder,/12:00 PM – 12:29 PM/);
  assert.match(noon,/SUMMARY:📖 Read\\, write/);
  assert.match(noon,/DTSTART:20261231T170000Z\r\nDTEND:20261231T173000Z/);
  assert.match(walk,/DTSTART:20261231T173000Z\r\nDTEND:20261231T175000Z/);
  assert.match(midnight,/DTSTART:20270101T045900Z\r\nDTEND:20270101T050000Z/);
  const ids=[reminder,noon,walk,midnight].map(e=>e.match(/^UID:.+$/m)[0]);
  assert.equal(new Set(ids).size,4);
  assert.ok(getEvents([{...first,minute:715}])[1].includes(ids[1]));
});

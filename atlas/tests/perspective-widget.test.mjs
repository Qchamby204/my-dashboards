import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=f=>{const m={exports:{}};new Function('module',readFileSync(new URL(f,import.meta.url),'utf8'))(m);return m.exports;};
const {life}=load('../../shared/perspective-widget.js');
const {board}=load('../../shared/glance-widget.js');
const now=new Date(2026,11,28,9);
const S={birth:'1994-02-24',healthyAge:90,retireAge:50,
 milestones:[{label:'First child arrives',date:'2026-12-01',emoji:'👶'},{label:'Started my practice',date:'2023-05-01'},{label:'First family trip',date:'2027-05-31',emoji:'✈️'}],
 companions:[{label:'Johanna',start:'2017-01-15',end:'',emoji:'❤️'},{label:'Hudson',start:'2018-11-27',end:'2033-11-27',emoji:'🐕'},{label:'Old',start:'2000-01-01',end:'2020-01-01'}],
 fin:{currentAUM:12345678,pace:250000,growthPct:6}};

test('sends the dates the widget counts from',()=>{
 const l=life(S,{book:{target:100000000,status:'projected',date:'2039-06-28'},grid:{rate:45,threshold:65000000,status:'projected',date:'2031-02-28'}},now);
 assert.equal(l.retire,'2044-02-24');assert.equal(l.end,'2084-02-24');assert.equal(l.practice,'2023-05-01');
 assert.deepEqual(l.child,{name:'',emoji:'👶',date:'2026-12-01'});
 assert.deepEqual(l.people.map(p=>p.label),['Johanna','Hudson']); // a span that is over stays out
 assert.deepEqual(l.goals,[{kind:'book',label:'$100M book',status:'projected',date:'2039-06-28',at:'$100M',pct:12,hh:[{size:'$1M',n:88,per:0.6},{size:'$500K',n:176,per:1.2}]},{kind:'grid',label:'45% grid',status:'projected',date:'2031-02-28',at:'$65M',pct:19,hh:[{size:'$1M',n:53,per:1.1},{size:'$500K',n:106,per:2.1}]}]);
 assert.deepEqual(l.next,[{label:'First family trip',emoji:'✈️',date:'2027-05-31'}]);
});
test('never sends the book, pace or growth',()=>{
 const text=JSON.stringify(life(S,{book:{target:100000000,status:'unconfigured',date:null}},now));
 assert.doesNotMatch(text,/12345678|250000|growth|pace/);
 assert.ok(text.length<4000);
});
test('household sizes come from The Climb, and a book past the target counts none',()=>{
 const g=life({...S,fin:{...S.fin,hhLarge:2000000,hhSmall:250000}},{grid:{rate:45,threshold:65000000,status:'projected',date:'2031-02-28'}},now).goals[0];
 assert.deepEqual(g.hh.map(h=>[h.size,h.n]),[['$2M',27],['$250K',211]]);
 assert.equal(life({...S,fin:{currentAUM:70000000}},{grid:{rate:45,threshold:65000000,status:'reached',date:null}},now).goals[0].hh,null);
});
test('a named child keeps the name, and bad records send nothing',()=>{
 assert.equal(life({...S,milestones:[{label:'Auggie born',date:'2026-12-01'}]},null,now).child.name,'Auggie');
 assert.equal(life(null,null,now),null);assert.equal(life({birth:'2030-01-01'},null,now),null);assert.equal(life({birth:'nope'},null,now),null);
});
test('Life Ledger sends how many of the last 7 and 28 days each pillar got',()=>{
 const days=[{date:'2026-12-28',units:{Read:5}},{date:'2026-12-27',units:{'Chambers Wealth':1}},{date:'2026-12-10',units:{'Chambers Wealth':1}},{date:'2026-11-01',units:{'Chambers Wealth':1}}];
 const pillars=[{key:'WEALTH',title:'Wealth',color:'#f0b73e',habits:['Chambers Wealth']},{key:'GROWTH',title:'Growth',color:'#9d7bff',habits:['Read']}];
 const b=board(days,['Read','Chambers Wealth'],h=>h,null,now,pillars);
 assert.deepEqual(b.pillars,[{key:'WEALTH',title:'Wealth',color:'#f0b73e',d7:1,d28:2},{key:'GROWTH',title:'Growth',color:'#9d7bff',d7:1,d28:1}]);
 assert.equal(board(days,['Read'],h=>h,null,now).pillars,undefined); // older pages send the board as before
});

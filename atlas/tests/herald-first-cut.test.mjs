import test from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-first-cut.js';
const {plan,applyAll}=globalThis.HeraldFirstCut;
const row=(key,duration,trim=0)=>({key,start:0,end:duration,valid:true,cuts:[],take:{proposal:()=>({seconds:trim})}});
const hooks=[{key:'hook0'},{key:'hook3'},{key:'hook6'}];
test('a shared trim is counted once in the edit list, and reflected in every variant',()=>{
  const rows=[row('hook0',4,.5),row('hook3',6),row('hook6',5),row('body',40,2),row('cta',5,1)];
  rows[3].cuts=[{start:20,end:23}];
  const p=plan(rows,hooks);
  assert.equal(p.seconds,3.5);
  assert.deepEqual(p.ready.map(h=>h.duration),[46,48,47]);
  assert.deepEqual(p.ready.map(h=>h.reduction),[3.5,3,3]);
  assert.deepEqual(p.missing,[]);
});
test('combined ending is excluded and timed captions reflect the chosen hook and body',()=>{
  const rows=[row('hook0',4),row('hook3',6),row('body',46),row('cta',5,1)];
  rows[1].words=[{}];rows[2].words=[{}];
  const p=plan(rows,hooks,true);
  assert.equal(p.seconds,0);
  assert.equal(p.total,4);
  assert.deepEqual(p.missing,['hook6']);
  assert.deepEqual(p.ready.map(h=>h.timed),[false,true]);
  rows[2].valid=false;
  assert.equal(plan(rows,hooks).ready.length,0);
});
test('undo restores just the takes that changed and only runs once',()=>{
  let counter=0;
  const item={take:{proposal:()=>({seconds:2}),applyQuiet(){counter++;return ()=>counter--;}}};
  const undo=applyAll([item,row('cta',5),item]);
  assert.equal(counter,2);undo();undo();assert.equal(counter,0);
  assert.equal(applyAll([row('cta',5)]),null);
});
test('batch clean-up rolls back earlier takes when a later edit becomes invalid',()=>{
  let restored=false;
  const first={take:{proposal:()=>({seconds:2}),applyQuiet:()=>()=>{restored=true;}}};
  assert.throws(()=>applyAll([first,{take:{...first.take,applyQuiet:()=>null}}]),/changed/);
  assert.equal(restored,true);
});

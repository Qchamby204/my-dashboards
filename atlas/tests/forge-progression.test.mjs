import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});vm.runInContext(readFileSync(new URL('../../shared/forge-progression.js',import.meta.url),'utf8'),ctx);
const M=ctx.ForgeProgression;
const item={track:'load',sets:3,reps:'8–10',rpe:'RPE 8'},name='Dumbbell bench press',id='push-bench';
const session=(date,feedback='smooth',reps=10,load=50)=>({date,items:{[id]:{name,feedback,sets:Array.from({length:3},()=>({w:String(load),r:String(reps)})),prescription:{name,sets:3,reps:'8–10'}}}});
const suggest=(sessions,extra={})=>M.suggest({item,id,name,today:'2026-10-12',sessions,...extra});
test('no invented starting load or inferred effort from old logs',()=>{assert.equal(suggest([]).load,null);const old=session('2026-10-10');delete old.items[id].feedback;assert.equal(suggest([old]).kind,'hold');});
test('two complete distinct sessions at same load and smooth effort allow small increase',()=>{const p=suggest([session('2026-10-10'),session('2026-10-05')]);assert.equal(p.kind,'increase');assert.equal(p.load,52.5);assert.equal(suggest([session('2026-10-10')]).kind,'hold');});
test('partial and mixed loads never trigger an increase',()=>{for(const mode of ['partial','mixed','invalid']){const s=session('2026-10-10');if(mode==='partial')s.items[id].sets.pop();if(mode==='mixed')s.items[id].sets[1].w='45';if(mode==='invalid')s.items[id].sets[1].r='10oops';assert.equal(suggest([session('2026-10-05'),s]).load,null);}});
test('hard effort and missed reps hold after one session',()=>{assert.equal(suggest([session('2026-10-10','hard')]).kind,'hold');assert.equal(suggest([session('2026-10-10','missed',7)]).load,50);});
test('two repeated misses suggest equipment-aligned 5–10% reduction',()=>{const p=suggest([session('2026-10-05','missed',7),session('2026-10-10','missed',6)]);assert.equal(p.kind,'reduce');assert.equal(p.load,47.5);assert.equal(suggest([session('2026-10-05','missed',7),session('2026-10-10','missed',6)],{step:10}).load,null);});
test('no increase from duplicate same-day entries or different loads',()=>{assert.equal(suggest([session('2026-10-10'),session('2026-10-10')]).kind,'hold');assert.equal(suggest([session('2026-10-05','smooth',10,45),session('2026-10-10')]).kind,'hold');});
test('pain blocks a weight target; stale logs require review',()=>{assert.equal(suggest([session('2026-10-10','pain')]).kind,'pause');assert.equal(suggest([session('2026-09-01')]).load,null);});
test('power, bodyweight and assistance need manual progression',()=>{for(const name of ['Box jump','Kettlebell swing','Assisted pull-up','Ab-wheel rollout'])assert.equal(suggest([],{name}).kind,'manual');});
test('exercise variants and changed prescriptions remain isolated',()=>{assert.equal(suggest([session('2026-10-10')],{id:'push-bench~1'}).kind,'baseline');const s=session('2026-10-10');s.items[id].prescription.reps='5';assert.equal(suggest([s]).load,null);});
test('large steps and unrecorded sessions cannot authorize increases',()=>{assert.equal(suggest([session('2026-10-05'),session('2026-10-10')],{step:10}).kind,'hold');const missing=session('2026-10-10');delete missing.items[id].feedback;assert.equal(suggest([session('2026-10-05'),missing]).kind,'hold');});
test('strict dates, future entries, malformed reps, and ordered history',()=>{assert.equal(suggest([session('2026-10-13'),session('2026-02-30')]).kind,'baseline');assert.equal(suggest([],{item:{...item,reps:'30 sec'}}).kind,'manual');assert.equal(suggest([session('2026-10-10'),session('2026-10-05')]).load,52.5);});
test('suggestions are read-only',()=>{const ss=[session('2026-10-05'),session('2026-10-10')],before=JSON.stringify(ss);suggest(ss);assert.equal(JSON.stringify(ss),before);});
test('home progression: one clean session at the top of the range earns the next pair on the rack',()=>{
 const home={item:{...item,home:true}};
 for(const [previous,next] of [[50,55],[55,60],[60,80],[80,80]]){
   const p=suggest([session('2026-10-10','smooth',10,previous)],home);
   assert.equal(p.load,next);
 }
 assert.equal(suggest([session('2026-10-10','smooth',10,60)],home).reps,8);
 assert.equal(suggest([session('2026-10-10','hard',10,50)],home).load,50);
 assert.equal(suggest([session('2026-10-10','smooth',9,50)],home).load,50);
 const pairItem={item:{...item,home:true,pair:true}};
 assert.equal(suggest([session('2026-10-10','smooth',10,120)],pairItem).load,160);
 assert.equal(M.nextDumbbell(60,1),80);assert.equal(M.nextDumbbell(80,-1),60);
});

// Every sound renders to clean samples and every melody fits its harmony.
import assert from 'node:assert/strict'
import {render,instruments,drums,effects,beds,RATE,room} from '../synth.js'
import {Reading,pieceNames,measure,stings,voiceFor} from '../score.js'
const ids=[...Object.keys(instruments).map(n=>'note:'+n+':60'),...Object.keys(drums).map(n=>'drum:'+n),...Object.keys(effects).map(n=>'fx:'+n+':0'),...Object.keys(beds).map(n=>'bed:'+n)]
for(const id of ids){
 const a=render(id);let peak=0,sum=0
 for(const v of a){assert(Number.isFinite(v),id);peak=Math.max(peak,Math.abs(v));sum+=v*v}
 assert(peak>.3&&peak<=.81,id+' peak '+peak)
 assert(Math.sqrt(sum/a.length)>.02,id+' is nearly silent')
 if(id.startsWith('bed:')){
  // The seam of a loop must be no rougher than the sound itself.
  let step=0;for(let i=1;i<a.length;i++)step=Math.max(step,Math.abs(a[i]-a[i-1]))
  assert(Math.abs(a[0]-a[a.length-1])<=step+.01,id+' clicks when it repeats')
 }else assert(Math.abs(a[0])<.01&&Math.abs(a[a.length-1])<.01,id+' clicks at an edge')
}
assert.deepEqual(render('fx:swing:1'),render('fx:swing:1'));assert.notDeepEqual(render('fx:swing:1'),render('fx:swing:2'))
assert.equal(room(48000).length,2)
console.log(ids.length,'sounds rendered without clicks, silence or overload')
for(const name of pieceNames){
 for(const [tune,harmony] of measure(name).sections)assert.equal(tune,harmony,name+' melody and harmony differ in length')
 const r=new Reading(name,{random:()=>.5});let strong=0,away=0
 for(let b=0;b<r.bars;b++){
  const tones=r.plan[b].chord.map(n=>(n+r.piece.key)%12)
  for(const e of r.bar(b,1)){
   assert(e.at>=0&&e.at<r.piece.bar&&e.beats>0&&e.level>0)
   if(instruments[e.inst]){const v=voiceFor(e.inst,e.note,instruments[e.inst].step);assert(e.note>27&&e.note<101,name+' '+e.inst+' '+e.note);assert(v.rate>.8&&v.rate<1.25)}
   else assert(drums[e.inst],e.inst)
   if(e.role==='lead'&&e.at===0){strong++;if(!tones.includes(e.note%12))away++}
  }
 }
 assert(away<=strong*.1,name+' strays from its harmony')
}
for(const notes of Object.values(stings))for(const [inst] of notes)assert(instruments[inst]||drums[inst])
console.log(pieceNames.length,'pieces and',Object.keys(stings).length,'fanfares passed')

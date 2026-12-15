import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-edits.js';
import '../../shared/herald-take.js';
import '../../shared/herald-assembly.js';
const {active,groups,corrected}=globalThis.HeraldTake;
const {project,parse,words}=globalThis.HeraldEdits;
const {subtitles,duration,captionsFor}=globalThis.HeraldAssembly;
test('only selected cuts within trim apply, even when they overlap',()=>{
  const source=[[1,3],[2,4],[8,10],[12,14],[0,2]].map(([start,end],i)=>({start,end,selected:i!==2}));
  const cuts=active(source,1,13);
  assert.deepEqual(cuts,[{start:1,end:4}]);
  assert.equal(duration([{start:1,end:13,cuts}]),9);
  assert.equal(duration([{start:1,end:13,cuts:[]},{start:3,end:5}]),14);
});
test('changing caption words retains times and a cut never reintroduces removed words',()=>{
  const raw=words(parse('WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nDiscard this.\n\n00:00:01.500 --> 00:00:02.500\nPlan first.\n'));
  const lines=groups(raw);
  const changed=corrected(raw,lines,['Discard this.','Save first.']);
  assert.equal(changed[2].start,1.5);
  const body={start:0,end:3,cuts:[{start:0,end:1.25}],text:'Full old script'};
  body.captions=project(changed,body);
  const script=subtitles([{start:0,end:1,text:'An opening.'},body,{start:0,end:.5,text:'Next.'}]);
  assert.match(script,/00:00:01,250 --> 00:00:02,250\nSave first\./);
  assert.match(script,/00:00:02,750 --> 00:00:03,250\nNext\./);
  assert.doesNotMatch(script,/Discard|old|Plan/);
  assert.deepEqual(captionsFor({...body,captions:[]}),[]);
  assert.deepEqual(corrected(raw,lines,['','New text here.']).map(x=>x.text),['New','text','here.']);
});

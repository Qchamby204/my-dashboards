import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-import.js';

const {suggest,review}=globalThis.HeraldImport;
const targets=['Pain 1','Outcome 1','Curiosity 1','Body','Ending'].map((label,i)=>({
  key:['hook0','hook3','hook6','body','cta'][i],label,filled:false
}));
const files=(...names)=>names.map(name=>({name}));
const expected=targets.map(t=>t.key);

test('camera files follow the selection order and extra takes are skipped',()=>{
  const batch=files('IMG_18.MOV','IMG_5.mp4','IMG_3.webm','IMG_10.mp4','01.webm','99.mov','100.mov');
  const assignments=suggest(batch,targets);
  assert.deepEqual(assignments,[...expected,'','']);
  assert.equal(review(assignments,targets).count,5);
  assert.equal(review(assignments,targets).ready,true);
  assert.equal(batch[0].name,'IMG_18.MOV');
});
test('named files reserve slots before anonymous files, leaving separate videos alone',()=>{
  assert.deepEqual(suggest(files('IMG_010.mov','Clip 2.mov','02 Outcome 1.MOV','Call-to-action.mp4',
    'YouTube episode.mp4','Shared body.mov','01 pain-1.webm','hook8.MOV'),targets),
    ['hook6','','hook3','cta','','body','hook0','']);
});
test('a combined ending and filled targets never receive a match',()=>{
  const partial=targets.slice(0,-1).map(t=>({...t,filled:t.key==='hook3'}));
  assert.deepEqual(suggest(files('ending.mp4','Outcome 1.mov','1.mov','2.mov','body.webm'),partial),['','','hook0','hook6','body']);
  for(const keys of [['cta'],['hook3'],['unknown'],['hook0','body','hook3']]){
    assert.equal(review(keys,partial).stale,true);
    assert.equal(review(keys,partial).ready,false);
  }
  assert.equal(review(['',''],partial).ready,false);
});
test('duplicate assignments require explicit correction',()=>{
  const keys=suggest(files('Body.mov','Shared body.webm','IMG_42.mov'),targets);
  assert.deepEqual(keys,['body','body','hook0']);
  assert.deepEqual([...review(keys,targets).duplicates],['body']);
  assert.equal(review(keys,targets).ready,false);
  assert.equal(review(['body','','hook0'],targets).ready,true);
});

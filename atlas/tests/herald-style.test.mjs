import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-overlay.js';
import '../../shared/herald-style.js';
const {save,read,sourceTime,duration,label,safe}=globalThis.HeraldStyle;
const {presets}=globalThis.HeraldOverlay;
test('the preview follows edited time across trims and interior cuts',()=>{
  const part={start:2,end:12,cuts:[{start:3,end:4},{start:7,end:8.5}]};
  assert.equal(duration(part),7.5);
  assert.equal(sourceTime(part,0),2);
  assert.equal(sourceTime(part,1),4);
  assert.equal(sourceTime(part,4),8.5);
  assert.ok(sourceTime(part,7.5)<12);
});
test('presets keep legible text and custom colour changes are labelled',()=>{
  for(const [id,p] of Object.entries(presets)){
    assert.ok(safe(p));
    assert.equal(label({...p,name:'Example',size:91}).toLowerCase(),id);
  }
  assert.equal(label({...presets.paper,accent:'#000000'}),'Custom');
});
test('save is explicit, verified, colour checked and limited to style fields',()=>{
  let data;
  globalThis.localStorage={getItem:()=>data,setItem:(key,json)=>{data=json;}};
  assert.equal(read(),null);
  assert.ok(!data);
  assert.ok(save({...presets.studio,name:' Presenter ',file:'PRIVATE',captions:'PRIVATE'}));
  assert.ok(!data.includes('PRIVATE'));
  assert.equal(read().name,'Presenter');
  assert.ok(!save({...presets.studio,ink:presets.studio.panel}));
  assert.equal(read().name,'Presenter');
  data='broken';assert.equal(read(),null);
  globalThis.localStorage.setItem=()=>{};
  assert.ok(!save(presets.paper));
  globalThis.localStorage.getItem=()=>{throw Error('Denied');};
  assert.equal(read(),null);assert.ok(!save(presets.studio));
  delete globalThis.localStorage;
});
test('the editor brief describes the applied style and excludes media and unstyled exports',()=>{
  const {brief}=globalThis.HeraldStyle;
  assert.equal(brief(), '');
  const v={...presets.paper,protect:true,name:'Test Presenter',role:'A series',url:'PRIVATE',photo:'PRIVATE'};
  const copy=brief(v);
  for(const text of ['Paper','Georgia','59 px',v.panel,v.ink,v.accent,'Test Presenter','A series','38% wide','37% from the top'])assert.ok(copy.includes(text),text);
  assert.ok(!copy.includes('PRIVATE'));
  assert.ok(!brief(presets.studio).includes('outside a box'));
  globalThis.localStorage={getItem:()=>JSON.stringify({version:1,style:v})};
  assert.equal(brief(),copy);
  assert.equal(brief(null),'');
  delete globalThis.localStorage;
});

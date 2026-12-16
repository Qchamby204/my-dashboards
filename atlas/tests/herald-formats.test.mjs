import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-formats.js';
const {summarize}=globalThis.HeraldFormats;
const video=(id,fmt,metrics)=>({id,title:'Video '+id,status:'published',fmt,metrics});

test('unmeasured or unpublished videos never create a zero performance result',()=>{
  const empty={published:0,retention:null,retentionN:0,ctr:null,ctrN:0,leads:null,leadsN:0,top:null};
  assert.deepEqual(summarize([video('A','long'),video('B','post',{ret:45}),
    {...video('C','short',{ret:44}),status:'scheduled'},null]),[
    {key:'long',label:'YouTube episodes',...empty,published:1},
    {key:'short',label:'YouTube Shorts',...empty}
  ]);
});
test('independent format medians and lead totals use only recorded per-video metrics',()=>{
  const rows=[
    {...video('A','long',{ret:'0',ctr:0,leads:'0'}),campaign:{total1:'25',live:['2026-10-01'],trials:{0:{views:'720'}}}},
    video('B','long',{ret:' 40 ',ctr:'4.5',leads:2}),
    video('C','long',{ret:99,ctr:'',leads:'3'}),
    video('D','short',{ret:'123.5',ctr:'100',leads:0}),
    video('E','short',{ret:91.5}),
    {...video('F','long',{ret:100,leads:100}),status:'draft'}
  ];
  const before=structuredClone(rows);
  assert.deepEqual(summarize(rows),[
    {key:'long',label:'YouTube episodes',published:3,retention:40,retentionN:3,ctr:2.25,ctrN:2,leads:5,leadsN:3,
      top:{id:'C',title:'Video C',retention:99}},
    {key:'short',label:'YouTube Shorts',published:2,retention:107.5,retentionN:2,ctr:100,ctrN:1,leads:0,leadsN:1,
      top:{id:'D',title:'Video D',retention:123.5}}
  ]);
  assert.deepEqual(rows,before);
});
test('invalid metrics are omitted individually, and zero retention is a valid observation',()=>{
  const invalid=['','  ',null,'4%','8 clicks',false,[],{},Infinity,NaN,-1,'-20','0x08'];
  const rows=invalid.map((x,i)=>video(String(i),'short',{ret:x,ctr:x,leads:x}));
  rows.push(video('ok','short',{ret:0,ctr:100.01,leads:1.5}));
  const [,shorts]=summarize(rows);
  assert.deepEqual(shorts,{key:'short',label:'YouTube Shorts',published:rows.length,
    retention:0,retentionN:1,ctr:null,ctrN:0,leads:null,leadsN:0,top:{id:'ok',title:'Video ok',retention:0}});
});

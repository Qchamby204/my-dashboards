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

const {quietPlan,workspace}=globalThis.HeraldTake;
const pause=(start,end)=>({kind:'pause',start,end,selected:false});
test('a quiet pass only adds silence inside the trim and preserves earlier decisions',()=>{
  const s={valid:true,start:1,end:11,suggestion:{start:2,end:10},words:[{start:6,end:6.5,text:'CPP'}]};
  const items=[
    {...pause(1.2,1.6),kind:'manual',selected:true},
    {...pause(2,2.4),kind:'restart'},pause(2.2,2.8),
    {...pause(3,4),keep:true},pause(4.25,5.25),pause(5.5,6.25),
    {...pause(7,8),selected:true},pause(7.5,8.2),pause(12,13)
  ];
  const before=structuredClone({s,items});
  const plan=quietPlan(s,items);
  assert.deepEqual(plan,{start:1,end:10,pauses:1,seconds:2,additions:[items[4]]});
  assert.deepEqual({s,items},before);
  assert.equal(quietPlan({...s,dirty:true},items).seconds,0);
  assert.equal(quietPlan({...s,valid:false},items).seconds,0);
  assert.equal(quietPlan({...s,cancelPending:()=>{}},items).seconds,0);
});

test('automatic silence removal never erases a take, clips a timed word, or extends a manual trim',()=>{
  const s={valid:true,start:1,end:5,words:[{start:1.2,end:1.5},{start:4,end:4.4}]};
  assert.equal(quietPlan({...s,suggestion:{start:1.4,end:4.3}},[]).seconds,0);
  assert.equal(quietPlan({...s,suggestion:{start:0,end:6}},[]).seconds,0);
  assert.equal(quietPlan({...s,words:[]},[pause(1,4.98)]).seconds,0);
  assert.equal(quietPlan({...s,words:[],suggestion:{start:3,end:3.03}},[]).seconds,0);
  assert.equal(quietPlan(s,[{kind:'restart',start:2,end:3}]).seconds,0);
});

test('scan, clean and undo restore the take, customised trim fields and caption timings',async t=>{
  // Exercise the real audio scan on two short bursts separated by a pause.
  const rate=16000,peak=new Float32Array(4*rate);
  peak.fill(.25,.6*rate,1.4*rate);peak.fill(.25,2.6*rate,3.3*rate);
  const previous=globalThis.OfflineAudioContext;
  t.after(()=>{if(previous)globalThis.OfflineAudioContext=previous;else delete globalThis.OfflineAudioContext;});
  globalThis.OfflineAudioContext=class {
    async decodeAudioData(){
      return {duration:4,sampleRate:rate,length:peak.length,numberOfChannels:1,getChannelData:()=>peak};
    }
  };
  const fields=new Map();
  const get=key=>{
    if(key==='input:focus')return null;
    if(!fields.has(key))fields.set(key,{value:'',textContent:'',querySelector:get});
    return fields.get(key);
  };
  const s={row:{querySelector:get},video:{pause(){}},file:new Blob(),valid:true,start:.1,end:3.9,length:4};
  const states=[];
  const desk=workspace({},{
    busy:()=>false,sync(){},quietEdges:globalThis.HeraldAssembly.quietEdges,
    update:slot=>states.push({start:slot.start,end:slot.end,cuts:slot.cuts})
  });
  const take=desk.attach(s);
  get('.ha-in').value='0,10';get('.ha-out').value='3.90';
  s.words=[{start:.65,end:1.2,text:'One'},{start:2.8,end:3.25,text:'two'}];
  assert.equal(await take.scan(),true);
  const before=take.proposal(),words=structuredClone(s.words);
  assert.equal(before.pauses,1);
  assert.ok(before.seconds>1.2);
  assert.equal(states.length,0);
  const undo=take.applyQuiet();
  assert.equal(typeof undo,'function');
  assert.equal(states.length,1);
  assert.equal(states[0].cuts.length,1);
  assert.equal(+get('.ha-in').value,before.start);
  assert.equal(+get('.ha-out').value,before.end);
  assert.deepEqual(project(s.words,s).map(c=>c.text).join(' '),'One two');
  assert.equal(take.proposal().seconds,0);
  assert.equal(take.applyQuiet(),null);
  assert.equal(undo(),true);
  assert.equal(undo(),false);
  assert.equal(states.length,2);
  assert.deepEqual(states[1],{start:.1,end:3.9,cuts:[]});
  assert.deepEqual(s.words,words);
  assert.equal(get('.ha-in').value,'0,10');
  assert.equal(get('.ha-out').value,'3.90');
  assert.deepEqual(take.proposal(),before);
  // Explicitly restored pauses stay in the take even when it is scanned again.
  get('.ht').onchange({target:{checked:true,dataset:{select:'0'}}});
  get('.ht').onchange({target:{checked:false,dataset:{select:'0'}}});
  assert.equal(await take.scan(),true);
  assert.equal(take.proposal().pauses,0);
  s.length=500;
  assert.equal(await take.scan(),false);
  desk.dispose();
});

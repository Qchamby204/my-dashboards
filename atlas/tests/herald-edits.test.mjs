import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-edits.js';
const {pauses,parse,words,restarts,project}=globalThis.HeraldEdits;
const cue=(start,end,text)=>({start,end,text});
const whole=(end,cuts=[])=>({start:0,end,cuts});
const phrase=(text,step=.25)=>text.split(' ').map((s,i)=>cue(i*step,(i+1)*step,s));

test('only interior quiet lasting at least 850 ms is suggested, leaving a speech margin',()=>{
  for(const rate of [8000,16000,44100,48000]){
    const signal=new Float32Array(rate*6).fill(.0002);
    const talk=(from,to)=>signal.fill(.12,Math.round(rate*from),Math.round(rate*to));
    talk(.5,1);talk(1.84,2.1);talk(2.95,3.2);talk(4.5,5);
    assert.deepEqual(pauses(signal,rate),[{start:2.3,end:2.77},{start:3.4,end:4.32}]);
  }
});
test('no suggestions for room tone, silence, edge gaps, isolated ticks or invalid audio',()=>{
  const audio=new Float32Array(48000);
  for(const level of [0,.001,.1,-.1,NaN])assert.deepEqual(pauses(audio.fill(level),16000),[]);
  audio.fill(0);audio[0]=1;audio.fill(.15,20000,30000);audio[46000]=1;
  assert.deepEqual(pauses(audio,16000),[]);
  assert.deepEqual(pauses(audio,NaN),[]);assert.deepEqual(pauses(null,16000),[]);
  audio.fill(.002);audio.fill(0,8000,30000);
  assert.deepEqual(pauses(audio,16000),[]);
});
test('SRT and VTT accept BOM, CRLF, positioning, cue IDs and multi-line text',()=>{
  const srt='\uFEFF1\r\n00:00:02,305 --> 00:00:04,125\r\n<i>What pays</i>\r\nthe bills?\r\n\r\n2\r\n01:03:04,000 --> 01:03:06,200\r\nCPP &amp; OAS';
  assert.deepEqual(parse(srt),[cue(2.305,4.125,'What pays the bills?'),cue(3784,3786.2,'CPP & OAS')]);
  const vtt='WEBVTT English\n\nNOTE Ignore me\n00:00.000 --> 00:00.100\nExample\n\nID\n00:01.030 --> 00:02.110 align:left position:35%\n<v Chris>Here <00:01.300>we <c.foo>go.</c>\n\n00:00.000 --> 00:01.000\nFirst';
  assert.deepEqual(parse(vtt),[cue(0,1,'First'),cue(1.03,2.11,'Here we go.')]);
});
test('malformed, oversized and markup-laden caption files stay inert',()=>{
  for(const source of [null,{},'bad','WEBVTT','00:01.000 --> 00:00.000\nbackwards','01:60.000 --> 02:01.000\nbad seconds',
    '00:01.000 --> 00:01.000\nempty','00:00.000 --> 00:01.000\n'+'x'.repeat(1048577)])assert.deepEqual(parse(source),[]);
  const [cue]=parse('00:00.000 --> 00:01.000\n<img src=x onerror=run()>Look &lt;script&gt; <b>again</b>.\u202e');
  assert.doesNotMatch(cue.text,/[<>\u202e]/);
  assert.match(cue.text,/Look.*again\./);
});
test('word conversion preserves timestamps and text for written numbers and punctuation',()=>{
  const source=[cue(0,1,'At 65'),cue(1,1.04,','),cue(1.1,1.3,'what'),cue(1.35,1.8,'about'),cue(1.8,2.2,'$1,200?')];
  assert.deepEqual(words(source),[cue(0,.5,'At'),cue(.5,1.04,'65,'),...source.slice(2)]);
  assert.deepEqual(project(words(source),whole(3)),[cue(0,2.2,'At 65, what about $1,200?')]);
  assert.deepEqual(words([cue(0,0,'invalid'),null,cue(1,2,'')]),[]);
});
test('repeated three-word openings retain the second attempt and skip fillers',()=>{
  const input=phrase('How much cash, um how much cash do you need?');
  assert.deepEqual(restarts(input),[cue(0,1,'How much cash, um')]);
  assert.deepEqual(project(input,whole(2.5,restarts(input))),[cue(0,1.5,'how much cash do you need?')]);
  assert.deepEqual(restarts([cue(1,2,'I need to'),cue(2.4,3.4,'I need to')]),[cue(1,2.32,'I need to')]);
  assert.deepEqual(restarts(phrase('How much is enough how much is enough today?')),[cue(0,1,'How much is enough')]);
});
test('do not suggest unrelated repetitions or phrases with different amounts',()=>{
  for(const line of ['You can you can take more','No no no no no no','At age 60 at age 70',
    'Pay yourself $1,500 pay yourself $15.00','This is why now it matters this is why'])assert.deepEqual(restarts(phrase(line)),[]);
  assert.deepEqual(restarts([cue(0,1,'How much cash'),cue(5,6,'how much cash')]),[]);
});
test('caption times follow trims and the union of all interior cuts without modifying the input',()=>{
  const input=[cue(0,1,'before'),cue(1,2,'keep one'),cue(2,4,'remove these words'),cue(4,4.8,'next part'),cue(5,6,'after')];
  const take={start:1,end:5,cuts:[{start:3,end:4},{start:2,end:3.2},{start:7,end:8}]};
  const snapshot=JSON.stringify({input,take});
  assert.deepEqual(project(input,take),[cue(0,1,'keep one'),cue(1,1.8,'next part')]);
  assert.equal(JSON.stringify({input,take}),snapshot);
  assert.deepEqual(project(input,whole(6,[{start:0,end:6}])),[]);
  assert.deepEqual(project(input,{start:6,end:5}),[]);
  assert.deepEqual(project([cue(0,4,'One two three four')],whole(4,[{start:1,end:3}])),[cue(0,1,'One'),cue(1,2,'four')]);
});
test('word captions stay readable and break at sentences, long pauses and cut boundaries',()=>{
  const line='These words make up a longer sentence. Each dollar has a job.';
  const cues=project(phrase(line),whole(5));
  assert.equal(cues.map(c=>c.text).join(' '),line);
  assert.ok(cues.every(c=>c.text.length<=32&&c.end>c.start&&c.end<=5));
  assert.ok(cues.some(c=>c.text.startsWith('Each')));
  const spaced=[cue(0,.2,'Before'),cue(1,1.5,'after')];
  assert.deepEqual(project(spaced,whole(2)),spaced);
  assert.deepEqual(project(spaced,whole(2,[{start:.25,end:.95}])),[cue(0,.2,'Before'),cue(.3,.8,'after')]);
});
test('split punctuation in a transcript stays with the words it belongs to',()=>{
  const source=phrase('What ’s $ 600 per month ?');
  assert.deepEqual(words(source).map(t=>t.text),['What’s','$600','per','month?']);
  assert.deepEqual(project(source,whole(2)),[cue(0,1.75,'What’s $600 per month?')]);
  assert.deepEqual(words([cue(0,2,'x'.repeat(1000))]),[]);
});

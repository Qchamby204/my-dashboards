// Run with node --test atlas/tests/herald-audio.test.mjs from the app root.
// Requires ffmpeg and ffprobe on PATH.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import '../../shared/herald-join.js';

const {audioOnly}=globalThis.HeraldJoin;
const ff=(...args)=>execFileSync('ffmpeg',['-v','error','-y',...args]);
const probe=(path,...args)=>JSON.parse(execFileSync('ffprobe',['-v','error','-of','json',...args,path]));
const pcm=path=>ff('-i',path,'-vn','-ac','1','-ar','48000','-f','s16le','-');
const packets=path=>probe(path,'-select_streams','a','-show_packets','-show_entries','packet=pts,duration,pos,size').packets;
function temp(t){
  const dir=mkdtempSync(join(tmpdir(),'herald-audio-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return name=>join(dir,name);
}
const picture=['-f','lavfi','-i','testsrc2=size=320x180:rate=30:duration=1.4'];
const sound=['-f','lavfi','-i','sine=frequency=550:sample_rate=48000:duration=1.4'];

for(const ext of ['mp4','mov'])test('extract AAC from interleaved '+ext+' without buffering the movie',async t=>{
  const path=temp(t),source=path('take.'+ext),result=path('track.m4a');
  const args=[...picture,...sound,'-c:v','mpeg4','-c:a','aac','-ac',ext==='mov'?'2':'1','-threads','1'];
  if(ext==='mov'){
    ff(...args,path('base.mov'));
    const rotate=parseInt(ff('-version').toString().split(' ')[2],10)>=6;
    ff(...(rotate?['-display_rotation:v:0','90']:[]),'-i',path('base.mov'),'-c','copy',
      ...(rotate?[]:['-metadata:s:v:0','rotate=90']),'-metadata','title=PrivateTake',source);
    assert.equal(Math.abs(probe(source,'-show_streams').streams[0].side_data_list[0].rotation),90);
  }else ff(...args,'-movflags','+faststart','-metadata','title=PrivateTake',source);

  const input=readFileSync(source),reads=[];
  class Clip extends Blob {
    arrayBuffer(){throw Error('Attempted to read the whole movie');}
    slice(start,stop){
      const part=super.slice(start,stop);
      part.arrayBuffer=()=>{reads.push(part.size);return Blob.prototype.arrayBuffer.call(part);};
      return part;
    }
  }
  const blob=await audioOnly(new Clip([input]));
  assert.equal(blob.type,'audio/mp4');
  const output=Buffer.from(await blob.arrayBuffer());
  assert(reads.reduce((sum,n)=>sum+n,0)<input.length/4);
  assert(input.includes('PrivateTake')&&!output.includes('PrivateTake'));
  writeFileSync(result,output);
  const {streams,format}=probe(result,'-show_streams','-show_format');
  assert.equal(streams.length,1);
  assert.equal(streams[0].codec_name,'aac');
  assert.equal(+streams[0].channels,ext==='mov'?2:1);
  assert.equal(+streams[0].start_time,0);
  assert.equal(+streams[0].duration,1.4);
  assert.equal(+format.duration,1.4);
  const before=packets(source),after=packets(result);
  assert.equal(before.length,after.length);
  let offset=output.indexOf('mdat')+4;
  for(const [i,{pos,size,pts,duration}] of before.entries()){
    assert.equal(+after[i].pos,offset);
    assert.equal(after[i].pts,pts);
    assert.equal(after[i].duration,duration);
    assert.equal(after[i].size,size);
    assert.deepEqual(output.subarray(offset,offset+Number(size)),input.subarray(+pos,Number(pos)+Number(size)));
    offset+=Number(size);
  }
  assert.equal(offset,output.length);
  const samples=pcm(result);
  assert.deepEqual(samples,pcm(source));
  let crossings=0;
  for(let i=4800;i<52800;i++)if(samples.readInt16LE(i*2)<0&&samples.readInt16LE(i*2+2)>=0)crossings++;
  assert(Math.abs(crossings-550)<3);

  // A damaged chunk table must never be used to return arbitrary file bytes.
  const bad=Buffer.from(input);
  bad.writeUInt32BE(1,bad.lastIndexOf('stco')+12);
  await assert.rejects(audioOnly(new Blob([bad])));
});

test('unsupported, silent and truncated inputs reject',async t=>{
  const path=temp(t);
  ff(...picture,'-c:v','mpeg4',path('silent.mp4'));
  ff(...sound,'-c:a','pcm_s16le',path('pcm.mov'));
  ff(...sound,'-c:a','aac','-movflags','frag_keyframe+empty_moov',path('fragmented.mp4'));
  for(const name of ['silent.mp4','pcm.mov','fragmented.mp4']){
    await assert.rejects(audioOnly(new Blob([readFileSync(path(name))])));
  }
  await assert.rejects(audioOnly(new Blob([readFileSync(path('silent.mp4')).subarray(0,100)])));
});

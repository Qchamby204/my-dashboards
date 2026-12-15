/* Exercise both local export paths with generated footage, then decode the actual exports.
   Colours and pure tones change in sync at the hook, body and CTA boundaries. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const scenes=[['red',350],['lime',550],['blue',850]];
const duration=1.4, audioRate=8000, fps=20;
const ffmpeg=(...args)=>execFileSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-y',...args],{maxBuffer:4000000});
async function fixtures(dir,ext){
  return Promise.all(scenes.map(async ([colour,hz])=>{
    const name=colour+'.'+ext,path=join(dir,name);
    const codec=ext==='mp4'?['-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart']:
      ['-c:v','libvpx','-deadline','realtime','-c:a','libopus'];
    ffmpeg('-f','lavfi','-i','color=c='+colour+':s=180x320:r=30:d='+duration,
      '-f','lavfi','-i','sine=frequency='+hz+':sample_rate=48000:duration='+duration,
      ...codec,'-threads','1',path);
    return {name,mimeType:'video/'+ext,buffer:await readFile(path)};
  }));
}
// Alternate three retained scenes with two conspicuous sections to remove.
// Leave 150 ms of room at either side of each edit for frame rounding.
const excluded=['white',1550];
async function cutFixture(dir){
  const source=[scenes[0],excluded,scenes[1],excluded,scenes[2]];
  const concat=(kind,filter)=>source.map((scene,i)=>filter(scene)+'[s'+i+']').join(';')+';'+
    source.map((_,i)=>'[s'+i+']').join('')+'concat=n=5:'+kind;
  const name='pauses.webm',path=join(dir,name);
  ffmpeg('-f','lavfi','-i',concat('v=1:a=0',([colour])=>'color=c='+colour+':s=180x320:r=30:d='+duration),
    '-f','lavfi','-i',concat('v=0:a=1',([,hz])=>'sine=frequency='+hz+':sample_rate=48000:duration='+duration),
    '-c:v','libvpx','-deadline','realtime','-c:a','libopus','-threads','1',path);
  return [{name,mimeType:'video/webm',buffer:await readFile(path)}];
}
function inspect(path,seconds,tolerance,checkCuts=false){
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries',
    'stream=codec_name,codec_type,width,height,sample_rate,start_time,duration','-of','json',path]));
  const stream=type=>probe.streams.filter(x=>x.codec_type===type);
  console.log(path,probe.streams);
  assert.equal(stream('audio').length,1);
  assert.equal(stream('video').length,1);
  const [v]=stream('video');
  assert.ok(v.height>v.width,'expected portrait video');
  // MediaRecorder output can lack a duration header. Decode rather than trusting metadata.
  const video=ffmpeg('-i',path,'-an','-vf','fps='+fps+',scale=4:4','-pix_fmt','rgb24','-f','rawvideo','pipe:1');
  const audio=ffmpeg('-i',path,'-vn','-ac','1','-af','aresample='+audioRate+':async=1:first_pts=0','-f','f32le','pipe:1');
  const frames=video.length/48, samples=audio.length/4;
  const pictureSeconds=frames/fps,soundSeconds=samples/audioRate;
  console.log({pictureSeconds,soundSeconds,expected:scenes.length*seconds});
  for(const length of [pictureSeconds,soundSeconds])assert.ok(Math.abs(length-seconds*scenes.length)<tolerance,'unexpected length for '+path);
  assert.ok(Math.abs(pictureSeconds-soundSeconds)<.35,'picture and sound disagree in '+path);
  function tone(f,start,size){
    let re=0,im=0;
    for(let n=0;n<size;n++){
      const sample=audio.readFloatLE(4*(start+n)),angle=2*Math.PI*f*n/audioRate;
      re+=sample*Math.cos(angle);im+=sample*Math.sin(angle);
    }
    return Math.hypot(re,im)*2/size;
  }
  if(checkCuts){
    for(let i=0;i<frames;i++){
      const at=i*48+3*10;
      assert.ok(Math.min(...video.subarray(at,at+3))<150,'excluded picture at frame '+i);
    }
    const width=audioRate/20;
    for(let i=0;i+width<=samples;i+=width/2){
      assert.ok(tone(excluded[1],i,width)<.04,'excluded tone at '+i/audioRate+' seconds');
    }
  }
  for(const [i,[colour,hz]] of scenes.entries()){
    const at=(i+.5)*seconds;
    const pixel=48*Math.round(at*fps)+3*10;
    const rgb=[...video.subarray(pixel,pixel+3)];
    // Compare the energy of the three known tones over the middle 200 ms of each take.
    const size=audioRate/5,start=Math.round(at*audioRate-size/2);
    const levels=scenes.map(([,f])=>Number(tone(f,start,size).toFixed(4)));
    console.log({at,colour,hz,rgb,levels});
    assert.ok(rgb[i]>140&&rgb.every((n,k)=>k===i||n<90),'wrong picture for '+colour+' in '+path);
    assert.ok(levels[i]>.01&&levels.every((n,k)=>k===i||n<levels[i]/4),'wrong or missing tone for '+colour+' in '+path);
  }
}

const work=await mkdtemp(join(tmpdir(),'herald-assembly-'));
await mkdir('herald-media',{recursive:true});
let browser;
try{
  browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await browser.newPage();
  p.on('pageerror',e=>console.error(e.stack));
  p.on('console',m=>console.log(m.text()));
  await p.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:
    '<!doctype html><input type="file" multiple><canvas style="width:180px;height:320px"></canvas>'}));
  await p.goto('http://localhost/');
  for(const name of ['join','render'])await p.addScriptTag({path:'shared/herald-'+name+'.js'});
  for(const mode of ['fast','fallback','cuts']){
    const fast=mode==='fast',cuts=mode==='cuts';
    const files=cuts?await cutFixture(work):await fixtures(work,fast?'mp4':'webm');
    await p.setInputFiles('input',files);
    const result=await p.evaluate(async ({fast,cuts,duration})=>{
      const files=[...document.querySelector('input').files];
      const canvas=document.querySelector('canvas');
      const parts=files.map(file=>({file,start:.15,end:duration-.15}));
      if(cuts){
        parts[0].end=5*duration-.15;
        parts[0].cuts=[1,3].map(i=>({start:i*duration-.15,end:(i+1)*duration+.15}));
      }
      let progress=0,last=0;
      const onFrame=(_,index,t)=>{
        if(!cuts)return;
        if(index!==0||t<last-.01||t>last+.5)throw Error('Caption clock jumped at '+last+' to '+t);
        last=t;
      };
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),30000);
      try{
        const blob=fast?await HeraldJoin.join(files):
          await HeraldRender.render(parts,{canvas,signal:controller.signal,onFrame,onProgress:x=>{
            if(x<progress-.001||x>1)throw Error('Export progress moved backwards or past completion');
            progress=x;
          }});
        if(cuts&&Math.abs(last-3*(duration-.3))>.25)throw Error('Wrong edited caption duration '+last);
        if(!(blob instanceof Blob)||!blob.size)throw Error('No output blob');
        const url=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);
          reader.readAsDataURL(blob);
        });
        return {base64:url.split(',')[1],type:blob.type,progress};
      }finally{clearTimeout(timeout);}
    },{fast,cuts,duration});
    console.log(mode,result.type,'progress',result.progress);
    assert.match(result.type,fast?/^video\/mp4/:/^video\/(webm|mp4)/);
    const path='herald-media/'+mode+(result.type.startsWith('video/mp4')?'.mp4':'.webm');
    await writeFile(path,Buffer.from(result.base64,'base64'));
    if(!fast)assert.equal(result.progress,1);
    inspect(path,fast?duration:duration-.30,fast?.18:.65,cuts);
  }
  const rejected=await p.evaluate(async ()=>{
    const canvas=document.querySelector('canvas'),file=document.querySelector('input').files[0];
    const bad=[[{start:-1,end:1}],[{start:0,end:3}],[{start:0,end:2}],
      [{start:.1,end:.9},{start:.7,end:1}],[{start:1,end:NaN}],null];
    return Promise.all(bad.map(cuts=>HeraldRender.render([{start:0,end:2,file,cuts}],{canvas})
      .then(()=>false,err=>/cuts|footage/i.test(err.message))));
  });
  assert.ok(rejected.every(Boolean),'invalid cuts must be rejected before any recording starts');
}finally{
  await browser?.close();
  await rm(work,{recursive:true,force:true});
}

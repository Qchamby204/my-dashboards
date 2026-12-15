/* Use a generated voice, never the user's recordings, for a live browser smoke test.
   This checks the pinned model/engine assets and the GitHub Pages subdirectory. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
const {chromium}=createRequire(import.meta.url)('playwright');
const modulePath='/my-dashboards/shared/herald-transcribe.worker.js';
const engine=await readFile('shared/herald-transcribe.worker.js');
const voice=execFileSync('espeak-ng',['-v','en-us','-s','132','--stdout','Hello everyone. Today we are going to talk about retirement planning.']);
const pcm=execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-ac','1','-ar','16000','-f','f32le','pipe:1'],{input:voice});
const scripts=['join','edits','take','assembly'].map(name=>'shared/herald-'+name+'.js');
const assets=new Map(await Promise.all(scripts.map(async path=>['/my-dashboards/'+path,await readFile(path)])));
const shell='<!doctype html><title>Test</title><main id="view"><div id="hc"><div id="ha"></div></div></main>'+
  scripts.map(path=>'<script src="'+path+'"></script>').join('');
const directory=await mkdtemp(join(tmpdir(),'herald-speech-'));
const server=createServer((req,res)=>{
  const path=req.url.split('?')[0];
  if(path===modulePath){res.setHeader('Content-Type','text/javascript');res.end(engine);return;}
  if(assets.has(path)){res.setHeader('Content-Type','text/javascript');res.end(assets.get(path));return;}
  if(path==='/my-dashboards/the-herald.html'){res.setHeader('Content-Type','text/html');res.end(shell);return;}
  res.writeHead(404);res.end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch();
  const page=await browser.newPage();
  const requests=[],errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',r=>{
    const url=new URL(r.url());
    if(url.protocol!=='https:')return;
    requests.push([r.method(),url.hostname]);
    console.log('Asset',url.hostname,url.pathname.split('/').at(-1).slice(0,50));
  });
  page.on('requestfailed',r=>console.log('Download failure',new URL(r.url()).hostname,r.failure()?.errorText));
  page.on('console',entry=>console.log(entry.text().slice(0,190)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/my-dashboards/the-herald.html');
  const result=await page.evaluate(base64=>new Promise((resolve,reject)=>{
    const worker=new Worker('shared/herald-transcribe.worker.js?v=test',{type:'module'});
    const timer=setTimeout(()=>{worker.terminate();reject(Error('Speech timeout'));},180000);
    worker.onerror=e=>{clearTimeout(timer);worker.terminate();reject(Error(e.message));};
    worker.onmessage=e=>{
      const {status,message}=e.data;
      if(status==='progress'){console.log(message);return;}
      clearTimeout(timer);worker.terminate();resolve(e.data);
    };
    const samples=new Float32Array(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)).buffer);
    worker.postMessage({samples},[samples.buffer]);
  }),pcm.toString('base64'));
  console.log(result);
  assert.equal(result.status,'ready',result.message);
  assert.ok(result.words.length>=5);
  assert.match(result.words.map(x=>x.text).join(' '),/hello|everyone|today|retire|planning/i);
  let last=0;
  for(const w of result.words){
    assert.ok(w.start>=last&&w.end>w.start&&w.end<=pcm.length/64000);
    last=w.end;
  }
  // Reuse the same browser context and its model cache. Exercise actual audio
  // decoding, worker creation, transcript rendering and reversible pause edits.
  const closing=execFileSync('espeak-ng',['-v','en-us','-s','132','--stdout','All of us can start with a simple plan.']);
  const tail=execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-ac','1','-ar','16000','-f','f32le','pipe:1'],{input:closing});
  const track=Buffer.concat([pcm,Buffer.alloc(2*64000),tail]);
  const clip=join(directory,'recording.webm');
  execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i','color=c=teal:s=120x200:r=24:d='+track.length/64000,
    '-f','f32le','-ar','16000','-ac','1','-i','pipe:0','-c:v','libvpx','-deadline','realtime','-c:a','libopus',clip],{input:track});
  await page.evaluate(()=>HeraldAssembly.open(document.getElementById('ha'),{
    title:'Voice test',hooks:[{key:'hook0',label:'Opening',text:'Example opening'},{key:'hook3',label:'Second',text:'Second opening'}],body:'Original script',cta:''
  }));
  const body=page.locator('[data-slot="body"]');
  await body.locator('[data-file="body"]').setInputFiles(clip);
  await body.locator('summary').first().click();
  await body.locator('[data-ht="speech"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-slot="body"] [data-ht="stop"]').hidden,null,{timeout:190000});
  const summary=await body.locator('.ht-source').innerText();
  const status=await body.locator('.ht-note').innerText();
  console.log({summary,status});
  assert.match(summary,/English transcript/,status);
  assert.ok(Number(summary.match(/(\d+) words/)[1])>=5);
  await body.locator('.ht-editor summary').click();
  const text=await body.locator('.ht-line textarea').evaluateAll(rows=>rows.map(x=>x.value).join(' '));
  console.log('Test transcript',text);
  assert.match(text,/hello|everyone|today|retire|planning/i);
  await body.locator('[data-ha="quiet"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-slot="body"] [data-ht="stop"]').hidden);
  const report=await body.locator('.ha-sound').innerText();
  console.log('Pause status',report);
  const pause=body.locator('.ht-item').filter({hasText:'Quiet pause'}).first();
  assert.ok(await pause.count(),report);
  assert.equal(await pause.locator('input').isChecked(),false);
  await pause.locator('input').click();
  assert.equal(await pause.locator('input').isChecked(),true);
  assert.match(await body.locator('.ht-total').innerText(),/removed/);
  await body.locator('[data-ht="undo"]').click();
  assert.equal(await pause.locator('input').isChecked(),false);
  for(const slot of ['hook0','hook3']){
    await page.locator('[data-file="'+slot+'"]').setInputFiles(clip);
    await page.waitForSelector('[data-slot="'+slot+'"] > details:not([hidden])',{state:'attached'});
  }
  const batch=page.locator('[data-ha="batch"]');
  assert.equal(await batch.innerText(),'Transcribe 2 takes');
  await batch.click();
  await page.waitForFunction(()=>document.querySelector('#ht-progress').textContent.includes('complete.'),null,{timeout:150000});
  assert.equal(await page.locator('#ht-review button').count(),3);
  assert.match(await page.locator('#ha-timing').innerText(),/3 of 3/);
  assert.equal(await body.locator('.ht-source').innerText(),summary);
  await page.locator('#ht-review [data-key="hook3"]').click();
  assert.ok(await page.locator('[data-slot="hook3"] .ht-editor textarea').first().isVisible());
  console.log('Batch completed and preserved the original body transcript.');
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(([method])=>method==='GET'));
}finally{
  await browser?.close();
  server.close();
  await rm(directory,{recursive:true,force:true});
}

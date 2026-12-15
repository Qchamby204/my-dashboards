/* Use a generated voice, never the user's recordings, for a live browser smoke test.
   This checks the pinned model/engine assets and the GitHub Pages subdirectory. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=createRequire(import.meta.url)('playwright');
const modulePath='/my-dashboards/shared/herald-transcribe.worker.js';
const engine=await readFile('shared/herald-transcribe.worker.js');
const voice=execFileSync('espeak-ng',['-v','en-us','-s','132','--stdout','Hello everyone. Today we are going to talk about retirement planning.']);
const pcm=execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-ac','1','-ar','16000','-f','f32le','pipe:1'],{input:voice});
const server=createServer((req,res)=>{
  const path=req.url.split('?')[0];
  if(path===modulePath){res.setHeader('Content-Type','text/javascript');res.end(engine);return;}
  if(path==='/my-dashboards/the-herald.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Test</title>');return;}
  res.writeHead(404);res.end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch();
  const page=await browser.newPage();
  const requests=[];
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
  assert.ok(requests.every(([method])=>method==='GET'));
}finally{
  await browser?.close();
  server.close();
}

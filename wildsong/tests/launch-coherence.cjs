// A cold worker must serve its own release even when the hosting edge still
// has an older index.html. Run after release.py, without downloading any art.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const origin='https://example.org/my-dashboards/';
async function launch(scope,online,page){
 const root=origin+scope+'/',url=new URL(page,root).href;
 const label=(online?'stale network':'offline')+' '+url;
 function read(file){
  const resolved=new URL(file,root);
  assert(resolved.href.startsWith(origin));
  return fs.readFileSync(path.join(__dirname,'..','..',resolved.pathname.slice('/my-dashboards/'.length)),'utf8')
 }
 // Each navigation starts with a new worker and an empty Cache Storage.
 const events={},disk=new Map(),calls=[],pending=[];
 const store={keys:async()=>[...disk.keys()].map(url=>({url})),match:async k=>disk.get(k)?.clone(),
  put:async(k,v)=>disk.set(k,v),delete:async k=>disk.delete(k)};
 const self={registration:{scope:root},navigator:{onLine:online},clients:{claim:async()=>{}},
  addEventListener:(key,fn)=>events[key]=fn};
 async function fetch(request){
  calls.push(request.url||request);
  if(!online)throw Error('Disconnected');
  return new Response('<!doctype html><title>Previous release</title>',{headers:{'Content-Type':'text/html'}})
 }
 const env=vm.createContext({URL,Response,console,self,fetch,caches:{open:async()=>store,keys:async()=>[]},
  importScripts:file=>vm.runInContext(read(file),env,{filename:file})});
 vm.runInContext(read('sw.js'),env,{filename:scope+'/sw.js'});
 const waitUntil=p=>pending.push(p);
 events.activate({waitUntil});await Promise.all(pending);
 let result;
 events.fetch({request:{url,method:'GET',mode:'navigate',destination:'document'},waitUntil,respondWith:p=>result=p});
 assert(result,'worker ignored '+label);
 const response=await result;
 await Promise.all(pending);
 assert.deepEqual(calls,[],'unexpected network request on '+label);
 assert.equal(response.status,200,label);
 assert.equal(response.redirected,false,label);
 assert.equal(response.headers.get('Location'),null,label);
 assert.match(response.headers.get('Content-Type')||'',/^text\/html(?:;|$)/i,label);
 assert((await response.text())===read('index.html'),'worker returned the wrong release for '+label)
}
(async()=>{
 for(const scope of ['wildsong','wildfront'])for(const online of [true,false]){
  for(const page of ['','index.html','?launch=1','index.html?v=old','#trailrun','#captains','index.html#spar','?v=abc#trailrun'])await launch(scope,online,page)
 }
 console.log('Launch coherence passed both scopes online and offline, with empty caches, no redirects and no network calls.')
})().catch(e=>{console.error(e);process.exitCode=1});

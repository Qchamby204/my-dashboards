// Exercise the automatic recovery path during a change in service worker.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','launch.js'),'utf8');
async function load(href,complete){
 let booted=0,redirect,cleaned,removed=false,dom;
 const el={hidden:true,remove(){removed=true}};
 const worker={controller:{scriptURL:new URL('sw.js',href).href},addEventListener(){},getRegistration:async()=>({update:async()=>{}})};
 const c=vm.createContext({window:{addEventListener(){}},MessageChannel:class{port1={};port2={}},URL,navigator:{serviceWorker:worker,onLine:true},location:{href,replace:u=>redirect=u},
  history:{replaceState:(_,__,url)=>cleaned=url},document:{addEventListener:(key,fn)=>{if(key==='DOMContentLoaded')dom=fn},getElementById:()=>el,querySelector:()=>null},
  setTimeout:f=>{setImmediate(f);return 1},clearTimeout(){},console:{error(){}},boot:()=>booted++});
 vm.runInContext(source,c);
 if(complete)vm.runInContext('const trailRun={},routeReady={},routeBoard={},routeRematch={};',c);
 dom();for(let n=0;n<40;n++)await new Promise(resolve=>setImmediate(resolve));
 return {booted,redirect,cleaned,removed,failed:!el.hidden}
}
(async()=>{
 for(const prefix of ['wildsong','wildfront'])for(const hash of ['#trailrun','#captains','']){
  const path='https://example.org/my-dashboards/'+prefix+'/?visit=first'+hash;
  const normal=await load(path,true);assert.equal(normal.booted,1);assert(normal.removed&&!normal.redirect&&!normal.cleaned);
  const mixed=await load(path,false);assert(!mixed.booted&&!mixed.removed&&!mixed.failed);
  assert.equal(mixed.redirect,path.replace('first','first&wf-retry=1'));
  const restored=await load(mixed.redirect,true);
  assert.equal(restored.cleaned,path);assert.equal(restored.booted,1);assert(restored.removed&&!restored.redirect);
  const failed=await load(mixed.redirect,false);
  assert(!failed.redirect&&!failed.booted&&failed.failed,'a second error cannot trigger another automatic navigation')
 }
 console.log('Both paths passed normal startup, stale page recovery, deep-link preservation and retry limit.')
})().catch(error=>{console.error(error);process.exitCode=1});

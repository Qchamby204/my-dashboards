'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'..','horizon.js'),'utf8').split('// Treat the strings')[0];
const requests=[],warmed=[];
const ctx=vm.createContext({console,assert,Image:function(){},artLoad:url=>{const im={url,naturalWidth:1774,naturalHeight:439};requests.push(im);return im},wildfrontVisual:{warm:i=>warmed.push(i)}});
vm.runInContext(code,ctx);const cam=vm.runInContext('coastlineCamera',ctx);
let first=cam.prepare(0);assert.equal(cam.prepare(0),first);const second=cam.prepare(1);assert.equal(cam.prepare(0),first);assert.equal(cam.prepare(1),second);assert.equal(requests.length,2);
for(let i=2;i<8;i++){const current=cam.prepare(i);assert.equal(current.url,'horizon/'+i+'.webp');assert.equal(cam.prepare(i),current)}
assert.equal(requests.length,8);assert.deepEqual(warmed,[0,1,2,3,4,5,6,7]);
const seventh=requests[6],eighth=requests[7];assert.equal(cam.prepare(6),seventh);assert.equal(cam.prepare(7),eighth);
assert.notEqual(cam.prepare(0),first);assert.equal(cam.prepare(7),eighth);assert.notEqual(cam.prepare(6),seventh);assert.notEqual(cam.prepare(1),second);
assert.deepEqual(requests.map(x=>x.url),[0,1,2,3,4,5,6,7,0,6,1].map(i=>'horizon/'+i+'.webp'));
console.log('Two exact full-size skyline images retained; cache hits, recent-island revisits, eviction and original artwork reload passed.');

'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'..','wild-rush.js'),'utf8'),requests=[];
const ctx=vm.createContext({console,assert,Image:function(){},requestAnimationFrame(){},quick:false,motionLow:false,speciesTotal:282,
 starters:[1,4,7],hasCoilPose:id=>id===6||id===278,finalStarter:id=>id===6,ascendantArt:new Set([57]),wildlingSrc:id=>'roster/'+id+'.webp',
 attackArt:(id,alt)=>'attack/'+id+(alt?'-alt':'')+'.webp',coilArt:(id,alt)=>'coil/'+id+(alt?'-alt':'')+'.webp',awakeImg:id=>'awake/'+id+'.webp',radianceArt:id=>'radiance/'+id+'.webp',
 artLoad:url=>{const im={url,naturalWidth:960,naturalHeight:960};requests.push(im);return im}});
vm.runInContext(code,ctx);const cache=vm.runInContext('wildRush',ctx);
// A regular partner is a true LRU hit, even during a long series of new foes.
const partner=cache.warm(10);for(let i=20;i<35;i++){assert.equal(cache.warm(10),partner);cache.warm(i)}
assert.equal(cache.warm(10),partner);
const normal=cache.warm(278),crown=cache.warm(278,true);assert.notEqual(normal,crown);assert.notDeepEqual(normal.map(i=>i?.url),crown.map(i=>i?.url));
assert.equal(cache.warm(278),normal);assert.equal(cache.warm(278,true),crown);
const fresh=cache.warm(51);fresh[0].onerror();const retry=cache.warm(51);assert.notEqual(fresh,retry);fresh[0].onerror();assert.equal(cache.warm(51),retry);
// Twelve distinct sources retain just the most recent eight rows.
const rows=[];for(let i=100;i<112;i++)rows.push(cache.warm(i));
for(let i=111;i>=104;i--)assert.equal(cache.warm(i),rows[i-100]);
assert.notEqual(cache.warm(100),rows[0]);
assert.deepEqual(cache.warm(100).map(x=>x?.url),rows[0].map(x=>x?.url));
ctx.motionLow=true;assert.equal(cache.warm(12),undefined);ctx.motionLow=false;ctx.quick=true;assert.equal(cache.warm(12),undefined);
console.log('Attack artwork: recent eight, hot partner, normal/Crowned separation, retry, exact original URLs and reduced-motion fallback passed.');

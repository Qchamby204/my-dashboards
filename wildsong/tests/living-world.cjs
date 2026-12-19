// Run node tests/living-world.cjs from wildsong/. Read the original art from its ZIP ranges.
// Each scenario gets fresh game globals and seeded randomness. Only the UI and delays are stubbed.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const base = path.join(__dirname, '..');
const {art} = require('../art-index.json');
function contents(name) {
  if (!art[name]) return fs.readFileSync(path.join(base, name), 'utf8');
  const [bundle, start, length] = art[name];
  const fd = fs.openSync(path.join(base, bundle), 'r');
  try {
    const b = Buffer.alloc(length);
    assert.equal(fs.readSync(fd, b, 0, length, start), length);
    return b.toString('utf8');
  } finally {fs.closeSync(fd)}
}
const modules = Array.from(contents('index.html').matchAll(/<script src="([^"]+)"/g), m => m[1].split('?')[0]);
for (const [dir, count] of [['pose',108],['mon',108],['people',16],['rail',16],['stops',8],['crests',8],['sea',8]]) {
 for(let n = 1; n <= count; n++) assert.equal(contents(dir+'/'+n+'.webp').slice(0,4),'RIFF',dir+' '+n);
}
for(let i=0;i<9;i++)assert.equal(contents('walk/'+i+'.webp').slice(0,4),'RIFF','walk '+i);
async function play(file, helpers = '', options = {}) {
const els={},el={value:'Rowan',innerHTML:'',style:{setProperty(){}},setAttribute(){},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this},classList:{toggle(){}},dataset:{}};
const context={document:{getElementById:n=>els[n]??={...el},createElement:()=>({...el})},console,assert,setTimeout:fn=>fn(),clearTimeout(){},innerWidth:400,innerHeight:760,devicePixelRatio:1,performance,localStorage:{setItem(){}}}
vm.createContext(context)

 Object.assign(context,options);
 for(const mod of modules) vm.runInContext(contents(mod),context,{filename:mod});
 const source=fs.readFileSync(path.join(__dirname,file+'.js'),'utf8');
 return vm.runInContext(`(async()=>{
paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};${file==='performance'?'':'fx=async()=>{};animate=()=>({});'}popup=()=>{};${['wild-duet','concert','handoff'].includes(file)?'':'updateBattle=()=>{};'}${file==='handoff'?'':'teamUI=()=>{};'}drawNotes=()=>{};let hits=0;
let seed=42;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
let storage={};localStorage.setItem=(k,v)=>storage[k]=v;localStorage.getItem=k=>storage[k]||null;
function pass(){while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);while(evolutionNext)evolutionNext();if(review)resolveOffer(false,true)}
${helpers}
${source}
})()`,context,{filename:file+'.js'});
}
const livingArt = new Set();
for(let i=0;i<8;i++)for(let j=0;j<3;j++)for(let k=0;k<2;k++){
 const name=`living/${i}-${j}-${k}.webp`;
 assert.ok(art[name],name);
 const [bundle,start,length]=art[name],data=fs.readFileSync(path.join(base,bundle)).subarray(start,start+length);
 assert.equal(data.toString('ascii',0,4),'RIFF',name);
 assert.equal(data.toString('ascii',8,16),'WEBPVP8X',name);
 assert.ok(data[20]&16,name+' alpha');
 const digest=require('node:crypto').createHash('sha256').update(data).digest('hex');
 assert.ok(!livingArt.has(digest),name+' unique');livingArt.add(digest);
}
assert.equal(livingArt.size,48);
play('living-world').catch(e=>{console.error(e);process.exitCode=1});

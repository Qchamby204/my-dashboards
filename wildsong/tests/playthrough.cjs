// Run node tests/playthrough.cjs from wildsong/. Read the original art from its ZIP ranges.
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
const voltridgeRun=fs.readFileSync(path.join(__dirname,'voltridge-runner.js'),'utf8');
const battles=fs.readFileSync(path.join(__dirname,'battle-runner.js'),'utf8');
(async()=>{
 for(let id=1;id<=108;id++){
  const f='formed/'+id+'.webp';
  if(art[f])assert.equal(contents(f).slice(0,4),'RIFF',f)
 }
 assert.equal(Object.keys(art).filter(f=>f.startsWith('formed/')).length,58);
 for (const [group,count] of [['biomes',16],['outposts',9],['regionart',9]]) {
  for(let n=0;n<count;n++){
   const file='reach/'+group+n+'.webp';
   assert.equal(contents(file).slice(0,4),'RIFF',file)
  }
 }
 for(const [prefix,count] of [['a',9],['r',8],['c',9],['p',9]]){
  for(let j=0;j<count;j++)assert.equal(contents('haven/'+prefix+j+'.webp').slice(0,4),'RIFF')
 }
 assert.equal(contents('coral/valley.webp').slice(0,4),'RIFF')
 for(const [prefix,count] of [['a',9],['r',8],['c',9],['p',9]]){
  for(let j=0;j<count;j++)assert.equal(contents('coral/'+prefix+j+'.webp').slice(0,4),'RIFF')
 }
 for (const [group,count] of [['a',9],['p',9],['r',8],['c',9],['t',3]]) {
  for(let n=0;n<count;n++)assert.equal(contents('cinder/'+group+n+'.webp').slice(0,4),'RIFF')
 }
 assert.equal(contents('cinder/pass.webp').slice(0,4),'RIFF');
 for(const [prefix,count] of [['a',9],['r',8],['c',9],['p',9],['i',9]]){
  for(let j=0;j<count;j++)assert.equal(contents('fern/'+prefix+j+'.webp').slice(0,4),'RIFF')
 }
 for(let sky of ['day','storm'])assert.equal(contents('fern/'+sky+'.webp').slice(0,4),'RIFF');
 for(const n of [51,52,53,54,123,132,141,...Array.from({length:141},(_,i)=>142+i),...Array.from({length:8},(_,i)=>'bg'+(i+276))]){
  assert.equal(contents('chorus/'+n+'.webp').slice(0,4),'RIFF','chorus '+n)
 }
 for(const sprite of [1,2,3,4,5,6,7,8,9,...Array.from({length:9},(_,j)=>1+j+'-pose'),'1-back','4-back','7-back','awake3','awake6','awake9','vista3','vista6','vista9','swim-0','swim-1','swim-2']){
  assert.equal(contents('first/'+sprite+'.webp').slice(0,4),'RIFF','first '+sprite)
 }
 await play('family-rescues');
 await play('last-verse',battles);
 await play('island-life',battles);
 await play('shore',battles);
 await play('handoff');
 await play('balance');
 await play('concert');
 await play('almanac');
 await play('performance');
 await play('wild-duet');
 await play('soundings',battles);
 await play('friends',battles);
 await play('fork',battles);
 await play('pennant',battles);
 await play('wildlife',battles);
 await play('voyages');
 await play('chorus',battles);
 await play('fernwild',battles);
 await play('cinder',battles);
 await play('songspire',battles);
 await play('coral',battles);
 await play('orrery',battles);
 await play('bellhaven',battles);
 await play('watch',battles);
 await play('exploration');
 await play('district-duels',battles);
 await play('footprint');
 await play('windways');
 await play('progression',battles);
 await play('patrol');
 await play('roster');
 await play('maps');
 await play('quality');
 await play('tides');
 await play('echo');
 await play('railway');
 await play('legends');
 await play('journey',battles+'\n'+voltridgeRun,{veteranRun:false});
 await play('journey',battles+'\n'+voltridgeRun,{veteranRun:false,standardRun:true});
 await play('journey',battles+'\n'+voltridgeRun,{veteranRun:true});
 await play('platforms',battles);
 console.log('All Wildfront scenarios passed.');
})().catch(err=>{console.error(err);process.exitCode=1});

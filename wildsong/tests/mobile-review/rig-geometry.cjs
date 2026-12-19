'use strict';
// Compare the exact strip geometry to the previous published release.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=process.argv[2];assert(base,'Supply baseline checkout path');
const read=root=>fs.readFileSync(path.join(root,'wildsong/presence.js'),'utf8');
const load=source=>{
 let sin=0;const math=Object.create(Math);math.sin=x=>{sin++;return Math.sin(x)};
 const motion=vm.runInNewContext(source+'\ncreatureMotion',{Math:math,motionLow:false,speciesTotal:282,document:{}});
 const startup=sin;sin=0;return {motion,startup,get sin(){return sin}}
};
const old=load(read(base)),next=load(read(path.join(__dirname,'../../..')));
const im={naturalWidth:512,naturalHeight:512},matrix=[-.85,.07,.13,.9,290,10];
function trace(api,method,args){
 let current=matrix.slice();const commands=[];
 const ctx={save(){},restore(){},transform(){assert.fail('Unexpected transform fallback')},getTransform:()=>Object.fromEntries('abcdef'.split('').map((k,i)=>[k,current[i]])),setTransform(...m){current=m;commands.push(m)},drawImage(_, ...a){commands.push(a)}};
 api[method](ctx,im,...args);assert.deepEqual(current,matrix,'Caller transform');return commands
}
let creatures=0,people=0,commands=0;
function verify(method,args){const a=trace(old.motion,method,args),b=trace(next.motion,method,args);assert.deepEqual(a,b);commands+=a.length}
for(let id=1;id<=282;id++)for(const pose of ['idle','coil','strike'])for(const t of [100,600,1200,1900]){
 verify('draw',[256,0,256,256,20,20,220,220,id,t,pose,.87]);creatures++;
}
const creaturesSin=[old.sin,next.sin];
for(let id=4;id<=83;id++)for(const pace of [0,.8])for(const t of [100,600,1200,1900]){
 verify('person',[120,240,128,214,t,id,pace,1.3]);people++;
}
const peopleSin=[old.sin-creaturesSin[0],next.sin-creaturesSin[1]];
assert(creaturesSin[1]<creaturesSin[0]&&peopleSin[1]<peopleSin[0]);
console.log(JSON.stringify({creatures,people,identicalCommands:commands,creaturesSin,peopleSin,startupSin:next.startup}));

'use strict';
// Compare the three traced contours to the independent original predicates,
// including boundary cells, alternate island hubs and changed bridges.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../terrain-detail.js'),'utf8');
const contour=src.slice(src.indexOf(' function contour('),src.indexOf(' function stripe('));
const masks=src.slice(src.indexOf(' function sectionContours('),src.indexOf(' function section('));
let reads=0;const dirs=[[0,1],[-1,0],[0,-1],[1,0]],R=32;
class Path2D{constructor(){this.commands=[]}moveTo(...a){this.commands.push(['M',...a])}quadraticCurveTo(...a){this.commands.push(['Q',...a])}closePath(){this.commands.push(['Z'])}}
const state={span:10,townPlans:{inside:()=>false},dirs,R,S:{i:0},Path2D,rd:(x,y)=>(Math.sin(x*45.37+y*21.85)*23245%1+1)%1,bellCoast:()=>state.S.i===0,south:()=>state.hub,terrain(x,y){reads++;return state.board[y]?.[x]||'~'}};
const ctx=vm.createContext(state);vm.runInContext(contour+masks,ctx);
let seed=23;const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
let originalReads=0,snapshotReads=0,cases=0,commands=0;
function compare(x,y,i,hub){
 ctx.S.i=i;state.S.i=i;state.hub=hub;ctx.hub=hub;
 const dry=(u,v)=>!'~='.includes(state.terrain(u,v)),road=(u,v)=>state.terrain(u,v)===':',paved=(u,v)=>state.terrain(u,v)===':'&&(state.bellCoast()&&u>=42&&u<=58&&v>=39&&v<=55||Math.abs(u-state.south())<=10&&v>=39||v<=18);
 reads=0;
 const expected=[ctx.contour(x,y,dry,7),ctx.contour(x,y,road,5.5,true),ctx.contour(x,y,paved,1.4)];originalReads+=reads;
 reads=0;
 const cells=ctx.sectionContours(x,y),actual=[ctx.contour(x,y,cells.dry,7),ctx.contour(x,y,cells.road,5.5,true),ctx.contour(x,y,cells.paved,1.4)];snapshotReads+=reads;
 assert.equal(reads,196);assert.deepEqual(actual,expected,'Contour mismatch '+[x,y,i,hub]);cases++;
 commands+=actual.reduce((n,a)=>n+a.line.commands.length,0);
}
for(let i=0;i<8;i++){
 state.board=Array.from({length:53},()=>Array.from({length:67},()=>'.gX:~='[Math.floor(rand()*6)]));
 for(let y=-10;y<=50;y+=10)for(let x=-10;x<=60;x+=10)compare(x,y,i,17+i*4);
 // An edit in-place must not be hidden by a retained snapshot.
 for(let y=22;y<=27;y++)for(let x=31;x<=33;x++)state.board[y][x]='=';
 compare(30,20,i,17+i*4)
}
assert(snapshotReads<originalReads/3);console.log(JSON.stringify({cases,commands,originalReads,snapshotReads}));

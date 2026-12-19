'use strict';
// A bridge can cross a canvas boundary. Its material phase and rails must
// depend only on absolute map coordinates, regardless of painting order.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
let board;
const game={
 R:32,rd:(x,y)=>(Math.sin(x*45.37+y*21.85)*23245%1+1)%1,townArt:{timber:{}},
 terrain:(x,y)=>board[y]?.[x]||'~'
};
const script=fs.readFileSync(path.join(__dirname,'../bridge-art.js'),'utf8');
const bridge=vm.runInNewContext(script+'\nbridgeArt',game);
function paint(x,y,i){
 let depth=0;
 const commands=[],edges=[],cuts=[];
 const z=new Proxy({
  save(){depth++},restore(){assert(--depth>=0)},
  createLinearGradient(){return {addColorStop:(offset,colour)=>commands.push(['stop',offset,colour])}},
  transform(...args){edges.push(args.slice(2,4))},
  drawImage(texture,u,v,w,h){
   assert.equal(texture,game.townArt.timber);
   assert(u>=0&&v>=0&&w>0&&h>0&&u+w<=504.000001&&v+h<=504);
   cuts.push([u,v,w,h])
  }
 },{
  get:(o,k)=>o[k]||((...a)=>{assert(a.every(Number.isFinite));commands.push([k,...a])}),
  set:(o,k,v)=>{commands.push([k,v?.addColorStop?'gradient':v]);o[k]=v;return true}
 });
 bridge.paint(z,x,y,i);
 assert.equal(depth,0);
 return {commands,edges,cuts}
}
board=['~:::~','~===~','~===~','~===~','~:::~'];
const styles=new Set();
for(let i=0;i<8;i++){
 const left=paint(1,1,i),middle=paint(2,1,i),right=paint(3,1,i);
 assert.equal(left.edges.length,1);
 assert.equal(middle.edges.length,0,'open route and inner boards must never have railings');
 assert.equal(right.edges.length,1);
 assert.deepEqual(left,paint(1,1,i));
 const [a,b,c]=[left,middle,right].map(t=>t.cuts[0]);
 assert.equal(a[0]+a[2],b[0]);assert.equal(b[0]+b[2],c[0]);
 assert.equal(a[1],b[1]);assert.equal(b[1],c[1]);
 styles.add(JSON.stringify(left.commands))
}
assert.equal(styles.size,8);
board=['~~~~~',':===:','~~~~~'];
for(let x=1;x<4;x++){
 const {edges}=paint(x,1,1);assert.equal(edges.length,2);
 assert(edges.every(([dx,dy])=>dx===0&&Math.abs(dy)===1))
}
board=['=~==','====','~~~=',':=:='];
for(let version=0;version<2;version++){
 if(version)delete game.townArt.timber;
 for(let y=0;y<board.length;y++)for(let x=0;x<board[y].length;x++){
  if(board[y][x]!=='=')continue;
  const expected=[[1,0],[-1,0],[0,-1],[0,1]].filter(([a,b])=>game.terrain(x+a,y+b)==='~');
  const {edges,cuts}=paint(x,y,6);
  assert.equal(edges.length,expected.length);
  assert.equal(cuts.length,version?0:1)
 }
}
console.log('Eight bridge finishes, continuous grain, water-only rails, open landings and missing-art fallback passed.');

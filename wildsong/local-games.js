'use strict';
// A move is a button index. A partial game can be reconstructed from the
// moves alone, without a timer, target positions or a second save format.
const localGames=(()=>{
 const kinds=['trail','pipes','marks','lights','pipes','trail','marks','lights'];
 const step=(n,b,d)=>{
  const k=n+[1,b.cols,-1,-b.cols][d];
  return k>=0&&k<b.count&&(!((d===0||d===2)&&Math.floor(n/b.cols)!==Math.floor(k/b.cols)))?k:-1
 };
 const adjacent=(a,b)=>[0,1,2,3].map(d=>step(a,b,d)).filter(n=>n>=0);
 const rotate=(mask,n=1)=>((mask<<n)|(mask>>(4-n)))&15;
 function lightMask(b,k){
  return [k,...adjacent(k,b)].reduce((m,n)=>m|1<<n,0)
 }
 // Clockwise openings are east, south, west, north. Only connected pieces
 // carry bubbles or sparks. The outlet is beyond the east edge of the board.
 function flow(b){
  b.live=[];
  if(!(b.tiles[0]&4))return;
  const queue=[0];
  for(const k of queue){
   b.live.push(k);
   for(let d=0;d<4;d++){
    const next=step(k,b,d);
    if(next>=0&&b.tiles[k]&(1<<d)&&b.tiles[next]&(1<<((d+2)%4))&&!queue.includes(next))queue.push(next)
   }
  }
  b.won=b.live.includes(b.count-1)&&!!(b.tiles.at(-1)&1)
 }
 function start(i){
  const kind=kinds[i],b={i,kind,won:false,history:[],miss:false};
  b.cols=kind==='trail'?4:i===6?4:3;b.rows=kind==='marks'?1:i===3?2:3;b.count=b.rows*b.cols;
  if(kind==='trail'){
   b.open=i===0?[8,4,0,1,5,6,2,3]:[8,9,10,11,7,6,5,4,0,1,2,3];
   b.path=[8];b.goal=3
  }else if(kind==='marks'){
   b.routes=i===2?[[0,2,1],[1,0,2,2]]:[[2,0,1,3],[1,3,2,0,2]];
   b.round=0;b.cursor=0
  }else if(kind==='pipes'){
   b.target=i===1?[5,6,0,3,12,0,9,5,5]:[5,5,6,3,5,12,9,5,5];
   b.tiles=b.target.map((v,n)=>rotate(v,(i===1?[0,3,0,0,3,0,0,1,0]:[1,0,1,3,1,1,0,1,0])[n]));
   flow(b)
  }else{
   b.all=(1<<b.count)-1;
   b.lit=(i===3?[0,1,3]:[1,3,4,5,8]).reduce((bits,k)=>bits^lightMask(b,k),b.all)
  }
  return b
 }
 function press(b,k){
  if(b.won||!Number.isInteger(k)||k<0||k>=b.count)return false;
  b.miss=false;
  if(b.kind==='trail'){
   const j=b.path.indexOf(k);
   if(j>=0){b.path.length=j+1;b.history.length=j;return true}
   if(!b.open.includes(k)||!adjacent(b.path.at(-1),b).includes(k)||k===b.goal&&b.path.length!==b.open.length-1){
    b.miss=true;return false
   }
   b.path.push(k);b.won=k===b.goal
  }else if(b.kind==='pipes'){
   if(!b.tiles[k])return false;
   b.tiles[k]=rotate(b.tiles[k]);flow(b)
  }else if(b.kind==='lights'){
   b.lit^=lightMask(b,k);b.won=b.lit===b.all
  }else{
   const route=b.routes[b.round];
   if(route[b.cursor]!==k){b.miss=true;return false}
   if(++b.cursor===route.length){
    if(b.round+1===b.routes.length)b.won=true;
    else {b.cursor=0;b.round++}
   }
  }
  b.history.push(k);return true
 }
 function trailNext(b,used){
  if(used.length===b.open.length)return used.at(-1)===b.goal;
  for(const k of adjacent(used.at(-1),b)){
   if(!b.open.includes(k)||used.includes(k)||k===b.goal&&used.length!==b.open.length-1)continue;
   if(trailNext(b,used.concat(k))!==false)return k
  }
  return false
 }
 function hint(b){
  if(b.won)return -1;
  if(b.kind==='trail'){
   const next=trailNext(b,b.path);
   return next===false?b.path.at(-2):next
  }
  if(b.kind==='marks')return b.routes[b.round][b.cursor];
  if(b.kind==='pipes')return b.tiles.findIndex((v,k)=>v!==b.target[k]);
  const queue=[[b.lit,-1]],seen=new Set([b.lit]);
  for(const [mask,first] of queue)for(let i=0;i<b.count;i++){
   const next=mask^lightMask(b,i),head=first<0?i:first;
   if(next===b.all)return head;
   if(!seen.has(next)){seen.add(next);queue.push([next,head])}
  }
  return -1
 }
 function restore(i,moves){
  const b=start(i);
  if(Array.isArray(moves))for(const n of moves.slice(0,512))press(b,n);
  return b
 }
 return {start,press,restore,hint,adjacent}
})();

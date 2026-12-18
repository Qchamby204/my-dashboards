// Side reflection, body clearance and contact timing for signature attacks.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const motion=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','kinetic.js'),'utf8')+';specialMotion',{Math});
const ids=[2,5,8,3,6,9,49,50,51,52,53,54,123,132,141,276,277,278,279,280,281,282];
const rush=new Set([2,5,8,3,6,9,52,53,276,278,280,282]);
function slot(w,h,x,floor,width,height){
 const size=Math.min(w*width,h*height);
 floor=h*floor-.04*size;
 return {x:w*x,floor,y:floor-size*.455,size}
}
function check(w,h,front,rear){
 const a0=slot(w,h,...front),b0=slot(w,h,...rear);
 const mirror=p=>({...p,x:w-p.x});
 const traces=new Set();
 for(const id of ids)for(const d of [1,-1])for(const blocked of [false,true])for(const alt of [false,true]){
  const a=d===1?a0:b0,b=d===1?b0:a0;
  const s={a,b,w,h,id,d,blocked,alt},flip={...s,a:mirror(a),b:mirror(b),d:-d};
  const counts=[0,0,0,0];
  let trace=[],prev=null;
  for(let step=0;step<=100;step++){
   const p=motion(s,step/100),{x,y,ground,rot,n,scale}=p;
   const diag=id+' '+w+'x'+h+' direction '+d+' step '+step;
   assert([x,y,ground,rot,scale].every(Number.isFinite),diag);
   assert(Number.isInteger(n)&&n>=0&&n<=3,diag);
   counts[n]++;
   assert(scale>=.71&&scale<=1.4,diag);
   assert(x+.5*scale*a.size<=w+.001&&x-.5*scale*a.size>=-.001,diag);
   assert(y<=ground+.001&&ground<=h+.001&&y-scale*a.size>=-.001,diag);
   if(prev)assert(Math.hypot(x-prev.x,y-prev.y)<a.size*.188,diag);
   prev=p;
   if(step===0||step===100){
    assert(Math.abs(x-a.x)+Math.abs(y-a.floor)+Math.abs(rot)+Math.abs(scale-1)<1e-5,diag);
    assert.equal(n,0)
   }
   if(step%10===0){
    const reflected=motion(flip,step/100);
    assert(Math.abs(reflected.x+x-w)<.001,diag);
    assert.equal(reflected.rot,-rot);assert(Math.abs(reflected.y-y)<.001);
    trace.push(x.toFixed(1),y.toFixed(1),rot.toFixed(2))
   }
   if(step===59){
    assert.equal(n,3,diag);
    if(rush.has(id)){
     const gap=Math.abs(x-b.x);
     if(!blocked)assert(gap<.76*(a.size+b.size)*.5,diag);
     else assert(gap+.001>=Math.abs(motion({...s,blocked:false},.59).x-b.x),diag)
    }
   }
  }
  assert(counts.every(n=>n>=10));
  if(!alt&&!blocked&&d===1)traces.add(trace.join(','))
 }
 assert.equal(traces.size,ids.length)
}
for(const [w,h] of [[320,346],[390,672],[430,734]]){
 check(w,h,[.28,.89,.54,.47],[.725,.57,.51,.39]);
 check(w,h,[.275,.95,.53,.44],[.731,.57,.51,.43])
}
for(const [w,h] of [[740,246],[1363,785],[960,700],[1920,925]]){
 check(w,h,[.285,.95,.39,.6],[.72,.78,.36,.54]);
 check(w,h,[.29,.95,.42,.57],[.71,.78,.4,.59])
}
for(const [w,h] of [[694,269],[868,310]])check(w,h,[.38,.92,.24,.77],[.625,.81,.23,.72]);
console.log('22 signature paths passed on both sides, raised and regular, blocked and direct, across 16 arena and campaign layouts.')

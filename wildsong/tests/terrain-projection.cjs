'use strict';
// The ground is one joined sheet drawn as horizontal strips. Every strip must
// land where the camera says, with no seam between strips and no lost edge.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'..','horizon.js'),'utf8').split('// Treat the strings')[0];
let strips=[],joined=[];
const ctx=vm.createContext({console,Math,assert,camX:32,camY:42,unit:40,innerWidth:390,innerHeight:844,dpr:2,wideView:false,onMainland:()=>true,c:{drawImage(){}},document:{createElement(){
 const el={getContext(){return {drawImage(source,...args){(args.length===8?strips:joined).push({source,args})}}}};return el
}}});
vm.runInContext(code,ctx);
const camera=vm.runInContext('coastlineCamera',ctx),px=58,span=10;
const tiles=new Map(),get=(x,y)=>{const key=x+','+y;if(!tiles.has(key))tiles.set(key,{key,x,y,width:px*span,height:px*span});return tiles.get(key)};
const laid=new Map();let total=0,walked=0;
for(const [w,h] of [[320,568],[390,844],[430,932],[844,390],[1024,768],[1363,936]]){
 for(const [x,y] of [[12.31,41.57],[32,42],[41.2,42],[52.9,65.1],[52.9,71.4],[128.8,85.7]]){
  Object.assign(ctx,{innerWidth:w,innerHeight:h,unit:camera.measure(w,h),camX:x,camY:y});
  const v=camera.view(),d=Math.min(2.1,ctx.dpr,Math.sqrt(2550000/(w*h)));strips=[];joined=[];v.ground(get,span,px);
  const at=[w,h,x,y].join();
  // Every section sits in its own place in the wrap-around sheet; the first
  // row and column are repeated past the far edge.
  for(const {source,args} of joined){assert.deepEqual(args.slice(2),[580,580],at);const key=args[0]+','+args[1];laid.set(key,source)}
  assert(strips.length>60,at);
  // What the sheet holds at a source point must be the ground asked for there.
  const holds=(u,a)=>{const s=laid.get(Math.floor(u/580)*580+','+Math.floor(a/580)*580);return s&&[s.x+(u%580)/px,s.y+(a%580)/px]};
  
  strips.forEach(({args:[u,a,uw,ah,l,sy,dw,dh]},i)=>{
   const before=i&&strips[i-1].args,same=before&&before[5]===sy;
   if(same){assert(Math.abs(l-before[4]-before[6])<1e-6,'the two halves meet '+at);assert(l===Math.round(l),'on a whole pixel '+at)}
   else if(i)assert.equal(sy,before[5]+before[7],'no seam '+at);
   const v0=v.row(sy/d),v1=v.row((sy+dh)/d),s=v.scale((v0+v1)/2);
   for(const [src,out] of [[u+.001,l],[u+uw-.001,l+dw]]){const g=holds(src,a+ah/2);assert(g,'painted ground '+at);
    assert(Math.abs((v.mid+(g[0]-.5-v.cx)*s)*d-out)<.05,'side edges '+at);
    assert(Math.abs(g[1]-.5-(v0+v1)/2)<.02||sy+dh>=Math.ceil(h*d)-12,'depth '+at)}
   assert(Math.abs(ah-(v1-v0)*px)<1e-6||sy+dh>=Math.ceil(h*d)-12,'whole strip '+at);
   const next=strips[i+1]?.args,ends=!next||next[5]!==sy;
   if(!same)assert(l<=1,'reaches the left '+at);if(ends)assert(l+dw>=Math.ceil(w*d)-1,'reaches the right '+at)
  });
  const last=strips.at(-1).args;assert(last[5]+last[7]>=Math.ceil(h*d)-1,'reaches the bottom '+at);
  total+=strips.length;strips=[];joined=[];camera.view().ground(get,span,px);assert.equal(strips.length+joined.length,0,'a still camera draws nothing new')
 }
}
console.log('36 camera positions: '+total+' strips, no seams, exact edges.');

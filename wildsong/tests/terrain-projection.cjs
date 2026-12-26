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
let total=0;
for(const [w,h] of [[320,568],[390,844],[430,932],[844,390],[1024,768],[1363,936]]){
 for(const [x,y] of [[12.31,41.57],[32,42],[52.9,65.1],[128.8,85.7]]){
  Object.assign(ctx,{innerWidth:w,innerHeight:h,unit:camera.measure(w,h),camX:x,camY:y});
  const v=camera.view(),d=Math.min(2.1,ctx.dpr,Math.sqrt(2550000/(w*h)));strips=[];joined=[];v.ground(get,span,px);
  const at=[w,h,x,y].join();
  if(joined.length){ // Every section sits in its own place in the sheet.
   const x0=Math.min(...joined.map(j=>j.source.x)),y0=Math.min(...joined.map(j=>j.source.y));ctx.origin=[x0,y0];
   for(const {source,args} of joined)assert.deepEqual(args,[(source.x-x0)*px,(source.y-y0)*px,span*px,span*px],at)
  }
  const [x0,y0]=ctx.origin;assert(strips.length>60,at);
  strips.forEach(({args:[u,a,uw,ah,l,sy,dw,dh]},i)=>{
   if(i)assert.equal(sy,strips[i-1].args[5]+strips[i-1].args[7],'no seam '+at);
   const v0=v.row(sy/d),v1=v.row((sy+dh)/d),s=v.scale((v0+v1)/2);
   for(const [src,out] of [[u,l],[u+uw,l+dw]])assert(Math.abs((v.mid+(x0-.5+src/px-v.cx)*s)*d-out)<1e-6,'side edges '+at);
   if(a>0&&a+ah<1e9)assert(Math.abs(a-(v0+.5-y0)*px)<1e-6,'depth '+at);
   assert(l<=1&&l+dw>=Math.ceil(w*d)-1,'reaches both sides '+at)
  });
  const last=strips.at(-1).args;assert(last[5]+last[7]>=Math.ceil(h*d)-1,'reaches the bottom '+at);
  total+=strips.length;strips=[];joined=[];camera.view().ground(get,span,px);assert.equal(strips.length+joined.length,0,'a still camera draws nothing new')
 }
}
console.log('24 camera positions: '+total+' strips, no seams, exact edges.');

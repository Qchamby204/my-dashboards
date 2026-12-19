'use strict';
// Compare every projected strip to the original renderer, including
// exact source coordinates, draw order and fractional camera positions.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'..','horizon.js'),'utf8').split('// Treat the strings')[0];
const projected=[];
const ctx=vm.createContext({console,Math,assert,camX:32,camY:42,unit:40,innerWidth:390,innerHeight:844,dpr:2,wideView:false,onMainland:()=>true,c:{drawImage(){}},document:{createElement(){
 const el={getContext(){return {drawImage(source,...args){if(args.length===8)projected.push({source,args})}}}};return el
}}});
vm.runInContext(code,ctx);
const camera=vm.runInContext('coastlineCamera',ctx),clamp=(low,x,high)=>Math.max(low,Math.min(x,high));
const tiles=new Map(),get=(x,y)=>{const key=x+','+y;if(!tiles.has(key))tiles.set(key,{key,width:480,height:480});return tiles.get(key)};
function expected(v,dpr){
 const {cx,w,h,edge,top,bottom,mid,row,scale}=v,span=10,px=48,d=Math.min(1.65,dpr,Math.sqrt(2550000/(w*h))),pw=Math.ceil(w*d),ph=Math.ceil(h*d),limit=Math.max(2,Math.round(4*d));
 const out=[];
 for(let y=Math.floor((top+.5)/span)*span;y<bottom+.5;y+=span){
  const dx=mid/scale(Math.max(top,y-.5))+1;
  for(let x=Math.floor((cx+.5-dx)/span)*span;x<cx+.5+dx;x+=span){
   const start=Math.max(Math.floor(edge*d)-1,Math.round(v.Y(y-.5)*d)),end=Math.min(ph,Math.round(v.Y(y+span-.5)*d));
   for(let sy=start;sy<end;sy+=limit){
    const ey=Math.min(end,sy+limit),v0=row(sy/d),v1=row(ey/d),s=scale((v0+v1)/2),l=Math.round((mid+(x-.5-cx)*s)*d),r=Math.round((mid+(x-.5+span-cx)*s)*d);
    if(r<=0||l>=pw)continue;
    const a=clamp(0,(v0+.5-y)*px,span*px-.05),b=clamp(a+.05,(v1+.5-y)*px,span*px);
    out.push([x+','+y,0,a,480,b-a,l,sy,r-l,ey-sy]);
   }
  }
 }
 return out
}
function actual(){return projected.map(({source,args})=>[source.key,...args])}
let old=0,now=0;
for(const [w,h] of [[320,568],[390,844],[430,932],[844,390],[1024,768],[1363,936]]){
 for(const [x,y] of [[12.31,41.57],[32,42],[52.9,65.1],[128.8,85.7]]){
  Object.assign(ctx,{innerWidth:w,innerHeight:h,unit:camera.measure(w,h),camX:x,camY:y});
  const v=camera.view();projected.length=0;v.ground(get,10,48);
  const prev=expected(v,ctx.dpr);assert.deepEqual(actual(),prev,'exact strip edges '+[w,h,x,y]);
  old+=prev.length;now+=projected.length;
  const n=projected.length;camera.view().ground(get,10,48);assert.equal(projected.length,n,'stationary plate reuse');
 }
}
assert.equal(now,old,'identical number of original-resolution strip draws');
console.log('24 exact projected configurations: all '+old+' strip coordinates, source tiles and draw order preserved.');

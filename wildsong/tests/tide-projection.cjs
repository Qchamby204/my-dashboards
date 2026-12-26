'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'..','terrain-detail.js'),'utf8');
const code=src.slice(src.indexOf(' function tide('),src.indexOf(' function draw(t,X,Y,u,current,view){'));
// Keep the pre-optimization drawing commands as an independent oracle.
const oracle=` function original(t,X,Y,base,left,top,right,bottom,view){
  const u=base;
  const i=S.i,light=palettes[i][5];
  c.save();c.lineCap='round';c.strokeStyle=light;c.lineWidth=.037*u;
  for(let y=Math.floor(top);y<=bottom;y++)for(let x=Math.floor(left);x<=right;x++){
   if(terrain(x,y)!=='~')continue;
   const u=view?view.scale(y):base;
   if(view&&(X(x,y)<-u||X(x,y)>innerWidth+u))continue;
   const r=rd(x+2,y-9),w=t*.0017+r*33;
   const a=X(x,y)+Math.sin(w)*u*.15,b=Y(y)+Math.cos(w*.87)*u*.08;
   if(i!==2&&r<.061&&terrain(x-1,y)==='~'&&terrain(x+1,y)==='~')shoal(a+Math.sin(w*.44)*u*.53,b,u,w*.44);
   const pulse=Math.max(0,Math.sin(w*1.6));
   if(i!==2){c.globalAlpha=.13+pulse*.42;
   c.beginPath();c.moveTo(a-u*.2,b);c.quadraticCurveTo(a,b-u*.07,a+u*.17,b);c.stroke();
   c.beginPath();c.moveTo(a+u*.05,b+u*.08);c.lineTo(a+u*.16,b+u*.08);c.stroke()}
   if(r>.73&&pulse>.1){
    c.globalAlpha=pulse*.91;const s=u*.15*pulse;
    c.fillStyle=light;c.beginPath();c.moveTo(a,b-s);c.lineTo(a+s*.17,b-s*.15);c.lineTo(a+s,b);c.lineTo(a+s*.15,b+s*.12);
    c.lineTo(a,b+s);c.lineTo(a-s*.15,b+s*.12);c.lineTo(a-s,b);c.lineTo(a-s*.17,b-s*.15);c.fill()
   }
   c.globalAlpha=1
  }
  c.restore()
 }
`;
const commands=[];let projections=0,scales=0,reads=0;
const context=vm.createContext({stand:()=>context.S.i,console,innerWidth:390,S:{i:0},palettes:Array.from({length:8},()=>[0,0,0,0,0,'#ffffff']),
 terrain(x,y){reads++;return ((x*x+y*3)%13+13)%13<6?'~':':'},rd(x,y){return ((Math.sin(x*19.3+y*5.1)*9237)%1+1)%1},shoal(...a){commands.push(['shoal',...a])},
 c:new Proxy({}, {get:(o,k)=>(...a)=>commands.push([k,...a]),set:(o,k,v)=>{commands.push([k,v]);return true}})});
vm.runInContext(oracle+code,context);
let before=0,after=0,oldScale=0,newScale=0,draws=0;
for(let i=0;i<8;i++)for(const [w,h] of [[390,844],[844,390]])for(const perspective of [false,true])for(const t of [0,1180,8533]){
 context.S.i=i;context.innerWidth=w;
 const unit=37,cx=18.3+i*7,cy=42.8-i,scale=y=>{scales++;return unit/Math.max(.202,1-(y-cy)*.009)},
 X=(x,y)=>{projections++;return w/2+(x-cx)*(perspective?unit/Math.max(.202,1-(y-cy)*.009):unit)},Y=y=>h/2+(y-cy)*unit;
 const view=perspective?{scale}:null,args=[t,X,Y,unit,cx-15,cy-17,cx+15,cy+13,view];
 projections=scales=0;commands.length=0;context.original(...args);const expected=commands.slice();before+=projections;oldScale+=scales;
 projections=scales=0;commands.length=0;context.tide(...args);assert.deepEqual(commands,expected,'identical canvas commands '+[i,w,h,perspective,t]);after+=projections;newScale+=scales;draws+=commands.length;
}
assert(after<before);assert(newScale<oldScale);console.log('96 exact tide command sequences: '+JSON.stringify({before,after,oldScale,newScale,draws}));

// Exercise the actual perspective projection, including very wide far bounds,
// negative water coordinates, portrait/landscape and fractional camera centres.
const cameraSrc=fs.readFileSync(path.join(__dirname,'..','horizon.js'),'utf8').split('// Treat the strings')[0];
vm.runInContext(cameraSrc,context);
const camera=vm.runInContext('coastlineCamera',context);
let oldReads=0,newReads=0,oldProjection=0,newProjection=0,cases=0;
for(let i=0;i<8;i++)for(const [width,height] of [[320,568],[390,844],[430,932],[844,390],[1024,768]])for(const [cx,cy] of [[-2.75,1.2],[32.19,42.98],[128.8,85.7]])for(const t of [0,8533]){
 context.S.i=i;context.innerWidth=width;
 const view=camera.optics(width,height,camera.measure(width,height),cx,cy);
 const origX=view.X;view.X=(x,y)=>{projections++;return origX(x,y)};
 const args=[t,view.X,view.Y,view.unit,view.left,view.top,view.right,view.bottom,view];
 reads=projections=0;commands.length=0;context.original(...args);const expected=commands.slice();oldReads+=reads;oldProjection+=projections;
 reads=projections=0;commands.length=0;context.tide(...args);assert.deepEqual(commands,expected,'exact perspective row clip '+[i,width,height,cx,cy,t]);newReads+=reads;newProjection+=projections;cases++;
}
assert(newReads<oldReads);assert(newProjection<oldProjection);
console.log(cases+' exact real-camera wave sequences: '+JSON.stringify({oldReads,newReads,oldProjection,newProjection}));

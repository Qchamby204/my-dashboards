// Run with node tests/terrain-detail.cjs. Exercise the real canvas drawing
// branches without requiring a browser, WebP decoder or the release packs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const noop = () => {};
const frames = [];
const images = [];
const drawnSheets = new Set();
let created = 0;
class Path {
 moveTo() {}
 quadraticCurveTo() {}
 closePath() {}
}
class Art {
 constructor() {
  this.complete=false;
  this.naturalWidth=0;
  images.push(this);
 }
}
function surface(main=false) {
 const gradient = () => ({addColorStop: noop});
 const z = new Proxy({
  createRadialGradient: gradient,
  createLinearGradient: gradient,
  drawImage(image,x,y,w,h,...dst) {
   if(image.src?.startsWith('land/')){
    drawnSheets.add(image.src);
    assert(x>=0&&x+w<=image.naturalWidth&&y>=0&&y+h<=image.naturalHeight,image.src);
    assert(dst.length===4&&dst.every(Number.isFinite));
   }
   if(main)frames.push([image.id,x,y,w,h]);
  },
  moveTo(x,y) { if(main)frames.push(["move",x,y]); },
  ellipse(...args) {
   if(main)frames.push(['ellipse',...args]);
   assert(args.every(Number.isFinite));
  }
 },{get:(o,k)=>o[k]??noop});
 return {id:++created,getContext:()=>z};
}
const context = {
 Image:Art,Path2D:Path,document:{createElement:()=>surface()},c:surface(true).getContext(),
 climates:Array.from({length:8},()=>['grass',0,0,'road','water']),
 townArt:{},coastPattern:()=>null,regionalArt:()=>null,coastHour:()=>1,
 landmarks:[],trees:[{x:6,y:2,obj:6,w:2,h:2}],harbourRose:noop,paintDistricts:noop,
 harbourPaving:noop,bellCoast:()=>false,keyCoast:()=>false,cinderCoast:()=>false,atFern:()=>false,
 islandPlans:Array.from({length:8},()=>[[4,6],[1,2],[5,2],[8,1],[9,4]]),
 south:()=>4,S:{i:0},camX:4,camY:5,innerWidth:320,innerHeight:400,
 dirs:[[0,1],[-1,0],[0,-1],[1,0]],R:32,rd:(x,y)=>Math.abs(Math.sin(5*x+7*y)),
 terrain(x,y) {
  if(x===4&&y<=3)return '=';
  if(y<3||x<0||x>16||y>8)return '~';
  if(x===5&&y===5)return '~';
  return x===4||y===6?':':'.';
 }
};
const source=fs.readFileSync(path.join(__dirname,'..','terrain-detail.js'),'utf8');
const landscape=vm.runInNewContext(source+'\nislandLandscape',context);
const u=36,X=x=>Math.round(160+(x-context.camX)*u),Y=y=>Math.round(200+(y-context.camY)*u);
const draw=(ground,time=0)=>{
 frames.length=0;
 landscape.draw(time,X,Y,u,ground);
 return frames.slice();
};
for(let i=0;i<8;i++){
 context.S.i=i;
 const before=JSON.stringify(context.S);
 const ground={};
 const first=draw(ground);
 const initialCount=created;
 assert(first.length>0);
 assert.deepEqual(draw(ground),first,'Stationary frames should be stable');
 assert.notDeepEqual(draw(ground,1500),first,'Water should move over time');
 assert.equal(created,initialCount,'Visible sections should be reused');
 assert.equal(JSON.stringify(context.S),before,'Rendering changed the save');
 for(const item of images){
  item.complete=true;
  item.naturalWidth=item.src==='land/blooms.webp'?768:item.src.startsWith('land/')?1024:512;
  item.naturalHeight=item.src==='land/inlays.webp'?512:item.naturalWidth
 }
 if(i===0)assert.notDeepEqual(draw(ground),first,'Finished art should replace the fallback');
 assert.notDeepEqual(draw({}),first,'A replacement map should rebuild the sections');
 landscape.release();
}
assert.equal(new Set(images.map(im=>im.src).filter(name=>name.startsWith('architecture/'))).size,8,'All regional ground swatches should load');
assert.deepEqual([...drawnSheets].sort(),['land/blooms.webp','land/inlays.webp','land/surfaces.webp']);
assert.equal(images.length,11,'Load each swatch and sheet only once');
const ground={},initial=draw(ground);
for(let j=0;j<15;j++){context.camX+=20;draw(ground)}
context.camX=4;
assert.notDeepEqual(draw(ground),initial,'Long journeys should evict old terrain sections');
console.log('Eight island landscapes, water, still frames, texture loads and cache eviction passed.');

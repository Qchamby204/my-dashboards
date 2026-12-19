'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const context=vm.createContext({assert,console,tx:0,ty:0});
 // Compare indexed selection to the original linear filter and stable draw
 // order with fractional placements, both lenses, zoom and screen sizes.
 const code=read('islands.js').split('let sceneryIndex;')[1].split('function renderMap')[0];
 vm.runInContext('let sceneryIndex;'+code+`
 let seed=7;
 const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 let source=Array.from({length:4200},(_,id)=>({id,x:rnd()*155,y:Math.round(rnd()*109*4)/4,w:1+rnd()*3}));
 function compare(view,u,w,h){
  const expected=source.filter(p=>view?view.visible(p.y)&&Math.abs(p.x-tx)<w/(view.scale(p.y)*2)+p.w+1:Math.abs(p.x-tx)*u<w/2+u*3&&Math.abs(p.y-ty)*u<h/2+u*4).sort((a,b)=>a.y-b.y);
  assert.deepEqual(visibleScenery(source,view,u,w,h).map(p=>p.id),expected.map(p=>p.id));
 }
 for(let i=0;i<150;i++){
  tx=rnd()*155;ty=rnd()*109;
  const w=i%2?390:844,h=i%2?844:390,u=20+rnd()*75;
  const view={top:ty-14,bottom:ty+10,visible(y){return y>=this.top-.48&&y<=this.bottom+6.2},scale:y=>u/Math.max(.202,1-(y-ty)*.009)};
  compare(view,u,w,h);compare(null,u,w,h);
 }
 source.push({id:4200,x:tx,y:ty,w:2});compare(null,40,390,844);
 source=[{id:0,x:tx,y:ty,w:1}];compare(null,40,390,844);
 console.log('300 exact scenery selections and order; board replacement and appended scenery passed.');
 `,context)

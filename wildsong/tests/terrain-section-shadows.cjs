'use strict';
// Every shadow must retain the exact actor, bounds and original draw order.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=read('terrain-detail.js');
const code=src.slice(src.indexOf(' function indexSectionActors'),src.indexOf(' function section('));
const ctx=vm.createContext({console,assert,performance,span:10});
vm.runInContext(code,ctx);
function compare(source){
 const index=ctx.indexSectionActors(source),orig=(p,x,y)=>!(p.x<x-p.w-1||p.x>x+10+p.w||p.y<y-p.h-1||p.y>y+10+p.h);
 let before=0,after=0,verified=0,sections=0;
 for(let y=-20;y<=140;y+=10)for(let x=-20;x<=180;x+=10){
  const actual=index.get(x+','+y)||[],expected=source.filter(p=>orig(p,x,y));
  const matching=Array.from(actual).filter(p=>orig(p,x,y));
  assert.deepEqual(matching,expected,'exact shadow draw order at '+x+','+y);
  before+=source.length;after+=actual.length;verified+=matching.length;sections++;
 }
 return {before,after,verified,sections};
}
let seed=7;const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const synthetic=Array.from({length:4200},(_,id)=>({id,x:rnd()*155,y:rnd()*109,w:1+rnd()*3,h:1+rnd()*6}));
for(const p of [{x:0,y:0,w:1,h:1},{x:21,y:21,w:11,h:11},{x:10.1,y:19.9,w:.1,h:9.9},{x:-.1,y:-.1,w:.1,h:.1}])synthetic.push(p);
const s=compare(synthetic);assert(s.after<s.before/10);console.log('Fractional, negative, boundary and oversized shadow candidates:',JSON.stringify(s));
// Exercise actual generated boards without requesting artwork or touching a real save.
const nodes={},storage=new Map();
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(){},append(){},getContext(){return this},fillRect(){},drawImage(){},remove(){},animate(){return {}},querySelector(){return this}});
const game=vm.createContext({console,assert,performance,setTimeout:f=>f(),clearTimeout(){},innerWidth:390,innerHeight:844,devicePixelRatio:2,document:{getElementById:id=>nodes[id]??=element(),createElement:element},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(file),game,{filename:file});
const boards=vm.runInContext(`(()=>{paint=()=>({getContext:()=>({fillRect(){}})});renderMap=()=>{};sizeMap=()=>{};motionLow=true;Math.random=()=>.61;choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();S.flags.firstWild=S.flags.taught=true;S.crests=8;const out=[];for(let i=0;i<8;i++){travel(i);while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();out.push([...landmarks,...trees].filter(p=>!p.who&&!p.mon&&!p.legend&&p.obj!==8));}return out})()`,game);
let totals={before:0,after:0,verified:0,sections:0};
for(let i=0;i<8;i++){const source=Array.from(boards[i]);assert(source.every(p=>[p.x,p.y,p.w,p.h].every(Number.isFinite)),'Generated shadow dimensions on island '+i);const r=compare(source);for(const k in totals)totals[k]+=r[k];console.log('Island '+i,JSON.stringify({...r,actors:source.length}));}
assert(totals.after<totals.before/10);console.log('All eight actual island boards: '+JSON.stringify(totals));

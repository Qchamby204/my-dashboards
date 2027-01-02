// Undermere: the ground, the three holes, the lifts, the thefts, the work and the list.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const pre=`
import assert from 'node:assert/strict'
import {mendUnder,treasures,blindFish,ways,tally as underTally,today} from './undermere.js'
import {open as floorAt,route as wayThere,places,passes,lifts,seams,shoals,lake} from './underland.js'
import {mend} from './saves.js'
const noop=()=>{};console.warn=noop
const list={add:noop,remove:noop,toggle:noop,contains:()=>false}
const stub=()=>({innerHTML:'',textContent:'',style:{},classList:list,hidden:true,childNodes:[],getContext:noop,append:noop,remove:noop,insertAdjacentHTML:noop})
function fakedoc(){return {createElement:stub,querySelector:stub}}
var document=fakedoc();globalThis.document=document;globalThis.innerHeight=390;globalThis.innerWidth=844
`.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const run=`
muted=true;let said=[];dialog=(a,b)=>{said.push([a,b])};sting=noop;notify=noop;announce=noop;uiTick=noop;save=noop;results=noop;refreshUI=()=>{restat()};floatAt=noop;flash=noop;let fell=false;defeatedPanel=()=>{fell=true}
worldScene=new T.Scene();stepWorld=buildWorld(worldScene);camera=new T.PerspectiveCamera(54,2,.11,420);scene=worldScene
let seed=823
Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
function hero(cls,level=30){
 stopScene();run=null
 p=initGear({cls,level,spec:0,race:0,name:'Test',x:-270,z:120,angle:Math.PI,trial:true,timers:{},found:[],picked:[],progress:Array(8).fill(8),zones:[0],rares:[],bosses:[],completed:[],wins:{},gold:0,xp:0,kills:0,played:0,floors:0,legend:0,scouted:[]})
 for(const slot of slots.slice(0,8))p.gear[slot]=give(p,{slot,level,rarity:2})
 fight.reset();restat();p.hp=st.maxHp;makePlayer();populate();setUI('play');screen='';death=false;fell=false;frame=0;auto=0;castLock=0;cooldown.fill(0)
}
const push=(x,z)=>{const l=Math.hypot(x,z)||1,a=Math.atan2(x,z)+yaw;stick.x=Math.sin(a);stick.z=Math.cos(a)}
let off=0
function step(){frame++;t+=.05;run?.tick(t,camera);stepPlay(.05);assert(Number.isFinite(p.hp+p.x+p.z))}
const inHollow=()=>Math.hypot(p.x+13,p.z+50)<18.6
// --- The ground: every place, lift, seam, shoal and treasure can be walked to from every other ---
{const seen=new Set,key=(x,z)=>x+','+z,list=[[0,44]];seen.add(key(0,44));assert(floorAt(0,44));while(list.length){const [x,z]=list.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=z+b;if(!seen.has(key(u,v))&&floorAt(u,v)){seen.add(key(u,v));list.push([u,v])}}}
 const reach=(x,z,r,what)=>assert([...seen].some(k=>{const [a,b]=k.split(',');return Math.hypot(a-x,b-z)<r}),what+' is out of reach')
 for(const [n,x,z] of places)reach(x,z,3,n);for(const [x,z] of lifts)reach(x,z,2.2,'a lift');for(const s of seams)reach(s[2],s[3],1.6,s[0]+s[1]);for(const [x,z] of [[-21.5,-47.5],[-3,-52.5],[-16.5,-45]])reach(x,z,1.2,'a treasure')
 const spots=[...places.map(a=>({x:a[1],z:a[2]})),{x:0,z:18},{x:0,z:-18},{x:18,z:0}].map(o=>{for(let r=0;r<6;r+=.5)for(let k=0;k<12;k++){const q={x:o.x+Math.sin(k)*r,z:o.z+Math.cos(k)*r};if(floorAt(q.x,q.z))return q}})
 for(const a of spots)for(const b of spots){const q={...a};let n=0;while(Math.hypot(q.x-b.x,q.z-b.z)>1&&n++<900){const v=wayThere(q,b)||b,d=Math.hypot(v.x-q.x,v.z-q.z)||1,s=Math.min(.35,d);q.x+=(v.x-q.x)/d*s;q.z+=(v.z-q.z)/d*s}assert(n<900,'no way from '+JSON.stringify(a)+' to '+JSON.stringify(b)+', stuck at '+[q.x,q.z])}}
// --- The holes: on open floor behind the secret wall, shut until level 40, and only three of them ---
for(const {i,hole} of ways)for(const lv of [39,44]){hero(0,lv);p.zones=[0,1,2,3,4,5,6,7];run={i,mode:'Dungeon',tier:1,solo:true,home:{x:p.x,z:p.z,angle:0},traits:{}};enterDelve();const c=run.crawl;p.x=hole[0];p.z=hole[1];assert(c.free(p.x,p.z),'the hole in '+land[i]+' is inside something');step()
 const u=c.use();assert(u,'nothing to do at the hole in '+land[i]);if(lv<40){assert.equal(u.prompt,'Look through the boards');u.act();assert(!p.under);leaveRun(false);continue}
 assert.equal(u.prompt,'Climb down');u.act();assert(run.deep,'not in Undermere');assert.deepEqual(p.under.ways,[i]);assert(run.crawl.free(p.x,p.z));assert.equal(zoneAt(run.home.x,run.home.z),i)
 // Up again by another lift, then down by it.
 const k=(ways.findIndex(w=>w.i===i)+1)%3;p.x=run.crawl.entry.x;p.z=run.crawl.entry.z;[p.x,p.z]=lifts[k].map(v=>v*.97);const up=run.crawl.use();
 p.level=44;if(levels[ways[k].i]<=44){assert.match(up.prompt,/^Ride up/);up.act();assert.equal(run,null);assert.equal(here(),ways[k].i);assert.equal(p.under.ways.length,2);const e=entities.find(e=>e.lift&&e.i===ways[k].i);assert(e,'no lift in the world');assert(dist(e,p)<1);assert(allowed(p.x,p.z));e.use();assert(run.deep)}else{assert.match(up.prompt,/Locked/);up.act();assert(run)}
 leaveRun(false)}
hero(0,60);run={i:3,mode:'Dungeon',tier:1,solo:true,home:{x:p.x,z:p.z,angle:0},traits:{}};enterDelve();leaveRun(false)
// --- Rules ---
{const q={level:50,gold:0,zones:[0,1,2,3,4,5,6],craft:undefined};mendUnder(q);assert(!q.under);for(const bad of [3,[],{ways:[2,2,9],took:['bell','spoon'],fish:{anna:-3,bishop:7000,x:4},day:'z'}]){const h={under:bad};mendUnder(h);assert(h.under.ways.length<2&&h.under.took.length<2&&!h.under.fish.anna)}
 for(const text of [...treasures,...blindFish])assert(!/—/.test(text.n+text.say))}
// --- Stealing: careful hands get everything, and somebody who runs wakes it ---
function creep(to,careful){let n=0;while(Math.hypot(p.x-to.x,p.z-to.z)>1.2&&n++<5000&&!fell){const c=run.crawl;if(careful&&inHollow()&&(c.hush)){stick.x=stick.z=0}else{const v=c.steer(p,to)||to;push(v.x-p.x,v.z-p.z)}step();if(!careful&&c.awake)return true}stick.x=stick.z=0;return n<5000}
if(process.argv[2]!=="fights"){hero(3,44);p.zones=[0,1,2,3,4,5,6,7];p.under={ways:[2],took:[],fish:{},day:0,woke:0,done:false};enterUnder(0);for(const e of entities)if(e.enemy)e.wait=1e9
 for(let k=0;k<4;k++){if(k===3){assert(!run.crawl.loot,"gold on the day of a theft");leaveRun(false);p.under.day=0;enterUnder(0);for(const e of entities)if(e.enemy)e.wait=1e9}const c=run.crawl,a=c.loot;assert(a,'nothing to take');const gold=p.gold;assert(creep({x:-8,z:-29},true),'never reached the Hollow, at '+[p.x,p.z]);assert(creep(a,true));assert(!c.awake,'a careful thief woke it');let u=c.use();assert.match(u.prompt,/slowly/);u.act();assert(c.held);assert(creep({x:-8,z:-28},true));step();assert(!c.held&&!c.awake,'it woke on the way out');assert(p.gold>gold);if(k<3)assert.equal(p.under.took.length,k+1);else assert(!c.loot,'gold twice in one day')}
 assert(p.tints.includes(45));assert.equal(have(p,'ore',7),12);assert.equal(p.marks,3)
 creep({x:-8,z:-40},true);for(let k=0;k<400&&!run.crawl.awake;k++){const q=Math.sin(k*.5);push(q,1e-3);step()}assert(run.crawl.awake,'it slept through a dance');assert.equal(p.under.woke,1);while(held())step()
 let low=1;const hp=()=>{low=Math.min(low,p.hp/st.maxHp)};let n=0;while(inHollow()&&n++<600){push(-7.5-p.x,-29-p.z);step();hp()}assert(!fell&&!inHollow(),'nobody gets out alive');console.log('ran for it with',Math.round(low*100)+'% health');for(let k=0;k<200;k++){stick.x=stick.z=0;step()}assert(!run.crawl.awake,'it never goes back to sleep')
 // --- Work: seams and shoals answer, and give two ---
 for(const k of ['mine','herb','fish'])craft(p).xp[k]=2e7;t+=60;aggro=0
 for(const [kind,poi] of [['mine','supply'],['herb','supply'],['fish','shoal']]){const e=entities.find(e=>e.skill===kind&&e.poi===poi&&e.i===7),k=craftSkills[kind].kind,before=have(p,k,7);creep({x:e.x*(poi==='shoal'?1.55:1)+(poi==='shoal'?0:1.6),z:e.z*(poi==='shoal'?1.55:1)+1},true);updateNear();work(e);for(let n=0;n<900&&have(p,k,7)<before+2;n++)step();assert(have(p,k,7)>=before+2,'no '+kind+' down here: '+[p.x,p.z,!!harvest.job,t<aggro]);assert.equal((have(p,k,7)-before)%2,0);harvest.stop();trip=null}
 for(let k=0;k<4000;k++)if(underTally(p).fish<3)blind(p);assert.equal(underTally(p).fish,3);p.under.ways=[2,4,6];underDone();assert(p.under.done&&p.tints.includes(46));const g=p.gold;underDone();assert.equal(p.gold,g,'paid twice');assert.match(underCard(p),/Ways 3 of 3/)
 const copy=mend(JSON.parse(JSON.stringify(p)));assert.deepEqual(copy.under,p.under);leaveRun(false)}
// --- The people who live there can be beaten, and find their way round the lake ---
const classlist=process.argv[3]?[+process.argv[3]]:[0,2,4];if(process.argv[2]!=="theft")for(const cls of classlist){hero(cls,44);p.under={ways:[4],took:[],fish:{},day:0,woke:0,done:false};p.zones=[0,1,2,3,4];enterUnder(1);const gang=entities.filter(e=>e.mates==='street');gang[0].active=true;let n=0,low=1;const s0=t;while(gang.some(e=>!e.dead&&!e.wait&&e.hp>0)&&!fell&&n++<4000){const foe=gang.filter(e=>!e.dead&&!e.wait&&e.hp>0).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(!target||target.dead||target.wait){select(foe);cast(0)}const k=target?fight.suggest():0;if(k&&t>=castLock)cast(k);if(cooldown[4]<=t&&p.hp<st.maxHp*.5)cast(4);const z=near.find(e=>e.zone&&dist(e,p)<20);if(z){const o=z.zone.position,s=z.pattern===2?-1:1;if(cooldown[5]<=t)cast(5);if(Math.hypot(p.x-o.x,p.z-o.z)<6||s<0)push(s*(p.x-o.x)||1,s*(p.z-o.z));else stick.x=stick.z=0}else if(dist(p,foe)>7){const v=run.crawl.steer(p,foe)||foe;push(v.x-p.x,v.z-p.z)}else stick.x=stick.z=0;step();low=Math.min(low,p.hp/st.maxHp)}
 assert(!fell&&n<4000,classes[cls]+' loses to the street at '+[p.x,p.z,fell,n,low,gang.map(e=>[e.x|0,e.z|0,e.hp,e.max,e.active])]);console.log(classes[cls],'cleared the street in',Math.round(t-s0)+' s, lowest',Math.round(low*100)+'%')
 if(cls===0){const e=entities.find(e=>e.mates==='wood');const q={...e},hunter=e;p.hp=st.maxHp;e.active=true;for(let k=0;k<700&&dist(e,p)>4;k++){chase(e,p,6,.05,2)}assert(dist(e,p)<5,'a hunter is stuck at '+[e.x,e.z])}leaveRun(false)}
console.log('Undermere: the ways down, the lifts, the work, the theft and the list all hold')
`
const start=code.indexOf('const $=')
const data='data:text/javascript;base64,'
try{await import(data+Buffer.from(code.slice(0,start)+pre+code.slice(start)+run).toString('base64'))}catch(e){console.error(e.name+': '+e.message+'\n'+String(e.stack).replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(0,700));process.exitCode=1}

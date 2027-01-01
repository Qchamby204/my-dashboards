// Plays the short Raid: every tier's enemies, and every class alone and with a party.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const pre=`
import assert from 'node:assert/strict'
import {inside} from './keeperfights.js'
import {champions} from './raid.js'
const noop=()=>{}
const list={add:noop,remove:noop,toggle:noop,contains:()=>false}
const stub=()=>({innerHTML:'',textContent:'',style:{},classList:list,hidden:true,childNodes:[],getContext:noop,append:noop,remove:noop,insertAdjacentHTML:noop})
function fakedoc(){return {createElement:stub,querySelector:stub}}
var document=fakedoc();globalThis.document=document;globalThis.innerHeight=390;globalThis.innerWidth=844
`.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const run=`
muted=true;notify=noop;announce=noop;uiTick=noop;save=noop;results=noop;refreshUI=()=>{restat()};floatAt=noop;flash=noop;let fell=false;defeatedPanel=()=>{fell=true}
worldScene=new T.Scene();stepWorld=buildWorld(worldScene);camera=new T.PerspectiveCamera(54,2,.11,420);scene=worldScene
let seed=823
Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
function hero(cls,tier=1){
 stopScene();run=null
 p=initGear({cls,level:60,spec:0,race:0,name:'Test',x:-270,z:120,angle:Math.PI,trial:true,timers:{},found:[],picked:[],progress:Array(8).fill(8),zones:[0],rares:[],bosses:[],completed:[],wins:{},gold:0,xp:0,kills:0,played:0,floors:0,legend:0,scouted:[]})
 p.maxTier=tier;selectedTier=tier;if(tier>1)for(const slot of slots.slice(0,8))p.gear[slot]=give(p,{slot,tier:tier-1})
 fight.reset();restat();p.hp=st.maxHp;makePlayer();populate();setUI('play');screen='';death=false;fell=false;frame=0;auto=0;castLock=0;cooldown.fill(0)
}
const push=(x,z)=>{const l=Math.hypot(x,z)||1,a=Math.atan2(x,z)+yaw;stick.x=Math.sin(a);stick.z=Math.cos(a)}
function step(){frame++;t+=.05;run.tick(t,camera);stepPlay(.05);assert(Number.isFinite(p.hp+p.x+p.z));if(run?.crawl&&!run.crawl.cine)assert(run.crawl.free(p.x,p.z),'hero left the floor at '+[p.x,p.z,run.crawl.floor]);stick.x=stick.z=0}
let low=1
const play1=()=>{low=1;let n=0;const start=t;while(!run.done&&!death&&n++<9000){
 if(!target||target.wait)select(nearestEnemy());const foe=target
 if(foe){const d=dist(foe,p);if(d>range()-.2)push(foe.x-p.x,foe.z-p.z);const k=fight.suggest();if(k&&t>=castLock)cast(k);if(cooldown[4]<=t&&p.hp<st.maxHp*.5)cast(4)}
 // Leave any marked ground.
 for(const e of near)if(e.script?.beats)for(const b of e.script.beats()||[])if(b.state===1&&b.shapes.some(s=>inside(s,p.x,p.z))){let best=null;for(let r=.6;r<9&&!best;r+=.6)for(let a=0;a<16;a++){const x=p.x+Math.sin(a*Math.PI/8)*r,z=p.z+Math.cos(a*Math.PI/8)*r;if(free(x,z)&&!b.shapes.some(s=>inside(s,x,z))){best={x,z};break}}if(best)push(best.x-p.x,best.z-p.z)}
 step();if(!run.done)low=Math.min(low,p.hp/st.maxHp);seen.add(run.wave+':'+near.filter(e=>e.enemy&&!e.wait).map(e=>e.name).sort().join())}return Math.round(t-start)}
dialog=noop
let seen=new Set(),won=0;const line=[]
for(let tier=1;tier<=8;tier++){hero(0,tier);seen=new Set();launch('Raid',true);assert.equal(run.total,4);play1()
 const all=[...seen].join();assert(all.includes(beasts[tier-1])&&all.includes(seconds[tier-1]),'tier '+tier+' met '+all);if(run.done)assert(all.includes(champions[tier-1].name)&&all.includes(keepers[tier-1]))
 line.push('Tier '+tier+(death?' fell in fight '+(run.wave+1):' won')+' '+'lowest '+Math.round(low*100)+'%');leaveRun(false)}
for(let cls=0;cls<9;cls++)for(const solo of [true,false]){hero(cls);launch('Raid',solo);const s=play1(),ok=run.done;assert(ok||death,'the raid hung');won+=+ok;if(ok)assert.equal(p.wins.Raid,1);line.push(classes[cls]+(solo?' solo ':' party ')+(ok?'won':'fell in fight '+(run.wave+1))+' '+'lowest '+Math.round(low*100)+'% '+s+'s');leaveRun(false)}
// A champion can beat a weakened hero. Only the friendly duels on the road end early.
hero(0);launch('Raid',true);{const foe=unit({x:p.x,z:p.z-3,enemy:true,level:60,boss:true,i:0,name:champions[0].name,duel:champions[0]});rollAt=-99;guard=0;p.hp=st.maxHp*.1;for(let n=0;n<40&&p.hp>0;n++){t+=1;damage(foe,p.hp+st.maxHp,true)}assert(p.hp<=0,'a champion could not win')}leaveRun(false)
console.log(line.join('\\n'));assert(won>=13,'only '+won+' of 18 raids won');console.log('Short Raid: '+won+' of 18 won')
`
const start=code.indexOf('const $=')
const data='data:text/javascript;base64,'
await import(data+Buffer.from(code.slice(0,start)+pre+code.slice(start)+run).toString('base64'))

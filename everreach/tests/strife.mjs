// Fights the Battleground: flags, score, soldiers, rivals who come back, winning and losing.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0]
const code=src.replaceAll("from './","from '"+pathToFileURL(resolve('.')).href+'/')
const pre=`
import assert from 'node:assert/strict'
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
// A pilot who goes for the nearest flag that is not theirs and fights whoever is close.
function pilot(){
 const foe=near.filter(e=>e.enemy&&!e.wait&&dist(e,p)<8).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(foe){if(!target||target.wait)select(foe);const k=fight.suggest();if(k&&t>=castLock)cast(k);if(cooldown[4]<=t&&p.hp<st.maxHp*.5)cast(4)}
 else{select(null);const q=run.crawl.target();if(q&&dist(q,p)>2.2)push(q.x-p.x,q.z-p.z)}
 step()
}
const play1=(idle)=>{let n=0;const start=t;while(!run.done&&!death&&n++<12000)idle?(p.hp=st.maxHp,step()):pilot();return Math.round(t-start)}
dialog=noop
// A hero who does nothing loses the field, and is not paid for it.
hero(0);launch('Battleground',true);assert.equal(run.crawl.squad.length,3);assert.equal(friends.filter(f=>!f.pet).length,0)
let s=play1(true);assert(run.done&&run.crawl.score[1]>=100,'an idle hero wins '+run.crawl.score);assert(!p.wins.Battleground);console.log('Idle hero loses',run.crawl.score.map(Math.round).join(' to '),'in',s,'s');leaveRun(false)
let won=0;const line=[]
for(let cls=0;cls<9;cls++)for(const solo of [true,false]){hero(cls);launch('Battleground',solo);s=play1();assert(run.done||death,'the battle hung');const ok=run.done&&run.crawl.score[0]>=100;won+=+ok;if(ok){assert.equal(p.wins.Battleground,1);assert(p.marks>0)}line.push(classes[cls]+(solo?' solo ':' party ')+(death?'fell':run.crawl.score.map(Math.round).join('-'))+' '+s+'s');leaveRun(false);assert.equal(run,null)}
console.log(line.join('\\n'));assert(won>=15,'only '+won+' of 18 battles won')
hero(0,8);launch('Battleground',false);s=play1();console.log('Tier 8',death?'fell':run.crawl.score.map(Math.round).join('-'),s);leaveRun(false)
console.log('Battleground: '+won+' of 18 battles won')
`
const start=code.indexOf('const $=')
const data='data:text/javascript;base64,'
await import(data+Buffer.from(code.slice(0,start)+pre+code.slice(start)+run).toString('base64'))

// The trophy hall: what stands where, what a save may hold, and a walk through the room in the running game. Then the hoods.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import * as H from '../trophyhall.js'
import {initGear} from '../gear.js'
import {mend} from '../saves.js'
import {mounts} from '../mounts.js'
import {hoodFor,bodies} from '../figures.js'
const hero=(o={})=>Object.assign(initGear({cls:0,race:0,she:0,name:'Aren',spec:0,level:60,...o}),{gold:0,zones:[0],completed:[],bosses:[],rares:[],played:0,...o})
const set=(p,id,n=8)=>{for(const k of ['head','shoulders','chest','hands','waist','legs','feet','back'].slice(0,n))p.collection[k+'-3-'+(typeof id==='string'?'0-'+id:id)]={slot:k,tier:typeof id==='string'?0:id,...(typeof id==='string'?{suit:id}:{}),rarity:3,level:60,ilvl:100,name:'x'}}
const arm=(p,id)=>{p.collection['weapon-3-0-'+id]={slot:'weapon',arm:id,rarity:3,tier:0,level:60,ilvl:100,name:id}}
// --- An empty hall, and one that fills by itself ---
{const p=hero();assert.deepEqual(H.placed(p,'stand'),['now',null,null,null,null,null]);assert.deepEqual(H.placed(p,'arm'),[null,null,null,null]);assert.deepEqual(H.placed(p,'mount'),[null])
 set(p,'eclipse',3);assert.equal(H.setsWon(p).length,0,'three pieces fill a stand');set(p,'eclipse',4);set(p,5);assert.deepEqual(H.placed(p,'stand').slice(0,3),[5,'eclipse',null])
 arm(p,'cairnfang');p.bosses=[3];assert.deepEqual(H.placed(p,'arm'),['cairnfang',null,null,null]);assert.deepEqual(H.placed(p,'mount'),[3]);assert(H.tally(p).find(q=>q[0]==='Keepers')[1]===1)}
// --- Swapping never shows a thing twice and never loses one ---
{const p=hero();for(const s of [1,2,5,7,'eclipse','gravetoll','hollowchoir'])set(p,s);const all=H.setsWon(p);assert.equal(all.length,7)
 for(let n=0;n<300;n++){const list=H.choices(p,'stand'),o=n%9===8?{id:'none'}:list[n*7%list.length],k=n*5%6;assert(H.put(p,'stand',k,o.id));const now=H.placed(p,'stand');assert.equal(now[k],o.id==='none'?null:o.id);const up=now.filter(v=>v!=null);assert.equal(new Set(up).size,up.length,'one set on two stands')}
 assert(!H.put(p,'stand',9,1));assert(!H.put(p,'stand',0,'nonsense'));assert(!H.put(p,'arm',0,'cairnfang'),'a weapon nobody found')
 const q=mend(JSON.parse(JSON.stringify(p)));assert.deepEqual(H.placed(q,'stand'),H.placed(p,'stand'),'the save forgets what stands where')
 // Something that is no longer owned leaves an empty place for the next one.
 p.hall={stand:['duskwing',1]};assert.equal(H.placed(p,'stand')[1],1);assert.notEqual(H.placed(p,'stand')[0],'duskwing')}
for(const bad of [7,[],{stand:5},{stand:[{},[],'x'.repeat(99),-4]},{other:[1]}]){const h={hall:bad};H.mendHall(h);assert(!h.hall||h.hall.stand.every(v=>v===null));H.placed(Object.assign(hero(),h),'stand')}
// --- Fish and the card ---
{const p=hero({fishing:{records:{0:{best:400,count:2},3:{best:9800,count:1},7:{best:700,count:1}}}});const f=H.bestFish(p);assert.equal(f[0].grams,9800);assert.equal(f[1].grams,700);assert.equal(f[2],null);assert.equal(f.length,8)
 assert(H.hallCard(p,a=>'['+a+']').includes('[hall-go]'));assert(!H.hallCard(hero({level:9}),a=>'['+a+']').includes('[hall-go]'));for(let i=0;i<8;i++)for(let r=0;r<4;r++)assert(H.fishModel(i,r).children[0].geometry.attributes.position.count>60)}
// --- Everything in the room can be walked up to ---
const seen=new Set(),queue=[[0,13]];assert(H.open(H.entry.x,H.entry.z))
while(queue.length){const {0:a,1:b}=queue.pop();for(const q of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const x=a+q[0],z=b+q[1],k=x+','+z;if(!seen.has(k)&&H.open(x,z)){seen.add(k);queue.push([x,z])}}}
const walk=[...seen].map(s=>s.split(',').map(Number)),reach=(x,z)=>Math.min(...walk.map(q=>Math.hypot(q[0]-x,q[1]-z)))
for(const {0:x,1:z} of H.standAt)assert(reach(x,z)<2);assert(reach(H.dais[0],H.dais[1]+1.9)<1.2);assert(reach(H.bookAt[0],H.bookAt[1])<1.2);for(let k=0;k<8;k++)for(const s of [-1,1])assert(reach(s*6.6,-12.25+k*3.5)<1.6,'board '+k)
// --- Hoods: one for each kind of armour, for pieces that belong to no set ---
for(let cls=0;cls<9;cls++){const gear={head:{slot:'head',tier:0,rarity:2,level:20}},n=hoodFor({cls,gear});assert(bodies[n],n);assert.equal(n,[0,1,8].includes(cls)?'hood-plate':[4,5,6].includes(cls)?'hood-cloth':'hood-leather');assert.equal(hoodFor({cls,gear:{}}),'');for(const o of [{tier:3},{suit:'eclipse'}])assert.equal(hoodFor({cls,gear:{head:{...gear.head,...o}}}),'','a set piece wears a plain hood')}
// --- In the running game ---
console.warn=()=>{}
const source=readFileSync('./tests/adventure.mjs','utf8'),stubs=source.split('const tests=`')[1].split('`')[0],setup=source.split('const run=`')[1].split('\nplayer(0,1)\n')[0],base=pathToFileURL(resolve('.')).href+'/'
const code=readFileSync('./main.js','utf8').split('function updateStick(')[0].replaceAll("from './","from '"+base),start=code.indexOf('const $=')
function exercise(){
 const press=act=>nightClick({target:{closest:()=>({dataset:{act}})}}),ok=(v,say)=>{if(!v)throw Error(say)}
 player(0);p.level=9;press('hall-go');ok(!run,'the hall opens too early');p.level=60;const at=[p.x,p.z],before=JSON.stringify(st);p.bosses=[0,3];p.rares=[1];press('hall-go');ok(run?.hall&&!entities.some(e=>e.enemy),'the hall does not open')
 for(const s of [1,5])for(const k of ['head','chest','legs','feet'])p.collection[k+'-3-'+s]={slot:k,tier:s,rarity:3,level:60,ilvl:100,name:'x'}
 run.crawl.fill('stand');ok(entities.filter(e=>e.stand!=null).length===2,'two sets, '+entities.filter(e=>e.stand!=null).length+' stands');hallPick('stand',0);press('hall-stand_0_5');ok(p.hall.stand[0]===5&&p.hall.stand[1]===1&&entities.filter(e=>e.stand!=null).length===2,'the swap goes wrong')
 press('hall-stand_0_none');ok(entities.filter(e=>e.stand!=null).length===1,'an emptied stand keeps its armour');press('hall-mount_0_3');ok(p.hall.mount[0]===3,'the mount stays away')
 let n=0;for(let x=-6;x<=6;x+=.5)for(let z=-14;z<=14;z+=.5)if(run.crawl.free(x,z)){p.x=x;p.z=z;if(run.crawl.use()?.prompt)n++}ok(n>200,'hardly anything to look at: '+n)
 for(let k=0;k<30;k++)step();leaveRun();ok(!run&&p.x===at[0]&&p.z===at[1]&&JSON.stringify(st)===before,'the hero comes out somewhere else, or changed')
 aggro=t+5;press('hall-go');ok(!run,'the hall opens in the middle of a fight')
}
const text=code.slice(0,start)+stubs+`\nlet nightClick\ndocument.addEventListener=(type,fn)=>{if(type==='click')nightClick=fn}\n`+code.slice(start)+setup+'\n('+exercise.toString()+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'));console.log('The trophy hall fills, swaps and remembers')}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}

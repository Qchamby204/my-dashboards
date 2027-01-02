// Play a long hunt with its old one, a task book page, a pet and the card for a hero who has been away.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const source=readFileSync('./tests/adventure.mjs','utf8')
const stubs=source.split('const tests=`')[1].split('`')[0]
const setup=source.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const base=pathToFileURL(resolve('.')).href+'/'
const code=readFileSync('./main.js','utf8').split('function updateStick(')[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
const harness=stubs+`
import {mend as readCheckpoint} from '${base}saves.js'
let nightClick
document.addEventListener=(type,fn)=>{if(type==='click')nightClick=fn}
`
function exercise(){
 const press=act=>nightClick({target:{closest:()=>({dataset:{act}})}})
 const foes=()=>entities.filter(e=>e.enemy&&!e.wait&&!e.dead)
 const pass=(n,until)=>{for(let j=0;j<n&&!until?.();j++){step();if(!run&&j%8===0){byways.watch();pals.watch();turnBook()}}}
 const real=setTimeout;globalThis.setTimeout=(fn,ms)=>{if(ms<3000&&ms>0)queue.push(fn);return 0};const queue=[],flush=()=>{while(queue.length)queue.shift()()}
 const shown=[];const open=openPanel;openPanel=()=>{}
 // --- A hunt, start to finish ---
 player(1);p.level=32;p.zones=[0,1,2,3,4];restat();p.x=pos(0).x;p.z=pos(0).z;press('hunt-new');const k=p.hunt.task;assert(k&&p.hunt.track,'a hunt is given and followed')
 assert.equal(nextTask()[0],'Long hunt');assert(nextTask()[2],'the marker has nowhere to point');assert(questList().some(q=>q.kind==='hunt'&&q.on))
 const name=(k.second?seconds:beasts)[k.i],prey=()=>entities.find(e=>e.name===name&&e.i===k.i&&!e.wait&&!e.dead)
 p.hunt.points=500;press('hunt-blure');assert(p.hunt.lure);k.left=3
 let e=prey();assert(e,'nothing to hunt');p.x=e.x+1;p.z=e.z;updateNear();const gold=p.gold;kill(e);assert.equal(k.left,2);flush()
 const old=entities.find(e=>e.elder);assert(old&&old.active&&old.m,'the oldest one comes');assert(old.factor>3)
 const bag=p.inventory.length,pts=p.hunt.points;kill(old);assert(old.dead&&p.hunt.points>pts&&p.inventory.length>bag,'the old one pays')
 kill(prey());kill(prey());assert(!p.hunt.task&&p.hunt.streak===1&&p.gold>gold);assert.equal(p.local[k.i].hunt,1);flush()
 press('hunt-new');press('hunt-drop');assert(p.hunt.task,'one tap is not enough');press('hunt-drop');assert(!p.hunt.task&&p.hunt.streak===0)
 // --- A page of Sunvale's book, and its cape ---
 player(2);p.local={0:{beast:15,gather:10,bounty:1}};p.scouted=['scout0'];p.pets=[0];pass(30);assert.equal(p.books[0],1);press('x');craft(p).cape='land0';assert(look(p).back.skillcape.id==='land0')
 // --- A pet that comes along, in town and out ---
 player(3);p.level=5;p.x=pos(0).x;p.z=pos(0).z;updateNear();const cat=entities.find(e=>e.paws&&e.i===0);p.x=cat.x+1;p.z=cat.z;aggro=0;cat.use();queue.length=0;let said;speak=(e,w)=>{said=w};askAlong(cat);assert(said.lines[0].includes(cat.name),'it asks');said.choices[0][1]();pass(20)
 const pal=entities.find(e=>e.pal);assert(pal&&pal.m&&cat.away,'it comes along');assert.equal(offerUse(),undefined);assert(looting!==pal)
 for(let j=0;j<40;j++){p.x+=.5;pass(2)}assert(dist(p,pal)<12,'it keeps up');pal.use();assert(pal.happy>t)
 // --- A keeper's young ---
 const boss=entities.find(e=>e.boss&&e.i===1);p.youngDry={1:1e5};boss.active=true;kill(boss);assert(p.young.includes(1));p.pal={id:'k1',out:1};pals.watch();pass(10);assert(entities.find(e=>e.pal==='k1').m.userData.rig.beast);assert(!cat.away)
 // --- Away for a week ---
 init3d=()=>true;const h=p;h.trial=false;h.played=5000;h.savedAt=Date.now()-7*864e5;const cards=[];dialog=(a,b)=>cards.push(a+b);startHero(h);assert(cards[0]?.includes('7 days ago'),'nobody says welcome back');h.savedAt=Date.now();startHero(h);assert.equal(cards.length,1,'the card comes back')
 console.log('A long hunt, a task book, a pet and the welcome-back card pass when played through')
 process.exit(0)
}
const moduleText=code.slice(0,start)+harness+code.slice(start)+setup+'\n('+exercise.toString()+')()'
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-950));process.exitCode=1}

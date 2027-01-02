// Plays the nine trials of the Proving with the game's own fighting, and the masked dinner through its own talk.
// With an argument it also prints how each class and specialization does, to tune the trials by.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const source=readFileSync('./tests/adventure.mjs','utf8')
const stubs=source.split('const tests=`')[1].split('`')[0]
const setup=source.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const base=pathToFileURL(resolve('.')).href+'/'
console.warn=()=>{}
const code=readFileSync('./main.js','utf8').split('function updateStick(')[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
const harness=stubs+`
import * as K from '${base}masks.js'
import * as House from '${base}manor.js'
let nightClick
document.addEventListener=(type,fn)=>{if(type==='click')nightClick=fn}
`
function exercise(argv){
 const press=act=>nightClick({target:{closest:()=>({dataset:{act}})}})
 const foes=()=>entities.filter(e=>e.enemy&&!e.wait&&!e.dead&&e.hp>0),near2=(a,l)=>l.slice().sort((x,y)=>dist(x,a)-dist(y,a))[0]
 const walk=(to,stop=.2,v=.62)=>{const d=dist(p,to);if(d<=stop)return false;const s=Math.min(v,d-stop);glide(p,(to.x-p.x)/d*s,(to.z-p.z)/d*s);return true}
 const tickOn=()=>{step();if(run&&!run.done&&!death)run.echo.tick(t,.1)}
 const hit=(e,close)=>{if(!e)return;if(target!==e)select(e);if(dist(p,e)<range()-.2)approach=false;if(close&&dist(p,e)>range()-.3)walk(e,range()-.4);const k=fight.suggest();if(k&&t>=castLock)cast(k);else cast(0);p.angle=Math.atan2(e.x-p.x,e.z-p.z)}
 // How somebody who has understood the trial would play it, without hurrying and without being clever.
 const bots=[
  ()=>{const loose=foes().filter(e=>!e.turned),e=loose.length?near2({x:0,z:12},loose):near2(p,foes());hit(e,true)},
  ()=>{const old=run.echo.objective()[2],e=near2(old,foes());if(dist(p,old)>3.6)walk(old,2);hit(e,dist(e||p,old)<5)},
  ()=>{const e=near2(p,foes());if(!e)return;const d=dist(p,e);if(d<7){let x=0,z=0;for(const o of foes()){const q=dist(p,o);if(q<11){x+=(p.x-o.x)/q/q;z+=(p.z-o.z)/q/q}}const r=Math.hypot(p.x,p.z);if(r>9){const k=(r-9)*.07,w=Math.sign(x*-p.z+z*p.x)||1;x+=(-p.x*.5-p.z*w)/r*k*2;z+=(-p.z*.5+p.x*w)/r*k*2}const l=Math.hypot(x,z)||1;glide(p,x/l*.62,z/l*.62)}if(dist(p,e)<range()-.5)hit(e);else if(d>9)walk(e,8)},
  ()=>{const left=foes(),seen=left.find(e=>e.spotted);if(seen)return hit(seen,true);const e=near2(p,left);if(!e)return;const f=e.cone.rotation.y,back={x:e.x-Math.sin(f)*2,z:e.z-Math.cos(f)*2},bad=left.some(o=>{const a=Math.atan2(p.x-o.x,p.z-o.z)-o.cone.rotation.y;return dist(p,o)<9&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.95})
   if(bad){const o=near2(p,left),a=Math.atan2(p.x-o.x,p.z-o.z)+.9;glide(p,Math.sin(a)*.62,Math.cos(a)*.62)}else if(dist(p,e)>2.4)walk(back,.3);else hit(e,true)},
  ()=>{const at=run.echo.objective()[2];if(!walk(at,.8))hit(near2(p,foes()))},
  ()=>hit(foes().sort((a,b)=>a.hp-b.hp)[0],true),
  ()=>{const at=run.echo.objective()[2];if(foes().length&&dist(p,at)<2.6)hit(near2(p,foes()));else walk(at,2)},
  ()=>{const at=run.echo.objective()[2];if(!at)return;const e=near2(at,foes());if(e&&dist(e,at)<4.2)hit(e,dist(p,e)>range());else walk(at,1.4)},
  ()=>{const warn=run.echo.warning(),todo=foes().filter(e=>e.soak<1),free=foes().filter(e=>e.soak>=1);if(/get out/.test(warn)){bots.w=(bots.w||0)+1;if(bots.w>6){glide(p,.62*Math.sin(bots.a||1),.62*Math.cos(bots.a||1))}return}bots.w=0;bots.a=Math.atan2(-p.x,-p.z);if(free.length)hit(near2(p,free),true);else if(todo.length)walk(near2(p,todo),1)}
 ]
 const trial=(cls,spec,seedling)=>{
  player(cls);p.spec=spec;p.talents=Array(13).fill(0).map((_,k)=>[3,3,3,3,3,1,0,1,3,1,0,2,1][k]);p.gold=0;seed=seedling;press('proving-go');assert(run?.proving,'the trial does not start')
  const began=t;let low=1;bots.w=0
  for(let j=0;j<3600&&!run.done&&!death;j++){if(t>=castLock-.05)sidestep();bots[cls]();tickOn();low=Math.min(low,p.hp/st.maxHp);if(run?.between&&t>run.between-.05&&run.wave<run.total&&cls!==7)step()}
  const out={won:!!run?.done&&p.proving.wins>0,death,secs:Math.round(t-began),low:+low.toFixed(2),wave:run?.wave,say:run?.echo.objective()[1]};leaveRun(false);death=false;return out
 }
 if(argv.startsWith('tune')){for(const c of argv.slice(4)?[...argv.slice(4)].map(Number):[0,1,2,3,4,5,6,7,8])for(const s of [0,1]){const r=[823,99,4711].map(q=>trial(c,s,q));console.log(classes[c],specs[c][s],r.filter(x=>x.won).length+'/3',r.map(x=>x.secs+'s low '+x.low+' w'+x.wave+(x.death?' fell':x.won?'':' ('+x.say+')')).join(' | '))}return}
 const ok=(v,say)=>{if(!v)throw Error(say)}
 // --- Every trial can be lost by standing still, and won by somebody who has understood it ---
 for(let c=0;c<9;c++){
  player(c);p.gold=0;const before=JSON.stringify(st),gear=JSON.stringify(p.gear);p.proving={tries:0,wins:0,best:0};press('proving-go');ok(run?.proving&&p.proving.tries===1,classes[c]+': the trial does not start')
  ok(JSON.stringify(p.gear)===gear,classes[c]+': the lent gear is written into the save');
  for(let j=0;j<4200&&!run.done&&!death;j++)tickOn();ok(!p.proving.wins,classes[c]+': standing still wins the trial')
  if(c===7)ok(run.done||death||run.echo.objective()[1],'no end')
  leaveRun(false);death=false;ok(!run&&JSON.stringify(st)===before,classes[c]+': the lent gear stays on after leaving')
  const good=[823,99,4711,7,1234].some(q=>trial(c,0,q).won);ok(good,classes[c]+': nobody wins the trial')
  ok(p.proving.wins===1&&p.gold>=3000&&p.collection[provenId]?.look==='proven',classes[c]+': the reward is missing')
  {const gear=JSON.stringify(p.gear);shown=p.collection[provenId];unveiled=null;delete p.transmog.weapon;endReveal(false);ok(!p.transmog.weapon,'the look goes on although nobody asked');shown=p.collection[provenId];endReveal(true);ok(p.transmog.weapon===provenId&&JSON.stringify(p.gear)===gear,'the reward is worn as a real weapon')}
  ok(!entities.some(e=>e.enemy&&e.echo),'somebody from the trial is still about')
 }
 // --- The dinner: nobody fights, leaving keeps what was found, and it ends once ---
 for(const end of ['right','wrong','spared']){
  player(0);delete p.dinner;p.gold=0;populate();ok(entities.some(e=>e.coach),'no coach waits');enterDinner();ok(run?.dinner&&!entities.some(e=>e.enemy),'the dinner does not start, or somebody fights')
  const house=run.crawl,d=p.dinner;for(let k=0;k<6;k++){house.meet(k);ok(chat,'guest '+k+' says nothing');endTalk();chat=null}
  for(const k in House.spots){p.x=House.spots[k][0];p.z=House.spots[k][1];const u=house.use();ok(u?.prompt,'nothing at '+k);u.act();if(chat){endTalk();chat=null}}
  ok(d.seen.length===6,'six things to look at, '+d.seen.length+' remembered');for(let k=0;k<20;k++)step()
  leaveRun();ok(!run&&entities.some(e=>e.coach),'the coach left without the hero');enterDinner();ok(run?.dinner&&p.dinner===d&&d.seen.length===6,'the evening starts over')
  const k=end==='spared'?null:end==='right'?d.who:(d.who+1)%6;run.crawl.finale(end==='spared'?'spared':'named',k)
  for(let j=0;j<120&&!run.done;j++){step();run.crawl.scene(.1)}
  ok(run.done&&p.dinner.end===end,'the evening does not end with '+end+', but '+p.dinner.end);ok(p.gold===K.dinnerGold(p)&&p.tints.includes(K.dinnerDye),'no thanks from the hostess')
  leaveRun();ok(!entities.some(e=>e.coach),'the coach still waits');enterDinner();ok(!run,'a second dinner')
 }
 console.log('All nine trials can be lost and won, and the dinner ends in all three ways')
}
const moduleText=code.slice(0,start)+harness+code.slice(start)+setup+'\n('+exercise.toString()+')('+JSON.stringify(process.argv[2]||'')+')'
try{await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'))}
catch(err){console.error(err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-950));process.exitCode=1}

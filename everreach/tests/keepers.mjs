// Every keeper's move must be escapable, and no two keepers may fight alike.
// A walking hero, slower than the real one and with a late reaction, looks for
// the nearest safe ground. Run from the everreach directory.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {fights,inside,keeperFight} from '../keeperfights.js'
import {keepers as eight} from '../lore.js'
import {champions} from '../raid.js'
// The ninth fight is the last of the story, met in the open at Sunvale.
const keepers=[...eight,'The Long Shadow']
let seed=71
const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
const {sin,cos,hypot,PI}=Math,speed=6.6,late=.35
const names=new Set(fights.slice(1).flatMap(f=>f.moves.map(m=>m.n)))
assert.equal(fights.length,9);assert.equal(names.size,25)
// The raid's champions come after the keepers: one of each way of fighting.
const duels=[...new Map(champions.map(c=>[c.moves,c])).values()].map(c=>({...c,moves:[...c.moves]}));for(const d of duels){fights.push(d);keepers.push(d.name)}
const total=fights.length
function trial(i,index,furious,still,lesson){
 const w=rnd()*PI*2,d=still?4.2:2.6+rnd()*(lesson?8:11),p={x:sin(w)*d,z:cos(w)*d},u=rnd()*PI*2,o=rnd()*16,floor={x:p.x+sin(u)*o,z:p.z+cos(u)*o},log={hit:0,taken:0,ticks:0}
 const e={name:lesson?'Shard Warden':keepers[i],boss:!lesson&&i!==8,grand:i===8,enemy:true,active:true,x:0,z:0,duel:i>8?fights[i]:undefined,hp:furious?40:100,max:100,dmg:1,next:0}
 const g={p,t:0,scene:new T.Scene(),random:rnd,free:(x,z)=>hypot(x-floor.x,z-floor.z)<17,ground:()=>0,evading:()=>false,over:()=>false,remove(m){m?.removeFromParent()},move(a,x,z){a.x+=x;a.z+=z},
  announce(){},float(){},heal(){},shake(){},windup(){},burst(){},strike(e,n){log.hit++;log.taken+=n},damage(e,n){log.ticks++;log.taken+=n}}
 const run=keeperFight(e,g,lesson?i:0),fight=fights[i],kept=fight.moves
 fight.moves=[kept[index]]
 const seen=new Map();let casting=false
 for(let k=0;k<700;k++){
  g.t+=.03
  run(e,.03)
  assert(Number.isFinite(e.x+e.z+p.x+p.z))
  const marks=e.zone?.children||[]
  if(e.zone)casting=true;else if(casting)break
  // Shapes the pilot can see, kept with the time each appeared.
  const shapes=[]
  for(const b of run.beats?.()||[])if(b.state===1){if(!seen.has(b))seen.set(b,g.t);if(g.t-seen.get(b)>=late)shapes.push(...b.shapes.map(s=>({s,left:b.at+b.warn-(g.t-run.since())})))}
  const pools=run.pools?.()||[],bad=(x,z)=>!g.free(x,z)||shapes.some(q=>inside(q.s,x,z))||pools.some(s=>inside(s,x,z))
  if(!still&&bad(p.x,p.z)){
   let best=null
   for(let r=.3;r<13&&!best;r+=.3)for(let a=0;a<24;a++){const x=p.x+sin(a*PI/12)*r,z=p.z+cos(a*PI/12)*r;if(!bad(x,z)){best={x,z,r};break}}
   if(best){const m=Math.min(best.r,speed*.03);p.x+=(best.x-p.x)/best.r*m;p.z+=(best.z-p.z)/best.r*m}
  }
 }
 fight.moves=kept;assert(casting,keepers[i]+' never used '+kept[index].n);return log
}
let fair=true
for(let i=1;i<total;i++)for(let m=0;m<fights[i].moves.length;m++)for(const furious of [false,true]){
 let hits=0,ticks=0;const N=60;for(let k=0;k<N;k++){const r=trial(i,m,furious);hits+=r.hit;ticks+=r.ticks}
 if(hits>N*.03||ticks>N*.1){fair=false;console.log('UNFAIR',keepers[i],fights[i].moves[m].n,furious?'furious':'',hits+' hits',ticks+' ticks of '+N)}
}
// Standing still has to hurt, or the warning means nothing.
for(let i=1;i<total;i++)for(let m=0;m<fights[i].moves.length;m++){let hurt=0;for(let k=0;k<20;k++){const r=trial(i,m,false,true);hurt+=r.hit+r.ticks>0}assert(hurt>=8,keepers[i]+' '+fights[i].moves[m].n+' only hit a still hero '+hurt+' times in 20')}
// The wardens and gate guards teach the first move only. It must be escapable, and matter.
for(let i=1;i<8;i++){
 let hits=0,hurt=0;for(let k=0;k<60;k++)hits+=trial(i,0,true,false,true).hit;for(let k=0;k<20;k++)hurt+=trial(i,0,false,true,true).hit>0
 assert(hits<=2,'the lesson for '+keepers[i]+' hit a careful hero '+hits+' times in 60');assert(hurt>=8,'the lesson for '+keepers[i]+' is harmless')
 const e={name:'Shard Warden',enemy:true,active:true,x:0,z:0,hp:10,max:100,dmg:1,next:0},said=new Set(),g={p:{x:0,z:6},t:0,scene:new T.Scene(),random:rnd,free:()=>true,sees:()=>true,ground:()=>0,evading:()=>false,over:()=>false,remove(m){m?.removeFromParent()},move(){},announce(){},float(){},heal(){},shake(){},windup(){},burst(){},strike(){},damage(){}},run=keeperFight(e,g,i)
 for(let k=0;k<1500;k++){g.t+=.03;run(e,.03);if(e.warn)said.add(e.warn.split(' · ')[0])}
 assert.deepEqual([...said],[fights[i].moves[0].n])
}
// The Long Shadow takes its true form once, at half health, and starts nothing new while it does.
{
 const e={name:'The Long Shadow',enemy:true,grand:true,active:true,x:0,z:0,hp:100,max:100,dmg:1,next:0};let shown=0,at=0
 const g={p:{x:0,z:6},t:0,scene:new T.Scene(),random:rnd,free:()=>true,ground:()=>0,evading:()=>true,over:()=>false,remove(m){m?.removeFromParent()},move(){},announce(){},float(){},heal(){},shake(){},windup(){},burst(){},strike(){},damage(){},unveil(){shown++;at=g.t}}
 const run=keeperFight(e,g,0)
 for(let k=0;k<1000;k++){g.t+=.03;if(k===300)e.hp=49;run(e,.03);if(shown&&g.t<at+2.9)assert(!e.zone,'it attacked while changing')}
 assert.equal(shown,1)
}
assert(fair,'a move could not be walked out of')
console.log('25 keeper moves and 12 champion moves can all be walked out of')

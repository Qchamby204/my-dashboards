// Standing stones, boasts, hunters for hire and the Long Night.
import assert from 'node:assert/strict'
import {buildWorld,centres,allowed,zoneAt} from '../world.js'
import * as T from '../three.js'
import {stones,blessed,touchStone,stonePace,stoneSave,stoneRage,stoneModel,stoneText} from '../stones.js'
import {boasts,boastIds,lay,pick,breakBet,clock,settle,forfeit,stake,betText,boastTile,offered,limit} from '../boasts.js'
import {hunters,hire,greeting,slipped,missed,bagged,unwon,mendStalk,meetings,quits,Stalkers} from '../stalkers.js'
import {total,nightWave,fireAt,nightFall,nightWon,nightCapes,canDark,mendNight,nightCard,nightRun} from '../longnight.js'
import {capes,wornCape,capeName,perked} from '../skills.js'
import {secretsIn} from '../secrets.js'
import {finds} from '../trails.js'
import {spots,cave,warden,throne} from '../places.js'
import {stats} from '../gear.js'
import {troves} from '../troves.js'
import {catalog} from '../collections.js'
import {mend} from '../saves.js'
buildWorld(new T.Scene())
const hero=(o={})=>({cls:3,race:0,she:0,name:'Aren',level:30,gold:5000,zones:[0,1,2,3],gear:{},inventory:[],collection:{},completed:[],bosses:[],rares:[],talents:Array(13).fill(0),played:0,maxTier:1,...o})
const ways=centres.map(({0:a,1:b})=>{
 const seen=new Set(),key=(x,z)=>Math.round(x)+','+Math.round(z),queue=[]
 for(let u=-6;u<7;u++)for(let v=-6;v<7;v++)if(allowed(a+u,b+v)&&!queue.length){queue.push([a+u,b+v]);seen.add(key(a+u,b+v))}
 while(queue.length){const q=queue.pop();for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const X=q[0]+d[0],Z=q[1]+d[1];if(Math.hypot(X-a,Z-b)<88&&!seen.has(key(X,Z))&&allowed(X,Z)){seen.add(key(X,Z));queue.push([X,Z])}}}
 return seen
})
const reach=(i,u,v,r=3)=>{const x=centres[i][0]+u,z=centres[i][1]+v;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.hypot(a,b)<=r&&ways[i].has(Math.round(x+a)+','+Math.round(z+b)))return true;return false}
// --- Stones ---
assert.equal(stones.length,8);const faults=[]
stones.forEach((s,i)=>{
 if(!allowed(centres[i][0]+s.at[0],centres[i][1]+s.at[1])||!reach(i,...s.at))faults.push(s.n+' cannot be reached')
 if(zoneAt(centres[i][0]+s.at[0],centres[i][1]+s.at[1])!==i)faults.push(s.n+' stands in another land')
 for(const q of [...Object.values(spots[i]),cave(i),warden(i),throne(i),...secretsIn(i).map(s=>s.at),...finds[i]])if(Math.hypot(q[0]-s.at[0],q[1]-s.at[1])<6.5)faults.push(s.n+' stands on top of '+q)
 assert.ok(s.give&&s.take&&stoneText(s).length>30);stoneModel(i,true);stoneModel(i,false)
})
if(faults.length){
 stones.forEach((s,i)=>{const ok=[];for(let a=0;a<6.28;a+=.1)for(const r of [56,60,64,50]){const q=[Math.round(r*Math.sin(a)),Math.round(r*Math.cos(a))];if(allowed(centres[i][0]+q[0],centres[i][1]+q[1])&&reach(i,...q,1)&&zoneAt(centres[i][0]+q[0],centres[i][1]+q[1])===i&&[...Object.values(spots[i]),cave(i),warden(i),throne(i),...secretsIn(i).map(s=>s.at),...finds[i]].every(w=>Math.hypot(w[0]-q[0],w[1]-q[1])>9))ok.push(q)}console.log(i,s.n,JSON.stringify(ok.slice(0,40)))})
}
assert.deepEqual(faults,[])
{const p=hero(),base=stats(p),with_=(i,h)=>{p.stone=i;return blessed(stats(p),p,h)}
 assert.ok(with_(3,23).power>base.power&&with_(3,12).power<base.power);assert.ok(with_(0,12).power>base.power&&with_(0,2).power<base.power)
 assert.ok(with_(2,12).maxHp<base.maxHp);delete p.stone;assert.deepEqual(blessed(stats(p),p,1),base)
 assert.equal(touchStone(p,1),true);assert.ok(stonePace(p)>1);assert.equal(touchStone(p,5),true);assert.equal(p.stone,5);assert.equal(touchStone(p,5),false);assert.equal(p.stone,undefined);assert.equal(stonePace(p),1)
 p.stone=6;assert.ok(stoneRage(p,.1)>1.3&&stoneRage(p,1)===1)
 p.stone=7;assert.ok(stoneSave(p));assert.ok(!stoneSave(p));p.played=601;assert.ok(stoneSave(p))
}
// --- Boasts ---
{const p=hero({level:20,gold:1000}),c=stake(p);let l=[];for(const k of boastIds)l=pick(l,k,'Dungeon');assert.equal(l.length,2);assert.deepEqual(pick(l,l[0],'Dungeon'),[l[1]])
 let b=lay(p,['dry','shirt'],'Dungeon',1);assert.equal(p.gold,1000-2*c);assert.ok(betText(b).includes('Not a drop'))
 assert.ok(breakBet(b,'dry'));assert.equal(breakBet(b,'dry'),'');const w=settle(p,b);assert.deepEqual(w.kept,['shirt']);assert.equal(p.gold,1000-2*c+Math.round(c*3.5));assert.equal(settle(p,b),null,'a boast paid twice');assert.deepEqual(p.boasted,{won:1,lost:1});assert.ok(p.crowd)
 b=lay(p,['fast'],'Vault',1);assert.equal(clock(b,limit('Vault',1)-1),'');assert.ok(clock(b,2));assert.equal(settle(p,b).gold,0)
 b=lay(p,['high'],'Vault',1);const had=p.gold;forfeit(p,b);assert.equal(settle(p,b),null);assert.equal(p.gold,had)
 assert.equal(lay(hero({level:4}),['dry'],'Dungeon',0),null);assert.equal(lay(hero({gold:0}),['dry'],'Dungeon',0),null);assert.equal(lay(hero({level:20,gold:c+1}),['dry','high'],'Dungeon',0).ids.length,1)
 assert.ok(!offered('Battleground').includes('fast'));assert.ok(boastTile(p,'Dungeon',1,[],(a,n)=>a+n).includes('shirt'))
}
// --- Hunters ---
assert.equal(hunters.length,8);assert.equal(new Set(hunters.map(h=>h.set)).size,8);assert.equal(quits.length,meetings)
for(const h of hunters){assert.ok(troves[h.set],h.set);for(const k of ['first','camp','won','lost','ran','end','about','warn','trick'])assert.ok(h[k],h.n+' has no '+k);assert.equal(h.again.length,meetings-1)}
{const p=hero({level:16});assert.equal(hire(p,'ilya'),null);assert.ok(hire(p,'gaunt'));assert.equal(greeting(p),hunters[0].first)
 slipped(p);assert.equal(greeting(p),hunters[0].again[0]);missed(p,'lost');assert.equal(greeting(p),hunters[0].lost);assert.equal(p.stalked.gaunt.lost,1);assert.equal(slipped(p),false);assert.equal(slipped(p),true);assert.equal(greeting(p),hunters[0].camp)
 p.stalk.purse=50;const g=p.gold,w=bagged(p);assert.ok(p.gold-g>50);assert.equal(w.looks.length,2);assert.equal(w.looks[0],'shoulders');assert.equal(p.stalk,undefined)
 for(const s of w.looks)p.collection[s+'-3-0-gravetoll']={};assert.equal(unwon(p,w.h).length,6);hire(p,'gaunt');assert.equal(greeting(p),hunters[0].won)
}
// A whole hunt against a stand-in for the game.
for(const h of hunters){
 const p=hero({level:60,x:0,z:0}),list=[];let time=0,said=[]
 const g={p,here:()=>1,pos:(i,u=0,v=0)=>({x:centres[i][0]+u,z:centres[i][1]+v}),valid:q=>q,entities:()=>list,near:()=>list,calm:()=>true,safe:()=>false,time:()=>time,ahead:()=>0,hunter:q=>{assert.equal(Object.keys(q.gear).length,9);return {}},beast:()=>({kind:0,name:'x'}),evading:()=>false,select(){},glow(){},float(){},smoke(){},snare(){},delay(){},blind(){},restat(){},marks:n=>{p.marks=(p.marks||0)+n},sound(){},sting(){},save(){},arrive(){},close(){},announce:(...a)=>said.push(a),notify(){},remark(){},later:f=>f(),dialog:(a,b)=>said.push([a,b]),button:(a,n)=>a+n,
  wipe:e=>{e.zone=null},remove:e=>{const k=list.indexOf(e);if(k>=0)list.splice(k,1)},unit:o=>{const e={...o};list.push(e);return e},rouse:o=>{const e={...o,hp:100,max:100,active:true,script:()=>undefined};if(e.build)e.build();list.push(e);return e}}
 const s=new Stalkers(g);assert.ok(s.card().includes('stalk-list'));s.list();s.act(h.id);assert.equal(p.stalk.who,h.id)
 for(let n=0;n<meetings;n++){for(let k=0;k<400&&!s.foe;k++)s.watch();const e=s.foe;assert.ok(e,h.n+' never came');e.hp=70;for(let k=0;k<40;k++){time+=.1;e.script(e,.1)}assert.equal(e.locked||false,false,h.n+' stays locked');assert.ok(list.includes(e));e.slips();assert.equal(s.foe,null);assert.ok(!list.includes(e))}
 assert.ok(p.pin&&p.pin.n===h.n);assert.ok(list.some(e=>e.hideout));assert.ok(reach(1,p.pin.x-centres[1][0],p.pin.z-centres[1][1]))
 p.x=p.pin.x+5;p.z=p.pin.z;s.near();assert.ok(s.foe?.camped);s.fallen();assert.equal(s.foe,null);list.splice(0,list.length,...list.filter(e=>e.hideout));s.near();const gold=p.gold;s.slain(s.foe);assert.ok(p.gold>gold);assert.equal(p.stalk,undefined);assert.ok(!list.some(e=>e.hideout));assert.equal(Object.keys(p.collection).length,2);assert.ok(!p.pin)
}
// --- The Long Night ---
for(let n=0;n<total;n++){const w=nightWave(n);assert.ok(w.title&&w.foes.length>0&&w.foes.length<7);for(const f of w.foes)assert.ok(f.name&&f.factor>0&&f.force>0&&Number.isFinite(f.x+f.z),'wave '+n)}
assert.equal(fireAt(7),0);assert.equal(fireAt(8),8);assert.equal(fireAt(23),16);assert.equal(fireAt(23,1),0)
{const p=hero({level:60,night:{at:13}});assert.equal(nightFall(p),8);assert.equal(canDark(p),false);assert.deepEqual(capes(p),[])
 let w=nightWon(p);assert.ok(w.first&&w.cape==='ember');assert.deepEqual(nightCapes(p),['ember']);assert.deepEqual(capes(p),['ember']);p.craft={xp:{},bag:{},tools:{},cape:'ember'};assert.deepEqual(wornCape(p),{id:'ember',trim:false});assert.equal(perked(p,'fish'),false);assert.ok(capeName('ash').includes('Longest'));assert.ok(canDark(p))
 p.night.hard=1;p.night.at=20;assert.equal(nightFall(p),0);w=nightWon(p);assert.equal(w.cape,'ash');assert.ok(!nightWon(p).first);assert.ok(nightCard(p,(a,n)=>a,{ember:'x',ash:'y'}).includes('night-dark'));assert.ok(nightCard(hero(),(a,n)=>a,{}).includes('level 45'))
 const made=[],run={wave:0},q=hero({level:50,x:0,z:5,night:{at:8}}),r=nightRun({p:q,run,unit:o=>{made.push(o);return o},hunter:()=>({}),announce(){},save(){},heal(){},max:()=>100,update(){}})
 assert.equal(run.wave,8);r.spawn();assert.ok(made.every(e=>e.level===50&&Math.hypot(e.x,e.z)<17));run.wave++;r.checkpoint();assert.equal(q.night.at,9);assert.ok(r.dark<.6);run.wave=24;r.checkpoint();assert.equal(r.dark,0)
}
// --- Saves ---
{const h=mend({...hero(),stone:9,stoneAt:'x',stonesSeen:[1,1,'a'],boasted:{won:'q'},crowd:4,stalk:{who:'nobody'},stalked:{gaunt:{won:'1'},bad:1},night:{at:99,wins:-2,hard:'yes'}})
 assert.equal(h.stone,undefined);assert.deepEqual(h.stonesSeen,[1]);assert.equal(h.crowd,undefined);assert.equal(h.stalk,undefined);assert.deepEqual(Object.keys(h.stalked),['gaunt']);assert.equal(h.night.at,23);assert.equal(h.night.wins,0)
 const good={who:'vane',met:2,wait:40,purse:12,last:'ran'},k=mend({...hero(),stalk:{...good},stone:0,night:{at:5,hard:0,best:7,wins:1,dark:0,falls:2}});assert.deepEqual(k.stalk,good);assert.equal(k.stone,0);assert.equal(k.night.best,7)
 mendStalk({});mendNight({});assert.equal(catalog(hero()).Feats.length,17)
}
console.log('Standing stones, boasts, hunters for hire and the Long Night pass')

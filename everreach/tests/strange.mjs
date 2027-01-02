// Talking doors, strange things and the dead: the ground they stand on and the rules.
import assert from 'node:assert/strict'
import {buildWorld,centres,allowed,zoneAt,height,paved} from '../world.js'
import * as T from '../three.js'
import {doors,pleased,doorsOf,openDoor,handOver,takeBack,thanks,doorHint,doorModel,walls,inside,beaten,allDoors,enough,flattery,sorry,meals,littleDoor} from '../talkdoors.js'
import {oddities,beginOdd,favour,decide,wearOdd,carried,oddStats,oddState,edible,ripeFor,oddModel,oddHint,oddAll,dead,progress,feedPrice,leaveGold} from '../oddities.js'
import {stones} from '../stones.js'
import {words} from '../words.js'
import {secretsIn} from '../secrets.js'
import {finds} from '../trails.js'
import {spots,cave,warden,throne} from '../places.js'
import {groves} from '../harvest.js'
import {plots} from '../trades.js'
import {wonderAt} from '../wonders.js'
import {palIds,palName} from '../pal.js'
import {catalog} from '../collections.js'
import {mend} from '../saves.js'
import {tints} from '../tints.js'
import {initGear,roll} from '../gear.js'
buildWorld(new T.Scene())
const hero=(o={})=>Object.assign(initGear({cls:0,race:0,she:0,name:'Aren',spec:0,level:30,...o}),{gold:5000,zones:[0,1,2,3],completed:[],bosses:[],rares:[],played:0,...o})
const ways=centres.map(({0:a,1:b})=>{
 const seen=new Set(),key=(x,z)=>Math.round(x)+','+Math.round(z),queue=[]
 for(let u=-6;u<7;u++)for(let v=-6;v<7;v++)if(allowed(a+u,b+v)&&!queue.length){queue.push([a+u,b+v]);seen.add(key(a+u,b+v))}
 while(queue.length){const q=queue.pop();for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const X=q[0]+d[0],Z=q[1]+d[1];if(Math.hypot(X-a,Z-b)<95&&!seen.has(key(X,Z))&&allowed(X,Z)){seen.add(key(X,Z));queue.push([X,Z])}}}
 return seen
})
// --- Where they stand ---
const faults=[]
for(let i=0;i<8;i++){
 const {0:cx,1:cz}=centres[i],w=wonderAt(i,centres[i]),d=doors[i].at,o=oddities[i].at,a=Math.atan2(-d[0],-d[1])
 const others=[...Object.values(spots[i]),cave(i),warden(i),throne(i),...secretsIn(i).map(s=>s.at),...finds[i],stones[i].at,...words.flatMap(w=>[w.at,w.far]),...groves[i],...plots[i],[w.x-cx,w.z-cz]]
 const room=[d[0]-3*Math.sin(a),d[1]-3*Math.cos(a)],heights=[]
 for(const q of others){if(Math.hypot(q[0]-room[0],q[1]-room[1])<9.5)faults.push(doors[i].n+' stands on top of '+q);if(Math.hypot(q[0]-o[0],q[1]-o[1])<7.5)faults.push(oddities[i].id+' stands on top of '+q)}
 for(let u=-3.4;u<=3.4;u+=.85)for(let v=-6.4;v<=4;v+=.8){const x=cx+d[0]+u*Math.cos(a)+v*Math.sin(a),z=cz+d[1]-u*Math.sin(a)+v*Math.cos(a);if(!allowed(x,z)||zoneAt(x,z)!==i)faults.push(doors[i].n+' has no room at '+u.toFixed(1)+','+v.toFixed(1));if(paved(x,z)>.5)faults.push(doors[i].n+' stands on a road');heights.push(height(x,z))}
 if(Math.max(...heights)-Math.min(...heights)>1.9)faults.push(doors[i].n+' stands on a slope of '+(Math.max(...heights)-Math.min(...heights)).toFixed(2))
 if(!ways[i].has(Math.round(cx+o[0])+','+Math.round(cz+o[1])))faults.push(oddities[i].id+' cannot be reached');if(paved(cx+o[0],cz+o[1])>.5)faults.push(oddities[i].id+' stands on a road')
 // Through the doorway and as far as the shelf, and nowhere through the walls.
 const solid=walls(0,0,0),free=(x,z)=>solid.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]);for(let v=3;v>-3.4;v-=.1)if(!free(0,v))faults.push('the doorway is blocked at '+v)
 const seen=new Set(['0,0']),queue=[[0,-2]];while(queue.length){const {0:x,1:z}=queue.pop();for(const s of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){const X=+(x+s[0]).toFixed(1),Z=+(z+s[1]).toFixed(1),k=X+','+Z;if(seen.has(k)||!free(X,Z)||Z>-.2)continue;seen.add(k);assert.ok(Math.abs(X)<4&&Z>-8,'the room has a hole in its wall');queue.push([X,Z])}}
 doorModel(i);oddModel(oddities[i].id,true);oddModel(oddities[i].id,false)
}
littleDoor();assert.deepEqual([...new Set(faults)],[])
{const q=inside(10,5,Math.PI/2,{x:13,z:5});assert.ok(Math.abs(q.z-3)<1e-9&&Math.abs(q.x)<1e-9)}
// --- What a door wants ---
{const p=hero(),on=(i,o)=>pleased(p,i,o)
 for(const s in p.gear)if(p.gear[s])p.gear[s].rarity=0;assert.ok(!on(0));const worn=Object.values(p.gear).filter(Boolean);worn[0].rarity=1;if(worn[1])worn[1].rarity=2;else p.gear.head=roll(p,{slot:'head',rarity:2});assert.ok(on(0))
 assert.ok(!on(1));doorsOf(p).fell=10;p.played=100;assert.ok(on(1)&&beaten(p));p.played=10+sorry;assert.ok(!on(1))
 p.doors.fed=meals-1;assert.ok(!on(2));p.doors.fed=meals;assert.ok(on(2));assert.ok(!on(3,{still:10})&&on(3,{still:20}));assert.ok(!on(4));assert.ok(on(5,{friend:true})&&!on(5))
 assert.ok(on(6,{hour:23})&&on(6,{hour:3.9})&&!on(6,{hour:12})&&!on(6,{hour:4}));assert.equal(flattery.length,3)
 assert.ok(enough(p));const had=p.gold;assert.equal(handOver(p),had);assert.equal(p.gold,0);const q=mend(JSON.parse(JSON.stringify(p)));assert.equal(q.doors.held,had,'the gold is lost when the page closes');assert.equal(takeBack(q),had+thanks(q));assert.equal(q.gold,had+thanks(q));assert.equal(takeBack(q),thanks(q))
 assert.ok(doorHint(p,0));assert.ok(openDoor(p,0)&&!openDoor(p,0)&&!doorHint(p,0));assert.ok(!allDoors(p));for(let i=1;i<8;i++)openDoor(p,i);assert.ok(allDoors(p));assert.ok(!palIds(p).includes('d0'));p.doors.took=[0,1,2,3,4,5,6,7];assert.ok(palIds(p).includes('d0'));assert.equal(palName(p,'d0'),'Latch')
 p.pal={id:'d0',out:1};assert.deepEqual(mend(JSON.parse(JSON.stringify(p))).pal,{id:'d0',out:1});for(const d of doors)if(d.dye)assert.ok(tints[d.dye])
}
// --- Strange things ---
{const p=hero();assert.equal(oddities.length,8);assert.equal(dead.length,8)
 for(const {0:i,1:o} of oddities.entries()){
  assert.ok(oddHint(p,i));assert.ok(!favour(p,o.kind,99).some(q=>q.o===o),'a favour counted before it was asked');assert.ok(beginOdd(p,o.id)&&!beginOdd(p,o.id));assert.ok(oddHint(p,i).includes(o.n))
  const won=favour(p,o.kind,o.need);assert.ok(won.some(q=>q.o===o&&q.done));assert.ok(ripeFor(p,o));assert.equal(favour(p,o.kind).length,0)
  const gold=p.gold;assert.equal(decide(p,o.id,false),leaveGold(p));assert.equal(p.gold,gold+leaveGold(p));assert.equal(decide(p,o.id,false),0,'paid twice');assert.notEqual(carried(p),o.id)
  p.level++;const back=p.odd.paid[o.id];assert.equal(decide(p,o.id,true),-back);assert.equal(p.gold,gold,"letting go and taking it back earned gold");assert.equal(carried(p),o.id);assert.equal(decide(p,o.id,true),0);p.level--
 }
 assert.ok(oddAll(p));assert.ok(catalog(p).Feats.find(f=>f.name==='Keeper of Strange Things').done)
 wearOdd(p,'heart');assert.equal(oddStats({maxHp:1000,defence:.1},p).maxHp,900);assert.equal(carried(p,{mode:'Tower'}),'');assert.equal(carried(p,{mode:'Arena',arena:true}),'');assert.equal(carried(p,{mode:'Dungeon',omen:2}),'');assert.equal(carried(p,{mode:'Dungeon'}),'heart');wearOdd(p,'heart');assert.equal(carried(p),'')
 wearOdd(p,'shadow');assert.ok(Math.abs(oddStats({maxHp:1000,defence:.1},p).defence-.04)<1e-9)
 const plain=roll(p,{slot:'chest',rarity:1,level:5}),good=roll(p,{slot:'chest',rarity:3,level:30});p.gear.chest=good;assert.ok(edible(p,plain));assert.ok(!edible(p,good));assert.ok(!edible(p,{...plain,kept:true})&&!edible(p,{...plain,tier:1}))
 const q=hero();q.gold=1e6;beginOdd(q,'purse');const a=feedPrice(q);favour(q,'feed');assert.ok(feedPrice(q)>a);assert.equal(progress(q,oddities[4]),1);decide(q,'mask',false);q.gold=0;assert.equal(decide(q,'mask',true),null)
}
// --- Broken saves ---
{const h=mend({...hero(),doors:{open:[1,1,9,'x'],took:[1,2],met:5,fed:99,held:'b'},odd:{on:'mask',got:{mask:2,heart:1,x:1},at:{walk:3,stone:5000},mark:{x:'a'},dead:[1,1,9]}})
 assert.deepEqual(h.doors.open,[1]);assert.deepEqual(h.doors.took,[1]);assert.deepEqual(h.doors.met,[]);assert.equal(h.doors.fed,6);assert.equal(h.doors.held,0);assert.equal(h.odd.on,undefined);assert.deepEqual(h.odd.got,{mask:2,heart:1});assert.equal(h.odd.at.stone,1000);assert.equal(h.odd.mark,undefined);assert.deepEqual(h.odd.dead,[1]);assert.equal(mend({...hero(),doors:4,odd:'q'}).odd.dead.length,0)
 assert.equal(oddState(h,'heart'),1)}
console.log('Talking doors, strange things and the dead pass')

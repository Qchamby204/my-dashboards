// Saved outfits, deeds of named weapons, Words of Dawn and the Arena: the rules, and where the walls stand.
import assert from 'node:assert/strict'
import {buildWorld,centres,allowed,zoneAt} from '../world.js'
import * as T from '../three.js'
import {saveOutfit,wearOutfit,wearing,lacking,clearOutfit,outfitAt} from '../outfits.js'
import {deeds,deed,deedList,stageOf,grow,bearer,deedsHTML,floorFor} from '../deeds.js'
import {words,farLand,farLevel,known,learnWord,wallState,nextPart,utter,allParts,carried,wallModel,Words} from '../words.js'
import {ranks,rivals,regulars,nextBout,arenaWon,arenaLost,rankOf,champion,purse,betCard,placeBet,settleBet,payout,wager,arenaCard,called,titles} from '../ladder.js'
import {roll,initGear,sell,breakUp,spares,look,stats} from '../gear.js'
import {families} from '../families.js'
import {stones} from '../stones.js'
import {secretsIn} from '../secrets.js'
import {finds,place} from '../trails.js'
import {spots,cave,warden,throne} from '../places.js'
import {groves} from '../harvest.js'
import {plots} from '../trades.js'
import {capes} from '../skills.js'
import {catalog,titleOf,equipAward} from '../collections.js'
import {levels} from '../lore.js'
import {mend} from '../saves.js'
buildWorld(new T.Scene())
const hero=(o={})=>Object.assign(initGear({cls:0,race:0,she:0,name:'Aren',spec:0,level:30,...o}),{gold:5000,zones:[0,1,2,3],completed:[],bosses:[],rares:[],...o})
// --- Outfits ---
{const p=hero();p.talents[0]=3;p.transmog={chest:'x'};p.dyed={chest:2};const first=p.gear.weapon;saveOutfit(p,0);assert.ok(wearing(p,0))
 const other=roll(p,{slot:'weapon',rarity:1});p.inventory.push(p.gear.weapon);p.gear.weapon=other;p.spec=1;p.talents.fill(0);p.talents[1]=2;p.transmog={};p.dyed={};saveOutfit(p,1)
 assert.ok(!wearing(p,0)&&wearing(p,1));const n=p.inventory.length
 assert.equal(sell(p,first),0,'a saved piece was sold');assert.equal(breakUp(p,first),null);assert.ok(!spares(p).includes(first))
 assert.deepEqual(wearOutfit(p,0),[]);assert.ok(wearing(p,0));assert.equal(p.gear.weapon,first);assert.equal(p.spec,0);assert.equal(p.talents[0],3);assert.equal(p.dyed.chest,2);assert.equal(p.inventory.length,n)
 const q=mend(JSON.parse(JSON.stringify(p)));assert.ok(wearing(q,0));wearOutfit(q,1);assert.ok(wearing(q,1));assert.ok(stats(q).power>0)
 // A piece that is gone leaves what is worn in its place.
 q.inventory=q.inventory.filter(i=>i.oid!==outfitAt(q,0).gear.weapon);assert.deepEqual(lacking(q,0),['weapon']);assert.deepEqual(wearOutfit(q,0),['weapon']);assert.ok(q.gear.weapon)
 clearOutfit(p,0);clearOutfit(p,1);assert.ok(![...Object.values(p.gear),...p.inventory].some(i=>i.kept),'a lock stayed behind')
 const junk=mend({...JSON.parse(JSON.stringify(hero())),outfits:[5,{gear:{chest:'a'},spec:0,talents:'x'},{gear:{},spec:9}]});assert.equal(junk.outfits.length,3);assert.equal(junk.outfits[0],null);assert.ok(junk.outfits[1]);assert.equal(junk.outfits[2],null)
 const low=hero({level:10});low.talents[0]=3;saveOutfit(low,0);low.level=2;wearOutfit(low,0);assert.equal(low.talents.reduce((a,b)=>a+b),0)
}
// --- Deeds ---
for(const id of families){assert.equal(deeds[id].length,3,id);for(const d of deeds[id])assert.ok(d[0]&&d[1]>0&&['kill','break','guard','crit','dodge','win','word'].includes(d[2]),id)}
{const p=hero({level:12});p.gear.weapon=roll(p,{arm:'cairnfang',level:5,ilvl:21});assert.equal(stageOf(p,'cairnfang'),0);assert.ok(!look(p).weapon.lit)
 for(let k=0;k<59;k++)assert.equal(deed(p,'kill',{i:0}),null);assert.equal(deed(p,'kill',{i:5}),null);const won=deed(p,'kill',{i:1});assert.equal(won.stage,1);assert.equal(look(p).weapon.lit.stage,1);assert.equal(p.gear.weapon.ilvl,21)
 for(let k=0;k<5;k++)deed(p,'break');assert.equal(p.gear.weapon.ilvl,23);assert.equal(bearer(p),'')
 deed(p,'kill',{i:0,boss:true});assert.equal(stageOf(p,'cairnfang'),3);assert.equal(p.gear.weapon.ilvl,28);assert.ok(bearer(p).includes('Jawbone'))
 p.level=40;grow(p);assert.equal(p.gear.weapon.ilvl,56);p.gear.weapon.plus=3;grow(p);assert.equal(p.gear.weapon.ilvl,56,'past the ceiling')
 p.level=60;p.maxTier=4;grow(p);assert.equal(p.gear.weapon.ilvl,121);assert.ok(floorFor(p,1)<floorFor(p,3));assert.equal(grow(p),0)
 const html=deedsHTML(p,'cairnfang');assert.ok(html.includes('3 of 3'));assert.deepEqual(deedList(mend(JSON.parse(JSON.stringify(p))),'cairnfang'),deedList(p,'cairnfang'))
 const n=catalog(p).Feats.findIndex(f=>f.name.startsWith('Bearer'));assert.ok(equipAward(p,n));assert.ok(titleOf(p).includes('Jawbone'));assert.equal(mend({...JSON.parse(JSON.stringify(p)),deeds2:{cairnfang:['x',-4,99],nope:[1]}}).deeds2.nope,undefined)
}
// --- Words: every wall can be walked up to, and covers nothing ---
const ways=centres.map(({0:a,1:b})=>{const seen=new Set(),key=(x,z)=>Math.round(x)+','+Math.round(z),queue=[]
 for(let u=-6;u<7;u++)for(let v=-6;v<7;v++)if(allowed(a+u,b+v)&&!queue.length){queue.push([a+u,b+v]);seen.add(key(a+u,b+v))}
 while(queue.length){const q=queue.pop();for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const X=q[0]+d[0],Z=q[1]+d[1];if(Math.hypot(X-a,Z-b)<98&&!seen.has(key(X,Z))&&allowed(X,Z)){seen.add(key(X,Z));queue.push([X,Z])}}}
 return seen})
assert.equal(words.length,8)
words.forEach((w,k)=>{for(const [i,at] of [[k,w.at],[farLand(k),w.far]]){
 const d=Math.hypot(...at),front=[at[0]*(1-3.4/d),at[1]*(1-3.4/d)],x=centres[i][0]+front[0],z=centres[i][1]+front[1]
 let ok=false;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)ok||=ways[i].has(Math.round(x+a)+','+Math.round(z+b));assert.ok(ok,w.n+' cannot be reached in land '+i);assert.equal(zoneAt(centres[i][0]+at[0],centres[i][1]+at[1]),i,w.n+' stands in another land')
 const flat=a=>a.map(q=>[q[0],q[1]])
 for(const q of [...Object.values(spots[i]),cave(i),warden(i),throne(i),stones[i].at,...secretsIn(i).map(s=>s.at),...finds[i],...flat(groves[i]),...flat(plots[i]),...[0,1,2].map(n=>{const r=place({kind:'riddle',i,n});return [r.u,r.v]})])assert.ok(Math.hypot(q[0]-at[0],q[1]-at[1])>7,w.n+' in land '+i+' stands on top of '+q)}
 assert.equal(w.parts.length,3);for(let n=0;n<3;n++)assert.ok(w.does(n).length>30);wallModel(k,1);assert.ok(farLevel[k]>=Math.max(36,levels[farLand(k)])&&farLevel[k]<60)})
assert.ok(new Set(farLevel).size===8,'two words end at the same level')
{const p=hero({level:7});assert.equal(wallState(p,0,false),'young');p.level=14;assert.equal(wallState(p,0,false),'read');assert.equal(wallState(p,0,true),'blank');assert.ok(!learnWord(p,0,2));assert.ok(learnWord(p,0,1));assert.equal(carried(p),0);assert.ok(nextPart(p,0).vault)
 assert.ok(!learnWord(p,0,1));learnWord(p,0,2);assert.equal(wallState(p,0,true),'young');p.level=36;assert.equal(wallState(p,0,true),'read');learnWord(p,0,3);assert.equal(nextPart(p,0),null);assert.equal(allParts(p),3)
 const q=mend({...JSON.parse(JSON.stringify(p)),words:{known:[9,'a',-1],on:5}});assert.deepEqual(q.words.known,[3,0,0,0,0,0,0,0]);assert.equal(q.words.on,undefined)
 // Each shout does something, and more with more parts.
 for(let w=0;w<8;w++){const did=[1,2,3].map(n=>{let sum=0;const e={x:1,z:3,hp:10},add=v=>{sum+=Math.abs(v)||0}
  const wait=utter({p:{x:0,z:0,angle:0,cooldown:(k,s)=>add(s)},foes:()=>[e],time:()=>0,strike(){},breakHeavy(){},shove:(e,m)=>add(m),slowTime:s=>add(s),storm:(s,k,m)=>add(k*m),fight:{hots:[],deal:(e,m)=>add(m),stun:(e,s)=>add(s),slow(){},mark:(e,v)=>add(v*10),guardWith:add,heal:add,addBuff:(k,s,v)=>add(v),addDot:(e,k,m)=>add(m)}},w,n);assert.ok(wait>=40);return sum});assert.ok(did[0]>0&&did[1]>did[0]&&did[2]>did[1],words[w].n+' '+did)}
}
// --- The Arena ---
assert.equal(ranks.length,9);assert.equal(rivals.length,9);assert.ok(ranks.every(([,l],k)=>!k||l>ranks[k-1][1]));for(const f of rivals)assert.ok(f.says&&f.lost&&f.fury&&f.moves.length===3)
{const p=hero({level:10,gold:0});let fights=0;assert.equal(called(p),'somebody new');
 for(const [n,l] of ranks){p.level=l;const need=rankOf(p)===8?1:3;for(let k=0;k<need;k++){const b=nextBout(p);assert.ok(b.ranked&&b.foes.length,n);assert.equal(!!b.last,k===need-1);const before=p.gold,w=arenaWon(p,b);fights++;assert.equal(p.gold-before,w.gold);assert.equal(!!w.rank,k===need-1)}
  if(l<60)assert.ok(!nextBout({...p,level:l}).ranked,'a rank opened early')}
 assert.equal(fights,25);assert.ok(champion(p));assert.ok(capes(p).includes('arena'));assert.equal(p.arena.fan,1);assert.ok(!nextBout(p).ranked);arenaWon(p,nextBout(p));assert.equal(p.arena.kept,1);arenaLost(p);assert.equal(p.arena.lost,1)
 assert.equal(arenaCard(p,(a,n)=>a+n).match(/arena-t/g).length,titles.length);const q=mend(JSON.parse(JSON.stringify(p)));for(const k in p.arena)assert.deepEqual(q.arena[k],p.arena[k],k);assert.equal(mend({...q,arena:{rank:99,bout:-3,card:{a:1,b:1,odds:5}}}).arena.card,undefined)
 // Nobody gets rich on bets.
 let net=0,N=20000;for(let k=0;k<N;k++){p.gold=1e6;const b=placeBet(p,k%2);settleBet(p,b);assert.equal(settleBet(p,b),0);net+=(p.gold-1e6)/wager(p)}net/=N;assert.ok(net<0&&net>-.12,'bets return '+net)
 p.gold=1;betCard(p);assert.equal(placeBet(p,0),null);assert.ok(regulars.length===8)
}
console.log('Outfits, deeds, Words of Dawn and the Arena pass')

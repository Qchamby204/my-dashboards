// The masked dinner and the nine trials: the rules, the words, the house and what a save may hold.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildWorld,centres,allowed,zoneAt,paved} from '../world.js'
import * as T from '../three.js'
import * as K from '../masks.js'
import * as M from '../manor.js'
import {trials,provingCard,provingWon,mendProving,evenGear,provenItem,provenId,seesHero,clockText,proven} from '../proving.js'
import {doors} from '../talkdoors.js'
import {oddities} from '../oddities.js'
import {secretsIn} from '../secrets.js'
import {finds} from '../trails.js'
import {stones} from '../stones.js'
import {words} from '../words.js'
import {spots as places,cave,warden,throne} from '../places.js'
import {wonderAt} from '../wonders.js'
import {groves} from '../harvest.js'
import {plots} from '../trades.js'
import {initGear,stats,look,legendName} from '../gear.js'
import {mend} from '../saves.js'
import {catalog} from '../collections.js'
buildWorld(new T.Scene())
const hero=(o={})=>Object.assign(initGear({cls:0,race:0,she:0,name:'Aren',spec:0,level:60,...o}),{gold:0,zones:[0],completed:[],bosses:[],rares:[],played:0,...o})
// --- The evening is dealt fairly, every time ---
for(let n=0;n<400;n++){
 const p=hero(),d=K.deal(p);assert.equal(K.deal(p),d,'a second look deals a new evening')
 for(const c of [...K.traces,...K.records]){const s=K.look(d,c.id);assert(s.length>30&&!/undefined|, {2}/.test(s),s)}
 assert.deepEqual(K.suspects(d),[d.who],'the traces fit more than one guest')
 // Only the servant says something that is not so, and says exactly one such thing.
 for(let k=0;k<6;k++){const lies=K.topics.filter((_,j)=>{const said=K.hear(d,k,j);assert(said.length>10);return K.claim(d,k,j)!==K.truth(d,k,j)}).length;assert.equal(lies,k===d.who?1:0);assert.equal(K.catches(d,k)>=0,k===d.who)}
 for(let j=0;j<3;j++){const yes=d.sets.filter(s=>s>>j&1).length;assert(yes>1&&yes<5,'a record names everybody or nobody')}
}
// --- Three endings, one reward, and only once ---
for(const end of ['right','wrong','spared']){
 const p=hero({level:53}),d=K.deal(p),named=end==='spared'?null:end==='right'?d.who:(d.who+1)%6;assert(K.invited(p))
 const won=K.finish(p,end==='spared'?'spared':'named',named);assert.equal(won.end,end);assert.equal(p.gold,K.dinnerGold(p));assert(p.tints.includes(K.dinnerDye));assert(!K.invited(p)&&K.dined(p));assert.equal(K.finish(p,'spared'),null)
 for(const s of [...K.endings[end].say(d),K.endings[end].after,...K.gossip(d)])assert(s.length>10&&!s.includes('undefined'),s)
 assert(catalog(p).Feats.find(f=>f.name==='The Seventh Guest').done);const again=mend(JSON.parse(JSON.stringify(p)));assert.deepEqual(again.dinner,JSON.parse(JSON.stringify(d)))
}
for(const bad of [5,{},[],{who:9,lie:0,sets:[0,1,2,3,4,5]},{who:1,lie:1,sets:[1,1,2,3,4,5]}]){const h=hero({dinner:bad});K.mendDinner(h);assert.equal(h.dinner,undefined)}
{const h=hero({dinner:{who:1,lie:1,sets:[0,1,2,3,4,5],said:{9:1,1:77,2:3},seen:['t0','x','t0'],end:'nonsense',dared:44}});K.mendDinner(h);assert.deepEqual(h.dinner,{who:1,lie:1,sets:[0,1,2,3,4,5],said:{2:3},seen:['t0']})}
// --- The house: everybody and everything can be reached on foot ---
const seen=new Set(),queue=[[0,13.75]];assert(M.open(M.entry.x,M.entry.z))
while(queue.length){const {0:a,1:b}=queue.pop();for(const q of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const x=a+q[0],z=b+q[1],k=x+','+z;if(!seen.has(k)&&M.open(x,z)){seen.add(k);queue.push([x,z])}}}
const walk=[...seen].map(s=>s.split(',').map(Number)),reach=at=>Math.min(...walk.map(q=>Math.hypot(q[0]-at[0],q[1]-at[1])))
for(const g of K.guests)assert(reach(g.at)<.3,g.n+' cannot be reached');for(const k in M.spots)assert(reach(M.spots[k])<.3,k+' cannot be reached')
for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)assert(Math.hypot(K.guests[a].at[0]-K.guests[b].at[0],K.guests[a].at[1]-K.guests[b].at[1])>3,'two guests stand on top of each other')
for(let k=0;k<6;k++)assert(M.mask(k).children[0].geometry.attributes.position.count>100);assert(M.coach())
// --- The coach stands on clear ground outside Dawnspire ---
{const i=K.coachLand,{0:cx,1:cz}=centres[i],c=K.coachAt,w=wonderAt(i,centres[i])
 for(let u=-2;u<=2;u+=.5)for(let v=-2;v<=2;v+=.5){assert(allowed(cx+c[0]+u,cz+c[1]+v)&&zoneAt(cx+c[0]+u,cz+c[1]+v)===i,'no room for the coach');assert(paved(cx+c[0]+u,cz+c[1]+v)<.6,'the coach blocks the road')}
 for(const q of [...Object.values(places[i]),cave(i),warden(i),throne(i),...secretsIn(i).map(s=>s.at),...finds[i],stones[i].at,...words.flatMap(o=>[o.at,o.far]),...groves[i],...plots[i],doors[i].at,oddities[i].at,[w.x-cx,w.z-cz]])assert(Math.hypot(q[0]-c[0],q[1]-c[1])>7,'the coach stands on top of '+q)}
// --- The trials ---
assert.equal(trials.length,9);assert.equal(new Set(trials.map(c=>c.court)).size,9,'two trials share a court')
for(let cls=0;cls<9;cls++){
 const p=hero({cls});for(const s in p.gear)p.gear[s].ilvl=999;const a=stats(evenGear(p)),q=hero({cls});q.gear={};assert.deepEqual(a,stats(evenGear(q)),'better gear helps in a trial')
 const html=provingCard(p,(act,n)=>'['+act+n+']');assert(html.includes('[proving')&&!html.includes('undefined'));assert(!provingCard({...p,level:59},()=>'[x]').includes('[x]'))
 p.gold=0;const first=provingWon(p,95.4),next=provingWon(p,120);assert(first.first&&first.best&&!next.first&&!next.best);assert.equal(p.proving.best,95);assert(first.gold>next.gold&&proven(p))
 // The black form is a look for whatever is carried, and it survives a save.
 p.collection[provenId]=provenItem(p,legendName(p));p.transmog.weapon=provenId;assert.equal(look(p).weapon.lit.form,1);assert.equal(p.gear.weapon.look,undefined)
 const back=mend(JSON.parse(JSON.stringify(p)));assert.equal(look(back).weapon.lit?.form,1,'the form is lost with the save');assert.equal(back.proving.wins,2);assert(catalog(back).Feats.find(f=>f.name==='Proven').done)
}
{const h={proving:{tries:-4,wins:'x',best:1e9}};mendProving(h);assert.deepEqual(h.proving,{tries:0,wins:0,best:3600});const g={proving:7};mendProving(g);assert.deepEqual(g.proving,{tries:0,wins:0,best:0})}
assert.equal(clockText(95),'1:35');assert(seesHero({x:0,z:0},0,{x:0,z:5}));assert(!seesHero({x:0,z:0},0,{x:0,z:-5}));assert(!seesHero({x:0,z:0},0,{x:5,z:1}));assert(seesHero({x:0,z:0},Math.PI,{x:.1,z:-4}))
for(const f of ['masks.js','manor.js','proving.js'])assert(!/—/.test(readFileSync(new URL('../'+f,import.meta.url),'utf8')),f+' has a long dash')
console.log('The masked dinner and the Proving hold together')

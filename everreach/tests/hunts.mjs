// Long hunts, task books, the collection's prizes, pets and the welcome-back card: the rules.
import assert from 'node:assert/strict'
import {huntOf,newHunt,huntKill,quarry,pointsFor,buyWare,wares,huntCard,elders,elderLimit,elderUnit,grounds,dropHunt} from '../hunts.js'
import {book,settle,note,noteKill,moods,bookCape,bookLuck,wholeBooks,claim,prizes,shareOf,bookHTML,prizeHTML,pages} from '../taskbooks.js'
import {palIds,takePal,callPal,palName,findYoung,youngOdds,sniff,danger,palHTML,tidy,Pals} from '../pal.js'
import {due,cardHTML,since,sinceText,news} from '../welcome.js'
import {initGear} from '../gear.js'
import {capes,wornCape,capeName,capePerk} from '../skills.js'
import {emblem,toneOf} from '../skillcape.js'
import {catalog,titleOf} from '../collections.js'
import {land,beasts,seconds,rare,keepers,levels} from '../lore.js'
import {fishList} from '../fishing.js'
import {secrets} from '../secrets.js'
import {track,untrack,following} from '../trail.js'
import {mend} from '../saves.js'
const hero=(o={})=>Object.assign(initGear({cls:0,race:0,she:0,name:'Aren',spec:0,level:30,...o}),{gold:0,zones:[0,1,2,3],completed:[],bosses:[],rares:[],found:[],scouted:[],far:[],...o}),copy=p=>mend(JSON.parse(JSON.stringify(p)))
const btn=(a,n,c='',x='')=>'<button data-act="'+a+'" '+x+'>'+n+'</button>'
// --- Hunts ---
assert.equal(elders.flat().length,16);assert.equal(new Set(elders.flat()).size,16)
assert.deepEqual([1,9,10,11,20,50].map(pointsFor),[10,10,50,10,50,150])
{const p=hero();assert.ok(grounds(p).every(i=>p.level>=levels[i]));assert.ok(huntCard(p,btn).includes('hunt-new'));assert.ok(huntCard(hero({level:5}),btn).includes('Opens at level 11'))
 let points=0
 for(let n=1;n<=20;n++){const k=newHunt(p),was=k.of;assert.ok(k.of>=8&&k.of<=40);assert.equal(huntKill(p,{i:k.i,name:'Somebody else'}),null)
  for(let j=1;j<=was;j++){const r=huntKill(p,{i:k.i,name:quarry(k)},()=>.9);if(j<was)assert.equal(r.left,was-j);else{assert.ok(r.done);assert.equal(r.streak,n);points+=pointsFor(n)}}}
 assert.equal(p.hunt.points,points);assert.equal(p.hunt.best,20);assert.ok(catalog(p).Feats.find(f=>f.name==='Relentless').done)
 // Nobody waits longer than the limit for an old one, and a lure brings it at once.
 let dry=0,worst=0;for(let n=0;n<400;n++){if(!p.hunt.task)newHunt(p);const r=huntKill(p,{i:p.hunt.task.i,name:quarry(p.hunt.task)},()=>.5);dry++;if(r.old){worst=Math.max(worst,dry);dry=0}}assert.ok(worst<=elderLimit&&worst>0)
 if(!p.hunt.task)newHunt(p);p.hunt.task.left=5;p.hunt.points=1000;assert.ok(buyWare(p,'lure'));assert.equal(buyWare(p,'lure'),null);assert.ok(huntKill(p,{i:p.hunt.task.i,name:quarry(p.hunt.task)},()=>.99).old)
 const was={...p.hunt.task},row=p.hunt.streak;assert.ok(buyWare(p,'swap'));assert.ok(was.i!==p.hunt.task.i||was.second!==p.hunt.task.second);assert.equal(p.hunt.streak,row)
 for(const id of ['green','bone','cloak','cache'])assert.ok(buyWare(p,id),id);assert.equal(buyWare(p,'cloak'),null);assert.equal(p.caches,1);assert.ok(capes(p).includes('chase'));p.craft.cape='chase';assert.equal(wornCape(p).id,'chase')
 const e=elderUnit(p,p.hunt.task,{x:0,z:0},60);assert.equal(e.level,60);const before=p.hunt.points;assert.ok(huntKill(p,{...e}).elder);assert.ok(p.hunt.points>before)
 track(p,'hunt');assert.ok(following(p));const q=copy(p);assert.deepEqual(q.hunt.task,p.hunt.task);assert.equal(q.craft.cape,'chase');untrack(p);assert.ok(!following(p))
 dropHunt(p);assert.equal(p.hunt.streak,0);assert.ok(!p.hunt.task)
 assert.equal(mend({...JSON.parse(JSON.stringify(p)),hunt:{task:{i:99,left:3},streak:'x',points:-4}}).hunt.task,undefined)}
// --- Task books ---
for(let i=0;i<8;i++){
 const p=hero({level:60}),b=book(p,i);assert.equal(b.length,4);assert.ok(b.every(q=>q.tasks.length>=5&&!q.done),land[i]);assert.equal(settle(p,i).length,0)
 for(let k=0;k<15;k++){noteKill(p,{i,name:beasts[i]},{hour:0,sky:'clear'});noteKill(p,{i,name:seconds[i]},{hour:0,sky:'clear'})}
 const good=[...Array(24).keys()].flatMap(hour=>['clear','breeze','rain','storm','mist','snow','blizzard','ash','firestorm','dust'].map(sky=>({hour,sky}))).filter(moods[i][1]);assert.ok(good.length&&good.length<240,'page two of '+land[i])
 for(let k=0;k<12;k++)noteKill(p,{i,name:'x'},good[0]);note(p,i,'gather',200);note(p,i,'bounty');note(p,i,'hunt')
 // The last page cannot be paid before the first.
 p.scouted.push('scout'+i);p.pets=[i];assert.deepEqual(settle(p,i).map(a=>a.page),[0]);assert.ok(capes(p).includes(bookCape(i)));assert.equal(settle(p,i).length,0)
 p.craft.cape=bookCape(i);assert.equal(wornCape(p).tier,1);assert.ok(!wornCape(p).trim);assert.ok(bookLuck(p,i,()=>.04)&&!bookLuck(p,i,()=>.06)&&!bookLuck(p,(i+1)%8,()=>0))
 p.rares=[i];p.found=[i];p.fishing={records:Object.fromEntries(fishList.filter(f=>f.i===i).map(f=>[f.id,{count:1,best:9}]))};p.bosses=[i];p.contracts=[];p.contracts[i]={step:5,count:0};p.far=[i];p.secrets=Object.fromEntries(secrets.filter(s=>s.i===i).map(s=>[s.id,0]))
 assert.deepEqual(settle(p,i).map(a=>a.page),[1,2]);p.requests={visits:{[i*2]:true,[i*2+1]:true}};p.grim=[i];p.completed=[i];p.standing={[i]:{credit:15}}
 assert.deepEqual(settle(p,i).map(a=>a.page),[3],land[i]+': '+book(p,i)[3].tasks.filter(t=>!t.done).map(t=>t.text));assert.equal(wornCape(p).tier,4);assert.ok(wornCape(p).trim);assert.ok(!bookHTML(p,i).includes('undefined')&&!bookHTML(hero(),i).includes('NaN'))
 assert.ok(emblem[bookCape(i)]&&toneOf(bookCape(i))&&capeName(bookCape(i)).includes(land[i])&&capePerk(bookCape(i),p).includes('20 times'))
 const q=copy(p);assert.equal(q.books[i],4);assert.equal(q.craft.cape,bookCape(i));assert.ok(!wholeBooks(p))}
// --- Prizes for the whole collection ---
{const p=hero(),rows=n=>({A:Array.from({length:100},(_,k)=>({done:k<n})),Feats:[{done:false}]});assert.equal(claim(p,rows(24)).length,0);assert.equal(claim(p,rows(25)).length,1);assert.ok(p.tints.includes(38));assert.equal(claim(p,rows(80)).length,2);assert.equal(p.gold,2000);assert.ok(!capes(p).includes('atlas'));assert.equal(claim(p,rows(100))[0],prizes[3]);assert.ok(capes(p).includes('atlas'));assert.equal(claim(p,rows(100)).length,0)
 const s=shareOf(catalog(p));assert.ok(s.of>120&&s.got<s.of);assert.ok(prizeHTML(p,catalog(p)).includes(s.got+' of '+s.of));assert.equal(catalog(p).Feats.length,26)}
// --- Pets ---
{const p=hero({pets:[2]});assert.ok(!takePal(p,'t3'));assert.ok(takePal(p,'t2'));assert.equal(palName(p),'Barnacle');assert.equal(callPal(p,'t2','  <b>Sir  Bark</b>  '),'bSir Barkb');assert.equal(callPal(p,'t2',''),'Barnacle');assert.equal(tidy('Émile O’Paw'),'Émile O’Paw')
 assert.ok(copy(p).pal.out);assert.equal(copy({...p,pal:{id:'t7',out:1}}).pal,undefined)
 // A small one takes about a hundred wins, and nobody waits for ever.
 let sum=0,top=0;for(let n=0;n<4000;n++){const q={};let k=1;while(!findYoung(q,0))k++;sum+=k;top=Math.max(top,k)}assert.ok(sum/4000>65&&sum/4000<115,'mean '+sum/4000);assert.ok(top<600)
 assert.ok(youngOdds(0)<youngOdds(50));const q=hero();assert.ok(findYoung(q,3,()=>0));assert.ok(!findYoung(q,3,()=>0));assert.equal(q.pal.id,'k3');assert.ok(palIds(q).includes('k3'));assert.ok(!palHTML(q).includes('undefined')&&palHTML(p).includes('palName')&&palHTML(hero({level:2})).includes('At level 3'))
 assert.ok(catalog(q).Feats.find(f=>f.name==='Something Small Loves You').done)
 const at={x:0,z:0},list=[{poi:'chest',x:9,z:0},{secret:{},x:0,z:30},{poi:'dig',x:0,z:55},{secret:{},found:true,x:1,z:1}];assert.equal(sniff(at,list).e,list[2]);assert.equal(sniff(at,list.slice(0,2)).e,list[1]);assert.equal(sniff(at,[list[3]]),null);assert.ok(danger(at,[{enemy:true,stalker:1,x:5,z:5}])&&!danger(at,[{enemy:true,x:5,z:5}]))
 // It follows, stands clear of a fight, and stops to point.
 const all=[],said=[];let now=0,fight=false;const hero_={x:0,z:0,angle:0,pal:{id:'t2',out:1},pets:[2]},g={p:hero_,time:()=>now,here:()=>0,entities:()=>all,near:()=>all,valid:o=>o,unit:a=>{a.m={rotation:{y:0},userData:{}};all.push(a);return a},arrive(){},remove:e=>all.splice(all.indexOf(e),1),chase:(e,o,v,dt,stop)=>{const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<=stop)return false;const s=Math.min(v*dt,d-stop);e.x+=(o.x-e.x)/d*s;e.z+=(o.z-e.z)/d*s;return true},beast:()=>({}),fighting:()=>fight,riding:()=>false,ahead:()=>0,free:()=>true,quiet:()=>!fight,remark:(a,b)=>said.push(b),play(){},float(){}}
 const pals=new Pals(g),run=s=>{for(let k=0;k<s*30;k++){now+=1/30;for(const e of all)e.stroll?.(e,1/30);if(k%24===0)pals.watch()}},pal=()=>all.find(e=>e.pal),far=()=>Math.hypot(pal().x-hero_.x,pal().z-hero_.z)
 const town={paws:true,i:2};all.push(town);pals.watch();assert.ok(pal()&&town.away,'the pet is in two places')
 hero_.x=15;run(6);assert.ok(far()<4);all.push({secret:{},x:15,z:30});run(8);assert.ok(pal().z>.8&&far()<5,'it does not point');assert.ok(said[0].includes('Barnacle points south'),said[0]);assert.ok(Math.abs(pal().m.rotation.y)<.3);assert.equal(said.length,1)
 fight=true;run(5);assert.ok(far()>4.4);fight=false;hero_.x=200;run(1);assert.ok(far()<6);hero_.pal.out=0;pals.watch();assert.ok(!pal()&&!town.away)}
// --- Welcome back ---
{const now=Date.parse('2027-03-01T12:00:00Z'),p=hero({played:9000,savedAt:now-3*864e5});assert.ok(due(p,now));assert.ok(!due({...p,savedAt:now-36e5},now)&&!due({...p,savedAt:undefined},now)&&!due({...p,trial:true},now)&&!due({...p,played:5},now));assert.equal(sinceText(3*864e5),'3 days ago')
 assert.equal(since({savedAt:Date.parse('2026-12-01')}).length,3);assert.equal(since({savedAt:now}).length,0);for(const a of news)assert.ok(Date.parse(a.on)>0&&a.n&&a.t)
 p.hunt={streak:0};newHunt(p);const html=cardHTML(p,0,['The story','Go north'],'240 m',btn);for(const w of ['The story','240 m','Long hunt','data-act="close"'])assert.ok(html.includes(w),w);assert.ok(!html.includes('undefined'))}
assert.equal(titleOf({}),'');assert.equal(pages.length,4);assert.ok(wares.every(w=>w.cost>0));assert.ok(rare.length===8&&keepers.length===8&&huntOf({}))
console.log('Long hunts, task books, prizes, pets and the welcome-back card pass')

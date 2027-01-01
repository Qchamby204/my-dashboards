// Follows every quest outside the main story the way a player does: press Follow, go where the marker points,
// use the button that appears, and expect the reward. Side quests, bounties, requests, companions and town jobs.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=readFileSync('./tests/adventure.mjs','utf8'),base=pathToFileURL(resolve('.')).href+'/'
const tests=src.split('const tests=`')[1].split('`')[0],setup=src.split('const run=`')[1].split('\nplayer(0,1)\n')[0]
const code=readFileSync('./main.js','utf8').split("doc.addEventListener('click'")[0].replaceAll("from './","from '"+base)
const start=code.indexOf('const $=')
let dice=Number(process.env.SEED||1);Math.random=()=>{dice=dice+0x6D2B79F5|0;let v=Math.imul(dice^dice>>>15,1|dice);v=v+Math.imul(v^v>>>7,61|v)^v;return((v^v>>>14)>>>0)/4294967296}
const run=setup.replace(/^Math\.random=.*$/m,'')+`
const bad=[];const note=s=>{if(!bad.includes(s))bad.push(s)}
speak=(e,scene,after)=>{after?.()}
const opened=[];openPanel=(t,n)=>opened.push(t)
const fresh=(i,cls=3,done=true)=>{player(cls,levels[i]+2);p.trial=false;p.level=levels[i]+2;p.zones=[0,1,2,3,4,5,6,7];p.progress=Array(8).fill(done?8:0);p.completed=done?[0,1,2,3,4,5,6,7]:[];if(done&&i===0)vale(p).writer=vale(p).pell=true;p.inventory=[];restat();p.hp=st.maxHp;teleport(i);if(ui==='movie')movieEnd();select(null)}
// Stand next to something and see what the screen offers.
function reach(o,what){
 const v=[[2.4,0],[-2.4,0],[0,2.4],[0,-2.4],[3.2,3.2],[-3.2,3.2],[3.2,-3.2],[-3.2,-3.2],[0,4.2],[4.2,0],[-4.2,0],[0,-4.2]].map(([x,z])=>({x:o.x+x,z:o.z+z})).find(q=>allowed(q.x,q.z))
 if(!v){note(what+': nobody can stand next to '+(o.name||'the marker'));return false}
 p.x=v.x;p.z=v.z;aggro=0;t+=.5;updateNear();select(null);for(const e of near)if(e.enemy)e.active=false
 offerUse(nextTask()[2]);return true
}
function slay(e,what){if(!reach(e,what))return;e.hp=0;kill(e);e.wait=0;e.hp=e.max;e.dead=!!e.champion||false;death=false;p.hp=st.maxHp}
const tapUse=(o,what)=>{if(!reach(o,what))return false;if(!looting){note(what+': no button next to '+o.name);return false}if(looting.poi!==o.poi&&!looting.prompt)note(what+': the button is for '+looting.name+', not '+o.name);interact();return true}
function follow(what,over,limit=60){
 for(let n=0;n<limit;n++){
  if(over())return true
  const [title,line,to]=nextTask();if(!to){note(what+': no marker for "'+title+' · '+line+'"');return false}
  if(to.enemy)slay(to,what)
  else if(to.poi==='cave'){launch('Dungeon',true);if(!run){note(what+': the dungeon will not open');return false}victory();run&&leaveRun(false);if(ui==='movie')movieEnd();death=false}
  else if(!tapUse(to,what))return false
  if(ui==='movie')movieEnd()
 }
 note(what+': never finished, still at "'+nextTask().slice(0,2).join(' · ')+'"');return false
}
// Side quests, before and after the main story of the land.
for(const done of [true,false])for(let i=0;i<8;i++){
 fresh(i,3,done);if(!done&&i===0)p.progress[0]=7
 p.trackSide=true;follow(land[i]+' side quest '+contract(p,i).name+(done?'':' before the story'),()=>contract(p,i).done)
}
// Every bounty in every land.
for(let i=0;i<8;i++)for(const type of ['cull','spree','champion','gather','parcel','delve','finish']){
 fresh(i);const was=p.bountyDone||0,b={type,goal:type==='gather'?4:type==='champion'||type==='parcel'||type==='delve'?1:3,count:0,i}
 if(type==='champion')Object.assign(b,{name:'Ninefang',affix:1,spot:2});if(type==='gather')b.spot=3;if(type==='parcel')b.to=i?i-1:1
 for(const e of entities)if(e.champion)e.dead=true
 p.bounties=[];p.bounties[i]=[b,...['cull','spree'].filter(k=>k!==type).map(k=>({type:k,goal:99,count:0,i}))]
 placeBounties(i);track(p,'bounty',type==='parcel'?'parcel':type,i)
 if(type==='finish'){const e=nextTask()[2];if(!e?.enemy)note(land[i]+' finish bounty has no marker');continue}
 if(type==='parcel'){const to=nextTask()[2];if(!to)note(land[i]+' parcel: no marker at the start');teleport(b.to);if(ui==='movie')movieEnd();const there=nextTask();if(there[0]!=='Sealed parcel')note(land[i]+' parcel: the quest is lost on arriving in '+land[b.to]+', shows "'+there[0]+'"')}
 follow(land[i]+' bounty '+type,()=>(p.bountyDone||0)>was)
}
// Requests, companions and town jobs each open a page where the marker is.
for(let n=0;n<16;n++){const i=n>>1;fresh(i);track(p,'request',n);for(const back of [0,1]){
 const [ti,l,to]=nextTask(),what=land[i]+' request '+ti;if(!to){note(what+': no marker');break}
 opened.length=0;tapUse(to,what);if(opened[0]!=='Requests')note(what+': '+(back?'news':'investigate')+' did not open, got '+(opened[0]||'nothing'))
 if(back)dispatch({p,entities,i,earn},'hear',n);else dispatch({p,entities,i,earn},String(n%2),n)}
 if(!p.requests.visits[n])note('request '+n+' did not finish')}
for(let n=0;n<stories.length;n++){fresh(0);p.pacts={active:-1,paths:{[n]:0}};for(let k=0;k<3;k++){
 const [region]=stories[n].steps[k],what='companion '+stories[n].name+' part '+(k+1);track(p,'bond',n);if(!nextTask()[2]){note(what+': no marker');break}
 teleport(region);if(ui==='movie')movieEnd();const [ti,,to]=nextTask();opened.length=0;if(!to){note(what+': no marker in '+land[region]);break}tapUse(to,what);if(opened[0]!=='Bonds')note(what+': page did not open, got '+(opened[0]||'nothing'))
 resolveBond(p,n,entities)}if(p.pacts.paths[n]!==3)note('companion '+stories[n].name+' did not finish')}
for(let i=0;i<8;i++)for(const job of ['home','job']){fresh(i);p.standing={[i]:{credit:15}};p.trades={herbs:9,ore:9,hides:9};const ctx={p,i,entities,home:lodging,fest:null,rest(){},lift(){}}
 townAction(ctx,job);const [ti,,to]=nextTask(),what=land[i]+' town '+job+' '+ti;if(!to){note(what+': no marker');continue}
 opened.length=0;tapUse(to,what);if(opened[0]!=='Standing')note(what+': page did not open, got '+(opened[0]||'nothing'));const m=townAction(ctx,job);if(job==='job'&&!p.standing[i].job)note(what+': '+m)}
// Following one thing lets go of every other, so the marker is always the last thing asked for.
const all=[['bounty','cull',0],['side'],['request',0],['bond',0],['trade','wood'],['fish',0]]
for(const a of all)for(const b of all){if(a===b)continue;fresh(0);p.pacts={active:-1,paths:{0:0}};p.bounties=[[{type:'cull',goal:9,count:0,i:0},{type:'spree',goal:9,count:0,i:0},{type:'gather',goal:9,count:0,i:0,spot:1}]];track(p,...a);const x=nextTask()[0];track(p,...b);const y=nextTask()[0];if(x===y)note('following '+b[0]+' after '+a[0]+' still shows '+x)}
// The journal: every row has a Follow button that puts exactly that row on the trail.
for(let i=0;i<8;i++){const set=()=>{fresh(i);p.zones=[0,1,2,3,4,5,6,7];p.pacts={active:-1,paths:{0:0,4:1}};p.contracts=[];for(let j=0;j<8;j++)p.contracts[j]={step:1,count:0};p.requests={answers:{2:0,9:1},visits:{},active:-1};p.standing={[i]:{credit:15}};questList()};set()
 const n=questList().length;if(n<9)note(land[i]+' journal lists only '+n);const page=journal();if(/undefined|NaN|null/.test(page))note(land[i]+' journal: '+page.match(/.{30}(undefined|NaN|null).{20}/)?.[0])
 for(let k=0;k<n;k++){set();const was=questList()[k];if(!page.includes('data-act="follow-'+k+'"')&&!was.on)note(land[i]+' no button for '+was.n);if(was.kind==='story')continue;followQuest(k);const now=questList().filter(q=>q.on);if(now.length!==1||now[0].kind!==was.kind||now[0].at!==was.at)note(land[i]+' following '+was.kind+' '+was.n+' shows '+now.map(q=>q.n));if(was.to&&!nextTask()[2])note(was.n+': no marker');followQuest(k);if(was.kind!=='chapter'&&following(p))note(was.n+' cannot be stopped')}}
// The map: every marker is somewhere, has a name, and lets go once the hero stands there.
for(let i=0;i<8;i++){fresh(i);p.zones=[0,1,2,3,4,5,6,7];p.scouted=['scout'+i];const pins=mapPins();for(const k of ['smith','trade','guide','cave','camp','scout','rescue','vault','wonder','pool','wood','ore','herbs','rare'])if(!pins.some(q=>q.k===k))note(land[i]+' map has no '+k)
 for(const q of pins){if(!q.n||!Number.isFinite(q.x+q.z)||zoneAt(q.x,q.z)<0){note(land[i]+' bad marker '+q.k);continue}if(q.follow||q.k==='goal'||zoneAt(q.x,q.z)!==i)continue
  guideTo(q);const to=nextTask()[2];if(!to){note(q.n+': marker leads nowhere');continue}const s=validSpot(to);if(Math.hypot(s.x-to.x,s.z-to.z)>4.5)note(land[i]+' '+q.n+' cannot be reached');p.x=s.x;p.z=s.z;arrive();if(p.pin)note(land[i]+' '+q.n+' never arrives')}}
// The gold marker always leads somewhere: after every chapter, at every level, with the side quest open or done.
const blank=what=>{const [n,line,to]=nextTask();if(!to)note(what+': the marker is blank, "'+n+' · '+line+'"');if(/undefined|NaN|null/.test(n+line))note(what+': '+n+line);return [n,line,to]}
for(let i=0;i<8;i++)for(const lv of [levels[i],levels[i]+3,levels[i+1]-1,levels[i+1],60])for(const done of [0,1]){
 fresh(i);p.level=Math.min(60,lv);for(let j=i+1;j<8;j++)p.progress[j]=0;p.completed=[];p.contracts=[];if(done)p.contracts[i]={step:5,count:0};untrack(p);const what=land[i]+' level '+lv+(done?' side quest done':'')
 const {1:line}=blank(what),next=p.progress.findIndex(n=>n<8);p.bosses=[i];const {2:to}=blank(what+' keeper beaten');if(next>=0&&p.level>=levels[next]&&zoneAt(to.x,to.z)!==next)note(what+': should lead to '+land[next]+', says '+line)
 for(const e of entities)if(e.i===i&&e.enemy)e.wait=t+20;blank(what+' with every beast down');p.progress[i]=i?0:8;blank(what+' at the start')
}
// Every row says what it pays, and the numbers are the ones paid.
for(let i=0;i<8;i++){fresh(i);p.standing={[i]:{credit:15}};p.pacts={active:-1,paths:{0:0,1:2}};p.progress[i?i-1:1]=4
 for(const q of questList())if(q.kind!=='story'&&!q.pays||/undefined|NaN/.test(q.pays))note(land[i]+' '+q.kind+' shows no reward: '+q.pays)
 p.progress[i]=5;if(!questList()[0].pays.includes(tints[i].name))note(land[i]+' chapter reward: '+questList()[0].pays)
 p.level=20;p.xp=0;const pays=q=>q.pays.match(/[\\d,]+ gold/)[0],side=questList().find(q=>q.kind==='side'&&q.at===i),g=p.gold,x=p.xp,ev=contract(p,i);p.contracts=[];p.contracts[i]={step:ev.step,count:ev.goal-1};objective(i,ev.event);if(pays(side)!==p.gold-g+' gold'||!side.pays.startsWith((p.xp-x).toLocaleString('en')+' XP'))note(land[i]+' side quest shows '+side.pays+' and pays '+(p.xp-x)+' XP, '+(p.gold-g))}
// People with something to say carry a mark, and talking to them opens it.
for(let n=0;n<16;n++){const i=n>>1;fresh(i);const who=entities.find(e=>e.i===i&&e.name===requests[n].speaker);p.bounties=[];bounties(p,i);p.bounties[i]=p.bounties[i].filter(b=>b.type!=='parcel');who.away=false
 if(!hasNews(who)){note(who.name+' has a request and no mark');continue}if(!mapPins().some(q=>q.news&&q.n===who.name))note(who.name+' has no mark on the map')
 opened.length=0;looting=who;p.x=who.x+1;p.z=who.z;interact();if(opened[0]!=='Requests')note(who.name+' opens '+opened[0])
 opened.length=0;looting=who;interact();if(opened[0]==='Requests')note(who.name+' never goes back to other business')
 track(p,'request',n);if(hasNews(who))note(who.name+' still marked once accepted');p.requests.answers[n]=0;untrack(p);const g=entities.find(e=>e.i===i&&e.poi==='guide');p.contracts=[];p.contracts[i]={step:5,count:0};p.bosses=[i]
 if(!hasNews(g)){note(g.name+' has news and no mark');continue}p.x=g.x+1;p.z=g.z;if(waitsOn(g)){looting=g;interact()}opened.length=0;looting=g;interact();if(opened[0]!=='Requests'||p.requests.active!==n)note(g.name+' does not tell the news of '+n+', opens '+opened[0]+', follows '+p.requests.active+', waits '+waitsOn(g)+storyTask(i));p.requests.visits[n]=true;untrack(p);p.requests.visits[n^1]=true;if(hasNews(g))note(g.name+' stays marked with nothing to say')}
// Hunt this: every named weapon the hero could win now leads to its keeper, or to the right page.
for(const id of families)for(const lv of [1,20,60]){fresh(0);p.level=lv;p.shadowed=lv===60;p.collection={};const a=arsenal[id],q=armHunt(p,id);if(!q){if(lv>=(a.region==null?60:levels[a.region]))note(id+' cannot be hunted at '+lv);continue}
 opened.length=0;huntArm(q,armName(id,p.cls));if(q.mode){if(opened[0]!=='Journey')note(id+' opens '+opened[0])}else{const [n,line,to]=nextTask();if(!to||n!==armName(id,p.cls)||!line.startsWith('Defeat'))note(id+' leads to '+n+' '+line)}
 p.collection['weapon-3-0-'+id]={};if(armHunt(p,id))note(id+' is hunted after it was found')}
// Supplies for an upgrade are announced once.
{fresh(0);p.gear={};p.gear.head={slot:'head',rarity:1,level:1,ilvl:1,name:'Cap',tier:0};const said=[];notify=m=>said.push(m);able=null;upgradesReady();const u=upgrade(p,p.gear.head);for(const [k,g,c] of u.cost)add(p,k,g,c);upgradesReady();upgradesReady();if(said.length!==1||!/Cap to \\+1/.test(said[0]))note('upgrade line: '+said.join(' | '))}
console.log(bad.length?bad.join('\\n'):'Every side quest, bounty, request, companion story and town job can be followed to its end');assert.equal(bad.length,0)
`
const extra="import {dispatch} from '"+base+"requests.js';import {resolveBond} from '"+base+"pacts.js';import {townAction} from '"+base+"standing.js';import {add} from '"+base+"skills.js';import {families,armHunt} from '"+base+"families.js';"
try{await import('data:text/javascript;base64,'+Buffer.from(extra+code.slice(0,start)+tests+code.slice(start)+run).toString('base64'))}catch(err){console.error(err.name,err.message,err.stack.replace(/data:text\/javascript;base64,[^:]+:/g,'game:').slice(-900));process.exitCode=1}

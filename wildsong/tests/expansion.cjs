// node tests/expansion.cjs
// The Lee from invitation to ending, played with the real battle engine, plus
// the promises about saves: old ones load untouched, new ones survive reload,
// export, import, backups and a visit from an older copy of the game.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(base,f),'utf8');
const noop=()=>{};
function world(scripts,from=read){
 const nodes={},storage=new Map(),gradient=()=>({addColorStop:noop});
 const graphics=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:s=>({width:s.length*7})},{get:(o,k)=>o[k]??noop,set:()=>true});
 const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty:noop},dataset:{},classList:{toggle:noop,add:noop,remove:noop},
  setAttribute:noop,append:noop,getContext:()=>graphics,remove:noop,animate:()=>({}),querySelector(){return this}});
 const context=vm.createContext({assert,console,performance,innerWidth:393,innerHeight:852,devicePixelRatio:2,requestAnimationFrame:noop,
  setTimeout:f=>{f();return 1},clearTimeout:noop,setInterval:noop,clearInterval:noop,document:{getElementById:id=>nodes[id]??=element(),createElement:element},
  localStorage:{setItem:(k,v)=>storage.set(k,String(v)),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
 for(const s of scripts)vm.runInContext(from(s),context,{filename:s});
 vm.runInContext(`paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=()=>{};fx=async()=>{};animate=()=>({});popup=()=>{};updateBattle=()=>{};
  let seed=42;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
  function through(pick=0){let n=0;while(reel){if(++n>60)throw Error('stuck in '+reel.title);nextLine(pick)}}`,context);
 context.storage=storage;return context
}
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1]);
const run=(w,code)=>vm.runInContext(code,w);
module.exports={world,scripts,run,read,base};
if(require.main!==module)return;

const setup=`
 function hero(level=60,ids=[6,60,99,140,108,93]){
  choice=4;newAdventure();through();closeUI();
  S.team=ids.map((id,j)=>{const m=joinCrew(make(id,level),'Bellhaven',j===0);m.pending=[];return m});
  S.caught=[...new Set([...S.caught,...ids,50])];S.seen=S.caught.slice();
  S.crests=8;S.choir=4;S.flags.firstWild=S.flags.taught=1;S.flags.coda=S.flags.orisonFreed=1;S.intro=false;S.coins=5000;S.items.brew=9;S.items.seed=9;
  repairProgress(S);travel(0);save()
 }`;

async function campaign(){
 const w=world(scripts);
 run(w,setup);
 await run(w,`(async()=>{
  hero(58);
  assert.equal(levelCap(),60,'nothing changes before the landing');
  assert.equal(S.far,undefined);
  farWorld.invite();through(1);assert.ok(S.far,'a refusal is remembered');assert.equal(S.area,'coast');
  farWorld.board();through();
  assert.equal(B?.far,'squall');
  let fights=0,turns=0,losses=0;const log=[];
  async function battle(){
   const kind=B.far||B.kind,top=Math.max(...S.team.map(m=>m.lv));let n=0;
   while(B){
    if(++n>160)throw Error('battle stuck '+kind);
    if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}
    if(swapFree()){
     const foe=opponent(),best=party().map((m,i)=>[m.hp?bestMatchup(m)*(.4+m.hp/maxhp(m)):-1,i]).sort((a,b)=>b[0]-a[0])[0][1];
     if(best!==B.ally){await turn('swap',best);continue}
    }
    if(heavyTurn()&&!B.them.stun&&!(B.turn<B.restUntil)){await turn('guard');continue}
    if(!(B.veteran&&B.itemsUsed>=2)&&ally().hp<maxhp(ally())*.3&&S.items.brew>2&&party().filter(m=>m.hp).length<3){await turn('item','brew',B.ally);continue}
    const a=ally(),opts=a.skills.filter(k=>useLeft(a,k)>0&&moves[k].p&&k!=='soft');
    opts.sort((x,y)=>damage(a,opponent(),moves[y],B.us,B.them)*(B.last!==y&&B.h<4?1.12:1)-damage(a,opponent(),moves[x],B.us,B.them)*(B.last!==x&&B.h<4?1.12:1));
    await turn('move',opts[0]||'last')
   }
   fights++;turns+=n;log.push(kind+' '+outcome+' '+n+' turns, team '+top+' > '+Math.max(...S.team.map(m=>m.lv)));
   return outcome
  }
  let outcome;const fm=finish;
  finish=(r,p)=>{outcome=r;fm(r,p);while(evolutionNext)evolutionNext();
   while(review){const {m,k}=review.list[0];const slot=k[0]==='w'?m.skills.findIndex(v=>!/^s/.test(v)&&v!=='soft'):-1;if(slot>=0)showOffer(slot);resolveOffer(slot>=0)}
   if(r!=='run'&&nextScene)nextScene()};
  async function clear(pick=0){let n=0;while(reel||B||over.innerHTML.includes('nextScene()')){if(++n>40)throw Error('stuck '+(reel?.title||over.innerHTML.slice(0,200)));if(B){await battle();continue}if(reel){through(pick);continue}nextScene()}}
  await clear();
  if(outcome==='loss')throw Error('the opening battle is too hard for a level 58 crew');
  assert.equal(S.area,'far');assert.equal(S.far.landing,1);assert.equal(levelCap(),80);assert.equal(S.i,7);
  // Walk the whole act by the journal alone.
  const visited=[],bag=()=>{healAll()};
  function trek(id){
   const p=thingsMap.get(id);assert.ok(p,'missing '+id);const r=bestTrail(p);assert.ok(r,'no way to '+id+' at turn '+S.far.turn);
   for(const d of r){S.x+=dirs[d][0];S.y+=dirs[d][1];assert.ok(passable(S.x,S.y));S.steps++}
  }
  async function road(){// one local match for every stretch, as a player would meet them
   for(const p of landmarks.filter(p=>p.foe!==undefined&&!S.far.won['road'+S.far.isle+'-'+p.foe])){
    if(!bestTrail(p))continue;healAll();trek(p.id);farWorld.act(p.id);await clear();return
   }
  }
  let safety=0;
  while(!farWorld.ended()){
   if(++safety>140)throw Error('the journal goes in circles at '+taskName()+' '+visited.slice(-9).join(' | ')+' @'+[S.x,S.y,S.far.turn]);
   healAll();const id=objective();visited.push(S.far.isle+':'+id+' '+taskName());
   trek(id);
   if(id==='port'){farWorld.sail(1);continue}
   if(/^bell/.test(id)){farWorld.ring();await road();continue}
   interact(id);await clear();
   if(outcome==='loss'){losses++;outcome='';healAll();await road();await road();if(losses>14)throw Error('too hard: '+log.slice(-6).join(' | '))}
   else if(safety%2)await road();
   // Every stop is a safe place to put the phone down.
   const before=JSON.stringify([S.far,S.team.map(m=>[m.id,m.lv,m.skills]),S.x,S.y]);
   save();S=loadGame();resume();while(reel)exitReel();closeUI();
   assert.equal(JSON.stringify([S.far,S.team.map(m=>[m.id,m.lv,m.skills]),S.x,S.y]),before,'a reload changed something at '+id)
  }
  await clear();
  assert.equal(S.far.names.length,12,'every name is on the last page: '+S.far.names);
  assert.ok([...S.team,...S.reserve].some(m=>m.nick==='Wednesday'));
  assert.equal(objective(),'mira');trek('mira');interact('mira');await clear();assert.equal(S.far.marks.page,1);
  const top=Math.max(...S.team.map(m=>m.lv));
  console.log(log.join('\\n'));
  console.log('Journal steps '+visited.length+', battles '+fights+', turns '+turns+', losses '+losses+', team '+S.team.map(m=>m.lv).join('/'));
  assert.ok(top>=74&&top<=80,'team ends the act at '+top);
  farWorld.leave();assert.equal(S.area,'coast');
  farWorld.board();assert.equal(S.area,'far');
 })()`)
}
// Every kind of save a player might bring, made with the release before this one.
const kinds={
 'a first evening':`choice=1;newAdventure();through();closeUI()`,
 'three crests in':`choice=7;newAdventure();through();closeUI();S.crests=3;S.flags.firstWild=S.flags.taught=1;S.team=[joinCrew(make(9,26),'Bellhaven',true),joinCrew(make(13,24),'Coral Key')];S.reserve=[joinCrew(make(20,20),'Coral Key')];S.coins=777;repairProgress(S);travel(3)`,
 'inside a vault':`choice=4;newAdventure();through();closeUI();S.crests=2;S.flags.firstWild=S.flags.taught=1;S.i=2;for(const k of ['meet','trace','guard','span'])S.flags[k+2]=1;S.flags.legacyRoad2=1;repairProgress(S);S.area='vault';S.x=17;S.y=23;showMap()`,
 'in a battle':`choice=4;newAdventure();through();closeUI();S.flags.firstWild=S.flags.taught=1;startBattle('wild',[12],8,'Wild encounter')`,
 'on Stillwater':`hero(60);sailSurvey(3)`,
 'finished, level 60':`hero(60)`,
 'finished, one early level 60':`hero(52);S.team[0]=joinCrew(make(3,60),'Bellhaven',true);S.reserve=[joinCrew(make(148,41),'Bellhaven')]`
};
let previous=null;
try{
 const {execFileSync}=require('node:child_process'),old=f=>execFileSync('git',['show','1c579c1:wildsong/'+f],{cwd:base,encoding:'utf8',maxBuffer:1e8,stdio:['ignore','pipe','ignore']});
 previous={read:old,scripts:Array.from(old('index.html').matchAll(/<script src="([^"?]+)/g),m=>m[1])}
}catch{console.log('No earlier release in this checkout. Skipping the comparison with it.')}
const KEY='wildsong.sea.v1';
const strip=s=>{const d=JSON.parse(s);delete d.lastPlayed;delete d.timePlayed;return d};
async function oldSaves(){
 for(const [label,make] of Object.entries(kinds)){
  const from=previous?world(previous.scripts,previous.read):world(scripts);
  run(from,setup);run(from,make+';save()');
  const raw=from.storage.get(KEY);assert.ok(raw,label);
  const now=world(scripts);now.storage.set(KEY,raw);
  run(now,`S=loadGame()`);
  assert.equal(now.storage.get(KEY),raw,label+': looking at a save must not rewrite it');
  assert.equal(run(now,'levelCap()'),60,label);
  if(previous){
   const then=world(previous.scripts,previous.read);then.storage.set(KEY,raw);
   run(then,'S=loadGame();save()');run(now,'save()');
   assert.deepEqual(strip(now.storage.get(KEY)),strip(then.storage.get(KEY)),label+': loads exactly as it did before')
  }
  run(now,`titleScreen();S=loadGame();resume();while(reel)exitReel();if(!B)closeUI()`);
  assert.equal(run(now,'mode'),label==='in a battle'?'battle':'map',label);
  const a=JSON.parse(raw),b=run(now,'JSON.parse(packSave(S))');
  assert.deepEqual(b.team.map(m=>[m.id,m.lv,m.xp,m.skills]).join(),a.team.map(m=>[m.id,m.lv,m.xp,m.skills]).join(),label);
  assert.deepEqual([b.coins,b.crests,b.caught.length,b.reserve.length,b.area],[a.coins,a.crests,a.caught.length,a.reserve.length,a.area],label)
 }
}
async function newSaves(){
 const w=world(scripts);run(w,setup);
 run(w,`hero(60);S.far={landing:1,isle:1,turn:0,port:3,marks:{hester:1,pimMet:1,nan:1,joss:1},won:{hester:1,'road0-2':2},names:['hester','hob'],start:0};
  S.team[0].lv=72;S.team[1].lv=80;S.team[1].calling=2;S.team[0].skills=['s6','w2','c2','power'];S.team[1].skills=['s60','w4','o4','c4'];S.team[0].used={w2:3};
  for(const m of S.team)m.hp=maxhp(m);S.fleet[0]=photo(S.team);S.area='far';S.i=7;farWorld.restore(S);[S.x,S.y]=farWorld.isle().hub;showMap();save()`);
 const raw=w.storage.get(KEY),shape=`JSON.stringify([S.far,S.area,S.i,S.x,S.y,S.team.map(m=>[m.id,m.lv,m.hp,m.skills,m.calling,m.used]),S.fleet[0].map(m=>m.skills)])`,before=run(w,shape);
 assert.ok(!/"skills":\[[^\]]*"w[1-9]"/.test(raw),'new moves are stored beside the old four, never among them');
 run(w,'S=loadGame();resume();closeUI()');assert.equal(run(w,shape),before,'reload');
 // Export and import into the other slot, through the real validation.
 run(w,`var file='';downloadJourney=(r)=>{file=r};backup();titleScreen()`);
 await run(w,`restoreFile({size:file.length,text:async()=>file},1)`);
 assert.match(run(w,'over.innerHTML'),/Load this adventure/);run(w,'nextScene();while(reel)exitReel();closeUI()');
 assert.equal(run(w,'slot'),1);assert.equal(run(w,shape),before,'import');
 // The backup of a replaced slot comes back whole.
 run(w,`save();titleScreen();askSave(1,1);confirmSaveAction()`);assert.equal(w.storage.get(KEY+'.second'),undefined);
 run(w,`askSave(1,2);confirmSaveAction();S=loadGame();resume();while(reel)exitReel();closeUI()`);assert.equal(run(w,shape),before,'backup slot');
 // Files that promise too much are turned away. Broken corners are mended.
 for(const [why,edit] of [['level 81',d=>{d.team[0].lv=81}],['level 72 without the landing',d=>{delete d.far}],['ten crests',d=>{d.crests=10}]]){
  const d=JSON.parse(raw);edit(d);run(w,'titleScreen();closeUI()');w.bad=JSON.stringify(d);
  await run(w,`restoreFile({size:9,text:async()=>bad},0)`);assert.ok(!/Load this adventure/.test(run(w,'over.innerHTML')),why)
 }
 for(const junk of ['[]','7','{"isle":9,"turn":"x","marks":[1,2],"won":{"a":-3,"b":"c"},"names":["nobody",4],"port":99}','{"landing":1,"marks":null}']){
  const d=JSON.parse(raw);d.far=JSON.parse(junk);w.storage.set(KEY,JSON.stringify(d));
  run(w,'selectSlot(0);S=loadGame();resume();while(reel)exitReel();if(!B)closeUI()');
  assert.equal(run(w,'mode'),'map',junk);assert.equal(run(w,'S.team[1].lv'),80,junk);assert.ok(run(w,'passable(S.x,S.y)'),junk)
 }
 if(!previous)return;
 // An older copy of the game, still cached on another device, opens it.
 const old=world(previous.scripts,previous.read);old.storage.set(KEY,raw);
 run(old,`S=loadGame();assert.ok(S,'readable');resume();while(reel)exitReel();if(!B)closeUI()`);
 assert.equal(run(old,'S.area+S.i'),'coast7','it wakes up at Sunspire');
 assert.ok(run(old,'S.team.every(m=>m.skills.every(k=>moves[k]))'),'with moves it knows');
 await run(old,`(async()=>{startBattle('wild',[45],40,'Wild encounter');let n=0;while(B&&n++<60){if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}await turn('move',ally().skills.find(k=>moves[k].p&&useLeft(ally(),k)>0)||'last')}assert.ok(!B);while(evolutionNext)evolutionNext();if(review)resolveOffer(false,true);closeUI();S.x+=0;S.coins+=5;save()})()`);
 const back=world(scripts);back.storage.set(KEY,old.storage.get(KEY));
 run(back,'S=loadGame();resume();while(reel)exitReel();if(!B)closeUI()');
 const want=JSON.parse(before),got=JSON.parse(run(back,shape));
 assert.deepEqual(got[0],want[0],'the Lee is untouched');assert.deepEqual(got[5].map(m=>[m[0],m[1],m[3],m[4]]),want[5].map(m=>[m[0],m[1],m[3],m[4]]),'levels, moves and callings are untouched');
 run(back,'farWorld.board();closeUI()');assert.equal(run(back,'S.area+S.far.isle'),'far1','and the Lark still knows the way')
}
function levels(){
 const w=world(scripts);run(w,setup);
 run(w,`hero(60);
  assert.equal(levelCap(),60);const m=S.team[0];
  startBattle('wild',[60],60,'Wild encounter');rewardXP(opponent(),false);assert.equal(m.lv,60);assert.equal(m.xp,0);S.battle=B=null;showMap();
  assert.ok(!learn(m).some(([k])=>k==='w2'),'nothing new on offer before the landing');
  S.far={landing:1,marks:{},won:{},names:[]};farWorld.restore(S);assert.equal(levelCap(),80);
  let gone=0;for(let lv=60;lv<80;lv++){assert.ok(xpSpan(lv+1)>xpSpan(lv));gone+=xpSpan(lv)}assert.ok(xpSpan(59)===1);
  for(let j=0;j<20;j++)growOne(m,[]);assert.equal(m.lv,80);assert.ok(m.pending.includes('w2'));
  startBattle('wild',[60],80,'Wild encounter');rewardXP(opponent(),false);assert.equal(m.lv,80);assert.equal(m.xp,0);S.battle=B=null;showMap();
  assert.ok(stats(6,80).atk>stats(6,79).atk+4,'the finished crossing shows');
  for(let t=1;t<=9;t++){assert.ok(moves['w'+t].p>=90);assert.equal(moves['w'+t].t,t);assert.ok(fxInfo[moves['w'+t].fx])}
  m.lv=60;m.xp=0;S.team.forEach(u=>{u.lv=60});assert.equal(peerLevel(),60,'old rematches wait for the crew')`)
}
// Both islands, both tides, every stage: nobody is ever cut off for good.
function ground(){
 const w=world(scripts);run(w,setup);
 run(w,`hero(60);S.far={landing:1,marks:{hester:1},won:{},names:[]};S.area='far';S.i=7;
  for(const q of farIsles)for(const r of q.rows)assert.equal(r.length,25,q.n+' '+r);
  const stages=[[0,[]],[0,['bell','moot','hobAsk']],[0,['bell','moot','hobAsk','gang','corrie','valeOut']],[1,[]],[1,['pimMet','nan','joss','brack','second']],[1,['pimMet','nan','joss','brack','iron','second','pim','crown']],[1,['pimMet','nan','joss','brack','iron','second','pim','crown','stood']]];
  const everTouched=new Set,everThere=new Set;for(const [isle,marks] of stages){const touched=new Set;for(const turn of [0,1]){
   S.far.isle=isle;S.far.turn=turn;S.far.marks=Object.fromEntries(['hester',...marks].map(k=>[k,1]));[S.x,S.y]=farWorld.isle().hub;showMap();
   const town=farWorld.flood(),tag=farWorld.isle().n+' '+marks.at(-1)+' '+turn,ok=(p,set)=>dirs.some(([a,b])=>set.has((p.y+b)*W+p.x+a));
   assert.deepEqual([S.x,S.y],farWorld.isle().hub,tag);
   for(const id of Object.values(farWorld.isle().names).map(r=>r[0]))assert.ok(ok(thingsMap.get(id),town),id+' '+tag);
   // From town, or from a bell the tide has cut off, this is what can be touched.
   const seas=[town,...landmarks.filter(q=>q.id.startsWith('bell')).map(q=>farWorld.flood(...dirs.map(([a,b])=>[q.x+a,q.y+b]).find(([x,y])=>passable(x,y))))];
   for(const p of landmarks)if(!p.mon&&seas.some(s=>ok(p,s)))touched.add(p.id);
   if(!isle&&turn)for(const p of landmarks)if(!p.mon&&p.id!=='patience')assert.ok(touched.has(p.id),p.id+' is out of reach '+tag);
   for(const p of landmarks)if(!p.mon)everThere.add(isle+p.id);for(const id of touched)everTouched.add(isle+id);
   assert.ok(thingsMap.has(objective()),objective()+' '+tag)
  }}
  assert.deepEqual([...everThere].filter(id=>!everTouched.has(id)&&!/patience/.test(id)),[],'never in reach');
  // Losing a match out on the flats puts the crew back in town, and the journal has to notice.
  S={...S,area:'far',i:7};S.far.isle=0;S.far.turn=1;S.far.marks={moot:1,bell:1,dunstan:1,at:1};[S.x,S.y]=farWorld.isle().hub;showMap();const far=thingsMap.get('corrie');
  assert.ok(/^bell/.test(objective()));[S.x,S.y]=dirs.map(([a,b])=>[far.x+a,far.y+b]).find(([x,y])=>passable(x,y));assert.equal(objective(),'corrie');
  farWorld.settle('loss','far','road0-1');assert.deepEqual([S.x,S.y],farWorld.isle().hub);assert.ok(/^bell/.test(objective()),'the journal still points across the water');
  // Wherever the water was, a crew that stops there wakes up on dry land.
  S.far.isle=0;S.far.marks={bell:1};
  for(let y=4;y<70;y+=5)for(let x=4;x<92;x+=5){S.far.turn=(x+y)%2;S={...S,x,y};showMap();assert.ok(passable(S.x,S.y),x+','+y)}`)
}
(async()=>{
 levels();console.log('levels ok');ground();console.log('ground ok');await oldSaves();console.log('old saves ok');await newSaves();console.log('new saves ok');
 await campaign();
 console.log('PASS expansion')
})().catch(e=>{console.error(e);process.exit(1)});

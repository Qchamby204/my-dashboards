start(4);delete S.haven;save();S=loadGame();resume();closeUI();
assert.equal(ferryCount(),0);assert(!ferryOpen(5));assert(ferryOpen(0));
assert(bestTrail(ferryAt(0)));assert(!bestTrail(thingsMap.get('gym')));
S.tune=[5,5,2];const startPrisms=S.items.prism;
journal();assert(over.innerHTML.includes('Wildlife'));portBoard();assert(over.innerHTML.includes('fieldNotes()'));
fieldNotes(0);assert(over.innerHTML.includes('Collect all five'));fieldNotes(5);assert(over.innerHTML.includes('Find the next light'));assert(over.innerHTML.includes('Back to morning sightings'));
for(const p of ferryStops)assert(bestTrail(ferryAt(ferryStops.indexOf(p))).length<165);
let trials=0;
for(let sample=0;sample<120;sample++){
 const s={turns:Array.from({length:9},()=>Math.floor(Math.random()*4))};
 while(!bubblePath(s.turns).includes(2)){
  let i=bubbleHint(s);assert(Number.isInteger(i));s.turns[i]=(s.turns[i]+1)%4;
  assert(++trials<2000)
 }
}
for(let n of [0,3,4,2,1,5]){
 const p=ferryAt(n),a=ferryStops[n];
 restForSight(n);assert.equal(ferryLeft(),165);assert(ferryOpen(n));
 portGo(p.id);while(path.length){walk(path.shift());portWalk()}
 if(onArrival)arrive();through();assert(watching&&watching.n===n);
 const before=S.items.prism;
 if(n===4){
  assert.match(over.innerHTML,/owlTicket/);assert.doesNotMatch(over.innerHTML,/whistle|song|owlKeys/i);
  assert.match(over.innerHTML,/sun shaped hole/);sightPlay(1);assert.equal(watching.step,0);
  assert.match(over.innerHTML,/shape of the hole/);sightHint();assert.equal(watching.hint,2);
  sightPlay(2);assert.match(over.innerHTML,/moon shaped hole/);sightPlay(0);assert.match(over.innerHTML,/star shaped hole/)
 }
 let t=0;while(watching&&t++<16){sightHint();assert(Number.isInteger(watching.hint));sightPlay(watching.hint)}
 assert(!watching);through();assert(ferryDone(n));assert.equal(before+1,S.items.prism);assert(S.seen.includes(a.id));
 assert(over.innerHTML.includes('Befriend '+names[a.id]));
 if(n===0){
  beginSight(0);for(const j of [1,3,0,2])sightPlay(j);assert.equal(before+1,S.items.prism);
  const c=S.items.chime,d=S.items.prism;S.items.chime=0;S.items.prism=0;meetSight(0);assert(duetReady());assert.equal(B.sight,0);finish('run');S.items.chime=c;S.items.prism=d
 }
 meetSight(n);assert.equal(B.sight,n);assert.equal(B.h,2);assert.equal(duelStage(),a.art);
 if(n===2)assert(B.shower);
 if(n===5){assert(opponent().glow);assert.equal(duelStage(),"haven/r4.webp")}
 finish('run');assert(!ferryCaught(n));visitSight(n);meetSight(n);
 save();S=loadGame();resume();assert.equal(B.sight,n);assert.equal(opponent().id,a.id);assert.equal(duelStage(),a.art);
 if(n===5){assert(opponent().glow);finish('win');assert(!ferryCaught(5));meetSight(5);assert(opponent().glow)}
 finish('caught');assert(ferryCaught(n));meetSight(n);assert(!B);closeUI();
 const friend=S.team.concat(S.reserve).find(m=>m.id===a.id);
 assert(friend.origin.includes(a.place));assert(friend.bond>=5);if(n===5)assert(friend.glow);
 if(!n)assert(!S.flags.taught)
}
assert.equal(S.items.prism,startPrisms+6);assert.equal(ferryCount(),5);
assert.equal(S.reserve[0].id,26);assert(loadGame().reserve[0].glow);
assert(!has('fork'));assert(!has('dispatch'));assert(!has('gym'));
portState().storm=true;restForSight(4);assert.equal(ferryPhase(),2);assert(ferryOpen(2));assert(!ferryOpen(4));assert(!ferryOpen(5));
portState().storm=false;setHavenHour(1);S.steps+=164;fieldNotes(1);assert(over.innerHTML.includes('Restart high sun'));
S.steps++;visitSight(1);assert(over.innerHTML.includes('Rest until high sun'));
toggleExplorer();restForSight(1);portGo('sight1');assert.equal(portBearing().id,'sight1');assert(!path.length);
restForSight(2);assert(!portBearing());S.crests=1;travel(1);assert(!ferryLink());assert(!thingsMap.has('sight0'));
travel(0);assert(ferryDone(5));console.log('The Star Ferry passed. Six encounters, 120 current puzzles, replay, fleeing, mid-duel reload, reserve, weather, explorer mode and return.')

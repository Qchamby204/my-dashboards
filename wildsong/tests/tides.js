// Exercise the actual puzzle transitions, not just the pathfinder.
choice=4;newAdventure();pass();assert.ok(S.team[0].first);
const starter=S.team[0];starter.nick='Brisk';starter.lv=9;starter.xp=99;starter.hp=maxhp(starter);
for(let j=0;j<24;j++)travelBond();
const quirks=starter.instinct;encounter(12);finish('caught');pass();nextScene();
assert.equal(starter.nick,'Brisk');assert.equal(starter.id,5);assert.equal(starter.instinct,quirks);assert.equal(starter.walked,24);
assert.ok(starter.bond>=4);assert.equal(firstMate(),'Brisk');
assert.equal(nickText('<b>"<bad> #'), 'bbad');
S.items.chime=200;
let runs=0,tides=0;
for(let i=0;i<8;i++){
 S.crests=i;travel(i);assert.ok(bestTrail(thingsMap.get('skiff')));
 interact('skiff');launchSkiff();
 const c=channels[i],exact=wayHome(c,c.start,0);
 assert.equal(exact.length,i+3);hintTack();
 await rowBoat(exact[0]);undoTack();assert.equal(crossingRun.pos,c.start);
 for(let d of exact)await rowBoat(d);
 pass();assert.match(over.innerHTML,/Three Trail crystals/);assert.ok(has('perfect')&&has('lantern'));assert.equal(S.flags['par'+i],i+3);
 let stock=S.items.chime;launchSkiff();
 for(let d of exact)await rowBoat(d);
 assert.equal(stock,S.items.chime);assert.equal(tideCount(),i+1);
 fishAt(1);assert.equal(B,null,'Dusk requires a crest');
 for(let j=0;j<=1;j++){
  if(j)S.crests=i+1;
  fishAt(j);assert.ok(B.cove);assert.equal(B.dusk,!!j);assert(!B.squall);assert(!inSquall());assert.equal(opponent().id,shoals[i][j]);
  assert.ok(opponent().glow);finish('run');fishAt(j);assert.ok(opponent().glow);
  let id=opponent().id;finish('caught');pass();nextScene();closeUI();
  assert.ok(S.caught.includes(id));assert.ok(has('gleam'+j+'-'));
  assert.equal([...S.team,...S.reserve].at(-1).origin,tideNames[i]);tides++;
 }
 setGear(0,i);assert.equal(starter.relic,i);setGear(1,i);assert.equal(starter.relic,-1);assert.equal(S.team[1].relic,i);closeUI();
 runs++;
}
assert.ok(S.flags.flotilla);assert.equal(tideCount(),8);
console.log('Passed',runs,'Lantern Runs at par,',tides,'tide catches, gear transfer, personal histories and evolution continuity.');
travel(0);
let body=JSON.stringify(S);
await restoreFile({size:body.length,text:async()=>body});
assert.ok(over.innerHTML.includes('Load this adventure'));nextScene();assert.equal(S.team[0].nick,'Brisk');
assert.equal(tideCount(),8);assert.equal(S.team[1].relic,7);
for(let i=0;i<8;i++){
 travel(i);let p=landmarks.find(v=>v.mon&&bestTrail(v));
 assert.ok(p);S.items.lure=1;baitSpot(areas[i].w[0],p.id);assert.equal(S.items.lure,0);
 if(!B){showMap();assert.equal(thingsMap.get(p.id).mon,areas[i].w[0]);interact(p.id)}
 assert.equal(opponent().id,areas[i].w[0]);assert.equal(S.scent,undefined);finish('run')
}
travel(0);S.team=[joinCrew(make(6,36),'Bellhaven'),joinCrew(make(45,41),'Bellhaven')];
S.team[0].bond=75;S.team[1].hp=10;S.team[1].relic=1;
startBattle('gym',[1,3],14,'Example');
B.h=2;assert.equal(rallyCost(),2);await turn('rally');assert.equal(rallyCost(),3);
opponent().hp=1;B.intent='tap';await turn('move','s6');assert.ok(swapFree());
const turnNo=B.turn;await turn('swap',1);assert.equal(B.turn,turnNo);assert.ok(ally().hp>10);assert.ok(!swapFree());
ally().relic=7;ally().hp=3;B.guarding=false;
assert.equal(tacticalDamage(false,120,false,moves.tap,true),2);assert.ok(once('lantern',true));
assert.equal(tacticalDamage(false,120,false,moves.tap),2);assert.ok(!once('lantern',true));
assert.equal(tacticalDamage(false,120,false,moves.tap),3);
let forecasts=0;
for(let inst=0;inst<6;inst++)for(let item=0;item<8;item++)for(let own of [true,false]){
 const prior=JSON.stringify(S);ally().instinct=inst;ally().relic=item;B.us.prior='a2';B.turn=3;
 const test=JSON.stringify(S),predicted=previewDamage(own,'s45');
 assert.equal(JSON.stringify(S),test);
 const raw=own?damage(ally(),opponent(),moves.s45,B.us,B.them,B.h>=4,false,.9):damage(opponent(),ally(),moves.s45,B.them,B.us,false,false,.9);
 // A rival's forecast shows the whole threat. The hit itself stops at your HP.
 assert.equal(own?predicted[0]:Math.min(predicted[0],ally().hp),tacticalDamage(own,raw,own&&B.h>=4,moves.s45));
 S=JSON.parse(prior);B=S.battle;forecasts++
}
finish('loss');nextScene();closeUI();console.log('Passed',forecasts,'instinct/gear forecasts, tracking, free handoffs, bond Rally, lethal hit protection and save import.');

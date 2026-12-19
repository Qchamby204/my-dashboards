// An old save can play either version of the festival independently of the campaign.
function completePair(){
 for(let i=0;i<36&&portState().pair;i++){
  const p=portState().pair;
  orderPair(p.charge===3&&!p.orders.some(o=>o?.move===3)?3:0)
 }
 assert(!portState().pair,'Doubles should end');pass()
}
for(const pick of [0,1]){
 start(1);
 const old=JSON.parse(JSON.stringify(S));delete old.haven;S=retainSlot(old);showMap();
 assert.equal(festivalProgress(),0);
 for(const id of ['stage','games','cider','anglers','belfry','studio','duets','racer','lark']){
  const p=thingsMap.get(id);assert(bestTrail(p),'Walkable at opening • '+id)
 }
 assert(!bestTrail(thingsMap.get('dig')));
 toggleExplorer();portGo('stage');assert.equal(portBearing().id,'stage');assert(!path.length);
 toggleExplorer();go('stage');assert(path.length>0);
 interact('stage');pass();
 assert.equal(fairBoard.width,3);
 placeFirefly(1);placeFirefly(-1);assert.equal(fairBoard.lit.length,0);
 placeFirefly(0);placeFirefly(2);placeFirefly(6);assert.deepEqual(fairBoard.lit,[0]);
 placeFirefly(0);assert.equal(fairBoard.lit.length,0);
 [0,5,7].forEach(placeFirefly);assert(!fairBoard);pass();assert.equal(portState().tokens,5);
 lanternFair();assert.equal(fairBoard.width,4);
 [2,4,9,15].forEach(placeFirefly);assert(!fairBoard);assert.equal(portState().tokens,7);nextScene();closeUI();
 bellRopes();assert(over.innerHTML.includes('three witnesses'));fitBellTag(6,0);assert(!portState().tower);closeUI();
 assert.equal(festivalProgress(),1);
 interact('racer');pass();assert.equal(await simulate(),'win');
 assert.equal(festivalProgress(),2);
 function lens(){interact('studio');walkSpot(2);walkSpot(0);pass()}
 if(!pick)lens();
 interact('cider');walkSpot(1);
 for(let step of [21,22,17,12,7,2,7,8,9,14,9,4])orchard(step);pass();
 assert(portState().farm);
 interact('anglers');castLine();
 for(let j=0;fishing&&j<15;j++){
  const f=fishing;fishTurn(f.pull+f.pattern[(f.step+f.fish)%9]<5)
 }
 pass();assert(portState().hook);
 if(pick)lens();
 assert.equal(festivalProgress(),5);
 interact('belfry');walkSpot(1);fitBellTag(0,2);assert(!portState().tower);
 assert(over.innerHTML.includes('Leaves grow'));fitBellTag(0,1);fitBellTag(2,2);assert(!portState().tower);
 fitBellTag(6,0);pass();
 assert(portState().storm);assert.equal(festivalProgress(),6);
 interact('lark');walkSpot(0);pass();walkSpot(1);helm('0110');nextScene();
 walkSpot(0);pumpGame(21);assert.equal(bilge.at,20);
 for(let k of [20,21,22,22,17,12,7,2,2,3,4])pumpGame(k);
 assert(portState().hold);nextScene();walkSpot(1);pass();
 const crewBefore=JSON.stringify(S.team);startPair('wreck',0,-1);
 orderPair(0);closeUI();S=loadGame();showMap();duetBoard();
 assert.equal(currentSinger(portState().pair),1);undoPair();assert.equal(currentSinger(portState().pair),0);
 assert.equal(JSON.stringify(S.team),crewBefore);completePair();assert(portState().defended);
 walkSpot(1);pass();assert(B.barrier);assert(B.shower);
 const choose=chooseLantern;chooseLantern=()=>{choose();through(pick)};
 assert.equal(await simulate(),'win');chooseLantern=choose;
 assert.equal(portState().choice,pick+1);assert(!portState().storm);assert.equal(festivalProgress(),7);
 interact('stage');pass();nextScene();assert.equal(festivalProgress(),8);assert(festivalNight());
 const t=portState().tokens;returnLight(true);pass();assert.equal(portState().tokens,t);
 if(!pick){visitRoom(1);walkSpot(0);assert(reel);pass()}else{pierStory();pass()}
 // Daylight and dusk require explicit evolution and move decisions.
 const owl=joinCrew(make(109,10),'Belfry');owl.bond=12;S.team.push(owl);
 setTide(pick?4:0);const target=pick?111:110;
 const oldMoves=owl.skills.join();assert.equal(dawnWing(owl),target);
 evolveOwl(1,target);assert(evolutionNext);evolutionNext();assert(review);resolveOffer(false,true);
 assert.equal(owl.id,target);assert.equal(oldMoves,owl.skills.join());
 nursery();makeEgg(1,0);const instinct=S.team[0].instinct;
 hatchEgg();assert(portState().egg);S.steps+=100;hatchEgg();pass();
 assert.equal(S.team.at(-1).id,109);assert.equal(S.team.at(-1).instinct,instinct);
 S.crests=1;showMap();digAmber();dustAmber(excavation.at);pass();assert.equal(opponent().id,112);await turn('run');
 for(let id of [3,6,9]){
  S.team=[joinCrew(make(id,30),'Bellhaven')];showMap();startBattle('wild',[10],31,'Awakening');
  B.h=4;wakeStarter();assert(B.burstUsed);assert(isAscended(ally()));assert.equal(B.h,0);
  S=loadGame();showBattle();assert(isAscended(ally()));B.turn+=3;assert(!isAscended(ally()));await turn('run')
 }
}
S.team=[3,6,9,111].map(id=>joinCrew(make(id,35),'Bellhaven'));showMap();
for(let round=0;round<3;round++){
 for(let a=0;a<4&&(portState().cup||0)===round&&!portState().cups;a++){
  startPair('cup',a,(a+1)%4);completePair()
 }
 assert(portState().cups||portState().cup>round,'Cup round '+round)
}
setDifficulty('standard');startBattle('road',[10,113,20],12,'A test');
assert(B.standard&&!B.veteran);assert(B.foes.every(m=>m.standard&&m.hp===maxhp(m)));
console.log('Bellhaven passed • 2 endings, fireflies, brass tags, optional clue order, doubles, cup, nursery, 2 owl evolutions, 3 awakenings, fossil and mid-turn saves.');


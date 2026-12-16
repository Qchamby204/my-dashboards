for(let s of [1,4,7]){
 start(s);S.veteran=veteranRun;let losses=0;
 async function duel(id,kind=id){
 let n=0;
 do{
 healAll();interact(id);
 if(id==='gym'&&!has('tune'))answerOrder.map(n=>pattern[n]).forEach(hitNote);
 through();assert.equal(B?.kind,kind,'attempting '+id+' at '+S.i+' stage '+stage())
 if(await simulate()==='win')break;
 if(++n>10)throw Error('losses '+S.i+' '+id);
 losses++;
 healAll();encounter();await simulate()
 }while(true)
 }
 for(let i=0;i<8;i++){
 travel(i);
 if(i===5){
  assert.ok(thingsMap.has('voltWitness'));
  assert.ok(bestTrail(thingsMap.get('voltWitness')));
  const item=voltridgeChoice()===1?'brew':'prism',stock=S.items[item];
  interact('voltWitness');nextScene();
  assert.equal(S.items[item],stock+2);
  interact('voltWitness');nextScene();
  assert.equal(S.items[item],stock+2);
 }
 let a=areas[i];
 interact('friend');through();assert.equal(objective(),'site');interact('site');through((i+s)%2);if(B){finish('caught');interact('site');through((i+s)%2)}assert.equal(objective(),'guard');
 for(let id of a.w.slice(0,i===0?3:1)){if(S.team.length===6)break;if(S.caught.includes(id))continue;encounter(id);finish('caught')}
 await duel('guard');assert.equal(objective(),'bridge');
 if(i===4){
  interact('bridge');
  assert.ok(onVoltridgeRoute());
  completeVoltridge((i+s)%2);
  assert.equal(objective(),'vault');
 }else{
 interact('bridge');tryBridge(ch().bridge[3]);through();assert.ok(bridgeOpen());assert.equal(objective(),'windgate');
 interact('windgate');through();assert.equal(objective(),'fork');
 takePath(1);interact('reeds');reedVisit(false);assert.equal(objective(),'lookout');
 interact('lookout');through();assert.equal(objective(),'coach0');await duel('coach0','road');
 for(let id of ['signalA','signalB']){assert.equal(objective(),id);interact(id);through()}
 interact('rescue');for(let k=0;k<9&&fieldPuzzle;k++)rescueInput(rescueHint());through();
 assert.equal(objective(),'far');interact('far');assert.equal(objective(),'vault');closeUI();
 }
 interact('camp');evening();through(1);assert.ok(has('fire'));enterVault();for(let j of sealOrder()){assert.equal(objective(),'seal'+j);touchSeal(j);
 if(mechanisms[i]&&j===sealOrder().at(-1)){
 assert.ok(!has('device'));let run={1:[2,4],3:[1,3,0,2],5:[0,0,0,1,1,2,2,3],7:[0,5,7,4]}[i];
 run.forEach(deviceTap);assert.ok(has('device'),'device on '+i)
 }
 closeUI();leaveVault();enterVault()}
 interact('verse');through();assert.ok(has('verse'));await duel('warden');assert.equal(objective(),'heart');await duel('heart','deep');assert.equal(vaultMode,false);assert.equal(objective(),'gym');
 await duel('gym');assert.equal(S.crests,i+1);
 if(s===1)console.log(i,'party',S.team.map(m=>m.lv).join(),'next expected',a.l+6,'losses',losses)
 }
 travel(0);interact('light');through();assert.ok(has('bonus'));travel(7)
 for(let j=0;j<4;j++){await duel('light','choir');assert.equal(S.choir,j+1)}
 assert.equal(taskName(),'Face Vale at the lantern');await duel('light','lantern');assert.ok(S.flags.lantern7);
 let verses=0;while(lockSong){verses++;[...lockSong.answer].forEach(lockNote);through()}
 assert.equal(verses,2);assert.ok(S.caught.includes(50));assert.ok(S.flags.coda);assert.ok(S.jar===0||S.jar===1);assert.ok(S.flags.stranger);
 assert.ok(!S.team.concat(S.reserve).some(m=>m.id===50));const mates=S.team.length+S.reserve.length;
 travel(7);interact('light');through(0);assert.equal(S.flags.orisonMate,1);assert.equal(S.team.length+S.reserve.length,mates+1);
 console.log(names[s],S.crests,'crests',S.choir,'choir battles',losses,'losses, party levels',S.team.map(m=>m.lv),'turns',hits);hits=0;
}

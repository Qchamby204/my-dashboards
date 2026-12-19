for(let s of [1,4,7]){
 start(s);S.veteran=veteranRun;S.standard=!!globalThis.standardRun;let losses=0;
 async function duel(id,kind=id){
 let n=0;
 do{
 healAll();interact(id);
 if(id==='gym'&&!has('tune')){
  assert(currentChart());assert(!routeChart.echo);
  const plan=routeChart.route.flatMap(n=>Array(chartTurns(n)).fill(n));
  assert(plan.length);plan.forEach(turnChart);
  assert(has('tune'));assert(!routeChart)
 }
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
 for(const step of harbourOrders[i]){
  const id={meet:'friend',trace:'site',guard:'guard'}[step];
  assert.equal(objective(),id,'First coast tasks on '+i);
  if(id==='guard'){
   for(let id of a.w.slice(0,i===0?3:1)){if(S.team.length===6)break;if(S.caught.includes(id))continue;encounter(id);finish('caught')}
   await duel('guard');
  }else{
   interact(id);through((i+s)%2);
   if(B){finish('caught');interact(id);through((i+s)%2)}
  }
  assert(has(step),'Finished '+step+' on '+i)
 }
 assert.equal(objective(),'bridge');
 if(i===4){
  interact('bridge');
  assert.ok(onVoltridgeRoute());
  completeVoltridge((i+s)%2);
  assert.equal(objective(),'vault');
 }else{
 interact('bridge');for(let k=0;k<12&&bridgeRun;k++)tryBridge(bridgeAssist());through();assert.ok(bridgeOpen());assert.equal(objective(),'windgate');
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
 interact('verse');through();assert.ok(has('verse'));await duel('warden');assert.equal(objective(),'heart');await duel('heart','deep');assert.equal(vaultMode,false);
 if(i===7){
  assert.equal(S.crests,7);
  for(let j=0;j<4;j++){assert.equal(objective(),'light');await duel('light','choir');assert.equal(S.choir,j+1)}
 }
 assert.equal(objective(),'gym');
 await duel('gym');assert.equal(S.crests,i+1);
 if(s===1)console.log(i,'party',S.team.map(m=>m.lv).join(),'next expected',a.l+6,'losses',losses)
 }
 travel(0);interact('light');through();assert.ok(has('bonus'));travel(7)
 const crewBefore=S.team.length+S.reserve.length;
 assert.equal(objective(),'light');interact('light');through();assert(!B);
 [0,1,2].forEach(rescueAtGate);
 assert(S.flags.orisonFreed);finishLastVerse();through();assert(S.flags.coda);
 assert(!S.caught.includes(50));assert(bookOwn(50));assert.equal(S.team.length+S.reserve.length,crewBefore);
 console.log(S.veteran?'Veteran':S.standard?'Standard':'Story',names[s],S.crests,'crests',S.choir,'choir battles',losses,'losses, party levels',S.team.map(m=>m.lv),'turns',hits);hits=0;
}

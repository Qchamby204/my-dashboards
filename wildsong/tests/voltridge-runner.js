function completeVoltridge(powered){
 function walkToGoal(expected){
  const id=objective(),spot=thingsMap.get(id);
  assert.equal(id,expected);
  const walking=bestTrail(spot);
  assert.ok(walking,'no walking route to '+id);
  walking.forEach(d=>{S.x+=dirs[d][0];S.y+=dirs[d][1]});
  interact(id)
 }
 walkToGoal('voltGuide');nextScene();
 walkToGoal('voltSignal');
 const controls=powered?[0,1,2]:[1,1,0];
 function solve(id,answers){
  answers.forEach((correct,step)=>{
   const actions=Array.from(over.innerHTML.matchAll(/onclick="(voltAnswer[^"]+)"/g),m=>m[1]);
   assert.equal(actions.length,3);
   assert.match(actions[correct],new RegExp(id+"',[0-9]+,true,"));
   const run=actions[correct];
   assert.equal(run.split(',')[1],String(step));
   eval(run)
  })
 }
 solve('voltSignal',controls);
 if(!powered)nextScene();
 assert.ok(has('voltSignal'));
 walkToGoal('voltArchive');
 if(powered)solve('voltArchive',[1,0,2]);
 else{nextScene();voltLedger(true)}
 assert.ok(voltComplete());
 nextScene();
 if(powered)walkToGoal('voltUpperLift');
 walkToGoal('voltExit');
 assert.equal(S.area,'coast');
 assert.ok(routeClear());
 assert.ok(bestTrail(thingsMap.get('vault')));
 assert.ok(voltAftermath(5).includes(powered?'cylinder':'ledger'));
}

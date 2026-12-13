// Simulate all nine difficulty/starter combinations. A loss on Veteran may require a rematch.
start(1);S.crests=1;travel(1);
for(let rule of ['story','standard','veteran'])for(let hero of [2,5,8]){
 S.standard=rule==='standard';S.veteran=rule==='veteran';S.team=[hero,20,11,13,119,15].map(id=>make(id,16));S.coral={permit:true,sub:true,archive:true,lit:true};healAll();
 launchDive();keyDuel('undertow');assert.equal(B.under,true);
 const seenFoes=new Set();let steps=0,attempt=0;do{
 if(attempt>0){healAll();launchDive();keyDuel('undertow')}
 attempt++;
 for(let n=0;n<90&&B;n++){
  let foe=opponent();if(!seenFoes.has(foe.id)){
   seenFoes.add(foe.id);valvePanel();
   assert(over.innerHTML.includes({120:'glass',116:'island shell',122:'charges'}[foe.id]));closeUI()
  }
  if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}
  if(foe.id!==120&&waveType()===3&&B.valve!==B.index)flipValve();
  if(heavyTurn()&&!B.them.stun&&!(B.turn<B.restUntil)){await turn('guard');continue}
  const m=ally(),ks=m.skills.filter(k=>useLeft(m,k)>0&&moves[k].p&&k!=='soft');
  const power=k=>damage(m,opponent(),moves[k],B.us,B.them);
  await turn('move',ks.sort((a,b)=>power(b)-power(a))[0]||'last');steps++
 }
 }while(outcome==='loss'&&attempt<7);
 console.log(rule,names[hero],outcome,attempt,steps,[...seenFoes].join('|'));
 assert(!B);assert.equal(outcome,'win');assert.equal(seenFoes.size,3)
}
// Standard can lead with the turtle before the jellyfish.
S.standard=true;S.veteran=false;S.crests=1;S.team=[make(2,14),make(5,14)];S.coral={permit:true,lit:true,sub:true,archive:true};
launchDive();keyDuel('undertow');B.index=1;[B.foes[2],B.foes[1]]=[B.foes[1],B.foes[2]];
valvePanel();assert(over.innerHTML.includes('island shell'));B.turn=1;B.ebb=false;opponent().hp=5;orreryTurn();assert(opponent().hp>5);
B.index=2;valvePanel();assert(over.innerHTML.includes('charges'));opponent().hp=5;orreryTurn();assert.equal(opponent().hp,5);
console.log('Reordered Standard team abilities passed');

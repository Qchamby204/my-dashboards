// Exercise real combat and capture at the level of a typical Forge Crest team.
start(1);S.crests=3;travel(2);S.flags.taught=1;
const base=JSON.stringify(S);
for(let rule of ['story','standard','veteran'])for(let hero of [2,5,8]){
 S=retainSlot(JSON.parse(base));showMap();
 S.standard=rule==='standard';S.veteran=rule==='veteran';S.team=[hero,20,11,13,119,15].map(id=>make(id,22));
 S.cinder={jun:1,third:1,first:1,second:1,duo:true,axle:true,lens:true,apples:true};
 healAll();coalDuel('silas');let attempts=0,cnt=0,drives=0;
 do{
 if(attempts++){healAll();coalDuel('silas')}
 for(let i=0;i<90&&B;i++){
  if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}
  if(heavyTurn()&&!B.them.stun&&!(B.turn<B.restUntil)){await turn('guard');continue}
  if(B.boiler.heat===3){fireSteam(1);drives++}
  const m=ally(),ks=m.skills.filter(k=>useLeft(m,k)>0&&moves[k].p&&k!=='soft');
  const power=k=>steamHit(true,damage(m,opponent(),moves[k],B.us,B.them),moves[k],true);
  await turn('move',ks.sort((a,b)=>power(b)-power(a))[0]||'last');cnt++
 }
 }while(outcome==='loss'&&attempts<6);
 console.log(rule,names[hero],'Silas',outcome,attempts,cnt,'hits',drives,'boosts');
 assert(!B);assert.equal(outcome,'win');assert(coals().boss);
 S.cinder.ending=1;S.cinder.notes=7;S.items.prism=10;S.hold=true;
 for(let retry=0;retry<5&&!bookOwn(132);retry++){
  healAll();coalDuel('cantara');assert.equal(opponent().id,132);
  for(let i=0;i<75&&B;i++){
   if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}
   if(chance('prism')===100){await turn('catch','prism');break}
   if(heavyTurn()&&!B.them.stun&&!(B.turn<B.restUntil)){await turn('guard');continue}
   if(chance('prism')>0){await turn('guard');continue}
   const m=ally(),ks=m.skills.filter(k=>useLeft(m,k)>0&&moves[k].p&&k!=='soft');
   const power=k=>damage(m,opponent(),moves[k],B.us,B.them);
   await turn('move',ks.sort((a,b)=>power(b)-power(a))[0]||'last')
  }
 }
 assert(bookOwn(132));console.log(rule,names[hero],'Cantara caught')
}

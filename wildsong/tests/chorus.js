start(1);
assert.equal(speciesTotal,282);assert.equal(longLines.filter(f=>f.count===4).length,20);assert.equal(longLines.filter(f=>f.count===3).length,18);
assert.equal(names.filter((n,id)=>secretId(id)).length,14);
assert.equal(new Set(names.slice(1).map((_,i)=>moves['s'+(i+1)].name)).size,282);
for(let i=0;i<8;i++){
 S.crests=i;travel(i);familyGuide();guideUI();crownBook();closeUI();
 for(const f of longLines.filter(t=>t.isle===i)){
  const p=thingsMap.get(linePoint(f));
  assert.equal(p.mon,f.first);assert.ok(bestTrail(p));assert.ok(trackable(f.first));
  assert.ok(f.levels[0]>areas[i].l+2);
  for(let j=0;j<f.count;j++){
   const k=f.first+j;
   assert.equal(ancestry(k).length,f.count);
   assert.equal(ev[k],f.levels[j]);assert.ok(!ev[k]||ev[k]<=60);assert.equal(regionsOf(k)[0],i);
   assert.ok(Number.isInteger(maxhp(make(k,30))));
   assert.equal(moves['s'+k].name,freshDex[k-142].move);entry(k,true);closeUI();
  }
  interact(p.id);assert.equal(opponent().id,p.mon);await turn('run');assert(!active(p));
 }
 if(i===7)continue;
 const z=crowns[i],id=z.id,p=thingsMap.get('diadem');
 assert.ok(!legendVisible(p));const trail=bestTrail(p);assert.ok(trail.length>0);
 for(let d of trail){S.x+=dirs[d][0];S.y+=dirs[d][1]}
 assert(!legendVisible(p));interact('diadem');assert(!foundLair(id));S.crests++;
 assert(legendVisible(p));interact('diadem');through();assert(foundLair(id));
 const initial=ringScore(z);assert.notEqual(initial.current,initial.full);
 ringTap(id,0);save();S=loadGame();resume();assert.equal(ringScore(z).current,initial.current^initial.notes[0]);
 ringTap(id,-1);
 let taps=0;
 while(!awakened(id)){
  const hint=ringHint(ringScore(z));assert(hint>=0);ringBoard(id,true);ringTap(id,hint);assert(++taps<=10)
 }
 through();fightCrown(id);assert(legendFight());assert.equal(chance('prism'),0);assert.equal(duelStage(),lairArt(id));
 await turn('run');assert(!pact(id));assert(awakened(id));
 S.hold=true;S.items.prism=10;
 S.team=[145,149,161,177,189,197].map(n=>make(n,z.base));restoreCrew(S);
 interact('diadem');fightCrown(id);assert(legendFight());
 let phase=false;
 for(let j=0;B&&j<75;j++){
  if(B.descent&&!phase){phase=true;save();S=loadGame();resume();assert.equal(B.descent,true)}
  if(!ally().hp){await turn('swap',S.team.findIndex(m=>m.hp));continue}
  if(chance('prism')===100){await turn('catch','prism');break}
  if((heavyTurn()||chance('prism')>0)&&!(B.turn<B.restUntil)){await turn('guard');continue}
  const m=ally(),ks=m.skills.filter(k=>useLeft(m,k)>0&&moves[k].p&&k!=='soft');
  await turn('move',ks.sort((a,b)=>previewDamage(true,b)[0]-previewDamage(true,a)[0])[0]||'last')
 }
 assert.ok(phase);assert.ok(pact(id),z.n);assert.equal(crownCount(),i+1);assert.equal(legendTotal(),i+1);assert.equal(taleCount(),0);
 interact('diadem');fightCrown(id);assert(!B);closeUI();
 console.log(z.n,'caught •',taps,'notes •',trail.length,'steps')
}
assert.ok(S.flags.sevenLights);const total=S.items.prism;signalEnd();through();assert.equal(S.items.prism,total);
for(const id of [51,52,53,54,123,132,141]){register(id);assert.ok(spiritFigure(make(id,30),true).includes('roster/'+id+'.webp'));crownedView(id)}
assert.equal(legendTotal(),14);assert.equal(taleCount(),4);
console.log('Seven Crowns passed, 38 habitats, puzzle and phase saves, 7 repeat challenges, 7 captures, epilogue, 14 bonds.')

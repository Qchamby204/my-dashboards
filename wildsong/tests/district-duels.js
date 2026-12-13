// Play through the extra teams with the normal battle AI, including escalating
// rematches, to catch invalid level, move and party data after a reload.
start(4);
S.crests=8;
let count=0;
for(let i=0;i<8;i++){
 travel(i);
 S.team=[3,6,9,46,42,27].map(id=>make(id,60));restoreCrew(S);
 for(let n=8;n<=13;n++){
  if(n===13)enterVault();
  for(let duel=0;duel<2;duel++){
   healAll();interact('coach'+n);through();
   assert.equal(B.routeId,n);
   assert.equal(B.foes.length,regionTeams[i][n-8].length+duel);
   assert.ok(B.foes.every(m=>names[m.id]&&m.skills.length===4&&m.skills.every(k=>moves[k])));
   const outcome=await simulate();
   if(!duel)assert.equal(outcome,'win','First match at '+i+' / '+n);
   if(outcome==='loss'&&n===13&&!vaultMode)enterVault();
   count++
  }
 }
 assert.equal(districtScore(),6)
}
console.log(count,'district battles played including rematches,',hits,'turns.')

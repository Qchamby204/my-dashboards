// Exercise the shared preview/resolution path on a disposable campaign.
choice=1;newAdventure();pass();S.flags.taught=1;S.flags.firstWild=true;
function fightForTest(kind='wild',ids=[12],difficulty='story'){
 closeUI();B=S.battle=null;showMap();S.standard=difficulty==='standard';S.veteran=difficulty==='veteran';
 S.team=[3,6,9,11].map(n=>make(n,60));restoreCrew(S);S.charm='';
 startBattle(kind,ids,32,'Training');assert.equal(B.kind,kind)
}
for(const d of ['story','standard','veteran']){
 fightForTest('wild',[12],d);
 const old=d==='veteran',portion=old?0:d==='story'?.30:.20;
 const leadHP=maxhp(ally()),healing=Math.ceil(leadHP*portion);
 assert.equal(adventureDamage(true,40,moves.s3),40);
 assert.equal(adventureDamage(false,40,moves.s12),old?40:30);
 const first=ally();first.hp=9;S.team[1].hp=4;S.team[2].hp=0;S.team[3].hp=2;
 first.used.tap=4;B.participants=[0,1];opponent().hp=2;B.h=4;
 assert.equal(chance('chime'),100);
 await turn('catch','chime');assert(!B);
 assert.equal(first.hp,9+healing);assert.equal(first.used.tap,4);
 assert.equal(S.team[1].hp,4+Math.ceil(maxhp(S.team[1])*portion));
 assert.equal(S.team[2].hp,0);assert.equal(S.team[3].hp,2);
 assert.equal(S.team.at(-1).hp,maxhp(S.team.at(-1)));
 if(!old)assert(over.innerHTML.includes('recovered'));
 assert.equal(loadGame().team[0].hp,first.hp);
 fightForTest('wild',[13],d);ally().hp=12;await turn('run');assert.equal(S.team[0].hp,12);
 fightForTest('guard',[20,18],d);ally().hp=9;
 assert.equal(adventureDamage(true,40,moves.s3),old?40:46);
 assert.equal(adventureDamage(true,40,moves.soft),40);
 assert.equal(adventureDamage(false,40,moves.s20),old?40:28);
 opponent().hp=1;B.h=4;await turn('finale',3,1);
 assert.equal(B.index,1);
 // Grovarch's Finale heals the party before the between-foe recovery.
 assert.equal(ally().hp,9+Math.ceil(leadHP*.12)+healing);
 const after=ally().hp;S=loadGame();resume();assert.equal(ally().hp,after);
 assert.equal(recoveryRate(),portion);
 fightForTest('gym',[20,17],d);
 assert.equal(recoveryRate(true),portion/2);
 const big=adventureDamage(false,180,moves.s20);
 if(old)assert.equal(big,180);else assert(big>leadHP*.45&&big<180*.82);
 fightForTest('legend',[54],d);assert.equal(adventureDamage(true,44,moves.s3),44);
 assert.equal(recoveryRate(true),portion/2)
}
fightForTest('guard',[20,17]);ally().hp=3;B.handoff=true;B.intent='tap';
const saved=JSON.stringify(S);assert(koRisk());assert.match(practiceHint(),/KO risk/);
assert.equal(battleCue(),'team');assert.match(scout(),/switch without/);
assert.equal(JSON.stringify(S),saved);
B.them.stun=true;assert(!koRisk());B.them.stun=false;B.them.reversed=B.turn;assert(!koRisk());delete B.them.reversed;
ally().relic=7;assert(!koRisk());assert(once('lantern',true));
B.event='cup';assert.equal(adventureDamage(false,60,moves.tap),60);assert.equal(recoveryRate(),0);
delete B.event;B.kind='echo';assert.equal(adventureDamage(true,60,moves.tap),60);assert.equal(recoveryRate(),0);
fightForTest();ally().hp=maxhp(ally())-1;opponent().hp=1;B.intent='tap';await turn('move','tap');
assert.equal(S.team[0].hp,maxhp(S.team[0]));assert(!B);
console.log('Adventure balance: all difficulties, KO warning, win/catch/run, fainted and benched allies, saved recovery, competitions and legendary catch damage passed.');

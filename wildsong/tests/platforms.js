for(let vet of [false,true]){
 start(7);S.veteran=vet;S.crests=8;S.flags.mailbag=1;
 for(let champion of [false,true]){
 S.flags.lastRun=champion?2:0;
 for(let i=0;i<8;i++){
 travelRail(i);S.team=[3,6,9,57,66,69].map(k=>make(k,champion?59:Math.min(60,areas[i].l+4)));let n=0;
 do{
 healAll();interact('racer');through();assert.equal(B.kind,'rail');
 if(await simulate()==='win')break;
 if(++n>8)throw Error('Repeating loss at '+i);
 }while(true)
 assert.ok(has('rail'));if(champion)assert.ok(has('express'))
 }
 }
 assert.equal(expressCount(),8);assert.ok(S.flags.pudding);console.log('All 16 rail matches',vet?'Veteran':'Story',hits,'total turns')
}

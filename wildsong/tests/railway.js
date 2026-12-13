for(let result of [1,2]){
 choice=1;newAdventure();pass();S.crests=8;S.team=[make(1,5)];if(result===2)S.team=[1,4,7,13,26,24].map(v=>make(v,30));
 starMap();pass();assert.equal(S.flags.mailbag,1);
 for(let i of [0,3,4,5,2,1,7,6]){
 travelRail(i);
 assert.equal(S.i,i);
 for(let p of landmarks){assert.ok(route(S.x,S.y,p.x,p.y,true),'route '+i+' '+p.id);assert.equal(terrain(S.x,S.y),':');if(p.who)assert.ok(castNames[p.obj])}
 console.log('Station',i,landmarks.length,'points,',map.flat().filter(v=>v==='g').length,'grass')
 assert.equal(taskId(),'contact');railJournal();closeUI();
 interact('contact');pass();assert.equal(taskId(),'case');save();S=loadGame();resume();assert.equal(S.area,'rail');
 let s=stops[i];interact('case');
 if(s.kind==='dial'){let ans=dialSolve(trailNodes.at(-1),[]);assert.ok(ans);dialHint();dialMove(ans[0]);dialUndo();ans.forEach(dialMove)}
 if(s.kind==='code'){signalAnswer((s.answer+1)%3);assert.ok(!has('opened'));signalAnswer(s.answer)}
 if(s.kind==='find'){closeUI();interact(landmarks.find(p=>p.mon===s.want).id);assert.equal(opponent().id,s.want);finish('run');interact('case')}
 assert.equal(taskId(),'post');closeUI();interact('post');pass();assert.ok(has('posted'));closeUI();
 interact('racer');pass();assert.equal(B.kind,'rail');save();S=loadGame();resume();finish('loss');nextScene();assert.equal(S.x,20);assert.equal(S.y,26);
 interact('racer');pass();finish('win');pass();nextScene();assert.ok(has('rail'));
 guideUI();for(let f of ['own','miss','here','all'])setFilter(f);for(let id=1;id<=speciesTotal;id++)entry(id);
 closeUI()
 }
 assert.equal(stamps(),8);lastRun();while(reel)nextLine(result-1);nextScene();
 assert.equal(S.flags.lastRun,result);assert.ok((result===1?S.team:S.reserve).at(-1).glow);interact('racer');pass();assert.ok(B.foes.at(-1).ace);finish('win');pass();nextScene();
 for(let i=0;i<8;i++)if(!has('express',i)){
 travelRail(i);interact('racer');pass();assert.ok(B.foes.every(f=>f.lv>=54));finish('win');pass();nextScene();pass()
 }
 assert.equal(expressCount(),8);assert.ok(S.flags.pudding);let giftCount=S.reserve.length+S.team.length;
 expressFinal();pass();assert.equal(S.reserve.length+S.team.length,giftCount);
 returnCoast();assert.equal(S.i,0);assert.equal(S.x,hubs[0]);assert.equal(S.y,42);assert.equal(S.area,'coast');
 for(let i=55;i<=speciesTotal;i++){let m=moves['s'+i];assert.ok(fxInfo[m.fx])}
 for(let i=0;i<8;i++){travel(i);flag('tune');interact('gym');pass();assert.equal(B.kind,'gym');assert.ok(opponent().id);assert.ok(B.foes.at(-1).id>54);finish('win');pass();nextScene()}
 console.log('All stations passed, ending',result)
}

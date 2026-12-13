assert.equal(names.length,283);assert.equal(lore.length,283);assert.equal(affinity.length,283);
for(let veteran of [false,true]){
 choice=4;newAdventure();pass();S.veteran=veteran;S.flags.taught=1;
 let recipes={51:[0,2,5,2,0,2],52:[4,2,4],53:[0,1,2,5,4,3,6,7,8],54:[53,52,51,54]};
 for(let z of legends){
 const {id,isle,x,y}=z;
 if(!veteran)S.team=[3,6,9,41,33,14].map(n=>make(n,z.base));
 else S.team=[3,6,9,41,33,14].map(n=>make(n,60));
 S.crests=z.crest-1;travel(isle);if(z.vault)enterVault();
 assert.ok(!thingsMap.has('shrine'));S.crests=z.crest;
 if(id===54){generate();assert.ok(!thingsMap.has('shrine'));register(50);S.flags.coda=1}
 generate();let p=thingsMap.get('shrine');assert.ok(p);assert.ok(!legendVisible(p));assert.ok(!foundLair(id));tales();tale(id);tale(id,true);closeUI();
 const r=route(S.x,S.y,x,y,true);assert.ok(r&&r.length,'NO ROUTE to '+id);
 for(let d of r){S.x+=dirs[d][0];S.y+=dirs[d][1]}
 assert.ok(legendVisible(p));assert.equal(S.caught.includes(id),false);
 interact('shrine');pass();assert.ok(foundLair(id));assert.equal(trialState.id,id);
 openTrial(id);for(let n of recipes[id])tryRune(n);
 assert.ok(awakened(id));assert.ok(over.innerHTML.includes('Challenge'));
 challengeLegend(id);assert.ok(legendFight());assert.equal(chance('prism'),0);let full=maxhp(opponent());let level=opponent().lv;
 await turn('run');assert.equal(B,null);assert.ok(!pact(id));interact('shrine');challengeLegend(id);assert.ok(legendFight());
 finish('win');pass();nextScene();assert.ok(!pact(id));interact('shrine');challengeLegend(id);assert.ok(legendFight());
 finish('loss');pass();nextScene();assert.ok(!pact(id));let r2=route(S.x,S.y,x,y,true);assert.ok(r2);
 for(let d of r2){S.x+=dirs[d][0];S.y+=dirs[d][1]}
 interact('shrine');challengeLegend(id);assert.ok(legendFight());
 let attempts=0;
 while(B&&++attempts<60){
 if(!ally().hp){await turn('swap',S.team.findIndex(m=>m.hp));continue}
 if(chance('prism')===100){await turn('catch','prism');break}
 if(B.turn%z.beat===0&&!(B.turn<B.restUntil)&&!B.them.stun){await turn('guard');continue}
 if(chance('prism')>0){if(B.h<4){await turn('move',ally().skills[3]);continue}}
 let m=ally(),k=m.skills.filter(k=>moves[k].p&&useLeft(m,k)>0).sort((x,y)=>damage(m,opponent(),moves[y],B.us,B.them)-damage(m,opponent(),moves[x],B.us,B.them))[0];
 await turn('move',k);
 if(B){let intent=B.intent;S=loadGame();resume();assert.equal(B.intent,intent)}
 }
 console.log(veteran?'Veteran':'Normal',names[id],level,'HP',full,r.length,'steps',attempts,'turns',pact(id)?'caught':'failed', S.team.map(x=>x.hp));
 assert.ok(pact(id));pass();nextScene();pass();closeUI();assert.ok(S.reserve.at(-1).id===id&&!S.reserve.at(-1).boss&&!S.reserve.at(-1).veteran&&S.reserve.at(-1).hp===maxhp(S.reserve.at(-1)));challengeLegend(id);assert.ok(!B);
 let saved=JSON.stringify(S);await restoreFile({size:saved.length,text:async()=>saved});assert.ok(over.innerHTML.includes('Load this adventure'));nextScene();assert.ok(pact(id));
 }
 assert.equal(taleCount(),4)
}

localStorage.removeItem=k=>{delete storage[k]};
start(1);
for(let state=0;state<64;state++){
 const keys=['meet','trace','guard','span','warden','deep'];
 const f=Object.fromEntries(keys.filter((_,bit)=>state&(1<<bit)).map(k=>[k+'2',1]));
 f.dispatch2=1;
 const d={flags:f,crests:2,i:2,area:'coast'};
 repairProgress(d);
 if(f.span2)keys.slice(0,3).forEach(k=>assert.equal(f[k+'2'],1));
 if(f.deep2)assert.equal(f.warden2,1);
 if(f.warden2)chapterSeals(2).forEach(n=>assert.equal(f['seal'+n+'-2'],1));
 assert.equal(f.rescue2,undefined);
 const now=JSON.stringify(d);repairProgress(d);assert.equal(JSON.stringify(d),now)
}
S.crests=2;travel(2);S.flags={meet2:1,trace2:1,guard2:1,span2:1,dispatch2:1,fieldTrail2:1};
S.x=0;S.y=0;S.items.prism=7;const partyCopy=JSON.stringify(S.team),itemsCopy=JSON.stringify(S.items);
resetQuestRoute();assert.equal(objective(),'windgate');assert.ok(bestTrail(thingsMap.get(objective())));
assert.equal(JSON.stringify(S.team),partyCopy);assert.equal(JSON.stringify(S.items),itemsCopy);
assert.equal(S.flags.dispatch2,1);assert.equal(S.flags.rescue2,undefined);
startPassage();pass();flag('fork');S.chapter[2].track=1;flag('trailHelp');flag('lookout');
S.x=0;S.y=0;resetQuestRoute();assert.equal(S.area,'passage');
assert.equal(objective(),'coach0');assert.ok(bestTrail(thingsMap.get(objective())));
const before=storage[checkpointKey(0)];assert.ok(before);
storage[saveKey(0)]='{';titleScreen();slotMenu();assert.match(over.innerHTML,/Restore automatic checkpoint/);
askCheckpoint(0);nextScene();assert.equal(S.i,2);assert.equal(S.area,'passage');assert.equal(S.items.prism,7);
assert.equal(JSON.parse(storage[saveKey(0)]).flags.lookout2,1);
for(const powered of [0,1]){
 S.crests=4;travel(4);S.flags={meet4:1,trace4:1,guard4:1};
 S.chapter[4]={choice:powered};
 showMap();assert.equal(objective(),'bridge');assert.ok(bestTrail(thingsMap.get('bridge')));
 interact('bridge');assert.ok(onVoltridgeRoute());
 assert.ok(bestTrail(thingsMap.get(objective())));
 islandMap();assert.ok(over.innerHTML.includes('Meet '+(powered?'Ivo':'Oda')));closeUI();
 interact('voltArchive');assert.ok(!has('voltArchive'));
 const before=storage[saveKey(0)];quitGame();playSlot(0);assert.equal(S.area,'voltridge');
 assert.equal(voltridgeChoice(),powered);assert.equal(objective(),'voltGuide');
 assert.equal(JSON.parse(before).area,'voltridge');
}
console.log('64 conflicting Cinder Cay states, route recovery, automatic checkpoint restore, Voltridge route maps and save reloads passed.');

// Resume beside Luna. Exercise the actual route and seal, including every wrong order.
S.crests=3;travel(3);S.flags={meet3:1,trace3:1,guard3:1,span3:1,rescue3:1};
enterVault();interact('seal2');closeUI();interact('seal1');closeUI();
S.x=31;S.y=39;quitGame();playSlot(0);
assert.equal(zoneName(),'Lower galleries');assert.equal(taskName(),'Light the Luna seal');
assert.equal(objective(),'seal3');go('seal3');
assert.match(over.innerHTML,/A tree remembers/);
assert.deepEqual(Array.from(over.innerHTML.matchAll(/onclick="deviceTap\((\d)\)"/g),m=>Number(m[1])),[0,1,2,3]);
const nectar=S.items.brew,originalModal=modal;
modal=()=>assert.fail('A ring tap replaced the dialog and lost its scroll position');
deviceTap(1);deviceTap(0);deviceTap(3);deviceTap(0);
assert.deepEqual(deviceState.values,[1,3]);assert.equal($('rank3').textContent,'2');
assert.equal($('rank0').textContent,'');
editRings(false);assert.deepEqual(deviceState.values,[1]);
toggleRingHint();assert.deepEqual(deviceState.values,[1]);
modal=originalModal;
back();quitGame();playSlot(0);go('seal3');
assert.deepEqual(deviceState.values,[1]);assert.equal($('rank1').textContent,'1');
editRings(true);assert.deepEqual(deviceState.values,[]);
assert.ok($('ringUndo').disabled);assert.equal(chapterState().lunaPicks,undefined);
function orders(ids){
 return ids.length?ids.flatMap(j=>orders(ids.filter(k=>k!==j)).map(tail=>[j,...tail])):[[]]
}
const solution=[1,3,0,2],attempts=orders([0,1,2,3]);
assert.equal(attempts.length,24);
for(const picks of attempts){
 const wrong=picks.findIndex((v,j)=>solution[j]!==v);
 if(wrong===-1)continue;
 picks.forEach(deviceTap);
 assert.match($('ringStatus').textContent,/Out of order/);
 assert.deepEqual(deviceState.values,solution.slice(0,wrong));
 assert.equal(objective(),'seal3');assert.ok(!has('device'));assert.equal(S.items.brew,nectar);
 editRings(true)
}
[1,3,2,0].forEach(deviceTap);
assert.deepEqual(deviceState.values,[1,3]);
[0,2].forEach(deviceTap);
assert.match(over.innerHTML,/All seals lit/);assert.equal(S.items.brew,nectar+1);
assert.equal(chapterState().lunaPicks,undefined);assert.ok(has('device')&&has('seal3-'));
nextScene();quitGame();playSlot(0);
assert.equal(taskName(),'Face Yara');assert.equal(objective(),'warden');assert.ok(bestTrail(thingsMap.get('warden')));
touchSeal(3);assert.equal(S.items.brew,nectar+1);
console.log('The Luna seal passed all 24 orders, correction, undo, reset, reload, single reward and onward route to Yara.');

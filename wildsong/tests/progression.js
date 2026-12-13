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

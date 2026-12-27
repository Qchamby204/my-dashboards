// Validate every automatic route as a walk across the actual terrain.
choice=7;newAdventure();pass();S.crests=8;
let routes=0,projections=0,charts=0;
for(let i=0;i<8;i++){
 for(let area of ['coast','vault','rail']){
  S.i=i;S.area=area;S.x=area==='rail'?20:area==='vault'?17:hubs[i];S.y=area==='rail'?26:area==='vault'?23:42;
  showMap();
  // The islands have their own district chart. This layout serves the caves and the railway.
  for(let width of area==='coast'?[]:[240,264,328,390,690]){
   const pins=chartPins(landmarks.filter(p=>!p.mon),width);
   pins.push([S.x+.5,S.y+.5]);
   pins.forEach(([u,v],j)=>{
    assert.ok(u>=0&&v>=0&&u<=W&&v<=H);
    for(let k=0;k<j;k++)assert.ok(Math.hypot(u-pins[k][0],v-pins[k][1])*width/W>=21.9,'crowded map');
   });
   charts++;
  }
  for(let p of landmarks){
   let trail=bestTrail(p),x=S.x,y=S.y;
   assert.ok(trail,area+' '+i+' '+p.id);
   for(let d of trail){x+=dirs[d][0];y+=dirs[d][1];assert.ok(!'~X'.includes(terrain(x,y)))}
   assert.ok(Math.abs(p.x-x)+Math.abs(p.y-y)<=1);routes++;
  }
 }
 travel(i);passport(i);seaChart(i);closeUI();
 startBattle('gym',areas[i].team,areas[i].l+3,areas[i].keeper);
 for (let h of [0,4])for(let fresh of [true,false])for(let own of [true,false]){
  B.barrier=fresh;B.h=h;B.turn=3;B.us.fresh=fresh;B.them.fresh=fresh;
  B.us.slow=true;B.them.slow=true;B.them.def=1;B.us.atk=1;B.us.prior='s7';
  let snapshot=JSON.stringify(S);
  const k=own?'s7':'s55',range=previewDamage(own,k);
  assert.equal(JSON.stringify(S),snapshot,'The battle plan must never consume a shield, turn, or status.');
  for(let n=0;n<2;n++){
   S=JSON.parse(snapshot);B=S.battle;
   const a=own?ally():opponent(),b=own?opponent():ally(),s=own?B.us:B.them,t=own?B.them:B.us,boost=own&&h===4;
   const raw=damage(a,b,moves[k],s,t,boost,false,n?1.06:.9);
   // A rival's threat is shown in full. The hit itself stops at the HP left.
   const left=own?Infinity:ally().hp;assert.equal(Math.min(range[n],left),tacticalDamage(own,raw,boost,moves[k]));projections++;
  }
  S=JSON.parse(snapshot);B=S.battle;
 }
 finish('loss');nextScene();
}
assert.equal(projections,128);
S.tune=[0,4,2];save();S=loadGame();assert.equal(S.tune.join(','),'0,4,2');
console.log('Passed',routes,'automatic routes,',projections,'damage bounds and legacy soundtrack persistence.');

S.reserve=[make(11,55),make(2,3),make(107,40),make(85,2)];reserveUI();
const rowIds=()=>Array.from($('inReserve').innerHTML.matchAll(/withdraw\((\d+)\)/g),m=>+m[1]).join();
assert.equal(rowIds(),'3,2,1,0');boxSort='number';drawReserve();assert.equal(rowIds(),'1,0,3,2');
boxSort='level';drawReserve();assert.equal(rowIds(),'0,2,1,3');
boxName='#107';boxType=affinity[107];drawReserve();assert.equal(rowIds(),'2');
boxName='  '+names[85].toUpperCase();boxType=0;drawReserve();assert.equal(rowIds(),'3');
withdraw(3);assert.equal(S.team.at(-1).id,85);
console.log('Passed',charts,'map layouts and reserve sorting, filtering and retrieval.');
let recaps=0;
for(let i=0;i<8;i++){
 S.crests=i;travel(i);
 for(let marker of ['meet','trace','guard','span','deep','gym']){
  flag(marker);if(marker==='gym')S.crests++;
  S.lastPlayed=Date.now()-3660000;recents();assert.ok(over.innerHTML.includes('Last time…'));
  assert.ok(over.innerHTML.includes(taskName()));assert.ok(!over.innerHTML.includes('undefined'));closeUI();recaps++;
 }
}
console.log('Passed',recaps,'returning-player chapter recaps.');

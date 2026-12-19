choice=1;newAdventure();pass();
S.flags.firstWild=S.flags.taught=true;
let count=0,battles=0,routeHits=0;
for(let i=0;i<8;i++){
 S.crests=i;travel(i);S.ride='';S.intro=false;
 for(const phase of ['coast','passage']){
  if(phase==='coast'){flag('span');showMap()}
  else {S.area='passage';resetTrailPosition();showMap()}
  const all=landmarks.filter(p=>p.roadWatch);
  const roamers=all.filter(p=>p.roaming);
  // Roaming patrol movement and saved challenges are covered separately
  // in frontier-life.cjs. Preserve the original posted-sightline checks.
  assert.equal(roamers.length,phase==='coast'?4:0);
  assert.equal(new Set(all.map(p=>p.trainer)).size,all.length);
  const patrols=all.filter(p=>!p.roaming);
  console.log(areas[i].n,phase,patrols.length,patrols.map(p=>p.trainer+':'+p.x+','+p.y).join(' '));
  assert.equal(patrols.length,phase==='coast'?14:8);
  assert.equal(new Set(patrols.map(p=>p.trainer)).size,patrols.length);
  count+=patrols.length;
  // Prevent an overlapping roaming sightline from stealing the posted
  // trainer's challenge in this fixture; real roaming wins are tested.
  for(const p of roamers)flag('trainer'+p.trainer+'-');
  const original=[S.x,S.y];
  for(let p of patrols){
   const data=trainerData(p.trainer);
   assert(data.ids.length>=1&&data.ids.every(id=>id>=1&&id<=speciesTotal&&names[id]));
   assert(data.level>=3&&data.level<=areas[i].l+4);
   const [dx,dy]=dirs[p.facing];
   assert.equal(terrain(p.roadX,p.roadY),':');
   assert(roadPatrol.sight(p,p.x+dx,p.y+dy));
   assert(!roadPatrol.sight(p,p.x-dx,p.y-dy));
   assert(!roadPatrol.sight(p,p.x+dy,p.y-dx));
   const old=terrain(p.x+dx,p.y+dy);
   setCell(p.x+dx,p.y+dy,'X');
   assert(!roadPatrol.sight(p,p.x+dx*2,p.y+dy*2));
   setCell(p.x+dx,p.y+dy,old);
   let start=phase==='coast'&&p.y<21?[58,17]:original;
   assert(route(...start,p.roadX,p.roadY)!==null,'reachable road '+i+' '+p.id);
  }
  // Check real navigation between normal destinations runs through sightlines.
  for(const key of phase==='coast'?['guard','worksite','inn','bridge','gym','coach5','coach7']:['fork','lookout','signalA','signalB','rescue','far']){
   const p=thingsMap.get(key);if(!p)continue;
   const steps=bestTrail(p);if(!steps)continue;
   let [x,y]=original;
   for(let d of steps){x+=dirs[d][0];y+=dirs[d][1];if(patrols.some(a=>roadPatrol.sight(a,x,y))){routeHits++;break}}
  }
  // Cross an actual posted sightline; probe fly and victory locks,
  // including persisted enemy IDs and resuming a ground-tap destination.
  const animated=i%2===0&&phase==='coast';
  const p=animated?(patrols.find(q=>roadPatrol.sight(q,q.x+dirs[q.facing][0]*3,q.y+dirs[q.facing][1]*3))||patrols[0]):patrols[0];
  [S.x,S.y]=[p.roadX,p.roadY];S.safe=0;S.ride='fly';
  if(i>=3){assert(!roadPatrol.intercept());S.ride=''}
  else S.ride='';
  targetTile=[original[0],original[1]];
  if(animated){
   const [dx,dy]=dirs[p.facing];
   const depth=[3,2,1].find(k=>roadPatrol.sight(p,p.x+dx*k,p.y+dy*k));
   [S.x,S.y]=[p.x+dx*depth,p.y+dy*depth];
   motionLow=false;quick=false;
   const post=[p.x,p.y];assert(roadPatrol.intercept(1000));
   assert(trainerStandoff.active()&&busy&&!reel);
   assert.equal(chapterState().pendingPatrol.n,p.trainer);
   const display=trainerStandoff.pose(p,1350);
   assert(display.challenge);assert.deepEqual([p.x,p.y],post);
   if(depth>1){assert(display.pace>0);assert(Math.hypot(display.x-p.x,display.y-p.y)>0);assert(Math.hypot(display.x-S.x,display.y-S.y)<depth)}
   if(i===0){save();trainerStandoff.cancel();S=loadGame();resume();assert(reel)}
   else {trainerStandoff.advance(2300);assert(!trainerStandoff.active());assert(reel)}
  }else assert(roadPatrol.intercept(),'auto challenge '+i+' '+phase);
  assert(reel&&!reel.opts.exit,'no pass choice');
  pass();assert.equal(B.kind,'road');assert.equal(B.routeId,p.trainer);
  save();S=loadGame();resume();assert.equal(B.routeId,p.trainer);
  const tonic=S.items.tonic;
  finish('win');pass();nextScene();
  assert(has('trainer'+p.trainer+'-'));assert(S.items.tonic>=tonic+1);
  [S.x,S.y]=[p.roadX,p.roadY];onArrival=targetTile=null;path=[];
  assert(!roadPatrol.intercept(),'won patrol does not intercept');
  battles++;
  S.area='coast';closeUI();
 }
}
assert.equal(count,176);assert(routeHits>=18,'normal roads cross active trainers: '+routeHits);
console.log(count+' added trainers; '+battles+' automatic/post-save wins; '+routeHits+' regular routes cross a sightline.');

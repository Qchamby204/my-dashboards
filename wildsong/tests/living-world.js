choice=4;newAdventure();pass();
S.flags.firstWild=S.flags.taught=true;S.crests=8;
let found=0,drawn=0;
for(let i=0;i<8;i++){
 travel(i);S.ride='';S.intro=false;showMap();
 const posts=landmarks.filter(p=>p.living!==undefined);
 console.log(areas[i].n,posts.map(p=>p.label+':'+p.x+','+p.y).join(' | '));
 assert.equal(posts.length,3,'three unique sites on '+areas[i].n);
 const baseline=JSON.stringify(map),locs=posts.map(p=>[p.id,p.x,p.y]);
 for(const p of posts){
  assert.equal(terrain(p.x,p.y),'.');
  assert(bestTrail(p),'walkable from entrance '+p.label);
  assert(!landmarks.some(q=>q.roadWatch&&roadPatrol.sight(q,p.x,p.y)));
  const d=livingWorld.data(i,p.living);assert(d[3].every(id=>areas[i].w.includes(id)),'native wildlings '+p.label);
  assert(!livingWorld.observe(p.living),'cannot record remotely');
 }
 const initial=S.x;
 for(const p of posts){
  const [dx,dy]=dirs.find(([dx,dy])=>passable(p.x+dx,p.y+dy));
  S.x=p.x+dx;S.y=p.y+dy;tx=S.x;ty=S.y;clock=0;
  const before=JSON.stringify(S);
  motionLow=false;quick=false;
  const animals=livingWorld.roamers(1110);
  assert(animals.every(a=>!a.id&&(a.livingAnimal||a.livingVendor)&&a.site.living!==undefined));
  drawn+=animals.length;
  livingWorld.phase(p,1000);livingWorld.phase(p,2000);
  assert.equal(JSON.stringify(S),before,'render is read only');
  motionLow=true;assert.equal(livingWorld.phase(p,2000),0);
  motionLow=false;
  const caught=S.caught.slice(),items=JSON.stringify(S.items),bond=lead().bond||0;
  interact(p.id);assert(livingWorld.done(p.living));
  assert(over.innerHTML.includes('Discovery recorded'));
  assert(livingWorld.data(i,p.living)[3].every(id=>S.seen.includes(id)));
  assert.deepEqual(S.caught,caught);assert.equal(JSON.stringify(S.items),items);assert.equal(lead().bond,Math.min(75,bond+1));
  closeUI();const after=JSON.stringify(S);interact(p.id);closeUI();assert.equal(JSON.stringify(S),after,'no repeated reward');
  found++
 }
 assert.equal(livingWorld.count(i),3);assert.equal(JSON.stringify(map),baseline);
 save();S=loadGame();resume();closeUI();
 assert.equal(livingWorld.count(i),3);
 assert.deepEqual(landmarks.filter(p=>p.living!==undefined).map(p=>[p.id,p.x,p.y]),locs,'stable sites after reload');
 livingWorld.journal();assert(over.innerHTML.includes('3/3'));closeUI();
}
assert.equal(found,24);assert.equal(livingWorld.total(),24);assert(drawn>=24);
console.log('All 24 original sites accessible; native wildlife, readonly animations, reduced motion, first-time reward, reload and journal passed.');

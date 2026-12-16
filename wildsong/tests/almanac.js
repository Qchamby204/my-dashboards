choice=1;newAdventure();pass();S.crests=8;
let states=0;
const hike=id=>{
 const p=thingsMap.get(id),r=bestTrail(p);assert(r,'Route to '+id+' on '+S.i);
 for(const d of r){S.x+=dirs[d][0];S.y+=dirs[d][1];assert(passable(S.x,S.y))}
 assert(Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1)
};
for(let i=0;i<8;i++){
 S.crests=i;travel(i);
 const p=thingsMap.get('weatherSong'),v=thingsMap.get('villager');
 assert(p.nest&&p.mon===sideJobs[i][2]);assert(bestTrail(p));
 assert(!atSongNest());visitNest();assert(!nestTrip);closeUI();
 const oldSteps=S.steps,bell=portTime(),coral=tideTurn(),locations=new Set();
 for(let n=0;n<5;n++){
  waitOnCoast(n);assert.equal(coastHour(),n);assert.equal(hourLeft(),165);assert.equal(S.steps,oldSteps);
  assert.equal(tideTurn(),coral);if(i)assert.equal(portTime(),bell);
  assert.equal(v.shift,n);locations.add(v.x+' '+v.y);
  assert(bestTrail(v));assert(passable(v.x,v.y),'Resident on blocked cell '+i+' '+n);
  assert(!landmarks.some(q=>q!==v&&q.x===v.x&&q.y===v.y));
  assert.equal(stepPool().filter(k=>k===weatherVisitor()).length>=2,true);
  assert.equal(currentSky(),skyHere());assert(over.innerHTML.includes(residentLine()));
  S.steps+=164;assert.equal(hourLeft(),1);assert.equal(coastHour(),n);S.steps++;
  coastHourStep();assert.equal(coastHour(),(n+1)%5);S.steps=oldSteps;closeUI()
 }
 assert.equal(locations.size,5);
 waitOnCoast(0);const home=[v.x,v.y];onArrival='villager';S.steps+=165;coastHourStep();
 assert.deepEqual([v.x,v.y],home);onArrival=null;coastHourStep();assert.equal(v.shift,1);
 waitOnCoast((nestHours[i]+1)%5);closeUI();hike('weatherSong');interact('weatherSong');assert(!nestTrip);
 waitOnCoast(nestHours[i]);assert(nestOpen());assert.equal(weatherVisitor(),p.mon);closeUI();interact('weatherSong');
 assert(nestTrip);
 const reachable=[15];
 for(const a of reachable){
  states++;let k=a;
  for(const d of glideHint(i,k))k=glideEnd(i,k,d);
  assert.equal(k,4,'No way home at '+i+' '+a);
  if(a!==4)for(let d=0;d<4;d++){k=glideEnd(i,a,d);if(!reachable.includes(k))reachable.push(k)}
 }
 const first=glideHint(i,15),prisms=S.items.prism;
 assert.equal(first.length,[2,3,4,4,5,6,7,7][i]);
 for(const d of [-1,4,NaN,1.2,1])sendBreeze(d);assert.equal(nestTrip.space,15);
 guideBreeze();assert.equal(nestTrip.hint,first[0]);sendBreeze(first[0]);rewindBreeze();assert.equal(nestTrip.space,15);
 sendBreeze(first[0]);rewindBreeze(true);assert.equal(nestTrip.space,15);
 closeUI();sendBreeze(first[0]);assert(!has('nestSong'));assert(!nestTrip);
 visitNest();first.forEach(sendBreeze);assert(!nestTrip);assert(has('nestSong'));
 sendBreeze(first.at(-1));assert.equal(S.items.prism,prisms+1);
 closeUI();S=loadGame();showMap();assert(nestOpen());assert(atSongNest());assert.equal(nestTotal(),i+1);
 visitNest();assert(!nestTrip);visitNest(true);first.forEach(sendBreeze);
 assert.equal(S.items.prism,prisms+1);closeUI();
 assert.equal(bestTrail(thingsMap.get('vault')),null);
 if(i<7){islandChorus();assert(!reel)}
}
const stock=S.items.prism;islandChorus();assert.equal(reel.rows.length,9);pass();assert.equal(S.items.prism,stock);closeUI();
travel(0);portState().storm=true;const off=S.haven.offset;waitOnCoast(0);assert.equal(S.haven.offset,off);assert.equal(coastHour(),2);
assert(!nestOpen());assert.equal(currentSky(),'rain');almanac();assert.match(over.innerHTML,/Lark/);closeUI();
console.log('40 coast hours, 8 families, '+states+' reachable puzzle states, guidance, recovery, replay, clock isolation and ferry storm passed.');
// Exercise actual board, keyboard, cancellation and help buttons.
delete S.haven.storm;waitOnCoast(0);closeUI();hike('weatherSong');
visitNest(true);
const pointer=(x,y)=>{
 // Supply a touch rectangle for hit testing. The VM has no canvas renderer.
 const board=$('gustBoard');
 board.getBoundingClientRect=()=>{
  delete board.getBoundingClientRect;
  return {left:6,top:8,width:425,height:395}
 };
 tapBreeze({clientX:6+(105+160*x)/2,clientY:8+(199+160*y)/2})
};
pointer(4,2);assert.equal(nestTrip.space,15);
pointer(2,3);assert.equal(nestTrip.space,19);
onKey({key:'ArrowUp',preventDefault(){},target:{matches(){return false}}});assert(!nestTrip);
assert.equal(S.items.prism,stock);closeUI();
for(let i=0;i<8;i++){
 S.crests=i;travel(i);delete S.flags['deep'+i];flag('warden');flag('tune');if(i===7)S.choir=4;
 for(const id of ['heart','gym']){
  if(id==='gym')flag('deep');chapterState();
  const prior=JSON.stringify(S);
  interact(id);assert(reel,id+' at '+i);while(reel.n<reel.rows.length-1)nextLine();
  assert.equal($('castFrame').className,'debutShot');
  const who=id==='gym'?locationData().team.at(-1):ch().boss;
  assert($('castFrame').innerHTML.includes(names[who]));
  assert.equal($('panorama').dataset.shot,'debut');
  exitReel();assert.deepEqual(Object.keys(S).filter(k=>JSON.stringify(S[k])!==JSON.stringify(JSON.parse(prior)[k])),[],id+' on '+i);assert.equal(JSON.stringify(S),prior);assert(!B)
 }
}
console.log('Touch projection, arrow keys and cancellation before 16 boss fights passed.');

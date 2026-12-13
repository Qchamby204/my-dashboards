// Regression: meeting Starline staff before entering the Windways caused
// Choose a trail to reopen the journal instead of the two route buttons.
function followObjective(){
 go(taskId());
 while(path.length)walk(path.shift());
 if(onArrival)arrive()
}
start(4);S.crests=2;travel(2);flag('span');
starMap();through();travelRail(2);interact('contact');through();
assert.equal(taskId(),'case');returnCoast();closeUI();startPassage();through();
assert.equal(trailModeName(),'Ember Orchard');assert.equal(taskId(),'fork');
const atGate=JSON.stringify(S);
for(const track of [0,1]){
 S=JSON.parse(atGate);showMap();
 const fork=thingsMap.get('fork');S.x=fork.x;S.y=fork.y+1;delete S.splitTrails;
 save();S=loadGame();resume();closeUI();
 assert(has('dispatch'));assert(!has('trailHelp'));
 journal();assert(over.innerHTML.includes('Choose a trail'));followObjective();
 assert(over.innerHTML.includes('Take the ridge')&&over.innerHTML.includes('Explore the reeds'));
 closeUI();quickGo();assert(over.innerHTML.includes('Two ways up'));
 takePath(track);assert.equal(taskId(),track?'reeds':'ridge');
 save();S=loadGame();resume();closeUI();assert.equal(taskId(),track?'reeds':'ridge');
 followObjective();
 if(track){assert(over.innerHTML.includes('Share a berry'));reedVisit(false)}
 else{through();assert.equal(B.kind,'road');finish('win')}
 assert.equal(taskId(),'lookout');assert(has('trailHelp'));assert(has('dispatch'));
 delete S.flags.trailHelp2;delete S.splitTrails;save();S=loadGame();resume();closeUI();
 assert.equal(taskId(),'lookout');assert(has('trailHelp'));assert(has('dispatch'));
 followObjective();through();assert.equal(taskId(),'coach0');
 travelRail(2);assert.equal(taskId(),'case')
}
start(1);S.crests=8;
for(let i=0;i<8;i++){
 travel(i);flag('span');startPassage();through();
 if(i%2)flag('dispatch');
 followObjective();assert(over.innerHTML.includes('Two ways up'));
 takePath(1);followObjective();reedVisit(false);assert.equal(taskId(),'lookout');
 assert.equal(has('dispatch'),!!(i%2));assert(has('trailHelp'))
}
console.log('Ember Orchard recovered after Starline, both trails and legacy saves. All eight forks passed.')

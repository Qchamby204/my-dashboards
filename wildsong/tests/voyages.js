// Returning players have already answered the sound question. voice.js covers the first ask.
localStorage.setItem('ws.sound','off');
localStorage.removeItem=k=>{delete storage[k]};
titleScreen();
assert(screenEl.innerHTML.includes('Save files'));assert(!screenEl.innerHTML.includes('Delete save'));
const k0=saveKey(0),k1=saveKey(1);
const act=(n,a)=>{askSave(n,a);assert.ok(savePrompt);confirmSaveAction()};
titleAction();skipReel();assert.equal(mode,'choose');
for(const root of starters){
 choose(root);starterLook(root);
 assert(over.innerHTML.includes('first/vista'+(root+2)+'.webp'));
 for(let i=0;i<=3;i++){
  showFirst(root,i);
  assert(over.innerHTML.includes(i===3?awakeImg(root+2):attackArt(root+i)));
  if(i<3)assert(spiritFigure({id:root+i},false).includes(attackArt(root+i)))
 }
 returnToChoice(root);assert.equal(choice,root);assert.equal(mode,'choose')
}
newAdventure();pass();assert.equal(S.starter,7);S.hero='Harper';S.timePlayed=4220;
S.team=[make(9,24)];S.team[0].first=true;S.caught.push(8,9);quitGame();
assert(screenEl.innerHTML.includes('homePartner'));assert(screenEl.innerHTML.includes('Reset game'));assert(screenEl.innerHTML.includes('Delete save'));
const original=storage[k0];
let downloaded='';
const previousDownload=downloadJourney;
downloadJourney=raw=>{downloaded=raw};
exportSlot(0);
downloadJourney=previousDownload;
assert.equal(downloaded,original);
await restoreFile({size:downloaded.length,text:async()=>downloaded},1);
assert(over.innerHTML.includes('Load this adventure?'));
nextScene();
assert.equal(S.starter,7);assert.equal(S.team[0].id,9);assert.equal(S.hero,'Harper');assert.equal(S.timePlayed,4220);
assert.equal(storage[k0],original);
quitGame();act(1,1);act(1,3);selectSlot(0);titleScreen();
askSave(0,1);cancelSaveAction();assert.equal(storage[k0],original);
act(0,0);cancelDeparture();assert.equal(storage[k0],original);
act(0,0);skipReel();assert.equal(mode,'choose');titleScreen();assert.equal(storage[k0],original);
newStory();skipReel();assert.equal(slot,1);choose(1);newAdventure();pass();quitGame();
assert.equal(S.starter,1);assert.equal(storage[k0],original);
const other=storage[k1];newStory();assert(over.innerHTML.includes('Both saves'));closeUI();
act(0,0);skipReel();choose(4);newAdventure();pass();
assert.equal(S.starter,4);assert.equal(storage[k1],other);assert.equal(storage[undoKey(0)],original);
quitGame();act(0,2);assert.equal(S.hero,'Harper');assert.equal(S.team[0].id,9);assert.equal(storage[k1],other);
act(1,1);assert.equal(storage[k1],undefined);assert.equal(storage[undoKey(1)],other);
assert.equal(storage[k0],original);act(1,2);assert.equal(storage[k1],other);assert.equal(storage[undoKey(1)],undefined);
act(1,1);act(1,3);assert.equal(storage[k1],undefined);assert.equal(storage[undoKey(1)],undefined);
copySlot(0);assert.equal(storage[k1],original);selectSlot(0);
await restoreFile({size:other.length,text:async()=>other},1);assert(over.innerHTML.includes('Load this adventure?'));nextScene();assert.equal(S.starter,1);assert.equal(slot,1);assert.equal(storage[k0],original);
quitGame();playSlot(0);encounter(22);B.turn=3;save();titleScreen();slotMenu();
assert(over.innerHTML.includes('Finish the battle'));act(0,1);act(0,2);playSlot(0);assert.equal(B.turn,3);assert.equal(opponent().id,22);
await turn('run');quitGame();askSave(1,1);storage[k1]=original;confirmSaveAction();assert.equal(storage[k1],original);
act(1,0);skipReel();storage[k1]=other;newAdventure();assert.equal(mode,'title');assert.equal(storage[k1],other);
const set=localStorage.setItem,old=storage[k0],oldBack=storage[undoKey(0)];
localStorage.setItem=(k,v)=>{if(k===k0)throw Error('Full');set(k,v)};
assert.equal(writeJourney(0,old,other),false);assert.equal(storage[k0],old);assert.equal(storage[undoKey(0)],oldBack);
localStorage.setItem=set;
playSlot(0);delete storage[k0];syncVoyage({key:k0});save();assert.equal(storage[k0],undefined);
console.log('New starter gallery, menu, cancel/reset, delete/restore, copy, import, slot isolation, battle restore, concurrent tabs and failed writes passed.')
let depth=0,inked=0;
const pen=new Proxy({save(){depth++},restore(){depth--},stroke(){inked++},fill(){inked++}},{get(o,p){return o[p]||((...args)=>{for(const v of args)assert(Number.isFinite(v))})}});
for(const final of [3,6,9])for(const phase of [0,.1,.4,.76,.99,1])firstImpact(pen,final,120,140,75,phase);
assert.equal(depth,0);assert(inked>100);
console.log('Verified Root choir, Caldera and Ocean hymn impact frames.');

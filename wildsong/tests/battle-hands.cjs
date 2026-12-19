// Exercise live campaign markup and the actual turn engine with a small
// pointer, keyboard and focus harness. No timing assumptions about rendering.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const index=read('index.html');
assert(index.includes('battle-hands.css')&&index.includes('battle-hands.js'));
const nodes={},timers=new Set();
function element(){
 return {isConnected:true,style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(k,v){this[k]=v},
  append(){},remove(){},getContext(){return this},querySelector(){return null},fillRect(){},drawImage(){},animate(){return {}},
  matches(){return false},focus(){document.activeElement=this}}
}
const document={getElementById:id=>nodes[id]??=element(),createElement:element,body:element()};
document.activeElement=document.body;
const context=vm.createContext({console,assert,performance,document,requestAnimationFrame(){},
 setTimeout(fn,ms){if(ms===360){timers.add(fn);return fn}fn()},clearTimeout(fn){timers.delete(fn)},
 hold(){for(const fn of timers)fn();timers.clear()},
 innerWidth:390,innerHeight:844,devicePixelRatio:3,localStorage:{getItem(){},setItem(){}}});
for(const [,src] of index.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(src),context,{filename:src});
async function run(){
 paint=()=>({getContext:()=>({fillRect(){}})});renderMap=sizeMap=drawNotes=popup=()=>{};
 fx=async()=>{};animate=()=>({});motionLow=true;Math.random=()=>.5;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.taught=1;S.flags.firstWild=true;
 S.team=[joinCrew(make(6,35),'Bellhaven')];S.team[0].skills=['tap','soft','b5','s6'];
 startBattle('wild',[12],44,'Wild encounter');B.intent='tap';updateBattle();
 B.title='Echo encounter';B.log='Mistcroak used Mist chant!';showBattle();
 assert.equal(B.title,'Rare encounter');assert.doesNotMatch(B.log,/Mist chant/);
 B.log='Song used Quickstep!';showBattle();assert.equal(B.log,'Song used Quickstep!');
 B.log='Tap Duet to sing together.';showBattle();
 assert(duetOffer().includes(battleHands.badge('duet')));
 assert.equal(battleHands.badge('note'),battleHands.badge('charge'));
 const deck=$('commands'),line=$('statusline'),foe=$('foeBox');
 assert.match(line.innerHTML,/Choose Befriend/);assert.equal(B.turn,1);
 assert.match(deck.innerHTML,/data-action="duet" aria-keyshortcuts="f"/);
 assert.match(deck.innerHTML,/>Befriend</);
 assert(deck.innerHTML.includes(battleHands.badge('duet')));
 assert.match(ringOption('chime'),/enamel\/0\.webp/);
 assert.match(ringOption('prism'),/enamel\/9\.webp/);
 assert.match(line.innerHTML,/Charge options, 0 of 4 charge/);
 assert.equal(line.innerHTML.match(/<i class=/g).length,4);
 assert.match(deck.innerHTML,/aria-keyshortcuts="4"/);
 assert(!deck.innerHTML.includes('undefined'));
 const cards=moveChoices().map((move,j)=>{
  const card=document.createElement('button');
  card.dataset.move=move;card.closest=()=>card;
  card.getBoundingClientRect=()=>({top:Math.floor(j/2)*60,left:j%2*180,bottom:60+Math.floor(j/2)*60,right:180+j%2*180,width:180,height:60});
  card.click=()=>battleHands.pick(card,{detail:0});
  return card
 });
 const plan=document.createElement('button'),duet=document.createElement('button');
 plan.getBoundingClientRect=()=>({left:230,top:-54,height:44,width:64});plan.click=togglePlan;duet.click=()=>duet.used=true;
 deck.querySelectorAll=sel=>sel==='button:enabled'?cards.filter(c=>!c.disabled):cards;
 deck.querySelector=sel=>sel.includes('shortcuts="f"')?duet:null;
 line.querySelector=sel=>sel==='.planToggle'?plan:null;
 line.querySelectorAll=()=>[plan];foe.querySelectorAll=()=>[duet];
 const at={pointerId:3,button:0,target:cards[0],clientX:50,clientY:25};
 const before=JSON.stringify(S);
 deck.onpointerdown(at);hold();assert(planning);assert.equal(plannedMove,'tap');
 deck.onpointerup(at);battleHands.pick(cards[0],{detail:1});
 assert.equal(B.turn,1);assert.equal(JSON.stringify(S),before);
 function key(key,more={}){
  const e={key,preventDefault(){this.stopped=true},target:document.activeElement,...more};
  onKey(e);return e.stopped
 }
 assert(key('Escape'));assert(!planning);
 deck.onpointerdown(at);deck.onpointermove({...at,clientY:80});deck.onpointerup(at);hold();
 battleHands.pick(cards[0],{detail:1});assert(!planning);
 deck.onpointerdown(at);deck.onpointercancel({...at,type:'pointercancel'});hold();
 assert(!planning);assert.equal(JSON.stringify(S),before);
 deck.onpointerdown(at);updateBattle();hold();assert(!planning);
 key('2',{repeat:true});key('1',{ctrlKey:true});
 key('ArrowRight');assert(document.activeElement===cards[0]);
 key('ArrowRight');assert(document.activeElement===cards[1]);
 key('ArrowDown');assert(document.activeElement===cards[3]);
 key('ArrowLeft');assert(document.activeElement===cards[2]);
 key('v');key('2');assert.equal(plannedMove,'soft');
 assert(key('Enter',{repeat:true}));assert.equal(B.turn,1);key('Escape');
 deck.onpointerdown(at);hold();key('Escape');deck.onpointerup(at);
 battleHands.pick(cards[0],{detail:1});assert.equal(B.turn,1);
 over.innerHTML='dialog';key('d');assert(!duet.used);over.innerHTML='';
 key('f');assert(duet.used);duet.used=false;key('d');assert(duet.used);
 assert.equal(JSON.stringify(S),before);
 deck.onpointerdown(at);deck.onpointerup(at);hold();
 const turnResult=battleHands.pick(cards[0],{detail:1});
 assert(busy);assert(plan.disabled&&duet.disabled);assert.equal(deck['aria-busy'],'true');
 key('2');battleHands.pick(cards[1],{detail:1});
 await turnResult;
 assert.equal(B.turn,2);assert.equal(ally().used.tap,1);assert(!ally().used.soft);
 assert.equal(deck['aria-busy'],'false');
 ally().used.tap=moves.tap.pp;updateBattle();
 assert.match(deck.innerHTML,/disabled data-move="tap"/);
 assert.match(deck.innerHTML,/Spent/);
 cards[0].disabled=true;key('1');assert.equal(B.turn,2);
 ally().used.b5=moves.b5.pp;ally().used.s6=moves.s6.pp;updateBattle();
 assert.match(deck.innerHTML,/data-move="last"/);
 assert.match(deck.innerHTML,/∞/);
 B.kind='gym';B.restUntil=B.turn+1;
 B.log='Break defence · Clear a boost or strike with full Harmony.';showBattle();
 assert.equal(B.log,keeperPrompt());assert.equal(B.turn,2);
 assert.match(deck.innerHTML,/data-action="crest"[^>]*disabled/);
 assert(!deck.innerHTML.includes('data-action="run"'));
 assert.match(deck.innerHTML,/data-action="charge" aria-keyshortcuts="c"/);
 assert.match(deck.innerHTML,/>Charge</);
 assert(deck.innerHTML.includes(battleHands.badge('charge')));
 B.h=4;updateBattle();assert.match(deck.innerHTML,/>Surge</);
 assert.match(line.innerHTML,/Preview Surge, 4 of 4 charge/);
 assert.equal(line.innerHTML.match(/<i class="on"/g).length,4);
 const charge=document.createElement('button');charge.click=harmonyAction;
 line.querySelector=sel=>sel==='.harmony'?charge:null;
 assert(key('c'));assert.match(over.innerHTML,/Use Surge · 4 charge/);
 closeUI();B.h=2;updateBattle();
 assert(key('h'));assert.match(over.innerHTML,/Charge · 2\/4/);
 for(const surface of [deck,line,over]){
  assert.doesNotMatch(surface.innerHTML.replace(/<[^>]+>/g,''),/\b(Harmony|Finale|Duet|notes?|songs?)\b/i);
  assert(!surface.innerHTML.includes(ico('note')))
 }
 console.log('Campaign tap, hold, cancel, drag, keyboard, overlays, previews, busy state and one real turn passed.')
}
vm.runInContext('('+run.toString()+')()',context).catch(e=>{console.error(e);process.exitCode=1})

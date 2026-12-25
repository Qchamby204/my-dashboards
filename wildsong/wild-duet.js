'use strict';
// Keep the battle action ID and save hooks stable. Only an offered gesture
// commits a turn. Looking, closing and trying the tutorial are free.
let duetDraft=null;
function canBefriendWild(){
 return !!B&&wild()&&!B.event&&opponent().id!==50&&!!ally().hp&&!!opponent().hp
}
// Hatchlings trust kindness at once. Grown and legendary wildlings want you to
// prove yourself first: surprise them, guard a heavy hit or reach half HP.
function proudWild(){
 const id=opponent().id;
 return legendFight()||!!S.flags.taught&&B.sight==null&&!B.roof&&!B.cove&&!B.event&&!B.under&&!B.landmarkVisitor&&ancestry(id)[0]!==id
}
function duetReady(){
 return canBefriendWild()&&(!proudWild()||B.them.staggered||B.stalked||opponent().hp<=maxhp(opponent())/2)
}
// The order follows temperaments. A little of the companion you will meet
// at camp shows through here, before it trusts you enough to join.
const trustApproaches=[
 {id:'space',label:'Step back',
  tells:['It draws away each time you lean in.','It flinches when your shadow falls across it.','It backs up until there’s a whole stride between you.'],
  act:'You take a slow step back.',reply:'closes the gap all on its own.',hint:'Give it a little more room.',
  memory:'You gave it room. It came the rest of the way on its own.',
  art:'<path d="M7 24h14m-6-6-7 6 7 6" fill="none"/><g transform="rotate(20 31 23)"><path fill="#e89953" d="M26 9q6-8 10 0l3 14-14 1z"/><path fill="#885541" d="M25 28h14v6q-1 10-12 5z"/><path d="M26 15h10" stroke="#fff3ba"/></g>'},
 {id:'roll',label:'Roll a pebble',
  tells:['It pounces on a fallen seed, then nudges it your way.','It bats at anything round and looks up at you.','It crouches, tail twitching, as if something should come bouncing past.'],
  act:'You roll the pebble back.',reply:'races after it and brings it right back!',hint:'Send the little stone back its way.',
  memory:'You rolled a pebble back and forth until the sun dipped low.',
  art:'<path fill="none" d="M5 17h11m-8 7h5m-8 7h10"/><circle cx="30" cy="24" r="13" fill="#7db9cc"/><path d="M20 31q13 2 21-11-1 16-12 16z" stroke="none" fill="#4883a7"/><path d="M23 21q1-4 6-5" fill="none" stroke="#fff9dc"/>'},
 {id:'crumb',label:'Share a crumb',
  tells:['It hops after every crumb that falls from your loaf.','It sniffs at your lunch bag. Its stomach growls.','It pushes half a berry your way and eyes your bread.'],
  act:'You break off a piece of bread.',reply:'saves half for you.',hint:'It’s hungry. Try sharing your bread.',
  memory:'You shared your lunch. It saved the last bite for you.',
  art:'<path fill="#c6753b" d="M6 23C0 8 33 3 38 13q8 9 1 13l-17 9-14-1z"/><path fill="#ffd586" d="M6 23C0 11 28 6 25 23l-3 12-14-1z"/><path d="M12 24h.1m5-4h.1m0 8h.1M25 10l4 5m2-5 4 5" stroke="#ce873b"/><path fill="#f5b657" d="M31 34l6-2 3 5-8 3zM25 39l2-1 1 3-3 1z"/>'},
 {id:'compass',label:'Show compass',
  tells:['However you turn, it shifts to face the same way.','It noses at the brass glinting on your belt.','It stops every few steps to check which way is north.'],
  act:'You hold the compass out flat.',reply:'tilts its head until the needle settles.',hint:'Let it inspect the spinning needle.',
  memory:'You showed it how to find north. It checked twice.',
  art:'<circle cx="24" cy="7" r="4" fill="#f4bf59"/><circle cx="24" cy="26" r="17" fill="#edac51"/><circle cx="24" cy="26" r="13" fill="#fff7db"/><path d="M16 35l4-12 8 6z" fill="#47b1b8"/><path d="M32 17l-4 12-8-6z" fill="#ef6b4f"/>'},
 {id:'race',label:'Start a race',
  tells:['It crouches at a starting line and glances sideways at you.','It sprints ahead, doubles back and waits for you to get ready.','It bounces on its toes and looks down the road.'],
  act:'You take your mark and dash ahead.',reply:'beats you by a whisker!',hint:'It’s challenging you to a race.',
  memory:'You raced it to the next bend. It let you catch up.',
  art:'<path d="M9 41l4-34" fill="none" stroke-width="4"/><path d="M13 9c12-8 18 6 29 0l-3 19c-11 5-16-9-28 0z" fill="#f06e4b"/><path d="M14 14l7-1-1 7h-7zm6 6 7 1-1 6-7-1zm8-5 7 1-1 6-7-1zm6 7 5-1-1 6-5 1z" stroke="none" fill="#fffbe2"/>'},
 {id:'map',label:'Unfold map',
  tells:['It scratches a winding line in the dirt and looks at you.','It glances from one trail to the next and back.','It keeps tugging at the paper in your pack.'],
  act:'You spread the map on the ground.',reply:'picks out a trail for the two of you.',hint:'Open the map so it can see the whole trail.',
  memory:'You unfolded your map. It picked your first trail together.',
  art:'<path d="M6 11l12-4 13 4 11-4v30l-11 4-13-4-12 4z" fill="#ffdf98"/><path d="M18 7v30l13 4V11z" fill="#f6bc76"/><path d="M10 34c4-21 19 2 24-13" stroke-dasharray="3 5" fill="none"/><path d="M31 14l7 6m0-6-7 6" stroke="#c5432a"/>'}
];
function wildApproach(m,guided=false){
 // This is a preview. Don't allocate a companion ID, mutate a save or
 // advance the battle RNG when the player is just looking.
 const trait=guided&&m.id===10?2:m.heart?.trait??newFriendTrait(S.nextCompanion||1,m);
 const answer=trustApproaches[trait];
 const seed=Math.floor(m.id/6)+m.lv+(S.nextCompanion||1);
 const tell=answer.tells[guided?0:seed%answer.tells.length];
 const others=trustApproaches.filter(option=>option!==answer);
 const offered=[others[seed%5],others[(seed+1+m.lv%4)%5]];
 offered.splice(guided?1:(m.id+m.lv)%3,0,answer);
 return {answer,tell,offered}
}
function trustIcon(a){
 return '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#452d33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+a.art+'</svg>'
}
function duetOffer(){
 if(!canBefriendWild())return '';
 const ready=duetReady();
 return '<div class="wildOffer">'+btn(battleHands.badge('duet')+' Befriend','openWildDuet()','wide sea',!ready)+
  '<small>'+(ready?'Watch what it does and choose how to help. No item needed.':'Guard a heavy hit or lower its HP to half to earn its trust.')+'</small></div>'
}
function openWildDuet(){
 if(busy||!duetReady())return;
 const m=opponent(),guided=!S.flags.taught&&!legendFight()&&m.lv<12;
 const d=duetDraft={battle:B,foe:m,turn:B.turn,guided,...wildApproach(m,guided)};
 const crystal=S.items.chime?things.chime[0]:S.items.prism?things.prism[0]:null;
 modal('Befriend '+name(m),'<div class="wildTrust">'+
  '<div class="trustVista" style="--view:url('+duelStage()+')">'+
   '<div class="trustPose '+(motionLow?'':d.answer.id)+'">'+img(m.id,m.glow?'prismatic':'')+'</div>'+
   '<p>'+d.tell+'</p></div>'+
  '<div class="trustChoices" role="group" aria-label="How will you respond?">'+
   d.offered.map(a=>'<button onclick="approachWild(\''+a.id+'\')"'+(guided&&a===d.answer?' class="suggested"':'')+'>'+trustIcon(a)+'<span>'+a.label+'</span></button>').join('')+'</div>'+
  '<p id="trustHint" role="status">'+(guided?d.answer.hint:'Earn its trust to gain 3 bond. A wrong guess gives it a turn.')+'</p>'+
  '<div class="trustAlt">'+(crystal?btn(battleHands.badge(S.items.chime?'chime':'prism')+' Use '+crystal,'captureUI()','small'):'')+
  (legendFight()?btn('Leave battle',"turn(\'run\')",'small'):'')+'</div></div>')
}
function currentDuet(){
 const d=duetDraft;
 return !busy&&d&&d.battle===B&&duetReady()&&d.turn===B.turn&&d.foe===opponent()&&over.innerHTML.includes('id="trustHint"')?d:null
}
function approachWild(id){
 const d=currentDuet();
 if(!d)return;
 const choice=d.offered.find(a=>a.id===id);
 if(!choice)return;
 if(d.guided&&choice!==d.answer){
  $('trustHint').textContent='Try again. '+d.answer.hint;
  return
 }
 d.choice=choice;
 return turn('duet')
}
function submitDuet(){
 const d=currentDuet();
 if(!d?.choice)return;
 duetDraft=null;
 return {success:d.choice===d.answer,choice:d.choice,answer:d.answer}
}
async function resolveDuet({success,choice,answer}){
 const m=opponent();
 tell(choice.act);
 if(!motionLow)animate($('friend'),[{translate:'0 0'},{translate:'5% -3%'},{translate:'0 0'}],500);
 await wait(600);
 if(!success){
  tell(answer.hint);
  if(!motionLow)animate($('enemy'),[{translate:'0 0'},{translate:'9% 0'},{translate:'0 0'}],460);
  await wait(940);return false
 }
 m.firstTrust=choice.id;
 tell(name(m)+' '+choice.reply);
 if(!motionLow){
  relayLight(false,accents[affinity[m.id]]);
  animate($('enemy'),[{translate:'0 0'},{translate:'-5% -8%'},{translate:'-10% 0'}],560)
 }
 await wait(940);
 return true
}
function duetMemory(m){
 const a=trustApproaches.find(a=>a.id===m.firstTrust);
 // Older saves keep their original keepsake data without a playback control.
 if(!a&&!Array.isArray(m.firstDuet))return '';
 return '<div class="trustMemory">'+(a?trustIcon(a):ico('heart'))+'<div><b>When we met</b><p>'+(a?a.memory:'It chose to come with you on the very first day you met.')+'</p></div></div>'
}

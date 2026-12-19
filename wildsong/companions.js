'use strict';
// A personality stays with the individual, including after a branch evolution.
// The last four fields describe a two-way story played over three bond stages.
const temperaments=[
 {trait:'Watchful',game:'Stand watch',act:'watch',solo:'traces a small circle around your bedroll and takes the first watch.',pair:'offers the warm side of the fire to @, then guards the other side.',danger:'stands between you and the path ahead.',rain:'listens for a second set of footsteps under the rain.',snow:'measures each fresh track against its own.',place:'looks back twice to make sure you are still there.',
  title:'The second watch',ask:'Every night, even after you fall asleep, # keeps one eye open. Tonight you find a small pile of stones beside your pillow. One for every noise in the dark.',
  options:['Take the next watch','Pile them at the trailhead'],middle:['You stay up counting moths. For the first time, # rolls all the way onto its back.','The stones tumble. You and # rush into the dark to find a very small, very startled mouse.'],end:['Tonight there is a stone on your pillow. It is still warm. Your watch is over.','There is a gap in the stones tonight, just wide enough for a mouse.']},
 {trait:'Playful',game:'Play chase',act:'chase',solo:'buries your glove under one leaf. A corner is sticking out on purpose.',pair:'races @ around the fire and lets the smaller shadow win.',danger:'abandons the game and nudges your hand towards your bag.',rain:'jumps in every puddle twice.',snow:'slides past you on a patch of ice, looking very pleased.',place:'tries to land on your shadow before you can move it.',
  title:'A game with no rules',ask:'# brings you a crooked twig, drops it at your feet and waits. Each time you reach for it, the twig moves an inch further away.',
  options:['Pretend to be asleep','Draw a finish line'],middle:['A tickle on your nose gives the game away. Now it is your turn to hide the twig.','You both cross at the same time. # redraws the line a little closer to your feet.'],end:['The twig is beside your bedroll. # is asleep, or doing a very good impression of it.','Two little lines appear beside the fire. One for you, one for #. You both finish first.']},
 {trait:'Gentle',game:'Share supper',act:'share',solo:'breaks a berry in half, pushing the sweeter piece towards you.',pair:'waits for @ to eat before touching its own supper.',danger:'sits against your boots until your breathing slows.',rain:'holds a leaf over the smallest set of tracks.',snow:'makes a warm hollow beside your feet.',place:'moves a beetle out of the path.',
  title:'One more bowl',ask:'# keeps carrying crumbs into the grass. Two tiny eyes look up from under a folded leaf. A hungry traveller is too shy to come closer.',
  options:['Leave the bowl out','Invite it to the fire'],middle:['In the morning the bowl is clean. A white flower floats in the last drop of milk.','You look away. # edges sideways until a second shadow joins yours.'],end:['# tucks a white flower into your pocket. The grass is full of them.','When you set down the bowls tonight, a tiny paw helps push one towards you.']},
 {trait:'Inquisitive',game:'Seek treasures',act:'seek',solo:'digs out a blue button and tries to fit it into your compass.',pair:'hides a pebble for @ and gives away the hiding spot at once.',danger:'tests the ground, then points out a safer foothold.',rain:'follows a drop of water all the way down your sleeve.',snow:'tries to catch a whole snowflake before it melts.',place:'stops to listen to something underneath the trail.',
  title:'The key to nowhere',ask:'# has found a key with no teeth. It fits no lock in your pack, but there is a little hole through the handle.',
  options:['Thread a cord through it','Hold it up to the sky'],middle:['You tie the key to your pack. # finds a second one and looks expectantly at your other pocket.','A star fits the hole exactly. # follows the star until the fire burns low.'],end:['The second key fits the old box by your bedroll. Inside is a coil of cord and another key.','# turns the key slowly. The star moves across the rim like a door swinging open.']},
 {trait:'Daring',game:'Leap the log',act:'leap',solo:'clears a fallen log, then comes back to see if you noticed.',pair:'shows @ how to jump the log and waits for a turn to follow.',danger:'plants its feet and looks to you for the signal.',rain:'leans into the wind until you catch up.',snow:'cuts the first trail through the drift.',place:'runs ahead, stops, then races you to the bend.',
  title:'The smallest leap',ask:'There is a thin black line across the path. # could clear it in a single stride. Instead it backs up. You hear water running far below.',
  options:['Cross hand in hand','Find a longer way'],middle:['Halfway over, you feel a tremor. You cannot tell which of you it came from.','The long way passes a spring. # drinks, looks back, and waits for you.'],end:['This time # offers a steadying shoulder before you see the gap.','A spring bubbles beside the trail. # takes the long way, even though the gap has closed.']},
 {trait:'Adventurous',game:'Chart a route',act:'scout',solo:'turns the map sideways. The river runs straight to your supper.',pair:'holds the map flat while @ pins a new trail with a pebble.',danger:'backs up and finds another way around.',rain:'keeps a broad leaf over your map.',snow:'draws a winding path in the snow and looks back at you.',place:'checks behind every signpost for a hidden path.',
  title:'Beyond the fold',ask:'Your map ends at the fold. # has pushed a leaf under the edge and traced a new path onto it. The path stops at a crooked little cross.',
  options:['Follow the path','Draw a path home'],middle:['The cross is a fallen branch. Under it you find your first torn glove, carefully folded.','In the morning the leaf is gone. Small arrows in the dirt point away from camp.'],end:['You tuck the leaf into your glove. # has already slipped a fresh one under the map.','You follow the arrows. An armful of leaves marks a perfect circle of campsites, each one just big enough for two.']}

];
function oldNest(m){
 if(m.first)return {island:0,area:'coast'};
 for(const [island,a] of areas.entries()){
  if(m.origin===a.n)return {island,area:'coast'};
  if(m.origin===books[island].vault)return {island,area:'vault'};
  if(pathNames[island].includes(m.origin))return {island,area:'passage'};
  if(m.origin===stops[island].name)return {island,area:'rail'}
 }
 return null
}
function newFriendTrait(id,m){return (id+m.id*5)%6}
function companionSeed(d,m,newcomer=false){
 const id=d.nextCompanion++;
 m.heart={id,trait:m.first?({1:2,4:4,7:1}[d.starter]??0):newFriendTrait(id,m),chapter:0,
  home:newcomer?{island:d.i,area:d.area,x:d.x,y:d.y,...(d.area==='soundings'?{survey:d.soundings.index,floor:d.soundings.floor}:{})}:oldNest(m)};
 return m.heart
}
function restoreHearts(d){
 const all=d.team.concat(d.reserve),ids=new Set();
 d.nextCompanion=1;
 for(const m of all){
  const h=m.heart;
  if(!Number.isSafeInteger(h?.id)||h.id<1||h.id>1e8||ids.has(h.id)){delete m.heart;continue}
  ids.add(h.id);d.nextCompanion=Math.max(d.nextCompanion,h.id+1);
  if(!Number.isInteger(h.trait)||!temperaments[h.trait])h.trait=h.id%6;
  if(![0,1,2,3].includes(h.chapter))h.chapter=0;
  if(h.chapter&&h.choice!==1)h.choice=0;
  if(!Number.isInteger(h.home?.island)||!areas[h.home.island]||!['coast','passage','vault','rail','voltridge','soundings'].includes(h.home.area))h.home=oldNest(m)
 }
 for(const m of all)if(!m.heart)companionSeed(d,m);
 if(!d.friendships||typeof d.friendships!=='object'||Array.isArray(d.friendships))d.friendships={}
}
function heartOf(m){
 if(m.heart)return m.heart;
 if(!S.nextCompanion)restoreHearts(S);
 return m.heart||companionSeed(S,m)
}
const temperament=m=>temperaments[heartOf(m).trait];
function pairKey(a,b){return [heartOf(a).id,heartOf(b).id].sort((x,y)=>x-y).join('.')}
function friendScore(a,b){
 const points=S.friendships?.[pairKey(a,b)];
 return Number.isInteger(points)&&points>0?Math.min(30,points):0
}
function connectFriends(a,b,points){
 if(!a||!b||a===b)return;
 S.friendships??={};
 const was=friendScore(a,b),now=Math.min(30,was+points);
 S.friendships[pairKey(a,b)]=now;
 if(was<12&&now>=12)return name(a)+' and '+name(b)+' now gain Charge when switching.'
}
function closestFriend(m,list=S.team){
 return list.filter(p=>p!==m&&friendScore(p,m)>0).sort((a,b)=>friendScore(m,b)-friendScore(m,a))[0]
}
function travelFriends(){
 const m=lead();
 if(m.walked%36===0)for(const p of S.team){const line=connectFriends(m,p,1);if(line)toast(line)}
 noticeNest()
}
function sharedVictory(){
 const group=S.team.filter((u,i)=>u===ally()||B.participants?.includes(i)),notes=[];
 group.forEach((a,i)=>group.slice(0,i).forEach(b=>{const note=connectFriends(a,b,3);if(note)notes.push(note)}));
 return notes
}
function friendshipSwitch(out){
 if(B.squad||B.friendNote||!out.hp||friendScore(out,ally())<12||B.h>=4)return '';
 B.friendNote=true;B.h++;return 'Friends +1 Charge'
}
function nearNest(m){
 const home=heartOf(m).home;
 return home&&home.island===S.i&&home.area===S.area&&(!onSounding()||home.survey===S.soundings.index&&home.floor===S.soundings.floor)&&(!Number.isInteger(home.x)||!Number.isInteger(home.y)||Math.abs(S.x-home.x)+Math.abs(S.y-home.y)<=4)
}
function noticeNest(){
 for(const m of S.team){
  const h=heartOf(m);
  if(!h.home||h.returned)continue;
  if(!nearNest(m)){h.away=true;continue}
  if(h.away&&m.id!==m.metAs&&!ev[m.id]){
   h.returned=true;growBond(m,5);
   if(m===lead()){toast(name(m)+' remembers where you met. Open Companions.');cry(m.id)}
  }
 }
}
function skyHere(){
 if(onSounding())return S.soundings.floor?'still':notebook().sky?'night':['snow','mist','sun','wind'][S.soundings.index];
 if(S.area==='vault'||railMode()||onVoltridgeRoute()&&darkVoltridge())return 'still';
 if(B?.squall)return inSquall()?'rain':'sun';
 if(onMainland()&&!bellCoast())return currentSky();
 if(bellCoast())return ferryPhase()===2?'rain':festivalNight()?'night':'sun';
 return ['wind','mist','embers','leaves','sparks','snow','night','sun'][S.i]
}
function friendReaction(m){
 const t=temperament(m),sky=skyHere(),danger=m.hp<=maxhp(m)*.35||S.area==='vault'&&!has('deep')||!S.safe&&terrain(S.x,S.y)==='g';
 if(heartOf(m).returned&&nearNest(m))return name(m)+' circles the spot where you first met. It was still a '+names[m.metAs]+' then.';
 if(danger)return name(m)+' '+t.danger;
 if(sky==='snow'||sky==='rain')return name(m)+' '+t[sky];
 if(S.steps%5===0)return name(m)+' '+instrumentAction(m.id);
 const nearby=['leans into the harbour wind.','watches the sea mist curl around your ankles.','shakes a fleck of ash from its coat.','listens to the roots beneath the path.','watches sparks leap across the copper wires.','checks your footprints in the snow.','tries to catch a lantern reflection.','follows the lighthouse beam across the water.'][S.i];
 return name(m)+' '+(railMode()?'counts passing stations.':S.area==='vault'?'sniffs out a draught beneath the stone.':onVoltridgeRoute()&&darkVoltridge()?'follows the green light underground.':(Math.floor(S.steps/14)+heartOf(m).trait)%2?t.place:nearby)
}
function evolutionLine(m){
 const pal=closestFriend(m),h=heartOf(m);
 if(pal)return name(pal)+' calls first. '+name(m)+' answers in a deeper voice.';
 if(h.chapter)return 'You remember “'+temperament(m).title+'”. The same eyes find yours.';
 return m.walked?m.walked+' steps together. It still waits for you to catch up.':'It takes one careful step towards you, then another.'
}
function companionScene(a,b,act=''){
 const bg=routeArt(S.i);
 return '<div class="emberScene '+(motionLow?'quiet':act)+'" style="--view:url('+bg+')">'+
 '<div class="emberSky"></div><div class="emberGround"></div><div class="emberPet">'+img(a.id,'mirror')+'</div>'+
 (b?'<div class="emberPet pal">'+img(b.id)+'</div>':'')+
 '<div class="campFlame" aria-hidden="true"><i></i><i></i><i></i></div>'+
 (act?'<span class="emberBond" aria-hidden="true">'+ico('heart')+'</span>':'')+'</div>'
}
function storyText(m,s){return s.replaceAll('#',name(m))}
function storyLink(m,i,j){
 const h=m.heart,t=temperament(m),open=bondLevel(m)>h.chapter;
 return '<button class="emberChapter" onclick="friendStory('+i+','+j+')"><span>'+ico('book')+'</span><span><b>'+t.title+'</b><small>'+(open?'Chapter '+(h.chapter+1)+' ready':h.chapter===3?'Read your story':(m.bond||0)+' / '+bondStages[h.chapter+1]+' bond for chapter '+(h.chapter+1))+'</small></span>'+ico('arrow')+'</button>'
}
function companions(i=S.team.indexOf(lead()),j=-1,line='',act=''){
 if(B||busy||mode!=='map'||!S.team[i])return;
 const m=S.team[i],h=heartOf(m),t=temperament(m),others=S.team.filter(p=>p!==m);
 let p=S.team[j];if(!p||p===m)p=closestFriend(m)||others[0];j=S.team.indexOf(p);
 const score=p?friendScore(m,p):0,cycled=(i+1)%S.team.length;
 modal('Companions','<div class="stack emberBook">'+companionScene(m,p,act)+
  '<div class="line"><div><h3>'+name(m)+'</h3><small>'+t.trait+' · '+bondNames[bondLevel(m)]+'</small></div>'+
  (others.length?btn('Next partner '+ico('arrow'),'companions('+cycled+')','small'):'')+'</div>'+
  '<p role="status">'+(line||friendReaction(m))+'</p>'+
  btn(ico('heart')+' Playtime','playWithFriend('+i+',()=>companions('+i+','+j+'))','primary')+
  (h.returned?btn(ico('pin')+' Where we met','friendHome('+i+','+j+')','small sea'):'')+
  (p?'<div class="friendStrip" aria-label="Choose a teammate">'+S.team.map((u,k)=>k===i?'':'<button aria-label="'+name(u)+'" aria-pressed="'+(k===j)+'" onclick="companions('+i+','+k+')">'+img(u.id)+'</button>').join('')+'</div>'+
   '<div class="line"><small>'+name(p)+' · '+(score>=30?'Inseparable':score>=12?'Friends':'Getting closer')+'</small><small>'+score+' / 30</small></div>':'')+
  btn(ico('team')+' '+(p?'Train with '+name(p):'Train together'),'campTraining('+i+','+j+')','sea')+
  storyLink(m,i,j)+'<small>'+(p?(score>=12?'Switch between these friends for 1 extra Charge once per battle.':'Travel, play or fight together. At 12 friendship, switching between them adds 1 Charge once per battle.'):'Invite a second wildling to build a friendship.')+'</small>'+
  '<div class="grid">'+btn('Memories','logbook('+i+')','small')+btn('Back to trail','closeUI()','small')+'</div></div>')
}
// Playtime and training at camp share one rest period per individual.
function campRemaining(m){
 const h=m?.heart;
 return !S||!Number.isFinite(h?.rest)||S.won>h.restWins?0:lim(h.rest+24-S.steps,0,24)
}
function campBond(m){
 const h=heartOf(m),before=m.bond||0;
 h.rest=S.steps;h.restWins=S.won;
 growBond(m,4);
 return m.bond-before
}
function playtimeBond(m){
 if(mode!=='map'||B||saveChangedElsewhere||!m||!S?.team.includes(m)||S.battle)return '';
 if(bondLevel(m)===bondStages.length-1)return 'Best friends';
 const steps=campRemaining(m);
 if(steps)return 'Walk '+steps+(steps===1?' step':' steps')+' or win a battle';
 const gain=campBond(m);
 save();return '+'+gain+' bond'
}
// Either teammate may lead a drill. Let both personalities influence the
// scene without changing the shared rest period or the amount of bond.
function campTraining(i,j){
 if(B||busy||mode!=='map'||!S?.team[i])return;
 const m=S.team[i],p=S.team[j],first=heartOf(m).trait;
 const second=p&&heartOf(p).trait!==first?heartOf(p).trait:(first+1+S.i%5)%temperaments.length;
 const steps=Math.max(campRemaining(m),campRemaining(p));
 const drill=(k,who)=>btn(temperaments[k].game+' · '+who,'playAtCamp('+i+','+j+','+k+')','sea');
 modal('Camp training','<div class="stack">'+companionScene(m,p)+
  '<p>'+name(m)+' '+instrumentAction(m.id)+'</p>'+
  (p?'<p>'+name(p)+' '+instrumentAction(p.id)+'</p>':'')+
  '<small>'+(steps?'Just for fun. Walk '+steps+(steps===1?' step':' steps')+' or win a battle to build more trust.':p?'Choose a drill to build bond and friendship.':'Choose a drill to build bond.')+'</small>'+
  drill(first,name(m))+drill(second,p?name(p):'You')+
  btn('Back to camp','companions('+i+','+j+')','small')+'</div>',()=>companions(i,j))
}
function playAtCamp(i,j,drill){
 if(B||mode!=='map'||saveChangedElsewhere||!S?.team[i])return;
 const m=S.team[i],p=S.team[j];
 if(p===m)return;
 const steps=Math.max(campRemaining(m),campRemaining(p));
 const t=temperaments[drill]||temperament(m),leader=p&&t!==temperament(m)?p:m;
 let line=name(leader)+' '+(p?t.pair.replace('@',name(leader===p?m:p)):t.solo);
 if(!p)line+=' '+playtimeBond(m);
 else if(!steps){
  const a=campBond(m),b=campBond(p),before=friendScore(m,p);
  const note=connectFriends(m,p,4),gain=friendScore(m,p)-before;
  const bond=a===b?(a?'+'+a+' bond each':'Best friends'):name(m)+' +'+a+' bond · '+name(p)+' +'+b+' bond';
  line+=' '+(note||bond+(gain?' · +'+gain+' friendship':''));save()
 }else line+=' Walk '+steps+(steps===1?' more step':' more steps')+' or win a battle to build more trust.';
 cry(leader.id);
 companions(i,j,line,t.act)
}
function friendHome(i,j){
 const m=S.team[i];if(!m?.heart?.returned||B)return;
 if(!m.heart.remembered){m.heart.remembered=true;save()}
 modal('Where we met','<div class="stack">'+companionScene({...m,id:m.metAs},m,'share')+
  '<p>At '+safeText(String(m.origin).slice(0,48))+', '+name(m)+' circles a patch of ground three times. It tries to settle into the hollow where '+names[m.metAs]+' once fit.</p>'+
  '<p>It has to tuck its feet in now. You sit down beside it and make a little more room.</p>'+btn('Visit the field guide','entry('+m.metAs+',true)','sea')+btn('Back','companions('+i+','+j+')','primary')+'</div>',()=>companions(i,j))
}
function friendStory(i,j,choice){
 const m=S.team[i];if(!m||B||mode!=='map')return;
 const h=heartOf(m),t=temperament(m);
 if(bondLevel(m)>h.chapter&&(h.chapter?choice===2:choice===0||choice===1)){
  if(!h.chapter)h.choice=choice;
  h.chapter++;
  if(h.chapter===3)S.items.prism++;
  save();cry(m.id)
 }
 const open=bondLevel(m)>h.chapter,action=k=>'friendStory('+i+','+j+','+k+')';
 modal(t.title,'<div class="stack">'+companionScene(m,S.team[j],h.chapter===3?t.act:'')+
  '<small>'+name(m)+' · '+h.chapter+' of 3</small>'+
  (h.chapter||open?'<p>'+storyText(m,t.ask)+'</p>':'')+
  (h.chapter?'<b>'+t.options[h.choice]+'</b>':'')+
  (h.chapter>=2?'<p>'+storyText(m,t.middle[h.choice])+'</p>':'')+
  (h.chapter===3?'<p>'+storyText(m,t.end[h.choice])+'</p><small>Story complete · Prism crystal earned</small>':open?
  (h.chapter?btn('Read chapter '+(h.chapter+1),action(2),'primary'):t.options.map((label,k)=>btn(label,action(k),k?'sea':'primary')).join('')):
  '<small>Reach '+bondStages[h.chapter+1]+' bond for the next chapter. Walk together, win battles or play at camp.</small>')+
  btn('Back to companions','companions('+i+','+j+')','small')+'</div>',()=>companions(i,j))
}
// Short, non-blocking tells above the follower. No additional map hit boxes.
function companionGait(t){
 if(motionLow)return 0;
 const m=lead(),k=heartOf(m).trait;
 if(m.hp<maxhp(m)*.3)return .012*Math.sin(t*.005);
 if(typeof fieldStride!=='undefined'&&fieldStride.active()){
  const bound=fieldStride.beat(.17)*[.104,.205,.09,.15,.18,.157][k];
  if(clock||bound>.005)return bound
 }else if(clock)return Math.sin(Math.PI*clock/stepMs)*[.13,.28,.11,.19,.24,.21][k];
 return [.018,.06,.012,.032,.037,.052][k]*Math.sin(t*[.004,.007,.002,.004,.005,.006][k])
}
function trailTell(x,y,u){
 const m=lead(),h=heartOf(m);
 if(clock||path.length||mount()||!h)return;
 const found=h.returned&&!h.remembered&&nearNest(m),danger=m.hp<maxhp(m)*.3;
 const sky=skyHere(),ready=bondLevel(m)>h.chapter;
 const text=found?'♥':danger?'!':ready?'♥':sky==='snow'?'❄':sky==='rain'?'☂':'';
 if(!text)return;
 const r=lim(u*.26,9,14);
 c.save();c.beginPath();c.arc(x,y-r*1.18,r,0,Math.PI*2);c.fillStyle='#102340ed';c.fill();
 c.strokeStyle=danger?'#ffab93':'#ffe4a5';c.lineWidth=1.3;c.stroke();c.textAlign='center';c.textBaseline='middle';
 c.font='bold '+r*1.33+'px system-ui';c.fillStyle=danger?'#ffab93':'#ffe4a5';
 // The weather marks must also work without a symbol or emoji font.
 if(text==='☂'||text==='❄'){
  c.translate(x,y-r*1.18);c.scale(r,r);c.lineWidth=.14;c.lineCap='round';c.beginPath();
  if(text==='☂'){
   c.arc(0,.04,.7,Math.PI,Math.PI*2);
   c.quadraticCurveTo(.36,-.23,0,.04);c.quadraticCurveTo(-.36,-.23,-.7,.04);c.fill();
   c.beginPath();c.moveTo(0,-.16);c.lineTo(0,.45);c.quadraticCurveTo(0,.84,-.34,.5)
  }else for(let k=0;k<6;k++){
   c.moveTo(0,0);c.lineTo(0,-.73);c.moveTo(-.18,-.55);c.lineTo(0,-.4);c.lineTo(.18,-.55);c.rotate(Math.PI/3)
  }
  c.stroke()
 }else c.fillText(text,x,y-r*1.18);
 c.restore()
}
function friendPrompt(){
 const home=S.team.findIndex(m=>m.heart?.returned&&!m.heart.remembered);
 if(home>=0)return btn(ico('heart')+' '+name(S.team[home])+' remembers','friendHome('+home+',-1)','small sea');
 const ready=S.team.findIndex(m=>bondLevel(m)>(m.heart?.chapter||0));
 return ready>=0?btn(ico('book')+' '+name(S.team[ready])+' has a story','companions('+ready+')','small sea'):''
}

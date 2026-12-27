'use strict';
const wait=ms=>new Promise(r=>setTimeout(r,quick?ms*.31:ms));
const side=()=>({def:0,atk:0,slow:false,burn:0,stun:false});
let B=null;
function encounter(id,first=false,preview=null){
 if(id===50)return beginLastVerse();
 let a=locationData(),legend=id===49,rare=!!id;
 if(first)id=10;if(!id)id=preview||grassRoll(stepPool());
 let lv=first?3:legend?45:rare?a.l+2:Math.max(2,a.l-2+Math.floor(Math.random()*4));
 if(first&&!S.flags.taught&&S.i===0){fieldScene([[50,'This little bread thief lost its flock. Choose Befriend. Watch how it moves and decide how to help.',{partner:10}]],()=>{S.flags.firstWild=true;startBattle('wild',[10],3,'A curious Chirrup')},'Meet Chirrup',2,false);return}
 startBattle('wild',[id],lv,legend?'Ancient encounter':rare?'Rare encounter':'Wild encounter',rare)
}
function startBattle(kind,ids,lv,title,rare=false,sight=null,match={}){
 if(mode!=='map')return;
 S.battle={...match,kind,title,resumeWalk:kind==='wild'&&onArrival&&!onArrival.startsWith('roamer')?onArrival:kind==='wild'&&title==='A curious Chirrup'?chapterState().continueTo||null:null,foes:ids.map((id,i)=>make(id,Math.max(2,lv+(kind!=='wild'&&i<ids.length-1?-1:0)),kind==='wild'&&Math.random()<wildGlowChance())),ally:kind==='road'&&Number.isInteger(match.openingSlot)&&S.team[match.openingSlot]?.hp>0?match.openingSlot:S.team.indexOf(lead()),index:0,h:0,last:'',us:side(),them:side(),rewards:[],rare,turn:1,log:kind==='legend'?'Guard a heavy hit or lower its HP to half to befriend it.':kind==='deep'?names[ids[0]]+' raised a shield. Guard a heavy hit!':kind==='wild'?'Choose Befriend to earn '+names[ids[0]]+'’s trust.':title+' sent out '+names[ids[0]]+'!'};
 S.battle.participants=[S.battle.ally];register(ids[0],false);startTactics();if(sight!==null)sightBattle(sight);S.battle.log=battleTip()||S.battle.log;save();showBattle();duelStageArt.enter(kind);if(kind==='wild')cry(ids[0]);else entranceMusic()
}
// Old trainer checkpoints could be saved after the last KO and XP, while
// settling the walk back to the map. Never replay the move or the XP.
function completedTrainerWin(save){
 const b=save?.battle;
 return b?.kind==='road'&&Number.isInteger(b.routeId)&&b.foes?.length>0&&
  b.index===b.foes.length-1&&b.foes.every(m=>m.hp===0)&&save.team.some(m=>m.hp>0)
}
function recoverTrainerWin(){
 if(!B||S.battle!==B||!completedTrainerWin(S))return false;
 const paid=has('trainer'+B.routeId+'-');
 finish('win',paid);
 return true
}
function showBattle(){
 playMode('battle');B=S.battle;vaultMode=S.area==='vault';busy=false;
 if(recoverTrainerWin())return;
 predict();toolsUI();
 // Old checkpoints include the instructions that were on screen at save
 // time. Replace only those stale prompts, leaving turn state untouched.
 if(wild()&&(/Tap Duet to /.test(B.log)||B.log==='Guard a heavy hit or reach half HP to sing.')){
  B.log=duetReady()?'Choose Befriend to earn its trust.':'Guard a heavy hit or lower its HP to half to befriend it.'
 }
 if(B.kind==='wild'&&B.title==='Ancient duet')B.title='Ancient encounter';
 if(B.kind==='wild'&&B.title==='Echo encounter')B.title='Rare encounter';
 if(learningFight()&&/^(Practice|Break defence) · .*?(?:Harmony|your notes)/.test(B.log))B.log=keeperPrompt();
 if(B.log==='Your first whistle comes back from the pier. Harmony is full!')B.log='The dock crew cheer. Your charge is full!';
 // A pre-update checkpoint can still quote a retired move name. Leave
 // current moves and custom nicknames intact, even if they mention music.
 const prior=B.log?.match(/ (?:used|unleashed) ([^!]+)!/);
 if(prior&&!Object.values(moves).some(m=>m.name===prior[1]))B.log='Choose a move for '+name(ally())+'.';
 screenEl.innerHTML=`<div class="fight fill campaignDuel ${legendFight()?'bossField':''}"><div id="field" data-scene="${S.i}" data-voltridge="${onVoltridgeRoute()?(darkVoltridge()?'dark':'lit'):''}" data-sky="${bellCoast()?(B.shower?2:ferryPhase()):''}" style="background-image:url(${duelStage()})">
 ${arenaScenery()}<div class="fightTitle dark" id="match"></div><div id="allyBox" class="combatant"></div><div id="foeBox" class="combatant"></div>
 <div id="pennant"></div><div id="stageAir" aria-hidden="true"></div><div id="duelPlane"><div class="fighter" id="enemy"></div><div class="fighter" id="friend"></div><div id="vfx"></div></div>
 </div><div class="console"><div class="consoleIn"><div id="statusline"></div><div class="stageBank" id="stageBank"><div id="commands"></div></div></div></div></div>`;
 battleHands.attach();updateBattle();promptLead()
}
const ally=()=>party()[B.ally],opponent=()=>B.foes[B.index],wild=()=>B.kind==='wild'||legendFight();
const useLeft=(m,k)=>moves[k].pp-(m.used[k]||0);
function healthBox(m,s,own){
 const status=[m.ace?'Ace':'',s.burn?'Burn':'',s.slow?'Slow':'',s.stun?'Dazed':'',s.sail?'Speed +30%':s.tailwind?'Tailwind':'',s.screen?'Shield '+Math.round(100*s.screen)+'%':'',s.charge?'Hit +'+Math.round(100*s.charge)+'%':'',s.stoke?'Spark':'',s.atk?'Atk +'+s.atk:'',s.def?'Def '+(s.def>0?'+':'')+s.def:''].filter(Boolean);
 return duelStageArt.life(m,own)+
 (status.length?'<div class="statusPill">'+status.join(' • ')+'</div>':'')
}
function figure(m,own){
 return '<div class="fightShadow" aria-hidden="true"></div><div class="fightTravel">'+spiritFigure(m,own)+'</div>'
}
// During a locked turn, most panels are unchanged between the launch,
// impact and recovery messages. Keep their existing nodes only if the
// preceding render was also locked and its complete markup is identical.
// Idle renders always reset preview highlights, focus and pointer state.
const lockedBattlePanels=new WeakMap();
function battlePanel(id,html){
 const el=$(id),prior=lockedBattlePanels.get(el);
 if(!busy||prior!==html)el.innerHTML=html;
 if(busy)lockedBattlePanels.set(el,html);else lockedBattlePanels.delete(el)
}
function updateBattle(){
 planning=false;plannedMove='';
 paintEra();turnRibbon();
 $('field').classList.toggle('ccDusk',!!B.descent);
 $('field').classList.toggle('mythAwake',!!B.lowCall);
 let a=ally(),e=opponent();
 wildRush.warm(a.id,!!(mythicArt(a.id)||isAscended(a)));
 wildRush.warm(e.id,!!(mythicArt(e.id)&&B.lowCall));
 battlePanel('match',duelStageArt.heading(e));
 battlePanel('allyBox',healthBox(a,B.us,true)+(isAscended(a)?burstBadge():''));battlePanel('foeBox',healthBox(e,B.them,false)+(B.squall?branchPill():B.boiler?steamButton():B.kind==='undertow'?valveButton():legendFight()?legendGauge():B.barrier?'<div class="statusPill">Shield • Guard a heavy hit</div>':gauntlet()?'<button class="statusPill" onclick="tacticsMenu()">'+keeperLabel()+'</button>':'')+duelStageArt.outlook());
 if($('friend').dataset.id!==String(B.ally+a.id*10)+(isAscended(a)?'lit':'')){$('friend').innerHTML='<div class="groundMark" id="scarfriend"></div>'+figure(a,true);$('friend').dataset.id=String(B.ally+a.id*10)+(isAscended(a)?'lit':'')}
 if($('enemy').dataset.id!==B.index+'-'+e.id){$('enemy').innerHTML='<div class="groundMark" id="scarenemy"></div>'+figure(e,false);$('enemy').dataset.id=B.index+'-'+e.id}
 battleScene();
 $('friend').classList.toggle('ko',!a.hp);$('enemy').classList.toggle('ko',!e.hp);
 battlePanel('statusline',actionReadout());
 const cue=battleCue();
 $('friend').dataset.ready=String(!busy&&releaseReady());
 $('enemy').dataset.ready=String(!busy&&duetReady());
 battlePanel('commands',`<div class="grid moveGrid" role="group" aria-label="Moves">${moveChoices().map(battleHands.move).join('')}</div>
 <div class="grid actGrid" role="group" aria-label="Battle actions">${battleCommands(cue)}</div>`);
 battleHands.draw()
}
function battleCommands(cue){
 const swap=swapFree()||windBeat()==='gust'||livePass();
 const buttons=[
  ['team',swapFree()?'Swap free':swap?'Switch':'Party','teamUI()',swap?'sea':''],
  ['bag',B.kind==='echo'?'Rules':'Bag','bagUI()']
 ];
 const guard=['crest',B.turn<B.restUntil?'Resting':'Guard',"turn('guard')",'',B.turn<B.restUntil];
 if(wild()){
  buttons.push(['duet',catchLabel(),duetReady()?'openWildDuet()':'captureUI()',duetReady()?'primary':'']);
  buttons.push(legendFight()?guard:['run','Run',"turn('run')"])
 }else{
  buttons.push(guard,['charge',B.h===4&&!B.finaleId?'Surge':'Charge','harmonyAction()',B.h===4?'primary':''])
 }
 return buttons.map(([icon,label,act,cls,disabled])=>battleHands.action(icon,label,act,icon===cue?'cued':cls,disabled)).join('')
}
function battleHelp(){
 if(busy)return;
 modal('Battle guide','<div class="stack">'+
  (wild()?'<p><b>Befriend.</b> Watch the wildling and decide how to help. With a legend, Guard a heavy attack or bring it to half HP first. Gentle tap always leaves at least 1 HP.</p>':'')+
  '<p><b>Moves.</b> Tap a move to use it. Slide off to cancel a tap. Hold a move or tap Preview to compare attacks, then choose Use or Cancel. The striped HP bar shows the damage range before critical hits. Green means a strong matchup. Tap the enemy’s next move for a full forecast.</p>'+
  '<p><b>Timing.</b> Tap as the ring closes on the target for extra damage. Do the same when the ring is on your partner to parry. Perfect timing adds 1 charge. Missing costs nothing.</p>'+
  '<p><b>Guard.</b> Block 80% of an incoming hit. Guard a heavy attack for +2 charge. The first perfect block staggers each foe. Guard rests for one turn.</p>'+
  '<p><b>Charge.</b> Gain 1 per move or 2 when you change moves. Tap the meter to heal, switch or use a special ability. A full meter powers your next attack for 65% more damage. Choose Hold to save your charge.</p>'+
  '<p><b>Surge.</b> Spend 4 charge to strike first and trigger your partner’s special effect. Usable once per battle. Wild opponents keep at least 1 HP.</p>'+
  '<p><b>Party.</b> Switch for free after a knockout in Story and Standard trainer matches. Other switches and items normally cost a turn. You decide which new moves to learn.</p>'+
  '<p><b>Keyboard.</b> Arrow keys move between commands. Enter selects. Use 1–4 for moves, V to preview and Esc to cancel. P opens Party, B opens Bag and C opens Charge. F starts Befriend and G guards when available.</p>'+
  btn('Battle plan','tacticsMenu()','sea')+btn('Back to battle','closeUI()','primary')+'</div>')
}
function chance(k){
 const base=catchBase(k);return base&&pinOn(ally(),0)?Math.min(100,base+12):base
}
function catchBase(k){
 let m=opponent(),r=m.hp/maxhp(m),boost=B.h>=4;
 if(legendFight()){
 if(r>.5)return 0;
 if(boost)return 100;
 return Math.round(100*(.12+(.5-r)*.73+(k==='prism'?.24:0)+(B.them.slow||B.them.burn?.07:0)))
 }
 if((!S.flags.taught&&!B.rare&&r<1)||(boost&&r<=.5))return 100;
 return Math.round(lim(.25+.63*(1-r)+(k==='prism'?.22:0)+(boost?.32:0)+(B.them.burn||B.them.slow?.08:0)-.067*tier(m.id)-(m.id>=49&&m.id<=54?.12:0),.07,boost&&r<=.5?1:.97)*100)
}
function captureUI(){
 if(!B||!wild()||busy)return;
 duetDraft=null;
 const m=opponent(),locked=legendFight()&&m.hp>maxhp(m)/2;
 const rings=locked?'<p>Crystals work at '+Math.floor(maxhp(m)/2)+' HP or less.</p>':!S.items.chime&&!S.items.prism?'<p>You can still earn trust with Befriend.</p>':
  '<div class="catchBars">'+['chime','prism'].map(ringOption).join('')+'</div><small>'+
  (!S.flags.taught&&!B.rare?'A crystal always works on your first weakened wildling.':B.h>=4?'Catching this way spends 4 charge.':'Full charge guarantees a catch at half HP or less.')+'</small>';
 modal('Befriend '+name(m),'<div class="stack center">'+duetOffer()+rings+
  btn('Back to battle','closeUI()','small')+(legendFight()?btn('Leave battle',"turn('run')",'small'):'')+'</div>')
}
function damage(a,b,m,s,t,h=false,crit=false,r=1){
 let A=stats(a.id,a.lv),D=stats(b.id,b.lv);
 let amount=(4+a.lv*.48+m.p*(.122+a.lv*.007))*(A.atk/D.def)**.52*((1+s.atk*.27)/(1+t.def*.2))*(affinity[a.id]===m.t?1.14:1)*strong(m.t,affinity[b.id])*(h?1.65:1)*(crit?1.45:1)*r;
 if(m.fx==='echo'&&!s.prior)amount*=1.42;
 if(m.fx==='bold'&&a.hp<=maxhp(a)*.38)amount*=1.65;
 return Math.max(1,Math.round(amount))
}
function enemyMove(){
 let m=opponent(),keys=m.skills.filter(k=>useLeft(m,k)>0&&!['soft'].includes(k));if(!keys.length)return 'last';
 let hits=keys.filter(k=>moves[k].p);if(!hits.length)return 'last';
 if(legendFight()){
 const sig='s'+m.id;
 if(heavyTurn()&&hits.includes(sig))return sig;
 return hits.filter(k=>k!==sig)[(B.turn-1)%Math.max(1,hits.length-1)]||hits[0]
 }
 const rivalPick=rivalMove(hits);if(rivalPick)return rivalPick;
 let plan=playbook(keys,hits);if(plan)return plan;
 if(wild()||!heavyTurn()&&Math.random()<.14)return pick(hits);
 if(heavyTurn())return hits.sort((x,y)=>moves[y].p-moves[x].p)[0];
 if(!B.us.slow&&!B.us.burn&&B.turn%3===2){let setup=hits.find(k=>['hex','slow','burn','guard'].includes(moves[k].fx));if(setup)return setup}
 if(keys.includes('rest')&&m.hp<maxhp(m)*.3&&Math.random()<.42)return 'rest';
 if(keys.includes('power')&&!B.them.atk&&Math.random()<.28)return 'power';
 let score=k=>moves[k].p?damage(m,ally(),moves[k],B.them,B.us)*(gauntlet()&&fieldId()===3&&k===B.them.prior?.5:1):0;
 return keys.sort((x,y)=>score(y)-score(x))[0]
}
function tell(t){B.log=t;updateBattle()}
function animate(el,frames,ms){return el.animate(frames,{duration:quick?ms*.34:ms,easing:'ease-out'})}
// Cosmetic browser/Canvas failures must never strand the combat turn after
// move use or damage has already been applied. Report the failure, but keep
// the battle engine and its normal save/reward flow independent of effects.
function battleVisual(label,draw){
 try{return draw()}catch(err){console.warn('Wildfront visual effect '+label+' skipped',err)}
}
async function battleStrikeFx(own,m){
 try{await fx(own,m)}catch(err){console.warn('Wildfront strike effect skipped',err)}
}
function popup(text,own,color){battleVisual('feedback',()=>battleFeedback(text,own,color))}
async function attack(own,k,closing=false){
 const a=own?ally():opponent(),b=own?opponent():ally(),s=own?B.us:B.them,t=own?B.them:B.us,m=closing?finaleMove(a.id):moves[k];
 if(!a.hp||!b.hp)return;
 if(!own&&B.them.reversed===B.turn){tell('The gust lifts '+name(b)+' clear. Speed rose!');await wait(530);return}
 if(s.stun){s.stun=false;tell(name(a)+' is dazed and misses a turn.');await wait(750);return}
 if(closing)B.finaleId=a.id;
 if(!closing&&k!=='last')a.used[k]=(a.used[k]||0)+1;
 const beforeNotes=B.h;let powered=own&&(closing||releaseReady())&&m.p;B.powered=!!powered;
 if(own){B.h=powered?0:Math.min(4,B.h+1+(B.last&&B.last!==k?1:0));B.last=k}
 if(own)answerKeeper('move',m,powered);
 if(own&&pinOn(a,4)&&once('coil'))B.h=Math.min(4,B.h+1);
 let text=name(a)+(!own&&heavyTurn()?' unleashed ':' used ')+m.name+'!';tell(text);
 const plate=battleVisual('move card',()=>duelStageArt.cast(own,a,m));
 await battleStrikeFx(own,m);let effect='';
 if(m.p){
 let crit=Math.random()<(m.fx==='lucky'?.31:.066);let dmg=damage(a,b,m,s,t,powered,crit,.9+Math.random()*.16);
 dmg=tacticalDamage(own,dmg,powered,m);b.hp-=dmg;
 if(B.kind==='trailCaptain')trailCircuit.observe(own,m,powered,dmg);
 if(typeof frontierLife!=='undefined')battleVisual('impact',()=>frontierLife.impact(own,m,dmg,crit||powered||m.p>=60));
 if(!b.hp)battleVisual('knockout',()=>battleCoda.down(!own,b.id,m.t));
 if(dmg>0&&(powered||m.p>=60||!own&&heavyTurn())&&!(B.guarding&&!own))battleVisual('strike marker',()=>strikeMark(own,m));
 if(powered){text=closing?m.name+'!':'Charged! '+text;B.sang=true}
 if(crit)effect=' Critical hit!';else if(strong(m.t,affinity[b.id])>1)effect=' Strong hit!';
 popup('−'+dmg,!own,crit||powered?'#ffdd54':'#fffbe4');
 if(own&&m.fx==='duet')B.h=Math.min(4,B.h+1);
 if(powered&&m.fx==='concert')perkHeal(a,maxhp(a)*.3,'Charged');
 if(m.fx==='mercy')t.burn=0;
 if(own&&pinOn(a,3)&&dmg)perkHeal(a,dmg*.08,'Seed');
 const sealed=!own&&legendFight()&&a.id>=276&&heavyTurn();
 if(!sealed){
 if(m.fx==='drain'||m.fx==='mend')a.hp=Math.min(maxhp(a),a.hp+Math.ceil(dmg*(m.fx==='drain'?.33:.2)));
 if(m.fx==='rally'&&Math.random()<.38){s.atk=Math.min(2,s.atk+1);effect=' Attack rose!'}
 if(m.fx==='purge'){t.atk=0;t.def=Math.min(0,t.def)}
 if(m.fx==='burn'&&Math.random()<.35){t.burn=3;effect=' Burned!'}
 if(m.fx==='slow'&&(own||S.charm!==5)){t.slow=true;effect=' Speed fell.'}
 if(m.fx==='stun'&&Math.random()<.23){t.stun=true;effect=' Dazed!'}
 if(m.fx==='guard')s.def=Math.min(2,s.def+1);
 if(m.fx==='hex')t.def=Math.max(-2,t.def-1);
 const consequence=closing?resolveFinale(a):setTechnique(own,m,s,t,beforeNotes);
 if(consequence)effect=consequence;
 if(B.them.countered)effect=afterKeeperHit(own,effect);
 if(m.key.startsWith('lesson_')||m.fx in passNames)relayLight(m.fx in passNames||['brace','stoke','peal'].includes(m.fx)?own:!own,accents[m.t])
 }
 }else if(m.fx==='clean'){s.slow=false;s.burn=0;perkHeal(a,maxhp(a)*.25,'Fresh air')}
 else if(m.fx==='ward'){s.def=Math.min(2,s.def+2);effect=' Defence rose!'}
 else if(m.fx==='heal'){
 let n=Math.min(maxhp(a)-a.hp,Math.ceil(maxhp(a)*.45));a.hp+=n;popup('+'+n,own,'#71ffc2')
 }else if(m.fx==='focus'){s.atk=Math.min(2,s.atk+1);effect=' Attack rose!'}
 if(!own&&B.descent&&heavyTurn()&&!B.guarding&&m.p&&b.hp)effect=crownStrike();
 if(B.kind==='trailCaptain'&&!m.p)trailCircuit.observe(own,m,false,0);
 s.prior=k;
 if(B.rival!=null)rememberMatch(own,m);
 if(B.shattered){text='Break! '+name(opponent())+' is exposed.';effect='';B.shattered=false}
 tell(text+effect);await wait(635);plate?.remove()
}
function hitBurn(m,s){if(!m.hp||!s.burn)return false;s.burn--;m.hp=Math.max(0,m.hp-Math.ceil(maxhp(m)*.07));return true}
function swapTo(i){
 const out=ally(),pass=out.hp&&livePass(),gift=out.hp&&lineGift(out)&&once('gift')?lineGift(out):null;
 B.ally=i;B.us=side();B.us.fresh=true;onSwitch(i);
 if(out.hp)answerKeeper('swap');
 const friend=friendshipSwitch(out),transfer=pass&&passTurn(out,pass);
 const gust=out.hp&&catchWind();
 if(gift){gift[3](out);if(!gust)popup(gift[1],true,'#fff1ae')}
 tell([name(ally())+' takes the lead!',friend,transfer,gift?.[1],gust?'Gust turned':''].filter(Boolean).join(' · '));battleSfx.settle();
 if(!out.hp&&party().filter(u=>u.hp).length===1)lastPartner(true);
 if(gift||transfer||gust)relayLight(true,gust?'#68ffdf':accents[affinity[ally().id]])
}
async function turn(action,value,i){
 if(busy||mode!=='battle'||recoverTrainerWin())return;
 if(action==='finale'&&(!canFinishSong()||value!==ally().id||i!==B.turn))return;
 const reply=action==='duet'?submitDuet():null;
 if(action==='duet'&&!reply)return;
 if(action==='move'&&useLeft(ally(),value)<1)return;
 if(action==='catch'&&(!wild()||S.items[value]<1||!chance(value)))return;
 if(action==='run'&&!wild())return;
 if(action==='item'&&(B.kind==='echo'||B.kind==='frontier'))return;
 if(action==='item'&&B.veteran&&B.itemsUsed>=2)return;
 if(action==='guard'&&B.turn<B.restUntil)return;
 if(!ally().hp&&action!=='swap')return;
 if(action==='rally'&&B.h<rallyCost()||action==='relay'&&B.h<relayCost())return;
 if((action==='swap'||action==='relay')&&(!party()[value]?.hp||value===B.ally))return;
 $('field')?.querySelector('.versus')?.remove();
 endLastPartner();
 const free=swapFree();B.handoff=false;
 busy=true;closeUI();updateBattle();let their=B.intent||enemyMove();
 if(extraCommand(action,value))return;
 if(action==='guard')battleMotion.brace();
 if(action==='guard'||action==='rally')await wait(410);
 if(action==='run'){finish('run');return}
 if(action==='duet'){
  if(await resolveDuet(reply)){finish('caught');return}
 }else if(action==='catch'){
 S.items[value]--;const caught=Math.random()*100<chance(value);if(B.h>=4)B.h=0;
 if(typeof moments!=='undefined'&&await moments.offer(value,caught)){
  if(caught){finish('caught');return}
 }else{
 tell('You offer a '+things[value][0].toLowerCase()+'…');
 let f=$('enemy');fieldEffect(f,f,value==='chime'?9:4,false,false,true,0,null,caught);tone(310,.074,.04);if(!motionLow)animate(f,[{filter:'brightness(1)'},{filter:'brightness(4)',scale:.75},{filter:'brightness(1)',scale:1}],710);
 let orb=document.createElement('div');orb.className='call';orb.innerHTML=battleHands.badge(value);$('vfx').append(orb);
 if(f.getBoundingClientRect&&$('field').getBoundingClientRect){
  const mark=battleMotion.anchor(f.getBoundingClientRect(),$('field').getBoundingClientRect());
  orb.style.left=mark.x+'px';orb.style.top=mark.y+'px';orb.style.right='auto';orb.style.translate='-50% -50%'
 }
 if(!motionLow)animate(orb,[{scale:.1,opacity:0},{scale:1.4,opacity:1,rotate:'180deg'},{scale:1,opacity:1,rotate:'360deg'}],750);await wait(820);orb.remove();
 if(caught){if(!motionLow){animate(f,[{opacity:1},{opacity:0,scale:.26,filter:'brightness(2)'}],265);await wait(235)}if(typeof bondScene!=='undefined')await bondScene.joined(opponent());finish('caught');return}tell(name(opponent())+' backed away.');await wait(700)
 }
 }else if(action==='swap'){
 const forced=free||ally().hp<=0;swapTo(value);if(forced){busy=false;save();updateBattle();return}await wait(550)
 }else if(action==='item'){B.itemsUsed=(B.itemsUsed||0)+1;applyItem(value,i);tell('Used '+things[value][0]+' on '+name(party()[i])+'.');await wait(580)}
 const switched=kitSwitch();
 if(action==='finale'){
  // Kit's announced switch resolves before a priority attack. The Surge
  // has its own team charge and never spends the learnt move's uses.
  if(switched)await wait(540);
  await attack(true,'s'+value,true);
  if(!switched)await attack(false,their)
 }
 else if(switched){await wait(540);if(action==='move')await attack(true,value)}
 else if(action==='move'){
 const speed=speedOf;
 let me=speed(ally(),B.us,value)>=speed(opponent(),B.them,their);
 await attack(me,me?value:their);await attack(!me,me?their:value)
 }else await attack(false,their);
 if(ally().hp&&opponent().hp){
 tideHeal();orreryTurn();let a=hitBurn(ally(),B.us),b=hitBurn(opponent(),B.them);
 if(a&&!ally().hp)battleVisual('burn knockout',()=>battleCoda.down(true,ally().id,2));
 if(b&&!opponent().hp)battleVisual('burn knockout',()=>battleCoda.down(false,opponent().id,2));
 if(a||b){tell('The flames dealt lingering damage.');await wait(560)}
 }
 if(B.descent)opponent().hp=Math.min(opponent().hp,Math.floor(maxhp(opponent())/2));
 if(!party().some(m=>m.hp)){finish('loss');return}
 if(legendFight()&&opponent().hp>0&&opponent().hp<=maxhp(opponent())/2&&!B.lowCall){
  B.lowCall=true;
  if(opponent().id<276)legendBreak()
 }
 if(legendFight()&&opponent().id>=276&&!B.descent&&opponent().hp<=maxhp(opponent())/2){
  B.descent=true;legendBreak();opponent().hp=Math.max(1,opponent().hp);
  const z=legendById(opponent().id);
  tell('Phase II • Guard! A heavy hit '+z.threat+'.');if(!motionLow&&!quick)flash();tone(108,.26,.035,'sawtooth');await wait(1400)
 }
 if(!opponent().hp){
 if(ally().instinct===5)perkHeal(ally(),maxhp(ally())*.12,'Forager');
 if(B.kind!=='echo')rewardXP(opponent(),false);
 if(B.index===B.foes.length-1){finish('win');return}
 B.index++;nextFoe();if(B.kind!=='echo')register(opponent().id,false);
 B.handoff=!B.veteran&&B.kind!=='echo'&&ally().hp>0;
 B.log=B.kind==='undertow'?(opponent().id===122?'Flood powers Fulminara’s Volt moves. Tap Tavi’s valve.':'Atollion heals in flood. Time the valve for ebb!'):B.kind==='spectre'?'The mirror splits! Veilray gains speed.':B.title+' sent out '+name(opponent())+'!';
 // When there is a choice, leave the field on the KO until the player answers.
 if(!swapFree()){
  updateBattle();
  if(B.index===B.foes.length-1)lastPartner();
  await wait(B.index===B.foes.length-1&&!motionLow?1100:750)
 }
 }
 B.turn++;delete B.them.reversed;
 if(windBeat()==='gust')B.restUntil=B.turn;
 if(B.us.pass&&B.us.pass.until<B.turn)delete B.us.pass;
 B.intent=null;B.guarding=false;predict();busy=false;
 if(B.kind==='gym'&&!B.lessonDone&&!busy&&!swapFree())B.log=keeperPrompt();
 if(!swapFree())B.log=battleTip()||B.log;
 if(battleCue()==='duet'&&!S.flags.taught)B.log='Choose Befriend to earn its trust.';
 if(legendFight()&&duetReady()&&!B.duetInvited){
  B.duetInvited=true;B.log=name(opponent())+' lowers its guard. Choose Befriend.'
 }
 if(!swapFree())updateBattle();
 save();promptLead()
}
function growOne(m,rewards){
 // Older saves know Tollit’s prior form but not its exact branch level.
 if(m.metAs===109&&m.id!==109&&!Number.isInteger(m.wingLv))m.wingLv=m.lv;
 let old=m.id,oldHP=maxhp(m);m.lv++;
 if(m.lv>=ev[old]){m.metAs??=old;m.id++;register(m.id);rewards.push({id:m.id,from:old,nick:nickText(m.nick),origin:m.origin,memory:evolutionLine(m)});offerMove(m,'s'+m.id)}
 const skill=learn(m).find(([k,l])=>m.lv===l)?.[0];if(skill)offerMove(m,skill);
 if(m.hp)m.hp+=maxhp(m)-oldHP;rewards.push({id:m.id,lv:m.lv,skill})
}
function rewardXP(e,caught){
 B.gains??=party().map(()=>0);
 for(let m of S.team){
 const cap=levelCap();if(m.lv>=cap)continue;
 let gain=Math.round((caught?39:wild()?51:B.kind==='deep'?110:77)*(S.charm===7?1.15:1)*(!m.hp?.59:m===ally()?1:.83)*lim(1+(e.lv-m.lv)*.18,.17,3)/xpSpan(m.lv));if(B.current&&m.lv>17&&e.lv<m.lv)gain=Math.ceil(gain*.6);if(bellCoast()&&['road','nix','spectre'].includes(B.kind)&&m.lv>10&&e.lv<m.lv)gain=Math.ceil(gain*.65);B.gains[party().indexOf(m)]+=Math.min(gain,100*(cap-m.lv)-m.xp);m.xp+=gain;
 while(m.xp>=100&&m.lv<cap){
 m.xp-=100;growOne(m,B.rewards)
 }
 if(m.lv===cap)m.xp=0;
 }
}
function recoverAfterWild(result){
 if(!B.entryMissing||!['win','caught'].includes(result))return '';
 const fraction=storyBalance()?.recovery;
 if(!fraction)return '';
 const notes=[];
 for(const i of B.participants){
  const m=party()[i],prior=B.entryMissing[i];
  if(!m?.hp||!Number.isInteger(prior)||prior<0)continue;
  const max=maxhp(m),lost=max-m.hp-prior;
  if(lost<=0)continue;
  const gain=Math.min(lost,Math.round(max*fraction));
  m.hp+=gain;
  notes.push(name(m)+' +'+gain+' HP')
 }
 return notes.length?'<div class="bondUp">'+notes.join(' · ')+'</div>':''
}
function finish(result,paid=false){
 if(!B)return;
 if(B.kind==='echo')return finishEcho(result);
 busy=B.kind==='road';let i=S.i,a=locationData(),kind=B.kind,w=wild(),m=opponent(),first=!S.flags[kind+i],reward=0,story='',title='',extra='',button=railMode()?'Back to the line':'Back to island',after=closeUI;
 const roadWin=kind==='road'&&result==='win';
 // Patrols 20+ also remember ground coordinates and manage their own route.
 const walking=roadWin&&B.routeId<20;
 const routeGoal=walking?chapterState().resumeRoute:null;
 const interruptedWalk=paid&&walking&&!!routeGoal;
 const bondNotes=paid?'':battleBonds(result)+settleRival(result);
 if(w&&result==='caught'&&(B.sight==null||S.flags.firstWild))S.flags.taught=1;
 if(B.landmarkVisitor&&result==='caught')flag('crownCaught');
 if(B.rangerBonus===i+1&&(result==='caught'||result==='win'))flag('rangerBonus-');
 if(paid){
  title=B.title+' • Victory';story='Your win and rewards were already saved.';button='Return to trail';
  // These two regions used to check the walk before granting their local
  // prize. A rematch always has an extra foe and earns no first-win prize.
  if(interruptedWalk&&B.routeId>=14&&(i===2||i===3)){
   const d=trainerData(B.routeId);
   if(B.foes.length===d.ids.length){
    const local=i===2?coalWin:fernWin;
    story=local(B.routeId,d,true).story
   }
  }
 }else if(result==='loss'){
 title='Back to safety';if(kind!=='trailCaptain'&&!(kind==='road'&&B.advanced)){S.x=railMode()||vaultMode?20:south()-5;S.y=railMode()?26:vaultMode?22:42;if(isPassage())resetTrailPosition();if(onSounding()){S.ride='';[S.x,S.y]=surveyStart(S.soundings.floor)}if(onVoltridgeRoute())[S.x,S.y]=[voltridgeChoice()===1?7:28,22]}for(let u of S.team){u.hp=maxhp(u);u.used={}}
 story=(railMode()?'The picnic crew':vaultMode?'The spring':onVoltridgeRoute()?'The route keeper':'The rest house')+' brought your party back to full health. You kept your coins and all experience earned.';battleSfx.settle();
 if(kind==='road'&&B.advanced){
  title='Training break';story=B.title+' helped your party recover. Your earlier win still stands.';
  button='Return to trail'
 }
 if(kind==='trailCaptain'){
  title='Training break';story=trailCircuit.data().name+' helped your party recover. You kept your coins and experience.';
  button='Trail captains';after=trailCircuit.journal
 }
 if(kind==='choir'&&S.choir===3){
  if(!B.veteran)S.flags.miraRehearsals=Math.min(2,(Number(S.flags.miraRehearsals)||0)+1);
  story+='<p>Mira’s tip · “Watch my last partner. Save a move that clears boosts for it. Charged attacks also heal you in Daybreak.”</p>';
  if(!B.veteran&&S.flags.miraRehearsals>=2)story+='<p>The dock crew are cheering you on. Your next attempt starts with full charge.</p>'
 }
 }else if(result==='caught'){
 if(B.cove&&m.glow)flag('gleam'+(B.dusk?1:0)+'-');
 if(legendFight()){delete m.standard;delete m.boss;delete m.veteran;delete m.ace}
 joinCrew(m,B.under?'The sunken city':B.cove?tideNames[i]:onVoltridgeRoute()||onSounding()?zoneName():isPassage()?trailModeName():railMode()?stops[i].name:vaultMode?ch().vault:a.n,false,S.team.concat(S.reserve).filter(u=>u.metAs===m.id).length);
 if(m.firstTrust||m.firstDuet)growBond(m,3);
 let fresh=!S.caught.includes(m.id);register(m.id);rewardXP(m,true);m.used={};m.hp=maxhp(m);let room=S.team.length<6;(room?S.team:S.reserve).push(m);
 title=names[m.id]+' joined!';extra=catchCard(m,room);
 story=(m.firstTrust||m.firstDuet?'You earned its trust. +3 bond. ':fresh?'New field guide entry! ':'')+name(m)+(room?' joined your party.':' is resting in your reserve.');cry(m.id);
 if(fresh&&m.id===10&&i===0){
 let toRoof=false;
 button='Follow the thread';after=()=>fieldScene([[4,'Look under its wing. There’s a little loop in the thread. I know that knot.',{partner:10}],[4,'Mum called it the little rabbit. She used to tie my shoes with it.',{partner:10,mood:2}],
 ...(bellCoast()&&!S.flags.roofNest?[[4,'There it goes! The other end just slipped under Kip’s bakery door. We can follow it now or come back later.',{choices:[['Follow it to Kip’s',()=>{toRoof=true}],['Stay on the trail',()=>{}]]}]]:[])],()=>{if(toRoof)go('studio');else if(destination&&thingsMap.has(destination))go(destination,true)},'Stay with Mira',2,false)
 }
 if(legendFight()&&m.id===132){title='The glassbird lands';button='Meet Cantara';after=cantaraCoda}
 if(legendFight()&&m.id===141){title='The flowering crown';button='Hear three taps';after=stagEnd}
 if(legendFight()&&m.id>=276){title='A light restored';story+='<br>Seven Crowns • '+crownCount()+'/7';button='Listen to '+names[m.id];after=()=>crownMemory(m.id)}
 if(legendFight()&&m.id>=51&&m.id<=54){title='Legendary bond';story+=' <br>Witnesses • '+taleCount()+'/4';button='Read the memory';after=()=>memoryOf(m.id)}
 }else if(result==='win'){
 S.won++;title='Victory!';reward=w?18+i*3:kind==='gym'?240+i*40:kind==='choir'?300:94+i*20;
 story='Your party earned experience and '+reward+' coins.';S.coins+=reward;
 if(!w&&!B.event&&kind!=='far'&&kind!=='seedkeeper'&&!rivals.some(r=>r.kind===kind))S.flags[kind+i]=1;
 if(kind==='linn'||kind==='penn'){
  const scene=forestVictory(kind);title=scene.title;story+=' '+scene.story;button=scene.label;after=scene.after
 }
 if(kind==='jun'){
  const f=coals();f.jun=(f.jun||0)+1;f.brass=(f.brass||0)+4;
  title=f.jun===1?'Second driver':'Engine crew';story+=' Jun hands you four brass tokens.';button='Talk to Jun';after=junAfter
 }
 if(kind==='silas'){coals().boss=true;title='The cylinder stops';story='For the first time in twelve years, the mountain is quiet.';button='Answer Jun';after=silasAfter}
 if(kind==='tavi'){const r=taviWin();title=r.title;story+=' '+r.text;button='Talk to Tavi';after=taviTalk}
 if(kind==='undertow'){reefState().boss=true;title='Silence falls';story='The current stops. Sol taps twice on the other side of the glass.';button='Answer Sol';after=saveSol}
 if(kind==='nix'){
  const s=portState();s.race=(s.race||0)+1;s.tokens=(s.tokens||0)+4;story+=' Nix hands you four tickets.';button='Speak to Nix';after=nixAfter
 }
 if(kind==='spectre'){
  portState().boss=true;title='The water stills';story='A small hand reaches through the glass. You hear a bell from the cabin.';button='Take the lantern';after=chooseLantern
 }
 if(kind==='watch'&&watchStep()===i){
  finishWatch(i);title=watchTitles[i];story+=' '+watchPrize(i);button='Follow the red thread';after=()=>watchScene(i)
 }
 if(kind==='trailCaptain'){
  const outcome=trailCircuit.settle(first);
  title=outcome.title;story+=outcome.note;extra=outcome.extra;button='Trail captains';after=trailCircuit.journal
 }
 if(kind==='road'){
  const summary=trailVictory();title=summary.title;story+=' '+summary.story;after=summary.after;button=summary.button
 }
 if(kind==='rail'){
 title='Platform victory';if(S.flags.lastRun&&!has('express')){flag('express');title='Gold ticket';story+=' '+expressCount()+' of 8 platform rematches won.';if(expressCount()===8){after=expressFinal;button='One last stop'}}else if(first){S.items.seed+=2;S.items.brew+=2;story+=' '+castNames[i+40]+' gave you 2 wake seeds and 2 moon nectars.'}
 }
 if(kind==='guard'&&first){story+=' The trail match is yours.'}
 if(kind==='trial'&&first){perm(S.charms,i);S.charm=i;title=charms[i][0];story+=' New charm equipped. '+charms[i][1]}
 if(kind==='warden'){story+=' The vault guardian is awake.'}
 if(kind==='deep'){title='Crossing secured';story=letters[i]+'<br><small>+'+reward+' coins • '+(i===7&&S.choir<4?'Crest League':'Keeper’s hall')+' unlocked</small>';button='Leave the vault';after=()=>{healAll();leaveVault()}}
 if(kind==='extra'&&first){S.items.prism++;story+=' Finn gave you a prism crystal.'}
 if(kind==='gym'&&S.crests>i&&!S.fleet?.[i]?.length){rememberTeam(i);story+=' New portrait saved in your victory album.'}
 if(kind==='gym'&&S.crests===i){
 rememberTeam(i);S.crests++;title=a.crest+' Crest';extra=crestMoment(i);
 story='You earned the '+a.crest+' Crest from '+a.keeper+'.'+(calledBack(i)?'<br><small>New scene in your crest case · '+reflections[i][0]+'</small>':'');S.items.seed+=2;S.items.prism+=2;story+='<br><small>+'+reward+' coins • 2 wake seeds • 2 prism crystals</small>';button='Hear the keeper';
 after=()=>afterCrest(i)
 }
 if(kind==='choir'){
 delete S.flags.miraRehearsals;S.choir++;if(S.choir===4){rememberTeam(8);title='Crest League Champion';story=S.crests<8?'Mira gives you the key to Vale’s hall. The eighth crest is still waiting.':'Mira hands you the lantern key. Beyond the glass, a vast golden eye opens.'}else story+=' Your next challenger awaits at the lighthouse.'
 }
 if(kind==='gym'&&first)battleSfx.rise();else battleSfx.settle()
 }
 if(rivals.some(r=>r.kind===kind)){button='Rivals';after=rivalBoard}
 if(legendFight()&&m.id===132&&result!=='caught'){story+=' Cantara will return. Go back to the Guild Hall to try again.'}
 if(legendFight()&&m.id===141&&result!=='caught'){story+=' The petals are safe. Return to the Hollow Crown to try again.'}
 if(legendFight()&&m.id!==141&&m.id!==132&&result!=='caught'){
 const where=legendById(m.id).place;
 story+=' '+names[m.id]+' will return to '+where+'. Your altar is still active.'
 }
 if(B.sight!=null){
  const n=B.sight;
  story+=settleSight(n,m,result);
  if(result!=='loss'&&result!=='run'){button='Field notes';after=()=>fieldNotes(result==='caught'&&n!==5?ferryPick():n)}
 }
 if(B.roof&&result!=='loss'&&result!=='run'){
  if(result==='caught'){S.flags.roofFriend=1;m.origin='Kip’s roof';story+=' The red thread is tied safely around its ankle.'}
  else story+=' Foldit circles back to the bakery. You can try again.';
  button='Back to the nest';after=roofNest
 }
 if(B.cove&&result!=='loss'){button='Back to the cove';after=coveIntro}
 const under=!!B.under;
 if(under){
  if(result==='loss'){reefState().dive.active=false;story+=' The dive club recovered your chart. All finds are safe.'}
  else if(result==='caught'&&m.id===123){title='Stars beneath the sea';story+=' The last star falls home.';button='Listen';after=starAfter}
  else if(kind!=='undertow'){button='Resume dive';after=openDive}
 }
 if(kind==='seedkeeper'&&result==='win'){
  notebook().trial=true;story+=' Sable lays the last seed in your hands.';after=surveyChoice;button='Take the seed'
 }
 if(B.starTide&&result==='caught'){
  notebook().pact=true;story+=' The tide parts. A younger voice is calling from the basin.';button='Listen';after=surveyChoice
 }
 if(B.event){
  story+='<p>'+settleExhibition(result)+'</p>';after=pavilion;button='Back to the Pavilion'
 }
 // Battles past the last crossing report to far.js for their story and prizes.
 if(typeof farWorld!=='undefined'&&(kind==='far'||onFar())){
  const q=farWorld.settle(result,kind,B.far);
  title=q.title||title;story=(q.story||story)+(q.more||'');button=q.button||button;after=q.after||after
 }
 if(typeof twelfth!=='undefined'&&kind==='tale'){
  const q=twelfth.settle(result,B.tale,B.rematch);
  title=q.title;story=q.story;button=q.button;after=q.after||after
 }
 // An interrupted walk stopped before the reserve partner's lesson.
 const lesson=!paid||interruptedWalk?reserveLesson(result):null;
 let destination=B.resumeWalk,gained=(paid?'':recoverAfterWild(result))+gainBars(B.gains)+(lesson?.text||''),rewards=(B.rewards||[]).slice(),evos=rewards.filter(r=>r.from);
 const summary=roadWin?{title:B.title,turn:B.turn,ko:B.foes.map(f=>f.id),winner:ally().id}:null;
 const resumeGoal=typeof routeGoal==='string'&&routeGoal!=='coach'+B.routeId?routeGoal:null;
 if(walking)chapterState().resumeRoute=null;
 S.safe=4;S.battle=null;B=null;busy=false;save();showMap();
 if(result==='run'){if(kind==='legend'&&m.id===141)return fernRoom(5);if(under)return openDive();if(after===coveIntro)return coveIntro();if(destination&&thingsMap.has(destination))go(destination,true);toast(kind==='legend'?'The legend will wait at the altar.':'Slipped away safely.');return}
 let levels=rewards.filter(r=>r.lv).map(r=>'<div>'+names[r.id]+' reached Lv. '+r.lv+(r.skill?' • Unlocked '+moves[r.skill].name:'')+'</div>').join('');
 function results(){
 // A cold battle resume has no map until showMap() generates this island.
 if(resumeGoal&&thingsMap.has(resumeGoal)){
  button='Resume walk';after=()=>go(resumeGoal,true)
 }
 if(summary&&typeof battleReport!=='undefined'){
  return battleReport.show({title,story,bondNotes,gained,levels,extra,after,button,summary})
 }
 if(destination&&thingsMap.has(destination)&&result!=='loss'&&after===closeUI){
 let place=thingsMap.get(destination).label||'treasure';
 button='Continue to '+place;after=()=>go(destination,true);
 gained+=btn('Stay here','closeUI()','small wide mt')
 }
 msg(title,extra+'<p class="mt">'+story+'</p>'+bondNotes+gained+(levels?'<div class="gains mt">'+levels+'</div>':''),after,button)}
 function evolve(){
 let e=evos.shift();if(!e){reviewUnlocks(lesson?.review?()=>reviewUnlocks(results,lesson.review):results);return}
 showEvolution(e,evolve)
 }
 evolve()
}

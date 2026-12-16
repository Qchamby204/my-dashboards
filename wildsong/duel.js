'use strict';
const wait=ms=>new Promise(r=>setTimeout(r,quick?ms*.31:ms));
const side=()=>({def:0,atk:0,slow:false,burn:0,stun:false});
let B=null;
function encounter(id,first=false){
 let a=locationData(),legend=id===49||id===50,rare=!!id;
 if(first)id=10;if(!id){const pool=stepPool();id=pool[Math.floor(Math.random()*pool.length)]}
 let lv=first?3:legend?id===50?58:45:rare?a.l+2:Math.max(2,a.l-2+Math.floor(Math.random()*4));
 if(first&&!S.flags.taught&&S.i===0){fieldScene([[50,'There’s my little bread thief. Every morning it brings me a piece of string or a shiny nail for a loaf. Today it brought a red thread.'],[4,'That’s the same thread as the ribbon on your wrist! Try Gentle tap, then sing back to it. I want to see where it got it.']],()=>startBattle('wild',[10],3,'A curious Chirrup'),'Meet Chirrup',2,false);return}
 startBattle('wild',[id],lv,legend?'Ancient duet':rare?'Echo encounter':'Wild encounter',rare)
}
function startBattle(kind,ids,lv,title,rare=false,sight=null,match={}){
 if(mode!=='map')return;
 S.battle={...match,kind,title,resumeWalk:kind==='wild'&&onArrival&&!onArrival.startsWith('roamer')?onArrival:kind==='wild'&&title==='A curious Chirrup'?chapterState().continueTo||null:null,foes:ids.map((id,i)=>make(id,Math.max(2,lv+(kind!=='wild'&&i<ids.length-1?-1:0)),kind==='wild'&&Math.random()<wildGlowChance())),ally:S.team.indexOf(lead()),index:0,h:0,last:'',us:side(),them:side(),rewards:[],rare,turn:1,log:kind==='legend'?'Weaken to ½ HP. Guard heavy hits to gain Harmony.':kind==='deep'?names[ids[0]]+' raised a shield. Guard a heavy hit!':kind==='wild'&&!S.flags.taught?(lead().skills.includes('soft')?'Try Gentle tap, then Sing.':'Tire the wildling, then sing with it.'):kind==='wild'?'A wild '+names[ids[0]]+' appeared!':title+' sent out '+names[ids[0]]+'!'};
 S.battle.participants=[S.battle.ally];register(ids[0],false);startTactics();if(sight!==null)sightBattle(sight);save();showBattle();showRival(kind);if(!motionLow)flash();if(kind==='wild')cry(ids[0]);else entranceMusic()
}
function showBattle(){
 playMode('battle');B=S.battle;vaultMode=S.area==='vault';predict();busy=false;toolsUI();
 screenEl.innerHTML=`<div class="fight fill ${legendFight()?'bossField':''}"><div id="field" data-scene="${S.i}" data-voltridge="${onVoltridgeRoute()?(darkVoltridge()?'dark':'lit'):''}" data-sky="${bellCoast()?(B.shower?2:ferryPhase()):''}" style="background-image:url(${duelStage()})">
 <div class="fightTitle dark" id="match"></div><div id="allyBox" class="combatant"></div><div id="foeBox" class="combatant"></div>
 <div id="pennant"></div><div id="stageAir" aria-hidden="true"></div><div id="duelPlane"><div class="fighter" id="enemy"></div><div class="fighter" id="friend"></div><div id="vfx"></div></div>
 </div><div class="console"><div class="consoleIn"><div id="statusline"></div><div id="commands"></div></div></div></div>`;
 updateBattle();promptLead()
}
const ally=()=>party()[B.ally],opponent=()=>B.foes[B.index],wild=()=>B.kind==='wild'||legendFight();
const useLeft=(m,k)=>moves[k].pp-(m.used[k]||0);
function healthBox(m,s,own){
 const status=[m.ace?'Ace':'',s.burn?'Burn':'',s.slow?'Slow':'',s.stun?'Dazed':'',s.sail?'Speed +30%':s.tailwind?'Tailwind':'',s.screen?'Shield '+Math.round(100*s.screen)+'%':'',s.charge?'Hit +'+Math.round(100*s.charge)+'%':'',s.stoke?'Spark':'',s.atk?'Atk +'+s.atk:'',s.def?'Def '+(s.def>0?'+':'')+s.def:''].filter(Boolean);
 return `<div class="box life" style="--affinity:${cols[affinity[m.id]]}"><div class="line"><b>${name(m)}</b><span class="lv">Lv. ${m.lv}</span></div>${reportHP(m,own)}
 <div class="line">${type(affinity[m.id])}<span class="num">${m.hp} / ${maxhp(m)} HP</span></div>
 ${own?'<div class="exp"><i style="width:'+m.xp+'%"></i></div>':''}</div>
 ${status.length?'<div class="statusPill">'+status.join(' • ')+'</div>':''}`
}
function figure(m,own){return spiritFigure(m,own)}
function updateBattle(){
 planning=false;plannedMove='';
 paintEra();turnRibbon();
 $('field').classList.toggle('ccDusk',!!B.descent);
 let a=ally(),e=opponent();
 $('match').innerHTML='<div class="label">'+B.title+'</div><div class="line"><span>'+(B.current?(waveType()===3?'Tide ↑ • ':'Gale ↑ • '):B.shower?'Tide ↑ • ':'')+(B.veteran?'Vet • ':B.standard?'Std • ':'')+'Turn '+B.turn+'</span>'+(wild()?'<span>'+(S.caught.includes(e.id)?'Recorded':'New species')+'</span>':'<span>'+B.foes.map((f,i)=>f.hp?'◆':'◇').join(' ')+'</span>')+'</div>';
 $('match').innerHTML+='<button class="forecast" title="See battle plan" aria-label="Battle plan and damage estimates" onclick="tacticsMenu()">'+practiceHint()+'</button>'+
 (windTell()?'<button class="windTell" onclick="tacticsMenu()">'+windTell()+'</button>':'')+
 (livePass()?'<button class="windTell passReady" onclick="teamUI()">'+passNames[livePass()]+' · Switch now</button>':'');
 $('allyBox').innerHTML=healthBox(a,B.us,true)+burstBadge();$('foeBox').innerHTML=healthBox(e,B.them,false)+(B.squall?branchPill():B.boiler?steamButton():B.kind==='undertow'?valveButton():legendFight()?legendGauge():B.barrier?'<div class="statusPill">Shield • Guard a heavy hit</div>':gauntlet()?'<button class="statusPill" onclick="tacticsMenu()">'+fieldLabel()+'</button>':'');
 if($('friend').dataset.id!==String(B.ally+a.id*10)+(isAscended(a)?'lit':'')){$('friend').innerHTML='<div class="groundMark" id="scarfriend"></div>'+figure(a,true);$('friend').dataset.id=String(B.ally+a.id*10)+(isAscended(a)?'lit':'')}
 if($('enemy').dataset.id!==B.index+'-'+e.id){$('enemy').innerHTML='<div class="groundMark" id="scarenemy"></div>'+figure(e,false);$('enemy').dataset.id=B.index+'-'+e.id}
 battleScene();
 $('friend').classList.toggle('ko',!a.hp);$('enemy').classList.toggle('ko',!e.hp);
 $('statusline').innerHTML=actionReadout();
 const cue=battleCue();
 $('friend').dataset.ready=String(!busy&&releaseReady());
 $('enemy').dataset.ready=String(!busy&&duetReady());
 $('commands').innerHTML=`<div class="grid moveGrid">${moveChoices().map((k,j)=>{
 const m=moves[k],eff=strong(m.t,affinity[e.id]),count=useLeft(a,k);
 return `<button class="moveBtn" style="--tone:${cols[m.t]};--flare:${accents[m.t]}" ${busy||!count?'disabled':''} data-move="${k}" onpointerenter="if(event.pointerType==='mouse')hintMove(this.dataset.move)" onpointerleave="hintMove()" onfocus="hintMove(this.dataset.move)" onblur="hintMove()" onclick="pickMove(this.dataset.move)">
 <span class="moveGlyph">${ico(jewelIcons[m.t])}</span><div class="line"><b>${m.name}</b><small>${k==='last'?'∞':count+'/'+m.pp}</small></div>
 <div class="line moveReading">${forecastSlot(k,count,eff)}</div></button>`
 }).join('')}</div>
 <div class="grid actGrid">${[['team',swapFree()?'Swap free':windBeat()==='gust'||livePass()?'Switch':'Party','teamUI()'],['bag',B.kind==='echo'?'Rules':'Bag','bagUI()'],...(legendFight()?[['chime','Befriend','captureUI()'],['crest',B.turn<B.restUntil?'Resting':'Guard',"turn('guard')"]]:wild()?[['chime','Befriend','captureUI()'],['run','Run',"turn('run')"]]:[['crest',B.turn<B.restUntil?'Resting':'Guard',"turn('guard')"],['note','Tactics','tacticsMenu()']])].map(([n,l,act],j)=>btn(battleAction(n)+(n==='chime'?catchLabel():l),act,n===cue?'cued':j===0&&(swapFree()||windBeat()==='gust'||livePass())?'sea':legendFight()?((j===3&&heavyTurn())||(j===2&&e.hp<=maxhp(e)/2&&!heavyTurn())?'primary':''):j===2&&(wild()||heavyTurn())?'primary':'',busy||(legendFight()?j===3:j===2&&!wild())&&B.turn<B.restUntil)).join('')}</div>`;
}
function battleHelp(){
 if(busy)return;modal('Battle guide','<div class="stack"><p><b>Pick one move per turn.</b> Speed sets the order. Tap Preview to compare moves, then Use to commit. The striped HP is the estimated loss before critical hits. The pale edge shows how much it can vary. First and Second show turn order. Green means a strong matchup. Check Tactics for move effects.</p><p><b>Read the next move</b> in the top left. Guard heavy attacks to stagger a foe once and gain two notes. A Guardian’s shield also breaks on a perfect Guard or a Harmony strike. Tap the forecast for field rules.</p><p><b>Finale</b> • Tap the full Harmony meter to see your lead’s special attack. It acts before the foe attacks and costs all four notes. Each team gets one per fight. Wild foes survive it with at least 1 HP.</p><p><b>Harmony</b> builds by one per move, or two when you change moves. At four, tap the meter to hold or release. Release adds 65% damage to your next hit. Chimes always use full Harmony. Switching keeps your meter.</p><p><b>Burst</b> • Evolved partners can spend two notes on their element’s special ability without using a turn. Your team shares one Burst per battle. Tap Burst or open the battle plan to preview it. After The Last Lantern, final-form starters can spend four notes on a three-turn awakening in place of Burst.</p><p><b>Signature move</b> • '+name(ally())+' knows '+moves['s'+ally().id].name+'. Each evolution has a new signature move.</p><p><b>Sing</b> to befriend a wildling. At half HP or less it will call to you. Answer its notes and it joins you. Each family has its own call. Gentle tap never knocks it out. If you would sooner not sing, open Befriend and ring a chime. Legendary wildlings only answer chimes. New moves wait for your approval. Relearn any move in Party.</p><p><b>After a KO</b> • In Story and Standard, you can keep your lead or switch for free when a trainer sends in a new wildling. Echo Cup keeps its own rules. Other party switches and items give your rival a move. Rest at a red roof to recover HP and all move uses.</p>'+btn('Back to battle','closeUI()','primary')+'</div>')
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
 const leaveLegend=legendFight()?btn('Leave battle',"turn('run')",'small'):'';
 if(legendFight()&&(!S.items.chime&&!S.items.prism||opponent().hp>maxhp(opponent())/2)){
 let note=!S.items.chime&&!S.items.prism?'Your last chime has sounded. You can stock up at the shop and return to this altar.':'Reduce '+name(opponent())+' to '+Math.floor(maxhp(opponent())/2)+' HP or less first. Four Harmony notes then guarantee a catch.';
 return modal('A distant call','<div class="stack center"><p>'+note+'</p>'+btn('Back to battle','closeUI()','primary')+leaveLegend+'</div>')
 }
 const ring='<div class="catchBars">'+['chime','prism'].map(ringOption).join('')+'</div><small>'+(!S.flags.taught&&!B.rare?'A chime will always work on your first weakened wildling.':B.h>=4?'Harmony will boost this call.':'At full Harmony, a chime always works at half HP or less.')+'</small>';
 modal('Befriend '+name(opponent()),'<div class="stack center"><p>'+name(opponent())+' has '+opponent().hp+' HP left.'+(canSingToWild()?'':' Lower HP improves your odds.')+'</p>'+
  (canSingToWild()?duetOffer()+'<details class="chimeTray" '+(duetReady()?'':'open')+'><summary>Ring a chime instead</summary>'+ring+'</details>':ring)+leaveLegend+'</div>')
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
function popup(text,own,color){
 let el=document.createElement('div');el.className='numPop'+(own?' ours':'');el.textContent=text;el.style.color=color||'#fffbc5';$('vfx').append(el);animate(el,[{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 -5px',offset:.15},{opacity:1,translate:'0 -22px',offset:.7},{opacity:0,translate:'0 -42px'}],820).onfinish=()=>el.remove()
}
async function attack(own,k,closing=false){
 const a=own?ally():opponent(),b=own?opponent():ally(),s=own?B.us:B.them,t=own?B.them:B.us,m=closing?finaleMove(a.id):moves[k];
 if(!a.hp||!b.hp)return;
 if(!own&&B.them.reversed===B.turn){tell('The gust lifts '+name(b)+' clear. Speed rose!');await wait(530);return}
 if(s.stun){s.stun=false;tell(name(a)+' is dazed and misses a turn.');await wait(750);return}
 if(closing)B.finaleId=a.id;
 if(!closing&&k!=='last')a.used[k]=(a.used[k]||0)+1;
 const beforeNotes=B.h;let powered=own&&(closing||releaseReady())&&m.p;B.powered=!!powered;
 if(own){B.h=powered?0:Math.min(4,B.h+1+(B.last&&B.last!==k?1:0));B.last=k}
 if(own&&pinOn(a,4)&&once('coil'))B.h=Math.min(4,B.h+1);
 let text=name(a)+(!own&&heavyTurn()?' unleashed ':' used ')+m.name+'!';tell(text);
 await fx(own,m);let effect='';
 if(m.p){
 let crit=Math.random()<(m.fx==='lucky'?.31:.066);let dmg=damage(a,b,m,s,t,powered,crit,.9+Math.random()*.16);
 dmg=tacticalDamage(own,dmg,powered,m);b.hp-=dmg;
 if(dmg>0&&(powered||m.p>=60||!own&&heavyTurn())&&!(B.guarding&&!own))strikeMark(own,m);
 if(powered){text=closing?m.name+'!':'Harmony! '+text;B.sang=true}
 if(crit)effect=' Critical hit!';else if(strong(m.t,affinity[b.id])>1)effect=' Strong hit!';
 popup('−'+dmg,!own,crit||powered?'#ffdd54':'#fffbe4');
 if(own&&m.fx==='duet')B.h=Math.min(4,B.h+1);
 if(powered&&m.fx==='concert')perkHeal(a,maxhp(a)*.3,'Finale');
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
 if(m.key.startsWith('lesson_')||m.fx in passNames)relayLight(m.fx in passNames||['brace','stoke','peal'].includes(m.fx)?own:!own,accents[m.t])
 }
 }else if(m.fx==='clean'){s.slow=false;s.burn=0;perkHeal(a,maxhp(a)*.25,'Fresh air')}
 else if(m.fx==='ward'){s.def=Math.min(2,s.def+2);effect=' Defence rose!'}
 else if(m.fx==='heal'){
 let n=Math.min(maxhp(a)-a.hp,Math.ceil(maxhp(a)*.45));a.hp+=n;popup('+'+n,own,'#71ffc2')
 }else if(m.fx==='focus'){s.atk=Math.min(2,s.atk+1);effect=' Attack rose!'}
 if(!own&&B.descent&&heavyTurn()&&!B.guarding&&m.p&&b.hp)effect=crownStrike();
 s.prior=k;
 if(B.rival!=null)rememberMatch(own,m);
 if(B.shattered){text='Break! '+name(opponent())+' is exposed.';effect='';B.shattered=false}
 tell(text+effect);await wait(635)
}
function hitBurn(m,s){if(!m.hp||!s.burn)return false;s.burn--;m.hp=Math.max(0,m.hp-Math.ceil(maxhp(m)*.07));return true}
function swapTo(i){
 const out=ally(),pass=out.hp&&livePass(),gift=out.hp&&lineGift(out)&&once('gift')?lineGift(out):null;
 B.ally=i;B.us=side();B.us.fresh=true;onSwitch(i);
 const friend=friendshipSwitch(out),transfer=pass&&passTurn(out,pass);
 const gust=out.hp&&catchWind();
 if(gift){gift[3](out);if(!gust)popup(gift[1],true,'#fff1ae')}
 tell([name(ally())+' takes the lead!',friend,transfer,gift?.[1],gust?'Gust turned':''].filter(Boolean).join(' · '));tone(523);
 if(!out.hp&&party().filter(u=>u.hp).length===1)lastPartner(true);
 if(gift||transfer||gust)relayLight(true,gust?'#68ffdf':accents[affinity[ally().id]])
}
async function turn(action,value,i){
 if(busy||mode!=='battle')return;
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
 const free=swapFree();B.handoff=false;
 busy=true;closeUI();updateBattle();let their=B.intent||enemyMove();
 if(extraCommand(action,value))return;
 if(action==='guard'||action==='rally')await wait(410);
 if(action==='run'){finish('run');return}
 if(action==='duet'){
  if(await resolveDuet(reply)){finish('caught');return}
 }else if(action==='catch'){
 S.items[value]--;const caught=Math.random()*100<chance(value);if(B.h>=4)B.h=0;
 tell('Your '+things[value][0].toLowerCase()+' rings out…');
 let f=$('enemy');fieldEffect(f,f,value==='chime'?9:4,false,false,true);song([440,554,659]);animate(f,[{filter:'brightness(1)'},{filter:'brightness(4)',scale:.75},{filter:'brightness(1)',scale:1}],710);
 let orb=document.createElement('div');orb.className='call';orb.innerHTML=ico('chime');$('vfx').append(orb);
 animate(orb,[{scale:.1,opacity:0},{scale:1.4,opacity:1,rotate:'180deg'},{scale:1,opacity:1,rotate:'360deg'}],750);await wait(820);orb.remove();
 if(caught){if(!motionLow){animate(f,[{opacity:1},{opacity:0,scale:.26,filter:'brightness(2)'}],265);await wait(235)}finish('caught');return}tell(name(opponent())+' resisted the call.');await wait(700)
 }else if(action==='swap'){
 const forced=free||ally().hp<=0;swapTo(value);if(forced){busy=false;save();updateBattle();return}await wait(550)
 }else if(action==='item'){B.itemsUsed=(B.itemsUsed||0)+1;applyItem(value,i);tell('Used '+things[value][0]+' on '+name(party()[i])+'.');await wait(580)}
 const switched=kitSwitch();
 if(action==='finale'){
  // Kit's announced switch resolves before a priority attack. The Finale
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
  tell('Phase II • Guard! A heavy hit '+z.threat+'.');if(!motionLow&&!quick)flash();song([294,440,587,880,1175]);await wait(1400)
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
 if(battleCue()==='chime'&&(S.items.chime||S.items.prism))B.log=duetReady()?'Tap Sing and answer its call.':'Tap Befriend. A chime will work now.';
 if(!swapFree())updateBattle();
 save();promptLead()
}
function growOne(m,rewards){
 let old=m.id,oldHP=maxhp(m);m.lv++;
 if(m.lv>=ev[old]){m.metAs??=old;m.id++;register(m.id);rewards.push({id:m.id,from:old,nick:nickText(m.nick),origin:m.origin,memory:evolutionLine(m)});offerMove(m,'s'+m.id)}
 const skill=learn(m).find(([k,l])=>m.lv===l)?.[0];if(skill)offerMove(m,skill);
 if(m.hp)m.hp+=maxhp(m)-oldHP;rewards.push({id:m.id,lv:m.lv,skill})
}
function rewardXP(e,caught){
 B.gains??=party().map(()=>0);
 for(let m of S.team){
 if(m.lv>=60)continue;
 let gain=Math.round((caught?39:wild()?51:B.kind==='deep'?110:77)*(S.charm===7?1.15:1)*(!m.hp?.59:m===ally()?1:.83)*lim(1+(e.lv-m.lv)*.18,.17,3));if(B.current&&m.lv>17&&e.lv<m.lv)gain=Math.ceil(gain*.6);if(bellCoast()&&['road','nix','spectre'].includes(B.kind)&&m.lv>10&&e.lv<m.lv)gain=Math.ceil(gain*.65);B.gains[party().indexOf(m)]+=Math.min(gain,100*(60-m.lv)-m.xp);m.xp+=gain;
 while(m.xp>=100&&m.lv<60){
 m.xp-=100;growOne(m,B.rewards)
 }
 if(m.lv===60)m.xp=0;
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
function finish(result){
 if(B.kind==='echo')return finishEcho(result);
 busy=false;let i=S.i,a=locationData(),kind=B.kind,w=wild(),m=opponent(),first=!S.flags[kind+i],reward=0,story='',title='',extra='',button=railMode()?'Back to the line':'Back to island',after=closeUI;
 const bondNotes=battleBonds(result)+settleRival(result);
 if(w&&result==='caught'&&(B.sight==null||S.flags.firstWild))S.flags.taught=1;
 if(B.landmarkVisitor&&result==='caught')flag('crownCaught');
 if(result==='loss'){
 title='Back to safety';S.x=railMode()||vaultMode?20:south()-5;S.y=railMode()?26:vaultMode?22:42;if(isPassage())resetTrailPosition();if(onSounding()){S.ride='';[S.x,S.y]=surveyStart(S.soundings.floor)}if(onVoltridgeRoute())[S.x,S.y]=[voltridgeChoice()===1?7:28,22];for(let u of S.team){u.hp=maxhp(u);u.used={}}
 story=(railMode()?'The picnic crew':vaultMode?'The spring':onVoltridgeRoute()?'The route keeper':'The rest house')+' brought your party back to full health. You kept your coins and all experience earned.';song([330,294,220]);
 if(kind==='choir'&&S.choir===3){
  if(!B.veteran)S.flags.miraRehearsals=Math.min(2,(Number(S.flags.miraRehearsals)||0)+1);
  story+='<p>Mira’s tip · “Watch my last partner. Save a move that clears boosts for it. A Harmony strike also heals you in Daybreak.”</p>';
  if(!B.veteran&&S.flags.miraRehearsals>=2)story+='<p>Someone on the pier whistles your call. Start your next attempt with full Harmony.</p>'
 }
 }else if(result==='caught'){
 if(B.cove&&m.glow)flag('gleam'+(B.dusk?1:0)+'-');
 if(legendFight()){delete m.standard;delete m.boss;delete m.veteran;delete m.ace}
 joinCrew(m,B.under?'The sunken city':B.cove?tideNames[i]:onVoltridgeRoute()||onSounding()?zoneName():isPassage()?trailModeName():railMode()?stops[i].name:vaultMode?ch().vault:a.n,false,S.team.concat(S.reserve).filter(u=>u.metAs===m.id).length);
 if(m.firstDuet)growBond(m,3);
 let fresh=!S.caught.includes(m.id);register(m.id);rewardXP(m,true);m.used={};m.hp=maxhp(m);let room=S.team.length<6;(room?S.team:S.reserve).push(m);
 title=names[m.id]+' joined!';extra=catchCard(m,room);
 story=(m.firstDuet?'You sang together. +3 bond. ':fresh?'New field guide entry! ':'')+name(m)+(room?' joined your party.':' is resting in your reserve.');song([523,659,784,1047]);
 if(fresh&&m.id===10&&i===0){
 let toRoof=false;
 button='Follow the thread';after=()=>fieldScene([[4,'Look under its wing. There’s a little loop in the thread. I know that knot.',{partner:10}],[4,'Mum called it the little rabbit. She used to tie my shoes with it.',{partner:10,mood:2}],
 ...(bellCoast()&&!S.flags.roofNest?[[4,'There it goes! The other end just slipped under Kip’s bakery door. We can follow it now or come back later.',{choices:[['Follow it to Kip’s',()=>{toRoof=true}],['Stay on the trail',()=>{}]]}]]:[])],()=>{if(toRoof)go('studio');else if(destination&&thingsMap.has(destination))go(destination)},'Stay with Mira',2,false)
 }
 if(legendFight()&&m.id===132){title='A song for the road';button='Hear Cantara';after=cantaraCoda}
 if(legendFight()&&m.id===141){title='The flowering crown';button='Hear three taps';after=stagEnd}
 if(legendFight()&&m.id>=276){title='A light restored';story+='<br>Seven Crowns • '+crownCount()+'/7';button='Listen to '+names[m.id];after=()=>crownMemory(m.id)}
 if(legendFight()&&m.id>=51&&m.id<=54){title='Legendary bond';story+=' <br>Witnesses • '+taleCount()+'/4';button='Read the memory';after=()=>memoryOf(m.id)}
 if(m.id===50){button='Hear the final verse';after=finale}
 }else if(result==='win'){
 S.won++;title='Victory!';reward=w?18+i*3:kind==='gym'?240+i*40:kind==='choir'?300:94+i*20;
 story='Your party earned experience and '+reward+' coins.';S.coins+=reward;
 if(!w&&!B.event&&kind!=='seedkeeper'&&!rivals.some(r=>r.kind===kind))S.flags[kind+i]=1;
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
 if(kind==='road'){
  const summary=trailVictory();title=summary.title;story+=' '+summary.story;after=summary.after;button=summary.button
 }
 if(kind==='rail'){
 title='Platform victory';if(S.flags.lastRun&&!has('express')){flag('express');title='Gold ticket';story+=' '+expressCount()+' of 8 platform rematches won.';if(expressCount()===8){after=expressFinal;button='One last stop'}}else if(first){S.items.seed+=2;S.items.brew+=2;story+=' '+castNames[i+40]+' gave you 2 wake seeds and 2 moon nectars.'}
 }
 if(kind==='guard'&&first){story+=' The bridge keeper will hear you now.'}
 if(kind==='trial'&&first){perm(S.charms,i);S.charm=i;title=charms[i][0];story+=' New charm equipped. '+charms[i][1]}
 if(kind==='warden'){story+=' The vault guardian is awake.'}
 if(kind==='deep'){title='Memory recovered';story=letters[i]+'<br><small>+'+reward+' coins • Keeper’s hall unlocked</small>';button='Leave the vault';after=()=>{healAll();leaveVault()}}
 if(kind==='extra'&&first){S.items.prism++;story+=' Finn gave you a prism chime.'}
 if(kind==='gym'&&S.crests>i&&!S.fleet?.[i]?.length){rememberTeam(i);story+=' New portrait saved in your victory album.'}
 if(kind==='gym'&&S.crests===i){
 rememberTeam(i);S.crests++;title=a.crest+' Crest';extra=crestMoment(i);
 story='You earned the '+a.crest+' Crest from '+a.keeper+'.'+(calledBack(i)?'<br><small>New scene in your crest case · '+reflections[i][0]+'</small>':'');S.items.seed+=2;S.items.prism+=2;story+='<br><small>+'+reward+' coins • 2 wake seeds • 2 prism chimes</small>'+newTechnique();button='Hear the keeper';
 after=()=>afterCrest(i)
 }
 if(kind==='lantern'){title='The light goes out';story='Vale’s last partner lies down between you. Nobody speaks.';button='Hear him out';after=valeHeard}
 if(kind==='choir'){
 delete S.flags.miraRehearsals;S.choir++;if(S.choir===4){rememberTeam(8);title='High Choir Champion';story='Mira hands you the lantern key. Beyond the glass, a vast golden eye opens. Somebody is standing in front of the door.'}else story+=' The next voice awaits at the lighthouse.'
 }
 if(w&&m.id===50)story+=' Orison will return. Try another chime at the lighthouse.';
 song(kind==='gym'&&first?[...sealSong[i],988,1175,1568]:[392,494,587,784])
 }
 if(rivals.some(r=>r.kind===kind)){button='Rivals';after=rivalBoard}
 if(legendFight()&&m.id===132&&result!=='caught'){story+=' Cantara will return. Play the song at the opera house to try again.'}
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
 let destination=B.resumeWalk,gained=recoverAfterWild(result)+gainBars(B.gains),rewards=B.rewards.slice(),evos=rewards.filter(r=>r.from);
 S.safe=4;S.battle=null;B=null;save();showMap();
 if(result==='run'){if(kind==='legend'&&m.id===141)return fernRoom(5);if(under)return openDive();if(after===coveIntro)return coveIntro();if(destination&&thingsMap.has(destination))go(destination);toast(kind==='legend'?'The legend will wait at the altar.':'Slipped away safely.');return}
 let levels=rewards.filter(r=>r.lv).map(r=>'<div>'+names[r.id]+' reached Lv. '+r.lv+(r.skill?' • Unlocked '+moves[r.skill].name:'')+'</div>').join('');
 function results(){
 if(destination&&thingsMap.has(destination)&&result!=='loss'&&after===closeUI){
 let place=thingsMap.get(destination).label||'treasure';
 button='Continue to '+place;after=()=>go(destination);
 gained+=btn('Stay here','closeUI()','small wide mt')
 }
 msg(title,extra+'<p class="mt">'+story+'</p>'+bondNotes+gained+(levels?'<div class="gains mt">'+levels+'</div>':''),after,button)}
 function evolve(){
 let e=evos.shift();if(!e){reviewUnlocks(results);return}
 showEvolution(e,evolve)
 }
 evolve()
}

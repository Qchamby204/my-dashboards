'use strict';
function clearToast(){clearTimeout(tipTimer);$('toast').className=''}
function offerMove(m,k){
 if(!m.skills.includes(k))perm(m.pending??=[],k)
}
let review,chosenSlot=-1;
function pendingButton(i){
 let m=S.team[i];
 return m.pending?.length?btn('Choose moves • '+m.pending.length,'reviewUnlocks(()=>detail('+i+'),'+i+')','sea'):''
}
// Pending decisions travel with the animal even if the player closes the game.
function reviewUnlocks(done,i=null){
 let list=[];
 for(let m of i===null?S.team:[typeof i==='object'?i:S.team[i]])for(let k of m.pending||[])if(!m.skills.includes(k))list.push({m,k});
 if(!list.length)return done();
 review={list,done};showOffer()
}
function showOffer(j=-1){
 chosenSlot=j;
 const {m,k}=review.list[0],a=moves[k],old=m.skills[j];
 const describe=u=>'<b>'+moves[u].name+'</b><small>'+types[moves[u].t]+' • '+(moves[u].p?moves[u].p+' power • ':'')+useLeft(m,u)+' uses</small><small>'+(fxInfo[moves[u].fx]||'Direct hit')+'</small>';
 const options=m.skills.map((v,n)=>'<button class="moveChoice '+(n===j?'selected':'')+'" aria-pressed="'+(n===j)+'" style="--t:'+cols[moves[v].t]+'" onclick="showOffer('+n+')">'+describe(v)+'</button>').join('');
 modal('New move'+(review.list.length>1?' • '+review.list.length+' left':''),'<div class="stack"><div class="newMove" style="--t:'+cols[a.t]+'">'+img(m.id)+'<div><small>'+name(m)+' • Lv. '+m.lv+'</small>'+describe(k)+'</div></div><div class="line"><b>Choose a move to replace</b></div><div class="grid">'+options+'</div><small>'+(old==='soft'?'Gentle tap helps with catching. You can restore it at any time.':'Every unlocked move stays available in Party, including earlier signatures.')+'</small>'+btn(old?'Replace '+moves[old].name:'Choose a slot','resolveOffer(true)','primary',!old)+btn('Keep current moves','resolveOffer(false)','small')+(review.list.length>1?btn('Save all for later','resolveOffer(false,true)','small'):'')+'</div>',null)
}
function resolveOffer(accept,all=false){
 if(!review)return;
 let {m,k}=review.list[0];
 if(accept){
  if(chosenSlot<0||m.skills.includes(k))return;
  m.skills[chosenSlot]=k;m.custom=true;song([494,659,988])
 }
 for(let pair of all?review.list:review.list.slice(0,1))pair.m.pending=pair.m.pending.filter(v=>v!==pair.k);
 review.list.splice(0,all?review.list.length:1);save();
 if(review.list.length)return showOffer();
 let done=review.done;review=null;closeUI();done()
}
function lastEffort(a){
 let slots=a.skills.slice(),j=slots.findIndex(k=>!useLeft(a,k));
 slots[j===-1?slots.findIndex(k=>k!=='soft'):j]='last';return slots
}
const releaseReady=()=>B.h>=4&&!S.hold;
function holdButton(){
 return btn(ico('note')+(S.hold?'Holding • Switch to release':'Release • Switch to hold'),'toggleNotes(true)','sea')
}
function harmonyAction(){
 if(busy)return;
 if(B.h<4)return tacticsMenu();
 toggleNotes(false)
}
function toggleNotes(menu){
 if(!B||busy)return;
 S.hold=!S.hold;save();tone(S.hold?330:660);updateBattle();
 if(menu)return tacticsMenu();
 tell(S.hold?'Holding four notes for later.':'Your next hit will spend four notes.')
}
function forecastSlot(k,count,eff){
 let m=moves[k];
 if(!count)return '<small>Spent</small>';
 if(!m.p)return '<small>'+fxInfo[m.fx]+'</small><small>'+turnOrder(k)+'</small>';
 if(B.switchTo!=null){
  const match=strong(m.t,affinity[B.foes[B.switchTo].id]);
  return '<small class="'+(match>1?'strongMove':match<1?'weakMove':'')+'">'+(match>1?'Strong':match<1?'Resisted':'Neutral')+'</small><small>After switch</small>'
 }
 const range=previewDamage(true,k),ko=range[0]>=opponent().hp?'KO':range[1]>=opponent().hp?'KO?':'';
 let txt=(m.fx==='mercy'?'Safe · ':'')+damageLabel(true,k);
 return '<small class="'+(eff>1?'strongMove':eff<1?'weakMove':'')+'">'+txt+'</small><small>'+(ko?ko+' · ':'')+turnOrder(k)+'</small>'
}
const hasPose=id=>Number.isInteger(id)&&id>0&&id<=108;
function spiritFigure(m,own){
 if(secretId(m.id))return crownFigure(m,own);
 if(own&&isAscended(m))return risenFigure(m);
 const n=affinity[m.id],variant=hasPose(m.id)&&(m.id<=9||!ev[m.id-1]),mirror=own?'mirror':'',aura=accents[n];
 const style=[0,4,8,9].includes(n)?'soar':n===3?'float':n===6?'solid':'lively';
 return '<div class="actor '+style+(m.starTide?' starTide':'')+(m.id<=9?' firstFighter line'+m.id:'')+(m.glow?' shiny':'')+'" style="--spark:'+aura+';--shade:'+cols[n]+';--speed:'+(1.75+m.id%7*.12)+'s"><div class="spiritFX">'+Array.from({length:7},(_,j)=>'<i style="--i:'+j+';--x:'+(8+rd(j,m.id)*82)+'%"></i>').join('')+'</div>'+(own&&starters.includes(m.id)?'<img alt="'+names[m.id]+'" class="idle overShoulder" src="first/'+m.id+'-back.webp">':img(m.id,'idle '+mirror))+(variant?'<img alt="" class="attackPose '+mirror+'" src="'+attackArt(m.id)+'">':'')+'<div class="guardShell"></div></div>'
}
function stance(own,m){
 if(motionLow)return;
 const f=$(own?'friend':'enemy'),n=own?ally().id:opponent().id;
 const actor=f.querySelector('.actor');
 if(!actor?.classList)return;
 const targetPose=actor.querySelector?.('.attackPose');if(targetPose&&!targetPose.naturalWidth)return;
 if(hasPose(n)&&!secretId(n)&&(n<=9||!ev[n-1])&&!(own&&isAscended(ally()))&&m.p){
  actor.classList.toggle('strike',true);
  setTimeout(()=>actor.classList.toggle('strike',false),quick?120:390)
 }
}
function storyPortrait(face,line,opts,bg){
 if(face===null)return '';
 let mood=opts.mood;
 if(mood===undefined&&face===4){
  mood=/another minute|one more minute|her laugh|her voice|forgot how much|little rabbit|remember her|let me stay|mother.s voice|just one minute|crying/i.test(line)?2:
    /whistle from|what if|wreck|handwriting|mum|mother|Ada|lost|squall|scared|shake|glacier|for help|strange|wrong|hide|hid |shadow|afraid/i.test(line)?1:
    /battle|challenge|winner|beat you|crest|save|take the|ready|promise/i.test(line)?3:0
 }
 if(mood===undefined&&face===5)mood=bg===1||/sorry|logbook|safe|erased|forgive/i.test(line)?1:0;
 if(mood===undefined&&face===15)mood=/miss it|whistle|wrong|lost|sorry|mistake/i.test(line)?1:0;
 return closeFace(face)?'faces/'+face+'-'+(mood||0)+'.webp':portrait(face)
}
function stageFaces(face,opts,bg,line,r){
 const frame=$('castFrame'),marker=storyPortrait(face,line,opts,bg),animal=opts.partner;
 const key=marker+' '+animal;
 if(r.face!==key){
  frame.className=marker.startsWith('faces/')?'closeup':'';
  frame.innerHTML=(marker?'<img class="speaking" src="'+marker+'" alt="">':'')+(animal?img(animal,'scenePet'):'');
  r.face=key
 }
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
  if(r!==reel)return;
  const h=$('speech').getBoundingClientRect().top;
  frame.style.bottom=Math.max(0,innerHeight-h-38)+'px';
  frame.style.maxHeight=Math.max(95,h-55)+'px'
 })
}
function keeperAdvice(i){
 return [
 'When my bird folds its wings, a gust is coming. On the next turn, switch to ride it or Guard to stagger my bird.',
 'Tide recovers on turn three. Bring Bloom for a quick finish or slow the tide with Volt.',
 'I hit harder below half health. Save Harmony to finish me or Guard the next strike.',
 'The roots learn repeats. Alternate moves or bring in a fresh partner.',
 'A heavy hit steals notes. Release early or Guard when the sky turns gold.',
 'The pack hunts slowed targets. Switch to shake it off or try the Frost glass.',
 'New arrivals take half damage. Open with a setup or a quick strike before using Harmony.',
 'Every rival starts strong. Strip boosts or use Harmony to recover health.'
 ][i]
}
function coachRivals(){
 if(!['gym','road','warden','returnHall','frontier'].includes(B.kind))return;
 const n=fieldId();
 B.foes.forEach((m,j)=>{
  let t=affinity[m.id],k='b'+t;
  if(n===0)k='tap';
  if(n===5&&j===0)k='b7';
  if(n===4&&j===0)k='b5';
  if(n===6&&j===0)k='power';
  let coverage='b'+cross(m.id);
  if(n===2)coverage='b6';
  if(n===3)coverage='b3';
  if(n===7)coverage='b8';
  if(coverage===k)coverage='a'+cross(m.id);
  const last=m.lv>=18?'c'+t:m.lv>=7?'b'+t:'tap';
  m.skills=[...new Set(['s'+m.id,k,coverage,last,'power','tap'])].slice(0,4);
  const lesson=lessonSet(ancestry(m.id)[0]).find(([v,lv])=>m.lv>=lv&&!(moves[v].fx in passNames));
  if(lesson)m.skills[3]=lesson[0]
 });
 if(B.kind==='gym'||B.kind==='returnHall'){
  B.foes.forEach((m,j)=>{m.trained=(n<2?.08:n<5?.18:.23);m.hp=maxhp(m)});
  B.log=keeperAdvice(n)
 }
}
function playbook(keys,hits){
 if(!['gym','road','warden','returnHall','frontier'].includes(B.kind))return;
 const planned=beatChoice(keys,hits);if(planned)return planned;
 const n=fieldId(),a=opponent(),b=ally();
 const score=k=>{
  let m=moves[k],s=damage(a,b,m,B.them,B.us);
  if(n===0&&m.fx==='swift')s*=1.4;
  if(m.t===areas[n].t)s*=1.25;
  if(n===3&&B.them.prior===k)s*=.5;
  if(n===2&&m.fx==='guard'&&B.them.def<1)s*=1.16;
  if(!B.us.slow&&n===5&&m.fx==='slow')s*=2;
  if(m.fx==='hex'&&B.us.def>=0)s*=1.15;
  return s
 };
 let best=hits.slice().sort((a,b)=>score(b)-score(a))[0];
 if(!heavyTurn()&&n===6&&B.us.fresh&&keys.includes('power')&&!B.them.atk)return 'power';
 return best
}
function originalMate(){return [...S.team,...S.reserve].find(m=>m.first)?.id||S.starter}
function finalCall(){
 const tune=motif();
 return tune.map((k,j)=>{
  const keys=[(k+3)%6,(k+5)%6];keys.splice((k+j)%3,0,k);
  return [4,()=>{whistle([k]);return (j?'Once more. ':'I’ll sing the note. You answer with your whistle. ')+tune.map((v,n)=>n<j?'✓ '+pipeNames[v]:n===j?'[ '+pipeNames[v]+' ]':'·').join('   ')},{partner:originalMate(),mood:j===2?0:3,answer:keys.indexOf(k),choices:keys.map(n=>[pipeNames[n],()=>{
    whistle([n]);
    if(n===k)return;
    const body=$('speech').querySelector('p');body.textContent='Listen for '+pipeNames[k]+'. Your partner is holding the note for you.';whistle([k],false,.42);return false
  }])}]
 })
}
function rideLesson(i){
 if(i===0)return [[7,'The rescue crew has a new rider! Tap Ride and choose Tidalis to swim. There’s a tide pool south of the Windways tower. The current kept you out until now.']];
 if(i===2)return [[19,'Redgale has followed the smoke all the way here. Choose Fly in Ride. Look for nests on the high rocks above every Windway.']];
 return []
}

// A protected copy of each older slot is written before migration. The active
// save keeps its old key, so the player can continue in the same browser.
function retainSlot(d){
 if(!d.windways||!d.voltRevision)try{
  const backupKey=key+'.previous';if(!localStorage.getItem(backupKey))localStorage.setItem(backupKey,JSON.stringify(d))
 }catch{}
 return upgrade(d)
}
function previousAdventure(){
 try{return JSON.parse(localStorage.getItem(key+'.previous'))}catch{return null}
}
function priorButton(){
 return previousAdventure()?btn('Export pre-update backup','backup(previousAdventure())','small'):''
}
function playFirstSong(){
 if(mode!=='choose')return;
 const tune=tunes[starters.indexOf(choice)],original=choice;
 whistle(tune,true);const current=screenEl.querySelector('.firstArt');
 if(!motionLow)current.animate([{translate:'0 0'},{translate:'0 -13%'},{translate:'0 0'}],{duration:480,delay:540});
 setTimeout(()=>{if(mode==='choose'&&original===choice)cry(choice,true)},700)
}
function stormLights(){
 return '<div class="stormLights" aria-label="Eight bells and a ninth reply from below">'+Array.from({length:8},(_,i)=>'<i style="--n:'+i+';--y:'+(12+Math.sin(i*.95)*5)+'%"></i>').join('')+'<b></b></div>'
}
function festivalScene(){
 return '<button class="ringBell" aria-label="Ring the festival bell" onclick="nextLine()">'+ico('bell')+'</button>'
}
function stageCues(r,bg,opts){
 let layer=$('filmCue');
 if(!layer){layer=document.createElement('div');layer.id='filmCue';over.querySelector('.cinema').append(layer)}
 layer.innerHTML=opts.pull?festivalScene():opts.chimes?stormLights():opts.hush?'<div class="hushBirds">'+[10,11,10].map(n=>img(n)).join('')+'</div>':'';
 if(opts.chimes){
  const cue=r.n;
  for(let j=0;j<9;j++)setTimeout(()=>{if(reel===r&&r.n===cue)tone(j<8?392:196,.58,.045,'sine')},280*j)
 }
}
function closeFace(id){
 return id===0||id>=4&&id<=47
}
function versusArt(id){
 return closeFace(id)?'<img class="portraitHit" src="faces/'+id+'-'+(id===4?3:0)+'.webp" alt="">':person(id)
}
const ribbonDyes=[
 ['Sea glass','#75efe2','#3cbab0'],['Tangerine','#ffad52','#f75630'],['Iris','#e5c0fd','#9662dc'],['Starlight','#ffefac','#f7b332']
];
function tailors(){
 const kit=S.ribbons||[];
 modal('Ribbon maker','<div class="stack">'+money()+'<p>The crew will stitch a matching ribbon for you and your lead. Both leave a trail of lights when you move.</p>'+ribbonDyes.map(([label,light,dark],i)=>'<button class="row line" onclick="ribbon('+i+')" '+(!kit.includes(i)&&S.coins<420?'disabled':'')+'><span class="flex"><i class="silk" style="--f:'+light+';--b:'+dark+'"></i>'+label+'</span><b>'+(S.dye===i?'Wearing':kit.includes(i)?'Wear':'420 coins')+'</b></button>').join('')+btn('Remove ribbon','ribbon(-1)','small')+btn('Back to shop','shopUI()','small sea')+'</div>',shopUI)
}
function ribbon(i){
 if(i<0){delete S.dye;save();return tailors()}
 if(!ribbonDyes[i])return;
 if(!S.ribbons?.includes(i)){
  if(S.coins<420)return;
  return modal('Stitch a ribbon?','<div class="stack"><p>'+ribbonDyes[i][0]+' • 420 coins. You can switch colours at any shop.</p>'+btn('Buy and wear','stitchRibbon('+i+')','primary')+btn('Cancel','tailors()','small')+'</div>',tailors)
 }
 S.dye=i;save();tailors()
}
function stitchRibbon(i){
 if(S.coins<420||S.ribbons?.includes(i))return;
 S.coins-=420;perm(S.ribbons??=[],i);song([523,659,880]);ribbon(i)
}
function silkTrail(t,x,y,u){
 if(!Number.isInteger(S.dye)||!ribbonDyes[S.dye])return;
 const [,f,b]=ribbonDyes[S.dye];
 c.save();
 for(let j=0;j<8;j++){
  let q=(j/8+t*.0015)%1,a=2*Math.PI*q;
  let dx=x+Math.sin(a)*u*.57,dy=y-u*(.62+.16*Math.cos(a));
  if(clock){dx-=dirs[dir][0]*u*q;dy-=dirs[dir][1]*u*q}
  let v=u*(.07+.022*Math.sin(a*3));c.globalAlpha=.87;
  c.fillStyle=j%2?b:f;c.fillRect(dx-v,dy-v*.32,v*2,v*.64);c.fillRect(dx-.32*v,dy-v,v*.64,2*v)
 }
 c.restore()
}
function storyReturn(){
 const sec=+S.timePlayed||0;
 if(sec<60)return '';
 return '<small>Play time • '+Math.floor(sec/3600)+' h '+Math.floor(sec/60%60)+' min</small>'
}
// Count only active foreground time and ignore long breaks between inputs.
let lastActive=0;
function playClock(){
 const now=Date.now();
 function activeNow(){lastActive=Date.now()}
 for(let k of ['pointerdown','keydown','pointermove'])document.addEventListener(k,activeNow,{passive:true});
 let last=now;
 setInterval(()=>{
  const n=Date.now(),delta=(n-last)/1000;last=n;
  if(S&&mode!=='title'&&mode!=='choose'&&!document.hidden&&n-lastActive<75000&&delta>0&&delta<4)S.timePlayed=(Number(S.timePlayed)||0)+delta
 },1000)
}

// The field guide lets players compare each wildling's two illustrations.
function showPose(button,id){
 const frame=button.closest('.entryScene'),picture=frame.querySelector('.displayPose');
 if(!picture.naturalWidth){
  picture.onload=()=>{if(frame.isConnected)showPose(button,id)};
  return
 }
 const active=frame.classList.toggle('showPose');
 button.setAttribute('aria-pressed',String(active));
 button.innerHTML=active?ico('heart')+' At rest':ico('volt')+(ev[id-1]&&id>9?' Early sketch':' Attack pose');
 if(active){
  cry(id);
  if(!motionLow)picture.animate?.([{translate:'13% 0',scale:'.93'},{translate:'-6% 0',scale:'1.04',offset:.58},{translate:'0 0',scale:'1'}],{duration:390,easing:'ease-out'})
 }
}

// Crew training and the keepsake reel share the usual level / move routines.
const canPractise=()=>!B&&S.crests>=5&&S.i<S.crests&&!vaultMode&&!railMode()&&!isPassage();
const practiceLevel=()=>areas[Math.min(7,S.crests)].l-1;
function campRoster(){
 if(!canPractise())return;
 const cap=practiceLevel();
 const list=S.reserve.map((m,i)=>[m,i]).filter(([m])=>m.lv<cap||m.pending?.length)
  .map(([m,i])=>'<button class="row flex" onclick="trainingOffer('+i+')">'+img(m.id,'matchIcon')+'<div class="grow"><b>'+name(m)+'</b><small>'+(m.nick?names[m.id]:types[affinity[m.id]])+' • Lv. '+m.lv+'</small></div><b>'+(m.lv<cap?'Train':'Moves')+'</b></button>');
 modal('Camp lessons','<div class="stack"><p>At a cleared camp, a reserve partner can train to level '+cap+'. Their moves stay yours to choose.</p>'+(list.join('')||'<p>No reserve partners need training here.</p>')+btn('Back to camp','campRest()','small')+'</div>',campRest)
}
function trainingOffer(i){
 if(!canPractise())return;
 const m=S.reserve[i];if(!m)return;
 if(m.lv>=practiceLevel())return reviewUnlocks(campRoster,m);
 const forms=[];
 for(let id=m.id,lv=m.lv+1;lv<=practiceLevel();lv++){
  if(ev[id]&&lv>=ev[id])forms.push('Lv. '+lv+' · '+names[++id])
 }
 modal(name(m),'<div class="stack center"><div class="lessonArt" style="background-image:linear-gradient(#1328440d,#13284466),url('+routeArt(S.i)+')">'+img(m.id)+'</div><h3>Lv. '+m.lv+' to '+practiceLevel()+'</h3><p>'+(forms.length?'<b>'+forms.length+' evolution'+(forms.length===1?'':'s')+'</b><br>'+forms.join('<br>')+'<br>':'')+'Your partner will stay in reserve. You can decide on new moves after the lesson.</p>'+btn('Train together','practise('+i+')','primary')+btn('Back','campRoster()','small')+'</div>',campRoster)
}
function practise(i){
 if(!canPractise())return;
 const m=S.reserve[i];if(!m||m.lv>=practiceLevel())return;
 const report=[];
 while(m.lv<practiceLevel())growOne(m,report);
 save();const changes=report.filter(r=>r.from);
 function next(){
  if(changes.length)return showEvolution(changes.shift(),next);
  reviewUnlocks(()=>msg('Camp complete','<p>'+name(m)+' reached Lv. '+m.lv+'. Your partner is ready in the reserve.</p>'+btn('Train another','campRoster()','small wide mt'),()=>reserveUI(),'Open reserve'),m)
 }
 next()
}
function memoryLane(m,i){
 const a=ancestry(m.id);
 const forms=a.filter(id=>a.includes(m.metAs)&&id>m.metAs&&id<=m.id);
 return (m.firstWin?'<small>First victory • '+safeText(String(m.firstWin).slice(0,44))+'</small>':'')+
 (m.first?btn(ico('note')+' Our call • '+motif().map(n=>pipeNames[n]).join(' '),'whistle(motif(),true)','small sea'):'')+
 forms.map(id=>btn(ico('arrow')+' Replay • '+names[id],'rememberChange('+i+','+id+')','small')).join('')
}
function rememberChange(i,id){
 const m=S.team[i];if(!m||B||m.metAs>=id||id>m.id||!ancestry(m.id).includes(id))return;
 showEvolution({id,from:id-1,origin:m.origin,nick:m.nick,replay:true,memory:evolutionLine(m)},()=>logbook(i))
}
function encoreChoices(){
 return '<div class="stack mt">'+surveyLink(3)+btn('Four witnesses • '+taleCount()+'/4','tales()','small sea')+btn('Starline letters • '+stamps()+'/8','starMap()','small')+btn('Echo Cup • '+echoCount()+'/9','album()','small')+'</div>'
}
function albumChange(past){
 const crew=S.team.slice();let same=0,grew=0;
 for(let m of past){
  let k=crew.findIndex(c=>c.id===m.id);
  if(k>=0)same++;
  else{k=crew.findIndex(c=>c.id>m.id&&ancestry(c.id).includes(m.id));if(k>=0)grew++}
  if(k>=0)crew.splice(k,1)
 }
 return same+' matching forms • '+grew+' evolved forms • '+crew.length+' new to the lineup.'
}

// The first switch from a healthy member of these families helps the next lead.
const lineGifts={
 10:['echoes the last note of your call from the nearest roof.','Echo feather','Adds a Harmony note on its first switch out. Redgale also passes 20% speed.',m=>{B.h=Math.min(4,B.h+1);if(m.id===11)B.us.tailwind=true}],
 12:['races ahead, leaving a line of glassy footprints.','Slipstream','Passes 20% speed on its first switch out.',()=>B.us.tailwind=true],
 14:['grows a little mushroom in the shadow of your pack.','Spore tea','Restores 12% HP to the next lead on its first switch out.',()=>perkHeal(ally(),maxhp(ally())*.12,'Tea')],
 16:['slips into your shadow and peers up at you.','Long shadow','Lowers enemy defence on its first switch out.',()=>B.them.def=Math.max(-2,B.them.def-1)],
 18:['sorts the pebbles at your feet by colour.','Crystal wall','Passes one defence stage on its first switch out.',()=>B.us.def=1],
 20:['makes a tiny bubble for each of your three notes.','Sea mist','Slows the opponent on its first switch out.',()=>B.them.slow=true]
};
function lineGift(m){return lineGifts[ancestry(m.id)[0]]}


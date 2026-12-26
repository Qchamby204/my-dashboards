'use strict';
const accents=['#ffe390','#c6ff62','#ff8726','#45efff','#b4fff8','#ffeb1f','#ffb95b','#b9faff','#bd82ff','#ffd085'];
// Predict borderline KOs with exactly the same field and shield rules as a real hit.
// What a rival threatens is shown in full, even when it exceeds your HP.
let forecastOpen=false;
function previewDamage(own,k){
 const m=moves[k],a=own?ally():opponent(),b=own?opponent():ally(),s=own?B.us:B.them,t=own?B.them:B.us;
 if(!m.p||s.stun)return [0,0];
 const powered=own&&releaseReady();
 forecastOpen=!own;
 try{return [.9,1.06].map(roll=>tacticalDamage(own,damage(a,b,m,s,t, powered,false,roll),powered,m,true))}
 finally{forecastOpen=false}
}
function knockoutRisk(k){
 const [lo,hi]=previewDamage(false,k),hp=ally().hp;
 return !hi?'':lo>=hp?' · KO':hi>=hp?' · KO?':''
}
function damageLabel(own,k,range=previewDamage(own,k)){
 let [lo,hi]=range;
 return lo===hi?lo+' HP':lo+'–'+hi+' HP'
}
function previewMoves(){
 return ally().skills.map(k=>{
 const m=moves[k],pp=useLeft(ally(),k),[lo,hi]=previewDamage(true,k);
 const text=!pp?'Spent':B.us.stun?'Dazed':!m.p?fxInfo[m.fx]:m.fx==='mercy'?fxInfo.mercy:lo>=opponent().hp?'Likely KO':hi>=opponent().hp?'Possible KO':'';
 return '<div class="previewMove" style="--colour:'+cols[m.t]+'"><b>'+m.name+'</b><small>'+(m.p&&pp?damageLabel(true,k,[lo,hi]):'')+(m.p&&pp&&text?' • ':'')+text+'</small>'+(pp?'<small class="moveOrder">'+turnOrder(k)+(m.p?' • '+m.p+' power'+(m.fx?' • '+fxInfo[m.fx]:''):'')+'</small>':'')+'</div>'
 }).join('')
}
function scout(){
 if(B.switchTo!=null)return '<div class="readout">Kit will switch to '+name(B.foes[B.switchTo])+'. Choose a move against '+types[affinity[B.foes[B.switchTo].id]]+'.</div>';
 const incoming=moves[B.intent],forecast=B.them.reversed===B.turn?'Gust turned • Safe':B.them.stun?'Dazed • misses this turn':incoming.p?(heavyTurn()?'Heavy hit • ':'')+damageLabel(false,incoming.key):fxInfo[incoming.fx];
 return '<div class="readout"><div class="flex">'+img(opponent().id)+'<div><b>'+name(opponent())+' • '+incoming.name+'</b><small>'+forecast+'</small></div></div><div class="previewMoves">'+previewMoves()+'</div><small>Estimated HP loss before critical hits, based on current stats. Gain 1 charge per move or 2 if you change moves.</small></div>'
}
function showRival(kind){
 if(motionLow||quick||['wild','legend'].includes(kind)||!B)return;
 const i=B.event?B.field:S.i,face=B.face??({seedkeeper:26,linn:75,penn:80,jun:66,silas:71,tavi:64,undertow:62,nix:48,watch:watchFaces[i],road:B.coach,echo:S.fleet?.[B.page]?.length?0:8+B.field,guard:locationData().person===4?4:i===7?26:18,trial:thingsMap?.get('trial')?.obj??7,warden:ch().warden,rail:40+i,gym:i+8,extra:7,choir:league[S.choir]?.[1]})[kind];
 const badge=(kind==='gym'||kind==='returnHall')?'<img class="challengerBadge" src="'+crestArt(i)+'" alt="">':'';
 const captain=kind==='trailCaptain';
 const portraitArt=captain?'<img class="tcVersus" src="'+trailCircuit.portrait(i)+'" alt="">':B.rival!=null?rivalImage(B.rival):kind==='deep'||kind==='spectre'?img(opponent().id):Number.isInteger(face)?versusArt(face):'';
 const trail=kind==='road'&&B.routeId>=20;
 const el=document.createElement('div');el.className='versus'+(trail?' trailVersus':'');el.style.setProperty('--tint',cols[affinity[opponent().id]]);
 if((kind==='gym'||kind==='returnHall')){
  const [x,y,s]=[[75,-40,.75],[80,28,.96],[0,50,1.4],[12,60,.62],[-50,0,1.18],[0,-52,.78],[28,0,1.62],[0,0,.28]][i];
  el.className+=' keeper';el.style.setProperty('--inX',x+'%');el.style.setProperty('--inY',y+'%');el.style.setProperty('--inSize',s);el.style.setProperty('--tint',accents[areas[i].t])
 }
 const event=captain?'Trail captain · '+areas[i].n:trail?(B.advanced?'Advanced rematch · ':'Route challenge · ')+areas[i].n:(kind==='gym'||kind==='returnHall')?keeperParts[i][0]:B.rival!=null?rivals[B.rival].style:({linn:'Forest ranger',penn:'The mapmaker',jun:'Driver’s test',silas:'The last conductor',tavi:'Glassfin drill',undertow:'The last bottle',nix:'Lantern rival',spectre:'Spirit of the Lark',watch:'The Twelfth Seat',echo:'Echo Cup',gym:'Keeper match',deep:'Vault guardian',rail:'Platform match',choir:'Crest League'})[kind]||'Trainer match';
 el.innerHTML='<div class="duelStrip"><div class="duelFaces">'+versusArt(0)+img(ally().id)+'</div><div class="challengeTitle">'+badge+'<small>'+event+'</small><h2>'+B.title+'</h2><span>Lv. '+opponent().lv+' • '+(kind==='spectre'?'Two phases':B.foes.length+' wildling'+(B.foes.length===1?'':'s'))+'</span></div><div class="duelFaces other">'+portraitArt+(trail?img(opponent().id):'')+'</div></div>';
 $('field').append(el);setTimeout(()=>el.remove(),1410)
}
// Paint projectiles in field coordinates so their impact point stays on the opponent in both orientations.
function fieldEffect(src,dst,t,superHit,support=false,catching=false,signature=0,plan=null,caught=false){
 if(motionLow||typeof requestAnimationFrame!=='function')return;
 const field=plan?null:$('field').getBoundingClientRect();
 const a=plan?.a||battleMotion.anchor(src.getBoundingClientRect(),field);
 const b=plan?.b||battleMotion.anchor(dst.getBoundingClientRect(),field);
 const w=plan?.w||field.width,h=plan?.h||field.height;
 if(!w||!h)return;
 const surface=document.createElement('canvas'),res=Math.min(1.5,devicePixelRatio,Math.sqrt(1350000/(w*h)));
 surface.className='castEffect';surface.width=w*res;surface.height=h*res;
 const z=surface.getContext('2d');if(!z)return;
 z.scale(res,res);$('vfx').append(surface);
 const x0=plan?.x0??a.x,y0=plan?.y0??a.y,x1=plan?.x1??b.x,y1=plan?.y1??b.y;
 const caster=plan?.id??(!support&&!catching&&B?(src.id==='friend'?ally():opponent()).id:0);
 const started=performance.now(),length=(catching?1060:support?490:battleMotion.duration)*(quick?.31:1);
 const radius=Math.max(1,Math.min(118,b.size*.42))*(superHit?1.17:plan?.gentle ? .6 : 1);
 const contact=battleMotion.hit/battleMotion.duration,release=plan?plan.charge/battleMotion.duration:.125;
 const tone=accents[t],dark=cols[t],tau=Math.PI*2,token=seq;
 const shot=plan||{a,b,x0,y0,x1,y1,w,h,id:caster,d:x1>=x0?1:-1,m:{t},kind:'cast',heavy:superHit};
 function stroke(pts,colour,width){
 z.lineCap='round';z.lineJoin='round';z.lineWidth=width;z.strokeStyle=colour;z.beginPath();pts.forEach(([x,y],j)=>j?z.lineTo(x,y):z.moveTo(x,y));z.stroke()
 }
 function ring(x,y,r,colour,line,ratio=1,angle=0){
 z.strokeStyle=colour;z.lineWidth=line;z.beginPath();z.ellipse(x,y,Math.max(.2,r),Math.max(.2,r*ratio),angle,0,tau);z.stroke()
 }
 function drawEffect(now){
 let v=Math.max(0,(now-started)/length);
 if(v>=1||seq!==token||!surface.isConnected||motionLow){surface.remove();return}
 z.clearRect(0,0,w,h);z.save();
 const r=radius;
 if(support||catching){
  battleCoda.bond(z,b,t,v,r,catching,caught)
 }else{
  const prog=phrase((v-release)/(contact-release)),impact=phrase((v-contact)/(1-contact));
  battleCoda.focus(z,shot,phrase((v-.04)/.82));
  if(caster)launchTrace(z,caster,a.x,a.floor,a.size*.49,src.id==='friend'?1:-1,v/.72);
  if(plan)battleMotion.paintLaunch(z,plan,v,r,tone,dark,stroke,ring);
  if(!plan?.melee&&v>release&&v<.69&&(!plan||!battleMotion.terra(z,plan,prog,impact,r,stroke))){
   battleCoda.flight(z,shot,prog,impact,r)
  }
  if(shot.blocked)battleCoda.barrier(z,shot,(v-contact)/(1-contact),r);
  if(impact>0){
   battleCoda.impact(z,shot,impact,r);
   if(plan)battleMotion.paintHit(z,plan,impact,r,tone,dark,stroke,ring);
   if(signature&&!shot.blocked)signatureStrike(z,signature,b.x,b.y,r,impact)
  }
 }
 z.restore();requestAnimationFrame(drawEffect)
 }
 requestAnimationFrame(drawEffect)
}
async function fx(own,m){
 mythicAwaken(own,m);
 const src=$(own?'friend':'enemy'),dst=$(own?'enemy':'friend'),d=own?1:-1;
 const actor=own?ally():opponent(),other=own?opponent():ally();
 if(!m.p){
  battleMotion.assist(src,actor.id,d,m.fx);battleSfx.launch(m.t,false);
  fieldEffect(src,src,({heal:1,clean:4,focus:2,ward:7})[m.fx]||9,false,true);
  await wait(250);return
 }
 const heavy=own?B.powered:heavyTurn();
 const blocked=!own&&B.guarding;
 if(m.key==='s'+actor.id||!own&&legendFight()&&heavy&&hasCoilPose(actor.id)){
  const special=wildRush.play(own,actor.id,other.id,blocked,heavy,!!m.finale);
  if(special)return special
 }
 const cinematic=!!m.finale||(!own&&legendFight()&&heavy)||
  (hasCoilPose(actor.id)&&m.key==='s'+actor.id);
 if(cinematic&&!motionLow&&!quick&&typeof requestAnimationFrame==='function'){
  battleMotion.pose(src,305,844,actor.id);
  await playFinale(own,m,blocked);
  return
 }
 const plan=battleMotion.windup(src,dst,actor.id,m,own,heavy,blocked);
 if(!plan){
  stance(own,m);
  playStride(src,actor.id,d,strideFor(actor.id),540,heavy?1.12:m.fx==='mercy'?.6:1)
 }
 battleSfx.launch(m.t,heavy,plan?.melee);
 const signature=/^s[0-9]+$/.test(m.key)?Number(m.key.slice(1)):0;
 fieldEffect(src,dst,m.t,heavy,false,false,signature,plan);
 if(!plan)followMove(own,!blocked&&(heavy||signature>0));
 await wait(battleMotion.hit);
 battleSfx.impact(m.t,heavy,blocked);
 if(motionLow){animate(dst,[{outline:'2px solid #fff'},{outline:'2px solid transparent'}],145)}else{
 if(plan)battleMotion.respond(dst,other.id,plan);
 else{
  if(!blocked)voiceMotion(dst,'hit',heavy?358:285);
  animate(dst,recoilFrames(other.id,d,heavy,blocked),blocked?265:heavy?358:285)
 }
 if(!plan&&heavy&&!blocked)animate($('duelPlane'),[{translate:'0 0'},{translate:'4px -3px'},{translate:'-4px 2px'},{translate:'0 0'}],185)
 }
}


// Planning is a presentation state only. Never store a selection on either
// combatant. Every redraw invalidates it, including free swaps and Burst.
let planning=false,plannedMove='';
function moveChoices(){
 const a=ally();
 return a.skills.some(k=>useLeft(a,k)>0&&moves[k].p&&k!=='soft')?a.skills:lastEffort(a)
}
function actionReadout(){
 const k=plannedMove;
 // The very first meeting asks for one thing: Befriend.
 if(wild()&&!S.i&&!S.crests&&!S.flags.taught&&S.team.length<2)return '<div role="status" id="log">'+B.log+'</div>';
 const toggle='<button class="planToggle" aria-pressed="'+planning+'" onclick="togglePlan()" '+(busy?'disabled':'')+'>'+(planning?'Cancel':'Preview')+'</button>';
 const special=B.h>=4&&!B.finaleId;
 const label=special?'Surge':B.h<4?'Charge':S.hold?'Holding':'Charged';
 const hint=special?'Preview Surge':B.h<4?'Charge options':S.hold?'Holding charge':'Next hit +65%';
 const meter='<button aria-label="'+hint+', '+B.h+' of 4 charge" aria-keyshortcuts="c" class="harmony'+(special?' fullChord':'')+'" onclick="harmonyAction()">'+ico('volt')+'<span>'+label+'</span>'+[1,2,3,4].map(j=>'<i class="'+(B.h>=j?'on':'')+'"></i>').join('')+'</button>';
 const plan=k?moveExplanation(k):'Pick a move to see its effect. Your turn waits.';
 const apply=k?'<button class="commitMove" aria-label="Use '+moves[k].name+'" onclick="commitMove()">Use '+ico('arrow')+'</button>':meter;
 return '<div role="status" id="log">'+(planning?plan:B.log)+'</div>'+toggle+apply
}
function moveExplanation(k,range){
 const m=moves[k],effect=fxInfo[m.fx]||'';
 if(B.us.stun)return 'Dazed · Your partner will miss this move.';
 if(!m.p)return m.name+' · '+effect;
 const target=B.foes[B.switchTo??B.index],match=strong(m.t,affinity[target.id]);
 const label=match>1?'Strong':match<1?'Resisted':types[m.t];
 if(B.switchTo!=null)return 'After switch · '+label+' against '+name(target)+(effect?' · '+effect:'');
 const [lo,hi]=range??previewDamage(true,k);
 let hp=lo===target.hp?'Likely KO':hi===target.hp?'Possible KO':(target.hp-hi)+(lo===hi?'':'–'+(target.hp-lo))+' HP left';
 if(m.fx==='mercy'&&target.hp<=1)hp='Already at 1 HP';
 return [label,hp,effect,releaseReady()?'Spends 4 charge':''].filter(Boolean).join(' · ')
}
function readMoveBar(k){
 const gauge=$('foeBox')?.querySelector('.life .hp');
 if(!gauge)return;
 gauge.classList.toggle('project',false);
 if(!k||busy||!B||B.switchTo!=null||!moves[k]?.p||B.us.stun)return;
 const [lo,hi]=previewDamage(true,k),m=opponent(),max=maxhp(m);
 if(!hi)return;
 gauge.style.setProperty('--minHP',100*(m.hp-hi)/max+'%');
 gauge.style.setProperty('--maxHP',100*(m.hp-lo)/max+'%');
 gauge.style.setProperty('--nowHP',100*m.hp/max+'%');
 gauge.classList.toggle('project',true)
}
function togglePlan(){
 if(!B||busy||!ally().hp)return;
 planning=!planning;plannedMove='';
 refreshPlan()
}
function refreshPlan(){
 $('statusline').innerHTML=actionReadout();
 $('commands').querySelectorAll?.('.moveBtn').forEach(el=>el.classList.toggle('picked',el.dataset.move===plannedMove));
 readMoveBar(plannedMove)
}
function pickMove(k){
 if(!B||busy||!ally().hp||!moveChoices().includes(k)||useLeft(ally(),k)<1)return;
 if(!planning)return turn('move',k);
 plannedMove=k;refreshPlan()
}
function commitMove(){
 if(!planning||!plannedMove||busy||!B||!moveChoices().includes(plannedMove))return;
 return turn('move',plannedMove)
}
function hintMove(k){if(!planning&&!busy&&B)readMoveBar(k)}
function catchLabel(){
 return 'Befriend'
}
function battleCue(){
 if(busy||!ally().hp||B.switchTo!=null||B.them.stun||B.them.reversed===B.turn)return '';
 if(duetReady()&&(!legendFight()||!heavyTurn()))return 'duet';
 if(wild()&&!legendFight()||!moves[B.intent]?.p||B.turn<B.restUntil)return '';
 return heavyTurn()?'crest':''
}

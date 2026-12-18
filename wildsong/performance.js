'use strict';
const accents=['#ffe390','#c6ff62','#ff8726','#45efff','#b4fff8','#ffeb1f','#ffb95b','#b9faff','#bd82ff','#ffd085'];
// Predict borderline KOs with exactly the same field and shield rules as a real hit.
function previewDamage(own,k){
 const m=moves[k],a=own?ally():opponent(),b=own?opponent():ally(),s=own?B.us:B.them,t=own?B.them:B.us;
 if(!m.p||s.stun)return [0,0];
 const powered=own&&releaseReady();
 return [.9,1.06].map(roll=>tacticalDamage(own,damage(a,b,m,s,t, powered,false,roll),powered,m,true))
}
function damageLabel(own,k){
 let [lo,hi]=previewDamage(own,k);
 return lo===hi?lo+' HP':lo+'–'+hi+' HP'
}
function previewMoves(){
 return ally().skills.map(k=>{
 const m=moves[k],pp=useLeft(ally(),k),[lo,hi]=previewDamage(true,k);
 const text=!pp?'Spent':B.us.stun?'Dazed':!m.p?fxInfo[m.fx]:m.fx==='mercy'?fxInfo.mercy:lo>=opponent().hp?'Likely KO':hi>=opponent().hp?'Possible KO':'';
 return '<div class="previewMove" style="--colour:'+cols[m.t]+'"><b>'+m.name+'</b><small>'+(m.p&&pp?damageLabel(true,k):'')+(m.p&&pp&&text?' • ':'')+text+'</small>'+(pp?'<small class="moveOrder">'+turnOrder(k)+(m.p?' • '+m.p+' power'+(m.fx?' • '+fxInfo[m.fx]:''):'')+'</small>':'')+'</div>'
 }).join('')
}
function scout(){
 if(B.switchTo!=null)return '<div class="readout">Kit will switch to '+name(B.foes[B.switchTo])+'. Choose a move against '+types[affinity[B.foes[B.switchTo].id]]+'.</div>';
 const incoming=moves[B.intent],forecast=B.them.reversed===B.turn?'Gust turned • Safe':B.them.stun?'Dazed • misses this turn':incoming.p?(heavyTurn()?'Heavy hit • ':'')+damageLabel(false,incoming.key):fxInfo[incoming.fx];
 return '<div class="readout"><div class="flex">'+img(opponent().id)+'<div><b>'+name(opponent())+' • '+incoming.name+'</b><small>'+forecast+'</small></div></div><div class="previewMoves">'+previewMoves()+'</div><small>Estimated HP loss before critical hits, based on current stats. Changing moves builds Harmony faster.</small></div>'
}
function showRival(kind){
 if(motionLow||quick||['wild','legend'].includes(kind)||!B)return;
 const i=B.event?B.field:S.i,face=B.face??({seedkeeper:26,linn:75,penn:80,jun:66,silas:71,tavi:64,undertow:62,nix:48,watch:watchFaces[i],road:B.coach,echo:S.fleet?.[B.page]?.length?0:8+B.field,guard:locationData().person===4?4:i===7?26:18,trial:thingsMap?.get('trial')?.obj??7,warden:ch().warden,rail:40+i,gym:i+8,extra:7,choir:league[S.choir]?.[1]})[kind];
 const badge=(kind==='gym'||kind==='returnHall')?'<img class="challengerBadge" src="'+crestArt(i)+'" alt="">':'';
 const portraitArt=B.rival!=null?rivalImage(B.rival):kind==='deep'||kind==='spectre'?img(opponent().id):Number.isInteger(face)?versusArt(face):'';
 const el=document.createElement('div');el.className='versus';el.style.setProperty('--tint',cols[affinity[opponent().id]]);
 if((kind==='gym'||kind==='returnHall')){
  const [x,y,s]=[[75,-40,.75],[80,28,.96],[0,50,1.4],[12,60,.62],[-50,0,1.18],[0,-52,.78],[28,0,1.62],[0,0,.28]][i];
  el.className+=' keeper';el.style.setProperty('--inX',x+'%');el.style.setProperty('--inY',y+'%');el.style.setProperty('--inSize',s);el.style.setProperty('--tint',accents[areas[i].t])
 }
 const event=(kind==='gym'||kind==='returnHall')?keeperParts[i][0]:B.rival!=null?rivals[B.rival].style:({linn:'Forest ranger',penn:'The mapmaker',jun:'Driver’s test',silas:'The last conductor',tavi:'Glassfin drill',undertow:'The last bottle',nix:'Lantern rival',spectre:'Spirit of the Lark',watch:'The Twelfth Seat',echo:'Echo Cup',gym:'Keeper match',deep:'Vault guardian',rail:'Platform match',choir:'Crest League'})[kind]||'Trainer match';
 el.innerHTML='<div class="duelStrip"><div class="duelFaces">'+versusArt(0)+img(ally().id)+'</div><div class="challengeTitle">'+badge+'<small>'+event+'</small><h2>'+B.title+'</h2><span>Lv. '+opponent().lv+' • '+(kind==='spectre'?'Two phases':B.foes.length+' wildling'+(B.foes.length===1?'':'s'))+'</span></div><div class="duelFaces other">'+portraitArt+'</div></div>';
 $('field').append(el);setTimeout(()=>el.remove(),1410)
}
// Paint projectiles in field coordinates so their impact point stays on the opponent in both orientations.
function fieldEffect(src,dst,t,superHit,support=false,catching=false,signature=0,plan=null){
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
 const caster=!support&&!catching&&B?(src.id==='friend'?ally():opponent()).id:0;
 const started=performance.now(),length=(catching?1060:support?490:battleMotion.duration)*(quick?.31:1);
 const radius=Math.max(1,Math.min(118,b.size*.42))*(superHit?1.17:plan?.gentle ? .6 : 1);
 const contact=battleMotion.hit/battleMotion.duration,release=plan?plan.charge/battleMotion.duration:.125;
 const tone=accents[t],dark=cols[t],tau=Math.PI*2,token=seq;
 function round(x,y,r,colour){z.fillStyle=colour;z.beginPath();z.arc(x,y,Math.max(.1,r),0,tau);z.fill()}
 function stroke(pts,colour,width){
 z.lineCap='round';z.lineJoin='round';z.lineWidth=width;z.strokeStyle=colour;z.beginPath();pts.forEach(([x,y],j)=>j?z.lineTo(x,y):z.moveTo(x,y));z.stroke()
 }
 function ring(x,y,r,colour,line,ratio=1,angle=0){
 z.strokeStyle=colour;z.lineWidth=line;z.beginPath();z.ellipse(x,y,Math.max(.2,r),Math.max(.2,r*ratio),angle,0,tau);z.stroke()
 }
 function crystal(x,y,r,angle,colour){
 z.save();z.translate(x,y);z.rotate(angle);z.beginPath();z.moveTo(0,-r);z.lineTo(r*.45,0);z.lineTo(0,r);z.lineTo(-r*.45,0);z.closePath();z.fillStyle=colour;z.fill();
 stroke([[0,-r*.8],[r*.16,0],[0,r*.7]],'#ffffe8',Math.max(1,r*.11));z.restore()
 }
 function plume(x,y,r){
 const g=z.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffffd');g.addColorStop(.19,tone);g.addColorStop(.6,tone+'7b');g.addColorStop(1,tone+'00');round(x,y,r,g)
 }
 function drawEffect(now){
 let v=Math.max(0,(now-started)/length);
 if(v>=1||seq!==token||!surface.isConnected||motionLow){surface.remove();return}
 z.clearRect(0,0,w,h);z.save();
 const r=radius;
 if(support||catching){
 let f=Math.sin(Math.PI*v),s=catching?1.3-v:.32+v;
 z.globalAlpha=Math.min(1,f*1.65);
 for(let j=0;j<3;j++){
 let a=j*Math.PI/3+v*3;ring(x1,y1,r*s*(1+j*.12),j===1?'#fff':tone,2.4,.38,a);
 let phi=a+v*4;crystal(x1+Math.sin(phi)*r*s,y1+Math.cos(phi)*r*s,r*.15,phi,tone)
 }
 if(catching)plume(x1,y1,r*Math.max(.1,v*1.04));
 for(let j=0;j<13;j++){let a=(j/13+v*.25)*tau;round(x1+Math.cos(a)*r*s,y1+Math.sin(a)*r*s,1.5+j%3,'#fffddb')}
 }else{
 if(caster)launchTrace(z,caster,a.x,a.floor,a.size*.49,src.id==='friend'?1:-1,v/.72);
 if(plan)battleMotion.paintLaunch(z,plan,v,r,tone,dark,stroke,ring);
 const prog=lim((v-release)/(contact-release),0,1),fade=1-Math.max(0,(v-contact)/(1-contact)),impact=1-fade,arc=Math.min(80,h*.15);
 const pos=(p,n=0)=>plan?battleMotion.position(plan,p,n):[x0+(x1-x0)*p+Math.sin(p*Math.PI)*n*.22,y0+(y1-y0)*p+(n-arc)*Math.sin(p*Math.PI)];
 const [x,y]=pos(prog);
 z.globalAlpha=fade;
 if(!plan?.melee&&v>release&&v<.65&&(!plan||!battleMotion.terra(z,plan,prog,impact,r,stroke))){
 if(!plan&&src.id==="friend")drawStave(z,pos,prog,fade,r,tone);
 if(t===5){
 let line=Array.from({length:12},(_,j)=>{let p=j/11*prog;return [x0+(x1-x0)*p,y0+(y1-y0)*p+(j%2?1:-1)*rd(j,Math.floor(v*27)+1)*r*.43*Math.sin(p*Math.PI)]});
 stroke(line,'#b76a00',11);stroke(line,tone,7);stroke(line,'#fff',3);
 [3,6,8].forEach((n,j)=>{let [a,b]=line[n];stroke([[a,b],[a+12,b+16],[a-4,b+27],[a+17,b+37]],j%2?tone:'#fff',2)})
 }else if(t===7||t===6){
 for(let j=0;j<6;j++){
 let p=Math.max(0,prog-j*.061+impact*.94),[a,b]=pos(Math.min(1,p),(j-3)*r*.27);
 if(t===6){
 const size=r*(.16+.048*(j%3));
 z.save();z.translate(a,b);z.rotate(p*7+j);z.scale(size,size);
 z.fillStyle='#884434';z.beginPath();z.moveTo(-.89,-.45);z.lineTo(.13,-1);z.lineTo(.89,-.26);z.lineTo(.51,.82);z.lineTo(-.51,.63);z.closePath();z.fill();
 z.fillStyle='#dc965c';z.beginPath();z.moveTo(-.84,-.45);z.lineTo(.13,-1);z.lineTo(.82,-.26);z.lineTo(0,.13);z.lineTo(-.43,.52);z.closePath();z.fill();
 stroke([[-.77,-.44],[.12,-.91],[.57,-.45]],'#ffe0a3',.16);z.restore()
 }else crystal(a,b,r*.25,Math.atan2(y1-y0,x1-x0)+Math.PI/2,tone)
 }
 }else if(t===4||t===3||t===0){
 for(let n=-1;n<=1;n++){
 let trail=Array.from({length:17},(_,j)=>{let p=Math.max(0,prog-j*.028);return pos(p,(n+Math.sin(p*12)*.24)*r*.37+(t===0&&!plan?arc:0))});
 stroke(trail,dark+'88',t===3?15:9);stroke(trail,tone,t===3?10:5);stroke(trail,'white',2);
 if(t===3){let [a,b]=trail[0];round(a,b,r*.15,'#48dfff');ring(a,b,r*.15,'#dffaff',2)}
 }
 }else{
 for(let j=21;j>=0;j--){
 let p=Math.max(0,prog-j*.017),[a,b]=pos(p,r*.48*Math.sin(j*1.26+v*14)),l=r*(.04+.19*(1-j/23));
 if(t===1){z.beginPath();z.ellipse(a,b,l*1.3,l*.55,v*14+j,0,tau);z.fillStyle=j%2?'#97e349':'#448924';z.fill();stroke([[a-l*.65,b],[a+l*.65,b]],'#e3ffaa',1.7)}
 else if(t===9)crystal(a,b,l*1.17,v*4+j,tone);
 else{round(a,b,l*1.25,j%2?dark:tone);round(a,b,l*.56,t===8?'#301452':'#fff4a2')}
 }
 if(t===8)ring(x,y,r*.34,tone,4,.7,v*9);
 plume(x,y,r*.55)
 }
 }
 if(impact>0){
 z.save();
 z.globalCompositeOperation='lighter';
 plume(x1,y1,r*(plan?.blocked ? .36 : .53+.52*impact));
 if(!plan?.blocked)for(let j=0;j<(superHit?16:9);j++){
 let theta=tau*j/(superHit?16:9)+.32,l=r*(.29+1.1*Math.sqrt(impact));
 stroke([[x1+Math.cos(theta)*l*.78,y1+Math.sin(theta)*l*.78],[x1+Math.cos(theta)*l,y1+Math.sin(theta)*l]],j%2?tone:'white',2+j%4)
 }
 if(!plan?.blocked)ring(x1,y1,r*(.12+impact),tone,4*fade);
 z.restore();
 if(plan)battleMotion.paintHit(z,plan,impact,r,tone,dark,stroke,ring)
 }}
 if(signature&&!plan?.blocked)signatureStrike(z,signature,b.x,b.y,r,(v-.38)/.62);
 z.restore();requestAnimationFrame(drawEffect)
 }
 requestAnimationFrame(drawEffect)
}
async function fx(own,m){
 mythicAwaken(own,m);
 const src=$(own?'friend':'enemy'),dst=$(own?'enemy':'friend'),d=own?1:-1;
 const actor=own?ally():opponent(),other=own?opponent():ally();
 if(!m.p){
  battleMotion.assist(src,actor.id,d,m.fx);tone(784,.4);
  fieldEffect(src,src,({heal:1,clean:4,focus:2,ward:7})[m.fx]||9,false,true);
  await wait(250);return
 }
 const heavy=own?B.powered:heavyTurn();
 const blocked=!own&&B.guarding;
 const cinematic=!!m.finale||(!own&&legendFight()&&heavy);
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
 const base=[185,390,145,291,494,659,110,587,155,523][m.t];
 tone(base,.24,.05);tone(base*1.5,.21,.04,'sine',.07);
 if(heavy){tone(base*2,.31,.037,'triangle',.12);tone(base*.5,.24,.05,'sine',.11)}
 const signature=/^s[0-9]+$/.test(m.key)?Number(m.key.slice(1)):0;
 fieldEffect(src,dst,m.t,heavy,false,false,signature,plan);
 if(!plan)followMove(own,!blocked&&(heavy||signature>0));
 await wait(battleMotion.hit);
 tone(m.t===7?660:heavy?75:105,.16,.05,m.t===7?'triangle':'sawtooth');
 if(motionLow){animate(dst,[{outline:'2px solid #fff'},{outline:'2px solid transparent'}],145)}else{
 if(plan)battleMotion.respond(dst,other.id,plan);
 else{
  if(!blocked)voiceMotion(dst,'hit',heavy?358:285);
  animate(dst,recoilFrames(other.id,d,heavy,blocked),blocked?265:heavy?358:285)
 }
 if(blocked)tone(440,.11,.025,'triangle',.055);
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
 const toggle='<button class="planToggle" aria-pressed="'+planning+'" onclick="togglePlan()" '+(busy?'disabled':'')+'>'+(planning?'Cancel':'Preview')+'</button>';
 const special=B.h>=4&&!B.finaleId;
 const meter='<button aria-label="Harmony tactics, '+B.h+' of 4'+(special?', preview Finale':'')+'" class="harmony'+(special?' fullChord':'')+'" onclick="harmonyAction()">'+ico('note')+'<span>'+(special?'Finale':B.h>=4?(S.hold?'Holding':'Release'):'Harmony')+'</span> '+[1,2,3,4].map(j=>'<i class="'+(B.h>=j?'on':'')+'"></i>').join('')+'</button>';
 const plan=k?moveExplanation(k):'Pick a move to see its effect. Your turn waits.';
 const apply=k?'<button class="commitMove" aria-label="Use '+moves[k].name+'" onclick="commitMove()">Use '+ico('arrow')+'</button>':meter;
 return '<div role="status" id="log">'+(planning?plan:B.log)+'</div>'+toggle+apply
}
function moveExplanation(k){
 const m=moves[k],effect=fxInfo[m.fx]||'';
 if(B.us.stun)return 'Dazed · Your partner will miss this move.';
 if(!m.p)return m.name+' · '+effect;
 const target=B.foes[B.switchTo??B.index],match=strong(m.t,affinity[target.id]);
 const label=match>1?'Strong':match<1?'Resisted':types[m.t];
 if(B.switchTo!=null)return 'After switch · '+label+' against '+name(target)+(effect?' · '+effect:'');
 const [lo,hi]=previewDamage(true,k);
 let hp=lo===target.hp?'Likely KO':hi===target.hp?'Possible KO':(target.hp-hi)+(lo===hi?'':'–'+(target.hp-lo))+' HP left';
 if(m.fx==='mercy'&&target.hp<=1)hp='Already at 1 HP';
 return [label,hp,effect,releaseReady()?'Uses Harmony':''].filter(Boolean).join(' · ')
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
 return duetReady()?'Duet':'Befriend'
}
function battleCue(){
 if(busy||!ally().hp||B.switchTo!=null||B.them.stun||B.them.reversed===B.turn)return '';
 if(duetReady()&&(!legendFight()||!heavyTurn()))return 'duet';
 if(wild()&&!legendFight()||!moves[B.intent]?.p||B.turn<B.restUntil)return '';
 return heavyTurn()?'crest':''
}

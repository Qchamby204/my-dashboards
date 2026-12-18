'use strict';

// Keep the clearing in its own clock. The field, turn timers and adventure
// RNG never advance while the player is here. One session owns one rally.
function clearingArt(id,i,load=artLoad){
 const special=starters.includes(id);
 return {
  scene:load(islandArena(i)),portrait:load(wildlingSrc(id)),
  sheet:load('presence/'+id+'.webp'),
  joy:special?load('playtime/'+id+'-joy.webp'):null,
  leap:load(special?'playtime/'+id+'-leap.webp':attackArt(id))
 }
}
function clearingGame(id,low,reward=()=>'',speak=()=>{}){
 let time=0,pat=-20,treat=-20,meal=-20,burst=-20,step=0,record=0,game=null,done='',move=0;
 const flags=new Set(),hearts=()=>Math.min(3,Math.max(flags.size,record));
 function mark(action){
  const before=hearts();
  flags.add(action);
  if(action==='catch')record=Math.max(record,game.info.score);
  if(before<3&&hearts()===3){
   done=reward()||'Three hearts!';burst=time;speak('win')
  }
 }
 function nibble(){
  meal=time;speak('meal');mark('treat')
 }
 function patHead(dx=0){
  game=null;move=Math.max(-1,Math.min(1,dx));
  if(time-pat>.6){speak('pet');mark('pet')}
  pat=time
 }
 function feed(){
  game=null;
  if(time-treat<1.12&&!low)return;
  treat=time;pat=-20;step++;speak('toss');
  if(low)nibble()
 }
 function serve(){
  if(!game){
   if(!low&&time-treat<.66)nibble();
   treat=meal=pat=-20;
   game=createBeachRally({id,low,onVolley:()=>speak('bounce'),
    onCatch:()=>{mark('catch');speak('catch')},onMiss:()=>speak('miss')})
  }
  const start=['Serve','Again'].includes(game.info.label);
  game.tap();if(start)speak('serve')
 }
 function tick(dt){
  const was=time-treat;
  time+=dt;
  if(!low&&was<.66&&time-treat>=.66)nibble();
  game?.tick(dt)
 }
 function state(){
  const p=time-pat,b=time-treat,e=time-meal,a=time-burst,r=game?.info;
  const active=b<.66&&!low,joy=p<1.4||e<1.24,hit=r?.jump>.22||active&&b>.39;
  const which=r?'catch':b<1.84&&b<p?'treat':'pet';
  return {id,low,time,step,p,b,e,a,move,which,joy,hit,active,game,r,done,record,count:hearts(),
   hint:r?.hint||(active?'Here it comes!':e<1.38?'That hit the spot!':p<1.4?
    ({1:'Those ears are ticklish!',4:'Listen to that purr!',7:'A happy little whistle!'})[id]||'A little more, please!':
    !flags.has('pet')?'Give your wildling a pat.':!flags.has('treat')?'Try tossing a berry.':
    !flags.has('catch')?'Return a ball to fill the last heart.':'Ready for another round?')}
 }
 return {state,patHead,feed,serve,tick}
}

// A small fruit painted at the flight position. The leaf, pips and glint
// turn with it. Berry colour cycles on each throw.
function clearingBerry(z,x,y,r,flavour,turn){
 z.save();z.translate(x,y);z.rotate(turn);z.scale(r,r);
 const palette=[['#ffe894','#fc7128','#962035'],['#ffd3d4','#f83562','#93153d'],['#f2deff','#9478f3','#40197c']][flavour%3];
 const g=z.createRadialGradient(-.46,-.53,.07,0,0,1);
 palette.forEach((c,i)=>g.addColorStop(i*.5,c));z.fillStyle=g;
 z.beginPath();z.moveTo(0,1.1);z.bezierCurveTo(-1.2,.6,-1.42,-1.1,0,-.77);
 z.bezierCurveTo(1.44,-1.14,1.15,.58,0,1.1);z.fill();z.strokeStyle='#fff4c3';z.lineWidth=.06;z.stroke();
 z.fillStyle='#ffedaa';
 for(const [u,v] of [[.08,-.25],[-.45,.16],[.42,.24],[.01,.64]]){
  z.beginPath();z.ellipse(u,v,.062,.11,.35,0,7);z.fill()
 }
 for(let i=-1;i<=1;i++){
  z.save();z.translate(0,-.7);z.rotate(i*1.2+.2);z.fillStyle=i?'#6bbe43':'#b2eb32';
  z.beginPath();z.moveTo(0,.15);z.quadraticCurveTo(-.36,-.3,0,-.89);z.quadraticCurveTo(.39,-.42,0,.15);z.fill();
  z.strokeStyle='#2b733b';z.stroke();z.restore()
 }
 z.restore()
}
function clearingPaint(z,w,h,pics,s){
 const {id,time:t,low,p,b,e,a,r,joy,hit,active}=s;
 const ready=im=>im&&im.width>0&&im.height>0;
 if(w<=0||h<=0)return false;
 const size=Math.min(.58*h,.76*w),base=.67*h,pi=Math.PI,glow=accents[affinity[id]];
 const smooth=n=>Math.min(1,Math.max(0,n)),wave=n=>Math.sin(pi*smooth(n));
 const x=w*.5+(r?.shift||0)*Math.min(.09*w,.13*h);
 const wind=low?0:t;
 function spot(px,py,R,col,ratio=1){
  z.save();z.translate(px,py);z.scale(R,ratio*R);
  const g=z.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');z.fillStyle=g;z.fillRect(-1,-1,2,2);z.restore()
 }
 function sparkle(px,py,R,col,rot=0,heart=false){
  z.save();z.translate(px,py);z.rotate(rot);z.scale(R,R);z.fillStyle=col;
  z.beginPath();
  if(heart){
   z.moveTo(0,-.59);z.bezierCurveTo(.84,-1.69,1.92,-.32,0,1.03);z.bezierCurveTo(-1.92,-.32,-.84,-1.69,0,-.59)
  }else{
   z.moveTo(0,-1.2);for(let i=0;i<4;i++){z.quadraticCurveTo(.14,-.14,1.2,0);z.rotate(pi/2)}
  }
  z.closePath();z.fill();
  if(heart){z.strokeStyle='#fff2ce';z.lineWidth=.1;z.stroke();z.fillStyle='#ffdedd';z.beginPath();z.arc(-.52,-.55,.16,0,7);z.fill()}
  z.restore()
 }
 z.save();
 if(ready(pics.scene)){
  const m=pics.scene,k=Math.max(w/m.width,h/m.height);
  z.drawImage(m,(w-k*m.width)*.5,(h-k*m.height)*.54,k*m.width,k*m.height)
 }else{z.fillStyle='#244867';z.fillRect(0,0,w,h)}
 spot(w*.5,h*.42,Math.max(size*.64,h*.35),'#fff3c460');
 // Light motes travel at three depths behind the animal.
 for(let n=0;n<27;n++){
  const px=(rd(n,id)+.32+.026*wind*(.4+rd(n,56)))%1*w,py=.82*h-((rd(n+44,19)+wind*(.026+.04*rd(id,n)))%1)*.81*h;
  const v=(.58+.42*Math.sin(2*wind+n*85))*(n%3+1)*size*.004;
  if(v>.2)sparkle(px,py,v,n%4?'#fff8bdcf':glow,wind*.4+n)
 }
 const flying=['wing','tide','drift'].includes(battlePresence.gait(id));
 const up=low?0:r?r.jump*.12:active?.105*wave((b-.33)/.56):.045*wave((e+.11)/.38)+.022*wave(p/.32);
 const float=flying?.056+(low?0:Math.sin(wind*3.5)*.02):0;
 const y=base-(up+float)*size;
 spot(x,base,size*(.49-up*.55),'#100f2b98',.19);spot(x,base,size*.31,'#10112896',.125);
 let im=hit&&ready(pics.leap)?pics.leap:joy&&ready(pics.joy)?pics.joy:ready(pics.sheet)?pics.sheet:pics.portrait;
 if(ready(im)){
  const grid=im===pics.sheet;
  const cell=grid?(joy?3:active?1:battlePresence.frame(id,t*1000)):0;
  const sw=im.width/(grid?2:1),sh=im.height/(grid?2:1);
  const k=size*(grid?1.02:hit?1:.94)/Math.max(sw,sh);
  const tilt=low?0:joy?.052*Math.sin(7*Math.min(e,p))*wave(Math.min(e,p)/1.5)+.052*s.move:hit?-.055:0;
  z.save();z.translate(x,y);z.rotate(tilt);
  z.drawImage(im,cell%2*sw,Math.floor(cell/2)*sh,sw,sh,-sw*k/2,-sh*k,sw*k,sh*k);z.restore()
 }
 if(active){
  const u=b/.66,px=x+size*(.28-.53*u),py=base+size*(.37-.93*u-.65*4*u*(1-u));
  spot(px,base+size*.37*(1-u),size*.13,'#13233172',.19);
  clearingBerry(z,px,py,size*(.092-.042*u),s.step,6*u-.78)
 }
 if(!low&&Math.min(e,p)<1.35){
  for(let j=0;j<8;j++){
   const q=(Math.min(e,p)-j*.06)/.93;if(q<=0||q>=1)continue;
   const sign=j%2?1:-1;
   const px=x+sign*size*(.33+q*.145+.045*Math.sin(9*q+j)),py=y-size*(.54+.19*rd(j,12)+.31*q);
   sparkle(px,py,size*wave(q)*(j%3?.038:.055),j%3===1?'#fffbc6':'#ff4f78',sign*.22,j%3!==1)
  }
 }
 if(!low&&a<1.6){
  for(let j=0;j<42;j++){
   const q=(a-rd(31,j)*.19)/1.38;
   if(q<=0||q>=1)continue;
   const px=x+(j%2?-1:1)*size*(.19+rd(11,j)*.61)*(1-(1-q)**3),py=base+size*(.51*q-(2.1+rd(97,j)*2.7)*q*(1-q));
   sparkle(px,py,size*wave(q)*(.012+.024*rd(15,j)),['#ffd63a',glow,'#fff6ad','#ff637d'][j%4],q*6+j,j%4===3)
  }
 }
 s.game?.paint(z,w,h);
 z.restore();
 return !!(ready(pics.scene)&&ready(im))
}

function playWithFriend(i,backTo){
 if(mode!=='map'||B||busy||!S?.team[i])return;
 wildPlaytime(S.team[i].id,backTo,S.team[i])
}
function wildPlaytime(id=4,backTo=null,partner=null,picking=false){
 if(!Number.isInteger(id)||id<1||id>speciesTotal)return;
 const browse=!partner&&!picking,origin=document.activeElement;
 const camera='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4"/></svg>';
 const fruit='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 8C1 3 1 18 11 21Q12 21.3 13 21C24 18 23 3 12 8ZM12 8Q12 1 18 2Q18 7 12 8L8 3M8 12v.5m4 3v.5m4-4v.5"/></svg>';
 const ball='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9 3q-1 13 12 12M3 9q13-1 12 12"/></svg>';
 const extra=browse?'<button class="pfCycle" id="pfPrev" aria-label="Previous wildling">'+ico('arrow')+'<img alt=""></button><button class="pfCycle" id="pfNext" aria-label="Next wildling"><img alt="">'+ico('arrow')+'</button>':'';
 const button=(key,label,icon)=>'<button id="'+key+'">'+icon+'<span>'+label+'</span></button>';
 let island=partner?S.i:0,pics,play,prevTime=null,best=0,frameId=0,held=null,lastText='',frozen=false,ready=false;
 const showName=()=>partner?name(partner):names[id];
 clearToast();keys.clear();stopStick();focusOverlay(true);
 const title=browse?'button':'div';
 over.innerHTML=`<section class="fill" id="playGarden" aria-label="Wildfront Playtime" aria-modal="true" role="dialog">
  <header>
   <button id="pfClose" class="pfOrb" aria-label="Leave Playtime">${ico('close')}</button>
   <div class="pfHeading">
    <${title} id="pfName">${browse?ico('team'):''}<span></span>${browse?ico('arrow'):''}</${title}>
    <${title} id="pfIsle">${ico('pin')}<span></span>${browse?ico('restart'):''}</${title}>
   </div>
   <button id="pfSound" class="pfOrb"></button>
  </header>
  <div class="pfStage">
   <canvas id="pfCanvas" role="button" tabindex="0" aria-label="Pat your wildling"></canvas>
   ${extra}
   <div id="pfReward" role="status" hidden></div>
   <div id="pfScore" hidden></div>
  </div>
  <footer>
   <div class="pfStatus">
    <div id="pfHearts" role="img">${ico('heart').repeat(3)}</div>
    <div id="pfHint" role="status"></div>
   </div>
   <div class="pfRow">
    ${button('pfPet','Pet',ico('team'))}${button('pfBerry','Treat',fruit)}${button('pfBall','Catch',ball)}
    <button id="pfPhoto" class="pfOrb" aria-label="Take a photo">${camera}</button>
   </div>
  </footer>
  <div id="pfPrint" hidden>
   <img alt="">
   <div class="pfRow"><button id="pfReturn">${ico('close')} Back</button><a id="pfSave">${ico('save')} Save photo</a></div>
  </div>
 </section>`;
 const root=$('playGarden'),stage=$('pfCanvas'),z=stage.getContext('2d'),snap=$('pfPrint'),pic=snap.querySelector('img');
 function leave(){
  cancelAnimationFrame(frameId);esc=null;
  if(backTo)return backTo();
  closeUI();origin?.focus?.({preventScroll:true})
 }
 esc=leave;
 function audio(){
  const el=$('pfSound');el.innerHTML=ico(sound?'sound':'mute');
  el.setAttribute('aria-label',sound?'Mute sound':'Enable sound')
 }
 function fx(note){
  if(!sound)return;
  if(note==='win')return song([523,659,784,1047]);
  if(note==='pet')return cry(id);
  const f={toss:696,meal:494,bounce:330,catch:590,miss:160,serve:410}[note];
  tone(f,.095,.034);
  if(note==='catch'||note==='meal')tone(f*1.5,.18,.041,'sine',.082)
 }
 function adjacent(dir){
  if(starters.includes(id))return starters[(starters.indexOf(id)+dir+3)%3];
  return (id-1+dir+speciesTotal)%speciesTotal+1
 }
 function select(next){
  id=next;ready=false;best=0;
  play=clearingGame(id,motionLow,()=>partner?playtimeBond(partner):'',fx);
  pics=clearingArt(id,island);
  const label=showName();
  $('pfName').querySelector('span').textContent=label;
  if(browse){
   $('pfName').setAttribute('aria-label',label+' · Choose any wildling');
   for(const [el,dir] of [[$('pfPrev'),-1],[$('pfNext'),1]]){
    const n=adjacent(dir);
    el.querySelector('img').src=wildlingThumb(n);
    el.setAttribute('aria-label',(dir===1?'Next':'Previous')+' wildling, '+names[n]);
    el.onclick=()=>{select(n);cry(n)}
   }
  }
  locationLabel();lastText='';refresh()
 }
 function locationLabel(){
  $('pfIsle').querySelector('span').textContent=areas[island].n;
  if(browse)$('pfIsle').setAttribute('aria-label',areas[island].n+' · Change island')
 }
 function picker(){
  cancelAnimationFrame(frameId);held=null;
  function resumeHere(n){
   if(!over.firstElementChild)return;
   over.replaceChildren(root);esc=leave;focusOverlay(true);
   if(n&&n!==id)select(n);
   $('pfName').focus({preventScroll:true});prevTime=null;frameId=requestAnimationFrame(draw)
  }
  wildlingGallery(false,0,{title:'Choose a playmate',cancel:()=>resumeHere(),select:resumeHere})
 }
 function refresh(){
  const s=play.state(),r=s.r,score=r?.score||0;
  best=Math.max(score,best);
  const text=[s.hint,s.count,s.which,r?.label,score,best,s.done,ready].join('|');
  if(text===lastText)return;
  lastText=text;
  $('pfHint').textContent=s.hint;
  const hearts=$('pfHearts');
  hearts.setAttribute('aria-label',s.count+' of 3 hearts');
  [...hearts.children].forEach((heart,k)=>heart.classList.toggle('full',k<s.count));
  $('pfReward').hidden=!s.done;$('pfReward').textContent=s.done;
  $('pfScore').hidden=!r;
  $('pfScore').textContent='Rally '+score+'   ·   Best '+best;
  $('pfBall').querySelector('span').textContent=r?.label||'Catch';
  $('pfBall').classList.toggle('ready',r?.label==='Return');
  stage.setAttribute('aria-label',r?'Play catch · '+r.hint:'Pet '+showName());
  $('pfPhoto').disabled=!ready;
  for(const [el,act] of [['pfPet','pet'],['pfBerry','treat'],['pfBall','catch']]){
   $(el).classList.toggle('current',s.which===act)
  }
 }
 function draw(ms){
  if(!root.isConnected)return;
  frameId=requestAnimationFrame(draw);
  if(frozen||document.hidden){prevTime=null;return}
  const dt=prevTime==null?0:Math.max(0,Math.min(.08,(ms-prevTime)/1000));
  prevTime=ms;play.tick(dt);
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2400000/(w*h)));
  const W=Math.round(w*scale),H=Math.round(h*scale);
  if(W!==stage.width||H!==stage.height){stage.width=W;stage.height=H;z.setTransform(W/w,0,0,H/h,0,0)}
  ready=clearingPaint(z,w,h,pics,play.state());refresh()
 }
 // Capture the exact frame without controls. Keep the preview open for
 // long-press saving on mobile. No photo or nickname leaves the device.
 function photo(){
  if(frozen||!ready)return;
  const c=document.createElement('canvas'),g=c.getContext('2d'),W=stage.width,H=stage.height;
  const u=Math.min(W,H),rim=Math.round(.025*u),bar=Math.round(.145*u);
  c.width=W+2*rim;c.height=H+2*rim+bar;
  g.fillStyle='#fff5da';g.fillRect(0,0,c.width,c.height);g.drawImage(stage,rim,rim);
  g.textBaseline='middle';g.fillStyle='#132e49';
  g.textAlign='center';g.font='800 '+.068*u+'px Voyage, Georgia, serif';
  g.fillText(showName(),c.width/2,H+rim+bar*.41,W*.93);
  g.font='800 '+.035*u+'px Nunito, sans-serif';g.fillStyle='#7f4826';
  g.fillText('WILDFRONT   ·   '+areas[island].n.toUpperCase(),c.width/2,H+rim+bar*.86,W*.95);
  try{pic.src=c.toDataURL('image/png')}catch{toast('Could not take a photo. Try again after the artwork loads.');return}
  pic.alt=showName()+' in '+areas[island].n;$('pfSave').href=pic.src;
  $('pfSave').download='Wildfront-'+names[id]+'-'+areas[island].n.replace(/ /g,'-')+'.png';
  frozen=true;held=null;snap.hidden=false;
  for(const el of root.children)if(el!==snap)el.inert=true;
  $('pfReturn').focus();esc=returnToPlay;tone(960,.08,.04)
 }
 function returnToPlay(){
  snap.hidden=true;frozen=false;prevTime=null;esc=leave;
  for(const el of root.children)el.inert=false;
  pic.removeAttribute('src');$('pfSave').removeAttribute('href');$('pfPhoto').focus()
 }
 function press(ev){
  if(play.state().r)play.serve();
  else{
   held=ev?.pointerId??null;
   if(held!==null)stage.setPointerCapture?.(held);
   play.patHead(ev?ev.offsetX/stage.clientWidth*2-1:0)
  }
  refresh()
 }
 $('pfClose').onclick=leave;
 $('pfSound').onclick=()=>{toggleSound();audio()};
 $('pfPhoto').onclick=photo;$('pfReturn').onclick=returnToPlay;
 $('pfPet').onclick=()=>{play.patHead();refresh()};
 $('pfBerry').onclick=()=>{play.feed();refresh()};
 $('pfBall').onclick=()=>{play.serve();refresh()};
 if(browse){
  $('pfName').onclick=picker;
  $('pfIsle').onclick=()=>{
   island=(island+1)%areas.length;pics.scene=artLoad(islandArena(island));ready=false;locationLabel()
  }
 }
 stage.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();stage.focus({preventScroll:true});press(e)}};
 stage.onpointermove=e=>{if(e.pointerId===held)play.patHead(e.offsetX/stage.clientWidth*2-1)};
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>{held=null};
 stage.onclick=e=>{if(!e.detail)press()};
 root.onkeydown=e=>{
  if(frozen||e.ctrlKey||e.metaKey||e.altKey)return;
  if(browse&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
   e.preventDefault();if(!e.repeat)$(e.key==='ArrowLeft'?'pfPrev':'pfNext').click()
  }else if(e.key===' '||e.key==='Enter'&&e.target===stage){
   e.preventDefault();if(!e.repeat)press()
  }
 };
 audio();select(id);stage.focus({preventScroll:true});frameId=requestAnimationFrame(draw)
}

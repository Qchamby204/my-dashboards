'use strict';
// Timed strikes and parries. One ring closes on the exact frame a hit lands.
// Timing is upside only: ignoring the ring always gives the ordinary hit, so
// forecasts, balance and players who prefer pure turn-based play are unchanged.
const pulse=(()=>{
 const reaction=70;            // Close slightly early so the tap reads as the cause of the hit.
 const windows=(s=live)=>{
  const base=S?.veteran&&mode==='battle'?[48,110]:S?.standard&&mode==='battle'?[60,135]:[74,165];
  // Two-beat finishers ask for a little more.
  return s?.first?base.map(v=>v*.86):base
 };
 const words={perfect:['Perfect!','Parry!'],good:['Good','Blocked'],early:['Early','Early']};
 let on=true,live=null,run=0,taught=0,best=0;
 const store=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 function boot(){
  try{
   on=localStorage.getItem('ws.pulse')!=='off';
   taught=Number(localStorage.getItem('ws.pulseTaught'))||0;
   best=Number(localStorage.getItem('ws.pulseBest'))||0
  }catch{}
 }
 const ready=()=>on&&typeof requestAnimationFrame==='function'&&!!$('field')?.getBoundingClientRect;
 // Every attack path has a fixed contact time. Find the one this hit will use.
 function contact(own,m,id,heavy,finale,signature){
  // Fast pace and reduced motion skip the long signature films.
  if(quick)return battleMotion.hit*.31;
  if(motionLow)return battleMotion.hit;
  if(finale)return 780;
  if(!signature)return battleMotion.hit;
  const art=starters.includes(id)?firstStrikes.warm(id):wildRush.warm(id,isAlt(own,id));
  if(art?.every?.(loaded))return starters.includes(id)?(heavy?779:560):(heavy||wildRush.feature(id)?1320:930)*.59;
  return hasCoilPose(id)?780:battleMotion.hit
 }
 const loaded=f=>!f||f.naturalWidth>0;
 const isAlt=(own,id)=>hasCoilPose(id)&&surgeActive($(own?'friend':'enemy')?.querySelector?.('.actor'));
 // Moves and rivals keep their own tempo, so a fight has something to read.
 // steady: even close. rush: short. snap: hangs back, then drops. twin: two beats.
 function rhythm(own,m,id,big){
  if(taught<6||motionLow||quick)return 'steady';
  if(big)return 'twin';
  if(own)return m?.fx==='swift'?'rush':m?.p>=60?'snap':'steady';
  return m?.fx==='swift'?'rush':['steady','snap','steady'][ancestry(id)[0]%3]
 }
 // own: you are attacking. Otherwise the ring sits on your partner to parry.
 function open({own,type,hit,tempo='steady'}){
  close();
  if(!ready())return null;
  const field=$('field'),box=field.getBoundingClientRect(),el=$(own?'enemy':'friend');
  if(!el||!box.width)return null;
  const a=battleMotion.anchor(el.getBoundingClientRect(),box);
  const r=Math.max(34,Math.min(58,a.size*.27,box.width/5.4,box.height/5.4)),size=Math.ceil(r*5.4);
  const cv=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);
  cv.className='pulseRing';cv.width=cv.height=size*d;
  cv.style.cssText='width:'+size+'px;height:'+size+'px';
  const z=cv.getContext('2d');if(!z)return null;
  z.scale(d,d);field.append(cv);
  const base=tempo==='rush'?own?640:780:tempo==='twin'?1240:tempo==='snap'?1010:own?860:1060;
  const total=quick?Math.max(hit+150,620):Math.max(hit+(own?150:210),base)+(taught<3?220:0),start=performance.now();
  const ring={own,type,x:0,y:0,r,cv,z,size,start,close:start+total-reaction,land:start+total,grade:null,field,tempo,first:tempo==='twin'?start+total-reaction-430:0,opening:null,
   lead:new Promise(ok=>setTimeout(ok,Math.max(0,total-hit)))};
  if(taught<4){
   const tip=document.createElement('div');tip.className='pulseTip';
   tip.textContent=own?'Tap when the rings meet':'Tap to parry';
   field.append(tip);ring.tip=tip
  }
  place(ring,a.x,a.y,box);
  live=ring;requestAnimationFrame(now=>paint(ring,now));
  return ring
 }
 // Keep all of it on screen from the first frame, the wide closing ring
 // included, and leave it still: a target that slides cannot be timed.
 function place(s,ax,ay,box=s.field.getBoundingClientRect()){
  const {r,size}=s,x=s.x=lim(ax,r*2.5,box.width-r*2.5),y=s.y=lim(ay,r*2.5,box.height-r*2.5);
  s.cv.style.left=x-size/2+'px';s.cv.style.top=y-size/2+'px';
  if(s.tip)s.tip.style.cssText='left:'+lim(x,96,box.width-96)+'px;top:'+(box.height<340?Math.max(6,y-r*2.05):Math.min(box.height-34,y+r*1.62))+'px'
 }
 // A tap a moment late still counts, until the hit itself is settled.
 const shut=s=>Math.max(s.land,s.close+windows(s)[1]);
 function paint(s,now){
  if(!s.cv.isConnected)return;
  const {z,size,r,own}=s,c=size/2,ink=[2,5,6,9].includes(s.type)?'#5fe9ff':'#ffa62b',leading=s.first&&now<s.first+110&&!s.opening,goal=leading?s.first:s.close,from=leading||!s.first?s.start:s.first,
   k=lim((now-from)/(goal-from),0,1.25);
  const [perfect]=windows(),near=Math.abs(now-goal)<perfect;
  if(s.grade||now>shut(s)+60){
   const v=lim((now-(s.done||shut(s)))/260,0,1);
   if(v>=1||!s.grade){s.cv.remove();return}
   z.clearRect(0,0,size,size);z.globalAlpha=1-v;
   z.strokeStyle=s.grade==='perfect'?'#ffe066':s.grade==='good'?'#fffbe0':'#9fb0c8';
   z.lineWidth=(s.grade==='perfect'?9:5)*(1-v)+.5;
   z.beginPath();z.arc(c,c,r*(1+v*(s.grade==='early'?.12:.85)),0,7);z.stroke();
   if(s.grade==='perfect')for(let j=0;j<12;j++){
    const a=j*Math.PI/6+.2,i=r*(1.05+v*.5),o=r*(1.25+v*1.1);
    z.lineWidth=4*(1-v)+.5;z.beginPath();z.moveTo(c+Math.cos(a)*i,c+Math.sin(a)*i);z.lineTo(c+Math.cos(a)*o,c+Math.sin(a)*o);z.stroke()
   }
   z.globalAlpha=1;requestAnimationFrame(t=>paint(s,t));return
  }
  z.clearRect(0,0,size,size);
  const enter=lim((now-s.start)/140,0,1);z.globalAlpha=enter;
  if(motionLow){
   // Nothing travels. Three lamps light in turn, and the last one is the cue.
   for(let j=0;j<3;j++){
    const lit=k>=(j+1)/3-(j===2?perfect/(s.close-s.start):0);
    z.beginPath();z.arc(c+(j-1)*r*.72,c,r*(j===2?.34:.22),0,7);z.fillStyle='#07132eee';z.fill();
    z.lineWidth=3;z.strokeStyle='#fff';z.stroke();
    if(lit){z.beginPath();z.arc(c+(j-1)*r*.72,c,r*(j===2?.25:.14),0,7);z.fillStyle=j===2?'#ffe066':'#8fe6ff';z.fill()}
   }
   z.globalAlpha=1;requestAnimationFrame(t=>paint(s,t));return
  }
  // The target: a dark keyline keeps it legible over any painted arena.
  z.lineWidth=8;z.strokeStyle='#07132ecc';z.beginPath();z.arc(c,c,r,0,7);z.stroke();
  z.lineWidth=near?6:3.4;z.strokeStyle=near?'#ffe066':'#ffffff';z.beginPath();z.arc(c,c,r,0,7);z.stroke();
  if(!own){ // A parry has shield notches, so the two rings never look alike.
   for(let j=0;j<4;j++){const a=j*Math.PI/2+Math.PI/4;
    z.lineWidth=4;z.strokeStyle=near?'#ffe066':'#8fe6ff';z.beginPath();z.moveTo(c+Math.cos(a)*r*.8,c+Math.sin(a)*r*.8);z.lineTo(c+Math.cos(a)*r*1.12,c+Math.sin(a)*r*1.12);z.stroke()}
  }
  const fall=s.tempo==='snap'?(k<.62?k*.42:.26+(k-.62)/.38*.74):k;
  const q=1+(1-Math.min(1,fall))*1.45-Math.max(0,k-1)*.8,rr=r*q;
  // Two pips say how many beats are left. The first fills with its result.
  if(s.first)for(const j of [0,1]){
   z.beginPath();z.arc(c+(j?9:-9),c+r+19,5.5,0,7);z.fillStyle='#07132e';z.fill();
   z.beginPath();z.arc(c+(j?9:-9),c+r+19,3.8,0,7);z.fillStyle=j||!s.opening?'#ffffff70':s.opening==='perfect'?'#ffe066':s.opening==='good'?'#fffbe0':'#7485a3';z.fill()
  }
  z.lineWidth=9;z.strokeStyle='#07132e99';z.beginPath();z.arc(c,c,rr,0,7);z.stroke();
  z.lineWidth=5;z.strokeStyle=near?'#fff6b8':ink;
  for(let j=0;j<4;j++){const a=j*Math.PI/2+k*1.9;z.beginPath();z.arc(c,c,rr,a,a+1.36);z.stroke()}
  z.globalAlpha=1;
  requestAnimationFrame(t=>paint(s,t))
 }
 function tap(now=performance.now()){
  const s=live;
  if(!s||s.grade||now>shut(s))return false;
  // A stray tap, before the ring has begun to close in, must not spend this chance.
  if(now-s.start<Math.max(170,.3*((s.first||s.close)-s.start)))return true;
  const [perfect,good]=windows(),judge=at=>{const off=Math.abs(now-at);return off<=perfect?'perfect':off<=good?'good':'early'};
  if(s.first&&!s.opening&&now<s.first+200){
   s.opening=judge(s.first);
   seaScore.fx(s.opening==='perfect'?'anvil':'block',s.opening==='perfect'?7:0,.1,.06);
   return true
  }
  s.grade=judge(s.close);s.done=now;
  // Both beats count. A clean second beat alone still earns a Good.
  if(s.first){
   const worth={perfect:2,good:1,early:0},sum=worth[s.grade]+(worth[s.opening]||0);
   s.grade=sum===4?'perfect':sum>=2?'good':'early'
  }
  if(taught<9){taught++;store('ws.pulseTaught',taught)}
  s.tip?.remove();shout(s);
  if(s.grade==='perfect'){
   seaScore.fx('anvil',12,.2,.085,0,5);seaScore.fx('block',7,.08,.05);
   try{navigator.vibrate?.(14)}catch{}
  }else if(s.grade==='good')seaScore.fx('block',4,.09,.06);
  else seaScore.fx('sand',-5,.08,.03);
  return true
 }
 function shout(s){
  const el=document.createElement('div');el.className='pulseWord '+s.grade;
  const next=s.grade==='perfect'?run+1:0;
  el.innerHTML='<b>'+words[s.grade][s.own?0:1]+'</b>'+(next>1?'<i>'+next+' in a row</i>':'');
  const w=s.field.getBoundingClientRect().width;
  el.style.left=lim(s.x,86,w-86)+'px';el.style.top=Math.max(64,s.y-s.r*1.7)+'px';
  s.field.append(el);setTimeout(()=>el.remove(),920)
 }
 // Settle the ring on contact. Returns the grade and advances the streak.
 function land(s){
  if(!s)return null;
  if(live===s)live=null;
  s.tip?.remove();
  if(s.grade==='perfect'){run++;if(run>best){best=run;store('ws.pulseBest',best)}}
  else run=0;
  return s.grade
 }
 function close(){if(live){live.cv.remove();live.tip?.remove();live=null}}
 const boost=g=>g==='perfect'?1.1+Math.min(5,Math.max(0,run-1))*.01:g==='good'?1.05:1;
 const shield=g=>g==='perfect'?.62:g==='good'?.82:1;
 function toggle(){on=!on;store('ws.pulse',on?'on':'off');close()}
 const moment=e=>{const now=performance.now(),at=e.timeStamp;return at>now-400&&at<=now?at:now};
 // One listener for the whole game. It only consumes input while a ring is up.
 function down(e){
  if(!live||live.grade||e.button>0)return;
  if(e.target.closest?.('#isleExit,.duelTools,#tools'))return;
  // Judge the moment the finger landed, not when a busy phone got to it.
  if(tap(moment(e))){e.preventDefault();e.stopPropagation()}
 }
 function key(e){
  if(!live||e.repeat||![' ','Enter'].includes(e.key))return;
  if(tap(moment(e))){e.preventDefault();e.stopImmediatePropagation()}
 }
 if(document.addEventListener&&typeof window!=='undefined'){
  document.addEventListener('pointerdown',down,true);window.addEventListener?.('keydown',key,true)
 }
 boot();
 return {open,place,rhythm,tap,land,close,contact,boost,shield,toggle,ready,reset:()=>{run=0},peek:()=>live?.grade??null,get on(){return on},get run(){return run},get best(){return best}}
})();

// Campaign battles. The ring wraps the strike, and its grade is applied inside
// the shared damage path so shields, phases and "leave at 1 HP" rules still win.
const pulseDuel=(()=>{
 let grade=null,side=true,shrug=null;
 const strike=battleStrikeFx,hurt=tacticalDamage,end=finish,report=battleReport.show,note=msg;
 let medal='';
 battleStrikeFx=async function(own,m){
  grade=null;side=own;shrug=null;
  const id=(own?ally():opponent()).id,blocked=!own&&B.guarding;
  let ring=null;
  if(m.p&&!blocked&&!(!own&&B.them.reversed===B.turn)){
   const heavy=!!(own?B.powered:heavyTurn()),signature=m.key==='s'+id||!own&&legendFight()&&heavy&&hasCoilPose(id);
   try{ring=pulse.open({own,type:m.t,tempo:pulse.rhythm(own,m,id,!!m.finale||heavy&&(!own||signature)),hit:pulse.contact(own,m,id,heavy,!!m.finale,signature)})}
   catch(err){console.warn('Wildfront timing ring skipped',err)}
  }
  const fight=B;
  if(ring)await ring.lead;
  if(B!==fight)return;
  await strike(own,m);
  if(!ring||B!==fight)return;
  grade=pulse.land(ring);
  const log=B.pulse??={n:0,perfect:0,good:0};
  log.n++;if(grade==='perfect')log.perfect++;if(grade==='good')log.good++;
  if(grade==='perfect'){
   // Only a heavy hit is worth Charge, so Guard, switching and type still matter.
   if(!own&&heavyTurn())B.h=Math.min(4,B.h+1);
   if(!own)shrug={fight:B,us:{...B.us}}
  }
 };
 // A perfect parry also turns away burns, dazes and stat drops from that hit.
 const say=tell;
 tell=function(text){
  const kept=shrug;shrug=null;
  if(kept&&kept.fight===B){
   const harmed=['burn','stun','slow'].some(k=>B.us[k]&&B.us[k]!==kept.us[k])||(B.us.def||0)<(kept.us.def||0)||(B.us.atk||0)<(kept.us.atk||0);
   if(harmed){
    for(const k of ['burn','stun','slow','def','atk'])B.us[k]=kept.us[k];
    text=String(text).replace(/ (Burned!|Dazed!|Speed fell\.|Defence fell!|Boosts cleared\.)$/,'')+' Parried clean!'
   }
  }
  return say(text)
 };
 tacticalDamage=function(own,dmg,powered,m,preview=false){
  if(!preview&&grade&&own===side){dmg*=own?pulse.boost(grade):pulse.shield(grade);grade=null}
  return hurt(own,dmg,powered,m,preview)
 };
 function rank(log){
  if(!log||log.n<2)return null;
  const v=(log.perfect+log.good*.55)/log.n;
  return v>=.85?['S',40]:v>=.62?['A',22]:v>=.38?['B',10]:null
 }
 finish=function(result,paid=false){
  medal='';
  const mark=!paid&&B?.kind!=='echo'&&(result==='win'||result==='caught')?rank(B?.pulse):null;
  if(mark){
   const coins=mark[1]+S.i*2;S.coins+=coins;
   medal='<div class="pulseRank rank'+mark[0]+'"><b>'+mark[0]+'</b><span><strong>'+B.pulse.perfect+' perfect · '+B.pulse.good+' good</strong><small>Timing bonus · +'+coins+' coins</small></span></div>'
  }
  return end(result,paid)
 };
 battleReport.show=function(o){const extra=medal+(o.extra||'');medal='';return report({...o,extra})};
 msg=function(title,html,...rest){
  if(medal&&html.includes('class="mt"')){html=medal+html;medal=''}
  return note(title,html,...rest)
 };
 return {rank}
})();

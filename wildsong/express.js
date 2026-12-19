'use strict';
// Each column of a dispatch plan is one switch. The top, middle and bottom entries are visible before departure.
art.pauseTrain='M6 4h3v16H6zM15 4h3v16h-3z';
const dispatchPlans=[
 ['Lantern Gorge','lamps',5,'first',['LBB','BLX','BXH','XLL','BXL','BNB','LXB','XLB','HBL','BLX','LHB','XLB']],
 ['Ash Switchbacks','passengers',6,'second',['HXS','BSB','SXB','BXS','SHB','XSX','BBN','XSX','SXH','BSB','XBS','BHS','SXB','XSX']],
 ['Ashspire','pages',8,'third',['BXP','XPH','PXX','PBP','XHP','BNX','XPX','PHB','XXP','BPX','XBP','XHP','PBX','XPX','PXP','XPH','PXX','XBP']],
 ['Night mail','letters',10,'night',[]]
];
const cargoNames={L:'Lamp',S:'Passenger',P:'Page',M:'Letter',H:'Repair',N:'Glass feather',B:'Brass',X:'Rockfall'};
const cargoIcons={L:'sun',S:'team',P:'book',M:'post',H:'heart',N:'leaf',B:'coin',X:'stone'};
const cargoGoal=code=>'LSPM'.includes(code);
function makeNightMail(){
 // A planted path keeps the target and all of its rewards reachable.
 const rows=[];let lane=1;
 for(let i=0;i<22;i++){
  const cells=Array.from({length:3},()=>pick(['B','X','X','B','M']));
  lane=lim(lane+pick([-1,0,1]),0,2);cells[lane]=i%5===3?'H':i%5===1?'B':'M';
  rows.push(cells.join(''))
 }
 return rows
}
const coalHp=()=>3+Number(coals().ending===2)+Number(!!coals().lining)+Number(!!coals().bunker)+(coals().lunch===1?2:0);
function lineMission(){
 const f=coals(),j=coalProgress();
 if(f.run)return resumeExpress();
 if(j<4)return cinderBook();
 if(j===6)return coachRaid();
 if(j===8)return silenceFight();
 if(j>=9)return lineDesk();
 const k=j===4?0:j===5?1:2;
 if(f.departures&(1<<k))return dispatchDesk(k);
 const scenes=[
  [[67,'I locked this gate twelve years ago. I was the only one with a key.'],[66,'You gave it to me to chew on when I was little.'],['Six o’clock','Jun hangs the lamp. A thin line of gold crosses the gorge, then another. The rails are there after all.',{notes:[392,523,587,659]}],[67,'Take five lamps to the old signal posts. Give that little engine a chance to climb. One track at a time.']],
  [[73,'Someone’s been taking the bolts out of the crossings. Look at the ledge. There are paws in the ash.'],[67,'Hear them? They know that whistle. They used to run alongside your gran’s carriage every morning.'],[66,'Let’s bring them with us. Stop for six and save the rest if you can.',{partner:124}]],
  [[73,'Silas has the cylinder. Every time he winds it up, the switches lock. We’ll go straight past every stop.'],[67,'Your gran tore the pages out of her atlas before he could copy it. Up they went like little birds.'],[66,'They’re caught on the signal wires. Bring me eight pages. I can piece the route back together.']]
 ];
 coalScene(k===0?0:6,scenes[k],()=>{f.departures=(f.departures||0)|(1<<k);save();dispatchDesk(k)},'Take the controls')
}
function lineDesk(){
 const f=coals(),j=coalProgress();
 if(f.run)return resumeExpress();
 if(j<4)return cinderBook();
 modal('Mountain line','<div class="stack"><div class="lineBanner"><img src="cinder/t0.webp" alt=""><span>'+noteTally()+' / 3 glass feathers</span></div>'+
 (f.ending&&savedStops(f).length?btn(ico('map')+' '+serviceLine(savedStops(f)),'serviceDesk()','small sea'):'')+
 (j===6||j===8?btn(j===6?'Board the last coach':'Confront Silas','lineMission()','primary'):'')+
 dispatchPlans.map(([name,kind,num,tag,rows],k)=>{
  const locked=j<[4,5,7,10][k],best=f.records?.[k],note=!!(f.notes&(1<<k));
  return '<button class="caseLine" '+(locked?'disabled':'onclick="'+(f[tag]||k===3?'dispatchDesk('+k+')':'lineMission()')+'"')+'>'+ico(locked?'padlock':f[tag]?'check':'train')+'<span>'+name+'<small>'+(locked?['','Light the gorge','Win the doubles battle','Choose a service'][k]:best?'Best • '+best.points+' pts &nbsp; '+best.cargo+' '+kind:num+' '+kind+' • '+(rows.length||22)+' switches')+'</small></span>'+(k!==3?'<b class="lineNote '+(note?'got':'')+'">'+ico('leaf')+'</b>':'')+'</button>'
 }).join('')+'<small>On each daytime route, pick up the violet feather and complete the delivery to keep it. Night mail has a new route every time.</small><div class="grid">'+btn('Kiosk','coalStore()','small')+btn('Journal','cinderBook()','small sea')+'</div></div>',cinderBook)
}
function dispatchDesk(k){
 const f=coals();if(f.run)return resumeExpress();
 if(coalProgress()<[4,5,7,10][k])return lineDesk();
 const [title,kind,num,tag,rows]=dispatchPlans[k];
 const label=motionLow||!f.auto?'Stop at switches':'Real time';
 modal(title,'<div class="stack"><div class="lineBanner"><img src="cinder/t0.webp" alt=""><span>'+num+' '+kind+'</span></div><p>Choose a track at each switch. Move one level at a time. A red rock costs a heart. Collect '+num+' '+kind+' and arrive with at least one heart.</p><div class="railHelp">'+['LSPM'[k],'H','X',k===3?'B':'N'].map(code=>'<span class="load'+code+'">'+ico(cargoIcons[code])+cargoNames[code]+'</span>').join('')+'</div>'+
 (motionLow?'<small>Reduced motion • Stops at every switch</small>':'<button class="caseLine" onclick="togglePace('+k+')">'+ico('tune')+'<span>'+label+'<small>'+(f.auto?'Choose before the bar empties or keep straight.':'Take your time. Tap to switch pace.')+'</small></span>'+ico('arrow')+'</button>')+
 btn('Depart • '+coalHp()+' hearts','departExpress('+k+')','primary')+btn('All routes','lineDesk()','small')+'</div>',lineDesk)
}
function togglePace(k){coals().auto=!coals().auto;save();dispatchDesk(k)}
function departExpress(k){
 const f=coals();if(f.run||!cinderCoast()||!dispatchPlans[k]||coalProgress()<[4,5,7,10][k])return;
 const rows=k===3?makeNightMail():dispatchPlans[k][4].slice();
 f.run={k,rows,at:0,lane:1,trail:[1],cargo:0,coins:0,note:false,hp:coalHp(),max:coalHp(),lunch:f.lunch,points:0,streak:0,clock:0,auto:!!f.auto&&!motionLow,last:'',delay:0};
 f.lunch=0;save();tone(192,.074,.05);resumeExpress()
}
function expressKey(e){
 const el=$('lineTrack');
 if(!S?.cinder?.run||!el||!over.innerHTML.includes('id="lineTrack"'))return false;
 const k=e.key.toLowerCase();
 if(!['1','2','3','escape','arrowup','arrowdown',' ','enter'].includes(k)||e.target.matches('button')&&[' ','enter'].includes(k))return false;
 e.preventDefault();if(e.repeat)return true;
 if(k==='escape')linePause();
 else{
  const lane=coals().run.lane;
  changeTrack(k==='arrowup'?lane-1:k==='arrowdown'?lane+1:+k?+k-1:lane)
 }
 return true
}
function cancelRide(){delete coals().run;save();lineDesk()}
function linePause(){
 const r=coals().run;if(!r)return;
 save();modal('At the signal','<div class="stack"><h3>'+dispatchPlans[r.k][0]+'</h3><p>Your journey is saved. Leaving the train gives up only this run’s cargo and brass.</p>'+btn('Continue journey','resumeExpress()','primary')+
 (motionLow?'':btn(r.auto?'Stop at every switch':'Try real time','changeLinePace()','sea'))+
 btn('Leave this run','cancelRide()','small')+'</div>',resumeExpress)
}
function changeLinePace(){const r=coals().run;r.auto=!r.auto;r.clock=0;coals().auto=r.auto;save();resumeExpress()}
const railTime=r=>[3.4,2.9,2.6,2.1][r.k];
function changeTrack(n){
 const f=coals(),r=f.run;
 if(!r||n<0||n>2||Math.abs(r.lane-n)>1||r.delay>0||r.at>=r.rows.length)return;
 const row=r.rows[r.at],v=row[n];r.lane=n;r.trail.push(n);r.at++;r.clock=0;
 const collision=v==='X';
 if(collision){r.hp--;r.streak=0;r.last='Rockfall • −1 heart';tone(92,.133,.027,'sawtooth')}
 else{
  r.streak++;r.points+=10*Math.min(5,r.streak);
  if(cargoGoal(v)){r.cargo++;r.points+=100;r.last='+1 '+cargoNames[v].toLowerCase()}
  if(v==='H'){r.last=r.hp<r.max?'Heart restored':'Full steam • +40';if(r.hp===r.max)r.points+=40;r.hp=Math.min(r.max,r.hp+1)}
  if(v==='N'){r.note=true;r.points+=250;r.last='Glass feather • +250';tone(540,.065,.04)}
  if(v!=='N')tone(392+Math.min(r.streak,8)*38,.19,.033,'triangle')
 }
 const tokens=Array.from(row).filter((code,i)=>code==='B'&&(n===i||f.magnet&&Math.abs(i-n)===1)).length;
 r.coins+=tokens;r.points+=tokens*30;
 if(v==='B')r.last='+'+tokens+' brass';else if(tokens)r.last+=' • +'+tokens+' brass';
 r.delay=motionLow?0:1;save();
 if(!r.delay&&(!r.hp||r.at===r.rows.length))return rideComplete();
 linePanel(r)
}
function advanceRail(r,dt){
 if(r.delay>0){
  r.delay=Math.max(0,r.delay-dt/(quick?.49:.83));
  if(!r.delay){
   if(!r.hp||r.at===r.rows.length){rideComplete();return false}
   linePanel(r);save()
  }
 }else if(r.auto&&r.hp&&r.at<r.rows.length){
  r.clock+=dt;if(r.clock>=railTime(r))changeTrack(r.lane)
 }
 return true
}
function rideComplete(){
 const f=coals(),r=f.run;if(!r)return;
 const [title,kind,num,tag]=dispatchPlans[r.k],win=r.cargo>=num&&r.hp>0,fresh=win&&!f[tag],k=r.k;
 delete f.run;
 if(!win){
  save();return modal('Back at the siding','<div class="stack"><div class="lineBanner"><img src="cinder/t0.webp" alt=""><span>'+r.cargo+' / '+num+' '+kind+'</span></div><p>'+(r.hp?'The delivery came up short. Look one switch ahead before moving to an outside track.':'The engine needs repairs. Collect green hearts and steer away from red rockfalls.')+'</p>'+btn('Try again','dispatchDesk('+k+')','primary')+btn('Timetable','lineDesk()','small')+'</div>',lineDesk)
 }
 const coins=r.coins+(f.ending===1?2:0)+(fresh?6:2)+(r.lunch===2?2:0),score=r.points+100*r.hp;
 f.records??={};const best=score>(f.records[k]?.points||0);if(best)f.records[k]={points:score,cargo:r.cargo};
 f[tag]=(f[tag]||0)+1;
 if(r.note)f.notes=(f.notes||0)|(1<<k);
 if(fresh){S.items.prism+=2;healAll()}
 brass(coins);
 const after=fresh&&k<3?()=>arriveRail(k):lineDesk;
 msg(best?'New best • '+title:'Safe arrival','<div class="lineBanner"><img src="cinder/t0.webp" alt=""><span>'+score+' points</span></div><p>'+r.cargo+' '+kind+' delivered • '+coins+' brass'+(r.note?' • Glass feather recovered':'')+'</p>'+(fresh?'<small>Two prism crystals. Your whole crew is rested.</small>':''),after,fresh&&k<3?'Open the doors':'Timetable')
}
function arriveRail(k){
 if(k===0)return coalScene(6,[['Lantern Gorge','One by one the lamps catch. Lights answer from six villages along the track.'],[72,'We can stop at any station you’ve visited now. Just pick one in the Express journal.'],[67,'Do you hear that scratching under the floor?'],[66,'Grandad, that’s coming from the cliff. Those little ones are stranded out there.']],cinderBook,'Find the ledge');
 if(k===1)return coalScene(6,[[66,'Last one aboard. You can put the apples down now. They prefer the seats.',{partner:128}],['The last coach','The door swings open. A man in white has a whole fistful of tickets.'],[71,'Tickets, please. All the way to the top.']],cinderBook,'Check the coach');
 coalScene(7,[[73,'The lines all stop at the ridge. There’s a pencil mark. “Look out the window.”'],[67,'That was her rule. Look out the window before you decide where to stop.'],[71,'Your grandmother drove a fine engine. She never did understand the value of a timetable.']],cinderBook,'Find Silas')
}
function linePanel(r){
 const row=r.rows[r.at],next=r.rows[r.at+1],glide=!!r.delay;
 $('railCargo').textContent=r.cargo+' / '+dispatchPlans[r.k][2]+' '+dispatchPlans[r.k][1];
 $('railNumber').textContent=Math.min(r.at+1,r.rows.length)+' of '+r.rows.length;
 $('railLife').innerHTML=ico('heart')+r.hp+'/'+r.max+' &nbsp; '+ico('coin')+r.coins+(r.note?' &nbsp; '+ico('leaf'):'');
 $('lineResult').textContent=glide||!row?r.last:r.auto?'Switch before the signal':'Choose your track';
 $('lineOrders').innerHTML=[0,1,2].map(i=>{
  const code=row?.[i]||'B',later=next?.[i],locked=glide||!row||Math.abs(i-r.lane)>1;
  return '<button class="load'+code+(r.lane===i?' current':'')+'" '+(locked?'disabled':'onclick="changeTrack('+i+')"')+'><small>'+['Upper','Middle','Lower'][i]+'</small><b>'+ico(cargoIcons[code])+cargoNames[code]+'</b><span>'+(later?'Next • '+cargoNames[later]:'Finish')+'</span></button>'
 }).join('')
}
function resumeExpress(){
 const r=S?.cinder?.run;if(!r||!cinderCoast()||B)return;
 if(!r.hp||r.at>=r.rows.length)return rideComplete();
 if(motionLow){r.delay=0;r.auto=false}
 clearToast();stopStick();path=[];onArrival=null;targetTile=null;focusOverlay(true);keys.clear();esc=linePause;
 over.innerHTML='<section class="fill expressRun" role="dialog" aria-label="Glassbird Express"><canvas id="lineTrack" class="fill" aria-label="Three tracks through the gorge"></canvas><div class="railHead"><div><small>Glassbird Express &nbsp; • &nbsp; <span id="railNumber"></span></small><b>'+dispatchPlans[r.k][0]+'</b></div><button class="reefRound" aria-label="Pause the train" onclick="linePause()">'+ico('pauseTrain')+'</button></div><div class="railBoard"><div class="railStat"><span id="railCargo"></span><span id="railLife"></span></div><div class="railSignal"><i id="railClock"></i></div><div id="lineResult" role="status"></div><div id="lineOrders"></div></div></section>';
 linePanel(r);
 const canvas=$('lineTrack');if(!canvas.addEventListener||typeof requestAnimationFrame!=='function')return;
 const ctx=canvas.getContext('2d');let prev=performance.now(),started=false,prior='';
 const preload=['cinder/pass.webp','cinder/t0.webp','cinder/t1.webp','cinder/t2.webp'];if(r.k===1)preload.push(...[124,128,130].map(wildlingSrc));for(let src of preload)seaImage(src);
 canvas.addEventListener('pointerdown',e=>{
  if(!r.scale||r.delay)return;
  const v=e.clientY-canvas.getBoundingClientRect().top;
  const track=Math.round((v-r.scale.y)/r.scale.gap);
  if(Math.abs(v-r.scale.y-track*r.scale.gap)<r.scale.gap*.48)changeTrack(track)
 });
 function frame(t){
  if(canvas!==$('lineTrack')||r!==S?.cinder?.run)return;
  const dt=Math.min(.1,(t-prev)/1000);prev=t;
  started=started||preload.every(k=>seaImage(k).complete);
  if(started&&!document.hidden&&!advanceRail(r,dt))return;
  const signature=started+'-'+r.at+'-'+canvas.clientWidth+'-'+canvas.clientHeight;
  if(!motionLow||signature!==prior||!started){
   drawPass(ctx,canvas,r,motionLow?0:t/1000);
   if(r.auto||signature!==prior)$('railClock').style.transform='scaleX('+(r.auto?1-r.clock/railTime(r):r.at/r.rows.length)+')';
   prior=signature
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}

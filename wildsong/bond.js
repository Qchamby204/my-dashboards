'use strict';
// Befriending happens in the arena with the creature you are looking at. The
// question, the reaction and the walk over to your side share one stage.
const bondScene=(()=>{
 const live=()=>typeof document!=='undefined'&&!!document.body?.animate&&!motionLow;
 const pace=ms=>new Promise(ok=>setTimeout(ok,quick?ms*.4:ms));
 let idle=null;
 // What the creature does while it waits for you, one gesture per temperament.
 const gestures={
  space:[{translate:'0 0'},{translate:'9% 0',scale:'.95',offset:.4},{translate:'9% 0',scale:'.95',offset:.75},{translate:'0 0'}],
  roll:[{translate:'0 0',rotate:'0deg'},{translate:'-5% 1%',rotate:'-7deg',offset:.3},{translate:'3% 0',rotate:'4deg',offset:.6},{translate:'0 0',rotate:'0deg'}],
  crumb:[{translate:'0 0'},{translate:'-4% -9%',offset:.18},{translate:'-7% 0',offset:.34},{translate:'-10% -8%',offset:.52},{translate:'-12% 0',offset:.7},{translate:'0 0'}],
  compass:[{rotate:'0deg'},{rotate:'-8deg',offset:.3},{rotate:'8deg',offset:.7},{rotate:'0deg'}],
  race:[{translate:'0 0'},{translate:'5% 2%',scale:'1.05 .92',offset:.3},{translate:'-13% -2%',offset:.5},{translate:'0 0'}],
  map:[{translate:'0 0'},{translate:'-7% 0',rotate:'-4deg',offset:.25},{translate:'-3% 0',rotate:'2deg',offset:.45},{translate:'-7% 0',rotate:'-4deg',offset:.65},{translate:'0 0',rotate:'0deg'}]
 };
 function stage(){
  idle?.cancel?.();idle=null;
  const box=over.querySelector?.('.modal');
  if(!box?.classList?.add||!$('enemy')?.animate)return;
  box.classList.add('trustLive');over.classList.add('trustStage');
  if(!motionLow&&duetDraft)idle=$('enemy').animate(gestures[duetDraft.answer.id],{duration:2300,iterations:Infinity,easing:'ease-in-out'})
 }
 const open=openWildDuet,settle=resolveDuet,shut=closeUI;
 openWildDuet=function(){open();if(duetDraft&&over.innerHTML.includes('id="trustHint"'))stage()};
 closeUI=function(...a){
  idle?.cancel?.();idle=null;over.classList?.remove?.('trustStage');
  return shut(...a)
 };
 function hearts(el,n){
  if(!$('field')?.append)return;
  const field=$('field'),f=field.getBoundingClientRect(),r=el.getBoundingClientRect();
  for(let j=0;j<n;j++){
   const h=document.createElement('i');h.className='bondHeart';h.innerHTML='<svg viewBox="0 0 24 22"><path d="M12 21C2 13 1 8 3 4.500C6 0 11 1 12 6c1-5 6-6 9-1.500C23 8 22 13 12 21z"/></svg>';
   h.style.cssText='left:'+(r.left-f.left+r.width*(.2+.6*rd(j,3)))+'px;top:'+(r.top-f.top+r.height*(.15+.4*rd(3,j)))+'px;animation-delay:'+j*90+'ms;--drift:'+((rd(j,8)-.5)*70)+'px';
   field.append(h);setTimeout(()=>h.remove(),1500+j*90)
  }
 }
 resolveDuet=async function(reply){
  const fight=B,ok=await settle(reply);
  if(!ok||B!==fight||!live()||!$('enemy')?.animate)return ok;
  const foe=$('enemy'),pal=$('friend'),a=foe.getBoundingClientRect(),b=pal.getBoundingClientRect();
  // It crosses the arena in three hops and settles beside your partner.
  const dx=b.left+b.width*.72-(a.left+a.width*.5),dy=b.bottom-a.bottom,hops=[];
  for(let j=0;j<=6;j++){const q=j/6;hops.push({translate:dx*q+'px '+(dy*q-(j%2?a.height*.2:0))+'px',scale:String(1+q*.08),offset:q})}
  tell(name(opponent())+' comes over to '+name(ally())+'.');
  hearts(foe,5);battleSfx.settle();
  foe.animate(hops,{duration:quick?420:1050,easing:'linear',fill:'forwards'});
  await pace(1060);
  pal.animate([{translate:'0 0'},{translate:'0 -7%',offset:.4},{translate:'0 0'}],{duration:380,iterations:2});
  hearts(pal,6);cry(opponent().id);await pace(760);
  if(B===fight)await joined(opponent());
  return ok
 };
 // A full-screen beat before any form or number. Tap to move on.
 async function joined(m){
  if(!live()||!$('game')?.append)return;
  const el=document.createElement('div'),t=affinity[m.id];
  el.className='bondJoin fill';el.style.setProperty('--ink',accents[t]);el.style.setProperty('--deep',cols[t]);
  el.innerHTML='<div class="bondRays"></div><img alt="" src="'+wildlingSrc(m.id)+'"'+(m.glow?' class="prismatic"':'')+'><div class="bondName"><small>New friend</small><h2>'+names[m.id]+'</h2><p>'+types[t]+'</p></div>';
  $('game').append(el);
  try{battleSfx.rise()}catch{}
  await new Promise(ok=>{
   const done=()=>{clearTimeout(timer);el.removeEventListener('pointerdown',early);removeEventListener('keydown',done);ok()};
   const born=performance.now(),early=()=>{if(performance.now()-born>350)done()};
   const timer=setTimeout(done,quick?800:2400);
   el.addEventListener('pointerdown',early);addEventListener('keydown',done,{once:true})
  });
  el.classList.add('leaving');setTimeout(()=>el.remove(),260)
 }
 return {stage,joined}
})();

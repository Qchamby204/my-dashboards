'use strict';
// Body motion is independent of the travel, recoil and camera tracks.
// A grounded animal keeps its feet on the contact plane. Lifted animals
// can bank and change altitude. The field still owns every battle timer.
const battlePresence=(()=>{
 const step={
  sprout:'skip',bound:'skip',antlers:'weight',anchor:'weight',
  sneeze:'skip',flare:'skip',caldera:'weight',dart:'pounce',
  ripple:'tide',surf:'tide',dive:'wing',wisp:'drift',gleam:'drift'
 };
 const lengths=[0,3240,3690,4590,3100,3840,4490,2900,3660,4310];
 const direction=n=>n===1||n===2||n===3?'stamp':n===4||n===7?'bow':'roar';
 function cels(id,own){
  // The original portrait stays in place until the entire hand-drawn
  // sequence is available. A missing sheet never blanks out a fighter.
  if(!(id>=1&&id<=9)||motionLow)return '';
  return '<span aria-hidden="true" class="restWindow '+direction(id)+(own?' faceRight':'')+'" style="--period:'+lengths[id]+'ms"><span class="restAperture"><img src="presence/'+id+'.webp" alt="" draggable="false" class="restFrames" decoding="async"></span></span>'
 }
 function body(id,own,html){
  const gait=id<=9?'keyed':step[strideFor(id)]||'weight';
  const length=lengths[id]||((id*83)%850+(gait==='wing'?2400:gait==='skip'?2900:gait==='pounce'?2640:3430));
  const delay=((own?0:1220)+id*97%770);
  const t=affinity[id];
  return '<div class="bodyTrack" data-gait="'+gait+'" data-aura="'+t+'" style="--beat:'+length+'ms;--phase:-'+delay+'ms;--side:'+(own?1:-1)+';--tint:'+accents[t]+'">'+html+'</div>'
 }
 // Contact dust belongs to the ground, not the travelling actor. It
 // disperses opposite the motion and outlasts the foot by a few frames.
 function print(el,id,sign,heavy,delay=0){
  if(quick||motionLow||!el?.querySelector?.('.bodyTrack')?.isConnected)return;
  const t=affinity[id],ink=accents[t];
  const puff=document.createElement('span');
  puff.className='footBurst';puff.setAttribute('aria-hidden','true');
  const left=sign>0?36:64;
  const rays=heavy?8:5;
  for(let i=0;i<rays;i++){
   const chip=document.createElement('i');
   const v=rd(id,i),f=rd(i+41,id);
   const x=(14+v*31)*sign+(i%2?-6:6),height=(2+f*9)*(heavy?1.5:1);
   chip.style.cssText='--dx:'+x.toFixed(1)+'%;--rise:-'+height.toFixed(1)+'%;--rest:'+(v*5-2).toFixed(1)+'%;--chip:'+(i%3===1?ink:i%3?'#82603d':'#fff3cf')+';--diameter:'+(1.2+v*2.6).toFixed(1)+'%;--speed:'+(260+Math.round(f*150))+'ms;--start:'+(delay+i*9)+'ms;--roll:'+(sign*(245+i*19))+'deg';
   puff.append(chip)
  }
  puff.style.left=(left-50)+'%';
  el.append(puff);
  setTimeout(()=>puff.remove(),delay+540)
 }
 document.addEventListener?.('load',event=>{
  const img=event.target;
  if(!img?.classList?.contains?.('restFrames')||!img.naturalWidth||!img.isConnected||motionLow)return;
  img.closest('.actor,.petHero')?.classList.add('restDrawn')
 },true);
 return {cels,body,print}
})();

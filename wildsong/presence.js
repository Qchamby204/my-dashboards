'use strict';
// Body motion is independent of the travel, recoil and camera tracks.
// A grounded animal keeps its feet on the contact plane. Lifted animals
// can bank and change altitude. The field still owns every battle timer.
const battlePresence=(()=>{
 // The same cel order and exposure times drive CSS and canvas. Each number
 // ends one exposure, as a percentage of the complete cycle. The first
 // and last pause connect without jumping from pose three to pose zero.
 const poses=[0,1,2,3,2,1,0],stops={
  Roar: [23,28,32,47,51,57,100],
  Stamp:[19,25,33,43,49,56,100],
  Bow:  [14,30,38,48,55,66,100],
  Glide:[10,23,36,52,65,78,100],
  Beat: [12,19,28,39,47,59,100]
 };
 // Match the feet and shadows to the animal, independently of its moves.
 // For example, the electric bees hover while the electric bison stamp.
 const gaitOf=[];
 for(const [gait,ids] of Object.entries({
  wing:[10,11,26,27,45,47,58,59,60,61,62,63,70,71,72,79,80,81,100,101,102,105,109,110,111,117,118,135,136,146,147,148,149,150,151,152,153,202,203,204,205,210,211,212,213,214,215,216,217,220,221,228,229,230,250,251],
  tide:[20,21,43,64,65,66,88,89,90,97,98,99,114,115,116,121,122,158,159,160,161,170,171,172,173,234,235,236,258,259,260],
  drift:[32,33,42,46,94,95,96,139,140,243,244,245,264,265,266],
  skip:[12,14,16,22,24,28,30,34,36,38,40,55,56,67,73,76,82,83,85,91,103,106,113,119,124,126,130,133,137,142,143,154,162,166,174,178,182,186,190,191,192,194,195,196,198,206,207,218,225,231,237,240,246,249,252,253,254,255,261,267,270,273],
  pounce:[13,17,31,39,41,74,86,87,104,125,127,138,144,145,175,176,177,187,188,189,193,197,199,200,201,208,209,226,227,248,256,268,269,274,275]
 }))for(const id of ids)gaitOf[id]=gait;
 // Stance, gesture and timing for the starters and legends.
 // The brighter form can open its wings or issue a challenge more often.
 const special={
  1:['keyed','Stamp',3240],2:['keyed','Stamp',3690],3:['keyed','Stamp',4590,3770],
  4:['keyed','Bow',3100],5:['keyed','Roar',3840],6:['keyed','Roar',4490,3440],
  7:['keyed','Bow',2900],8:['keyed','Roar',3660],9:['keyed','Roar',4310,3610],
  49:['weight','Glide',4210,3360], 50:['tide','Glide',4870,3920],
  51:['tide','Beat',3100,2470], 52:['weight','Stamp',3660,2850],
  53:['pounce','Bow',3420,2630], 54:['drift','Glide',4070,3350],
  123:['tide','Glide',4620,3840], 132:['wing','Beat',2810,2240],
  141:['weight','Stamp',4780,4020], 276:['weight','Roar',3940,3170],
  277:['tide','Glide',4160,2990], 278:['wing','Roar',3540,2880],
  279:['weight','Glide',3710,3150], 280:['weight','Stamp',3320,2580],
  281:['wing','Glide',3690,3010], 282:['weight','Roar',4320,3370]
 };
 const gait=id=>special[id]?.[0]||gaitOf[id]||'weight';
 const tempo={weight:3260,wing:2090,tide:2790,drift:2960,skip:2160,pounce:2390};
 const gesture={weight:'Stamp',wing:'Beat',tide:'Glide',drift:'Glide',skip:'Bow',pounce:'Roar'};
 const cycle=id=>special[id]?.[1]||gesture[gait(id)];
 const period=(id,crowned=false)=>special[id]?.[crowned?3:2]||special[id]?.[2]||tempo[gait(id)]+(id*83)%850;
 const thresholds=id=>stops[cycle(id)];
 function frame(id,elapsedMs,crowned=false){
  if(motionLow)return 0;
  const duration=period(id,crowned),t=100*(elapsedMs%duration)/duration;
  return poses[thresholds(id).findIndex(end=>t<end)]||0
 }
 function cels(id,own,crowned=false){
  // The original portrait stays in place until the entire hand-drawn
  // sequence is available. A missing sheet never blanks out a fighter.
  if(motionLow||!Number.isInteger(id)||id<1||id>speciesTotal||(crowned&&!special[id]?.[3]))return '';
  const sequence=cycle(id);
  const classes='restWindow '+sequence.toLowerCase()+(own?' faceRight':'')+(crowned?' crownedFrames':'');
  const src='presence/'+id+(crowned?'-crown':'')+'.webp';
  return `<span aria-hidden="true" class="${classes}" style="--period:${period(id,crowned)}ms;--sequence:rest${sequence}"><span class="restAperture"><img src="${src}" alt="" draggable="false" class="restFrames" decoding="async"></span></span>`
 }
 function body(id,own,html){
  const length=period(id);
  const delay=((own?0:1220)+id*97%770);
  const t=affinity[id];
  return '<div class="bodyTrack" data-gait="'+gait(id)+'" data-aura="'+t+'" style="--beat:'+length+'ms;--phase:-'+delay+'ms;--side:'+(own?1:-1)+';--tint:'+accents[t]+'">'+html+'</div>'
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
  if(!img?.classList?.contains?.('restFrames')||!img.isConnected||motionLow)return;
  if(!img.naturalWidth||img.naturalWidth!==img.naturalHeight||img.naturalWidth%2)return;
  const host=img.closest('.actor,.petHero,.ccActor,.celHost');
  host?.classList.add(img.closest('.crownedFrames')?'crownDrawn':'restDrawn')
 },true);
 return {cels,body,print,period,thresholds,frame,gait}
})();

// Keep the standard and transformed drawings separate. A late image load
// should never put a transformed fighter back into its ordinary colours.
function surgeCels(id,own){
 if(motionLow)return '';
 const facing=own?' toRight':'';
 return '<img alt="" class="surgeCoil'+facing+'" src="'+coilArt(id,true)+'">'+
  '<img alt="" class="surgeAttack'+facing+'" src="'+attackArt(id,true)+'">'
}
function surgeActive(actor){
 return !!(actor?.classList?.contains?.('sunCrown')||actor?.classList?.contains?.('mythRaised')||
  actor?.matches?.('#field.mythAwake #enemy .ccActor'))
}
// Exhibitions don't install an active campaign battle. Each side can change
// independently, including two opponents of the same species.
function exhibitionFigure(id,own,alternate=false){
 const m={id};
 const art=mythicArt(id)?crownFigure(m,own,alternate):
  alternate&&finalStarter(id)?risenFigure(m,own):standingFigure(m,own);
 return '<div class="fightShadow" aria-hidden="true"></div><div class="fightTravel">'+battlePresence.body(id,own,art)+'</div>'
}

'use strict';
// Painted-cel articulation. Stitch adjacent source bands with a continuous
// affine map rather than scaling the complete sprite. Feet stay on the
// contact line, upper silhouettes flex, and flight has separate wing tips.
// This layer changes pixels only: it does not own collision or battle time.
const creatureMotion=(()=>{
 const tau=2*Math.PI,active=new Map();let pending=false,last=0,watcher=null,watching=false;
 // Static, exact source-band geometry is shared by every sprite.
 const bands=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const bodyCore=bands(12,u=>Math.sin(Math.PI*u)),wingTips=bands(14,u=>Math.abs(2*u-1)**1.65);
 const cuff=.82,personBands=(n,m)=>bands(n,u=>{u*=m;return [Math.sin(Math.PI*u),Math.sin(Math.PI*u*1.5)]});
 const standingBands=personBands(12,1),torsoBands=personBands(10,cuff);
 const flexByGait={weight:.019,keyed:.027,skip:.044,pounce:.046,tide:.061,drift:.046};
 const bendByGait={weight:.022,keyed:.026,skip:.035,pounce:.04,tide:.022,drift:.027};
 // The observer is optional on older engines. It avoids forcing layout
 // twice for each rig every animation frame, including hidden forms.
 const visible=new Map();
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries){if(visible.has(entry.target))visible.set(entry.target,entry.isIntersecting)}
  schedule();
 }):null;
 document.addEventListener?.('visibilitychange',()=>schedule());
 const low=()=>typeof motionLow!=='undefined'&&motionLow;
 function strip(z,im,sx,sy,sw,sh,x,y,w,h,vertical,shape,count=12){
  // Compute shared boundaries once. The tiny overlap avoids hairline
  // seams from subpixel sampling without leaving gaps in the silhouette.
  if(!z.transform||!z.save||!z.restore){z.drawImage(im,sx,sy,sw,sh,x,y,w,h);return}
  // Only the transform changes between bands. Real Canvas 2D can keep
  // the rest of its state intact, avoiding a full save/restore per strip.
  // Compose with the caller's DPR, mirror, rotation and translation exactly.
  const base=z.getTransform&&z.setTransform?z.getTransform():null;
  const {a:A,b:B,c:C,d:D,e:E,f:F}=base||{};
  const apply=(a,b,c,d,e,f)=>base?
   z.setTransform(A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,A*e+C*f+E,B*e+D*f+F):
   z.transform(a,b,c,d,e,f);
  let a=shape(0,0);
  try{for(let i=0;i<count;i++){
   const m=i/count,n=(i+1)/count,b=shape(n,i+1),f=n-m;
   if(!base)z.save();
   if(vertical){
    const dx=w*f+b[0]-a[0],dy=b[1]-a[1];
    apply(dx/(w*f),dy/(w*f),0,1,x+w*m+a[0],y+a[1]);
    const over=i<count-1?Math.min(.28,w*f*.05):0;
    z.drawImage(im,sx+sw*m,sy,sw*f+over*sw/w,sh,0,0,w*f+over,h)
   }else{
    const dx=b[0]-a[0],dy=h*f+b[1]-a[1];
    apply(1,0,dx/(h*f),dy/(h*f),x+a[0],y+h*m+a[1]);
    const over=i<count-1?Math.min(.26,h*f*.045):0;
    z.drawImage(im,sx,sy+sh*m,sw,sh*f+over*sh/h,0,0,w,h*f+over)
   }
   if(!base)z.restore();a=b
  }}finally{if(base)z.setTransform(A,B,C,D,E,F)}
 }
 function draw(z,im,sx,sy,sw,sh,x,y,w,h,id,t,pose='idle',strength=1){
  if(low()||!t||w<18||h<18||!z?.drawImage||typeof battlePresence==='undefined'){
   z.drawImage(im,sx,sy,sw,sh,x,y,w,h);return
  }
  const gait=battlePresence.gait(id),period=battlePresence.period(id),p=t/period*tau+(id%19)*.53;
  const exert=pose==='strike'?1.65:pose==='coil'?1.25:1;
  const a=strength*exert,sinP=Math.sin(p);
  if(gait==='wing'){
   strip(z,im,sx,sy,sw,sh,x,y,w,h,true,(u,j)=>{
    const wing=2*u-1,tip=wingTips[j];
    return [w*.012*a*wing*sinP,h*a*(.044*tip*Math.sin(p*1.65-wing*.48)-.013*sinP)]
   },14);return
  }
  // The contact plane is invariant at u=1. Long-bodied creatures
  // undulate through a travelling wave; quadrupeds compress their torso;
  // ghosts flex through their entire silhouette, not a rigid hover.
  const flex=flexByGait[gait]||.03,bend=bendByGait[gait]||.028;
  strip(z,im,sx,sy,sw,sh,x,y,w,h,false,(u,j)=>{
   const anchored=1-u,core=bodyCore[j],wave=Math.sin(p*1.28-u*(gait==='tide'?tau:2.55));
   const dx=w*a*flex*(.58*anchored*Math.sin(p-u*.7)+.62*core*wave);
   const dy=h*a*bend*anchored*(.8*sinP+.2*Math.sin(p-u*4.5));
   return [dx,dy]
  },12)
 }
 function person(z,im,x,y,w,h,t,id,pace=0,stride=0){
  const sw=im.naturalWidth,sh=im.naturalHeight;
  if(low()||w<16||h<27||!t){z.drawImage(im,x-w*.5,y-h,w,h);return true}
  const phi=t*.0024+id*.67,swing=Math.sin(stride)*pace,sinPhi=Math.sin(phi),lean=Math.sin(phi-.7),lift=Math.abs(swing);
  // A chest inhale, shoulder counter-shift and a planted pelvis;
  // cloth and hair lag the step. The lower stride tapers to the cuffs.
  const shape=(u,band)=>{
   const top=1-u,body=band[0]*sinPhi;
   const dx=w*(.022*top*lean+.014*body+.040*swing*band[1]*top);
   const dy=h*(.012*top*sinPhi+.022*pace*top*lift);
   return [dx,dy]
  };
  if(pace>.03&&!low()){
   // The articulated cuff is separate from the torso. One boot lifts
   // on each half cycle while the other stays on the contact plane.
   // Long coats finish at the same shared seam without a hard cut.
   const top=sh*cuff,base=shape(cuff,torsoBands[10]),half=w*.5;
   strip(z,im,0,0,sw,top,x-half,y-h,w,h*cuff,false,(u,j)=>shape(u*cuff,torsoBands[j]),10);
   for(const sign of [-1,1]){
    const foot=Math.max(0,swing*sign),left=sign<0?0:sw*.5;
    strip(z,im,left,top,sw*.5,sh-top,x-half+(sign<0?0:half),y-h*(1-cuff),half,h*(1-cuff),false,u=>{
     const ease=u*u*(3-2*u);
     return [base[0]*(1-ease)+w*.022*sign*swing*ease,base[1]*(1-ease)-h*.047*foot*ease]
    },4)
   }
  }else strip(z,im,0,0,sw,sh,x-w*.5,y-h,w,h,false,(u,j)=>shape(u,standingBands[j]),12);
  return true
 }
 function mount(img,id,crowned){
  if(low()||typeof requestAnimationFrame!=='function'||!img?.parentElement?.append||!img.naturalWidth)return;
  const box=img.parentElement;if(active.has(img))return;
  const cv=document.createElement('canvas');if(!cv?.classList)return;
  // Hidden alternate forms keep their CSS sheet, but need no backing
  // surface until their first actual articulated frame.
  cv.width=cv.height=0;
  const z=cv.getContext?.('2d');if(!z?.clearRect)return;
  cv.className='motionRig';cv.setAttribute('aria-hidden','true');box.append(cv);
  active.set(img,{cv,z,box,id,crowned});
  if(observer&&!visible.has(box)){visible.set(box,null);observer.observe(box)}
  schedule()
 }
 function release(im,cv,box){
   active.delete(im);
   if(![...active.values()].some(other=>other.box===box)){observer?.unobserve(box);visible.delete(box)}
   box.classList.remove('motionRigReady');
   // Release backing storage promptly rather than waiting for GC.
   cv.width=cv.height=0;cv.remove?.()
 }
 function prune(){
  for(const [im,{cv,box}] of active)if(!im.isConnected||!cv.isConnected)release(im,cv,box)
 }
 function anyVisible(){
  for(const shown of visible.values())if(shown!==false)return true;
  return false
 }
 function schedule(){
  // A sleeping chain still has to release detached rigs. Observe only
  // child-list changes while asleep; intersection changes wake it.
  // Older engines without both observers keep the original polling path.
  const sleep=observer&&typeof MutationObserver==='function'&&document.body&&
   (document.hidden||!anyVisible());
  if(!active.size||sleep){
   last=0;
   if(active.size&&!watching){
    watcher??=new MutationObserver(()=>{prune();schedule()});
    watcher.observe(document.body,{childList:true,subtree:true});watching=true
   }else if(!active.size&&watching){watcher.disconnect();watching=false}
   return
  }
  if(watching){watcher.disconnect();watching=false}
  if(!pending){pending=true;requestAnimationFrame(tick)}
 }
 function tick(t){
  pending=false;
  if(t-last<30){schedule();return}last=t;
  for(const [im,r] of active){
   const {cv,z,box,id,crowned}=r;
   if(!im.isConnected||!cv.isConnected){release(im,cv,box);continue}
   if(low()||document.hidden){box.classList.remove('motionRigReady');continue}
   // Hidden alternate forms and inactive pages never draw. The CSS
   // exposure remains available if the canvas cannot produce a frame.
   const shown=observer?visible.get(box):null;
   if(shown===false||(shown==null&&(!box.getClientRects?.().length||box.clientWidth===0)))continue;
   const actor=im.closest('.actor'),fighter=actor?.closest('.fighter');
   if(actor?.classList.contains('coiling')||actor?.classList.contains('strike')||fighter?.classList.contains('castingFirst'))continue;
   const braced=actor?.classList.contains('braced'),anticipate=actor?.classList.contains('anticipate')||im.closest('.winding');
   const local=t+id*97,frame=braced?2:anticipate?(ascendantArt.has(id)?2:1):battlePresence.frame(id,local,crowned);
   const size=im.naturalWidth/2;
   if(!size)continue;
   if(!cv.width)cv.width=cv.height=320;
   z.clearRect(0,0,cv.width,cv.height);
   draw(z,im,(frame%2)*size,(frame>>1)*size,size,size,0,0,cv.width,cv.height,id,local,anticipate?'coil':'idle',braced?.25:1);
   box.classList.add('motionRigReady')
  }
  schedule()
 }
 // Ordinary attacks still use their independently painted key poses.
 // Add an anatomy-specific compress/release/follow-through track without
 // replacing the actor travel transform, mirror, or reduced-motion mode.
 function accent(img,id,duration,coil=false){
  if(low()||!img?.animate)return;
  const g=battlePresence.gait(id),wing=g==='wing',fluid=['tide','drift'].includes(g);
  const wide=wing?1.065:fluid?1.045:1.025,flat=wing?.98:fluid?.955:.928;
  img.animate(coil?[{scale:'1 1'},{scale:wide+' '+flat,offset:.72},{scale:'1.015 .98'}]:
   [{scale:wide+' '+flat},{scale:(1/wide)+' '+(1+(1-flat)*.9),offset:.29},{scale:'1.028 .98',offset:.63},{scale:'1 1'}],
   {duration:Math.max(65,duration),easing:'ease-out'})
 }
 return {draw,person,mount,accent}
})();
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
  const exposure=poses[thresholds(id).findIndex(end=>t<end)]||0;
  return ascendantArt.has(id)&&exposure===3?2:exposure
 }
 function cels(id,own,crowned=false){
  // The original portrait stays in place until the entire hand-drawn
  // sequence is available. A missing sheet never blanks out a fighter.
  if(motionLow||!Number.isInteger(id)||id<1||id>speciesTotal||(crowned&&!special[id]?.[3]))return '';
  const sequence=cycle(id);
  const classes='restWindow '+sequence.toLowerCase()+(own?' faceRight':'')+(crowned?' crownedFrames':'');
  const src='presence/'+id+(crowned?'-crown':'')+'.webp';
  return `<span aria-hidden="true" class="${classes}" style="--period:${period(id,crowned)}ms;--sequence:rest${sequence}${ascendantArt.has(id)?';--idle-sequence:ascRest'+sequence:''}"><span class="restAperture"><img src="${src}" alt="" draggable="false" class="restFrames" data-species="${id}" data-crowned="${crowned?1:0}" decoding="async"></span></span>`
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
  host?.classList.add(img.closest('.crownedFrames')?'crownDrawn':'restDrawn');
  const id=Number(img.dataset?.species);if(id>0)creatureMotion.mount(img,id,img.dataset.crowned==='1')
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

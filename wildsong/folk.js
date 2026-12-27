'use strict';
// How this phone is coping, shown in Settings. It stays on the phone.
const speedNotes=globalThis.speedNotes=(()=>{
 const key='ws.speed';let o={};try{o=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const keep=()=>{try{localStorage.setItem(key,JSON.stringify(o))}catch{}};
 const time=(k,f)=>function(...a){const t=performance.now();try{return f.apply(this,a)}finally{const n=performance.now()-t;if(n>30){o[k]=Math.max(Math.round(n),Math.round((o[k]||0)*.8));keep()}}};
 return {time,frame(k,ms,sharp){o[k]=Math.min(120,Math.round(1000/ms));o[k+'Sharp']=+sharp.toFixed(2);keep()},
  text(){const p=[];if(o.map)p.push('Map '+o.map+' fps at '+o.mapSharp+'x');if(o.battle)p.push('Battle '+o.battle+' fps at '+o.battleSharp+'x');if(o.arrive)p.push('Longest arrival '+o.arrive+' ms');if(o.fight)p.push('Longest battle start '+o.fight+' ms');
   return p.length?'<section class="offlineRow"><div><strong>Speed on this device</strong><small>'+p.join(' · ')+'</small></div></section>':''}}
})();
// Draw the field at the screen's own sharpness. If a phone cannot keep pace
// while walking, step down once or twice and remember it.
let fieldSharp=(()=>{try{return Math.min(2,Math.max(1.5,Number(localStorage.getItem('ws.sharp3'))||2))}catch{return 2}})();
// The people of the islands, drawn to match the creatures and the title
// painting: eight poses each, cut from one sheet per person. Anyone not in
// the list keeps the earlier drawings, so a new sheet only has to be added.
const folkArt=(()=>{
 const FOLK=new Set([4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,85,86,87,88,89,90,91,92,93]);
 const V=wildfrontVisual,old={hero:V.hero,pose:V.fieldPose,person:V.fieldPerson,url:V.fieldPersonUrl};
 const views=['front','side','back','side'],met=new WeakMap();
 const get=(id,pose)=>islandDrawing(id+'-'+pose,'folk');
 const has=id=>FOLK.has(id);
 V.hero=(k,step)=>get('hero',k*3+step)||old.hero(k,step);
 V.warmHero=()=>{for(let i=0;i<9;i++)get('hero',i)};
 V.fieldPersonUrl=(id,facing=0)=>has(id)?'folk/'+id+'-'+views[facing]+'.webp':old.url(id,facing);
 V.fieldPerson=(id,facing=0)=>has(id)&&(get(id,views[facing])||get(id,'front'))||old.person(id,facing);
 // Contact, passing, contact, passing. From the front and back the two
 // contacts lead with opposite boots.
 V.fieldPose=(id,facing=0,pace=0,stride=0,p,t)=>{
  if(!has(id))return old.pose(id,facing,pace,stride,p,t);
  const view=views[facing],rest=get(id,view);
  if(motionLow||quick)return rest||old.pose(id,facing,pace,stride,p,t);
  if(pace>.035){
   const s=Math.sin(stride);
   const step=Math.abs(s)>.45?get(id,view+(view==='side'||s>0?'-step':'-step2')):view==='side'?get(id,'side-pass'):rest;
   return step||rest||old.pose(id,facing,pace,stride,p,t)
  }
  // A wave when you come close, once per visit.
  if(p&&t&&facing===0&&typeof tx==='number'&&!p.roadWatch&&!p.challenge){
   const d=Math.hypot(tx-p.x,ty-p.y);let m=met.get(p);
   if(d>4.2)met.delete(p);
   else if(d<2.3){
    if(!m)met.set(p,m=t);
    if(t-m>160&&t-m<1500){const wave=get(id,'hail');if(wave)return wave}
   }
  }
  return rest||old.pose(id,facing,pace,stride,p,t)
 };
 // The new drawings carry their own light and outline.
 if(typeof lumen!=='undefined'){
  const dress=lumen.dress;
  lumen.dress=(im,w,h,hero)=>im?.src?.includes('/folk/')?{im,w,h,pad:0}:dress(im,w,h,hero)
 }

 // Painted birds: standing, pecking, taking off. One species per island.
 const cell=96,flockArt=()=>islandDrawing('birds','folk');
 function bird(x,y,s,wing,air,flip){
  const im=flockArt();if(!im)return false;
  const pose=air?2:wing>.32?1:S.i===6?1:0,size=s*(air?.84:.6);
  if(!air){c.fillStyle='#1b1c4440';c.beginPath();c.ellipse(x,y+s*.01,size*.32,size*.08,0,0,7);c.fill()}
  c.save();c.translate(x,y);c.scale(-flip,1);
  if(air){c.rotate(-.12);c.scale(1,.66+.34*Math.abs(wing))}
  c.drawImage(im,pose*cell,S.i*cell,cell,cell,-size/2,-size*(air?.6:.97),size,size);c.restore();
  return true
 }
 // Open a soft window in a drawing that stands in front of the traveller,
 // rather than fading the whole tree away.
 let pane=null;
 function peek(im,x,y,w,h,strength,hx,hy,u,mirrored){
  if(typeof document==='undefined'||!(w>4&&h>4))return false;
  const k=Math.min(2,dpr),pw=Math.ceil(w*k),ph=Math.ceil(h*k);
  if(pw*ph>2.4e6)return false;
  pane??=document.createElement('canvas');
  if(pane.width<pw||pane.height<ph){pane.width=Math.max(pane.width,pw);pane.height=Math.max(pane.height,ph)}
  const z=pane.getContext('2d');if(!z)return false;
  z.setTransform(1,0,0,1,0,0);z.globalCompositeOperation='source-over';z.clearRect(0,0,pw+1,ph+1);
  z.drawImage(im,0,0,pw,ph);
  const cx=((mirrored?2*x-hx:hx)-x+w/2)*k,cy=(hy-y+h)*k,r=u*1.75*k;
  const g=z.createRadialGradient(cx,cy,r*.38,cx,cy,r),a=Math.min(.94,strength*1.15);
  g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.55,'rgba(0,0,0,'+a*.72+')');g.addColorStop(1,'rgba(0,0,0,0)');
  z.globalCompositeOperation='destination-out';z.fillStyle=g;z.fillRect(0,0,pw,ph);
  c.drawImage(pane,0,0,pw,ph,x-w/2,y-h,w,h);
  return true
 }
 let last=0,gaps=[],tried=null,firm=false,steady=false;
 function pace(t){
  const gap=t-last;last=t;
  if(!clock||gap<=0||gap>250)return;
  gaps.push(gap);if(gaps.length<70)return;
  gaps.sort((a,b)=>a-b);const mid=gaps[35];steady=mid<18.5&&gaps[62]<25;gaps=[];
  speedNotes.frame('map',mid,fieldSharp);
  const set=v=>{fieldSharp=v;try{localStorage.setItem('ws.sharp3',v)}catch{}sizeMap()};
  // A step down has to earn its keep. If frames stay as long as before, the
  // phone is pacing itself, so give the sharpness back and leave it alone.
  if(tried){if(mid>tried.mid*.9){set(tried.sharp);firm=true}tried=null}
  else if(!firm&&mid>20.5&&fieldSharp>1.5){tried={mid,sharp:fieldSharp};set(fieldSharp-.25)}
 }
 const air=wildfrontVisual.atmosphere;
 wildfrontVisual.atmosphere=(t,view)=>{pace(performance.now());air(t,view)};
 return {has,get,bird,peek,steady:()=>steady}
})();
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('load',()=>{showMap=speedNotes.time('arrive',showMap);startBattle=speedNotes.time('fight',startBattle)},{once:true});

// Coming ashore somewhere new: a curtain in the island's colour covers the few
// frames in which its trees and sky are still on their way.
if(typeof window!=='undefined'&&typeof document!=='undefined'&&typeof canvas!=='undefined'&&canvas?.after&&typeof requestAnimationFrame==='function')(()=>{
 let shown='',veil=null;
 const tones=['#2c6f86','#157f92','#6b2c22','#1f5a3c','#5a5130','#5b86ad','#37245f','#8a5f22'];
 const base=showMap;
 showMap=function(...a){
  const key=[S?.i,S?.area,S?.far?.isle].join('/'),fresh=key!==shown&&!motionLow;
  const out=base.apply(this,a);
  if(mode!=='map')return out;
  shown=key;if(!fresh||!drawingsPending())return out;
  veil?.remove();const el=veil=document.createElement('div');el.id='landfall';el.setAttribute('aria-hidden','true');el.style.setProperty('--shore',tones[S.i]||tones[0]);
  const q=document.createElement('b');try{q.textContent=locationData().n}catch{}el.append(q);canvas.after(el);
  const start=performance.now();let calm=0;
  const lift=()=>{if(veil!==el)return;const t=performance.now()-start;calm=drawingsPending()?0:calm+1;
   if(mode==='map'&&t<1500&&(calm<3||t<220))return void requestAnimationFrame(lift);
   el.classList.add('up');setTimeout(()=>{el.remove();if(veil===el)veil=null},320)};
  requestAnimationFrame(lift);return out}
})();

'use strict';
// One artist space for all forms. The old and new portraits sit on the same
// ground plane at y=546. A single moving boundary exposes the next outline,
// so two complete creatures never overlap, even after a long dropped frame.
const evolutionMarks=[
 null,
 ['#ffb4b0','M-9 8Q-14 -8 10 -12Q14 10 -9 8M-9 8L6 -8'], // Bloom
 ['#ffdc66','M1 -15Q17 3 4 10Q-13 16 -8 -7Q-2 3 1 -15M0 -3Q7 9 0 9Q-6 7 0 -3'], // Blaze
 ['#82aaff','M0 -15C3 -8 11 -2 10 4A10 10 0 0 1 -10 2Q-8 -4 0 -15M-6 3Q-5 9 2 9'], // Tide
 ['#d6ffa3','M-13 10Q-10 -8 14 -12L7 -2L2 -1L6 0Q0 7 -9 7L-2 0Z'], // Gale
 ['#ff9c59','M2 -14L12 -14L2 -3L9 -3L-9 15L-3 3L-10 3Z'], // Volt
 ['#fa825c','M-11 -4L-2 -12L8 -8L12 4L3 11L-9 7ZM-11 -4L-1 0L8 -8M-1 0L3 11'], // Stone
 ['#81adff','M0 -16L4 -5L14 -8L7 0L14 8L4 5L0 16L-4 5L-14 8L-7 0L-14 -8L-4 -5Z'], // Frost
 ['#fb8be6','M5 -13C-21 -10 -11 21 11 8C-1 9 -6 -5 5 -13Z'], // Shade
 ['#fff6ce','M0 -16Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16Z'] // Gleam
];
function evolutionPainter(stage,e,family){
 const t=affinity[e.id],ink=accents[t],[edge,path]=evolutionMarks[t],mark=new Path2D(path);
 const front=stage.querySelector('.riseFront'),back=stage.querySelector('.riseBehind');
 const near=front.getContext('2d'),far=back.getContext('2d');
 if(!near||!far)return null;
 // Keep the buffers small on a phone. CSS handles changes in screen orientation.
 const size=Math.min(884,Math.ceil((front.clientWidth||600)*Math.min(2,devicePixelRatio||1)));
 for(const c of [front,back])c.width=c.height=size;
 for(const z of [near,far]){
  z.setTransform(size/696,0,0,size/696,size/2,size*48/696);
  z.lineCap='round';z.lineJoin='round'
 }
 const forms=stage.querySelector('.riseForms'),old=stage.querySelector('.riseFrom'),next=stage.querySelector('.riseTo');
 const tau=Math.PI*2,seed=(family[0]*.618034%1)*tau;
 const final=e.id===family.at(-1),count=final?28:16,turn=family[0]%2?1:-1;
 const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
 function motifAt(z,x,y,a,r,fill,opacity){
  z.save();z.translate(x,y);z.rotate(a);z.scale(r,r);z.globalAlpha=opacity;
  z.fillStyle=fill;z.strokeStyle='#fff6d9';z.lineWidth=1.4;
  z.fill(mark,'evenodd');z.stroke(mark);z.restore()
 }
 function line(z,color,w,opacity){
  z.globalAlpha=opacity;z.strokeStyle=color;z.lineWidth=w;z.stroke()
 }
 function lit(z,x,y,r,color,opacity){
  const halo=z.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,'#fff9dc');halo.addColorStop(.26,color);halo.addColorStop(1,color+'00');
  z.fillStyle=halo;z.globalAlpha=opacity;z.fillRect(x-r,y-r,r*2,r*2)
 }
 function ripple(r,h,y,alpha){
  for(const [z,a] of [[near,0],[far,Math.PI]]){
   z.beginPath();z.ellipse(0,y,r,h,0,a,a+Math.PI);
   line(z,ink,22,alpha*.13);line(z,ink,9,alpha*.45);line(z,'#fff6bd',3,alpha)
  }
 }
 function ribbon(z,lane,fade){
  line(z,lane?edge:ink,16,fade*.16);
  line(z,lane?edge:ink,7,fade*.68);
  line(z,'#fffbe1',2.3,fade*.93)
 }
 // Both the sweep and the flying emblems have real front and back arcs.
 // Draw each continuous segment on its own plane to avoid fading the sprite.
 function spiral(sec,fade,cut){
  const wide=187+92*cut,spin=turn*(sec*3.1+.93*sec*sec)+seed;
  const emblems=[];
  for(let lane=0;lane<2;lane++){
   let last=null;
   for(let j=0;j<=60;j++){
    const f=j/60,a=spin+Math.PI*lane-f*turn*4.8,depth=Math.sin(a);
    const x=Math.cos(a)*wide,y=461-cut*432+f*50+depth*66+lane*9;
    const z=depth<0?far:near;
    if(!last||last.z!==z){
     if(last)ribbon(last.z,lane,fade);
     z.beginPath();z.moveTo(last?.x??x,last?.y??y)
    }
    z.lineTo(x,y);
    if(!(j%10))emblems.push([z,x,y,a*.33,(1.36-f*.72)*(1+depth*.21),lane?edge:ink,fade*(1-f*.83)]);
    if(!j)lit(z,x,y,38,lane?edge:ink,fade);
    last={z,x,y}
   }
   ribbon(last.z,lane,fade)
  }
  for(const item of emblems)motifAt(...item)
 }
 function crest(spread){
  // Each lineage leaves a distinct radial crest behind the completed form.
  const n=final?12:8,r=spread*(final?264:228);
  lit(far,0,301,305*spread+1,ink,.52*spread);
  for(let j=0;j<n;j++){
   const a=(j+.5)*tau/n+seed*.3+turn*(1-spread)*.54;
   far.save();far.translate(0,301);far.rotate(a);
   far.beginPath();far.moveTo(0,-r*.24);far.quadraticCurveTo(3,-r*.9,-20,-r*.96);
   far.lineTo(0,-r*1.12);far.lineTo(19,-r*.96);far.quadraticCurveTo(-3,-r*.9,0,-r*.24);
   far.globalAlpha=.24*spread;far.fillStyle=j%2?edge:ink;far.fill();
   line(far,'#ffeabb',1.35,.4*spread);far.restore();
   motifAt(far,Math.sin(a)*r,-Math.cos(a)*r+301,a,spread*.72,j%2?ink:edge,spread*.73)
  }
 }
 function land(sec){
  const u=sec-2.16,fall=t===6?870:t===2?120:500;
  ripple(30+355*(1-(1-Math.min(1,u*1.75))**3),7+76*u,544,1-ease(1.86*u));
  for(let j=0;j<count;j++){
   const v=u-(j%4)*.022;
   if(v<=0)continue;
   const side=j%2?1:-1,strength=(seed+j*.381966)%1,depth=Math.sin(seed+j*1.2);
   const x=side*(69+(200+strength*268)*v),y=531-(341+(j*.73%1)*621)*v+fall*v*v+depth*29;
   motifAt(depth>0?near:far,x,y,side*v*6+seed+j,.63+strength*.6,j%3?ink:edge,1-ease((v-.24)*1.7))
  }
 }
 return function frame(sec){
  far.clearRect(-348,-48,696,696);near.clearRect(-348,-48,696,696);
  const cut=ease((sec-.81)/.96),lift=28*(ease((sec-.19)/.95)-ease((sec-1.91)/.25));
  const boundary=97-97*cut;
  forms.style.transform='translateY('+(-lift/6)+'%)';
  old.style.clipPath='inset(0 0 '+(100-boundary)+'% 0)';
  next.style.clipPath='inset('+boundary+'% 0 0)';
  if(sec<1.89){
   const fade=ease(sec*4)*(1-ease((sec-1.62)/.27));
   ripple(93+118*cut,16+22*cut,545,fade*.8);
   spiral(sec,fade,cut);
   if(cut>0&&cut<1){
    const y=boundary*6-lift,sheen=Math.sin(cut*Math.PI);
    const band=near.createLinearGradient(-300,y,300,y);
    band.addColorStop(0,ink+'00');band.addColorStop(.5,'#fffad5');band.addColorStop(1,ink+'00');
    near.beginPath();near.moveTo(-300,y);near.lineTo(300,y);
    line(near,band,72,.13*sheen);line(near,band,38,.31*sheen);line(near,band,16,.64*sheen);line(near,band,5,sheen);
    lit(near,turn*(cut-.5)*390,y,101,ink,sheen)
   }
  }
  if(sec>1.57)crest(ease((sec-1.57)/.49));
  if(sec>1.64&&sec<2.36){
   const burst=Math.sin((sec-1.64)/.72*Math.PI);
   lit(far,0,294,370,edge,.82*burst);
   for(let j=0;j<20;j++){
    const a=seed+j*tau/20,r=burst*(j%2?282:329);
    far.beginPath();far.moveTo(0,298);far.lineTo(r*Math.cos(a),298+r*Math.sin(a));
    line(far,ink,14,.21*burst);line(far,'#fffadd',3,.75*burst)
   }
  }
  if(sec>=2.16&&sec<3.09)land(sec);
  if(typeof frontierLife!=='undefined')frontierLife.evolutionFrame(far,near,sec,t,seed,final)
 }
}
function playEvolution(stage,e,family,reveal){
 let frame,raf,deadline,start,begun=false,nextCue=0;
 const live=()=>finishRise===reveal&&stage.isConnected!==false;
 const motion=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)');
 // Keep audio on the same clock as the picture. A resumed tab must not play
 // missed cues over the result, or fire a second callback after a skip.
 const cues=[[.08,()=>cry(e.from)],[.79,()=>seaScore.fx('sand',0,.55,.078,0,4)],
  [1.68,()=>seaScore.fx('clash',0,.46,.067,0,-8)],
  [2.16,()=>tone(117,.29,.087,'sine')]];
 function tick(now){
  if(!live())return;
  const sec=(now-(start??=now))/1000;
  if(quick||motionLow||motion?.matches){reveal();return}
  if(sec>=3.1){reveal();return}
  if(sec>=1.84)stage.classList.toggle('unveiled',true);
  while(nextCue<cues.length&&sec>=cues[nextCue][0]){
   const [when,play]=cues[nextCue++];if(sec-when<.18)play()
  }
  frame(sec);raf=requestAnimationFrame(tick)
 }
 function begin(){
  if(!live()||begun)return;
  begun=true;clearTimeout(deadline);
  frame=typeof Path2D==='function'&&evolutionPainter(stage,e,family);
  if(!frame){reveal();return}
  raf=requestAnimationFrame(tick)
 }
 const a=stage.querySelector('.riseBefore'),b=stage.querySelector('.riseAfter');
 if(a.decode&&b.decode&&(!a.complete||!b.complete)){
  deadline=setTimeout(begin,700);
  Promise.all([a.decode(),b.decode()]).then(begin,begin)
 }else begin();
 return ()=>{
  clearTimeout(deadline);
  if(raf==null)return;
  cancelAnimationFrame(raf);raf=null;
  // Land on the same, clean crest even when skipping mid-orbit.
  if(stage.isConnected!==false)frame(3.1)
 }
}

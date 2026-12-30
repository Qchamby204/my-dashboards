/* Communicator's opening pictures, drawn from the page's own numbers: the topic
   bank as a globe, lessons as a spiral round the sun, scores and rank as a burst.
   Reads records, never writes them. Hidden from assistive technology, because the
   text beside each picture says the same thing. Always drawn in daylight. Holds still under reduced motion,
   off screen and in a hidden tab. */
(()=>{
 'use strict';
 const TAU=Math.PI*2,GOLD=2.399963,WHITE='255,255,255',SUN='255,190,92',LIGHT=-Math.PI*.3;
 // Daylight colours for the pale sky and for the deep blue one.
 const PALE={ink:'16,35,63',blue:'36,103,207',done:'232,134,44',rays:['36,103,207','115,80,214','224,86,111','232,134,44'],globe:['148,206,250','44,116,214','26,80,168']};
 const DEEP={ink:'251,252,255',blue:'159,203,255',done:'255,214,166',rays:['159,203,255','195,166,255','255,147,173','255,214,166'],globe:['158,214,255','52,128,214','13,56,122']};
 let day=PALE;
 const readTheme=()=>{day=document.documentElement.dataset.atlasTheme==='dark'?DEEP:PALE;};
 readTheme();
 const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const reps=()=>typeof S==='undefined'?[]:S.reps,bank=()=>typeof allTopics==='function'?allTopics():[];
 const ball=(i,n)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*GOLD+.6;return [r*Math.cos(a),y,r*Math.sin(a)];};
 const ease=t=>1-Math.pow(1-t,3);
 // The globe keeps its position between redraws, so a new topic turns it into view.
 const pose={yaw:0,pitch:0,ready:false};

 function dot(c,x,y,r,rgb,a){c.fillStyle='rgba('+rgb+','+a.toFixed(3)+')';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
 function glow(c,x,y,r,rgb,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}

 const mix=(a,b,t)=>{a=a.split(',');b=b.split(',');return 'rgb('+a.map((v,i)=>Math.round(v*(1-t)+b[i]*t)).join()+')';};
 const ray=u=>{const n=Math.min(2,Math.floor(u*3));return mix(day.rays[n],day.rays[n+1],u*3-n);};
 // A globe in sunlight, lit from the upper right like the sky behind it.
 function sphere(c,x,y,R){
  glow(c,x,y,R*1.32,WHITE,day===PALE?.45:.1);
  const lx=x+Math.cos(LIGHT)*R*.62,ly=y+Math.sin(LIGHT)*R*.62,g=c.createRadialGradient(lx,ly,0,x,y,R*1.35);
  g.addColorStop(0,'rgb('+day.globe[0]+')');g.addColorStop(.52,'rgb('+day.globe[1]+')');g.addColorStop(1,'rgb('+day.globe[2]+')');
  c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
 }

 /* Every open topic is a point and every practiced one is lit. */
 function globe(card,title){
  const topics=bank(),done=new Set([...reps(),...(typeof S==='undefined'?[]:S.grades)].map(r=>normT(r.topic||''))).size;
  const lit=Math.min(done,160),n=Math.max(1,topics.length+lit),at=title?topics.findIndex(t=>t.text===title):-1;
  const spots=Array.from({length:n},(_,i)=>ball(i,n)),grid=Array.from({length:1100},(_,i)=>ball(i,1100));
  let aim={yaw:.5,pitch:-.15};
  if(at>-1){
   const [x,y,z]=spots[at],r=Math.hypot(x,z),tx=Math.min(.3,r*.8),tz=Math.sqrt(r*r-tx*tx),rho=Math.hypot(y,tz),ty=Math.max(-rho,Math.min(rho,-.14));
   aim={yaw:Math.atan2(tx,tz)-Math.atan2(x,z),pitch:Math.atan2(y,tz)-Math.asin(ty/rho)};
  }
  const from=pose.ready?{...pose}:{yaw:aim.yaw-.9,pitch:aim.pitch};
  const turn=(aim.yaw-from.yaw)%TAU,near=turn>Math.PI?turn-TAU:turn<-Math.PI?turn+TAU:turn;
  Object.assign(pose,aim,{ready:true});
  let shown=[];
  const draw=(c,w,h,t,g)=>{
   const k=t<0?1:ease(Math.min(1,t/1.1)),R=Math.min(w*.46,h*.47),cx=w/2,cy=h*.49;
   const yaw=from.yaw+near*k+(t<0?0:.16*Math.sin(t/6)*Math.min(1,t/3)),pitch=from.pitch+(aim.pitch-from.pitch)*k;
   const sy=Math.sin(yaw),cyw=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
   const see=([x,y,z])=>{const a=x*cyw+z*sy,b=z*cyw-x*sy;return [cx+a*R,cy+(y*cp-b*sp)*R,b*cp+y*sp];};
   sphere(c,cx,cy,R*1.015);
   for(const p of grid){const [x,y,z]=see(p),d=(z+1)/2;dot(c,x,y,.45+d*.95,WHITE,z>0?.1+d*.42:0);}
   shown=[];
   spots.forEach((p,i)=>{const [x,y,z]=see(p);if(z<0)return;const on=i>=topics.length;dot(c,x,y,on?3.8:2.3+z*.6,on?SUN:WHITE,.4+z*.6);if(!on&&z>.15)shown.push([x,y,i]);});
   if(at>-1){
    const [x,y]=see(spots[at]);glow(c,x,y,34,SUN,.6);dot(c,x,y,9,WHITE,1);dot(c,x,y,6,'240,138,40',1);
    c.strokeStyle='#fff';c.lineWidth=1.5;c.globalAlpha=k;c.beginPath();c.arc(x,y,16,0,TAU);c.stroke();c.strokeStyle='rgb('+day.ink+')';c.lineWidth=1.3;c.beginPath();
    if(g.beside){c.moveTo(x-16,y);c.lineTo(0,y);}else{const low=h-26;c.moveTo(x,y+16);c.lineTo(x,low);c.lineTo(g.gutter,low);c.lineTo(g.gutter,h);}
    c.globalAlpha=k;c.stroke();c.globalAlpha=1;
   }
  };
  // Tapping a point picks its topic. The button beside it does the same job.
  const pick=(x,y)=>{let best=null,far=26;for(const [a,b,i] of shown){const d=Math.hypot(a-x,b-y);if(d<far){far=d;best=i;}}return best===null?null:topics[best];};
  return {draw,pick:at>-1?pick:null};
 }
 /* Lessons or blocks along two arms, read outward from the centre. */
 function spiral(total,done){
  const next=done.indexOf(false),dust=Array.from({length:700},(_,i)=>{const u=((i*.618034)%1),v=((i*.754878)%1)-.5,w=((i*.569840)%1)-.5;return [i%2,u,v,w];});
  const spot=(arm,u,turn)=>{const a=arm*Math.PI+u*4.4+turn,r=.16+u*.84;return [r*Math.cos(a),r*Math.sin(a)];};
  return {draw(c,w,h,t){
   const R=Math.min(w*.47,h*.86),cx=w/2,cy=h/2,turn=t<0?.4:.4+t*.012,flat=Math.max(.5,Math.min(.78,h/w*.72));
   glow(c,cx,cy,R*.62,SUN,.5);dot(c,cx,cy,R*.1,'255,214,128',1);
   for(const [arm,u,v,k] of dust){const [x,y]=spot(arm,u,turn);dot(c,cx+(x+v*.24)*R,cy+(y+k*.24)*R*flat,.5+(1-u)*.8,day.blue,.1+(1-u)*.34);}
   for(let i=0;i<total;i++){const [x,y]=spot(i%2,(i+.7)/total,turn),px=cx+x*R,py=cy+y*R*flat;
    if(done[i]){dot(c,px,py,5,day.done,1);}else dot(c,px,py,3.6,day.blue,1);
    if(i===next){c.strokeStyle='rgb('+day.ink+')';c.lineWidth=1.6;c.beginPath();c.arc(px,py,10,0,TAU);c.stroke();}}
  }};
 }
 /* A ring of rays lit to a value from 0 to 100. With no value it idles, as if listening. */
 function burst(value,label){
  return {draw(c,w,h,t){
   const n=120,out=Math.min(w*.47,h*.48),r=out*.62,cx=w/2,cy=h/2;
   c.lineCap='round';c.lineWidth=Math.max(1.6,out*.022);
   for(let i=0;i<n;i++){
    const u=i/n,a=u*TAU-Math.PI/2,on=value===null||u*100<value;
    const wave=.35+.65*Math.abs(Math.sin(i*.21+(t<0?0:t*.5))*Math.cos(i*.077+1-(t<0?0:t*.3))),grain=.6+.4*(((i*7919)%97)/97);
    const len=on?out*(.05+.33*wave*grain):out*.05;
    c.strokeStyle=on?ray(u):'rgba('+day.ink+',.2)';
    c.beginPath();c.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));c.lineTo(cx+(r+len)*Math.cos(a),cy+(r+len)*Math.sin(a));c.stroke();
   }
   if(label){c.fillStyle='rgb('+day.ink+')';c.textAlign='center';c.textBaseline='middle';c.font='300 '+Math.round(r*.66)+'px "Hanken Grotesk",sans-serif';c.fillText(label,cx,cy+r*.03);}
  }};
 }
 function sceneFor(kind,card){
  const ratio=()=>(card.textContent.match(/(\d+)\s*\/\s*(\d+)/)||[]).slice(1).map(Number);
  if(kind==='speak'||kind==='topics')return globe(card,kind==='speak'?card.querySelector('h2')?.textContent:'');
  if(kind==='learn'&&card.classList.contains('communication-learning-next'))return spiral(...(all=>[all.length,all.map(l=>!!S.lessonsDone[l.id])])(CURRICULUM.flatMap(m=>m.lessons)));
  if(kind==='learn'||kind==='invest'){const [a,b]=ratio(),n=Math.min(60,b||17);return spiral(n,Array.from({length:n},(_,i)=>i<(b?a:0)));}
  if(kind==='progress'){const pct=Math.round(level()[1]*100);return burst(pct,pct+'%');}
  if(kind==='review'){const score=Number(card.querySelector('.cl-result')?.textContent.match(/\d+/)?.[0]);return burst(Number.isFinite(score)?score:0,'');}
  return burst(null,'');
 }

 const live=new Set();let frame=0,last=0;
 function paint(v,now){
  const box=v.canvas.getBoundingClientRect(),w=Math.round(box.width),h=Math.round(box.height);if(!w||!h)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(v.canvas.width!==w*dpr||v.canvas.height!==h*dpr){v.canvas.width=w*dpr;v.canvas.height=h*dpr;}
  const c=v.canvas.getContext('2d');if(!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  if(!v.began)v.began=now;
  const copy=v.canvas.closest('.cm-feature-body')?.querySelector('.cm-feature-copy')?.getBoundingClientRect();
  v.scene.draw(c,w,h,still()?-1:(now-v.began)/1000,{gutter:copy?Math.max(2,copy.left-box.left+1):24,beside:!!copy&&copy.right<=box.left+box.width*.25});
 }
 function loop(now){
  frame=0;
  for(const v of live)if(!v.canvas.isConnected){watch.unobserve(v.canvas);size.unobserve(v.canvas);live.delete(v);}
  if(document.hidden||still())return;
  const seen=[...live].filter(v=>v.visible);if(!seen.length)return;
  if(now-last>30){last=now;for(const v of seen)paint(v,now);}
  frame=requestAnimationFrame(loop);
 }
 const wake=()=>{if(!frame)frame=requestAnimationFrame(loop);};
 const relight=()=>{readTheme();for(const v of live)paint(v,performance.now());wake();};
 const of=node=>[...live].find(v=>v.canvas===node);
 const watch=new IntersectionObserver(list=>{for(const e of list){const v=of(e.target);if(v)v.visible=e.isIntersecting;}wake();});
 const size=new ResizeObserver(list=>{for(const e of list){const v=of(e.target);if(v)paint(v,performance.now());}});
 document.addEventListener('visibilitychange',wake);
 // The status bar takes the colour at the top of the sky.
 const bar=()=>{for(const m of document.querySelectorAll('meta[name="theme-color"]'))m.content=document.documentElement.dataset.atlasTheme==='dark'?'#0b3263':'#b4d9f7';};
 bar();new MutationObserver(()=>{bar();relight();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-atlas-theme']});
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener?.('change',()=>{for(const v of live)paint(v,performance.now());wake();});
 document.fonts?.ready.then(()=>{for(const v of live)paint(v,performance.now());});

 function picture(kind,card){
  const canvas=document.createElement('canvas');canvas.className='cm-feature-art';canvas.setAttribute('aria-hidden','true');canvas.dataset.illustration=kind;
  const v={canvas,scene:sceneFor(kind,card),visible:false,began:0};live.add(v);watch.observe(canvas);size.observe(canvas);
  if(v.scene.pick){canvas.classList.add('is-globe');canvas.addEventListener('click',e=>{const b=canvas.getBoundingClientRect(),topic=v.scene.pick(e.clientX-b.left,e.clientY-b.top);if(topic)window.CommunicatorGuided?.show(topic);});}
  return canvas;
 }
 window.CommunicatorSpace=Object.freeze({picture});
})();

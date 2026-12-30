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
 const clamp=n=>Math.max(0,Math.min(1,n));
 // A path between two points of the globe, lifted off its surface in the middle.
 const between=(a,b,u)=>{const w=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))||.001,s=Math.sin(w)||.001,i=Math.sin((1-u)*w)/s,j=Math.sin(u*w)/s,up=1+.34*Math.sin(u*Math.PI)*Math.min(1,w);return [0,1,2].map(n=>(a[n]*i+b[n]*j)*up);};
 const talking=()=>typeof recOn!=='undefined'&&recOn;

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

 /* A practiced topic keeps one place on the globe for good, worked out from its own words. */
 function home(key){let a=2166136261;for(const ch of key){a^=ch.charCodeAt(0);a=Math.imul(a,16777619);}a^=a>>>13;a=Math.imul(a,1540483477);a^=a>>>15;const u=(a>>>16)/65536,v=(a&65535)/65536,y=1.84*u-.92,r=Math.sqrt(1-y*y);return [r*Math.cos(v*TAU),y,r*Math.sin(v*TAU)];}
 function lights(){
  const found=new Map();
  for(const r of [...reps(),...(typeof S==='undefined'?[]:S.grades)]){const key=normT(r.topic||'');if(!key)continue;const score=r.score??r.overall,old=found.get(key);found.set(key,{key,text:r.topic,date:r.date>(old?.date||'')?r.date:old.date,score:Math.max(old?.score??0,score??0)});}
  return [...found.values()].sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-240).map(l=>({...l,at:home(l.key)}));
 }
 // Lights already shown in this visit, so a newly finished topic can arrive while you watch.
 let known=null;
 // One soft glow, drawn once and stamped for each light.
 let ember=null;const stamp=()=>{if(!ember){ember=document.createElement('canvas');ember.width=ember.height=64;glow(ember.getContext('2d'),32,32,32,SUN,.95);}return ember;};
 const facing=([x,y,z])=>{const r=Math.hypot(x,z);return {yaw:-Math.atan2(x,z),pitch:Math.atan2(y,r)};};
 /* Every open topic is a point and every practiced one is a lasting light. */
 function globe(card,title){
  const topics=bank(),lit=lights(),n=Math.max(1,topics.length),at=title?topics.findIndex(t=>t.text===title):-1;
  const spots=Array.from({length:n},(_,i)=>ball(i,n)),grid=Array.from({length:1100},(_,i)=>ball(i,1100));
  const arrival=known&&!still()?lit.filter(l=>!known.has(l.key)).at(-1):null,settle=()=>{known=new Set(lit.map(l=>l.key));};if(!arrival)settle();
  // Each light joins its two nearest, so finished topics grow into a network.
  const links=lit.flatMap((l,i)=>lit.map((o,j)=>[j,l.at[0]*o.at[0]+l.at[1]*o.at[1]+l.at[2]*o.at[2]]).filter(([j])=>j!==i).sort((a,b)=>b[1]-a[1]).slice(0,2).filter(([j,d])=>d>.2).map(([j])=>[Math.min(i,j),Math.max(i,j)])).filter(([a,b],i,all)=>all.findIndex(([c,d])=>c===a&&d===b)===i);
  let aim={yaw:.5,pitch:-.15};
  if(at>-1){
   const [x,y,z]=spots[at],r=Math.hypot(x,z),tx=Math.min(.3,r*.8),tz=Math.sqrt(r*r-tx*tx),rho=Math.hypot(y,tz),ty=Math.max(-rho,Math.min(rho,-.14));
   aim={yaw:Math.atan2(tx,tz)-Math.atan2(x,z),pitch:Math.atan2(y,tz)-Math.asin(ty/rho)};
  }
  const fresh=!pose.ready,from=arrival?facing(arrival.at):pose.ready?{...pose}:{yaw:aim.yaw-2.2,pitch:aim.pitch},wait=arrival?2.3:0;
  const turn=(aim.yaw-from.yaw)%TAU,near=turn>Math.PI?turn-TAU:turn<-Math.PI?turn+TAU:turn;
  Object.assign(pose,aim,{ready:true});
  let shown=[],glowing=[];
  // Conversations: light travels from the chosen topic to others near it, one after another.
  const start=at>-1?spots[at]:ball(3,9),near2=spots.map((p,i)=>[i,p[0]*start[0]+p[1]*start[1]+p[2]*start[2]]).filter(([i,d])=>i!==at&&d>.25&&d<.93).map(([i])=>i);
  // Dragging sideways spins the globe, and it eases back to the topic.
  const spin={x:0,v:0,held:false};
  const draw=(c,w,h,t,g)=>{
   // A redraw can replace this picture straight away, so the light counts as seen once it lands.
   if(arrival&&(t<0||t>1.2)&&!known.has(arrival.key))settle();
   if(!spin.held){spin.x+=spin.v;spin.v*=.93;spin.x*=.965;}
   const k=t<0?1:ease(clamp((t-wait)/1.1)),R=Math.min(w*.46,h*.47),cx=w/2,cy=h*.49;
   const yaw=from.yaw+near*k+(t<0?0:.16*Math.sin(t/6)*clamp((t-wait)/3)+spin.x),pitch=from.pitch+(aim.pitch-from.pitch)*k;
   const sy=Math.sin(yaw),cyw=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
   const see=([x,y,z])=>{const a=x*cyw+z*sy,b=z*cyw-x*sy;return [cx+a*R,cy+(y*cp-b*sp)*R,b*cp+y*sp];};
   const born=fresh&&t>=0?t:9;sphere(c,cx,cy,R*1.015*(.86+.14*ease(clamp(born/.8))));
   // On the first visit the points gather out of the sky to make the globe.
   grid.forEach((p,i)=>{const k=ease(clamp((born-(i%97)/97*.5)/1.1)),out=1+(1-k)*(1.1+(i%13)/13),[x,y,z]=see(p),d=(z+1)/2;if(z>0||k<1)dot(c,cx+(x-cx)*out,cy+(y-cy)*out,.45+d*.95,WHITE,(z>0?.1+d*.42:.2*(1-k))*k);});
   // The more topics are lit, the warmer the globe.
   if(lit.length)glow(c,cx,cy,R*1.25,SUN,Math.min(.34,.05+lit.length*.006)*clamp(born/1.4));
   shown=[];glowing=[];const here=lit.map(l=>see(l.at)),lamp=stamp();
   c.lineWidth=1;for(const [a,b] of links){if(here[a][2]<0||here[b][2]<0||arrival&&t<1.7&&(lit[a]===arrival||lit[b]===arrival))continue;c.strokeStyle='rgba('+SUN+','+.5*Math.min(here[a][2],here[b][2],.8)*clamp((born-.9)/.6)+')';c.beginPath();for(let s=0;s<=8;s++){const p=between(lit[a].at,lit[b].at,s/8),[x,y]=see(p.map(v=>v/Math.hypot(...p)));s?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
   lit.forEach((l,i)=>{const [x,y,z]=here[i];if(z<0)return;const k2=clamp((born-.6-(i%17)/17*.8)/.4)*(l===arrival&&t>=0?clamp((t-1.15)/.25):1),beat=t<0?1:1+.14*Math.sin(t*1.7+i*2.1),r=(6+l.score*.075)*(.5+z*.5)*beat;if(!k2)return;c.globalAlpha=k2*(.45+z*.55);c.drawImage(lamp,x-r*1.7,y-r*1.7,r*3.4,r*3.4);c.globalAlpha=1;dot(c,x,y,(1.7+z*1.5)*k2,'255,247,224',.5+z*.5);if(z>.12)glowing.push([x,y,i]);});
   // A topic you just finished flies in and settles as a new light.
   if(arrival&&t>=0&&t<2.7){const [x,y]=see(arrival.at),u=clamp(t/1.15);
    if(u<1)for(let s=0;s<16;s++){const f=ease(Math.max(0,u-s*.018)),px=w*1.02+(x-w*1.02)*f,py=h*1.02+(y-h*1.02)*f-Math.sin(f*Math.PI)*h*.24;dot(c,px,py,5-s*.28,SUN,1-s/16);}
    else{const v=clamp((t-1.15)/1.3);glow(c,x,y,70*(1-v*.5),SUN,.95*(1-v));for(const lag of [0,.22]){const q=clamp((v-lag)/.78);if(!q||q===1)continue;c.strokeStyle='rgba(255,255,255,'+(1-q)+')';c.lineWidth=2.4*(1-q)+.6;c.beginPath();c.arc(x,y,6+q*64,0,TAU);c.stroke();}}}
   spots.forEach((p,i)=>{const [x,y,z]=see(p);if(z<0||!topics.length)return;const k=clamp((born-.5-(i%23)/23*.6)/.35),beat=t<0?0:Math.max(0,Math.sin(t*1.3+i*2.4)-.86)*9;if(k)dot(c,x,y,(2.3+z*.6+beat)*k,WHITE,.4+z*.6);if(z>.15)shown.push([x,y,i]);});
   if(t>1.6+wait&&near2.length>1)for(let lane=0;lane<3;lane++){
    const clock=(t-1.6-wait)/2.6+lane/3,turnNo=Math.floor(clock),u=clock-turnNo,to=spots[near2[(turnNo*7+lane*5)%near2.length]],head=ease(clamp(u/.55)),tail=ease(clamp((u-.4)/.6));
    c.lineCap='round';for(let s=0;s<22;s++){const f=tail+(head-tail)*s/22,e=tail+(head-tail)*(s+1)/22;if(e-f<.001)break;const [ax,ay,az]=see(between(start,to,f)),[bx,by]=see(between(start,to,e));if(az<-.05)continue;c.strokeStyle='rgba('+SUN+','+(.15+.85*s/22)*(1-clamp((u-.8)/.2))+')';c.lineWidth=1.2+1.6*s/22;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();}
    if(u<.62){const [x,y,z]=see(between(start,to,head));if(z>-.05){glow(c,x,y,13,SUN,.7);dot(c,x,y,2.8,WHITE,1);}}
    if(u>.5&&u<1){const [x,y,z]=see(to),v=(u-.5)*2;if(z>0){c.strokeStyle='rgba(255,255,255,'+(1-v)*.9+')';c.lineWidth=1.6;c.beginPath();c.arc(x,y,3+v*15,0,TAU);c.stroke();}}
   }
   if(at>-1){
    const [x,y,front]=see(spots[at]);if(front<-.1)return;if(t>0){const v=t*.55%1;c.strokeStyle='rgba(255,255,255,'+(1-v)*.8+')';c.lineWidth=2;c.beginPath();c.arc(x,y,14+v*24,0,TAU);c.stroke();}glow(c,x,y,34,SUN,.6);dot(c,x,y,9,WHITE,1);dot(c,x,y,6,'240,138,40',1);
    c.strokeStyle='#fff';c.lineWidth=1.5;c.globalAlpha=k;c.beginPath();c.arc(x,y,16,0,TAU);c.stroke();c.strokeStyle='rgb('+day.ink+')';c.lineWidth=1.3;c.beginPath();
    if(g.beside){c.moveTo(x-16,y);c.lineTo(0,y);}else{const low=h-26;c.moveTo(x,y+16);c.lineTo(x,low);c.lineTo(g.gutter,low);c.lineTo(g.gutter,h);}
    c.globalAlpha=k;c.stroke();c.globalAlpha=1;
   }
  };
  // Tapping a point picks its topic. The button beside it does the same job.
  const pick=(x,y)=>{let best=null,far=26;for(const [a,b,i] of shown){const d=Math.hypot(a-x,b-y);if(d<far){far=d;best=i;}}for(const [a,b,i] of glowing){const d=Math.hypot(a-x,b-y);if(d<Math.min(far,18)){far=d;best=-1-i;}}return best===null?null:best<0?{light:lit[-1-best]}:at>-1?topics[best]:null;};
  return {draw,spin,pick:at>-1||lit.length?pick:null};
 }
 /* Lessons or blocks along two arms, read outward from the centre. */
 function spiral(total,done){
  const next=done.indexOf(false),dust=Array.from({length:700},(_,i)=>{const u=((i*.618034)%1),v=((i*.754878)%1)-.5,w=((i*.569840)%1)-.5;return [i%2,u,v,w];});
  const spot=(arm,u,turn)=>{const a=arm*Math.PI+u*4.4+turn,r=.16+u*.84;return [r*Math.cos(a),r*Math.sin(a)];};
  return {draw(c,w,h,t){
   const R=Math.min(w*.47,h*.86),cx=w/2,cy=h/2,turn=t<0?.4:.4+t*.012,flat=Math.max(.5,Math.min(.78,h/w*.72));
   glow(c,cx,cy,R*.62,SUN,.5);dot(c,cx,cy,R*.1,'255,214,128',1);
   const grown=t<0?1:ease(clamp(t/1.5));glow(c,cx,cy,R*.3*(1+(t<0?0:.12*Math.sin(t*1.4))),SUN,.4);
   for(const [arm,u,v,k] of dust){if(u>grown)continue;const [x,y]=spot(arm,u,turn);dot(c,cx+(x+v*.24)*R,cy+(y+k*.24)*R*flat,.5+(1-u)*.8,day.blue,.1+(1-u)*.34);}
   for(let i=0;i<total;i++){const [x,y]=spot(i%2,(i+.7)/total,turn),px=cx+x*R,py=cy+y*R*flat,k=t<0?1:clamp((t-.2-(i+.7)/total*1.3)/.3);if(!k)continue;const pop=k<1?1+Math.sin(k*Math.PI)*.8:1;
    if(done[i]){glow(c,px,py,14,SUN,.5*k);dot(c,px,py,5*k*pop,day.done,1);}else dot(c,px,py,3.6*k*pop,day.blue,1);
    if(i===next){c.strokeStyle='rgb('+day.ink+')';c.lineWidth=1.6;c.beginPath();c.arc(px,py,10,0,TAU);c.stroke();if(t>1.5){const v=t*.6%1;c.globalAlpha=1-v;c.beginPath();c.arc(px,py,10+v*16,0,TAU);c.stroke();c.globalAlpha=1;}}}
   // A spark runs out along the arm to the next lesson.
   if(t>1.8&&next>-1){const u=(t-1.8)/3.4%1,end=(next+.7)/total;for(let s=0;s<16;s++){const f=Math.max(0,ease(clamp(u*1.5))-s*.018)*end,[x,y]=spot(next%2,f,turn);dot(c,cx+x*R,cy+y*R*flat,3.4-s*.18,SUN,(1-s/16)*(1-clamp((u-.75)/.25)));}}
  }};
 }
 /* A ring of rays lit to a value from 0 to 100. With no value it idles, as if listening. */
 function burst(value,label){
  let loud=0;
  return {draw(c,w,h,t){
   loud+=((talking()?1:0)-loud)*.08;const grown=t<0?1:ease(clamp(t/1.3)),beat=t<0?0:t*(1+loud*2.4);
   const n=120,out=Math.min(w*.47,h*.48),r=out*.62,cx=w/2,cy=h/2;
   c.lineCap='round';c.lineWidth=Math.max(1.6,out*.022);
   for(let i=0;i<n;i++){
    const u=i/n,a=u*TAU-Math.PI/2,on=value===null?u<=grown:u*100<value*grown;
    const wave=.35+.65*Math.abs(Math.sin(i*.21+beat*.5)*Math.cos(i*.077+1-beat*.3)),grain=.6+.4*(((i*7919)%97)/97);
    const len=on?out*(.05+.33*wave*grain*(t<0?1:.82+.18*loud*Math.abs(Math.sin(t*7+i*.9))+.18*(1-loud))):out*.05;
    c.strokeStyle=on?ray(u):'rgba('+day.ink+',.2)';
    c.beginPath();c.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));c.lineTo(cx+(r+len)*Math.cos(a),cy+(r+len)*Math.sin(a));c.stroke();
   }
   if(label){c.fillStyle='rgb('+day.ink+')';c.textAlign='center';c.textBaseline='middle';c.font='300 '+Math.round(r*.66)+'px "Hanken Grotesk",sans-serif';c.fillText(value===null||t<0?label:label.replace(/\d+/,n=>Math.round(n*grown)),cx,cy+r*.03);}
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
  // Pictures wait for the first-light opening to clear.
  if(!v.began||document.querySelector('.cx-dawn:not(.is-leaving)'))v.began=now;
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

 // Any canvas can join the loop with a scene whose draw takes the context, size and seconds.
 function mount(canvas,scene){const v={canvas,scene,visible:false,began:0};live.add(v);watch.observe(canvas);size.observe(canvas);return v;}
 function picture(kind,card){
  const canvas=document.createElement('canvas');canvas.className='cm-feature-art';canvas.setAttribute('aria-hidden','true');canvas.dataset.illustration=kind;
  const v=mount(canvas,sceneFor(kind,card));
  // A mostly sideways drag spins the globe. An up or down swipe still scrolls the page.
  const spin=v.scene.spin;if(spin){let x=null,moved=0;canvas.addEventListener('pointerdown',e=>{x=e.clientX;moved=0;});canvas.addEventListener('pointermove',e=>{if(x===null||still())return;const d=e.clientX-x;x=e.clientX;moved+=Math.abs(d);if(moved>6&&!spin.held){spin.held=true;canvas.setPointerCapture?.(e.pointerId);}if(spin.held){spin.x-=d*.009;spin.v=-d*.004;}});for(const end of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(end,()=>{x=null;setTimeout(()=>{spin.held=false;});});canvas.addEventListener('click',e=>{if(spin.held)e.stopImmediatePropagation();},true);}
  if(v.scene.pick){canvas.classList.add('is-globe');canvas.addEventListener('click',e=>{const b=canvas.getBoundingClientRect(),topic=v.scene.pick(e.clientX-b.left,e.clientY-b.top);if(topic?.light){const l=topic.light,day=new Date(l.date);toast(l.text,(isNaN(day)?'Practiced':'Practiced '+day.toLocaleDateString('en-CA',{month:'short',day:'numeric'}))+(l.score?' · best score '+l.score:''));}else if(topic)window.CommunicatorGuided?.show(topic);});}
  return canvas;
 }
 window.CommunicatorSpace=Object.freeze({picture,mount,lights});
})();

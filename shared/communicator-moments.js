/* Communicator's moments: the first-light opening, the moving sky, the score reveal and
   the achievement scenes. Reads records, never writes them. A scene plays only for what
   the action just taken earned, by comparing the records before and after it, so opening
   the page, a sync or an import never sets one off. Everything holds still under reduced
   motion and in a hidden tab. */
(()=>{
 'use strict';
 const root=document.documentElement;
 if(root.dataset.atlasApp!=='communication-trainer'||window.CommunicatorMoments)return;
 const TAU=Math.PI*2,GOLDEN=2.399963,automated=navigator.webdriver===true;
 const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const dark=()=>root.dataset.atlasTheme==='dark';
 const tones=()=>dark()?{ink:'251,252,255',blue:'159,203,255',violet:'195,166,255',coral:'255,147,173',gold:'255,214,166',hill:'27,76,116'}
  :{ink:'16,35,63',blue:'36,103,207',violet:'115,80,214',coral:'224,86,111',gold:'232,134,44',hill:'157,189,198'};
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>1-Math.pow(1-clamp(n),3);
 const spring=n=>{n=clamp(n);return 1+2.3*Math.pow(n-1,3)+1.3*Math.pow(n-1,2);};
 const node=(name,parent,tag='div')=>{const n=document.createElement(tag);n.className=name;n.setAttribute('aria-hidden','true');parent?.append(n);return n;};

 /* ---------- drawing ---------- */
 const dot=(c,x,y,r,rgb,a=1)=>{if(r<=0||a<=0)return;c.fillStyle='rgba('+rgb+','+a+')';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
 const glow=(c,x,y,r,rgb,a)=>{if(r<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);};
 const line=(c,rgb,a,w)=>{c.strokeStyle='rgba('+rgb+','+a+')';c.lineWidth=w;c.lineCap='round';c.lineJoin='round';};
 const ramp=(p,u)=>[p.blue,p.violet,p.coral,p.gold][Math.min(3,Math.floor(u*4))];
 function sun(c,x,y,r,k,p,t){
  glow(c,x,y,r*2.6,'255,199,102',.75*k);
  for(let i=0;i<24;i++){const a=i/24*TAU+t*.12,len=r*(.34+.2*Math.sin(i*2.1+t*2))*ease(k*1.6-i/40),s=r*1.28;if(len<=0)continue;line(c,p.gold,.9,Math.max(2,r*.06));c.beginPath();c.moveTo(x+s*Math.cos(a),y+s*Math.sin(a));c.lineTo(x+(s+len)*Math.cos(a),y+(s+len)*Math.sin(a));c.stroke();}
  const g=c.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);g.addColorStop(0,'#fff3cf');g.addColorStop(.55,'#ffd067');g.addColorStop(1,'#f5a13b');c.fillStyle=g;c.beginPath();c.arc(x,y,r*spring(k*1.4),0,TAU);c.fill();
 }
 /* Each drawing gets the centre, a radius, seconds since it began and the achievement. */
 const EMBLEMS={
  // A new rank: the sun climbs from behind the hills.
  rank(c,x,y,R,t,p){
   const k=ease(t/1.3),low=y+R*.72;
   c.save();c.beginPath();c.rect(x-R*3,y-R*3,R*6,R*3+R*.72);c.clip();sun(c,x,low-k*R*.86,R*.5,k,p,t);c.restore();
   for(const [lift,a,off] of [[.34,.5,0],[.2,.95,1.7]]){c.fillStyle='rgba('+p.hill+','+a+')';c.beginPath();c.moveTo(x-R*1.35,low);for(let i=0;i<=40;i++){const u=i/40;c.lineTo(x+(u*2-1)*R*1.35,low-Math.sin(u*Math.PI)*R*lift*(1+.35*Math.sin(u*9+off)));}c.closePath();c.fill();}
   line(c,p.ink,.7,2);c.beginPath();c.moveTo(x-R*1.35*k,low);c.lineTo(x+R*1.35*k,low);c.stroke();
  },
  // The skill ladder: steps rise one at a time and light up to the one just finished.
  ladder(c,x,y,R,t,p,m){
   const n=m.total,w=R*2.1/n;
   for(let i=0;i<n;i++){const k=spring((t-i*.13)/.55),h=R*(.32+i/(n-1||1)*.98)*k,left=x-R*1.05+i*w,top=y+R*.8-h,lit=i<m.value&&t>.5+i*.16;
    c.fillStyle=lit?'rgb('+ramp(p,i/Math.max(1,n-1)*.99)+')':'rgba('+p.ink+',.16)';c.beginPath();c.roundRect(left+w*.09,top,w*.82,h,Math.min(10,w*.2));c.fill();}
   const i=m.value-1,go=ease((t-.9)/.7);sun(c,x-R*1.05+(i+.5)*w,y+R*.8-R*(.32+i/(n-1||1)*.98)-R*.34-(1-go)*R*.7,R*.16,go,p,t);
  },
  // A big idea: its four steps swing round and line up, principle to world.
  idea(c,x,y,R,t,p){
   const k=ease(t/1.7);sun(c,x-R*.95,y,R*.2,ease(t/.6),p,t);
   for(let i=0;i<4;i++){const r=R*(.55+i*.44),a=(1-k)*(3.6-i*.9)*(i%2?-1:1),cx=x-R*.95;line(c,p.blue,.42,1.6);c.beginPath();c.arc(cx,y,r,-.95*k,.95*k);c.stroke();const px=cx+r*Math.cos(a),py=y+r*Math.sin(a);glow(c,px,py,R*.26,ramp(p,i/4),.5*k);dot(c,px,py,R*(.075+i*.018),ramp(p,i/4));}
   const l=ease((t-1.5)/.5);if(l>0){line(c,p.gold,.9,2.4);c.beginPath();c.moveTo(x-R*.7,y);c.lineTo(x-R*.7+R*1.62*l,y);c.stroke();}
  },
  // A module: its lessons join into one figure.
  module(c,x,y,R,t,p,m){
   const n=Math.max(3,m.value),pts=Array.from({length:n},(_,i)=>{const a=i/n*TAU-Math.PI/2,r=R*(i%2&&n%2===0?.62:.98);return [x+r*Math.cos(a),y+r*Math.sin(a)];}),far=clamp((t-.35)/1.25)*n;
   glow(c,x,y,R*1.1,'255,199,102',.5*ease(t/1.6));line(c,p.blue,.95,2.6);
   for(let i=0;i<n;i++){const u=clamp(far-i);if(!u)break;const a=pts[i],b=pts[(i+1)%n];c.beginPath();c.moveTo(...a);c.lineTo(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);c.stroke();}
   if(far>=n){c.fillStyle='rgba('+p.gold+','+.28*ease((t-1.6)/.5)+')';c.beginPath();pts.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();}
   pts.forEach(([a,b],i)=>{const k=spring((t-i*.08)/.4);dot(c,a,b,R*.085*k,far>=i?p.gold:p.blue);});
  },
  // A best score: rays run round the ring and past the old mark.
  best(c,x,y,R,t,p,m){
   const n=100,far=ease(t/1.5)*m.value,r=R*.62;
   for(let i=0;i<n;i++){const a=i/n*TAU-Math.PI/2,on=i<far,len=on?R*(.1+.3*Math.abs(Math.sin(i*.25)*Math.cos(i*.092+1)))*(1+.12*Math.sin(t*3+i*.4)):R*.05;line(c,on?ramp(p,i/n):p.ink,on?1:.22,Math.max(2,R*.024));c.beginPath();c.moveTo(x+r*Math.cos(a),y+r*Math.sin(a));c.lineTo(x+(r+len)*Math.cos(a),y+(r+len)*Math.sin(a));c.stroke();}
   if(m.from){const a=m.from/100*TAU-Math.PI/2;line(c,p.ink,.85,3);c.beginPath();c.moveTo(x+r*.86*Math.cos(a),y+r*.86*Math.sin(a));c.lineTo(x+r*1.06*Math.cos(a),y+r*1.06*Math.sin(a));c.stroke();}
   c.fillStyle='rgb('+p.ink+')';c.textAlign='center';c.textBaseline='middle';c.font='300 '+Math.round(R*.56)+'px "Hanken Grotesk",sans-serif';c.fillText(String(Math.round(far)),x,y+R*.03);
  },
  // A streak: one sun for each day, crossing the sky.
  streak(c,x,y,R,t,p,m){
   const n=Math.min(m.value,14);line(c,p.blue,.4,1.8);c.setLineDash([2,7]);c.beginPath();c.arc(x,y+R*.75,R*1.25,Math.PI*1.08,Math.PI*1.92);c.stroke();c.setLineDash([]);
   for(let i=0;i<n;i++){const a=Math.PI*(1.08+.84*(n===1?.5:i/(n-1))),k=spring((t-.1-i*.11)/.45),px=x+R*1.25*Math.cos(a),py=y+R*.75+R*1.25*Math.sin(a);if(i===n-1)sun(c,px,py,R*.19,clamp((t-.1-i*.11)/.7),p,t);else{glow(c,px,py,R*.2*k,'255,199,102',.5);dot(c,px,py,R*.075*k,p.gold);}}
   c.fillStyle='rgb('+p.ink+')';c.textAlign='center';c.textBaseline='middle';c.font='300 '+Math.round(R*.78)+'px "Hanken Grotesk",sans-serif';c.globalAlpha=ease(t/.8);c.fillText(String(Math.round(m.value*ease(t/1.4))),x,y+R*.42);c.globalAlpha=1;
  },
  // A count of conversations: one seed for each, opening like a sunflower.
  count(c,x,y,R,t,p,m){
   // The first one is a sun coming up inside spreading rings of sound.
   if(m.value===1){for(let i=0;i<4;i++){const v=t>30?(i+1)/4.6:(t*.42+i/4)%1,r=R*(.42+v*.95);line(c,ramp(p,i/4),(1-v)*.85*ease(t/.6),3);for(const side of [0,Math.PI]){c.beginPath();c.arc(x,y,r,side-.62,side+.62);c.stroke();}}sun(c,x,y,R*.36,ease(t/1.1),p,t);return;}
   const n=Math.min(m.value,300),step=R*.96/Math.sqrt(n);glow(c,x,y,R*1.2,'255,199,102',.55*ease(t));
   for(let i=0;i<n;i++){const k=spring((t-i/n*1.1)/.5),r=step*Math.sqrt(i+.5)*k,a=i*GOLDEN+t*.08;dot(c,x+r*Math.cos(a),y+r*Math.sin(a),Math.min(R*.2,step*.4)*k,ramp(p,i/n));}
  }
 };
 /* Paper-light confetti, thrown up from a point and drifting down. */
 function confetti(n,x,y,force){
  return Array.from({length:n},(_,i)=>{const a=-Math.PI/2+(Math.random()-.5)*2.6,v=force*(.45+Math.random()*.75);return {x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:3+Math.random()*5,r:Math.random()*TAU,w:(Math.random()-.5)*7,hue:i%4,round:i%3===0};});
 }
 function throwAt(c,bits,t,life,p){
  const fade=clamp((life-t)/.9);if(t<0||!fade)return;
  for(const b of bits){const drag=(1-Math.exp(-2.1*t))/2.1,px=b.x+b.vx*drag+Math.sin(t*2+b.r)*9,py=b.y+b.vy*drag+95*t*t*.55;c.save();c.translate(px,py);c.rotate(b.r+b.w*t);c.globalAlpha=fade;c.fillStyle='rgb('+[p.gold,p.blue,p.coral,p.violet][b.hue]+')';if(b.round){c.beginPath();c.arc(0,0,b.s*.5,0,TAU);c.fill();}else{c.scale(1,Math.abs(Math.cos(t*5+b.r))*.85+.15);c.fillRect(-b.s*.5,-b.s*.8,b.s,b.s*1.6);}c.restore();}
 }
 function fit(canvas){const dpr=Math.min(2,devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);return {c,w,h};}
 /* A burst of confetti over the page, for a win that does not stop you. */
 function sparks(target,n=34){
  if(still()||document.hidden||!target?.isConnected)return;
  const b=target.getBoundingClientRect(),canvas=node('cx-sparks',document.body,'canvas'),bits=confetti(n,b.left+b.width/2,b.top+b.height/2,420),p=tones(),from=performance.now();
  const step=now=>{const t=(now-from)/1000;if(t>1.9||document.hidden||!canvas.isConnected){canvas.remove();return;}const {c}=fit(canvas);throwAt(c,bits,t,1.9,p);requestAnimationFrame(step);};
  requestAnimationFrame(step);
 }

 /* ---------- achievements ---------- */
 const RANKS=['Novice','Apprentice','Practitioner','Orator','Master Communicator'],COUNTS=[1,5,10,25,50,75,100,150,200,300],STREAKS=[3,7,14,30,60,100];
 const passed=(list,from,to)=>list.filter(n=>from<n&&to>=n).at(-1);
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');
 function measure(){
  const ladder=window.CommunicatorLadderModel?.snapshot(S.reps,dstr(new Date()))||{completed:0,total:0,stages:[]};
  const best={};for(const r of S.reps)if(r.scoreOrigin==='assistant')best[r.drill]=Math.max(best[r.drill]??-1,r.score);
  return {rank:Math.max(0,RANKS.indexOf(level()[0])),reps:S.reps.length,streak:streak(),ladder:ladder.completed,ladderTotal:ladder.total,stages:ladder.stages.filter(s=>s.passed&&s.unlocked).map(s=>s.title),
   ideas:bigIdeaProgress().filter(i=>i.next===-1).map(i=>i.name),modules:CURRICULUM.filter(m=>m.lessons.every(l=>S.lessonsDone[l.id])).map(m=>({id:m.id,title:m.title.replace(/^Module \d+\s*·\s*/,''),value:m.lessons.length})),best};
 }
 // The biggest win comes first. It takes the scene, and the rest are listed under it.
 function earned(a,b){
  const won=[];
  if(b.ladder>a.ladder)won.push(b.ladder===b.ladderTotal?{kind:'ladder',value:b.ladder,total:b.ladderTotal,title:'Skill ladder complete',detail:'All '+b.ladderTotal+' challenges, with every goal at 4 or more.'}
   :{kind:'ladder',value:b.ladder,total:b.ladderTotal,title:b.stages.find(t=>!a.stages.includes(t))||'Challenge complete',detail:'Challenge '+b.ladder+' of '+b.ladderTotal+' complete. The next one is open.'});
  if(b.rank>a.rank)won.push({kind:'rank',value:b.rank,title:RANKS[b.rank],detail:'You reached a new rank.'});
  for(const name of b.ideas)if(!a.ideas.includes(name))won.push({kind:'idea',value:4,title:name,detail:'All four steps practiced, from the principle to the world.'});
  for(const m of b.modules)if(!a.modules.some(x=>x.id===m.id))won.push({kind:'module',value:m.value,title:m.title,detail:'All '+m.value+' lessons in this module are done.'});
  const run=passed(STREAKS,a.streak,b.streak);if(run)won.push({kind:'streak',value:run,title:run+' days in a row',detail:'You have practiced every day for '+run+' days.'});
  for(const [drill,score] of Object.entries(b.best))if(a.best[drill]>=0&&score>a.best[drill])won.push({kind:'best',value:score,from:a.best[drill],title:'New personal best',detail:drill.replace('Skill ladder · ','')+': '+score+', up from '+a.best[drill]+'.'});
  const n=passed(COUNTS,a.reps,b.reps);if(n)won.push({kind:'count',value:n,title:n===1?'Your first conversation':n+' conversations',detail:n===1?'One practice saved. The next one gets easier.':'You have practiced '+n+' times.'});
  return won;
 }

 let open=null;
 function scene(won,xpGain){
  if(!won?.length||document.hidden)return;
  open?.();
  const [m,...rest]=won,calm=still(),shell=document.createElement('div');shell.className='cx-scene'+(calm?' is-still':'');
  const canvas=node('cx-scene-art',shell,'canvas'),copy=document.createElement('div');copy.className='cx-scene-copy';copy.setAttribute('role','status');shell.append(copy);document.body.append(shell);
  const add=(tag,name,text)=>{const n=document.createElement(tag);n.className=name;n.textContent=text;copy.append(n);return n;};
  add('b','cx-scene-title',m.title);add('p','cx-scene-detail',m.detail);
  if(rest.length)add('p','cx-scene-more','Also: '+rest.slice(0,3).map(r=>r.kind==='rank'?r.title+' rank':r.title).join(', '));
  if(xpGain)add('p','cx-scene-xp','+'+xpGain+' XP');
  add('p','cx-scene-tap','Tap to continue');
  const from=performance.now(),bits=[];let frame=0,burst=false,timer=0;
  const draw=now=>{
   const t=calm?60:(now-from)/1000,{c,w,h}=fit(canvas),R=Math.min(w*.31,h*.18,200),x=w/2,y=h*.36,p=tones();
   if(!calm){const k=ease(t/1.2);c.save();c.translate(x,y);c.rotate(t*.07);for(let i=0;i<16;i++){c.rotate(TAU/16);c.fillStyle='rgba(255,255,255,'+(dark()?.055:.34)*k+')';c.beginPath();c.moveTo(0,0);const far=Math.hypot(w,h);c.lineTo(far*Math.cos(-.09),far*Math.sin(-.09));c.lineTo(far*Math.cos(.09),far*Math.sin(.09));c.fill();}c.restore();
    for(let i=0;i<2;i++){const u=clamp((t-1.15-i*.22)/1);if(u>0&&u<1){line(c,p.gold,(1-u)*.8,3*(1-u)+1);c.beginPath();c.arc(x,y,R*(1+u*2.4),0,TAU);c.stroke();}}}
   EMBLEMS[m.kind](c,x,y,R,calm?60:t,p,m);
   if(!calm){if(!burst&&t>1.15){burst=true;bits.push(...confetti(w>700?120:80,x,y,Math.min(900,h*.95)));}if(burst)throwAt(c,bits,t-1.15,3.6,p);frame=requestAnimationFrame(draw);}
  };
  const again=()=>{if(calm)draw(performance.now());};
  const close=()=>{if(!open)return;open=null;clearTimeout(timer);removeEventListener('keydown',key,true);removeEventListener('resize',again);shell.classList.add('is-leaving');setTimeout(()=>{cancelAnimationFrame(frame);shell.remove();},calm?0:380);};
  const key=e=>{if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();}close();};
  open=close;shell.addEventListener('click',close);addEventListener('keydown',key,true);addEventListener('resize',again);timer=setTimeout(close,5200);
  if(calm)draw(from);else frame=requestAnimationFrame(draw);
 }
 // Compare the records either side of a save. The result of the save is passed straight through.
 function watchSave(fn,after){
  return function(...args){
   let before=null,xpBefore=0;try{before=measure();xpBefore=xp();}catch{}
   const result=fn.apply(this,args);
   try{if(before){const won=earned(before,measure());if(won.length)scene(won,xp()-xpBefore);after?.(won,...args);}}catch(error){console.warn('Achievement scene skipped',error);}
   return result;
  };
 }

 /* ---------- milestones on Progress: what is earned so far, each one replayable ---------- */
 function milestones(){
  const now=measure(),list=[],top=Object.entries(now.best).sort((a,b)=>b[1]-a[1])[0],n=passed(COUNTS,0,now.reps),longest=typeof longestStreak==='function'?longestStreak():now.streak,run=passed(STREAKS,0,longest);
  if(now.rank)list.push({kind:'rank',value:now.rank,title:RANKS[now.rank],detail:'Your rank so far.'});
  if(now.ladder)list.push({kind:'ladder',value:now.ladder,total:now.ladderTotal,title:now.ladder===now.ladderTotal?'Skill ladder complete':now.ladder+' of '+now.ladderTotal+' challenges',detail:'Skill ladder challenges complete.'});
  if(now.ideas.length)list.push({kind:'idea',value:4,title:plural(now.ideas.length,'big idea'),detail:now.ideas.join(', ')+'.'});
  if(now.modules.length)list.push({kind:'module',value:now.modules.at(-1).value,title:plural(now.modules.length,'module'),detail:now.modules.map(m=>m.title).join(', ')+'.'});
  if(top)list.push({kind:'best',value:top[1],title:'Best score '+top[1],detail:top[0].replace('Skill ladder · ','')+'.'});
  if(run)list.push({kind:'streak',value:run,title:run+' days in a row',detail:'Your longest run is '+longest+' days.'});
  if(n)list.push({kind:'count',value:n,title:n===1?'First conversation':n+' conversations',detail:'You have practiced '+plural(now.reps,'time')+'.'});
  return list;
 }
 const paintMedals=()=>{for(const b of document.querySelectorAll('.cx-medal')){const {c,w,h}=fit(b.firstChild);if(w)EMBLEMS[b.medal.kind](c,w/2,h/2,Math.min(w,h)*.33,60,tones(),b.medal);}};
 function shelf(main){
  if(typeof curPage==='undefined'||curPage!=='progress'||main.querySelector('.cx-medals'))return;
  const list=milestones(),after=main.querySelector('.cm-feature')?.closest('.card,.cl-next,.cm-feature');if(!list.length||!after)return;
  const card=document.createElement('section');card.className='card cx-medals';card.innerHTML='<h2>Milestones</h2><p class="muted">Tap one to see it again.</p><div></div>';
  for(const m of list){const b=document.createElement('button');b.type='button';b.className='cx-medal';b.medal=m;b.style.setProperty('--n',list.indexOf(m));b.append(node('',null,'canvas'),Object.assign(document.createElement('span'),{textContent:m.title}));b.addEventListener('click',()=>scene([m]));card.lastChild.append(b);}
  after.after(card);paintMedals();
 }

 /* ---------- score reveal: rays run round to the score, then goals fill ---------- */
 let shownScore='';
 function reveal(main){
  const box=main.querySelector('.cg-score');if(!box){shownScore='';return;}
  const score=Number(box.dataset.score)||0,id=score+'|'+(typeof curDrill!=='undefined'&&curDrill?curDrill.id:'');
  if(id===shownScore)return;shownScore=id;if(still()||!box.animate)return;
  const again=document.createElement('button');again.type='button';again.className='btn ghost cx-again';again.textContent='Replay';again.addEventListener('click',()=>play(main,box,score));
  box.after(again);play(main,box,score);
 }
 let turn=0;
 function play(main,box,score){
  // The ring starts where the last score ended, then climbs or falls to the new one.
  const mine=++turn,last=box.dataset.last===undefined?0:Number(box.dataset.last),rays=[...box.querySelectorAll('.cg-rays path')],figure=box.querySelector('strong'),hold=last?650:150,each=Math.max(9,Math.min(26,900/Math.max(1,Math.abs(score-last))));let end=null;
  rays.forEach(r=>r.getAnimations().forEach(a=>a.cancel()));
  rays.forEach((ray,i)=>{
   if(i<score&&i>=last)end=ray.animate([{strokeDasharray:'0 60',opacity:0},{strokeDasharray:'52 60',opacity:1,offset:.6},{strokeDasharray:'60 60',opacity:1}],{duration:460,delay:hold+(i-last)*each,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'});
   else if(i<Math.min(last,score))ray.animate([{opacity:.25},{opacity:1}],{duration:400,delay:i*3,fill:'backwards'});
  });
  const from=performance.now(),span=Math.abs(score-last)*each+300,plain=String(score);
  const count=now=>{if(mine!==turn||!figure.isConnected)return;const u=clamp((now-from-hold)/span);figure.textContent=u<1?String(Math.round(last+(score-last)*ease(u))):plain;if(u<1)requestAnimationFrame(count);};
  if(last!==score)requestAnimationFrame(count);
  const holder=box.closest('.rubric,.cg,.card')||main;for(const n of [box,holder]){const name=n===box?'is-revealed':'cx-reveal';n.classList.remove(name);void n.offsetWidth;n.classList.add(name);}
  const up=box.dataset.last!==undefined&&score>last;
  if(end&&(score>=70||up))end.finished.then(()=>{if(mine===turn)sparks(box.querySelector('svg'),score>=85?90:54);},()=>{});
  // The skill that grew most lights up when you reach it.
  const lead=holder.querySelector('.is-most-improved');if(lead&&window.IntersectionObserver){lead.classList.remove('is-lit');const see=new IntersectionObserver(list=>{if(!list.some(e=>e.isIntersecting))return;see.disconnect();lead.classList.add('is-lit');setTimeout(()=>sparks(lead.querySelector('dt'),22),500);},{threshold:.9});see.observe(lead);}
 }

 /* ---------- the moving sky ---------- */
 function sky(){
  const box=node('cx-sky',document.body);
  for(const name of ['a','b','c'])node('cx-cloud is-'+name,box,'i');
  const flock=node('cx-flock',box);flock.innerHTML='<i></i><i></i><i></i>';
  for(let i=0;i<9;i++){const m=node('cx-mote',box,'i');m.style.cssText='left:'+(6+i*37%89)+'%;top:'+(18+i*53%66)+'%;--s:'+(3+i%3*1.5)+'px;animation-duration:'+(15+i*3.1)+'s;animation-delay:'+(-i*4.7)+'s';}
  const rest=()=>box.classList.toggle('is-resting',document.hidden);document.addEventListener('visibilitychange',rest);rest();
 }
 /* First light: once a session the sun rises from the hills to its place in the sky. */
 function dawn(){
  if(still()||automated||document.hidden)return;
  try{if(sessionStorage.getItem('mc_first_light'))return;sessionStorage.setItem('mc_first_light','1');}catch{return;}
  const shell=node('cx-dawn',document.body);shell.innerHTML='<i class="cx-dawn-sun"></i><i class="cx-dawn-hills"></i><b>Communicator</b>';
  const done=()=>{if(shell.classList.contains('is-leaving'))return;shell.classList.add('is-leaving');setTimeout(()=>shell.remove(),520);};
  shell.addEventListener('pointerdown',done);setTimeout(done,1500);
 }

 function init(){
  sky();dawn();
  const main=document.getElementById('main');let queued=false;
  const look=()=>{queued=false;shelf(main);reveal(main);};
  new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(look);}}).observe(main,{childList:true,subtree:true});
  new MutationObserver(paintMedals).observe(root,{attributes:true,attributeFilter:['data-atlas-theme']});
  addEventListener('resize',paintMedals);document.fonts?.ready.then(paintMedals);
  const hook=()=>{if(window.CommunicatorMoments.ready)return;window.CommunicatorMoments.ready=true;
   finishDrill=watchSave(finishDrill);
   doneLesson=watchSave(doneLesson,(won,id)=>{if(!won.length&&S.lessonsDone[id])sparks(document.querySelector('#main button.check.done[onclick*="'+CSS.escape(id)+'"]'));});
   look();};
  if(window.CommunicatorGuided)hook();else{window.addEventListener('communicator-ready',()=>queueMicrotask(hook));setTimeout(hook,1500);}
 }
 window.CommunicatorMoments={scene,earned,measure,milestones,ready:false,
  kit:{EMBLEMS,tones,still,fit,confetti,throwAt,dot,glow,line,sun,ramp,clamp,ease,spring}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

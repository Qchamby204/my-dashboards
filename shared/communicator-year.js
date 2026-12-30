/* Your year: a short replayable reel made from saved practices. Everything in it is
   worked out from the records each time it opens, and it never writes any. Under
   reduced motion each page is still and only moves on when you ask. */
(()=>{
 'use strict';
 const root=document.documentElement,M=window.CommunicatorMoments;
 if(root.dataset.atlasApp!=='communication-trainer'||!M?.kit||window.CommunicatorYear)return;
 const {EMBLEMS,tones,still,fit,confetti,throwAt,dot,glow,line,sun,ramp,clamp,ease,spring}=M.kit,TAU=Math.PI*2,PAGE=5200;
 const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const many=(n,word)=>n+' '+word+(n===1?'':'s'),day=d=>d.toLocaleDateString('en-CA',{month:'long',day:'numeric'});
 const own=()=>S.reps.map(r=>({...r,when:new Date(r.date)})).filter(r=>!isNaN(r.when)&&r.when<=new Date()).sort((a,b)=>a.when-b.when);
 const years=()=>[...new Set(own().map(r=>r.when.getFullYear()))].sort((a,b)=>b-a);
 // A record keeps its topic but not its category, so find it in the topic banks. A topic that has left them is not counted.
 function categories(reps){
  const where=new Map(),put=(text,cat)=>{const key=normT(text);if(key&&!where.has(key))where.set(key,cat);};
  for(const idea of BIG_IDEAS)for(const step of idea.steps)put(step,'bigideas');
  for(const cat of Object.keys(DEFAULT_TOPICS)){for(const text of DEFAULT_TOPICS[cat].items||[])put(text,cat);for(const text of editionTopics(cat))put(text,cat);}
  for(const t of S.customTopics)put(t.text,t.cat);
  const tally=new Map();for(const text of new Set(reps.map(r=>normT(r.topic)))){const cat=where.get(text);if(cat&&DEFAULT_TOPICS[cat])tally.set(cat,(tally.get(cat)||0)+1);}
  return [...tally].sort((a,b)=>b[1]-a[1]);
 }
 function longest(reps){
  const days=[...new Set(reps.map(r=>r.date.slice(0,10)))].sort();let best=0,run=0,last=0;
  for(const d of days){const n=Date.parse(d)/864e5;run=n-last===1?run+1:1;last=n;best=Math.max(best,run);}return best;
 }
 /* The biggest rise between the first and second half of the year's reviews. */
 function grown(year){
  const list=S.grades.filter(g=>new Date(g.date).getFullYear()===year).sort((a,b)=>String(a.date).localeCompare(String(b.date)));let top=null;
  for(const [key,label] of GRADE_DIMS){const v=list.map(g=>g.scores?.[key]).filter(n=>n!=null);if(v.length<4)continue;const half=Math.floor(v.length/2),mean=a=>a.reduce((x,y)=>x+y,0)/a.length,from=mean(v.slice(0,half)),to=mean(v.slice(-half));if(to-from>=.3&&(!top||to-from>top.to-top.from))top={label,from,to};}
  return top;
 }
 function chapters(year){
  const reps=own().filter(r=>r.when.getFullYear()===year);if(!reps.length)return [];
  const topics=new Set(reps.map(r=>normT(r.topic))).size,scored=reps.filter(r=>r.scoreOrigin==='assistant'),best=scored.reduce((a,r)=>!a||r.score>a.score?r:a,null),run=longest(reps),cats=categories(reps),up=grown(year),months=Array(12).fill(0);for(const r of reps)months[r.when.getMonth()]++;
  const busy=months.indexOf(Math.max(...months)),keys=new Set(reps.map(r=>normT(r.topic))),steps=BIG_IDEAS.reduce((n,i)=>n+i.steps.filter(s=>keys.has(normT(s))).length,0),list=[];
  list.push({art:'rank',title:'Your '+year,text:reps.length===1?'It started on '+day(reps[0].when)+'.':'From '+day(reps[0].when)+' to '+day(reps.at(-1).when)+'.'});
  list.push({art:'count',value:reps.length,title:many(reps.length,'conversation'),text:'You talked through '+many(topics,'topic')+'.'});
  if(cats[0]?.[1]>1)list.push({scene:cats[0][0],title:DEFAULT_TOPICS[cats[0][0]].name,text:'You came back to this most, with '+cats[0][1]+' topics'+(cats[1]?'. Next was '+DEFAULT_TOPICS[cats[1][0]].name+'.':'.')});
  if(scored.length>2)list.push({art:'climb',values:scored.map(r=>r.score),title:'Every score you earned',text:'Your first was '+scored[0].score+' and your latest was '+scored.at(-1).score+'.'});
  if(best)list.push({art:'best',value:best.score,title:'Your best: '+best.score,text:best.topic});
  if(up)list.push({art:'grow',from:up.from,to:up.to,title:up.label+' grew most',text:'From '+up.from.toFixed(1)+' to '+up.to.toFixed(1)+' out of 10, between the first and second half of your reviews.'});
  if(run>1)list.push({art:'streak',value:run,title:run+' days in a row',text:'That was your longest run of the year.'});
  if(months.filter(Boolean).length>1)list.push({art:'months',values:months,at:busy,title:MONTHS[busy],text:'Your busiest month, with '+many(months[busy],'practice')+'.'});
  if(steps)list.push({scene:'bigideas',title:many(steps,'big idea step'),text:'Each one started from a first principle and moved outward.'});
  list.push({art:'end',title:'That was '+year,text:[many(reps.length,'conversation'),many(topics,'topic'),best?'best score '+best.score:''].filter(Boolean).join(', ')+'.',party:true});
  return list;
 }
 const ART={
  // Each score is a light, and a line joins them through the year.
  climb(c,x,y,R,t,p,m){
   const v=m.values,n=v.length,lo=Math.max(0,Math.min(...v)-8),hi=Math.min(100,Math.max(...v)+6),at=i=>[x-R*1.15+R*2.3*i/(n-1),y+R*.75-R*1.5*(v[i]-lo)/Math.max(1,hi-lo)],far=ease(t/2)*(n-1);
   line(c,p.ink,.25,2);c.beginPath();c.moveTo(x-R*1.2,y+R*.9);c.lineTo(x+R*1.2,y+R*.9);c.stroke();line(c,p.blue,.95,3);c.beginPath();for(let i=0;i<=Math.floor(far);i++)c[i?'lineTo':'moveTo'](...at(i));const f=far%1,i=Math.floor(far);let tip=at(Math.min(i,n-1));if(f&&i<n-1){const a=at(i),b=at(i+1);tip=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];c.lineTo(...tip);}c.stroke();
   for(let j=0;j<n;j++)if(j<=far)dot(c,...at(j),Math.max(2,Math.min(6,R*2/n)),ramp(p,j/n));glow(c,...tip,R*.3,'255,199,102',.9);dot(c,...tip,R*.07,p.gold);
  },
  // One bar per month, with the sun over the busiest.
  months(c,x,y,R,t,p,m){
   const top=Math.max(...m.values),w=R*2.4/12;for(let i=0;i<12;i++){const k=spring((t-.15-i*.07)/.5),h=Math.max(R*.05,R*1.25*m.values[i]/top)*k,px=x-R*1.2+i*w,hot=i===m.at;c.fillStyle=m.values[i]?'rgba('+(hot?p.gold:p.blue)+','+(hot?1:.75)+')':'rgba('+p.ink+',.2)';c.beginPath();c.roundRect(px+w*.14,y+R*.75-h,w*.72,h,Math.min(7,w*.25,h/2));c.fill();c.fillStyle='rgb('+p.ink+')';c.font='600 '+Math.max(11,Math.round(R*.105))+'px "Hanken Grotesk",sans-serif';c.textAlign='center';c.textBaseline='top';c.globalAlpha=clamp(k);c.fillText(MONTHS[i][0],px+w/2,y+R*.84);c.globalAlpha=1;}
   sun(c,x-R*1.2+(m.at+.5)*w,y+R*.75-R*1.25-R*.2,R*.12,ease((t-1.1)/.6),p,t);
  },
  // The ring opens from the first average to the second.
  grow(c,x,y,R,t,p,m){
   const go=m.from+(m.to-m.from)*ease((t-.7)/1.4),r=R*.72;line(c,p.ink,.16,R*.17);c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();const a=-Math.PI/2,b=a+TAU*m.from/10*ease(t/.6),z=a+TAU*go/10;line(c,p.gold,1,R*.17);if(t>.7){c.beginPath();c.arc(x,y,r,a,z);c.stroke();}line(c,p.blue,1,R*.17);c.beginPath();c.arc(x,y,r,a,b);c.stroke();glow(c,x+r*Math.cos(z),y+r*Math.sin(z),R*.34,'255,199,102',.8*clamp((t-.7)/.4));
   c.fillStyle='rgb('+p.ink+')';c.textAlign='center';c.textBaseline='middle';c.font='300 '+Math.round(R*.52)+'px "Hanken Grotesk",sans-serif';c.fillText(go.toFixed(1),x,y+R*.03);
  },
  end(c,x,y,R,t,p){sun(c,x,y,R*.44,ease(t/1.1),p,t);for(let i=0;i<3;i++){const v=t>30?(i+1)/3.6:(t*.3+i/3)%1;line(c,ramp(p,i/3),(1-v)*.8,2.6);c.beginPath();c.arc(x,y,R*(.6+v*.9),0,TAU);c.stroke();}}
 };
 function open(year,from){
  const list=chapters(year);if(!list.length||document.querySelector('.cy-reel'))return;
  const calm=still(),box=document.createElement('dialog');box.className='cy-reel';box.setAttribute('aria-label','Your '+year+' in review');
  box.innerHTML='<div class="cy-sky" aria-hidden="true"></div><canvas aria-hidden="true"></canvas><div class="cy-bars" aria-hidden="true">'+list.map(()=>'<i><b></b></i>').join('')+'</div>'+
   '<button type="button" class="cy-side is-back" tabindex="-1" aria-hidden="true"></button><button type="button" class="cy-side is-on" tabindex="-1" aria-hidden="true"></button>'+
   '<div class="cy-copy" aria-live="polite"><h2></h2><p></p></div><div class="cy-tools"><button type="button" data-go="back">Back</button>'+(calm?'':'<button type="button" data-go="pause">Pause</button>')+'<button type="button" data-go="next">Next</button><button type="button" data-go="close">Close</button></div>';
  // Shared dialog styles draw a centred sheet. This one fills the screen, notch included.
  for(const [name,value] of [['border','0'],['border-radius','0'],['width','100%'],['height','100%'],['max-width','none'],['max-height','none'],['inset','0'],['overflow','hidden'],['padding','0']])box.style.setProperty(name,value,'important');
  document.body.append(box);
  const canvas=box.querySelector('canvas'),copy=box.querySelector('.cy-copy'),bars=[...box.querySelectorAll('.cy-bars b')],tool=name=>box.querySelector('[data-go="'+name+'"]');
  let at=0,spent=0,last=0,frame=0,paused=false,bits=null,scene=null;
  const paint=()=>{
   const m=list[at],t=calm?60:spent/1000,{c,w,h}=fit(canvas),R=Math.min(w*.31,h*.18,210),x=w/2,y=h*(h<520?.31:.37),p=tones();
   if(!calm){c.save();c.translate(x,y);c.rotate((at*5+t)*.05);const far=Math.hypot(w,h);c.fillStyle='rgba(255,255,255,'+(root.dataset.atlasTheme==='dark'?.045:.28)*ease(t)+')';for(let i=0;i<14;i++){c.rotate(TAU/14);c.beginPath();c.moveTo(0,0);c.lineTo(far*Math.cos(-.1),far*Math.sin(-.1));c.lineTo(far*Math.cos(.1),far*Math.sin(.1));c.fill();}c.restore();}
   if(scene){const sw=Math.min(w-32,620),sh=Math.min(h*(h<520?.4:.36),sw/2.3),k=calm?1:ease(t/.7);c.save();c.globalAlpha=k;c.translate((w-sw)/2,y-sh/2+(1-k)*26);scene.draw(c,sw,sh,calm?-1:t);c.restore();}else (ART[m.art]||EMBLEMS[m.art])(c,x,y,R,t,p,m);
   if(m.party&&!calm){if(!bits&&t>.9)bits=confetti(w>700?130:90,x,y,Math.min(900,h*.95));if(bits)throwAt(c,bits,t-.9,3.8,p);}
   bars.forEach((b,i)=>{b.style.transform='scaleX('+(i<at||calm&&i===at?1:i===at?clamp(spent/PAGE):0)+')';});
  };
  const show=n=>{
   if(n<0||n>=list.length)return;at=n;spent=0;bits=null;const m=list[at];scene=m.scene?window.CommunicatorScenes.scene(m.scene):null;copy.classList.remove('is-in');void copy.offsetWidth;copy.classList.add('is-in');
   copy.children[0].textContent=m.title;copy.children[1].textContent=m.text;tool('back').disabled=at===0;if(tool('pause'))tool('pause').hidden=at===list.length-1;tool('next').textContent=at===list.length-1?'Watch again':'Next';paint();
  };
  const step=now=>{frame=requestAnimationFrame(step);const gap=Math.min(60,now-(last||now));last=now;if(document.hidden)return;if(!paused)spent+=gap;if(spent>=PAGE&&at<list.length-1&&!paused){show(at+1);return;}if(!paused)paint();};
  const hold=on=>{paused=on;const b=tool('pause');if(b)b.textContent=on?'Play':'Pause';};
  const next=()=>{hold(false);show(at===list.length-1?0:at+1);},back=()=>{hold(false);show(Math.max(0,at-1));};
  box.addEventListener('click',e=>{const go=e.target.closest('[data-go]')?.dataset.go;if(go==='next')next();else if(go==='back')back();else if(go==='pause')hold(!paused);else if(go==='close')box.close();else if(e.target.matches('.is-back'))back();else if(e.target.matches('.is-on')&&at<list.length-1)next();});
  box.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&at<list.length-1)next();if(e.key==='ArrowLeft')back();});
  const redraw=()=>paint();addEventListener('resize',redraw);
  box.addEventListener('close',()=>{cancelAnimationFrame(frame);removeEventListener('resize',redraw);box.remove();if(from?.isConnected)from.focus({preventScroll:true});});
  box.showModal();show(0);tool('next').focus({preventScroll:true});if(!calm)frame=requestAnimationFrame(step);
 }
 function card(){
  if(typeof curPage==='undefined'||curPage!=='progress'||document.querySelector('#main .cy-card'))return;
  const list=years(),after=document.querySelector('#main .cx-medals')||document.querySelector('#main .cm-feature');if(!list.length||!after)return;
  const box=document.createElement('section'),n=own().filter(r=>r.when.getFullYear()===list[0]).length;box.className='card cy-card';
  box.innerHTML='<h2>Your '+list[0]+' in review</h2><p class="muted">'+(n===1?'One conversation so far. The reel grows as you practice.':'A short look back at '+n+' conversations.')+'</p><div class="cg-row"></div>';
  list.slice(0,4).forEach((year,i)=>{const b=document.createElement('button');b.type='button';b.className='btn '+(i?'ghost':'communication-primary');b.textContent=i?String(year):'Play your '+year;b.setAttribute('aria-label','Play your '+year+' in review');b.addEventListener('click',()=>open(year,b));box.lastChild.append(b);});
  after.after(box);
 }
 function init(){const main=document.getElementById('main');let queued=false;new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;card();});}}).observe(main,{childList:true,subtree:true});card();}
 window.CommunicatorYear=Object.freeze({open,chapters,years});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* A short practice loop over the original timer, drafts, goals and verified saves. */
(()=>{
 function start(){
  const M=window.CommunicatorLadderModel,P=window.CommunicationImprovements;
  if(!M||!P||!window.CommunicatorLearning||window.CommunicatorLadder)return;
  const oldDash=pageDash,oldProgress=pageProgress,oldDrill=drillView,oldRender=render;
  const snap=()=>M.snapshot(S.reps,dstr(new Date()));
  const button=(text,id)=>'<button class="btn" type="button" data-ladder-start="'+id+'">'+text+'</button>';
  // Reframe existing nodes so drafts, handlers and source-owned records stay intact.
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
  // A running drill shows its countdown ring. Every other opening gets a picture
  // drawn from the page's own numbers by communicator-space.js.
  function illustration(kind,card){
   if(!card.classList.contains('drillcard'))return window.CommunicatorSpace.picture(kind,card);
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 200 200');svg.setAttribute('fill','none');svg.setAttribute('aria-hidden','true');svg.setAttribute('data-illustration',kind);svg.classList.add('cm-feature-art');
   svg.innerHTML='<g transform="rotate(-90 100 100)"><circle class="cm-clock-track" cx="100" cy="100" r="86" pathLength="240"/><circle class="cm-clock-arc" id="cm-timer-arc" cx="100" cy="100" r="86" pathLength="100" stroke-dasharray="100" stroke-dashoffset="'+timerOffset()+'"/></g>';
   return svg;
  }
  function timerOffset(){
   const total=curDrill?.drill.time;
   return total>0?100*(1-Math.max(0,Math.min(1,timerLeft/total))):100;
  }
  function stageRail(roadmap){
   const rail=make('div','cm-stage-rail');
   rail.setAttribute('role','group');rail.setAttribute('aria-label','Explore the skill ladder');
   const cards=roadmap.querySelectorAll('.cl-stage');
   snap().stages.forEach((stage,i)=>{
    const state=stage.unlocked?(stage.passed?'Completed':'Ready'):'Up next';
    const key=make('button','cm-stage-key');key.type='button';
    key.dataset.state=state;key.title=stage.title+' · '+state;
    key.setAttribute('aria-label','View '+stage.title+' · '+state);
    key.innerHTML=emblem(stage);
    key.addEventListener('click',()=>{
     roadmap.open=true;const target=cards[i];target.tabIndex=-1;
     target.focus({preventScroll:true});target.scrollIntoView({block:'center',behavior:'instant'});
    });
    rail.append(key);
   });
   return rail;
  }
  function scoreTrend(){
   const {scores:samples,reviewed}=P.recentScores(),name=reviewed?'Recent scores from Claude':'Your earlier self-scores';
   if(!samples.length)return null;
   const chart=make('figure','cm-trend'),caption=make('figcaption','',name);
   const last=make('strong','',samples.at(-1)+'/100');caption.append(last);
   const points=samples.map((score,i)=>[samples.length===1?144:8+i*272/(samples.length-1),52-score*.44]);
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 288 60');svg.setAttribute('role','img');
   svg.setAttribute('aria-label',name+', oldest first: '+samples.join(', ')+', out of 100.');
   svg.innerHTML='<path class="cm-guides" d="M8 8h272M8 30h272M8 52h272"/><polyline points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3"/>').join('');
   chart.append(caption,svg);return chart;
  }
  function moduleMeter(module){
   const row=make('div','cm-module-meter');row.setAttribute('aria-hidden','true');
   for(const lesson of module.lessons){const part=make('i');if(S.lessonsDone[lesson.id])part.className='is-read';row.append(part);}
   return row;
  }
  function frame(card,{kind='speak',rail,title,nodes=[],actions=[]}){
   if(!card||!title||card.classList.contains('cm-feature'))return;
   const support=make('div','cm-feature-support');while(card.firstChild)support.append(card.firstChild);
   const top=make('div','cm-feature-rail'),body=make('div','cm-feature-body'),heading=make('div','cm-feature-title');
   if(typeof rail==='string')top.textContent=rail;else if(rail)top.append(rail);
   card.dataset.studio=kind;
   heading.append(title);
   const copy=make('div','cm-feature-copy'),stage=make('div','cm-stage');
   copy.append(heading);for(const node of nodes)if(node)copy.append(node);
   const roadmap=support.querySelector('.cl-roadmap');
   if(roadmap)stage.append(stageRail(roadmap));
   if(card.classList.contains('communication-career')){const trend=scoreTrend();if(trend)copy.append(trend);}
   body.append(copy,stage);
   card.append(top,body);stage.prepend(illustration(kind,card));
   const footer=actions instanceof Element?actions:make('div','cm-feature-footer');if(Array.isArray(actions))for(const action of actions)if(action)footer.append(action);footer.classList.add('cm-feature-footer');
   for(const n of support.querySelectorAll('.communication-topic-heading'))if(!n.querySelector('h2')){for(const help of n.querySelectorAll('.atlas-info'))footer.append(help);if(!n.childElementCount)n.remove();}
   for(const n of support.querySelectorAll('.communicator-session-actions'))if(!n.childElementCount)n.remove();
   card.classList.add('cm-feature');if(card.classList.contains('drillcard'))card.classList.add('cm-feature-live');if(footer.childElementCount)card.append(footer);
   if(support.childElementCount)card.append(support);
  }
  function craft(){
   const main=document.getElementById('main');if(!main)return;
   for(const card of main.querySelectorAll('.cg-next'))frame(card,{rail:card.querySelector('.cl-heading'),title:card.querySelector('h2'),nodes:[card.querySelector('.cl-meta')],actions:card.querySelector('.cl-actions')});
   for(const card of main.querySelectorAll('.cl-next'))frame(card,{rail:card.querySelector('.cl-heading'),title:card.querySelector('h2'),nodes:[card.querySelector(':scope>p'),card.querySelector('.cl-meta')],actions:card.querySelector('.cl-actions')});
   for(const card of main.querySelectorAll('.communication-resume,.communication-library'))frame(card,{kind:card.classList.contains('communication-library')?'learn':'practice',rail:card.classList.contains('communication-resume')?'Continue your practice':'From your Library',title:card.querySelector('h2'),nodes:[...card.querySelectorAll(':scope>p')],actions:[...card.querySelectorAll(':scope>button,:scope>a,:scope>.flex')]});
   const lesson=main.querySelector('.communication-learning-next');if(lesson)frame(lesson,{kind:'learn',rail:lesson.querySelector('p'),title:lesson.querySelector('h2'),nodes:[lesson.querySelector('p:nth-of-type(2)')],actions:[lesson.querySelector(':scope>button')]});
   for(const card of main.querySelectorAll('.communicator-session')){card.querySelector('.communication-topic-heading h2')?.remove();const ref=main.querySelector('#communicator-reference');frame(card,{kind:'invest',rail:'Investing'+(ref?' · '+ref.selectedOptions[0].textContent:''),title:card.querySelector('h3'),nodes:[card.querySelector(':scope>p'),card.querySelector('.communicator-session-footer>span')],actions:card.querySelector('.communicator-session-actions')});}
   if(curPage==='train'&&!curDrill){
    const card=main.querySelector('.communication-practice-opening');
    if(card){
     frame(card,{kind:'practice',rail:card.querySelector('.practice-preview-meta'),title:card.querySelector('h2'),nodes:[card.querySelector('p')],actions:card.querySelector('.flex')});
     const shortcut=main.querySelector('.communication-topic-shortcut');if(shortcut)card.after(shortcut);
    }
   }
   if(curPage==='train'&&curDrill){const card=main.querySelector('.drillcard');if(card){const topic=card.querySelector('.topic'),label=card.querySelector('.tag'),timer=card.querySelector('#timer');frame(card,{kind:'practice',rail:label,title:topic,nodes:[card.querySelector(':scope>.muted')],actions:timer?.nextElementSibling?.classList.contains('flex')?timer.nextElementSibling:[]});
    // The countdown sits inside its own ring.
    if(timer)card.querySelector('.cm-stage')?.append(timer);}}
   if(curPage==='topics'){const card=main.querySelector(':scope>.card');frame(card,{kind:'topics',rail:'Your practice bank',title:card?.querySelector('h2'),nodes:[card?.querySelector('p')],actions:[card?.querySelector('[data-topic-add]'),card?.querySelector('[data-weekly-copy]')]});}
   if(curPage==='progress'){
    const rank=main.querySelector('.communication-career');if(rank){const action=make('button','btn communication-primary','Start a practice');action.type='button';action.addEventListener('click',()=>nav('train'));frame(rank,{kind:'progress',rail:rank.querySelector('.communication-career-top'),title:rank.querySelector('h2'),nodes:[rank.querySelector('.communication-rank-line'),rank.querySelector('.bar')],actions:[action]});if(!main.querySelector('.communication-saved'))main.prepend(rank);}
    for(const card of main.querySelectorAll('.communication-saved')){card.querySelector(':scope>.cl-emblem')?.remove();frame(card,{kind:'review',rail:card.querySelector('.cl-kicker')||'Saved practice',title:card.querySelector('h2'),nodes:[card.querySelector('.cl-result'),...card.querySelectorAll(':scope>p')],actions:card.querySelector('.cl-actions')||[]});}
   }
   main.querySelectorAll('.communication-module').forEach((module,i)=>{
    if(CURRICULUM[i])module.querySelector('h2')?.after(moduleMeter(CURRICULUM[i]));
   });
   const lead=main.querySelector('.cm-feature');
   if(lead){main.prepend(lead);if(!lead.classList.contains('cm-feature-live')){const support=lead.querySelector(':scope>.cm-feature-support');if(support){support.classList.add('cm-opening-support');lead.after(support);}}}

  }
  function emblem(stage){const paths={'clarity':'M12 4v16M4 12h16M7 7l10 10M17 7L7 17','story':'M5 5h14v14H5zM8 9h8M8 13h5','listen':'M8 16c-6-8 9-15 10-5 0 5-6 3-6 8M11 10c0-3 5-3 4 1','sales':'M4 6h16v10H9l-5 4zM8 10h8','adapt':'M5 10a7 7 0 0 1 13-3l2 3M20 4v6h-6M19 14a7 7 0 0 1-13 3l-2-3M4 20v-6h6'};return '<span class="cl-emblem '+(stage.passed&&stage.unlocked?'is-earned':'')+'" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[stage.skill]+'"/></svg></span>';}
  const bestLabel=stage=>stage.reviewed?'Best score':'Earlier self-score';
  function mastery(s){const scored=s.stages.filter(c=>c.best!==null),reviewed=scored.filter(c=>c.reviewed),best=(reviewed.length?reviewed:scored).sort((a,b)=>b.best-a.best)[0];return best?'<p class="cl-mastery">Strongest challenge · <strong>'+esc(best.title)+'</strong> · '+best.best+'/100</p>':'';}
  function home(){const s=snap(),c=s.next;return '<section class="card cl-next"><div class="cl-heading"><span class="cl-kicker">Skill ladder</span><span>'+s.completed+' / '+s.total+' completed</span></div><h2>'+esc(c.title)+'</h2><p>'+esc(c.focus)+'</p><div class="cl-meta"><span>'+c.time+' seconds</span><span>'+(c.best===null?'First attempt':bestLabel(c)+' · '+c.best+'/100')+'</span></div><div class="cl-actions">'+button(s.completed===s.total?'Repeat this challenge':'Start next challenge',c.id)+'</div><progress max="'+s.total+'" value="'+s.completed+'" aria-label="Completed skill-ladder challenges"></progress>'+mastery(s)+'<details class="cl-roadmap"><summary>See your ladder</summary>'+s.stages.map((stage,i)=>'<article class="cl-stage '+(stage.passed&&stage.unlocked?'is-earned':stage.unlocked?'is-ready':'')+'"><div class="cl-stage-heading">'+emblem(stage)+'<span class="cl-step">'+(i+1)+'</span><div><h3>'+esc(stage.title)+'</h3><span class="cl-state">'+(stage.passed&&stage.unlocked?'Completed':stage.unlocked?'Ready':'Up next')+'</span></div></div><p>'+esc(stage.focus)+'</p>'+(stage.best!==null?'<p class="cl-score">'+bestLabel(stage)+' '+stage.best+'/100 · '+stage.attempts+' saved attempt'+(stage.attempts===1?'':'s')+'</p>':'')+(stage.unlocked?button(stage.passed?'Repeat & improve':'Start challenge',stage.id):'<p class="cl-lock">Complete the previous challenge to unlock.</p>')+'</article>').join('')+'</details><details class="cl-info"><summary>How progress works</summary><p>Do the challenge, send it to Claude, then bring the result back. At least 4/5 from Claude on every goal completes a challenge and opens the next one. Challenges you completed earlier stay completed. The score is feedback, not an objective assessment.</p><p>Saved attempts use the existing 10 XP reward. No extra XP for opening a page, and no penalty for taking a break. Your ladder stays on this device and travels with your existing backup.</p></details></section>';}
  function putAfterResume(html,card,alternatives=false){const resume=html.match(/^<section class="card communication-resume">[\s\S]*?<\/section>/)?.[0]||'',rest=html.slice(resume.length);return resume+(resume?'<details class="card communication-alternatives"><summary>Next ladder challenge</summary>'+card+'</details>':card)+(alternatives?'<details class="card communication-alternatives"><summary>Choose another practice</summary><div class="communication-alternative-body">'+rest+'</div></details>':rest);}
  pageDash=()=>putAfterResume(oldDash(),home());
  // Practice retains its catalogue, draft recovery and investing exercises.
  // Only Today recommends the next ladder challenge.
  function receipt(rep){
   const s=snap(),stage=s.stages.find(c=>c.id===rep.challenge.id),prior=S.reps.filter(r=>r.id!==rep.id&&r.challenge?.id===rep.challenge.id),before=M.snapshot(prior,dstr(new Date())).stages.find(c=>c.id===stage.id),passed=stage.passed&&stage.unlocked,newBest=before.reviewed&&rep.score>before.best,firstPass=passed&&!before.passed;
   return '<section class="card communication-saved cl-receipt" role="status">'+emblem(stage)+'<span class="cl-kicker">'+(firstPass?'Challenge completed':newBest?'Personal best':'Attempt saved')+'</span><h2>'+esc(stage.title)+'</h2><div class="cl-result">'+rep.score+'<span>/100</span></div><p>+10 XP · '+(before.best===null?'Your first saved attempt':!before.reviewed?'Your first score from Claude':newBest?'Improved your best by '+(rep.score-before.best)+' points':'Previous best '+before.best+'/100')+'</p><p>'+(firstPass?'Next challenge unlocked.':passed?'Repeat whenever you want to sharpen this skill.':rep.rubricScores?'Claude needs to give you 4/5 on every goal to complete this challenge.':'This result had no goal scores. Paste Claude’s whole result next time so it can complete the challenge.')+'</p>'+(firstPass&&s.completed<s.total?'<div class="cl-unlock-bridge"><span>✓ '+esc(stage.title)+'</span><span aria-hidden="true">↓</span><strong>Ready: '+esc(s.next.title)+'</strong></div>':'')+'<div class="cl-actions">'+button(!passed?'Try this challenge again':s.completed===s.total?'Repeat a challenge':'Start next challenge',!passed?stage.id:s.next.id)+'</div></section>';
  }
  pageProgress=()=>{let html=oldProgress(),rep=P.lastSaved;if(rep?.challenge)html=html.replace(/<section class="card communication-saved"[\s\S]*?<\/section>/,receipt(rep));const saved=html.match(/<section class="card communication-saved[^"]*"[\s\S]*?<\/section>/)?.[0];if(saved)html=saved+html.replace(saved,'');return html+'<details class="card communication-alternatives"><summary>Skill ladder progress</summary>'+home()+'</details>';};
  drillView=()=>{let html=oldDrill(),c=curDrill?.topic.challenge;if(!c)return html;const stage=M.get(c.id);
   html=html.replace(/<button[^>]*onclick="launchDrill\(curDrill.drill\)"[^>]*>New topic<\/button>/,'').replace(/<button[^>]*onclick="retireCurrent\(\)"[^>]*>[\s\S]*?Not interested<\/button>/,'');
   const cue=stage.interruption?'<section class="card cl-interruption"><h2>Halfway challenge</h2>'+(c.revealed?'<p role="status">'+esc(stage.interruption)+'</p>':'<button class="btn ghost" type="button" data-ladder-reveal>Reveal the interruption</button>')+'</section>':'';
   html=html.replace('<div class="card rubric">',cue+'<div class="card rubric">');
   return html;
  };
  // Same-page redraws restore their position after the final card layout exists.
  let framedPage=null,framedSession=null;
  render=()=>{const keep=framedPage===curPage&&framedSession===curDrill,x=window.scrollX,y=window.scrollY;oldRender();craft();window.CoreAppFinish?.layoutOpening?.();framedPage=curPage;framedSession=curDrill;if(keep)window.scrollTo({left:x,top:y,behavior:'instant'});};
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ladder-start]');if(b){P.startChallengePractice(b.dataset.ladderStart);return;}if(e.target.closest?.('[data-ladder-reveal]')&&curDrill?.topic.challenge){curDrill.topic.challenge.revealed=true;P.rememberPractice();render();}});
  window.CommunicatorLadder=Object.freeze({snapshot:snap,timerOffset});if(!window.CommunicatorStarting)render();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 window.addEventListener('communicator-ready',start);
 window.addEventListener('communicator-learning-ready',start);
})();

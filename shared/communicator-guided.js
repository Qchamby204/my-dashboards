/* Guided topic practice. The default is one conversation with Claude that briefs,
   listens, asks a follow-up and scores; the same steps can be done alone here.
   Presentation over the original timer, dictation, grading prompt and saved
   records. Ladder, investing and Library practices keep their own screens.
   Claude gives every score; see scoreCard and reviewBody in the page. */
(()=>{
 'use strict';
 const TAU=Math.PI*2,STEPS=['Brief','Synthesize','Recite','Review','Score'];
 function start(){
  const P=window.CommunicationImprovements;
  if(!P||!window.CommunicatorLadder||window.CommunicatorGuided)return;
  const oldDrill=drillView,oldDash=pageDash;
  const drillById=id=>DRILLS.find(d=>d.id===id);
  const guided=()=>!!curDrill&&P.isTopicPractice(curDrill.topic);
  const keywords=()=>String(curDrill.keywords||'').split(/[,\n]/).map(k=>k.trim()).filter(Boolean).slice(0,5);
  const speechReady=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  const button=(label,action,cls='')=>'<button type="button" class="btn '+cls+'" data-guided="'+action+'">'+label+'</button>';
  // The link opens a new chat with the prompt filled in. The prompt is also copied,
  // in case the app opens an empty chat. Long prompts rely on the copy.
  const claudeLink=(label,prompt,name,cls='ghost')=>'<a class="btn '+cls+'" data-claude="'+name+'" href="'+claudeHref(prompt)+'" target="_blank" rel="noopener">'+label+'</a>';

  function goto(step,{focus=true}={}){
   if(!guided())return;
   if(recOn)stopRec();
   if(step!==2)stopTimer();
   curDrill.mode='solo';curDrill.step=Math.max(0,Math.min(4,step));P.rememberPractice();render();
   window.scrollTo({top:0,behavior:'instant'});
   if(focus)document.getElementById('cg-step-title')?.focus({preventScroll:true});
  }

  /* ---------- one conversation with Claude ---------- */
  function carry(){const last=S.grades.filter(g=>g.fix?.trim()).at(-1);return last?'<p class="cg-carry"><strong>Work on this today:</strong> '+esc(last.fix)+'</p>':'';}
  const CHAT=[['Brief','M5 4h14v16H5zM8 8h8M8 12h8M8 16h5'],['Explain','M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4'],['Follow-up','M4 5h16v11H11l-4 4v-4H4zM10 9a2 2 0 1 1 2.500 2v1M12.500 14v.1'],['Score','M12 20a8 8 0 1 1 8-8M12 12l4-4M12 12v.1']];
  const chatRail=at=>'<ol class="cg-chat">'+CHAT.map(([name,d],i)=>'<li class="'+(i<at?'is-done':i===at?'is-next':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg><span>'+name+'</span></li>').join('')+'</ol>';
  function claudeStep(text){
   const grade=P.reviewOf(curDrill);if(grade)return resultView(grade);
   const sent=!!curDrill.sent,start=claudeLink(sent?'Start a new chat':'Start with Claude',coachPrompt(curDrill),'coach',sent?'ghost':'communication-primary');
   const result='<p>In Claude, copy the message with your result. Then come back and tap Paste result.</p>'+resultBox(sent);
   return sent?{title:'Bring your score back',body:chatRail(3)+result,foot:start+button('Copy the prompt','copy-coach','ghost')}
    :{title:'Practice with Claude',body:chatRail(0)+'<p>One chat with Claude, from the brief to your score. Reply as many times as you like.</p>'+carry()+'<div class="cg-row">'+start+'</div><p class="muted cg-under">Tap send when the chat opens. If it opens empty, paste: the prompt is already copied.</p><details class="cg-typed"><summary>I already have a score</summary>'+result+'</details>',foot:''};
  }

  /* ---------- the five steps, done here ---------- */
  function briefStep(text){
   const brief=topicBrief(text);
   return {title:'Get the high-level picture',body:
    carry()+
    '<p>Copy the prompt, send it to Claude, then paste the brief here.</p>'+
    '<div class="cg-row">'+button(brief?'Copy the prompt again':'Copy brief prompt','copy-brief',brief?'ghost':'communication-primary')+claudeLink('Open Claude',learnPrompt(text),'brief')+'</div>'+
    '<div class="cg-label"><label for="cg-brief">Your brief</label>'+(canPaste()?button('Paste','paste-brief','ghost'):'')+'</div>'+
    '<textarea id="cg-brief" rows="7" maxlength="8000" placeholder="Paste Claude’s brief, or write what you know">'+esc(brief)+'</textarea>',
    foot:button(brief?'Next: make it yours':'Skip, I know this one','next',brief?'communication-primary':'ghost')};
  }
  function synthesizeStep(){
   return {title:'Make it yours',body:
    '<p>The brief is hidden. Pause for a moment, then write only what you need to jog your memory.</p>'+
    '<label for="cg-keywords">Up to five keywords, separated by commas</label><input id="cg-keywords" maxlength="200" autocomplete="off" value="'+esc(curDrill.keywords||'')+'">'+
    '<label for="cg-take">Your view in one sentence</label><textarea id="cg-take" rows="3" maxlength="500">'+esc(curDrill.take||'')+'</textarea>'+
    '<h3>How to structure it</h3>'+structure(),
    foot:button('Next: say it out loud','next','communication-primary')+button('Look at the brief again','back','ghost')};
  }
  function structure(){
   const steps=curDrill.drill.steps(esc(curDrill.topic.text)).filter(step=>!/^(Topic|Prompt|Concept): <b>/.test(step));
   return '<ol class="cg-structure">'+steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>';
  }
  function reciteStep(){
   const cues=keywords(),speech=speechReady();
   return {title:'Say it from memory',body:
    (cues.length?'<ul class="cg-cues" aria-label="Your keywords">'+cues.map(k=>'<li>'+esc(k)+'</li>').join('')+'</ul>':'<p>No keywords this time. Start with the main idea.</p>')+
    '<div class="timer" id="timer">'+fmtT(timerLeft)+'</div>'+
    (speech?'<button type="button" class="btn communication-primary cg-speak" id="recBtn" data-start="Start speaking" data-stop="Stop" data-guided="speak">Start speaking</button><p class="muted cg-center" id="recMeta" role="status"></p>':'<p>Dictation isn’t available in this browser. Tap in the box and use the microphone on your keyboard.</p>')+
    '<details class="cg-typed"'+(speech?'':' open')+'><summary>Type or use keyboard dictation</summary><button type="button" class="btn ghost" id="tbtn" data-guided="timer">Start timer</button>'+transcript(5)+'</details>'+
    '<details class="cg-typed"><summary>How to structure it</summary>'+structure()+'</details>',
    foot:button('Next: review what I said','next','ghost')};
  }
  function transcript(rows){return '<label for="txBox">What you said</label><textarea id="txBox" rows="'+rows+'">'+esc(curDrill.tx||'')+'</textarea>';}
  function reviewStep(){
   const said=!!(curDrill.tx||'').trim(),stats=said?txStats(curDrill.tx,curDrill.recSecs||0):null;
   return {title:'Check your transcript',body:
    '<p>Fix any words it misheard, but leave your own mistakes in. Then send it for review with your brief.</p>'+transcript(9)+
    (stats?'<p class="muted">'+stats.words+' words'+(stats.wpm?' · '+stats.wpm+' a minute':'')+' · '+stats.fillers+' possible filler words</p>':''),
    foot:button('Copy review prompt','copy-review','communication-primary')+button('Say it again','again','ghost')};
  }
  function resultView(grade){
   return {title:'Your score',body:reviewBody(grade),foot:button('Finish topic (+10 XP)','finish','communication-primary')+button('Try it once more','again','ghost')};
  }
  function scoreStep(){
   const grade=P.reviewOf(curDrill);if(grade)return resultView(grade);
   return {title:'Get your score',body:
    '<p>Send your transcript to Claude. When you like the score, copy that message and come back.</p><div class="cg-row">'+claudeLink('Open Claude',gradePromptText(),'review','communication-primary')+button('Copy the prompt again','copy-review','ghost')+'</div>'+resultBox(false),
    foot:button('Back to transcript','back','ghost')};
  }

  function guidedView(){
   const {drill,topic}=curDrill,solo=curDrill.mode==='solo',step=curDrill.step||0,idea=bigIdeaOf(topic.text);
   const view=!solo?claudeStep(topic.text):[()=>briefStep(topic.text),synthesizeStep,reciteStep,reviewStep,scoreStep][step]();
   const feed=idea?idea.name+' · '+BIG_IDEA_STEPS[idea.step]:DEFAULT_TOPICS[topic.cat]?.name||'Your topic';
   return '<section class="card cg" data-cg-step="'+(solo?step:'claude')+'"><div class="cg-head">'+(solo?'<ol class="cg-steps" aria-label="Practice steps">'+
    STEPS.map((name,i)=>'<li'+(i===step?' aria-current="step"':'')+' class="'+(i<step?'is-done':'')+'">'+(i<step?'<button type="button" data-guided="step" data-step="'+i+'" aria-label="Back to '+name+'"><span aria-hidden="true">✓</span></button>':'<span><span aria-hidden="true">'+(i+1)+'</span><span class="cg-sr">'+name+'</span></span>')+'</li>').join('')+'</ol>':'')+
    '<p class="cg-feed"><strong>'+(solo?'Step '+(step+1)+' of 5 · '+STEPS[step]:'One conversation')+'</strong><span>'+esc(feed)+'</span></p><p class="topic">'+esc(topic.text)+'</p></div>'+
    '<div class="cg-body"><h2 id="cg-step-title" tabindex="-1">'+view.title+'</h2>'+view.body+(view.foot?'<div class="cg-foot">'+view.foot+'</div>':'')+'<p id="communication-practice-status" class="muted" role="status">Draft saved on this device</p></div></section>'+
    '<details class="card communication-alternatives"><summary>Practice options</summary><div class="cg-row">'+(solo?button('Practice with Claude','claude-mode','ghost'):button('Practice here without Claude','solo-mode','ghost'))+button('Save draft & leave','leave','ghost')+button('Another topic','another','ghost')+button('Not interested','dismiss','ghost')+'</div><p class="muted">Exercise: '+esc(drill.name)+', '+drill.time+' seconds</p></details>';
  }
  drillView=()=>guided()?guidedView():oldDrill();
  // A guided practice opens on its brief, so its clock waits for Recite.
  const oldSuggested=startSuggestedPractice;
  startSuggestedPractice=()=>{if(curDrill||!practicePreview)return;if(P.isTopicPractice(practicePreview.topic))launchDrill(practicePreview.drill,{topic:practicePreview.topic});else oldSuggested();};

  /* ---------- Today ---------- */
  let today=null;
  // Choose a feed first, so large investing lists don't crowd out everything else.
  function chooseTopic(previous){
   const feeds=new Map();
   for(const topic of allTopics()){if(topic.text===previous)continue;if(!feeds.has(topic.cat))feeds.set(topic.cat,[]);feeds.get(topic.cat).push(topic);}
   return feeds.size?pick(pick([...feeds.values()])):null;
  }
  function todayTopic(){
   if(!today||!allTopics().some(t=>t.cat===today.cat&&t.text===today.text))today=chooseTopic();
   return today;
  }
  function begin(topic){if(topic)launchDrill(drillById('explainback'),{topic});}
  function todayCard(){
   const topic=todayTopic();
   if(!topic)return '<section class="card cg-next"><div class="cl-heading"><span class="cl-kicker">Today’s topic</span></div><h2>You have practiced every topic</h2><div class="cl-meta"><span>Add a few more to keep going</span></div><div class="cl-actions">'+button('Add topics','topics')+'</div></section>';
   const idea=bigIdeaOf(topic.text);
   return '<section class="card cg-next"><div class="cl-heading"><span class="cl-kicker">Today’s topic</span><span>'+esc(DEFAULT_TOPICS[topic.cat]?.name||'Your topic')+'</span></div><h2>'+esc(topic.text)+'</h2><div class="cl-meta"><span>'+(idea?esc(idea.name)+' · '+BIG_IDEA_STEPS[idea.step]:'One chat: brief, explain, get scored')+'</span>'+(lit=>lit?'<span class="cg-lit">'+lit+(lit===1?' topic':' topics')+' lit on your globe</span>':'')(window.CommunicatorSpace?.lights().length)+'</div><div class="cl-actions">'+button('Start practice','today')+button('Another topic','reroll','ghost')+'</div></section>';
  }
  /* The big ideas as orbits seen at an angle. The first principle is nearest the
     centre, then Winnipeg, Canada and the world. The chosen idea comes to the front. */
  const SHORT=['Principle','Winnipeg','Canada','World'],LABEL={taxes:'Taxes',climate:'Climate'};
  const ORBITS=[58,100,142,184],CX=200,CY=166,FLAT=.5;
  // Label positions around the outer orbit, clockwise from the front.
  const SEATS=[[50,91,'c'],[0,81,'l'],[0,41,'l'],[3,17,'l'],[50,5,'c'],[97,17,'r'],[100,41,'r'],[100,81,'r']];
  let ideaId=null;
  function ideasCard(){
   if(!S.catsEnabled.includes('bigideas'))return '';
   const ideas=bigIdeaProgress(),count=i=>i.done.filter(Boolean).length,done=ideas.reduce((n,i)=>n+count(i),0),total=ideas.length*4;
   const open=ideas.filter(i=>i.next>-1),pickd=ideas.find(i=>i.id===ideaId)||open.slice().sort((a,b)=>count(b)-count(a))[0]||ideas[0];
   const first=ideas.indexOf(pickd),seat=i=>(i-first+ideas.length)%ideas.length;
   const at=(i,n)=>{const a=Math.PI/2+seat(i)*TAU/ideas.length;return [CX+ORBITS[n]*Math.cos(a),CY+ORBITS[n]*FLAT*Math.sin(a)];};
   const worlds=ideas.flatMap((idea,i)=>ORBITS.map((_,n)=>({idea,n,at:at(i,n)}))).sort((a,b)=>a.at[1]-b.at[1]).map(({idea,n,at:[x,y]})=>{
    const mine=idea===pickd,near=(y-CY+92)/184;
    return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+((mine?5.5:2.6)+near*2.6).toFixed(1)+'" class="'+(mine?'is-mine ':'')+(idea.done[n]?'is-done':n===idea.next?'is-next':'')+'"/>';
   }).join('');
   return '<section class="card cg-ideas"><h2>Big ideas</h2><p class="muted">Start at the centre with the first principle. Work outward to Winnipeg, Canada and the world.</p>'+
    '<div class="cg-map"><svg viewBox="0 0 400 332" aria-hidden="true"><defs><radialGradient id="cg-sky"><stop offset="0" stop-color="#ffc766" stop-opacity=".6"/><stop offset="1" stop-color="#ffc766" stop-opacity="0"/></radialGradient></defs><ellipse cx="'+CX+'" cy="'+CY+'" rx="130" ry="112" fill="url(#cg-sky)"/>'+
    ORBITS.map(r=>'<ellipse class="cg-orbit" cx="'+CX+'" cy="'+CY+'" rx="'+r+'" ry="'+r*FLAT+'"/>').join('')+'<path class="cg-reach" d="M'+CX+' '+(CY+18)+'V'+(CY+ORBITS[3]*FLAT)+'"/>'+worlds+ORBITS.map((r,n)=>'<circle class="cg-comet" r="'+(2.2+n*.3)+'"><animateMotion dur="'+(9+n*5)+'s" begin="-'+n*4+'s" repeatCount="indefinite" path="M'+(CX-r)+' '+CY+'a'+r+' '+r*FLAT+' 0 1 1 '+2*r+' 0a'+r+' '+r*FLAT+' 0 1 1 '+-2*r+' 0"/></circle>').join('')+'<circle class="cg-core" cx="'+CX+'" cy="'+CY+'" r="19"/></svg>'+
    ideas.map((idea,i)=>{const [x,y,side]=SEATS[seat(i)];return '<button type="button" data-guided="pick-idea" data-idea="'+idea.id+'" data-side="'+side+'" aria-pressed="'+(idea===pickd)+'" aria-label="'+esc(idea.name)+', '+count(idea)+' of 4 steps done" style="'+(side==='r'?'right:'+(100-x):'left:'+x)+'%;top:'+y+'%">'+esc(LABEL[idea.id]||idea.name)+'</button>';}).join('')+'</div>'+
    '<div class="cg-idea"><h3 class="cg-sr">'+esc(pickd.name)+'</h3><ol class="cg-path">'+SHORT.map((name,n)=>'<li class="'+(pickd.done[n]?'is-done':n===pickd.next?'is-next':'')+'"'+(n===pickd.next?' aria-current="step"':'')+'>'+name+(pickd.done[n]?'<span class="cg-sr"> done</span>':'')+'</li>').join('')+'</ol>'+
    (pickd.next>-1?'<p class="cg-ask">'+esc(pickd.steps[pickd.next])+'</p><button type="button" class="btn communication-primary" data-guided="idea" data-idea-start="'+pickd.id+'">Practice this step</button>':'<p class="cg-ask">You have finished this path. Pick another idea above.</p>')+'<p class="muted cg-tally">'+done+' of '+total+' steps practiced</p></div></section>';
  }
  // The labels glide to their new places when another idea is chosen.
  function pickIdea(id){
   const spots=()=>new Map([...document.querySelectorAll('.cg-map>button')].map(b=>[b.dataset.idea,b.getBoundingClientRect()]));
   const before=spots();ideaId=id;render();
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const [key,now] of spots()){
    const was=before.get(key),el=document.querySelector('[data-idea="'+key+'"]');
    if(was)el.animate?.([{translate:(was.x+was.width/2-now.x-now.width/2)+'px '+(was.y-now.y)+'px'},{translate:'0 0'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});
   }
   document.querySelector('[data-idea="'+id+'"]')?.focus({preventScroll:true});
  }
  // Unfinished work still leads the page.
  pageDash=()=>P.recoveryBanner()?oldDash()+ideasCard():todayCard()+ideasCard()+oldDash();

  // Progress leads with Claude's reviews. Slower-moving records fold away.
  function arrangeProgress(){
   const main=document.getElementById('main'),cards=[...main.children],card=title=>cards.find(c=>c.classList.contains('card')&&c.querySelector(':scope>h2')?.textContent.startsWith(title));
   const reviews=card("Claude's reviews"),lead=[...main.querySelectorAll(':scope>.cm-feature')].at(-1);if(reviews&&lead)lead.after(reviews);
   const quiet=['Consistency','Personal bests','Training volume'].map(card).filter(Boolean);if(!quiet.length)return;
   const more=document.createElement('details');more.className='card communication-alternatives cg-records';more.innerHTML='<summary>Records and consistency</summary>';main.append(more);more.append(...quiet);
  }
  const oldRender=render;
  render=()=>{oldRender();if(curPage==='progress')arrangeProgress();};

  /* ---------- actions ---------- */
  function saveBrief(value){S.prepNotes={...S.prepNotes,[curDrill.topic.text]:value};if(!value.trim())delete S.prepNotes[curDrill.topic.text];Store.set('prepNotes',S.prepNotes);}
  const actions={
   next(){if(curDrill.step===1&&timerLeft<=0){timerLeft=curDrill.drill.time;}goto((curDrill.step||0)+1);},
   back(){goto((curDrill.step||0)-1);},
   step(el){goto(Number(el.dataset.step));},
   'copy-coach'(){copyText(coachPrompt(curDrill),'Prompt copied','Paste it into a new Claude chat.');},
   'solo-mode'(){goto(curDrill.tx?3:0);},
   'claude-mode'(){if(recOn)stopRec();stopTimer();curDrill.mode='claude';P.rememberPractice();render();},
   'copy-brief'(){copyText(learnPrompt(curDrill.topic.text),'Prompt copied','Send it to Claude, then paste the brief here.');},
   'paste-brief'(){pasteInto('cg-brief',()=>render());},
   speak(){if(recOn){stopRec();if((curDrill.tx||'').trim())goto(3);}else recToggle();},
   timer(){toggleTimer();},
   again(){if(curDrill.mode!=='solo'){curDrill.graded=false;curDrill.gradePaste='';P.rememberPractice();render();return;}curDrill.step=2;resetRep();window.scrollTo({top:0,behavior:'instant'});},
   'copy-review'(){
    if(!(curDrill.tx||'').trim()){toast('Nothing to review yet','Say it out loud, or type what you would say.');return;}
    copyGradePrompt();if(curDrill.step===3)goto(4);
   },
   finish(){finishDrill();},
   leave(){P.leavePractice();},
   another(){const topic=chooseTopic(curDrill.topic.text);if(topic)begin(topic);else toast('No other topics left','Add more on the Topics page.');},
   dismiss(){const text=curDrill.topic.text;if(!retireTopic(text))return;const topic=chooseTopic(text);if(topic)begin(topic);else{P.leavePractice();}},
   today(){begin(todayTopic());},
   reroll(){today=chooseTopic(today?.text)||today;render();},
   topics(){nav('topics');},
   'pick-idea'(el){pickIdea(el.dataset.idea);},
   idea(el){const idea=bigIdeaProgress().find(i=>i.id===el.dataset.ideaStart);if(idea?.next>-1)begin({cat:'bigideas',text:idea.steps[idea.next]});}
  };
  document.addEventListener('click',event=>{
   const link=event.target.closest?.('[data-claude]');
   if(link&&guided()){
    const kind=link.dataset.claude,text=curDrill.topic.text;
    if(kind==='review')copyGradePrompt();else copyText(kind==='coach'?coachPrompt(curDrill):learnPrompt(text),'Prompt copied','If the chat opens empty, paste it.');
    // Redraw after the browser has followed the link.
    if(kind==='coach'){curDrill.sent=true;P.rememberPractice();setTimeout(()=>{if(guided()&&curDrill.mode!=='solo')render();},400);}
    return;
   }
   const el=event.target.closest?.('[data-guided]');if(!el||!Object.hasOwn(actions,el.dataset.guided))return;
   if(['today','reroll','topics','idea','pick-idea'].includes(el.dataset.guided)||guided())actions[el.dataset.guided](el);
  });
  document.addEventListener('input',event=>{
   const el=event.target;
   // Pasting a full result shows the score without another tap.
   if(el.id==='gradeBox'&&curDrill&&/paste/i.test(event.inputType||'')&&parseGradePaste(el.value)){saveGradePaste('gradeBox');return;}
   if(!guided())return;
   if(el.id==='cg-brief'){
    const had=!!topicBrief(curDrill.topic.text);saveBrief(el.value);const has=!!topicBrief(curDrill.topic.text);
    if(had!==has){const next=document.querySelector('.cg-foot [data-guided="next"]'),copy=document.querySelector('[data-guided="copy-brief"]');
     next.textContent=has?'Next: make it yours':'Skip, I know this one';next.classList.toggle('communication-primary',has);next.classList.toggle('ghost',!has);
     copy.textContent=has?'Copy the prompt again':'Copy brief prompt';copy.classList.toggle('communication-primary',!has);copy.classList.toggle('ghost',has);}
   }
   if(el.id==='cg-keywords')curDrill.keywords=el.value;
   if(el.id==='cg-take')curDrill.take=el.value;
   P.rememberPractice();
  });
  window.CommunicatorGuided=Object.freeze({STEPS,goto,chooseTopic,todayTopic,show(topic){today=topic;render();}});
  if(!window.CommunicatorStarting)render();
 }
 window.addEventListener('communicator-ready',start);
 window.addEventListener('communicator-learning-ready',()=>queueMicrotask(start));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Guided topic practice. The default is one conversation with Claude that briefs,
   listens, asks a follow-up and scores; the same steps can be done alone here.
   Presentation over the original timer, dictation, grading prompt and saved
   records. Ladder, investing and Library practices keep their own screens. */
(()=>{
 'use strict';
 const STEPS=['Brief','Synthesize','Recite','Review','Score'];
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
  const claudeLink=(label,prompt,name,cls='ghost')=>{const q=encodeURIComponent(prompt);return '<a class="btn '+cls+'" data-claude="'+name+'" href="https://claude.ai/new'+(q.length<6000?'?q='+q:'')+'" target="_blank" rel="noopener">'+label+'</a>';};
  const canPaste=()=>typeof navigator.clipboard?.readText==='function';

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
  function resultBox(primary){
   return '<div class="cg-row">'+(canPaste()?button('Paste result','paste-grade',primary?'communication-primary':'ghost'):'')+'</div>'+
    '<label for="gradeBox">'+(canPaste()?'Or paste it here, or just type your score':'Paste it here, or just type your score')+'</label><textarea id="gradeBox" rows="2" spellcheck="false" placeholder="For example, 72">'+esc(curDrill.gradePaste||'')+'</textarea>'+button('Show my score','grade','ghost');
  }
  function claudeStep(text){
   const grade=P.reviewOf(curDrill);if(grade)return resultView(grade);
   const sent=!!curDrill.sent,start=claudeLink(sent?'Start a new chat':'Start with Claude',coachPrompt(text),'coach',sent?'ghost':'communication-primary');
   const result='<p>In Claude, copy the message with your result. Then come back and tap Paste result.</p>'+resultBox(sent);
   return sent?{title:'Bring your score back',body:result,foot:start+button('Copy the prompt','copy-coach','ghost')}
    :{title:'Practice with Claude',body:carry()+'<p>It all happens in one chat. Claude briefs you, listens while you explain it back, asks a follow-up, then scores you. Reply as many times as you like.</p><div class="cg-row">'+start+'</div><p class="muted cg-under">Tap send when the chat opens. If it opens empty, paste: the prompt is already copied.</p><details class="cg-typed"><summary>I already have a score</summary>'+result+'</details>',foot:''};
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
    foot:button('Copy review prompt','copy-review','communication-primary')+button('Say it again','again','ghost')+button('Score it myself','next','ghost')};
  }
  const list=(title,items)=>items?.length?'<h3>'+title+'</h3><ul class="cg-list">'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
  function resultView(grade){
   const dims=[...GRADE_DIMS,...EARLIER_GRADE_DIMS].filter(([key])=>grade.scores?.[key]!=null);
   const earlier=S.grades.filter(g=>g!==grade&&normT(g.topic)===normT(grade.topic)).at(-1);
   return {title:'Your score',body:
    '<p class="cg-score"><strong>'+grade.overall+'</strong><span>/100</span></p>'+(earlier?'<p class="cg-center muted">Last try: '+earlier.overall+'</p>':'')+
    (grade.fix?'<div class="cg-fix"><h3>Work on this next</h3><p>'+esc(grade.fix)+'</p></div>':'')+
    list('What you missed',grade.missed)+list('What to correct',grade.inaccurate)+
    (grade.strongest?'<h3>What worked</h3><p>'+esc(grade.strongest)+'</p>':'')+
    '<dl class="cg-dims">'+dims.map(([key,label])=>'<div><dt>'+label+'</dt><dd>'+grade.scores[key]+'/10</dd><span aria-hidden="true"><i style="width:'+grade.scores[key]*10+'%"></i></span></div>').join('')+'</dl>',
    foot:button('Finish topic (+10 XP)','finish','communication-primary')+button('Try it once more','again','ghost')};
  }
  function scoreStep(){
   const grade=P.reviewOf(curDrill);if(grade)return resultView(grade);
   const {drill,scores}=curDrill;
   return {title:'Get your score',body:
    '<p>Send your transcript to Claude. When you like the score, copy that message and come back.</p><div class="cg-row">'+claudeLink('Open Claude',gradePromptText(),'review','communication-primary')+button('Copy the prompt again','copy-review','ghost')+'</div>'+resultBox(false)+
    '<details class="cg-typed"><summary>Score it myself instead</summary><div class="rubric">'+drill.rubric.map((item,i)=>'<label>'+esc(item)+', <b id="rv'+i+'">'+scores[i]+'</b>/5<input type="range" min="1" max="5" value="'+scores[i]+'" data-guided-score="'+i+'"></label>').join('')+'</div>'+
    '<label for="communication-next-focus">One thing to improve next time</label><input id="communication-next-focus" maxlength="300" value="'+esc(curDrill.nextFocus||'')+'">'+button('Save practice (+10 XP)','finish')+'</details>',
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
   return '<section class="card cg-next"><div class="cl-heading"><span class="cl-kicker">Today’s topic</span><span>'+esc(DEFAULT_TOPICS[topic.cat]?.name||'Your topic')+'</span></div><h2>'+esc(topic.text)+'</h2><div class="cl-meta"><span>'+(idea?esc(idea.name)+' · '+BIG_IDEA_STEPS[idea.step]:'One chat: brief, explain, get scored')+'</span></div><div class="cl-actions">'+button('Start practice','today')+button('Another topic','reroll','ghost')+'</div></section>';
  }
  function ideasCard(){
   if(!S.catsEnabled.includes('bigideas'))return '';
   const ideas=bigIdeaProgress(),done=ideas.reduce((n,idea)=>n+idea.done.filter(Boolean).length,0),total=BIG_IDEAS.length*BIG_IDEA_STEPS.length;
   return '<section class="card cg-ideas"><h2>Big ideas</h2><p class="muted">Start with the first principle, then go local, national and global. '+done+' of '+total+' done.</p><ul>'+ideas.map(idea=>{
    const count=idea.done.filter(Boolean).length,open=idea.next>-1;
    return '<li><button type="button" data-guided="idea" data-idea="'+idea.id+'"'+(open?'':' disabled')+'><span class="cg-idea-name">'+esc(idea.name)+'</span><span class="cg-idea-step">'+(open?BIG_IDEA_STEPS[idea.next]+': '+esc(idea.steps[idea.next]):'Path finished')+'</span><span class="cg-dots" role="img" aria-label="'+count+' of 4 steps done">'+idea.done.map(d=>'<i class="'+(d?'is-done':'')+'"></i>').join('')+'</span></button></li>';
   }).join('')+'</ul></section>';
  }
  // Unfinished work still leads the page.
  pageDash=()=>P.recoveryBanner()?oldDash()+ideasCard():todayCard()+ideasCard()+oldDash();

  /* ---------- actions ---------- */
  async function pasteInto(id,after){
   const box=document.getElementById(id);
   try{const text=await navigator.clipboard.readText();if(!text.trim())throw Error();if(!box.isConnected)return;box.value=text;box.dispatchEvent(new Event('input',{bubbles:true}));after?.();}
   catch{box?.focus();toast('Paste it yourself','Touch and hold in the box, then choose Paste.');}
  }
  function saveBrief(value){S.prepNotes={...S.prepNotes,[curDrill.topic.text]:value};if(!value.trim())delete S.prepNotes[curDrill.topic.text];Store.set('prepNotes',S.prepNotes);}
  const actions={
   next(){if(curDrill.step===1&&timerLeft<=0){timerLeft=curDrill.drill.time;}goto((curDrill.step||0)+1);},
   back(){goto((curDrill.step||0)-1);},
   step(el){goto(Number(el.dataset.step));},
   'copy-coach'(){copyText(coachPrompt(curDrill.topic.text),'Prompt copied','Paste it into a new Claude chat.');},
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
   'paste-grade'(){pasteInto('gradeBox',()=>saveGradePaste('gradeBox'));},
   grade(){saveGradePaste('gradeBox');},
   finish(){finishDrill();},
   leave(){P.leavePractice();},
   another(){const topic=chooseTopic(curDrill.topic.text);if(topic)begin(topic);else toast('No other topics left','Add more on the Topics page.');},
   dismiss(){const text=curDrill.topic.text;if(!retireTopic(text))return;const topic=chooseTopic(text);if(topic)begin(topic);else{P.leavePractice();}},
   today(){begin(todayTopic());},
   reroll(){today=chooseTopic(today?.text)||today;render();},
   topics(){nav('topics');},
   idea(el){const idea=bigIdeaProgress().find(i=>i.id===el.dataset.idea);if(idea?.next>-1)begin({cat:'bigideas',text:idea.steps[idea.next]});}
  };
  document.addEventListener('click',event=>{
   const link=event.target.closest?.('[data-claude]');
   if(link&&guided()){
    const kind=link.dataset.claude,text=curDrill.topic.text;
    if(kind==='review')copyGradePrompt();else copyText(kind==='coach'?coachPrompt(text):learnPrompt(text),'Prompt copied','If the chat opens empty, paste it.');
    // Redraw after the browser has followed the link.
    if(kind==='coach'){curDrill.sent=true;P.rememberPractice();setTimeout(()=>{if(guided()&&curDrill.mode!=='solo')render();},400);}
    return;
   }
   const el=event.target.closest?.('[data-guided]');if(!el||!Object.hasOwn(actions,el.dataset.guided))return;
   if(['today','reroll','topics','idea'].includes(el.dataset.guided)||guided())actions[el.dataset.guided](el);
  });
  document.addEventListener('input',event=>{
   if(!guided())return;const el=event.target;
   if(el.id==='cg-brief'){
    const had=!!topicBrief(curDrill.topic.text);saveBrief(el.value);const has=!!topicBrief(curDrill.topic.text);
    if(had!==has){const next=document.querySelector('.cg-foot [data-guided="next"]'),copy=document.querySelector('[data-guided="copy-brief"]');
     next.textContent=has?'Next: make it yours':'Skip, I know this one';next.classList.toggle('communication-primary',has);next.classList.toggle('ghost',!has);
     copy.textContent=has?'Copy the prompt again':'Copy brief prompt';copy.classList.toggle('communication-primary',!has);copy.classList.toggle('ghost',has);}
   }
   if(el.id==='cg-keywords')curDrill.keywords=el.value;
   if(el.id==='cg-take')curDrill.take=el.value;
   if(el.dataset.guidedScore!==undefined){curDrill.scores[+el.dataset.guidedScore]=+el.value;document.getElementById('rv'+el.dataset.guidedScore).textContent=el.value;}
   P.rememberPractice();
   // Pasting a full result shows the score without another tap.
   if(el.id==='gradeBox'&&/paste/i.test(event.inputType||'')&&parseGradePaste(el.value))saveGradePaste('gradeBox');
  });
  window.CommunicatorGuided=Object.freeze({STEPS,goto,chooseTopic,todayTopic});
  if(!window.CommunicatorStarting)render();
 }
 window.addEventListener('communicator-ready',start);
 window.addEventListener('communicator-learning-ready',()=>queueMicrotask(start));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

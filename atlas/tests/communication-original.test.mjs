import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
process.env.TZ='America/Winnipeg';
const html=readFileSync(new URL('../../communication-trainer.html',import.meta.url),'utf8');
const original=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match=>match[1]).join('\n');
const extension=readFileSync(new URL('../../shared/communication-enhancements.js',import.meta.url),'utf8');

let uuidSerial=0;
test('ladder attempts require completion, use verified XP and preserve metadata through reload and backup',()=>{
 const h=boot();assert.equal(h.api.startChallengePractice('clear-point'),true);assert.equal(h.run('curDrill.drill.skill'),'clarity');assert.equal(h.run('finishDrill()'),false,'nothing saves without a review');assert.equal(h.run('S.reps.length'),0);
 h.score();h.localStorage.blockedKey='mc_reps';assert.equal(h.run('finishDrill()'),false);assert.equal(h.run('S.reps.length'),0);assert.equal(h.run('xp()'),0);
 h.localStorage.blockedKey=null;assert.equal(h.run('finishDrill()'),true);assert.equal(h.run('xp()'),10);assert.equal(h.run('S.reps[0].challenge.id'),'clear-point');const payload=h.run('Store.dump()');const restored=boot({records:Object.fromEntries(h.storage)});assert.equal(restored.run('S.reps[0].challenge.performed'),true);assert.equal(h.api.validateBackup(payload).reps[0].challenge.id,'clear-point');
});
test('ladder drafts resume without microphone and cannot bypass unlocks or lose existing work',()=>{
 const h=boot();assert.equal(h.api.startChallengePractice('handle-objection'),false);h.api.startChallengePractice('clear-point');h.run("curDrill.tx='My unfinished explanation';window.CommunicationImprovements.rememberPractice()");const again=boot({records:Object.fromEntries(h.storage)});assert.equal(again.run('curDrill.topic.challenge.id'),'clear-point');assert.equal(again.run('recOn'),false);assert.equal(again.run('curDrill.tx'),'My unfinished explanation');again.api.startChallengePractice('clear-point');assert.equal(again.run('curDrill.tx'),'My unfinished explanation');again.run('importConfirm()');assert.equal(again.run('curDrill.topic.challenge.performed'),false);
});
function boot({speech=true,records={}}={}){
  const nodes=new Map(),events=new Map(),windowEvents=new Map(),intervals=new Map(),timeouts=new Map(),engines=[];let now=Date.parse('2026-09-08T12:00:00Z'),nextId=0;
  class Element{
    constructor(tag='div'){this.tagName=tag.toUpperCase();this.style={};this.attrs={};this.children=[];this.dataset={};this.value='';this.innerHTML='';this.hidden=false;this.classes=new Set();this.classList={add:(...keys)=>keys.forEach(k=>this.classes.add(k)),remove:key=>this.classes.delete(key),toggle:(key,on)=>{if(on)this.classes.add(key);else this.classes.delete(key);}};}
    set id(value){this._id=value;nodes.set(value,this);}get id(){return this._id;}
    set textContent(value){this._text=value;this.children=[];}get textContent(){return this._text||'';}
    setAttribute(key,value){this.attrs[key]=String(value);}removeAttribute(key){delete this.attrs[key];}
    appendChild(el){this.children.push(el);el.parentNode=this;return el;}append(...els){els.forEach(el=>this.appendChild(el));}before(el){el.parentNode=this;}after(el){el.parentNode=this.parentNode;}
    remove(){this.parentNode=null;}focus(){this.focused=true;}select(){}click(){this.onclick?.();}
    insertAdjacentHTML(where,html){this.innerHTML=where==='afterbegin'?html+this.innerHTML:this.innerHTML+html;}
    querySelectorAll(){return [];}querySelector(){return null;}addEventListener(){}
    getContext(){return new Proxy({},{get:(obj,key)=>obj[key]??(()=>{}),set:(obj,key,value)=>(obj[key]=value,true)});}
  }
  const node=id=>{if(!nodes.has(id)){const n=new Element();n.id=id;}return nodes.get(id);};
  const on=(map,key,fn)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(fn);};
  const storage=new Map([['mc_catsEnabled','["feeds-2"]'],['mc_customTopics',JSON.stringify([{cat:'custom',text:'Explain a familiar hobby'}])],['mc_proCatsAdded','true']]);
  for(const [key,value]of Object.entries(records))storage.set(key,value);
  const localStorage={blocked:false,blockedKey:null,getItem:key=>storage.get(key)??null,removeItem:key=>storage.delete(key),setItem(key,value){if(this.blocked||this.blockedKey===key)throw Error('Quota');storage.set(key,String(value));}};
  const document={readyState:'complete',hidden:false,currentScript:{src:'https://example.test/shared/communication-enhancements.js'},documentElement:{dataset:{atlasApp:'communication-trainer'}},getElementById:node,createElement:tag=>new Element(tag),head:new Element(),body:new Element(),addEventListener:(key,fn)=>on(events,key,fn),execCommand:()=>false};
  class Recognition{constructor(){engines.push(this);}start(){this.started=(this.started||0)+1;}abort(){this.aborted=true;}stop(){this.stopped=true;}}
  const window={scrollX:0,scrollY:0,addEventListener:(key,fn)=>on(windowEvents,key,fn),scrollTo(x,y){this.scrollX=x;this.scrollY=y;}};if(speech)window.SpeechRecognition=Recognition;
  class Clock extends Date{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
  const context=vm.createContext({getComputedStyle:()=>({getPropertyValue:()=>''}),document,window,localStorage,navigator:{},crypto:{randomUUID:()=> 'practice-'+(++uuidSerial)},Date:Clock,URL,URLSearchParams,location:{hash:'',pathname:'/communication-trainer.html',search:''},history:{replaceState(){}},Blob,console,
    setInterval:fn=>{const id=++nextId;intervals.set(id,fn);return id;},clearInterval:id=>intervals.delete(id),
    setTimeout:fn=>{const id=++nextId;timeouts.set(id,fn);return id;},clearTimeout:id=>timeouts.delete(id)});
  vm.runInContext(readFileSync(new URL('../../shared/atlas-streak.js',import.meta.url),'utf8'),context);context.window.AtlasStreak=context.AtlasStreak;
  vm.runInContext(readFileSync(new URL('../../shared/communicator-ladder-model.js',import.meta.url),'utf8'),context);
  vm.runInContext(original+"\nDRILLS.push({id:'synthetic',name:'Explain clearly',skill:SKILLS[0].id,time:90,steps:()=>['Speak about a familiar topic.'],rubric:['Clear point','Useful example','Clear ending']});\n"+extension,context);
  const run=code=>vm.runInContext(code,context);
  run("uiConfirm=(title,body,label,action)=>{globalThis.importConfirm=action;};uiNote=message=>{globalThis.importMessage=message;};");
  const begin=()=>run("launchDrill(DRILLS.find(d=>d.id==='synthetic'))");
  const fire=(map,name)=>{for(const fn of map.get(name)||[])fn();};
  // Claude's reply, pasted into the open practice.
  const score=(overall=80,goals=[4,4,4])=>{node('gradeBox').value='RESULT\nScore: '+overall+'/100\n'+goals.map((n,i)=>'Goal '+(i+1)+', a goal: '+n+'/5').join('\n')+'\nNext: Add one example.';run("saveGradePaste('gradeBox')");};
  return {run,node,begin,score,storage,localStorage,window,document,engines,api:window.CommunicationImprovements,context,intervals,timeouts,
    advance(ms,fireTimers=true){now+=ms;if(fireTimers)for(const [id,fn]of [...intervals])if(intervals.has(id))fn();},
    hidden(value){document.hidden=value;fire(events,'visibilitychange');},pagehide(){fire(windowEvents,'pagehide');},
    undo(){node('undoToast').children.find(child=>child.tagName==='BUTTON').click();}};
}

test('the preview starts its exact drill and topic in one tap and only the session clock runs',()=>{
 const h=boot();
 h.run('pageTrain()');
 const shown=h.run('practicePreview');
 h.run('startSuggestedPractice()');
 assert.equal(h.run('curDrill.drill.id'),shown.drill.id);
 assert.equal(h.run('curDrill.topic.text'),shown.topic.text);
 assert.equal(h.run('recOn'),false);
 assert.equal(h.run('S.reps.length'),0);
 h.advance(3000);
 assert.equal(h.run('timerLeft'),shown.drill.time-3);
 assert.equal(h.node('practice-elapsed').textContent.trim(),'· 0:03 elapsed');
 h.run('toggleTimer()');h.advance(2000);
 assert.equal(h.run('timerLeft'),shown.drill.time-3);
});

test('opening Practice with no eligible topics provides a way to choose topics',()=>{
 const h=boot();
 h.run('allTopics=()=>[]');
 assert.match(h.run('pageTrain()'),/Open topics/);
 assert.equal(h.run('practicePreview'),null);
 h.run('startSuggestedPractice()');
 assert.equal(h.run('curDrill'),null);
});

test('weekly prompt covers every practice feed and still imports the original ten-category edition',()=>{
  const h=boot();
  const pack=JSON.parse(h.run('JSON.stringify(FEATURED_WEEK.topics)'));
  const keys=Object.keys(pack);
  assert.equal(keys.length,10);
  assert.equal(h.run('REFRESH_KEYS.length'),24);
  assert.equal(h.run('REFRESH_KEYS.every(k=>Object.hasOwn(DEFAULT_TOPICS,k))'),true);
  const prompt=h.run('refreshPromptText()');
  assert.match(prompt,/Winnipeg, Manitoba/);
  const example=JSON.parse(prompt.slice(prompt.indexOf('\n{')+1));
  assert.equal(Object.keys(example).length,24);
  for(const key of Object.keys(example)) assert.ok(prompt.includes(key+': '));
  for(const [key,questions] of Object.entries(pack)){
    assert.ok(prompt.includes(key+':'));
    assert.equal(questions.length,5);
    assert.ok(questions.every(q=>q.split(/\s+/).length<12));
  }
  assert.equal(new Set(Object.values(pack).flat()).size,50);
  h.node('pasteBox').value=JSON.stringify(pack);
  assert.equal(h.run('applyTopicPaste()'),true);
  const saved=h.storage.get('mc_topicBank');
  const again=boot({records:Object.fromEntries(h.storage)});
  again.node('pasteBox').value=JSON.stringify(pack);
  assert.equal(again.run('applyTopicPaste()'),true);
  assert.equal(again.storage.get('mc_topicBank'),saved);
});

test('weekly pastes accept older replies and phone quotes and retain invalid drafts',()=>{
  const h=boot();
  const oldKeys=['municipal','provincial','federal','sports','popculture','biztech'];
  const oldPack=Object.fromEntries(oldKeys.map(key=>[key,['A “quoted” question?']]));
  h.node('pasteBox').value=JSON.stringify(oldPack);
  assert.equal(h.run('applyTopicPaste()'),true);
  assert.deepEqual(JSON.parse(h.storage.get('mc_topicBank')).categories.federal[0],'A “quoted” question?');
  h.node('pasteBox').value=['Here is the pack','```json','{“world”:[“What happens next?”]}','```'].join('\n');
  assert.equal(h.run('applyTopicPaste()'),true);
  const saved=h.storage.get('mc_topicBank');
  assert.equal(JSON.parse(saved).categories.world[0],'What happens next?');
  for(const raw of ['{"sports":', '{"sports":["Keep me"],"unknown":["Unexpected feed"]}', '{"sports":[{}]}']){
    h.node('pasteBox').value=raw;
    assert.equal(h.run('applyTopicPaste()'),false);
    assert.equal(h.node('pasteBox').value,raw);
    assert.equal(h.storage.get('mc_topicBank'),saved);
  }
});
function result(text,isFinal=true){const entry=[{transcript:text}];entry.isFinal=isFinal;return {resultIndex:0,results:[entry]};}

test('integrated page redraw never inserts the retired season banner above the saved scroll position',()=>{
  const h=boot();h.window.CommunicatorLearning={};h.run("nav('topics')");
  assert(!h.node('main').innerHTML.includes('class="season"'),'the hidden banner must not shift scroll anchors before integration decorates');
  delete h.window.CommunicatorLearning;h.run("nav('topics')");assert(h.node('main').innerHTML.includes('class="season"'),'standalone legacy rendering keeps its original banner');
});

test('timer uses elapsed time, preserves fractional pause time and stays accurate through renders',()=>{
  const h=boot();h.begin();h.run('toggleTimer()');h.advance(10400);assert.equal(h.run('timerLeft'),80);
  h.run('togglePrep()');assert.equal(h.node('tbtn').textContent,'Pause');h.run('toggleTimer()');
  h.advance(3600000);assert.equal(h.run('timerLeft'),80);assert.equal(h.node('tbtn').textContent,'Resume');
  h.run('toggleTimer()');h.advance(79600);assert.equal(h.run('timerLeft'),0);assert.equal(h.run('timerInt'),null);
  assert.equal(h.node('tbtn').disabled,true);h.run('toggleTimer()');assert.equal(h.run('timerLeft'),0);
});
test('leaving the app or Train pauses controls and never silently restarts the microphone',()=>{
  const h=boot();h.begin();h.run('recToggle()');h.engines[0].onstart();h.advance(10000);h.hidden(true);
  assert.equal(h.run('recOn'),false);assert.equal(h.run('timerInt'),null);assert.equal(h.engines[0].aborted,true);
  h.advance(50000);h.hidden(false);assert.equal(h.run('timerLeft'),80);assert.equal(h.run('recOn'),false);
  h.run("recToggle()");h.engines[1].onstart();h.run("nav('learn')");assert.equal(h.run('recOn'),false);assert.equal(h.run('timerInt'),null);
});
test('late speech results, endings and errors cannot modify or stop a newer rep',()=>{
  const h=boot();h.begin();h.run('recToggle()');const first=h.engines[0];first.onstart();first.onresult(result('Old transcript',false));
  const late={result:first.onresult,end:first.onend,error:first.onerror};h.begin();h.run('importConfirm()');h.run('recToggle()');h.engines[1].onstart();
  late.result(result('Late old words'));late.end();late.error({error:'not-allowed'});
  assert.equal(h.run("curDrill.tx||''"),'');assert.equal(h.run('recOn'),true);assert.equal(h.engines[1].aborted,undefined);
  h.engines[1].onresult(result('New words'));assert.equal(h.run('curDrill.tx'),'New words');
});
test('dictation keeps displayed interim words when stopped and stops when time expires',()=>{
  const h=boot();h.begin();h.run('recToggle()');const engine=h.engines[0];engine.onstart();engine.onresult(result('A useful thought',false));
  h.advance(90000);assert.equal(h.run('recOn'),false);assert.equal(engine.aborted,true);assert.equal(h.run('curDrill.tx'),'A useful thought');
  assert.equal(h.run('curDrill.recSecs'),90);assert.equal(h.run('S.reps.length'),0);
});
test('unsupported or denied dictation leaves typing available and does not start a timer',()=>{
  const missing=boot({speech:false});missing.begin();missing.run('recToggle()');assert.equal(missing.node('txBox').focused,true);assert.equal(missing.run('recOn'),false);
  const denied=boot();denied.begin();denied.run('recToggle()');assert.equal(denied.run('timerInt'),null);denied.engines[0].onerror({error:'not-allowed'});
  assert.equal(denied.run('recOn'),false);assert.equal(denied.run('timerInt'),null);assert.equal(denied.node('recBtn').textContent,'Start dictation');
});
test('restart Undo cannot put an old transcript into a new rep or overwrite newer typing',()=>{
  const h=boot();h.begin();h.run("curDrill.tx='Previous words';resetRep()");h.begin();if(h.run('typeof importConfirm')==='function')h.run('importConfirm()');h.run("curDrill.tx='New work'");h.undo();assert.equal(h.run('curDrill.tx'),'New work');
  h.run('resetRep()');h.undo();assert.equal(h.run('curDrill.tx'),'New work');
  h.run("resetRep();curDrill.tx='Typed after reset'");h.undo();assert.equal(h.run('curDrill.tx'),'Typed after reset');
});
test('progress export includes saved grades, pending feedback and unsaved in-memory changes',()=>{
  const h=boot();h.run("S.grades=[{date:'2026-09-08T12:00:00Z',drill:'Explain clearly',topic:'A hobby',overall:70,scores:{clarity:7}}];S.pendingGrades=[{date:'2026-09-08T12:00:00Z',drill:'Explain clearly',topic:'Another hobby'}];save()");
  assert.equal(h.run('Store.dump().grades.length'),1);assert.equal(h.run('Store.dump().pendingGrades.length'),1);
  h.localStorage.blocked=true;h.run("S.prepNotes['A hobby']='Unsaved preparation';save()");assert(h.api.unsaved>0);assert.equal(h.node('communication-save-error').hidden,false);
  assert.equal(h.run("Store.dump().prepNotes['A hobby']"),'Unsaved preparation');assert.equal(h.run("Store.get('prepNotes',{})['A hobby']"),'Unsaved preparation');
  h.localStorage.blocked=false;h.run('save()');assert.equal(h.api.unsaved,0);assert.equal(JSON.parse(h.storage.get('mc_prepNotes'))['A hobby'],'Unsaved preparation');
});
test('invalid backups are rejected before writes, while older backups preserve omitted grades',async()=>{
  const h=boot(),before=h.storage.get('mc_catsEnabled');
  assert.throws(()=>h.api.validateBackup({reps:[{date:'invalid'}],catsEnabled:['changed']}));assert.equal(h.storage.get('mc_catsEnabled'),before);
  assert.throws(()=>h.api.validateBackup({reps:[],customTopics:[null]}));assert.throws(()=>h.api.validateBackup({assessments:[{date:'2026-09-08',scores:[]}]}));
  h.run("S.grades=[{date:'2026-09-08T12:00:00Z',drill:'Explain clearly',topic:'A hobby',overall:70,scores:{clarity:7}}];save()");
  h.context.fileInput={files:[{size:50,text:async()=>JSON.stringify({reps:[],city:'A place'})}],value:'selected'};
  await h.run('importData(fileInput)');assert.equal(h.run('S.city'),'');h.run('importConfirm()');
  assert.equal(h.run('S.city'),'A place');assert.equal(h.run('S.grades.length'),1);assert.equal(h.context.fileInput.value,'');
});
test('a rejected clipboard fallback never reports success',()=>{
  const h=boot();h.run("globalThis.copySucceeded=false;fallbackCopy('Test',()=>{globalThis.copySucceeded=true})");assert.equal(h.run('copySucceeded'),false);
});
test('every practice screen asks Claude for the score and never the person',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Keep this transcript'");let html=h.run('drillView()');
 assert.match(html,/Keep this transcript/);assert.match(html,/id="gradeBox"/);assert.match(html,/Open Claude/);assert.match(html,/<li>Clear point<\/li>/);
 assert.doesNotMatch(html,/type="range"|[Ss]elf-score|finishDrill\(\)/);
 h.score(77,[5,4,3]);html=h.run('drillView()');assert.match(html,/77/);assert.match(html,/Clear ending<\/span><b>3\/5/);assert.match(html,/Save practice \(\+10 XP\)/);
 assert.equal((html.match(/<details\b/g)||[]).length,(html.match(/<\/details>/g)||[]).length);
});


test('failed practice saves keep the drill and transcript without granting XP',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='A useful explanation'");h.score();h.localStorage.blockedKey='mc_reps';h.run('finishDrill()');
 assert.equal(h.run('S.reps.length'),0);assert.equal(h.run('xp()'),0);assert.equal(h.run('curDrill.tx'),'A useful explanation');
});
test('refresh restores an unfinished transcript, scores and paused timer',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Keep my practice';toggleTimer()");h.advance(12500);h.pagehide();
 const again=boot({records:Object.fromEntries(h.storage)});assert.equal(again.run('curDrill?.tx'),'Keep my practice');assert.equal(again.run('timerLeft'),78);assert.equal(again.run('recOn'),false);assert.equal(again.run('timerInt'),null);
});

test('successful practice saves transcript and goal scores once, then updates XP and history',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='A clear explanation <literal>'");h.score();assert.equal(h.run('finishDrill()'),true);h.run('finishDrill()');
 assert.equal(h.run('S.reps.length'),1);assert.equal(h.run('xp()'),10);assert.equal(h.run('S.reps[0].score'),80);assert.equal(h.run('S.reps[0].rubricScores.join()'),'4,4,4');assert.equal(JSON.parse(h.storage.get('mc_reps'))[0].transcript,'A clear explanation <literal>');assert.equal(JSON.parse(h.storage.get('mc_practiceDraft')),null);
 const html=h.run('pageProgress()');assert.match(html,/Practice saved/);assert.match(html,/Recent practice/);assert.match(html,/A clear explanation &lt;literal&gt;/);assert.doesNotMatch(html,/<h2>Recent reps/);
});
test('retry preserves the same practice ID and adds one record after a failed save',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='A clear explanation'");h.score();const id=h.run('curDrill.id');h.localStorage.blockedKey='mc_reps';h.run('finishDrill()');h.localStorage.blockedKey=null;h.run('save()');assert.equal(h.run('S.reps.length'),0);h.run('finishDrill()');assert.equal(h.run('S.reps.length'),1);assert.equal(h.run('S.reps[0].id'),id);assert.equal(h.run('xp()'),10);
});
test('a saved rep with interrupted draft cleanup cannot be logged again after reload',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='A retained transcript'");h.score();h.api.rememberPractice();h.localStorage.blockedKey='mc_practiceDraft';h.run('finishDrill()');assert.equal(h.run('S.reps.length'),1);
 const again=boot({records:Object.fromEntries(h.storage)});assert.equal(again.run('curDrill'),null);assert.equal(again.run('xp()'),10);assert.doesNotMatch(again.run('pageDash()'),/Resume practice/);again.run("S.customTopics.push({cat:'custom',text:'Describe a favourite walk'})");again.begin();again.score();again.run('finishDrill()');assert.equal(again.run('S.reps.length'),2);
});
test('Back keeps an unfinished draft and resuming does not start dictation',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Finish this later';curDrill.gradePaste='Unsubmitted feedback'");h.api.leavePractice();assert.equal(h.run('curDrill'),null);assert.match(h.run('pageTrain()'),/Resume practice/);h.api.resumePractice();assert.equal(h.run('curDrill.tx'),'Finish this later');assert.equal(h.run('recOn'),false);assert.match(h.run('drillView()'),/Unsubmitted feedback/);
});
test('starting over and discarding require confirmation before replacing the draft',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Keep this draft'");h.api.rememberPractice();const id=h.run('curDrill.id');h.begin();assert.equal(h.run('curDrill.id'),id);assert.equal(JSON.parse(h.storage.get('mc_practiceDraft')).tx,'Keep this draft');h.run('importConfirm()');assert.notEqual(h.run('curDrill.id'),id);
 h.api.discardPractice();assert(h.run('curDrill'));h.run('importConfirm()');assert.equal(h.run('curDrill'),null);assert.equal(JSON.parse(h.storage.get('mc_practiceDraft')),null);
});
test('export and import round-trip unfinished practice; older backups retain it',async()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Draft in backup'");h.api.rememberPractice();const data=JSON.parse(h.run('JSON.stringify(Store.dump())'));assert.equal(data.practiceDraft.tx,'Draft in backup');
 const target=boot();target.context.fileInput={files:[{size:100,text:async()=>JSON.stringify(data)}],value:'selected'};await target.run('importData(fileInput)');target.run('importConfirm()');assert.equal(target.run('curDrill.tx'),'Draft in backup');
 target.context.fileInput={files:[{size:100,text:async()=>JSON.stringify({reps:[]})}],value:'selected'};await target.run('importData(fileInput)');target.run('importConfirm()');assert.equal(target.run('curDrill.tx'),'Draft in backup');
});
test('invalid unfinished records are preserved and exportable until confirmed discard',()=>{
 const bytes='{not valid',h=boot({records:{mc_practiceDraft:bytes}});assert.equal(h.storage.get('mc_practiceDraft'),bytes);h.begin();assert.equal(h.storage.get('mc_practiceDraft'),bytes);assert.equal(h.run('Store.dump().unreadablePracticeDraft'),bytes);assert.match(h.run('pageDash()'),/Export recovery backup/);h.api.discardPractice();h.run('importConfirm()');assert.equal(JSON.parse(h.storage.get('mc_practiceDraft')),null);
});
test('streaks and recent history use Winnipeg dates across UTC midnight',()=>{
 const h=boot();h.advance(14*3600000,false);h.run("S.reps=[{date:'2026-09-08T02:00:00Z',drill:'Explain clearly',skill:SKILLS[0].id,topic:'One',score:60},{date:'2026-09-09T02:00:00Z',drill:'Explain clearly',skill:SKILLS[0].id,topic:'Two',score:80}]");assert.equal(h.run('streak()'),2);assert.equal(h.run('activeDays()'),2);assert.equal(h.run('bestByDrill()["Explain clearly"].date'),'2026-09-08');assert.match(h.run('pageProgress()'),/80\/100 · 2026-09-08/);
});
test('assessment order is chronological without modifying the imported records',()=>{
 const h=boot();h.run("S.assessments=[{date:'2026-09-08T10:00:00Z',scores:Object.fromEntries(SKILLS.map(s=>[s.id,80]))},{date:'2026-09-01T10:00:00Z',scores:Object.fromEntries(SKILLS.map(s=>[s.id,60]))}]");const before=h.run('JSON.stringify(S.assessments)');assert.equal(h.run('latestScores()[SKILLS[0].id]'),80);assert.equal(h.run('firstScores()[SKILLS[0].id]'),60);h.run('pageProgress()');assert.equal(h.run('JSON.stringify(S.assessments)'),before);
});
test('assessment and lesson failures keep progress unchanged until verified saves',()=>{
 const h=boot();h.run('ASSESS.forEach((q,i)=>curAnswers[i]=4)');h.localStorage.blockedKey='mc_assessments';h.run('submitAssess()');assert.equal(h.run('S.assessments.length'),0);assert.equal(h.run('Object.keys(curAnswers).length'),h.run('ASSESS.length'));h.localStorage.blockedKey=null;h.run('submitAssess()');assert.equal(h.run('xp()'),25);
 const lesson=h.run('CURRICULUM[0].lessons[0].id');h.localStorage.blockedKey='mc_lessonsDone';h.run('doneLesson('+JSON.stringify(lesson)+')');assert.equal(h.run('xp()'),25);h.localStorage.blockedKey=null;h.run('doneLesson('+JSON.stringify(lesson)+')');assert.equal(h.run('xp()'),40);h.run('doneLesson('+JSON.stringify(lesson)+')');assert.equal(h.run('xp()'),25);
});

test('learning continuation reads saved completion without writing or awarding XP',()=>{
 const h=boot(),first=h.run('CURRICULUM[0].lessons[0].id'),second=h.run('CURRICULUM[0].lessons[1].id');
 const before=JSON.stringify([...h.storage]),xp=h.run('xp()');
 assert.match(h.run('pageLearn()'),new RegExp('openLearningLesson\\(\''+first+'\'\\)'));
 assert.match(h.run('pageLearn()'),/>Start learning</);assert.equal(JSON.stringify([...h.storage]),before);assert.equal(h.run('xp()'),xp);
 h.run('doneLesson('+JSON.stringify(first)+')');const saved=h.storage.get('mc_lessonsDone');
 const restored=boot({records:{mc_lessonsDone:saved}}),bytes=JSON.stringify([...restored.storage]);
 assert.match(restored.run('pageLearn()'),new RegExp('openLearningLesson\\(\''+second+'\'\\)'));
 assert.match(restored.run('pageLearn()'),/>Continue learning</);assert.equal(JSON.stringify([...restored.storage]),bytes);assert.equal(restored.run('xp()'),15);
 restored.run('S.lessonsDone=Object.fromEntries(CURRICULUM.flatMap(m=>m.lessons.map(l=>[l.id,true])))');
 assert.match(restored.run('pageLearn()'),/Communication lessons complete/);assert.match(restored.run('pageLearn()'),/>Review first lesson</);
});

test('career display follows existing XP tiers without changing practice records',()=>{
 const h=boot();
 for(const [reps,remaining,rank,percent] of [[0,'100 XP to Apprentice','Novice',0],[9,'10 XP to Apprentice','Novice',90],[10,'200 XP to Practitioner','Apprentice',0],[30,'400 XP to Orator','Practitioner',0],[70,'800 XP to Master Communicator','Orator',0],[150,'Top rank reached','Master Communicator',100]]){
  h.run(`S.reps=Array.from({length:${reps}},(_,i)=>({id:String(i),date:'2026-09-08T10:00:00Z',drill:'Explain clearly',topic:'Practice',score:60,skill:SKILLS[0].id}));S.assessments=[];S.lessonsDone={}`);
  const before=h.run('JSON.stringify(S)'),markup=h.run('pageProgress()');
  assert.ok(markup.includes(remaining));assert.ok(markup.includes('<h2>'+rank+'</h2>'));assert.ok(markup.includes('aria-valuenow="'+percent+'"'));assert.equal(h.run('JSON.stringify(S)'),before);
 }
});

test('daily suggestions work without assessments and prioritise a recent chosen focus',()=>{
  const h=boot();assert.equal(h.run('trainingSuggestion().skill'),h.run('SKILLS[0].id'));
  h.run("S.reps=[{date:'2026-09-07',skill:SKILLS[2].id,score:80,nextFocus:'Pause before the conclusion'}]");
  assert.equal(h.run('trainingSuggestion().skill'),h.run('SKILLS[2].id'));
  assert.equal(h.run('trainingSuggestion().focus'),'Pause before the conclusion');
  h.run("S.reps[0].nextFocus=''; S.assessments=[{date:'2026-09-07',scores:Object.fromEntries(SKILLS.map(s=>[s.id,0]))}]");
  assert.equal(h.run('trainingSuggestion().skill'),h.run('SKILLS[0].id'));
});
test('recent practice suggestions use scores after every skill has had a recent turn',()=>{
  const h=boot();h.run("S.reps=SKILLS.map((s,i)=>({date:'2026-09-07',skill:s.id,score:i===3?20:80}));S.reps.push({date:'2099-01-01',skill:SKILLS[1].id,score:0,nextFocus:'Future entry'})");
  assert.equal(h.run('trainingSuggestion().skill'),h.run('SKILLS[3].id'));
});

test('Library source stays attached to draft and saved practice without changing the book',()=>{
  const app=boot();app.begin();
  app.run("curDrill.topic.librarySource={kind:'book',id:'b-test',title:'A book',text:'A useful idea'};curDrill.tx='My own explanation';window.CommunicationImprovements.rememberPractice()");
  const saved=app.run('Store.dump()');assert.equal(saved.practiceDraft.topic.librarySource.text,'A useful idea');
  app.score();app.run('finishDrill()');assert.equal(app.run('S.reps.at(-1).librarySource.text'),'A useful idea');
  assert.throws(()=>app.run("window.CommunicationImprovements.validateBackup({reps:[{date:new Date().toISOString(),topic:'Idea',skill:'clarity',drill:'Drill',score:60,librarySource:{kind:'book',id:'x',title:'title',text:''}}]})"));
});


test('weekly replacement preserves hand-written questions and unrelated categories after reload',()=>{
  const h=boot({records:{mc_customTopics:JSON.stringify([{cat:'leadership',text:'My coaching question?'}])}});
  h.node('pasteBox').value=JSON.stringify({leadership:['Last week?','My coaching question?'],sports:['Opening game?']});
  assert.equal(h.run('applyTopicPaste()'),true);
  const again=boot({records:Object.fromEntries(h.storage)});
  again.node('pasteBox').value=JSON.stringify({topics:{'Leadership and work':{questions:[{question:'What changed this week?'}]}}});
  assert.equal(again.run('applyTopicPaste()'),true);
  const bank=JSON.parse(again.storage.get('mc_topicBank')).categories;
  assert.ok(bank.leadership.includes('My coaching question?'));
  assert.ok(!bank.leadership.includes('Last week?'));assert.equal(bank.leadership[0],'What changed this week?');
  assert.equal(bank.sports[0],'Opening game?');
});
test('resetting a speaking season preserves practice, counts new work, restores the old season and survives reload',()=>{
  const h=boot({records:{mc_reps:JSON.stringify([{date:'2026-09-08T10:00:00Z',skill:'clarity',topic:'Saved',drill:'Explain',score:90}]),mc_lessonsDone:'{"a":true}'}});
  assert.equal(h.run('xp()'),25);
  h.api.changeSeason(false);assert.equal(h.storage.get('mc_season'),undefined);
  h.run('importConfirm()');assert.equal(h.run('xp()'),0);assert.equal(h.run('S.reps.length'),1);
  const again=boot({records:Object.fromEntries(h.storage)});assert.equal(again.run('xp()'),0);
  again.advance(60000);
  again.run("S.reps.push({...S.reps[0],date:new Date().toISOString()});S.lessonsDone.b=true;save()");
  assert.equal(again.run('xp()'),25);assert.equal(again.run('Store.dump().season.version'),1);
  again.api.changeSeason(true);again.run('importConfirm()');assert.equal(again.run('xp()'),50);
});

const PRACTICED='Why do people accept being governed?';
const offered=(h,text)=>h.run('allTopics()').some(t=>h.run('normT('+JSON.stringify(t.text)+')')===h.run('normT('+JSON.stringify(text)+')'));
const rep=topic=>({id:'done',date:'2026-09-01T12:00:00Z',drill:'Explain clearly',skill:'clarity',topic,score:60});
test('a practiced topic never returns through wording, imports, restore or the weekly prompt',()=>{
 const text='Why is property tax the main way cities raise money?';
 const h=boot({records:{mc_catsEnabled:'["feeds-2","municipal"]',mc_reps:JSON.stringify([rep(text)])}});
 for(const again of [text,text.toUpperCase(),'Why is property tax the main way cities raise money','Why is property tax the main way that cities raise money?'])assert.equal(h.run('isPracticed('+JSON.stringify(again)+')'),true,again);
 assert.equal(h.run("isPracticed('Why is property tax not the main way cities raise money?')"),false,'the opposite claim is a different topic');
 h.node('pasteBox').value=JSON.stringify({municipal:['Why is property tax the main way cities raise money','What is a park worth?']});
 assert.equal(h.run('applyTopicPaste()'),true);assert.match(h.node('communication-import-status').textContent||h.run('pageTopics()'),/Skipped 1 you have already practiced/);
 assert.equal(offered(h,text),false);assert.equal(offered(h,'What is a park worth?'),true);
 h.node('newCat').value='municipal';h.node('pasteBox').value=text+'\nWho should plow the sidewalks?';h.run('applyTopicPaste()');
 assert.equal(offered(h,text),false);assert.equal(offered(h,'Who should plow the sidewalks?'),true);
 h.run('restoreTopic(normT('+JSON.stringify(text)+'))');assert.equal(offered(h,text),false);
 assert.ok(h.run('refreshPromptText()').includes('- '+text));
});
test('a review logged without saving the practice also finishes the topic',()=>{
 const h=boot({records:{mc_grades:JSON.stringify([{date:'2026-09-01T12:00:00Z',topic:'Explain a familiar hobby',drill:'Explain clearly',overall:61,scores:{clarity:6}}])}});
 assert.equal(offered(h,'Explain a familiar hobby'),false);
});
test('dismissed topics can be restored and practiced ones cannot',()=>{
 const h=boot();h.run("retireTopic('Explain a familiar hobby')");assert.equal(offered(h,'Explain a familiar hobby'),false);
 h.run("restoreTopic(normT('Explain a familiar hobby'))");assert.equal(offered(h,'Explain a familiar hobby'),true);
});
test('each big idea offers only its next step, from first principles outward',()=>{
 const h=boot({records:{mc_catsEnabled:'["feeds-2","bigideas"]'}}),ideas=()=>JSON.parse(h.run("JSON.stringify(effectiveItems('bigideas'))"));
 const all=JSON.parse(h.run('JSON.stringify(BIG_IDEAS)'));assert.equal(ideas().length,all.length);assert.equal(ideas()[0],PRACTICED);
 h.run('S.reps.push('+JSON.stringify(rep(PRACTICED))+')');assert.match(ideas()[0],/Winnipeg/);assert.equal(ideas().length,all.length);
});
test('opening the page adds new feeds and refreshes a saved bank without writing',()=>{
 const old=boot().run('EXPIRED_TOPICS[0]'),bank=JSON.stringify({schemaVersion:1,updatedAt:'2026-08-01T00:00:00Z',categories:{sports:[old,'My own sports question?']}}),cats='["sports"]';
 const h=boot({records:{mc_topicBank:bank,mc_catsEnabled:cats}});h.run('pageTopics()');
 assert.equal(offered(h,old),false);assert.equal(offered(h,'My own sports question?'),true);assert.equal(offered(h,PRACTICED),true);
 assert.equal(h.storage.get('mc_topicBank'),bank);assert.equal(h.storage.get('mc_catsEnabled'),cats);
});
test('no two built-in topics are treated as the same topic',()=>{
 const h=boot();assert.equal(h.run("(()=>{const all=Object.values(DEFAULT_TOPICS).flatMap(v=>v.items).map(topicShape);let n=0;all.forEach((a,i)=>all.slice(0,i).forEach(b=>{if(sameTopic(a,b))n++;}));return n;})()"),0);
});
test('a pasted review supplies the saved score, and without one nothing is saved',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='A short explanation'");
 h.node('gradeBox').value=JSON.stringify({type:'commgrade',drill:'Explain clearly',topic:'Explain a familiar hobby.',overall:58,scores:{clarity:6,structure:5,accuracy:7,coverage:5,conversation:6,reasoning:6},missed:['The cost'],inaccurate:[],strongest:'Clear start',weakest:'No example',fix:'Add one example.'});
 h.run("saveGradePaste('gradeBox')");assert.equal(h.run('S.grades.length'),1);assert.equal(h.run('S.grades[0].topic'),'Explain a familiar hobby');
 h.run('finishDrill()');assert.equal(h.run('S.reps[0].score'),58);assert.equal(h.run('S.reps[0].scoreOrigin'),'assistant');assert.equal(h.run('S.reps[0].rubricScores'),undefined);
 const none=boot();none.begin();none.run("curDrill.tx='Words'");assert.equal(none.run('finishDrill()'),false);assert.equal(none.run('S.reps.length'),0);assert.equal(none.run('curDrill.tx'),'Words');
});
test('edition 3 clears outdated topics from a saved bank and keeps hand-written ones and history',()=>{
 const news=boot().run('FEATURED_WEEK.topics.municipal[0]'),gone='Property tax increases vs. service levels';
 const bank=JSON.stringify({schemaVersion:1,edition:2,updatedAt:'2026-12-01T00:00:00Z',categories:{municipal:[news,gone,'My own city question?'],federal:[boot().run('FEATURED_WEEK.topics.federal[0]')]}});
 const h=boot({records:{mc_topicBank:bank,mc_catsEnabled:'["feeds-2","municipal","federal"]',mc_reps:JSON.stringify([rep(gone)])}});
 assert.equal(offered(h,news),false);assert.equal(offered(h,gone),false);assert.equal(offered(h,'My own city question?'),true);
 assert.equal(h.run("effectiveItems('federal').length")>0,true,'a feed holding only old news falls back to its lasting topics');
 assert.equal(h.run('S.reps.length'),1);assert.equal(h.storage.get('mc_topicBank'),bank);
 assert.equal(h.run('Object.values(DEFAULT_TOPICS).flatMap(v=>v.items).some(t=>EXPIRED_TOPICS.includes(t))'),false);
});

test('a score comes back from any reply a phone is likely to paste',()=>{
 const h=boot(),parse=raw=>JSON.parse(h.run('JSON.stringify(parseGradePaste('+JSON.stringify(raw)+'))'));
 const json='{"type":"commgrade","topic":"T","overall":64,"scores":{"clarity":7},"missed":["Cost"],"inaccurate":[],"strongest":"x","weakest":"y","fix":"Add an example."}';
 for(const raw of [json,'Use the {point} shape.\n'+json+'\nAgain?',json.replace(/"/g,'&#34;'),json.replace(/"/g,'&amp;#34;'),json.replace(/"/g,'&quot;'),json.replace(/"([^"]*)"/g,'“$1”'),json.replace('64','"64"'),json.slice(0,-3)])assert.equal(parse(raw)?.overall,64,raw);
 assert.equal(parse(json).fix,'Add an example.');
 const full=parse('Nice.\n\nRESULT\nTopic: T\nScore: 55/100\nClarity: 5/10\nNext: Slow down.\n\nTry again?\n\nRESULT\nTopic: T\nScore: 72/100\nClarity: 8/10\nCause and effect: 6/10\nMissed: Cost; Timing\nCorrect: none\nNext: Name who pays.');
 assert.deepEqual([full.overall,full.scores.clarity,full.scores.reasoning,full.missed,full.inaccurate,full.fix],[72,8,6,['Cost','Timing'],[],'Name who pays.'],'the latest attempt counts');
 assert.equal(parse('72').overall,72);assert.equal(parse('Your overall score is 81 out of 100.').overall,81);assert.equal(parse('I would give this **68/100**.').overall,68);
 for(const raw of ['','No score yet','Clarity: 7/10','Score: 7/10','Score: 140/100','In 2026, 40 people came.'])assert.equal(parse(raw),null,raw);
 h.begin();h.run("curDrill.tx='Words'");assert.equal(h.run('parseGradePaste(gradePromptText())'),null);assert.equal(h.run("parseGradePaste(coachPrompt(curDrill))"),null);
});
test('goals are scored in order, and one text cannot show stays empty',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Words'");
 for(const prompt of ['gradePromptText()','coachPrompt(curDrill)'])assert.match(h.run(prompt),/Goal 1, Clear point: \[1-5\]\/5\nGoal 2, Useful example/);
 const goals=raw=>JSON.parse(h.run('JSON.stringify(parseGradePaste('+JSON.stringify(raw)+').goals)'));
 assert.deepEqual(goals('RESULT\nScore: 70/100\n**Goal 1, One of 5/5 ideas:** 4/5\n- Goal 2 (x): 3.5/5\nGoal 3, y: n/a'),[4,3,null]);
 assert.deepEqual(goals('Score: 70/100\nGoal 1, x: 5\nGoal 3, y: 9/5'),[5,null,null]);assert.deepEqual(goals('72'),[]);
 h.score(70,[4,'n/a',5]);h.run('finishDrill()');assert.equal(h.run('S.reps[0].rubricScores'),undefined);assert.equal(h.run('S.grades[0].goals[1].score'),null);
 h.api.validateBackup(h.run('Store.dump()'));
});
test('drafts, scores and trends from before Claude scored everything still work',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Earlier words'");h.api.rememberPractice();const draft={...JSON.parse(h.storage.get('mc_practiceDraft')),scores:[4,3,5]};
 const old=[60,80].map((score,i)=>({id:'o'+i,date:'2026-09-0'+(i+1)+'T12:00:00Z',drill:'Explain clearly',skill:'clarity',topic:'Old '+i,score,rubricScores:[3,3,3],rubricVersion:1,scoreOrigin:'self'})),bytes=JSON.stringify(old);
 const again=boot({records:{...Object.fromEntries(h.storage),mc_practiceDraft:JSON.stringify(draft),mc_reps:bytes}});again.api.resumePractice();assert.equal(again.run('curDrill.tx'),'Earlier words');
 assert.equal(again.storage.get('mc_reps'),bytes);assert.deepEqual([...again.api.recentScores().scores],[60,80]);
 again.score(55);assert.equal(again.run('finishDrill()'),true);assert.deepEqual([...again.api.recentScores().scores],[55]);assert.equal(again.run('S.reps.length'),3);assert.equal(again.api.lastSaved.best,false);
});
test('the interruption challenge works from a transcript or entirely in the chat',()=>{
 const rows=JSON.stringify(JSON.parse(boot().run("JSON.stringify(window.CommunicatorLadderModel.challenges.slice(0,4))")).map((c,i)=>({id:'s'+i,date:'2026-09-0'+(i+1)+'T12:00:00Z',drill:'Skill ladder · '+c.title,skill:c.skill,topic:c.prompt,score:80,rubricScores:[4,4,4],rubricVersion:1,scoreOrigin:'self',challenge:{id:c.id,version:1,performed:true,revealed:false}})));
 const h=boot({records:{mc_reps:rows}});assert.equal(h.api.startChallengePractice('stay-composed'),true);
 h.run("curDrill.tx='Words'");assert.equal(h.run('sendPractice()'),false);h.run("curDrill.tx=''");assert.equal(h.run('sendPractice()'),true);
 assert.match(h.run('coachPrompt(curDrill)'),/Interrupt me with “What would we lose/);h.score(75);assert.equal(h.run('finishDrill()'),true);
 assert.equal(h.run("window.CommunicatorLadderModel.snapshot(S.reps,'2026-09-08').completed"),5);
});
test('an escaped weekly reply still imports',()=>{
 const h=boot();h.node('pasteBox').value=JSON.stringify({municipal:['What is a park worth?']}).replace(/"/g,'&#34;');
 assert.equal(h.run('applyTopicPaste()'),true);
});
test('drafts from before the Claude chat reopen where they were',()=>{
 const h=boot();h.begin();h.run("curDrill.tx='Earlier words'");h.api.rememberPractice();const draft=JSON.parse(h.storage.get('mc_practiceDraft'));delete draft.mode;delete draft.sent;
 const again=boot({records:{...Object.fromEntries(h.storage),mc_practiceDraft:JSON.stringify(draft)}});again.api.resumePractice();assert.equal(again.run('curDrill.mode'),'solo');
});

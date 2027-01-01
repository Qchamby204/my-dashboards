/* Session controls and recovery for the original Forge. No program prescriptions. */
(()=>{
  'use strict';
  const root=document.documentElement,source=document.currentScript?.src;
  if(root.dataset.atlasApp!=='workout-forge')return;
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('forge-enhancements.css?v=c48bae802fe7',source).href;document.head.append(css);
  function ready(){
    if(window.ForgeSession||typeof state==='undefined')return;
    const RESTKEY='forge:rest:v1',JOURNALKEY='forge:pending-log:v1',keys={sessions:KEY,draft:DRAFTKEY,live:LIVEKEY,swaps:SWAPKEY,order:ORDERKEY,progressionSettings:PROGRESSIONKEY,rest:RESTKEY,pendingLog:JOURNALKEY,goals:'forge:goals:v1',season:'forge:season:v1'};
    const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
    const button=(text,fn)=>{const b=make('button',text,'forge-button');b.type='button';b.addEventListener('click',fn);return b;};
    const clone=v=>JSON.parse(JSON.stringify(v)),plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
    const finite=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
    const numeric=v=>v===''||v===undefined||v===null||typeof v==='number'&&Number.isFinite(v)&&v>=0||typeof v==='string'&&/^\d+(?:\.\d+)?$/.test(v);
    const validDate=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
    function safeKeys(v){if(v&&typeof v==='object')for(const k of Object.keys(v)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid backup key.');safeKeys(v[k]);}}
    function validateItem(o,draft=false){if(o.feedback!==undefined&&!ForgeProgression.feedbacks.includes(o.feedback)||o.prescription!==undefined&&(!plain(o.prescription)||typeof o.prescription.name!=='string'||!Number.isInteger(o.prescription.sets)||o.prescription.sets<1||o.prescription.sets>10||typeof o.prescription.reps!=='string'))throw Error('Invalid progression entry.');const value=v=>numeric(v)||draft&&typeof v==='string';if(!plain(o)||o.skipped!==undefined&&typeof o.skipped!=='boolean'||o.done!==undefined&&typeof o.done!=='boolean'||o.note!==undefined&&typeof o.note!=='string'||o.name!==undefined&&typeof o.name!=='string'||o.mode!==undefined&&typeof o.mode!=='string'||!value(o.min)||o.sets!==undefined&&(!Array.isArray(o.sets)||o.sets.some(s=>!plain(s)||!value(s.w)||!value(s.r))))throw Error('Invalid exercise entry.');}
    function validatePart(field,value){
      safeKeys(value);
      if(field==='season'){if(!validSeason(value))throw Error('Invalid training season.');return value;}
      if(field==='goals'){if(!window.ForgeGoalModel)throw Error('Goal training could not load. Reload before restoring a backup.');return window.ForgeGoalModel.validate(value);}
      else if(field==='sessions'){if(!Array.isArray(value))throw Error('Expected a session list.');const ids=value.filter(s=>s?.id!==undefined).map(s=>s.id);if(ids.some(id=>typeof id!=='string'||!id)||new Set(ids).size!==ids.length)throw Error('Saved sessions must have distinct record IDs.');value.forEach(s=>{if(!plain(s)||!validDate(s.date)||typeof s.type!=='string'||!plain(s.items)||s.dur!==undefined&&!finite(s.dur))throw Error('Invalid saved session.');if(s.benchmark!==undefined&&(!plain(s.benchmark)||!['id','name','title','detail'].every(k=>typeof s.benchmark[k]==='string'&&s.benchmark[k].length<=500)))throw Error('Invalid workout benchmark.');
      if(s.score!==undefined&&!ForgeScore.valid(s.score))throw Error('Invalid workout score.');Object.values(s.items).forEach(o=>validateItem(o));});}
      else if(field==='draft'){if(!plain(value))throw Error('Invalid draft.');Object.values(value).forEach(o=>validateItem(o,true));}
      else if(field==='live'){if(value!==null&&(!plain(value)||!dayBy(value.key)||!finite(value.startedAt)||value.startedAt===0||!Number.isInteger(value.exIdx)||value.exIdx<0||value.pausedAt!==undefined&&!finite(value.pausedAt)||value.pausedMs!==undefined&&!finite(value.pausedMs)))throw Error('Invalid active session.');}
      else if(field==='rest'){if(value!==null&&(!plain(value)||!finite(value.endAt)||!finite(value.total)||value.total===0||value.pausedRemaining!==undefined&&!finite(value.pausedRemaining)))throw Error('Invalid rest timer.');}
      else if(field==='swaps'){if(!plain(value)||Object.values(value).some(v=>!Number.isInteger(v)||v<0))throw Error('Invalid exercise choices.');}
      else if(field==='order'){if(!plain(value)||Object.values(value).some(v=>!Array.isArray(v)||v.some(id=>typeof id!=='string')||new Set(v).size!==v.length))throw Error('Invalid exercise order.');}
      else if(field==='progressionSettings'){if(!plain(value)||Object.values(value).some(v=>![1,2.5,5,10].includes(v)))throw Error('Invalid progression increment.');}
      else if(field==='pendingLog'&&value!==null){if(!plain(value)||typeof value.session?.id!=='string')throw Error('Invalid unfinished save.');validatePart('sessions',[value.session]);validatePart('draft',value.draft);if(value.live!==null&&(!plain(value.live)||typeof value.live.key!=='string'||!finite(value.live.startedAt)))throw Error('Invalid unfinished session.');}
      return value;
    }
    let blocked=false,busy=false,importToken=0,pendingLog=null;
    const boot=window.AtlasForgeBoot||{raw:{},readError:false},failed=new Map(),pending=new Map();
    try{if(boot.readError&&!window.storage)throw Error();for(const [field,key]of Object.entries(keys)){if(field!=='goals'&&boot.raw[key]!==null&&boot.raw[key]!==undefined)validatePart(field,JSON.parse(boot.raw[key]));}pendingLog=boot.raw[JOURNALKEY]?JSON.parse(boot.raw[JOURNALKEY]):null;}catch{blocked=true;Object.assign(state,{sessions:[],draft:{},live:null,swaps:{},order:{},progressionSettings:{}});}
    const notice=make('div',null,'forge-save-notice');notice.id='forge-save-notice';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');const message=make('p');
    notice.append(message,button('Retry saving',async()=>{if(pendingLog)await commitPending();else for(const [key,value]of [...failed])await write(key,value);}),button('Back up current work',()=>exportData()),button('Restore backup',pickImport));document.body.append(notice);
    function paintStatus(){notice.hidden=!blocked&&!failed.size&&!pendingLog;message.textContent=blocked?'Saved work could not be read. Back up the original records, then restore a valid Forge backup.':pendingLog?'Finishing this save. If it is interrupted, retry or back up your current work.':'Changes are in this tab but could not be saved. Retry or back up before closing.';app.inert=blocked||busy||!!pendingLog;
      for(const label of app.querySelectorAll('.forge-draft-status'))label.textContent=failed.size?'Not saved on this device':busy||pending.size?'Saving changes…':'Draft saved on this device';}
    let verifiedDraft=clone(state.draft);
    function draftWritten(key,value){
      if(key!==DRAFTKEY)return;
      const before=verifiedDraft,after=JSON.parse(value);
      verifiedDraft=after;
      if(busy||pendingLog)return;
      queueMicrotask(()=>{
        for(const day of PROGRAM){
          if(!app.querySelector('.fs-meter[data-score-key="'+day.key+'"]'))continue;
          ForgeScore.collect(day.key,ForgeScore.split(day,before),ForgeScore.split(day,after));
          const benchmark=allItems(day).find(it=>it.benchmark);
          if(!benchmark)continue;
          const id=effId(benchmark);
          if(JSON.stringify(before[id])===JSON.stringify(after[id]))continue;
          for(const preview of app.querySelectorAll('[data-benchmark-day="'+day.key+'"]')){
            const result=dayBenchmark(day,after);
            preview.innerHTML=ForgeBenchmark.markup(result,true)+benchmarkChoice(benchmark,result);
          }
        }
      });
    }
    function write(key,value){
      if(blocked){paintStatus();return false;}
      if(window.storage?.set&&window.storage?.get){const job=(pending.get(key)||Promise.resolve()).then(async()=>{try{await window.storage.set(key,value);const r=await window.storage.get(key);if(r?.value!==value)throw Error();failed.delete(key);draftWritten(key,value);return true;}catch{failed.set(key,value);return false;}finally{if(pending.get(key)===job)pending.delete(key);paintStatus();}});pending.set(key,job);paintStatus();return job;}
      try{localStorage.setItem(key,value);if(localStorage.getItem(key)!==value)throw Error();failed.delete(key);draftWritten(key,value);paintStatus();if(key===KEY)window.dispatchEvent?.(new Event('atlas:accountability-record'));return true;}catch{failed.set(key,value);paintStatus();return false;}
    }
    store.set=write;
    const persistRest=()=>write(RESTKEY,JSON.stringify(timer));
    const timerBox=make('section',null,'forge-rest');timerBox.id='forge-rest';timerBox.hidden=true;timerBox.setAttribute('aria-label','Rest timer');
    const timerLabel=make('span','Rest','forge-rest-label'),time=make('strong','0:00','mono');time.id='forge-rest-time';const restPause=button('Pause rest',()=>pauseRest()),plus=button('+30 sec',()=>adjustRest(30)),minus=button('−30 sec',()=>adjustRest(-30)),dismiss=button('Dismiss',()=>stopTimer());
    timerLabel.setAttribute('role','status');timerLabel.setAttribute('aria-live','polite');timerBox.append(timerLabel,time,minus,plus,restPause,dismiss);document.body.append(timerBox);
    // When rest ends the screen washes green twice (one gentle fade under reduced motion), and phones that can vibrate do.
    function flashRest(){
      if(document.hidden)return;
      try{navigator.vibrate?.([180,90,180]);}catch{}
      document.querySelector('.forge-rest-flash')?.remove();
      const f=document.createElement('div');f.className='forge-rest-flash';f.setAttribute('aria-hidden','true');document.body.append(f);
      timerBox.classList.add('is-finished');setTimeout(()=>{f.remove();timerBox.classList.remove('is-finished');},1800);
    }
    function restRemaining(){return !timer?0:timer.pausedRemaining!==undefined?timer.pausedRemaining:Math.max(0,timer.endAt-Date.now());}
    function measure(){root.style.setProperty('--forge-rest-height',timerBox.hidden?'0px':Math.ceil(timerBox.getBoundingClientRect().height+16)+'px');}
    tickTimer=function(){if(!timer||busy)return;const left=restRemaining(),put=(el,v)=>{const n=el.firstChild;if(n&&n.nodeType===3&&!n.nextSibling){if(n.data!==v)n.data=v;}else if(el.textContent!==v)el.textContent=v;};put(time,clk(Math.ceil(left/1000)));put(timerLabel,left===0?'Rest finished':timer.pausedRemaining!==undefined?'Rest paused':'Rest');put(restPause,timer.pausedRemaining!==undefined?'Resume rest':'Pause rest');if(restPause.disabled!==(left===0))restPause.disabled=left===0;
      if(left===0&&!timer.fired){timer.fired=true;persistRest();beep();flashRest();}keepAwake();measure();};
    startTimer=function(sec){if(blocked)return;const total=Number(sec);if(!Number.isFinite(total)||total<=0)return;prepareTimerAudio();
      timer={endAt:Date.now()+total*1000,total,fired:false};timerBox.hidden=false;if(!timerInterval)timerInterval=setInterval(tickTimer,250);persistRest();tickTimer();};
    stopTimer=function(){timer=null;releaseTimerAudio();if(timerInterval){clearInterval(timerInterval);timerInterval=null;}timerBox.hidden=true;const saved=persistRest();keepAwake();measure();return saved;};
    function pauseRest(source='manual'){if(!timer||!restRemaining())return;if(timer.pausedRemaining!==undefined){if(source==='session')return;timer.endAt=Date.now()+timer.pausedRemaining;delete timer.pausedRemaining;delete timer.pauseSource;prepareTimerAudio();}else{timer.pausedRemaining=restRemaining();timer.pauseSource=source;releaseTimerAudio();}persistRest();tickTimer();}
    function adjustRest(seconds){if(!timer)return;const left=Math.max(0,restRemaining()+seconds*1000);timer.endAt=Date.now()+left;if(timer.pausedRemaining!==undefined)timer.pausedRemaining=left;timer.total=Math.max(1,left/1000);timer.fired=false;if(timer.pausedRemaining!==undefined)releaseTimerAudio();else if(left>0)prepareTimerAudio();persistRest();tickTimer();}
    function restoreRest(rest){releaseTimerAudio();if(timerInterval){clearInterval(timerInterval);timerInterval=null;}timer=rest?clone(rest):null;timerBox.hidden=!timer;if(timer){if(timer.endAt<=Date.now()&&timer.pausedRemaining===undefined)timer.fired=true;timerInterval=setInterval(tickTimer,250);tickTimer();}keepAwake();measure();}
    function elapsedMs(live=state.live){return live?Math.max(0,(live.pausedAt||Date.now())-live.startedAt-(live.pausedMs||0)):0;}
    liveElapsed=function(){return clk(Math.floor(elapsedMs()/1000));};
    function pauseLive(){const live=state.live;if(!live||blocked)return;if(live.pausedAt){live.pausedMs=(live.pausedMs||0)+Math.max(0,Date.now()-live.pausedAt);delete live.pausedAt;if(timer?.pauseSource==='session')pauseRest();}else{live.pausedAt=Date.now();if(timer&&timer.pausedRemaining===undefined)pauseRest('session');}saveLive();render();}
    let wakePending=null,wakeRetryTimer=null,wakeRetryAt=0,wakeError=false;
    function awakeNeeded(){return !blocked&&(!!state.live&&!state.live.pausedAt||!!timer&&timer.pausedRemaining===undefined&&restRemaining()>0);}
    function paintWake(){
      const needed=awakeNeeded(),held=__wakeLock&&!__wakeLock.released;
      const text=!needed?'Screen can sleep':held?'Screen stays awake':!navigator.wakeLock?'Screen awake unavailable in this browser':wakeError?'Screen may sleep · tap to retry':'Keeping screen awake…';
      for(const node of document.querySelectorAll('.forge-wake-status')){
        if(node.textContent!==text)node.textContent=text;
        node.disabled=!needed||!!held||!navigator.wakeLock||!!wakePending;
        if(node.classList.contains('ff-wake-notice'))node.hidden=!needed||!!held||(!wakeError&&!!navigator.wakeLock);
      }
    }
    function scheduleWake(){
      if(wakeRetryTimer||!awakeNeeded()||document.hidden)return;
      wakeRetryTimer=setTimeout(()=>{wakeRetryTimer=null;keepAwake();},Math.max(1000,wakeRetryAt-Date.now()));
    }
    // Derive ownership from both clocks. Hiding the workout panel doesn't pause it.
    keepAwake=async function(){
      if(!awakeNeeded()||document.hidden){
        wakePending=null;
        clearTimeout(wakeRetryTimer);wakeRetryTimer=null;wakeRetryAt=0;wakeError=false;
        const lock=__wakeLock;__wakeLock=null;
        try{await lock?.release();}catch{}
        paintWake();return;
      }
      if(__wakeLock?.released)__wakeLock=null;
      if(__wakeLock||wakePending||!navigator.wakeLock){paintWake();return;}
      if(Date.now()<wakeRetryAt){scheduleWake();paintWake();return;}
      clearTimeout(wakeRetryTimer);wakeRetryTimer=null;
      // A return to the foreground can start a fresh request while the old one settles.
      const request={};
      wakePending=request;
      try{
        const lock=await navigator.wakeLock.request('screen');
        if(wakePending!==request||!awakeNeeded()||document.hidden){await lock.release();return;}
        __wakeLock=lock;wakeError=false;wakeRetryAt=0;
        lock.addEventListener('release',()=>{
          if(__wakeLock!==lock)return;
          __wakeLock=null;wakeRetryAt=Date.now()+1000;paintWake();scheduleWake();
        });
      }catch{
        if(wakePending===request){wakeError=true;wakeRetryAt=Date.now()+30000;scheduleWake();}
      }finally{
        if(wakePending===request){wakePending=null;paintWake();}
      }
    };
    function retryWake(){wakeRetryAt=0;keepAwake();}
    function wakeStatus(){const node=button('',retryWake);node.classList.add('forge-wake-status');node.setAttribute('aria-live','polite');return node;}
    timerBox.append(wakeStatus());
    app.addEventListener('click',event=>{
      if(event.isTrusted&&wakeError&&awakeNeeded()&&!document.hidden)retryWake();
    },true);
    window.addEventListener('focus',()=>{if(awakeNeeded()&&!document.hidden)retryWake();});
    function goExercise(index){const d=state.live&&dayBy(state.live.key);if(!d||state.live.pausedAt)return;state.live.exIdx=Math.max(0,Math.min(orderedItems(d).length-1,index));saveLive();render();document.getElementById('forge-exercise')?.focus({preventScroll:true});}
    function toggleSkip(id){
      if(blocked||busy||pendingLog||state.live?.pausedAt)return false;
      const dr=state.draft[id]||{sets:[]};
      if(dr.skipped)delete dr.skipped;
      else {dr.skipped=true;dr.done=false;}
      state.draft[id]=dr;saveDraft();render();return true;
    }
    function current(){const d=state.live&&dayBy(state.live.key);return d?orderedItems(d)[state.live.exIdx]:null;}
    function localDay(ts){const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
    // Keep stored order and record identities intact; date ordering belongs in derived views.
    function orderedSessions(){return state.sessions.map((session,index)=>({session,index})).sort((a,b)=>a.session.date.localeCompare(b.session.date)||(a.session.startedAt||0)-(b.session.startedAt||0)||a.index-b.index);}
    function withOrderedSessions(fn){const original=state.sessions;state.sessions=orderedSessions().map(x=>x.session).filter(s=>s.date<=todayISO());try{return fn();}finally{state.sessions=original;}}
    const oldLastSets=lastSets,oldLastCardio=lastCardio,oldLastNote=lastNote,oldExHistory=exHistory,oldNoteHistory=noteHistory,oldRecordsList=recordsList,oldPriorBest=priorBestMap,oldCardioTotals=cardioTotals,oldStats=stats,oldHistory=workoutHistory,oldLastSessionFor=lastSessionFor,oldPrFor=prFor,oldCardioBest=cardioBest,oldHistoryStrip=historyStrip;
    lastSets=id=>withOrderedSessions(()=>oldLastSets(id));lastCardio=id=>withOrderedSessions(()=>oldLastCardio(id));lastNote=id=>withOrderedSessions(()=>oldLastNote(id));
    exHistory=id=>withOrderedSessions(()=>oldExHistory(id));noteHistory=id=>withOrderedSessions(()=>oldNoteHistory(id));
    recordsList=()=>withOrderedSessions(oldRecordsList);priorBestMap=()=>withOrderedSessions(oldPriorBest);cardioTotals=()=>withOrderedSessions(oldCardioTotals);
    lastSessionFor=id=>withOrderedSessions(()=>oldLastSessionFor(id));prFor=id=>withOrderedSessions(()=>oldPrFor(id));cardioBest=id=>withOrderedSessions(()=>oldCardioBest(id));
    draftBeatsPR=id=>{const prior=prFor(id);return !!prior&&setsTopE1RM(state.draft[id]?.sets||[])>prior.e+.01;};
    historyStrip=(it,accent)=>oldHistoryStrip(it,accent).replace('<div ','<div class="forge-history-strip" ').replace('NEW PR ON THE BOARD','Draft exceeds saved record');
    function validSeason(value){
      if(value===null)return true;
      const valid=m=>m&&typeof m.started==='string'&&Number.isFinite(Date.parse(m.started))&&/^\d{4}-\d{2}-\d{2}$/.test(m.day)&&Array.isArray(m.baseline)&&m.baseline.length<=20000&&m.baseline.every(x=>typeof x==='string');
      return value?.version===1&&valid(value.current)&&(value.previous===null||valid(value.previous));
    }
    const seasonKey='forge:season:v1';
    const originalStart=SEASON_START,originalEnd=SEASON_END,originalDay=SEASON_START_ISO,originalGoal=SEASON_GOAL;
    try{state.season=JSON.parse(localStorage.getItem(seasonKey)||'null');}catch{state.season=null;}
    if(window.storage?.get)store.get(seasonKey).then(raw=>{if(raw){try{const value=JSON.parse(raw);if(validSeason(value)){state.season=value;render();}}catch{}}});
    const seasonRecord=()=>validSeason(state.season)?state.season?.current:null;
    function setSeasonDates(){
      const m=seasonRecord();
      SEASON_START_ISO=m?.day||originalDay;
      SEASON_START=m?new Date(m.day+'T00:00:00').getTime():originalStart;
      // A season may carry its own last day and goal (calendar-year seasons); older records keep the first season's length.
      SEASON_END=m?.end&&/^\d{4}-\d{2}-\d{2}$/.test(m.end)?new Date(m.end+'T23:59:59.999').getTime():(m?SEASON_START+(originalEnd-originalStart)+86399999:originalEnd);
      SEASON_GOAL=Number.isInteger(m?.goal)&&m.goal>0?m.goal:originalGoal;
    }
    const sessionKey=s=>String(s.id||[s.type,s.startedAt||'',s.date].join('|'));
    function seasonSessions(){
      const mark=seasonRecord(),end=localDay(SEASON_END),today=todayISO();
      const baseline=new Map();
      for(const key of mark?.baseline||[])baseline.set(key,(baseline.get(key)||0)+1);
      return state.sessions.filter(s=>{
        if(s.date<SEASON_START_ISO||s.date>end||s.date>today)return false;
        const key=sessionKey(s),count=baseline.get(key)||0;
        if(mark&&s.date===mark.day&&count){baseline.set(key,count-1);return false;}
        return true;
      });
    }
    function seasonPanel(data){
      setSeasonDates();
      const mark=seasonRecord();
      const goals=Object.values(data?.plans||{}).flatMap(p=>Object.values(p.completed||{})).filter(date=>{
        const t=Date.parse(date);return t>=(mark?Date.parse(mark.started)+1:SEASON_START)&&t<=Math.min(Date.now(),SEASON_END);
      }).length;
      return '<section class="fg-home" aria-label="Training season"><h2>Training season</h2><p>'+goals+' goal session'+(goals===1?'':'s')+' this season, counted apart from regular workouts.</p>'+(window.SuiteSettings?'':seasonActions())+'</section>';
    }
    // Reset season lives on the Settings page; the panel keeps only the season's totals.
    function seasonActions(){return '<button type="button" class="btn" data-training-season="reset">Start a new season</button> '+(seasonRecord()?'<button type="button" class="btn" data-training-season="undo">Undo last season reset</button>':'');}
    function changeSeason(undo){
      if(blocked||busy||pendingLog||failed.size){toast('Finish saving your workout first.');return;}
      const before=JSON.stringify(state.season);
      confirmAction(undo?'Restore the previous training season?':'Start a new training season?',undo?'Recent workouts will count in your restored season.':'Season totals start again. Your saved workouts, scores, personal records and active plans stay available.',undo?'Restore season':'Reset season',async()=>{
        const latest=await store.get(seasonKey);
        if((latest||'null')!==before){toast('The season changed in another tab. Reload to view it.');return;}
        const day=todayISO();
        const next=undo?(state.season?.previous?{version:1,current:state.season.previous,previous:null}:null):{version:1,current:{started:new Date().toISOString(),day,baseline:state.sessions.filter(s=>s.date===day).map(sessionKey)},previous:seasonRecord()||null};
        if(!await write(seasonKey,JSON.stringify(next))){failed.delete(seasonKey);paintStatus();toast('Season could not be saved. Try again.');return;}
        state.season=next;setSeasonDates();render();window.ForgeGoals?.paint();toast(undo?'Previous season restored':'Training season started');
      });
    }
    /* Calendar-year seasons. In December the next season is next year's; otherwise it runs from today to Dec 31.
       The goal starts at about four workouts a week and moves in steps of ten before it is saved. */
    const plan={goal:null,editing:false};
    function nextSeason(){
      const now=new Date(),year=now.getMonth()===11?now.getFullYear()+1:now.getFullYear();
      const day=year>now.getFullYear()?year+'-01-01':todayISO(),end=year+'-12-31';
      const weeks=Math.max(1,Math.round((Date.parse(end+'T12:00:00')-Date.parse(day+'T12:00:00'))/6048e5));
      return {year,day,end,weeks,suggested:Math.max(20,Math.round(weeks*4/10)*10)};
    }
    const weeksOf=(day,end)=>Math.max(1,Math.round((Date.parse(end+'T12:00:00')-Date.parse(day+'T12:00:00'))/6048e5));
    const perWeek=(goal,weeks)=>{const n=Math.round(goal/weeks*2)/2;return 'about '+String(n).replace(/\.0$/,'')+' a week';};
    const niceDay=day=>new Date(day+'T12:00:00').toLocaleDateString('en-CA',{month:'short',day:'numeric'});
    function stepper(goal,weeks){
      return '<div class="forge-season-goal" role="group" aria-label="Season goal"><button type="button" class="btn" data-season-goal="-10" aria-label="Lower the goal by 10"'+(goal<=10?' disabled':'')+'>\u2212</button>'
        +'<output aria-live="polite"><strong>'+goal+'</strong> workouts<small>'+perWeek(goal,weeks)+'</small></output>'
        +'<button type="button" class="btn" data-season-goal="10" aria-label="Raise the goal by 10"'+(goal>=500?' disabled':'')+'>+</button></div>';
    }
    // The block that sets up the next season, shown in the last week of a season and once it ends.
    window.forgeSeasonPlan=function(){
      const n=nextSeason(),goal=plan.goal??n.suggested;
      return '<div class="forge-season-next"><span class="forge-season-split-title">Next season</span>'
        +'<p class="forge-season-next-line"><strong>'+n.year+' season</strong> \u00b7 '+niceDay(n.day)+' to Dec 31</p>'
        +stepper(goal,n.weeks)
        +'<button type="button" class="btn forge-season-start" data-training-season="year">Start the '+n.year+' season</button></div>';
    };
    // A season that has not started yet shows its first day and goal in place of the ring.
    window.forgeSeasonUpcoming=function(){
      const m=seasonRecord();if(!m||m.day<=todayISO())return '';
      const end=m.end||localDay(SEASON_END),weeks=weeksOf(m.day,end),goal=plan.goal??SEASON_GOAL,year=m.day.slice(0,4);
      return '<div class="panel fadeUp forge-season forge-season-upcoming" style="padding:16px;margin-top:0">'
        +'<p class="forge-season-ended-line"><strong>Your '+year+' season starts '+niceDay(m.day)+'.</strong> It runs to '+niceDay(end)+'.</p>'
        +stepper(goal,weeks)
        +(goal!==SEASON_GOAL?'<button type="button" class="btn forge-season-start" data-season-goal-save>Save the goal</button>':'<p class="forge-season-ended-note">Workouts from '+niceDay(m.day)+' count toward it. Every saved workout stays in your log.</p>')+'</div>';
    };
    // A running season with its own goal can change that goal from the card.
    window.forgeSeasonGoalEdit=function(){
      const m=seasonRecord();if(!m?.end)return '';
      if(!plan.editing)return '<button type="button" class="btn forge-season-goal-open" data-season-goal-edit>Change goal</button>';
      const goal=plan.goal??SEASON_GOAL;
      return '<div class="forge-season-next">'+stepper(goal,weeksOf(m.day,m.end))+'<button type="button" class="btn forge-season-start" data-season-goal-save'+(goal===SEASON_GOAL?' disabled':'')+'>Save the goal</button></div>';
    };
    async function saveSeason(next,message){
      if(blocked||busy||pendingLog||failed.size){toast('Finish saving your workout first.');return false;}
      const before=JSON.stringify(state.season),latest=await store.get(seasonKey);
      if((latest||'null')!==before){toast('The season changed in another tab. Reload to view it.');return false;}
      if(!await write(seasonKey,JSON.stringify(next))){failed.delete(seasonKey);paintStatus();toast('Season could not be saved. Try again.');return false;}
      state.season=next;plan.goal=null;plan.editing=false;setSeasonDates();render();window.ForgeGoals?.paint();toast(message);return true;
    }
    function startYear(){
      const n=nextSeason(),goal=plan.goal??n.suggested,today=todayISO();
      const current={started:new Date().toISOString(),day:n.day,end:n.end,goal,baseline:n.day===today?state.sessions.filter(s=>s.date===today).map(sessionKey):[]};
      saveSeason({version:1,current,previous:seasonRecord()||null},n.day>today?'Your '+n.year+' season starts '+niceDay(n.day):'Your '+n.year+' season has started');
    }
    function saveGoal(){
      const m=seasonRecord();if(!m||plan.goal==null||plan.goal===SEASON_GOAL)return;
      saveSeason({...state.season,current:{...m,goal:plan.goal}},'Season goal saved: '+plan.goal+' workouts');
    }
    document.addEventListener('click',event=>{
      const step=event.target.closest?.('[data-season-goal]');
      if(step){const base=plan.goal??(seasonRecord()?.day>todayISO()||plan.editing?SEASON_GOAL:nextSeason().suggested);plan.goal=Math.max(10,Math.min(500,base+Number(step.dataset.seasonGoal)));render();return;}
      if(event.target.closest?.('[data-season-goal-edit]')){plan.editing=true;plan.goal=null;render();return;}
      if(event.target.closest?.('[data-season-goal-save]')){saveGoal();return;}
      const button=event.target.closest?.('[data-training-season]');
      if(!button)return;
      if(button.dataset.trainingSeason==='year')startYear();
      else changeSeason(button.dataset.trainingSeason==='undo');
    });
    setSeasonDates();
    stats=()=>withOrderedSessions(()=>{setSeasonDates();const result=oldStats(),season=seasonSessions().length;return {...result,season,onPace:season>=result.expected-1};});
    workoutHistory=function(){const original=state.sessions,ordered=orderedSessions(),best={};state.sessions=ordered.map(({session})=>{const items={};for(const [id,item]of Object.entries(session.items)){const value=setsTopE1RM(item.sets||[]);items[id]={...item,pr:value>0&&(best[id]||0)>0&&value>best[id]+.01};best[id]=Math.max(best[id]||0,value);}return {...session,items};});try{return oldHistory().replace(/data-idx="(\d+)"/g,(_,index)=>'data-idx="'+ordered[Number(index)].index+'"');}finally{state.sessions=original;}};
    function sessionItems(day){const items={};itemsToLog(day).forEach(it=>{const eid=effId(it),dr=state.draft[eid];if(!dr)return;const o={done:!!dr.done,name:effName(it)};
      if(dr.skipped){o.skipped=true;items[eid]=o;}
      if(dr.note?.trim())o.note=dr.note.trim();
      if(it.track==='load'){o.prescription={name:effName(it),sets:it.sets,reps:it.reps};if(ForgeProgression.feedbacks.includes(dr.feedback))o.feedback=dr.feedback;}
      if(it.track==='load'){o.sets=(dr.sets||[]).filter(s=>String(s.w??'')!==''||String(s.r??'')!=='').map(s=>{if(dr.skipped&&(!numeric(s.w)||!Number.isInteger(Number(s.r))||Number(s.r)<=0))return null;if(!numeric(s.w)||!numeric(s.r)||!Number.isInteger(Number(s.r))||Number(s.r)<=0)throw Object.assign(Error('Complete or clear the partial set for '+effName(it)+'.'),{exerciseId:eid,setIndex:(dr.sets||[]).indexOf(s),field:numeric(s.w)?'setr':'setw'});return {w:s.w??'',r:s.r??''};}).filter(Boolean);if(o.sets.length||o.done||o.note||o.feedback==='pain')items[eid]=o;}
      else if(it.track==='cardio'){o.min=dr.min===''||dr.min==null?0:Number(dr.min);if(!Number.isFinite(o.min)||o.min<0)throw Object.assign(Error('Enter valid minutes for '+effName(it)+'.'),{exerciseId:eid,field:'forgemin'});o.mode=dr.mode||(it.home&&!it.recordId?'Treadmill':'');if(o.min>0||o.done||o.note)items[eid]=o;}
      else{const held=(dr.holds||[]).filter(v=>Number.isFinite(v)&&v>0).map(v=>Math.round(v));if(held.length)o.holds=held;if(o.done||o.note||held.length)items[eid]=o;}
    });return items;}
    function showEntryError(error,key){
      if(state.live&&error.exerciseId){const items=orderedItems(dayBy(state.live.key)),index=items.findIndex(it=>effId(it)===error.exerciseId);if(index>=0){state.live.exIdx=index;state.live.hidden=false;render();}}
      if(key&&(!state.live||earlierDraftItems(dayBy(key)).some(it=>effId(it)===error.exerciseId))){
        if(state.live){state.live.hidden=true;saveLive();}
        state.openDay=key;render();
      }
      const scope=app.querySelector('.forge-live-panel')||app;
      document.getElementById('forge-entry-error')?.remove();
      const notice=make('p',error.message,'forge-entry-error');notice.id='forge-entry-error';notice.setAttribute('role','alert');
      const field=Array.from(scope.querySelectorAll('input')).find(el=>el.dataset.id===error.exerciseId&&(!error.field||el.dataset.act===error.field)&&(error.setIndex===undefined||Number(el.dataset.set)===error.setIndex));
      if(field){const earlier=field.closest('.forge-earlier-draft');if(earlier)earlier.open=true;(field.closest('.forge-set-row')||field).before(notice);field.setAttribute('aria-describedby',notice.id);field.setAttribute('aria-invalid','true');field.focus();field.scrollIntoView({block:'center',behavior:'instant'});}
      else scope.append(notice);
    }
    async function commitPending(){
      if(!pendingLog||busy||blocked)return false;busy=true;paintStatus();const job=pendingLog;
      try{
        if(!state.sessions.some(s=>s.id===job.session.id)){const sessions=[...state.sessions,job.session];if(!await write(KEY,JSON.stringify(sessions)))return false;state.sessions=sessions;}
        const draft=clone(state.draft);for(const [id,value]of Object.entries(job.draft))if(JSON.stringify(draft[id])===JSON.stringify(value))delete draft[id];
        if(!await write(DRAFTKEY,JSON.stringify(draft)))return false;state.draft=draft;
        if(job.live&&(!state.live||state.live.key===job.live.key&&state.live.startedAt===job.live.startedAt)){if(state.live&&!await write(LIVEKEY,'null'))return false;state.live=null;if(!await stopTimer())return false;keepAwake(false);stopLiveClock();}
        if(!await write(JOURNALKEY,'null'))return false;pendingLog=null;const tag=dayBy(job.session.type)?.tag||job.session.type;state.handoff={date:job.session.date,tag,sessionId:job.session.id};
        const prs=Object.entries(job.session.items).filter(([,o])=>o.pr).map(([id,o])=>({name:o.name||nameForEid(id),e:setsTopE1RM(o.sets||[])}));state.prCel=prs.length?{prs,tag}:null;toast('Session saved.');return true;
      }finally{busy=false;render();}
    }
    logDay=async function(key,durMin){
      if(busy||blocked||pendingLog)return false;const day=dayBy(key);if(!day)return false;let items;try{items=sessionItems(day);}catch(e){showEntryError(e,key);return false;}
      if(!Object.values(items).some(o=>o.skipped||o.sets?.length||o.done||o.note||o.min>0)){toast('Nothing recorded yet. You can end the session without logging it.');return false;}
      const live=state.live?.key===key?state.live:null,sess={id:crypto.randomUUID(),date:live?localDay(live.startedAt):todayISO(),type:key,items,finishedAt:Date.now(),score:ForgeScore.split(day,state.draft,true)};
      const benchmark=dayBenchmark(day,items,sess.date,true);
      if(benchmark)sess.benchmark=benchmark;
      if(live){sess.startedAt=live.startedAt;sess.elapsedSeconds=Math.floor(elapsedMs(live)/1000);sess.dur=Math.round(sess.elapsedSeconds/60);}else if(durMin!==undefined)sess.dur=durMin;
      const prior=priorBestMap();for(const [id,o]of Object.entries(items)){const best=setsTopE1RM(o.sets||[]);if(best>0&&(prior[id]||0)>0&&best>prior[id]+.01)o.pr=true;}
      const draft={};itemsToLog(day).forEach(it=>{const id=effId(it);if(state.draft[id])draft[id]=clone(state.draft[id]);});const job={session:sess,draft,live:live?{key:live.key,startedAt:live.startedAt}:null};
      busy=true;paintStatus();const ok=await write(JOURNALKEY,JSON.stringify(job));busy=false;
      if(!ok){failed.set(JOURNALKEY,'null');paintStatus();toast('Session not logged yet. Your draft is still here.');return false;}
      pendingLog=job;return commitPending();
    };
    function confirmAction(title,text,okLabel,fn,cancelLabel='Cancel'){
      document.getElementById('forge-confirm')?.remove();const trigger=document.activeElement,dialog=make('dialog',null,'forge-confirm');dialog.id='forge-confirm';const h=make('h2',title);h.id='forge-confirm-title';const description=make('p',text);description.id='forge-confirm-description';dialog.setAttribute('aria-labelledby',h.id);dialog.setAttribute('aria-describedby',description.id);
      const cancel=()=>{dialog.close();dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true});};
      const actions=make('div',null,'forge-editor-actions'),back=button(cancelLabel,cancel),commit=button(okLabel,()=>{cancel();fn();});commit.classList.add('forge-primary');actions.append(back,commit);dialog.append(h,description,actions);dialog.addEventListener('cancel',e=>{e.preventDefault();cancel();});document.body.append(dialog);dialog.showModal();back.focus();
    }
    function cancelLive(){
      if(!state.live||busy||blocked||pendingLog)return;
      const session=state.live;
      confirmAction('Cancel this workout?','Discard unfinished entries for this workout and stop its workout and rest timers. Nothing will be added to history or personal records. Other workout drafts and saved sessions stay unchanged.','Discard workout',async()=>{
        if(state.live!==session||busy||blocked||pendingLog)return;
        busy=true;paintStatus();
        // Drain queued draft writes before snapshotting and discarding this session.
        await Promise.allSettled([...pending.values()]);
        const before=new Map([[DRAFTKEY,JSON.stringify(state.draft)],[RESTKEY,JSON.stringify(timer)],[LIVEKEY,JSON.stringify(state.live)]]);
        const next=clone(state.draft);
        itemsToLog(dayBy(session.key)).forEach(it=>delete next[effId(it)]);
        const changes=[[DRAFTKEY,JSON.stringify(next)],[RESTKEY,'null'],[LIVEKEY,'null']],attempted=[];
        try{
          for(const [key,value]of changes){
            attempted.push(key);
            if(!await write(key,value)){
              for(const changed of attempted)await write(changed,before.get(changed));
              toast('Workout was not cancelled. Your entries are still here. Retry or back up your work.');
              return;
            }
          }
          state.draft=next;state.live=null;restoreRest(null);keepAwake(false);stopLiveClock();
          toast('Workout cancelled. Nothing added to history.');
        }finally{busy=false;render();if(!state.live)app.querySelector('[data-act="live"][data-key="'+session.key+'"]')?.focus({preventScroll:true});}
      },'Keep working out');
    }
    finishLive=function(){if(!state.live||busy||blocked)return;const session=state.live;let items;try{items=sessionItems(dayBy(session.key));}catch(e){showEntryError(e);return;}
      confirmAction('Finish session?',Object.keys(items).length?'Finish at '+ForgeScore.split(dayBy(session.key),state.draft,true).value+'/100. Skipped and unlogged work earns zero.':'End the clock without adding an empty session to your history.',Object.keys(items).length?'Save and finish':'End session',async()=>{
        if(state.live!==session)return;if(Object.keys(items).length){await logDay(session.key);return;}const ok=await write(LIVEKEY,'null');if(!ok){failed.set(LIVEKEY,JSON.stringify(state.live));return;}state.live=null;stopTimer();keepAwake(false);stopLiveClock();render();
      });};
    save=function(){return write(KEY,JSON.stringify(state.sessions));};saveDraft=function(){return write(DRAFTKEY,JSON.stringify(state.draft));};saveLive=function(){return write(LIVEKEY,JSON.stringify(state.live));};saveOrder=function(){return write(ORDERKEY,JSON.stringify(state.order||{}));};
    const oldSetRows=setRows;setRows=function(it,accent,day){const id=effId(it),draft=state.draft[id];if(!draft)return oldSetRows(it,accent,day);state.draft[id]={...draft,sets:(draft.sets||[]).map(s=>({...s,w:esc(s.w??''),r:esc(s.r??'')}))};try{return oldSetRows(it,accent,day);}finally{state.draft[id]=draft;}};
    cardioRows=function(it){const id=effId(it),d=state.draft[id]||{},prior=lastCardio(id);return '<div class="forge-cardio"><label>Minutes recorded<input inputmode="decimal" data-act="forgemin" data-id="'+esc(id)+'" value="'+esc(d.min??'')+'" placeholder="Not recorded" aria-label="Minutes recorded"/></label><div class="forge-cardio-steps"><button class="forge-button" data-act="cmin" data-id="'+esc(id)+'" data-delta="-5">−5 min</button><button class="forge-button" data-act="cmin" data-id="'+esc(id)+'" data-delta="5">+5 min</button></div>'+(prior?'<p>Last recorded: '+esc(prior.min)+' min</p>':'')+'<div class="forge-cardio-modes">'+(it.modes||[]).map(m=>'<button class="forge-button" data-act="cmode" data-id="'+esc(id)+'" data-mode="'+esc(m)+'" aria-pressed="'+String(d.mode===m)+'">'+esc(m)+'</button>').join('')+'</div></div>';};
    const oldLiveView=liveView;liveView=function(){return oldLiveView().replace('<div class="overlay"','<div class="overlay forge-live"');};
    const infoOpen=new Set();
    function info(id,label,text){const d=make('details',null,'forge-info'),summary=make('summary','i');d.id=id;d.open=infoOpen.has(id);summary.setAttribute('aria-label',label);d.append(summary,make('p',text));d.addEventListener('toggle',()=>{if(d.open)infoOpen.add(id);else infoOpen.delete(id);});return d;}
    function showSavedSession(session){
      state.prCel=null;state.openSections.log=true;
      function show(){
        render();
        const index=state.sessions.indexOf(session);
        const target=app.querySelector('[data-act="del"][data-idx="'+index+'"]')?.closest('.row')||app.querySelector('[data-act="section"][data-key="log"]');
        target?.scrollIntoView({block:'center'});
      }
      if(routedWorkout()){
        window.addEventListener('hashchange',show,{once:true});
        location.hash='';
      }else show();
    }
    function savedSummary(session){const panel=make('section',null,'panel forge-summary');panel.id='forge-session-summary';panel.setAttribute('aria-label','Saved session');const items=Object.values(session.items),sets=items.reduce((n,o)=>n+(o.sets?.length||0),0),minutes=items.reduce((n,o)=>n+(Number(o.min)||0),0),prs=items.filter(o=>o.pr).length;
      const heading=make('h2','Session saved'),status=make('p',(dayBy(session.type)?.tag||session.type)+' · '+fmtDate(session.date));status.setAttribute('role','status');panel.append(heading,status);if(session.score){const result=make('div');result.innerHTML=ForgeScore.meter(session.score,'saved')+ForgeBenchmark.markup(session.benchmark,true)+ForgeScore.receipt(session.score);panel.append(result);}
      const counts=[items.length+' exercise entr'+(items.length===1?'y':'ies'),sets+' recorded set'+(sets===1?'':'s')];if(minutes)counts.push(minutes+' recorded cardio min');if(session.elapsedSeconds!==undefined)counts.push(clk(session.elapsedSeconds)+' elapsed');else if(session.dur!==undefined)counts.push(session.dur+' min elapsed');if(prs)counts.push(prs+' new record'+(prs===1?'':'s'));panel.append(make('p',counts.join(' · '),'forge-summary-counts'));
      const ordered=orderedSessions().map(x=>x.session),position=ordered.indexOf(session),earlier=ordered.slice(0,Math.max(0,position)).reverse();
      for(const [id,item]of Object.entries(session.items)){if(id===session.benchmark?.id)continue;const prior=earlier.find(s=>s.items?.[id]?.sets?.length)?.items[id],a=item.sets,b=prior?.sets;
        if(!a?.length||!b||a.length!==b.length||!a.every((set,i)=>Number(set.w)>0&&Number(set.w)===Number(b[i].w)&&Number(set.r)>0&&Number(b[i].r)>0))continue;
        const delta=a.reduce((n,set,i)=>n+Number(set.r)-Number(b[i].r),0);
        if(delta>0){const gain=make('article',null,'forge-saved-gain');gain.append(make('strong',item.name||nameForEid(id)),make('p',delta+' more rep'+(delta===1?'':'s')+' at the same '+(new Set(a.map(s=>Number(s.w))).size===1?a[0].w+' lb':'set weights')+' across '+a.length+' sets.'));panel.append(gain);}
      }
      const actions=make('div',null,'forge-summary-actions');actions.append(button('View saved session',()=>showSavedSession(session)));const link=make('a','Review in Life Ledger','forge-button');link.href='life-ledger.html?forge=1&d='+encodeURIComponent(session.date);actions.append(link,button('Dismiss',()=>{state.handoff=null;render();}));panel.append(actions,info('forge-summary-info','About this saved session','Your score uses the full workout prescription. Completed sets keep their points when you skip remaining sets. The first entry establishes a baseline; later saved entries can set records. Life Ledger opens a separate daily entry for you to review and save.'));return panel;
    }
    const oldPRView=prCelView;
    prCelView=()=>oldPRView().replace('<div class="overlay"','<dialog class="overlay forge-record-dialog"').replace(' data-act="closepr"','').replace(/<\/div>$/, '</dialog>');
    async function replaceSessions(next){if(blocked||busy||pendingLog)return false;busy=true;paintStatus();const ok=await write(KEY,JSON.stringify(next));busy=false;if(!ok){failed.delete(KEY);paintStatus();toast('History was not changed. Try again.');return false;}state.sessions=next;state.prCel=null;if(state.handoff?.sessionId&&!next.some(s=>s.id===state.handoff.sessionId))state.handoff=null;render();return true;}
    let recordWasOpen=false;
    const oldRender=render;
    render=function(){if(blocked){paintStatus();return;}oldRender();
      const handoff=state.handoff?.sessionId&&state.sessions.find(s=>s.id===state.handoff.sessionId),handoffPanel=app.querySelector('[data-act="hodismiss"]')?.parentNode;if(handoff&&handoffPanel)handoffPanel.replaceWith(savedSummary(handoff));
      const recordDialog=app.querySelector('dialog.forge-record-dialog');if(recordDialog){recordDialog.setAttribute('aria-label','New personal record');recordDialog.firstElementChild.append(info('forge-record-info','How records are calculated','These estimates compare recorded load and repetitions for the same exercise variation. They are calculated from saved entries, not a measured maximum. The first entry is a baseline.'));recordDialog.addEventListener('cancel',e=>{e.preventDefault();state.prCel=null;render();});recordDialog.addEventListener('click',e=>{if(e.target===recordDialog){state.prCel=null;render();}});recordDialog.showModal();}
      if(recordWasOpen&&!recordDialog)(document.getElementById('forge-session-summary')?.querySelector('button')||app.querySelector('[data-act="section"][data-key="records"]'))?.focus();recordWasOpen=!!recordDialog;
      for(const action of app.querySelectorAll('[data-act="section"]'))if(action.dataset.key==='records')action.parentNode.append(info('forge-records-info','How saved records work','Records are recalculated from your saved sessions for each exercise variation. Draft comparisons only become saved records when you finish saving. Deleting a session updates the records list.'));
      const live=state.live,overlay=app.querySelector('.forge-live');
      if(overlay&&live){const panel=overlay.firstElementChild;panel.classList.add('forge-live-panel');overlay.setAttribute('aria-label','Current training session');const finish=overlay.querySelector('[data-act="livefinish"]'),header=finish.parentNode;
        const pause=button(live.pausedAt?'Resume session':'Pause session',pauseLive);pause.id='forge-pause';const cancel=button('Cancel workout',cancelLive);cancel.id='forge-cancel';header.append(pause,cancel);header.classList.add('forge-live-header');const draftStatus=make('p',null,'forge-draft-status');draftStatus.setAttribute('role','status');header.append(wakeStatus(),draftStatus,info('forge-draft-info','About unfinished session saving','Edits are saved on this device as you type. Finish adds the session to history. The session and rest clocks use elapsed time when you return after locking the phone. Backups include unfinished entries.'));
        const label=make('label','Exercise','forge-picker'),select=make('select');select.id='forge-exercise';const items=orderedItems(dayBy(live.key));items.forEach((it,i)=>{const o=make('option',(i+1)+'. '+effName(it)+(state.draft[effId(it)]?.done?' · done':''));o.value=String(i);select.append(o);});select.value=String(live.exIdx);select.disabled=!!live.pausedAt;select.addEventListener('change',()=>goExercise(Number(select.value)));label.append(select);header.after(label);
        const exercise=items[live.exIdx],eid=effId(exercise),previous=orderedSessions().map(x=>x.session).filter(s=>s.date<=todayISO()).reverse().find(s=>s.items?.[eid]&&(s.items[eid].sets?.some(x=>Number(x.r)>0)||Number(s.items[eid].min)>0||s.items[eid].note));
        const last=make('section',null,'forge-last-time');last.append(make('strong','Last time · '+effName(exercise)));
        if(previous){const entry=previous.items[eid];last.append(make('p',previous.date+' · '+(entry.sets?.filter(x=>Number(x.r)>0).map(x=>(x.w||0)+' lb × '+x.r).join(' / ')||[entry.min?entry.min+' minutes':'',entry.mode||''].filter(Boolean).join(' · ')||'Notes only')));if(entry.note)last.append(make('p',entry.note));}else last.append(make('p','No saved entries for this exercise variation yet. Today can establish your baseline.'));label.after(last);
        const done=overlay.querySelector('[data-act="livedone"]'),prev=overlay.querySelector('[data-act="liveprev"]');prev.disabled=live.exIdx===0||!!live.pausedAt;
        if(state.draft[effId(items[live.exIdx])]?.done)done.textContent=live.exIdx===items.length-1?'Already marked done':'Next exercise';
        const lastExercise=live.exIdx===items.length-1,alreadyDone=!!state.draft[eid]?.done;
        finish.textContent='Finish workout';finish.classList.add(lastExercise&&alreadyDone?'forge-primary':'forge-secondary');
        done.classList.add(lastExercise&&alreadyDone?'forge-secondary':'forge-primary');
        if(lastExercise&&alreadyDone)done.disabled=true;
        const skip=button(state.draft[eid]?.skipped?'Resume exercise':'Skip exercise',()=>{const resume=state.draft[eid]?.skipped;if(toggleSkip(eid)&&!resume)goExercise(live.exIdx+1);});skip.id='forge-skip';skip.disabled=!!live.pausedAt;done.parentNode.append(skip);done.parentNode.classList.add('forge-live-actions');
        const record=overlay.querySelector('.forge-live-record');if(record){label.after(record);record.after(done.parentNode);done.parentNode.after(last);}
        if(live.pausedAt){const paused=make('p','Session paused. Resume when you are ready.','forge-paused');label.after(paused);overlay.querySelectorAll('input,textarea,[data-act="livedone"],[data-act="livefill"],[data-act="livelater"],[data-act="rest"],[data-act="cmin"],[data-act="cmode"],[data-act="progression-use"],[data-act="progression-feedback"],[data-act="progression-step"]').forEach(e=>e.disabled=true);}
      }
      app.querySelectorAll('[data-act="setw"],[data-act="setr"]').forEach(e=>{e.setAttribute('aria-label',(e.dataset.act==='setw'?'Weight in pounds':'Repetitions')+', set '+(Number(e.dataset.set)+1));});app.querySelectorAll('[data-act="note"]').forEach(e=>e.setAttribute('aria-label','Exercise notes'));
      if(live?.hidden)app.querySelector('[data-act="liveresume"]')?.setAttribute('title','Workout timer is still running; the screen stays awake while Forge is visible.');
      keepAwake();paintStatus();measure();
    };
    app.addEventListener('input',e=>{if(e.target.getAttribute?.('aria-invalid')==='true'){e.target.removeAttribute('aria-invalid');e.target.removeAttribute('aria-describedby');document.getElementById('forge-entry-error')?.remove();}});
    // Capture only the changed actions; all other original handlers remain in place.
    app.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const act=el.dataset.act;
      if(blocked||busy||pendingLog){e.preventDefault();e.stopImmediatePropagation();return;}
      if(act==='score-skip'){e.stopImmediatePropagation();toggleSkip(el.dataset.id);return;}
      if(act==='day'&&e.target.closest('.forge-progression,.forge-earlier-draft'))return;
      if(act==='day'&&state.openDay&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){e.stopImmediatePropagation();state.openDay=state.openDay===el.dataset.key?null:el.dataset.key;render();if(state.openDay)app.querySelector('[data-act="day"][data-key="'+state.openDay+'"]')?.scrollIntoView({behavior:'instant',block:'start'});return;}
      if(act==='livedone'&&state.live){const it=current();if(state.live.pausedAt||state.draft[effId(it)]?.done){e.stopImmediatePropagation();if(!state.live.pausedAt)goExercise(state.live.exIdx+1);return;}}
      if(act==='log'&&state.live?.key===el.dataset.key){e.stopImmediatePropagation();finishLive();return;}
      if(act==='cmin'){e.stopImmediatePropagation();const dr=state.draft[el.dataset.id]||{sets:[]},base=Number(dr.min)||0;dr.min=Math.max(0,base+Number(el.dataset.delta));state.draft[el.dataset.id]=dr;saveDraft();render();return;}
      if(act==='live'&&state.live&&state.live.key!==el.dataset.key){e.stopImmediatePropagation();toast('Finish or cancel the current workout before starting another. Your draft is still available.');return;}
      if(act==='clearday'){e.stopImmediatePropagation();const d=dayBy(el.dataset.key);confirmAction('Clear this draft?','Remove this day’s unfinished entries. Saved sessions stay in your history.','Clear draft',()=>{allItems(d).forEach(it=>delete state.draft[effId(it)]);saveDraft();render();});return;}
      if(act==='del'){e.stopImmediatePropagation();const removed=state.sessions[Number(el.dataset.idx)];if(!removed)return;(async()=>{if(await replaceSessions(state.sessions.filter(s=>s!==removed)))undoToast('Session deleted',async()=>{if(!state.sessions.some(s=>s===removed||removed.id&&s.id===removed.id))await replaceSessions([...state.sessions,removed]);});})();return;}
      if(act==='reset'){e.stopImmediatePropagation();confirmAction('Clear saved history?','This removes the training log. Back up first if you want to keep it. The current draft stays available.','Clear history',async()=>{const removed=state.sessions.slice();if(await replaceSessions([]))undoToast('History cleared',async()=>{const missing=removed.filter(old=>!state.sessions.some(s=>s===old||old.id&&s.id===old.id));await replaceSessions([...missing,...state.sessions]);});});return;}
    },true);
    app.addEventListener('input',e=>{if(e.target.dataset.act==='forgemin'&&!blocked&&!busy&&!pendingLog){const id=e.target.dataset.id,dr=state.draft[id]||{sets:[]};dr.min=e.target.value;state.draft[id]=dr;saveDraft();}});
    function payload(){return {app:'forge',version:3,exportedAt:new Date().toISOString(),season:state.season||null,sessions:state.sessions,draft:state.draft,live:state.live,swaps:state.swaps,order:state.order,progressionSettings:state.progressionSettings,rest:timer,pendingLog,...(state.goals?{goals:state.goals}:{})};}
    exportData=function(){const data=blocked?{app:'forge-recovery',version:1,records:boot.raw}:payload();const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download=blocked?'forge-original-records.json':'forge-training-'+todayISO()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Backup prepared. Save the file in Files or Downloads.');};
    function parseBackup(o){if(Array.isArray(o))o={sessions:o};if(!plain(o)||o.app!==undefined&&o.app!=='forge'||o.version!==undefined&&![2,3].includes(o.version))throw Error('Choose a Forge backup.');const next={};for(const field of Object.keys(keys))if(Object.hasOwn(o,field))next[field]=clone(validatePart(field,o[field]));if(!next.sessions)throw Error('No session list in this file.');return next;}
    importData=async function(file){if(busy)return;const token=++importToken;try{if(file.size>10*1024*1024)throw Error('Choose a backup smaller than 10 MB.');const next=parseBackup(JSON.parse(await file.text()));if(token!==importToken)return;confirmAction('Restore Forge backup?',next.sessions.length+' saved sessions will replace this log. '+(blocked?'Unreadable records will be replaced. Keep a recovery backup first.':Object.hasOwn(next,'draft')?'The backup also replaces unfinished work.':'Your current draft stays available.'),'Restore backup',async()=>{if(token!==importToken||busy)return;if(blocked){for(const field of Object.keys(keys))if(!Object.hasOwn(next,field))next[field]=field==='rest'||field==='pendingLog'?null:clone(field==='goals'?(state.goals||{version:1,plans:{}}):state[field]);}blocked=false;busy=true;failed.clear();pendingLog=null;paintStatus();next.pendingLog=next.pendingLog||null;for(const [field,value]of Object.entries(next)){if(field==='rest')restoreRest(value);else if(field==='pendingLog')pendingLog=value;else state[field]=value;await write(keys[field],JSON.stringify(value));}busy=false;state.prCel=null;state.handoff=null;render();if(pendingLog&&!failed.size)await commitPending();toast(failed.size?'Restored in this tab. Retry saving or keep a backup.':'Backup restored on this device.');});}catch(e){toast(e.message||'Could not read this backup.');}};
    function pickImport(){const input=make('input');input.type='file';input.accept='.json,application/json';input.addEventListener('change',()=>{if(input.files?.[0])importData(input.files[0]);});input.click();}
    window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('dialog[open]'))e.stopImmediatePropagation();},true);
    document.addEventListener('visibilitychange',()=>{tickTimer();wakeRetryAt=0;keepAwake();});window.addEventListener('pageshow',()=>{wakeRetryAt=0;keepAwake();tickTimer();const clock=document.getElementById('liveClock');if(clock&&state.live)clock.textContent=liveElapsed();});window.addEventListener('beforeunload',e=>{if(failed.size||pending.size||busy||pendingLog){e.preventDefault();e.returnValue='';}});window.addEventListener('resize',measure);window.visualViewport?.addEventListener('resize',measure);
    if(window.ResizeObserver)new ResizeObserver(measure).observe(timerBox);
    if(!blocked){try{restoreRest(boot.raw[RESTKEY]?JSON.parse(boot.raw[RESTKEY]):null);}catch{restoreRest(null);}}
    window.ForgeSession=Object.freeze({seasonPanel,seasonActions,changeSeason,confirmAction,toggleSkip,cancelLive,pauseLive,retryWake,pauseRest,adjustRest,goExercise,elapsedMs,sessionItems,parseBackup,restoreRest,get blocked(){return blocked;},get failed(){return failed.size;},get busy(){return busy;},get pendingLog(){return !!pendingLog;},get rest(){return timer?{left:restRemaining(),total:timer.total,paused:timer.pausedRemaining!==undefined}:null;}});
    // The live workout's focus screen (one exercise, one set at a time) builds on this session layer.
    if(!blocked){const base=source||location.href,css=make('link');css.rel='stylesheet';css.href=new URL('forge-focus.css?v=30a35efdb847',base).href;document.head.append(css);const focus=make('script');focus.src=new URL('forge-focus.js?v=a1fac6316610',base).href;document.head.append(focus);}
    render();if(pendingLog&&!blocked)commitPending();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();


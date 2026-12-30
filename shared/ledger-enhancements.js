/* Ongoing goals, lasting progress and durable daily entries for Life Ledger. */
(()=>{
  'use strict';
  const root=document.documentElement,source=document.currentScript?.src;
  if(root.dataset.atlasApp!=='life-ledger')return;
  function ready(){
    if(window.AtlasLedgerEntryFailed||window.LedgerDays||typeof state==='undefined')return;
    // Requested on September 7 in Winnipeg. This is a fixed date, never a rolling tomorrow.
    const DEFAULT_SEASON={start:'2026-09-08',end:'2026-12-31'};
    const SEASONKEY='lifeledger:season:v1',DRAFTKEY='lifeledger:drafts:v1';
    const keys={days:KEY,goals:GOALKEY,model:MODELKEY,metrics:METRICKEY,season:SEASONKEY,drafts:DRAFTKEY};
    const clone=v=>JSON.parse(JSON.stringify(v)),plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
    const validDate=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
    const finite=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
    const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};
    const button=(text,fn)=>{const b=make('button',text,'ledger-button');b.type='button';b.addEventListener('click',fn);return b;};
    const pretty=date=>new Date(date+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
    function safeKeys(o){if(o&&typeof o==='object')for(const k of Object.keys(o)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid record key.');safeKeys(o[k]);}}
    const guardrails={'':'Choose one for today',feeds:'No YouTube / Instagram feeds today',work:'Phone out of reach during work blocks',evening:'Phone charges out of reach this evening'};
    const triggers={'':'Optional: what pulled you in?',bored:'Boredom',stress:'Stress',avoid:'Avoiding a task',habit:'Opened it automatically'};
    const resets={task:'Phone away · 10 minutes on my next task',read:'Phone away · read for 10 minutes',walk:'Phone away · walk Hudson for 10 minutes'};
    const emptyScreen=()=>({guardrail:'',slips:[]});
    const hasScreen=s=>!!s&&(!!s.guardrail||s.slips.length>0);
    const R=window.LedgerRhythm,Rewards=window.LedgerRewards;
    if(!R)return;
    const DEFAULT_LEISURE={habits:1,gaming:60,reading:20};
    const emptyLeisure=()=>({gamingMinutes:0,readingDone:false});
    const hasLeisure=l=>!!l&&(l.gamingMinutes>0||l.readingDone||l.screenMinutes>0||l.screenConfirmed);
    function validLeisureRule(r){
      if(!plain(r)||!Number.isInteger(r.habits)||r.habits<1||r.habits>100||!Number.isInteger(r.gaming)||r.gaming<1||r.gaming>60||!Number.isInteger(r.reading)||r.reading<1||r.reading>120)throw Error('Use 1–100 habits, 1–60 gaming minutes and 1–120 reading minutes.');
    }
    function validLeisure(l){if(!plain(l)||l.standalone!==undefined&&typeof l.standalone!=='boolean'||!finite(l.gamingMinutes)||l.gamingMinutes>1440||typeof l.readingDone!=='boolean'||l.screenMinutes!==undefined&&(!finite(l.screenMinutes)||l.screenMinutes>1440)||l.screenConfirmed!==undefined&&(typeof l.screenConfirmed!=='boolean'||l.screenConfirmed&&!finite(l.screenMinutes)))throw Error('Invalid screen-time entry.');if(l.discernReceipt!==undefined){const d=l.discernReceipt;if(!plain(d)||typeof d.id!=='string'||!validDate(d.date)||!finite(d.generatedAt)||!finite(d.phoneMinutes)||!finite(d.otherDeviceMinutes)||d.phoneMinutes+d.otherDeviceMinutes>1440||d.source!=='user-confirmed-native-report'||!Number.isInteger(d.observedThresholdLowerBound)||d.observedThresholdLowerBound<0||d.observedThresholdLowerBound>d.phoneMinutes||typeof d.emergencyReleased!=='boolean')throw Error('Invalid Discern usage receipt.');}}
    function validScreen(s){
      if(!plain(s)||!Object.hasOwn(guardrails,s.guardrail)||!Array.isArray(s.slips)||s.slips.length>100||s.slips.some(v=>!plain(v)||!Object.hasOwn(triggers,v.trigger)||!Object.hasOwn(resets,v.action)||typeof v.recovered!=='boolean'))throw Error('Invalid Screen Discipline entry.');
    }
    function validEntry(d){if(!plain(d)||!plain(d.units)||Object.values(d.units).some(v=>!finite(v))||d.note!==undefined&&typeof d.note!=='string'||d.mood!==undefined&&(!Number.isInteger(d.mood)||d.mood<0||d.mood>5))throw Error('A daily entry is invalid.');if(d.dayPhoto!==undefined&&(typeof d.dayPhoto!=='string'||d.dayPhoto.length>40000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(d.dayPhoto)))throw Error('Invalid day photo.');if(d.missed!==undefined&&(!Array.isArray(d.missed)||d.missed.length>100||d.missed.some(h=>typeof h!=='string')||new Set(d.missed).size!==d.missed.length))throw Error('Invalid missed check-ins.');if(d.screen!==undefined)validScreen(d.screen);if(d.leisure!==undefined)validLeisure(d.leisure);}
    function validate(field,value){
      safeKeys(value);
      if(field==='days'){
        if(!Array.isArray(value)||value.length>10000)throw Error('Choose a list of saved days.');
        for(const d of value){validEntry(d);if(d.date!==undefined&&d.date!==null&&!validDate(d.date))throw Error('A saved date is invalid.');}
        const dates=value.filter(d=>d.date).map(d=>d.date);if(new Set(dates).size!==dates.length)throw Error('The backup repeats a date.');
      }else if(field==='goals'){if(!plain(value)||Object.values(value).some(v=>!finite(v)||v===0))throw Error('A saved goal is invalid.');}
      else if(field==='model'){
        if(!plain(value))throw Error('Invalid habit settings.');
        for(const k of ['renames','moves','crit'])if(value[k]!==undefined&&(!plain(value[k])||Object.values(value[k]).some(v=>typeof v!=='string')))throw Error('Invalid habit settings.');
        if(value.hidden!==undefined&&(!plain(value.hidden)||Object.values(value.hidden).some(v=>typeof v!=='boolean')))throw Error('Invalid hidden habits.');
        if(value.added!==undefined&&(!Array.isArray(value.added)||value.added.some(h=>!plain(h)||typeof h.key!=='string'||!h.key||['label','unit','noun','outcome','crit','pillar','kind'].some(k=>h[k]!==undefined&&typeof h[k]!=='string')||['step','def','goal','chunk'].some(k=>h[k]!==undefined&&(!finite(h[k])||h[k]===0)))))throw Error('Invalid custom habits.');
      }else if(field==='metrics'){
        if(!Array.isArray(value)||value.some(m=>!plain(m)||typeof m.id!=='string'||typeof m.name!=='string'||typeof m.unit!=='string'||m.target!=null&&(typeof m.target!=='number'||!Number.isFinite(m.target))||!Array.isArray(m.readings)||m.readings.some(r=>!plain(r)||!validDate(r.date)||typeof r.value!=='number'||!Number.isFinite(r.value))))throw Error('Invalid saved measurements.');
      }else if(field==='season'){if(!plain(value)||!validDate(value.start)||!validDate(value.end)||value.start>value.end||isoToNum(value.end)-isoToNum(value.start)>731*86400000)throw Error('Choose a season end on or after its start, within two years.');}
      else if(field==='drafts'){
        if(!plain(value)||!plain(value.days)||!validDate(value.selected)||!['cards','list'].includes(value.mode))throw Error('Invalid unfinished entries.');
        if(value.dayTemplates!==undefined)window.LedgerDayTimeline.validateTemplates(value.dayTemplates);
        if(value.dayTimelines!==undefined)window.LedgerDayTimeline.validate(value.dayTimelines);
        if(value.archives!==undefined){
          if(!Array.isArray(value.archives)||value.archives.length>100)throw Error('Invalid progress archive.');
          for(const a of value.archives){
            if(!plain(a)||typeof a.id!=='string'||!a.id||a.id.length>120||typeof a.createdAt!=='string'||!Number.isFinite(Date.parse(a.createdAt))||!plain(a.drafts)||a.drafts.archives!==undefined||a.drafts.resetPending!==undefined)throw Error('Invalid progress archive.');
            validate('days',a.days);validate('drafts',a.drafts);
          }
          if(new Set(value.archives.map(a=>a.id)).size!==value.archives.length)throw Error('Repeated progress archive.');
        }
        if(value.resetPending!==undefined&&(typeof value.resetPending!=='string'||!value.archives?.some(a=>a.id===value.resetPending)))throw Error('Invalid pending progress reset.');
        if(value.rewards!==undefined){if(!Rewards)throw Error('Personal rewards could not load. Reload before restoring.');Rewards.validate(value.rewards);}
        if(value.rhythm!==undefined)R.validate(value.rhythm);
        if(value.milestoneName!==undefined&&(typeof value.milestoneName!=='string'||!value.milestoneName||value.milestoneName.length>120))throw Error('Invalid milestone preference.');
        if(value.discernOtherDeviceMinutes!==undefined&&(!finite(value.discernOtherDeviceMinutes)||value.discernOtherDeviceMinutes>1440))throw Error('Invalid other-device screen time.');
        if(value.discernOtherDeviceDate!==undefined&&!validDate(value.discernOtherDeviceDate))throw Error('Invalid other-device screen date.');
        if(value.leisureRule!==undefined)validLeisureRule(value.leisureRule);
        if(value.leisureTimer!==undefined&&(!plain(value.leisureTimer)||!finite(value.leisureTimer.startedAt)||value.leisureTimer.startedAt===0))throw Error('Invalid leisure timer.');
        for(const [date,d]of Object.entries(value.days)){if(!validDate(date))throw Error('Invalid draft date.');validEntry(d);}
      }
      return value;
    }
    let season=clone(DEFAULT_SEASON),drafts={days:{},selected:todayISO(),mode:'cards'},blocked=false,busy=false,importTicket=0,historyLimit=7,historyOpen=false,lastUndo=null;
    const dashboardPlaces=new Map();let dashboardVisit=0,lastView=null;
    let timelineDay=todayISO();
    const dashboardTabs=[['today','Today'],['timeline','Timeline'],['progress','Progress'],['achievements','Achievements']];
    let achievementFilter='all',achievementCategory='all',checkinToolsOpen=false;
    const releaseViews={timeline:'timeline',levels:'progress',achievements:'achievements',history:'history',settings:'settings'};
    let settingsReturn='today';
    window.SuiteSettings?.register({open:()=>setDashboardView('settings'),close:()=>setDashboardView(settingsReturn==='settings'?'today':settingsReturn,true),isOpen:()=>dashboardView==='settings'});
    const openingSection=location.hash?.slice(1);
    let dashboardView=Object.hasOwn(releaseViews,openingSection)?releaseViews[openingSection]:'today',leisureOpen=false,remainingOnly=false,resetOpen=false;
    const failed=new Map(),pending=new Map(),boot=window.AtlasLedgerBoot||{raw:{},readError:false};
    try{
      if(boot.readError&&!window.storage)throw Error();
      for(const [field,key]of Object.entries(keys))if(boot.raw[key]!=null)validate(field,JSON.parse(boot.raw[key]));
      if(boot.raw[SEASONKEY])season=JSON.parse(boot.raw[SEASONKEY]);
      if(boot.raw[DRAFTKEY])drafts=JSON.parse(boot.raw[DRAFTKEY]);
    }catch{blocked=true;state.days=[];state.goals={};state.metrics=[];userModel={renames:{},moves:{},hidden:{},added:[],crit:{}};rebuildModel();}
    if(drafts.resetPending)state.days=[];
    SEASON_START=isoToNum(season.start);SEASON_END=isoToNum(season.end);
    const observed=new Map(Object.values(keys).map(key=>[key,boot.raw[key]??null])),written=new Map(),conflicts=new Set();
    const notice=make('section',null,'ledger-notice');notice.id='ledger-notice';notice.setAttribute('aria-live','polite');notice.setAttribute('role','status');
    const message=make('p'),review=button('Review latest',()=>confirmAction('Load the latest record?','Another window has newer changes. Export your current work first if you want to keep this draft, then reload to review the saved version.','Reload latest',()=>location.reload()));review.hidden=true;
    notice.append(message,button('Retry saving',retry),button('Back up current work',()=>exportData()),review,button('Restore backup',pickImport));document.body.append(notice);
    function status(){notice.hidden=!blocked&&!failed.size&&!conflicts.size;review.hidden=!conflicts.size;message.textContent=blocked?'Saved records could not be read. Keep a recovery backup, then restore a valid Life Ledger backup.':conflicts.size?'Another window has newer changes. Your current work is kept in this tab. Back it up, then review the latest record.':'Your latest changes are in this tab but could not be saved. Retry or back up before closing.';app.inert=blocked||busy;const label=document.getElementById('ledger-draft-status');if(label){label.dataset.saveState=failed.size||conflicts.size?'error':busy||pending.size?'saving':dirty()?'draft':dayEntryFor(state.logDate)?'saved':'empty';label.textContent=failed.size||conflicts.size?'Changes need saving':busy?'Saving…':pending.size?'Keeping changes…':dirty()?'Ready to save':dayEntryFor(state.logDate)?'Saved':'No entries yet';
      const save=document.getElementById('ledger-checkin-save')?.querySelector('[data-act="commit"]');
      if(save){const complete=label.dataset.saveState==='saved',caption=complete?'Day saved':state.logDate===todayISO()?'Save day':'Save '+fmtDay(state.logDate);
        if(save.dataset.caption!==caption){save.textContent=caption;save.dataset.caption=caption;}save.disabled=complete||busy||blocked;}
    }}
    function reconcile(key,value,latest,replace){
      const base=observed.get(key)??null;
      if(latest===base||latest===value)return value;
      if(replace)throw Error('Another window changed this record.');
      const field=Object.keys(keys).find(field=>keys[field]===key),fallback=field==='days'?[]:{},mine=JSON.parse(value),old=base===null?fallback:JSON.parse(base),remote=latest===null?fallback:validate(field,JSON.parse(latest));
      if(field==='drafts'&&R.stable(remote.days?.[state.logDate])!==R.stable(old.days?.[state.logDate])&&R.stable(mine.days?.[state.logDate])!==R.stable(remote.days?.[state.logDate]))throw Error('Another window changed this draft.');
      const merged=field==='days'?R.mergeDays(old,mine,remote):R.merge(old,mine,remote,field);
      validate(field,merged);return JSON.stringify(merged);
    }
    function accepted(key,value){observed.set(key,value);written.set(key,value);failed.delete(key);conflicts.delete(key);if(key===DRAFTKEY)drafts=JSON.parse(value);if(key===GOALKEY)state.goals=JSON.parse(value);if(key===METRICKEY)state.metrics=JSON.parse(value);if(key===MODELKEY){userModel=JSON.parse(value);rebuildModel();}}
    function write(key,value,replace=false){
      if(blocked){status();return false;}
      if(value===observed.get(key)&&!failed.has(key)&&!pending.has(key)){written.set(key,value);return true;}
      if(window.storage?.get&&window.storage?.set){const job=(pending.get(key)||Promise.resolve()).then(async()=>{try{let next;try{next=reconcile(key,value,(await window.storage.get(key))?.value??null,replace);}catch(err){conflicts.add(key);throw err;}await window.storage.set(key,next);if((await window.storage.get(key))?.value!==next)throw Error();accepted(key,next);return true;}catch{failed.set(key,value);return false;}finally{if(pending.get(key)===job)pending.delete(key);status();}});pending.set(key,job);status();return job;}
      const persist=()=>{try{let next;try{next=reconcile(key,value,localStorage.getItem(key),replace);}catch(err){conflicts.add(key);throw err;}localStorage.setItem(key,next);if(localStorage.getItem(key)!==next)throw Error();accepted(key,next);status();return true;}catch{failed.set(key,value);status();return false;}};
      // Serialize read/merge/write across browser tabs when Web Locks is available.
      if(navigator.locks?.request){const job=(pending.get(key)||Promise.resolve()).then(()=>navigator.locks.request('life-ledger:'+key,persist)).finally(()=>{if(pending.get(key)===job)pending.delete(key);status();});pending.set(key,job);status();return job;}
      return persist();
    }
    store.set=write;
    async function retry(){if(blocked||busy)return;for(const [key,value]of [...failed])await write(key,value);if(drafts.resetPending)await finishProgressReset();status();}
    function currentEntry(){return {...(state.draftPhoto?{dayPhoto:state.draftPhoto}:{}),units:clone(state.draft),missed:clone(state.draftMissed||[]),mood:state.draftMood||0,note:state.draftNote||'',...(hasScreen(state.draftScreen)?{screen:clone(state.draftScreen)}:{}),...(hasLeisure(state.draftLeisure)?{leisure:clone(state.draftLeisure)}:{})};}
    function dirty(){const saved=dayEntryFor(state.logDate);return (saved?.dayPhoto||'')!==(state.draftPhoto||'')||HABITS.some(h=>(saved?.units?.[h]||0)!==(state.draft[h]||0))||(saved?.mood||0)!==(state.draftMood||0)||(saved?.note||'')!==(state.draftNote||'')||JSON.stringify(saved?.missed||[])!==JSON.stringify(state.draftMissed||[])||JSON.stringify(saved?.screen||emptyScreen())!==JSON.stringify(state.draftScreen||emptyScreen())||JSON.stringify(saved?.leisure||emptyLeisure())!==JSON.stringify(state.draftLeisure||emptyLeisure());}
    function remember(){if(blocked||busy||!validDate(state.draftFor))return;if(dirty())drafts.days[state.draftFor]=currentEntry();else delete drafts.days[state.draftFor];drafts.selected=state.draftFor;drafts.mode=state.logMode;write(DRAFTKEY,JSON.stringify(drafts));}
    // Home Screen apps can resume an old document indefinitely. Check on resume,
    // but let the person choose when to leave their current screen.
    const releaseAsset=new URL(source),loadedRelease=releaseAsset.searchParams.get('v');
    let availableRelease=null,releaseCheck=null,lastReleaseCheck=0;
    const updateNotice=make('section',null,'ledger-release-notice');updateNotice.id='ledger-release-notice';updateNotice.setAttribute('role','status');
    updateNotice.append(make('p','An update is ready'),button('Refresh Ledger',refreshLedger));
    function mountReleaseNotice(){if(availableRelease)app.querySelector('.appbar')?.after(updateNotice);}
    async function checkRelease(manual=false){
      if(typeof fetch!=='function'||typeof DOMParser!=='function'||!/^https?:$/.test(location.protocol))return;
      if(releaseCheck)return releaseCheck;
      if(!manual&&Date.now()-lastReleaseCheck<60000)return;
      lastReleaseCheck=Date.now();
      releaseCheck=(async()=>{
        const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
        try{
          const url=new URL(location.href);url.hash='';url.searchParams.set('ledger-check',String(Date.now()));
          const response=await fetch(url.href,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:controller.signal});
          if(!response.ok)throw Error();
          const page=new DOMParser().parseFromString(await response.text(),'text/html');
          if(page.documentElement.dataset.atlasApp!=='life-ledger')throw Error();
          const version=JSON.parse(page.getElementById('atlas-runtime-assets')?.textContent||'{}')[releaseAsset.pathname.split('/').pop()];
          if(!/^[a-f0-9]{12}$/.test(version))throw Error();
          availableRelease=version!==loadedRelease?version:null;
          if(availableRelease)mountReleaseNotice();else updateNotice.remove();
          if(manual)toast(availableRelease?'An update is ready. Use Refresh Ledger when you are ready.':'Ledger is up to date.');
        }catch{if(manual)toast('Updates could not be checked. Your current Ledger is still available.');}
        finally{clearTimeout(timeout);releaseCheck=null;}
      })();return releaseCheck;
    }
    async function refreshLedger(){
      if(!availableRelease)return;
      if(blocked||busy||document.querySelector('dialog[open],[aria-invalid="true"]')){toast('Finish this edit before refreshing Ledger.');return;}
      remember();await Promise.all([...pending.values()]);
      if(blocked||busy||pending.size||failed.size||conflicts.size||document.querySelector('dialog[open],[aria-invalid="true"]')){status();toast('Save or back up your current work before refreshing Ledger.');return;}
      const url=new URL(location.href);url.searchParams.delete('ledger-check');url.searchParams.set('ledger-release',availableRelease);
      url.hash=({timeline:'timeline',progress:'levels',achievements:'achievements',history:'history',settings:'settings'})[dashboardView]||'today';
      location.replace(url.href);
    }
    let photoJob=0,photoBusy=false;
    function dayPhotoControl(){
      const box=make('div',null,'ly-attachment'),pick=make('input'),statusLine=make('span');
      pick.type='file';pick.accept='image/jpeg,image/png,image/webp';pick.hidden=true;
      const choose=button(state.draftPhoto?'Replace photo':'Attach photo',()=>pick.click());
      statusLine.setAttribute('role','status');box.append(choose,pick,statusLine);
      if(state.draftPhoto){
        const image=make('img');image.src=state.draftPhoto;image.alt='Attached day photo';
        box.prepend(image);box.append(button('Remove photo',()=>{photoJob++;photoBusy=false;state.draftPhoto='';remember();render();}));
      }
      pick.addEventListener('change',async()=>{
        if(!pick.files[0])return;
        const ticket=++photoJob,date=state.logDate;photoBusy=true;statusLine.textContent='Preparing photo…';
        try{
          const photo=await resizeRewardPhoto(pick.files[0]);
          if(ticket!==photoJob||date!==state.logDate)return;
          state.draftPhoto=photo;remember();render();
        }catch(error){if(ticket===photoJob)statusLine.textContent=error.message;}
        finally{if(ticket===photoJob)photoBusy=false;}
      });
      return box;
    }
    function showSavedMark(){
      const host=document.getElementById('ledger-checkin-save');
      if(!host)return;
      const mark=make('span','×','ly-saved-mark');mark.setAttribute('aria-hidden','true');
      host.querySelector('[data-act="commit"]')?.prepend(mark);
    }
    const originalLoad=loadDraftFor;
    loadDraftFor=function(date){originalLoad(date);const d=drafts.days[date];if(d){state.draft={...freshDraft(),...clone(d.units)};state.draftMood=d.mood||0;state.draftNote=d.note||'';}photoJob++;photoBusy=false;state.draftPhoto=(d||dayEntryFor(date))?.dayPhoto||'';state.draftMissed=clone((d||dayEntryFor(date))?.missed||[]);state.draftScreen=clone((d||dayEntryFor(date))?.screen||emptyScreen());state.draftLeisure=clone((d||dayEntryFor(date))?.leisure||emptyLeisure());};
    let seenToday=todayISO();
    state.logMode=drafts.mode;state.logDate=seenToday;loadDraftFor(state.logDate);
    function selectDate(date){if(blocked||busy||!validDate(date)||date>todayISO()){toast('Choose today or an earlier date.');return false;}remember();dashboardView='today';state.logDate=date;loadDraftFor(date);drafts.selected=date;write(DRAFTKEY,JSON.stringify(drafts));state.cardIndex=Math.max(0,nextOpenHabit(0));render();document.getElementById('ledger-view-today')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});return true;}
    // Keep storage bytes and archived settings; adapt old quantity habits in memory.
    const tapDays=['Run / Work Out','YouTube Strategy','LinkedIn Strategy','Household Chore','Walk Hud'];
    for(const h of tapDays)if(DEFAULT_HCFG[h])Object.assign(DEFAULT_HCFG[h],{kind:'count',unit:'days',step:1,def:1});
    const dayDefinitions={
      'Run / Work Out':{chunk:5,noun:'training week',outcome:'Completed training days',crit:'A completed workout in The Forge counts once for the day, regardless of the number of sessions or exercises.'},
      'Household Chore':{chunk:5,noun:'household week',outcome:'Days caring for your home',crit:'At least one meaningful household chore or home-maintenance task. Count the day once.'},
      'Walk Hud':{chunk:5,noun:'week walking Hudson',outcome:'Days walking Hudson',crit:'A purposeful walk with Hudson. Count the day once; distance does not affect this check-in.'}
    };
    for(const [h,definition]of Object.entries(dayDefinitions))if(DEFAULT_HCFG[h])Object.assign(DEFAULT_HCFG[h],definition);
    for(const [h,goal]of Object.entries({'Run / Work Out':60,'YouTube Strategy':75,'LinkedIn Strategy':75,'Household Chore':75,'Walk Hud':75}))if(DEFAULT_HCFG[h])DEFAULT_HCFG[h].goal=goal;
    rebuildModel();
    const preferences=()=>drafts.rhythm||{};
    const focusHabits=()=>R.focus(HABITS,preferences());
    const normalizedDays=allDays=>(allDays||[]).map(d=>({...d,units:Object.fromEntries(Object.entries(d.units||{}).map(([h,v])=>[h,R.value(d,h,HCFG[h]||DEFAULT_HCFG[h])]))}));
    compute=function(allDays,goals){
      const today=todayISO(),all=normalizedDays(allDays),days=all.filter(d=>!d.date||validDate(d.date)&&d.date<=today).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map((d,i)=>({...d,day:i+1}));
      const habit={},allKeys=[...new Set([...Object.keys(HCFG),...Object.keys(DEFAULT_HCFG)])];
      for(const h of allKeys){const c=HCFG[h]||DEFAULT_HCFG[h],g=goals?.[h]>0?goals[h]:c.goal,total=R.total(all,h,c,preferences(),today),progress=R.experience(total,c,h),dm={};
        days.forEach(d=>{if(d.date&&R.value(d,h,c)>0)dm[d.date]=1;});
        habit[h]={key:h,cfg:c,goal:g,total,doneDays:Object.keys(dm).length,...progress,pctTo99:Math.min(1,progress.level/99),onPace:true,chunksDone:Math.floor(total/c.chunk),goalChunks:Math.round(g/c.chunk),streak:streaksFrom(dm).current};}
      const scoreKeys=allKeys.filter(h=>h!==R.REMOVED),pillarFor=h=>userModel.moves?.[h]||(userModel.added||[]).find(a=>a.key===h)?.pillar||DEFAULT_PILLARS.find(p=>p.habits.includes(h))?.key||({'Board Work':'CONNECTION','Screen Discipline':'DISCIPLINE'})[h]||PILLARS[0]?.key;
      const pillars=PILLARS.map(p=>{const earnedHabits=scoreKeys.filter(h=>pillarFor(h)===p.key),progress=R.levelProgress(earnedHabits.reduce((sum,h)=>sum+habit[h].xp,0),earnedHabits.reduce((sum,h)=>sum+((h==='Sleep'&&HCFG.Meditation||h===R.SCREEN&&HCFG['No Social Media']||h==='Board Work')?0:R.annualCost(h)),0));return {...p,...progress,pctTo99:Math.min(1,progress.level/99),onPace:true,proj:null};});
      const life={...R.levelProgress(scoreKeys.reduce((sum,h)=>sum+habit[h].xp,0),R.lifeCost),onPace:true,proj:null};
      const sorted=pillars.slice().sort((a,b)=>b.exact-a.exact),balanced=!sorted.length||sorted[0].exact-sorted.at(-1).exact<=6;
      const history=days.map(d=>({day:d.day,done:HABITS.filter(h=>R.value(d,h,HCFG[h])>0).length,life:0}));
      const dm=dateMap(days.filter(d=>d.date));for(const d of days)if(d.date)dm[d.date]=Math.max(1,dm[d.date]||0);const streak=streaksFrom(dm),dates=Object.keys(dm).filter(k=>dm[k]>0),bestDay={count:0,date:null};dates.forEach(date=>{if(dm[date]>bestDay.count)Object.assign(bestDay,{count:dm[date],date});});
      return {habit,pillars,life,identity:'Your lifetime levels',balanced,history,days,consistency:0,active:streak.current,expectedLevel:0,daysLeft:0,elapsed:0,canForecast:false,lead:sorted[0],dateMap:dm,streak,bestDay,activeDays:dates.length};
    };
    // Lifetime XP is derived from saved records. Recorded achievements stay claimed.
    const meaningful=day=>Object.values(day.units).some(v=>v>0)||!!day.mood||!!day.note?.trim();
    const earnedDays=d=>d.days.filter(meaningful);
    function revise(name,desc,test){const a=ACHV.find(a=>a.name===name);if(a){a.desc=desc;a.test=test;}}
    for(const [name,count]of [['Season Opens',1],['Locked In',7],['Habit Formed',30],['Centurion',100]])revise(name,'Save '+(count===1?'your first day':count+' days')+' with a check-in or reflection',d=>earnedDays(d).length>=count);
    revise('Streak Keeper','Reach a 7-day active streak',d=>d.streak.longest>=7);
    revise('Perfect Day','Log every enabled habit in a day',d=>HABITS.length>0&&d.days.some(day=>HABITS.every(h=>day.units[h]>0)));
    revise('Ahead of Pace','Build progress on three different days; no deadline',d=>earnedDays(d).length>=3);
    // A value whose habits are all retired keeps its level but no longer blocks these three.
    const activeValues=d=>d.pillars.filter(p=>p.habits.length>0);
    revise('Five for Five','Record progress across all five values',d=>d.pillars.length===5&&activeValues(d).length>0&&d.pillars.every(p=>p.exact>0));
    revise('Renaissance Soul','Every active value at Level 10+',d=>activeValues(d).length>1&&activeValues(d).every(p=>p.level>=10));
    revise('In Balance','All active values within 6 levels (Level 10+)',d=>{const levels=activeValues(d).map(p=>p.level);return levels.length>1&&levels.every(l=>l>=10)&&Math.max(...levels)-Math.min(...levels)<=6;});
    // The old book description promised 250 pages even when a book's configured size differed.
    revise('First Book','Complete one reading milestone',d=>(d.habit.Read?.chunksDone||0)>=1);
    const extendedMilestones=[
      ['Reading Room','Read',1500,'Read 1,500 pages'],['Well Read','Read',5000,'Read 5,000 pages'],
      ['Century of Strength','Run / Work Out',100,'Log 100 workouts'],['A Hundred Walks','Walk Hud',100,'Walk Hudson on 100 days'],
      ['Practice Makes Progress','Communication Drill',150,'Complete 150 communication drills']
    ];
    const priorityMilestones=[
      ['August’s Development','♡','days making time for August’s development',[[1,'A Moment With August'],[7,'Time Together'],[30,'Showing Up for August'],[100,'A Hundred Days Together'],[365,'A Year With August']]],
      ['Run / Work Out','⚡','workout days',[[25,'Training Rhythm'],[100,'Century of Training'],[250,'Built to Last']]],
      ['Sleep','☾','hours of sleep',[[500,'Rest Adds Up'],[1000,'Recovery Reserve']]],
      ['Supplements','✚','days taking supplements',[[100,'Steady Routine']]],
      ['Read','▤','pages read',[[1000,'A Thousand Pages'],[2500,'Always Learning'],[10000,'Ten Thousand Pages']]],
      ['Meditation','☾','minutes of meditation',[[60,'First Stillness'],[300,'Quiet Mind'],[1000,'Deep Stillness']]],
      ['YouTube Strategy','✎','days following your content schedule',[[25,'In Production'],[100,'A Body of Work'],[200,'Channel Builder']]],
      ['Communication Drill','♬','communication practice days',[[10,'Finding Your Voice'],[50,'Clear and Confident']]],
      ['Chambers Wealth','◇','days completing your practice cadence',[[10,'Practice Rhythm'],[50,'The Work Compounds'],[100,'A Hundred Practice Days'],[250,'A Practice Built Daily']]],
      ['Prep For Next Day','☀','evenings preparing for tomorrow',[[10,'Tomorrow Is Ready'],[100,'One Step Ahead']]],
      ['Household Chore','⌂','days caring for the home',[[10,'Home in Hand'],[100,'A Home Well Kept']]],
      ['Money Check-In','◈','money check-in days',[[50,'Know Where It Goes'],[100,'Money in View']]],
      ['No Social Media','◐','days without social media',[[7,'A Week Away'],[180,'Half a Year Unplugged']]],
      ['Walk Hud','✧','days walking Hudson',[[7,'Around the Block'],[100,'A Hundred Walk Days'],[250,'Every Season With Hudson']]]
    ];
    // These repeated another award word for word. A claimed one stays; nobody is asked to earn it twice.
    const repeatedAwards=new Set(['Century of Training','A Hundred Walk Days'].filter(name=>!drafts.rhythm?.earned?.includes(name)));
    // Weekly awards read the same targets as "This week against target".
    const weeklyRecord=new WeakMap();
    function weeksMet(d){
      if(weeklyRecord.has(d))return weeklyRecord.get(d);
      const practice=HABITS.filter(h=>R.goal(h,HCFG[h],preferences()).type==='practice'),today=todayISO(),weeks=[...new Set(earnedDays(d).filter(day=>day.date).map(day=>R.weekStart(day.date)))].sort(),result={best:0,sweep:false,run:0},runs={};let last='';
      for(const week of weeks){let met=0;
        for(const h of practice){const g=R.goal(h,HCFG[h],preferences()),w=R.weekly(d.days,h,HCFG[h],preferences(),week,today),target=preferences().weeks?.[week]==='reduced'?g.reduced:g.normal,hit=(g.mode==='sessions'?w.sessions:w.amount)>=target;
          runs[h]=hit?(last===R.addDays(week,-7)?(runs[h]||0):0)+1:0;if(hit)met++;result.run=Math.max(result.run,runs[h]);}
        result.best=Math.max(result.best,met);if(practice.length&&met===practice.length)result.sweep=true;last=week;}
      weeklyRecord.set(d,result);return result;
    }
    const cameBack=d=>{const dates=earnedDays(d).map(day=>day.date).filter(Boolean).sort();return dates.some((date,i)=>i&&isoToNum(date)-isoToNum(dates[i-1])>=8*86400000);};
    const additions=[
      {cat:'Consistency',name:'On Target',desc:'Meet one habit’s weekly target',icon:'✶',tier:1,test:d=>weeksMet(d).best>=1},
      {cat:'Consistency',name:'Strong Week',desc:'Meet eight weekly targets in the same week',icon:'✶',tier:3,test:d=>weeksMet(d).best>=8},
      {cat:'Consistency',name:'Four Weeks Running',desc:'Meet the same habit’s target four weeks in a row',icon:'✶',tier:2,test:d=>weeksMet(d).run>=4},
      {cat:'Consistency',name:'A Season of Showing Up',desc:'Meet the same habit’s target 13 weeks in a row',icon:'✶',tier:4,test:d=>weeksMet(d).run>=13},
      {cat:'Consistency',name:'Welcome Back',desc:'Check in again after a week or more away',icon:'✶',tier:1,test:cameBack},
      {cat:'Legendary',name:'Clean Sweep',desc:'Meet every weekly target in one week',icon:'✶',tier:4,test:d=>weeksMet(d).sweep},
      ...extendedMilestones.map(([name,habit,target,desc])=>({cat:'Milestones',name,desc,icon:'\u2727',test:d=>(d.habit[habit]?.total||0)>=target})),
      ...[['Half-Year of Check-ins',180],['A Year in the Ledger',365]].map(([name,target])=>({cat:'Consistency',name,desc:'Save '+target+' days with a check-in or reflection; no streak required',icon:'\u2736',test:d=>earnedDays(d).length>=target})),
      {cat:'Consistency',name:'Finding Your Rhythm',desc:'Save three days with a check-in or reflection; no streak required',icon:'\u2736',test:d=>earnedDays(d).length>=3},
      {cat:'Milestones',name:'First Reflection',desc:'Save your first daily note',icon:'\u270e',test:d=>d.days.some(day=>!!day.note?.trim())},
      {cat:'Milestones',name:'Pages of Your Own',desc:'Save a daily note on seven different dates',icon:'\u25a4',test:d=>d.days.filter(day=>!!day.note?.trim()).length>=7},
      ...PILLARS.map(p=>({cat:'Milestones',name:p.title+': First Step',desc:'Record progress in '+p.title,icon:'\u2727',test:d=>d.pillars.some(value=>value.key===p.key&&value.exact>0)}))
    ];
    for(const [habit,icon,unit,milestones]of priorityMilestones){
      for(const [target,name]of milestones){
        if(repeatedAwards.has(name))continue;
        const desc=target===1?'Log your first day making time for August’s development':'Log '+target.toLocaleString('en-CA')+' '+unit;
        additions.push({cat:'Milestones',name,desc,icon,test:data=>(data.habit[habit]?.total||0)>=target});
      }
    }
    for(const a of additions)if(!ACHV.some(old=>old.name===a.name))ACHV.push(a);
    for(const [name,count]of [['Rainmaker',10],['Pipeline Full',30],['Momentum',50],['Relentless',70]])revise(name,'Archived LinkedIn achievement · '+count+' completed days',d=>(d.habit['LinkedIn Strategy']?.total||0)>=count);
    revise('With Hudson','Walk Hudson on 25 days',d=>(d.habit['Walk Hud']?.total||0)>=25);
    // A previously earned screen-time badge is not evidence of a social-free day.
    for(const [name,days] of [['Attention Reclaimed',7],['Unplugged',30],['Attention Held',100]]){
      if(preferences().earned?.includes(name))ACHV.push({cat:'Milestones',name,desc:'Archived · '+days+' days under one hour of screen time',icon:'◐',test:()=>false});
    }
    // Recorded awards survive a smaller week, goal changes, and passage of time.
    for(const a of ACHV){const test=a.test;a.test=d=>preferences().earned?.includes(a.name)||test(d);}
    let saveFeedback='';
    function clearCelebrations(){state.levelInfo=null;state.achvQueue=[];state.achvReview=false;}
    // A single check-in tap stays quick: only an achievement, a Life Level or a personal reward
    // interrupts it. Saving the whole day also marks value and habit levels.
    function celebrate(before,after,date,tap=false){
      clearCelebrations();
      state.achvQueue=ACHV.filter(a=>a.test(after)&&!a.test(before));
      const lifeUp=after.life.level>before.life.level,valueUp=!tap&&after.pillars.find(p=>p.level>(before.pillars.find(old=>old.key===p.key)?.level||0)),habitUp=!tap&&HABITS.find(h=>after.habit[h].level>before.habit[h].level);
      if(lifeUp||valueUp||habitUp){
        const progress=lifeUp?after.life:valueUp||after.habit[habitUp],name=lifeUp?'Life':valueUp?valueUp.title:label(habitUp);
        state.levelInfo={kicker:'Level Up',title:name+' · Level '+progress.level,detail:fmt(progress.xp)+' XP earned from saved activity. Your progress carries forward.'};
      }else if(!tap&&!state.achvQueue.length){
        const key=HABITS.find(k=>after.habit[k].chunksDone>before.habit[k].chunksDone);
        if(key){const h=after.habit[key];state.levelInfo={kicker:'Outcome Reached',title:h.chunksDone+' '+plural(h.cfg.noun,h.chunksDone),detail:label(key)+' · '+fmt(h.total)+' '+h.cfg.unit+' recorded overall.'};}
      }
      saveFeedback='Saved '+pretty(date)+' · '+(HABITS.some(h=>after.habit[h].total>before.habit[h].total)?'Your progress is recorded.':'Your record is up to date.');
      const unlocked=Rewards?(drafts.rewards||[]).filter(r=>!r.claimedAt&&before.life.level<r.target&&after.life.level>=r.target):[];
      if(unlocked.length){const first=unlocked[0];state.levelInfo={kicker:'Reward unlocked',title:first.title,detail:'You reached Life Level '+first.target+'. Your reward is ready in Levels.'+(unlocked.length>1?' '+(unlocked.length-1)+' more reward'+(unlocked.length===2?'':'s')+' unlocked.':'')};saveFeedback+=' · Reward ready: '+first.title;}
      if(after.life.xp>before.life.xp)saveFeedback+=' · +'+fmt(after.life.xp-before.life.xp)+' XP';
      for(const a of state.achvQueue)freshAwards.add(a.name);
      if(state.achvQueue.length)saveFeedback+=' · '+state.achvQueue.length+' new achievement'+(state.achvQueue.length===1?'':'s');
    }
    // Keep the original cards and constellation, but show the progress that whole levels hid.
    function confirmAction(title,body,label,fn){const dialog=make('dialog',null,'ledger-dialog');dialog.setAttribute('aria-labelledby','ledger-confirm-title');const heading=make('h2',title);heading.id='ledger-confirm-title';const actions=make('div',null,'ledger-actions');actions.append(button('Cancel',()=>dialog.close()),button(label,async()=>{dialog.close();await fn();}));dialog.append(heading,make('p',body),actions);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();}
    async function saveDay(force=false){
      if(photoBusy){toast('Your photo is still being prepared. Save again in a moment.');return;}
      if(blocked||busy)return;if(drafts.resetPending&&!await finishProgressReset())return;const date=state.logDate;if(!validDate(date)||date>todayISO()){toast('Choose today or an earlier date.');return;}
      for(const input of app.querySelectorAll('[data-act="num"]')){
        if(!input.value.trim())continue;
        const error=quantityEditors.get(input)?.read().error;
        if(error){if(state.logMode==='cards')goCard(HABITS.indexOf(input.dataset.habit));amountError(input,error);return;}
      }
      if(Object.values(state.draft).some(v=>!finite(v))){toast('Use a valid, non-negative number for each entry.');return;}
      for(const h of HABITS){if(state.draft[h]>quantityLimit(h)){toast(label(h)+' · '+amountLimitMessage(h));return;}}
      checkpointLeisureTimer(false);
      if(!HABITS.some(h=>state.draft[h]>0)&&!state.draftMood&&!state.draftNote.trim()&&!hasScreen(state.draftScreen)&&!hasLeisure(state.draftLeisure)&&!force){confirmAction('Save an empty day?','This records the date with no check-ins or note.','Save day',()=>saveDay(true));return;}
      remember();if(pending.has(DRAFTKEY))await pending.get(DRAFTKEY);if(conflicts.size){toast('Another window changed this record. Back up your draft, then review the latest version.');return;}
      const progressBefore=compute(state.days,state.goals),before=dayEntryFor(date),entry={...clone(before||{}),date,units:clone(before?.units||{})};
      for(const h of HABITS){delete entry.units[h];if(state.draft[h]>0)entry.units[h]=state.draft[h];}
      delete entry.dayPhoto;if(state.draftPhoto)entry.dayPhoto=state.draftPhoto;
      delete entry.mood;delete entry.note;if(state.draftMood)entry.mood=state.draftMood;if(state.draftNote.trim())entry.note=state.draftNote.trim();
      delete entry.screen;if(hasScreen(state.draftScreen))entry.screen=clone(state.draftScreen);
      delete entry.leisure;if(hasLeisure(state.draftLeisure))entry.leisure=clone(state.draftLeisure);
      entry.missed=clone((state.draftMissed||[]).filter(h=>!(entry.units[h]>0)));
      const next=state.days.filter(d=>d.date!==date).concat([entry]).sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map((d,i)=>({...d,day:i+1}));
      busy=true;document.querySelectorAll('.ledger-toast').forEach(n=>n.remove());status();const ok=await write(KEY,JSON.stringify(next));
      // A failed day save is retried explicitly with Save day, never as a stale queued snapshot.
      if(!ok){busy=false;failed.delete(KEY);failed.set(DRAFTKEY,JSON.stringify(drafts));status();toast('Day not logged. Your draft is still here. Retry saving, then use Save day.');return;}
      leisureOpen=false;state.days=JSON.parse(written.get(KEY));lastUndo={date,before:before?clone(before):null,after:JSON.stringify(dayEntryFor(date))};
      delete drafts.days[date];loadDraftFor(date);const after=compute(state.days,state.goals);celebrate(progressBefore,after,date);drafts.rhythm={...preferences(),earned:[...new Set([...(preferences().earned||[]),...ACHV.filter(a=>a.test(after)).map(a=>a.name)])]};await write(DRAFTKEY,JSON.stringify(drafts));busy=false;render();window.AtlasExperience?.complete(document.querySelector('[data-act="commit"]')||document.querySelector('.ledger-save-feedback'));toast('Saved '+pretty(date),'Undo',undoLast);
      if(meaningful(entry)&&(!before||!meaningful(before)))showSavedMark();
      if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event('atlas:accountability-record'));
    }
    // Update only this habit, preserving unrelated work in a dated draft.
    // A timer save shares conflict handling and Undo with check-ins, but never changes units.
    const timerOnly=Symbol('screen time');
    function syncHabitDraft(units,missed,leisure,h,entry){
      if(h===timerOnly){
        if(leisure)for(const k of ['screenMinutes','screenConfirmed','discernReceipt','standalone']){
          if(entry?.leisure&&k in entry.leisure)leisure[k]=entry.leisure[k];else delete leisure[k];
        }
        return missed||[];
      }
      units[h]=entry?.units?.[h]||0;
      const rest=(missed||[]).filter(k=>k!==h);
      if(entry?.missed?.includes(h))rest.push(h);
      return rest;
    }
    async function saveHabit(h,amount,missed=false,fromCard=true,date=state.logDate){
      if(blocked||busy||h!==timerOnly&&!HABITS.includes(h)||!finite(amount)||amount>quantityLimit(h)||!validDate(date)||date>todayISO())return;
      if(drafts.resetPending&&!await finishProgressReset())return;
      const selected=date===state.logDate,screen=h===timerOnly;
      if(screen&&(!selected||drafts.leisureTimer))return;
      remember();busy=true;status();
      try{
        if(pending.has(DRAFTKEY))await pending.get(DRAFTKEY);
        if(conflicts.size){toast('Another window changed this record. Review the latest version before saving.');return;}
        const before=dayEntryFor(date),entry={...clone(before||{}),date,units:{...before?.units}},progressBefore=amount>(before?.units?.[h]||0)?compute(state.days,state.goals):null;
        if(screen){
          entry.leisure=clone(state.draftLeisure);
        }else{
          if(amount>0)entry.units[h]=amount;else delete entry.units[h];
          entry.missed=(entry.missed||[]).filter(k=>k!==h);
          if(missed)entry.missed.push(h);
        }
        const days=state.days.filter(d=>d.date!==date).concat(entry).sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map((d,i)=>({...d,day:i+1}));
        if(!await write(KEY,JSON.stringify(days))){failed.delete(KEY);toast('Couldn’t save '+(screen?'screen time':label(h))+'. Tap again to retry.');return;}
        state.days=JSON.parse(written.get(KEY));lastUndo={date,habit:h,before:before?clone(before):null,after:JSON.stringify(dayEntryFor(date))};
        if(!screen)quantityModes.delete(date+'|'+h);
        if(selected){
          state.draftMissed=syncHabitDraft(state.draft,state.draftMissed,state.draftLeisure,h,entry);
          if(dirty())drafts.days[date]=currentEntry();else delete drafts.days[date];
        }else if(drafts.days[date]){
          const draft=drafts.days[date];
          draft.missed=syncHabitDraft(draft.units,draft.missed,draft.leisure,h,entry);
        }
        const after=compute(state.days,state.goals);
        // Compare before the new awards are recorded as claimed, or nothing would look new.
        if(progressBefore)celebrate(progressBefore,after,date,true);
        drafts.rhythm={...preferences(),earned:[...new Set([...(preferences().earned||[]),...ACHV.filter(a=>a.test(after)).map(a=>a.name)])]};
        await write(DRAFTKEY,JSON.stringify(drafts));
        const nextIndex=fromCard&&state.logMode==='cards'&&(amount>0||missed)?nextOpenHabit(HABITS.indexOf(h)+1):state.cardIndex;
        const message=screen?'Screen time recorded':label(h)+(amount>0?(HCFG[h].kind==='count'?' done':' · '+fmt(amount)+' '+HCFG[h].unit):missed?' · didn’t do':' · cleared');
        saveFeedback=message+' · saved'+(state.achvQueue?.length?' · '+state.achvQueue.length+' new achievement'+(state.achvQueue.length===1?'':'s'):'');state.cardIndex=nextIndex<0?HABITS.indexOf(h):nextIndex;busy=false;render();
        if(amount>0&&(!before||!meaningful(before)))showSavedMark();
        const target=state.logMode==='cards'?app.querySelectorAll('.ledger-habit-card')[state.cardIndex]:[...app.querySelectorAll('.row')].find(row=>row.querySelector('[data-habit]')?.dataset.habit===h);
        const control=target?.querySelector('[data-act="toggle"],.ledger-amount-done');
        if(control&&fromCard)control.focus({preventScroll:true});
        document.querySelectorAll('.ledger-toast').forEach(n=>n.remove());toast(message,'Undo',undoLast);
        const receipt=[...document.querySelectorAll('.ledger-toast')].at(-1);
        if(amount>0&&receipt){const art=make('span',habitEmoji(h),'ledger-check-art');art.dataset.motion=h==='Read'?'page':h==='Walk Hud'?'wag':h==='Run / Work Out'?'rep':'stamp';art.setAttribute('aria-hidden','true');receipt.prepend(art);}
        if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event('atlas:accountability-record'));
        return true;
      }finally{busy=false;status();}
    }
    const quantityEditors=new WeakMap();
    const quantityModes=new Map();
    const quantityNumber=new Intl.NumberFormat(undefined,{maximumFractionDigits:20});
    function quantityLimit(h){return h==='Sleep'?24:h==='Board Work'||h==='Meditation'?1440:Infinity;}
    function amountLimitMessage(h){return h==='Sleep'?'Use at most 24 hours in one day.':'Use at most 1,440 minutes in one day.';}
    function parseHabitAmount(h,value,base=0){
      const raw=value.trim(),n=Number(raw),total=base?Number((base+n).toPrecision(15)):n;
      if(!finite(n)||!finite(total)||!/^([0-9]+([.][0-9]*)?|[.][0-9]+)$/.test(raw))return {error:'Enter a non-negative amount.'};
      if(total>quantityLimit(h))return {error:amountLimitMessage(h)};
      return {n,total};
    }
    function adjustQuantity(value,step){return Math.max(0,Number(((Number(value)||0)+step).toFixed(6)));}
    function amountButton(row,h){
      const input=row.querySelector('[data-act="num"]');if(!input)return;
      const cfg=HCFG[h],date=state.logDate,base=dayEntryFor(date)?.units?.[h]||0;
      const limit=quantityLimit(h);
      const draft=state.draft[h]||0,key=date+'|'+h,prior=quantityModes.get(key);
      let adding=!!base&&prior?.base===base&&prior.adding&&draft>=base;
      function displayAmount(){
        const total=state.draft[h]||0;
        if(adding)return total>base?Number((total-base).toPrecision(15)):Math.min(cfg.step||1,limit-base);
        return base||total?total:cfg.def||cfg.step||1;
      }
      input.value=String(displayAmount());
      let hint=row.querySelector('.ledger-card-xp');
      if(!hint){hint=make('div',null,'ledger-card-xp ledger-list-xp');row.append(hint);}
      const done=button('',()=>{
        const q=read();if(q.error){amountError(input,q.error);return;}
        if(q.total===base&&base>0&&!adding){if(base>=limit){input.focus();input.select?.();}else switchMode();return;}
        saveHabit(h,q.total);
      });
      const mode=base?button('',()=>{if(!adding&&read().total===base){input.focus();input.select?.();}else switchMode();}):null;
      const line=make('span',null,'ledger-quantity-context');
      const read=()=>parseHabitAmount(h,input.value,adding?base:0);
      function switchMode(){
        adding=!adding;quantityModes.set(key,{base,adding});
        if(adding&&state.draft[h]<base){state.draft[h]=base;remember();refreshCheckinState(h);}
        input.value=String(displayAmount());input.setAttribute('aria-invalid','false');
        document.getElementById(input.getAttribute('aria-describedby'))?.remove();input.removeAttribute('aria-describedby');
        paint();input.focus();input.select?.();
      }
      function paint(){
        const q=read(),unchanged=!q.error&&q.total===base,unit=cfg.unit;
        const caption=q.error?'Check amount':adding?'Add '+quantityNumber.format(q.n)+' '+unit:unchanged&&base?(base>=limit?'Edit total':'Add '+unit):q.total===0?'Clear entry':(base?'Save ':'Log ')+quantityNumber.format(q.total)+' '+unit;
        done.textContent=caption;done.setAttribute('aria-label',caption+' · '+label(h));
        if(mode){mode.hidden=base>=limit;mode.textContent=adding||unchanged?'Edit today’s total':'Add '+unit;
        }
        line.textContent=q.error?'':adding?quantityNumber.format(base)+' + '+quantityNumber.format(q.n)+' = '+quantityNumber.format(q.total)+' '+unit+' today':base?quantityNumber.format(base)+' '+unit+' saved today':'';
        let delta=q.error?null:q.total-base;
        const prefs=preferences(),week=R.weekStart(date);
        if(delta&&prefs.catchups?.[week]?.[h]){
          const d=dayEntryFor(date)||{date,units:{}},updated={...d,units:{...d.units,[h]:q.total},missed:(d.missed||[]).filter(k=>k!==h)};
          const before=R.weekly(state.days,h,cfg,prefs,week,todayISO()).amount;
          delta=R.weekly([...state.days.filter(r=>r.date!==date),updated],h,cfg,prefs,week,todayISO()).amount-before;
        }
        const xp=delta===null?null:Number((delta*100/R.xpUnit(cfg)).toFixed(2));
        hint.replaceChildren();if(xp!==null){hint.append(make('strong',(xp>0?'+':'')+xp+' XP'),make('span',' when saved','ledger-xp-save-note'));}
        hint.hidden=xp===null||unchanged&&base>0;
      }
      function edit(){
        const q=read();paint();input.setAttribute('aria-invalid',String(!!q.error));
        if(q.error){
          state.draft[h]=base;remember();refreshCheckinState(h);
          return false;
        }
        state.draft[h]=q.total;if(q.total>0)state.draftMissed=(state.draftMissed||[]).filter(k=>k!==h);
        remember();refreshCheckinState(h);return true;
      }
      done.classList.add('btn','tap','ledger-amount-done');
      if(row.classList.contains('ledger-habit-card'))row.querySelector('.ledger-card-heading').before(done);else row.append(done);
      const actions=make('div',null,'ledger-quantity-tools');actions.append(line);
      if(mode){mode.classList.add('ledger-quantity-mode');actions.append(mode);}
      hint.before(actions);
      quantityEditors.set(input,{edit,read});
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();done.click();}});
      paint();return done;
    }
    commit=saveDay;
    // Keep Undo available after the transient receipt; only undo the verified last save.
    undoLast=async function(){
      if(!lastUndo||blocked||busy)return false;
      const undo=lastUndo,current=dayEntryFor(undo.date);
      if(R.stable(current)!==R.stable(JSON.parse(undo.after))){toast('That day has changed. Open it to edit the latest entry.');return false;}
      if(!undo.habit&&state.logDate===undo.date&&dirty()){toast('Save or back up the current draft before undoing the day.');return false;}
      remember();busy=true;status();
      try{
        if(pending.has(DRAFTKEY))await pending.get(DRAFTKEY);
        if(conflicts.size||failed.has(DRAFTKEY)){toast('Review or retry the pending changes before undoing.');return false;}
        const next=state.days.filter(d=>d.date!==undo.date);if(undo.before)next.push(undo.before);
        next.sort((a,b)=>(a.date||'').localeCompare(b.date||''));
        if(!await write(KEY,JSON.stringify(next))){failed.delete(KEY);toast('Undo could not be saved. Try Undo again.');return false;}
        state.days=JSON.parse(written.get(KEY));lastUndo=null;clearCelebrations();
        saveFeedback=undo.habit===timerOnly?'Screen time edit undone.':undo.habit?label(undo.habit)+' check-in undone.':'Last day save undone.';
        if(undo.habit&&undo.habit!==timerOnly)quantityModes.delete(undo.date+'|'+undo.habit);
        if(state.logDate===undo.date){
          if(undo.habit){
            state.draftMissed=syncHabitDraft(state.draft,state.draftMissed,state.draftLeisure,undo.habit,undo.before);
            if(state.logMode==='cards'&&HABITS.includes(undo.habit))state.cardIndex=HABITS.indexOf(undo.habit);
            if(dirty())drafts.days[undo.date]=currentEntry();else delete drafts.days[undo.date];
          }else{delete drafts.days[undo.date];loadDraftFor(undo.date);}
        }else if(undo.habit&&drafts.days[undo.date]){
          const draft=drafts.days[undo.date];
          draft.missed=syncHabitDraft(draft.units,draft.missed,draft.leisure,undo.habit,undo.before);
        }
        await write(DRAFTKEY,JSON.stringify(drafts));
        busy=false;render();
        document.querySelectorAll('.ledger-toast').forEach(n=>n.remove());toast(saveFeedback);
        if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event('atlas:accountability-record'));
        return true;
      }finally{busy=false;status();}
    };
    // Save the archive and reset intent together before touching the active day key.
    // A reload can finish that intent after an interrupted or failed second write.
    async function finishProgressReset(){
      if(!drafts.resetPending||blocked||busy)return !drafts.resetPending;
      busy=true;status();
      try{
        const raw=window.storage?.get?(await window.storage.get(KEY))?.value??null:localStorage.getItem(KEY),latest=raw===null?[]:validate('days',JSON.parse(raw)),archive=drafts.archives.find(a=>a.id===drafts.resetPending);
        // Include edits from another window in the archive before clearing them.
        if(latest.length&&R.stable(latest)!==R.stable(archive.days)){const next=clone(drafts);next.archives.find(a=>a.id===next.resetPending).days=clone(latest);if(!await write(DRAFTKEY,JSON.stringify(next))){busy=false;status();return false;}}
        observed.set(KEY,raw);
      }catch{busy=false;status();toast('Latest history could not be read. Progress was not cleared.');return false;}
      const ok=await write(KEY,JSON.stringify(state.days),true);
      let finalized=false;
      if(ok){const next=clone(drafts);delete next.resetPending;finalized=await write(DRAFTKEY,JSON.stringify(next));if(finalized)drafts=next;}
      busy=false;status();return ok&&finalized;
    }
    async function resetProgress(){
      if(blocked||busy)return false;
      if(drafts.resetPending)return finishProgressReset();
      checkpointLeisureTimer(false);remember();await Promise.all([...pending.values()]);
      if(failed.size){toast('Save or back up your current work before resetting.');return false;}
      if((drafts.archives||[]).length>=100){toast('Keep a backup before starting another progress record.');return false;}
      const snapshot=clone(drafts);delete snapshot.archives;delete snapshot.resetPending;
      const id=new Date().toISOString()+'-'+crypto.randomUUID();
      const archive={id,createdAt:new Date().toISOString(),days:clone(state.days),drafts:snapshot};
      const rhythm=clone(preferences());delete rhythm.earned;delete rhythm.catchups;delete rhythm.weeks;
      for(const g of Object.values(rhythm.goals||{}))g.baseline=0;
      const next={days:{},selected:todayISO(),mode:'cards',rhythm,archives:[...(drafts.archives||[]),archive],resetPending:id};
      if(drafts.leisureRule)next.leisureRule=clone(drafts.leisureRule);
      validate('drafts',next);busy=true;status();const staged=await write(DRAFTKEY,JSON.stringify(next));busy=false;
      if(!staged){failed.delete(DRAFTKEY);status();toast('Progress was not reset. Your record is still here.');return false;}
      drafts=next;state.days=[];state.logDate=todayISO();state.logMode='cards';state.cardIndex=0;loadDraftFor(state.logDate);
      lastUndo=null;clearCelebrations();leisureOpen=resetOpen=false;dashboardView='today';saveFeedback='Progress reset · your previous record is archived.';
      const ok=await finishProgressReset();render();toast(ok?'Fresh start. Your previous record is in History.':'Fresh start saved. Retry saving to finish the reset.');return true;
    }
    function resetProgressDialog(){confirmAction('Reset progress?','Start Life Level, habit levels, values, achievements and weekly progress at zero. Your saved days and unfinished entries are kept in a recoverable archive in History. Your habits and goals stay.','Reset progress',resetProgress);}
    function progressArchives(){
      const panel=make('details',null,'ledger-history');panel.id='ledger-progress-archives';panel.append(make('summary','Previous progress · '+(drafts.archives||[]).length+' archives'));
      for(const a of [...(drafts.archives||[])].reverse()){
        const record=make('details');record.append(make('summary','Before '+new Date(a.createdAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})+' · '+a.days.length+' saved days'));
        for(const d of a.days){const row=make('p',d.date?pretty(d.date):'Undated entry','ledger-help');row.append(make('span',' · '+Object.entries(d.units).filter(([,n])=>n>0).map(([h,n])=>label(h)+': '+fmt(n)).join(' · ')));if(d.note)row.append(make('span',' · '+d.note));record.append(row);}
        record.append(button('Restore this progress',()=>{const restored={...clone(drafts),...clone(a.drafts),archives:clone(drafts.archives||[])};delete restored.resetPending;const data={...payload(),days:a.days,drafts:restored};importData({size:JSON.stringify(data).length,text:async()=>JSON.stringify(data)});}));panel.append(record);
      }
      return panel;
    }
    async function setSeason(next){validate('season',next);if(blocked||busy)return false;busy=true;status();const ok=await write(SEASONKEY,JSON.stringify(next));busy=false;if(!ok){failed.delete(SEASONKEY);status();toast('Season date was not saved. Try again.');return false;}season=clone(next);SEASON_START=isoToNum(season.start);SEASON_END=isoToNum(season.end);clearCelebrations();saveFeedback='';render();toast('Season starts '+pretty(season.start)+'. Earlier days are kept.');return true;}
    function seasonDialog(){const dialog=make('dialog',null,'ledger-dialog');dialog.setAttribute('aria-labelledby','ledger-season-title');const heading=make('h2','Start a new season');heading.id='ledger-season-title';const form=make('form'),startLabel=make('label','Start date'),start=make('input'),endLabel=make('label','End date'),end=make('input'),error=make('p',null,'ledger-error');error.setAttribute('role','alert');start.type=end.type='date';start.required=end.required=true;start.value=numToISO(isoToNum(todayISO())+86400000);end.value=season.end<start.value?start.value.slice(0,4)+'-12-31':season.end;startLabel.append(start);endLabel.append(end);const actions=make('div',null,'ledger-actions'),submit=make('button','Start season','ledger-button');submit.type='submit';actions.append(button('Cancel',()=>dialog.close()),submit);form.append(startLabel,endLabel,error,actions);form.addEventListener('submit',async e=>{e.preventDefault();try{validate('season',{start:start.value,end:end.value});submit.disabled=true;if(await setSeason({start:start.value,end:end.value}))dialog.close();else error.textContent='Could not save the season. Try again.';}catch(err){error.textContent=err.message;}finally{submit.disabled=false;}});dialog.append(heading,make('p','Earlier days stay in Saved days and your backup. Only dates within the new season count toward its totals.'),form);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();}
    function parseBackup(o){if(Array.isArray(o))o={days:o};if(!plain(o)||o.app!==undefined&&o.app!=='life-ledger'||o.version!==undefined&&![1,2,3].includes(o.version))throw Error('Choose a Life Ledger backup.');const out={};for(const field of Object.keys(keys))if(Object.hasOwn(o,field))out[field]=clone(validate(field,o[field]));if(!out.days)throw Error('No saved days in this file.');return out;}
    function payload(){return {app:'life-ledger',version:3,exportedAt:new Date().toISOString(),days:state.days,goals:state.goals,model:userModel,metrics:state.metrics,season,drafts};}
    exportData=function(){remember();const data=blocked?{app:'life-ledger-recovery',version:1,records:boot.raw}:payload();const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download=blocked?'life-ledger-original-records.json':'life-ledger-'+todayISO()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Backup prepared. Save the file in Files or Downloads.');};
    importData=async function(file){if(busy)return;const ticket=++importTicket;try{if(file.size>10*1024*1024)throw Error('Choose a backup smaller than 10 MB.');const next=parseBackup(JSON.parse(await file.text()));if(ticket!==importTicket)return;confirmAction('Restore Life Ledger?',next.days.length+' saved days will replace this history. '+(next.drafts?'The backup also replaces unfinished drafts.':'Current unfinished drafts and season dates stay unless included in the backup.')+(blocked?' Keep a recovery backup before replacing unreadable records.':''),'Restore backup',async()=>{if(ticket!==importTicket||busy)return;const all={...clone(payload()),...next};blocked=false;busy=true;failed.clear();state.days=all.days;state.goals=all.goals;state.metrics=all.metrics;userModel=all.model;season=all.season;drafts=all.drafts;rebuildModel();SEASON_START=isoToNum(season.start);SEASON_END=isoToNum(season.end);lastUndo=null;clearCelebrations();saveFeedback='';state.logMode=drafts.mode;state.logDate=drafts.selected<=todayISO()?drafts.selected:todayISO();loadDraftFor(state.logDate);for(const [field,key]of Object.entries(keys))await write(key,JSON.stringify(all[field]));busy=false;render();toast(failed.size?'Restored in this tab. Retry saving or keep a backup.':'Backup restored on this device.');});}catch(err){toast(err.message||'Could not read this backup.');}};
    function pickImport(){const input=make('input');input.type='file';input.accept='.json,application/json';input.addEventListener('change',()=>{if(input.files?.[0])importData(input.files[0]);});input.click();}
    function removeMetric(id){const removed=state.metrics.find(m=>m.id===id);if(!removed)return;confirmAction('Delete this metric?','This removes the metric and its readings from this device. An Undo action follows.','Delete metric',async()=>{const next=state.metrics.filter(m=>m.id!==id);busy=true;status();const ok=await write(METRICKEY,JSON.stringify(next));busy=false;if(!ok){failed.delete(METRICKEY);status();toast('Metric was not deleted. Try again.');return;}state.metrics=next;render();toast('Metric deleted.','Undo',async()=>{if(state.metrics.some(m=>m.id===id)||busy)return;const restored=[...state.metrics,removed];busy=true;status();const saved=await write(METRICKEY,JSON.stringify(restored));busy=false;if(saved){state.metrics=restored;render();}else{failed.delete(METRICKEY);status();toast('Could not restore the metric. Keep a backup before closing.');}});});}
    function beginScreenReset(){
      if(blocked||busy)return;
      if(state.logDate!==todayISO()){remember();state.logDate=todayISO();loadDraftFor(state.logDate);}
      const slips=state.draftScreen.slips;
      if(!slips.length||slips.at(-1).recovered){
        if(slips.length>=100){toast('Today’s slip log is full.');return;}
        const prior=Object.keys({...Object.fromEntries(state.days.filter(d=>d.date).map(d=>[d.date,d])),...drafts.days}).filter(d=>d<=todayISO()).sort().reverse().map(d=>(drafts.days[d]||dayEntryFor(d))?.screen?.slips?.at(-1)).find(Boolean);
        slips.push({trigger:'',action:slips.at(-1)?.action||prior?.action||'task',recovered:false});remember();
      }
      leisureOpen=false;resetOpen=true;render();document.getElementById('screen-reset-action')?.focus();
    }
    function resetSheet(){
      if(!resetOpen)return;
      const date=state.logDate,last=state.draftScreen.slips.at(-1);
      if(date!==todayISO()||!last||last.recovered||state.levelInfo||state.achvQueue?.length){resetOpen=false;return;}
      const sheet=make('dialog',null,'ledger-dialog ledger-sheet');sheet.id='ledger-reset-sheet';sheet.setAttribute('aria-labelledby','screen-reset-title');
      const close=()=>{resetOpen=false;sheet.close();document.getElementById('ledger-quick-reset')?.focus();};
      const heading=make('h2','Take back the next 10 minutes');heading.id='screen-reset-title';
      sheet.append(heading,make('p','Close the feed. Put your phone out of reach. Choose one small action.','ledger-help'));
      const valid=()=>{if(blocked||busy)return false;if(state.logDate!==date||date!==todayISO()){resetOpen=false;checkDay();render();toast('A new day has started. Start a reset for today.');return false;}return true;};
      for(const [id,title,options,key]of [['screen-reset-action','My next action',resets,'action'],['screen-reset-trigger','What pulled me in? (optional)',triggers,'trigger']]){
        const label=make('label',title),select=make('select');select.id=id;
        for(const [value,text]of Object.entries(options)){const option=make('option',text);option.value=value;select.append(option);}select.value=last[key];
        select.addEventListener('change',()=>{if(valid()){last[key]=select.value;remember();}});label.append(select);sheet.append(label);
      }
      const done=button('I’m back',()=>{if(!valid())return;last.recovered=true;remember();resetOpen=false;render();toast('Reset recorded. Welcome back.');document.getElementById('ledger-quick-reset')?.focus();});done.id='screen-reset-done';done.classList.add('ledger-primary');
      sheet.append(done,button('Do this now · close',close),make('p','Your reset stays in your draft. Save day to log it.','ledger-help'));
      sheet.addEventListener('cancel',e=>{e.preventDefault();close();});app.append(sheet);sheet.showModal();
    }
    // Daily leisure is derived from saved check-ins, never an accumulating bank.
    let leisureInfoOpen=false,leisureHistoryOpen=false;
    const leisureRule=()=>DEFAULT_LEISURE;
    const leisureTarget=h=>HCFG[h].kind==='count'?1:(HCFG[h].def||1);
    const localISO=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const timerEnd=()=>Math.min(Date.now(),(drafts.leisureTimer?.startedAt||Date.now())+86400000);
    function timerMinutes(date){
      if(!drafts.leisureTimer)return 0;
      const start=new Date(date+'T00:00:00'),end=new Date(start);end.setDate(end.getDate()+1);
      return Math.max(0,Math.min(timerEnd(),end.getTime())-Math.max(drafts.leisureTimer.startedAt,start.getTime()))/60000;
    }
    // Split a session at local midnight. Elapsed wall time survives suspension and
    // reload; saving mid-session checkpoints it exactly once before continuing.
    function checkpointLeisureTimer(stop){
      if(!drafts.leisureTimer)return;
      const end=timerEnd(),started=drafts.leisureTimer.startedAt;
      for(let cursor=started;cursor<end;){
        const date=localISO(new Date(cursor)),boundary=new Date(date+'T00:00:00');boundary.setDate(boundary.getDate()+1);
        const until=Math.min(end,boundary.getTime()),entry=date===state.logDate?currentEntry():clone(drafts.days[date]||dayEntryFor(date)||{units:{}});
        entry.leisure={...emptyLeisure(),...entry.leisure};entry.leisure.screenMinutes=Math.min(1440,screenMinutes(entry.leisure)+(until-cursor)/60000);entry.leisure.screenConfirmed=false;entry.leisure.standalone=true;
        drafts.days[date]=entry;if(date===state.logDate)state.draftLeisure=clone(entry.leisure);cursor=until;
      }
      if(stop||Date.now()-started>=86400000)delete drafts.leisureTimer;else drafts.leisureTimer.startedAt=Math.max(started,end);
    }
    const screenMinutes=l=>l?.screenMinutes??l?.gamingMinutes??0;
    // Writes only what changed, so an idle page stays quiet between seconds.
    const putText=(el,v)=>{const t=el.firstChild;if(t&&t.nodeType===3&&!t.nextSibling){if(t.data!==v)t.data=v;}else if(el.textContent!==v)el.textContent=v;};
    const putAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
    function paintLeisureClock(){
      const usage=document.getElementById('leisure-usage'),clock=document.getElementById('leisure-clock');if(!usage||!clock)return;
      const used=screenMinutes(state.draftLeisure)+timerMinutes(state.logDate),remaining=60-used;
      const time=n=>{const seconds=Math.round(Math.abs(n)*60);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');};
      putText(usage,time(used)+' recorded · '+(remaining<=0?(remaining===0?'Daily limit reached':time(remaining)+' over the limit'):time(remaining)+' to the limit'));
      usage.classList.toggle('ledger-leisure-over',remaining<=0);
      const level=remaining<=0?'empty':remaining<=12?'low':'ready';
      for(const id of ['leisure-budget-meter','leisure-preview-meter']){const meter=document.getElementById(id);if(!meter)continue;if(meter.max!==60)meter.max=60;if(meter.value!==Math.max(0,remaining))meter.value=Math.max(0,remaining);if(meter.dataset.level!==level)meter.dataset.level=level;putAttr(meter,'aria-valuetext',time(Math.max(0,remaining))+' to the one-hour limit');}
      const preview=document.getElementById('leisure-preview-time'),meta=document.getElementById('leisure-preview-meta');
      if(preview)putText(preview,remaining<=0?(remaining===0?'Daily limit reached':time(remaining)+' over the limit'):time(remaining)+' to the limit');
      if(meta)putText(meta,time(used)+' min recorded · scrolling + gaming'+(drafts.leisureTimer?' · Timer running':state.draftLeisure?.screenConfirmed?' · Total confirmed':' · Total not confirmed'));
      const wrap=document.getElementById('leisure-wrap-up');if(wrap){const off=!drafts.leisureTimer||remaining>0||state.logDate!==todayISO();if(wrap.hidden!==off)wrap.hidden=off;const actions=document.getElementById('leisure-timer-actions');if(actions&&actions.hidden!==!off)actions.hidden=!off;if(clock.hidden!==!off)clock.hidden=!off;}
      const running=document.getElementById('ledger-running-timer');if(running)putText(running,remaining<=0&&state.logDate===todayISO()?'Time’s up · End session':'Screen-time timer running · Open');
      putText(clock,drafts.leisureTimer?'Timer running · keeps time while you leave this app.':state.draftLeisure?.screenConfirmed?'Total confirmed for this date.':'Confirm the full day’s scrolling and gaming total when you know it.');
    }
    function leisureMinutesDialog(){
      if(blocked||busy||drafts.leisureTimer)return;closeLeisure();
      const date=state.logDate,dialog=make('dialog',null,'ledger-dialog');dialog.setAttribute('aria-labelledby','leisure-minutes-title');
      const title=make('h2','Screen time · '+pretty(date));title.id='leisure-minutes-title';
      const form=make('form'),labelEl=make('label','Total scrolling + gaming minutes for this day'),input=make('input'),error=make('p',null,'ledger-error');error.setAttribute('role','alert');
      input.id='leisure-manual-minutes';input.type='number';input.inputMode='decimal';input.min='0';input.max='1440';input.step='any';input.required=true;input.value=screenMinutes(state.draftLeisure);labelEl.append(input);
      let submitted=false;const submit=make('button','Save total','ledger-button ledger-primary');submit.type='submit';form.append(labelEl,error,submit,button('Cancel',()=>dialog.close()));
      form.addEventListener('submit',e=>{e.preventDefault();const value=Number(input.value);if(!finite(value)||value>1440||input.value.trim()===''){error.textContent='Use a total from 0 to 1,440 minutes.';return;}if(blocked||busy||state.logDate!==date)return;state.draftLeisure={...state.draftLeisure,standalone:true,screenMinutes:value,screenConfirmed:true};delete state.draftLeisure.discernReceipt;remember();submitted=true;dialog.close();leisureOpen=true;saveHabit(timerOnly,0,false,false);});
      dialog.append(title,make('p','Include all scrolling and video games, including time outside the timer. Work, content creation and purposeful reading are excluded. This total is separate from No Social Media.','ledger-help'),form);
      dialog.addEventListener('close',()=>{dialog.remove();if(!submitted){openLeisure();document.getElementById('leisure-minutes')?.focus();}});document.body.append(dialog);dialog.showModal();input.focus();input.select();
    }
    function discernPanel(date,l){
      const B=window.DiscernBridge;if(!B)return null;
      const card=make('details',null,'ledger-screen-patterns');card.id='ledger-discern-bridge';
      card.append(make('summary','Discern · phone protection and usage'));
      const send=make('section',null,'ledger-discern-record');send.append(make('h4','Today’s phone allowance'));
      const label=make('label','Gaming / scrolling on other devices (minutes)'),input=make('input');input.type='number';input.inputMode='decimal';input.min='0';input.max='1440';input.step='any';input.value=drafts.discernOtherDeviceDate===date?drafts.discernOtherDeviceMinutes||0:0;label.append(input);send.append(label);
      const note=make('p',null,'ledger-help');send.append(note);
      const snapshot=()=>B.makeAllowance({date,allowanceMinutes:leisureRule().gaming,otherDeviceMinutes:Number(input.value),recordedTotalMinutes:l.screenConfirmed?screenMinutes(l):null});
      const paint=()=>{try{const p=snapshot();note.textContent=B.effectivePhoneBudget(p)+' phone minutes after other-device time · expires at midnight';}catch(err){note.textContent=err.message;}};
      input.addEventListener('change',()=>{if(blocked||busy)return;const n=Number(input.value);if(input.value.trim()===''||!finite(n)||n>1440){toast('Use 0–1,440 other-device minutes.');return;}drafts.discernOtherDeviceMinutes=n;drafts.discernOtherDeviceDate=date;remember();paint();});
      const actions=make('div',null,'ledger-actions'),open=make('a','Send allowance to Discern','ledger-button');open.href='discern://phone';
      open.addEventListener('click',e=>{try{if(blocked||busy||date!==todayISO()||input.value.trim()==='')throw Error('Choose today and enter other-device minutes first.');open.href=B.allowanceURL(snapshot());}catch(err){e.preventDefault();toast(err.message);}});
      const download=button('Export allowance file',()=>{try{if(blocked||busy||input.value.trim()==='')return;const p=snapshot(),url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'})),a=make('a');a.href=url;a.download='discern-allowance-'+date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(err){toast(err.message);}});
      open.setAttribute('aria-disabled',String(date!==todayISO()));download.disabled=date!==todayISO();actions.append(open,download);send.append(actions,detailsInfo('About the Discern allowance','Uses the current daily under-one-hour rule. Other-device minutes are entered separately: do not put a combined phone-and-gaming total in that field. Discern caps the combined allowance at 59 minutes. This is an explicit daily transfer, not background syncing; the native app must be installed for the link to open. File export works as a fallback.'));
      const receive=make('section',null,'ledger-discern-record');receive.append(make('h4','Return a confirmed usage report'));
      const text=make('textarea');text.setAttribute('aria-label','Paste Discern usage JSON');text.placeholder='Paste the usage copied from Discern';text.rows=3;
      const receiveActions=make('div',null,'ledger-actions'),file=make('input');file.type='file';file.accept='application/json,.json';file.hidden=true;
      receiveActions.append(button('Review pasted usage',()=>{try{reviewDiscernUsage(B.parseUsage(text.value));}catch(err){toast(err.message);}}),button('Import usage file',()=>file.click()));
      file.addEventListener('change',async()=>{const f=file.files?.[0];file.value='';if(!f)return;try{if(f.size>8192)throw Error('Choose a report smaller than 8 KB.');reviewDiscernUsage(B.parseUsage(await f.text()));}catch(err){toast(err.message);}});
      const paste=button('Paste usage from Discern',async()=>{try{if(blocked||busy)return;if(!navigator.clipboard?.readText)throw Error('Clipboard access is unavailable. Import a file or use manual paste below.');reviewDiscernUsage(B.parseUsage(await navigator.clipboard.readText()));}catch(err){manualPaste.open=true;toast('Use file import or paste the copied report below.');}});
      const normalActions=make('div',null,'ledger-actions');normalActions.append(paste,button('Import usage file',()=>file.click()));
      const manualPaste=make('details',null,'ledger-discern-paste ledger-screen-patterns');manualPaste.append(make('summary','Paste the copied report manually'),text,receiveActions.firstChild);
      receive.append(normalActions,file,manualPaste,make('p','Review phone and other-device minutes together, then Save day. A new report replaces the date’s total.','ledger-help'),detailsInfo('About confirmed usage','Exact iOS usage stays in Discern’s private native report. You enter the number shown there and add other-device time once. This local, user-confirmed transfer does not automatically read or sync your phone.'));

      if(l.discernReceipt)receive.append(make('p','Last transfer: '+fmt(l.discernReceipt.phoneMinutes)+' phone + '+fmt(l.discernReceipt.otherDeviceMinutes)+' other-device minutes · user-confirmed Discern report','ledger-help'));
      card.append(send,receive);paint();return card;
    }
    function reviewDiscernUsage(report){
      if(blocked||busy)return;
      if(drafts.leisureTimer){toast('Stop the screen-time timer before importing a combined total.');return;}
      const existing=(drafts.days[report.date]||dayEntryFor(report.date))?.leisure;
      if(existing?.discernReceipt?.id===report.id||state.logDate===report.date&&state.draftLeisure?.discernReceipt?.id===report.id){toast('This report is already in your record or draft.');return;}
      closeLeisure();
      const dialog=make('dialog',null,'ledger-dialog');dialog.setAttribute('aria-labelledby','discern-review-title');const title=make('h2','Review Discern usage');title.id='discern-review-title';
      dialog.append(title,make('p',pretty(report.date)+' · '+fmt(report.phoneMinutes)+' phone + '+fmt(report.otherDeviceMinutes)+' other-device = '+fmt(report.totalMinutes)+' minutes'),make('p','User-confirmed native report'+(report.emergencyReleased?' · emergency release was used':''),'ledger-help'),make('p','This replaces the combined screen total for this date. It does not add minutes a second time. Save day afterwards to record progress.','ledger-help'));
      const actions=make('div',null,'ledger-actions');actions.append(button('Cancel',()=>dialog.close()),button('Use this total',()=>{
        if(blocked||busy||drafts.leisureTimer)return;
        if(state.logDate!==report.date&&!selectDate(report.date))return;
        state.draftLeisure={...emptyLeisure(),...state.draftLeisure,standalone:true,screenMinutes:report.totalMinutes,screenConfirmed:true,discernReceipt:{id:report.id,date:report.date,generatedAt:report.generatedAt,phoneMinutes:report.phoneMinutes,otherDeviceMinutes:report.otherDeviceMinutes,source:report.source,observedThresholdLowerBound:report.observedThresholdLowerBound,emergencyReleased:report.emergencyReleased}};
        remember();dialog.close();render();toast('Combined total added to your draft. Save day to record it.');
      }));dialog.append(actions);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
    }
    function leisurePanel(){
      const date=state.logDate,l=state.draftLeisure||emptyLeisure(),today=date===todayISO(),panel=make('section',null,'ledger-screen ledger-leisure');panel.id='ledger-leisure';panel.setAttribute('aria-labelledby','ledger-leisure-title');
      const header=make('div',null,'ledger-screen-heading'),title=make('h3','Screen Time');title.id='ledger-leisure-title';header.append(title,detailsInfo('About screen time','A manual total of scrolling and video games combined. The timer tracks only sessions you start; it cannot read your phone’s Screen Time or block apps. The timer is independent of No Social Media. Legacy gaming records stay preserved and are not assumed to be total screen time.'));panel.append(header);
      const meter=make('progress',null,'ledger-time-meter');meter.id='leisure-budget-meter';meter.max=60;meter.value=60;meter.setAttribute('aria-label','Screen time left to the one-hour limit');panel.append(meter);
      const usage=make('p',null,'ledger-leisure-progress');usage.id='leisure-usage';const clock=make('p',null,'ledger-help');clock.id='leisure-clock';panel.append(usage,clock);
      if(!l.screenConfirmed&&l.gamingMinutes>0)panel.append(make('p','Earlier gaming record: '+fmt(l.gamingMinutes)+' min. Confirm a combined total to include scrolling.','ledger-help'));
      const wrap=make('section',null,'ledger-wrap-up');wrap.id='leisure-wrap-up';wrap.hidden=true;
      const end=button('End session',()=>{if(blocked||busy||!drafts.leisureTimer)return;checkpointLeisureTimer(true);remember();render();toast('Session ended. Confirm the day’s total when you know it.');});end.id='leisure-end-session';
      const extra=button('Review total',()=>{if(blocked||busy)return;checkpointLeisureTimer(true);remember();render();leisureMinutesDialog();});extra.id='leisure-log-extra';wrap.append(make('h4','Time’s up'),make('p','The timer keeps counting until you stop it. Record extra time honestly; your earlier progress stays earned.','ledger-help'),end,extra);panel.append(wrap);
      const actions=make('div',null,'ledger-actions');actions.id='leisure-timer-actions';
      if(drafts.leisureTimer)actions.append(button('Stop screen-time timer',()=>{if(blocked||busy)return;checkpointLeisureTimer(true);remember();render();toast('Session minutes kept in your draft.');}));
      else if(today)actions.append(button('Start screen-time timer',()=>{if(blocked||busy||drafts.leisureTimer)return;if(date!==todayISO()||state.logDate!==date){checkDay();return;}remember();state.draftLeisure={...l,standalone:true,screenMinutes:screenMinutes(l),screenConfirmed:false};drafts.leisureTimer={startedAt:Date.now()};remember();render();}));
      const manual=button('Confirm or edit total',leisureMinutesDialog);manual.id='leisure-minutes';manual.disabled=!!drafts.leisureTimer;actions.append(manual);panel.append(actions);
      const bridge=discernPanel(date,l);if(bridge)panel.append(bridge);
      if(!today)panel.append(make('p',pretty(date)+' · Historical daily total','ledger-help'));
      const history=make('details',null,'ledger-screen-patterns');history.open=leisureHistoryOpen;history.addEventListener('toggle',()=>leisureHistoryOpen=history.open);history.append(make('summary','Last seven days · recorded screen time'));
      const rows=make('ul');for(let i=6;i>=0;i--){const day=R.addDays(date,-i),entry=day===date?{leisure:l}:(drafts.days[day]||dayEntryFor(day)),prior=entry?.leisure;rows.append(make('li',fmtDay(day)+' · '+(prior?.screenConfirmed?fmt(prior.screenMinutes)+' min total':prior?.gamingMinutes>0?fmt(prior.gamingMinutes)+' min gaming · total unknown':'Total not recorded')));}history.append(rows);panel.append(history);return panel;
    }
    function closeLeisure(){leisureOpen=false;document.getElementById('ledger-leisure-sheet')?.close();}
    function openLeisure(){if(blocked||busy)return;leisureOpen=true;render();document.getElementById('ledger-leisure-close')?.focus();}
    function setDashboardView(view,restore=false){
      if(blocked||busy||!['today','timeline','progress','achievements','history','settings'].includes(view))return;
      if(view==='settings'&&dashboardView!=='settings')settingsReturn=dashboardView;
      dashboardPlaces.set(dashboardView,window.scrollY||0);const visit=++dashboardVisit;
      remember();dashboardView=view;leisureOpen=false;
      if(view==='history')historyOpen=true;
      if(view==='today'&&state.logDate!==todayISO()){state.logDate=todayISO();loadDraftFor(state.logDate);}
      render();const y=restore?(dashboardPlaces.get(view)||0):0,navId=view==='history'?'ledger-history-heading':view==='settings'?'suite-settings-title':'ledger-nav-'+view;
      window.scrollTo({top:y,behavior:'instant'});document.getElementById(navId)?.focus({preventScroll:true});
      if(restore&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(visit===dashboardVisit&&dashboardView===view&&document.activeElement===document.getElementById(navId))window.scrollTo({top:y,behavior:'instant'});
      }));
    }
    function personalRewards(data){return Rewards.view(drafts.rewards||[],data.life,R.lifeCost);}
    async function writePersonalRewards(rows){
      if(blocked||busy)return false;Rewards.validate(rows);
      const base=R.stable(drafts.rewards||[]);remember();busy=true;status();await Promise.all([...pending.values()]);if(failed.size||conflicts.size||R.stable(drafts.rewards||[])!==base){busy=false;status();toast('Save or review the latest changes before editing rewards.');return false;}
      const next={...clone(drafts),rewards:clone(rows)};validate('drafts',next);
      const ok=await write(DRAFTKEY,JSON.stringify(next));busy=false;
      if(!ok){failed.delete(DRAFTKEY);status();toast('Reward change was not saved. Try again; your existing record is kept.');return false;}
      render();return true;
    }
    async function savePersonalReward(input,id){
      if(!Rewards||blocked||busy)return false;const rows=drafts.rewards||[],existing=id?rows.find(r=>r.id===id):null;
      if(id&&!existing)throw Error('This reward could not be found.');
      const reward=Rewards.plan(input,compute(state.days,state.goals).life,new Date().toISOString(),crypto.randomUUID(),existing);
      const next=existing?rows.map(r=>r.id===id?reward:r):rows.concat(reward);
      return writePersonalRewards(next);
    }
    async function enjoyPersonalReward(id){
      if(!Rewards||blocked||busy)return false;
      try{const raw=window.storage?.get?(await window.storage.get(KEY))?.value??null:localStorage.getItem(KEY),latest=raw===null?[]:validate('days',JSON.parse(raw));if(R.stable(latest)!==R.stable(state.days)){toast('Saved progress changed in another window. Reload before recording this reward.');return false;}}
      catch{toast('Saved progress could not be checked. Your reward is still available.');return false;}
      const next=Rewards.enjoy(drafts.rewards||[],id,compute(state.days,state.goals).life,new Date().toISOString());
      const ok=await writePersonalRewards(next);if(ok)toast('Reward recorded as enjoyed.');return ok;
    }
    function rewardEdges(image){try{const n=16,c=document.createElement('canvas');c.width=n+2;c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),w=image.naturalWidth,h=image.naturalHeight,e=Math.max(1,Math.round(Math.min(w,h)*.01));
      x.drawImage(image,0,0,e,h,0,0,1,n);x.drawImage(image,w-e,0,e,h,1,0,1,n);x.drawImage(image,0,0,w,e,2,0,n,1);x.drawImage(image,0,h-e,w,e,2,1,n,1);
      const d=x.getImageData(0,0,n+2,n).data,px=(i,j)=>{const o=(j*(n+2)+i)*4;return 'rgb('+d[o]+' '+d[o+1]+' '+d[o+2]+')';},line=(dir,f)=>'linear-gradient('+dir+','+Array.from({length:n},(_,k)=>f(k)).join(',')+')';
      return {side:line('to bottom',k=>px(0,k))+' left/50.5% 100% no-repeat,'+line('to bottom',k=>px(1,k))+' right/50.5% 100% no-repeat',band:line('to right',k=>px(2+k,0))+' top/100% 50.5% no-repeat,'+line('to right',k=>px(2+k,1))+' bottom/100% 50.5% no-repeat'};}catch{return null;}}
    function rewardFill(frame){const r=Number(frame.dataset.ratio),w=frame.clientWidth,h=frame.clientHeight;if(!r)return;frame.dataset.fill=(w&&h?w/h:1.6)>r?'side':'band';}
    var rewardResizeWired=false;
    function rewardPhoto(r){const frame=make('div',null,'ledger-reward-frame'),image=make('img',null,'ledger-reward-photo');
      if(!rewardResizeWired){rewardResizeWired=true;window.addEventListener('resize',()=>document.querySelectorAll('.ledger-reward-frame[data-ratio]').forEach(rewardFill),{passive:true});}
      const fit=()=>{if(!image.naturalWidth||!image.naturalHeight)return;const ratio=image.naturalWidth/image.naturalHeight;frame.dataset.ratio=String(ratio);frame.style.setProperty('--reward-ratio',String(ratio));const edges=rewardEdges(image);if(edges){frame.style.setProperty('--reward-fill-side',edges.side);frame.style.setProperty('--reward-fill-band',edges.band);}requestAnimationFrame(()=>rewardFill(frame));};image.addEventListener('load',fit);image.src=r.photo;image.alt='';image.decoding='async';if(image.complete)fit();frame.append(image);return frame;}
    async function resizeRewardPhoto(file){
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Choose a JPEG, PNG or WebP photo under 8 MB.');
      const source=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('This photo could not be read. Try another photo.'));reader.readAsDataURL(file);}),image=new Image();
      await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('This photo could not be opened. Try a JPEG.'));image.src=source;});
        const canvas=document.createElement('canvas'),scale=Math.min(1,480/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#efeae3';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
        for(const quality of [.8,.65,.5,.35,.2]){const photo=canvas.toDataURL('image/jpeg',quality);if(photo.length<=40000)return photo;}
        throw Error('This photo has too much detail. Try cropping it first.');
    }
    function personalRewardDialog(id){
      const existing=(drafts.rewards||[]).find(r=>r.id===id),life=compute(state.days,state.goals).life;
      const dialog=make('dialog',null,'ledger-dialog ledger-personal-editor');dialog.setAttribute('aria-labelledby','ledger-personal-title');
      const title=make('h2',existing?'Edit your reward':'Plan something to look forward to');title.id='ledger-personal-title';
      const form=make('form'),rewardLabel=make('label','Reward'),reward=make('input'),levelLabel=make('label','Life Level'),level=make('input'),error=make('p',null,'ledger-error');error.setAttribute('role','alert');
      reward.required=true;reward.maxLength=120;reward.placeholder='A new book, a meal out, a day trip…';reward.value=existing?.title||'';level.type='number';level.required=true;level.min=life.level+1;level.max=10000;level.step=1;level.value=existing?.target||life.level+1;
      let photo=existing?.photo||'',photoTicket=0,preparingPhoto=false;
      const photoLabel=make('label','Reward photo (optional)'),photoInput=make('input'),preview=make('div',null,'ledger-reward-photo-preview');photoInput.type='file';photoInput.accept='image/jpeg,image/png,image/webp';photoLabel.append(photoInput);
      const showPhoto=()=>{preview.replaceChildren();if(photo){preview.append(rewardPhoto({photo}),button('Remove photo',()=>{photoTicket++;preparingPhoto=false;submit.disabled=false;error.textContent='';photo='';photoInput.value='';showPhoto();}));}};showPhoto();
      photoInput.addEventListener('change',async()=>{const file=photoInput.files[0],ticket=++photoTicket;if(!file)return;preparingPhoto=true;submit.disabled=true;error.textContent='Preparing photo…';try{const next=await resizeRewardPhoto(file);if(ticket===photoTicket){photo=next;showPhoto();error.textContent='';}}catch(err){if(ticket===photoTicket)error.textContent=err.message;}finally{if(ticket===photoTicket){preparingPhoto=false;submit.disabled=false;}}});
      rewardLabel.append(reward);levelLabel.append(level);const submit=make('button','Save reward','ledger-button');submit.type='submit';
      const actions=make('div',null,'ledger-actions');actions.append(button('Cancel',()=>dialog.close()),submit);form.append(rewardLabel,levelLabel,photoLabel,preview,make('p','Your saved Life Level is '+life.level+'. Choose a future level.','ledger-help'),error,actions);
      form.addEventListener('submit',async e=>{e.preventDefault();if(preparingPhoto)return;submit.disabled=true;try{if(await savePersonalReward({title:reward.value,target:level.value,photo},id))dialog.close();else error.textContent='Could not save this reward. Your entries are still here; try again.';}catch(err){error.textContent=err.message;}finally{submit.disabled=false;}});
      dialog.append(title,form,detailsInfo('About personal rewards','Pick a reward you would genuinely enjoy and a reachable milestone. Rewards use saved Life Level XP only. They do not award extra XP, change habit goals, make purchases or extend your screen allowance. Mark enjoyed only after you have taken the reward. Editing saved activity recalculates availability; enjoyed rewards stay recorded. A progress reset archives rewards with the old record.'));
      dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();reward.focus();
    }
    function viewPersonalRewards(){setDashboardView('progress');document.getElementById('ledger-personal-rewards')?.scrollIntoView({block:'start'});}
    function personalRewardsPanel(data,compact=false){
      if(!Rewards)return null;const rewardData=personalRewards(data),panel=make('section',null,'panel ledger-personal-rewards');panel.id=compact?'ledger-reward-preview':'ledger-personal-rewards';
      const heading=make('div',null,'ledger-personal-heading');heading.append(make('h2',compact?'Your next reward':'Rewards to look forward to'),detailsInfo('How rewards work','Plan a reward at a future Life Level. Only saved XP counts; drafts do not unlock rewards. There is no missed-day penalty or extra XP for claiming. Rewards and their enjoyed dates are included in your existing backup.'));panel.append(heading);
      const shown=compact?(rewardData.next?[rewardData.next]:[]):rewardData.pending;
      for(const r of shown){const card=make('article',null,'ledger-personal-record');card.dataset.rewardId=r.id;if(r.photo)card.append(rewardPhoto(r));const head=make('div',null,'ledger-personal-heading');head.append(make('h3',r.title),make('span','Life Level '+r.target,'ledger-personal-level'));card.append(head,make('p',r.ready?'Ready to enjoy':fmt(r.remaining)+' XP to this reward','ledger-personal-state'));
        const meter=make('progress');meter.max=1;meter.value=r.progress;meter.setAttribute('aria-label','Progress toward '+r.title);card.append(meter);
        const actions=make('div',null,'ledger-personal-actions');if(compact)actions.append(button(r.ready?'View your earned reward':'View rewards',viewPersonalRewards));else{
          if(r.ready)actions.append(button('Mark enjoyed',()=>confirmAction('Enjoyed this reward?',r.title+' · Life Level '+r.target+'. This records the reward without changing your XP.','Mark enjoyed',async()=>{try{await enjoyPersonalReward(r.id);}catch(err){toast(err.message);}})));
          else actions.append(button('Edit reward',()=>personalRewardDialog(r.id)));
          const remove=button('Remove',()=>confirmAction('Remove this reward?',r.title+' will be removed. Your saved activity and XP stay.','Remove reward',()=>writePersonalRewards((drafts.rewards||[]).filter(old=>old.id!==r.id))));remove.classList.add('ledger-personal-secondary');actions.append(remove);
        }card.append(actions);panel.append(card);
      }
      if(!shown.length)panel.append(make('p',compact?'Give your next milestone something personal to look forward to.':'Choose a reward you would enjoy, then tie it to a future Life Level.','ledger-help'));
      if(!compact||!shown.length)panel.append(button('Plan a reward',()=>personalRewardDialog()));
      if(!compact&&rewardData.enjoyed.length){const history=make('details',null,'ledger-personal-history');history.append(make('summary','Rewards enjoyed · '+rewardData.enjoyed.length));for(const r of rewardData.enjoyed){const card=make('article',null,'ledger-personal-record');if(r.photo)card.append(rewardPhoto(r));card.append(make('h3',r.title),make('p','Life Level '+r.target+' · Enjoyed '+new Date(r.claimedAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}),'ledger-help'));history.append(card);}panel.append(history);}
      return panel;
    }

    function habitAwards(){return [['First Book','Read',HCFG.Read?.chunk||250],['Library Card','Read',(HCFG.Read?.chunk||250)*3],['On the Record','YouTube Strategy',10],['Content Engine','YouTube Strategy',40],['Ten Sessions In','Run / Work Out',10],['Iron Forged','Run / Work Out',50],['Stocked','Supplements',30],['Well Rested','Sleep',100],['Deep Worker','Chambers Wealth',25],['30 Days Without Social Media','No Social Media',30],['A Hundred Days Away','No Social Media',100],['Prepared Mind','Prep For Next Day',30],['House in Order','Household Chore',50],['Money Minder','Money Check-In',20],['With Hudson','Walk Hud',25],['Well Spoken','Communication Drill',25],['Master Communicator','Communication Drill',75],
      ...extendedMilestones.map(([name,h,target])=>[name,h,target]),...priorityMilestones.flatMap(([h,,,list])=>list.map(([target,name])=>[name,h,target]))];}
    function awardRows(data,earned){
      const claimed=new Set(earned.map(a=>a.name)),history=h=>data.days.filter(d=>d.date).map(d=>({date:d.date,amount:d.units[h]||0}));
      const rows=[],add=(name,current,target,unit,events)=>{if(!ACHV.some(a=>a.name===name))return;rows.push({name,current,target,unit,history:events,earned:claimed.has(name)});};
      for(const [name,h,target]of habitAwards())if(HABITS.includes(h))add(name,data.habit[h].total,target,HCFG[h].unit,history(h));
      const saved=earnedDays(data),days=saved.map(d=>({date:d.date,amount:1})),notes=data.days.filter(d=>d.note?.trim()).map(d=>({date:d.date,amount:1}));
      for(const [name,target]of [['Season Opens',1],['Locked In',7],['Habit Formed',30],['Centurion',100],['Finding Your Rhythm',3],['Ahead of Pace',3],['Half-Year of Check-ins',180],['A Year in the Ledger',365]])add(name,saved.length,target,'saved days',days);
      for(const [name,target]of [['First Reflection',1],['Pages of Your Own',7]])add(name,notes.length,target,'notes',notes);
      const xp=data.days.map(d=>({date:d.date,amount:Object.keys(data.habit).filter(h=>h!==R.REMOVED).reduce((sum,h)=>sum+(d.units[h]||0)/R.xpUnit(data.habit[h].cfg)*100,0)}));
      for(const [name,level]of [['Double Digits',10],['Quarter Master',25],['Halfway Hero',50],['Closing In',75],['Maxed Out',99]])add(name,data.life.xp,level*R.lifeCost,'XP',xp);
      for(const p of data.pillars)if(p.habits.length)add(p.title+' Adept',p.level,50,'levels',[]);
      rows.push({name:'Life Level '+(data.life.level+1),current:data.life.xp,target:(data.life.level+1)*R.lifeCost,unit:'XP',history:xp});
      return rows;
    }
    function achievementTrackers(data,earned){return R.projectMilestones(awardRows(data,earned),todayISO());}
    // The date the saved record first reached the target. Unknown when undated entries carried it over.
    function earnedDates(rows){
      const dates=new Map();
      for(const t of rows){if(!t.earned||t.unit==='XP'||t.unit==='levels')continue;let sum=0;
        for(const row of [...t.history].sort((a,b)=>a.date.localeCompare(b.date))){sum+=Number(row.amount)||0;if(sum>=t.target){dates.set(t.name,row.date);break;}}}
      return dates;
    }
    // Badges are vector artwork: the frame says what kind of award it is, the colour is its value,
    // the metal and marks are its tier, and the picture is the habit. An unearned badge fills with
    // light as the record approaches it. Colour is never the only cue; each card states it in words.
    const TIERS=['','Bronze','Silver','Gold','Prism'];
    const AWARD_ART={
      book:'<path d="M8 9c6-2 10 0 16 3 6-3 10-5 16-3v25c-6-2-10 0-16 3-6-3-10-5-16-3Z"/><path d="M24 12v25M12 15l7 2m-7 4 7 2m10-6 7-2m-7 8 7-2"/>',
      strength:'<path d="M12 18v12m5-16v20m14-20v20m5-16v12M17 24h14M8 21v6m32-6v6"/>',
      moon:'<path d="M31 9a16 16 0 1 0 8 25A16 16 0 0 1 31 9Z"/><path d="m35 12 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
      voice:'<rect x="18" y="7" width="12" height="23" rx="6"/><path d="M13 23a11 11 0 0 0 22 0M24 34v7m-6 0h12"/>',
      home:'<path d="m7 22 17-14 17 14M12 19v20h24V19M20 39V27h8v12"/>',
      star:'<path d="m24 6 5.5 11 12 1.8-8.8 8.6 2.1 12.1L24 33.8l-10.8 5.7 2.1-12.1-8.8-8.6 12-1.8Z"/>',
      calendar:'<rect x="9" y="12" width="30" height="28" rx="4"/><path d="M16 8v8m16-8v8M9 22h30m-23 9 5 5 11-11"/>',
      peak:'<path d="m6 38 12-21 6 10 7-17 11 28ZM15 23l3 3 3-3m7-6 3 3 3-3"/>',
      pen:'<path d="m12 31-3 9 9-3L38 17l-6-6ZM27 16l6 6M13 31l5 6"/>',
      pill:'<rect x="4" y="16" width="40" height="16" rx="8" transform="rotate(-45 24 24)"/><path d="m18 18 12 12M12 27l6-6"/>',
      calm:'<path d="M24 11c6 6 7 14 0 23-7-9-6-17 0-23Z"/><path d="M13 18c-1 8 3 14 11 16 8-2 12-8 11-16M6 25c2 7 9 11 18 9 9 2 16-2 18-9M14 40h20"/>',
      camera:'<rect x="6" y="14" width="26" height="21" rx="4"/><path d="m32 22 10-6v17l-10-6ZM16 20v9l7-4.5Z"/>',
      practice:'<rect x="7" y="15" width="34" height="23" rx="4"/><path d="M18 15v-4h12v4M7 25h34M22 25v4h4v-4"/>',
      coin:'<circle cx="24" cy="24" r="16"/><path d="M29 18c-2-3-10-3-10 1 0 5 10 3 10 8 0 4-8 4-11 1M24 13v22"/>',
      offline:'<rect x="15" y="6" width="18" height="36" rx="4"/><path d="M22 36h4M8 40 40 8"/>',
      paw:'<path d="M24 24c6 0 11 6 10 11-1 4-6 2-10 2s-9 2-10-2c-1-5 4-11 10-11Z"/><ellipse cx="11" cy="22" rx="3" ry="4.5"/><ellipse cx="19" cy="13" rx="3.2" ry="5"/><ellipse cx="29" cy="13" rx="3.2" ry="5"/><ellipse cx="37" cy="22" rx="3" ry="4.5"/>',
      heart:'<path d="M24 39C8 28 7 19 11 14c4-4 10-3 13 3 3-6 9-7 13-3 4 5 3 14-13 25Z"/><path d="m24 20 1.5 3.5L29 25l-3.5 1.5L24 30l-1.5-3.5L19 25l3.5-1.5Z"/>',
      target:'<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="2"/><path d="M24 4v6m0 28v6M4 24h6m28 0h6"/>',
      back:'<path d="M12 18a15 15 0 1 1-2 12M12 8v10h10"/><path d="M24 17v8l5 4"/>',
      five:'<circle cx="24" cy="9" r="4"/><circle cx="39" cy="20" r="4"/><circle cx="33" cy="38" r="4"/><circle cx="15" cy="38" r="4"/><circle cx="9" cy="20" r="4"/><path d="m28 11 8 6m2 7-4 10m-5 4H19m-5-4-4-10m2-7 8-6"/>',
      health:'<path d="M24 39C8 28 7 19 11 14c4-4 10-3 13 3 3-6 9-7 13-3 4 5 3 14-13 25Z"/><path d="M8 25h9l3-6 5 11 3-5h12"/>',
      growth:'<path d="M12 33C6 16 26 11 37 9c0 18-5 30-20 27M11 40l20-23M20 31v-9m0 9h9"/>',
      shield:'<path d="M24 6 39 12v11c0 10-7 15-15 19-8-4-15-9-15-19V12ZM17 24l5 5 9-10"/>'
    };
    const HABIT_ART={'Read':'book','Run / Work Out':'strength','Supplements':'pill','Meditation':'calm','Sleep':'moon','YouTube Strategy':'camera','Communication Drill':'voice','Chambers Wealth':'practice','LinkedIn Strategy':'practice','Prep For Next Day':'moon','Household Chore':'home','Money Check-In':'coin','No Social Media':'offline','Walk Hud':'paw','August’s Development':'heart'};
    const VALUE_ART={HEALTH:'health',GROWTH:'growth',WEALTH:'coin',DISCIPLINE:'shield',CONNECTION:'heart'};
    const NAMED_ART={'First Reflection':'pen','Pages of Your Own':'pen','On Target':'target','Strong Week':'target','Four Weeks Running':'target','A Season of Showing Up':'target','Clean Sweep':'target','Welcome Back':'back','Five for Five':'five','Renaissance Soul':'five','In Balance':'five','Perfect Day':'star'};
    const awardMeta=new Map();
    function awardInfo(a){
      if(awardMeta.has(a.name))return awardMeta.get(a.name);
      const row=habitAwards().find(([name])=>name===a.name),habit=row?.[1]||'',pages=habit==='Read'||habit==='Meditation';
      const pillar=PILLARS.find(p=>a.name===p.title+' Adept'||a.name===p.title+': First Step'),saved={'Locked In':1,'Habit Formed':2,'Centurion':3,'Half-Year of Check-ins':4,'A Year in the Ledger':4,'Quarter Master':2,'Halfway Hero':3,'Closing In':4,'Maxed Out':4,'Streak Keeper':2,'Perfect Day':3,'Renaissance Soul':4,'In Balance':4,'Five for Five':2,'Pages of Your Own':2}[a.name];
      const n=row?.[2]||0,scale=habit==='Read'?[250,1000,2500]:habit==='Meditation'?[60,300,1000]:[10,40,100];
      const tier=a.tier||saved||(row?n<=scale[0]?1:n<=scale[1]?2:n<=scale[2]?3:4:/ Adept$/.test(a.name)?3:1);
      const value=pillar?.key||(habit&&(HABIT_PILLAR[habit]?.key||DEFAULT_PILLARS.find(p=>p.habits.includes(habit))?.key))||'';
      const info={habit,target:n,tier,value,art:NAMED_ART[a.name]||HABIT_ART[habit]||(pillar&&VALUE_ART[pillar.key])||(a.cat==='Consistency'?'calendar':a.cat==='Mastery'?'peak':'star')};
      awardMeta.set(a.name,info);return info;
    }
    const AWARD_FRAME={Milestones:'M60 8 105 34V86L60 112 15 86V34Z',Mastery:'M60 6 105 22V62C105 88 84 104 60 114 36 104 15 88 15 62V22Z',Consistency:'M60 8a52 52 0 1 1 0 104a52 52 0 1 1 0-104Z',Legendary:'M60 4 75 23 99 21 97 45 116 60 97 75 99 99 75 97 60 116 45 97 21 99 23 75 4 60 23 45 21 21 45 23Z'};
    let badgeSerial=0;
    function achievementBadge(a,unlocked=false,fraction=0){
      const {tier,value,art}=awardInfo(a),frame=AWARD_FRAME[a.cat]||AWARD_FRAME.Milestones,id='award-'+(++badgeSerial),fill=Math.max(0,Math.min(1,fraction||0)),level=112-104*fill;
      const badge=make('span',null,'ledger-achievement-badge');Object.assign(badge.dataset,{category:a.cat,unlocked:String(unlocked),tier:String(tier),value});badge.setAttribute('aria-hidden','true');
      const wedge=[0,1,2,3,4,5].map(i=>{const p=n=>(60+80*Math.sin(n*Math.PI/3)).toFixed(1)+' '+(60-80*Math.cos(n*Math.PI/3)).toFixed(1);return '<path class="award-facet" d="M60 60 '+p(i)+' '+p(i+1)+'Z" opacity="'+[.2,.05,.13,.02,.09,.16][i]+'"/>';}).join('');
      const wing=side=>'<g transform="'+(side<0?'translate(120 0) scale(-1 1)':'')+'"><path d="M14 100C-2 84-4 58 6 38"/>'+[[2,46,-20],[0,60,-5],[1,74,12],[7,88,30]].map(([x,y,r])=>'<ellipse cx="'+(x-3)+'" cy="'+y+'" rx="3.2" ry="7" transform="rotate('+(r-28)+' '+(x-3)+' '+y+')"/>').join('')+'</g>';
      const ornaments=(tier>=3?'<g class="award-wings">'+wing(1)+wing(-1)+'</g>':'')+(tier>=4?'<path class="award-crown" d="M44 3 48-9 54-1 60-14 66-1 72-9 76 3Z"/>':'');
      const pips=Array.from({length:tier},(_,i)=>'<path class="award-pip" d="M'+(60+(i-(tier-1)/2)*11)+' 117l4 4.5-4 4.5-4-4.5Z"/>').join('');
      const inner='translate(60 60) scale(.83) translate(-60 -60)';
      badge.innerHTML='<svg viewBox="-12 -16 144 146" fill="none"><defs><linearGradient id="'+id+'m" x1="0" y1="0" x2="1" y2="1"><stop class="award-hi" offset="0"/><stop class="award-lo" offset=".45"/><stop class="award-hi" offset=".62"/><stop class="award-lo" offset="1"/></linearGradient><radialGradient id="'+id+'f" cx=".5" cy=".32" r=".75"><stop class="award-core" offset="0"/><stop class="award-deep" offset="1"/></radialGradient><clipPath id="'+id+'c"><path d="'+frame+'" transform="'+inner+'"/></clipPath></defs>'
        +(unlocked?ornaments:'')+'<path class="ledger-badge-body" d="'+frame+'"'+(unlocked?' style="fill:url(#'+id+'m)"':'')+'/>'
        +'<g clip-path="url(#'+id+'c)"><rect class="award-face" x="-10" y="-10" width="140" height="140"'+(unlocked?' style="fill:url(#'+id+'f)"':'')+'/>'+wedge
        +(!unlocked&&fill>0?'<rect class="award-charge" x="0" y="'+level.toFixed(1)+'" width="120" height="'+(120-level).toFixed(1)+'"/><path class="award-waterline" d="M0 '+level.toFixed(1)+'h120"/>':'')
        +(unlocked?'<rect class="award-shine" x="-60" y="-20" width="34" height="170" transform="rotate(20 60 60)"/>':'')+'</g>'
        +'<path class="ledger-badge-rim" d="'+frame+'" transform="'+inner+'"/><g class="ledger-badge-symbol" transform="translate(29.5 29) scale(1.27)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+AWARD_ART[art]+'</g>'+pips+'</svg>';
      return badge;
    }
    function featureHeading(title,award,fraction=0){
      const heading=make('div',null,'ledger-feature-heading'),copy=make('div',null,'ledger-feature-title'),art=make('div',null,'ledger-feature-art');
      copy.append(make('h2',title));art.append(achievementBadge(award,false,fraction));heading.append(copy,art);return heading;
    }
    function historyFeature(){
      const dates=[...new Set(state.days.filter(day=>day.date).map(day=>day.date))].sort(),count=dates.length,unfinished=Object.keys(drafts.days).length;
      const panel=make('section',null,'ledger-feature ledger-record-feature');panel.id='ledger-record-overview';panel.setAttribute('aria-label','Your saved record');
      const rail=make('div','Saved check-ins','ledger-feature-rail');panel.append(rail,featureHeading(count+' saved '+(count===1?'day':'days'),{name:'Season Opens',cat:'Consistency'}));
      const body=make('div',null,'ledger-feature-body');body.append(make('p',count?'Latest check-in · '+pretty(dates.at(-1)):'Start with a check-in. Your saved days will collect here.','ledger-feature-description'));
      if(unfinished)body.append(make('p',unfinished+' unfinished '+(unfinished===1?'check-in':'check-ins'),'ledger-feature-detail'));panel.append(body);
      const footer=make('div',null,'ledger-feature-footer'),browse=button(count?'Browse saved days':'Start a check-in',()=>{
        if(!count){setDashboardView('today',true);return;}
        historyOpen=true;const saved=document.getElementById('ledger-history');if(saved){saved.open=true;saved.scrollIntoView({block:'start',behavior:'instant'});saved.querySelector('summary')?.focus({preventScroll:true});}
      });browse.classList.add('ledger-feature-action');footer.append(browse,button('Backup and settings',()=>window.SuiteSettings?.open('backup')));panel.append(footer);return panel;
    }
    function chooseMilestone(name){
      if(blocked||busy)return;
      const data=compute(state.days,state.goals);
      if(!achievementTrackers(data,ACHV.filter(a=>a.test(data))).some(t=>t.name===name))return;
      drafts.milestoneName=name;write(DRAFTKEY,JSON.stringify(drafts));
    }
    // Awards tied to a retired habit can no longer be earned. Claimed ones stay in the collection.
    const retiredAwards={'Sleep':['Well Rested','Rest Adds Up','Recovery Reserve'],'LinkedIn Strategy':['Rainmaker','Pipeline Full','Momentum','Relentless','Triple Threat'],
      'No Social Media':['30 Days Without Social Media','A Hundred Days Away','A Week Away','Half a Year Unplugged'],
      'Chambers Wealth':['Deep Worker','Practice Rhythm','The Work Compounds','A Hundred Practice Days','A Practice Built Daily'],
      'YouTube Strategy':['On the Record','Content Engine','In Production','A Body of Work','Channel Builder','Triple Threat']};
    function collectionAwards(earned){
      const closed=new Set(Object.entries(retiredAwards).filter(([h])=>!HABITS.includes(h)).flatMap(([,names])=>names).concat(PILLARS.filter(p=>!p.habits.length).map(p=>p.title+' Adept'))),claimed=new Set(earned.map(a=>a.name));
      return ACHV.filter(a=>claimed.has(a.name)||!closed.has(a.name));
    }
    const AWARD_PREVIEW=4,openAwardGroups=new Set(),freshAwards=new Set();
    function achievementOverview(data,earned){
      const host=make('div',null,'ledger-achievements'),tracks=achievementTrackers(data,earned),automatic=!earned.length?tracks.find(t=>t.name==='Season Opens')||tracks[0]:tracks[0],next=tracks.find(t=>t.name===drafts.milestoneName)||automatic;
      const collection=make('div',null,'ledger-collection-summary');collection.append(make('strong',String(earned.length)),make('span','of '+collectionAwards(earned).length+' earned'));const collectionMeter=make('progress');collectionMeter.max=collectionAwards(earned).length;collectionMeter.value=earned.length;collectionMeter.setAttribute('aria-label','Achievement collection');collection.append(collectionMeter);
      if(next){
        const unit=n=>n===1&&next.unit!=='XP'?singular(next.unit):next.unit;
        const hero=make('section',null,'panel ledger-next-milestone ledger-feature');hero.id='ledger-next-milestone';hero.setAttribute('aria-label','Projected next milestone');
        const award=ACHV.find(a=>a.name===next.name)||{name:next.name,cat:'Mastery'},rail=make('div',null,'ledger-feature-rail');rail.append(make('span','Next milestone'),collection);hero.append(rail,make('p','Next milestone','ledger-milestone-kicker'),featureHeading(next.name,award,next.fraction));
        const copy=make('div',null,'ledger-milestone-copy ledger-feature-body');copy.append(make('p',fmt(next.remaining)+' '+unit(next.remaining)+' to go','ledger-milestone-remaining'));
        const meter=make('progress',null,'ledger-xp-meter');meter.max=next.target;meter.value=next.current;meter.setAttribute('aria-label',next.name+' progress');copy.append(meter,make('p',fmt(next.current)+' / '+fmt(next.target)+' '+unit(next.target)+' · '+Math.floor(next.fraction*100)+'%','ledger-milestone-total'));
        copy.append(make('p',next.date?'Around '+new Date(next.date+'T12:00:00').toLocaleDateString(undefined,{month:'long',day:'numeric',...(next.date.slice(0,4)!==todayISO().slice(0,4)?{year:'numeric'}:{})})+' at your recent pace.':'A projected date appears after three active dates.','ledger-milestone-estimate'));
        hero.append(copy);const actions=make('div',null,'ledger-milestone-actions ledger-feature-footer');const resume=button('Continue check-in',()=>setDashboardView('today'));resume.classList.add('ledger-feature-action');actions.append(resume);
        const choices=make('details',null,'ledger-milestone-choices');choices.append(make('summary','Choose milestone'));const choiceLabel=make('label','Work toward'),choice=make('select');choice.id='ledger-milestone-choice';choiceLabel.htmlFor=choice.id;
        for(const t of tracks){const option=make('option',t.name);option.value=t.name;choice.append(option);}choice.value=next.name;choice.addEventListener('change',()=>{chooseMilestone(choice.value);render();const d=document.querySelector('.ledger-milestone-choices');if(d)d.open=true;document.getElementById('ledger-milestone-choice')?.focus({preventScroll:true});});choices.append(choiceLabel,choice);actions.append(choices);hero.append(actions);
        rail.append(detailsInfo('How the milestone estimate works','Uses dated saved activity from the last 28 days, with at least three active dates and a minimum seven-day observation window. Remaining progress includes your saved lifetime totals. Unfinished entries, future dates and weekly catch-up do not invent dated activity. This is an estimate, not a deadline; it adjusts as your record changes.'));host.append(hero);
      }
      if(!next)host.append(collection);
      const overview=make('section',null,'ledger-achievement-overview');overview.setAttribute('aria-label','Achievement overview');const heading=make('div',null,'ledger-collection-heading');heading.append(make('h2','Your collection'),make('span','Tap a badge to explore','ledger-help'));overview.append(heading);
      const filters=make('div',null,'ledger-achievement-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter achievements');
      for(const [key,title]of [['all','All'],['earned','Earned'],['upcoming','Upcoming']]){const control=button(title,()=>{achievementFilter=key;render();document.getElementById('ledger-achievement-filter-'+key)?.focus({preventScroll:true});});control.id='ledger-achievement-filter-'+key;control.setAttribute('aria-pressed',String(achievementFilter===key));filters.append(control);}const collectionControls=make('div',null,'ledger-collection-controls');collectionControls.append(filters);overview.append(collectionControls);
      const categoryLabel=make('label','Category','ledger-category-label'),categorySelect=make('select');categorySelect.id='ledger-achievement-category';categoryLabel.htmlFor=categorySelect.id;
      for(const cat of ['all',...new Set(ACHV.map(a=>a.cat))]){const option=make('option',cat==='all'?'All categories':cat);option.value=cat;categorySelect.append(option);}categorySelect.value=achievementCategory;categorySelect.addEventListener('change',()=>{achievementCategory=categorySelect.value;render();document.getElementById('ledger-achievement-category')?.focus({preventScroll:true});});categoryLabel.append(categorySelect);collectionControls.append(categoryLabel);
      let count=0;const earnedNames=new Set(earned.map(a=>a.name)),dates=earnedDates(awardRows(data,earned));
      for(const category of [...new Set(ACHV.map(a=>a.cat))]){
        if(achievementCategory!=='all'&&achievementCategory!==category)continue;
        const nearness=a=>{const track=tracks.find(t=>t.name===a.name);return track?track.fraction:0;};
        const entries=collectionAwards(earned).map(a=>({a,index:ACHV.indexOf(a),unlocked:earnedNames.has(a.name)})).filter(({a,unlocked})=>a.cat===category&&(achievementFilter==='all'||(achievementFilter==='earned')===unlocked))
          .sort((x,y)=>freshAwards.has(y.a.name)-freshAwards.has(x.a.name)||y.unlocked-x.unlocked||(x.unlocked?awardInfo(y.a).tier-awardInfo(x.a).tier||(dates.get(y.a.name)||'').localeCompare(dates.get(x.a.name)||''):nearness(y.a)-nearness(x.a)));if(!entries.length)continue;
        // The closed group shows both sides of the collection: the best earned, then the closest to earn.
        const won=entries.filter(e=>e.unlocked),coming=entries.filter(e=>!e.unlocked),half=AWARD_PREVIEW/2,preview=new Set([...won.slice(0,Math.max(half,AWARD_PREVIEW-coming.length)),...coming.slice(0,Math.max(half,AWARD_PREVIEW-won.length))]);
        const group=make('section',null,'ledger-achievement-group'),groupHead=make('div',null,'ledger-collection-heading');groupHead.append(make('h3',category,'ledger-achievement-category'),make('span',entries.filter(e=>e.unlocked).length+' of '+entries.length+' earned','ledger-help'));group.append(groupHead);const grid=make('div',null,'ledger-achievement-grid');
        for(const entry of entries){const {a,index,unlocked}=entry,track=tracks.find(t=>t.name===a.name),info=awardInfo(a),date=dates.get(a.name),record=make('button',null,'ledger-achievement-record');record.type='button';record.dataset.act='relic';record.dataset.idx=index;Object.assign(record.dataset,{earned:String(unlocked),tier:String(info.tier),value:info.value,preview:String(preview.has(entry))});if(freshAwards.has(a.name))record.dataset.fresh='';record.setAttribute('aria-label',a.name+' · '+(unlocked?'Earned':'Not yet earned')+' · '+a.desc);const left=track&&!unlocked?fmt(track.remaining)+' '+(track.remaining===1&&track.unit!=='XP'?singular(track.unit):track.unit)+' to go':'Locked';
          record.append(achievementBadge(a,unlocked,track?.fraction),make('strong',a.name),make('span',unlocked?TIERS[info.tier]+(date?' · '+new Date(date+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',...(date.slice(0,4)!==todayISO().slice(0,4)?{year:'numeric'}:{})}):' · Earned'):left,'ledger-achievement-state'),make('span',a.desc,'ledger-achievement-requirement'));
          if(track&&!unlocked){const progress=make('progress',null,'ledger-xp-meter');progress.max=track.target;progress.value=track.current;progress.setAttribute('aria-label',a.name+' progress');record.append(progress,make('span',fmt(track.current)+' / '+fmt(track.target)+' '+track.unit,'ledger-achievement-progress'));}if(freshAwards.has(a.name))record.append(make('span','New','ledger-award-new'));record.hidden=!openAwardGroups.has(category)&&!preview.has(entry);grid.append(record);count++;}
        group.append(grid);
        if(entries.length>AWARD_PREVIEW){const more=button('',()=>{const open=!openAwardGroups.has(category);openAwardGroups[open?'add':'delete'](category);[...grid.children].forEach(n=>{n.hidden=!open&&n.dataset.preview!=='true';});paintMore();highlightEarnedBadges();});
          const paintMore=()=>{const open=openAwardGroups.has(category);more.textContent=open?'Show fewer':'Show all '+entries.length;more.setAttribute('aria-expanded',String(open));};more.classList.add('ledger-show-awards');paintMore();group.append(more);}
        overview.append(group);
      }
      if(!count)overview.append(make('p',achievementFilter==='earned'?'Your first saved check-in or reflection starts your collection.':'No achievements in this selection. Try another category.','ledger-collection-empty'));host.append(overview);return host;
    }

    function priorityTarget(h){
      return h==='Sleep'?R.goal(h,HCFG[h],preferences()).minimum:leisureTarget(h);
    }
    function priorityDone(h){
      const amount=Number(state.draft[h]||0);
      const saved=dayEntryFor(state.logDate)?.units?.[h]||0;
      return amount>=priorityTarget(h)||amount>0&&amount===saved;
    }
    function updateCardDial(card,h){
      const dial=card.querySelector('.ledger-card-dial');
      if(!dial)return;
      const target=priorityTarget(h),amount=Number(state.draft[h]||0);
      const fraction=priorityDone(h)?1:Math.min(1,amount/Math.max(target,.01));
      dial.style.setProperty('--dial-remaining',String(100-fraction*100));
      dial.dataset.complete=String(fraction>=1);
    }
    function cardArtwork(avatar){
      const dial=make('div',null,'ledger-card-dial');
      dial.setAttribute('aria-hidden','true');
      dial.innerHTML='<svg viewBox="0 0 100 100" focusable="false"><circle cx="50" cy="50" r="47" class="card-dial-bezel"/><circle cx="50" cy="50" r="43" class="card-dial-ticks"/><circle cx="50" cy="50" r="35" class="card-dial-base"/><circle cx="50" cy="50" r="35" pathLength="100" class="card-dial-fill" transform="rotate(-90 50 50)"/><g class="card-dial-rotor"><path d="M8 40a43 43 0 0 1 23-29M92 60a43 43 0 0 1-23 29"/><circle cx="8" cy="40" r="2.5"/><circle cx="92" cy="60" r="2.5"/></g><g class="card-dial-check"><circle cx="82" cy="82" r="10"/><path d="m78 82 2.5 2.5 5.5-6"/></g></svg>';
      dial.append(avatar);
      return dial;
    }
    // One projection runs at a time, only while its screen is visible.
    let stopProjection=()=>{};
    let projectionAngle=.35;
    const shownFractions=new Map();
    function activateProjection(host,shape){
      stopProjection();
      if(!host)return;
      const canvas=make('canvas',null,'ledger-projector');
      canvas.setAttribute('aria-hidden','true');
      const ctx=canvas.getContext?.('2d');
      if(!ctx||!window.IntersectionObserver||!window.ResizeObserver)return;
      host.prepend(canvas);
      const tau=Math.PI*2;
      const vertices=[],edges=[];
      const add=(x,y,z)=>vertices.push([x,y,z])-1;
      const edge=(a,b)=>edges.push([a,b]);
      if(shape==='award'){
        // A faceted medallion with bevelled edges.
        const sides=8;
        for(const [radius,height] of [[.56,-.71],[.92,-.29],[.94,.28],[.54,.68]]){
          for(let i=0;i<sides;i++){
            const angle=tau*i/sides;
            const n=add(radius*Math.cos(angle),height,radius*Math.sin(angle));
            const base=n-i;
            edge(n,base+(i+1)%sides);
            if(base){edge(n,n-sides);edge(n,base-sides+(i+1)%sides);}
          }
        }
      }else{
        const rows=9,cols=18;
        for(let r=0;r<=rows;r++){
          const lat=Math.PI*r/rows;
          for(let c=0;c<cols;c++){
            const lon=tau*(c+.5*(r%2))/cols;
            const n=add(Math.cos(lon)*Math.sin(lat),Math.cos(lat),Math.sin(lon)*Math.sin(lat));
            const base=n-c;
            if(r>0&&r<rows)edge(n,base+(c+1)%cols);
            if(r){edge(n,n-cols);if(r>1&&r<rows)edge(n,base-cols+(c+(r%2?1:cols-1))%cols);}
          }
        }
      }
      const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
      const targetFraction=()=>Number(host.dataset.fraction)||0;
      let fraction=shownFractions.get(host.id)??targetFraction();
      let frame=0,last=0,visible=true,drag=null,tilt=-.18,velocity=0,pulse=Number(fraction!==targetFraction());
      function ellipse(x,y,rx,ry,start,end,color,width=1){
        ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,start,end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
      }
      function draw(time){
        frame=0;
        if(!visible||document.hidden||!host.isConnected)return;
        const dt=last?Math.min((time-last)/1000,.06):0;last=time;
        const size=canvas.getBoundingClientRect().width;
        if(!size)return;
        const resolution=Math.round(size*Math.min(window.devicePixelRatio||1,2));
        if(canvas.width!==resolution||canvas.height!==resolution){canvas.width=resolution;canvas.height=resolution;}
        ctx.setTransform(resolution/280,0,0,resolution/280,0,0);
        ctx.clearRect(0,0,280,280);
        if(!drag&&!reduce.matches)projectionAngle+=dt*(.19+velocity);
        velocity*=Math.exp(-4*dt);pulse=Math.max(0,pulse-dt*1.4);
        const light=root.dataset.atlasTheme==='light';
        const tint=shape==='award'?(light?'136,91,38':'246,203,137'):(light?'0,90,118':'95,230,246');
        const ink=a=>'rgba('+tint+','+a+')';
        const glow=ctx.createRadialGradient(140,125,7,140,130,114);
        glow.addColorStop(0,ink(.17+pulse*.14));glow.addColorStop(.72,ink(.055));glow.addColorStop(1,ink(0));
        ctx.fillStyle=glow;ctx.fillRect(0,0,280,280);
        const cs=Math.cos(projectionAngle),sn=Math.sin(projectionAngle),ct=Math.cos(tilt),st=Math.sin(tilt);
        const points=vertices.map(([x,y,z])=>{
          const u=x*cs-z*sn,v=x*sn+z*cs,depth=y*st+v*ct,scale=70/(1-depth*.09);
          return [140+u*scale,116+(y*ct-v*st)*scale,depth];
        });
        for(const [a,b]of edges){
          const p=points[a],q=points[b],depth=(p[2]+q[2])/2;
          ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineWidth=depth>0?.85:.55;ctx.strokeStyle=ink(Math.max(.08,.36+depth*.44));ctx.stroke();
        }
        for(let i=0;i<points.length;i+=shape==='award'?2:7){
          const [x,y,z]=points[i];if(z<0)continue;
          ctx.beginPath();ctx.arc(x,y,1.2+z*.8,0,tau);ctx.fillStyle=ink(.65+z*.3);ctx.fill();
        }
        // The outer arc measures completion. The lower rings establish depth.
        const target=targetFraction();
        fraction=reduce.matches||Math.abs(target-fraction)<.0005?target:fraction+(target-fraction)*(1-Math.exp(-7*dt));
        shownFractions.set(host.id,fraction);
        ellipse(140,116,92,92,0,tau,ink(.22));
        ellipse(140,116,98,98,0,tau,ink(.33),1.2);
        if(fraction){
          const end=-Math.PI/2+tau*fraction;
          ellipse(140,116,98,98,-Math.PI/2,end,ink(.24),8);
          ellipse(140,116,98,98,-Math.PI/2,end,ink(.96),3.4);
        }
        for(let i=0;i<48;i++){
          const a=tau*i/48,len=i%4?2:6;
          ctx.beginPath();ctx.moveTo(140+101*Math.cos(a),116+101*Math.sin(a));
          ctx.lineTo(140+(101+len)*Math.cos(a),116+(101+len)*Math.sin(a));ctx.strokeStyle=ink(i%4?.21:.52);ctx.stroke();
        }
        const phase=reduce.matches?0:time*.00042;
        ellipse(140,223,63,10,0,tau,ink(.44));ellipse(140,223,79,14,phase,phase+4.8,ink(.7),1.4);
        ellipse(140,223,88,18,0,tau,ink(.15));
        const beam=ctx.createLinearGradient(0,171,0,223);beam.addColorStop(0,ink(0));beam.addColorStop(1,ink(.13));
        ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(88,173);ctx.lineTo(124,223);ctx.lineTo(156,223);ctx.lineTo(192,173);ctx.fill();
        if(!reduce.matches)frame=requestAnimationFrame(draw);
      }
      function refresh(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);}
      function visibility(){last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else refresh();}
      canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
      canvas.addEventListener('pointermove',e=>{
        if(!drag)return;
        const step=(e.clientX-drag.x)*.014;
        projectionAngle+=step;tilt=Math.max(-.8,Math.min(.8,tilt+(e.clientY-drag.y)*.007));velocity=Math.max(-2,Math.min(2,step*12));
        drag={x:e.clientX,y:e.clientY};refresh();
      });
      canvas.addEventListener('lostpointercapture',()=>{drag=null;});
      const update=()=>{pulse=1;refresh();};
      host.addEventListener('projection-update',update);
      const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible)refresh();else{cancelAnimationFrame(frame);frame=0;}});
      observer.observe(canvas);
      const resize=new ResizeObserver(refresh);resize.observe(canvas);
      document.addEventListener('visibilitychange',visibility);
      reduce.addEventListener('change',refresh);
      stopProjection=()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();reduce.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',visibility);host.removeEventListener('projection-update',update);};
      refresh();
    }

    function activityHistory(data){
      const panel=make('section',null,'panel ledger-activity-history');
      panel.id='ledger-activity-chart';
      const scope=data.pillars.find(p=>p.key===valueScope);
      const today=todayISO();
      panel.style.setProperty('--progress-accent',scope?.color||lifeOrbitAccent);
      const head=make('header',null,'ledger-section-heading');
      head.append(make('h2',scope?scope.title+' activity':'Recent activity'),make('span','14 days','ledger-axis-label'));panel.append(head);
      const grid=make('div',null,'ledger-history-bars');
      const days=new Map(data.days.filter(day=>day.date).map(day=>[day.date,day]));
      const records=Array.from({length:14},(_,index)=>{
        const date=R.addDays(today,index-13),day=days.get(date);
        const count=Object.entries(day?.units||{}).filter(([habit,amount])=>amount>0&&(!scope||(userModel.moves?.[habit]||HABIT_PILLAR[habit]?.key||DEFAULT_PILLARS.find(p=>p.habits.includes(habit))?.key)===scope.key)).length;
        return {date,day,count};
      });
      const max=Math.max(1,...records.map(record=>record.count));
      const scale=make('div',null,'ledger-history-scale');scale.setAttribute('aria-hidden','true');
      scale.append(make('span',String(max)),make('span','0'));
      for(const {date,day,count}of records){
        const description=pretty(date)+' · '+(day?count+' activities recorded':'No saved entry');
        const point=button('',()=>selectDate(date));
        point.classList.add('ledger-history-bar');point.title=description;point.setAttribute('aria-label',description);
        point.style.setProperty('--activity-height',(count/max*100)+'%');
        point.dataset.saved=String(!!day);
        if(date===today)point.setAttribute('aria-current','date');
        point.append(make('span',null,'ledger-history-bar-track'),make('small',String(Number(date.slice(-2)))));
        grid.append(point);
      }
      const dates=make('div',null,'ledger-history-dates');dates.append(grid);
      const plot=make('div',null,'ledger-history-plot');plot.append(scale,dates);
      const openHistory=button('Saved days & tools',()=>setDashboardView('history'));openHistory.id='ledger-open-history';
      panel.append(plot,openHistory);return panel;
    }

    function paintReadout(readout,value,max){
      if(!readout)return;
      readout.querySelector('strong').textContent=value+' / '+max;
      const fraction=String(max?value/max:0);
      if(readout.dataset.fraction!==fraction){
        readout.dataset.fraction=fraction;
        if(readout.isConnected&&typeof Event==='function')readout.dispatchEvent(new Event('projection-update'));
      }
    }
    function readout(id,label,value,max){
      const panel=make('div',null,'ledger-readout');
      panel.id=id;
      const copy=make('div',null,'ledger-readout-copy');
      copy.append(make('strong'),make('span',label));panel.append(copy);
      panel.setAttribute('aria-hidden','true');
      paintReadout(panel,value,max);
      return panel;
    }
    const motionAllowed=()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function updateDailyFocus(){
      const summary=document.getElementById('ledger-daily-focus');
      const habits=HABITS;
      const done=habits.filter(priorityDone).length;
      const ring=document.getElementById('ledger-today-readout');
      paintReadout(ring,done,habits.length);
      for(const jump of app.querySelectorAll('.ledger-value-jump')){
        const habits=PILLARS.find(p=>p.key===jump.dataset.valueKey)?.habits||[];
        const complete=habits.filter(priorityDone).length;
        jump.querySelector('small').textContent=complete+' / '+habits.length;
        jump.style.setProperty('--value-done',100*complete/Math.max(1,habits.length)+'%');
      }
      if(!summary)return;
      summary.style.setProperty('--ledger-completion',habits.length?100*done/habits.length+'%':'0%');
      summary.textContent=habits.length?done+' of '+habits.length+' priorities done':'No habits enabled.';
    }
    function valueNavigator(){
      const nav=make('nav',null,'ledger-value-index');
      nav.setAttribute('aria-label','Jump to a value in your check-in');
      for(const pillar of PILLARS){
        if(!pillar.habits.length)continue;
        const choice=button('',()=>{
          const first=pillar.habits.find(h=>!priorityDone(h))||pillar.habits[0];
          if(state.logMode==='cards'){goCard(HABITS.indexOf(first));}
          else if(remainingOnly&&priorityDone(first)){remainingOnly=false;render();}
          const items=app.querySelectorAll('.ledger-list-row,.ledger-habit-card');
          const item=[...items].find(el=>el.querySelector('[data-habit]')?.dataset.habit===first);
          if(!item)return;
          item.setAttribute('tabindex','-1');
          item.focus({preventScroll:true});
          item.scrollIntoView({block:'center',behavior:motionAllowed()?'smooth':'auto'});
        });
        choice.classList.add('ledger-value-jump');choice.dataset.valueKey=pillar.key;
        choice.style.setProperty('--ledger-value',pillar.color);
        choice.append(make('span',pillar.title),make('small'));
        nav.append(choice);
      }
      return nav;
    }
    let valueScope='LIFE';
    const lifeOrbitAccent='#e9c488';
    function lifeMap(data){
      const diagram=make('div',null,'ledger-orbit-field');
      const nodes=data.pillars.map((pillar,index)=>{
        const angle=index*2*Math.PI/data.pillars.length-Math.PI/2;
        return {...pillar,x:Math.round(240+166*Math.cos(angle)),y:Math.round(167+111*Math.sin(angle))};
      });
      const core={...data.life,key:'LIFE',title:'Life',color:lifeOrbitAccent,x:240,y:167};
      const stations=[core,...nodes];
      const routes=nodes.map(({x,y,color,key,xp},index)=>{
        const path='M240 167 Q'+(240+(x-240)*.49-(y-167)*.26)+' '+(167+(y-167)*.49+(x-240)*.26)+' '+x+' '+y;
        return '<g data-route="'+key+'" data-earned="'+(xp>0)+'" style="--signal-delay:'+(-index*.53)+'s" fill="none" stroke="'+color+'"><path class="orbit-link" d="'+path+'"/><path class="orbit-trace" pathLength="100" d="'+path+'"/><path class="orbit-signal" pathLength="100" d="'+path+'"/><path class="orbit-arrival" pathLength="100" d="'+path+'"/></g>';
      }).join('');
      const station=(p)=>{
        const life=p===core,r=life?40:24,perimeter=2*Math.PI*(r+4);
        const mark=life?'':iconSVG(p.icon,p.color).replace('<svg ','<svg x="-11" y="-11" ');
        return '<g transform="translate('+p.x+' '+p.y+')" class="orbit-node" role="button" tabindex="0" data-orbit="'+p.key+'" aria-controls="ledger-orbit-inspector" style="--orbit-ink:'+p.color+'" aria-label="'+esc(p.title)+' · Level '+p.level+' · '+fmt(p.xp)+' XP">'+
          '<rect x="-42" y="-34" width="84" height="90" rx="10" fill="transparent"/><g pointer-events="none"><g class="orbit-node-art">'+
          '<circle class="orbit-halo" r="'+(r+13)+'" fill="none" stroke="'+p.color+'"/>'+
          '<circle class="orbit-ring" r="'+(r+8)+'" fill="none" stroke="'+p.color+'" stroke-dasharray="16 5 3 4"/>'+
          '<g class="orbit-satellite" fill="'+p.color+'"><circle cy="'+(-r-8)+'" r="2.7"/><circle cy="'+(r+8)+'" r="1.4"/></g>'+
          '<circle r="'+r+'" fill="url(#orbit-glass)" stroke="'+p.color+'" stroke-opacity=".7"/>'+
          '<circle r="'+(r+4)+'" fill="none" stroke="'+p.color+'" stroke-width="3" transform="rotate(-90)" stroke-dasharray="'+perimeter*Math.min(1,p.into/p.cost)+' '+perimeter+'"/>'+
          mark+(life?'<circle r="36" class="orbit-hub-bezel"/><circle r="30" class="orbit-hub-inner" fill="url(#orbit-core)"/><path d="M-23 -19a30 30 0 0 1 43-4" class="orbit-hub-reflection"/>':'')+'</g>'+(life?'<text y="-6" class="orbit-life-name">LIFE</text><text y="20" class="orbit-life-number">'+p.level+'</text>':
          '<text y="41" class="orbit-name">'+esc(p.title)+'</text><text y="56" class="orbit-level">LV '+p.level+'</text>')+'</g></g>';
      };
      diagram.innerHTML='<svg viewBox="0 0 480 349" class="ledger-orbit-svg" role="group" aria-label="Life Level and value map"><defs>'+
        '<radialGradient id="orbit-glass" cx=".32" cy=".24" r=".85"><stop stop-color="#244551"/><stop offset="1" stop-color="#091720"/></radialGradient>'+
        '<radialGradient id="orbit-core" cx=".32" cy=".22" r=".82"><stop stop-color="#435757"/><stop offset=".47" stop-color="#172e38"/><stop offset="1" stop-color="#06131a"/></radialGradient>'+
        '<linearGradient id="orbit-sweep"><stop stop-color="#86f6ee" stop-opacity=".24"/><stop offset="1" stop-color="#86f6ee" stop-opacity="0"/></linearGradient>'+
        '<pattern id="orbit-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 2V0h2" fill="none" stroke="#45858e" stroke-opacity=".48"/></pattern></defs>'+
        '<rect width="480" height="349" fill="url(#orbit-grid)"/>'+
        '<g class="orbit-depth" aria-hidden="true"><g transform="translate(240 167)" fill="none">'+
        '<circle r="108" class="orbit-coordinates"/><circle r="78" class="orbit-coordinates orbit-coordinate-inner"/>'+
        '<g class="orbit-gyro"><ellipse rx="184" ry="65" transform="rotate(-24)"/><ellipse rx="177" ry="73" transform="rotate(25)"/><ellipse rx="127" ry="64" transform="rotate(77)"/><circle cx="151" cy="-24" r="3"/><circle cx="-153" cy="39" r="2"/></g>'+
        '<g class="orbit-radar"><path d="M0 0 L0 -108 A108 108 0 0 1 63.5 -87.4Z" fill="url(#orbit-sweep)"/><path d="M0 -108 L0 -62" class="orbit-scan-line"/></g>'+
        '</g></g>'+routes+
        '<g class="orbit-projections" aria-hidden="true" fill="none"><path class="orbit-projection orbit-projection-bottom" pathLength="100"/><path class="orbit-projection orbit-projection-side" pathLength="100"/></g>'+
        stations.map(station).join('')+'</svg>';
      const controls=[...diagram.querySelectorAll('[data-orbit]')];
      const bottomProjection=diagram.querySelector('.orbit-projection-bottom');
      const sideProjection=diagram.querySelector('.orbit-projection-side');
      let inspectionAnimation;
      let signalAnimation;
      const inspector=make('section',null,'ledger-orbit-inspector');inspector.id='ledger-orbit-inspector';
      const layout=make('div',null,'ledger-orbit-layout');layout.append(diagram,inspector);
      inspector.setAttribute('aria-label','Selected value');
      function inspect(key,refresh=false){
        const pillar=nodes.find(p=>p.key===key),active=pillar||core;
        const changed=valueScope!==active.key;
        valueScope=active.key;
        diagram.dataset.scope=valueScope;
        layout.dataset.inspecting=String(!!pillar);
        layout.style.setProperty('--orbit-inspection-ink',active.color);
        diagram.style.setProperty('--orbit-focus-x',((167-active.y)*.085)+'deg');
        diagram.style.setProperty('--orbit-focus-y',((active.x-240)*.065)+'deg');
        bottomProjection?.setAttribute('d',`M${active.x} ${active.y} C${active.x} ${active.y+64} 240 272 240 350`);
        sideProjection?.setAttribute('d',`M${active.x} ${active.y} C${active.x+44} ${active.y} 415 167 481 167`);
        layout.style.setProperty('--progress-accent',active.color);
        for(const node of controls)node.setAttribute('aria-pressed',String(node.dataset.orbit===valueScope));
        for(const path of diagram.querySelectorAll('[data-route]'))path.dataset.selected=String(path.dataset.route===valueScope);
        inspector.style.setProperty('--ledger-value',active.color);
        const details=make('details',null,'orbit-priorities');details.open=!!pillar;
        const habits=pillar?.habits||HABITS;
        details.append(make('summary',habits.length+' '+(habits.length===1?'priority':'priorities')));
        for(const habit of habits){
          const row=button('',()=>{
            if(!selectDate(todayISO()))return;
            if(state.logMode==='cards')goCard(HABITS.indexOf(habit));
            else if(remainingOnly&&priorityDone(habit)){remainingOnly=false;render();}
            const item=[...app.querySelectorAll('.ledger-list-row,.ledger-habit-card')].find(el=>el.querySelector('[data-habit]')?.dataset.habit===habit);
            if(item){item.setAttribute('tabindex','-1');item.focus({preventScroll:true});item.scrollIntoView({block:'center',behavior:motionAllowed()?'smooth':'auto'});}
          });
          row.classList.add('orbit-habit');row.setAttribute('aria-label','Open '+label(habit)+' in today’s check-in');
          const activity=data.habit[habit],copy=make('span');
          const unit=activity.total===1?HCFG[habit].unit.replace(/s$/,''):HCFG[habit].unit;
          copy.append(make('strong',label(habit)),make('small',fmt(activity.total)+' '+unit+' recorded overall'));
          row.append(make('span',habitEmoji(habit),'orbit-emoji'),copy,make('small',fmt(activity.xp)+' XP'));
          details.append(row);
        }
        const next=make('p',fmt(Math.ceil(active.remaining))+' XP to Level '+(active.level+1),'orbit-next');
        inspector.replaceChildren(make('h3',pillar?pillar.title+' · Level '+pillar.level:'All values'),make('p',fmt(active.xp)+' lifetime XP','orbit-total'),next,xpMeter(active,active.title),details);
        if(refresh){
          const map=layout.closest('.ledger-value-map');
          if(map){
            map.style.setProperty('--progress-accent',active.color);
            for(const shortcut of map.querySelectorAll('.ledger-value-key button'))shortcut.dataset.selected=String(shortcut.dataset.value===active.key);
          }
          if(changed&&motionAllowed()){
            signalAnimation?.cancel();
            const route=diagram.querySelector('[data-route][data-selected="true"] .orbit-arrival');
            signalAnimation=route?.animate?.([
              {opacity:0,strokeDashoffset:-100},
              {opacity:1,strokeDashoffset:-74,offset:.19},
              {opacity:1,strokeDashoffset:-18,offset:.76},
              {opacity:0,strokeDashoffset:15}
            ],{duration:650,easing:'ease-out'});
            const arrival=controls.find(node=>node.dataset.orbit===valueScope)?.querySelector('.orbit-halo');
            arrival?.animate?.([{opacity:1,transform:'scale(.75)'},{opacity:0,transform:'scale(1.52)'}],{duration:670,easing:'ease-out'});
            for(const projection of [bottomProjection,sideProjection]){
              if(!projection?.animate)continue;
              projection.getAnimations?.().forEach(animation=>animation.cancel());
              if(pillar)projection.animate([{strokeDashoffset:100,opacity:0},{strokeDashoffset:0,opacity:.7}],{duration:360,easing:'ease-out'});
            }
            inspectionAnimation?.cancel();
            const stacked=window.matchMedia('(max-width: 650px)').matches;
            inspectionAnimation=inspector.animate?.([
              {clipPath:stacked?'inset(0 0 42% 0 round 12px)':'inset(0 42% 0 0 round 12px)',opacity:.5},
              {clipPath:'inset(0 round 12px)',opacity:1}
            ],{duration:310,delay:50,easing:'cubic-bezier(.2,.75,.25,1)'});
          }
          document.getElementById('ledger-activity-chart')?.replaceWith(activityHistory(data));
          const recent=document.getElementById('ledger-recent');
          if(recent){const panel=recentPanel();panel.open=recent.open;recent.replaceWith(panel);}


        }
      }
      for(const [index,control] of controls.entries()){
        control.addEventListener('click',()=>inspect(control.dataset.orbit,true));
        control.addEventListener('keydown',event=>{
          if(event.key==='Enter'||event.key===' '){event.preventDefault();inspect(control.dataset.orbit,true);return;}
          const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
          if(!step)return;
          event.preventDefault();event.stopPropagation();
          const next=controls[(index+step+controls.length)%controls.length];next.focus();inspect(next.dataset.orbit,true);
        });
      }
      diagram.addEventListener('pointermove',event=>{
        if(event.pointerType!=='mouse'||!motionAllowed())return;
        const rect=diagram.getBoundingClientRect();
        const x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
        diagram.style.setProperty('--orbit-tilt-x',(-y*8)+'deg');
        diagram.style.setProperty('--orbit-tilt-y',(x*10)+'deg');
      });
      diagram.addEventListener('pointerleave',()=>{
        diagram.style.removeProperty('--orbit-tilt-x');
        diagram.style.removeProperty('--orbit-tilt-y');
      });
      inspect(valueScope);
      return layout;
    }
    let badgeObserver;
    const highlightedBadges=new Set();
    function highlightEarnedBadges(){
      badgeObserver?.disconnect();
      if(dashboardView!=='achievements'||!window.IntersectionObserver||!motionAllowed())return;
      badgeObserver=new IntersectionObserver((entries,observer)=>{
        for(const {intersectionRatio,target}of entries){
          if(intersectionRatio<.65||!target.isConnected)continue;
          observer.unobserve(target);
          highlightedBadges.add(target.dataset.idx);
          target.dataset.highlight='true';
        }
      },{threshold:.65});
      for(const record of app.querySelectorAll('.ledger-achievement-record[data-earned="true"]')){
        if(!highlightedBadges.has(record.dataset.idx))badgeObserver.observe(record);
      }
    }
    // Project old plans into the current catalogue without rewriting saved templates on load.
    function currentPlan(plan){
      if(!plan)return plan;
      const dropped=new Set(['Board Work',R.SCREEN,'No Social Media','Chambers Wealth','YouTube Strategy']);
      const items=plan.items.filter(i=>!dropped.has(i.key)).map(item=>HABITS.includes(item.key)?{...item,name:label(item.key),emoji:habitEmoji(item.key)}:item);
      return {...plan,items};
    }
    // Settings: edit, widget, sync, reminders, backup and reset, gathered from the tool row the
    // base page draws. It stays inside #app, so the base page's data-act handlers still apply.
    function settingsPage(pane){
      const S=window.SuiteSettings;if(!S)return;
      pane.innerHTML=S.html({sync:true,widgets:true,reminders:true,customize:true,backup:true,app:true,reset:true},{app:'Life Ledger',notes:{customize:'Change your habits, their goals and the pillars they count toward.',widgets:'Tick habits here as usual. The Glance widget on your Home Screen shows what is left today.'}});
      const group=key=>pane.querySelector('[data-suite-group="'+key+'"] .suite-settings-body');
      const tools=app.querySelector('[data-act="export"]')?.parentNode;
      const take=(selector,key,text)=>{const n=tools?.querySelector(selector);if(!n)return;n.removeAttribute('style');n.className='';if(text)n.textContent=text;group(key).append(n);};
      take('[data-act="settings"]','customize','Edit goals');take('[data-act="habits"]','customize','Edit habits');
      take('[data-glance-widget]','widgets','Glance widget');
      take('[data-act="export"]','backup','Export backup');take('[data-act="import"]','backup','Import backup');take('[data-act="card"]','backup','Save season card');
      const file=tools?.querySelector('#importFile');if(file)group('backup').append(file);
      const note=app.querySelector('.ledger-storage-note');if(note){note.removeAttribute('style');note.className='suite-settings-fine';group('backup').append(note);}
      group('app').append(button('Check for updates',()=>checkRelease(true)));
      group('reset').append(button('Reset progress',resetProgressDialog));
      tools?.remove();
    }
    // One saved week for the recap: days checked in, habits done, XP, the most done habit and targets met.
    function weekRecap(week){
      const today=todayISO(),perDay=[],count={};let checkins=0,xp=0,bestDay=null;
      for(let i=0;i<7;i++){
        const date=R.addDays(week,i),entry=date<=today?dayEntryFor(date):null;let done=0;
        for(const h of HABITS){const v=entry?R.value(entry,h,HCFG[h]):0;if(v>0){done++;count[h]=(count[h]||0)+1;xp+=v*100/R.xpUnit(HCFG[h]);}}
        checkins+=done;perDay.push({date,done,future:date>today});if(done&&(!bestDay||done>bestDay.done))bestDay={date,done};
      }
      const top=Object.keys(count).sort((a,b)=>count[b]-count[a]||HABITS.indexOf(a)-HABITS.indexOf(b))[0];
      const practice=HABITS.filter(h=>weekPace(h,week).practice);
      return {perDay,checkins,xp:Math.round(xp),active:perDay.filter(d=>d.done>0).length,bestDay,
        top:top?{name:label(top),emoji:habitEmoji(top),days:count[top]}:null,targets:{met:practice.filter(h=>weekPace(h,week).tone==='met').length,total:practice.length}};
    }
    function composeDashboard(log,data,earned){
      if(!log)return;
      const panes={};
      for(const key of [...dashboardTabs.map(([key])=>key),'history','settings']){
        const pane=make('section',null,'ledger-view');pane.id='ledger-view-'+key;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',key==='settings'?'suite-settings-title':'ledger-nav-'+(key==='history'?'progress':key));pane.hidden=dashboardView!==key;panes[key]=pane;app.append(pane);
      }
      window.LedgerDayTimeline?.unmount();
      if(dashboardView==='timeline'){
        window.LedgerDayTimeline.mount(panes.timeline,{
          date:()=>timelineDay,
          select:date=>{timelineDay=date;},
          habits:()=>HABITS.map(key=>({key,name:label(key),emoji:habitEmoji(key)})),
          read:date=>currentPlan(drafts.dayTimelines?.[date]),
          templates:()=>Object.values(drafts.dayTemplates||{}).map(t=>({...t,plan:currentPlan(t.plan)})).filter(t=>t.plan.items.length||t.plan.reminder!=null),
          saveTemplate:async template=>{
            await pending.get(DRAFTKEY);
            if(blocked||busy||failed.has(DRAFTKEY)||conflicts.has(DRAFTKEY))return false;
            const dayTemplates={...drafts.dayTemplates,[template.id]:template};
            window.LedgerDayTimeline.validateTemplates(dayTemplates);
            return write(DRAFTKEY,JSON.stringify({...drafts,dayTemplates}));
          },
          checkin:(date,key)=>({
            saved:dayEntryFor(date)?.units?.[key]||0,available:HABITS.includes(key)&&date<=todayISO(),
            config:HCFG[key],suggested:(date===state.logDate?state.draft:drafts.days[date]?.units)?.[key]
          }),
          parseAmount:parseHabitAmount,adjustQuantity,
          log:(date,key,amount)=>HABITS.includes(key)&&saveHabit(key,amount,false,false,date),
          save:async(date,plan)=>{
            await pending.get(DRAFTKEY);
            if(blocked||busy||failed.has(DRAFTKEY)||conflicts.has(DRAFTKEY))return false;
            const dayTimelines={...drafts.dayTimelines,[date]:plan};
            return write(DRAFTKEY,JSON.stringify({...drafts,dayTimelines}));
          }
        });
      }
      document.documentElement.dataset.ledgerView=dashboardView;
      if(lastView!==dashboardView){panes[dashboardView].classList.add('ledger-entering');lastView=dashboardView;}
      const move=(selector,pane)=>{const node=app.querySelector(selector);if(node)pane.append(node);return node;};
      const intro=make('div',null,'ledger-day-heading ledger-opening');
      const title=make('div',null,'ledger-day-title');
      title.append(make('div',state.logDate===todayISO()?new Date(state.logDate+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}):'Editing '+pretty(state.logDate),'eyebrow'),make('h1',state.logDate===todayISO()?'Your check-in':'Your saved day','cinzel'));
      const awards=button(earned.length+' achievements',()=>setDashboardView('achievements'));awards.classList.add('ledger-awards-link');
      const level=button('Life Level '+data.life.level+' · '+fmt(Math.ceil(data.life.remaining))+' XP to next level',()=>setDashboardView('progress'));
      level.classList.add('ledger-level-link');
      const progressLinks=make('div',null,'ledger-day-progress');progressLinks.append(level,awards);
      intro.append(title,readout('ledger-today-readout','Priorities done',HABITS.filter(priorityDone).length,HABITS.length),valueNavigator(),progressLinks);
      panes.today.append(intro);
      // The streak flame and the Sunday week recap (shared/ledger-flame.js) read saved days only.
      window.LedgerFlame?.mount(intro,progressLinks,{today:todayISO,streak:()=>data.streak,counted:()=>(data.dateMap?.[todayISO()]||0)>0,recap:weekRecap,weekStart:R.weekStart,addDays:R.addDays});
      const wrap=move('.ledger-log-wrap',panes.today)||log;if(wrap===log)panes.today.append(log);
      // Today contains only the check-in. Supporting tools live in History.
      const checkinTools=make('details',null,'ledger-manage');checkinTools.id='ledger-checkin-tools';checkinTools.open=checkinToolsOpen;checkinTools.addEventListener('toggle',()=>checkinToolsOpen=checkinTools.open);checkinTools.append(make('summary','Check-in tools'));move('#ledger-rhythm',checkinTools);panes.history.append(checkinTools);
      const preview=button('',openLeisure);preview.id='ledger-leisure-preview';preview.classList.add('ledger-leisure-preview');preview.setAttribute('aria-haspopup','dialog');preview.setAttribute('aria-label','Open screen-time timer and controls');
      const previewHead=make('span',null,'ledger-preview-heading');previewHead.append(make('span','Screen time tracker'),make('span','Open ›','ledger-preview-open'));
      const previewTime=make('strong');previewTime.id='leisure-preview-time';const previewMeta=make('span',null,'ledger-help');previewMeta.id='leisure-preview-meta';
      const previewMeter=make('progress',null,'ledger-time-meter');previewMeter.id='leisure-preview-meter';previewMeter.setAttribute('aria-label','Screen time left to the limit');preview.append(previewHead,previewTime,previewMeter,previewMeta);checkinTools.append(preview);
      const panel=app.querySelector('#ledger-leisure');
      if(panel){
        const sheet=make('dialog',null,'ledger-dialog ledger-sheet');sheet.id='ledger-leisure-sheet';sheet.setAttribute('aria-labelledby','ledger-leisure-title');
        const close=button('Done',()=>{closeLeisure();document.getElementById('ledger-leisure-preview')?.focus();});close.id='ledger-leisure-close';close.classList.add('ledger-sheet-close');
        const save=button('Save day',()=>{leisureOpen=false;saveDay();});save.classList.add('ledger-primary');
        sheet.append(close,panel,save);app.append(sheet);sheet.addEventListener('cancel',e=>{e.preventDefault();closeLeisure();document.getElementById('ledger-leisure-preview')?.focus();});
        if(leisureOpen&&!state.levelInfo&&!state.achvQueue?.length)sheet.showModal();else leisureOpen=false;
      }
      const mode=log.querySelector('[data-act="logmode"]')?.parentNode;
      if(mode&&state.logMode==='list'){
        const filters=make('div',null,'ledger-habit-filters');
        for(const [value,title]of [[false,'All habits'],[true,'Remaining']]){const b=button(title,()=>{remainingOnly=value;render();document.getElementById('ledger-filter-'+(value?'remaining':'all'))?.focus();});b.id='ledger-filter-'+(value?'remaining':'all');b.setAttribute('aria-pressed',String(remainingOnly===value));filters.append(b);}
        mode.after(filters);
        let left=0;
        for(const row of log.querySelectorAll('.row')){const control=row.querySelector('[data-habit]'),habit=control?.dataset.habit;if(!habit)continue;const complete=priorityDone(habit);row.classList.toggle('ledger-habit-complete',complete);row.hidden=remainingOnly&&complete;if(!complete)left++;}
        if(remainingOnly&&!left)filters.after(make('p','All your habits are checked in. Save your day to bank the progress.','ledger-help'));
      }
      if(mode){const toolbar=make('div',null,'ledger-checkin-toolbar');mode.before(toolbar);const heading=log.querySelector('.ledger-log-heading');if(heading)toolbar.append(heading);toolbar.append(mode);}
      const oldActions=log.querySelector('#ledger-draft-status')?.parentNode;
      // Date navigation belongs with saved records, outside Today.
      if(oldActions){for(const b of [...oldActions.querySelectorAll('button')])if(b.textContent.startsWith('Achievements'))b.remove();}
      for(const jump of app.querySelectorAll('.ledger-jump'))jump.remove();
      move('.ledger-identity',panes.progress);move('#ledger-season-summary',panes.progress);
      const overall=app.querySelector('.ledger-overall'),map=overall?.querySelector('.ledger-level-constellation');
      if(map)map.remove();
      const relic=app.querySelector('[data-act="section"][data-key="relics"]')?.closest('.panel');
      app.querySelector('.ledger-values-heading')?.remove();
      if(map){
        const card=make('section',null,'panel ledger-value-map ledger-feature');card.id='ledger-values-opening';card.setAttribute('aria-labelledby','ledger-values-title');
        const rail=make('div',null,'ledger-feature-rail');rail.append(make('span','Life Level '+data.life.level));move('.ledger-values-info',rail);
        const heading=make('div',null,'ledger-feature-heading'),title=make('h2','Levels by value');title.id='ledger-values-title';heading.append(title);
        map.querySelector('h3')?.remove();const key=map.querySelector('.ledger-value-key'),footer=make('div',null,'ledger-feature-footer');if(key)footer.append(key);
        const scope=data.pillars.find(p=>p.key===valueScope);
        card.style.setProperty('--progress-accent',scope?.color||lifeOrbitAccent);
        card.append(rail,heading,map,footer);panes.progress.append(card);
      }
      panes.progress.append(weeklyTargetsPanel(),activityHistory(data));
      if(overall)panes.progress.append(overall);
      const valuesHeading=make('div',null,'ledger-section-heading');valuesHeading.append(make('h2','Value details'));panes.progress.append(valuesHeading);
      move('.ledger-values',panes.progress);if(relic)relic.remove();
      const personalRewards=personalRewardsPanel(data);if(personalRewards)panes.progress.append(personalRewards);
      panes.progress.append(readingShelf(),habitReturns(),recentPanel());
      const collection=achievementOverview(data,earned);
      const feature=collection.querySelector('.ledger-feature');
      (feature||collection).append(readout('ledger-achievement-readout','Earned',earned.length,collectionAwards(earned).length));
      panes.achievements.append(make('h1','Achievements','cinzel ledger-view-title'),collection);
      const historyHeading=make('h1','Your record','cinzel ledger-view-title');historyHeading.id='ledger-history-heading';historyHeading.setAttribute('tabindex','-1');
      const back=button('Back to Progress',()=>setDashboardView('progress',true));back.id='ledger-back-to-progress';
      const recordOverview=historyFeature();recordOverview.querySelector('.ledger-feature-rail')?.append(back);
      panes.history.prepend(historyHeading,recordOverview);
      const savedRecords=move('#ledger-history',panes.history);if(savedRecords)checkinTools.before(savedRecords);
      for(const key of ['chronicle','consistency','forecast','pace','oracle','outcomes']){const section=app.querySelector('[data-act="section"][data-key="'+key+'"]')?.closest('.panel');if(section)(['chronicle','consistency'].includes(key)?panes.history:panes.progress).append(section);}
      settingsPage(panes.settings);move('.ledger-app-links',panes.history);if(drafts.archives?.length)panes.history.append(progressArchives());
      const clear=log.querySelector('[data-act="clear"]');if(clear){const options=make('details',null,'ledger-day-options');options.append(make('summary','Day options'));if(oldActions)options.append(oldActions);if(state.logDate===todayISO()){const dateRow=log.querySelector('.ledger-date-row');if(dateRow)options.append(dateRow);}options.append(clear);panes.history.append(options);}
      for(const pane of [panes.progress,panes.achievements,panes.history]){
        const opening=pane.querySelector('.ledger-feature');
        if(opening){
          const rail=opening.querySelector('.ledger-feature-rail'),heading=pane.querySelector(':scope>.ledger-view-title,:scope>.ledger-identity h1');
          if(heading){heading.classList.add('ledger-view-title');if(pane===panes.progress)rail.prepend(heading);else{rail.firstChild?.remove();rail.prepend(heading);}}
          const identity=pane.querySelector(':scope>.ledger-identity');if(identity)identity.hidden=true;
        }
      }
      const dock=make('div',null,'tabbar ledger-dock');dock.id='ledger-dock';
      const saveRow=make('div',null,'ledger-checkin-save');saveRow.id='ledger-checkin-save';
      const statusLabel=app.querySelector('#ledger-draft-status'),saveButton=log.querySelector('[data-act="commit"]');if(statusLabel)saveRow.append(statusLabel);if(saveButton){saveButton.textContent=state.logDate===todayISO()?'Save day':'Save '+fmtDay(state.logDate);saveButton.classList.add('ledger-primary');saveRow.append(saveButton);}const receipt=log.querySelector('#ledger-save-feedback');if(receipt)saveRow.append(receipt);
      if(lastUndo&&lastUndo.date===state.logDate){
        const undoButton=button('Undo last save',()=>undoLast());undoButton.id='ledger-undo-last-save';undoButton.classList.add('ledger-undo-last-save');undoButton.setAttribute('aria-label','Undo '+(lastUndo.habit&&lastUndo.habit!==timerOnly?label(lastUndo.habit)+' check-in':lastUndo.habit===timerOnly?'screen time edit':'last day save'));saveRow.append(undoButton);
      }
      const viewport=log.querySelector('#deckViewport');
      if(viewport){
        const frame=make('div',null,'ledger-deck-frame'),rail=make('div',null,'ledger-deck-rail');viewport.before(frame);
        const navigation=log.querySelector('#deckPrev')?.parentNode,picker=log.querySelector('.ledger-card-picker');
        if(picker){const counter=picker.querySelector('#deckCounter');picker.classList.add('ledger-card-switcher');const caption=make('span','Activities','ledger-switcher-caption');caption.setAttribute('aria-hidden','true');picker.append(caption);rail.append(picker);if(counter)rail.append(counter);}
        if(mode){rail.append(mode);const toolbar=log.querySelector('.ledger-checkin-toolbar');if(toolbar)toolbar.hidden=true;}
        const caption=picker?.querySelector('.ledger-switcher-caption');if(caption)caption.textContent=state.logDate===todayISO()?'Today':fmtDay(state.logDate);
        const counter=rail.querySelector('#deckCounter');if(picker&&counter)picker.append(counter);
        frame.setAttribute('aria-label','Check-in for '+pretty(state.logDate));
        frame.append(viewport,rail);
        if(navigation){navigation.classList.add('ledger-deck-navigation');saveRow.prepend(navigation);}frame.append(saveRow);
        const bar=log.querySelector('#deckBar')?.parentNode;if(bar){bar.hidden=true;bar.setAttribute('aria-hidden','true');}
      }
      else log.append(saveRow);
      const reflection=log.querySelector('[data-act="note"]');
      if(reflection)reflection.after(dayPhotoControl());else saveRow.append(dayPhotoControl());
      const running=button('Screen-time timer running · Open',openLeisure);running.id='ledger-running-timer';running.hidden=!drafts.leisureTimer;running.classList.add('ledger-running-timer');dock.append(running);
      const nav=make('nav',null,'ledger-nav');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Life Ledger sections');nav.style.setProperty('--atlas-page-count',String(dashboardTabs.length));
      const icons={timeline:'<path d="M6 3v18M6 6h5m-5 6h8m-8 6h5m4-12h4m-2 6h4m-6 6h4"/>',today:'<path d="M4 5h16v15H4zM8 3v4m8-4v4M8 13l3 3 5-6"/>',achievements:'<path d="M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4M12 14v6m-4 1h8"/>',progress:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>'};
      const selectedTab=dashboardView==='history'?'progress':dashboardView;
      for(const [key,title]of dashboardTabs){
        const b=button('',()=>setDashboardView(key,true));b.id='ledger-nav-'+key;b.dataset.view=key;b.setAttribute('role','tab');
        b.setAttribute('aria-selected',String(selectedTab===key));b.setAttribute('aria-controls',panes[key===selectedTab?dashboardView:key].id);
        b.setAttribute('tabindex',selectedTab===key?'0':'-1');
        b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg><span>'+title+'</span>';nav.append(b);
      }
      nav.addEventListener('keydown',e=>{const index=dashboardTabs.findIndex(([key])=>key===e.target.dataset.view),count=dashboardTabs.length;if(index<0)return;let next;if(e.key==='ArrowRight')next=(index+1)%count;else if(e.key==='ArrowLeft')next=(index+count-1)%count;else if(e.key==='Home')next=0;else if(e.key==='End')next=count-1;else return;e.preventDefault();setDashboardView(dashboardTabs[next][0],true);});
      const todayScreen=state.logDate===todayISO()?state.draftScreen:(drafts.days[todayISO()]||dayEntryFor(todayISO()))?.screen;
      const quick=button(todayScreen?.slips?.at(-1)&&!todayScreen.slips.at(-1).recovered?'Resume my scrolling reset':'Getting pulled into scrolling?',beginScreenReset);quick.id='ledger-quick-reset';quick.setAttribute('aria-label',quick.textContent);quick.title=quick.textContent;const resetRow=make('div',null,'ledger-reset-row');resetRow.append(quick);checkinTools.append(resetRow);
      dock.append(nav);app.append(dock);log.querySelector('.ledger-save-inline')?.remove();resetSheet();
    }

    // Settings live inside the existing draft/backup record; drawing does not write.
    async function saveRhythm(next){
      R.validate(next);if(blocked||busy)return false;
      drafts.rhythm=clone(next);const ok=await write(DRAFTKEY,JSON.stringify(drafts));render();return ok;
    }
    function detailsInfo(title,text){const d=make('details',null,'ledger-progress-info'),summary=make('summary','i');summary.setAttribute('aria-label',title);d.append(summary,make('p',text,'ledger-help'));return d;}
    function weekStats(h,week=R.weekStart(state.logDate)){return R.weekly(state.days,h,HCFG[h],preferences(),week,todayISO());}
    // One plain reading of this week against the habit's own goal. "today" means the target
    // is still reachable but only if every remaining day counts, so it is worth doing now.
    // A target that can no longer be reached is shown as a count, never as a failure.
    function weekPace(h,week=R.weekStart(state.logDate)){
      const g=R.goal(h,HCFG[h],preferences()),unit=HCFG[h].unit;
      if(g.type!=='practice'){
        const m=R.milestone(state.days,h,HCFG[h],preferences(),todayISO());
        return {practice:false,done:m.amount,target:g.target,tone:m.complete?'met':'open',text:fmt(m.amount)+' of '+fmt(g.target)+' '+unit};
      }
      const today=todayISO(),w=weekStats(h,week),sessions=g.mode==='sessions';
      const target=(preferences().weeks?.[week]||'normal')==='reduced'?g.reduced:g.normal,done=sessions?w.sessions:w.amount;
      const current=week===R.weekStart(today),entry=dayEntryFor(today),recorded=R.value(entry,h,HCFG[h])>0||!!entry?.missed?.includes(h);
      const left=current?Math.round((isoToNum(R.addDays(week,6))-isoToNum(today))/86400000)+(recorded?0:1):0,needs=target-done;
      const tone=needs<=0?'met':sessions&&current&&!recorded&&needs===left?'today':'open';
      return {practice:true,done,target,tone,text:fmt(done)+' of '+fmt(target)+(sessions?'':' '+unit)+' this week'+(tone==='today'?' · needs today':'')};
    }
    function weekPips(h,week=R.weekStart(state.logDate)){
      const pips=make('span',null,'ledger-week-pips');pips.setAttribute('aria-hidden','true');
      for(let i=0;i<7;i++){const date=R.addDays(week,i),entry=dayEntryFor(date),pip=make('i');
        pip.dataset.state=date>todayISO()?'ahead':R.value(entry,h,HCFG[h])>0?'done':entry?.missed?.includes(h)?'missed':'blank';
        if(date===todayISO())pip.dataset.today='';pips.append(pip);}
      return pips;
    }
    function weekLine(h){
      const pace=weekPace(h),line=make('span',null,'ledger-week-line');line.dataset.tone=pace.tone;
      if(pace.practice)line.append(weekPips(h));line.append(make('span',pace.text,'ledger-week-text'));return line;
    }
    function openHabit(h){
      if(blocked||busy||!HABITS.includes(h))return;
      setDashboardView('today');state.cardIndex=HABITS.indexOf(h);render();
      const target=state.logMode==='cards'?document.getElementById('ledger-log'):[...app.querySelectorAll('.ledger-list-records>.row')].find(row=>row.querySelector('[data-habit]')?.dataset.habit===h);
      target?.scrollIntoView({block:state.logMode==='cards'?'start':'center',behavior:'instant'});
      (state.logMode==='cards'?app.querySelectorAll('.ledger-habit-card')[state.cardIndex]:target)?.querySelector('[data-act="toggle"],.ledger-amount-done')?.focus({preventScroll:true});
    }
    // XP only ever rises, so it cannot show a slipping habit. This compares each habit with its own target.
    function weeklyTargetsPanel(){
      const panel=make('section',null,'panel ledger-weekly-targets');panel.id='ledger-weekly-targets';panel.setAttribute('aria-labelledby','ledger-weekly-targets-title');
      const week=R.weekStart(todayISO()),first=state.days.filter(d=>validDate(d.date)).map(d=>d.date).sort()[0]||todayISO();
      const past=[4,3,2,1].map(n=>R.addDays(week,-7*n)).filter(w=>R.addDays(w,6)>=first);
      const focus=focusHabits(),pillar=PILLARS.find(p=>p.key===valueScope),order={today:0,open:1,met:2};
      const rows=(pillar?.habits||HABITS).map(h=>({h,pace:weekPace(h,week),hits:past.map(w=>weekPace(h,w).tone==='met')})).filter(r=>r.pace.practice)
        .sort((a,b)=>order[a.pace.tone]-order[b.pace.tone]||a.pace.done/a.pace.target-b.pace.done/b.pace.target);
      const head=make('div',null,'ledger-weekly-heading'),title=make('h2','This week against target');title.id='ledger-weekly-targets-title';
      head.append(title,detailsInfo('How weekly targets work','Each bar compares this week with the target you set for that habit. The small squares are the last full weeks, oldest first; a filled square means that week met its target. Blank days stay unknown and never remove XP.'));
      panel.append(head,make('p',rows.filter(r=>r.pace.tone==='met').length+' of '+rows.length+' targets met'+(pillar?' · '+pillar.title:''),'ledger-weekly-summary'));
      const list=make('ul',null,'ledger-weekly-list');
      for(const {h,pace,hits}of rows){
        const item=make('li',null,'ledger-weekly-item'),name=make('span',label(h),'ledger-weekly-name'),count=make('span',fmt(pace.done)+' / '+fmt(pace.target),'ledger-weekly-count');
        item.dataset.tone=pace.tone;item.dataset.value=HABIT_PILLAR[h]?.key||'';
        const meter=make('progress');meter.max=pace.target;meter.value=Math.min(pace.target,pace.done);meter.setAttribute('aria-label',label(h)+' '+pace.text);
        const weeks=make('span',null,'ledger-weekly-past');weeks.setAttribute('role','img');weeks.setAttribute('aria-label',hits.length?hits.filter(Boolean).length+' of the last '+hits.length+' weeks met':'No earlier weeks yet');
        for(const hit of hits){const cell=make('i');cell.dataset.met=String(hit);weeks.append(cell);}
        item.append(name,weeks,count,meter);if(focus.includes(h))name.append(make('span','Focus','ledger-weekly-focus'));
        if(pace.tone==='today'){const log=button('Needs today · Log it',()=>openHabit(h));log.classList.add('ledger-weekly-flag');log.setAttribute('aria-label',label(h)+' needs today. Log it');item.append(log);}list.append(item);
      }
      const actions=make('div',null,'ledger-actions');actions.append(button('Edit targets',goalsDialog),button('Choose focus',focusDialog));
      panel.append(list,actions);return panel;
    }
    // Step past habits already answered for this date, wrapping once to any skipped earlier.
    function answered(h){return R.value(dayEntryFor(state.logDate),h,HCFG[h])>0||(dayEntryFor(state.logDate)?.units?.[h]||0)>0||!!state.draftMissed?.includes(h);}
    function nextOpenHabit(from){
      for(let n=0;n<HABITS.length;n++){const i=(from+n)%HABITS.length;if(!answered(HABITS[i]))return i;}
      return -1;
    }
    function rhythmPanel(){
      const panel=make('section',null,'panel ledger-rhythm');panel.id='ledger-rhythm';
      const week=R.weekStart(state.logDate),mode=preferences().weeks?.[week]||'normal',head=make('div',null,'ledger-rhythm-heading');
      head.append(make('h2','This week’s focus','cinzel'),detailsInfo('About weekly rhythm','Your chosen rhythm is a guide for this week. Smaller weeks change the target, never your accumulated progress. Blank check-ins stay unknown. Weekly catch-up records remembered totals without inventing dates.'));
      panel.append(head,make('p',fmtDay(week)+' – '+fmtDay(R.addDays(week,6)),'ledger-help'));
      const choices=make('div',null,'ledger-actions');
      for(const [value,text]of [['normal','Normal week'],['reduced','Smaller week']]){const b=button(text,async()=>{if(await saveRhythm({...preferences(),weeks:{...(preferences().weeks||{}),[week]:value}}))toast('Week updated. Your progress stays earned.');});b.id='rhythm-week-'+value;b.setAttribute('aria-pressed',String(mode===value));choices.append(b);}panel.append(choices);
      const focused=focusHabits();
      for(const h of focused){const g=R.goal(h,HCFG[h],preferences()),w=weekStats(h,week),row=make('div',null,'ledger-rhythm-row'),head=make('div',null,'ledger-rhythm-heading');
        const edit=button('Edit',()=>goalDialog(h));edit.setAttribute('aria-label','Edit goal for '+label(h));head.append(make('strong',label(h)),edit);row.append(head);
        if(g.type==='practice'){const target=mode==='reduced'?g.reduced:g.normal,amount=g.mode==='sessions'?w.sessions:w.amount,unit=g.mode==='sessions'?'days':HCFG[h].unit;
          row.append(make('p',fmt(amount)+' / '+fmt(target)+' '+(h==='Sleep'&&g.mode==='sessions'?'target nights':unit)+' this week','ledger-rhythm-count'));
          if(h==='Sleep'&&g.mode==='sessions')row.append(make('p','At least '+fmt(g.minimum)+' hours per target night','ledger-help'));
          const meter=make('progress');meter.max=target;meter.value=Math.min(target,amount);meter.setAttribute('aria-label',label(h)+' weekly progress');row.append(meter);
        }else{const m=R.milestone(state.days,h,HCFG[h],preferences(),todayISO());row.append(make('p',fmt(m.amount)+' / '+fmt(g.target)+' '+HCFG[h].unit+' · '+(m.complete?'Completed':g.type==='deadline'?'Due '+pretty(g.due):'Milestone'),'ledger-rhythm-count'));if(g.type==='deadline'&&!m.complete&&g.due<todayISO())row.append(make('p','Past the chosen deadline · edit the plan or continue.','ledger-help'));}
        row.append(detailsInfo('Logging details for '+label(h),w.unlogged+' day'+(w.unlogged===1?'':'s')+' without a dated check-in'+(w.reported?' · includes a weekly catch-up':'')+'. Undated days stay unknown.'));
        if(w.conflict){row.append(make('p','Your weekly total conflicts with dated entries. Review it to keep progress accurate.','ledger-error'),button('Review catch-up',()=>catchupDialog(h,week)));}
        panel.append(row);
      }
      if(!focused.length)panel.append(make('p','Choose up to three habits to focus on. All other habits stay available.','ledger-help'));
      const actions=make('div',null,'ledger-actions'),choose=button('Choose focus habits',focusDialog);choose.id='ledger-choose-focus';actions.append(choose,button('Quick catch-up',catchupDialog));panel.append(actions);return panel;
    }
    function focusDialog(){
      if(blocked||busy)return;remember();const dialog=make('dialog',null,'ledger-dialog'),title=make('h2','Choose up to three focus habits');title.id='rhythm-focus-title';dialog.setAttribute('aria-labelledby',title.id);
      const selected=new Set(focusHabits()),form=make('form'),error=make('p',null,'ledger-error'),count=make('p',null,'ledger-focus-count');count.id='ledger-focus-count';count.setAttribute('role','status');const updateCount=()=>count.textContent=selected.size+' of 3 selected'+(selected.size===3?' · uncheck one to switch':'');updateCount();form.append(count);error.setAttribute('role','alert');
      for(const h of HABITS){const labelEl=make('label',label(h)),input=make('input');input.type='checkbox';input.value=h;input.checked=selected.has(h);input.addEventListener('change',()=>{if(input.checked&&selected.size>=3){input.checked=false;error.textContent='Keep up to three habits in focus.';return;}input.checked?selected.add(h):selected.delete(h);updateCount();error.textContent='';});labelEl.classList.add('ledger-focus-choice');labelEl.prepend(input);form.append(labelEl);}
      const submit=make('button','Save focus','ledger-button ledger-primary');submit.type='submit';const footer=make('div',null,'ledger-dialog-actions');footer.append(button('Cancel',()=>dialog.close()),submit);form.append(error,footer);
      form.addEventListener('submit',async e=>{e.preventDefault();submit.disabled=true;try{if(await saveRhythm({...preferences(),focus:[...selected]})){dialog.close();toast('Focus updated. All other habits are still available.');}else error.textContent='Not saved. Retry before closing.';}finally{submit.disabled=false;}});
      dialog.append(title,form);dialog.addEventListener('close',()=>{dialog.remove();document.getElementById('ledger-choose-focus')?.focus({preventScroll:true});});document.body.append(dialog);dialog.showModal();
    }
    function goalDialog(h){
      if(blocked||busy||!HABITS.includes(h))return;remember();
      const current=R.goal(h,HCFG[h],preferences()),dialog=make('dialog',null,'ledger-dialog'),title=make('h2',label(h)+' · Goal');title.id='rhythm-goal-title';dialog.setAttribute('aria-labelledby',title.id);
      const form=make('form'),error=make('p',null,'ledger-error');error.setAttribute('role','alert');
      function field(id,text,kind,value){const labelEl=make('label',text),input=make(kind==='select'?'select':'input');input.id=id;if(kind!=='select')input.type=kind;input.value=value;labelEl.append(input);form.append(labelEl);return input;}
      const type=field('rhythm-goal-type','Goal type','select','');for(const [v,t]of [['practice','Ongoing practice'],['milestone','Milestone'],['deadline','Actual deadline']]){const o=make('option',t);o.value=v;type.append(o);}type.value=current.type;
      const mode=field('rhythm-goal-mode','Weekly target measured in','select','');for(const [v,t]of [['sessions','Days completed'],['amount',HCFG[h].unit]]){const o=make('option',t);o.value=v;mode.append(o);}mode.value=current.mode;
      const normal=field('rhythm-goal-normal','Normal week target','number',current.normal),reduced=field('rhythm-goal-reduced','Smaller week target','number',current.reduced),target=field('rhythm-goal-target','Amount for this milestone ('+HCFG[h].unit+')','number',current.target),due=field('rhythm-goal-due','Deadline','date',current.due);
      const minimum=h==='Sleep'?field('rhythm-goal-minimum','Hours for a target night','number',current.minimum):null;if(minimum){minimum.min='0.1';minimum.max='24';minimum.step='any';minimum.required=true;}
      for(const input of [normal,reduced,target]){input.min='0.1';input.step='any';input.required=true;}
      const note=make('p',null,'ledger-help');form.append(note);
      function show(){for(const input of [normal,reduced]){input.min=mode.value==='sessions'?'1':'0.1';input.step=mode.value==='sessions'?'1':'any';input.max=mode.value==='sessions'?'7':'';}for(const input of [mode,normal,reduced]){input.parentNode.hidden=type.value!=='practice';input.disabled=type.value!=='practice';}for(const input of [target,due]){input.parentNode.hidden=type.value==='practice'||input===due&&type.value!=='deadline';input.disabled=input.parentNode.hidden;}due.required=type.value==='deadline';note.textContent=type.value==='practice'?'Use a weekly rhythm that fits your life.':current.type==='practice'?'This milestone starts from your current accumulated total. Earlier progress stays recorded.':'This milestone continues from its original starting amount.';}
      const showFields=()=>{show();if(minimum){minimum.parentNode.hidden=type.value!=='practice'||mode.value!=='sessions';minimum.disabled=minimum.parentNode.hidden;}};type.addEventListener('change',showFields);mode.addEventListener('change',showFields);showFields();
      const submit=make('button','Save goal','ledger-button ledger-primary');submit.type='submit';const footer=make('div',null,'ledger-dialog-actions');footer.append(button('Cancel',()=>dialog.close()),submit);form.append(error,footer);
      form.addEventListener('submit',async e=>{e.preventDefault();try{const g={type:type.value,mode:mode.value,normal:Number(normal.value),reduced:Number(reduced.value),target:Number(target.value),baseline:current.type==='practice'&&type.value!=='practice'?R.total(state.days,h,HCFG[h],preferences(),todayISO()):current.baseline,due:type.value==='deadline'?due.value:'',...(minimum?{minimum:Number(minimum.value)}:{})};R.validate({goals:{[h]:g}});submit.disabled=true;if(await saveRhythm({...preferences(),goals:{...(preferences().goals||{}),[h]:g}})){dialog.close();toast('Goal saved.');}else error.textContent='Not saved. Retry before closing.';}catch(err){error.textContent=err.message;}finally{submit.disabled=false;}});
      dialog.append(title,form);dialog.addEventListener('close',()=>{dialog.remove();[...app.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='Edit goal for '+label(h))?.focus({preventScroll:true});});document.body.append(dialog);dialog.showModal();type.focus();
    }
    function goalsDialog(){
      if(blocked||busy)return;const dialog=make('dialog',null,'ledger-dialog'),title=make('h2','Weekly goals & milestones');title.id='rhythm-goals-title';dialog.setAttribute('aria-labelledby',title.id);dialog.append(title);
      for(const h of HABITS){const g=R.goal(h,HCFG[h],preferences()),b=button(label(h),()=>{dialog.close();goalDialog(h);});b.classList.add('ledger-goal-choice');
        b.append(make('span',g.type==='practice'?fmt(g.normal)+(g.mode==='sessions'?(g.normal===1?' day':' days'):' '+HCFG[h].unit)+' a week':fmt(g.target)+' '+HCFG[h].unit+(g.type==='deadline'?' by '+pretty(g.due):''),'ledger-goal-value'));dialog.append(b);}
      const done=button('Done',()=>dialog.close()),danger=make('div',null,'ledger-goals-danger');done.classList.add('ledger-primary','ledger-goals-done');danger.append(make('p','Resetting archives your levels and starts them again at zero.','ledger-help'),button('Reset progress',()=>{dialog.close();resetProgressDialog();}));dialog.append(done,danger);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
    }
    function catchupDialog(chosenHabit,chosenWeek){
      if(blocked||busy)return;remember();const dialog=make('dialog',null,'ledger-dialog'),title=make('h2','Quick weekly catch-up');title.id='rhythm-catchup-title';dialog.setAttribute('aria-labelledby',title.id);
      const form=make('form'),weekLabel=make('label','Week'),week=make('select'),habitLabel=make('label','Habit'),habit=make('select');week.id='rhythm-catchup-week';habit.id='rhythm-catchup-habit';
      const weeks=new Set([R.weekStart(state.logDate),...Array.from({length:12},(_,i)=>R.addDays(R.weekStart(todayISO()),-i*7)),...Object.keys(preferences().catchups||{})]);
      for(const date of [...weeks].filter(d=>d<=todayISO()).sort().reverse()){const o=make('option',fmtDay(date)+' – '+fmtDay(R.addDays(date,6)));o.value=date;week.append(o);}week.value=validDate(chosenWeek)?chosenWeek:R.weekStart(state.logDate);
      for(const h of HABITS){const o=make('option',label(h));o.value=h;habit.append(o);}habit.value=HABITS.includes(chosenHabit)?chosenHabit:focusHabits()[0]||HABITS[0];
      weekLabel.append(week);habitLabel.append(habit);form.append(weekLabel,habitLabel);
      const amountLabel=make('label'),amount=make('input'),sessionsLabel=make('label','Completed days this week (if remembered)'),sessions=make('input'),recorded=make('p',null,'ledger-help'),error=make('p',null,'ledger-error');error.setAttribute('role','alert');amount.id='rhythm-catchup-amount';sessions.id='rhythm-catchup-sessions';amount.type=sessions.type='number';amount.step='any';sessions.step='1';amount.min=sessions.min='0';amount.required=sessions.required=true;amountLabel.append(amount);sessionsLabel.append(sessions);form.append(recorded,amountLabel,sessionsLabel,error);
      function refresh(){const h=habit.value,c=HCFG[h],w=weekStats(h,week.value),report=preferences().catchups?.[week.value]?.[h];amountLabel.replaceChildren(make('span','Total for the entire week ('+c.unit+')'),amount);amount.value=w.conflict?report.amount:w.amount;sessions.value=w.conflict?report.sessions:w.sessions;sessionsLabel.replaceChildren(make('span',h==='Sleep'?'Target nights this week':'Completed days this week (0 if unknown)'),sessions);sessionsLabel.hidden=c.kind==='count';amount.step=c.kind==='count'?'1':'any';amount.max=c.kind==='count'?'7':'';recorded.textContent=fmt(w.datedAmount)+' '+c.unit+' already dated. Enter the whole remembered total, including those entries. '+(h==='Sleep'?'Completed days must meet your '+fmt(R.goal(h,c,preferences()).minimum)+'-hour target. ':'')+'Catch-up adds only the difference; dates stay unknown.';}
      week.addEventListener('change',refresh);habit.addEventListener('change',refresh);refresh();
      const submit=make('button','Save weekly total','ledger-button ledger-primary');submit.type='submit';const footer=make('div',null,'ledger-dialog-actions');footer.append(button('Cancel',()=>dialog.close()),submit);form.append(footer);
      form.addEventListener('submit',async e=>{e.preventDefault();try{const h=habit.value,c=HCFG[h],w=weekStats(h,week.value),row={amount:Number(amount.value),sessions:c.kind==='count'?Number(amount.value):Number(sessions.value)},span=Math.min(7,Math.round((isoToNum(todayISO())-isoToNum(week.value))/86400000)+1);R.validate({catchups:{[week.value]:{[h]:row}}});if(row.amount<w.datedAmount||row.sessions<w.datedSessions)throw Error('A weekly total cannot be below the activity already logged on individual dates. Edit those dates first.');if(row.sessions>span-w.misses)throw Error('Only '+(span-w.misses)+' days are available after your dated missed or below-target entries. Review those dates or lower this total.');if(h==='Sleep'&&row.sessions*R.goal(h,c,preferences()).minimum>row.amount)throw Error('The sleep total is too low for that many target nights.');if(row.sessions>0&&row.amount===0)throw Error('Enter an amount for completed days.');const before=compute(state.days,state.goals);submit.disabled=true;const next={...preferences(),catchups:{...(preferences().catchups||{}),[week.value]:{...(preferences().catchups?.[week.value]||{}),[h]:row}}};if(await saveRhythm(next)){const after=compute(state.days,state.goals);celebrate(before,after,week.value);drafts.rhythm.earned=[...new Set([...(preferences().earned||[]),...ACHV.filter(a=>a.test(after)).map(a=>a.name)])];await write(DRAFTKEY,JSON.stringify(drafts));dialog.close();render();toast('Weekly total saved. Dates remain unrecorded.');}else error.textContent='Not saved. Retry before closing.';}catch(err){error.textContent=err.message;}finally{submit.disabled=false;}});
      dialog.append(title,form);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
    }
    function xpMeter(progress,name){const meter=make('progress',null,'ledger-xp-meter');meter.max=progress.cost;meter.value=progress.into;meter.setAttribute('aria-label',name+' XP toward next level');return meter;}
    function lastingProgress(data){
      const panel=make('section',null,'panel ledger-overall ledger-lasting ledger-feature ledger-level-feature');panel.id='ledger-lifetime-levels';
      const rail=make('div',null,'ledger-feature-rail');rail.append(make('span','Lifetime progress'),detailsInfo('How lifetime levels work','Saved activity earns 100 XP per standard check-in amount; partial amounts earn partial XP. Habit thresholds are calibrated to reach Level 99 after about 52 weeks at their original normal weekly rhythm. Values use the combined rhythms of their habits. Life Level 99 takes 3,224 standard check-ins, about 52 weeks at the original weekly rhythms across all 13 habits. Your habit XP builds its value and your overall Life Level. Hiding a habit keeps its earned XP. There is no maximum level, annual reset, missed-day penalty or streak multiplier. Weekly targets and goal edits do not change XP. Catch-up counts once. Correcting or undoing an entry recalculates its XP.'));
      const heading=featureHeading('Life Level '+data.life.level,{name:'Life Level',cat:'Mastery'});heading.querySelector('h2').id='ledger-life-level';
      const body=make('div',null,'ledger-feature-body');body.append(make('p',fmt(data.life.xp)+' lifetime XP','ledger-feature-description'),xpMeter(data.life,'Life'),make('p',fmt(Math.ceil(data.life.remaining))+' XP to Level '+(data.life.level+1),'ledger-feature-detail'));
      const footer=make('div',null,'ledger-feature-footer'),rewards=button('Explore rewards',viewPersonalRewards);rewards.classList.add('ledger-feature-action');footer.append(rewards);panel.append(rail,heading,body,footer);
      const map=make('div',null,'ledger-level-constellation');map.append(make('h3','Levels by value'));
      const drawing=lifeMap(data);
      const key=make('div',null,'ledger-value-key');for(const p of data.pillars){const b=button(p.title+' · Level '+p.level,()=>{state.active=p.key;state.openP=p.key;render();const target=app.querySelector('[data-act="pillar"][data-key="'+p.key+'"]');target?.scrollIntoView({block:'center',behavior:'instant'});target?.focus({preventScroll:true});});b.dataset.value=p.key;b.dataset.selected=String(valueScope===p.key);key.append(b);}
      map.append(drawing,key);panel.append(map);
      return panel;
    }
    let openRecord;
    function readingShelf(){
      const panel=make('section',null,'panel ledger-reading-shelf'),days=state.days.filter(d=>d.date&&Number(d.units?.Read)>0).sort((a,b)=>a.date.localeCompare(b.date));
      panel.append(make('h2','Reading shelf'));
      let total=0;
      const entries=days.map(d=>{const start=total;total+=d.units.Read;return {date:d.date,start,end:total};});
      panel.append(make('p',fmt(total)+' pages in dated entries · 100 pages per spine','ledger-help'));
      const rack=make('div',null,'ledger-spines'),detail=make('div',null,'ledger-spine-detail');detail.setAttribute('aria-live','polite');
      let page=Math.max(0,Math.ceil(total/100)-24);
      function paint(){
        rack.replaceChildren();detail.replaceChildren();
        if(page>0)rack.append(button('Earlier spines',()=>{page=Math.max(0,page-24);paint();}));
        for(let i=page;i<Math.min(page+24,Math.ceil(total/100));i++){
          const start=i*100,end=Math.min(start+100,total),spine=button(String(i+1),()=>{
            detail.replaceChildren(make('strong','Spine '+(i+1)+' · '+fmt(end-start)+' pages'));
            for(const d of entries){const n=Math.min(end,d.end)-Math.max(start,d.start);if(n>0)detail.append(button(pretty(d.date)+' · '+fmt(n)+' pages',()=>openRecord?.(d.date)));}
          });
          spine.className='ledger-spine';spine.style.setProperty('--fill',(end-start)+'%');spine.setAttribute('aria-label','Open spine '+(i+1)+', '+fmt(end-start)+' pages');rack.append(spine);
        }
        if(page+24<Math.ceil(total/100))rack.append(button('Later spines',()=>{page+=24;paint();}));
      }
      if(total){paint();panel.append(rack,detail);}else panel.append(make('p','Log pages under Read to start your first spine.'));
      if(state.days.some(d=>!d.date&&d.units?.Read)||Object.values(preferences().catchups||{}).some(w=>w.Read))panel.append(make('small','Undated entries and weekly catch-ups stay in lifetime totals. Only dated pages appear on the shelf.'));
      return panel;
    }
    function habitReturns(){
      const panel=make('section',null,'panel ledger-returns'),last=new Map(),returns=[];
      panel.append(make('h2','Back in rhythm'));
      for(const d of [...state.days].filter(d=>d.date).sort((a,b)=>a.date.localeCompare(b.date))){
        for(const [h,n] of Object.entries(d.units||{})){if(!HCFG[h]||n<=0)continue;
          const gap=last.has(h)?Math.round((isoToNum(d.date)-isoToNum(last.get(h)))/86400000)-1:0;
          if(gap>=7)returns.push({h,n,date:d.date,gap});
          last.set(h,d.date);
        }
      }
      const list=make('div',null,'ledger-return-list');let limit=4;
      function paint(){list.replaceChildren();for(const r of returns.slice(-limit).reverse()){
        const b=button(label(r.h)+' · '+pretty(r.date),()=>openRecord?.(r.date));
        b.append(make('small',fmt(r.n)+' '+HCFG[r.h].unit+' after '+r.gap+' days without a logged entry'));list.append(b);
      }if(returns.length>limit)list.append(button('Earlier returns',()=>{limit+=8;paint();}));}
      if(returns.length){paint();panel.append(list);}else panel.append(make('p','A return appears when you log a habit after seven or more days without an entry.','ledger-help'));
      return panel;
    }
    function recentPanel(){
      const panel=make('details',null,'ledger-history');panel.id='ledger-recent';
      const pillar=PILLARS.find(p=>p.key===valueScope),habits=pillar?.habits||HABITS;
      panel.append(make('summary','Weekly rhythm · '+(pillar?.title||'All values')));
      for(let i=0;i<4;i++){
        const week=R.addDays(R.weekStart(todayISO()),-i*7),group=make('details',null,'orbit-week');
        const stats=habits.map(h=>({h,stats:weekStats(h,week)}));
        const count=stats.reduce((sum,v)=>sum+v.stats.sessions,0);
        group.append(make('summary',fmtDay(week)+' – '+fmtDay(R.addDays(week,6))+' · '+count+' check-ins'));
        for(const item of stats){
          group.append(make('p',label(item.h)+' · '+fmt(item.stats.sessions)+' days'+(item.stats.reported?' · includes catch-up':''),'ledger-help'));
        }
        panel.append(group);
      }
      return panel;
    }
    pillarCard=function(p,habits,expected,open){
      const rows=p.habits.map(h=>{const hs=habits[h];return '<div class="ledger-rhythm-row"><div class="ledger-rhythm-heading"><span>'+esc(label(h))+'</span><strong>Level '+hs.level+'</strong></div><p class="ledger-help">'+fmt(hs.total)+' '+esc(HCFG[h].unit)+' · '+fmt(hs.xp)+' XP</p><progress class="ledger-xp-meter" max="'+hs.cost+'" value="'+hs.into+'" aria-label="'+esc(label(h))+' XP toward next level"></progress><p class="ledger-help">100 XP per '+fmt(R.xpUnit(HCFG[h]))+' '+esc(HCFG[h].unit)+' · '+fmt(Math.ceil(hs.remaining))+' XP to next level</p></div>';}).join('');
      return '<section class="panel card ledger-value" style="--ledger-value:'+p.color+';padding:16px;border-color:'+(open?p.color:'var(--neo-line)')+'"><button class="ledger-rhythm-heading ledger-value-toggle" data-act="pillar" data-key="'+esc(p.key)+'" aria-expanded="'+open+'" aria-controls="ledger-value-details-'+esc(p.key)+'">'+iconSVG(p.icon,p.color)+'<span class="cinzel">'+esc(p.title)+'</span><strong class="mono ledger-value-level">Level '+p.level+'</strong><span class="ledger-value-chevron" aria-hidden="true"></span></button><p class="ledger-help">'+fmt(p.xp)+' XP · '+fmt(Math.ceil(p.remaining))+' XP to Level '+(p.level+1)+'</p><progress class="ledger-xp-meter" max="'+p.cost+'" value="'+p.into+'" aria-label="'+esc(p.title)+' XP toward next level"></progress><div id="ledger-value-details-'+esc(p.key)+'"'+(open?'':' hidden')+'>'+ (open?rows:'')+'</div></section>';
    };
    function decorateRhythm(log,data){
      for(const key of ['forecast','pace','oracle','outcomes','chronicle','consistency'])app.querySelector('[data-act="section"][data-key="'+key+'"]')?.closest('.panel')?.remove();
      app.querySelector('.ledger-overall')?.replaceWith(lastingProgress(data));
      const identity=app.querySelector('.ledger-identity');if(identity)identity.innerHTML='<h1 class="cinzel">Your progress</h1>';
      const badge=app.querySelector('.appbar-lvl');if(badge)badge.textContent='LV '+data.life.level;
      const tools=app.querySelector('[data-act="export"]')?.parentNode;
      app.querySelector('[data-act="reset"]')?.remove();app.querySelector('[data-act="card"]')?.remove();
      if(tools){const b=button('Quick catch-up',catchupDialog);tools.append(b);}
      const storageNote=app.querySelector('.ledger-storage-note');if(storageNote)storageNote.textContent='Saved on this device · export a backup to keep or move your record';
      if(log){log.before(rhythmPanel());
        for(const row of log.querySelectorAll('.row,.ledger-habit-card')){const control=row.querySelector('[data-habit]'),h=control?.dataset.habit;if(!h)continue;
          const meta=make('div',null,'ledger-checkin-state'),statusText=make('span',state.draft[h]>0?(dayEntryFor(state.logDate)?.units?.[h]===state.draft[h]?'Saved':'Edited'):state.draftMissed?.includes(h)?'Didn’t do':'Not recorded');statusText.classList.add('ledger-habit-status');statusText.dataset.state=statusText.textContent==='Not recorded'?'unknown':'known';meta.append(weekLine(h),statusText);
          const missed=button(state.draftMissed?.includes(h)?'Leave unknown':'Didn’t do',()=>saveHabit(h,0,!state.draftMissed?.includes(h)));missed.classList.add('ledger-missed');missed.setAttribute('aria-label',(state.draftMissed?.includes(h)?'Leave unknown: ':'Did not do: ')+label(h));const corrections=make('div',null,'ledger-habit-corrections');
          if(dayEntryFor(state.logDate)?.units?.[h]>0){
            const date=state.logDate,clear=button('Clear entry',()=>saveHabit(h,0,false,false,date));clear.classList.add('ledger-missed','ledger-clear-entry');clear.setAttribute('aria-label','Clear saved '+label(h)+' entry');corrections.append(clear);
          }
          corrections.append(missed);meta.append(corrections);row.append(meta);if(row.classList.contains('row')&&HCFG[h].kind!=='count')amountButton(row,h);
        }
      }
    }

    function amountError(input,message){
      const card=input.closest('.ledger-habit-card,.row');if(!card)return;
      const id='ledger-amount-error-'+HABITS.indexOf(input.dataset.habit);document.getElementById(id)?.remove();
      const error=make('p',message,'ledger-entry-error');error.id=id;error.setAttribute('role','alert');
      input.parentNode.append(error);input.setAttribute('aria-describedby',id);input.setAttribute('aria-invalid','true');input.focus();
    }

    // Draft amount taps do not change saved XP or history. Keep the current card,
    // its focus, disclosures and text fields in place instead of rebuilding tabs.
    function changeCardAmount(el,act){

      const h=el.dataset.habit,c=HCFG[h],card=el.closest('.ledger-habit-card,.row');
      const input=card?.querySelector('[data-act="num"]');
      if(!input||!c||c.kind==='count')return false;
      input.value=String(adjustQuantity(input.value,act==='inc'?c.step:-c.step));
      const error=input.getAttribute('aria-describedby');
      if(error?.startsWith('ledger-amount-error-')){document.getElementById(error)?.remove();input.removeAttribute('aria-describedby');}
      quantityEditors.get(input)?.edit();status();
      return true;
    }

    function paintActiveCard(){
      const frame=app.querySelector('.ledger-deck-frame');if(!frame)return;
      const h=HABITS[state.cardIndex],key=HABIT_PILLAR[h]?.key;
      frame.style.setProperty('--ledger-active-accent','var(--neo-'+({HEALTH:'green',GROWTH:'violet',WEALTH:'accent',DISCIPLINE:'blue',CONNECTION:'rose'}[key]||'accent')+')');
      frame.dataset.value=key||'';
      frame.dataset.entered=String((state.draft[h]||0)>0);
    }
    function refreshCheckinState(h){
      updateDailyFocus();
      for(const row of app.querySelectorAll('.row,.ledger-habit-card')){if(row.querySelector('[data-habit]')?.dataset.habit!==h)continue;
        if(row.classList.contains('ledger-habit-card'))updateCardDial(row,h);
        const known=state.draftMissed?.includes(h),status=row.querySelector('.ledger-habit-status');if(status)status.textContent=state.draft[h]>0?(dayEntryFor(state.logDate)?.units?.[h]===state.draft[h]?'Saved':'Edited'):known?'Didn’t do':'Not recorded';if(status)status.dataset.state=status.textContent==='Not recorded'?'unknown':'known';
        const missed=row.querySelector('.ledger-missed');if(missed){missed.textContent=known?'Leave unknown':'Didn’t do';missed.setAttribute('aria-label',(known?'Leave unknown: ':'Did not do: ')+label(h));}
      }
      const count=app.querySelector('.ledger-log-heading .mono');if(count)count.textContent=HABITS.filter(h=>state.draft[h]>0).length+' activities entered';paintActiveCard();
    }

    const originalQuest=questLog,originalSettings=settingsView,originalDeckChrome=updateDeckChrome;
    function withLiteralUnits(fn){const units=Object.fromEntries(Object.entries(HCFG).map(([key,c])=>[key,c.unit]));try{Object.values(HCFG).forEach(c=>c.unit=esc(c.unit));return fn();}finally{for(const [key,unit]of Object.entries(units))HCFG[key].unit=unit;}}
    questLog=function(draft){return withLiteralUnits(()=>originalQuest(draft,1));};
    settingsView=function(){return withLiteralUnits(()=>originalSettings());};
    updateDeckChrome=function(idx,n){
      originalDeckChrome(idx,n);
      const prev=document.getElementById('deckPrev'),next=document.getElementById('deckNext');
      if(prev){prev.disabled=idx===0;prev.setAttribute('aria-label','Previous habit');}
      if(next){next.disabled=idx>=n-1;next.textContent=idx>=n-1?'End':'Next ›';next.setAttribute('aria-label','Next habit');}
      const counter=document.getElementById('deckCounter');if(counter){counter.setAttribute('aria-live','polite');counter.setAttribute('aria-atomic','true');}
      [...app.querySelectorAll('.ledger-habit-card')].forEach((card,i)=>{const info=card.querySelector('.ledger-card-definition');if(info)info.hidden=i!==idx;card.inert=i!==idx;card.setAttribute('aria-hidden',String(i!==idx));card.setAttribute('role','group');card.setAttribute('aria-label',label(HABITS[i])+' · '+(i+1)+' of '+n);});
      const picker=document.getElementById('ledger-habit-picker');if(picker)picker.value=HABITS[idx];
      const caption=app.querySelector('.ledger-switcher-caption');if(caption)caption.textContent=label(HABITS[idx]);
      paintActiveCard();
    };
    const originalLevelView=levelUpView;
    function rewardDialog(markup){return markup.replace('<div class="overlay"','<dialog class="overlay ledger-reward"').replace(/<\/div>$/, '</dialog>');}
    levelUpView=info=>rewardDialog(originalLevelView(info)).replace('<dialog ','<dialog data-moment="'+esc(info?.title||'')+'" ');
    achvView=()=>{
      const a=state.achvQueue?.[0];if(!a)return '';
      const data=compute(state.days,state.goals),earned=ACHV.filter(x=>x.test(data)),got=a.test(data),rows=awardRows(data,earned),track=achievementTrackers(data,earned).find(t=>t.name===a.name),info=awardInfo(a),date=earnedDates(rows).get(a.name);
      const live=!state.achvReview,badge=achievementBadge(a,got,track?.fraction),claimed=new Set(earned.map(x=>x.name)),after=info.habit&&got?habitAwards().filter(([name,h,n])=>h===info.habit&&n>info.target&&!claimed.has(name)&&ACHV.some(x=>x.name===name)).sort((x,y)=>x[2]-y[2])[0]:null;
      const pack=collectionAwards(earned),button=(act,text,cls)=>'<button class="btn '+(cls||'')+'" data-act="'+act+'">'+text+'</button>';
      return '<dialog class="overlay ledger-reward ledger-award-detail" role="dialog" aria-modal="true"'+(live?' data-moment="'+esc(a.name)+'"':'')+' data-value="'+info.value+'" data-tier="'+info.tier+'"><div class="panel"><div class="eyebrow">'+(live?'Achievement unlocked':got?'Earned'+(date?' '+pretty(date):''):'Not yet earned')+'</div>'
        +'<span class="ledger-achievement-badge" data-category="'+esc(a.cat)+'" data-unlocked="'+got+'" data-tier="'+info.tier+'" data-value="'+info.value+'">'+badge.innerHTML+'</span><h2>'+esc(a.name)+'</h2><p class="ledger-award-tier">'+TIERS[info.tier]+' · '+esc(a.cat)+'</p><p>'+esc(a.desc)+'</p>'
        +(track?'<progress class="ledger-xp-meter" max="'+track.target+'" value="'+track.current+'" aria-label="'+esc(a.name)+' progress"></progress><p class="ledger-help">'+fmt(track.current)+' / '+fmt(track.target)+' '+esc(track.unit)+'</p><button class="ledger-button" data-act="milestone" data-name="'+esc(a.name)+'">Make this my next milestone</button>':'')
        +(got?'<p class="ledger-help">'+earned.length+' of '+pack.length+' collected'+(after?'. Next: '+esc(after[0])+' at '+fmt(after[2])+' '+esc(HCFG[info.habit]?.unit||''):'')+'</p>':'')
        +button('achvNext',state.achvReview?'Close':state.achvQueue.length>1?'Next · '+(state.achvQueue.length-1)+' more':'Continue','ledger-award-continue')+(live?button('achvAll','See all achievements'):got?button('achvReplay','Replay unlock'):'')+'</div></dialog>';
    };
    let rewardOpener=null,progressInfoOpen=false;
    const originalRender=render;
    // The lifetime interface removes these retired season panels after every
    // legacy render. Do not calculate their unused tables and forecasts first.
    forecast=paceCoach=oracle=outcomesPanel=chronicle=consistencyPanel=()=> '';
    oracleInsights=()=>[];
    render=function(){
      const active=document.activeElement,restoreControl=active?.dataset&&['inc','dec','logmode','pillar'].includes(active.dataset.act)?{...active.dataset}:null;
      if(!rewardOpener&&(state.levelInfo||state.achvQueue?.length)){const active=document.activeElement;rewardOpener=active?.dataset?.act==='relic'?'[data-act="relic"][data-idx="'+active.dataset.idx+'"]':'[data-act="commit"]';}
      originalRender(true);
      for(const [i,card]of [...app.querySelectorAll('.ledger-habit-card')].entries()){
        const header=make('div',null,'ledger-card-heading'),identity=make('div',null,'ledger-card-identity');
        const avatar=card.firstElementChild,title=card.querySelector('.cinzel'),category=card.querySelector('.eyebrow'),info=card.querySelector('[data-act="hinfo"]');
        avatar.classList.add('ledger-card-avatar');const art=make('div',null,'ledger-card-art');art.append(cardArtwork(avatar));identity.append(title);if(category)identity.append(category);header.append(art,identity);if(info){info.textContent='i';header.append(info);}card.prepend(header);
        title.setAttribute('role','heading');title.setAttribute('aria-level','1');
        const h=HABITS[i],c=HCFG[h],amount=c.kind==='count'?1:c.step;
        updateCardDial(card,h);
        const check=card.querySelector('[data-act="toggle"]');if(check&&state.draft[h]>0&&!dayEntryFor(state.logDate)?.units?.[h])check.replaceChildren(make('span','Mark done'));if(check){const text=check.querySelector('span');if(text){text.textContent='Mark done';const mark=make('span','+','ledger-mark-symbol');mark.setAttribute('aria-hidden','true');check.append(mark);}else check.append(make('span','Saved · tap to clear'));const siblings=[...check.parentNode.children],caption=siblings[siblings.indexOf(check)+1];if(caption?.tagName==='DIV'&&/^(Mark it done|Mark done|Done today)/.test(caption.textContent.trim()))caption.remove();}
        card.style.setProperty('--ledger-card-accent','var(--neo-'+({HEALTH:'green',GROWTH:'violet',WEALTH:'accent',DISCIPLINE:'blue',CONNECTION:'rose'}[HABIT_PILLAR[h]?.key]||'accent')+')');
        (card.querySelector('.ledger-amount-controls')||check)?.parentNode.classList.add('ledger-card-entry');
        const xp=Number((amount/R.xpUnit(c)*100).toFixed(2));
        const hint=make('div',null,'ledger-card-xp');
        if(c.kind!=='count')hint.append(make('span','+'+fmt(amount)+' '+c.unit+' per tap · '));
        hint.append(make('strong','+'+xp+' XP'),make('span',' when saved','ledger-xp-save-note'));
        hint.title='XP is earned when you save this entry.';
        const old=card.querySelector('.ledger-tap-amount');
        if(old)old.replaceWith(hint);else check?.after(hint);
        if(check)header.before(check);
        if(c.kind!=='count')amountButton(card,h);

      }
      const data=compute(state.days,state.goals),earned=ACHV.filter(a=>a.test(data));
      for(const heading of app.querySelectorAll('.eyebrow'))if(heading.textContent.startsWith('The Five Values')){
        const info=make('details',null,'ledger-progress-info ledger-values-info'),summary=make('summary','i');summary.setAttribute('aria-label','How values and achievements work');info.open=progressInfoOpen;info.addEventListener('toggle',()=>progressInfoOpen=info.open);
        info.append(summary,make('p','Saved activity earns lifetime XP for habits, values and your Life Level. Habit and value levels are calibrated to about a year at their original normal rhythms. Life Level 99 takes 3,224 standard check-ins, about a year across the original 13 habits. Levels have no ceiling or time limit. Recent rhythm is shown separately. Unknown days stay unknown. Earned achievements stay claimed when a week is smaller or a goal changes.','ledger-help'));heading.after(info);
      }
      const reward=app.querySelector('dialog.ledger-reward');
      if(reward){reward.setAttribute('aria-label',state.levelInfo?.title||state.achvQueue[0]?.name||'Achievement');reward.addEventListener('cancel',e=>{e.preventDefault();clearCelebrations();render();});reward.showModal();}
      else if(rewardOpener){app.querySelector(rewardOpener)?.focus();rewardOpener=null;}
      for(const node of app.querySelectorAll('[data-act="node"]')){const p=data.pillars.find(p=>p.key===node.dataset.key);node.setAttribute('role','button');node.setAttribute('tabindex','0');node.setAttribute('aria-label',p.title+' · Level '+p.level);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();node.click();}});}
      for(const relic of app.querySelectorAll('[data-act="relic"]')){const a=ACHV[+relic.dataset.idx];relic.setAttribute('role','button');relic.setAttribute('tabindex','0');relic.setAttribute('aria-label',a.name+(a.test(data)?' · Earned':' · Locked'));relic.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();relic.click();}});}

      const log=app.querySelector('[data-act="logdate"]')?.closest('.panel');if(log){log.id='ledger-log';const actions=make('div',null,'ledger-actions');actions.append(button('Today',()=>selectDate(todayISO())),button('Yesterday',()=>selectDate(numToISO(isoToNum(todayISO())-86400000))));const stateLabel=make('p',null,'ledger-help');stateLabel.id='ledger-draft-status';stateLabel.setAttribute('role','status');actions.append(stateLabel);const achievements=button('Achievements · '+earned.length+' earned',()=>{setDashboardView('achievements');});actions.append(achievements);log.prepend(actions);if(saveFeedback){const feedback=make('p',saveFeedback,'ledger-save-feedback');feedback.id='ledger-save-feedback';feedback.setAttribute('role','status');log.prepend(feedback);}const dateInput=log.querySelector('[data-act="logdate"]');dateInput.setAttribute('aria-label','Date to log');dateInput.parentNode.classList.add('ledger-date-row');const note=log.querySelector('[data-act="note"]');note?.setAttribute('aria-label','Daily note');}
      if(log){const heading=log.querySelector('.ledger-log-heading');if(heading){heading.firstElementChild.hidden=true;const count=heading.querySelector('.mono');count.textContent=HABITS.filter(h=>state.draft[h]>0).length+' activities entered';count.parentNode.classList.add('ledger-entry-count');}
        log.querySelector('[data-act="logmode"]')?.parentNode.classList.add('ledger-log-mode');
        const rows=[...log.querySelectorAll('.row')];if(rows.length){const records=make('div',null,'ledger-list-records');rows[0].before(records);records.append(...rows);for(const row of rows){row.firstElementChild.classList.add('ledger-list-avatar');row.dataset.value=HABIT_PILLAR[row.querySelector('[data-habit]')?.dataset.habit]?.key||'';}}
        const counter=log.querySelector('#deckCounter');if(counter){const picker=make('select',null,'ledger-habit-picker');picker.id='ledger-habit-picker';picker.setAttribute('aria-label','Jump to a habit');for(const h of HABITS){const option=make('option',label(h));option.value=h;picker.append(option);}picker.value=HABITS[state.cardIndex];picker.addEventListener('change',()=>{goCard(HABITS.indexOf(picker.value));});counter.parentNode.classList.add('ledger-card-picker');counter.parentNode.firstElementChild.replaceWith(picker);}
      }
      const bar=app.querySelector('.appbar');if(bar){const jump=button('Log today',()=>selectDate(todayISO()));bar.after(jump);jump.classList.add('ledger-jump');}
      if(log)log.querySelector('[data-act="logdate"]')?.parentNode.after(leisurePanel());
      paintLeisureClock();
      decorateRhythm(log,data);
      const saved=make('details',null,'ledger-history');saved.id='ledger-history';saved.open=historyOpen;const summary=make('summary','Saved days · '+state.days.length+(Object.keys(drafts.days).length?' · '+Object.keys(drafts.days).length+' drafts':''));saved.append(summary);saved.addEventListener('toggle',()=>historyOpen=saved.open);const dates=[...new Set([...state.days.filter(d=>d.date).map(d=>d.date),...Object.keys(drafts.days)])].sort().reverse();dates.slice(0,historyLimit).forEach(date=>{const d=drafts.days[date]||dayEntryFor(date),b=button(pretty(date)+(drafts.days[date]?' · Draft':''),()=>selectDate(date));b.classList.add('ledger-history-day');const done=Object.entries(d.units||{}).filter(([,v])=>Number(v)>0).map(([h])=>label(h));if(done.length)b.append(make('span',done.length+(done.length===1?' activity · ':' activities · ')+done.slice(0,3).join(', ')+(done.length>3?' and '+(done.length-3)+' more':''),'ledger-history-meta'));if(d.note)b.append(make('span',d.note,'ledger-help'));saved.append(b);});if(dates.length>historyLimit)saved.append(button('Show earlier days',()=>{historyLimit+=28;historyOpen=true;render();document.getElementById('ledger-history')?.scrollIntoView({block:'start'});}));if(!dates.length)saved.append(make('p','Your saved dates will appear here.'));if(state.days.some(d=>!d.date))saved.append(make('p','Undated legacy entries remain in your backup.'));log?.after(saved);
      for(const el of app.querySelectorAll('[data-act="toggle"],[data-act="num"],[data-act="inc"],[data-act="dec"]')){const h=el.dataset.habit;if(!h)continue;const act=el.dataset.act;el.setAttribute('aria-label',(act==='toggle'?(dayEntryFor(state.logDate)?.units?.[h]>0?'Clear saved check-in: ':'Mark done: '):act==='inc'?'Increase ':act==='dec'?'Decrease ':'Amount for ')+label(h));if(act==='toggle'){const saved=!!dayEntryFor(state.logDate)?.units?.[h];el.setAttribute('aria-pressed',String(saved));
        const row=el.closest('.row');if(row){const unit=row.children[1]?.children[1];if(unit)unit.textContent=HCFG[h].unit;el.replaceChildren();if(saved)el.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="m4 12 5 5 11-11" fill="none" stroke="currentColor" stroke-width="3"/></svg>';el.append(make('span',saved?'Done':'Mark done'));}}
      }
      for(const el of app.querySelectorAll('[data-act="mood"]'))el.setAttribute('aria-pressed',String(state.draftMood===+el.dataset.v));
      const prev=document.getElementById('deckPrev'),next=document.getElementById('deckNext');if(prev){prev.disabled=state.cardIndex===0;prev.setAttribute('aria-label','Previous habit');}if(next)next.disabled=state.cardIndex>=HABITS.length-1;
      composeDashboard(log,data,earned);window.SuiteSettings?.adopt();
      updateDailyFocus();
      const instrument=dashboardView==='today'?'ledger-today-readout':dashboardView==='achievements'?'ledger-achievement-readout':null;
      activateProjection(instrument&&document.getElementById(instrument),dashboardView==='achievements'?'award':'globe');
      highlightEarnedBadges();
      updateDeckChrome(state.cardIndex,HABITS.length);
      for(const mode of log?.querySelectorAll('[data-act="logmode"]')||[])mode.setAttribute('aria-pressed',String(mode.dataset.mode===state.logMode));
      paintLeisureClock();status();mountReleaseNotice();window.CoreAppFinish?.layoutOpening?.();
      if(restoreControl)[...app.querySelectorAll('button')].find(b=>b.dataset.act===restoreControl.act&&b.dataset.habit===restoreControl.habit&&b.dataset.mode===restoreControl.mode&&b.dataset.key===restoreControl.key)?.focus({preventScroll:true});
    };
    const trackingPanels='.ledger-opening,.ledger-habit-card,.ledger-list-records>.row,.ledger-achievement-record,.ledger-feature';
    app.addEventListener('pointermove',event=>{
      if(event.pointerType!=='mouse'||!motionAllowed())return;
      const panel=event.target.closest(trackingPanels);
      if(!panel)return;
      const bounds=panel.getBoundingClientRect();
      if(!bounds.width||!bounds.height)return;
      panel.style.setProperty('--ledger-pointer-x',100*(event.clientX-bounds.left)/bounds.width+'%');
      panel.style.setProperty('--ledger-pointer-y',100*(event.clientY-bounds.top)/bounds.height+'%');
      panel.dataset.tracking='';
    });
    app.addEventListener('pointerout',event=>{
      const panel=event.target.closest(trackingPanels);
      if(panel&&!panel.contains(event.relatedTarget))delete panel.dataset.tracking;
    });
    // Keep the keyboard and its layout until the tapped action receives click.
    // Moving focus before click can dismiss it before Done / Save activates.
    // Native click remains the only activation; scrolling and cancelled taps save nothing.
    app.addEventListener('mousedown',e=>{
      if(!e.cancelable||e.button>0)return;
      const input=document.activeElement,control=e.target.closest('button');
      if(!input?.matches?.('#ledger-log input.num,#ledger-log textarea')||!control||control.disabled)return;
      if(control.matches('.ledger-amount-done,[data-act="commit"],[data-act="inc"],[data-act="dec"],[data-act="toggle"],[data-act="cardprev"],[data-act="cardnext"]'))e.preventDefault();
    });
    app.addEventListener('click',e=>{
      const el=e.target.closest('[data-act]');if(!el)return;if(blocked||busy){e.stopImmediatePropagation();return;}
      const act=el.dataset.act;
      if((act==='inc'||act==='dec')&&changeCardAmount(el,act)){e.stopImmediatePropagation();return;}
      if(act==='toggle'){e.stopImmediatePropagation();const h=el.dataset.habit;saveHabit(h,dayEntryFor(state.logDate)?.units?.[h]>0?0:1);return;}
      if(act==='milestone'){e.stopImmediatePropagation();chooseMilestone(el.dataset.name);clearCelebrations();setDashboardView('achievements');document.getElementById('ledger-next-milestone')?.scrollIntoView({block:'start'});return;}if(act==='achvReplay'){e.stopImmediatePropagation();state.achvReview=false;render();return;}
      if(act==='relic'){const a=ACHV[+el.dataset.idx];if(a&&freshAwards.delete(a.name))delete el.dataset.fresh;}
      if(act==='achvAll'){dashboardView='achievements';setTimeout(()=>app.querySelector('.ledger-achievement-record[data-fresh]')?.scrollIntoView({block:'center',behavior:motionAllowed()?'smooth':'instant'}),60);}
      if(act==='reset'){e.stopImmediatePropagation();return;}
      if(act==='settings'){e.stopImmediatePropagation();goalsDialog();}
      if(act==='clear'){e.stopImmediatePropagation();confirmAction('Clear this draft?','Saved days remain in your history. Save day is required to replace an existing entry.','Clear draft',()=>{state.draft=freshDraft();state.draftMood=0;state.draftNote='';photoJob++;photoBusy=false;state.draftPhoto='';state.draftScreen=emptyScreen();state.draftLeisure=emptyLeisure();state.draftMissed=[];remember();render();});}
      if(act==='delmetric'){e.stopImmediatePropagation();removeMetric(el.dataset.id);}
      if(act==='restoreHabits'){e.stopImmediatePropagation();confirmAction('Restore the default habits?','Original habit names, locations and visibility return. Your custom habits and saved entries stay.','Restore habits',()=>{for(const h of Object.keys(DEFAULT_HCFG))for(const field of ['renames','moves','hidden','crit'])delete userModel[field][h];saveModel();rebuildModel();render();});}
    },true);
    app.addEventListener('click',e=>{const act=e.target.closest('[data-act]')?.dataset.act;if(['toggle','inc','dec','mood','logmode'].includes(act)){state.draftMissed=(state.draftMissed||[]).filter(h=>!(state.draft[h]>0));remember();status();}});
    app.addEventListener('input',e=>{if(blocked||busy)return;const errorId=e.target.getAttribute?.('aria-describedby');if(errorId?.startsWith('ledger-amount-error-')){document.getElementById(errorId)?.remove();e.target.removeAttribute('aria-describedby');}const act=e.target.dataset.act;if(act==='note'){state.draftNote=e.target.value;remember();}else if(act==='num'&&quantityEditors.get(e.target)?.edit()){document.getElementById('ledger-leisure')?.replaceWith(leisurePanel());paintLeisureClock();}});
    app.addEventListener('change',e=>{const el=e.target,act=el.dataset.act;if(act==='logdate'){e.stopImmediatePropagation();const date=el.value;if(!selectDate(date))el.value=state.logDate;}else if(act==='num'){e.stopImmediatePropagation();if(!blocked&&!busy)quantityEditors.get(el)?.edit();}},true);
    window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('dialog[open]'))e.stopImmediatePropagation();},true);
    window.addEventListener('beforeunload',e=>{remember();if(failed.size||conflicts.size||pending.size||busy){e.preventDefault();e.returnValue='';}});
    function checkDay(){if(busy||blocked)return;const today=todayISO();if(today!==seenToday){const follow=state.logDate===seenToday;remember();seenToday=today;if(follow){state.logDate=today;loadDraftFor(today);state.cardIndex=Math.max(0,nextOpenHabit(0));}render();}}
    document.addEventListener('visibilitychange',()=>{if(document.hidden)remember();else{checkDay();render();checkRelease();}});
    window.addEventListener('hashchange',()=>{if(location.hash==='#today'){setDashboardView('today');selectDate(todayISO());}else if(location.hash==='#timeline')setDashboardView('timeline');});
    window.addEventListener('pageshow',()=>{checkDay();render();checkRelease();});setInterval(checkDay,60000);
    setInterval(()=>{checkDay();paintLeisureClock();},1000);
    function installYearCalendar(){
      const panel=document.getElementById('atlas-accountability');
      const wrap=panel?.querySelector('.acc-wrap');
      if(!wrap){
        // The calendar and the enhanced check-in load independently on Pages.
        if(typeof MutationObserver==='function'){
          const lateMount=new MutationObserver(()=>{
            if(!document.querySelector('#atlas-accountability .acc-wrap'))return;
            lateMount.disconnect();installYearCalendar();
          });
          lateMount.observe(document.body,{childList:true});
        }
        return;
      }
      const sheet=make('dialog',null,'ledger-year-sheet');
      sheet.setAttribute('aria-labelledby','ledger-calendar-title');
      document.body.append(sheet);
      let selected=todayISO(),year=Number(selected.slice(0,4)),mode='year',origin,marked,entries,lens='';
      openRecord=date=>show('day',date,document.activeElement);
      const weekdays=['M','T','W','T','F','S','S'];
      const monthName=m=>new Date(year,m,1,12).toLocaleDateString(undefined,{month:'long'});
      const ISO=(m,d)=>year+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
      const full=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
      function readMarks(){
        const rows=window.storage?.get?state.days:JSON.parse(localStorage.getItem(KEY)||'[]');
        marked=window.AtlasAccountabilityCore.records('life-ledger',()=>rows);
        entries=new Map(rows.filter(row=>row.date).map(row=>[row.date,row]));
      }
      function focusAfterClose(){
        if(origin?.isConnected)origin.focus({preventScroll:true});
        else panel.querySelector('.ledger-year-open')?.focus({preventScroll:true});
      }
      sheet.addEventListener('close',focusAfterClose);
      panel.addEventListener('close',()=>{if(sheet.open)sheet.close();});
      function show(next,date,trigger){
        const opening=!sheet.open,previous=mode;
        const from=trigger?.closest?.('[data-date],[data-day]')||(!opening&&(previous==='day'?sheet.querySelector('.ly-seal'):sheet.querySelector('[data-day="'+date+'"].ly-mark')));
        const start=from?.getBoundingClientRect?.();
        if(opening)origin=trigger||document.activeElement;
        mode=next;selected=date||selected;year=Number(selected.slice(0,4));
        paint();if(opening)sheet.showModal();
        sheet.scrollTop=0;
        sheet.querySelector('h2')?.focus({preventScroll:true});
        const destination=next==='day'?sheet.querySelector('.ly-seal'):sheet.querySelector('[data-day="'+selected+'"].ly-mark');
        if(start&&destination&&motionAllowed()&&destination.animate){
          const end=destination.getBoundingClientRect(),frame=sheet.getBoundingClientRect();
          if(end.top>=frame.top&&end.bottom<=frame.bottom)destination.animate([
            {transform:'translate('+(start.left+start.width/2-end.left-end.width/2)+'px,'+(start.top+start.height/2-end.top-end.height/2)+'px) scale('+Math.max(.35,Math.min(3,start.width/end.width))+')'},
            {transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.25,1)'});
        }
      }
      function changeYear(n){
        year+=n;paint();
        sheet.querySelector(n<0?'.ly-prev':'.ly-next')?.focus({preventScroll:true});
      }
      function paint(){
        sheet.replaceChildren();
        const header=make('header',null,'ly-head'),group=make('div'),title=make('h2',mode==='year'?String(year):mode==='month'?monthName(Number(selected.slice(5,7))-1)+' '+year:mode==='week'?'Week of '+pretty(R.weekStart(selected)):full(selected));
        title.id='ledger-calendar-title';title.tabIndex=-1;
        group.append(make('span',mode==='year'?'Life Ledger · Year in view':mode==='month'?'Life Ledger · Month in view':mode==='week'?'Life Ledger · Week in view':'Life Ledger · Saved day','ly-kicker'),title);
        const close=button('Close',()=>sheet.close());header.append(group,close);sheet.append(header);
        try{readMarks();}catch{sheet.append(make('p','Saved days could not be read. Reopen the calendar to try again.'));return;}
        {
          const bar=make('div',null,'ly-lenses');
          const focusDate=selected.startsWith(year+'-')?selected:year+'-01-01';
          for(const [id,name] of [['year','Year'],['month','Month'],['week','Week'],['day','Day']]){
            const b=button(name,()=>show(id,focusDate));b.setAttribute('aria-pressed',String(mode===id));bar.append(b);
          }
          if(mode!=='day'){
            const filter=make('select');filter.setAttribute('aria-label','Calendar habit lens');
            for(const [key,name] of [['','All saved days'],...HABITS.map(h=>[h,label(h)])]){const o=make('option',name);o.value=key;filter.append(o);}
            filter.value=lens;filter.onchange=()=>{lens=filter.value;paint();sheet.querySelector('[aria-label="Calendar habit lens"]')?.focus();};bar.append(filter);
          }
          sheet.append(bar);
        }
        if(mode==='week'){
          const start=R.weekStart(selected),week=Array.from({length:7},(_,i)=>R.addDays(start,i));
          const tools=make('div',null,'ly-tools'),prev=button('‹ Previous week',()=>show('week',R.addDays(selected,-7))),next=button('Next week ›',()=>show('week',R.addDays(selected,7)>todayISO()?todayISO():R.addDays(selected,7)));next.disabled=R.addDays(start,7)>todayISO();tools.append(prev,next);sheet.append(tools);
          const strip=make('div',null,'ly-week-strip'),values=week.map(d=>entries.get(d)?.units?.[lens]||0),max=Math.max(1,...values);
          for(const [i,d] of week.entries()){
            const row=entries.get(d),n=values[i],known=row?.missed?.includes(lens);
            const b=button('',()=>show('week',d));b.dataset.day=d;b.disabled=d>todayISO();b.setAttribute('aria-pressed',String(d===selected));
            const report=lens?(n?fmt(n)+' '+HCFG[lens].unit:known?'Didn’t do':'No entry'):marked.has(d)?'Saved':'No entry';
            b.setAttribute('aria-label',full(d)+', '+report);
            const bar=make('span',null,'ly-week-volume');bar.style.setProperty('--volume',(lens?n/max:marked.has(d)?1:0)*100+'%');
            b.append(make('small',weekdays[i]),make('strong',String(Number(d.slice(-2)))),bar,make('small',lens?(n?fmt(n):known?'0':'·'):marked.has(d)?'×':'·'));strip.append(b);
          }
          sheet.append(strip);
          const d=entries.get(selected),detail=make('div',null,'ly-record');
          detail.append(make('strong',full(selected)),make('p',lens?(d?.units?.[lens]>0?label(lens)+' · '+fmt(d.units[lens])+' '+HCFG[lens].unit:d?.missed?.includes(lens)?label(lens)+' · marked didn’t do':'No '+label(lens)+' entry'):marked.has(selected)?'Saved day':'No saved check-in'));
          if(d?.note)detail.append(make('p',d.note,'ly-note'));
          if(d?.dayPhoto){const img=make('img',null,'ly-photo');img.src=d.dayPhoto;img.alt='Photo saved with this day';detail.append(img);}
          if(d)detail.append(button('Open day',()=>show('day',selected)));sheet.append(detail);return;
        }
        if(mode==='day'){
          sheet.append(button('‹  Year '+year,()=>show('year',selected)));
          const entry=entries.get(selected),record=make('section',null,'ly-record');
          if(!entry)record.append(make('p','No saved check-in for this day.'));
          else{
            if(entry.dayPhoto){const picture=make('img',null,'ly-photo');picture.src=entry.dayPhoto;picture.alt='Photo saved with this day';record.append(picture);}
            const list=make('ul');
            for(const [habit,value] of Object.entries(entry.units||{}).filter(([,v])=>v>0)){
              const row=make('li'),art=make('span',habitEmoji(habit),'ly-art'),unit=HCFG[habit]?.unit;
              art.setAttribute('aria-hidden','true');
              row.append(art,make('span',label(habit)),make('strong',unit==='days'&&value===1?'Done':fmt(value)+(unit?' '+unit:'')));list.append(row);
            }
            if(list.childNodes.length)record.append(list);
            if(entry.note?.trim())record.append(make('p',entry.note,'ly-note'));
            if(entry.mood)record.append(make('p','Mood '+entry.mood+'/5  '+MOODS[entry.mood-1],'ly-kicker'));
          }
          const seal=make('span','×','ly-seal');seal.setAttribute('aria-hidden','true');if(entry)title.prepend(seal);
          sheet.append(record);pinch(record,()=>show('year',selected));return;
        }
        const saved=[...marked.keys()].filter(d=>d.startsWith(year+'-')).sort();
        const tools=make('div',null,'ly-tools'),prev=button('‹',()=>changeYear(-1)),next=button('›',()=>changeYear(1));
        prev.classList.add('ly-prev');next.classList.add('ly-next');prev.setAttribute('aria-label','Previous year');next.setAttribute('aria-label','Next year');
        prev.disabled=year<=1000;next.disabled=year>=Number(todayISO().slice(0,4));
        const summary=make('strong',saved.length+' saved '+(saved.length===1?'day':'days'));if(mode==='month')tools.append(button('‹  Year '+year,()=>show('year',selected)));else tools.append(summary,prev,next);sheet.append(tools);
        const wall=make('div',null,mode==='month'?'ly-wall ly-zoomed':'ly-wall');
        for(let m=0;m<12;m++){
          if(mode==='month'&&m!==Number(selected.slice(5,7))-1)continue;
          const tile=make('section',null,'ly-month'),grid=make('div',null,'ly-grid'),name=monthName(m);
          tile.dataset.month=ISO(m,1);
          if(mode==='year'){const heading=make('h3'),zoom=button(name,()=>show('month',ISO(m,1)));zoom.className='ly-month-name';heading.append(zoom);tile.append(heading);}
          tile.append(grid);
          for(const day of weekdays){const col=make('span',day,'ly-weekday');col.setAttribute('aria-hidden','true');grid.append(col);}
          const first=(new Date(year,m,1,12).getDay()+6)%7,count=new Date(year,m+1,0,12).getDate();
          for(let i=0;i<first;i++)grid.append(make('span'));
          for(let d=1;d<=count;d++){
            const iso=ISO(m,d),saved=marked.has(iso),node=saved?button('',()=>show('day',iso,node)):make('span');
            node.className='ly-day'+(saved?' ly-mark':'');node.dataset.day=iso;if(saved&&lens&&!entries.get(iso)?.units?.[lens])node.classList.add('ly-muted');
            node.textContent=String(d);
            if(saved){node.setAttribute('aria-label',full(iso)+', saved'+(lens?', '+label(lens)+' '+(entries.get(iso)?.units?.[lens]||'without a positive entry'):''));node.title=full(iso);}
            if(iso===todayISO())node.setAttribute('aria-current','date');
            if(iso>todayISO())node.classList.add('ly-future');grid.append(node);
          }
          wall.append(tile);
        }
        sheet.append(wall);
        if(saved.length){
          const picker=make('label','Open a saved day','ly-picker'),select=make('select');
          select.append(new Option('Choose a date…',''));for(const day of saved.reverse())select.append(new Option(full(day),day));
          select.addEventListener('change',()=>{if(select.value)show('day',select.value);});picker.append(select);tools.after(picker);
        }
        pinch(wall,mode==='month'?()=>show('year',selected):null,target=>{const day=target?.closest('[data-day]')?.dataset.day,month=target?.closest('[data-month]')?.dataset.month;if(day&&marked.has(day))show('day',day);else if(month&&mode==='year')show('month',month);});
      }
      // Only capture a deliberate two-finger gesture inside the calendar.
      function pinch(surface,inward,outward){
        let distance=0,anchor=null;
        const span=touches=>Math.hypot(touches[0].clientX-touches[1].clientX,touches[0].clientY-touches[1].clientY);
        surface.addEventListener('touchstart',event=>{
          if(event.touches.length!==2){distance=0;return;}
          const [a,b]=event.touches;
          anchor=document.elementFromPoint((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
          distance=span(event.touches);
        },{passive:true});
        surface.addEventListener('touchmove',event=>{
          if(!distance||event.touches.length!==2)return;
          const ratio=span(event.touches)/distance;
          if((ratio<.95&&inward)||(ratio>1.05&&outward))event.preventDefault();
          if(ratio<.73&&inward){distance=0;inward(anchor);}
          else if(ratio>1.34&&outward){distance=0;outward(anchor);}
        },{passive:false});
        surface.addEventListener('touchend',()=>distance=0,{passive:true});
      }
      let openYearOnLoad=new URLSearchParams(location.search).get('calendar')==='year';
      function attach(){
        const month=wrap.querySelector('.acc-month'),week=wrap.querySelector('.acc-week-actions');
        if(!month||month.querySelector('.ledger-year-open'))return;
        const date=()=>month.querySelector('[aria-pressed="true"][data-date]')?.dataset.date||month.querySelector('[data-date]')?.dataset.date||todayISO();
        for(const [container,text]of [[month.querySelector('.acc-controls'),'Year'],[week,'View year']]){
          if(!container)continue;
          const b=button(text,()=>show('year',date(),b));b.className='acc-month-link ledger-year-open';container.append(b);if(container===week){const w=button('Week details',()=>show('week',date(),w));w.className='acc-month-link';container.append(w);}
        }
        pinch(month.querySelector('.acc-grid'),target=>show('year',target?.closest('[data-date]')?.dataset.date||date()));
        if(openYearOnLoad&&panel.open){openYearOnLoad=false;show('year',date(),month.querySelector('.ledger-year-open'));}
      }
      // The accountability renderer replaces the month's controls on selection and refresh.
      new MutationObserver(attach).observe(wrap,{childList:true});attach();
      wrap.addEventListener('click',event=>{
        const saved=event.target.closest('.acc-month .acc-day[data-state="saved"]');
        if(saved){event.stopPropagation();show('day',saved.dataset.date,saved);}
      },true);
      window.addEventListener('storage',e=>{if(sheet.open&&e.key===KEY)paint();});
    }
    installYearCalendar();
    window.LedgerDays=Object.freeze({selectDate,setSeason,resetProgress,parseBackup,saveDay,remember,retry,saveRhythm,savePersonalReward,enjoyPersonalReward,personalRewardDialog,catchupDialog,goalDialog,focusDialog,get season(){return clone(season);},get drafts(){return clone(drafts);},get blocked(){return blocked;},get failed(){return failed.size;}});
    state.cardIndex=Math.max(0,nextOpenHabit(0));
    render();checkRelease();if(drafts.resetPending)finishProgressReset().then(()=>render());
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();



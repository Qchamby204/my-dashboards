'use client';
import {useState,useEffect,useLayoutEffect,useRef,useCallback,type FormEvent,type ReactNode} from 'react';
import Rhythm from './rhythm';
import {type RhythmAction,timedPlay} from '@/lib/rhythm';
import {ExerciseChecklist} from './movement-controls';
import {movementSummary} from '@/lib/movement';
import {useCareDialog} from './use-care-dialog';
import {Moon,Sun,Plus,BarChart3,Droplets,Milk,Baby,ClipboardList,Heart,Scale,NotebookPen,Pill,ChevronRight,ChevronLeft,Settings2,Check,RefreshCw,ArrowUpRight,Clock3,X,Download,CloudCheck,CloudOff,LockKeyhole,Trash2,CalendarDays,Info} from 'lucide-react';
import {createDraft,entryPayload,entryReady,type Draft} from '@/lib/entry';
import {EntryFields} from './entry-controls';
import {stepTrackerDay} from '@/lib/navigation';
import PlayJournal from './play-journal';
import {playDrop} from './wonder';
import AppearanceControl from './appearance';
import CareSettings,{type SettingsSection} from './care-settings';
import CareTracker from './care-tracker';
import {trackingEnabled} from '@/lib/tracking';
import {type CareEvent,type Kind,type Plan,DEFAULT_PLAN,dayKey,dayBounds,clock,prettyDay,durationText,eventTitle,eventDetail} from '@/lib/care';

type Page='log'|'play'|'tracker';
const navigation=[{id:'log',label:'Home',icon:Sun},{id:'play',label:'Play',icon:Baby},{id:'tracker',label:'Tracker',icon:BarChart3}] as const;

type State={recentObservations?:CareEvent[];items:CareEvent[];activeSleep:CareEvent|null;weights:CareEvent[];plan:Plan&{version:number};user:{id:string;name:string};day:string};
const icons={wake:Sun,feed:Milk,bottle:Milk,diaper:Droplets,sleep:Moon,pump:Heart,weight:Scale,medicine:Pill,note:NotebookPen,tummy:Baby,exercise:ClipboardList};
const colors={wake:"sand",feed:'sage',bottle:'blue',diaper:'blue',sleep:'lavender',pump:'rose',weight:'sand',medicine:'sand',note:'sand',tummy:'sand',exercise:'sage'};
function Modal({title,children,onClose,wide=false}:{title:string;children:ReactNode;onClose:()=>void;wide?:boolean}){
 const ref=useCareDialog();
 const heading=useRef<HTMLHeadingElement>(null);
 const previousTitle=useRef(title);

 useLayoutEffect(()=>{
  if(previousTitle.current===title)return;
  previousTitle.current=title;
  heading.current?.focus({preventScroll:true});
 },[title]);

 return <dialog ref={ref} className={'modal '+(wide?'wide':'')} onCancel={e=>{e.preventDefault();onClose();}} aria-labelledby="dialog-title">
  <div className="modal-head">
   <h2 id="dialog-title" ref={heading} data-dialog-heading tabIndex={-1}>{title}</h2>
   <button type="button" className="icon-button" aria-label="Close panel" onClick={onClose}><X size={20}/></button>
  </div>
  {children}
 </dialog>;
}
function EventRow({entry,onClick}:{entry:CareEvent;onClick:(e:CareEvent)=>void}){const Icon=icons[entry.kind];return <button className="event-row" onClick={()=>onClick(entry)}><time dateTime={entry.startedAt}>{clock(entry.startedAt)}</time><span className={'event-icon '+colors[entry.kind]}><Icon size={18}/></span><span className="event-copy"><strong>{eventTitle(entry)}</strong><span>{eventDetail(entry)}</span></span><span className="event-actor">{entry.actor}</span><ChevronRight size={16}/></button>;}
function SwipeEntry({entry, onEdit, onDelete, disabled}:{
 entry:CareEvent; onEdit:(entry:CareEvent)=>void; onDelete:(entry:CareEvent)=>void; disabled:boolean;
}){
 const [revealed,setRevealed]=useState(false);
 const start=useRef<{x:number;y:number}|null>(null);
 const swiped=useRef(false);
 return <div className="swipe-entry" onKeyDown={event=>{if(event.key==='Escape')setRevealed(false);}}>
  {revealed&&<button type="button" className="swipe-delete" disabled={disabled} onClick={()=>onDelete(entry)}><Trash2 size={18}/>Delete</button>}
  <div className="swipe-content" onTouchStart={event=>{
   swiped.current=false;
   const touch=event.touches[0];
   start.current=event.touches.length===1?{x:touch.clientX,y:touch.clientY}:null;
  }} onTouchCancel={()=>{start.current=null;}} onTouchEnd={event=>{
   const origin=start.current;
   start.current=null;
   if(!origin||event.touches.length)return;
   const touch=event.changedTouches[0];
   const dx=touch.clientX-origin.x,dy=touch.clientY-origin.y;
   if(Math.abs(dx)<48||Math.abs(dx)<1.5*Math.abs(dy))return;
   swiped.current=true;
   setRevealed(dx>0);
  }}>
   <EventRow entry={entry} onClick={item=>{
    if(swiped.current){swiped.current=false;return;}
    if(revealed)setRevealed(false);else onEdit(item);
   }}/>
  </div>
 </div>;
}
export default function CareApp(){
 const [trendRevision,setTrendRevision]=useState(0);
 const [section,setSection]=useState<'windows'|'care'|'archive'>('windows');
 const [trackerFocus,setTrackerFocus]=useState('tummy');
 const [trackerRange,setTrackerRange]=useState(1);
 const [settingsSection,setSettingsSection]=useState<SettingsSection>('tracking');
 const [moreCare,setMoreCare]=useState(false);
 const [page,setPage]=useState<Page>('log');const [day,setDay]=useState(dayKey());
 const [state,setState]=useState<State|null>(null);const [connected,setConnected]=useState(false);const [loadFailed,setLoadFailed]=useState(false);const [authError,setAuthError]=useState(false);const [now,setNow]=useState(Date.now());const [lastSync,setLastSync]=useState(0);const [busy,setBusy]=useState(false);const [toast,setToast]=useState('');const [toastError,setToastError]=useState(false);const [formError,setFormError]=useState('');
 const [savedEntry,setSavedEntry]=useState<{entry:CareEvent;canUndo:boolean}|null>(null);
 const [editingTime,setEditingTime]=useState(false);
 const [draft,setDraft]=useState<Draft|null>(null);const [deleteRequested,setDeleteRequested]=useState(false);const [planDraft,setPlanDraft]=useState<(Plan&{version:number})|null>(null);const [showHelp,setShowHelp]=useState(false);
 const requestId=useRef(0);const today=dayKey(new Date(now));const selectedDay=page==='tracker'?day:today;
 const refresh=useCallback(async()=>{const seq=++requestId.current;try{const r=await fetch('/api/state?day='+selectedDay,{cache:'no-store'});if(r.status===401){setAuthError(true);throw new Error('Sign in');}if(!r.ok)throw new Error('Load failed');const data=await r.json() as Omit<State,'day'>;if(seq!==requestId.current)return;setState({...data,day:selectedDay});setLastSync(Date.now());setConnected(true);setLoadFailed(false);setAuthError(false);}catch{if(seq===requestId.current){setConnected(false);setLoadFailed(true);}}},[selectedDay]);
 useEffect(()=>{refresh();const id=setInterval(()=>{if(document.visibilityState==='visible')refresh();},4000);const onFocus=()=>refresh();window.addEventListener('online',onFocus);window.addEventListener('focus',onFocus);document.addEventListener('visibilitychange',onFocus);return()=>{clearInterval(id);window.removeEventListener('online',onFocus);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onFocus);};},[refresh]);
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);},[]);
 useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),toastError?8000:savedEntry?10000:4000);return()=>clearTimeout(id);},[toast,toastError,savedEntry]);
 const plan=state?.plan||{...DEFAULT_PLAN,version:1};const items=state?.day===selectedDay?state.items:[];const bounds=dayBounds(selectedDay);const dayItems=items.filter(e=>e.startedAt>=bounds[0]&&e.startedAt<bounds[1]);
 const [sweep,setSweep]=useState({n:0,dir:'right'});
 const synced=connected&&now-lastSync<15000;const canSave=!!state&&!busy&&synced;
 const announce=(message:string,error=false,entry?:{entry:CareEvent;canUndo:boolean})=>{
  setSavedEntry(entry??null);
  setToastError(error);
  setToast(message);
  if(!error)playDrop();
 };
 const open=(kind:Kind,subtype='',entry?:CareEvent)=>{
  setFormError('');
  setDeleteRequested(false);
  setEditingTime(false);
  setDraft(createDraft(kind,subtype,entry));
 };
 async function send(path:string,method:string,body:unknown){const r=await fetch(path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let data:{error?:string;event?:CareEvent};try{data=await r.json() as typeof data;}catch{throw new Error('Could not confirm the save. Your form is still here. Reconnect and try again.');}if(!r.ok)throw new Error(data.error||'Could not save. Please try again.');setTrendRevision(value=>value+1);return data;}
 async function saveRhythm(cmd:RhythmAction){
  if(!canSave)return 'Reconnect to save this change.';
  setBusy(true);
  try{await send('/api/rhythm','POST',cmd);return null;}
  catch(error){return (error as Error).message;}
  finally{await refresh();setBusy(false);}
 }
 async function toggleExercise(exercise:string,checked:boolean){
  if(!canSave)return;
  setBusy(true);
  try{
   await send('/api/exercises','POST',{exercise,checked,day:today});
   await refresh();
  }catch(error){announce((error as Error).message,true);}
  finally{setBusy(false);}
 }
 async function countLift(entry:CareEvent,delta:-1|1,legacyCount:number){
  if(!canSave)return;
  setBusy(true);
  try{await send('/api/tummy-lifts','POST',{id:entry.id,delta,legacyCount});}
  catch(error){announce((error as Error).message,true);}
  finally{await refresh();setBusy(false);}
 }
 async function undoSavedEntry(){
  if(!canSave||!savedEntry?.canUndo)return;
  const {entry}=savedEntry;
  setBusy(true);
  try{
   await send('/api/events','DELETE',{id:entry.id,version:entry.version});
   announce('Entry undone');
  }catch(error){announce((error as Error).message,true);}
  finally{await refresh();setBusy(false);}
 }
 async function saveEntry(e:FormEvent){
  e.preventDefault();
  if(!draft||editingTime||busy||deleteRequested||!entryReady(draft))return;
  setBusy(true);
  setFormError('');
  try{
   const saved=await send('/api/events',draft.version?'PATCH':'POST',entryPayload(draft));
   setDraft(null);
   announce('Entry saved',false,saved.event?{entry:saved.event,canUndo:!draft.version}:undefined);
   await refresh();
  }catch(e){setFormError((e as Error).message);}
  finally{setBusy(false);}
 }
 async function deleteEntry(){if(!draft?.version||busy||!deleteRequested)return;setBusy(true);setFormError('');try{await send('/api/events','DELETE',{id:draft.id,version:draft.version});setDraft(null);setDeleteRequested(false);announce('Entry deleted');await refresh();}catch(e){setFormError((e as Error).message);}finally{setBusy(false);}}
 async function deleteLogEntry(entry:CareEvent){
  if(!canSave)return;
  setBusy(true);
  try{
   await send('/api/events','DELETE',{id:entry.id,version:entry.version});
   announce('Entry deleted');
  }catch(error){announce((error as Error).message,true);}
  finally{await refresh();setBusy(false);}
 }
 async function savePlan(e:FormEvent){e.preventDefault();if(!planDraft||busy)return;setBusy(true);setFormError('');try{await send('/api/settings','PATCH',{...planDraft,mlKgGoal:planDraft.mlKgGoal||null});setPlanDraft(null);announce('Care settings saved');await refresh();}catch(e){setFormError((e as Error).message);}finally{setBusy(false);}}
 const openSettings=(section:SettingsSection='tracking')=>{setFormError('');setSettingsSection(section);setPlanDraft({...plan});};
 const availableNavigation=navigation;
 const changePage=(p:Page)=>{if(p!==page){const order=availableNavigation.map(n=>n.id as string);setSweep(v=>({n:v.n+1,dir:order.indexOf(p)>order.indexOf(page)?'right':'left'}));}setPage(p);if(p==='tracker'&&page!=='tracker'){setDay(dayKey());setSection('windows');}window.scrollTo({top:0,behavior:'instant'});};
 const selectTrackerDay=(d:string)=>{setDay(d);setTrackerRange(1);window.scrollTo({top:0,behavior:'instant'});};
 const rhythm=state?.day===selectedDay?<Rhythm mode={page} day={selectedDay} items={items} now={now} disabled={!canSave}
   name={plan.babyName} onChange={saveRhythm} onLift={countLift} onMore={()=>changePage('play')}
   onDetail={e=>open(e.kind,e.subtype,e)} onDay={d=>{changePage('tracker');selectTrackerDay(d);}}/>:null;
 const archive=section==='archive';
 const historyPlan={...plan,tracking:{...plan.tracking,feed:archive,pump:archive,diaper:archive,nursing:archive,milkTimers:archive,sleep:false,
    tummy:!archive,exercise:!archive,weight:!archive,medicine:!archive,note:!archive}};
 const historyItems=items.filter(e=>archive?['feed','pump','diaper','bottle'].includes(e.kind):
   e.kind!=='wake'&&e.kind!=='sleep'&&(!timedPlay(e)||e.kind==='tummy'&&!!e.endedAt));
 return <div className={"app-shell journal-shell view-"+page}><aside className="sidebar"><div className="atlas-brand-group"><a className="atlas-return" href="https://qchamby204.github.io/my-dashboards/" aria-label="Back to Atlas" title="Back to Atlas"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></svg></a><a className="brand" href="/" aria-label="Auggie Together home"><span className="brand-mark"><img src="/auggie-suite-64.png" alt="" width={44} height={44}/></span><span>auggie<span className="brand-sub">TOGETHER</span></span></a></div><div className="sidebar-label">A LITTLE CARE, SHARED</div><nav>{availableNavigation.map(n=><button key={n.id} className={page===n.id?'nav-item active':'nav-item'} onClick={()=>changePage(n.id)} aria-current={page===n.id?'page':undefined}><n.icon size={20}/>{n.label}<ChevronRight size={15}/></button>)}</nav><div className="sidebar-bottom"><div className="family-stamp"><span className="avatar">Q</span><span className="avatar second">J</span><div><strong>One little team</strong><span>Caregivers</span></div></div><p>For the little moments.<br/>And the middle-of-the-night ones.</p><button className="quiet-button" onClick={()=>setShowHelp(true)}><LockKeyhole size={15}/>Sharing & privacy</button></div></aside>
 <div className="main-wrap">{sweep.n>0&&<i key={sweep.n} className={'page-sweep '+sweep.dir} aria-hidden="true"/>}<div className="site-header"><header className="topbar"><div className="atlas-brand-group atlas-mobile-home"><a className="atlas-return" href="https://qchamby204.github.io/my-dashboards/" aria-label="Back to Atlas" title="Back to Atlas"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></svg></a><span className="mobile-brand"><img src="/auggie-suite-64.png" alt="" width={32} height={32}/>auggie<span>TOGETHER</span></span></div><span className="breadcrumb">Our little world <span>/</span> {page==='log'?'Home':page==='play'?'Play journal':'Care tracker'}</span><div className="top-actions"><button className={'sync '+(!synced?'offline':'')} onClick={()=>refresh()} title="Refresh shared log">{synced?<CloudCheck size={16}/>:<CloudOff size={16}/>}<span>{synced?'Synced':state?'Reconnecting':loadFailed?'Not connected':'Connecting'}</span></button><AppearanceControl/><button className="icon-button" aria-label="Care settings" onClick={()=>openSettings('tracking')} disabled={!state}><Settings2 size={20}/></button><span className="profile" title={state?.user.name||'Your account'}>{state?.user.name?.slice(0,1)||'Q'}</span></div></header></div>
 <nav className="mobile-nav" aria-label="Main navigation" style={{"--tab-count":availableNavigation.length,"--tab-index":availableNavigation.findIndex(n=>n.id===page)} as React.CSSProperties}>
  {availableNavigation.map(n=><button key={n.id} type="button" aria-current={page===n.id?'page':undefined} onClick={()=>changePage(n.id)}>
   <n.icon size={21} aria-hidden="true"/><span>{n.label}</span>
  </button>)}
 </nav>
 <main>{page!=='log'&&<div className="page-heading"><div><p className="eyebrow">{page==='tracker'?prettyDay(day):prettyDay(today)}</p><h1>{page==='play'?'Play journal':'Care tracker'}</h1><p className="subtitle">{page==='play'?'Time play, add an observation or check off an activity.':'Look back at each window or compare days.'}</p></div>{page==='tracker'&&<button className="outline-button desktop-export" onClick={()=>setShowHelp(true)}><Download size={16}/>Export & sharing</button>}</div>}
 {authError&&<div className="notice error"><p>Sign in to open your private care journal.</p><a href="/signin-with-chatgpt?return_to=/" target="_top">Sign in with ChatGPT <ArrowUpRight size={16}/></a></div>}
 {loadFailed&&!authError&&<div className="notice error"><CloudOff size={18}/><span>{state?'Connection lost. Displaying the last synced log. Entries need a connection to save.':'Could not connect to your shared journal. Check your connection and try again.'}</span><button onClick={()=>refresh()}>Retry</button></div>}
 {page!=='tracker'&&!state&&!loadFailed&&<div className="loading-panel" role="status">Opening your journal…</div>}
 {page==='play'&&<section className="easy-log play-page" aria-label="Play activities">
 {rhythm}
 <PlayJournal key={state?.recentObservations?.[0]?.id??'empty'} entries={state?.recentObservations??[]} ready={!!state} disabled={!canSave} onAdd={observation=>{open('tummy');if(observation)setDraft(d=>d?{...d,tummyObservation:observation}:d);}} onEdit={e=>open(e.kind,e.subtype,e)}/>
 <details className="rh-card rh-activities"><summary>Daily activities · {movementSummary(dayItems).checked.length} checked</summary>
   <ExerciseChecklist value={movementSummary(dayItems).checked.join(',')} onToggle={toggleExercise} disabled={!canSave}/>
 </details>
 <button className="see-tracker" onClick={()=>changePage('tracker')}><BarChart3 size={20}/>See your tracker<ChevronRight size={18}/></button>
 </section>}
 {page==='log'?<>
 {rhythm}
 <div className="easy-log journal-log rh-tools">
 {plan.handoff&&<section className="easy-handoff"><NotebookPen size={20}/><div><h2>For your other half</h2><p>{plan.handoff}</p></div></section>}
 <section className="easy-actions" aria-label="Quick care logging">
 {trackingEnabled(plan,'weight')&&<button className="care-action weight-action tile-wide" onClick={()=>open('weight')} disabled={!canSave}><span className="care-action-icon sand"><Scale size={28}/></span><span className="care-action-label"><strong>Weight</strong><span>{state?.weights[0]?.amount?`${state.weights[0].amount.toLocaleString()} g · ${prettyDay(dayKey(state.weights[0].startedAt),true)}`:'Add a measured weigh-in'}</span></span><span className="care-action-end"><Plus size={25}/></span></button>}
 </section>
 <button className="more-care-toggle" onClick={()=>setMoreCare(!moreCare)} aria-expanded={moreCare}>{moreCare?'Fewer options':'More care options'}<ChevronRight size={20} className={moreCare?'turned':''}/></button>
 {moreCare&&<div className="easy-more">{[{kind:'medicine',label:'Medicine',icon:Pill},{kind:'note',label:'Care note',icon:NotebookPen}].filter(a=>trackingEnabled(plan,a.kind as 'weight'|'medicine'|'note')).map(a=><button key={a.kind} onClick={()=>open(a.kind as Kind)} disabled={!canSave}><a.icon size={24}/><span>{a.label}</span><Plus size={20}/></button>)}<button onClick={()=>openSettings('details')} disabled={!state}><Settings2 size={24}/><span>Handoff & notes</span><ChevronRight size={20}/></button></div>}
 </div>
 </>:page==='tracker'&&<>
 <div className="tracker-controls curated-date-controls"><div className="date-controls"><button className="icon-button" aria-label="Previous tracker day" onClick={()=>setDay(stepTrackerDay(day,'daily',-1,today))}><ChevronLeft size={19}/></button><label className="date-display"><CalendarDays size={16}/><span>{prettyDay(day,true)}</span><input aria-label="Choose tracker date" type="date" value={day} max={today} onChange={event=>{if(event.target.value)setDay(event.target.value>today?today:event.target.value);}}/></label><button className="icon-button" aria-label="Next tracker day" disabled={day>=today} onClick={()=>setDay(stepTrackerDay(day,'daily',1,today))}><ChevronRight size={19}/></button><button className="today-button" onClick={()=>setDay(today)}>Today</button></div><button className="outline-button" disabled={!state} onClick={()=>openSettings('tracking')}><Settings2 size={16}/>Customize</button></div>
 <nav className="rh-switch" aria-label="Tracker view">{([['windows','Windows'],['care','Growth & care'],['archive','Archive']] as const).map(([key,label])=>
  <button key={key} aria-pressed={section===key} onClick={()=>{setSection(key);setTrackerRange(1);setTrackerFocus(key==='archive'?'log':'weight');}}>{label}</button>)}</nav>
 {archive&&<p className="rh-archive">Past feeds, pumping, milk timers and diapers. Choose a date above to review saved entries.</p>}
 {state?.day!==selectedDay?<div className="loading-panel"><RefreshCw size={20}/><p>Loading the shared log…</p><button className="text-link" onClick={()=>refresh()}>Try again</button></div>:section==='windows'?rhythm:<CareTracker key={section} focus={trackerFocus} onFocus={setTrackerFocus} range={trackerRange} onRangeChange={setTrackerRange} items={historyItems} weights={state.weights} plan={historyPlan} day={day} now={now} revision={plan.version+trendRevision} onWeight={()=>open('weight')} onEditWeight={entry=>open('weight','',entry)} onPlay={()=>changePage('play')} onDay={selectTrackerDay} renderEntry={entry=><SwipeEntry entry={entry} disabled={!canSave} onEdit={event=>open(event.kind,event.subtype,event)} onDelete={deleteLogEntry}/>}/>}
 </>}
 <footer className="footer"><span><Heart size={13}/>Made for your little team.</span><button onClick={()=>setShowHelp(true)}><Info size={14}/>Help & sharing</button></footer>
 </main></div>

 {toast&&<div className={'toast '+(toastError?'toast-error':'')} role={toastError?'alert':'status'}>{toastError?<Info size={18}/>:<Check size={18}/>}{toast}{savedEntry&&<span className="save-toast-actions">
   <button type="button" disabled={busy||!!draft} onClick={()=>{const entry=savedEntry.entry;setToast('');open(entry.kind,entry.subtype,entry);}}>Edit</button>
   {savedEntry.canUndo&&<button type="button" disabled={!canSave||!!draft} onClick={()=>void undoSavedEntry()}>Undo</button>}
  </span>}<button aria-label="Dismiss message"  onClick={()=>setToast('')}><X size={16}/></button></div>}
 {draft&&<Modal title={editingTime?'Set time':draft.version?'Edit '+eventTitle({kind:draft.kind,subtype:draft.subtype}).toLowerCase():'Log '+({wake:'wake window',bottle:'a leftover bottle',feed:'a feed',diaper:'a diaper',sleep:'a finished sleep',pump:'pumping',weight:'weight',medicine:'medicine or supplement',note:'a care note',tummy:'tummy time',exercise:'exercise'}[draft.kind])} onClose={()=>{if(busy)return;if(editingTime)setEditingTime(false);else setDraft(null);}}><form onSubmit={saveEntry} className={'care-form '+(['pump','bottle'].includes(draft.kind)?'pump-form':'')}>
 <EntryFields recentFeeds={[]} editingTime={editingTime} onEditTime={()=>setEditingTime(true)} onDoneTime={()=>setEditingTime(false)} allowNursing key={draft.id} draft={draft} setDraft={setDraft} activeSleep={state?.activeSleep}/>
 {!editingTime&&<>{formError&&<p className="form-error" role="alert">{formError}</p>}<div className="easy-save">{deleteRequested?<div className="delete-confirmation" role="group" aria-labelledby="delete-entry-title"><h3 id="delete-entry-title">Delete this entry?</h3><p>It will be removed from your shared log and totals on both phones.</p><button type="button" className="delete-confirm-button" onClick={deleteEntry} disabled={busy}>{busy?<RefreshCw size={20}/>:<Trash2 size={20}/>} {busy?'Deleting…':'Delete entry'}</button><button type="button" className="keep-entry-button" autoFocus disabled={busy} onClick={()=>{setDeleteRequested(false);setFormError('');}}>Keep entry</button></div>:<><button type="submit" className="primary-button" disabled={busy||!entryReady(draft)}>{busy?<RefreshCw size={19}/>:<Check size={21}/>} {busy?'Saving…':draft.kind==='bottle'?(draft.version?'Save bottle':'Start 2-hour timer'):draft.kind==='feed'&&draft.subtype!=='nursing'&&draft.amount!==''?`Save ${draft.amount} mL feed`:draft.kind==='feed'&&draft.subtype==='nursing'&&draft.duration?`Save ${draft.duration} min feed`:draft.kind==='pump'&&draft.amount!==''?`Save ${draft.amount} mL${draft.version?'':' & start timer'}`:draft.kind==='sleep'&&draft.duration?`Save ${durationText(Number(draft.duration))} sleep`:draft.kind==='weight'?'Save weight & update growth':draft.kind==='diaper'?'Save diaper':draft.kind==='tummy'?'Save session':'Save entry'}</button>{!entryReady(draft)&&<p>{['feed','pump','sleep'].includes(draft.kind)?(draft.kind==='sleep'||draft.subtype==='nursing'?'Choose a duration above to continue.':'Choose an amount above to continue.'):'Add the details above to continue.'}</p>}{draft.version&&<button type="button" className="danger-button" onClick={()=>{setFormError('');setDeleteRequested(true);}} disabled={busy}><Trash2 size={17}/>Delete this entry</button>}</>}</div></>}</form></Modal>}
 {planDraft&&<Modal title="Care settings" onClose={()=>{if(!busy)setPlanDraft(null);}} wide><CareSettings key={settingsSection} value={planDraft} onChange={setPlanDraft} section={settingsSection} busy={busy} error={formError} onSubmit={savePlan} onClose={()=>setPlanDraft(null)}/></Modal>}
 {showHelp&&<Modal title="Your little team" onClose={()=>setShowHelp(false)}><div className="help-content"><span className="help-icon"><LockKeyhole size={27}/></span><h3>A private, shared care journal.</h3><p>Your entries are stored together online, rather than on one phone. Authorized visitors to this site share the same journal and can add, edit, and delete entries. Each entry records the signed-in caregiver.</p><div className="help-box"><strong>One journal for both of you</strong><p>Sign in using the account that has access. Both caregivers can open the same link on their phones.</p></div><p>Both phones refresh every four seconds while open. Shared timers continue while the page is closed. Entries require an internet connection, and failed saves stay in their form.</p><details className="care-inline-details help-timing"><summary><Clock3 size={17}/>Wake windows<ChevronRight size={16}/></summary><div><p>Tap Woke up to start, then Fell asleep to end the window. Wind-down is included. Start and stop each play session separately. Tap a window to correct its times. Prior care records are in Tracker under Archive.</p></div></details><details className="care-inline-details help-timing"><summary><Baby size={17}/>Tummy time &amp; play<ChevronRight size={16}/></summary><div><p>Try short sessions when he is awake and settled, with you watching closely. Build time gradually as he tolerates it. Afterwards, either of you can save a session and add what you noticed. The tracker compares those observations over time. Use the optional timer whenever you want to record a duration.</p><a className="source-link" href="https://cahs.health.wa.gov.au/~/media/HSPs/CAHS/Documents/Neonatology/Developmental-physio-for-going-home-from-NICU.pdf" target="_blank" rel="noreferrer">NICU developmental physiotherapy guide <ArrowUpRight size={13}/></a></div></details><div className="export-options"><a className="outline-button" href="/api/export?format=csv" download><Download size={16}/>Export all entries · CSV</a><a className="outline-button" href="/api/export" download><Download size={16}/>Export full journal · JSON</a></div><p className="small-note">Exports include the complete saved history. This journal supports your care routine. Follow the NICU team’s instructions for feeding and monitoring.</p><button className="primary-button" onClick={()=>setShowHelp(false)}>Got it</button></div></Modal>}
 </div>;
}

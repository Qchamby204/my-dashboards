'use client';

import {useState, useMemo, type ReactNode} from 'react';
import {Baby,Check,ChevronDown,ChevronRight,Clock3,Heart,Moon,Pencil,Play,Plus,Square,Sun,X} from 'lucide-react';
import {clock,dayKey,fromInput,prettyDay,shiftDay,toInput,type CareEvent} from '@/lib/care';
import {current,elapsedTime,isWindow,labels,overlaps,phase,phases,rangeLabel,rhythmDay,steps,timedPlay,totalMs,type Phase,type RhythmAction} from '@/lib/rhythm';
import {useCareDialog} from './use-care-dialog';
import TummyTimer,{readHeadLifts} from './tummy-timer';
import {LivingSky} from './wonder';

type Editor={entry?:CareEvent;kind:Phase;day:string};
type Props={
  items:CareEvent[];day:string;now:number;disabled:boolean;name:string;
  mode:'log'|'play'|'tracker';onDay:(day:string)=>void;
  onChange:(cmd:RhythmAction)=>Promise<string|null>;
  onLift:(entry:CareEvent,delta:1|-1,count:number)=>void;
  onDetail:(entry:CareEvent)=>void;
  onMore:()=>void;
};
const icons={wake:Sun,sleep:Moon,tummy:Baby,upright:Heart,play:Play};
function timeAt(input:string,original?:string|null){
  return original&&toInput(original)===input?original:fromInput(input);
}
function EditorSheet({model,disabled,close,save,onDetail}:{model:Editor;disabled:boolean;close:()=>void;save:Props['onChange'];onDetail:Props['onDetail']}){
  const ref=useCareDialog();
  const {entry,day}=model;
  const [kind,setKind]=useState(model.kind);
  const past=day!==dayKey();
  const [start,setStart]=useState(entry?toInput(entry.startedAt):past?day+'T12:00':toInput(new Date(Date.now()-5*60000)));
  const [end,setEnd]=useState(entry?.endedAt?toInput(entry.endedAt):past?day+'T12:05':toInput());
  const [error,setError]=useState('');
  const [confirm,setConfirm]=useState(false);
  const running=entry&&!entry.endedAt;
  const submit=async(remove=false)=>{
    try{
      const cmd:RhythmAction=remove&&entry?{action:'remove',id:entry.id,version:entry.version}
        :entry?{action:'edit',id:entry.id,version:entry.version,at:timeAt(start,entry.startedAt),end:running?null:timeAt(end,entry.endedAt)}
        :{action:'add',kind,at:timeAt(start),end:timeAt(end)};
      const message=await save(cmd);
      if(message)setError(message);else close();
    }catch(e){setError((e as Error).message);}
  };
  return <dialog className="modal rhythm-editor" ref={ref} aria-labelledby="rhythm-heading" onCancel={e=>{e.preventDefault();close();}}>
    <div className="modal-head"><h2 id="rhythm-heading" data-dialog-heading tabIndex={-1}>{entry?labels[kind]:'Add an earlier window'}</h2>
      <button type="button" className="icon-button" aria-label="Close panel" onClick={close}><X size={20}/></button></div>
    <form className="care-form" onSubmit={e=>{e.preventDefault();if(!confirm)void submit();}}>
      {!entry&&<fieldset><legend>Activity</legend><div className="rh-choice">{phases.map(p=><button type="button" key={p} aria-pressed={p===kind} onClick={()=>setKind(p)}>{labels[p]}</button>)}</div></fieldset>}
      <label>{kind==='wake'?'Woke up':kind==='sleep'?'Fell asleep':'Started'}<input type="datetime-local" required max={toInput()} value={start} onChange={e=>setStart(e.target.value)}/></label>
      {running?<p>Still running</p>:<label>{kind==='wake'?'Fell asleep':kind==='sleep'?'Woke up':'Finished'}<input type="datetime-local" required max={toInput()} value={end} onChange={e=>setEnd(e.target.value)}/></label>}
      {entry&&isWindow(entry)&&<p>Changing a shared start or end time also adjusts the window beside it.</p>}
      {entry&&entry.kind==='wake'&&entry.subtype&&<p>Wind-down · {steps.filter(s=>entry.subtype.split(',').includes(s.key)).map(s=>s.title).join(' · ')}</p>}
      {entry&&entry.kind==='tummy'&&!running&&<button type="button" className="outline-button" onClick={()=>{close();onDetail(entry);}}>Edit head lifts, position and comfort</button>}
      {error&&<p className="form-error" role="alert">{error}</p>}
      {confirm?<><p>Remove this interval? Other entries will stay in the journal.{running&&entry&&isWindow(entry)?' The previous adjoining window will resume.':''}</p>
        <button type="button" className="danger-button" disabled={disabled} onClick={()=>void submit(true)}>Confirm removal</button>
        <button type="button" className="outline-button" onClick={()=>setConfirm(false)}>Keep window</button></>
        :<><button className="primary-button" disabled={disabled}>Save times</button>
          {entry&&<button type="button" className="danger-button" onClick={()=>setConfirm(true)}>Remove window</button>}</>}
    </form>
  </dialog>;
}

function Summary({report,title,children}:{report:ReturnType<typeof rhythmDay>;title:string;children?:ReactNode}){
  return <section className="rh-card rh-totals">
    <header><h2>{title}</h2>{children}</header>
    <dl>{([['Awake',report.awake,Sun],['Play',report.play,Heart],['Asleep',report.asleep,Moon]] as const).map(([label,value,Icon])=>
      <div key={label}><dt><Icon size={16}/>{label}</dt><dd>{elapsedTime(value)}</dd></div>)}</dl>
  </section>;
}
function Timeline({report,day,edit,now}:{report:ReturnType<typeof rhythmDay>;day:string;edit:(e:CareEvent)=>void;now:number}){
  const draw=(e:CareEvent,child=false)=>{
    const kind=phase(e),Icon=icons[kind];
    const start=Date.parse(e.startedAt),end=e.endedAt?Date.parse(e.endedAt):now;
    const nested=e.kind==='wake'?report.plays.filter(p=>overlaps(p,e.startedAt,e.endedAt??'9999')):[];
    return <div className={'rh-interval rh-'+kind+(child?' rh-child':'')} key={e.id}>
      <button onClick={()=>edit(e)} aria-label={'Edit '+labels[kind]+' at '+clock(e.startedAt)}>
        <i><Icon size={child?16:19}/></i>
        <span><strong>{labels[kind]}</strong><small>{rangeLabel(e,day)}</small></span>
        <b>{elapsedTime(end-start)}</b><ChevronRight size={16}/>
      </button>
      {nested.length>0&&<><div className="rh-scale" aria-hidden="true">{nested.map(p=>{
        const left=Math.max(start,Date.parse(p.startedAt)),right=Math.min(end,p.endedAt?Date.parse(p.endedAt):now);
        return <i key={p.id} style={{left:(left-start)/Math.max(1,end-start)*100+'%',width:Math.max(0,right-left)/Math.max(1,end-start)*100+'%'}}/>;
      })}</div>{nested.slice().reverse().map(p=>draw(p,true))}</>}
    </div>;
  };
  return <div className="rh-timeline">{report.rows.filter(e=>isWindow(e)||!report.wakes.some(w=>overlaps(e,w.startedAt,w.endedAt??'9999'))).map(e=>draw(e))}
    {!report.rows.length&&<p className="rh-empty">No windows logged for this day.</p>}</div>;
}

function Week({items,day,now,onDay}:Pick<Props,'items'|'day'|'now'|'onDay'>){
  const [metric,setMetric]=useState<'awake'|'play'|'asleep'|'average'>('play');
  const days=useMemo(()=>Array.from({length:7},(_,n)=>{
    const d=shiftDay(day,n-6);
    return {day:d,value:rhythmDay(items,d,now)[metric]};
  }),[items,day,metric,Math.floor(now/60000)]);
  const max=Math.max(1,...days.map(d=>d.value??0));
  return <section className="rh-card rh-week"><header><h2>Last 7 days</h2>
    <select aria-label="Chart metric" value={metric} onChange={e=>setMetric(e.target.value as typeof metric)}>
      <option value="play">Play</option><option value="awake">Awake</option><option value="asleep">Sleep</option><option value="average">Avg. wake</option>
    </select></header>
    <div className="rh-bars">{days.map(d=><button key={d.day} onClick={()=>onDay(d.day)} aria-label={prettyDay(d.day)+' · '+(d.value?elapsedTime(d.value):'No time logged')} aria-pressed={day===d.day}>
      <span>{d.value?d.value<60000?'<1m':d.value<3600000?Math.round(d.value/60000)+'m':+(d.value/3600000).toFixed(1)+'h':'–'}</span>
      <i><b style={{height:(d.value??0)/max*100+'%'}}/></i><span>{prettyDay(d.day,true).slice(0,3)}</span>
    </button>)}</div>
    <p>{metric==='average'?'Full wake windows grouped by the day they ended.':'Logged time per day, split at midnight.'}</p>
  </section>;
}

export default function Rhythm({items,now,day,name,disabled,mode,onDay,onLift,onChange,onMore,onDetail}:Props){
  const {window:active,play}=current(items);
  const [editor,setEditor]=useState<Editor|null>(null);
  const [focus,setFocus]=useState('');
  const [notice,setNotice]=useState('');
  const [wind,setWind]=useState('');
  const awake=active?.kind==='wake',sleeping=active?.kind==='sleep';
  const report=rhythmDay(items,day,now);
  const live=active?elapsedTime(now-Date.parse(active.startedAt),true):'';
  const lastWake=sleeping?report.wakes.find(e=>e.endedAt===active.startedAt):null;
  const recent=awake?items.filter(e=>timedPlay(e)&&overlaps(e,active.startedAt,'9999')):[];
  const checks=awake?active.subtype.split(',').filter(Boolean):[];
  const expanded=awake&&(wind===active.id||!!checks.length&&wind!=='hide-'+active.id);
  const edit=(entry:CareEvent)=>setEditor({entry,day,kind:phase(entry)});
  const earlier=(kind:Phase='wake')=>setEditor({kind,day});
  const change=async(cmd:RhythmAction)=>{
    const error=await onChange(cmd);
    setNotice(error??'');
    return !error;
  };
  function begin(kind:Phase){
    void change({action:'start',kind,at:new Date().toISOString(),previous:active?.id??null,playing:play?.id??null});
  }
  const stop=(id:string,at=new Date().toISOString())=>change({action:'stop',id,at});
  const startSleep=<button className="rh-gold" disabled={disabled} onClick={()=>begin('sleep')}><Moon size={19}/>Fell asleep</button>;
  const startWake=<button className="rh-gold" disabled={disabled} onClick={()=>begin('wake')}><Sun size={20}/>Woke up</button>;
  const add=<button className="rh-link" disabled={disabled} onClick={()=>earlier(mode==='play'?'tummy':'wake')}><Plus size={17}/>Add earlier</button>;
  const hero=<section className={'rh-hero'+(sleeping?' rh-night':'')}>
    <LivingSky now={now}/>
    <div className="rh-hero-body"><div className="rh-date">{prettyDay(day)}</div>
      <h1>{active?name+(awake?' is awake':' is asleep'):name+'’s day'}</h1>
      {active?<><div className="rh-watch" role="timer" aria-label={awake?'Wake window elapsed':'Sleep elapsed'}>{live}</div>
        <button className="rh-since" aria-label={"Edit start time, "+clock(active.startedAt)} onClick={()=>edit(active)}><Clock3 size={16}/>Since {dayKey(active.startedAt)!==day?prettyDay(dayKey(active.startedAt),true)+' · ':''}{clock(active.startedAt)} <Pencil size={14}/></button></>
        :<p>Start with how he is right now.</p>}
      <div className="rh-main-actions">{!awake&&startWake}{!sleeping&&startSleep}
        {awake&&<button className="rh-glass" onClick={()=>{setWind(active.id);requestAnimationFrame(()=>document.getElementById('wind-down')?.scrollIntoView({block:'nearest'}));}}><Check size={17}/>Wind down</button>}
      </div>
      {lastWake&&<small>Last wake · {elapsedTime(Date.parse(lastWake.endedAt!)-Date.parse(lastWake.startedAt))} awake · {elapsedTime(totalMs(items.filter(timedPlay),Date.parse(lastWake.startedAt),Date.parse(lastWake.endedAt!),now))} play</small>}
      {play&&awake&&<small>Falling asleep also stops play.</small>}
    </div>
  </section>;
  const playCard=<section className="rh-card rh-playlist">
    <header><h2>{awake?'Play this window':'Play routine'}</h2>
      {awake?<b>{elapsedTime(totalMs(recent,Date.parse(active.startedAt),now,now))}</b>:mode==='play'?add:<Heart size={21}/>}</header>
    {(['tummy','upright','play'] as const).map(kind=>{
      const Icon=icons[kind];
      const running=play&&phase(play)===kind;
      const done=recent.filter(e=>phase(e)===kind&&e.endedAt);
      const prompt=kind==='tummy'?'After a change · awake and supervised':kind==='upright'?'Right after nursing · hold him upright and talk or sing':'Any other play together';
      const elapsed=running?elapsedTime(now-Date.parse(play.startedAt),true):done.length?elapsedTime(totalMs(done,0,now,now)):null;
      return <div key={kind} className={'rh-step rh-'+kind+(running?' running':'')}>
        <div className="rh-step-row"><i><Icon size={21}/></i><div><strong>{labels[kind]}</strong>
          <small>{prompt}</small>{elapsed&&<b>{elapsed}{!running?' logged':''}</b>}</div>
          {(awake||running)&&<button aria-label={(running?'Stop ':'Start ')+labels[kind]} disabled={disabled||!!play&&!running} onClick={()=>running?void stop(play.id):begin(kind)}>
            {running?<Square size={13} fill="currentColor"/>:<Play size={14} fill="currentColor"/>}{running?'Stop':'Start'}
          </button>}
        </div>
        {running&&kind==='tummy'&&<button className="rh-link rh-focus" onClick={()=>setFocus(play.id)}><Clock3 size={18}/>Full timer · {play.amount??0} head lifts</button>}
      </div>;
    })}
    {mode==='log'?<button className="rh-link rh-all" onClick={onMore}>Play journal &amp; observations<ChevronRight size={18}/></button>:awake&&add}
  </section>;
  const checklist=<section className="rh-card rh-wind" id="wind-down">
    <button className="rh-disclosure" aria-expanded={awake?!!expanded:wind==='preview'} onClick={()=>{if(awake)setWind(expanded?'hide-'+active.id:active.id);else setWind(wind==='preview'?'':'preview');}}>
      <Moon size={21}/><span>Sleep checklist</span>{awake&&<b>{checks.length}/{steps.length}</b>}<ChevronDown size={19}/>
    </button>
    {(expanded||!awake&&wind==='preview')&&<div className="rh-checks">
      {steps.map(s=><label key={s.key}><input type="checkbox" checked={checks.includes(s.key)} disabled={!awake||disabled}
        onChange={e=>{if(awake)void change({action:'check',id:active.id,key:s.key,checked:e.target.checked});}}/>
        <span><strong>{s.title}</strong><small>{s.detail}</small></span></label>)}
      {awake?<>{startSleep}<p>Tap when he’s asleep. Unchecked steps can be skipped.</p></>:<p>Checks reset when he wakes up.</p>}
      <details className="rh-reference"><summary>Sleep safety references</summary>
        <a href="https://www.canada.ca/en/health-canada/services/safe-sleep/safe-sleep-tips.html" target="_blank" rel="noreferrer">Health Canada · Safe sleep</a>
        <a href="https://www.canada.ca/content/dam/phac-aspc/documents/services/safe-sleep/dressing-baby-sleep/dressing-baby-sleep.pdf" target="_blank" rel="noreferrer">Health Canada · Sleepwear and swaddling</a>
        <a href="https://www.healthychildren.org/English/safety-prevention/all-around/Pages/how-noise-affects-your-child.aspx" target="_blank" rel="noreferrer">American Academy of Pediatrics · Sound machines</a>
      </details>
    </div>}
  </section>;
  return <div className={'rhythm rh-view-'+mode}>
    {notice&&<div role="alert" className="rh-error"><span>{notice}</span><button aria-label="Dismiss" onClick={()=>setNotice('')}><X size={18}/></button></div>}
    {mode!=='tracker'&&hero}
    {mode==='log'&&<div className="rh-grid"><div className="rh-column">{playCard}{checklist}</div>
      <div className="rh-column"><Summary report={report} title="Today" >{add}</Summary>
        <section className="rh-card"><header><h2>Today’s windows</h2><button className="rh-link" onClick={()=>onDay(day)}>Tracker<ChevronRight size={17}/></button></header>
          <Timeline report={report} day={day} edit={edit} now={now}/>
        </section></div></div>}
    {mode==='play'&&<div className="rh-grid"><div className="rh-column">{playCard}{checklist}</div><section className="rh-card"><header><h2>Play today</h2><b>{elapsedTime(report.play)}</b></header>
      <Timeline day={day} report={{...report,rows:report.plays,wakes:[]}} edit={edit} now={now}/></section></div>}
    {mode==='tracker'&&<>
      <div className="rh-grid"><div className="rh-column"><Summary title="Daily totals" report={report}>{add}</Summary>
        <section className="rh-card rh-breakdown">
          <div><span>Average completed wake</span><strong>{report.average===null?'–':elapsedTime(report.average)}</strong></div>
          <div><span>Play sessions</span><strong>{report.plays.length}</strong></div>
          <div><span>Tummy time</span><strong>{elapsedTime(report.tummy)}</strong></div>
          <div><span>Upright play</span><strong>{elapsedTime(report.upright)}</strong></div>
        </section>
        <Week items={items} now={now} day={day} onDay={onDay}/></div>
        <section className="rh-card"><header><h2>Wake, play &amp; sleep</h2></header><Timeline report={report} day={day} now={now} edit={edit}/></section>
      </div></>}
    {editor&&<EditorSheet model={editor} disabled={disabled} close={()=>setEditor(null)} onDetail={onDetail} save={onChange}/>}
    {play&&play.kind==='tummy'&&play.id===focus&&<TummyTimer entry={play} headLifts={play.amount??readHeadLifts(play.id)} disabled={disabled}
      onCount={n=>onLift(play,n>(play.amount??0)?1:-1,play.amount??0)} onClose={()=>setFocus('')} onSave={at=>stop(play.id,at)}/>}
  </div>;
}

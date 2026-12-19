'use client';

import {useRef,useState,type FormEvent} from 'react';
import {Check,NotebookPen,Pill,Scale} from 'lucide-react';
import {type Plan} from '@/lib/care';
import {defaultTracking,trackingEnabled,type TrackingKey} from '@/lib/tracking';
export type SettingsSection='tracking'|'details';
type Props={value:Plan&{version:number};onChange:(value:Plan&{version:number})=>void;section:SettingsSection;busy:boolean;error:string;onSubmit:(event:FormEvent)=>void;onClose:()=>void};
const choices:{key:TrackingKey;name:string;icon:typeof Scale}[]=[
 {key:'weight',name:'Growth shortcut',icon:Scale},
 {key:'medicine',name:'Medicine',icon:Pill},{key:'note',name:'Care notes',icon:NotebookPen},
];
export default function CareSettings({value,onChange,section,busy,error,onSubmit,onClose}:Props){
 const [tab,setTab]=useState(section);
 const pane=useRef<HTMLDivElement>(null);
 function selectTab(next:SettingsSection){
  setTab(next);
  if(pane.current)pane.current.scrollTop=0;
 }
 const set=(patch:Partial<Plan>)=>onChange({...value,...patch});
 return <form className="care-form care-settings" onSubmit={onSubmit}>
  <div className="settings-tabs" role="group" aria-label="Settings section">{[{id:'tracking',name:'Tracking'},{id:'details',name:'Details'}].map(item=><button key={item.id} type="button" className={tab===item.id?'selected':''} aria-pressed={tab===item.id} onClick={()=>selectTab(item.id as SettingsSection)}>{item.name}</button>)}</div>
  <div className="settings-pane" ref={pane}>
  <fieldset disabled={busy} className="settings-content">
  {tab==='tracking'&&<><p className="form-hint">Choose extra Home shortcuts. Wake windows, play and sleep stay visible. Find earlier care records in Tracker under Archive.</p><div className="tracking-switches">{choices.map(item=><label className="tracking-switch" key={item.key}><item.icon size={21}/><span>{item.name}</span><input type="checkbox" role="switch" checked={trackingEnabled(value,item.key)} onChange={event=>set({tracking:{...defaultTracking,...value.tracking,[item.key]:event.target.checked}})}/></label>)}</div></>}
  {tab==='details'&&<>
   <label>Baby’s name<input required maxLength={40} value={value.babyName} onChange={event=>set({babyName:event.target.value})}/></label>
   <label>For the next shift<textarea rows={3} maxLength={2000} value={value.handoff} onChange={event=>set({handoff:event.target.value})}/></label>
   <label>Care instructions<textarea rows={4} maxLength={4000} value={value.instructions} onChange={event=>set({instructions:event.target.value})}/></label>
  </>}
  </fieldset>
  </div>
  {error&&<p role="alert" className="form-error">{error}</p>}
  <div className="form-actions"><button type="button" className="outline-button" onClick={onClose} disabled={busy}>Cancel</button><button type="submit" className="primary-button" disabled={busy}><Check size={18}/>{busy?'Saving…':'Save settings'}</button></div>
 </form>;
}

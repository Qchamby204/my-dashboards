import {dayBounds, dayKey, clock, prettyDay, type CareEvent} from './care.ts';
import {isMovement} from './movement.ts';

export const steps = [
  {key:'lights', title:'Dim the lights', detail:'Close the curtains and keep voices soft.'},
  {key:'noise', title:'White noise, if using', detail:'Low volume, far from his head, for a short time.'},
  {key:'sack', title:'Sleep sack or swaddle', detail:'Use a fitted, unweighted sack. Stop swaddling around 2 months or sooner if he tries to roll.'},
  {key:'bed', title:'Clear the sleep space', detail:'Firm, flat crib or bassinet with just a fitted sheet.'},
  {key:'back', title:'Lay him on his back', detail:'Alone, with his face and head uncovered.'},
] as const;
export type CheckKey = typeof steps[number]['key'];
export const phases = ['wake','sleep','tummy','upright','play'] as const;
export type Phase = typeof phases[number];
export const labels = {wake:'Wake window',sleep:'Sleep',tummy:'Tummy time',upright:'Upright play',play:'Other play'};
export function isWindow(e:CareEvent){return e.kind==='wake'||e.kind==='sleep';}
export function timedPlay(e:CareEvent){return isMovement(e.kind)&&!e.tummyObservation&&(!e.endedAt||e.startedAt!==e.endedAt);}
export function phase(e:CareEvent):Phase {
  if(e.kind==='sleep'||e.kind==='wake'||e.kind==='tummy')return e.kind;
  return e.subtype==='upright'?'upright':'play';
}
export function current(items:CareEvent[]){
  const open=items.filter(e=>!e.deleted&&!e.endedAt);
  return {window:open.find(isWindow),play:open.find(timedPlay)};
}
export function elapsedTime(ms:number,live=false){
  const n=Math.floor(Math.max(0,ms)/1000), h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;
  const pad=(v:number)=>String(v).padStart(2,'0');
  if(live)return [pad(h),pad(m),pad(s)].join(':');
  if(h)return h+'h '+pad(m)+'m';
  return [m?m+'m':'',s||!m?s+'s':''].filter(Boolean).join(' ');
}
export function rangeLabel(e:CareEvent,day:string){
  const time=(v:string)=> (dayKey(v)===day?'':prettyDay(dayKey(v),true)+' ')+clock(v);
  return time(e.startedAt)+' – '+(e.endedAt?time(e.endedAt):'now');
}
// Count only recorded portions, merge overlapping legacy play and split at local midnight.
export function totalMs(items:CareEvent[],from:number,to:number,now:number){
  let edge=from,sum=0;
  const ranges=items.filter(e=>!e.deleted).map(e=>[Date.parse(e.startedAt),Math.min(to,now,e.endedAt?Date.parse(e.endedAt):now)]).sort((a,b)=>a[0]-b[0]);
  for(const [start,end] of ranges){sum+=Math.max(0,end-Math.max(start,edge));edge=Math.max(edge,end);}
  return sum;
}
export function overlaps(e:CareEvent,start:string,end:string){
  return !e.deleted&&e.startedAt<end&&(!e.endedAt||e.endedAt>start);
}
export function rhythmDay(items:CareEvent[],day:string,now:number){
  const [from,to]=dayBounds(day);
  const rows=items.filter(e=>overlaps(e,from,to)&&(isWindow(e)||timedPlay(e))).sort((a,b)=>b.startedAt.localeCompare(a.startedAt));
  const plays=rows.filter(timedPlay);
  const windows=rows.filter(isWindow);
  const total=(events:CareEvent[])=>totalMs(events,Date.parse(from),Date.parse(to),now);
  const wakes=windows.filter(e=>e.kind==='wake');
  const finished=wakes.filter(e=>e.endedAt&&e.endedAt>=from&&e.endedAt<to);
  return {rows,plays,windows,wakes,awake:total(wakes),asleep:total(windows.filter(e=>e.kind==='sleep')),play:total(plays),
    tummy:total(plays.filter(e=>e.kind==='tummy')),upright:total(plays.filter(e=>phase(e)==='upright')),
    average:finished.length?finished.reduce((n,e)=>n+Date.parse(e.endedAt!)-Date.parse(e.startedAt),0)/finished.length:null};
}

type Ref={id:string;version:number};
export type RhythmAction =
  |{action:'start';kind:Phase;at:string;previous:string|null;playing:string|null}
  |{action:'stop';at:string;id:string}
  |{action:'check';key:CheckKey;checked:boolean;id:string}
  |({action:'edit';at:string;end:string|null}&Ref)
  |({action:'remove'}&Ref)
  |{action:'add';kind:Phase;at:string;end:string};
export const conflict='The timer changed. Refresh and try again.';
const far='9999-12-31T23:59:59.999Z';

// One operation can change several intervals. Persist all changed rows together.
export function changeRhythm(items:CareEvent[],cmd:RhythmAction,user:{id:string;name:string},now=Date.now()):CareEvent[]{
  const stamp=new Date(now).toISOString();
  const {window,play}=current(items);
  const changes=new Map<string,CareEvent>();
  function patch(e:CareEvent,fields:Partial<CareEvent>){
    changes.set(e.id,{...e,...fields,version:e.version+1,updatedBy:user.name,updatedAt:stamp});
  }
  function add(kind:Phase,start:string,end:string|null){
    const id=crypto.randomUUID();
    const event:CareEvent={id,kind:kind==='upright'||kind==='play'?'exercise':kind,subtype:kind==='upright'?'upright':'',
      startedAt:start,endedAt:end,amount:null,offered:null,duration:null,notes:'',actor:user.name,creatorId:user.id,
      updatedBy:user.name,version:1,deleted:0,createdAt:stamp,updatedAt:stamp};
    changes.set(id,event);
  }
  function time(value:string){
    if(!Number.isFinite(Date.parse(value))||Date.parse(value)>now+1000)throw new Error('Choose a time no later than now.');
    return new Date(Date.parse(value)).toISOString();
  }
  switch(cmd.action){
    case 'start':{
      if((window?.id??null)!==cmd.previous||(play?.id??null)!==cmd.playing)throw new Error(conflict);
      const at=time(cmd.at);
      if(cmd.kind==='wake'||cmd.kind==='sleep'){
        if(window?.kind===cmd.kind)throw new Error(conflict);
        if(window)patch(window,{endedAt:at});
        if(cmd.kind==='sleep'){
          for(const row of items.filter(e=>!e.deleted&&timedPlay(e)&&!e.endedAt))patch(row,{endedAt:at});
        }
      }else{
        if(play)throw new Error('Finish the current play session first.');
        if(window?.kind!=='wake'||at<window.startedAt)throw new Error('Start the wake window first.');
      }
      add(cmd.kind,at,null);
      break;
    }
    case 'stop':{
      const row=items.find(e=>!e.deleted&&timedPlay(e)&&!e.endedAt&&e.id===cmd.id);
      if(!row)throw new Error(conflict);
      patch(row,{endedAt:time(cmd.at)});
      break;
    }
    case 'check':{
      if(!window||window.kind!=='wake'||window.id!==cmd.id)throw new Error(conflict);
      const checks=new Set(window.subtype.split(',').filter(Boolean));
      if(cmd.checked)checks.add(cmd.key);else checks.delete(cmd.key);
      patch(window,{subtype:[...checks].join(',')});
      return [...changes.values()];
    }
    case 'add':add(cmd.kind,time(cmd.at),time(cmd.end));break;
    case 'remove':
    case 'edit':{
      const row=items.find(e=>e.id===cmd.id&&!e.deleted&&e.version===cmd.version&&(isWindow(e)||timedPlay(e)));
      if(!row)throw new Error(conflict);
      if(cmd.action==='remove'){
        if(row.kind==='wake'&&play&&overlaps(play,row.startedAt,row.endedAt??far))throw new Error('Stop play before removing this wake window.');
        patch(row,{deleted:1});
        // Undo a mistaken transition without losing the previous window or its checklist.
        if(isWindow(row)&&!row.endedAt){
          const previous=items.find(e=>!e.deleted&&isWindow(e)&&e.endedAt===row.startedAt);
          if(previous)patch(previous,{endedAt:null});
        }
        break;
      }
      if(Boolean(cmd.end)!==Boolean(row.endedAt))throw new Error(conflict);
      const start=time(cmd.at),end=cmd.end?time(cmd.end):null;
      patch(row,{startedAt:start,endedAt:end});
      if(isWindow(row))for(const e of items){
        if(e.deleted||e.id===row.id||!isWindow(e))continue;
        if(e.endedAt===row.startedAt&&start!==row.startedAt)patch(e,{endedAt:start});
        if(row.endedAt&&e.startedAt===row.endedAt&&end&&end!==row.endedAt)patch(e,{startedAt:end});
      }
      break;
    }
  }
  const result=[...items.filter(e=>!changes.has(e.id)),...changes.values()].filter(e=>!e.deleted);
  for(const e of changes.values()){
    if(e.deleted)continue;
    if(e.endedAt&&e.endedAt<=e.startedAt)throw new Error('The end needs to be after the start.');
    const others=result.filter(other=>other.id!==e.id&&overlaps(other,e.startedAt,e.endedAt??far));
    if(isWindow(e)&&others.some(isWindow))throw new Error('This overlaps another wake or sleep window. Adjust the times.');
    if((e.kind==='sleep'&&others.some(timedPlay))||(timedPlay(e)&&others.some(x=>x.kind==='sleep')))throw new Error('Play overlaps sleep. Adjust the play or sleep time first.');
    if(timedPlay(e)&&others.some(timedPlay))throw new Error('This overlaps a play session. Adjust the times.');
    if(timedPlay(e)&&others.some(w=>w.kind==='wake'&&(w.startedAt>e.startedAt||(w.endedAt??far)<(e.endedAt??far))))throw new Error('Keep play inside one wake window.');
    if(e.kind==='wake'&&cmd.action==='edit'){
      const old=items.find(x=>x.id===e.id);
      if(old&&result.some(p=>timedPlay(p)&&overlaps(p,old.startedAt,old.endedAt??far)&&(p.startedAt<e.startedAt||(p.endedAt??far)>(e.endedAt??far))))throw new Error('Adjust the play time first so it stays within the wake window.');
    }
  }
  return [...changes.values()];
}

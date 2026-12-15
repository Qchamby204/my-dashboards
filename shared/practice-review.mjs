import {createLifeMapOperations} from '../atlas/life-map-ops.mjs';
const P=globalThis.AtlasPractice;
const record = x=>x && typeof x==='object'&&!Array.isArray(x);
const recurring=createLifeMapOperations([],null);
export function operations(state,today) {
  // Use the same occurrence calculation as Life Map. Drop labels, notes and IDs.
  const {sched={},recur={},log=[],missedOccurrences:missed={}}=state;
  if(![sched,recur,missed].every(record)||!Array.isArray(log)) throw Error('Unreadable operations');
  let late=0,due=0;
  function count(id,day) {
    const choice=missed[id+':'+day];
    if(choice?.action==='skip'||choice?.action==='roll'&&choice.until>today) return;
    if(day<today) late++;
    else if(day===today) due++;
  }
  for(const id of new Set([...Object.keys(sched),...Object.keys(recur)])){
    const raw=state[id]||{}, pin=sched[id], occurrence=recurring.occurrence(recur[id],today);
    const dates=[];
    if(pin&&!P.valid(pin)) throw Error('Invalid date');
    if(pin&&pin<=today&&(!raw.done||!raw.lastDone||raw.lastDone<pin)) dates.push(pin);
    if(occurrence&&(!raw.lastDone||raw.lastDone<occurrence)) dates.push(occurrence);
    if(dates.length) count(id,dates.sort()[0]);
  }
  for(const task of log){
    if(!record(task)||typeof task.done!=='boolean'||task.due&&!P.valid(task.due)) throw Error('Invalid task');
    if(!task.done&&task.due&&task.due<=today) count('log:'+task.id,task.due);
  }
  return {late,due};
}
export function snapshot(storage,day,start=P.monday(day)) {
  function read(key,project) {
    try {
      const raw=storage.getItem(key);
      if(raw===null)return {state:'empty'};
      const data=JSON.parse(raw);
      if(!record(data)) throw Error();
      return {state:'ready',...project(data)};
    } catch { return {state:'unavailable'}; }
  }
  const ops=read('operationsCadence.v1',s=>operations(s,day));
  const life=read('lifemap_v1',s=>{
    const tasks=s.projects.filter(t=>t.status!=='Done');
    return {late:tasks.filter(t=>P.valid(t.due)&&t.due<day).length,
      due:tasks.filter(t=>t.due===day||t.plan===day&&(!P.valid(t.due)||t.due>=day)).length};
  });
  const herald=read('herald:v1',s=>{
    if(!Array.isArray(s.videos)) throw Error();
    const {counts,done,undated,pending}=P.publications(s.videos,day,start);
    return {counts,done,undated,scheduled:pending.length,drafts:s.videos.filter(v=>v.status==='draft').length};
  });
  return {ops,life,herald};
}
export function priority({ops,life,herald},row,friday) {
  if(row?.promises>0) return ['Check overdue commitments','Reconcile the open commitments in Salesforce. Confirm the owner and next contact date.','Open Operations','operations-cadence.html'];
  if(ops.late||ops.due) return ['Start with Operations',ops.late?plural(ops.late,'overdue task')+' in Operations Cadence. Check the oldest due date first.':plural(ops.due,'task')+' due today. Review the list before your first meeting.','Open Operations','operations-cadence.html'];
  if(life.late||life.due) return ['Review your day','Life Map has '+plural((life.late||0)+(life.due||0),'open item')+' due or planned through today.','Open Life Map','life-map.html'];
  if(herald.scheduled) return ['Check the publishing calendar',plural(herald.scheduled,'scheduled piece')+' due or past due. Confirm what went live.','Open calendar','the-herald.html#calendar'];
  if(friday&&Object.keys(row||{}).length<Object.keys(P.fields).length) return ['Close out the week','Record the results you can verify. Leave unknown totals blank.','Review totals','#results'];
  if(herald.state==='unavailable') return ['Check your script vault','The Herald could not be read in this browser. Check your saved copy before making changes.','Open The Herald','the-herald.html'];
  if(!herald.counts?.long) return [herald.drafts?'Choose a draft to finish':'Choose one client question','Use it for one episode, two clips and a LinkedIn post. Start with a question you can answer from public sources.','Open The Herald','the-herald.html'];
  if(herald.done<4) return ['Finish the week’s content','Review the clips and LinkedIn post that go with your episode. Record each actual publication date.','View publishing week','the-herald.html#cadence'];
  return ['Review what worked','All four publishing targets are covered. Check which conversations led to a meeting request.','Review totals','#results'];
}
function plural(n,label){return n+' '+label+(n===1?'':'s');}

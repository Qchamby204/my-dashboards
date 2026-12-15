import {snapshot,priority} from './practice-review.mjs?v=562ffb26eaa5';
const P=globalThis.AtlasPractice;
const el=id=>document.getElementById(id);
const label=(n,name)=>n+' '+name+(n===1?'':'s');
let day=P.today(),week=P.monday(day),selected=week,source,weeks,dirty=false;
const status=msg=>{el('week-message').textContent=msg;};
const form=el('week-form');
const hideExport=()=>{el('week-export').hidden=true;el('week-export').value='';};
let storage;
try { storage=window.localStorage; } catch {}
const format=week=>P.pretty(week)+' – '+P.pretty(P.plus(week,6));
form.querySelector('.pw-fields').innerHTML=Object.entries(P.fields).map(([name,title])=>
  '<label>'+title+'<input type="number" min="0" max="99999" step="1" inputmode="numeric" placeholder="—" name="'+name+'"><small></small></label>').join('');
function summary(item) {
  if(item.state==='empty')return 'No records on this browser';
  if(item.state!=='ready')return 'Could not read saved work';
  return item.late+' overdue · '+item.due+' today';
}
function update() {
  const now=P.today();
  if(day!==now){
    if(!dirty&&selected===week) selected=P.monday(now);
    day=now;week=P.monday(day);
  }
  const data=snapshot(storage,day),{ops,life,herald}=data;
  let latest=null;
  try{const raw=storage.getItem(P.key);latest=P.parse(raw);
    if(!dirty){weeks=latest;source=raw;}
    else if(raw!==source)status('Totals changed elsewhere. Reload totals before saving.');
  }catch{if(!dirty)weeks=null;status('Saved totals are unavailable. No records were changed.');}
  const [title,sub,cta,href]=priority(data,latest?.[week],day>=P.plus(week,4));
  el('pw-period').textContent=format(week)+' · Winnipeg';
  el('pw-next').textContent=title;el('pw-sub').textContent=sub;
  el('pw-action').textContent=cta;el('pw-action').href=href;
  el('pw-ops').textContent=summary(ops);el('pw-life').textContent=summary(life);
  el('pw-progress').textContent=herald.state==='ready'?herald.done+' of 4 targets met':summary(herald);
  el('pw-warnings').textContent=herald.undated?label(herald.undated,'publication')+' without a valid date excluded.':'';
  for (const key of Object.keys(P.targets)){
    const n=herald.counts?.[key],target=P.targets[key],c=el('pw-'+key);
    c.querySelector('b').textContent=(n??'—')+' / '+target;
    c.classList.toggle('met',n>=target);
  }
  if(dirty)return;
  hideExport();
  el('week-select').innerHTML=Array.from({length:13},(_,n)=>{
    const w=P.plus(week,-7*n);
    return '<option value="'+w+'"'+(w===selected?' selected':'')+'>'+(n?format(w):'This week · '+P.pretty(w))+'</option>';
  }).join('');
  const row=weeks?.[selected]||{},prev=weeks?.[P.plus(selected,-7)];
  for(const field of Object.keys(P.fields)){
    const input=form.elements[field];
    input.value=row[field]??'';
    input.nextElementSibling.textContent='Prior week  '+(prev?.[field]??'—');
  }
  const n=Object.keys(row).length;
  el('pw-saved').textContent=!weeks?'Unavailable':n?n+' of 6 totals saved':'No totals yet';
  el('week-save').disabled=el('week-copy').disabled=!weeks;
}
form.addEventListener('input',e=>{
  if(e.target.id==='week-select')return;
  hideExport();dirty=true;el('week-select').disabled=true;el('week-copy').disabled=true;status('Unsaved changes');
});
el('week-select').onchange=e=>{selected=e.target.value;status('');update();};
el('week-reload').onclick=()=>{dirty=false;el('week-select').disabled=false;status('');update();};
el('pw-action').onclick=()=>{if(el('pw-action').hash==='#results')el('results').open=true;};
form.onsubmit=e=>{
  e.preventDefault();
  if(!weeks)return;
  const row={};
  for(const key of Object.keys(P.fields)){
    const field=form.elements[key];
    if(field.value!=='')row[key]=field.valueAsNumber;
  }
  try{
    P.saveWeek(storage,source,selected,row);
    dirty=false;el('week-select').disabled=false;update();status('Saved on this browser for '+format(selected)+'.');
  }catch(err){status(err.message.includes('another tab')?err.message:'Save failed. Keep this page open and retry.');}
};
el('week-copy').onclick=async()=>{
  if(!weeks||dirty)return;
  update();
  if(!weeks)return;
  const row=weeks[selected]||{},prior=weeks[P.plus(selected,-7)]||{};
  const lines=Object.entries(P.fields).map(([k,title])=>title+'  '+(row[k]??'Unknown')+' (prior week '+(prior[k]??'Unknown')+')');
  const pub=snapshot(storage,day,selected).herald;
  const published=pub.counts?Object.keys(P.targets).map(k=>P.labels[k]+' '+pub.counts[k]+' of '+P.targets[k]).join(', '):'Unknown';
  const brief=['Review the practice week starting '+selected+'.','Recorded publications  '+published,
    ...(pub.undated?['Some publications lack a valid date and are excluded.']:[]),...lines,
    'Use only these totals. Identify the most important follow-up and one improvement for next week. Flag missing data and avoid guessing causes.'].join('\n');
  try{await navigator.clipboard.writeText(brief);status('Weekly totals copied.');}
  catch{const out=el('week-export');out.hidden=false;out.value=brief;out.select();status('Select and copy the text below.');}
};
el('pw-check').onclick=async()=>{
  const button=el('pw-check'),output=el('pw-health');
  button.disabled=true;output.textContent='Checking GitHub…';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
  async function get(path) {
    const res=await fetch('https://api.github.com/repos/Qchamby204/my-dashboards/'+path,{
      credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
    if(!res.ok)throw Error();return res.json();
  }
  try{
    const {sha}=await get('commits/main');
    if(!/^[0-9a-f]{40}$/.test(sha))throw Error();
    const data=await get('actions/runs?head_sha='+sha+'&per_page=50');
    const {checks,pages,dashboards,life}=P.releaseStatus(sha,data.workflow_runs);
    output.textContent='Release consistency · '+checks+'\nDashboards · '+dashboards+'\nLife Map · '+life+'\nPages · '+pages+'\n'+sha.slice(0,7)+' · '+new Date().toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit'});
  }catch{output.textContent='Could not verify this release. Open GitHub for the latest results.';}
  finally{clearTimeout(timer);button.disabled=false;}
};
addEventListener('pageshow',update);
addEventListener('storage',update);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
setInterval(()=>{if(!document.hidden&&P.today()!==day)update();},60000);
update();

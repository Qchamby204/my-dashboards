/* Shared by the public Herald and Review. No storage reads or writes on load. */
(() => {
  'use strict';
  const key = 'atlas:practice-week:v1';
  const fields = {
    conversations:'Qualified conversations', meetings:'Qualified meeting requests',
    introductions:'Event introductions', funded:'New households funded',
    promises:'Overdue client commitments', corrections:'AI drafts needing a major correction'
  };
  const targets = {long:1, short:2, linkedin:1};
  const labels = {long:'Episode', short:'Clips', linkedin:'LinkedIn post'};
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  function today(now = new Date()) {
    return new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Winnipeg'}).format(now);
  }
  function valid(day) {
    return typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
      Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10) === day;
  }
  const plus = (day,n) => new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
  const monday = day => plus(day,-((new Date(day).getUTCDay()+6)%7));
  const pretty = day => new Date(day).toLocaleDateString('en-CA',{month:'short',day:'numeric',timeZone:'UTC'});
  function publications(records,day=today(),start=monday(day)) {
    const counts = {long:0,short:0,linkedin:0};
    let undated = 0;
    const ids=new Set(), list=[], pending=[];
    for (const v of records) {
      if (!object(v) || !v.id || ids.has(v.id) || !['long','short'].includes(v.fmt)) throw Error('Invalid Herald record');
      ids.add(v.id);
      if (v.archived) continue;
      const add=(kind,date)=>{
        if (!valid(date) || date>day) { undated++; return; }
        if (date<start || date>plus(start,6)) return;
        counts[kind]++;
        list.push({id:v.id,kind,date});
      };
      if (v.status==='published') add(v.fmt,v.publishedDay);
      else if (valid(v.sched) && v.sched<=day) pending.push(v.id);
      if (v.fmt==='long' && v.linkedinDay) add('linkedin',v.linkedinDay);
    }
    const done=Object.keys(targets).reduce((n,k)=>n+Math.min(counts[k],targets[k]),0);
    return {counts,done,undated,list,pending};
  }
  function parse(raw) {
    if (raw===null) return {};
    const weeks=JSON.parse(raw);
    if (!object(weeks)) throw Error('Invalid practice history');
    for(const [week,row] of Object.entries(weeks)) {
      if (!valid(week)||monday(week)!==week||!object(row)) throw Error('Invalid week');
      for(const [field,n] of Object.entries(row)) {
        if(!Object.hasOwn(fields,field)||!Number.isInteger(n)||n<0||n>99999) throw Error('Invalid weekly total');
      }
    }
    return weeks;
  }
  function saveWeek(storage,before,week,row) {
    const weeks=parse(before);
    if (Object.keys(row).length) weeks[week]=row;
    else delete weeks[week];
    const raw=JSON.stringify(weeks);
    parse(raw);
    if(storage.getItem(key)!==before) throw Error('The totals changed in another tab. Reload before editing.');
    storage.setItem(key,raw);
    if(storage.getItem(key)!==raw) throw Error('The save could not be verified.');
    return raw;
  }
  // A human confirmation covers this exact title, format, copy and packaging.
  // Planned dates, analytics and checklist ticks are independent of the copy.
  function version(v) {
    return JSON.stringify([v.fmt,v.title,v.script||'',Object.entries(v.opt||{})
      .filter(([,item])=>item?.t).map(([k,item])=>[k,item.t]).sort(([a],[b])=>a.localeCompare(b))]);
  }
  function invalidate(v) {
    if (v.releaseCheck && v.releaseCheck.version!==version(v)) {
      delete v.releaseCheck;
      if (v.status!=='published') v.status='draft';
      return true;
    }
    return false;
  }
  function releaseStatus(sha,runs) {
    if (!/^[0-9a-f]{40}$/.test(sha)||!Array.isArray(runs)) throw Error('Missing release data');
    const current=runs.filter(r=>r.head_sha===sha && r.head_branch==='main' && r.event!=='pull_request')
      .sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
    function check(name) {
      const run=current.find(r=>r.name===name);
      if(!run) return 'Unknown';
      if(run.status!=='completed') return 'Pending';
      return run.conclusion==='success'?'Passed':run.conclusion==='failure'?'Failed':'Unverified';
    }
    return {checks:check('Release consistency'),pages:check('pages build and deployment'),
      dashboards:check('Dashboard regression checks'),life:check('Life Map regression checks')};
  }
  globalThis.AtlasPractice=Object.freeze({key,fields,targets,labels,today,valid,plus,monday,pretty,publications,parse,saveWeek,version,invalidate,releaseStatus});
})();

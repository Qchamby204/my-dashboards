/* Pure record calculations for ongoing Life Ledger progress. */
(() => {
  'use strict';
  const REMOVED='LinkedIn Strategy',SCREEN='Screen Discipline';
  const binary=new Set(['Run / Work Out','YouTube Strategy',REMOVED,'Household Chore','Walk Hud']);
  const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
  const addDays=(date,n)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
  const weekStart=date=>addDays(date,-((new Date(date+'T12:00:00Z').getUTCDay()+6)%7));
  const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
  const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const defaults={'Read':[4,2],'Run / Work Out':[3,1],'Communication Drill':[3,1],'YouTube Strategy':[5,2],'Screen Discipline':[7,7],'No Social Media':[7,7],'Supplements':[7,7],'Sleep':[7,7],'Meditation':[7,2],'Chambers Wealth':[5,3],'Prep For Next Day':[5,2],'Household Chore':[5,2],'Money Check-In':[5,2],'Board Work':[1,1],'Walk Hud':[5,3]};
  function goal(h,cfg,prefs){const pair=defaults[h]||[3,1];return {type:'practice',normal:pair[0],reduced:pair[1],mode:'sessions',target:cfg.chunk||1,baseline:0,due:'',...(h==='Sleep'?{minimum:cfg.def||7.5}:{}),...(prefs?.goals?.[h]||{})};}
  function focus(habits,prefs){
    const preferred=(prefs?.focus||['Run / Work Out','Read',SCREEN]).map(h=>{
      if(h===SCREEN&&habits.includes('No Social Media'))return 'No Social Media';
      return h==='Sleep'&&habits.includes('Meditation')?'Meditation':h;
    });
    return [...new Set(preferred)].filter(h=>h!==REMOVED&&h!=='Board Work'&&habits.includes(h)).slice(0,3);
  }
  function value(entry,h,cfg){
    if(entry?.missed?.includes(h))return 0;
    if(h===SCREEN&&!entry?.leisure?.standalone){const l=entry?.leisure;if((l?.screenMinutes??l?.gamingMinutes??0)>=60)return 0;if(l?.screenConfirmed)return 1;}
    const v=entry?.units?.[h]||0;return cfg?.kind==='count'||binary.has(h)?(v>0?1:0):v;
  }
  function validate(p){
    if(!plain(p))throw Error('Invalid weekly settings.');
    if(p.focus!==undefined&&(!Array.isArray(p.focus)||p.focus.length>3||new Set(p.focus).size!==p.focus.length||p.focus.some(h=>typeof h!=='string'||h===REMOVED)))throw Error('Choose up to three focus habits.');
    if(p.goals!==undefined){if(!plain(p.goals))throw Error('Invalid goal settings.');for(const g of Object.values(p.goals)){
      if(!plain(g)||!['practice','milestone','deadline'].includes(g.type)||!['sessions','amount'].includes(g.mode)||!number(g.normal)||g.normal<=0||!number(g.reduced)||g.reduced<=0||g.reduced>g.normal||!number(g.target)||g.target<=0||!number(g.baseline)||g.minimum!==undefined&&(!number(g.minimum)||g.minimum<=0||g.minimum>24)||g.due!==''&&!validDate(g.due)||g.type==='deadline'&&!validDate(g.due)||g.mode==='sessions'&&(g.normal>7||g.reduced>7||!Number.isInteger(g.normal)||!Number.isInteger(g.reduced)))throw Error('Use valid targets, a smaller-week target no higher than the normal target, and a date for a deadline.');
    }}
    if(p.weeks!==undefined&&(!plain(p.weeks)||Object.entries(p.weeks).some(([date,mode])=>!validDate(date)||weekStart(date)!==date||!['normal','reduced'].includes(mode))))throw Error('Invalid week choice.');
    if(p.catchups!==undefined){if(!plain(p.catchups)||Object.keys(p.catchups).length>520)throw Error('Invalid weekly catch-up.');for(const [date,rows]of Object.entries(p.catchups)){
      if(!validDate(date)||weekStart(date)!==date||!plain(rows)||Object.keys(rows).length>100)throw Error('Invalid catch-up week.');
      for(const row of Object.values(rows))if(!plain(row)||!number(row.amount)||!Number.isInteger(row.sessions)||row.sessions<0||row.sessions>7)throw Error('Use non-negative amounts and up to seven completed days.');
    }}
    if(p.earned!==undefined&&(!Array.isArray(p.earned)||p.earned.length>1000||p.earned.some(x=>typeof x!=='string')))throw Error('Invalid saved achievements.');
    return p;
  }
  function weekly(rows,h,cfg,prefs,week,today){
    const end=addDays(week,6),cut=end<today?end:today,days=rows.filter(d=>validDate(d.date)&&d.date>=week&&d.date<=cut);
    const amount=days.reduce((s,d)=>s+value(d,h,cfg),0),minimum=goal(h,cfg,prefs).minimum||0,sessions=days.filter(d=>value(d,h,cfg)>0&&value(d,h,cfg)>=minimum).length;
    const known=days.filter(d=>value(d,h,cfg)>0||d.missed?.includes(h)||h===SCREEN&&!d.leisure?.standalone&&d.leisure?.screenConfirmed).length;
    const span=week>today?0:Math.min(7,Math.round((Date.parse(cut)-Date.parse(week))/86400000)+1);
    const report=prefs?.catchups?.[week]?.[h],misses=days.filter(d=>d.missed?.includes(h)||h===SCREEN&&!d.leisure?.standalone&&d.leisure?.screenConfirmed&&value(d,h,cfg)===0||minimum>0&&value(d,h,cfg)>0&&value(d,h,cfg)<minimum).length;
    const conflict=!!report&&report.sessions>span-misses;
    // A contradictory remembered total must be reviewed, never override dated evidence.
    const accepted=conflict?null:report,reportedSessions=Math.max(sessions,accepted?.sessions||0);
    return {week,amount:Math.max(amount,accepted?.amount||0),sessions:reportedSessions,datedAmount:amount,datedSessions:sessions,unlogged:Math.max(0,span-known),misses,span,reported:!!report,conflict};
  }
  function total(rows,h,cfg,prefs,today){
    // Undated legacy entries count toward lasting progress, never a recent week.
    let n=rows.filter(d=>!d.date||validDate(d.date)&&d.date<=today).reduce((s,d)=>s+value(d,h,cfg),0);
    for(const week of Object.keys(prefs?.catchups||{}))if(week<=today){const w=weekly(rows,h,cfg,prefs,week,today);n+=w.amount-w.datedAmount;}
    return n;
  }
  function milestone(rows,h,cfg,prefs,today){const g=goal(h,cfg,prefs),amount=Math.max(0,total(rows,h,cfg,prefs,today)-g.baseline);return {goal:g,amount,complete:amount>=g.target,fraction:Math.min(1,amount/g.target)};}
  // XP measures recorded activity, independently of goals, dates and weekly mode.
  function xpUnit(cfg){return cfg.kind==='count'?1:(cfg.def>0?cfg.def:cfg.step>0?cfg.step:1);}
  // Fixed reference rhythms keep level thresholds independent of editable goals.
  // The complete original catalogue has 62 standard check-ins in a normal week.
  // This fixed budget stays independent of visibility, focus and editable goals.
  const lifeCost=52*62*100/99;
  function annualCost(h){return 52*(defaults[h]?.[0]||3)*100/99;}
  function levelProgress(xp,cost=1000){
    xp=Math.max(0,Math.round(xp*100)/100);
    cost=Number.isFinite(cost)&&cost>0?cost:1000;
    const exact=xp/cost,level=Math.floor(exact+1e-9),into=Math.max(0,Math.round((xp-level*cost)*100)/100);
    return {xp,level,exact,into,cost,remaining:cost-into,fraction:into/cost};
  }
  function experience(amount,cfg,h){return levelProgress(amount/xpUnit(cfg)*100,h?annualCost(h):1000);}
  const stable=v=>v===undefined?'undefined':JSON.stringify(v,(_,x)=>plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
  function merge(base,mine,latest,path='record'){
    if(stable(mine)===stable(base))return latest;
    if(stable(latest)===stable(base)||stable(mine)===stable(latest))return mine;
    if(plain(mine)&&plain(latest)&&(plain(base)||base===undefined)){
      const result={};for(const k of new Set([...Object.keys(base||{}),...Object.keys(mine),...Object.keys(latest)])){const v=merge(base?.[k],mine[k],latest[k],path+'.'+k);if(v!==undefined)result[k]=v;}return result;
    }
    if(path.endsWith('.earned')&&Array.isArray(mine)&&Array.isArray(latest)&&(base||[]).every(v=>mine.includes(v)&&latest.includes(v)))return [...new Set([...latest,...mine])];
    throw Error('Another window changed '+path+'. Your draft is kept here; review the latest record before replacing it.');
  }
  function mergeDays(base,mine,latest){
    const map=rows=>Object.fromEntries(rows.filter(d=>d.date).map(d=>[d.date,d]));
    const b=map(base),m=map(mine),l=map(latest),dated=[],entryKey=row=>stable(row&&Object.fromEntries(Object.entries(row).filter(([key])=>key!=='day')));
    for(const date of new Set([...Object.keys(b),...Object.keys(m),...Object.keys(l)])){
      // Daily entries are a single edit: two competing versions require review.
      const value=entryKey(m[date])===entryKey(b[date])?l[date]:entryKey(l[date])===entryKey(b[date])||entryKey(m[date])===entryKey(l[date])?m[date]:(()=>{throw Error('Another window changed '+date+'. Your draft is kept here; review the latest record before replacing it.');})();
      if(value)dated.push(value);
    }
    const legacy=merge(base.filter(d=>!d.date),mine.filter(d=>!d.date),latest.filter(d=>!d.date),'undated history');
    return [...legacy,...dated.sort((a,b)=>a.date.localeCompare(b.date))].map((d,i)=>({...d,day:i+1}));
  }
  // Read-only estimates from dated saved activity; drafts and weekly catch-up
  // totals never invent individual activity dates or increase the observed pace.
  function projectMilestones(trackers,today){
    if(!validDate(today))return [];
    const start=addDays(today,-27);
    return trackers.filter(t=>!t.earned&&number(t.current)&&number(t.target)&&t.target>t.current).map(t=>{
      const dates=new Map();
      for(const row of t.history||[])if(validDate(row.date)&&row.date>=start&&row.date<=today&&number(row.amount)&&row.amount>0)dates.set(row.date,(dates.get(row.date)||0)+row.amount);
      const ordered=[...dates.keys()].sort(),span=ordered.length?Math.max(7,Math.round((Date.parse(today)-Date.parse(ordered[0]))/86400000)+1):28;
      const amount=[...dates.values()].reduce((a,b)=>a+b,0),rate=amount/span,remaining=t.target-t.current;
      const estimate=ordered.length>=3&&rate>0?Math.max(1,Math.ceil(remaining/rate)):null;
      const days=estimate&&estimate<=3650?estimate:null;
      return {...t,remaining,fraction:Math.min(1,t.current/t.target),observedDays:ordered.length,span,rate,days,date:days?addDays(today,days):null};
    }).sort((a,b)=>((a.days??Infinity)-(b.days??Infinity))||b.fraction-a.fraction||a.name.localeCompare(b.name));
  }
  window.LedgerRhythm=Object.freeze({projectMilestones,REMOVED,SCREEN,validDate,addDays,weekStart,goal,focus,value,validate,weekly,total,milestone,xpUnit,annualCost,lifeCost,levelProgress,experience,stable,merge,mergeDays});
})();

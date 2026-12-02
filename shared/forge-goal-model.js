/* Goal records deliberately use a separate namespace from the regular split. */
(()=>{
  'use strict';
  const plans=window.ForgeGoalPlans;
  const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const clone=v=>JSON.parse(JSON.stringify(v));
  const blank=()=>({version:2,plans:{},gymPlans:{}});
  const fresh=()=>({week:0,day:'d1',base:'28:00',baseConfirmed:false,done:{},completed:{},draft:null});
  const seconds=t=>{const m=String(t).match(/^(\d{1,3}):([0-5]\d)$/);return m?Number(m[1])*60+Number(m[2]):null;};
  const format=t=>`${Math.floor(Math.round(t)/60)}:${String(Math.round(t)%60).padStart(2,'0')}`;
  const KM_PER_MILE=1.609344;
  function runStats(v){
    const time=seconds(v.w),distance=Number(v.distance);
    if(!time||!Number.isFinite(distance)||distance<=0||!['mi','km'].includes(v.unit))return null;
    const km=distance*(v.unit==='mi'?KM_PER_MILE:1),miles=km/KM_PER_MILE;
    return {seconds:time,km,miles,pace:time/miles,mph:miles*3600/time};
  }
  // Time-only records predate distance logging. Only old 5K trials imply a distance.
  function runEntry(e,v){return v.distance===undefined&&e.n==='5k time trial'?{...v,distance:'5',unit:'km'}:v;}
  function fullTrial(e,v){
    const stats=runStats(runEntry(e,v));
    return e.n==='5k time trial'&&!!stats&&Math.abs(stats.km-5)<0.01;
  }
  function latestTrial(p){
    return Object.entries(p.done).filter(([k,v])=>{const e=locate('run',k,p.base)?.e;return e&&fullTrial(e,v);}).sort(([a],[b])=>a.localeCompare(b)).at(-1)?.[1].w;
  }
  function runTotals(p,week,day){
    let time=0,km=0,unmeasured=0;
    for(const [k,v]of Object.entries(p.done)){
      if(!k.startsWith(`${week}-${day}-`))continue;
      const e=locate('run',k,p.base)?.e,stats=e&&runStats(runEntry(e,v));
      if(stats){time+=stats.seconds;km+=stats.km;}else unmeasured++;
    }
    return {stats:time&&km?runStats({w:format(time),distance:String(km),unit:'km'}):null,unmeasured};
  }
  const key=(week,day,exercise,set)=>`${week}-${day}-${exercise}-${set}`;
  function locate(id,k,base,catalog=plans){
    const m=/^([0-7])-(d[12])-(\d+)-(\d+)$/.exec(k);if(!m)return null;
    const e=catalog[id]?.build(base).weeks[+m[1]][m[2]][+m[3]];
    return e&&+m[4]<e.sets?{week:+m[1],day:m[2],exercise:+m[3],set:+m[4],e}:null;
  }
  function validate(v){
    if(!plain(v)||![1,2].includes(v.version)||!plain(v.plans))throw Error('This goal training backup is not readable.');
    if(v.goal!==undefined&&!Object.hasOwn(plans,v.goal))throw Error('Invalid training goal.');
    if(v.version===1){
      const {run,...gymPlans}=v.plans;
      v={...v,version:2,plans:run?{run}:{},gymPlans};
    }
    if(!plain(v.gymPlans))throw Error('Invalid earlier goal records.');
    checkPlans(v.plans,plans);
    checkPlans(v.gymPlans,window.ForgeGymGoalPlans);
    return v;
  }
  function checkPlans(records,catalog){
    for(const [id,p]of Object.entries(records)){
      if(!Object.hasOwn(catalog,id)||!plain(p)||!Number.isInteger(p.week)||p.week<0||p.week>7||!['d1','d2'].includes(p.day)||!plain(p.done)||!plain(p.completed)||seconds(p.base)<600||seconds(p.base)>3600||seconds(p.base)===null||typeof p.baseConfirmed!=='boolean')throw Error('Invalid goal plan records.');
      for(const [k,entry]of Object.entries(p.done)){
        const at=locate(id,k,p.base,catalog);
        if(!at||!plain(entry)||['w','r','e','distance','unit'].some(f=>entry[f]!==undefined&&typeof entry[f]!=='string')||typeof entry.at!=='string'||isNaN(Date.parse(entry.at)))throw Error('Invalid goal set.');
        validateEntry(id,at.e,entry,catalog);
      }
      if(p.skips!==undefined&&(!plain(p.skips)||Object.entries(p.skips).some(([key,value])=>value!==true||!locate(id,key+'-0',p.base,catalog))))throw Error('Invalid skipped exercise.');
      if(p.scores!==undefined&&(!plain(p.scores)||Object.entries(p.scores).some(([key,score])=>!p.completed[key]||!window.ForgeScore.valid(score))))throw Error('Invalid goal workout score.');
      for(const [k,date]of Object.entries(p.completed)){
        if(!/^[0-7]-d[12]$/.test(k)||typeof date!=='string'||isNaN(Date.parse(date))||![...Object.keys(p.done),...Object.keys(p.skips||{})].some(s=>s.startsWith(k+'-')))throw Error('Invalid goal session.');
      }
      if(p.draft!==null&&(!plain(p.draft)||!locate(id,p.draft.key,p.base,catalog)||!plain(p.draft.values)||Object.values(p.draft.values).some(x=>typeof x!=='string'||x.length>500)))throw Error('Invalid unfinished goal set.');
    }
  }
  function validateEntry(id,e,v,catalog=plans){
    if(id==='run'){
      if(!seconds(v.w))throw Error('Enter a time as mm:ss, such as 02:12.');
      if(v.distance!==undefined||v.unit!==undefined){if(!runStats(v))throw Error('Enter the distance you actually ran, greater than zero, in miles or kilometres.');}
      if(fullTrial(e,v)&&(seconds(v.w)<600||seconds(v.w)>3600))throw Error('Enter a 5K trial between 10:00 and 60:00.');
    }
    else if(e.reach){if((catalog===window.ForgeGymGoalPlans||v.w!=='')&&(!Number.isFinite(Number(v.w))||Number(v.w)<=0||Number(v.w)>200))throw Error('Enter a touch height between 0 and 200 inches.');}
    else if(id!=='dunk'){
      if(v.w!==''&&(!Number.isFinite(Number(v.w))||Number(v.w)<0))throw Error('Enter a weight of zero or more.');
      if(!Number.isFinite(Number(v.r))||Number(v.r)<=0||(!e.rl&&!Number.isInteger(Number(v.r))))throw Error(`Enter ${e.rl?e.rl.toLowerCase():'whole repetitions'} greater than zero.`);
    }else if((v.w||'').length>500)throw Error('Keep notes under 500 characters.');
    if(v.e&&(!Number.isFinite(Number(v.e))||Number(v.e)<1||Number(v.e)>10))throw Error('RPE must be between 1 and 10.');
    return v;
  }
  function counts(id,p,week,day){
    let total=0,logged=0;
    plans[id].build(p.base).weeks[week][day].forEach((e,ei)=>{for(let s=0;s<e.sets;s++){total++;if(p.done[key(week,day,ei,s)])logged++;}});
    return {total,logged};
  }
  // Render and advance in training order while keeping stored exercise positions stable.
  function orderedExercises(items){
    return items.map((e,index)=>({e,index})).sort((a,b)=>(a.e.order??a.index)-(b.e.order??b.index));
  }
  function sessionOverview(id,items){
    if(!['bench','deadlift','dunk'].includes(id))return null;
    const jumping=id==='dunk',work=items.filter(e=>!e.warmup);
    const warmup=jumping?'Allow 6 minutes for the treadmill walk, ankle rocks, squats and practice jumps in the first card.':
      'Walk on the treadmill for 4 minutes, then spend 4–6 minutes on two progressively heavier practice sets of the first lift.';
    // Seconds include preparation, a three-minute cooldown, and changing weights or bench position.
    const changes=work.length-1;
    let low=(jumping?6:8)*60+180+changes*90,high=(jumping?6:10)*60+180+changes*105,sets=0;
    for(const e of work){
      const reps=e.rx.match(/ x (\d+)(?: to (\d+))?/);
      const sides=e.rx.includes('each')?2:1;
      const secondsPerRep=jumping&&e.main?8:3;
      low+=e.sets*Number(reps[1])*sides*secondsPerRep;
      high+=e.sets*Number(reps[2]||reps[1])*sides*(jumping&&e.main?10:3.5);
      const rest=e.rest.match(/(\d+)(?: to (\d+))? (sec|min)/);
      const breaks=e.rest.includes('between jumps')?Number(reps[1])-1:e.sets-1;
      const unit=rest[3]==='min'?60:1;
      low+=breaks*Number(rest[1])*unit;
      high+=breaks*Number(rest[2]||rest[1])*unit;
      sets+=e.sets;
    }
    const min=5*Math.round(low/300),max=Math.max(min+5,5*Math.round(high/300));
    return {min,max,sets,exercises:work.length,warmup,cooldown:'Finish with a 3-minute easy treadmill walk.'};
  }
  function next(p){for(let w=0;w<8;w++)for(const d of ['d1','d2'])if(!p.completed[`${w}-${d}`])return {week:w,day:d};return null;}
  function defaults(id,p,k){
    const at=locate(id,k,p.base);if(!at)return {};
    if(p.draft?.key===k)return clone(p.draft.values);
    if(p.done[k])return clone(id==='run'?runEntry(at.e,p.done[k]):p.done[k]);
    const e=at.e;
    if(id==='run')return {w:'',distance:'',unit:'mi',e:''};
    if(id==='dunk')return {w:'',e:''};
    const reps=e.rx.match(/x (\d+)/)?.[1]||'';
    if(e.repeatBaseline)return {w:p.done['0-d1-0-0']?.w||'',r:reps,e:''};
    let previous='';
    const weeks=plans[id].build(p.base).weeks;
    for(let w=0;w<=at.week;w++)for(const d of ['d1','d2']){
      if(w===at.week&&d>at.day)continue;
      weeks[w][d].forEach((other,ei)=>{if(other.n===e.n)for(let s=0;s<other.sets;s++){
        if(w===at.week&&d===at.day&&(ei>at.exercise||ei===at.exercise&&s>=at.set))continue;
        if(p.done[key(w,d,ei,s)]?.w)previous=p.done[key(w,d,ei,s)].w;
      }});
    }
    return {w:previous,r:reps,e:''};
  }
  function metric(id,p){
    if(id==='run')return p.baseConfirmed?`${p.base} current 5K`:'Add your time trial';
    let best=null;
    for(const [k,v]of Object.entries(p.done)){
      const at=locate(id,k,p.base);if(!at)continue;
      if(id==='dunk'&&at.e.reach&&Number(v.w)>0)best=Math.max(best||0,Number(v.w));
      if(plans[id].benchmark===at.e.n&&Number(v.r)>=8&&Number(v.w)>0)best=Math.max(best||0,Number(v.w));
    }
    if(best===null)return 'No result logged yet';
    if(id==='dunk')return `${best} in · ${best<120?`${120-best} below rim`:`${best-120} above rim`}`;
    return `${best} lb per dumbbell × 8+ reps`;
  }
  window.ForgeGoalModel=Object.freeze({blank,fresh,clone,validate,validateEntry,seconds,format,key,locate,counts,orderedExercises,sessionOverview,next,defaults,metric,runStats,runEntry,fullTrial,latestTrial,runTotals});
})();

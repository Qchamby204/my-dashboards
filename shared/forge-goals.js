(()=>{
  'use strict';
  const M=window.ForgeGoalModel,P=window.ForgeGoalPlans,KEY='forge:goals:v1';
  const goalPlaces=new Map();let goalVisit=0;
  let plansExpanded=false;
  let data=M.blank(),raw=null,blocked=false,failed=false,active=null,error='',status='',homeScroll=0;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(label,action,attrs='')=>`<button type="button" data-goal-action="${action}" ${attrs}>${label}</button>`;
  // The rings are a projection surface. The strip below is the actual training record.
  function dumbbellPair(){
    const bell='<path d="M-25 -4h50v8h-50z" fill="#456467"/>'+[-36,36].map(x=>
      `<g transform="translate(${x} 0)"><path d="m-12 -17 18 -4 13 11v23l-17 6-14 -12z" fill="#24494b"/><path d="m-12 -17 14 12 17 -5M2 -5v24" stroke-width="1.2"/></g>`).join('');
    return `<g stroke-width="2"><g transform="translate(192 64) rotate(-18) scale(1.35)">${bell}</g><g transform="translate(129 115) rotate(-18) scale(1.5)">${bell}</g></g>`;
  }
  // Decorative equipment scenes identify the page; saved training metrics remain text.
  const art=kind=>{
    let scene;
    if(kind==='bench') {
      scene=`<g stroke="#88b7b8" stroke-width="1.6" fill="#112a31">
        <path d="m108 114 31-8 65 28-33 9z"/><path d="m108 114 1 6 62 29 33-10v-5l-33 9z"/>
        <path d="M121 126v21m69-4v18m-80-14 22-5m45 22 25-6"/></g>
        <g transform="translate(12 -22) scale(.92)"><g class="fg-lift">${dumbbellPair()}</g></g>`;
    } else if(kind==='deadlift') {
      scene=`<path d="m32 154 195-43 63 24-196 43z" stroke="#87adae" stroke-width="1.5" fill="#143038"/>
        <path d="m32 154 1 5 60 25 197-44v-5m-196 43v6" stroke="#87adae" stroke-width="1.5"/>
        <g transform="translate(0 13)"><g class="fg-lift">${dumbbellPair()}</g></g>`;
    } else if(kind==='run') {
      scene=`<g transform="translate(156 137) rotate(-8) scale(1 .27)" stroke-width="2">
        <rect x="-130" y="-58" width="260" height="116" rx="58"/><rect x="-120" y="-48" width="240" height="96" rx="48" opacity=".63"/>
        <rect x="-110" y="-38" width="220" height="76" rx="38" opacity=".4"/>
        <rect class="fg-lap" x="-125" y="-53" width="250" height="106" rx="53" pathLength="100" stroke-dasharray="8 92" stroke-width="6"/></g>
        <g transform="translate(10 -3) scale(.92)" stroke-width="3"><circle cx="184" cy="38" r="11" fill="#16363c"/>
        <path d="m140 71 26-11 26 26 31 4m-56-29-18 44 31 24-13 34m-18-58-30 41H96"/>
        <path class="fg-trajectory" stroke-dasharray="16 4" d="M77 60h33m-49 23h38m-51 23h30" opacity=".6"/></g>`;
    } else if(kind==='dunk') {
      scene=`<g stroke-width="1.6"><path d="m185 28 87-14v58l-87 13z" fill="#153338"/>
        <path d="m209 64 30-5V40l-30 5zM252 76v80l-8 2V77m-18 81 31-5 13 5-32 6z"/>
        <ellipse cx="208" cy="78" rx="22" ry="5"/><path d="m187 79 8 23q13 5 26-2l9-22m-38 3 17 23 15-24m-24 3 13 19"/>
        <path class="fg-trajectory" d="M71 116Q114 -14 208 76" stroke-dasharray="4 6" opacity=".55"/></g>
        <g transform="translate(71 116)"><g class="fg-ball"><circle r="18" fill="#15383c"/>
        <path d="M-18 0h36M0-18v36m-12-31q16 13 0 26m24-26q-16 13 0 26" stroke-width="1.1"/></g></g>`;
    } else {
      scene=dumbbellPair();
    }
    return `<svg class="fg-feature-art" data-illustration="${esc(kind)}" viewBox="0 0 340 194" fill="none" aria-hidden="true" focusable="false">
      <defs><radialGradient id="fg-field-light"><stop stop-color="currentColor" stop-opacity=".15"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
      <pattern id="fg-grid-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="currentColor" opacity=".32"/></pattern></defs>
      <rect x="1" y="1" width="338" height="192" fill="url(#fg-grid-dots)"/><ellipse cx="170" cy="106" rx="156" ry="88" fill="url(#fg-field-light)"/>
      <g stroke="currentColor" stroke-width="1"><path opacity=".45" d="M7 22V8h18m290 0h18v14M7 172v14h18m290 0h18v-14"/>
      <g transform="translate(170 143) scale(1 .25)"><circle r="116" opacity=".28"/><circle r="99" opacity=".35" stroke-dasharray="2 8"/>
      <circle class="fg-orbit" r="111" opacity=".85" stroke-width="2" stroke-dasharray="93 150 29 425"/></g>
      <path d="M42 145h256" opacity=".18" stroke-dasharray="3 5"/></g>
      <g transform="translate(10 -3)"><g class="fg-perspective"><g class="fg-projection" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${scene}</g></g></g></svg>`;
  };

  // The opening card's strip is this week's split: each planned day shows its workout, lit once it is logged.
  function activityStrip() {
    const workouts = new Map();
    for (const session of state.sessions) {
      if(!workouts.has(session.date))workouts.set(session.date,[]);
      workouts.get(session.date).push(session.type);
    }
    const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],full=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const plan=window.SUGGESTED_DAY||{},planned=new Map(Object.entries(plan).map(([key,day])=>[day,key]));
    const now=new Date();now.setHours(12,0,0,0);const wd=(now.getDay()+6)%7;
    const cells=[],doneTypes=new Set(),week=[];
    for (let i=0; i<7; i++) {
      const date=new Date(now);date.setDate(now.getDate()-wd+i);
      const key=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
      const types=i<=wd?(workouts.get(key)||[]):[];
      types.forEach(t=>{if(Object.hasOwn(plan,t))doneTypes.add(t);});
      week.push({key,types});
    }
    for (let i=0; i<7; i++) {
      const {key,types}=week[i],planKey=planned.get(names[i]);
      const shown=dayBy(types[0]||planKey);
      // A planned day whose workout was already done on another day this week reads as covered, not missed.
      const status=types.length?'done':planKey?(doneTypes.has(planKey)?'covered':i<wd?'missed':i===wd?'today':'planned'):'rest';
      const word={done:'done',covered:'done earlier this week',missed:'not logged',today:'today',planned:'planned',rest:'rest'}[status];
      const label=full[i]+', '+(shown?shown.tag:'rest')+(status==='rest'?'':', '+word)+(types.length>1?', '+types.length+' workouts':'');
      const mark=shown?esc(shown.tag.charAt(0)):'\u00b7';
      cells.push(`<li data-workouts="${esc(types.join(' '))}" data-active="${types.length>0}" data-state="${status}" ${shown?`style="--day:${esc(shown.accent)}"`:''} ${i===wd?'aria-current="date"':''} aria-label="${esc(label)}"><time datetime="${key}">${names[i]}</time><strong aria-hidden="true">${mark}</strong></li>`);
    }
    const goal=Object.keys(plan).length||4;
    return `<div class="fg-activity"><div class="fg-readout"><span>This week</span><strong>${doneTypes.size} of ${goal} done</strong></div><ol class="fg-activity-days">${cells.join('')}</ol></div>`;
  }

  function progressStrip(label, flags, summary) {
    return `<div class="fg-register"><div class="fg-readout"><span>${esc(label)}</span><strong>${esc(summary)}</strong></div><div class="fg-segments" aria-hidden="true">${flags.map(value=>`<i${value?' class="is-logged"':''}></i>`).join('')}</div></div>`;
  }

  function feature(kind,rail,title,body,actions,{home=false,readout=''}={}) {
    const tag = home?'h1':'h2';
    return `<section class="fg-feature ${home?'fg-starting-point':'fg-current-session'}" data-focus="${esc(kind)}" aria-label="${home?'Your training focus':'Current goal session'}">
      <div class="fg-feature-rail">${esc(rail)}</div><div class="fg-feature-body">
      <div class="fg-feature-copy"><div class="fg-feature-title"><${tag}${home?'':' id="fg-session-title"'}>${esc(title)}</${tag}></div>${body}</div>
      ${art(kind)}${readout}</div><div class="fg-feature-footer fg-actions">${actions}</div></section>`;
  }
  const info=(title,body)=>`<details class="fg-info"><summary aria-label="${esc(title)}"><span aria-hidden="true">i</span><span>${esc(title)}</span></summary><div>${body}</div></details>`;
  function read(){blocked=false;try{raw=localStorage.getItem(KEY);data=raw?M.validate(JSON.parse(raw)):M.blank();}catch{blocked=true;}state.goals=data;}
  function persist(){
    try{
      const current=localStorage.getItem(KEY);
      if(current!==raw)throw Error('Goal training changed in another tab. Download your work, then reload to use the latest saved copy.');
      const next=JSON.stringify(M.validate(data));localStorage.setItem(KEY,next);
      if(localStorage.getItem(KEY)!==next)throw Error('Could not verify this save.');
      raw=next;failed=false;error='';state.goals=data;
      window.dispatchEvent?.(new Event('atlas:accountability-record'));return true;
    }catch(e){failed=true;status='';error=e.message||'Could not save goal training. Keep this tab open and retry.';return false;}
  }
  function plan(id=active){return data.plans[id]||M.fresh();}
  function editPlan(){if(!data.plans[active])data.plans[active]=M.fresh();return data.plans[active];}
  function selected(){const p=plan(),b=P[active].build(p.base);return {p,b,w:b.weeks[p.week]};}
  function name(id,p,w,d){const b=P[id].build(p.base);return b.days[`${b.weeks[w].phase}_${d}`]||b.days[d];}
  function notice(){return (blocked||failed?`<div class="fg-error" role="alert">${esc(blocked?'Your goal records could not be read. Download the original records before restoring a backup.':'Not saved on this device. Your changes are still in this tab. '+error)}<div class="fg-actions">${button('Download goal backup','backup')}${!blocked?button('Retry saving','retry'):''}${button('Reload saved copy','reload')}</div></div>`:'')+(error&&!failed?`<p class="fg-error" role="alert">${esc(error)}</p>`:'')+(status?`<p class="fg-status" role="status">${esc(status)}</p>`:'');}
  function suggestedWeek(){
    const days=[
      ['Mon','lower','Vertical jump A','Deadlift A','Jump first · hip hinge'],
      ['Tue','upper','Bench A','5K run','Easy run*'],
      ['Wed','rest','Rest','','Recovery'],
      ['Thu','lower','Vertical jump B','Deadlift B','Jump first · technique'],
      ['Fri','rest','Rest','','Recovery'],
      ['Sat','upper','Bench B','5K run','Quality run*'],
      ['Sun','rest','Rest','','Recovery']
    ];
    return `<section class="fg-week-guide" aria-labelledby="fg-week-guide-title"><div class="fg-week-guide-heading"><h3 id="fg-week-guide-title">Suggested goal week</h3><span>4 training days · optional pairings</span></div><ol class="fg-week-strip" aria-label="Suggested weekly training order">${days.map(([day,type,first,second,note])=>`<li class="fg-week-day fg-week-${type}"><span class="fg-week-dayname">${day}</span><strong>${first}</strong>${second?`<span class="fg-week-then" aria-label="then">↓</span><strong>${second}</strong>`:''}<small>${note}</small></li>`).join('')}</ol>${info('How to pair the sessions','<p><strong>Follow the order shown.</strong> Warm up, complete your jump work while fresh, then deadlift. On bench and running days, bench comes first. A and B mean the first and second sessions in the selected training week.</p><p><strong>Running order.</strong> In weeks 2–7, Tuesday is the easy run (Run 2), and Saturday is the quality run (Run 1). In week 1, do the baseline trial on Tuesday before the easy run on Saturday. In week 8, do the primer on Tuesday and the final trial on Saturday.</p><p><strong>Combined lower-body days.</strong> Each estimate covers one goal session, including its warm-up and cooldown. If you have one strength-session time slot, choose the bench or hinge session on its own. To pair jumps with hinges, do the jump warm-up and jump sets first, skip the extra jump accessories, then allow time for your hinge session. A full run also adds time on a bench day.</p><p><strong>Test week.</strong> Follow each plan’s primer, rest and test instructions. Move a test if needed to preserve its prescribed recovery; separate bench and the 5K trial by several hours when possible.</p><p><strong>Flexible days.</strong> This is a suggested rhythm, not a dated schedule. Shift the days to fit your week while preserving recovery. Log each goal separately; the strip does not mark sessions complete.</p>')}</section>`;
  }
  function workoutOpening(workout){
    const kind={PUSH:'bench',LEGS:'deadlift',PULL:'weights',ENGINE:'run'}[workout.key];
    const items=allItems(workout),flags=items.map(item=>!!state.draft[effId(item)]?.done);
    const start=state.live?.key===workout.key?'Resume workout':'Start workout';
    const actions=`<button type="button" class="fg-primary" data-act="live" data-key="${workout.key}">${start}</button>`+button('View exercises','browse-workouts');
    const body=benchmarkPreview(workout) || '<p>'+esc(workout.blurb)+'</p>';
    return feature(kind,'Regular workout · '+workout.tag,workout.title,body,actions,
      {home:true,readout:progressStrip('Exercises',flags,flags.filter(Boolean).length+' / '+items.length+' marked')});
  }
  function scoreHistory(){
    let legacy=0;
    const records=[];
    for(const session of state.sessions){
      if(!session.score){legacy++;continue;}
      records.push({score:session.score,benchmark:session.benchmark,label:dayBy(session.type)?.tag||session.type,type:dayBy(session.type)?.tag||session.type,date:session.date,time:session.startedAt||session.finishedAt||Date.parse(session.date+'T00:00:00')});
    }
    for(const [id,p] of Object.entries(data.plans))for(const [key,stamp] of Object.entries(p.completed)){
      if(!p.scores?.[key]){legacy++;continue;}
      const [week,day]=key.split('-'),time=Date.parse(stamp);
      const date=new Date(time).toLocaleDateString('en-CA');
      records.push({score:p.scores[key],type:P[id].title,label:P[id].title+' · W'+(Number(week)+1)+' '+(day==='d1'?'A':'B'),date,time});
    }
    return ForgeScore.history(records.reverse().sort((a,b)=>b.time-a.time),legacy);
  }
  const scoreKey=(id,p)=>id+'-'+p.week+'-'+p.day;
  // Home opens on the one workout that matters now: in progress, today's, or the next one still open this week.
  function upNext(){
    const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],full=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const plan=window.SUGGESTED_DAY||{},slot=d=>names.indexOf(plan[d.key]);
    const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
    const now=new Date(),wd=(now.getDay()+6)%7,mon=new Date(now);mon.setDate(now.getDate()-wd);
    const from=iso(mon),today=iso(now),done=new Set(state.sessions.filter(s=>s.date>=from&&s.date<=today).map(s=>s.type));
    const days=PROGRAM.filter(d=>slot(d)>=0).sort((a,b)=>slot(a)-slot(b)),day=d=>full[slot(d)];
    const live=state.live&&dayBy(state.live.key);
    if(live)return {kind:'live',d:live};
    const todays=days.find(d=>slot(d)===wd);
    if(todays&&!done.has(todays.key))return {kind:'today',d:todays};
    const later=days.find(d=>slot(d)>wd&&!done.has(d.key)),missed=days.find(d=>slot(d)<wd&&!done.has(d.key));
    if(later)return {kind:'later',d:later,when:day(later),rested:!todays};
    if(missed)return {kind:'missed',d:missed,when:day(missed)};
    return {kind:'done',d:days[0],when:days[0]?day(days[0]):''};
  }
  function homeOpening(){
    const n=upNext(),d=n.d,tag=d?esc(d.tag):'',size=d?allItems(d).length:0;
    const start=label=>`<button type="button" class="fg-primary" data-act="live" data-key="${d.key}">${label}</button>`;
    const open=(label,primary)=>`<button type="button"${primary?' class="fg-primary"':''} data-act="day" data-key="${d.key}">${label}</button>`;
    const all=(primary)=>button('All workouts','browse-workouts',primary?'class="fg-primary"':'');
    if(!d)return feature('home','Regular workouts','Your four-day split','<p>Dumbbell strength and treadmill conditioning.</p>',all(true),{home:true,readout:activityStrip()});
    const copy={
      live:['Workout in progress',`${tag} is in progress`,`<p>${esc(d.title)}. Pick up where you left off.</p>`,start('Resume workout')+all()],
      today:['Today',`Today is ${tag}`,`<p>${esc(d.title)} · ${size} exercises.</p>`,start('Start '+tag)+open('See the exercises')],
      later:[n.rested?'Rest day':'Today is done',`Next up: ${tag}`,`<p>${esc(n.when)} · ${esc(d.title)}.</p>`,open('Open '+tag,true)+all()],
      missed:['Still open this week',`${tag} is still open`,`<p>It was set for ${esc(n.when)}. ${esc(d.title)}.</p>`,start('Start '+tag)+all()],
      done:['This week','Week complete',`<p>All four workouts are logged. ${tag} starts the next week on ${esc(n.when)}.</p>`,all(true)]
    }[n.kind];
    return feature('home',copy[0],copy[1],copy[2],copy[3],{home:true,readout:activityStrip()});
  }
  function home(){
    const question=homeOpening();
    return `${question}${window.ForgeSession?.seasonPanel(data)||''}${scoreHistory()}<details class="fg-home fg-optional-plans" ${plansExpanded||blocked||failed?'open':''}><summary>Optional goal plans <small>Bench · Deadlift · Jump · Run</small></summary><header class="fg-section-title fg-plans-intro"><p>Eight-week plans, two sessions a week each.</p>${info('About goal training','<p>Each goal has two sessions per week and its own training log. Choose a plan whenever you want to start or resume it.</p><p>Enter the weight of one dumbbell for strength work. Use the treadmill for running and the floor for jump training.</p>')}</header>${notice()}<div class="fg-grid">${Object.values(P).map(c=>{
      const p=plan(c.id),n=M.next(p),count=Object.keys(p.completed).length;
      const started=Object.keys(p.done).length>0;
      return `<button type="button" class="fg-card fg-${c.color}" data-goal-action="open" data-goal="${c.id}" ${blocked?'disabled':''}><span class="fg-card-top"><span>${esc(c.title)}</span><span class="fg-badge">${c.phase}</span></span><strong class="fg-target">${esc(c.target)} <small>${esc(c.unit)}</small></strong><span class="fg-metric">${esc(M.metric(c.id,p))}</span><span class="fg-progress" role="progressbar" aria-label="${c.title} sessions saved" aria-valuemin="0" aria-valuemax="16" aria-valuenow="${count}"><span style="width:${count/16*100}%"></span></span><span class="fg-card-bottom"><span>${count}/16 sessions</span><span>${n?`Week ${n.week+1} · ${n.day==='d1'?'A':'B'}`:'Block logged'}</span></span><span class="fg-card-cta">${c.id===data.goal?'Continue chosen plan':started?'Continue':'Open plan'} <span aria-hidden="true">↗</span></span></button>`;
    }).join('')}</div><details class="fg-week-guide-disclosure"><summary>Weekly training guide</summary>${suggestedWeek()}</details>${recent()}${gymHistory()}${window.SuiteSettings?'':`<div class="fg-backup-row">${button('Back up goals','backup')}${button('Restore goal backup','import')}</div>`}</details>`;
  }
  function gymHistory(){
    const groups=Object.entries(data.gymPlans||{}).filter(([,p])=>Object.keys(p.done).length||p.draft);
    if(!groups.length)return '';
    return '<details class="fg-log"><summary>Earlier gym goal records</summary>'+groups.map(([id,p])=>{
      function row(key,v,draft){
        const at=M.locate(id,key,p.base,window.ForgeGymGoalPlans);
        const value=at.e.reach?v.w+' in':id==='dunk'?v.w:[v.w&&v.w+' lb',v.r&&v.r+' '+(at.e.rl||'reps')].filter(Boolean).join(' · ');
        const details=[value,v.e&&'RPE '+v.e,draft?'Unfinished':''].filter(Boolean).join(' · ');
        return `<li>Week ${at.week+1}${at.day==='d1'?'A':'B'} · ${esc(at.e.n)} · Set ${at.set+1}${details?' · '+esc(details):''}</li>`;
      }
      return '<details><summary>'+esc(window.ForgeGymGoalPlans[id].title)+'</summary><ul>'+Object.entries(p.done).map(([k,v])=>row(k,v,false)).join('')+(p.draft?row(p.draft.key,p.draft.values,true):'')+'</ul></details>';
    }).join('')+'</details>';
  }
  function recent(){
    const entries=Object.entries(data.plans).flatMap(([id,p])=>Object.entries(p.completed).map(([k,date])=>({id,k,date,p}))).sort((a,b)=>b.date.localeCompare(a.date));
    if(!entries.length)return '';
    return `<details class="fg-log"><summary>Goal session log <span>${entries.length} saved</span></summary>${entries.map(({id,k,date,p})=>{const [w,d]=k.split('-'),c=M.counts(id,p,+w,d);return `<button type="button" data-goal-action="history" data-goal="${id}" data-week="${w}" data-day="${d}"><span><strong>${P[id].title}</strong> · Week ${+w+1} ${d==='d1'?'A':'B'}<small>${c.logged} set${c.logged===1?'':'s'} logged</small></span><time datetime="${date}">${new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time></button>`;}).join('')}</details>`;
  }
  function field(label,key,value,type='number',attrs='',hint=''){
    return `<label><span id="fg-label-${key}">${label}</span><input aria-labelledby="fg-label-${key}" name="${key}" value="${esc(value||'')}" type="${type}" ${attrs} ${hint?`aria-describedby="fg-hint-${key}"`:''} ${type==='number'?'inputmode="decimal" step="any"':''}>${hint?`<small id="fg-hint-${key}">${hint}</small>`:''}</label>`;
  }
  function editor(k,e){
    const p=plan(),v=M.defaults(active,p,k);
    let fields='';
    if(active==='run')fields=field('Total time (mm:ss)','w',v.w,'text','inputmode="text" placeholder="15:00" required')+field('Distance completed','distance',v.distance,'number','min="0.001" placeholder="1.5" required')+`<label>Distance unit<select name="unit"><option value="mi" ${v.unit!=='km'?'selected':''}>Miles</option><option value="km" ${v.unit==='km'?'selected':''}>Kilometres</option></select></label>`;
    else if(e.reach)fields=field('Best touch in inches (optional)','w',v.w,'number','min="0.5" max="200"','Leave blank if you did not measure.');
    else if(active==='dunk')fields=field('Weight, reps or note (optional)','w',v.w,'text','maxlength="500" placeholder="e.g. 35 lb × 6 each leg"');
    else fields=field('Weight per dumbbell (lb)','w',v.w,'number','min="0"','Use 0 for the ab wheel or bodyweight.')+field(e.rl||'Reps','r',v.r,'number','min="0.1" required');
    if(active==='dunk'&&!e.warmup)fields+=field('Reps completed','r',v.r??e.rx.match(/ x (\d+)/)?.[1],'number','min="1" required');
    const set=M.locate(active,k,p.base).set+1,effort=active!=='dunk'?`<details class="fg-effort" ${v.e?'open':''}><summary>Effort (optional)</summary>${field('RPE (1–10)','e',v.e,'number','min="1" max="10"')}</details>`:'';
    return `<form class="fg-editor" data-key="${k}" aria-label="${esc(e.n)}, set ${set}"><div class="fg-editor-heading"><strong>Set ${set} of ${e.sets}</strong><span>${p.done[k]?'Editing saved set':'Unfinished entry'}</span></div><div class="fg-fields">${fields}</div>${active==='run'?`<p class="fg-run-result" role="status" aria-live="polite">${runResult(v)}</p><small>Use the time and distance for this set. Shorter runs count, including runs under 3 miles.</small>`:''}${effort}<div class="fg-actions"><button type="submit" class="fg-primary">${active==='dunk'&&!e.reach?'Mark done':'Save set'}</button>${p.done[k]?button('Clear set','clear',`data-key="${k}"`):''}${button('Close','close-editor')}</div><small>Entries stay in this browser. Unfinished fields are saved as a draft.</small></form>`;
  }
  function exercises(){
    const {p,w}=selected(),next=currentSet(p,w),where=next?M.locate(active,next,p.base):null;
    const score=ForgeScore.goal(active,p);
    return M.orderedExercises(w[p.day]).map(({e,index:ei})=>`<section data-current="${where?.week===p.week&&where?.day===p.day&&where?.exercise===ei}" class="fg-exercise ${e.main?'fg-main':''}" aria-labelledby="fg-ex-${ei}"><div class="fg-ex-top"><h3 id="fg-ex-${ei}">${esc(e.n)}</h3><strong>${esc(e.rx)}</strong></div>${ForgeScore.exerciseWorth(score,ei,scoreKey(active,p))}<div class="fg-sets">${Array.from({length:e.sets},(_,s)=>{
      const k=M.key(p.week,p.day,ei,s),v=p.done[k];let label=''+(s+1);
      if(v)label=active==='run'?`${v.w}${v.distance?' · '+v.distance+' '+v.unit:''}`:e.reach?(v.w?v.w+' in':'✓'):active==='dunk'?'✓':`${v.w!==''?v.w+' × ':''}${v.r}${e.rl?' '+e.rl.toLowerCase():''}`;
      return button(esc(label+(k===next?' · '+(p.draft?'Editing':'Next'):'')),'set',`data-key="${k}" ${k===next?'aria-current="step"':''} class="fg-set ${v?'fg-done':''}" aria-label="${esc(e.n)}, set ${s+1}, ${v?esc(label):'not logged'}${k===next?', '+(p.draft?'editing':'next set'):''}" aria-expanded="${p.draft?.key===k}"`);
    }).join('')}</div>${p.draft&&M.locate(active,p.draft.key,p.base)?.exercise===ei&&p.draft.key.startsWith(`${p.week}-${p.day}-`)?editor(p.draft.key,e):''}<div class="fg-rest-line"><span>${/^rest\b/i.test(e.rest)?esc(e.rest):'Rest · '+esc(e.rest)}</span>${restSeconds(e.rest)?button('Start rest','rest',`data-seconds="${restSeconds(e.rest)}" aria-label="Start rest for ${esc(e.n)}"`):''}</div>${button(p.skips?.[p.week+'-'+p.day+'-'+ei]?'Resume exercise':(Object.keys(p.done).some(k=>k.startsWith(p.week+'-'+p.day+'-'+ei+'-'))?'Skip remaining sets':'Skip exercise'),'skip-exercise',`data-exercise="${ei}" class="fs-skip"`)}${e.note?`<details class="fg-ex-guidance"><summary>Exercise guidance</summary><p class="fg-ex-note">${esc(e.note)}</p></details>`:''}</section>`).join('');
  }
  function runResult(v){
    const stats=M.runStats(v);
    return stats?`${M.format(stats.pace)} / mile · ${stats.mph.toFixed(1)} mph average`:'Enter time and distance to see your average mile pace and speed.';
  }
  function runSummary(p){
    const {stats,unmeasured}=M.runTotals(p,p.week,p.day);
    if(!stats&&!unmeasured)return '';
    return `<section class="fg-run-summary" aria-label="Logged run totals"><strong>Logged run totals</strong>${stats?`<div class="fg-pace-grid"><div><small>Distance</small><strong>${Number(stats.miles.toFixed(3))} mi</strong></div><div><small>Total time</small><strong>${M.format(stats.seconds)}</strong></div><div><small>Average / mile</small><strong>${M.format(stats.pace)}</strong></div><div><small>Average speed</small><strong>${stats.mph.toFixed(1)} mph</strong></div></div>`:''}<small>${unmeasured?`${unmeasured} older set${unmeasured===1?' has':'s have'} time only. Add distance to include ${unmeasured===1?'it':'them'} in these totals. `:''}Totals use the sets you logged; rest between sets is excluded.</small></section>`;
  }
  function restSeconds(s){const m=s.match(/(\d+)(?: to (\d+))? (sec|min)/);return m?Number(m[2]||m[1])*(m[3]==='min'?60:1):0;}
  function pacePanel(){
    const p=plan(),sec=M.seconds(p.base)/5;
    return `<section class="fg-pace"><form id="fg-base-form"><label>Latest 5K time trial<input name="base" value="${p.baseConfirmed?esc(p.base):''}" placeholder="mm:ss" inputmode="text" required></label><button type="submit">Update paces</button></form>${!p.baseConfirmed?'<p>Preview paces use 28:00 until you log your first time trial.</p>':''}<div class="fg-pace-grid">${[['Easy',`${M.format(sec+60)}–${M.format(sec+90)}`],['Tempo',M.format(sec+15)],['Intervals',M.format(sec-5)]].map(([n,v])=>`<div><small>${n} / km</small><strong>${v}</strong></div>`).join('')}</div></section>`;
  }
  function rememberGoal(){if(active){const p=plan();goalPlaces.set(active,{y:window.scrollY||0,week:p.week,day:p.day});}}
  function currentSet(p,w){
    if(p.draft)return p.draft.key;
    for(const {e,index:exercise} of M.orderedExercises(w[p.day]))for(let set=0;set<e.sets;set++){const key=M.key(p.week,p.day,exercise,set);if(!p.done[key]&&!p.skips?.[p.week+'-'+p.day+'-'+exercise])return key;}
    return null;
  }
  function currentSession(){
    const {p,w}=selected(),day=name(active,p,p.week,p.day),count=M.counts(active,p,p.week,p.day),key=currentSet(p,w),where=key?M.locate(active,key,p.base):null;
    const overview=M.sessionOverview(active,w[p.day]);
    const duration=overview?`<p class="fg-session-estimate"><strong>Est. ${overview.min}–${overview.max} min</strong> · ${overview.exercises} exercise${overview.exercises===1?'':'s'} · ${overview.sets} working set${overview.sets===1?'':'s'}</p>`:'';
    const flags=M.orderedExercises(w[p.day]).flatMap(({e:exercise,index:ei})=>Array.from({length:exercise.sets},(_,set)=>!!p.done[M.key(p.week,p.day,ei,set)]));
    const summary=`${count.logged} / ${count.total} ${failed?'entered · not saved':'logged'}`;
    const next=where?`<p class="fg-current-next">${p.draft?'Continue':'Next'} · ${esc(where.e.n)} · Set ${where.set+1}${where.week!==p.week||where.day!==p.day?` · Week ${where.week+1} ${where.day==='d1'?'A':'B'}`:''}</p>`:'';
    const action=key?button(p.draft?'Resume unfinished set':'Log next set','next-set',`data-key="${key}" class="fg-primary"`):button(p.completed[`${p.week}-${p.day}`]?'Update saved session':'Finish session','finish','class="fg-primary"');
    return notice()+feature(active,`${P[active].title} · Week ${p.week+1} · ${p.day==='d1'?'A':'B'}`,day.title,duration+next,action,
      {readout:progressStrip(!failed&&p.completed[`${p.week}-${p.day}`]?'Sets · session saved':'Session sets',flags,summary)})
      +ForgeScore.meter(ForgeScore.goal(active,p),scoreKey(active,p));
  }
  function detail(){
    const c=P[active],{p,b,w}=selected(),day=name(active,p,p.week,p.day),ct=M.counts(active,p,p.week,p.day),done=p.completed[`${p.week}-${p.day}`];
    const overview=M.sessionOverview(active,w[p.day]);
    const prep=overview?`<p><strong>Warm-up</strong> · ${esc(overview.warmup)}</p><p><strong>Cooldown</strong> · ${esc(overview.cooldown)}</p><small>The estimate includes rests and time to change weights.</small>`:'';
    return `<section class="fg-detail fg-${c.color}" aria-label="${c.title} plan"><header class="fg-detail-head">${button('← Forge','home')}<span>${esc(c.phase)} · ${esc(c.title)}</span></header><header class="fg-detail-title"><h1 tabindex="-1" id="fg-detail-title">${esc(c.title)}</h1><p>${esc(c.aim)} · ${esc(M.metric(active,p))}</p></header>${currentSession()}${!data.goal?button('Choose as my training goal','choose-focus',`data-goal="${c.id}"`):''}${active==='run'?pacePanel():''}${active==='dunk'?info('Touch height and the rim','<p>A basketball rim is 120 inches high. For your home benchmark, record how high you touch from the floor using the same standing start each time.</p>'):''}<nav class="fg-weeks" aria-label="Training week">${b.weeks.map((_,i)=>button(`${i+1}${p.completed[`${i}-d1`]&&p.completed[`${i}-d2`]?'<span class="fg-week-done" aria-hidden="true">✓</span>':''}`,'week',`data-week="${i}" aria-label="Week ${i+1}${p.completed[`${i}-d1`]&&p.completed[`${i}-d2`]?', complete':''}" aria-pressed="${i===p.week}"`)).join('')}</nav><div class="fg-phase"><strong>Week ${p.week+1} · ${esc(b.phases[w.phase].name)}</strong>${info('This week',`<p>${esc(w.note)}</p>`)}</div><nav class="fg-days" aria-label="Goal session">${['d1','d2'].map(d=>button(esc(name(active,p,p.week,d).title)+(p.completed[`${p.week}-${d}`]?' ✓':''),'day',`data-day="${d}" aria-pressed="${d===p.day}"`)).join('')}</nav><div class="fg-session-intro"><p>${esc(day.purpose)}</p>${prep}<span>${ct.logged}/${ct.total} sets ${failed?'entered · not saved':'logged'}${!failed&&done?' · Session saved':''}</span></div><div class="fg-exercise-grid">${exercises()}</div>${active==='run'?runSummary(p):''}<footer class="fg-session-footer"><span>${ct.logged}/${ct.total} sets ${failed?'entered · not saved':'logged'}</span>${button(done?'Update saved session':'Finish session','finish','class="fg-primary"')}${done?button('Next session →','next'):''}<small>${done?`Saved ${new Date(done).toLocaleDateString()}`:'Finish saves the session with the sets you logged.'}</small></footer>${info('How to run this plan',c.rules)}</section>`;
  }
  function paint(){
    const app=document.getElementById('app'),host=document.getElementById('forge-goals');
    app.classList.toggle('fg-goal-open',!!active);
    if(!host)return;
    if(state.goals&&state.goals!==data){data=M.validate(state.goals);state.goals=data;try{raw=localStorage.getItem(KEY);blocked=false;failed=false;}catch{failed=true;error='Could not read saved goal training.';}}
    // The regular split remains mounted, keeping its own draft and live workout intact.
    app.querySelector('.fg-starting-point')?.remove();app.querySelector('#forge-score-history')?.remove();
    const workout=routedWorkout();
    app.classList.toggle('forge-split-open',!!workout);
    host.innerHTML=workout?workoutOpening(workout):active?detail():home();
    if(active){const detail=host.querySelector('.fg-detail'),opening=detail?.querySelector('.fg-current-session');if(opening){const head=detail.querySelector('.fg-detail-head'),title=detail.querySelector('.fg-detail-title');if(head&&title){const meter=opening.nextElementSibling?.matches('.fs-meter')?opening.nextElementSibling:opening;meter.after(head,title);}}}

    if(!active){
      const prompt=host.querySelector('.fg-starting-point');if(prompt)app.querySelector('.appbar')?.after(prompt);
      const scores=host.querySelector('#forge-score-history');if(prompt&&scores)prompt.after(scores);
      const list=host.querySelector('.fg-optional-plans');
      list?.addEventListener('toggle',()=>{if(list.isConnected)plansExpanded=list.open;});
    }
    window.CoreAppFinish?.layoutOpening?.();
  }
  function focusTitle(){document.getElementById('fg-detail-title')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
  function open(id,week,day){
    if(blocked)return;
    rememberGoal();const place=week===undefined?goalPlaces.get(id):null,visit=++goalVisit;
    if(!active){homeScroll=window.scrollY;plansExpanded=true;}
    active=id;error='';status='';const p=editPlan(),n=M.next(p);
    if(week!==undefined){p.week=week;p.day=day;}else if(p.draft){const at=M.locate(id,p.draft.key,p.base);p.week=at.week;p.day=at.day;}else if(place){p.week=place.week;p.day=place.day;}else if(n){p.week=n.week;p.day=n.day;}
    persist();paint();focusTitle();
    if(place){window.scrollTo({top:place.y,behavior:'instant'});if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(active===id&&visit===goalVisit&&document.activeElement===document.getElementById('fg-detail-title'))window.scrollTo({top:place.y,behavior:'instant'});});}
    if(location.hash!==`#goal-${id}`)location.hash=`goal-${id}`;
  }
  function saveSet(form){
    const p=editPlan(),k=form.dataset.key,at=M.locate(active,k,p.base),values=Object.fromEntries(new FormData(form));
    try{M.validateEntry(active,at.e,values);}catch(e){error=e.message;paint();document.querySelector('.fg-error')?.scrollIntoView({block:'nearest'});return;}
    if(active==='dunk'&&!at.e.warmup&&!(Number.isInteger(Number(values.r))&&Number(values.r)>0)){error='Enter the reps completed.';paint();return;}
    const before=ForgeScore.goal(active,p);
    if(p.skips)delete p.skips[k.slice(0,k.lastIndexOf('-'))];
    const replacedTrial=active==='run'&&p.done[k]&&M.fullTrial(at.e,p.done[k])&&p.base===p.done[k].w;
    p.done[k]={...values,at:new Date().toISOString()};p.draft=null;
    status='Set saved.';
    if(active==='run'&&at.e.n==='5k time trial'){
      // Short runs stay in the log without replacing a completed 5K benchmark.
      const latest=M.latestTrial(p);
      if(latest&&(M.fullTrial(at.e,values)||replacedTrial)){p.base=latest;p.baseConfirmed=true;}else if(replacedTrial){p.base='28:00';p.baseConfirmed=false;}
      status=M.fullTrial(at.e,values)?'Run saved. Paces updated from your latest completed 5K.':'Run saved with your actual distance, mile pace and speed.';
    }
    if(p.scores?.[p.week+'-'+p.day])p.scores[p.week+'-'+p.day]=ForgeScore.goal(active,p,p.week,p.day,true);
    const saved=persist();paint();if(saved)ForgeScore.collect(scoreKey(active,p),before,ForgeScore.goal(active,p));if(saved)window.AtlasExperience?.complete(document.querySelector(`[data-goal-action="set"][data-key="${k}"]`));document.querySelector(`[data-goal-action="set"][data-key="${k}"]`)?.focus({preventScroll:true});
  }
  function backup(){
    const payload=blocked?{app:'forge-goals-recovery',raw}: {app:'forge-goals',version:1,exportedAt:new Date().toISOString(),goals:data};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=blocked?'forge-goals-original-records.json':'forge-goals-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
  }
  function importBackup(){
    const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
    input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>10*1024*1024)throw Error('Choose a backup under 10 MB.');const o=JSON.parse(await file.text()),next=M.validate(o.goals);window.ForgeSession.confirmAction('Restore goal backup?','This replaces your goal training logs. Your regular Forge workouts stay unchanged.','Restore goals',()=>{raw=localStorage.getItem(KEY);data=M.clone(next);blocked=false;state.goals=data;status='Goal backup restored.';persist();active=null;paint();});}catch(e){error=e.message;paint();}};input.click();
  }
  function click(e){
    const el=e.target.closest('[data-goal-action]');if(!el)return;
    const a=el.dataset.goalAction;
    if(a==='browse-workouts'){
      const first=document.querySelector('.forge-day-card');
      const title=first?.parentElement?.previousElementSibling;(title?.classList.contains('forge-home-title')?title:first)?.scrollIntoView({block:'start'});first?.querySelector('.forge-day-heading')?.focus({preventScroll:true});return;
    }
    if(a==='backup'){backup();return;}if(a==='import'){importBackup();return;}
    if(a==='reload'){window.ForgeSession.confirmAction('Reload saved goals?','Download a backup first if this tab has unsaved work.','Reload',()=>location.reload());return;}
    if(blocked)return;
    if(a==='retry'){if(persist())status='Changes saved on this device.';paint();return;}
    if(a==='choose-focus'&&Object.hasOwn(P,el.dataset.goal)&&!data.goal){data.goal=el.dataset.goal;if(persist()){paint();open(data.goal);}else paint();return;}
    if(a==='open'||a==='history'){open(el.dataset.goal,a==='history'?Number(el.dataset.week):undefined,el.dataset.day);return;}
    if(a==='home'){rememberGoal();active=null;status='';error='';location.hash='';paint();window.scrollTo({top:homeScroll,behavior:'instant'});document.querySelector('[data-goal-action="open"]')?.focus({preventScroll:true});return;}
    if(a==='rest'){startTimer(Number(el.dataset.seconds));return;}
    if(a==='next-set'){
      const p=editPlan(),key=p.draft?.key||el.dataset.key,where=M.locate(active,key,p.base);if(!where)return;
      if(!p.draft)p.draft={key,values:M.defaults(active,p,key)};
      p.week=where.week;p.day=where.day;status='';error='';persist();paint();
      const editor=document.querySelector('.fg-editor');editor?.scrollIntoView({block:'center',behavior:'instant'});editor?.querySelector('input')?.focus({preventScroll:true});return;
    }

    const p=editPlan();status='';error='';
    const before=ForgeScore.goal(active,p);
    const sessionKey=p.week+'-'+p.day;
    if(a==='skip-exercise'){
      const key=sessionKey+'-'+el.dataset.exercise;
      p.skips=p.skips||{};
      if(p.skips[key])delete p.skips[key];
      else {p.skips[key]=true;if(p.draft?.key.startsWith(key+'-'))p.draft=null;}
    }
    if(a==='skip-exercise'&&p.completed[sessionKey]&&!Object.keys(p.skips).some(k=>k.startsWith(sessionKey+'-'))&&!M.counts(active,p,p.week,p.day).logged){
      delete p.completed[sessionKey];if(p.scores)delete p.scores[sessionKey];
    }
    if(a==='week')p.week=Number(el.dataset.week);
    if(a==='day')p.day=el.dataset.day;
    if(a==='set'){
      const k=el.dataset.key;
      if(p.draft?.key===k)p.draft=null;
      else{if(p.draft){error='Save or close your unfinished set before opening another.';paint();return;}const values=M.defaults(active,p,k);p.draft={key:k,values};}
    }
    if(a==='close-editor')p.draft=null;
    if(a==='clear'){
      const cleared=M.locate(active,el.dataset.key,p.base),removed=p.done[el.dataset.key];delete p.done[el.dataset.key];p.draft=null;
      if(active==='run'&&removed&&M.fullTrial(cleared.e,removed)){const latest=M.latestTrial(p);if(latest){p.base=latest;p.baseConfirmed=true;}else if(p.base===removed.w){p.base='28:00';p.baseConfirmed=false;}}
      if(!M.counts(active,p,p.week,p.day).logged&&!Object.keys(p.skips||{}).some(k=>k.startsWith(sessionKey+'-'))){delete p.completed[sessionKey];if(p.scores)delete p.scores[sessionKey];}
    }
    if(a==='finish'){
      const c=M.counts(active,p,p.week,p.day);
      if(!c.logged&&!Object.keys(p.skips||{}).some(k=>k.startsWith(sessionKey+'-'))){error='Log at least one set before finishing this session.';paint();return;}
      if(p.draft){error='Save or close the unfinished set before finishing.';paint();return;}
      p.completed[`${p.week}-${p.day}`]=p.completed[`${p.week}-${p.day}`]||new Date().toISOString();p.scores=p.scores||{};p.scores[sessionKey]=ForgeScore.goal(active,p,p.week,p.day,true);status='Session saved · '+p.scores[sessionKey].value+'/100.';
    }
    if(a==='next'){const n=M.next(p);if(n){p.week=n.week;p.day=n.day;}else status='All 16 sessions are saved. Review your week 8 test results.';}
    if(['skip-exercise','clear'].includes(a)&&p.scores?.[sessionKey])p.scores[sessionKey]=ForgeScore.goal(active,p,p.week,p.day,true);
    const saved=persist();paint();if(saved&&['skip-exercise','clear'].includes(a))ForgeScore.collect(scoreKey(active,p),before,ForgeScore.goal(active,p));if(saved&&a==='finish')window.AtlasExperience?.complete(document.querySelector('[data-goal-action="finish"]'));
    if(a==='set')document.querySelector('.fg-editor input')?.focus({preventScroll:true});
    if(['week','day','next'].includes(a))document.querySelector('.fg-phase')?.scrollIntoView({block:'start'});
  }
  function attachProjectionInput(host) {
    const acceptsMotion=window.matchMedia?.('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    host.addEventListener('pointermove',event=>{
      if(!acceptsMotion?.matches||event.pointerType==='touch')return;
      const art=event.target.closest?.('.fg-feature-art');
      if(!art)return;
      const box=art.getBoundingClientRect();
      const x=(event.clientX-box.left)/box.width-0.5, y=(event.clientY-box.top)/box.height-0.5;
      art.style.setProperty('--fg-turn',(x*18).toFixed(1)+'deg');
      art.style.setProperty('--fg-pitch',(-y*12).toFixed(1)+'deg');
    });
    host.addEventListener('pointerout',event=>{
      const art=event.target.closest?.('.fg-feature-art');
      if(art&&!art.contains(event.relatedTarget)){
        art.style.removeProperty('--fg-turn');art.style.removeProperty('--fg-pitch');
      }
    });
  }
  function ready(){
    attachProjectionInput(document.getElementById('app'));
    read();
    window.ForgeGoals=Object.freeze({paint,snapshot:()=>M.clone(data),validate:M.validate,get failed(){return failed;},get blocked(){return blocked;}});
    document.getElementById('app').addEventListener('click',click);
    document.addEventListener('click',event=>{if(event.target.closest?.('#atlas-page-navigation [data-page-key],#atlas-page-menu [data-page-key]'))rememberGoal();},true);
    document.getElementById('app').addEventListener('input',e=>{
      const f=e.target.closest('.fg-editor');if(!f||blocked)return;
      const p=editPlan();p.draft={key:f.dataset.key,values:Object.fromEntries(new FormData(f))};persist();
      const result=f.querySelector('.fg-run-result');if(result)result.textContent=runResult(p.draft.values);
      // Keep typing uninterrupted; announce write failures without replacing the form.
      if(failed){let warning=f.querySelector('.fg-inline-error');if(!warning){warning=document.createElement('p');warning.className='fg-inline-error';warning.setAttribute('role','alert');f.append(warning);}warning.textContent='Draft could not be saved. Keep this tab open and back up your goals.';}
    });
    document.getElementById('app').addEventListener('submit',e=>{
      if(!e.target.matches('.fg-editor,#fg-base-form'))return;e.preventDefault();if(blocked)return;
      if(e.target.matches('.fg-editor')){saveSet(e.target);return;}
      const value=new FormData(e.target).get('base').trim(),sec=M.seconds(value);
      if(!sec||sec<600||sec>3600){error='Enter a 5K time between 10:00 and 60:00.';paint();return;}
      const p=editPlan();p.base=value;p.baseConfirmed=true;status='Paces updated.';persist();paint();
    });
    window.addEventListener('beforeunload',e=>{if(failed){e.preventDefault();e.returnValue='';}});
    window.addEventListener('storage',e=>{if(e.key!==KEY||failed)return;read();paint();});
    let split=routedWorkout();
    window.addEventListener('hashchange',()=>{
      const nextSplit=routedWorkout(),changedSplit=split!==nextSplit;
      if(changedSplit){rememberGoal();active=null;split=nextSplit;status='';error='';render();}
      if(split){window.scrollTo({top:0,behavior:'instant'});return;}
      const id=location.hash.replace('#goal-','');
      if(id===active)return;
      if(Object.hasOwn(P,id)&&!blocked)open(id);
      else{rememberGoal();active=null;paint();window.scrollTo({top:changedSplit?0:homeScroll,behavior:'instant'});}
    });
    const id=location.hash.replace('#goal-','');if(Object.hasOwn(P,id)&&!blocked)open(id);else paint();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

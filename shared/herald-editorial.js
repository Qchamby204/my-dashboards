/* Rolling editorial calendar. A proposal stays in memory until its dates are confirmed. */
(()=>{
  'use strict';
  const text=s=>String(s??'').trim();
  const key=s=>text(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const campaign=v=>v?.campaign?.schema===1;
  const library=()=>globalThis.HeraldDrafts||[];
  const dayMs=86400000;
  const shift=(d,n)=>new Date(Date.parse(d+'T00:00Z')+n*dayMs).toISOString().slice(0,10);
  const firstMonday=d=>shift(d,(8-new Date(d+'T00:00Z').getUTCDay())%7);
  const weekOf=d=>shift(d,-((new Date(d+'T00:00Z').getUTCDay()+6)%7));
  const dateLabel=(d,options={month:'short',day:'numeric'})=>new Date(d+'T12:00').toLocaleDateString('en-CA',options);
  const interval=d=>dateLabel(d)+' – '+dateLabel(shift(d,6));
  const names=['Recording','YouTube','Clip 1','Clip 2','LinkedIn'];
  const focus={mix:'Mixed audience',retirement:'Retirees',owner:'Business owners',professional:'Professionals'};
  const sources={campaign:'Existing campaign',vault:'Vault script',library:'Draft library'};
  const platform=()=>globalThis.HeraldPerformance;
  const totals=['requests','qualified conversations','meetings','new households'];
  const single=['request','qualified conversation','meeting','new household'];
  function datesFor(start){
    // Four distinct releases after filming. Avoid Dec 25–26 and Jan 1 when space allows.
    const open=[1,2,3,4,5,6].map(n=>shift(start,n)).filter(day=>!['12-25','12-26','01-01'].includes(day.slice(5)));
    return [start,open[0],open[1],open[3],open[2]];
  }
  function knownDates(v){
    const c=campaign(v)?v.campaign:null;
    return [c?.recordDay,v.publishedDay||v.sched,...[0,1,2].map(i=>c?.live?.[i]||c?.plans?.[i])];
  }
  // Count results by topic, keeping every measured opening tied to its comparison group.
  function evidence(videos,logic,now){
    const byTopic=new Map();
    for(const v of videos.filter(campaign)){
      const c=v.campaign,k=key(platform().topicFor(v));
      if(!k)continue;
      const stats=byTopic.get(k)||{counts:[0,0,0,0]};
      stats.counts.forEach((_,i)=>{
        const n=text(c['total'+i]);
        if(/^\d+$/.test(n)&&Number.isSafeInteger(+n))stats.counts[i]+=+n;
      });
      for(const trial of platform().rowsFor(v,logic,now)){
        if(trial.state!=='scored'||trial.ratio<3||trial.ratio<=(stats.best?.ratio||0))continue;
        stats.best={ratio:trial.ratio,group:trial.group,family:trial.family,title:v.title};
      }
      byTopic.set(k,stats);
    }
    return byTopic;
  }
  function infer(v){
    const s=key([v.title,v.kw,v.vert,v.campaign?.audience].join(' '));
    if(/\b(cpp|retire\w*|rrif|pension|oas)\b/.test(s))return 'Retirement';
    if(/\b(company|business|incorporated|corporat\w*|owner|holdco|opco)\b/.test(s))return 'Business';
    if(/\b(tax\w*|rrsp|tfsa)\b/.test(s))return 'Tax';
    if(/\b(invest\w*|portfolio|stocks|markets?)\b/.test(s))return 'Investing';
    if(/\b(estate|executor|will|beneficiary)\b/.test(s))return 'Estate';
    return 'General';
  }
  function pool(videos,logic,now){
    const ideas=[],seen=new Set(),used=new Set(),from=new Set(),stats=evidence(videos,logic,now);
    const libraryCPP=library().find(p=>p.label==='CPP start dates');
    for(const v of videos){
      used.add(key(v.title));
      const c=v.campaign;
      if(c?.fromId)from.add(c.fromId);
      if(c?.libraryTitle)used.add(key(c.libraryTitle));
      if(c?.pilot&&libraryCPP)used.add(key(libraryCPP.title));
    }
    const add=idea=>{
      if(!key(idea.title)||seen.has(key(idea.title)))return;
      seen.add(key(idea.title));
      ideas.push({...idea,stats:stats.get(key(idea.topic))});
    };
    const ranked=[...videos].reverse().sort((a,b)=>Number(campaign(b))-Number(campaign(a)));
    for(const v of ranked){
      if(v.fmt!=='long'||from.has(v.id)||v.parentId||['scheduled','published'].includes(v.status)||knownDates(v).some(Boolean))continue;
      const c=campaign(v)?v.campaign:null;
      if(!text(v.script)||c?.origin?.remake||Object.values(c?.trials||{}).some(t=>t?.posted))continue;
      const topic=c&&platform().topicFor(v)||infer(v);
      const kind=c?'campaign':'vault';
      add({key:kind+':'+v.id,id:v.id,title:v.title,kind,topic,audience:c?.audience||v.vert||'',
        opening:c?.hooks?.[c?.picks?.[0]]||text(v.script).split('\n')[0].slice(0,230),
        takeaway:c?.takeaway||'',ready:!!c&&logic.approved(v),pilot:!!c?.pilot,produced:v.status==='produced'});
    }
    library().forEach((p,index)=>{
      if(used.has(key(p.title)))return;
      add({key:'library:'+index,id:String(index),kind:'library',topic:p.topic,title:p.title,
        audience:p.audience,label:p.label,opening:p.hooks[0],takeaway:p.takeaway});
    });
    return ideas;
  }
  function rank(idea,audience,start,previous,counts){
    const topic=key(idea.topic);
    const matches=audience==='owner'?topic==='business':audience==='retirement'?topic==='retirement':
      audience==='professional'?/professional|physician|lawyer|dentist|engineer|executive/i.test(idea.audience)||['tax','investing'].includes(topic):false;
    const stats=idea.stats;
    const metric=[3,2,1,0].find(i=>stats?.counts[i]>0);
    const best=stats?.best;
    let score=idea.kind==='campaign'?90:idea.kind==='vault'?67:0;
    const why=[];
    if(matches){score+=160;why.push('Fits the '+focus[audience].toLowerCase()+' focus.');}
    if(idea.kind==='campaign'){
      if(idea.ready)score+=12;
      if(idea.pilot&&audience==='mix')score+=22;
      why.push(idea.ready?'The current script already has a review on file.':'Your campaign has a script and no release dates.');
    }
    if(idea.kind==='vault')why.push('Use your existing script as the episode. The original stays in the Vault.');
    if(metric!=null){
      const n=stats.counts[metric];
      score+=[12,27,42,60][metric]+Math.min(6,n);
      why.push(idea.topic+' campaigns have '+n+' '+(n===1?single[metric]:totals[metric])+' logged.');
    }
    if(best){
      score+=best.ratio>=10?23:15;
      why.push('A '+best.family.toLowerCase()+' hook in this topic reached '+platform().ratioLabel(best.ratio)+' its usual views on '+best.group+' after 72 hours.');
    }
    if(idea.label==='December withdrawals'&&start.slice(5,7)==='12'){score+=9;why.push('A year-end question for December.');}
    if(idea.label==='Tax filing checklist'&&['02','03','04'].includes(start.slice(5,7)))score+=6;
    if(!why.length)why.push(previous&&previous!==topic?'Varies the topic for your next recording.':'A prepared script for this audience.');
    if(metric==null&&!best&&idea.kind==='library')why.push('No qualifying results for this topic yet.');
    if(previous===topic)score-=75;
    score-=Math.min(4,counts.get(topic)||0)*32;
    return {...idea,score,reason:why.join(' ')};
  }
  function eligible(idea,start){
    return idea.label!=='December withdrawals'||start.slice(5,7)==='12';
  }
  function generate(videos,logic,{today,now=Date.now(),audience='mix',offset=0,choices={}}){
    const first=shift(firstMonday(today),offset*7),ideas=pool(videos,logic,now);
    const used=new Set(),counts=new Map();
    const rows=Array.from({length:6},(_,i)=>{
      const start=shift(first,i*7),end=shift(start,6),events=[];
      for(const v of videos){
        knownDates(v).forEach((d,index)=>{
          if(typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>=start&&d<=end&&Number.isFinite(Date.parse(d))&&shift(d,0)===d)events.push({id:v.id,title:v.title,index,day:d,campaign:campaign(v),topic:campaign(v)&&platform().topicFor(v)||infer(v),label:!index||v.fmt!=='short'?names[index]:'Clip'});
        });
      }
      events.sort((a,b)=>a.day.localeCompare(b.day));
      return {start,end,dates:datesFor(start),state:events.length?'booked':choices[i]==='skip'?'skip':'open',events,idea:null};
    });
    // Keep explicit picks in later weeks free when rebuilding earlier recommendations.
    const reserved=new Set(rows.map((r,i)=>r.state==='open'?choices[i]:null).filter(Boolean));
    let previous='';
    rows.forEach((r,i)=>{
      if(r.state==='open'){
        const sorted=ideas.filter(a=>!used.has(a.key)&&eligible(a,r.start)&&(!reserved.has(a.key)||choices[i]===a.key))
          .map(a=>rank(a,audience,r.start,previous,counts)).sort((a,b)=>b.score-a.score);
        const pick=sorted.find(a=>a.key===choices[i])||sorted[0];
        if(pick){
          r.idea=pick;r.state='suggested';used.add(pick.key);
          if(pick.produced)r.dates[0]='';
        }
      }
      previous=key(r.idea?.topic||r.events[0]?.topic);
      if(previous)counts.set(previous,(counts.get(previous)||0)+1);
    });
    return {rows,ideas};
  }
  const plan=(...args)=>generate(...args).rows;
  function prepare(videos,rows,create){
    const next=[...videos],keys=new Set(),booked=videos.flatMap(knownDates).filter(Boolean);
    for(const row of rows){
      if(row.state!=='suggested')continue;
      const a=row.idea;
      if(keys.has(a.key)||booked.some(d=>d>=row.start&&d<=row.end))throw Error('Your calendar changed. Review the plan again.');
      keys.add(a.key);
      const v=videos.find(item=>item.id===a.id);
      let draft;
      if(a.kind==='campaign'){
        if(!campaign(v)||knownDates(v).some(Boolean))throw Error('The campaign changed. Review your plan again.');
        draft={...v,campaign:{...v.campaign}};
        next[next.indexOf(v)]=draft;
      }else{
        if(a.kind==='library'){
          const p=library()[Number(a.id)];
          if(!p||p.title!==a.title)throw Error('The draft library changed. Reopen the plan.');
          draft=create({...p,topic:p.topic,libraryTitle:p.title,picks:[0,3,6],creator:'Herald draft library'});
        }else{
          if(!v||v.title!==a.title||knownDates(v).some(Boolean))throw Error('The Vault script changed. Review your plan again.');
          draft=create({title:v.title,topic:a.topic,episode:v.script,description:v.opt?.desc?.t,creator:'Script Vault'},v);
        }
        if(next.some(x=>x.id===draft.id))throw Error('Could not create a separate draft. Try again.');
        next.push(draft);
      }
      const [recordDay,episode,...plans]=row.dates;
      if(recordDay)draft.campaign.recordDay=recordDay;
      draft.sched=episode;
      draft.campaign.plans=plans;
      booked.push(episode);
    }
    return next;
  }
  const api={plan,prepare};
  globalThis.HeraldEditorial=api;
  if(typeof document==='undefined')return;

  let ctx,rows=[],ideas=[],selected=0,audience='mix',offset=0,choices={},preview=null,undo=null,message='',startDate='';
  const node=()=>document.getElementById('he');
  const h=s=>ctx.html(s);
  const b=(action,label,style='',extra='')=>'<button type="button" class="hc-btn '+style+'" data-he="'+action+'" '+extra+'>'+h(label)+'</button>';
  const picker=(id,label,options)=>'<label class="hc-field he-pick"><span>'+h(label)+'</span><span class="he-native"><select id="he-'+id+'">'+options+'</select></span></label>';
  const suggested=()=>rows.filter(r=>r.state==='suggested');
  const fullDate=d=>dateLabel(d,{month:'short',day:'numeric',year:'numeric'});
  const stateName={suggested:'Suggested',open:'Open',booked:'On calendar',skip:'Skipped'};
  const titleFor=row=>row.idea?.title||row.events[0]?.title||(row.state==='skip'?'A week off':'Choose a new question');
  const topicFor=row=>row.idea?.topic||row.events[0]?.topic||stateName[row.state];
  const backToWeek=row=>b('week','Open week','','data-start="'+row.start+'"');
  function reset(){
    audience='mix';offset=0;selected=0;choices={};preview=null;undo=null;message='';
  }
  function populate(){
    startDate=ctx.today();
    const result=generate(ctx.videos,ctx.logic,{today:startDate,audience,offset,choices});
    rows=result.rows;ideas=result.ideas;
  }
  function fixPicks(){
    choices={};
    rows.forEach((r,i)=>{
      if(r.idea)choices[i]=r.idea.key;
      if(r.state==='skip')choices[i]='skip';
    });
  }
  function available(row){
    const taken=new Set(rows.map(r=>r.idea?.key));
    return ideas.filter(a=>eligible(a,row.start)&&!taken.has(a.key)).map(a=>rank(a,audience,row.start,'',new Map())).sort((a,b)=>b.score-a.score);
  }
  function overview(){
    const {option}=ctx;
    const controls=picker('audience','Audience',Object.entries(focus).map(([k,v])=>option(k,v,audience)).join(''))+
      picker('start','First Monday',Array.from({length:13},(_,i)=>option(String(i),fullDate(shift(firstMonday(startDate),i*7)),String(offset))).join(''));
    const tabs=rows.map((r,i)=>'<button type="button" data-he-week="'+i+'" aria-pressed="'+(selected===i)+'" data-state="'+r.state+'" aria-label="'+h(fullDate(r.start)+' · '+stateName[r.state]+' · '+titleFor(r))+'">'+
      '<span>'+h(dateLabel(r.start))+'</span><strong>'+h(topicFor(r))+'</strong>'+(r.idea||r.events.length?'<small>'+stateName[r.state]+'</small>':'')+'</button>').join('');
    const count=suggested().length;
    return '<div class="he-controls">'+controls+'</div>'+
      '<nav class="he-weeks" aria-label="Weeks starting Monday">'+tabs+'</nav>'+
      '<div class="he-bar">'+(count?b('preview','Preview '+count+(count===1?' week':' weeks'),'hc-primary'):ctx.note(rows.every(r=>r.state==='booked')?'All six weeks have dates.':'No suggestions selected.'))+
      b('reset','Reset ideas','he-link')+'</div>';
  }
  const eventName=i=>names[i];
  function schedule(row){
    const entries=row.idea?row.dates.map((day,index)=>({day,index,label:eventName(index)})).filter(e=>e.day).sort((a,b)=>a.day.localeCompare(b.day)):row.events;
    const multi=new Set(entries.map(e=>e.id)).size>1;
    return '<ul class="he-times">'+entries.map(e=>'<li><time datetime="'+h(e.day)+'">'+h(dateLabel(e.day,{weekday:'short',month:'short',day:'numeric'}))+
      '</time><span>'+h(e.label)+(multi?'<small>'+h(e.title)+'</small>':'')+'</span></li>').join('')+'</ul>';
  }
  function detail(){
    const {note,actions,disclosure,option,box}=ctx;
    const r=rows[selected],a=r.idea;
    const title='<div class="he-meta">'+h(interval(r.start))+' · '+h(a?sources[a.kind]:stateName[r.state])+'</div><h2>'+h(titleFor(r))+'</h2>';
    let body='',right='';
    if(r.state==='booked'){
      const original=r.events.find(x=>x.campaign);
      body=note('The plan keeps existing dates in place. Open the week to review everything on the agenda.')+
        actions(original?b('open','Open campaign','hc-primary','data-vid="'+h(original.id)+'"'):'',backToWeek(r));
      right=box('On the calendar',schedule(r));
    }else{
      const other=available(r);
      if(a){
        body=(a.audience?'<p class="he-audience">'+h(a.audience)+'</p>':'')+
          '<p class="he-why">'+h(a.reason)+'</p>'+
          (a.opening?'<blockquote>'+h(a.opening)+'</blockquote>':'')+
          (a.takeaway?disclosure('Main point',note(a.takeaway)):'')+
          (a.stats?.best?disclosure('View the hook result',note(a.stats.best.title+' · '+a.stats.best.group)+note('Try the same opening style in your own words. No footage or script lines are reused.')):'')+
          actions(b('swap','Swap idea','',other.length?'':'disabled'),b('skip','Skip week','he-link'));
        right=box('Proposed dates',schedule(r)+actions(b('one','Preview this week'))+
          note('Each date is a plan. Check the final version before sharing.'));
      }else{
        body=note(r.state==='skip'?'This week will stay out of the proposal.':other.length?'Pick an idea below.':'There are no unused scripts for this week. Start a campaign or look for a new question.')+
          actions(other.length?b('restore','Suggest an idea','hc-primary'):'',ctx.button('ideas','Find ideas'),ctx.button('all','Campaigns'));
      }
      if(other.length)body+=disclosure('Choose a different script',
        picker('alternative','Available scripts','<option value="">Choose a script</option>'+other.map(o=>option(o.key,o.title,'')).join(''))+
        note('Choosing a script changes only this week’s preview.'));
    }
    return '<div class="hc-columns"><div><section id="he-detail" class="hc-box" tabindex="-1">'+title+body+'</section></div><div>'+right+
      box('About this plan',disclosure('ⓘ  How Herald chooses ideas',
        note('Herald looks for unused campaigns and long scripts in your Vault, then checks the draft library. Audience is a preference. The mix also varies by topic.')+
        note('When results are available, new households and meetings carry more weight than requests. A hook counts after 72 hours if it reached at least three times its group’s median. These results describe past campaigns.')+
        note('A recording or release reserves that week. Trial reviews and follow-ups can share a week with a new idea. Remakes stay in Performance for the six-week check.')+
        note('Changing the audience or first Monday refreshes the unsaved suggestions. Recording is usually Monday, followed by four releases. Suggested release dates avoid Dec 25, Dec 26 and Jan 1.'))+
        actions(b('copy','Copy outline'),ctx.button('performance','Performance')))+'</div></div>';
  }
  function previewView(){
    const {note,actions,disclosure}=ctx;
    const picks=preview.picks,added=picks.filter(r=>r.idea.kind!=='campaign').length;
    const rec=picks.filter(r=>r.dates[0]).length;
    return '<section class="hc-box" id="he-preview" tabindex="-1"><h2>Review your dates</h2>'+
      note(added+' new '+(added===1?'draft':'drafts')+' · '+rec+' recording '+(rec===1?'day':'days')+' · '+4*picks.length+' planned releases')+
      note('New campaigns start as drafts. Existing scripts and reviews stay in place. Nothing is posted or sent.')+
      '<div class="he-review">'+picks.map((r,i)=>'<article><div class="he-meta">'+h(interval(r.start))+' · '+h(sources[r.idea.kind])+'</div><h3>'+h(r.idea.title)+'</h3>'+
        disclosure('See dates',schedule(r),i===0)+'</article>').join('')+'</div>'+
      actions(b('confirm',picks.length===1?'Add week to calendar':'Add '+picks.length+' weeks to calendar','hc-primary'),b('cancel','Back to ideas'))+'</section>';
  }
  function render(){
    const {button,head}=ctx;
    const feedback=message||undo?'<div class="he-notice" role="status"><span>'+h(message||'Calendar updated.')+'</span>'+(undo?b('undo','Undo'):'')+'</div>':'';
    return head('Campaign studio','Six-week plan',fullDate(rows[0].start)+' – '+fullDate(rows[5].end),button('week','Weekly plan','hc-inverse'))+
      feedback+(preview?previewView():overview()+detail());
  }
  function redraw(target){
    node().innerHTML=render();
    const section=target&&node().querySelector(target);
    if(section){
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function view(config){
    ctx=config;
    if(startDate&&startDate!==ctx.today())reset();
    preview=null;populate();
    return '<div id="hc"><div id="he">'+render()+'</div></div>';
  }
  function propose(singleWeek){
    const picks=singleWeek?[rows[selected]]:suggested();
    if(!picks.length||picks.some(r=>!r.idea))return;
    message='';preview={picks,before:JSON.stringify(ctx.videos),today:startDate};
    redraw('#he-preview');
  }
  const staleMessage='Herald has newer records. Reload this page to review them before changing the calendar.';
  function replace(next){
    const prior=ctx.videos.slice();
    ctx.videos.splice(0,ctx.videos.length,...next);
    try{if(ctx.save())return true;}catch{/* The browser can refuse a write when storage is full. */}
    ctx.videos.splice(0,ctx.videos.length,...prior);
    return false;
  }
  function commit(){
    if(!preview)return;
    try{
      if(!ctx.current())throw Error(staleMessage);
      if(preview.today!==ctx.today()||preview.before!==JSON.stringify(ctx.videos))throw Error('The dates or scripts changed. Reopen the preview.');
      const previous=ctx.videos.slice(),next=prepare(ctx.videos,preview.picks,ctx.create);
      if(next.length>1000)throw Error('There is not enough room for these drafts. Choose fewer weeks.');
      if(!replace(next))throw Error('The calendar could not be saved. Resolve the storage issue and try again.');
      const count=preview.picks.length;
      undo={previous,after:JSON.stringify(ctx.videos)};
      message=count+(count===1?' week added':' weeks added')+' to the calendar.';
      fixPicks();
    }catch(err){message=err.message;}
    preview=null;populate();redraw('.he-notice');
  }
  function restore(){
    if(!undo)return;
    if(!ctx.current()){
      message=staleMessage;undo=null;
    }else if(undo.after!==JSON.stringify(ctx.videos)){
      message='The campaign records have changed. Your later edits have been kept.';undo=null;
    }else if(replace(undo.previous)){
      message='Calendar changes undone.';undo=null;
    }else message='Undo could not be saved. Try again.';
    preview=null;populate();redraw('.he-notice');
  }
  function outline(){
    return ['Herald · '+fullDate(rows[0].start)+' – '+fullDate(rows[5].end)+' · '+focus[audience],
      ...rows.map(r=>{
        const events=r.idea?r.dates.map((day,index)=>({day,label:names[index]})).filter(e=>e.day).sort((a,b)=>a.day.localeCompare(b.day)):r.events;
        return [stateName[r.state]+' · '+interval(r.start),titleFor(r),
          ...events.map(e=>dateLabel(e.day)+' · '+e.label+(e.title&&e.title!==titleFor(r)?' · '+e.title:''))].join('\n');
      })].join('\n\n');
  }
  function choose(value){
    fixPicks();choices[selected]=value;populate();redraw('#he-detail');
  }
  document.addEventListener('change',e=>{
    const {id,value}=e.target;
    if(id==='he-alternative'&&value)return choose(value);
    if(!['he-audience','he-start'].includes(id))return;
    if(id==='he-audience')audience=value;else offset=Number(value);
    choices={};selected=0;populate();redraw('#'+id);
  });
  document.addEventListener('click',e=>{
    const control=e.target.closest?.('#he [data-he],#he [data-he-week]');
    if(!control)return;
    const {he:op,heWeek,vid,start}=control.dataset;
    if(heWeek!=null){selected=Number(heWeek);redraw('#he-detail');return;}
    switch(op){
      case 'reset':choices={};selected=0;populate();return redraw('#hc-title');
      case 'skip':return choose('skip');
      case 'swap':case 'restore':{
        const alt=available(rows[selected])[0];
        if(alt)choose(alt.key);
        return;
      }
      case 'one':case 'preview':return propose(op==='one');
      case 'cancel':preview=null;return redraw('#hc-title');
      case 'confirm':return commit();
      case 'undo':return restore();
      case 'week':return ctx.week(Math.round((Date.parse(start)-Date.parse(weekOf(ctx.today())))/(7*dayMs)));
      case 'open':return ctx.visit(ctx.videos.find(v=>v.id===vid),3);
      case 'copy':return ctx.copy(outline(),'Six-week outline copied.');
    }
  });
  Object.assign(api,{view,reset});
})();

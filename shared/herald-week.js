/* One weekly agenda projected from campaign records. Only the recording date is new data. */
(()=>{
  'use strict';
  const kinds={record:'Record',publish:'Publish',measure:'Measure',follow:'Follow up'};
  const names=['Episode','Clip 1','Clip 2','LinkedIn'];
  const units=['Episode','Clips','LinkedIn'],goals=[1,2,1];
  const isCampaign=v=>v?.campaign?.schema===1;
  const dateOf=day=>new Date(day+'T12:00:00');
  const calendarDay=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const valid=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&calendarDay(dateOf(day))===day;
  const dayLabel=day=>dateOf(day).toLocaleDateString('en-CA',{month:'short',day:'numeric'});
  const clock=n=>new Date(n).toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit',hour12:true});
  const range=days=>dayLabel(days[0])+' – '+dayLabel(days[6])+', '+days[6].slice(0,4);
  function span(today,offset){
    const d=dateOf(today);
    d.setDate(d.getDate()-(d.getDay()+6)%7+offset*7);
    return Array.from({length:7},()=>{
      const day=calendarDay(d);
      d.setDate(d.getDate()+1);
      return day;
    });
  }
  const formatIndex=(v,i)=>i===3?2:i===0&&v.fmt!=='short'?0:1;
  const asCount=s=>/^\d+$/.test(String(s??'').trim())&&Number.isSafeInteger(+s);
  function build(videos,logic,{today,now=Date.now(),offset=0}){
    const days=span(today,offset),planned=[0,0,0],rows=[],backlog=[],signals=[];
    const totals=logic.weekly(videos,days,today).totals;
    const included=(day,done)=>valid(day)&&day<=days[6]&&(day>=days[0]||(!done&&offset===0));
    for(const v of videos){
      const c=isCampaign(v)?v.campaign:null;
      const approved=!!c&&logic.approved(v);
      const add=(kind,day,fields)=>{
        if(!included(day,fields.done))return;
        rows.push({vid:v.id,title:v.title,kind,day,done:false,ready:day<=today,overdue:day<today&&!fields.done,...fields});
      };
      const actual=[v.status==='published'?v.publishedDay:'',...(c?.live||[])];
      const plan=[v.sched,...(c?.plans||[])];
      plan.forEach((d,index)=>{
        const done=!!actual[index],day=done?actual[index]:d;
        if(done&&day>today||!included(day,done))return;
        if(!done&&day>=days[0])planned[formatIndex(v,index)]++;
        const piece=index===0&&v.fmt==='short'?'Clip':names[index];
        const review=c&&!done&&!approved;
        const offer=c&&!done&&index===1&&c.followUp&&!globalThis.HeraldFollowup?.tested(c);
        const label=done?piece+' published':review?'Review '+piece:offer?'Test the offer':day<=today?'Check '+piece:'Plan for '+piece;
        const tab=!c?-1:review?3:offer?5:3;
        const target=!c?'vault':review?'hc-approval':offer?'practice':'hc-piece'+index;
        const detail=done?'Confirmed':review?'Firm review needed':offer?'Clip 1 · Use a second account':day<=today?'Confirm after posting':'Planned release';
        add('publish',day,{index,label,tab,target,detail,done});
      });
      if(!c)continue;
      if(valid(c.recordDay)&&included(c.recordDay,false)&&!(actual.every(Boolean)&&c.recordDay<=actual.slice().sort().at(-1))){
        const film=logic.filmProgress(v);
        const done=film.total>0&&film.done===film.total;
        const detail=film.total?film.done+' of '+film.total+' takes recorded':'Add your script first';
        const label=done?'Recording complete':!film.total?'Prepare the script':!approved?'Review before recording':film.done?'Resume recording':'Start recording';
        const review=!done&&film.total>0&&!approved;
        add('record',c.recordDay,{label,detail,done,tab:review?3:2,target:review?'hc-approval':'hc-session'});
      }
      // The trial window is elapsed time. Its local calendar date can cross a clock change.
      for(const [key,t] of Object.entries(c.trials||{})){
        if(!/^[0-8]$/.test(key)||!t?.posted||(!t.recheck&&asCount(t.views)))continue;
        const due=Date.parse(t.posted)+72*3600000;
        if(!Number.isFinite(due))continue;
        const index=+key,ready=now>=due,day=calendarDay(new Date(due));
        const name=['Pain','Outcome','Curiosity'][Math.floor(index/3)]+' '+(index%3+1);
        add('measure',day,{index,ready,due,label:ready?'Log 72-hour views':'Check at '+clock(due),
          detail:name+' · '+(ready?'Due at '+clock(due):'Waiting for 72 hours'),tab:4,target:'hc-measure'+index});
      }
      const pending=globalThis.HeraldFollowup?.totals(c).pending;
      if(valid(c.followDay)){
        add('follow',c.followDay,{label:'Review follow-up',detail:pending>0?pending+' left in Salesforce':'Check Salesforce',tab:5,target:'track'});
      }else if(pending>0){
        backlog.push({vid:v.id,title:v.title,pending,tab:5,target:'track'});
      }
      // A measured result belongs to the week the trial matured. Show one strongest hook per campaign.
      const metrics=globalThis.HeraldPerformance;
      if(metrics&&c.platform){
        const result=metrics.rowsFor(v,logic,now).filter(r=>r.state==='scored'&&r.ratio>=3&&days.includes(calendarDay(new Date(r.due))))
          .sort((a,b)=>b.ratio-a.ratio)[0];
        if(result)signals.push({vid:v.id,title:v.title,ratio:result.ratio,hook:result.label,tab:4,target:'hc-measure'+result.i});
      }
    }
    const priority={publish:0,measure:1,follow:2,record:3};
    rows.sort((a,b)=>Number(a.done)-Number(b.done)||a.day.localeCompare(b.day)||Number(b.ready)-Number(a.ready)||
      priority[a.kind]-priority[b.kind]||(a.due||0)-(b.due||0)||a.title.localeCompare(b.title));
    signals.sort((a,b)=>b.ratio-a.ratio);
    return {days,totals,planned,rows,backlog,signals,offset};
  }
  function outline(model){
    const line=r=>[r.day,r.done?'Done':kinds[r.kind],r.title,r.label,r.detail].join(' · ');
    return ['Herald · '+range(model.days),
      units.map((name,i)=>name+' · '+model.totals[i]+' of '+goals[i]+' published · '+model.planned[i]+' planned').join('\n'),
      model.rows.filter(x=>!x.done).map(line).join('\n')||'No dated work left for this week.',
      model.rows.filter(x=>x.done).map(line).join('\n'),
      !model.offset?model.backlog.map(b=>b.title+' · Set a follow-up date in Herald').join('\n'):'',
      model.signals.map(s=>s.title+' · '+s.hook+' · '+globalThis.HeraldPerformance.ratioLabel(s.ratio)+' usual views').join('\n')
    ].filter(Boolean).join('\n\n');
  }
  const api={build,outline};
  globalThis.HeraldWeek=api;
  if(typeof document==='undefined')return;

  let ctx,model,offset=0,kind='all',day='',pick='',proposed='',today='',timer;
  const root=()=>document.getElementById('hw');
  const el=s=>root()?.querySelector(s);
  const h=t=>ctx.html(t);
  const act=(name,label,cls='',extra='')=>'<button type="button" class="hc-btn '+cls+'" data-hw="'+name+'" '+extra+'>'+h(label)+'</button>';
  const svg=(path,w=20)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+path+'"/></svg>';
  const icons={
    record:'M3 8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M16 10l5-3v10l-5-3',
    publish:'M12 16V3m-5 5 5-5 5 5M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6',
    measure:'M4 4v16h16M8 15v-4m5 4V6m5 9V9',
    follow:'M21 11a8 8 0 0 1-8 8H9l-5 2 1-5a8 8 0 0 1-2-5 8 8 0 0 1 8-8h2a8 8 0 0 1 8 8ZM8 10h8m-8 4h4',
    done:'M4 12l5 5L20 6',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6'
  };
  const when=row=>row.done?dayLabel(row.day):row.overdue?'Overdue · '+dayLabel(row.day):row.day===today?'Today':dayLabel(row.day);
  const campaigns=()=>ctx.videos.filter(isCampaign).reverse();
  const selected=()=>campaigns().find(v=>v.id===pick);
  function reset(weekOffset=0){
    day='';kind='all';pick='';proposed='';offset=weekOffset;
  }
  function choice(){
    const list=campaigns();
    if(!selected()){
      const upcoming=model.rows.find(r=>r.kind==='record'&&!r.done);
      const candidate=list.find(v=>v.id===upcoming?.vid)||list.find(v=>v.campaign.recordDay&&model.days.includes(v.campaign.recordDay))
        ||list.find(v=>!v.campaign.recordDay&&!['published','produced','scheduled'].includes(v.status))||list[0];
      pick=candidate?.id||'';
      proposed='';
    }
    return selected();
  }
  function hero(){
    const {button}=ctx;
    const heading=offset===0?'This week':offset===1?'Next week':offset===-1?'Last week':'Week of '+dayLabel(model.days[0]);
    const due=model.rows.filter(r=>!r.done&&r.ready);
    const open=model.rows.filter(r=>!r.done);
    const top=offset===0&&(due[0]||model.backlog[0]);
    let line='',action='';
    if(top){
      const desc=top.day?when(top)+' · '+kinds[top.kind]:'Choose a follow-up date';
      line='<div class="hw-caption">'+h(desc)+'</div><p>'+h(top.title)+'</p>';
      action=act('focus',top.day?top.label:'Open follow-up','hw-main');
    }else if(offset===0&&campaigns().length){
      const first=ctx.queue().find(q=>q.task.rank<7);
      if(first){
        line='<div class="hw-caption">Up next</div><p>'+h(first.v.title)+'</p>';
        action=button('resume',first.task.label,'hw-main','data-vid="'+h(first.v.id)+'"');
      }
    }
    if(!line){
      if(open.length){
        line='<div class="hw-caption">'+h(when(open[0])+' · '+kinds[open[0].kind])+'</div><p>'+h(open[0].title)+'</p>';
        action=act('first',open[0].label,'hw-main');
      }else if(!campaigns().length){
        line='<p>Try one idea as an episode, two clips and a LinkedIn post.</p>';
        action=button('pilot','Start CPP pilot','hw-main');
      }else{
        line='<p>'+(offset<0?'Review the work recorded for this week.':'No open dates on the agenda.')+'</p>';
        action=offset<0?act('today','Back to this week','hw-main'):act('plan','Plan a recording','hw-main');
      }
    }
    return '<div class="hc-head"><div class="hc-headline"><div class="hc-eyebrow">Weekly command centre</div>'+
      button('editorial','Six-week plan','hc-inverse')+'</div><h1 id="hc-title" tabindex="-1">'+h(heading)+'</h1>'+
      '<div class="hw-lead"><div>'+line+'</div>'+action+'</div></div>';
  }
  function progress(){
    return '<section id="hw-progress" aria-label="Published pieces and weekly targets"><div class="hw-key"><span>Published</span><span>Planned</span></div>'+units.map((label,i)=>{
      const n=model.totals[i],target=goals[i],p=model.planned[i];
      return '<div><span>'+label+'</span><strong data-hw-total>'+n+' / '+target+'</strong>'+
        '<i aria-hidden="true" style="--done:'+Math.min(100,100*n/target)+'%;--planned:'+Math.min(100,100*(n+p)/target)+'%"></i>'+
        '<small>'+(p?p+' planned':n>=target?'Target met':(target-n)+' to plan')+'</small></div>';
    }).join('')+'</section>';
  }
  function calendar(){
    const arrow=(dir,label)=>'<button type="button" data-hw="'+dir+'" aria-label="'+label+'" class="hw-arrow"'+(Math.abs(offset)>=520&&dir===(offset<0?'prev':'next')?' disabled':'')+'>'+svg(icons[dir])+'</button>';
    return '<div class="hw-dates"><div class="hw-range">'+arrow('prev','Previous week')+
      '<h2>'+h(range(model.days))+'</h2>'+arrow('next','Next week')+'</div>'+
      '<div class="hw-days">'+model.days.map((key,index)=>{
        const rows=model.rows.filter(row=>row.day===key);
        const open=rows.filter(row=>!row.done).length;
        const label=dayLabel(key)+' · '+open+' open · '+(rows.length-open)+' done';
        return '<button type="button" data-hw-day="'+key+'" aria-pressed="'+(day===key)+'" aria-label="'+h(label)+'"'+(key===today?' aria-current="date"':'')+'>'+
          '<span>'+['Mo','Tu','We','Th','Fr','Sa','Su'][index]+'</span><b>'+Number(key.slice(-2))+'</b>'+
          '<i class="'+(open?'hw-open':rows.length?'hw-logged':'')+'"></i></button>';
      }).join('')+'</div></div>';
  }
  const match=r=>(kind==='all'||r.kind===kind)&&(!day||day===r.day);
  function entry(r,i){
    const status=r.done?'Done':r.overdue?'Late':r.ready?'Today':'Planned';
    return '<button type="button" class="hw-row" data-hw-task="'+r.kind+'" data-done="'+r.done+'" data-vid="'+h(r.vid)+'" data-row="'+i+'" data-status="'+status+'">'+
      '<span class="hw-icon">'+svg(icons[r.done?'done':r.kind])+'</span><span class="hw-copy">'+
      '<span class="hw-tag">'+h(when(r))+' · '+h(r.label)+'</span><strong>'+h(r.title)+'</strong><small>'+h(r.detail)+'</small></span>'+svg(icons.next,16)+'</button>';
  }
  function agenda(){
    const rows=model.rows.map((r,i)=>({r,i})).filter(({r})=>match(r));
    const filters=Object.entries({all:'All',...kinds}).map(([k,label])=>'<button type="button" data-hw-filter="'+k+'" aria-pressed="'+(kind===k)+'">'+label+'</button>').join('');
    return '<section class="hc-box" id="hw-agenda"><div class="hw-line"><h2>'+(day?h(dayLabel(day))+' agenda':'Agenda')+'</h2>'+
      act('today',(offset?'This week':day||kind!=='all'?'Show all':'Today'),'hw-link')+'</div>'+
      '<div class="hw-filters" role="group" aria-label="Work type">'+filters+'</div>'+
      '<div id="hw-list" aria-live="polite">'+(rows.length?rows.map(({r,i})=>entry(r,i)).join(''):
        ctx.note(day?'Nothing matches this day.':kind!=='all'?'No matching tasks this week.':'Set a recording date or plan a release to start your week.'))+'</div>'+
      ctx.disclosure('ⓘ  How the agenda works',ctx.note('The counters show confirmed releases against the weekly target. Dated tasks carry forward until checked. Trials appear 72 hours after posting and never count as releases. Select a day again to see the whole week.'))+
      ctx.actions(act('copy','Copy week'),ctx.button('performance','Performance'),ctx.button('all','Campaigns'))+'</section>';
  }
  function planner(){
    const {box,note,actions,option,button}=ctx;
    const v=choice();
    if(!v)return '<div id="hw-plan">'+box('Choose a campaign',note('Start with a question from your audience or an existing script.')+
      actions(button('all','Create campaign'),button('ideas','Find ideas'),button('filming','Preview filming guide')))+'</div>';
    const c=v.campaign,film=ctx.logic.filmProgress(v),has=valid(c.recordDay);
    const on=proposed||(has?c.recordDay:day&&day>=today?day:offset>0?model.days[0]:today);
    const prompt=film.total?film.done+' of '+film.total+' takes recorded':'No script yet';
    const ready=ctx.logic.approved(v);
    const dates=[v.sched,...c.plans].filter((d,i)=>d&&![v.publishedDay,...c.live][i]).sort();
    return '<section class="hc-box" id="hw-plan"><h2>Plan a recording</h2>'+
      '<label class="hc-field"><span>Campaign</span><span class="hw-picker"><select id="hw-campaign">'+campaigns().map(item=>option(item.id,item.title,pick)).join('')+'</select></span></label>'+
      '<div class="hw-take">'+svg(icons.record)+'<span>'+h(prompt)+' · '+(ready?'Review recorded':'Review needed')+'</span></div>'+
      '<label class="hc-field"><span>Recording day</span><input id="hw-record-day" type="date" min="'+today+'" max="9999-12-31" value="'+h(on)+'"></label>'+
      (has?note('On the agenda for '+dayLabel(c.recordDay)+'.'):'')+
      (dates.length&&dates[0]<on?note('An open release is scheduled before this recording. Check your publishing dates.'):'')+
      actions(act('save',has?'Update date':'Save date','hc-primary'),has?act('clear','Clear date'):'')+
      '<div id="hw-feedback" role="status"></div>'+
      '<div class="hw-tools">'+actions(button('filming','Filming guide','','data-vid="'+h(pick)+'"'),button('weekSession','Open scripts','','data-vid="'+h(pick)+'"'),
        button('openReview','Review & dates','','data-vid="'+h(pick)+'"'),
        button('followUp','Lead follow-up','','data-vid="'+h(pick)+'"'))+'</div></section>';
  }
  function insights(){
    const {box,note,actions,button}=ctx;
    const links=(rows,type,display)=>rows.map((r,i)=>'<button type="button" class="hc-record" data-hw="'+type+'" data-index="'+i+'"><strong>'+h(r.title)+'</strong><small>'+h(display(r))+'</small></button>').join('');
    const overdue=!offset&&model.backlog.length?box('Follow-ups without a date',
      note('These campaigns have qualified conversations left to review. Set the next check in Track.')+
      links(model.backlog,'backlog',r=>r.pending+' left · Set a date')):'';
    const hits=model.signals.length?box('Openings to revisit',
      note('Best result per campaign from trials that reached 72 hours this week.')+
      links(model.signals,'signal',r=>r.hook+' · '+globalThis.HeraldPerformance.ratioLabel(r.ratio)+' usual views · '+(r.ratio>=10?'Plan a new cut':'Try similar openings'))+
      actions(button('performance','Compare results'))):'';
    return overdue+hits;
  }
  function render(){
    clearTimeout(timer);
    today=ctx.today();
    const now=Date.now();
    model=build(ctx.videos,ctx.logic,{today,now,offset});
    if(!model.days.includes(day))day='';
    const midnight=dateOf(today);
    midnight.setHours(24,0,0,0);
    const next=model.rows.reduce((m,r)=>r.due>now?Math.min(r.due,m):m,midnight.getTime());
    // Do not remove a focussed date field when the day or trial window changes.
    timer=window.setTimeout(autoRefresh,Math.max(500,next-now+100));
    return hero()+progress()+calendar()+'<div class="hc-columns"><div>'+agenda()+insights()+'</div><div>'+planner()+'</div></div>';
  }
  function autoRefresh(){
    if(!root())return;
    if(document.hidden||el('#hw-plan :focus')){
      timer=window.setTimeout(autoRefresh,15000);return;
    }
    const active=document.activeElement;
    const key=['data-hw-day','data-hw-filter','data-hw'].find(key=>active?.hasAttribute(key));
    redraw(key?'['+key+'="'+active.getAttribute(key)+'"]':'');
  }
  function redraw(selector=''){
    if(!root())return;
    root().innerHTML=render();
    if(selector)el(selector)?.focus({preventScroll:true});
  }
  function feedback(message){
    const box=el('#hw-feedback');
    if(box){box.textContent=message;box.scrollIntoView({block:'nearest',behavior:'instant'});}
  }
  function commit(clear){
    const date=el('#hw-record-day'),v=selected();
    if(!v||!date)return;
    if(!clear&&(!valid(date.value)||date.value<ctx.today()))return feedback('Choose today or a future recording date.');
    const c=v.campaign,old=c.recordDay;
    if(clear)delete c.recordDay;else c.recordDay=date.value;
    if(!ctx.save()){
      if(old!==undefined)c.recordDay=old;else delete c.recordDay;
      return feedback('The recording date did not save. Resolve the storage issue and try again.');
    }
    proposed='';day='';kind='all';
    if(!clear){
      const monday=span(ctx.today(),0)[0];
      offset=Math.floor((Date.parse(c.recordDay)-Date.parse(monday))/(7*86400000));
    }
    redraw('[data-hw=save]');
    feedback(clear?'Recording date cleared.':'Recording planned for '+dayLabel(c.recordDay)+'.');
  }
  function go(row){
    if(!row)return;
    const v=ctx.videos.find(v=>v.id===row.vid);
    if(!v)return;
    if(row.tab===-1)return ctx.vault(v);
    if(row.kind==='record'&&row.tab===2&&ctx.logic.approved(v)&&ctx.logic.recording(v).length)return ctx.film(v);
    ctx.follow(v,row);
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='hw-record-day')proposed=e.target.value;
  });
  document.addEventListener('change',e=>{
    if(e.target.id!=='hw-campaign')return;
    pick=e.target.value;proposed='';
    el('#hw-plan').outerHTML=planner();
    el('#hw-campaign')?.focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('#hw button');
    if(!b||b.dataset.hc)return;
    const {hw,hwFilter,hwDay,row,index}=b.dataset;
    if(hwFilter){
      kind=hwFilter;
      el('#hw-agenda').outerHTML=agenda();
      el('[data-hw-filter="'+kind+'"]')?.focus({preventScroll:true});
      return;
    }
    if(hwDay){
      day=day===hwDay?'':hwDay;
      redraw('[data-hw-day="'+hwDay+'"]');
      return;
    }
    if(row!=null)return go(model.rows[+row]);
    switch(hw){
      case 'next':case 'prev':
        offset+=hw==='next'?1:-1;day='';kind='all';pick='';proposed='';
        redraw('[data-hw="'+hw+'"]');
        return;
      case 'today':
        day=!offset&&!day&&kind==='all'?today:'';
        offset=0;kind='all';pick='';proposed='';redraw('[data-hw=today]');return;
      case 'plan':
        el('#hw-plan')?.scrollIntoView({block:'start',behavior:'instant'});
        el('#hw-campaign')?.focus({preventScroll:true});return;
      case 'focus':return go(model.rows.find(r=>r.ready&&!r.done)||model.backlog[0]);
      case 'first':return go(model.rows.find(r=>!r.done));
      case 'signal':return go(model.signals[+index]);
      case 'backlog':return go(model.backlog[+index]);
      case 'save':case 'clear':return commit(hw==='clear');
      case 'copy':return ctx.copy(outline(model),'Weekly plan copied.');
    }
  });
  function view(config){
    ctx=config;
    return '<div id="hc"><div id="hw">'+render()+'</div></div>';
  }
  Object.assign(api,{view,reset});
})();

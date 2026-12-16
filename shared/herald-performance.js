/* The Herald · recording decisions from measured results. No writes on read. */
(()=>{
  'use strict';
  const clean=value=>typeof value==='string'?value.trim().replace(/\s+/g,' '):'';
  const key=value=>clean(value).toLowerCase();
  const count=v=>(typeof v==='string'||typeof v==='number')&&/^\d+$/.test(String(v).trim())&&Number.isSafeInteger(+v)?+v:null;
  const families=['Pain','Outcome','Curiosity'];
  const instructions=[
    'Name one cost or frustration the viewer recognises. Test three new ways to describe it.',
    'Lead with a concrete decision the viewer can make. Try three ways to explain that outcome.',
    'Ask a specific question and leave one detail open. Record three versions with the same answer.'
  ];
  const ratioLabel=n=>n==null?'':n<3&&n.toFixed(2)==='3.00'?'Under 3×':n<10&&n.toFixed(2)==='10.00'?'Under 10×':n.toFixed(2)+'×';
  const number=n=>Number(n).toLocaleString('en-CA',{maximumFractionDigits:2});
  function topicFor(v){
    const c=v.campaign;
    if(typeof c.topic==='string')return clean(c.topic);
    if(c.pilot)return 'Retirement';
    return clean(globalThis.HeraldDrafts?.find(p=>p.title===(c.libraryTitle||v.title))?.topic);
  }
  // A trial isn't a follower release. Use the confirmed Clip 1 calendar day only.
  function reshareDay(day){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return '';
    const d=Date.parse(day+'T00:00Z');
    if(!Number.isFinite(d)||new Date(d).toISOString().slice(0,10)!==day)return '';
    return new Date(d+42*86400000).toISOString().slice(0,10);
  }
  function rowsFor(v,logic,now=Date.now()){
    const c=v.campaign,rows=[];
    const group=clean(c.platform);
    for(const [k,t] of Object.entries(c.trials||{})){
      if(!/^[0-8]$/.test(k)||!t||(!t.posted&&t.views==null))continue;
      const i=+k,kind=Math.floor(i/3),family=families[kind];
      const views=t.recheck?null:count(t.views);
      const m=logic.benchmark(c.baseline,views,t.posted,now);
      const state=!Number.isFinite(m.due)?'date':now<m.due?'waiting':views==null?'due':
        !group?'group':m.ratio==null?'baseline':'scored';
      rows.push({v,i,kind,family,label:family+' '+(i%3+1),state,posted:t.posted,group,
        text:clean(t.text)||clean(c.hooks?.[i]),base:m.base,due:m.due,views,ratio:state==='scored'?m.ratio:null});
    }
    return rows;
  }
  const ordered=(a,b)=>b.ratio-a.ratio||b.due-a.due||a.i-b.i;
  const isScored=row=>row.state==='scored';
  const hasSignal=r=>r.ratio>=3;
  function summarise(videos,logic,filter='',now=Date.now()){
    const all=videos.filter(v=>v?.campaign?.schema===1).slice().reverse();
    const groups=new Map();
    for(const v of all){
      const label=clean(v.campaign.platform);
      if(label&&!groups.has(key(label)))groups.set(key(label),label);
    }
    // A new draft must not hide existing observations for another platform.
    const active=all.find(v=>clean(v.campaign.platform)&&Object.keys(v.campaign.trials||{}).length);
    const group=groups.get(key(filter))||groups.get(key(active?.campaign.platform))||groups.values().next().value||'';
    const campaigns=all.filter(v=>key(v.campaign.platform)===key(group));
    const rows=campaigns.flatMap(v=>rowsFor(v,logic,now));
    const scored=rows.filter(isScored).sort(ordered);
    const pending=rows.filter(r=>!isScored(r)).sort((a,b)=>{
      const rank={due:0,date:1,group:2,baseline:3,waiting:4};
      return rank[a.state]-rank[b.state]||a.due-b.due;
    });
    const shapes=families.map((name,kind)=>{
      const tests=scored.filter(x=>x.kind===kind);
      return {name,n:tests.length,hits:tests.filter(hasSignal).length,median:logic.median(tests.map(t=>t.ratio)),top:tests[0]};
    });
    // A campaign counts once, regardless of how many openings went live.
    const topicMap=new Map(),unassigned=[];
    for(const v of all){
      const name=topicFor(v);
      if(!name){unassigned.push(v);continue;}
      const t=topicMap.get(key(name))||{name,n:0,measured:[0,0,0,0],sums:[0,0,0,0],records:[]};
      t.n++;t.records.push(v);
      for(let i=0;i<4;i++){
        const value=count(v.campaign['total'+i]);
        if(value!==null){t.measured[i]++;t.sums[i]+=value;}
      }
      topicMap.set(key(name),t);
    }
    const topics=[...topicMap.values()].sort((a,b)=>b.sums[3]-a.sums[3]||b.sums[2]-a.sums[2]||b.sums[1]-a.sums[1]||b.sums[0]-a.sums[0]||a.name.localeCompare(b.name));
    const decisions=[];
    const chosen=new Set();
    for(const r of scored.filter(hasSignal)){
      if(!chosen.has(r.v.id)&&r.text){
        decisions.push(r);chosen.add(r.v.id);
      }
    }
    const ungrouped=group?all.filter(v=>!key(v.campaign.platform)).flatMap(v=>rowsFor(v,logic,now)):[];
    return {all,group,groups:[...groups.values()],campaigns,rows,scored,shapes,decisions,pending,topics,unassigned,ungrouped};
  }
  function existing(videos,row){
    return videos.find(v=>{
      const link=v.campaign?.origin;
      return link?.id===row.v.id&&link.index===row.i&&link.posted===row.posted;
    });
  }
  function followUp(row){
    if(!row||!isScored(row)||!hasSignal(row)||!row.text)return null;
    const {v,text,kind,group,ratio}=row,c=v.campaign,remake=ratio>=10;
    // Carry editorial context only. The new draft has its own review, media, dates and results.
    const hooks=Array(9).fill(''),picks=[];
    if(remake){
      hooks[row.i]=text;picks.push(row.i);
    }else{
      // A line may have moved to another slot or been reworded since recording.
      const already=new Set(Object.entries(c.trials||{}).map(([i,t])=>key(t?.text||c.hooks?.[i])));
      for(let i=kind*3;i<kind*3+3;i++){
        const candidate=c.hooks?.[i];
        if(i===row.i||!clean(candidate)||already.has(key(candidate)))continue;
        hooks[i]=candidate;picks.push(i);already.add(key(candidate));
      }
    }
    const instruction=remake?'Make a fresh cut. Try a different first shot and pacing, then verify the figures and review the new version.':instructions[kind];
    return {
      title:((remake?'New edit · ':'New openings · ')+v.title).slice(0,500),
      hooks,picks,origin:{id:v.id,title:v.title,index:row.i,posted:row.posted,text,family:row.family,
        carried:picks.length,ratio:ratioLabel(ratio),remake,lastShared:remake?c.live?.[0]||'':''},
      audience:c.audience||'',takeaway:c.takeaway||'',topic:topicFor(v),platform:group,
      creator:'Herald · '+v.title,source:c.source||'',evidence:c.evidence||'',
      why:'The recorded '+row.family.toLowerCase()+' opening reached '+ratioLabel(ratio)+' the median at 72 hours. Use the same tension in your own words.',
      change:instruction,add:c.learned||'',notes:remake?instruction:'',
      intro:c.intro||'',point1:c.point1||'',point2:c.point2||'',point3:c.point3||'',cta:c.followUp?'':c.cta||''
    };
  }
  // Prefer downstream outcomes when choosing which client question to revisit.
  // This is a count, never a rate or an attribution to an individual hook.
  function topicIdea(topic){
    for(const i of [3,2,1,0]){
      if(!topic.sums[i])continue;
      const best=topic.records.reduce((a,b)=>(count(a.campaign['total'+i])||0)>=(count(b.campaign['total'+i])||0)?a:b);
      return {v:best,i,total:count(best.campaign['total'+i])};
    }
    return null;
  }
  function topicDraft(v){
    const c=v.campaign;
    const event=[3,2,1,0].find(i=>count(c['total'+i])>0);
    const topic=topicFor(v);
    if(event==null||!topic)return null;
    return {title:('Follow-up · '+v.title).slice(0,500),topic,topicSource:{id:v.id,title:v.title},
      creator:'Herald · '+v.title,audience:c.audience||'',resource:c.resource||'',
      why:'This topic led to a response. Start with the next question someone would ask after the earlier piece.',
      add:c.learned||'',change:'Answer one new question with a verified example. Keep client details and campaign results out of the script.'};
  }
  const api={topicFor,reshareDay,rowsFor,summarise,existing,followUp,ratioLabel,topicIdea,topicDraft};
  if(typeof document==='undefined'){globalThis.HeraldPerformance=api;return;}

  const html=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const note=text=>'<p class="hc-note">'+html(text)+'</p>';
  const more=(title,body)=>'<details class="hc-more"><summary>'+html(title)+'</summary>'+body+'</details>';
  const btn=(action,label,v,i,primary=false)=>'<button type="button" class="hc-btn'+(primary?' hc-primary':'')+'" data-hc="'+action+'"'+
    (v?' data-vid="'+html(v.id)+'"':'')+(i!=null?' data-index="'+i+'"':'')+'>'+html(label)+'</button>';
  const actions=(...buttons)=>'<div class="hc-actions">'+buttons.join('')+'</div>';
  const fmtDate=day=>new Date(day+'T12:00:00').toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric'});
  const dueDate=t=>new Date(t).toLocaleString('en-CA',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const plur=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
  const quote=text=>'<p class="hp-quote">“'+html(text)+'”</p>';
  const mark=text=>'<span class="hp-tag">'+html(text)+'</span>';
  const labelled=(label,value)=>'<div><dt>'+html(label)+'</dt><dd>'+html(value)+'</dd></div>';
  function hold(day){
    const after=reshareDay(day);
    return after?'Earliest reshare · '+fmtDate(after)+'. Allow six weeks from the last follower release (logged '+fmtDate(day)+').':
      'No Clip 1 follower date recorded. If it already went to followers, leave six weeks from the last release before sharing again.';
  }
  function cue(r){
    return r.ratio>=10?'Keep the spoken opening. Change the first shot and the pacing.':instructions[r.kind];
  }
  function nextButton(row,videos){
    const draft=existing(videos,row);
    return draft?btn('select','Open follow-up',draft,null,true):btn('nextDraft',row.ratio>=10?'Draft a new edit':'Draft new openings',row.v,row.i,true);
  }
  function decision(row,videos){
    const remake=row.ratio>=10;
    return '<article class="hp-feature">'+
      '<div class="hp-kicker">'+mark(remake?'New edit':'Repeat the hook')+'<span>'+html(row.label)+'</span></div>'+
      '<h3>'+html(row.v.title)+'</h3>'+quote(row.text)+
      '<dl class="hp-numbers">'+labelled('At 72 hours',number(row.views))+labelled('Usual views',number(row.base))+labelled('Result',ratioLabel(row.ratio))+'</dl>'+
      '<p>'+html(cue(row))+'</p>'+(remake?note(hold(row.v.campaign.live?.[0])):'')+
      actions(nextButton(row,videos),btn('measure','See result',row.v,row.i))+'</article>';
  }
  const needs=row=>({date:'Check posting time',waiting:'Check '+dueDate(row.due),due:'Add 72-hour views',baseline:'Check the baseline',group:'Name the test group'}[row.state]||ratioLabel(row.ratio));
  function rowLink(v,line,action='report',i){
    return '<button class="hc-record" type="button" data-hc="'+action+'" data-vid="'+html(v.id)+'"'+(i==null?'':' data-index="'+i+'"')+'><strong>'+html(v.title)+'</strong><small>'+html(line)+'</small></button>';
  }
  function nextStep(report){
    const {decisions,rows,scored,pending,all,campaigns}=report;
    const top=decisions.find(r=>!existing(all,r))||decisions[0];
    if(top){
      const others=decisions.filter(r=>r!==top);
      return decision(top,all)+(others.length?more('Other recording ideas ('+others.length+')',others.map(r=>decision(r,all)).join('')):'');
    }
    const pendingRow=pending[0],v=pendingRow?.v||scored[0]?.v||campaigns.find(v=>v.campaign.picks?.length)||campaigns[0];
    const ready=scored.length>0;
    if(!v)return '<h3>Start with one idea</h3>'+note('Choose a campaign and record a few spoken openings. Your results will appear here.')+actions(btn('all','Open campaigns',null,null,true));
    const title=pendingRow?needs(pendingRow):ready?'Try a different opening':'Log your first trial';
    const prompt=pendingRow?({
      due:'Enter the views at 72 hours for '+pendingRow.label+'.',
      waiting:'The 72-hour window is still open for '+pendingRow.label+'.',
      baseline:'Add the prior 20 view counts for this group. A positive median is needed for comparison.',
      group:'Give comparable trials the same platform, format and audience label.',
      date:'Confirm when this opening went live.'
    })[pendingRow.state]:ready?'No opening reached 3×. Keep the body and try another angle before remaking this video.':
      'Choose the platform and audience, then log when each spoken opening went live. Herald will show when to check views.';
    return '<article class="hp-feature">'+mark(title)+'<h3>'+html(v.title)+'</h3>'+
      (pendingRow?.text?quote(pendingRow.text):'')+note(prompt)+
      actions(pendingRow?btn('measure','Open results',v,pendingRow.i,true):ready?btn('report','Review results',v,null,true):
        btn('report',v.campaign.picks?.length?'Log trial':'Open results',v,null,true),
        !rows.length?btn('editHooks',v.campaign.picks?.length?'See hooks':'Choose hooks',v):'')+'</article>';
  }
  function hookPanel(r){
    const hits=r.scored.filter(hasSignal).length,remakes=r.scored.filter(x=>x.ratio>=10).length;
    const bars=r.shapes.map(t=>{
      const width=t.n?100*t.hits/t.n:0;
      return '<div class="hp-bar"><div><strong>'+html(t.name)+'</strong><span>'+(!t.n?'No results':t.hits+' of '+t.n+' at 3× or more')+'</span></div>'+
        '<div aria-hidden="true" class="hp-track"><i style="width:'+width+'%"></i></div>'+
        (t.n?'<small>Median '+html(ratioLabel(t.median))+' · Best '+html(ratioLabel(t.top.ratio))+'</small>':'')+'</div>';
    }).join('');
    const queue=[...r.pending,...r.ungrouped];
    return '<h3>Spoken openings</h3>'+note(r.scored.length?
      plur(r.scored.length,'completed test')+' · '+hits+' reached 3× · '+remakes+' reached 10×':
      'Once a test has 72-hour views, a group and a baseline, it counts here.')+bars+
      (queue.length?more('Awaiting results ('+queue.length+')',queue.map(x=>rowLink(x.v,x.label+' · '+needs(x)+(!x.group?' · No group':''),'measure',x.i)).join('')):'')+
      (r.scored.length?more('All measured openings ('+r.scored.length+')',r.scored.map(x=>rowLink(x.v,x.label+' · '+ratioLabel(x.ratio)+' · '+number(x.views)+' views','measure',x.i)).join('')):'')+
      more('How comparisons work',note('Use one group per platform, format and audience. Each opening uses that campaign’s saved median of 20 previous 72-hour results. A blank or zero median gives no score.')+
        note('At 3×, test new openings with the same approach. At 10×, remake the edit. A 10× result also counts toward 3×. Treat small samples as clues. Other factors can affect the result. The highest multiple for each idea appears first. Only logged results are used.'));
  }
  const topicLabels=['Requests','Qualified conversations','Meetings','New households'];
  function topicAction(r){
    const t=r.topics[0],idea=t&&topicIdea(t);
    if(!idea)return note('Log requests, conversations, meetings or new households in Results to choose a topic to revisit.');
    const {v,i,total}=idea;
    const prior=r.all.find(item=>item.campaign.topicSource?.id===v.id);
    const outcome=plur(total,['request','qualified conversation','meeting','new household'][i]);
    return '<aside class="hp-hint"><strong>Revisit '+html(t.name)+'</strong>'+
      note('“'+v.title+'” recorded '+outcome+'. Answer the next question your audience asked.')+
      actions(prior?btn('select','Open topic draft',prior):btn('topicDraft','Draft a follow-up',v))+'</aside>';
  }
  function topicPanel(r){
    return '<h3>Topics and enquiries</h3>'+topicAction(r)+more('How topics are ranked',note('All campaigns count once across all test groups. Topics are sorted first by new households, then meetings, qualified conversations and requests. These totals reflect how often you posted as well as audience response. A dash means no count was entered.'))+
      r.topics.map(t=>'<article class="hp-line"><div class="hp-kicker"><b>'+html(t.name)+'</b><span>'+plur(t.n,'campaign')+'</span></div>'+
      '<dl class="hp-list">'+topicLabels.map((label,i)=>labelled(label,t.measured[i]?number(t.sums[i])+(t.measured[i]<t.n?' · '+t.measured[i]+'/'+t.n+' logged':''):'–')).join('')+'</dl>'+
      more('Review campaigns',t.records.map(v=>rowLink(v,['total1','total2'].map((k,i)=>(count(v.campaign[k])??'–')+(i?' meetings':' qualified')).join(' · '))).join(''))+'</article>').join('')+
      (r.unassigned.length?more('Add a topic ('+r.unassigned.length+')',r.unassigned.map(v=>rowLink(v,'Set topic in Results')).join('')):'')+
      (!r.all.length?actions(btn('all','Open campaigns')):'');
  }
  function formatPanel(videos){
    const summaries=globalThis.HeraldFormats.summarize(videos);
    const stat=(v,n,percent=true)=>n?number(v)+(percent?'%':'')+' · '+plur(n,'video'):'–';
    const example=t=>{
      if(!t.top)return '';
      const excerpt=clean(videos.find(v=>v.id===t.top.id)?.script);
      const decision=t.retentionN<2?'Record another '+(t.key==='long'?'episode':'Short')+' before comparing retention.':
        t.top.retention>t.retention?'Try this structure again in the same format. Keep the pace of the opening and change the example.':'Try a different opening and compare it with this median.';
      return note((t.retentionN>1?'Highest retention':'One retention result')+' · '+number(t.top.retention)+'% · '+t.top.title)+
        more('What to try next',note(decision)+(excerpt?'<p>From the current script</p>'+quote(excerpt.slice(0,260)+(excerpt.length>260?'…':'')):''));
    };
    return '<h3>YouTube formats</h3>'+note('Published Vault videos only. Compare each format with its own history. A dash means no data.')+
      summaries.map(t=>'<article class="hp-line"><div class="hp-kicker"><b>'+html(t.label)+'</b><span>'+t.published+' published</span></div>'+
      '<dl class="hp-list">'+labelled('Median retention',stat(t.retention,t.retentionN))+labelled('Median click rate',stat(t.ctr,t.ctrN))+labelled('Total leads',stat(t.leads,t.leadsN,false))+'</dl>'+
      example(t)+'</article>').join('')+
      (summaries.some(t=>t.published)?actions(btn('perVideo','Enter video metrics')):note('Published videos appear in the Per video table below.'));
  }
  let tab='hooks',group='';
  function content(videos,logic){
    const r=summarise(videos,logic,group);
    group=r.group;
    const chooser=r.groups.length>1?'<label class="hc-field">Test group<select id="hp-group">'+r.groups.map(g=>'<option'+(g===group?' selected':'')+'>'+html(g)+'</option>').join('')+'</select></label>':
      (group?'<span class="hp-group">'+html(group)+'</span>':'');
    return '<div class="hp-title"><h2 tabindex="-1">What to record next</h2>'+chooser+'</div>'+
      '<div class="hp-grid"><div>'+nextStep(r)+'</div><section class="hp-compare">'+
      '<div role="group" aria-label="Compare results" class="hp-tabs">'+[['hooks','Hooks'],['topics','Topics'],['formats','Formats']].map(([id,label])=>
        '<button type="button" data-hp-tab="'+id+'" aria-pressed="'+(id===tab)+'">'+label+'</button>').join('')+'</div>'+
      '<div id="hp-panel">'+({hooks:()=>hookPanel(r),topics:()=>topicPanel(r),formats:()=>formatPanel(videos)})[tab]()+'</div></section></div>';
  }
  function board(videos,logic){
    return '<section id="hp-board" class="card hc-extra" aria-label="Recording recommendations">'+content(videos,logic)+'</section>';
  }
  function refresh(){
    const box=document.getElementById('hp-board');
    if(box)box.innerHTML=content(S.videos,window.HeraldCampaigns);
  }
  document.addEventListener('click',e=>{
    const which=e.target.closest?.('#hp-board [data-hp-tab]');
    if(!which)return;
    tab=which.dataset.hpTab;
    const r=summarise(S.videos,window.HeraldCampaigns,group);
    for(const button of document.querySelectorAll('#hp-board [data-hp-tab]'))button.setAttribute('aria-pressed',String(which===button));
    document.getElementById('hp-panel').innerHTML=tab==='hooks'?hookPanel(r):tab==='topics'?topicPanel(r):formatPanel(S.videos);
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='hp-group'){group=e.target.value;refresh();document.getElementById('hp-group')?.focus({preventScroll:true});}
    else if(e.target.closest?.('#hp-per-video')&&tab==='formats')refresh();
  });

  function snapshot(v,logic,videos){
    const rows=rowsFor(v,logic);
    const scored=rows.filter(isScored).sort(ordered);
    const top=scored[0],waiting=rows.filter(r=>r.state==='waiting');
    const info=!rows.length?'Add a posting time for each spoken opening. Views unlock after 72 hours.':
      !top?needs(rows.find(r=>r.state!=='waiting')||waiting[0]):
      hasSignal(top)?cue(top):'No measured hook has reached 3× yet.';
    return '<div class="hp-snapshot"><h3>Compare openings</h3>'+
      (top?scored.map(row=>'<div class="hp-total"><span>'+row.label+'</span><strong>'+html(ratioLabel(row.ratio))+'</strong></div>').join(''):'')+
      note(info)+(top?.ratio>=10?note(hold(v.campaign.live?.[0])):'')+
      (rows.length>scored.length&&top?note(plur(rows.length-scored.length,'other test')+' still pending.'):'')+
      actions(top?.text&&hasSignal(top)?nextButton(top,videos):'',btn('performance','All performance',v))+'</div>';
  }
  function origin(v,videos){
    const topic=v.campaign.topicSource;
    if(topic?.id){
      const parent=videos.find(x=>x.id===topic.id&&x.campaign?.schema===1);
      return '<section class="hc-box hp-origin"><h2>Follow-up question</h2>'+note('Revisit “'+topic.title+'”. Choose a new question and check your sources before drafting.')+
        (parent?actions(btn('report','Original results',parent)):'')+'</section>';
    }
    const o=v.campaign.origin;
    if(!o?.id)return '';
    const source=videos.find(x=>x.id===o.id&&x.campaign?.schema===1);
    return '<section class="hc-box hp-origin"><h2>'+html(o.remake?'New edit':'New openings')+'</h2>'+
      note('Based on '+o.title+' · '+o.family+' · '+o.ratio+' at 72 hours')+quote(o.text)+
      note(o.remake?'The recorded opening is selected in Hooks. Change the edit and recheck the source script.':
        (o.carried?plur(o.carried,'untested opening')+' copied into Hooks. ':'No unused lines found. ')+
        'Write fresh '+String(o.family).toLowerCase()+' openings and check the shared body against your recording.')+
      (o.remake?note(hold(source?source.campaign.live?.[0]:o.lastShared)):'')+
      actions(btn('editHooks','View hooks',v,null,true),source?btn('report','Original results',source):'')+'</section>';
  }
  // Update elapsed trials on return to the page, without interrupting open controls.
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden||!document.getElementById('hp-board'))return;
    if(!document.querySelector('#hp-board details[open],#hp-board :focus'))refresh();
  });
  function show(label){
    group=clean(label);tab='hooks';
  }
  function focus(){
    const el=document.getElementById('hp-board');
    if(!el)return;
    el.scrollIntoView({block:'start',behavior:'instant'});
    if(document.activeElement!==document.body)el.querySelector('h2')?.focus({preventScroll:true});
  }
  window.addEventListener('load',()=>{if(location.hash==='#performance')requestAnimationFrame(focus);});
  window.HeraldPerformance=Object.freeze({...api,board,focus,show,origin,snapshot});
})();

/* Script Studio. The working copy is separate from signed scripts and publication history. */
(()=>{
  'use strict';
  const text=s=>String(s??'').trim();
  const key=s=>text(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const clone=x=>JSON.parse(JSON.stringify(x));
  const words=s=>text(s).split(/\s+/).filter(Boolean).length;
  const families=['Pain','Outcome','Curiosity'];
  const parts=['intro','point1','point2','point3','cta'];
  const labels=['Bridge','First point','Second point','Third point','Call to action'];
  const lineName=i=>families[Math.floor(i/3)]+' '+(i%3+1);
  const duration=(s,pace=150)=>Math.ceil(words(s)*60/pace);
  const copyTitle=' · New script';
  function suggest(v){
    const c=v.campaign;
    const pack=(globalThis.HeraldDrafts||[]).find(p=>c.pilot?p.label==='CPP start dates':p.title===(c.libraryTitle||v.title));
    const source=pack&&globalThis.HeraldStudioCopy?.[pack.label];
    return source?clone(source):null;
  }
  // Each group keeps its chosen slot, even when it was not the first of the three.
  function start(v){
    const c=v.campaign;
    const slots=families.map((_,i)=>{
      const indexes=[3*i,3*i+1,3*i+2],used=j=>text(c.hooks[j]);
      const index=indexes.find(j=>c.picks.includes(j)&&used(j))??indexes.find(used)??indexes[0];
      return {index,text:c.hooks[index]||''};
    });
    return {slots,...Object.fromEntries(parts.map(k=>[k,c[k]||'']))};
  }
  const script=(w,f=0)=>[w.slots[f]?.text,...parts.map(k=>w[k])].map(text).filter(Boolean).join('\n\n');
  function inspect(w,v){
    const errors=[],tips=[],seen=new Set(),n=words(script(w));
    const hooks=w.slots.map(x=>text(x.text));
    if(hooks.length!==3)errors.push('Choose one hook per group.');
    hooks.forEach((hook,i)=>{
      const j=w.slots[i].index,k=key(hook);
      if(!Number.isInteger(j)||j<0||j>8||Math.floor(j/3)!==i)errors.push('Choose an opening from the correct group.');
      if(!k)errors.push('Add a '+families[i].toLowerCase()+' hook.');
      else if(seen.has(k))errors.push('Give each opening a different first line.');
      if(/[\r\n]/.test(hook))errors.push('Keep the '+families[i].toLowerCase()+' hook on one line.');
      if(words(hook)>18)tips.push(families[i]+' has '+words(hook)+' words. Try one shorter breath.');
      if(k&&key(w.intro).startsWith(k))tips.push('The bridge repeats your '+families[i].toLowerCase()+' opening.');
      seen.add(k);
    });
    parts.forEach((k,i)=>{if(!key(w[k]))errors.push('Add the '+labels[i].toLowerCase()+'.');});
    if(words(w.intro)>45)tips.push('Shorten the bridge so the first example arrives sooner.');
    if(text(w.intro)&&!/[.!?][’”"']?\s+\S/.test(text(w.intro)))tips.push('Try a second sentence that says what the viewer will learn.');
    if(text(w.point1)&&text(w.point2)&&!/[?]/.test(w.point1+' '+w.point2))tips.push('Read the transitions aloud. Could the first point set up a question the next one answers?');
    if(text(w.cta).split(/[.!?]\s+/).length>1)tips.push('Finish with one clear action.');
    if(!text(v?.campaign?.evidence))tips.push('Add your supporting sources in the campaign brief before review.');
    if(hooks.some((_,i)=>duration(script(w,i))>60))tips.push('At least one version runs over a minute at 150 words per minute.');
    return {errors:[...new Set(errors)],tips,words:n,seconds:Math.ceil(n*60/150)};
  }
  function requiresCopy(v){
    const c=v.campaign;
    return !!(v.status!=='draft'||v.publishedDay||c.live?.some(Boolean)||c.review?.checked||c.review?.ref||c.review?.snapshot||
      Object.values(c.trials||{}).some(t=>t?.posted||text(t?.views))||Object.values(c.takes||{}).some(Boolean)||
      [0,1,2,3].some(i=>text(c['total'+i]))||c.followTest?.day||Object.keys(c.followCounts||{}).length);
  }
  function episodeParts(v){
    // Never infer a paragraph boundary from line length or punctuation.
    const raw=v.script||'',gaps=/[ \t]*\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/g;
    const a=gaps.exec(raw),b=a&&gaps.exec(raw);
    if(!b)return null;
    const opening=raw.slice(0,a.index),intro=raw.slice(a.index+a[0].length,b.index),tail=raw.slice(b.index);
    return text(opening)&&text(intro)&&text(tail)?{opening,gap:a[0],intro,tail}:null;
  }
  function apply(v,w){
    if(requiresCopy(v))throw Error('Keep this version and save your edits as a new draft.');
    const {errors}=inspect(w,v);
    if(errors.length)throw Error(errors[0]);
    const next=clone(v),c=next.campaign;
    if(c.followUp&&w.cta!==c.cta)throw Error('Edit an attached resource in Lead follow-up first.');
    for(const slot of w.slots)c.hooks[slot.index]=slot.text;
    c.picks=w.slots.map(s=>s.index);
    for(const k of parts)c[k]=w[k];
    if(w.episodeIntro!==undefined){
      const p=episodeParts(v);
      if(!p||!text(w.episodeIntro))throw Error('Check the episode bridge before saving.');
      next.script=p.opening+p.gap+w.episodeIntro+p.tail;
    }
    return next;
  }
  // An unscheduled revision starts without approval, metrics, takes or a live resource keyword.
  function fork(v,create){
    const c=v.campaign;
    const keep=['audience','takeaway','source','why','add','change','pushback','creator','evidence','topic','libraryTitle','caption','caption2','clip2','linkedin','resource','origin'];
    const data=Object.fromEntries(keep.filter(k=>c[k]!=null).map(k=>[k,clone(c[k])]));
    if(c.pilot)data.libraryTitle=(globalThis.HeraldDrafts||[]).find(p=>p.label==='CPP start dates')?.title;
    const title=v.title.replace(/ · New script$/,'').slice(0,500-copyTitle.length)+copyTitle;
    return create({...data,title,hooks:c.hooks.slice(),episode:v.script,description:v.opt?.desc?.t||''},v);
  }
  const api={start,suggest,script,inspect,requiresCopy,apply,episodeParts,fork};
  globalThis.HeraldStudio=api;
  if(typeof document==='undefined')return;
  const identity='I’m Quinton Chambers, a wealth advisor in Winnipeg.';
  const root=()=>document.getElementById('hs');
  let ctx,draft,requestId='',undo=null;
  const sessions=new Map();
  const sampleId='@sample';
  const idOf=v=>v===ctx.sample?sampleId:v.id;
  const h=value=>ctx.html(value);
  const note=t=>ctx.note(t);
  const action=(op,label,style='',attrs='')=>'<button type="button" class="hc-btn '+style+'" data-hs="'+op+'" '+attrs+'>'+h(label)+'</button>';
  const choice=(op,title,selected,attrs='')=>action(op,title,'',attrs+' aria-pressed="'+selected+'"');
  const actions=(...buttons)=>ctx.actions(...buttons);
  const pane=(title,body)=>ctx.box(title,body);
  const more=(title,body,open=false)=>ctx.disclosure(title,body,open);
  const field=(id,title,value,rows,placeholder='',attrs='')=>'<label class="hc-field"><span>'+h(title)+'</span><textarea id="hs-'+id+'" data-studio-field="'+id+'" rows="'+rows+'" placeholder="'+h(placeholder)+'" '+attrs+'>'+h(value)+'</textarea></label>';
  const serial=x=>JSON.stringify(x);
  const two=(a,b)=>'<div class="hc-columns"><div>'+a+'</div><div>'+b+'</div></div>';
  const list=rows=>'<ul class="hs-list">'+rows.map(t=>'<li>'+h(t)+'</li>').join('')+'</ul>';
  const wordTime=(s,rate=150)=>words(s)+' words · about '+duration(s,rate)+' sec';
  const role=['Name a cost or a worry the viewer recognises.','Promise one decision or comparison you can show.','Ask a question that the three points answer.'];
  const demo=()=>draft.id===sampleId;
  const source=()=>draft.v;
  const copied=()=>requiresCopy(source());
  const edited=()=>serial(draft.work)!==serial(draft.initial);
  const introParts=()=>episodeParts(source());
  const baseWork=v=>{
    const w=start(v);
    if(requiresCopy(v)&&v.campaign.followUp){
      const offer=v.campaign.followUp;
      if(w.cta===globalThis.HeraldFollowup?.messages(offer).cta)w.cta=offer.originalCta||'';
    }
    return w;
  };
  function openDraft(v){
    const id=idOf(v),prior=sessions.get(id),version=serial(v);
    if(prior&&prior.version===version){prior.v=v;return prior;}
    const initial=baseWork(v);
    const d={id,v,version,initial,work:clone(initial),alt:suggest(v),stage:'hooks',family:0,
      timings:[null,null,null],started:null,feedback:'',back:null};
    sessions.set(id,d);
    return d;
  }
  function choices(){
    if(ctx.list.length<2)return '';
    return more('Switch campaign',ctx.list.map(v=>'<button type="button" class="hc-record" data-hs="campaign" data-id="'+h(v.id)+'"><strong>'+h(v.title)+'</strong><small>'+
      (v.id===draft.id?'Open now':requiresCopy(v)?'Protected version':'Draft')+'</small></button>').join(''));
  }
  function nav(){
    const steps=['hooks','bridge','rehearse'];
    const title=demo()?'CPP preview':copied()?'Protected version':'Clip 1';
    return ctx.head(title,'Script Studio',source().title,ctx.button('all','Campaigns','hc-inverse'))+
      '<nav class="hc-nav" aria-label="Script Studio steps">'+steps.map((s,i)=>choice(s,['Hooks','Bridge','Rehearse'][i],draft.stage===s)).join('')+'</nav>';
  }
  function familiesBar(){
    return '<div class="hc-choice hs-family" role="group" aria-label="Opening style">'+families.map((s,i)=>
      choice('family',s,draft.family===i,'data-i="'+i+'"')).join('')+'</div>';
  }
  function status(){
    return '<div id="hs-message" role="status" tabindex="-1">'+(draft.feedback?'<span>'+h(draft.feedback)+'</span>':'')+
      (undo?.id===draft.id&&!edited()?action('undo','Undo'):'')+'</div>';
  }
  function nextStep(op,title){
    return actions(action(op,title,'hc-primary'),draft.back?action('back','Undo suggestion','hs-link'):'');
  }
  function metric(s){return '<div class="hs-stat">'+h(wordTime(s))+'</div>';}
  function preview(){
    const {work:w,family:i}=draft;
    return '<div class="hs-lead">'+h(w.slots[i].text||'Add an opening')+'</div>'+
      '<p class="hs-prose">'+h(w.intro||'Add the shared bridge')+'</p>'+
      (w.point1?'<p class="hs-prose hs-muted">'+h(w.point1)+'</p>':'')+
      metric(script(w,i))+'<span class="hs-small">Full clip at 150 words per minute</span>';
  }
  function history(){
    const v=source(),perf=globalThis.HeraldPerformance;
    if(!perf)return '';
    const results=perf.rowsFor(v,ctx.logic).filter(r=>r.state==='scored'&&r.kind===draft.family).sort((a,b)=>b.ratio-a.ratio);
    const hit=results[0];
    if(!hit)return '';
    return more('Past result for this style',note(hit.group+' · '+perf.ratioLabel(hit.ratio)+' the median after 72 hours.')+
      '<blockquote>'+h(hit.text)+'</blockquote>'+note('The result belongs to this exact opening. A revised script starts a new draft.'));
  }
  function hookOptions(){
    const {family:f,alt,work:w}=draft;
    const option=(op,suffix,value,i)=>'<button type="button" class="hc-record" data-hs="'+op+'" data-i="'+i+'"><small>'+h(suffix)+'</small><strong>'+h(value)+'</strong></button>';
    const set=Array.from({length:3},(_,j)=>3*f+j);
    return (alt?option('one','Try this '+families[f].toLowerCase()+' opening',alt.hooks[f],f):'')+
      more('Choose a saved opening',set.map(i=>option('pick',lineName(i)+(w.slots[f].index===i?' · Current slot':''),source().campaign.hooks[i]||'Write a new line here',i)).join('')+
        note('Selecting a line changes only this group. The other slots stay in your campaign.'))+history();
  }
  function notesFromBrief(){
    const c=source().campaign;
    const rows=[['Audience',c.audience],['Main point',c.takeaway],['Why people care',c.why],['Your angle',c.add],['What you’d change',c.change],['Where you disagree',c.pushback]];
    return more('Your brief',rows.filter(r=>text(r[1])).map(([name,value])=>'<h3>'+name+'</h3>'+note(value)).join('')||note('Use the campaign brief to add an audience, central question and evidence.'));
  }
  function hookStep(){
    const f=draft.family,slot=draft.work.slots[f];
    return two(pane('Choose three hooks',familiesBar()+field('hook',lineName(slot.index),slot.text,3,role[f])+
      '<div class="hs-inline"><span id="hs-meter" class="hs-stat">'+h(wordTime(slot.text))+'</span>'+action('next','Next hook','hs-link')+'</div>'+
      '<div id="hs-advice">'+hookAdvice()+'</div>'+hookOptions()+
      (draft.alt?actions(action('fresh','Try three fresh hooks')):'')+
      nextStep('toBridge','Shape the bridge')),
      pane('Opening in context','<div id="hs-live">'+preview()+'</div>'+notesFromBrief()+
        more('ⓘ  How the picks work',note('Choose one pain, one outcome and one curiosity hook for the same body. These become the three recording picks when you save. You can still choose a different mix in Hooks.')+
        note('New lines are prepared suggestions for matching drafts. They have no performance rating until you test them.')))+choices());
  }
  function hookAdvice(){
    const {family:i,work:w}=draft;
    const n=words(w.slots[i].text);
    return note(n>18?'Try trimming this to one breath. '+role[i]:role[i]);
  }
  function bridgeStep(){
    const {work:w,alt}=draft;
    const p=introParts();
    const locked=!copied()&&source().campaign.followUp;
    const bridge=pane('From hook to first point',
      '<div class="hs-lead">'+h(w.slots[draft.family].text||'Choose an opening first.')+'</div>'+
      field('intro','Shared spoken bridge',w.intro,5,'Who is this for? How will you help? What will they learn?')+
      '<div class="hs-inline"><span class="hs-stat" id="hs-meter">'+h(wordTime(w.intro))+'</span></div>'+
      actions(alt?action('method','Try a tailored bridge'):'',action('identity','Add my introduction'))+
      more('ⓘ  Make it sound like you',note('Lead with the decision your viewer faces. Show how you’ll walk through it, then get to the example. Two to four sentences are usually enough.')+
        note('Optional spoken line · '+identity)+note('Keep credentials on screen if you use them. Check your title and designations with your firm.'))+
      (p?more('Also edit the YouTube bridge',note('Only the second paragraph will change. The opening and the rest of the episode stay intact.')+
        '<div class="hs-lead">'+h(p.opening)+'</div>'+field('episode','Second paragraph',w.episodeIntro??p.intro,6)+
        actions(action('episodeUse','Use clip bridge'),action('episodeReset','Keep original','hs-link'))):'')+
      nextStep('toRead','Rehearse the script'));
    const body=pane('One shared body',note('Give each point an example and let the next question lead into the following point.')+
      parts.slice(1).map((k,i)=>field(k,labels[i+1],w[k],i===3?3:4,['What changes for the viewer?','Show the trade-off.','Bring it back to their decision.','One action the viewer can take.'][i],k==='cta'&&locked?'readonly':'')).join('')+
      (locked?note('The call to action is linked to your resource. Edit it in Lead follow-up.'):copied()&&source().campaign.followUp?note('The previous keyword stays with the original. Choose a fresh ending for this draft.'):'')+
      notesFromBrief());
    return two(bridge,body);
  }
  function problems(){
    const w=draft.work,report=inspect(w,source());
    if(w.episodeIntro!==undefined&&!text(w.episodeIntro))report.errors.push('Finish the YouTube bridge or keep the original.');
    const offer=source().campaign.followUp;
    if(copied()&&offer?.keyword&&key(w.cta).split(' ').includes(key(offer.keyword)))report.errors.push('Leave the original keyword with its campaign. Write another ending.');
    return report;
  }
  function timing(){
    const {family:f,work:w,timings}=draft;
    const s=script(w,f),t=timings[f];
    return metric(s)+note('Estimated at 150 words per minute.')+
      (t?'<p class="hs-measured">'+h('Your read · '+t+' sec · '+Math.round(60*words(s)/t)+' words per minute')+'</p>':'')+
      actions(action('timer',draft.started!=null?'Finish read':t?'Time another read':'Time my read',draft.started!=null?'hc-primary':''),
        action('copy','Copy script','hs-link'))+
      (draft.started!=null?note('Timing now. Tap Finish read after the last line. No audio is captured.'):'');
  }
  function checks(){
    const {errors,tips}=problems(),v=source();
    const lines=[...draft.work.slots.map(s=>s.text),...parts.map(k=>draft.work[k]),draft.work.episodeIntro||''].join(' ');
    const figures=[...new Set(lines.match(/(?:\$\s*)?\d+(?:[,.]\d+)*%?/g)||[])];
    const actionsHere=errors.length?actions(action('fix','Edit missing lines','hc-primary')):actions(action('review','Review changes','hc-primary'));
    return pane('Before recording',
      (errors.length?list(errors):'<p class="hs-ready">Three distinct hooks, one bridge, three points and one closing action.</p>')+
      (figures.length?'<h3>Figures to check</h3><p class="hs-digits">'+h(figures.join(' · '))+'</p>':'')+
      more('Evidence and sources',note(v.campaign.evidence||'Add evidence in your campaign brief.')+
        '<div class="hc-creators">'+ctx.sources(v.campaign)+'</div>')+
      (tips.length?more('Editing notes · '+tips.length,list(tips),true):'')+
      note('Read each opening into the same body. Check the claims against your sources. Firm review is separate.')+
      actionsHere);
  }
  function readStep(){
    const {work:w,family:i}=draft;
    return two(pane('Read it aloud',familiesBar()+'<div id="hs-timing">'+timing()+'</div>'+
      '<div class="hs-sheet" id="hs-script" tabindex="0">'+h(script(w,i)||'Add your first line to start rehearsing.')+'</div>'+
      '<div id="hs-end">'+(draft.started==null?'':action('finish','Finish read','hc-primary'))+'</div>'+
      actions(action('next','Read next hook'),action('editBody','Edit body','hs-link'))+
      (w.episodeIntro!==undefined?more('YouTube opening',note(introParts().opening)+note(w.episodeIntro)):'')+
      more('Compare openings',w.slots.map((s,f)=>'<h3>'+h(families[f])+'</h3><p>'+h(s.text)+'</p>'+metric(script(w,f))).join(''))),
      checks()+(!demo()&&!edited()&&!changes().length?goToCampaign():''));
  }
  function changes(){
    const {work:w,v}=draft,c=v.campaign,rows=[];
    const add=(label,before,after)=>{if((before??'')!==(after??''))rows.push({label,before:before||'Blank',after:after||'Blank'});};
    w.slots.forEach(s=>add(lineName(s.index),c.hooks[s.index],s.text));
    const picks=c.picks.slice().sort((a,b)=>a-b).map(lineName).join(', ');
    add('Recording order',picks,w.slots.map(s=>lineName(s.index)).join(', '));
    parts.forEach((k,i)=>add(labels[i],c[k],w[k]));
    if(w.episodeIntro!==undefined)add('YouTube paragraph 2',introParts()?.intro,w.episodeIntro);
    return rows;
  }
  function goToCampaign(){
    return actions(action('reader','Recording reader','hc-primary'),action('firm','Firm review'));
  }
  function confirmView(){
    const diff=changes(),newVersion=copied(),create=demo()||newVersion;
    const caption=demo()?'Save this sample as an editable campaign in the Script Vault.':
      newVersion?'This version has a production, review or results history. Your edits will go into a new draft with no approval, dates, recorded takes, keyword or results. The original stays intact.':
      'Save these changes in the current draft. The other six opening slots, second clip, captions and planned dates stay in place.';
    const details=diff.map((item,i)=>more(item.label,'<div class="hs-diff"><div><h3>Current</h3><p class="hs-prose">'+h(item.before)+'</p></div><div><h3>Proposed</h3><p class="hs-prose">'+h(item.after)+'</p></div></div>',i===0)).join('');
    return '<section id="hs-confirm" class="hc-box" tabindex="-1"><h2>Review changes</h2>'+
      (diff.length||demo()?note(caption)+details+note('Saving a draft does not record approval or publish anything.')+
        actions(action('save',create?'Save new draft':'Save changes','hc-primary'),action('cancel','Keep editing')):
        note('The selected lines already match the saved campaign.')+goToCampaign()+actions(action('cancel','Keep editing','hs-link')))+
      '</section>';
  }
  function render(){
    const body=draft.stage==='confirm'?confirmView():draft.stage==='bridge'?bridgeStep():draft.stage==='rehearse'?readStep():hookStep();
    const help=demo()?'Sample · Nothing saved yet':copied()?'Your original stays intact. Changes save as a new draft.':'Changes stay in this tab until you review and save.';
    return nav()+status()+body+'<div class="hs-foot">'+note(help)+(edited()?action('reset','Discard preview','hs-link'):'')+'</div>';
  }
  function draw(target){
    root().innerHTML=render();
    if(target==='top'){
      window.scrollTo({top:0,behavior:'instant'});
      root().querySelector('h1')?.focus({preventScroll:true});
      return;
    }
    const el=target&&root().querySelector(target);
    if(el){
      el.focus({preventScroll:true});
      el.scrollIntoView({behavior:'instant',block:'start'});
    }
  }
  function show(stage,target='top'){
    draft.stage=stage;draft.started=null;draft.feedback='';
    draw(target);
  }
  function view(config){
    ctx=config;
    const selected=ctx.list.find(v=>v.id===requestId)||ctx.list.find(v=>!requiresCopy(v))||ctx.list[0]||ctx.sample;
    draft=openDraft(selected);
    requestId=draft.id;
    return '<div id="hc"><div id="hs">'+render()+'</div></div>';
  }
  function validSource(){
    if(!ctx.current())throw Error('A newer Herald record is available. Reload this page before saving.');
    if(!demo()){
      const current=ctx.videos.find(v=>v.id===draft.id);
      if(!current||serial(current)!==draft.version)throw Error('This campaign changed. Reopen it before saving.');
    }
  }
  function replace(records){
    const prior=ctx.videos.slice();
    ctx.videos.splice(0,ctx.videos.length,...records);
    try{if(ctx.save())return;}catch{/* Restore in-memory records too if the browser refused the write. */}
    ctx.videos.splice(0,ctx.videos.length,...prior);
    throw Error('Could not save this change. The last saved script is still in place.');
  }
  function commit(){
    if(draft.stage!=='confirm')return;
    validSource();
    const {errors}=problems();
    if(errors.length)throw Error(errors[0]);
    if(!changes().length&&!demo())return;
    const separate=copied(),create=demo()||separate,prev=source();
    const candidate=apply(separate?fork(prev,ctx.create):prev,draft.work);
    const before=ctx.videos.slice(),after=before.slice();
    if(create){
      if(after.length>=1000||after.some(v=>v.id===candidate.id))throw Error('Could not add a draft to the Vault.');
      after.push(candidate);
    }else after[after.findIndex(v=>v.id===draft.id)]=candidate;
    // Match the maximum transferable Herald record size, including all of the other dashboard fields.
    if(!ctx.fits(after))throw Error('This change would exceed the Herald backup limit. Shorten the text before saving.');
    replace(after);
    undo={id:candidate.id,before,after:serial(after),previous:draft.id};
    sessions.delete(draft.id);
    requestId=candidate.id;
    ctx.list=ctx.campaigns();
    draft=openDraft(candidate);
    draft.stage='rehearse';
    draft.feedback=create?'New draft saved.':'Changes saved to your draft.';
    draw('#hs-message');
  }
  function restore(){
    if(!undo||undo.id!==draft.id||edited())return;
    validSource();
    if(undo.after!==serial(ctx.videos))throw Error('A campaign changed after this save. Later edits have been kept.');
    replace(undo.before);
    sessions.delete(undo.id);
    requestId=undo.previous;undo=null;
    ctx.list=ctx.campaigns();
    draft=openDraft(ctx.list.find(v=>v.id===requestId)||ctx.sample);
    draft.feedback='Your previous script has been restored.';
    draw('#hs-message');
  }
  function stage(fn,feedback='',target=null){
    const before=clone(draft.work);
    fn(draft.work);
    if(serial(before)!==serial(draft.work))draft.back=before;
    draft.feedback=feedback;draft.timings=[null,null,null];draft.started=null;
    draw(target|| (feedback?'#hs-message':null));
  }
  function readTimer(){
    if(draft.started==null){draft.timings[draft.family]=null;draft.started=performance.now();}
    else{
      const elapsed=Math.round((performance.now()-draft.started)/1000);
      if(elapsed>=1)draft.timings[draft.family]=elapsed;
      draft.started=null;
    }
    root().querySelector('#hs-timing').innerHTML=timing();
    root().querySelector('#hs-end').innerHTML=draft.started==null?'':action('finish','Finish read','hc-primary');
    const button=root().querySelector('[data-hs=timer]');
    button.focus({preventScroll:true});
    if(draft.started==null)root().querySelector('#hs-timing').scrollIntoView({block:'start',behavior:'instant'});
  }
  function handle(btn){
    const op=btn.dataset.hs,i=Number(btn.dataset.i),d=draft,f=d.family;
    switch(op){
      case 'campaign':
        requestId=btn.dataset.id;
        draft=openDraft(ctx.list.find(v=>v.id===requestId));return show('hooks');
      case 'family':case 'next':
        d.family=op==='family'?i:(f+1)%3;d.started=null;d.feedback='';
        return draw('[data-hs=family][data-i="'+d.family+'"]');
      case 'hooks':case 'bridge':case 'rehearse':return show(op);
      case 'toBridge':return show('bridge');
      case 'toRead':return show('rehearse');
      case 'editBody':return show('bridge','#hs-point1');
      case 'fix':{
        const w=d.work,bad=w.slots.findIndex((s,i)=>!key(s.text)||/[\r\n]/.test(text(s.text))||w.slots.slice(0,i).some(t=>key(s.text)===key(t.text)));
        if(bad!==-1){d.family=bad;return show('hooks','#hs-hook');}
        const part=parts.find(k=>!key(w[k]));
        const target=part|| (w.episodeIntro!==undefined&&!text(w.episodeIntro)?'episode':'cta');
        if(target==='episode'){show('bridge');root().querySelector('#hs-episode').closest('details').open=true;return root().querySelector('#hs-episode').focus();}
        return show('bridge','#hs-'+target);
      }
      case 'one':return stage(w=>{w.slots[f].text=d.alt.hooks[f];},'Opening staged. The saved line stays intact.');
      case 'fresh':
        d.family=0;return stage(w=>w.slots.forEach((slot,j)=>{slot.text=d.alt.hooks[j];}),'Three new openings staged. Try each with the same bridge.');
      case 'pick':return stage(w=>{w.slots[f]={index:i,text:source().campaign.hooks[i]||''};},'Selected '+lineName(i)+'.');
      case 'method':return stage(w=>{w.intro=(text(w.intro).startsWith(identity)?identity+' ':'')+d.alt.bridge;},'Bridge staged for all three openings.');
      case 'identity':
        if(/\bquinton\b/i.test(d.work.intro))throw Error('Your name is already in this bridge.');
        return stage(w=>{w.intro=[identity,text(w.intro)].filter(Boolean).join(' ');},'Introduction added. Check your title before recording.');
      case 'episodeUse':case 'episodeReset':{
        const field=root().querySelector('#hs-episode');
        field.value=op==='episodeUse'?d.work.intro:introParts().intro;
        field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();return;
      }
      case 'back':if(d.back){d.work=d.back;d.back=null;d.feedback='Previous wording restored.';d.timings=[null,null,null];draw('#hs-message');}return;
      case 'reset':d.back=clone(d.work);d.work=clone(d.initial);d.timings=[null,null,null];return show('hooks');
      case 'copy':return ctx.copy(script(d.work,f),'Rehearsal script copied.');
      case 'finish':case 'timer':return readTimer();
      case 'review':return show('confirm','#hs-confirm');
      case 'cancel':return show('rehearse');
      case 'save':return commit();
      case 'undo':return restore();
      case 'reader':return ctx.reader(source());
      case 'firm':return ctx.visit(source(),3);
    }
  }
  document.addEventListener('click',event=>{
    const btn=event.target.closest?.('#hs [data-hs]');
    if(!btn||!draft||btn.disabled)return;
    try{handle(btn);}catch(error){draft.feedback=error.message;draw('#hs-message');}
  });
  document.addEventListener('input',event=>{
    const el=event.target,k=el.dataset?.studioField;
    if(!k||!draft||!root()?.contains(el))return;
    const w=draft.work;
    if(k==='hook')w.slots[draft.family].text=el.value;
    else if(k==='episode'){
      if(el.value===introParts().intro)delete w.episodeIntro;
      else w.episodeIntro=el.value;
    }else if(parts.includes(k))w[k]=el.value;else return;
    draft.feedback='';draft.timings=[null,null,null];
    root().querySelector('#hs-message').innerHTML='';
    // Undo only the last suggestion. Manual edits made since then always win.
    if(draft.back){
      if(k==='hook')draft.back.slots[draft.family]=clone(w.slots[draft.family]);
      else if(k==='episode'){
        if(w.episodeIntro===undefined)delete draft.back.episodeIntro;
        else draft.back.episodeIntro=w.episodeIntro;
      }else draft.back[k]=w[k];
      if(serial(draft.back)===serial(w)){
        draft.back=null;
        root().querySelector('[data-hs=back]')?.remove();
      }
    }
    if(k==='hook'||k==='intro')root().querySelector('#hs-meter').textContent=wordTime(el.value);
    if(k==='hook'){
      root().querySelector('#hs-live').innerHTML=preview();
      root().querySelector('#hs-advice').innerHTML=hookAdvice();
    }
    const footer=root().querySelector('.hs-foot');
    if(!edited())footer.querySelector('[data-hs=reset]')?.remove();
    if(edited()&&!footer.querySelector('[data-hs=reset]'))footer.insertAdjacentHTML('beforeend',action('reset','Discard preview','hs-link'));
  });
  Object.assign(api,{view,select(id){requestId=id||'';}});
})();

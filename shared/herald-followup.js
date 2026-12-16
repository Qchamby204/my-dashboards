/* Resource offers and anonymous campaign counts. Contact records stay in the approved CRM. */
(()=>{
  'use strict';
  const trim=s=>String(s??'').trim();
  const normalize=o=>({keyword:trim(o?.keyword).toUpperCase(),resource:trim(o?.resource),delivery:trim(o?.delivery)});
  function suggestion(c){
    if(c.followUp)return normalize(c.followUp);
    const map=c.pilot&&(!c.resource||c.resource==='Retirement Income Map');
    return {keyword:map?'CPPMAP':'',resource:c.resource||(map?'Retirement Income Map':''),delivery:map?globalThis.HeraldMap?.text||'':''};
  }
  function problem(offer,others=[]){
    const {keyword,resource,delivery}=normalize(offer);
    if(!/^(?=.*[A-Z])[A-Z0-9]{5,24}$/.test(keyword))return 'Choose 5 to 24 letters or digits, including at least one letter. Use one word.';
    if(/^(EMAIL|THANKS|THANKYOU|PLEASE|INTERESTED|GUIDE|RETIREMENT|MONEY|INCOME|CHECKLIST|GREAT|SENDME|RESOURCE|FOLLOW|HELLO|COMMENT|LINKS|PENSION|TAXES)$/.test(keyword))return 'Choose a less common word so a casual comment won’t trigger a reply.';
    if(others.some(v=>normalize(v.campaign?.followUp).keyword===keyword))return 'Another campaign uses this keyword. Choose a different one.';
    if(!resource||resource.length>80)return 'Give the resource a name of up to 80 characters.';
    if(!delivery||delivery.length>900)return 'Add the resource text or an approved HTTPS link, up to 900 characters.';
    if(/@|mailto:/i.test(resource+delivery))return 'Remove contact details. Keep email addresses and handles in the approved channel.';
    if(/\b(?:javascript|vbscript|data|file):/i.test(resource+' '+delivery)||/(?:\b[a-z][a-z0-9+.-]*:\/\/|\bwww\.)/i.test(delivery.replace(/https:\/\/[^\s]+/gi,''))||/https?:\/\//i.test(resource))return 'Use an HTTPS link in the delivery field only.';
    for(const link of delivery.match(/https:\/\/\S*/gi)||[]){
      try{const u=new URL(link);if(!u.hostname.includes('.')||u.username||u.password)throw Error();}
      catch{return 'Check the full HTTPS link before applying.';}
    }
    return '';
  }
  const matches=(keyword,comment)=>!!trim(keyword)&&trim(keyword).toUpperCase()===trim(comment).toUpperCase();
  function messages(offer){
    const {keyword,resource,delivery}=normalize(offer);
    return {
      cta:'Comment “'+keyword+'” and I’ll message you about the '+resource+'.',
      ask:'Thanks for your interest. Would you like me to send you the '+resource+' here? Reply YES or NO.',
      email:'What email address should I use to record your request? Please reply privately. I’ll send the resource here. This won’t sign you up for updates.',
      retry:'Could you check the email address and send it again in this private chat?',
      delivery,
      invite:'Would you like an invitation to sign up for occasional email updates? You can skip this and keep the resource.',
      next:'What question came up as you went through the '+resource+'? If you’d like to talk it through, I can send you a time to meet.'
    };
  }
  const labels={cta:'Clip 1',ask:'Confirm the request',email:'After a yes',retry:'If the address is incomplete',delivery:'Deliver in the DM',invite:'Optional email invitation',next:'If they ask to talk'};
  const signature=o=>JSON.stringify([normalize(o),messages(o)]);
  const packet=o=>'Resource request · exact keyword '+normalize(o).keyword+'\n\n'+
    Object.entries(messages(o)).map(([key,value])=>labels[key]+'\n'+value).join('\n\n')+
    '\n\nStop on NO or silence. Record permission for ongoing email separately through the approved sign-up process.';
  const linked=c=>!!c.followUp&&!problem(c.followUp)&&c.resource===c.followUp.resource&&c.cta===messages(c.followUp).cta;
  const tested=c=>linked(c)&&!!c.followTest?.day&&c.followTest.signature===signature(c.followUp);
  function apply(c,o){
    const data=normalize(o);
    if(problem(data))return false;
    const old=c.followUp;
    const originalCta=old&&c.cta===messages(old).cta?old.originalCta:c.cta;
    const originalResource=old&&c.resource===old.resource?old.originalResource:c.resource;
    c.followUp={...data,originalCta,originalResource};
    c.cta=messages(data).cta;
    c.resource=data.resource;
    delete c.followTest;
    return true;
  }
  function detach(c){
    const o=c.followUp;
    if(!o)return;
    if(c.cta===messages(o).cta)c.cta=o.originalCta;
    if(c.resource===o.resource)c.resource=o.originalResource;
    delete c.followUp;
    delete c.followTest;
  }
  const names={total0:'Requests',confirmed:'Confirmed requests',addresses:'Valid emails',delivered:'Resources delivered',optins:'Email sign-ups',total1:'Qualified conversations',handled:'Follow-ups logged',total2:'Meetings booked',total3:'New households'};
  const raw=(c,k)=>k.startsWith('total')?c[k]:c.followCounts?.[k];
  const n=s=>/^\d+$/.test(trim(s))&&Number.isSafeInteger(+s)?+s:null;
  function totals(c){
    const issues=[],counts={};
    for(const k of Object.keys(names)){
      const s=raw(c,k);
      counts[k]=n(s);
      if(trim(s)&&counts[k]===null)issues.push('Check the count for '+names[k].toLowerCase()+'.');
    }
    // Optional sign-ups and qualified conversations are different paths.
    for(const path of [['total0','confirmed','addresses','delivered','optins'],['total0','total1','total2','total3'],['total1','handled']]){
      let prior='';
      for(const k of path){
        if(counts[k]===null)continue;
        if(prior&&counts[k]>counts[prior])issues.push(names[k]+' exceed '+names[prior].toLowerCase()+'.');
        prior=k;
      }
    }
    const {total0,total1,delivered,handled}=counts;
    const pending=total1!=null&&handled!=null&&handled<=total1?total1-handled:null;
    const deliveredRate=total0>0&&delivered!=null&&delivered<=total0?delivered/total0:null;
    return {pending,deliveredRate,issues};
  }
  const api={suggestion,problem,matches,messages,signature,packet,linked,tested,apply,detach,totals};
  globalThis.HeraldFollowup=api;
  if(typeof document==='undefined')return;

  let id='',tab='offer',step='ready',ctx,draft,selected,record;
  const $=s=>document.querySelector('#hf '+s);
  const h=x=>ctx.html(x);
  const btn=(act,text,primary=false,extra='')=>'<button type="button" class="hc-btn'+(primary?' hc-primary':'')+'" data-hf="'+act+'" '+extra+'>'+h(text)+'</button>';
  const columns=(one,two)=>'<div class="hc-columns"><div>'+one+'</div><div>'+two+'</div></div>';
  const select=(videoId,section='offer')=>{
    id=videoId;tab=section;step='ready';draft=null;record=null;
  };
  const conflict=()=>problem(draft,ctx.videos.filter(v=>v!==selected));
  const saved=()=>linked(record)&&!conflict()&&signature(record.followUp)===signature(draft);
  const iconInfo=(label,body)=>ctx.disclosure('ⓘ  '+label,body);
  const status=()=>!saved()?'Draft preview':!ctx.approved(selected)?'Firm review needed':!tested(record)?'Second account test needed':'Review and test recorded';
  function input(k,label,extra=''){
    const attrs='id="hf-'+k+'" data-hf-field="'+k+'" autocomplete="off" '+extra;
    return '<label class="hc-field"><span>'+label+'</span>'+(k==='delivery'?'<textarea rows="6" '+attrs+'>'+h(draft[k])+'</textarea>':'<input '+attrs+' value="'+h(draft[k])+'">')+'</label>';
  }
  function setup(){
    const {box,note,actions}=ctx;
    return columns(box('Clip 1 offer',
      '<div class="hf-preview" id="hf-preview" aria-live="polite">'+preview()+'</div>'+
      input('keyword','Comment keyword','maxlength="24" spellcheck="false" placeholder="One distinctive word"')+
      input('resource','Resource name','maxlength="80"')+
      input('delivery','Resource text or approved HTTPS link','maxlength="900" placeholder="Paste the blank resource here. Leave out personal details."')+
      '<div id="hf-apply">'+applyTools()+'</div>'),
      box('Private replies','<div id="hf-replies">'+replies()+'</div>')+
      box('Campaign review',note('The review pack includes the applied offer, each reply and the resource. Check the channel and the wording with your firm before use.')+
      actions(ctx.button('openReview','Open review','','data-vid="'+h(id)+'"'))));
  }
  function preview(){
    const sheet=normalize(draft).delivery===globalThis.HeraldMap?.text&&normalize(draft).resource==='Retirement Income Map';
    return '<strong>'+status()+'</strong><p>'+h(conflict()?'Choose a keyword and resource to preview your closing line.':messages(draft).cta)+'</p>'+(sheet?ctx.actions(btn('preview','Preview worksheet')):'');
  }
  function applyTools(){
    const {note,actions}=ctx,error=conflict(),isSaved=saved();
    return (error?'<p class="hf-problem" role="alert">'+h(error)+'</p>':'')+
      (isSaved?note('Applied to Clip 1. All selected openings share this ending.'):
        note('Applying replaces the spoken ending for every Clip 1 variant and resets its review and test. Other scripts stay as written.')+
        (record.live?.[0]||Object.values(record.trials||{}).some(t=>t.posted)?note('This clip has a publication history. Only the working script will change.'):'')+
        (record.cta?iconInfo('Current ending',note(record.cta)):''))+
      actions(isSaved?btn('practise','Practise replies',true):btn('apply','Apply to Clip 1',true,error?'disabled':''),
        record.followUp?btn('detach','Remove offer'):'')+
      (record.followUp?note('Removing the offer restores the previous ending unless you changed it separately. Your counts stay in place.'):'');
  }
  function replies(){
    const {note,actions}=ctx;
    if(conflict())return note('Complete the offer to see the messages. Never paste real contact details here.');
    return note('Copy replies into an approved channel. Stop on NO or no reply. Herald never sends messages.')+
      Object.entries(messages(draft)).filter(([k])=>k!=='cta').map(([k,t],i)=>
        '<div class="hf-reply"><div><strong>'+h(labels[k])+'</strong>'+btn('copy','Copy',false,'data-key="'+k+'" aria-label="Copy · '+h(labels[k])+'"')+'</div>'+
        (k==='delivery'?ctx.disclosure('Read resource','<p class="hf-text">'+h(t)+'</p>'):'<p>'+h(t)+'</p>')+'</div>').join('')+
      actions(btn('copy','Copy full sequence',false,'data-key="packet"'));
  }
  function practice(){
    const {box,note,actions}=ctx;
    return columns(box('Try a conversation',note('Simulation only. Nothing is sent, saved or counted.')+
      '<div id="hf-chat" aria-live="polite">'+chat()+'</div>'),
      box('Second account test',note('Test the actual channel from another account before publishing. Practice does not count.')+
        '<ol class="hf-list"><li>Check the exact keyword and a near miss.</li><li>Try NO, then YES and an invalid address. Use a test inbox you control.</li><li>Verify delivery in the DM. Decline updates and check that no subscription was added.</li></ol>'+
        (!saved()?note('Apply your offer first.')+actions(btn('offer','View offer')):
         !ctx.approved(selected)?note('Record your firm’s review before the live test.')+actions(ctx.button('openReview','Open review','','data-vid="'+h(id)+'"')):
         tested(record)?note('Test recorded on '+record.followTest.day+'.')+actions(btn('clear','Clear test')):
         actions(btn('verify','I tested this from a second account',true))))+
      handoff());
  }
  function chat(){
    const {note,actions}=ctx;
    const error=conflict();
    if(error)return note(error)+actions(btn('offer','Edit offer'));
    const m=messages(draft),key=normalize(draft).keyword;
    const bubble=(text,reader=false)=>'<div class="hf-bubble'+(reader?' hf-reader':'')+'"><strong>'+(reader?'Viewer':'You')+'</strong><div>'+h(text)+'</div></div>';
    const restart=()=>actions(btn('restart','Start again'));
    if(step==='ready')return actions(btn('start','Comment '+key,true),btn('near','Try a near miss'));
    if(step==='near')return bubble(key+'?',true)+note('No match. Reply only when the whole comment matches the keyword, ignoring case and outer spaces.')+restart();
    let s=bubble(key,true)+bubble(m.ask);
    if(step==='asked')return s+actions(btn('yes','Yes',true),btn('no','No'));
    if(step==='declined')return s+bubble('No',true)+note('Stop here. No address requested and no email subscription.')+restart();
    s+=bubble('Yes',true)+bubble(m.email);
    if(step==='retry')s+=bubble('Incomplete address',true)+bubble(m.retry);
    if(['email','retry'].includes(step))return s+actions(btn('valid','Valid email',true),btn('invalid','Invalid email'));
    s+=bubble('Valid address supplied privately',true)+ctx.disclosure('Resource delivered in the DM','<p class="hf-text">'+h(m.delivery)+'</p>')+bubble(m.invite);
    if(step==='permission')return s+actions(btn('consent','Send invitation',true),btn('skip','Skip updates'));
    return s+bubble(step==='optin'?'Yes, send an invitation.':'No updates, thanks.',true)+
      '<div class="hf-preview"><strong>Resource delivered</strong><p>'+h(step==='optin'?'Use the approved sign-up form. Count a sign-up only after consent is confirmed.':'Record the request only. Leave the person off the mailing list.')+'</p></div>'+restart();
  }
  function handoff(){
    const {box,note,actions}=ctx;
    return box('In Salesforce',note('Match an existing record first. Log the request, delivery and permission in your approved system. Keep names, messages and addresses there.')+
      note('If a conversation qualifies, assign an owner and a follow-up date. Record a sign-up only when the separate opt-in is complete.')+
      actions(btn('copy','Copy task outline',false,'data-key="task"')));
  }
  function task(){
    return [selected.title+' · Clip 1',record.followUp?'Keyword '+record.followUp.keyword+' · '+record.followUp.resource:'',
      'Check existing contact and duplicate requests. Log channel, date and resource delivery.',
      'Record the permission decision and evidence separately. Confirm opt-in before adding to any email list.',
      'If qualified, assign the owner, next action and due date. Record the outcome in Salesforce.'].filter(Boolean).join('\n');
  }
  function report(){
    const {pending,deliveredRate,issues}=totals(record);
    return '<div class="hf-summary"><div><strong>'+(deliveredRate==null?'–':(deliveredRate*100).toLocaleString('en-CA',{maximumFractionDigits:1})+'%')+'</strong><span>Requests delivered</span></div>'+
      '<div><strong>'+(pending??'–')+'</strong><span>Follow-ups left</span></div></div>'+
      issues.map(msg=>'<p class="hf-problem">'+h(msg)+'</p>').join('')+
      (pending>0?ctx.note('Review '+pending+' qualified '+(pending===1?'conversation':'conversations')+' in Salesforce. Assign the next step there.'):'');
  }
  function track(){
    const {box,note,pair,actions}=ctx;
    const count=k=>'<label class="hc-field"><span>'+names[k]+'</span><input data-hf-count="'+k+'" inputmode="numeric" maxlength="9" autocomplete="off" placeholder="–" value="'+h(raw(record,k))+'"></label>';
    return columns(
      box('Resource requests',note('Enter campaign totals. Leave unknowns blank. Use zero only when confirmed.')+
        pair(...['total0','confirmed','addresses','delivered'].map(count))+count('optins')+
        iconInfo('What to count',note('Count each person once per stage, across all versions. Count an email sign-up only after separate permission is confirmed. No contact details go in Herald.')))+
      box('Business results',pair(...['total1','handled','total2','total3'].map(count))+
        note('Requests, qualified conversations, meetings and households also appear in Results and Metrics.')),
      box('Next steps','<div id="hf-report" aria-live="polite">'+report()+'</div>'+
        '<label class="hc-field"><span>Review Salesforce on</span><input type="date" id="hf-day" value="'+h(record.followDay)+'"></label>'+
        '<div id="hf-schedule">'+schedule()+'</div>'+
        actions(ctx.button('report','View results','','data-vid="'+h(id)+'"')))+handoff());
  }
  function schedule(){
    return record.followDay?ctx.note(record.followDay<=ctx.today()?'Due for review in Salesforce.':'Herald will flag this campaign on that date.')+ctx.actions(btn('done','Reviewed · clear date')):ctx.note('Pick a day to add this check to your campaign queue.');
  }
  const tabs={offer:'Offer',practice:'Practice',track:'Track'};
  function content(){
    const {head,button,option,actions}=ctx;
    const chooser=ctx.videos.length>1?'<label class="hc-field hf-chooser"><span>Campaign</span><select id="hf-campaign">'+ctx.videos.map(v=>option(v.id,v.title,id)).join('')+'</select></label>':'';
    return head('Campaign studio','Lead follow-up',chooser?'':selected.title,button('all','Campaigns','hc-inverse'))+
      '<nav class="hc-nav" aria-label="Lead follow-up">'+Object.entries(tabs).map(([k,t])=>'<button type="button" class="hc-btn" data-hf-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</nav>'+
      chooser+'<div id="hf-notice" role="status"></div>'+
      ({offer:setup,practice,track})[tab]()+
      actions(button('select','Back to campaign','','data-vid="'+h(id)+'"'));
  }
  function view(config){
    ctx=config;
    selected=ctx.videos.find(v=>v.id===id)||ctx.videos.find(v=>v.campaign.pilot)||ctx.videos[0];
    if(!selected)return '<div id="hc"><div id="hf">'+ctx.head('Campaign studio','Lead follow-up','Start a campaign to try a keyword and preview a resource.',ctx.button('all','Campaigns','hc-inverse'))+
      ctx.box('Try the CPP pilot',ctx.note('Add the sample campaign to your Vault. Preview the Retirement Income Map and practise a reply before changing the script.')+
      ctx.actions(ctx.button('followPilot','Start CPP pilot','hc-primary')))+'</div></div>';
    if(record!==selected.campaign||!draft){
      id=selected.id;record=selected.campaign;draft=suggestion(record);step='ready';
    }
    return '<div id="hc"><div id="hf">'+content()+'</div></div>';
  }
  function refresh(focusTab=true){
    const root=document.getElementById('hf');
    root.innerHTML=content();
    if(focusTab){
      const active=$('[data-hf-tab="'+tab+'"]');
      active.scrollIntoView({block:'start',behavior:'instant'});
      active.focus({preventScroll:true});
    }
  }
  function persist(){
    const ok=ctx.save();
    if(!ok)$('#hf-notice').textContent='Could not save. Keep this page open and retry.';
    return ok;
  }
  function editOffer(fn,feedback){
    const before={...record},status=selected.status;
    fn();
    ctx.invalidate(selected);
    if(!persist()){
      for(const k of Object.keys(record))if(!(k in before))delete record[k];
      Object.assign(record,before);selected.status=status;
      $('#hf-notice').textContent='Offer change cancelled. Resolve the save issue, then try the change again.';
      $('#hf-notice').scrollIntoView({block:'center',behavior:'instant'});
      return;
    }
    draft=suggestion(record);step='ready';
    refresh();
    $('#hf-notice').textContent=feedback;
  }
  document.addEventListener('input',e=>{
    const el=e.target;
    if(!el.closest?.('#hf'))return;
    const {hfField:k,hfCount:key}=el.dataset;
    if(k){
      draft[k]=el.value;step='ready';
      $('#hf-notice').textContent='';
      $('#hf-preview').innerHTML=preview();
      $('#hf-apply').innerHTML=applyTools();
      $('#hf-replies').innerHTML=replies();
    }else if(key&&Object.hasOwn(names,key)){
      if(el.value&&!/^[0-9]{1,9}$/.test(el.value)){
        el.value=raw(record,key)??'';
        $('#hf-notice').textContent='Enter whole counts only.';
        return;
      }
      if(key.startsWith('total'))record[key]=el.value;
      else (record.followCounts??={})[key]=el.value;
      if(persist())$('#hf-notice').textContent='';
      $('#hf-report').innerHTML=report();
    }
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='hf-campaign'){
      select(e.target.value,tab);
      ctx.render();
    }else if(e.target.id==='hf-day'){
      record.followDay=e.target.value;
      if(persist())$('#hf-schedule').innerHTML=schedule();
    }
  });
  document.addEventListener('click',e=>{
    const node=e.target.closest?.('#hf [data-hf],#hf [data-hf-tab]');
    if(!node)return;
    const {hf:act,hfTab:section,key}=node.dataset;
    if(section||act==='practise'||act==='offer'){
      tab=section||(act==='practise'?'practice':'offer');
      return refresh();
    }
    switch(act){
      case 'preview':return globalThis.HeraldMap.preview();
      case 'copy':return ctx.copy(key==='task'?task():key==='packet'?packet(draft):messages(draft)[key],'Copied.');
      case 'apply':
        if(!conflict()&&!saved())editOffer(()=>apply(record,draft),'Clip 1 updated. Review the new version before sharing.');
        return;
      case 'detach':return editOffer(()=>detach(record),'Offer removed. Check the ending in Scripts.');
      case 'verify':
        if(saved()&&ctx.approved(selected))editOffer(()=>{record.followTest={day:ctx.today(),signature:signature(record.followUp)};},'Second account test recorded.');
        return;
      case 'clear':return editOffer(()=>{delete record.followTest;},'Test cleared.');
      case 'done':
        record.followDay='';
        if(persist()){$('#hf-day').value='';$('#hf-schedule').innerHTML=schedule();$('#hf-day').focus();}
        return;
    }
    const comment=normalize(draft).keyword+(act==='near'?'?':'');
    const match=matches(draft.keyword,comment)?'asked':'near';
    const next=({start:match,near:match,yes:'email',no:'declined',invalid:'retry',valid:'permission',consent:'optin',skip:'declinedUpdates',restart:'ready'})[act];
    if(next){
      step=next;
      $('#hf-chat').innerHTML=chat();
      const first=$('#hf-chat [data-hf]');
      first?.focus({preventScroll:true});
      first?.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  });
  Object.assign(api,{view,select});
})();

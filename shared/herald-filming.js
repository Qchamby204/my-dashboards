/* Guided filming is a view of the existing take list. A rehearsal never updates it. */
(()=>{
  'use strict';
  const limit=20*60;
  const text=s=>String(s??'').trim();
  const timing=(count,pace)=>Math.ceil(count*60/pace);
  const keys={episode:'YouTube episode',body:'Clip 1 · Shared body',cta:'Clip 1 · Call to action',second:'Clip 2'};
  const names=['Pain','Outcome','Curiosity'];
  const isCampaign=v=>v?.campaign?.schema===1;
  const words=s=>text(s).split(/\s+/).filter(Boolean).length;
  const tick=({elapsed=0,started},now)=>elapsed+(started==null?0:Math.max(0,now-started));
  function plan(v,logic,{scope='all',pace=150}={}){
    const c=v.campaign;
    const speed=Number.isFinite(pace)&&pace>0?pace:150;
    // Filming order differs from the storage order. Use the very same spoken text and fingerprints.
    const items=new Map(logic.recording(v));
    const takes=[],missing=[];
    const add=(key,name=keys[key])=>{
      const line=items.get(name);
      if(!text(line))return;
      const count=words(line),done=c.takes?.[name]===logic.filmVersion(line);
      takes.push({name,key,text:line,words:count,seconds:timing(count,speed),done});
    };
    if(scope!=='episode'){
      const selected=logic.picked(c);
      if(!selected.length)missing.push('a spoken hook');
      for(const i of selected)add('hook'+i,names[Math.floor(i/3)]+' '+(i%3+1));
      for(const [k,label] of [['intro','the bridge'],['point1','point one'],['point2','point two'],['point3','point three'],['cta','the closing line'],['clip2','the second clip']]){
        if(!text(c[k]))missing.push(label);
      }
      add('body');add('cta');add('second');
    }
    if(scope!=='clips'){
      if(!text(v.script))missing.push('the episode');
      add('episode');
    }
    const seconds=takes.reduce((n,t)=>n+(t.done?0:t.seconds),0);
    return {takes,done:takes.filter(t=>t.done).length,total:takes.length,seconds,over:seconds>limit,missing};
  }
  function select(videos,logic,today){
    const ranks=videos.filter(isCampaign).map((v,i)=>{
      const p=logic.filmProgress(v),c=v.campaign;
      const stamp=Date.parse(c.recordDay+'T00:00:00Z');
      const day=/^\d{4}-\d\d-\d\d$/.test(c.recordDay)&&Number.isFinite(stamp)&&new Date(stamp).toISOString().startsWith(c.recordDay)?c.recordDay:'';
      const done=p.total===p.done;
      const tier=v.status==='published'||v.publishedDay?6:['scheduled','produced'].includes(v.status)?5:!p.total?4:done?3:!day?2:day<=today?0:1;
      return {tier,day,i,v};
    });
    return ranks.sort((a,b)=>a.tier-b.tier||a.day.localeCompare(b.day)||b.i-a.i)[0]?.v||null;
  }
  function setTake(v,take,done,logic){
    const found=plan(v,logic).takes.find(item=>item.key===take?.key);
    if(!found||found.name!==take.name||found.text!==take.text)throw Error('The script changed. Open the latest version before tracking this take.');
    const next=JSON.parse(JSON.stringify(v)),c=next.campaign;
    c.takes={...c.takes};
    if(done)c.takes[found.name]=logic.filmVersion(found.text);
    else delete c.takes[found.name];
    return next;
  }
  const api={plan,select,tick,setTake};
  globalThis.HeraldFilming=api;
  if(typeof document==='undefined')return;
  let ctx,session,requested='',clockTimer=null,scrollFrame=null,lock=null,lockRequest=0;
  const home=()=>document.getElementById('film-home');
  const dialog=()=>document.getElementById('film-reader');
  const h=x=>ctx.html(x);
  const note=s=>ctx.note(s);
  const button=(op,label,kind='',extra='')=>'<button type="button" data-shoot="'+op+'" class="hc-btn '+kind+'" '+extra+'>'+h(label)+'</button>';
  const actions=(...xs)=>ctx.actions(...xs);
  const info=(label,body)=>ctx.disclosure(label,body);
  const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const left=()=>limit-Math.floor(tick(session,performance.now())/1000);
  const timeLabel=n=>(n<0?'+':'')+clock(Math.abs(n));
  const promptSize=[1.5,1.85,2.25,1.25],sizeNames=['M','L','XL','S'];
  const paceOptions=[120,135,150,165,180];
  const sample='@pilot';
  const demo=()=>session.id===sample;
  const current=()=>session.v;
  const practice=()=>session.mode==='practice';
  const spoken=(v=current())=>plan(v,ctx.logic,{scope:session.scope,pace:session.pace});
  const isHook=t=>t.key.startsWith('hook');
  const shortName=t=>({episode:'YouTube episode',body:'Shared body',cta:'Call to action',second:'Second clip'})[t.key]||t.name;
  const subtitle=t=>isHook(t)?'Clip 1 · Opening':({body:'Clip 1 · One take for all hooks',cta:'Clip 1 · Separate ending',second:'Clip 2 · Standalone',episode:'Long form'})[t.key];
  function model(){
    const p=spoken();
    if(!practice())return p;
    const takes=p.takes.map(t=>({...t,done:session.rehearsed.has(t.key)}));
    const seconds=takes.reduce((sum,t)=>sum+(t.done?0:t.seconds),0);
    return {...p,takes,seconds,over:seconds>limit,done:takes.filter(t=>t.done).length};
  }
  const pending=p=>p.takes.filter(t=>!t.done);
  const activeTake=()=>model().takes.find(t=>t.key===session.key);
  function first(p){
    const candidates=pending(p);
    return candidates.find(t=>t.key===session.key)||candidates[0];
  }
  function fresh(v){
    const id=v===ctx.sample?sample:v.id;
    return {v,id,mode:id!==sample&&ctx.logic.approved(v)?'track':'practice',scope:'all',pace:150,size:0,key:'',
      rehearsed:new Set(),elapsed:0,started:null,history:[],message:'',wrapped:false,ready:[],scroll:0};
  }
  function resetQueue(){
    Object.assign(session,{elapsed:0,started:null,history:[],key:'',message:'',wrapped:false,scroll:0});
    session.rehearsed.clear();
  }
  function sections(items,label,selected,op){
    return '<div class="hc-choice" role="group" aria-label="'+h(label)+'">'+items.map(([key,title])=>button(op,title,'','data-value="'+key+'" aria-pressed="'+(key===selected)+'"')).join('')+'</div>';
  }
  function selectCampaign(){
    if(ctx.list.length<2)return '';
    return '<label class="hc-field film-picker"><span>Campaign</span><select id="film-campaign">'+ctx.list.map(v=>ctx.option(v.id,v.title,session.id)).join('')+'</select></label>';
  }
  function labelDate(){
    const day=current().campaign.recordDay;
    return day&&Number.isFinite(Date.parse(day))?new Date(day+'T12:00').toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric'}):'No recording date';
  }
  function timeline(p){
    const free=left()-p.seconds;
    const timed=pending(p),sum=timed.reduce((n,t)=>n+t.seconds,0);
    const fill=100*Math.min(1,sum/Math.max(1,left()));
    const style='--film-fill:'+fill.toFixed(3)+'%';
    return '<div class="film-budget"><div><span>Speaking time</span><strong>'+clock(p.seconds)+'</strong></div>'+
      '<div><span>'+(free<0?'Over budget':'Setup and retakes')+'</span><strong>'+clock(Math.abs(free))+'</strong></div></div>'+
      '<div class="film-bar" aria-hidden="true" style="'+style+'"><i></i></div>'+
      (free<0?note('The script needs more time. Try just the clips or the episode. The guide keeps going at zero.'):'');
  }
  function overviewCard(p){
    const v=current(),next=first(p),reviewed=ctx.logic.approved(v);
    const cta=session.elapsed?'Resume '+(practice()?'rehearsal':'filming'):practice()?'Start rehearsal':'Start filming';
    const modeText=demo()?'CPP example · Practice only':reviewed?'Review on file':'Draft · Review needed before sharing';
    const still=next?'Next · '+shortName(next):p.total?'All available takes '+(practice()?'rehearsed':'recorded'):'Add your script to begin';
    return '<section class="hc-box film-main">'+
      '<div class="film-line"><h2>'+(session.elapsed?timeLabel(left())+(left()<0?' over':' left'):'20-minute session')+'</h2><span class="film-count">'+p.done+' / '+p.total+'</span></div>'+
      sections([['all','All takes'],['clips','Clips'],['episode','Episode']],'Session scope',session.scope,'scope')+
      timeline(p)+
      '<div class="film-next">'+h(still)+'</div>'+
      (next?'<p class="film-quote">'+h(next.text.length>132?next.text.slice(0,128).replace(/\s+\S*$/,'')+'…':next.text)+'</p>':'')+
      (next?button('start',cta,'hc-primary film-start'):p.total?button('wrap','Review session','hc-primary film-start'):ctx.button('studio','Open Script Studio','hc-primary','data-vid="'+h(v.id)+'"'))+
      '<p class="film-note">'+(practice()?'Rehearsal leaves your recorded takes unchanged.':'Film with your camera. Tap Recorded after each take.')+'</p>'+
      (demo()?'':sections([['practice','Rehearse'],['track','Track takes']],'Session mode',session.mode,'mode'))+
      '<div class="film-state">'+h(modeText)+'</div>'+
      (p.missing.length?note('Missing from this session · '+p.missing.join(', ')+'.'):'')+
      (session.elapsed?actions(button('restart','Reset clock','film-link')):'')+'</section>';
  }
  function setup(){
    const scope=session.scope;
    const checks=[(scope==='episode'?'Frame for YouTube.':scope==='clips'?'Set the camera upright for both clips.':'Film clips upright. Switch framing for the episode.'),
      'Check the light, background and space for captions.',
      'Record a sound test and play it back.'];
    const fields=checks.map((s,i)=>'<label class="hc-check"><input type="checkbox" data-film-ready="'+i+'" '+(session.ready[i]?'checked':'')+'><span>'+h(s)+'</span></label>').join('');
    return '<div class="film-extras">'+info('Camera setup',fields+note('Use your camera app or another device. Herald only displays the words and tracks takes.'))+
      info('Pace and timer','<label class="hc-field">Reading speed<select id="film-pace">'+paceOptions.map(n=>ctx.option(String(n),n+' words per minute',String(session.pace))).join('')+'</select></label>'+
        note('Speaking time counts each line once. Pause for a break. Switching tabs pauses the timer. Reloading starts a new clock and keeps saved recording checks.'))+'</div>';
  }
  function tools(){
    const id='data-vid="'+h(session.id)+'"';
    return demo()?actions(ctx.button('pilot','Add CPP pilot'),ctx.button('all','Campaigns')):actions(ctx.button('studio','Script Studio','',id),
      ctx.button('openReview','Review & dates','',id),button('scripts','All scripts','film-link'));
  }
  const doneMark='<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10l4 4L17 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
  function takeList(p){
    const next=first(p);
    return '<section class="hc-box film-list"><h2>Take list</h2>'+p.takes.map((t,i)=>{
      const state=t.done?(practice()?'Rehearsed':'Recorded'):next===t?'Up next':t.words+' words';
      return '<div class="film-row" data-next="'+(next===t)+'" data-done="'+t.done+'">'+
        '<button class="film-item" data-shoot="jump" data-value="'+t.key+'" type="button">'+
        '<span class="film-num">'+(t.done?doneMark:String(i+1).padStart(2,'0'))+'</span>'+
        '<span><strong>'+h(shortName(t))+'</strong><small>'+h(state)+'</small></span><span class="film-time">'+clock(t.seconds)+'</span></button>'+
        (t.done?button('retake','Redo','film-link','data-value="'+t.key+'" aria-label="Redo '+h(shortName(t))+'"'):'')+'</div>';
    }).join('')+
      (p.total?note('Tap a take to read it. Redo returns a completed take to the queue.'):note('No spoken lines for this selection.'))+
      (p.total?actions(button('copy','Copy take list')):'')+'</section>';
  }
  function undoControl(){
    return session.history.length?button('undo','Undo','','aria-label="Undo the last take"'):'';
  }
  function wrap(p){
    const ready=readyToAssemble();
    const finished=p.done===p.total&&p.total>0;
    const title=finished?(practice()?'Rehearsal complete':'Takes recorded'):'Session summary';
    return '<section class="hc-box" tabindex="-1" id="film-wrap"><h2>'+title+'</h2>'+
      '<div class="film-budget"><div><span>'+(practice()?'Rehearsed':'Recorded')+'</span><strong>'+p.done+' / '+p.total+'</strong></div>'+
      '<div><span>Time used</span><strong>'+clock(Math.floor(session.elapsed/1000))+'</strong></div></div>'+
      (p.missing.length?note('Still missing · '+p.missing.join(', ')+'.'):'')+
      (practice()?note('No recording checks changed. Your camera handles the actual recording.'):
        note('Saved to this campaign’s take list. No footage is stored here. Check the sound and keep a local copy of each file.'))+
      (ready?actions(button('assemble','Assemble Clip 1','hc-primary'))+note('Choose one file for each opening, then add the shared body and ending. The episode and Clip 2 are separate videos.'):
        (!practice()&&session.scope!=='episode'?note('Record an opening, the shared body and the ending to assemble Clip 1.') :''))+
      actions(button('overview','Back to session'),undoControl(),practice()?button('again','Practise again','film-link'):'')+tools()+'</section>';
  }
  function readyToAssemble(){
    if(demo()||practice()||session.scope==='episode')return false;
    const clips=plan(current(),ctx.logic,{scope:'clips'});
    return clips.takes.some(isHook)&&clips.takes.some(t=>t.key==='body')&&clips.takes.some(t=>t.key==='cta')&&
      !clips.missing.some(x=>x!=='the second clip')&&clips.takes.filter(t=>t.key!=='second').every(t=>t.done);
  }
  function overview(){
    const v=current(),p=model();
    const title=demo()?'CPP preview':labelDate();
    return ctx.head(title,'Filming',v.title,button('week','Weekly plan','hc-inverse'))+
      '<div class="film-panel">'+selectCampaign()+'</div>'+
      (session.message?'<p class="film-alert" role="status">'+h(session.message)+'</p>':'')+
      '<div class="hc-columns"><div>'+(session.wrapped?wrap(p):overviewCard(p)+setup()+tools())+'</div><div>'+takeList(p)+'</div></div>';
  }
  function outline(){
    const v=current(),p=model();
    return [v.title,labelDate()+' · '+p.done+' / '+p.total+(practice()?' rehearsed':' recorded'),
      ...p.takes.map((t,i)=>[String(i+1).padStart(2,'0')+' · '+t.name+' · '+clock(t.seconds)+(t.done?' ✓':''),t.text].join('\n'))].join('\n\n');
  }
  // Keep the reader independent of camera permissions. Request a screen wake lock only during a session.
  function releaseScreen(){
    lockRequest++;
    const old=lock;lock=null;
    if(old)old.release().catch(()=>{});
  }
  async function keepScreen(){
    if(lock||!navigator.wakeLock||document.hidden)return;
    const id=++lockRequest;
    try{
      const token=await navigator.wakeLock.request('screen');
      if(id!==lockRequest||!dialog()?.open||session.started===null){await token.release();return;}
      lock=token;
      token.addEventListener('release',()=>{if(token===lock)lock=null;},{once:true});
    }catch{/* Reading and tracking still work without a wake lock. */}
  }
  function paintClock(){
    const el=document.getElementById('film-clock');
    if(!el||!dialog()?.open){stop();return;}
    const seconds=left(),label=timeLabel(seconds);
    if(el.textContent!==label)el.textContent=label;
    el.dataset.over=String(seconds<0);
    const status=document.getElementById('film-clock-label');
    status.textContent=seconds<0?'Over':'Left';
  }
  function stopScroll(){
    if(scrollFrame!=null)cancelAnimationFrame(scrollFrame);
    scrollFrame=null;
    const b=dialog()?.querySelector('[data-shoot=scroll]');
    if(b){b.textContent='Scroll';b.setAttribute('aria-pressed','false');}
  }
  function fit(){
    const area=document.getElementById('film-script');
    if(!area)return;
    const scroll=dialog().querySelector('[data-shoot=scroll]');
    if(scroll)scroll.hidden=area.scrollHeight<=area.clientHeight+1;
  }
  function roll(){
    if(scrollFrame!=null)return stopScroll();
    const area=document.getElementById('film-script'),end=area.scrollHeight-area.clientHeight;
    if(end<=1)return;
    if(area.scrollTop>=end-1)area.scrollTop=0;
    const b=dialog().querySelector('[data-shoot=scroll]');
    b.textContent='Hold';b.setAttribute('aria-pressed','true');
    const line=matchMedia('(prefers-reduced-motion: reduce)').matches?parseFloat(getComputedStyle(area).lineHeight):0;
    const first=area.scrollTop,count=Math.max(1,activeTake().words);
    let last=performance.now(),y=first;
    const step=now=>{
      if(!area.isConnected||document.hidden||session.started==null)return stopScroll();
      y+=area.scrollHeight*session.pace/(60*count)*Math.max(0,Math.min(now-last,100))/1000;
      last=now;
      area.scrollTop=line&&y<end?first+Math.floor((y-first)/line)*line:y;
      if(y>=end)return stopScroll();
      scrollFrame=requestAnimationFrame(step);
    };
    scrollFrame=requestAnimationFrame(step);
  }
  function stop(){
    if(session?.started!=null)session.elapsed=tick(session,performance.now());
    if(session)session.started=null;
    if(clockTimer!=null)clearInterval(clockTimer);
    clockTimer=null;stopScroll();releaseScreen();
  }
  function startClock(){
    if(session.started==null)session.started=performance.now();
    if(clockTimer==null)clockTimer=setInterval(paintClock,250);
  }
  const paceTitle=()=>session.pace+' wpm';
  const sizeTitle=()=>'Text '+sizeNames[session.size];
  function reader(){
    const p=model(),i=p.takes.findIndex(t=>t.key===session.key),t=p.takes[i],paused=session.started==null;
    const desc=practice()?'Rehearsal':ctx.logic.approved(current())?'Filming':'Draft take';
    const info=t.done?(practice()?'Already rehearsed':'Already recorded'):subtitle(t);
    const label=t.done?'Keep take':practice()?'Practised':'Recorded';
    return '<div class="film-screen">'+
      '<div class="film-top"><div class="film-badge">'+h(desc)+'</div>'+
      '<div class="film-clockbox"><span id="film-clock-label">Left</span><span id="film-clock" role="timer">'+timeLabel(left())+'</span></div>'+
      button('exit','Exit','film-light')+'</div>'+
      '<div class="film-track" aria-hidden="true">'+p.takes.map(x=>'<i class="'+(x.key===t.key?'now':x.done?'finished':'')+'"></i>').join('')+'</div>'+
      '<div class="film-meta"><div><h2 id="film-name" tabindex="-1">'+h(shortName(t))+'</h2><span>'+h(info)+'</span></div><div><strong>'+(i+1)+' / '+p.total+'</strong><span>~'+clock(t.seconds)+'</span></div></div>'+
      (paused?'<section class="film-break"><h3>Paused</h3><p>'+h(session.message||'Your place and session clock are on hold.')+'</p>'+
          button('resume','Resume','film-bright')+'</section>':
        '<div class="film-copy" id="film-script" style="--film-size:'+promptSize[session.size]+'rem" role="region" tabindex="0" aria-labelledby="film-name">'+h(t.text)+'</div>')+
      '<div class="film-console">'+
        (paused?'':
          '<div class="film-controls">'+button('scroll','Scroll','film-light','aria-pressed="false"')+
          button('pace',paceTitle(),'film-light','aria-label="Reading speed, '+paceTitle()+'"')+
          button('size',sizeTitle(),'film-light','aria-label="Change text size"')+'</div>')+
        (session.message&&!paused?'<div class="film-response" role="status">'+h(session.message)+'</div>':'')+
        '<div class="film-controls film-bottom">'+
          (!paused?button('pause','Pause','film-light')+button('skip','Skip','film-light',pending(p).some(x=>x.key!==t.key)?'':'disabled')+
            button('mark',label,'film-bright'):'')+'</div>'+
        '<div class="film-progress"><span>'+p.done+' of '+p.total+(practice()?' practised':' recorded')+'</span>'+
        (session.history.length?undoControl():button('rewind','Restart line','film-light',paused?'disabled':''))+'</div>'+
      '</div></div>';
  }
  function drawReader(restore=false){
    stopScroll();
    const el=dialog();
    el.innerHTML=reader();
    if(!el.open)el.showModal();
    document.getElementById('film-name')?.focus({preventScroll:true});
    if(session.started==null)el.querySelector('[data-shoot=resume]')?.focus({preventScroll:true});
    paintClock();
    const area=document.getElementById('film-script');
    if(area){
      if(restore)area.scrollTop=session.scroll;else session.scroll=0;
      fit();
    }
  }
  function enter(take){
    if(!take)return;
    const restore=session.key===take.key;
    session.key=take.key;session.message='';session.wrapped=false;
    drawReaderStart(restore);
  }
  function drawReaderStart(restore){
    startClock();drawReader(restore);keepScreen();
  }
  function pause(){
    if(!dialog()?.open||session.started==null)return;
    session.scroll=document.getElementById('film-script')?.scrollTop||0;
    stop();session.message='';drawReader();
  }
  function redraw(target=''){
    const main=home();if(!main)return;
    main.innerHTML=overview();
    if(target){
      const el=main.querySelector(target);
      if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});}
    }
  }
  function closeSession(complete=false){
    if(session.started!=null)session.scroll=document.getElementById('film-script')?.scrollTop||0;
    stop();
    const el=dialog();
    if(el){if(el.open)el.close();el.innerHTML='';}
    session.message='';session.wrapped=complete;
    redraw(complete?'#film-wrap':'[data-shoot=start]');
  }
  function advance(skip=false){
    const p=model(),i=p.takes.findIndex(t=>t.key===session.key);
    const next=[...p.takes.slice(i+1),...p.takes.slice(0,i)].find(t=>!t.done);
    if(!next){if(!skip)closeSession(true);return;}
    session.key=next.key;session.scroll=0;
    session.message=skip?'Skipped for now. You’ll come back to it.':'';
    drawReader();
  }
  function checkCurrent(){
    const v=current();
    if(!ctx.current()||ctx.videos.find(x=>x.id===v.id)!==v)
      throw Error('Herald has newer records. Reload before changing the take list.');
  }
  function updateTake(t,done,undoItem){
    if(practice()){
      if(done)session.rehearsed.add(t.key);else session.rehearsed.delete(t.key);
      return;
    }
    checkCurrent();
    const v=current(),c=v.campaign,before=c.takes;
    const next=setTake(v,t,done,ctx.logic);
    // This is the only filming write. In particular it cannot set a production stage or sign a script.
    if(undoItem&&undoItem.before===undefined)delete c.takes;
    else c.takes=undoItem?undoItem.before:next.campaign.takes;
    try{if(ctx.save())return;}catch{/* Roll back if browser storage refused this update. */}
    if(before===undefined)delete c.takes;else c.takes=before;
    throw Error('This take did not save. Check device storage and try again.');
  }
  function log(t,done){
    if(!t||t.done===done)return;
    const before=current().campaign.takes;
    updateTake(t,done);
    session.history.push({t,done,before,after:JSON.stringify(current().campaign.takes)});
  }
  function undo(){
    const item=session.history.at(-1);
    if(!item)return;
    if(!practice()&&item.after!==JSON.stringify(current().campaign.takes))throw Error('The take list has changed. Your later edits were kept.');
    updateTake(item.t,!item.done,item);
    session.history.pop();
    session.message='';session.key=item.t.key;session.scroll=0;
    if(dialog()?.open)drawReader();
    else {session.wrapped=false;redraw('[data-shoot=start]');}
  }
  function handle(btn){
    const {shoot:op,value}=btn.dataset;
    const p=model(),t=p.takes.find(x=>x.key===value);
    switch(op){
      case 'start':return enter(first(p));
      case 'jump':return enter(t);
      case 'retake':
        log(t,false);session.key=t.key;session.wrapped=false;session.scroll=0;
        session.message=shortName(t)+' is back on your list.';
        return redraw('[data-shoot=start]');
      case 'again':resetQueue();return redraw('[data-shoot=start]');
      case 'scope':case 'mode':{
        if(session[op]===value)return;
        if(op==='mode'&&demo())return;
        resetQueue();session[op]=value;session.ready=[];
        return redraw('[data-shoot='+op+'][data-value="'+value+'"]');
      }
      case 'wrap':session.wrapped=true;return redraw('#film-wrap');
      case 'overview':session.wrapped=false;redraw();window.scrollTo({top:0,behavior:'instant'});return;
      case 'restart':session.elapsed=0;session.message='Clock reset. Your checklist is unchanged.';return redraw('[data-shoot=start]');
      case 'copy':return ctx.copy(outline(),'Take list copied.');
      case 'week':return ctx.week();
      case 'scripts':return ctx.visit(current(),2);
      case 'assemble':if(readyToAssemble())ctx.assemble(current());return;
      case 'exit':return closeSession();
      case 'pause':return pause();
      case 'resume':session.message='';return drawReaderStart(true);
      case 'scroll':return roll();
      case 'pace':
        session.pace=paceOptions[(paceOptions.indexOf(session.pace)+1)%paceOptions.length];
        btn.textContent=paceTitle();btn.setAttribute('aria-label','Reading speed, '+paceTitle());
        dialog().querySelector('.film-meta div:last-child span').textContent='~'+clock(activeTake().seconds);return;
      case 'size':{
        stopScroll();const el=document.getElementById('film-script'),pos=el.scrollTop/el.scrollHeight;
        session.size=(session.size+1)%promptSize.length;btn.textContent=sizeTitle();
        el.style.setProperty('--film-size',promptSize[session.size]+'rem');el.scrollTop=pos*el.scrollHeight;return fit();
      }
      case 'rewind':stopScroll();document.getElementById('film-script').scrollTop=0;return;
      case 'skip':return advance(true);
      case 'mark':log(activeTake(),true);return advance();
      case 'undo':return undo();
    }
  }
  document.addEventListener('click',event=>{
    const btn=event.target.closest?.('#hfilm [data-shoot]');
    if(!btn||btn.disabled)return;
    try{handle(btn);}catch(err){
      if(dialog()?.open){pause();session.message=err.message;drawReader();}
      else{session.message=err.message;redraw('.film-alert');}
    }
  });
  document.addEventListener('change',event=>{
    const el=event.target;
    if(!el.closest?.('#hfilm'))return;
    if(el.dataset.filmReady!=null){session.ready[+el.dataset.filmReady]=el.checked;return;}
    if(el.id==='film-pace'){
      session.pace=Number(el.value);
      redraw();
      const pace=home().querySelector('#film-pace');
      pace.closest('details').open=true;pace.focus({preventScroll:true});
    }
    if(el.id==='film-campaign'){
      const v=ctx.list.find(x=>x.id===el.value);if(!v)return;
      requested=v.id;session=fresh(v);redraw('#film-campaign');
    }
  });
  for(const kind of ['pointerdown','wheel','keydown'])document.addEventListener(kind,e=>{
    if(e.target?.id==='film-script')stopScroll();
  },{passive:true});
  document.addEventListener('cancel',event=>{
    if(event.target.id!=='film-reader')return;
    event.preventDefault();if(session.started!=null)pause();else closeSession();
  },true);
  window.addEventListener('resize',()=>{if(dialog()?.open){stopScroll();fit();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',pause);
  window.addEventListener('hashchange',()=>{if(location.hash!=='#filming')stop();});
  function view(config){
    stop();ctx=config;
    const v=ctx.list.find(x=>x.id===requested)||select(ctx.videos,ctx.logic,ctx.today())||ctx.sample;
    if(!session||session.v!==v||session.signature!==ctx.logic.revision(v)){
      session=fresh(v);
    }
    session.signature=ctx.logic.revision(v);
    requested=session.id;
    return '<div id="hc"><div id="hfilm"><div id="film-home">'+overview()+'</div>'+
      '<dialog id="film-reader" aria-labelledby="film-name"></dialog></div></div>';
  }
  Object.assign(api,{view,choose(id){requested=id||'';},stop});
})();

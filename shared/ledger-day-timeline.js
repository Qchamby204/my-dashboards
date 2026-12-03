/* Planning a habit and recording its completion are separate actions. */
(() => {
  'use strict';
  const zone='America/Winnipeg', dayLength=1440;
  const empty=()=>({items:[],reminder:null});
  const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  const minuteOK=m=>Number.isInteger(m)&&m>=0&&m<dayLength;
  const defaultDuration=30;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  // Plans saved before durations were introduced retain their original start times.
  const durationOf=item=>item.duration??Math.min(defaultDuration,dayLength-item.minute);
  const endOf=item=>item.minute+durationOf(item);
  const durationText=n=>n+' min';
  function validate(records){
    if(!records||Array.isArray(records)||typeof records!=='object')throw Error('Invalid day timelines.');
    for(const [date,plan] of Object.entries(records)){
      if(!dateOK(date))throw Error('Invalid timeline date.');
      validatePlan(plan);
    }
  }
  function validatePlan(plan){
    if(!plan||!Array.isArray(plan.items)||plan.items.length>200||!(plan.reminder==null||minuteOK(plan.reminder)))throw Error('Invalid day timeline.');
    const seen=new Set();
    for(const item of plan.items){
      if(!item||typeof item.key!=='string'||!item.key||seen.has(item.key)||!minuteOK(item.minute)||typeof item.name!=='string'||typeof item.emoji!=='string')throw Error('Invalid scheduled habit.');
      if(item.duration!==undefined&&(!Number.isInteger(item.duration)||item.duration<1||item.minute+item.duration>dayLength))throw Error('Invalid scheduled habit duration.');
      seen.add(item.key);
    }
  }
  function validateTemplates(records){
    if(!records||Array.isArray(records)||typeof records!=='object')throw Error('Invalid day templates.');
    const names=new Set();
    for(const [id,t] of Object.entries(records)){
      if(!t||t.id!==id||!id||typeof t.name!=='string'||!t.name.trim()||t.name.length>64)throw Error('Invalid day template.');
      const name=t.name.trim().toLowerCase();if(names.has(name))throw Error('A template with that name already exists.');
      names.add(name);validatePlan(t.plan);
    }
  }
  function copyPlan(plan){
    return {items:plan.items.map(({key,name,emoji,minute,duration})=>({key,name,emoji,minute,...(duration===undefined?{}:{duration})})),reminder:plan.reminder??null};
  }
  function applyTemplate(template,existing){
    const copy=copyPlan(template.plan),keys=new Set(copy.items.map(i=>i.key));
    const plan={items:sorted([...existing.items.filter(i=>!keys.has(i.key)),...copy.items]),reminder:copy.reminder??existing.reminder??null};
    validatePlan(plan);return plan;
  }
  const time=m=>String(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m%dayLength<720?' AM':' PM');
  const timeRange=item=>time(item.minute)+' – '+time(endOf(item)-1);
  const scheduleText=item=>timeRange(item)+' · '+durationText(durationOf(item));
  const timeValue=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const parseTime=v=>/^\d\d:\d\d$/.test(v)?Number(v.slice(0,2))*60+Number(v.slice(-2)):NaN;
  const sorted=rows=>[...rows].sort((a,b)=>a.minute-b.minute||a.name.localeCompare(b.name));
  const longDate=d=>new Intl.DateTimeFormat('en-CA',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
  function instant(date,minute){
    if(minute===dayLength){
      const next=new Date(date+'T00:00:00Z');next.setUTCDate(next.getUTCDate()+1);
      return instant(next.toISOString().slice(0,10),0);
    }
    const target=Date.parse(date+'T'+timeValue(minute)+':00Z');
    // Manitoba adopted UTC-5 year-round in November 2026. Older iPhones may still
    // have the previous time-zone database and would export winter alarms an hour late.
    if(date>='2026-11-01')return new Date(target+5*3600000);
    const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    for(const offset of [5,6]){
      const candidate=new Date(target+offset*3600000),parts=Object.fromEntries(fmt.formatToParts(candidate).map(p=>[p.type,p.value]));
      if(parts.year+'-'+parts.month+'-'+parts.day===date&&parts.hour+':'+parts.minute===timeValue(minute))return candidate;
    }
    throw Error('That time is skipped by the clock change in Winnipeg. Choose another time on the timeline.');
  }
  const ical=s=>s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  function fold(line){
    const encoder=new TextEncoder();let out='',size=0;
    for(const ch of line){const n=encoder.encode(ch).length;if(size+n>75){out+='\r\n ';size=1;}out+=ch;size+=n;}
    return out;
  }
  function packet(date,plan,uid,now=new Date(),mode='reminder'){
    validate({[date]:plan});
    if(!plan.items.length)throw Error('Place a habit on the timeline first.');
    const rows=sorted(plan.items),at=plan.reminder??rows[0].minute,start=instant(date,at);
    const subject='Life Ledger · '+longDate(date);
    const body=longDate(date)+'\nWinnipeg time\n\n'+rows.map(i=>scheduleText(i)+'  '+i.emoji+' '+i.name).join('\n')+'\n\nDaily reminder · '+time(at);
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Life Ledger//Day Timeline//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',
      'UID:'+uid+'-'+date+'@life-ledger','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+15*60000)),
      'SUMMARY:'+ical(subject),'DESCRIPTION:'+ical(body),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+ical(subject),
      'END:VALARM','END:VEVENT'];
    if(mode==='timeline'){
      for(const habit of rows){
        lines.push('BEGIN:VEVENT','UID:'+uid+'-'+date+'-'+encodeURIComponent(habit.key)+'@life-ledger','DTSTAMP:'+stamp(now),
          'DTSTART:'+stamp(instant(date,habit.minute)),'DTEND:'+stamp(instant(date,endOf(habit))),
          'SUMMARY:'+ical(habit.emoji+' '+habit.name),'DESCRIPTION:'+ical('Life Ledger · '+scheduleText(habit)),'END:VEVENT');
      }
    }
    lines.push('END:VCALENDAR');
    return {subject,body,ics:lines.map(fold).join('\r\n')+'\r\n',filename:'Life-Ledger-'+date+(mode==='timeline'?'-timeline':'')+'.ics'};
  }
  function downloadFile(file){
    const url=URL.createObjectURL(new Blob([file.ics],{type:'text/calendar;charset=utf-8'})),link=document.createElement('a');
    link.href=url;link.download=file.filename;document.body.append(link);
    try{link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  }
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
  const btn=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';if(fn)b.onclick=fn;return b;};
  function field(text,input){const f=el('label','lt-field');f.append(el('span','',text),input);return f;}
  function choiceTime(minute){const i=el('input');i.type='time';i.required=true;i.value=timeValue(minute);i.step='60';return i;}
  let dialogNumber=0;
  function modal(title){
    const d=el('dialog','lt-dialog'),heading=el('h2','',title);heading.id='lt-dialog-title-'+(++dialogNumber);d.setAttribute('aria-labelledby',heading.id);d.append(heading);
    const close=btn('Close','lt-close',()=>d.close());d.append(close);d.addEventListener('close',()=>d.remove(),{once:true});
    document.body.append(d);d.showModal();return d;
  }
  const shortDate=new Intl.DateTimeFormat('en-CA',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
  const halfLength=dayLength/2;
  function halfParts(item){
    return [0,1].map(half=>({half,start:Math.max(0,item.minute-half*halfLength),end:Math.min(halfLength,endOf(item)-half*halfLength)})).filter(p=>p.start<p.end);
  }

  // The clock stays linear. Readable labels can move slightly away from their
  // actual interval, which is always shown along the outer edge of the column.
  function arrangeColumn(parts,height){
    let minimum=0,elastic=0;
    for(const [i,p] of parts.entries()){
      p.gap=i&&parts[i-1].end!==p.start?4:0;
      minimum+=p.minimum+p.gap;
      p.extra=Math.max(0,(p.end-p.start)*height/halfLength-p.minimum);
      elastic+=p.extra;
    }
    const scale=elastic?clamp((height-minimum)/elastic,0,1):0;
    let bottom=0;
    for(const p of parts){
      p.height=p.minimum+p.extra*scale;
      p.top=Math.max(p.start*height/halfLength,bottom+p.gap);
      bottom=p.top+p.height;
    }
    bottom=height;
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];p.top=Math.min(p.top,bottom-p.height);bottom=p.top-p.gap;
    }
    // Consecutive habits share an edge even when a short label had to move.
    for(let i=parts.length-2;i>=0;i--){
      const p=parts[i],next=parts[i+1];
      if(p.end===next.start)p.top=next.top-p.height;
    }
  }
  function snappedInterval(item,raw,resize,neighbors,tolerance,lock){
    const length=item.minute==null?defaultDuration:durationOf(item);
    const min=resize?item.minute+1:0,max=resize?dayLength:dayLength-length;
    const value=clamp(Math.round(raw),min,max);
    const candidates=[];
    for(const other of neighbors){
      if(other.key===item.key)continue;
      if(!resize)candidates.push({at:endOf(other),label:'After '+other.name});
      candidates.push({at:other.minute-(resize?0:length),label:'Before '+other.name});
    }
    const valid=candidates.filter(c=>c.at>=min&&c.at<=max);
    const held=lock&&valid.find(c=>c.at===lock.at&&c.label===lock.label&&Math.abs(c.at-value)<=tolerance*1.6);
    const snap=held||valid.filter(c=>Math.abs(c.at-value)<=tolerance).sort((a,b)=>Math.abs(a.at-value)-Math.abs(b.at-value))[0];
    const at=snap?.at??value;
    return {next:resize?{...item,duration:at-item.minute}:{...item,minute:at,duration:length},snap};
  }
  // Undo is per date and per browser tab. A different saved plan invalidates
  // the old stack, so an undo cannot roll back another tab's newer edit.
  const undoCache=new Map();
  const undoKey=day=>'lifeledger:timeline-undo:v1:'+day;
  function historyFor(day,current){
    let history=undoCache.get(day);
    if(!history){
      try{
        const saved=JSON.parse(sessionStorage.getItem(undoKey(day)));
        if(Array.isArray(saved?.past)&&saved.past.length<=20){
          saved.past.forEach(validatePlan);
          history=saved;
        }
      }catch{}
    }
    const signature=JSON.stringify(current);
    if(history?.current!==signature)history={current:signature,past:[]};
    undoCache.set(day,history);
    return history;
  }
  function rememberChange(day,snapshot,past){
    const history={current:JSON.stringify(snapshot),past:past.slice(-20)};
    undoCache.set(day,history);
    try{
      if(history.past.length)sessionStorage.setItem(undoKey(day),JSON.stringify(history));
      else sessionStorage.removeItem(undoKey(day));
    }catch{}
  }
  let activeCleanup,activeHalf=0,calendarUid;
  function mount(host,api){
    activeCleanup?.();
    const controller=new AbortController(),events={signal:controller.signal};
    let date=api.date(),writing=false,drag=null,suppress=false,scrollX=0,lastTap=null,singleTimer=null,heldPointer=null;
    const catalog=new Map(api.habits().map(h=>[h.key,h]));
    const read=()=>{const p=api.read(date)||empty();return {...p,items:p.items.map(i=>({...i,...(catalog.get(i.key)||{})}))};};
    host.replaceChildren();const card=el('section','lt-card');card.setAttribute('aria-label','Full day habit timeline');host.append(card);
    const title=el('div','lt-heading');title.append(el('h1','','Day timeline'));
    const picker=el('input','lt-date');picker.type='date';picker.value=date;picker.setAttribute('aria-label','Timeline date');title.append(picker);card.append(title);
    const tray=el('div','lt-tray');tray.setAttribute('aria-label','Habits to schedule');card.append(tray);
    const overview=el('div','lt-overview'),layout=el('div','lt-layout'),board=el('div','lt-board');
    layout.tabIndex=0;layout.setAttribute('role','region');layout.setAttribute('aria-label','Two twelve-hour timelines');
    const headers=[],tracks=[],rails=[],captions=['Midnight to noon','Noon to midnight'];
    for(const [half,caption] of captions.entries()){
      const header=el('div','lt-half-heading'),heading=el('h2','',caption),rail=el('div','lt-rail'),track=el('section','lt-track');
      heading.id='lt-half-'+half;track.setAttribute('aria-labelledby',heading.id);track.dataset.half=half;
      header.append(heading,rail);overview.append(header);board.append(track);
      headers.push(header);tracks.push(track);rails.push(rail);
    }
    const ruler=el('div','lt-ruler');ruler.setAttribute('aria-hidden','true');board.append(ruler);
    layout.append(board);card.append(overview,layout);
    let segments=[[],[]];
    let agenda=false,fitPending=false;
    for(const header of headers){
      const hours=el('div','lt-rail-hours');hours.setAttribute('aria-hidden','true');
      for(const hour of ['12','3','6','9','12'])hours.append(el('span','',hour));
      header.append(hours);
    }
    const status=el('div','lt-status');status.setAttribute('role','status');
    const templates=el('div','lt-template-tools');
    const savePreset=btn('Save day template','lt-tool',()=>templateDialog(false)),assignPreset=btn('Assign template','lt-tool',()=>templateDialog(true));
    const undo=btn('Undo','lt-tool lt-undo',event=>{
      if(event.detail&&ignoreUndoClick)return;
      undoLast();
    });
    undo.setAttribute('aria-label','Undo');
    const holdLabel=el('small','','Hold to clear');holdLabel.id='lt-undo-hint';
    undo.append(holdLabel);undo.setAttribute('aria-describedby',holdLabel.id);
    templates.setAttribute('role','group');templates.setAttribute('aria-label','Day actions');
    templates.append(savePreset,assignPreset,undo);
    const footer=el('div','lt-footer');
    const download=btn('Download calendar','lt-primary',()=>{
      try{downloadFile(buildPacket('timeline'));say('Open the .ics file in Apple Calendar or Outlook to import this day.');}
      catch(err){say(err.message);}
    });
    download.setAttribute('aria-label','Download calendar');
    download.replaceChildren('Download',el('span','lt-download-noun',' calendar'));
    download.title='Download this day as an .ics calendar file';
    const settings=btn('⌄','lt-options',downloadOptions);
    settings.setAttribute('aria-label','Calendar download options');settings.setAttribute('aria-haspopup','dialog');
    settings.title='Calendar download options';
    footer.append(download,settings);card.append(templates,footer,status);
    function say(message){
      status.classList.toggle('lt-hint',!message);
      status.textContent=message||(agenda?'Drag to either clock to set a time, or onto a habit to snap.':'Drag the emoji to move. Pull the duration to resize.');
    }
    const savedPlan=day=>copyPlan(api.read(day)||empty());
    async function update(plan,message,day=date,undoing=false){
      if(writing)return false;
      const previous=savedPlan(day),history=historyFor(day,previous);
      writing=true;card.inert=true;download.disabled=true;
      try{
        const ok=await api.save(day,plan);
        if(!ok)throw Error('Could not save the timeline. Review the Ledger save status and try again.');
        const current=savedPlan(day);
        if(JSON.stringify(current)!==JSON.stringify(previous)){
          rememberChange(day,current,undoing?history.past.slice(0,-1):[...history.past,previous]);
        }
        if(host.isConnected){date=day;picker.value=day;api.select(day);paint();say(message);}
        return true;
      }catch(e){say(e.message);return false;}
      finally{writing=false;card.inert=false;if(host.isConnected)download.disabled=!read().items.length;}
    }
    function undoLast(){
      if(writing)return;
      const previous=historyFor(date,savedPlan(date)).past.at(-1);
      if(previous)update(previous,'Last timeline change undone.',date,true);
      else say('No timeline change to undo for this day.');
    }
    function confirmClear(){
      const day=date,plan=savedPlan(day),count=plan.items.length;
      if(writing||!count)return;
      const d=modal('Clear this day’s timeline?'),note=el('p','lt-note',
        'Remove '+count+' scheduled habit'+(count===1?'':'s')+' from '+longDate(day)+'? Your check-ins and saved templates stay saved.');
      const cancel=btn('Keep schedule','lt-settings',()=>d.close());
      const confirm=btn('Clear timeline','lt-clear-confirm',async()=>{
        const latest=savedPlan(day);
        if(JSON.stringify(latest)!==JSON.stringify(plan)){d.close();paint();say('The schedule changed. Review it before clearing.');return;}
        confirm.disabled=true;
        if(await update({...plan,items:[]},'Timeline cleared. Tap Undo to restore it.',day))d.close();
        else{confirm.disabled=false;note.textContent='Could not clear the timeline. Try again.';}
      });
      const row=el('div','lt-confirm-actions');row.append(cancel,confirm);d.append(note,row);cancel.focus();
    }
    let undoPress=null,ignoreUndoClick=false;
    function endUndoPress(){
      if(undoPress)clearTimeout(undoPress.timer);
      undoPress=null;undo.classList.remove('lt-holding');
    }
    undo.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      endUndoPress();ignoreUndoClick=false;
      if(!read().items.length)return;
      undo.setPointerCapture(e.pointerId);
      undo.classList.add('lt-holding');
      undoPress={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
        ignoreUndoClick=true;heldPointer=e.pointerId;endUndoPress();confirmClear();
      },650)};
    },events);
    undo.addEventListener('pointermove',e=>{
      if(undoPress?.id===e.pointerId&&Math.hypot(e.clientX-undoPress.x,e.clientY-undoPress.y)>10){
        ignoreUndoClick=true;endUndoPress();
      }
    },events);
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      undo.addEventListener(type,e=>{
        if(undoPress?.id!==e.pointerId)return;
        if(type!=='pointerup')ignoreUndoClick=true;
        endUndoPress();
      },events);
    }
    undo.addEventListener('contextmenu',e=>e.preventDefault(),events);
    window.addEventListener('blur',()=>{if(undoPress){ignoreUndoClick=true;endUndoPress();}},events);
    function templateDialog(assign){
      const entries=api.templates().sort((a,b)=>a.name.localeCompare(b.name));
      const d=modal(assign?'Assign template':'Save day template'),f=el('form','lt-form'),error=el('p','lt-quantity-error');
      error.setAttribute('role','alert');error.hidden=true;d.append(f);
      const name=el('input'),select=el('select'),day=el('input'),note=el('p','lt-note');
      if(assign){
        for(const entry of entries){const o=el('option','',entry.name);o.value=entry.id;select.append(o);}
        day.type='date';day.required=true;day.value=date;
        const preview=()=>{
          const t=entries[select.selectedIndex];if(!t)return;
          const current=api.read(day.value)||empty(),keys=new Set(t.plan.items.map(i=>i.key)),matching=current.items.filter(i=>keys.has(i.key)).length;
          note.textContent=t.plan.items.length+' scheduled habit'+(t.plan.items.length===1?'':'s')+(matching?' · '+matching+' existing time'+(matching===1?'':'s')+' will update':'')+(current.items.length>matching?' · other habits stay in place':'');
        };
        select.onchange=preview;day.oninput=preview;preview();
        f.append(field('Day template',select),field('Assign to date',day),note);
      }else{
        name.required=true;name.maxLength=64;name.placeholder='e.g. Workday';name.autocomplete='off';
        f.append(field('Template name',name),el('p','lt-note',longDate(date)));
      }
      const save=btn(assign?'Assign template':'Save template','lt-primary');save.type='submit';f.append(error,save);
      f.onsubmit=async event=>{
        event.preventDefault();if(save.disabled)return;save.disabled=true;
        try{
          if(assign){
            const t=entries.find(t=>t.id===select.value);if(!t||!dateOK(day.value))throw Error('Choose a template and date.');
            if(!await update(applyTemplate(t,api.read(day.value)||empty()),t.name+' assigned.',day.value))throw Error('Could not assign this template.');
          }else{
            const title=name.value.trim();if(!title)throw Error('Enter a name for this template.');
            const template={id:crypto.randomUUID(),name:title,plan:copyPlan(read())};
            if(!await api.saveTemplate(template))throw Error('Could not save this template. Review the Ledger save status and try again.');
            paint();say(title+' template saved.');
          }
          d.close();
        }catch(err){save.disabled=false;error.hidden=false;error.textContent=err.message;}
      };
    }
    function put(item,minute,duration){
      const p=read(),next={key:item.key,emoji:item.emoji,name:item.name,minute,duration};
      return update({...p,items:[...p.items.filter(i=>i.key!==item.key),next]},item.name+' · '+scheduleText(next));
    }
    function checkLabel(item,record){
      if(!record.saved)return 'Mark '+item.name+' complete';
      return record.config?.kind==='count'?'Clear '+item.name+' check-in':'Edit '+item.name+' · '+record.saved+' '+record.config?.unit;
    }
    function focusHabit(key,animate){
      const blocks=Array.from(document.querySelectorAll('#ledger-view-timeline .lt-block')).filter(b=>b.dataset.spanKey===key&&!b.hidden);
      const block=blocks.find(b=>Number(b.parentElement.dataset.half)===activeHalf)||blocks[0];
      if(!block)return;
      block.querySelector('.lt-marker')?.focus({preventScroll:true});
      if(animate)blocks.forEach(b=>b.classList.add('lt-just-closed'));
    }
    function complete(item){
      if(writing)return;
      const day=date,key=item.key,record=api.checkin(day,key);
      if(!record.available){edit(item);return;}
      async function commit(amount){
        if(writing)return false;
        writing=true;
        try{return await api.log(day,key,amount);}finally{writing=false;}
      }
      if(record.config.kind==='count'){
        const d=modal(item.emoji+' '+item.name),note=el('p','lt-checkin-date',longDate(day)+' · '+timeRange(item));
        const action=btn(record.saved?'Reopen habit':'Mark complete','lt-primary',async()=>{
          action.disabled=true;
          if(await commit(record.saved?0:1)){d.close();focusHabit(key,!record.saved);}
          else{action.disabled=false;note.textContent='Could not save this check-in. Try again.';}
        });
        d.append(note,action);return;
      }
      const cfg=record.config,d=modal(item.emoji+' '+item.name),form=el('form','lt-form'),group=el('div','lt-stepper');
      const caption=el('label','lt-quantity-caption','Daily total ('+cfg.unit+')');
      const input=el('input');input.type='text';input.inputMode='decimal';input.id='lt-checkin-total';caption.htmlFor=input.id;
      input.value=String(record.saved||record.suggested||cfg.def||cfg.step||1);
      const change=delta=>{input.value=String(api.adjustQuantity(input.value,delta));refresh();};
      const minus=btn('−','lt-settings',()=>change(-cfg.step)),plus=btn('+','lt-settings',()=>change(cfg.step));
      minus.setAttribute('aria-label','Decrease '+item.name);plus.setAttribute('aria-label','Increase '+item.name);
      group.append(minus,input,plus);
      const error=el('div','lt-quantity-error');error.setAttribute('role','alert');error.id='lt-quantity-error';
      input.setAttribute('aria-describedby',error.id);
      const save=btn('','lt-primary');save.type='submit';
      function refresh(){
        const q=api.parseAmount(key,input.value);
        error.textContent=q.error||'';error.hidden=!q.error;input.setAttribute('aria-invalid',String(!!q.error));
        save.disabled=!!q.error||!q.total;
        save.textContent=q.error?'Save check-in':(record.saved?'Save ':'Log ')+q.total+' '+cfg.unit;
      }
      input.oninput=refresh;refresh();
      form.append(el('p','lt-checkin-date',longDate(day)),caption,group,error,save);
      async function submit(amount){
        if(writing)return;
        form.inert=true;
        if(await commit(amount)){d.close();focusHabit(key,amount>0&&!record.saved);}
        else{form.inert=false;refresh();error.hidden=false;error.textContent='Check-in could not be saved. Review the Ledger save status and try again.';}
      }
      form.onsubmit=e=>{e.preventDefault();const q=api.parseAmount(key,input.value);if(!q.error&&q.total>0)submit(q.total);};
      if(record.saved)form.append(btn('Clear check-in','lt-settings',()=>submit(0)));
      d.append(form);
    }
    function edit(item){
      const p=read(),existing=p.items.find(i=>i.key===item.key),d=modal(item.emoji+' '+item.name),f=el('form','lt-form');
      const input=choiceTime(existing?.minute??540),minutes=el('input'),summary=el('output','lt-range-readout');
      minutes.type='number';minutes.min='1';minutes.step='1';minutes.required=true;minutes.inputMode='numeric';
      minutes.value=String(existing?durationOf(existing):defaultDuration);
      const finish=choiceTime(0),align=el('select');
      function syncRange(){
        const start=parseTime(input.value),length=minutes.valueAsNumber;
        minutes.max=String(minuteOK(start)?dayLength-start:dayLength);
        const valid=minuteOK(start)&&Number.isInteger(length)&&length>0&&start+length<=dayLength;
        finish.value=valid?timeValue(start+length-1):'';
        summary.textContent=valid?timeRange({minute:start,duration:length})+' · '+durationText(length):'';
      }
      const options=[{label:'Choose a boundary',value:''},{label:'Start at midnight',start:0},{label:'Start at noon',start:720},
        {label:'Finish at noon',end:720},{label:'Finish at midnight',end:1440}];
      for(const other of sorted(p.items).filter(i=>i.key!==item.key)){
        if(endOf(other)<dayLength)options.push({label:'Start after '+other.name,start:endOf(other)});
        if(other.minute>0)options.push({label:'Finish before '+other.name,end:other.minute});
      }
      function refresh(){
        syncRange();
        for(const [i,opt] of options.entries())align.options[i].disabled=opt.end!==undefined&&opt.end<=parseTime(input.value);
      }
      for(const opt of options)align.append(el('option','',opt.label));
      align.onchange=()=>{
        const opt=options[align.selectedIndex],length=Math.max(1,minutes.valueAsNumber||defaultDuration);
        if(opt.start!==undefined){input.value=timeValue(opt.start);minutes.value=String(Math.min(dayLength-opt.start,length));}
        else if(opt.end!==undefined)minutes.value=String(opt.end-parseTime(input.value));
        align.selectedIndex=0;refresh();
      };
      input.oninput=refresh;minutes.oninput=refresh;
      finish.oninput=()=>{
        const length=parseTime(finish.value)-parseTime(input.value)+1;
        minutes.value=Number.isInteger(length)&&length>0?String(length):'';
        summary.textContent=minutes.value?durationText(length):'Choose an end time on or after the start.';
      };
      refresh();
      f.append(field('Time in Winnipeg',input),field('Last minute (inclusive)',finish),field('Duration (minutes)',minutes),field('Snap to',align),summary);
      const save=btn(existing?'Save changes':'Place habit','lt-primary');save.type='submit';f.append(save);d.append(f);
      f.onsubmit=async e=>{e.preventDefault();save.disabled=true;if(await put(item,parseTime(input.value),minutes.valueAsNumber))d.close();else save.disabled=false;};
      if(existing){
        const record=api.checkin(date,item.key);
        if(record.available)f.prepend(btn(checkLabel(item,record),'lt-check-action',()=>{d.close();complete(item);}));
      }
      if(existing)f.append(btn('Remove from this day','lt-settings',async()=>{if(await update({...p,items:p.items.filter(i=>i.key!==item.key)},'Habit removed from timeline.'))d.close();}));
    }
    function clearTap(){clearTimeout(singleTimer);singleTimer=null;lastTap=null;}
    function tapCard(item,pointerId){
      if(writing)return;
      const now=performance.now();
      if(lastTap?.key===item.key&&now-lastTap.at<420){
        heldPointer=pointerId;clearTap();complete(item);return;
      }
      clearTap();lastTap={key:item.key,at:now};
      singleTimer=setTimeout(()=>{clearTap();if(host.isConnected&&!drag)edit(item);},420);
    }
    function drawBlock(item,part){
      const block=el('article','lt-block'),record=api.checkin(date,item.key);
      block.dataset.spanKey=item.key;
      if(part.half===1)block.classList.add('lt-pm');
      if(record.saved)block.classList.add('lt-completed');
      const move=btn(item.emoji,'lt-move',event=>{if(event.detail===0&&!writing)edit(item);});
      move.dataset.moveKey=item.key;move.title='Drag to move '+item.name;move.setAttribute('aria-label',move.title);
      const face=btn('','lt-marker',event=>{
        if(event.detail===0&&!writing){activeHalf=part.half;clearTap();complete(item);}
      });
      face.dataset.habitKey=item.key;
      face.setAttribute('aria-label',item.name+' · '+longDate(date)+' · '+timeRange(item)+(record.saved?' · Completed':' · Scheduled'));
      face.title='Tap to edit. Double-tap or hold to check in.';
      const copy=el('span','lt-marker-copy'),title=el('b','lt-habit-title',item.name),meta=el('small','lt-item-date',shortDate.format(new Date(date+'T12:00:00Z')));
      if(record.saved)meta.append(el('span','lt-done-tag',' · Done'+(record.config?.kind==='qty'?' · '+record.saved+' '+record.config.unit:'')));
      copy.append(title,meta);
      const range=el('span','lt-time-range');
      range.append(el('span','lt-start',time(item.minute)),el('span','lt-until',' – '),el('span','lt-end',time(endOf(item)-1)));
      face.append(copy,range);
      const grip=btn('','lt-grip',()=>{if(!suppress)edit(item);});
      grip.dataset.resizeKey=item.key;grip.title='Pull to change duration';grip.setAttribute('aria-label','Adjust duration of '+item.name+' · '+scheduleText(item));
      grip.append(el('span','lt-grip-icon'),el('small','lt-grip-duration',durationOf(item)+'m'));
      block.append(move,face);
      if(record.available){
        const checkIn=()=>{clearTap();activeHalf=part.half;complete(item);};
        const check=btn('','lt-check',checkIn);
        // Open on touch release while the original card still owns the tap.
        // The next fresh pointerdown unlocks the dialog's confirmation button.
        check.addEventListener('pointerup',e=>{
          if(e.pointerType!=='touch'||!e.isPrimary||writing)return;
          const rect=check.getBoundingClientRect();
          if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
          e.preventDefault();heldPointer=e.pointerId;checkIn();
        });
        check.setAttribute('aria-label',checkLabel(item,record));check.title=checkLabel(item,record);
        const icon=el('span','lt-check-icon',record.saved?'✓':'');icon.setAttribute('aria-hidden','true');
        check.append(icon,el('span','',record.saved?'Done':'Check in'));block.append(check);
      }
      if(part.end+halfLength*part.half===endOf(item))block.append(grip);
      tracks[part.half].append(block);segments[part.half].push({...part,block,item});
    }
    function railMark(item,preview=false){
      for(const p of halfParts(item)){
        const mark=el('span','lt-rail-mark'+(preview?' lt-preview':''));
        mark.style.left=(100*p.start/halfLength)+'%';mark.style.width=(100*(p.end-p.start)/halfLength)+'%';
        if(p.half)mark.classList.add('lt-pm');
        if(!preview&&api.checkin(date,item.key).saved)mark.classList.add('lt-rail-done');
        rails[p.half].append(mark);
        const band=el('span','lt-interval'+(preview?' lt-preview':''));
        band.style.top=(100*p.start/halfLength)+'%';band.style.height=(100*(p.end-p.start)/halfLength)+'%';
        band.classList.toggle('lt-rail-done',mark.classList.contains('lt-rail-done'));
        tracks[p.half].append(band);
      }
    }
    function measureColumn(parts){
      let used=0;
      for(const [i,p] of parts.entries()){
        p.minimum=p.block.offsetHeight;
        used+=p.minimum+(i&&parts[i-1].end!==p.start?4:0);
      }
      return used;
    }
    function fitDay(){
      if(drag){fitPending=true;return;}
      if(!card.isConnected||!card.offsetWidth)return;
      fitPending=false;
      // Measure from the same two-clock layout on every resize. The agenda can
      // grow naturally with large text without influencing the next decision.
      card.classList.remove('lt-agenda');
      const pieces=segments.flat();
      for(const p of pieces){
        p.block.hidden=false;p.block.classList.remove('lt-compact');
        p.block.style.height='';
      }
      const dockTop=document.getElementById('ledger-dock')?.getBoundingClientRect().top||innerHeight;
      const box=card.getBoundingClientRect(),chrome=box.height-layout.offsetHeight;
      const boardHeight=clamp(Math.floor(dockTop-Math.max(box.top+window.scrollY,0)-chrome-12),104,540);
      layout.style.height=boardHeight+'px';
      const height=boardHeight-16;
      agenda=false;
      for(const parts of segments){
        if(measureColumn(parts)<=height)continue;
        for(const p of parts)p.block.classList.add('lt-compact');
        if(measureColumn(parts)>height)agenda=true;
      }
      card.classList.toggle('lt-agenda',agenda);
      if(agenda){
        layout.style.height='auto';
        for(const p of pieces){
          // Keep the terminal segment, with its resize grip, for a cross-noon habit.
          p.block.hidden=p.end+p.half*halfLength!==endOf(p.item);
          p.block.classList.add('lt-compact');p.block.style.order=p.item.minute;
          p.block.classList.toggle('lt-pm',p.item.minute>=halfLength);
          p.block.classList.remove('lt-joined-before','lt-joined-after');
        }
      }else{
        for(const parts of segments){
          arrangeColumn(parts,height);
          parts.forEach((p,i)=>{
            p.block.style.top=p.top+'px';p.block.style.height=p.height+'px';
            p.block.classList.toggle('lt-pm',p.half===1);
            p.block.classList.toggle('lt-joined-before',parts[i-1]?.end===p.start);
            p.block.classList.toggle('lt-joined-after',parts[i+1]?.start===p.end);
          });
        }
      }
      layout.setAttribute('aria-label',agenda?'Day schedule in time order':'Two twelve-hour timelines');
    }
    for(const t of [0,180,360,540,720]){
      const tick=el('span','lt-tick');tick.dataset.minute=t;tick.style.top=(100*t/halfLength)+'%';
      tick.append(el('b','',String(t/60%12||12)));ruler.append(tick);
    }
    function paint(){
      const plan=read();scrollX=tray.scrollLeft;tray.replaceChildren();
      const scheduled=new Set(plan.items.map(item=>item.key));
      for(const habit of catalog.values()){
        if(scheduled.has(habit.key))continue;
        const label=habit.emoji+' '+habit.name;
        const chip=btn(label,'lt-chip',()=>{if(!suppress)edit(habit);});
        chip.dataset.habitKey=habit.key;chip.title=label;chip.setAttribute('aria-label','Schedule '+label);
        tray.append(chip);
      }
      tray.scrollLeft=scrollX;
      const pos=layout.scrollTop;
      tracks.forEach(t=>t.replaceChildren());rails.forEach(r=>r.replaceChildren());segments=[[],[]];
      for(const item of sorted(plan.items)){
        for(const part of halfParts(item))drawBlock(item,part);
        railMark(item);
      }
      const items=plan.items;fitDay();
      layout.scrollTop=pos;
      savePreset.disabled=!items.length;assignPreset.disabled=api.templates().length===0;
      assignPreset.title=assignPreset.disabled?'Save a day template first.':'Choose a template and date';
      download.disabled=writing||!items.length;
      undo.disabled=!items.length&&!historyFor(date,savedPlan(date)).past.length;
      undo.title='Tap to undo your last timeline edit. Hold to clear this day.';
    }
    picker.onchange=()=>{if(writing||!dateOK(picker.value)){picker.value=date;return;}clearTap();clean();date=picker.value;api.select(date);layout.scrollTop=0;paint();say('');};
    function downloadOptions(){
      const d=modal('Calendar download options'),p=read(),f=el('form','lt-form');
      const at=choiceTime(p.reminder??0);at.required=false;
      if(p.reminder==null)at.value='';
      const reminder=()=>at.value?parseTime(at.value):null;
      const save=btn('Save reminder time','lt-primary');save.type='submit';
      save.disabled=true;at.oninput=()=>{save.disabled=reminder()===p.reminder;};
      f.append(field('Reminder time · blank uses the first habit',at),save);
      f.onsubmit=async e=>{
        e.preventDefault();save.disabled=true;
        if(await update({...p,reminder:reminder()},'Reminder time saved.'))d.close();
        else save.disabled=false;
      };
      if(p.items.length)f.append(btn('Download reminder only','lt-settings',()=>{
        try{downloadFile(buildPacket('reminder',{...p,reminder:reminder()}));d.close();say('Open the .ics file to import the day reminder.');}
        catch(err){f.append(el('p','lt-note',err.message));}
      }));
      if(p.items.length)f.append(btn('Clear this day…','lt-settings',()=>{d.close();confirmClear();}));
      d.append(f);
    }
    function buildPacket(mode,plan=read()){
      const key='lifeledger:calendar-uid:v1',legacy='lifeledger:day-mail:v1';
      if(!calendarUid){
        try{calendarUid=localStorage.getItem(key)||JSON.parse(localStorage.getItem(legacy))?.uid;}catch{}
        calendarUid||=crypto.randomUUID();
        // Retain the event IDs of previously imported days when upgrading.
        try{localStorage.setItem(key,calendarUid);localStorage.removeItem(legacy);}catch{}
      }
      return packet(date,plan,calendarUid,new Date(),mode);
    }
    function targetAt(x,y){
      const viewport=layout.getBoundingClientRect();
      for(const [half,track] of tracks.entries()){
        const header=headers[half].getBoundingClientRect(),r=agenda?header:track.getBoundingClientRect();
        if(x<r.left-4||x>r.right+4)continue;
        const onRail=y>=header.top-3&&y<header.bottom+2;
        if(!onRail&&(agenda||y<viewport.top-5||y>viewport.bottom+10))continue;
        const span=onRail?r.width:r.height,offset=onRail?x-r.left:y-r.top,base=half*halfLength;
        const margin=onRail?2:8;
        const edge=offset<=margin?'start':offset>=span-margin?'end':null;
        return {half,edge,onRail,y,minute:base+halfLength*clamp(offset/span,0,1),span};
      }
      if(agenda&&y>=viewport.top&&y<=viewport.bottom){
        for(const parts of segments)for(const {block,item} of parts){
          if(block.hidden)continue;
          const rect=block.getBoundingClientRect();
          if(x>=rect.left&&x<=rect.right&&y>=rect.top&&y<rect.bottom){
            return {neighbor:item.key,after:y>=rect.top+rect.height/2,block};
          }
        }
      }
      return null;
    }
    function placement(target){
      if(!target){drag.lock=null;return null;}
      const {item,resize,tray:fromTray,origin}=drag;
      const length=item.minute==null?defaultDuration:durationOf(item);
      drag.seam=null;
      if(target.neighbor){
        const other=drag.neighbors.find(h=>h.key===target.neighbor);
        if(!other||other.key===item.key)return null;
        const boundary=target.after?endOf(other):other.minute;
        const at=resize||target.after?boundary:boundary-length;
        if(at<(resize?item.minute+1:0)||at>(resize?dayLength:dayLength-length))return null;
        drag.lock=null;drag.hint=(target.after?'After ':'Before ')+other.name;drag.seam=target;
        return snappedInterval(item,at,resize,[],0,null).next;
      }
      let raw;
      if(target.edge){
        const boundary=(target.half+(target.edge==='end'?1:0))*halfLength;
        raw=!resize&&target.edge==='end'?Math.max(target.half*halfLength,boundary-length):boundary;
        // The fixed day boundaries take priority over nearby habits.
        drag.lock=null;drag.hint=boundary===halfLength?'Noon':'Midnight';
        return snappedInterval(item,raw,resize,[],0,null).next;
      }
      if(fromTray||target.onRail||!origin)raw=target.minute;
      else raw=(resize?endOf(item):item.minute)+target.minute-origin.minute;
      const tolerance=clamp(6*halfLength/target.span,5,16);
      // Short cards are taller than their true interval. Their visible edges
      // are drop targets too, so touching two cards connects their actual times.
      if(!target.onRail){
        let closest=9,connection=null;
        for(const part of segments[target.half]){
          if(part.block.hidden||part.block.dataset.spanKey===item.key)continue;
          const other=drag.neighbors.find(h=>h.key===part.block.dataset.spanKey),rect=part.block.getBoundingClientRect();
          const consider=(distance,at,label)=>{
            if(distance>=closest||at<(resize?item.minute+1:0)||at>(resize?dayLength:dayLength-length))return;
            closest=distance;connection={at,label};
          };
          if(other.minute===target.half*halfLength+part.start)
            consider(Math.abs(target.y-rect.top),other.minute-(resize?0:length),'Before '+other.name);
          if(!resize&&endOf(other)===target.half*halfLength+part.end)
            consider(Math.abs(target.y-rect.bottom),endOf(other),'After '+other.name);
        }
        if(connection){raw=connection.at;drag.lock=connection;}
      }
      const {next,snap}=snappedInterval(item,raw,resize,drag.neighbors,tolerance,drag.lock);
      drag.lock=snap;drag.hint=snap?.label||'';
      return next;
    }
    function clearPreview(){
      card.querySelectorAll('.lt-preview').forEach(n=>n.remove());
      card.querySelectorAll('.lt-drop-before,.lt-drop-after').forEach(n=>n.classList.remove('lt-drop-before','lt-drop-after'));
    }
    function previewCard(item){
      clearPreview();if(!item)return;
      railMark(item,true);
      if(agenda){
        if(drag.seam)drag.seam.block.classList.add(drag.seam.after?'lt-drop-after':'lt-drop-before');
        return;
      }
      for(const part of halfParts(item)){
        const guide=el('div','lt-preview lt-guide');
        guide.style.top=(part.start/halfLength*100)+'%';
        guide.style.height=((part.end-part.start)/halfLength*100)+'%';
        guide.classList.toggle('lt-snapped',!!drag.hint);tracks[part.half].append(guide);
      }
    }
    function clean(){
      if(!drag)return;
      clearTimeout(drag.holdTimer);drag.ghost?.remove();clearPreview();
      card.querySelectorAll('.lt-origin').forEach(n=>n.classList.remove('lt-origin'));
      drag=null;if(fitPending)fitDay();
    }
    // A hold or double tap opens a dialog under the finger. Only a fresh
    // tap may activate its check-in buttons.
    const capture={...events,capture:true};
    document.addEventListener('pointerdown',()=>{heldPointer=null;},capture);
    document.addEventListener('pointerup',e=>{
      if(e.pointerId===heldPointer){e.preventDefault();e.stopImmediatePropagation();}
    },capture);
    document.addEventListener('click',e=>{
      if(heldPointer!==null&&e.detail){heldPointer=null;e.preventDefault();e.stopImmediatePropagation();}
    },capture);
    card.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-resize-key],[data-move-key],[data-habit-key]');
      if(!b||writing||!e.isPrimary||e.button!==0)return;
      const key=b.dataset.resizeKey||b.dataset.moveKey||b.dataset.habitKey;
      if(lastTap&&lastTap.key!==key)clearTap();else clearTimeout(singleTimer);
      suppress=false;
      const item=read().items.find(i=>i.key===key)||catalog.get(key);if(!item)return;
      const face=b.classList.contains('lt-marker');
      activeHalf=Number(b.closest('.lt-track')?.dataset.half)||0;
      drag={item,b,origin:targetAt(e.clientX,e.clientY),id:e.pointerId,x:e.clientX,y:e.clientY,tray:b.classList.contains('lt-chip'),resize:!!b.dataset.resizeKey,
        neighbors:read().items,scroll:tray.scrollLeft};
      if((face||b.dataset.moveKey)&&api.checkin(date,key).available){
        drag.holdTimer=setTimeout(()=>{heldPointer=drag.id;clearTap();suppress=true;clean();complete(item);},550);
      }
      b.setPointerCapture(e.pointerId);
    },events);
    card.addEventListener('contextmenu',e=>{if(e.target.closest('.lt-marker,.lt-move,.lt-grip'))e.preventDefault();},events);
    card.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.mode&&Math.hypot(dx,dy)<6)return;
      clearTimeout(drag.holdTimer);clearTap();
      if(!drag.mode)drag.mode=drag.tray&&e.pointerType==='touch'&&Math.abs(dx)>1.6*Math.abs(dy)?'scroll':'drag';
      if(drag.mode==='scroll'){
        if(e.clientY<tray.getBoundingClientRect().bottom+4){tray.scrollLeft=drag.scroll-dx;return;}
        drag.mode='drag';
      }
      if(!drag.ghost){
        drag.ghost=el('span','lt-ghost');document.body.append(drag.ghost);drag.b.closest('.lt-block')?.classList.add('lt-origin');
      }
      const next=placement(targetAt(e.clientX,e.clientY));
      previewCard(next);
      drag.ghost.textContent=(next&&drag.hint?'⌁ '+drag.hint+' · ':drag.item.emoji+' '+drag.item.name+' · ')+(next?scheduleText(next):'Move onto the clock');
      drag.ghost.style.left=Math.max(6,Math.min(innerWidth-drag.ghost.offsetWidth-6,e.clientX-22))+'px';
      drag.ghost.style.top=Math.max(4,e.clientY-drag.ghost.offsetHeight-12)+'px';
    },events);
    card.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const {item,mode,b}=drag;
      const next=mode==='drag'?placement(targetAt(e.clientX,e.clientY)):null;
      const tappedCard=!mode&&b.matches('.lt-marker,.lt-move');
      if(mode)suppress=true;
      clean();
      if(next)put(next,next.minute,next.duration);
      // Some touch browsers omit the click immediately following a drop.
      else if(tappedCard)tapCard(item,e.pointerId);
    },events);
    function cancelPointer(e){if(drag?.id===e.pointerId){suppress=true;clearTap();clean();}}
    card.addEventListener('pointercancel',cancelPointer,events);
    card.addEventListener('lostpointercapture',cancelPointer,events);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){clearTap();clean();}},events);
    const dock=document.getElementById('ledger-dock');
    let hostWidth=host.clientWidth,dockHeight=dock?.offsetHeight||0;
    const observer=new ResizeObserver(()=>{
      const width=host.clientWidth,height=dock?.offsetHeight||0;
      if(width===hostWidth&&height===dockHeight)return;
      hostWidth=width;dockHeight=height;fitDay();
    });
    observer.observe(host);if(dock)observer.observe(dock);
    window.addEventListener('resize',fitDay,events);
    document.fonts?.ready.then(()=>{if(!controller.signal.aborted)fitDay();});
    activeCleanup=()=>{endUndoPress();clearTap();clean();observer.disconnect();controller.abort();activeCleanup=null;};
    paint();say('');
  }
  window.LedgerDayTimeline={mount,validate,validateTemplates,applyTemplate,packet,unmount:()=>activeCleanup?.()};
})();

/* Planning a habit and recording its completion are separate actions. */
(() => {
  'use strict';
  const zone='America/Winnipeg',mailKey='lifeledger:day-mail:v1', dayLength=1440;
  const empty=()=>({items:[],reminder:null});
  const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  const minuteOK=m=>Number.isInteger(m)&&m>=0&&m<dayLength;
  const defaultDuration=30, dragStep=5;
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
  const timeRange=item=>time(item.minute)+' – '+time(endOf(item));
  const scheduleText=item=>timeRange(item)+' · '+durationText(durationOf(item));
  const timeValue=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const parseTime=v=>/^\d\d:\d\d$/.test(v)?Number(v.slice(0,2))*60+Number(v.slice(-2)):NaN;
  const sorted=rows=>[...rows].sort((a,b)=>a.minute-b.minute||a.name.localeCompare(b.name));
  const longDate=d=>new Intl.DateTimeFormat('en-CA',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
  function instant(date,minute){
    const target=Date.parse(date+'T'+timeValue(minute)+':00Z');
    // Manitoba adopted UTC-5 year-round in November 2026. Older iPhones may still
    // have the previous time-zone database and would export winter alarms an hour late.
    if(date>='2026-11-01')return new Date(target+5*3600000);
    const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    for(const offset of [5,6]){
      const candidate=new Date(target+offset*3600000),parts=Object.fromEntries(fmt.formatToParts(candidate).map(p=>[p.type,p.value]));
      if(parts.year+'-'+parts.month+'-'+parts.day===date&&parts.hour+':'+parts.minute===timeValue(minute))return candidate;
    }
    throw Error('That time is skipped by the clock change in Winnipeg. Pick another reminder time.');
  }
  const ical=s=>s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  function fold(line){
    const encoder=new TextEncoder();let out='',size=0;
    for(const ch of line){const n=encoder.encode(ch).length;if(size+n>75){out+='\r\n ';size=1;}out+=ch;size+=n;}
    return out;
  }
  function packet(date,plan,uid,now=new Date()){
    validate({[date]:plan});
    if(!plan.items.length)throw Error('Place a habit on the timeline first.');
    const rows=sorted(plan.items),at=plan.reminder??rows[0].minute,start=instant(date,at);
    const subject='Life Ledger · '+longDate(date);
    const body=longDate(date)+'\nWinnipeg time\n\n'+rows.map(i=>scheduleText(i)+'  '+i.emoji+' '+i.name).join('\n')+'\n\nDaily reminder · '+time(at);
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Life Ledger//Day Timeline//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',
      'UID:'+uid+'-'+date+'@life-ledger','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+15*60000)),
      'SUMMARY:'+ical(subject),'DESCRIPTION:'+ical(body),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+ical(subject),
      'END:VALARM','END:VEVENT','END:VCALENDAR'];
    return {subject,body,ics:lines.map(fold).join('\r\n')+'\r\n',filename:'Life-Ledger-'+date+'.ics'};
  }
  function submitMail(address,fields,file){
    const form=document.createElement('form');form.method='POST';form.action='https://formsubmit.co/'+encodeURIComponent(address);
    form.enctype='multipart/form-data';form.target='_blank';form.rel='noopener';form.hidden=true;
    for(const [name,value] of Object.entries(fields)){const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.append(input);}
    if(file){
      const transfer=new DataTransfer();transfer.items.add(new File([file.ics],file.filename,{type:'text/calendar;charset=utf-8'}));
      const input=document.createElement('input');input.type='file';input.name='attachment';input.files=transfer.files;
      if(input.files.length!==1)throw Error('This browser could not attach the reminder. Use Download reminder.');
      form.append(input);
    }
    document.body.append(form);
    try{form.submit();}finally{setTimeout(()=>form.remove(),30000);}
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
  function readMail(){try{return JSON.parse(localStorage.getItem(mailKey))||{};}catch{return {};}}
  function saveMail(config){localStorage.setItem(mailKey,JSON.stringify(config));}
  const shortDate=new Intl.DateTimeFormat('en-CA',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
  const pixelsPerMinute=.55;
  const halfLength=dayLength/2;
  function halfParts(item){
    return [0,1].map(half=>({half,start:Math.max(0,item.minute-half*halfLength),end:Math.min(halfLength,endOf(item)-half*halfLength)})).filter(p=>p.start<p.end);
  }

  // Both columns use the same clock. Only stretch an interval when its cards
  // need more room for readable labels or for simultaneous habits.
  function clockLayout(groups,available){
    const marks=new Set([0,180,360,540,720]),needs=new Map();
    function reserve(start,end,height){
      marks.add(start);marks.add(end);
      if(!needs.has(end))needs.set(end,[]);
      needs.get(end).push({start,height});
    }
    for(const column of groups){
      let start=-1,stack=0;
      for(const p of column){
        if(start!==p.start){
          if(stack)reserve(start,p.start,stack);
          start=p.start;stack=0;
        }
        p.offset=stack;
        stack+=p.minimum+4;
        marks.add(p.end);
      }
      if(stack)reserve(start,halfLength,stack);
    }
    const times=[...marks].sort((a,b)=>a-b);
    function positions(scale){
      const ys=new Map([[0,0]]);
      for(let i=1;i<times.length;i++){
        const t=times[i],last=times[i-1];
        let y=ys.get(last)+(t-last)*scale;
        for(const r of needs.get(t)||[])y=Math.max(y,ys.get(r.start)+r.height);
        ys.set(t,y);
      }
      return ys;
    }
    let low=Math.min(.095,available/halfLength),high=available/halfLength;
    for(let i=0;i<10;i++){
      const mid=(low+high)/2;
      if(positions(mid).get(halfLength)>available)high=mid;else low=mid;
    }
    const ys=positions(low);
    return {times,ys,height:ys.get(halfLength)};
  }
  let activeCleanup,activeHalf=0;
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
    let segments=[[],[]],clock=null;
    const status=el('div','lt-status');status.setAttribute('role','status');
    const templates=el('div','lt-template-tools');
    const savePreset=btn('Save day template','lt-tool',()=>templateDialog(false)),assignPreset=btn('Assign template','lt-tool',()=>templateDialog(true));
    templates.append(savePreset,assignPreset);
    const footer=el('div','lt-footer');
    const send=btn('Send my day','lt-primary',()=>sendDay()),settings=btn('Email & reminder','lt-settings',()=>mailDialog());
    footer.append(send,settings);card.append(templates,footer,status);
    function say(message){status.textContent=message;}
    async function update(plan,message,day=date){
      if(writing)return false;writing=true;send.disabled=true;
      try{const ok=await api.save(day,plan);if(!ok)throw Error('Could not save the timeline. Review the Ledger save status and try again.');if(host.isConnected){date=day;picker.value=day;api.select(day);paint();say(message);}return true;}
      catch(e){say(e.message);return false;}finally{writing=false;if(host.isConnected)send.disabled=!read().items.length;}
    }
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
      const blocks=Array.from(document.querySelectorAll('#ledger-view-timeline .lt-block')).filter(b=>b.dataset.spanKey===key);
      const block=blocks.find(b=>Number(b.parentElement.dataset.half)===activeHalf)||blocks[0];
      if(!block)return;
      block.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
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
      function syncRange(){
        const start=parseTime(input.value),length=minutes.valueAsNumber;
        minutes.max=String(minuteOK(start)?dayLength-start:dayLength);
        summary.textContent=minuteOK(start)&&Number.isInteger(length)&&length>0&&start+length<=dayLength?'Ends at '+time(start+length):'';
      }
      input.oninput=syncRange;minutes.oninput=syncRange;syncRange();
      f.append(field('Time in Winnipeg',input),field('Duration (minutes)',minutes),summary);
      const save=btn(existing?'Save changes':'Place habit','lt-primary');save.type='submit';f.append(save);d.append(f);
      f.onsubmit=async e=>{e.preventDefault();save.disabled=true;if(await put(item,parseTime(input.value),minutes.valueAsNumber))d.close();else save.disabled=false;};
      if(existing){
        const record=api.checkin(date,item.key);
        if(record.available)f.prepend(btn(checkLabel(item,record),'lt-check-action',()=>{d.close();complete(item);}));
      }
      if(existing)f.append(btn('Remove from this day','lt-settings',async()=>{if(await update({...p,items:p.items.filter(i=>i.key!==item.key)},'Habit removed from timeline.'))d.close();}));
    }
    function handle(item,cls,text){
      const b=btn(text,cls,()=>{if(!suppress)edit(item);});
      b.dataset.habitKey=item.key;
      const label=item.emoji+' '+item.name+(item.minute!=null?' · '+scheduleText(item):'');
      b.title=label;b.setAttribute('aria-label','Schedule '+label);
      return b;
    }
    function clearTap(){clearTimeout(singleTimer);singleTimer=null;lastTap=null;}
    function faceClick(event,item){
      activeHalf=Number(event.currentTarget.closest('.lt-track')?.dataset.half)||0;
      if(suppress||writing)return;
      if(event.detail===0){clearTap();complete(item);return;}
      const now=performance.now();
      if(lastTap?.key===item.key&&now-lastTap.at<420){
        clearTap();complete(item);return;
      }
      clearTap();lastTap={key:item.key,at:now};
      singleTimer=setTimeout(()=>{clearTap();if(host.isConnected&&!drag)edit(item);},420);
    }
    function drawBlock(item,part){
      const block=el('article','lt-block'),record=api.checkin(date,item.key);
      block.dataset.spanKey=item.key;block.style.setProperty('--lt-extra',Math.round((part.end-part.start)*pixelsPerMinute)+'px');
      if(part.half===1)block.classList.add('lt-pm');
      if(record.saved)block.classList.add('lt-completed');
      const move=btn(item.emoji,'lt-move',event=>{if(event.detail===0)edit(item);else faceClick(event,item);});
      move.dataset.moveKey=item.key;move.title='Drag to move '+item.name;move.setAttribute('aria-label',move.title);
      const face=btn('','lt-marker',event=>faceClick(event,item));face.dataset.habitKey=item.key;
      face.setAttribute('aria-label',item.name+' · '+longDate(date)+' · '+timeRange(item)+(record.saved?' · Completed':' · Scheduled'));
      face.title='Tap to edit. Double-tap or hold to check in.';
      const copy=el('span','lt-marker-copy'),title=el('b','lt-habit-title',item.name),meta=el('small','lt-item-date',shortDate.format(new Date(date+'T12:00:00Z')));
      if(record.saved)meta.append(el('span','lt-done-tag',' · Done'+(record.config?.kind==='qty'?' · '+record.saved+' '+record.config.unit:'')));
      copy.append(title,meta);
      const range=el('span','lt-time-range');
      range.append(el('span','lt-start',time(item.minute)),el('span','lt-until',' – '),el('span','lt-end',time(endOf(item))));
      face.append(copy,range);
      const grip=btn('','lt-grip',()=>{if(!suppress)edit(item);});
      grip.dataset.resizeKey=item.key;grip.title='Pull to change duration';grip.setAttribute('aria-label','Adjust duration of '+item.name+' · '+scheduleText(item));
      grip.append(el('span','lt-grip-icon'),el('small','lt-grip-duration',durationOf(item)+'m'));
      block.append(move,face);
      if(part.end+halfLength*part.half===endOf(item))block.append(grip);
      tracks[part.half].append(block);segments[part.half].push({...part,block});
    }
    function railMark(item,preview=false){
      for(const p of halfParts(item)){
        const mark=el('span','lt-rail-mark'+(preview?' lt-preview':''));
        mark.style.left=(100*p.start/halfLength)+'%';mark.style.width=(100*(p.end-p.start)/halfLength)+'%';
        if(p.half)mark.classList.add('lt-pm');
        if(!preview&&api.checkin(date,item.key).saved)mark.classList.add('lt-rail-done');
        rails[p.half].append(mark);
      }
    }
    function alignClock(){
      if(drag||!layout.clientHeight)return;
      for(const p of segments.flat())p.block.style.height='';
      for(const p of segments.flat())p.minimum=p.block.offsetHeight;
      clock=clockLayout(segments,Math.max(1,layout.clientHeight-16));
      board.style.height=Math.ceil(clock.height+16)+'px';
      for(const column of segments)column.forEach((p,i)=>{
        const y=clock.ys.get(p.start)+p.offset,next=column[i+1];
        const limit=next?clock.ys.get(next.start)+next.offset-4:clock.height;
        p.block.style.top=y+'px';p.block.style.height=Math.max(p.minimum,Math.min(limit,clock.ys.get(p.end))-y)+'px';
      });
      ruler.replaceChildren();
      for(const t of [0,180,360,540,720]){
        const tick=el('span','lt-tick');tick.dataset.minute=t;tick.style.top=clock.ys.get(t)+'px';
        tick.append(el('b','',String(t/60%12||12)));ruler.append(tick);
      }
    }
    function paint(){
      const plan=read();scrollX=tray.scrollLeft;tray.replaceChildren();
      for(const h of catalog.values()){
        const item=plan.items.find(i=>i.key===h.key)||h,b=handle(item,'lt-chip',h.emoji+' '+h.name);
        if(item.minute!=null){
          const record=api.checkin(date,item.key);
          const logged=record.saved?(record.config?.kind==='qty'?'✓ '+record.saved+' '+record.config.unit:'✓ Done'):'';
          b.classList.add('placed');b.classList.toggle('lt-completed',!!record.saved);
          b.append(el('small','lt-tray-range',logged?logged+' · '+timeRange(item):timeRange(item)));
        }
        tray.append(b);
      }
      tray.scrollLeft=scrollX;
      const pos=layout.scrollTop;
      tracks.forEach(t=>t.replaceChildren());rails.forEach(r=>r.replaceChildren());segments=[[],[]];
      for(const item of sorted(plan.items)){
        for(const part of halfParts(item))drawBlock(item,part);
        railMark(item);
      }
      const items=plan.items;alignClock();
      layout.scrollTop=pos;
      savePreset.disabled=!items.length;assignPreset.disabled=api.templates().length===0;
      assignPreset.title=assignPreset.disabled?'Save a day template first.':'Choose a template and date';
      send.disabled=writing||!items.length;
    }
    picker.onchange=()=>{if(writing||!dateOK(picker.value)){picker.value=date;return;}clearTap();clean();date=picker.value;api.select(date);layout.scrollTop=0;paint();say('');};
    function mailDialog(){
      const d=modal('Email & reminder'),cfg=readMail(),p=read(),f=el('form','lt-form');d.append(f);
      const address=el('input');address.type='email';address.required=true;address.autocomplete='email';address.value=cfg.address||'';f.append(field('Your Outlook inbox',address));
      const at=choiceTime(p.reminder??sorted(p.items)[0]?.minute??480);at.required=false;
      if(p.reminder==null)at.value='';f.append(field('Reminder time · blank uses the first habit',at));
      f.append(el('p','lt-note','FormSubmit emails your schedule and .ics attachment to this address. It keeps submitted text for 30 days. Your first email activates delivery and contains no habits.'));
      const ok=btn('','lt-primary');ok.type='submit';f.append(ok);
      const refresh=()=>{ok.textContent=cfg.address===address.value.trim()&&cfg.pending?'I activated my inbox':cfg.address===address.value.trim()&&cfg.ready?'Save settings':'Send activation email';};address.oninput=refresh;refresh();
      f.onsubmit=async e=>{
        e.preventDefault();const recipient=address.value.trim(),changed=cfg.address!==recipient;
        try{
          if(changed||!cfg.ready&&!cfg.pending){
            submitMail(recipient,{_subject:'Activate Life Ledger day emails',Message:'Activate this inbox to receive a day timeline from Life Ledger.',_url:location.origin+location.pathname},null);
            saveMail({...cfg,address:recipient,pending:true,ready:false});say('Open the FormSubmit activation email, then confirm here.');
          }else{saveMail({...cfg,address:recipient,pending:false,ready:true});say('Email settings saved.');}
          const reminder=at.value?parseTime(at.value):null;
          if(reminder!==p.reminder){if(!await update({...p,reminder},'Reminder time saved.'))return;}
          d.close();
        }catch(err){const note=el('p','lt-note',err.message);f.append(note);}
      };
      if(cfg.pending){
        f.append(el('p','lt-note','Open the activation message in your inbox first. Check junk mail if needed.'));
        f.append(btn('Resend activation email','lt-settings',()=>{
          if(address.value.trim()!==cfg.address){address.reportValidity();return;}
          submitMail(cfg.address,{_subject:'Activate Life Ledger day emails',Message:'Activate this inbox to receive a day timeline from Life Ledger.',_url:location.origin+location.pathname},null);
        }));
      }
      if(p.items.length)f.append(btn('Download reminder','lt-settings',()=>{try{const file=buildPacket();const u=URL.createObjectURL(new Blob([file.ics],{type:'text/calendar;charset=utf-8'})),a=el('a');a.href=u;a.download=file.filename;d.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}catch(err){f.append(el('p','lt-note',err.message));}}));
    }
    function buildPacket(){
      const cfg=readMail();let id=cfg.uid;
      if(!id){id=crypto.randomUUID();saveMail({...cfg,uid:id});}
      return packet(date,read(),id);
    }
    function sendDay(){
      const cfg=readMail();if(!cfg.ready||!cfg.address){mailDialog();return;}
      try{const file=buildPacket();submitMail(cfg.address,{_subject:file.subject,Timeline:file.body,_url:location.origin+location.pathname},file);
        say('Delivery opened for '+cfg.address+'. Check the confirmation in the new tab.');send.disabled=true;setTimeout(()=>{if(host.isConnected)send.disabled=writing||!read().items.length;},1500);
      }catch(err){say(err.message);}
    }
    function targetAt(x,y){
      for(const [half,header] of headers.entries()){
        const r=header.getBoundingClientRect();
        if(x>=r.left&&x<=r.right&&y>=r.top-3&&y<=r.bottom+2)
          return {minute:half*halfLength+clamp((x-r.left)/r.width,0,1)*halfLength,onRail:true};
      }
      const viewport=layout.getBoundingClientRect();
      if(!clock||y<viewport.top-5||y>viewport.bottom+5)return null;
      for(const [half,track] of tracks.entries()){
        const r=track.getBoundingClientRect();if(x<r.left||x>r.right)continue;
        const py=clamp(y-r.top,0,clock.height),{times,ys}=clock;
        const i=times.findIndex(t=>ys.get(t)>=py),hi=times[Math.max(0,i)],lo=times[Math.max(0,i-1)];
        const minute=lo===hi?lo:lo+(py-ys.get(lo))*(hi-lo)/(ys.get(hi)-ys.get(lo));
        return {minute:half*halfLength+minute};
      }
      return null;
    }
    function previewCard(item){
      const block=drag.b.closest('.lt-block');if(!block)return;
      const p=halfParts(item).find(p=>p.half===Number(block.parentElement.dataset.half));
      if(p&&drag.resize){
        block.style.setProperty('--lt-extra',Math.round((p.end-p.start)*pixelsPerMinute)+'px');
        block.style.height='';
      }
      block.querySelector('.lt-start').textContent=time(item.minute);
      block.querySelector('.lt-end').textContent=time(endOf(item));
      const duration=block.querySelector('.lt-grip-duration');if(duration)duration.textContent=durationOf(item)+'m';
    }
    function placement(target){
      if(!target)return null;
      const {item,resize,tray:fromTray,origin}=drag,snap=n=>Math.round(n/dragStep)*dragStep;
      const delta=snap(target.minute-(origin?.minute??target.minute));
      if(resize){
        const end=clamp(target.onRail?snap(target.minute):endOf(item)+delta,item.minute+1,dayLength);
        return {...item,duration:end-item.minute};
      }
      const length=item.minute==null?defaultDuration:durationOf(item);
      const proposed=fromTray||target.onRail?snap(target.minute):item.minute+delta;
      const minute=clamp(proposed,0,item.minute==null?dayLength-dragStep:dayLength-length);
      return {...item,minute,duration:Math.min(length,dayLength-minute)};
    }
    function clean(){
      if(!drag)return;
      clearTimeout(drag.holdTimer);if(drag.mode==='drag')previewCard(drag.item);drag.ghost?.remove();
      card.querySelectorAll('.lt-origin').forEach(n=>n.classList.remove('lt-origin'));rails.forEach(r=>r.querySelector('.lt-preview')?.remove());
      drag=null;alignClock();
    }
    // A hold opens a dialog under the finger. Consume its release so it cannot
    // activate a check-in button until a fresh tap starts.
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
        scroll:tray.scrollLeft,touchFace:face&&e.pointerType!=='mouse'};
      if((face||b.dataset.moveKey)&&api.checkin(date,key).available){
        drag.holdTimer=setTimeout(()=>{heldPointer=drag.id;clearTap();suppress=true;clean();complete(item);},550);
      }
      if(!drag.touchFace)b.setPointerCapture(e.pointerId);
    },events);
    card.addEventListener('contextmenu',e=>{if(e.target.closest('.lt-marker,.lt-move,.lt-grip'))e.preventDefault();},events);
    card.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.mode&&Math.hypot(dx,dy)<6)return;
      clearTimeout(drag.holdTimer);clearTap();
      if(drag.touchFace){suppress=true;clean();return;}
      if(!drag.mode)drag.mode=drag.tray&&e.pointerType==='touch'&&Math.abs(dx)>1.6*Math.abs(dy)?'scroll':'drag';
      if(drag.mode==='scroll'){
        if(e.clientY<tray.getBoundingClientRect().bottom+4){tray.scrollLeft=drag.scroll-dx;return;}
        drag.mode='drag';
      }
      if(!drag.ghost){
        drag.ghost=el('span','lt-ghost');document.body.append(drag.ghost);drag.b.closest('.lt-block')?.classList.add('lt-origin');
      }
      const next=placement(targetAt(e.clientX,e.clientY));
      rails.forEach(r=>r.querySelector('.lt-preview')?.remove());if(next){railMark(next,true);previewCard(next);}
      drag.ghost.textContent=drag.item.emoji+' '+drag.item.name+(next?' · '+scheduleText(next):'');
      drag.ghost.style.left=Math.max(6,Math.min(innerWidth-drag.ghost.offsetWidth-6,e.clientX-22))+'px';
      drag.ghost.style.top=Math.max(4,e.clientY-drag.ghost.offsetHeight-12)+'px';
    },events);
    card.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const next=drag.mode==='drag'?placement(targetAt(e.clientX,e.clientY)):null;
      if(drag.mode)suppress=true;
      clean();if(next)put(next,next.minute,next.duration);
    },events);
    function cancelPointer(e){if(drag?.id===e.pointerId){suppress=true;clearTap();clean();}}
    card.addEventListener('pointercancel',cancelPointer,events);
    card.addEventListener('lostpointercapture',cancelPointer,events);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){clearTap();clean();}},events);
    function fitDay(){
      const dock=document.getElementById('ledger-dock');
      const bottom=dock?.getBoundingClientRect().top||innerHeight;
      const cardBox=card.getBoundingClientRect();
      const otherHeight=cardBox.height-layout.offsetHeight;
      const height=clamp(Math.floor(bottom-Math.max(cardBox.top,0)-otherHeight-12),104,540);
      if(layout.style.height!==height+'px')layout.style.height=height+'px';
      alignClock();
    }
    const observer=new ResizeObserver(fitDay);observer.observe(card);
    const dock=document.getElementById('ledger-dock');if(dock)observer.observe(dock);
    window.addEventListener('resize',fitDay,events);
    document.fonts?.ready.then(()=>{if(!controller.signal.aborted)alignClock();});
    activeCleanup=()=>{clearTap();clean();observer.disconnect();controller.abort();activeCleanup=null;};
    paint();say('Drag a habit to a time. Double-tap or hold to check in.');
  }
  window.LedgerDayTimeline={mount,validate,validateTemplates,applyTemplate,packet,unmount:()=>activeCleanup?.()};
})();

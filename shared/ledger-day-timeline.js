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
      if(!dateOK(date)||!plan||!Array.isArray(plan.items)||plan.items.length>200||!(plan.reminder==null||minuteOK(plan.reminder)))throw Error('Invalid day timeline.');
      const seen=new Set();
      for(const item of plan.items){
        if(!item||typeof item.key!=='string'||!item.key||seen.has(item.key)||!minuteOK(item.minute)||typeof item.name!=='string'||typeof item.emoji!=='string')throw Error('Invalid scheduled habit.');
        if(item.duration!==undefined&&(!Number.isInteger(item.duration)||item.duration<1||item.minute+item.duration>dayLength))throw Error('Invalid scheduled habit duration.');
        seen.add(item.key);
      }
    }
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
  // Allocate a lane only while intervals overlap. Consecutive habits share the same lane.
  function daySegments(items,half){
    const base=half*720,segments=sorted(items).map(item=>({
      item,start:Math.max(0,item.minute-base),end:Math.min(720,endOf(item)-base)
    })).filter(s=>s.start<s.end);
    let group=[],lanes=[],groupEnd=0;
    function finishGroup(){
      for(const s of group)s.columns=lanes.length;
      group=[];lanes=[];
    }
    for(const s of segments){
      if(!group.length||s.start>=groupEnd){finishGroup();groupEnd=s.end;}
      groupEnd=Math.max(groupEnd,s.end);
      let lane=lanes.findIndex(previous=>previous.end<=s.start);
      if(lane<0)lane=lanes.length;
      s.lane=lane;lanes[lane]=s;group.push(s);
    }
    finishGroup();
    return segments;
  }
  let activeCleanup;
  function mount(host,api){
    activeCleanup?.();
    const controller=new AbortController(),events={signal:controller.signal};
    let date=api.date(),writing=false,drag=null,suppress=false,observer=null,scrollX=0;
    const catalog=new Map(api.habits().map(h=>[h.key,h]));
    const read=()=>{const p=api.read(date)||empty();return {...p,items:p.items.map(i=>({...i,...(catalog.get(i.key)||{})}))};};
    host.replaceChildren();const card=el('section','lt-card');card.setAttribute('aria-label','Full day habit timeline');host.append(card);
    const title=el('div','lt-heading');title.append(el('h1','','Day timeline'));
    const picker=el('input','lt-date');picker.type='date';picker.value=date;picker.setAttribute('aria-label','Timeline date');title.append(picker);card.append(title);
    const tray=el('div','lt-tray');tray.setAttribute('aria-label','Habits to schedule');card.append(tray);
    const layout=el('div','lt-layout');card.append(layout);
    const status=el('div','lt-status');status.setAttribute('role','status');
    const footer=el('div','lt-footer');
    const send=btn('Send my day','lt-primary',()=>sendDay());const settings=btn('Email & reminder','lt-settings',()=>mailDialog());footer.append(send,settings);card.append(footer,status);
    const tracks=[];
    for(const [i,name] of ['Midnight to noon','Noon to midnight'].entries()){
      const section=el('section','lt-half');section.append(el('h2','',name));const track=el('div','lt-track');track.dataset.half=i;section.append(track);layout.append(section);tracks.push(track);
    }
    function say(message){status.textContent=message;}
    async function update(plan,message){
      if(writing)return false;writing=true;send.disabled=true;
      try{const ok=await api.save(date,plan);if(!ok)throw Error('Could not save the timeline. Review the Ledger save status and try again.');if(host.isConnected){paint();say(message);}return true;}
      catch(e){say(e.message);return false;}finally{writing=false;if(host.isConnected)send.disabled=!read().items.length;}
    }
    function put(item,minute,duration){
      const p=read(),next={key:item.key,emoji:item.emoji,name:item.name,minute,duration};
      return update({...p,items:[...p.items.filter(i=>i.key!==item.key),next]},item.name+' · '+scheduleText(next));
    }
    function checkLabel(item,record){
      if(!record.saved)return 'Mark '+item.name+' complete';
      return record.config?.kind==='count'?'Clear '+item.name+' check-in':'Edit '+item.name+' · '+record.saved+' '+record.config?.unit;
    }
    function focusCheck(key){
      const checks=document.querySelectorAll('#ledger-view-timeline .lt-check');
      Array.from(checks).find(button=>button.dataset.completeKey===key)?.focus({preventScroll:true});
    }
    async function complete(item){
      if(writing||suppress)return;
      const day=date,key=item.key,record=api.checkin(day,key);
      if(!record.available)return;
      async function commit(amount){
        if(writing)return false;
        writing=true;
        try{return await api.log(day,key,amount);}finally{writing=false;}
      }
      if(record.config.kind==='count'){if(await commit(record.saved?0:1))focusCheck(key);return;}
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
        if(await commit(amount)){d.close();focusCheck(key);}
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
    function drawBlock(track,half,s,preview){
      const {item,start,end,lane,columns}=s;
      const block=el('div',preview?'lt-block lt-preview':'lt-block');
      block.dataset.spanKey=item.key;
      block.style.top=start/720*100+'%';block.style.height=(end-start)/720*100+'%';
      // The hour labels occupy the first 20px of each half.
      block.style.left='calc('+100*lane/columns+'% + '+20*(1-lane/columns)+'px)';
      block.style.width='calc('+100/columns+'% - '+(20/columns+1)+'px)';
      const height=track.clientHeight*(end-start)/720;
      block.classList.toggle('lt-compact',height<55);
      block.classList.toggle('lt-short',height<30);
      if(s.caption)block.classList.add('lt-caption-'+s.caption);
      if(preview)block.setAttribute('aria-hidden','true');
      const face=preview?el('span','lt-marker'):handle(item,'lt-marker','');
      const title=el('span','lt-habit-title');
      title.append(el('span','lt-emoji',item.emoji),el('b','',item.name));
      const copy=el('span','lt-marker-copy');
      copy.append(title,el('small','lt-time-range',timeRange(item)));
      face.append(copy);block.append(face);
      const record=api.checkin(date,item.key);
      if(record.saved){block.classList.add('lt-completed');face.title+=' · Completed';}
      if(!preview&&record.available){
        const check=btn('','lt-check',()=>complete(item));
        check.dataset.completeKey=item.key;check.title=checkLabel(item,record);check.setAttribute('aria-label',check.title);
        check.setAttribute('aria-pressed',String(!!record.saved));block.classList.add('lt-checkable');block.append(check);
      }
      if(end+half*720===endOf(item)){
        const grip=preview?el('span','lt-grip'):btn('','lt-grip',()=>{if(!suppress)edit(item);});
        if(!preview){
          grip.dataset.resizeKey=item.key;grip.title='Pull to change duration';
          grip.setAttribute('aria-label','Adjust duration of '+item.name+' · '+scheduleText(item));
        }
        grip.append(el('span','lt-grip-icon'),el('small','lt-grip-duration',durationOf(item)+'m'));block.append(grip);
      }
      track.append(block);
    }
    function renderBlocks(track,half,items,previewKey){
      const segments=daySegments(items,half),height=track.clientHeight;
      for(const s of segments){
        if(previewKey!==undefined&&s.item.key!==previewKey)continue;
        // Short cards retain their precise edges. A caption may use free space in its lane.
        if(height*(s.end-s.start)/720<30){
          const neighbours=segments.filter(o=>o!==s&&s.lane/s.columns<(o.lane+1)/o.columns&&o.lane/o.columns<(s.lane+1)/s.columns);
          const next=Math.min(720,...neighbours.filter(o=>o.start>=s.end).map(o=>o.start));
          const prev=Math.max(0,...neighbours.filter(o=>o.end<=s.start).map(o=>o.end));
          if(height*(next-s.end)/720>=60)s.caption='after';
          else if(height*(s.start-prev)/720>=60)s.caption='before';
        }
        drawBlock(track,half,s,previewKey!==undefined);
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
      tracks.forEach((track,half)=>{
        track.replaceChildren();
        for(const hour of [0,3,6,9,12]){const tick=el('span','lt-tick',hour%12||12);tick.style.top=(hour/12*100)+'%';track.append(tick);}
        renderBlocks(track,half,plan.items);
      });send.disabled=writing||!plan.items.length;
    }
    picker.onchange=()=>{if(writing||!dateOK(picker.value)){picker.value=date;return;}date=picker.value;api.select(date);paint();say('');};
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
    function targetAt(x,y,margin=0){
      for(const [half,t] of tracks.entries()){
        const r=t.getBoundingClientRect();
        if(x>=r.left&&x<=r.right&&r.height&&y>=r.top-margin&&y<=r.bottom+margin)
          return {t,half,minute:half*720+clamp((y-r.top)/r.height,0,1)*720};
      }
      return null;
    }
    function placement(target){
      if(!target)return null;
      const {item,origin,resize,tray:fromTray}=drag;
      const delta=origin?target.minute-origin.minute:0;
      const snap=n=>Math.round(n/dragStep)*dragStep;
      if(resize){
        const end=clamp(endOf(item)+snap(delta),item.minute+1,dayLength);
        return {...item,duration:end-item.minute};
      }
      const length=item.minute==null?defaultDuration:durationOf(item);
      const proposed=fromTray?snap(target.minute):item.minute+snap(delta);
      const minute=clamp(proposed,0,item.minute==null?dayLength-dragStep:dayLength-length);
      return {...item,minute,duration:Math.min(length,dayLength-minute)};
    }
    function clearPreview(){
      card.querySelectorAll('.lt-preview').forEach(n=>n.remove());
      tracks.forEach(t=>t.classList.remove('lt-target'));
    }
    function clean(){
      if(!drag)return;
      drag.ghost?.remove();card.querySelectorAll('.lt-origin').forEach(n=>n.classList.remove('lt-origin'));clearPreview();
      card.classList.remove('lt-dragging');drag=null;
    }
    card.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-resize-key],[data-habit-key]');
      if(drag||!b||writing||!e.isPrimary||e.button!==0)return;
      const key=b.dataset.resizeKey||b.dataset.habitKey;
      const item=read().items.find(i=>i.key===key)||catalog.get(key);if(!item)return;
      const trayItem=b.classList.contains('lt-chip'),origin=trayItem?null:targetAt(e.clientX,e.clientY,24);
      if(!trayItem&&!origin)return;
      const rect=b.getBoundingClientRect();
      const onEnd=!trayItem&&b.matches('.lt-marker')&&rect.height>=22&&e.clientY>=rect.bottom-5&&b.parentElement.querySelector('.lt-grip');
      drag={b,item,id:e.pointerId,x:e.clientX,y:e.clientY,tray:trayItem,resize:!!(b.dataset.resizeKey||onEnd),origin,scroll:tray.scrollLeft};
      b.setPointerCapture(e.pointerId);
    },events);
    card.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.mode&&Math.hypot(dx,dy)<4)return;
      if(!drag.mode)drag.mode=drag.tray&&e.pointerType==='touch'&&Math.abs(dx)>1.6*Math.abs(dy)?'scroll':'drag';
      if(drag.mode==='scroll'){
        if(e.clientY<tray.getBoundingClientRect().bottom+4){tray.scrollLeft=drag.scroll-dx;return;}
        drag.mode='drag';
      }
      if(!drag.ghost){
        drag.ghost=el('span','lt-ghost');document.body.append(drag.ghost);
        card.querySelectorAll('.lt-block').forEach(n=>n.classList.toggle('lt-origin',n.dataset.spanKey===drag.item.key));
        card.classList.add('lt-dragging');
      }
      const target=targetAt(e.clientX,e.clientY,drag.resize?22:0),next=placement(target);
      clearPreview();
      if(next){
        const proposed=[...read().items.filter(i=>i.key!==next.key),next];
        tracks.forEach((t,i)=>renderBlocks(t,i,proposed,next.key));target.t.classList.add('lt-target');
      }
      drag.ghost.textContent=drag.item.emoji+' '+drag.item.name+(next?' · '+scheduleText(next):'');
      drag.ghost.style.left=Math.max(6,Math.min(innerWidth-drag.ghost.offsetWidth-6,e.clientX-22))+'px';
      drag.ghost.style.top=Math.max(4,e.clientY-drag.ghost.offsetHeight-12)+'px';
    },events);
    card.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const {mode,resize}=drag,next=mode==='drag'?placement(targetAt(e.clientX,e.clientY,resize?22:0)):null;
      clean();
      if(mode){suppress=true;setTimeout(()=>{suppress=false;},220);}
      if(next)put(next,next.minute,next.duration);
    },events);
    function cancelPointer(e){if(drag?.id===e.pointerId)clean();}
    card.addEventListener('pointercancel',cancelPointer,events);
    card.addEventListener('lostpointercapture',cancelPointer,events);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')clean();},events);
    if(window.ResizeObserver){let last=0;observer=new ResizeObserver(()=>{const height=tracks[0].clientHeight;if(last!==height&&!drag){last=height;paint();}});observer.observe(tracks[0]);}
    activeCleanup=()=>{clean();observer?.disconnect();controller.abort();activeCleanup=null;};
    paint();say('Drag a habit to a time. Pull its grip up or down to change its length.');
  }
  window.LedgerDayTimeline={mount,validate,packet,unmount:()=>activeCleanup?.()};
})();

/* Day planning is independent of the check-in and its rewards. */
(() => {
  'use strict';
  const zone='America/Winnipeg',mailKey='lifeledger:day-mail:v1', dayLength=1440;
  const empty=()=>({items:[],reminder:null});
  const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  const minuteOK=m=>Number.isInteger(m)&&m>=0&&m<dayLength;
  function validate(records){
    if(!records||Array.isArray(records)||typeof records!=='object')throw Error('Invalid day timelines.');
    for(const [date,plan] of Object.entries(records)){
      if(!dateOK(date)||!plan||!Array.isArray(plan.items)||plan.items.length>200||!(plan.reminder==null||minuteOK(plan.reminder)))throw Error('Invalid day timeline.');
      const seen=new Set();
      for(const item of plan.items){
        if(!item||typeof item.key!=='string'||!item.key||seen.has(item.key)||!minuteOK(item.minute)||typeof item.name!=='string'||typeof item.emoji!=='string')throw Error('Invalid scheduled habit.');
        seen.add(item.key);
      }
    }
  }
  const time=m=>String(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m<720?' AM':' PM');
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
    const body=longDate(date)+'\nWinnipeg time\n\n'+rows.map(i=>time(i.minute)+'  '+i.emoji+' '+i.name).join('\n')+'\n\nDaily reminder · '+time(at);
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
  function modal(title){
    const d=el('dialog','lt-dialog'),heading=el('h2','',title);heading.id='lt-dialog-title';d.setAttribute('aria-labelledby',heading.id);d.append(heading);
    const close=btn('Close','lt-close',()=>d.close());d.append(close);d.addEventListener('close',()=>d.remove(),{once:true});
    document.body.append(d);d.showModal();return d;
  }
  function readMail(){try{return JSON.parse(localStorage.getItem(mailKey))||{};}catch{return {};}}
  function saveMail(config){localStorage.setItem(mailKey,JSON.stringify(config));}
  function packLabels(input,height){
    const rows=sorted(input);if(!rows.length)return [];
    const capacity=Math.max(1,Math.floor(height/34)),groups=rows.map(row=>[row]);
    while(groups.length>capacity){
      let best=0;
      for(let i=1;i<groups.length-1;i++)if(groups[i+1][0].minute-groups[i].at(-1).minute<groups[best+1][0].minute-groups[best].at(-1).minute)best=i;
      groups[best].push(...groups.splice(best+1,1)[0]);
    }
    let previous=-34;
    return groups.map((items,i)=>{
      const y=(items[0].minute%720)/720*height,top=Math.min(Math.max(y-15,previous+34,0),height-(groups.length-i)*34);
      previous=top;return {items,top:Math.max(0,top),y};
    });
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
    function put(item,minute){
      const p=read(),next={key:item.key,emoji:item.emoji,name:item.name,minute};
      return update({...p,items:[...p.items.filter(i=>i.key!==item.key),next]},item.name+' · '+time(minute));
    }
    function edit(item){
      const p=read(),existing=p.items.find(i=>i.key===item.key),d=modal(item.emoji+' '+item.name),f=el('form','lt-form');
      const input=choiceTime(existing?.minute??540);f.append(field('Time in Winnipeg',input));
      const save=btn(existing?'Save time':'Place habit','lt-primary');save.type='submit';f.append(save);d.append(f);
      f.onsubmit=async e=>{e.preventDefault();save.disabled=true;if(await put(item,parseTime(input.value)))d.close();else save.disabled=false;};
      if(existing)f.append(btn('Remove from this day','lt-settings',async()=>{if(await update({...p,items:p.items.filter(i=>i.key!==item.key)},'Habit removed from timeline.'))d.close();}));
    }
    function choose(items){
      if(items.length===1)return edit(items[0]);
      const d=modal('Habits at this time');for(const i of items)d.append(btn(time(i.minute)+'  '+i.emoji+' '+i.name,'lt-list-choice',()=>{d.close();edit(i);}));
    }
    function handle(item,cls,text,items=[item]){
      const b=btn(text,cls,()=>{if(!suppress)choose(items);});b.dataset.habitKey=item.key;b.title=item.emoji+' '+item.name;
      b.setAttribute('aria-label',(items.length>1?'Edit '+items.length+' habits starting at '+time(item.minute):'Schedule '+item.emoji+' '+item.name+(item.minute!=null?' at '+time(item.minute):'')));
      return b;
    }
    function paint(){
      const plan=read();scrollX=tray.scrollLeft;tray.replaceChildren();
      for(const h of catalog.values()){const item=plan.items.find(i=>i.key===h.key)||h,b=handle(item,'lt-chip',h.emoji+' '+h.name);if(item.minute!=null)b.classList.add('placed');tray.append(b);}
      tray.scrollLeft=scrollX;
      tracks.forEach((track,half)=>{
        track.replaceChildren();const height=track.clientHeight||270;
        for(const hour of [0,3,6,9,12]){const tick=el('span','lt-tick',hour%12||12);tick.style.top=(hour/12*100)+'%';track.append(tick);}
        const items=plan.items.filter(i=>Math.floor(i.minute/720)===half);
        for(const i of items){const pin=el('i','lt-pin');pin.style.top=(i.minute%720/720*100)+'%';track.append(pin);}
        for(const g of packLabels(items,height)){
          const item=g.items[0],b=handle(item,'lt-marker','',g.items);b.style.top=g.top+'px';
          b.append(el('span','lt-emoji',item.emoji));const copy=el('span','lt-marker-copy');copy.append(el('small','',time(item.minute)),el('b','',item.name+(g.items.length>1?' +'+(g.items.length-1):'')));b.append(copy);track.append(b);
          if(g.items.length>1)b.dataset.group='true';
        }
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
    function targetAt(x,y){
      for(const [half,t] of tracks.entries()){const r=t.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){const m=Math.round((y-r.top)/r.height*720/15)*15;return {t,minute:half*720+Math.min(705,Math.max(0,m))};}}return null;
    }
    function clean(){if(!drag)return;drag.ghost?.remove();card.classList.remove('lt-dragging');tracks.forEach(t=>t.classList.remove('lt-target'));drag=null;}
    card.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-habit-key]');if(!b||b.dataset.group||writing||!e.isPrimary||e.button!==0)return;
      const item=read().items.find(i=>i.key===b.dataset.habitKey)||catalog.get(b.dataset.habitKey);if(!item)return;
      drag={b,item,id:e.pointerId,x:e.clientX,y:e.clientY,tray:b.classList.contains('lt-chip'),scroll:tray.scrollLeft};b.setPointerCapture(e.pointerId);
    },events);
    card.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.mode&&Math.hypot(dx,dy)<6)return;
      if(!drag.mode)drag.mode=drag.tray&&e.pointerType==='touch'&&Math.abs(dx)>1.6*Math.abs(dy)?'scroll':'move';
      if(drag.mode==='scroll'){tray.scrollLeft=drag.scroll-dx;return;}
      if(!drag.ghost){drag.ghost=el('span','lt-ghost');document.body.append(drag.ghost);card.classList.add('lt-dragging');}
      const target=targetAt(e.clientX,e.clientY);
      drag.ghost.textContent=drag.item.emoji+' '+drag.item.name+(target?' · '+time(target.minute):'');
      drag.ghost.style.left=Math.max(6,Math.min(innerWidth-drag.ghost.offsetWidth-6,e.clientX-22))+'px';drag.ghost.style.top=Math.max(4,e.clientY-45)+'px';
      tracks.forEach(t=>t.classList.toggle('lt-target',t===target?.t));
    },events);
    card.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;const {mode,item}=drag;
      const target=targetAt(e.clientX,e.clientY);clean();
      if(mode){suppress=true;setTimeout(()=>{suppress=false;},220);if(mode==='move'&&target)put(item,target.minute);}
    },events);
    card.addEventListener('pointercancel',clean,events);card.addEventListener('lostpointercapture',clean,events);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')clean();},events);
    if(window.ResizeObserver){let last=0;observer=new ResizeObserver(()=>{const height=tracks[0].clientHeight;if(last!==height&&!drag){last=height;paint();}});observer.observe(tracks[0]);}
    activeCleanup=()=>{clean();observer?.disconnect();controller.abort();activeCleanup=null;};
    paint();say(read().items.length?'':'Drag a habit onto a time, or tap it to choose a time.');
  }
  window.LedgerDayTimeline={mount,validate,packet,unmount:()=>activeCleanup?.()};
})();

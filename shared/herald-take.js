/* Session-only clip editing. Original files are never modified. */
(()=>{
  'use strict';
  const E=globalThis.HeraldEdits;
  const script=typeof document==='undefined'?null:document.currentScript;
  const workerURL=script?new URL('herald-transcribe.worker.js?v=6934911b7a22',script.src):null;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const round=n=>Math.round(1000*n)/1000;
  const time=t=>String(+t.toFixed(2))+'s';
  const esc=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(act,title,attrs='',primary=false)=>'<button type="button" class="hc-btn'+(primary?' hc-primary':'')+'" data-ht="'+act+'" '+attrs+'>'+esc(title)+'</button>';
  const clean=text=>String(text??'').replace(/-->/g,' ').replace(/[<>]/g,'').replace(/\s+/g,' ').trim();
  const sum=cuts=>cuts.reduce((n,c)=>n+c.end-c.start,0);
  // The renderer, captions and duration display share this exact selection.
  function active(items,start,end){
    const ranges=items.filter(c=>c.selected&&c.start>=start-.0001&&c.end<=end+.0001&&c.end-c.start>=.05)
      .map(c=>({start:Math.max(c.start,start),end:Math.min(c.end,end)})).sort((a,b)=>a.start-b.start);
    const merged=[];
    for(const cut of ranges){
      const prev=merged.at(-1);
      if(prev&&cut.start<=prev.end+.0001)prev.end=Math.max(prev.end,cut.end);
      else merged.push(cut);
    }
    return merged;
  }
  // Only shorten silence supported by the audio scan. A conflict with a
  // transcript or a user's mark vetoes that particular edit, not the whole take.
  function quietPlan(s,items){
    const none={start:s.start,end:s.end,pauses:0,seconds:0,additions:[]};
    if(!s.valid||s.dirty||s.cancelPending||!(s.end>s.start))return none;
    const reserved=items.filter(c=>c.selected||c.keep||c.kind!=='pause');
    const clear=(a,b)=>!reserved.some(c=>c.end>a&&c.start<b)&&
      !s.words?.some(w=>w.end>a&&w.start<b);
    const range=s.suggestion;
    const start=range?.start>s.start+.2&&range.start<s.end&&clear(s.start,range.start)?range.start:s.start;
    const end=range?.end<s.end-.2&&range.end>s.start&&clear(range.end,s.end)?range.end:s.end;
    const additions=items.filter(c=>c.kind==='pause'&&!c.selected&&!c.keep&&
      c.start>=start&&c.end<=end&&c.end-c.start>=.05&&clear(c.start,c.end));
    const before=s.end-s.start-sum(active(items,s.start,s.end));
    const after=end-start-sum(active([...items,...additions.map(c=>({...c,selected:true}))],start,end));
    if(after<.1-1e-8||before-after<.05-1e-8)return none;
    return {start,end,pauses:additions.length,seconds:before-after,additions};
  }
  function groups(words){
    const lines=[];
    for(let i=0;i<words.length;i++){
      const word=words[i],prev=lines.at(-1);
      if(!prev||word.start-prev.end>.6||prev.text.length+word.text.length>=36||/[.!?]$/.test(prev.text)){
        lines.push({first:i,last:i,start:word.start,end:word.end,text:word.text});
      }else{
        prev.text+=' '+word.text;prev.end=word.end;prev.last=i;
      }
    }
    return lines;
  }
  function corrected(words,lines,values){
    return lines.flatMap((line,i)=>{
      const text=clean(values[i]);
      if(!text)return [];
      const source=words.slice(line.first,line.last+1);
      const split=text.split(' ');
      if(split.length===source.length)return source.map((word,j)=>({...word,text:split[j]}));
      return E.words([{text,start:line.start,end:line.end}]);
    });
  }
  async function decode(file,length){
    const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
    if(!Offline||!(length>0&&length<=180))throw Error('Audio analysis needs a compatible browser and a clip under three minutes.');
    const decoder=new Offline(1,1,16000);
    const limit=80*1024*1024;
    async function read(blob){
      if(blob.size>limit)throw Error();
      const audio=await decoder.decodeAudioData(await blob.arrayBuffer());
      if(Math.abs(audio.duration-length)>.15||audio.sampleRate!==16000||!audio.numberOfChannels)throw Error();
      const mono=new Float32Array(audio.length),peak=new Float32Array(audio.length);
      for(let c=0;c<audio.numberOfChannels;c++){
        const channel=audio.getChannelData(c);
        for(let i=0;i<audio.length;i++){
          mono[i]+=channel[i]/audio.numberOfChannels;
          peak[i]=Math.max(peak[i],Math.abs(channel[i]));
        }
      }
      return {peak,mono};
    }
    if(globalThis.HeraldJoin?.audioOnly&&(/mp4|quicktime/i.test(file.type)||/\.(mp4|mov|m4v)$/i.test(file.name))){
      try{return await read(await HeraldJoin.audioOnly(file));}catch{/* Try the original container if small enough. */}
    }
    if(file.size>limit)throw Error('This format is too large to analyse. Try a shorter clip, import captions or add a cut manually.');
    try{return await read(file);}catch{throw Error('The browser could not read this audio. Import captions or add a cut manually.');}
  }
  function markup(){
    return '<div class="ht-section"><h3>Pauses and retakes</h3>'+
      '<div class="hc-actions"><button type="button" class="hc-btn" data-ha="quiet">Scan for pauses</button>'+
      '<button type="button" class="hc-btn hc-primary" data-ha="apply" hidden>Apply trim</button></div>'+
      '<p class="ha-sound" role="status"></p><div class="ht-list"></div>'+
      '<p class="ht-feedback" role="status"></p>'+
      '<details class="hc-more ht-manual"><summary>Mark a cut yourself</summary>'+
      '<div class="ha-trims"><label class="hc-field">From · seconds<input inputmode="decimal" class="ht-from"></label>'+
      '<label class="hc-field">To · seconds<input inputmode="decimal" class="ht-to"></label></div>'+
      '<div class="hc-actions">'+button('from','Mark start')+button('to','Mark end')+button('insert','Add cut','',true)+'</div>'+
      '<p class="ht-alert" role="status"></p></details></div>'+
      '<div class="ht-section ht-speech"><h3>Timed captions</h3>'+
      '<p class="ht-source"></p><div class="hc-actions">'+button('speech','Transcribe','',true)+button('import','Import SRT or VTT')+
      button('stop','Cancel analysis','hidden')+'</div>'+
      '<input class="ht-import" type="file" accept=".srt,.vtt,text/vtt,application/x-subrip" hidden aria-label="Import timed captions">'+
      '<p class="ht-download">English transcription runs on this device. The first use downloads about 65 MB from Hugging Face and jsDelivr. Keep Herald open.</p>'+
      '<p class="ht-note" role="status"></p><div class="ht-editor"></div></div>';
  }
  function workspace(root,{update,sync,busy,quietEdges,progress}){
    let task=null,worker=null,playing=null;
    function stopPreview(){
      if(!playing)return;
      const {video,check}=playing;
      playing=null;
      video.removeEventListener('timeupdate',check);video.removeEventListener('pause',stopPreview);
      video.pause();
    }
    function listen(s,range,note){
      stopPreview();
      root.querySelectorAll('video').forEach(v=>v.pause());
      const video=s.video;
      const check=()=>{if(video.currentTime>=range.end+.5)stopPreview();};
      playing={video,check};
      video.addEventListener('timeupdate',check);video.addEventListener('pause',stopPreview);
      video.currentTime=Math.max(0,range.start-.55);
      video.play().catch(()=>{if(playing?.video===video){stopPreview();note.textContent='Tap play on the preview to listen.';}});
    }
    function abort(s){
      if(task?.s!==s)return;
      const t=task;task=null;t.cancel?.();
      t.note.textContent='Cancelled. Your current edits are unchanged.';
      t.stop.hidden=true;
      sync();
    }
    function lock(){
      root.querySelectorAll('[data-ht="speech"],[data-ht="import"],[data-ha="quiet"]').forEach(el=>el.disabled=!!task);
    }
    function recognise(samples,op){
      return new Promise((resolve,reject)=>{
        if(!worker)worker=new Worker(workerURL,{type:'module'});
        const timer=setTimeout(()=>finish(Error('Transcription took too long. Retry or import SRT or VTT.')),300000);
        let finished=false;
        function finish(error,words){
          if(finished)return;
          finished=true;clearTimeout(timer);
          if(worker)worker.onmessage=worker.onerror=null;
          if(error){worker?.terminate();worker=null;reject(error);}
          else resolve(words);
        }
        op.cancel=()=>finish(Error('Cancelled.'));
        worker.onerror=event=>{event.preventDefault();finish(Error('The transcription engine could not load. Check your connection or import captions.'));};
        worker.onmessage=({data})=>{
          if(data.status==='progress'){op.note.textContent=data.message;progress?.(op.s,data.message);}
          if(data.status==='error')finish(Error(data.message));
          if(data.status==='ready')finish(null,data.words);
        };
        try{worker.postMessage({samples},[samples.buffer]);}catch{finish(Error('Transcription could not start on this device.'));}
      });
    }
    function attach(s){
      const view=s.row.querySelector('.ht');
      view.innerHTML=markup();
      const $=selector=>view.querySelector(selector);
      const note=$('.ht-note'),feedback=$('.ht-feedback'),list=$('.ht-list'),sound=$('.ha-sound');
      const apply=$('[data-ha=apply]'),editor=$('.ht-editor'),stop=$('[data-ht=stop]');
      let items=[],lines=[],origin='',closed=false,backup=null;
      const inside=c=>s.valid&&c.start>=s.start-.0001&&c.end<=s.end+.0001;
      const rangeText=c=>time(c.start)+' to '+time(c.end);
      const kinds={pause:'Quiet pause',restart:'Possible false start',manual:'Manual cut'};
      s.cuts=[];s.words=[];
      function replace(kind,candidates){
        const old=items.filter(c=>c.kind===kind);
        items=items.filter(c=>c.kind!==kind);
        // Keep a cut already chosen by the editor even if correcting the
        // transcript means its original phrase is no longer repeated.
        for(const c of old)if(c.selected&&!candidates.some(n=>n.start===c.start&&n.end===c.end)){
          items.push({...c,kind:'manual',text:''});
        }
        for(const {start,end,text} of candidates.slice(0,100)){
          const prev=old.find(c=>c.start===start&&c.end===end);
          items.push({kind,start,end,text,selected:!!prev?.selected,keep:!!prev?.keep});
        }
        items.sort((a,b)=>a.start-b.start);
      }
      function recompute(){
        s.cuts=s.valid?active(items,s.start,s.end):[];
        if(s.valid&&s.end-s.start-sum(s.cuts)<.1-1e-8){
          s.cuts=[];return false;
        }
        return true;
      }
      function draw(){
        if(closed)return;
        const pos=list.querySelector('input:focus')?.dataset.select;
        const count=items.filter(inside).length;
        const pauses=items.filter(c=>c.kind==='pause'&&inside(c));
        const delta=sum(s.cuts);
        const all=pauses.length&&pauses.every(c=>c.selected);
        list.innerHTML=!items.length?'':(count?'<p class="ht-lead">Check a range to cut it. Listen plays the original.</p>':'')+
          items.map((c,i)=>!inside(c)?'':'<div class="ht-item">'+
            '<label class="hc-check"><input type="checkbox" data-select="'+i+'" '+(c.selected?'checked':'')+'><span>'+
            kinds[c.kind]+'<small>'+rangeText(c)+'</small></span></label>'+
            button('listen','Listen','data-id="'+i+'" aria-label="Listen to '+kinds[c.kind].toLowerCase()+' at '+time(c.start)+'"')+
            (c.text?'<p>“'+esc(c.text)+'”</p>':'')+'</div>').join('')+
          (count?'<div class="ht-total">'+(delta?time(delta)+' removed · '+time(s.end-s.start-delta)+' left':'Original audio kept')+'</div>':'')+
          (items.length>count?'<p>Ranges outside the trim are ignored.</p>':'')+
          '<div class="hc-actions">'+(pauses.length>1?button('pauses',all?'Keep pauses':'Cut all pauses'):'')+
          (items.some(c=>c.selected)?button('undo','Undo all cuts'):'')+
          (items.some(c=>c.kind==='manual')?button('remove-manual','Clear manual marks'):'')+'</div>';
        if(pos!==undefined)list.querySelector('[data-select="'+pos+'"]')?.focus({preventScroll:true});
      }
      function changed(){
        if(!recompute()){
          items.forEach(c=>c.selected=false);
          feedback.textContent='These cuts would remove the whole take. All ranges have been restored.';
        }
        draw();update(s);
      }
      function select(fn){
        const prev=items.map(c=>c.selected);
        items.forEach(fn);
        if(!recompute()){
          items.forEach((c,i)=>c.selected=prev[i]);recompute();
          feedback.textContent='Keep at least 0.1 seconds of footage.';draw();return;
        }
        // A user who restores a pause has opted to keep it, even after a rescan.
        items.forEach((c,i)=>{if(c.kind==='pause'&&c.selected!==prev[i])c.keep=!c.selected;});
        feedback.textContent='';changed();
      }
      function captions(refreshOnly=false){
        s.dirty=false;const words=s.words;
        $('.ht-source').textContent=words.length?origin+' · '+words.length+' words. Review names and numbers before exporting.':'The script supplies estimated captions until you add timed words.';
        $('[data-ht=speech]').hidden=!!words.length;
        $('[data-ht=import]').hidden=!!words.length;
        $('.ht-download').hidden=!!words.length;
        lines=groups(words);
        editor.innerHTML=!words.length?(backup?'<div class="hc-actions">'+button('recover','Restore transcript')+'</div>':''):'<details class="hc-more"><summary>Review transcript</summary>'+
          '<p>Tap a time to hear the original. Edit the words below. Changes update captions for this session.</p>'+
          '<div class="ht-lines">'+lines.map((line,i)=>'<div class="ht-line">'+button('cue',time(line.start),'data-id="'+i+'" aria-label="Play line at '+time(line.start)+'"')+
            '<textarea rows="2" maxlength="190" aria-label="Caption at '+time(line.start)+'">'+esc(line.text)+'</textarea></div>').join('')+'</div>'+
          '<div class="hc-actions">'+button('save','Save corrections','',true)+button('restore','Cancel changes')+'</div>'+
          '<p role="status" class="ht-changes"></p></details>'+
          '<div class="hc-actions">'+button('use-script','Use script instead')+'</div>';
        if(refreshOnly){sync();return;}
        replace('restart',E.restarts(words));changed();
      }
      function addWords(data,source){
        const words=E.words(data);
        if(!words.length||words.length>2400||words.some(c=>c.start>=s.length||c.end>s.length+.35))throw Error('Use timed captions for this original take, before trimming. Check the file and its duration.');
        s.words=words;origin=source;backup=null;
        captions();
        const found=items.filter(c=>c.kind==='restart'&&inside(c)).length;
        note.textContent=found?found+' possible false start'+(found===1?'':'s')+' above. Listen before cutting.':'No repeated opening detected. Check the transcript.';
      }
      function scan(peak){
        const edges=quietEdges(peak,16000);
        const pauses=E.pauses(peak,16000);
        replace('pause',pauses);
        const found=items.filter(c=>c.kind==='pause'&&inside(c)).length;
        const result=found?found+' quiet pause'+(found===1?'':'s')+' to review.':'No long pauses in this trim.';
        s.suggestion=null;apply.hidden=true;
        if(edges){
          const start=Math.max(s.valid?s.start:0,edges.start);
          const end=Math.min(s.valid?s.end:s.length,edges.end);
          if(end-start>=.1&&(!s.valid||start-s.start>.2||s.end-end>.2)){
            s.suggestion={start,end};apply.hidden=false;
          }
        }
        sound.textContent=(s.suggestion?'Suggested range from '+rangeText(s.suggestion)+'. ':'')+result;
        draw();
      }
      async function run(action,file){
        if(task||busy()||closed)return false;
        stopPreview();s.video.pause();
        const status=action==='quiet'?sound:note;
        const op={s,stop,note:status};task=op;sync();
        stop.hidden=false;
        status.textContent=action==='import'?'Checking captions…':'Reading audio on this device…';
        try{
          if(file){
            if(file.size>1048576)throw Error('Use an SRT or VTT file under 1 MB.');
            const text=await file.text();
            if(task===op)addWords(E.parse(text),'Imported captions');
          }else{
            const {mono,peak}=await decode(s.file,s.length);
            if(task!==op)return false;
            if(action==='quiet'){scan(peak);return true;}
            status.textContent='Starting transcription…';
            const words=await recognise(mono,op);
            if(task===op){scan(peak);addWords(words,'English transcript');}
          }
          return task===op;
        }catch(e){
          if(task===op)status.textContent=e?.message||'Try a shorter recording or import captions.';
          return false;
        }finally{
          if(task===op){task=null;stop.hidden=true;sync();}
        }
      }
      function proposal(){
        const {start,end,pauses,seconds}=quietPlan(s,items);
        return {start,end,pauses,seconds};
      }
      function applyQuiet(){
        if(closed||busy()||task)return null;
        const {start,end,seconds,additions}=quietPlan(s,items);
        if(!seconds)return null;
        const first=s.row.querySelector('.ha-in'),last=s.row.querySelector('.ha-out');
        const before={start:s.start,end:s.end,suggestion:s.suggestion};
        const fields=[first.value,last.value,sound.textContent,apply.hidden,feedback.textContent];
        const previous=items;
        stopPreview();s.video.pause();
        if(s.start!==start)first.value=String(start);
        if(s.end!==end)last.value=String(end);
        Object.assign(s,{start,end,suggestion:null});
        items=items.map(c=>additions.includes(c)?{...c,selected:true}:c);
        apply.hidden=true;sound.textContent=time(seconds)+' of quiet footage removed.';
        feedback.textContent='';changed();
        let undone=false;
        return ()=>{
          if(undone||closed||task||busy()||s.dirty)return false;
          undone=true;
          stopPreview();s.video.pause();
          Object.assign(s,before);items=previous;
          [first.value,last.value,sound.textContent,apply.hidden,feedback.textContent]=fields;
          changed();return true;
        };
      }
      function insert(){
        const val=selector=>{
          const v=$(selector).value.trim().replace(',','.');
          return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?+v:NaN;
        };
        const start=val('.ht-from'),end=val('.ht-to');
        const warn=$('.ht-alert');
        if(!s.valid||!(start>=s.start&&end<=s.end+.001&&end-start>=.09999&&end-start<s.end-s.start-.09999)){
          warn.textContent='Set two times inside the trim, at least 0.1 seconds apart. Leave at least 0.1 seconds of footage.';return;
        }
        if(items.length>=180){warn.textContent='There are too many edits in this take.';return;}
        const c={start,end:Math.min(s.end,end),kind:'manual',selected:true};
        if(items.some(x=>x.kind==='manual'&&x.start===c.start&&x.end===c.end)){
          warn.textContent='That range is already listed above.';return;
        }
        items.push(c);items.sort((a,b)=>a.start-b.start);
        if(!recompute()){
          items=items.filter(row=>row!==c);recompute();
          warn.textContent='This cut would remove the whole take.';return;
        }
        $('.ht-from').value=$('.ht-to').value='';
        warn.textContent='Added '+rangeText(c)+'. Uncheck it above to undo.';changed();
      }
      const input=$('.ht-import');
      input.onchange=e=>{
        e.stopPropagation();
        const file=input.files?.[0];input.value='';
        if(file)run('import',file);
      };
      function click(key,btn){
        const i=Number(btn.dataset.id);
        if(key==='stop')return abort(s);
        if(key==='quiet'||key==='speech')return run(key);
        if(key==='import')return input.click();
        if(key==='listen')return listen(s,items[i],feedback);
        if(key==='cue')return listen(s,lines[i],note);
        if(key==='from'||key==='to'){
          s.video.pause();$('.ht-'+key).value=String(round(s.video.currentTime));return;
        }
        if(key==='insert')return insert();
        if(key==='undo')return select(c=>c.selected=false);
        if(key==='pauses'){
          const include=items.some(c=>c.kind==='pause'&&inside(c)&&!c.selected);
          return select(c=>{if(c.kind==='pause'&&inside(c))c.selected=include;});
        }
        if(key==='remove-manual'){items=items.filter(c=>c.kind!=='manual');changed();return;}
        if(key==='use-script'){
          if(s.dirty){note.textContent='Save or cancel corrections before switching.';return;}
          backup={words:s.words,origin};s.words=[];origin='';
          note.textContent='Using script captions. You can restore the transcript until you replace this take or leave Scripts.';
          captions(true);changed();return;
        }
        if(key==='recover'&&backup){
          s.words=backup.words;origin=backup.origin;backup=null;
          note.textContent='Transcript restored.';captions(true);changed();return;
        }
        if(key==='restore'||key==='save'){
          if(key==='restore'||!s.dirty){captions(true);return;}
          if(key==='save'){
            const fields=Array.from(editor.querySelectorAll('textarea'),f=>f.value);
            const words=corrected(s.words,lines,fields);
            if(!words.length||words.length>2400){
              $('.ht-changes').textContent='Keep at least one word, or use script captions instead.';return;
            }
            s.words=words;
            note.textContent='Caption corrections applied. Check the suggested cuts again.';
          }
          captions();return;
        }
      }
      view.onclick=e=>{
        const btn=e.target.closest('[data-ht]');
        if(!btn)return;
        e.stopPropagation();
        if(!busy()&&!btn.disabled)click(btn.dataset.ht,btn);
      };
      view.onchange=e=>{
        const i=e.target.dataset.select;
        if(i===undefined||busy())return;
        const checked=e.target.checked;
        select((c,index)=>{if(index===+i)c.selected=checked;});
      };
      view.oninput=e=>{
        if(e.target.tagName!=='TEXTAREA')return;
        const dirty=Array.from(editor.querySelectorAll('textarea')).some((el,i)=>el.value!==lines[i].text);
        $('.ht-changes').textContent=dirty?'Save corrections before exporting.':'';
        if(s.dirty!==dirty){s.dirty=dirty;sync();}
      };
      s.row.querySelector('details').ontoggle=e=>{if(!e.target.open)s.video.pause();};
      $('.ht-source').textContent='Use the recording for captions and check for repeated phrases.';
      function trim(){
        s.suggestion=null;apply.hidden=true;sound.textContent='';
        if(!recompute()){
          items.forEach(c=>c.selected=false);feedback.textContent='The trim would remove all the footage. Cuts were reset.';
        }
        draw();
      }
      function remove(){
        closed=true;
        if(playing?.video===s.video)stopPreview();
        abort(s);view.innerHTML='';view.oninput=view.onchange=view.onclick=null;
        s.row.querySelector('details').ontoggle=null;
      }
      const inspect=()=>{
        s.row.querySelector('details').open=true;
        const transcript=$('.ht-editor details');
        const checks=items.filter(inside);
        if(transcript)transcript.open=true;
        const target=$(s.dirty||!checks.length?'.ht-speech':'.ht-section');
        target.scrollIntoView({block:'start',behavior:'instant'});
        target.querySelector('h3').tabIndex=-1;
        target.querySelector('h3').focus({preventScroll:true});
      };
      const report=()=>{
        const visible=items.filter(inside);
        return {pauses:visible.filter(c=>c.kind==='pause').length,restarts:visible.filter(c=>c.kind==='restart').length};
      };
      return {trim,remove,inspect,report,proposal,applyQuiet,scan:()=>run('quiet'),transcribe:()=>run('speech')};
    }
    function dispose(){
      stopPreview();if(task)abort(task.s);
      worker?.terminate();worker=null;
    }
    return {attach,lock,dispose,stopPreview,pending:()=>!!task,cancel:()=>{if(task)abort(task.s);}};
  }
  globalThis.HeraldTake=Object.freeze({active,quietPlan,groups,corrected,workspace});
})();

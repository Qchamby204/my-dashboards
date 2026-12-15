/* Herald assembly. This session owns the file references. Nothing enters the Vault. */
(()=>{
  'use strict';
  const clean=s=>String(s??'').trim();
  const span=x=>x.end-x.start;
  const duration=parts=>parts.reduce((sec,p)=>sec+span(p),0);
  const time=t=>Math.max(0,t).toFixed(2).replace(/\.?0+$/,'')+'s';
  function trim(start,end,length){
    const parse=x=>/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(clean(x))?Number(clean(x).replace(',','.')):NaN;
    const a=clean(start)?parse(start):0,b=clean(end)?parse(end):length;
    if(!Number.isFinite(length)||!(a>=0&&b<=length+.001&&Math.min(b,length)-a>=.1-1e-9))return null;
    return {start:a,end:Math.min(b,length)};
  }
  function stem(s){
    return clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60).replace(/^-+|-+$/g,'')||'herald';
  }
  // Estimate timing per take so a change to one hook never alters the pacing of the body.
  function cues(text,length){
    if(!Number.isFinite(length)||length<=0||!clean(text))return [];
    const safe=clean(text).replace(/-->/g,' ').replace(/[<>]/g,'').trim();
    if(!safe)return [];
    const words=safe.split(/\s+/).slice(0,5000);
    const lines=[];let line='';
    for(const word of words){
      if(line&&(line.length+word.length>=32||line.length>=14&&/[.?!]$/.test(line))){
        lines.push(line);line='';
      }
      line+=(line?' ':'')+word;
    }
    if(line)lines.push(line);
    const total=lines.reduce((n,s)=>n+s.length,0);let done=0;
    return lines.map(text=>{
      const start=length*done/total;
      done+=text.length;
      return {text,start,end:length*done/total};
    });
  }
  const pad=(n,len=2)=>String(n).padStart(len,'0');
  function srtTime(t){
    const ms=Math.round(1000*t);
    return pad(Math.floor(ms/3600000))+':'+pad(Math.floor(ms/60000)%60)+':'+pad(Math.floor(ms/1000)%60)+','+pad(ms%1000,3);
  }
  function subtitles(parts){
    let at=0,n=0;const strings=[];
    for(const part of parts){
      for(const c of cues(part.text,span(part))){
        strings.push((++n)+'\n'+srtTime(at+c.start)+' --> '+srtTime(at+c.end)+'\n'+c.text);
      }
      at+=span(part);
    }
    return strings.join('\n\n')+'\n';
  }
  function captionPainter(parts,side){
    const list=parts.map(x=>cues(x.text,span(x)));
    return (ctx,i,t)=>{
      const label=list[i]?.find(c=>t>=c.start&&t<c.end);
      if(!label)return;
      const {width:w,height:h}=ctx.canvas;
      const x=w/2,y=h*(side==='upper'?.21:.76);
      const size=Math.min(h*.062,w*.058);
      ctx.save();
      ctx.font='bold '+size+'px Arial, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      const length=Math.min(w*.86,ctx.measureText(label.text).width);
      ctx.fillStyle='rgba(9,19,23,.83)';
      ctx.fillRect(x-length/2-size*.32,y-size*.78,length+size*.64,size*1.56);
      ctx.fillStyle='#ffffff';ctx.fillText(label.text,x,y,w*.86);
      ctx.restore();
    };
  }
  // Find sustained sound near both ends. Leave a cushion before and after it.
  // We never shorten an internal pause, or guess when the signal is very faint.
  function quietEdges(samples,rate){
    if(!samples?.length||!Number.isFinite(rate)||rate<1000)return null;
    const size=Math.round(.02*rate),windowCount=Math.floor(samples.length/size);
    if(windowCount<25)return null;
    let peak=0;
    const levels=new Float32Array(windowCount);
    for(let i=0;i<windowCount;i++){
      let power=0;
      for(let j=i*size;j<(i+1)*size;j++)power+=samples[j]*samples[j];
      levels[i]=Math.sqrt(power/size);peak=Math.max(peak,levels[i]);
    }
    if(!Number.isFinite(peak)||peak<.01)return null;
    const floor=Math.min(.007,Math.max(.0015,peak*.03));
    let first=-1,last=-1;
    for(let i=0;i<windowCount;i++){
      if(levels[i]<floor)continue;
      if(first===-1)first=i;
      last=i;
    }
    if(first===-1||(last-first)*size/rate<.22)return null;
    const length=samples.length/rate;
    const start=Math.max(0,first*size/rate-.18);
    const end=Math.min(length,(last+1)*size/rate+.26);
    if(start<.25&&length-end<.25)return null;
    return {start:start<.25?0:+start.toFixed(3),end:length-end<.25?length:+end.toFixed(3)};
  }
  const api={trim,cues,subtitles,stem,duration,quietEdges};
  if(typeof document==='undefined'){globalThis.HeraldAssembly=api;return;}
  const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const button=(id,text,attrs='',primary=false)=>'<button type="button" class="hc-btn'+(primary?' hc-primary':'')+'" data-ha="'+id+'" '+attrs+'>'+esc(text)+'</button>';
  const row=(id,label,script,isHook=false)=>'<section class="ha-row" data-slot="'+id+'">'+
    '<div class="ha-rowhead"><strong>'+esc(label)+'</strong>'+button('file','Choose video','aria-label="Choose video for '+esc(label)+'"')+'</div>'+
    '<input type="file" accept="video/*,.mov,.mp4,.m4v,.webm" hidden data-file="'+id+'" aria-label="'+esc(label)+' video">'+
    (isHook?'<p>'+esc(script)+'</p>':'')+
    '<div class="ha-meta" role="status"></div><details hidden class="hc-more"><summary>Preview and trim</summary>'+
    '<video playsinline controls preload="metadata" aria-label="'+esc(label)+' preview"></video>'+
    '<div class="ha-trims"><label class="hc-field">In · seconds<input class="ha-in" inputmode="decimal" placeholder="0"></label>'+
    '<label class="hc-field">Out · seconds<input class="ha-out" inputmode="decimal"></label></div>'+
    '<div class="hc-actions">'+button('in','Set start')+button('out','Set end')+button('reset','Reset')+button('remove','Remove')+'</div>'+
    '<p class="ha-error" role="status"></p><div class="hc-actions">'+button('quiet','Find quiet edges')+
    button('apply','Apply trim','hidden',true)+'</div><p class="ha-sound" role="status"></p></details></section>';
  function template(opts){
    const {hooks,body,cta}=opts;
    if(!hooks.length)return '<div class="hc-box"><h2>Choose an opening first</h2><p>Select up to three spoken openings in Hooks. Come back here to add the footage.</p><div class="hc-actions">'+button('hooks','Choose hooks','',true)+button('back','Back to scripts')+'</div></div>';
    return '<div class="ha-title"><div><h2 tabindex="-1">Assemble clip 1</h2><p>One video for each opening, with a shared body and ending.</p></div>'+button('back','Back to scripts')+'</div>'+
      '<div class="hc-columns"><div><fieldset id="ha-files" class="hc-box"><legend class="ha-sr">Source footage</legend>'+
      '<h2>Shared footage</h2>'+row('body','Body',body)+
      '<label class="hc-check"><input type="checkbox" id="ha-combined" '+(!cta?'checked':'')+'><span>Ending is in the body clip</span></label>'+
      row('cta','Ending',cta)+'<h2 class="ha-sub">Spoken openings</h2>'+
      hooks.map(x=>row(x.key,x.label,x.text,true)).join('')+
      '</fieldset></div><div class="hc-box ha-export"><h2>Make variants</h2>'+
      '<div class="ha-sequence" aria-label="Assembly order"></div>'+
      '<div id="ha-count"></div>'+
      '<label class="hc-field">Caption style<select id="ha-captions"><option value="file">Separate SRT file</option><option value="lower">On video · lower</option><option value="upper">On video · upper</option><option value="none">No captions</option></select></label>'+
      '<p class="hc-note" id="ha-timing">Captions use your script and estimated timing. Check the words and placement against your recording.</p>'+
      '<label class="hc-check"><input type="checkbox" id="ha-render"> <span>Re-encode for playback compatibility</span></label>'+
      '<div id="ha-queue"></div><p class="ha-privacy">Footage stays on this device. Save your videos before leaving Scripts or changing the inputs.</p>'+
      '<div class="hc-actions">'+button('build','Make videos','disabled',true)+button('cancel','Cancel','hidden')+'</div>'+
      '<canvas id="ha-canvas" hidden aria-label="Video export in progress"></canvas>'+
      '<progress id="ha-progress" max="1" hidden aria-label="Export progress"></progress>'+
      '<div id="ha-status" role="status" aria-live="polite"></div><div id="ha-results"></div>'+
      '<details class="hc-more"><summary>How export works</summary><p>Matching phone clips can join without re-encoding. Trimming, on-video captions or different formats may require real-time rendering. Keep this tab visible and your screen awake. Your browser determines whether it creates MP4 or WebM.</p>'+
      '<p>Media stays on this device. Save the files before leaving Scripts. Check sound, cuts, captions and any figures before review. Exporting leaves the campaign’s approval and publication records unchanged.</p></details>'+
      '<div class="hc-actions">'+button('return','Back to scripts')+button('clear','Clear footage')+'</div>'+
      '<div id="ha-clear-prompt" hidden><p>Remove the selected clips and unsaved videos from this session?</p><div class="hc-actions">'+button('keep','Keep footage')+button('discard','Clear all')+'</div></div></div></div>';
  }


  function create(root,opts){
    const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
    const slots=new Map(),results=new Map();
    let job=null,gone=false,retryRender=null,analysing=null;
    const message=text=>{$('#ha-status').textContent=text;};
    const style=()=>$('#ha-captions').value;
    const combined=()=>$('#ha-combined').checked;
    const baked=()=>['upper','lower'].includes(style());
    const supported=()=>globalThis.HeraldRender?.supported();
    const busy=()=>!!job;
    const partsFor=hook=>{
      const names=combined()?[hook.key,'body']:[hook.key,'body','cta'];
      if(names.some(k=>!slots.get(k)?.valid))return null;
      return names.map(key=>{
        const s=slots.get(key);
        const text=key==='body'?[opts.body,combined()?opts.cta:''].filter(Boolean).join(' '):key==='cta'?opts.cta:hook.text;
        return {file:s.file,start:s.start,end:s.end,length:s.length,text};
      });
    };
    const requiresRender=parts=>baked()||$('#ha-render').checked||parts.some(p=>p.start!==0||p.end!==p.length);
    const dropOutput=key=>{
      retryRender=null;
      for(const [k,r] of results)if(!key||key===k){
        for(const u of r.urls)URL.revokeObjectURL(u);
        r.node.querySelector('video')?.pause();
        r.node.remove();results.delete(k);
      }
    };
    function removeSlot(key){
      const slot=slots.get(key);
      if(!slot)return;
      if(analysing===slot)analysing=null;
      slots.delete(key);clearTimeout(slot.timer);
      slot.video.onloadedmetadata=slot.video.onerror=slot.video.ondurationchange=null;
      slot.video.pause();slot.video.removeAttribute('src');slot.video.load();
      URL.revokeObjectURL(slot.url);slot.row.querySelector('.ha-meta').textContent='';
      const detail=slot.row.querySelector('details');
      detail.hidden=true;detail.open=false;
      slot.row.querySelector('[data-ha=file]').textContent='Choose video';
      dropOutput(['body','cta'].includes(key)?null:key);
    }
    function reset(){
      job?.abort();
      for(const key of [...slots.keys()])removeSlot(key);
      dropOutput();
    }
    function sync(){
      $('#ha-clear-prompt').hidden=true;
      $('[data-ha=clear]').hidden=!slots.size;
      $('[data-slot=cta]').hidden=combined();
      const picked=opts.hooks.filter(h=>slots.get(h.key)?.valid),ready=opts.hooks.filter(h=>partsFor(h));
      const required=!slots.get('body')?.valid?'Add the shared body.':!combined()&&!slots.get('cta')?.valid?'Add the ending or mark it included above.':!picked.length?'Add at least one spoken opening.':'';
      const missingCaptions=baked()&&ready.some(h=>partsFor(h).some(p=>!clean(p.text)));
      const blocked=ready.some(h=>requiresRender(partsFor(h)))&&!supported();
      const hint=required||(blocked?'Rendering is unavailable here. Use matching clips without trims or on-video captions.':missingCaptions?'Add the missing script before using on-video captions.':ready.length+' of '+opts.hooks.length+' openings ready.');
      $('.ha-sequence').innerHTML=['Opening','Body',...(combined()?[]:['Ending'])].map((s,i)=>'<span class="'+([picked.length,slots.get('body')?.valid,slots.get('cta')?.valid][i]?'ha-valid':'')+'">'+s+'</span>').join('<i aria-hidden="true">→</i>');
      $('#ha-count').textContent=hint;
      $('#ha-timing').hidden=style()==='none';
      $('#ha-queue').innerHTML=ready.map(h=>'<div><span>'+esc(h.label)+'</span><span>'+time(duration(partsFor(h)))+(results.has(h.key)?' · Created':'')+'</span></div>').join('');
      const build=$('[data-ha=build]'),pending=ready.filter(h=>!results.has(h.key)).length;
      build.disabled=busy()||!!analysing||!pending||blocked||missingCaptions;
      build.textContent=pending?'Make '+pending+' video'+(pending===1?'':'s'):results.size?'Videos created':'Make videos';
      $('#ha-files').disabled=busy();
      $$('[data-ha=quiet]').forEach(b=>b.disabled=!!analysing);
      $('#ha-captions').disabled=$('#ha-render').disabled=$('[data-ha=back]').disabled=$('[data-ha=return]').disabled=$('[data-ha=clear]').disabled=busy();
      $('[data-ha=cancel]').hidden=$('#ha-progress').hidden=!busy();
      $$('[data-ha=review]').forEach(b=>b.disabled=busy());
    }
    async function findQuiet(s){
      if(!s?.length||analysing)return;
      const note=s.row.querySelector('.ha-sound'),apply=s.row.querySelector('[data-ha=apply]');
      const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
      const cannot='Use Set start and Set end to trim this clip manually.';
      if(!Offline||s.file.size>80*1024*1024||s.length>180){
        note.textContent=(Offline?'Audio checks support clips up to 80 MB and 3 minutes. ':'')+cannot;
        return;
      }
      const active=()=>!gone&&slots.get(s.key)===s&&analysing===s;
      analysing=s;sync();
      note.textContent='Checking the start and end on this device…';
      s.video.pause();apply.hidden=true;
      try{
        const offline=new Offline(1,1,16000);
        const raw=await s.file.arrayBuffer();
        if(!active())return;
        const audio=await offline.decodeAudioData(raw);
        if(!active())return;
        if(Math.abs(audio.duration-s.length)>.12)throw Error();
        const edges=Array.from({length:audio.numberOfChannels},(_,i)=>quietEdges(audio.getChannelData(i),audio.sampleRate));
        if(!edges.length||edges.some(e=>!e)){
          note.textContent='No clear quiet edges found. Your trim is unchanged.';return;
        }
        const start=Math.min(...edges.map(e=>e.start));
        const end=Math.max(...edges.map(e=>e.end));
        const out=audio.duration-end>.2?Math.min(s.length,end):s.length;
        if(start<.2&&s.length-out<.2){note.textContent='No clear quiet edges found. Your trim is unchanged.';return;}
        s.suggestion={start,end:out};
        note.textContent='Suggested range from '+time(start)+' to '+time(out)+'. Listen to both cuts after applying.';
        apply.hidden=false;
      }catch{
        if(active())note.textContent='Audio could not be checked here. '+cannot;
      }finally{
        if(active()){analysing=null;sync();}
      }
    }
    function checkSlot(s){
      s.suggestion=null;
      s.row.querySelector('[data-ha=apply]').hidden=true;
      s.row.querySelector('.ha-sound').textContent='';
      const row=s.row,range=trim(row.querySelector('.ha-in').value,row.querySelector('.ha-out').value,s.length);
      row.querySelector('.ha-error').textContent=range?'':'Use times from 0 to '+s.length.toFixed(3)+' seconds. Leave at least 0.1 seconds.';
      s.valid=!!range;if(range)Object.assign(s,range);
      row.querySelector('.ha-meta').textContent=s.file.name+(range?' · '+time(span(s)):' · Check times');
      dropOutput(['body','cta'].includes(s.key)?null:s.key);message('');sync();
    }
    function attach(row,file){
      const key=row.dataset.slot;
      if(!file||busy())return;
      removeSlot(key);
      const video=row.querySelector('video'),meta=row.querySelector('.ha-meta');
      const s={row,key,file,video,url:URL.createObjectURL(file),valid:false};
      slots.set(key,s);message('');sync();
      const error=()=>{
        if(slots.get(key)!==s||gone)return;
        removeSlot(key);meta.textContent='This video could not be read. Choose a playable clip with a duration.';sync();
      };
      meta.textContent='Reading video…';
      s.timer=setTimeout(error,15000);
      video.onerror=error;
      video.onloadedmetadata=video.ondurationchange=()=>{
        if(slots.get(key)!==s||s.length||!video.videoWidth)return;
        if(!Number.isFinite(video.duration)){
          if(video.duration===Infinity&&!s.seeking){s.seeking=true;video.currentTime=1e8;}
          return;
        }
        if(video.duration<.1)return error();
        clearTimeout(s.timer);s.length=video.duration;
        if(s.seeking)video.currentTime=0;
        row.querySelector('[data-ha=file]').textContent='Replace';
        row.querySelector('.ha-in').value=row.querySelector('.ha-out').value='';
        row.querySelector('.ha-out').placeholder=String(+video.duration.toFixed(3));
        row.querySelector('details').hidden=false;checkSlot(s);
      };
      video.src=s.url;video.load();
    }
    function showResult(h,blob,parts,fast){
      const file=stem(opts.title)+'-'+stem(h.label),ext=blob.type.includes('mp4')?'mp4':'webm';
      const url=URL.createObjectURL(blob),urls=[url];
      const node=document.createElement('article');
      node.className='ha-result';node.dataset.result=h.key;
      let captions='';
      if(style()!=='none'&&parts.some(p=>clean(p.text))){
        const text=subtitles(parts),srt=URL.createObjectURL(new Blob([text],{type:'application/x-subrip;charset=utf-8'}));
        urls.push(srt);captions='<a class="hc-link" href="'+srt+'" download="'+file+'.srt" aria-label="Save captions as SRT">SRT</a>';
      }
      node.innerHTML='<h3>'+esc(h.label)+'</h3><p>'+ext.toUpperCase()+' · '+(blob.size/1048576).toFixed(1)+' MB · '+(fast?'Original quality':baked()?'Rendered with captions':'Rendered')+'</p>'+
        '<div class="hc-actions"><a class="ha-download" download="'+file+'.'+ext+'" href="'+url+'">Save '+ext.toUpperCase()+'</a>'+button('review','Review cut')+captions+'</div>'+
        '<video controls playsinline preload="metadata" aria-label="'+esc(h.label)+' result" src="'+url+'"></video>';
      const clip=node.querySelector('video');
      if(style()==='file'&&captions){
        const track=document.createElement('track');
        track.kind='captions';track.label='English · estimated';track.srclang='en';track.default=true;
        const vtt=URL.createObjectURL(new Blob(['WEBVTT\n\n'+subtitles(parts).replace(/(\d\d:\d\d:\d\d),(\d{3})/g,'$1.$2')],{type:'text/vtt'}));
        urls.push(vtt);track.src=vtt;clip.append(track);
      }
      clip.onerror=()=>{if(node.isConnected)node.querySelector('p').textContent='Playback failed. Try re-encoding with another format.';};
      $('#ha-results').append(node);results.set(h.key,{urls,node,blob,h});
    }
    async function build(){
      if(job)return;
      const queue=opts.hooks.filter(h=>partsFor(h)&&!results.has(h.key));
      if(!queue.length)return;
      job=new AbortController();
      const signal=job.signal,canvas=$('#ha-canvas'),progress=$('#ha-progress');
      $$('video').forEach(v=>v.pause());
      progress.value=0;sync();
      try{
        for(const [index,h] of queue.entries()){
          if(signal.aborted)throw signal.reason;
          const parts=partsFor(h);
          const label=h.label+' · '+(index+1)+' of '+queue.length;
          let blob,fast=false;
          message('Joining '+label);
          if(retryRender!==h.key&&!requiresRender(parts)&&globalThis.HeraldJoin){
            try{blob=await HeraldJoin.join(parts.map(p=>p.file));fast=!!blob?.size;}
            catch{/* A codec, trim or container mismatch needs rendering. */}
          }
          if(signal.aborted)throw signal.reason;
          if(!fast){
            if(!supported())throw Error('These clips need re-encoding. Use matching MP4 clips or a browser that supports video recording.');
            message('Rendering '+label+'. Keep this tab visible.');
            // If a browser demands a fresh tap, the next click goes straight into audio.resume().
            retryRender=h.key;
            canvas.hidden=false;
            blob=await HeraldRender.render(parts,{signal,canvas,onProgress:f=>{progress.value=(index+f)/queue.length;},
              onFrame:baked()?captionPainter(parts,style()):null});
            retryRender=null;
            canvas.hidden=true;
          }
          if(signal.aborted||gone)throw signal.reason;
          if(!blob?.size)throw Error('The video was empty. Try a shorter clip.');
          showResult(h,blob,parts,fast);progress.value=(index+1)/queue.length;
        }
        message('Check playback and save each file before leaving Scripts.');
        results.get(queue[0].key)?.node.scrollIntoView({block:'start',behavior:'instant'});
      }catch(e){
        if(!gone)message(signal.aborted?'Export cancelled. Completed files are still available.':e?.message||'Export failed. Check the clips and retry.');
      }finally{
        job=null;
        if(!gone){canvas.hidden=true;canvas.width=canvas.height=1;sync();}
      }
    }


    function back(){
      if(busy())return;
      root.hidden=true;
      $$('video').forEach(v=>v.pause());
      document.querySelector('[data-hc="assemble"]')?.focus();
    }
    root.innerHTML=template(opts);root.hidden=false;
    root.onclick=e=>{
      const btn=e.target.closest('[data-ha]');
      if(!btn||btn.disabled)return;
      const key=btn.dataset.ha,row=btn.closest('[data-slot]'),s=slots.get(row?.dataset.slot);
      if(key==='back'||key==='return')return back();
      if(key==='hooks')return opts.hooksPage();
      if(key==='cancel')return job?.abort();
      if(busy())return;
      if(key==='file')return row.querySelector('input[type=file]').click();
      if(key==='build')return build();
      if(key==='review'){
        const result=results.get(btn.closest('[data-result]').dataset.result);
        back();opts.review(result.blob,result.h.label);return;
      }
      if(key==='clear'){
        $('#ha-clear-prompt').hidden=false;$('[data-ha=keep]').focus();return;
      }
      if(key==='keep'||key==='discard'){
        $('#ha-clear-prompt').hidden=true;
        if(key==='keep')return $('[data-ha=clear]').focus();
        reset();message('Footage cleared.');sync();return;
      }
      if(!s)return;
      if(key==='remove'){removeSlot(s.key);message('');sync();return;}
      const start=row.querySelector('.ha-in'),end=row.querySelector('.ha-out');
      if(key==='quiet')return findQuiet(s);
      if(key==='apply'&&s.suggestion){
        const range=s.suggestion;
        start.value=range.start?String(range.start):'';
        end.value=range.end<s.length?String(range.end):'';
        s.video.pause();s.video.currentTime=range.start;
      }else if(key==='in'||key==='out'){
        s.video.pause();
        (key==='in'?start:end).value=String(+s.video.currentTime.toFixed(3));
      }else if(key==='reset'){start.value=end.value='';}
      checkSlot(s);
    };
    root.oninput=e=>{
      if(e.target.matches('.ha-in,.ha-out')){
        const s=slots.get(e.target.closest('[data-slot]').dataset.slot);
        if(s)checkSlot(s);
      }
    };
    root.onchange=e=>{
      const el=e.target;
      if(el.type==='file'){
        const file=el.files?.[0];el.value='';
        if(file)attach(el.closest('[data-slot]'),file);
      }else if(['ha-render','ha-combined','ha-captions'].includes(el.id)){
        if(combined())$('[data-slot=cta] video')?.pause();
        dropOutput();message('');sync();
      }
    };
    if(opts.hooks.length)sync();
    const watcher=new MutationObserver(()=>{if(!root.isConnected)dispose();});
    const exiting=()=>{if(root.isConnected){reset();if(opts.hooks.length)sync();}else dispose();};
    function dispose(){
      if(gone)return;
      gone=true;watcher.disconnect();window.removeEventListener('pagehide',exiting);
      reset();delete root.ha;
    }
    watcher.observe(document.getElementById('view'),{subtree:true,childList:true});
    window.addEventListener('pagehide',exiting);
    root.ha={
      dispose,
      hooks:JSON.stringify(opts.hooks),
      update(next){
        const changed=opts.body!==next.body||opts.cta!==next.cta;
        opts=next;
        if(!changed||!opts.hooks.length)return;
        if(results.size&&style()!=='none'){
          dropOutput();
          message('The script changed. Your source clips are here. Make the videos again to update the captions.');
        }
        sync();
      }
    };
  }
  function open(root,opts){
    if(!root)return;
    if(root.ha&&root.ha.hooks!==JSON.stringify(opts.hooks))root.ha.dispose();
    if(!root.ha)create(root,opts);
    else root.ha.update(opts);
    root.hidden=false;
    root.scrollIntoView({block:'start',behavior:'instant'});
    root.querySelector('h2')?.focus({preventScroll:true});
  }
  globalThis.HeraldAssembly=Object.freeze({...api,open});
})();

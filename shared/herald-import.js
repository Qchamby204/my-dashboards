/* Keep camera files local and unassigned until the editor confirms the matches. */
(()=>{
  'use strict';
  const norm=name=>String(name).toLowerCase().replace(/[^a-z0-9]+/g,'');
  function suggest(files,targets){
    const named=new Map(targets.flatMap(t=>[[norm(t.label),t.key],[norm(t.key),t.key]]));
    for(const [alias,key] of [['sharedbody','body'],['ending','cta'],['calltoaction','cta']]){
      if(targets.some(t=>t.key===key))named.set(alias,key);
    }
    const open=new Set(targets.filter(t=>!t.filled).map(t=>t.key));
    // Reserve unambiguous names first. A labelled take for another video or an
    // occupied slot must never consume an unrelated opening by position.
    const keys=files.map(file=>{
      const name=norm(file.name.replace(/\.[^.]+$/,'').replace(/^\d+[ ._-]+/,''));
      if(named.has(name)){
        const key=named.get(name);
        return open.has(key)?key:'';
      }
      if(/^(?:clip2|secondclip|episode|youtube|longform|hook\d|pain\d|outcome\d|curiosity\d|cta|ending|calltoaction|body|sharedbody)/.test(name))return '';
      return null;
    });
    const rest=[...open].filter(key=>!keys.includes(key));
    return keys.map(key=>key??rest.shift()??'');
  }
  function review(keys,targets){
    const open=new Set(targets.filter(t=>!t.filled).map(t=>t.key));
    const used=keys.filter(Boolean);
    const seen=new Set(),duplicates=new Set();
    for(const key of used){
      if(seen.has(key))duplicates.add(key);
      seen.add(key);
    }
    const stale=used.some(k=>!open.has(k));
    return {count:used.length,duplicates,stale,ready:!stale&&!duplicates.size&&used.length>0};
  }
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mount(root,{targets,attach,sync}){
    root.innerHTML='<div class="hc-box"><div class="hi-head"><div><strong id="hi-label" tabindex="-1">Import takes</strong><p id="hi-tip"></p></div>'+
      '<button type="button" class="hc-btn hc-primary" data-hi="choose">Choose videos</button></div>'+
      '<input id="hi-files" type="file" hidden multiple accept="video/*,.mov,.mp4,.m4v,.webm" aria-label="Select Clip 1 videos">'+
      '<div id="hi-rows"></div><p role="status" id="hi-status"></p>'+
      '<div class="hc-actions" hidden><button type="button" class="hc-btn hc-primary" data-hi="apply">Add takes</button>'+
      '<button type="button" class="hc-btn" data-hi="cancel">Cancel</button></div></div>';
    const $=s=>root.querySelector(s),input=$('#hi-files'),choose=$('[data-hi=choose]'),rows=$('#hi-rows');
    const apply=$('[data-hi=apply]'),status=$('#hi-status'),title=$('#hi-label'),tip=$('#hi-tip');
    let files=[],keys=[],last='',locked=false,preview=null,disposed=false;
    function closePreview(){
      if(!preview)return;
      const {btn,url,video}=preview;
      preview=null;
      btn.textContent='Preview';btn.setAttribute('aria-expanded','false');
      btn.setAttribute('aria-label','Preview video '+(Number(btn.dataset.index)+1));
      video.onerror=null;btn.closest('.hi-item')?.querySelector('.hi-fault')?.remove();
      video.pause();video.removeAttribute('src');video.load();video.remove();URL.revokeObjectURL(url);
    }
    function play(btn){
      const same=preview?.btn===btn;
      closePreview();
      if(same)return;
      const index=Number(btn.dataset.index),file=files[index];
      const video=document.createElement('video'),url=URL.createObjectURL(file);
      preview={btn,url,video};
      video.controls=true;video.playsInline=true;video.preload='metadata';
      video.setAttribute('aria-label','Preview '+file.name);
      video.onerror=()=>{
        if(preview?.video!==video)return;
        const error=document.createElement('p');
        error.setAttribute('role','status');error.className='hi-fault';
        error.textContent='Preview unavailable. Check that this device can play the video.';
        video.after(error);
      };
      video.src=url;
      btn.closest('.hi-item').append(video);btn.textContent='Close';btn.setAttribute('aria-expanded','true');
      btn.setAttribute('aria-label','Close preview of video '+(index+1));
      btn.closest('#ha')?.querySelectorAll('video').forEach(v=>{if(v!==video)v.pause();});
    }
    function refresh(disabled=locked){
      if(disposed)return;
      locked=!!disabled;
      if(locked)closePreview();
      const all=targets(),available=all.filter(t=>!t.filled);
      const active=files.length>0;
      root.hidden=!active&&!available.length;
      choose.hidden=!active&&!available.length;
      choose.disabled=input.disabled=locked;
      choose.textContent=active?'Choose again':'Choose videos';
      apply.parentElement.hidden=!active;
      title.textContent=active?'Match each video':'Import takes';
      tip.textContent=active?'Check the suggested order. Skip Clip 2, the episode and unused takes.':
        'Choose your openings, body and ending together.';
      if(!active){status.textContent='';return;}
      const signature=JSON.stringify(available);
      if(signature!==last){
        last=signature;closePreview();
        const options='<option value="">Skip</option>'+available.map(t=>'<option value="'+esc(t.key)+'">'+esc(t.label)+'</option>').join('');
        rows.innerHTML=files.map((file,i)=>
          '<div class="hi-item"><div class="hi-file"><span><bdi>'+esc(file.name)+'</bdi></span>'+
          '<button type="button" class="hc-btn" data-hi="play" data-index="'+i+'" aria-expanded="false" aria-label="Preview video '+(i+1)+'">Preview</button></div>'+
          '<label class="hc-field"><select data-hi-row="'+i+'" aria-label="Take for video '+(i+1)+' · '+esc(file.name)+'">'+options+'</select></label>'+
          '<small></small></div>').join('');
      }
      const {count,ready,duplicates,stale}=review(keys,all);
      rows.querySelectorAll('.hi-item').forEach((el,i)=>{
        const select=el.querySelector('select'),target=available.find(t=>t.key===keys[i]);
        const error=duplicates.has(keys[i])?'Already assigned. Select a different take or skip.':
          keys[i]&&!target?'This take is unavailable. Choose again or skip.':'';
        const staleOption=select.querySelector('option:disabled');
        if(staleOption&&staleOption.value!==keys[i])staleOption.remove();
        if(keys[i]&&!target&&!staleOption){
          const option=new Option('Unavailable',keys[i]);option.disabled=true;select.add(option);
        }
        select.value=keys[i];
        select.disabled=el.querySelector('button').disabled=locked;
        select.setAttribute('aria-invalid',String(!!error));
        const script=String(target?.text||'').trim().replace(/\s+/g,' ');
        const example=script.length>74?script.slice(0,70).replace(/\s+\S*$/,'')+'…':script;
        el.querySelector('small').textContent=error||(example?'“'+example+'”':'');
      });
      status.textContent=duplicates.size?'Two videos have the same assignment. Give each take one video.':
        stale?'A take changed. Check the assignments above.':!count?'Assign at least one video.':
        count+' of '+files.length+' selected · Files stay on this device.';
      apply.disabled=locked||!ready;
      apply.textContent=count?'Add '+count+' take'+(count===1?'':'s'):'Add takes';
    }
    function reset(){
      closePreview();files=[];keys=[];last='';input.value='';rows.replaceChildren();
      refresh();
    }
    root.onchange=e=>{
      e.stopPropagation();
      if(locked||disposed)return;
      const el=e.target;
      if(el===input){
        if(!input.files.length)return;
        files=Array.from(input.files);input.value='';keys=suggest(files,targets());last='';
        refresh();title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});
      }else if(el.matches('[data-hi-row]')){
        keys[Number(el.dataset.hiRow)]=el.value;refresh();
      }
    };
    root.oninput=e=>e.stopPropagation();
    root.onclick=e=>{
      const btn=e.target.closest('[data-hi]');
      if(!btn||disposed||btn.disabled)return;
      e.stopPropagation();
      if(btn.dataset.hi==='cancel'){reset();choose.focus();return;}
      if(locked)return;
      if(btn===choose){closePreview();input.click();return;}
      if(btn.dataset.hi==='play')return play(btn);
      if(btn===apply){
        if(!review(keys,targets()).ready)return refresh();
        const queue=keys.map((key,i)=>({key,file:files[i]})).filter(row=>row.key);
        reset();
        for(const {key,file} of queue){
          if(targets().some(t=>t.key===key&&!t.filled))attach(key,file);
        }
        sync();
        const first=root.closest('#ha')?.querySelector('#ha-files');
        if(first)first.scrollIntoView({block:'start',behavior:'instant'});
      }
    };
    refresh(false);
    return {refresh,reset,dispose(){
      disposed=true;reset();root.onclick=root.onchange=root.oninput=null;root.replaceChildren();
    }};
  }
  globalThis.HeraldImport=Object.freeze({mount,suggest,review});
})();

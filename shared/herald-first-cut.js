/* Guided path through the local assembler. No media, edits or approvals are persisted here. */
(()=>{
  'use strict';
  const sum=rows=>rows.reduce((total,x)=>total+x.seconds,0);
  const time=t=>(t||0).toFixed(2).replace(/\.?0+$/,'')+'s';
  const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function plan(takes,hooks,combined=false){
    const byKey=new Map(takes.filter(t=>t.valid&&!(combined&&t.key==='cta')).map(t=>[t.key,t]));
    const ready=[],targets=[...hooks.map(h=>h.key),'body',...(combined?[]:['cta'])];
    const all=targets.map(k=>byKey.get(k)).filter(Boolean);
    const edits=all.map(t=>({...t.take?.proposal?.(),key:t.key})).filter(p=>p.seconds>0);
    const saving=new Map(edits.map(x=>[x.key,x.seconds]));
    for(const hook of hooks){
      const keys=[hook.key,'body',...(combined?[]:['cta'])];
      if(!keys.every(k=>byKey.has(k)))continue;
      const parts=keys.map(k=>byKey.get(k));
      const duration=parts.reduce((n,p)=>n+p.end-p.start-(p.cuts||[]).reduce((a,c)=>a+c.end-c.start,0),0);
      const reduction=keys.reduce((n,k)=>n+(saving.get(k)||0),0);
      ready.push({...hook,duration,reduction,timed:parts.every(t=>t.words?.length)});
    }
    return {all,ready,total:targets.length,edits,seconds:sum(edits),missing:targets.filter(k=>!byKey.has(k))};
  }
  function applyAll(takes){
    const changes=[];
    try{
      for(const t of takes){
        if(!t.take?.proposal?.().seconds)continue;
        const undo=t.take.applyQuiet();
        if(!undo)throw Error('The take changed. Check it before trying again.');
        changes.push(undo);
      }
    }catch(error){
      changes.reverse().forEach(fn=>fn());
      throw error;
    }
    if(!changes.length)return null;
    return ()=>changes.splice(0).reverse().forEach(fn=>fn());
  }
  const api={plan,applyAll};
  globalThis.HeraldFirstCut=api;
  if(typeof document==='undefined')return;
  const action=(op,title,primary=false)=>'<button type="button" class="hc-btn'+(primary?' hc-primary':'')+'" data-hfcut="'+op+'">'+esc(title)+'</button>';
  function mount(root,ctx){
    const $=s=>root.querySelector(s),panel=$('#hf-cut');
    let lead='',undo=null,active=false,notice='',skipped=[],report='',request=0;
    const model=()=>plan(ctx.sources(),ctx.hooks(),ctx.combined());
    const btn=k=>panel.querySelector('[data-hfcut="'+k+'"]');
    const name=k=>k==='body'?'Shared body':k==='cta'?'Ending':ctx.hooks().find(h=>h.key===k)?.label||'Opening';
    const find=k=>ctx.sources().find(s=>s.key===k);
    const go=el=>{el?.focus({preventScroll:true});el?.scrollIntoView({block:'start',behavior:'instant'});};
    const labelCount=(n,text)=>n+' '+text+(n===1?'':'s');
    const brand=$('#ha-captions option[value=brand]');
    const initial=!!brand&&ctx.supported();
    panel.innerHTML='<div class="hf-top"><h2 tabindex="-1">First cut</h2><span id="hf-count"></span></div>'+
      '<p id="hf-hint"></p><div id="hf-body">'+
      '<div id="hf-analysis" class="hc-actions">'+action('scan','Find quiet sections')+action('cancel','Stop scan')+action('speech','Transcribe takes')+'</div>'+
      '<p class="hf-info" id="hf-private">Transcription runs here. The first use downloads about 65 MB. Possible false starts stay in the cut until you remove them.</p>'+
      '<p id="hf-live" role="status"></p><div id="hf-edits"></div>'+
      '<div class="hc-actions hf-apply">'+action('apply','Apply cuts',true)+action('undo','Undo quiet cuts')+'</div>'+
      '<div id="hf-render">'+
      '<label class="hc-field hf-lead"><span>Opening to review first</span><select id="hf-lead"></select></label>'+
      '<label class="hc-check"><input type="checkbox" id="hf-brand" '+(initial?'checked':'')+'><span>Put styled captions on the video</span></label>'+
      '<p id="hf-timing"></p><details class="hc-more" id="hf-notes"><summary>Editing rules and open notes</summary><div></div></details>'+
      '<div class="hc-actions">'+action('first','Make first cut',true)+action('style','Edit style')+'</div></div>'+
      '<div id="hf-finish"></div><p id="hf-status" role="status"></p></div>';
    const pick=$('#hf-lead'),branded=$('#hf-brand');
    const pending=()=>ctx.locked()||ctx.dirty();
    function clear(){
      if(active)return;
      notice='';report='';skipped=[];undo=null;
    }
    function sync(){
      if(active)return;
      const p=model(),locked=pending(),busy=ctx.scanning(),total=p.all.length;
      panel.hidden=!total;
      if(!total)return;
      const expected=ctx.hooks().length;
      const rendered=ctx.results,existing=p.ready.filter(h=>rendered.has(h.key));
      const rest=p.ready.filter(h=>!rendered.has(h.key));
      const first=existing[0];
      const available=p.ready.length>0;
      const target=ctx.results.size?null:p.ready.find(h=>h.key===lead)||p.ready[0];
      $('#hf-count').textContent=total+' / '+p.total+' takes';
      $('#hf-hint').textContent=ctx.dirty()?'Save or cancel your transcript corrections before continuing.':
        !available?(p.missing.includes('body')?'Add the shared body to continue.':p.missing.includes('cta')?'Add the ending or mark it included in the body.':'Add one of the selected openings.') :
        existing.length?labelCount(existing.length,'video')+' ready. Save each file before leaving Scripts.':
        p.ready.length+' of '+expected+' openings ready. Review one cut before making the others.';
      $('#hf-body').hidden=!available;
      btn('cancel').hidden=!busy;
      btn('scan').hidden=busy;
      btn('speech').hidden=busy||!p.all.some(s=>!s.words?.length);
      btn('speech').textContent=ctx.transcribing()?'Transcribing…':'Transcribe takes';
      $('#hf-private').hidden=btn('speech').hidden||busy;
      const changes=p.edits.length;
      $('#hf-live').textContent=ctx.transcribing()?ctx.transcriptStatus():busy?report:notice;
      const suggestions=p.edits.map(e=>{
        const t=find(e.key);
        const details=[];
        if(e.start>t.start||e.end<t.end)details.push('trim ends');
        if(e.pauses)details.push(labelCount(e.pauses,'pause'));
        return '<button type="button" data-hfcut="inspect" data-key="'+esc(e.key)+'"><span>'+esc(name(e.key))+
          '<small>'+details.join(' · ')+'</small></span><strong>−'+time(e.seconds)+'</strong></button>';
      }).join('');
      const warnings=p.all.filter(s=>skipped.includes(s.key)||s.take?.report?.().restarts).map(s=>{
        const n=s.take.report().restarts;
        return '<button type="button" data-hfcut="inspect" data-key="'+esc(s.key)+'"><span>'+esc(name(s.key))+
          '<small>'+(skipped.includes(s.key)?'Could not scan audio':labelCount(n,'possible restart')+' · Listen first')+'</small></span><strong>Check</strong></button>';
      }).join('');
      const notes=(ctx.notes()||[]).filter(Boolean);
      $('#hf-notes').hidden=!notes.length;
      $('#hf-notes div').textContent=notes.join('\n\n');
      $('#hf-edits').innerHTML=busy?'':suggestions+warnings;
      btn('apply').hidden=!changes||busy;
      btn('apply').textContent='Trim '+time(p.seconds)+' across '+labelCount(changes,'take');
      btn('undo').hidden=!undo||busy;
      $('.hf-apply').hidden=busy||(!changes&&!undo);
      $('#hf-render').hidden=!target;
      if(target){
        const html=p.ready.map(x=>'<option value="'+esc(x.key)+'">'+esc(x.label)+' · '+time(x.duration)+'</option>').join('');
        if(pick.innerHTML!==html)pick.innerHTML=html;
        pick.value=target.key;
        $('.hf-lead').hidden=p.ready.length===1;
        branded.closest('label').hidden=!brand||!ctx.supported();
        const style=branded.checked?ctx.styleName()+' captions':ctx.exportName();
        const caution=branded.checked&&!ctx.protected()?' Check face placement in Edit style.':'';
        $('#hf-timing').textContent=style+' · '+(target.timed?'Timed to the recording. Check names and numbers.':'Script timing is estimated. Transcribe for spoken timing.')+caution;
        btn('first').textContent='Make first cut · '+time(target.duration);
        btn('first').classList.toggle('hc-primary',!changes);
        btn('first').disabled=locked||ctx.blocked(target.key,branded.checked);
      }
      const finish=$('#hf-finish');
      finish.hidden=!first;
      root.querySelectorAll('.hf-review').forEach(n=>n.remove());
      if(first){
        const result=rendered.get(first.key);
        const title=rest.length?'Review '+first.label:'View finished files';
        finish.innerHTML='<div class="hc-actions">'+action('view',title,true)+'</div>';
        if(rest.length){
          const next=document.createElement('div');
          next.className='hf-review';
          next.innerHTML='<h3>Check the first cut</h3><p>Watch the joins and check captions, figures and face placement. '+(ctx.preview?'':'Use Review cut for timestamped notes.')+'</p>'+
            '<div class="hc-actions">'+action('rest','Make '+rest.length+' more video'+(rest.length===1?'':'s'),true)+action('return','Adjust edits')+'</div>';
          result.node.append(next);
          next.querySelector('[data-hfcut=rest]').disabled=locked||ctx.buildDisabled();
        }
      }
      for(const b of root.querySelectorAll('[data-hfcut]')){
        if(!['cancel','first','rest'].includes(b.dataset.hfcut))b.disabled=locked;
      }
      pick.disabled=branded.disabled=locked;
      if(ctx.transcribing()){
        btn('cancel').hidden=false;btn('cancel').textContent='Stop transcription';
      }else btn('cancel').textContent='Stop scan';
    }
    function act(op,elem){
      if(op==='cancel')return ctx.cancelScan();
      if(pending())return;
      const p=model();
      if(op==='view')return go([...ctx.results.values()][0]?.node.querySelector('video'));
      if(op==='return')return go(panel.querySelector('h2'));
      if(op==='inspect')return find(elem.dataset.key)?.take?.inspect();
      if(op==='style')return ctx.style();
      if(op==='scan'){
        const id=++request;
        clear();
        return ctx.scan(p.all,(line,failed,done)=>{
          if(id!==request)return;
          if(done){
            skipped=failed;notice=line;
          }else report=line;
          sync();
        });
      }
      if(op==='speech')return ctx.speech();
      if(op==='apply'||op==='undo'){
        if(ctx.results.size&&!window.confirm('Changing the cuts clears affected exports from this page. Save any files you want to keep first. Continue?'))return;
        active=true;
        try{
          if(op==='undo'){
            undo?.();undo=null;notice='Earlier trims and pauses restored.';
          }else{
            undo=applyAll(p.all);
            notice=undo?'Removed '+time(p.seconds)+' of quiet footage. Listen for clipped words.':'No new quiet sections.';
          }
        }catch(error){notice=error.message;undo=null;}
        finally{active=false;ctx.sync();}
        return;
      }
      if(op==='first'&&!ctx.results.size&&p.ready.some(h=>h.key===pick.value)){
        const key=pick.value;
        if(ctx.blocked(key,branded.checked))return;
        return ctx.build(key,branded.checked);
      }
      if(op==='rest'&&ctx.results.size&&!ctx.buildDisabled())return ctx.build();
    }
    pick.onchange=()=>{lead=pick.value;sync();};
    branded.onchange=()=>{ctx.setBrand(branded.checked);sync();};
    return {sync,act,clear,cancelled(quiet){notice=quiet?'Scan stopped. No cuts were applied.':'Stopped. Completed transcripts are still available.';},reset(){request++;clear();lead='';},
      modeChanged(){branded.checked=ctx.isBrand();},
      status(text){$('#hf-status').textContent=text;},
      transcript(text){if(ctx.transcribing())$('#hf-live').textContent=text;}};
  }
  api.mount=mount;
})();

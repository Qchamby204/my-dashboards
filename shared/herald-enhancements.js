/* Small improvements inside the original Herald. Same screens, same storage key. */
(()=>{
  function start(){
    if(document.documentElement.dataset.atlasApp!=='the-herald'||typeof S==='undefined'||window.HeraldImprovements)return;
    const copy=x=>JSON.parse(JSON.stringify(x));
    const oldRender=renderAll,oldItem=vaultItem,oldBody=vaultBody,oldToast=toast,oldAdd=addVideo,oldApply=applyPkg;
    let search='',timer=null,dirty=false,failed=false;
    const drafts=()=>{if(!S._writingDrafts||typeof S._writingDrafts!=='object'||Array.isArray(S._writingDrafts))S._writingDrafts={};return S._writingDrafts;};
    function status(){
      let box=document.getElementById('herald-save-error');
      if(!box){box=document.createElement('div');box.id='herald-save-error';box.setAttribute('role','alert');box.innerHTML='<p>Changes could not be saved on this device. Keep this page open or download a backup.</p><button type="button" data-herald-action="retry">Retry saving</button> <button type="button" data-herald-action="backup">Download backup</button>';document.getElementById('view').before(box);}
      box.hidden=!failed;
    }
    function persist(){
      clearTimeout(timer);
      try{window.HeraldCampaigns?.invalidateAll();const raw=JSON.stringify(S);localStorage.setItem(KEY,raw);if(localStorage.getItem(KEY)!==raw)throw Error('Write not retained');
        if(typeof heraldLoadedRaw!=='undefined')heraldLoadedRaw=raw;
        dirty=false;failed=false;}
      catch{dirty=true;failed=true;}
      status();return !failed;
    }
    function queue(){dirty=true;clearTimeout(timer);timer=setTimeout(persist,350);}
    save=function(){const ok=persist();renderRail();return ok;};
    toast=function(message){oldToast(failed?'Not saved. Download a backup before closing this page.':message);};
    function words(text){return String(text||'').trim().split(/\s+/).filter(Boolean).length;}
    function count(v){const n=words(v.script);return n+' words · '+(n?Math.max(1,Math.round(n/150))+' min estimated read':'No script yet');}
    function matches(v){const q=search.trim().toLocaleLowerCase();return (!vaultFilter||v.status===vaultFilter)&&(!q||[v.title,v.script,v.kw,v.vert].join(' ').toLocaleLowerCase().includes(q));}
    function filter(){
      let shown=0;for(const card of document.querySelectorAll('[data-herald-id]')){const v=vById(card.dataset.heraldId);card.hidden=!v||!matches(v);if(!card.hidden)shown++;}
      const result=document.getElementById('herald-search-count');if(result)result.textContent=shown+' matching script'+(shown===1?'':'s');
    }
    function restoreFields(){for(const [key,value] of Object.entries(drafts())){if(!['nv-title','nv-script','nv-kw','nv-fmt','nv-vert'].includes(key)&&!key.startsWith('pkg-')&&!key.startsWith('herald-title-'))continue;const el=document.getElementById(key);if(el&&el.type!=='file'&&typeof value==='string')el.value=value;}}
    const openings={
      vault:['Your next story','Script Vault','Write a script','Shape an idea, refine its packaging and keep every draft together.'],
      calendar:['Make room for your stories','Publishing calendar','See the calendar','Give each story a date and see the month take shape.'],
      cadence:['Find your rhythm','Weekly cadence','See this week','Keep your publishing and engagement rhythm in view.'],
      metrics:['Learn from what lands','Channel metrics','See the results','Review the numbers you’ve recorded and the stories behind them.']
    };
    const stagePrompts={draft:'Edit script',approved:'Review recording script',produced:'Review edited script',scheduled:'Review scheduled script',published:'Read published script'};
    const selectedStory=()=>vById(openVid)||S.videos.find(v=>v.status!=='published')||S.videos[0];
    function excerpt(text){
      const value=String(text||'').trim();
      return value.length>500?value.slice(0,500).replace(/\s+\S*$/,'')+'…':value;
    }
    function production(story){
      const index=STAGES.indexOf(story.status);
      const steps=STAGES.map((key,i)=>'<li'+(i===index?' aria-current="step"':'')+'><i aria-hidden="true"></i><span>'+STAGE_L[key]+'</span></li>').join('');
      const options=STAGES.map(key=>'<option value="'+key+'"'+(story.status===key?' selected':'')+'>'+STAGE_L[key]+'</option>').join('');
      return '<section class="herald-production" aria-label="Production stages"><h2>Production</h2>'+
        '<label>Update stage<select data-herald-stage="'+esc(story.id)+'">'+options+'</select></label><ol>'+steps+'</ol></section>';
    }
    function stageChange(control){
      const story=vById(control.dataset.heraldStage),next=control.value;
      if(!story||!STAGES.includes(next)||story.status===next)return;
      if(story.campaign&&!window.HeraldCampaigns){
        control.value=story.status;toast('Reload Herald before changing this campaign.');return;
      }
      if(window.HeraldCampaigns?.gate(story,next)===false)return;
      const from=STAGES.indexOf(story.status),to=STAGES.indexOf(next),inOpening=!!control.closest('.herald-opening');
      story.status=next;openVid=story.id;
      const saved=save();renderAll();
      let selector=inOpening?'.herald-production select':'[data-herald-id] .vbody [data-herald-stage]';
      if(control.dataset.heraldAction==='mark-ready')selector='[data-herald-action="read-script"]';
      document.querySelector(selector)?.focus({preventScroll:true});
      const track=document.querySelector('.herald-production ol');
      if(saved&&track&&from>=0){
        track.style.setProperty('--from',(from+.5)*20+'%');track.style.setProperty('--to',(to+.5)*20+'%');
        track.classList.add('herald-transferred');
      }
    }
    updateVideoStage=stageChange;
    function routeReading(kind){
      if(kind==='calendar'){
        const prefix=calYM.y+'-'+String(calYM.m+1).padStart(2,'0')+'-';
        const n=scheduledRecords().filter(v=>v.sched?.startsWith(prefix)).length;
        return n+' '+(n===1?'piece':'pieces')+' on the calendar for '+new Date(calYM.y,calYM.m,1).toLocaleDateString('en-CA',{month:'long',year:'numeric'});
      }
      if(kind==='cadence'){
        const days=cadenceDays(weekKey(new Date()));
        const cells=days.map(d=>'<span class="'+(S.cadence[d.k]?.m?'is-logged':'')+'" aria-label="'+d.dn+(S.cadence[d.k]?.m?', media logged':', no media logged')+'">'+d.dn+'</span>').join('');
        return '<div class="herald-week" role="group" aria-label="Media logged this week">'+cells+'</div>';
      }
      if(kind==='metrics'){
        const published=S.videos.filter(v=>v.status==='published');
        const measured=published.filter(v=>Object.values(v.metrics||{}).some(x=>x!=null&&String(x).trim()!=='')).length;
        return published.length+' published · '+measured+' with recorded metrics';
      }
      return '';
    }
    function opening(){
      const kind=openings[cur]?cur:'vault',c=openings[kind];
      const scenes={
        vault:'<path d="M57 75 H244 V224 H57 Z" fill="#f1e4c9"/><path d="M57 111 H244 M80 75 L102 111 M129 75 L151 111 M178 75 L200 111 M80 140 H182 M80 165 H170 M80 190 H147"/><rect x="206" y="131" width="99" height="99" rx="22" fill="#2c3049"/><image href="shared/icons/the-herald-apple.png?v=8a1621338f3a" x="213" y="138" width="85" height="85"/>',
        calendar:'<path d="M52 76 H308 V225 H52 Z" fill="#f1e4c9"/><path d="M52 116 H308 M94 59 V92 M266 59 V92 M86 143 H116 V168 H86 Z M138 143 H168 V168 H138 Z M190 143 H220 V168 H190 Z M242 143 H272 V168 H242 Z"/><rect x="138" y="187" width="30" height="25" rx="5" fill="#b29dcd"/><rect x="190" y="187" width="30" height="25" rx="5" fill="#b29dcd"/>',
        cadence:'<path d="M44 75 H316 V224 H44 Z" fill="#f1e4c9"/><path d="M44 111 H316 M83 137 V200 M132 137 V200 M181 137 V200 M230 137 V200 M279 137 V200" stroke="#d0b78b"/><path d="M60 178 H93 L108 143 L124 196 L145 161 H173 L189 139 L207 199 L226 164 H300" stroke="#8e79a9" stroke-width="5"/>',
        metrics:'<path d="M55 59 H305 V218 H55 Z" fill="#f1e4c9"/><path d="M42 233 H318 M84 188 V157 H115 V188 M141 188 V132 H172 V188 M198 188 V110 H229 V188 M255 188 V88 H282 V188" fill="#b29dcd"/><path d="M84 128 L138 104 L191 114 L271 67 M254 67 H271 V84" stroke-width="5"/>'
      };
      const story=kind==='vault'?selectedStory():null;
      // The registration marks and travelling edge light belong to the film frame.
      const sprockets=Array.from({length:13},(_,i)=>'<rect x="'+(34+i*24)+'" y="24" width="10" height="4" rx="1"/><rect x="'+(34+i*24)+'" y="261" width="10" height="4" rx="1"/>').join('');
      const art='<svg class="herald-title-art" viewBox="0 0 360 280" aria-hidden="true" focusable="false">'+
        '<g class="herald-registration" fill="none"><path d="M19 52V39h19m265 0h38v13M19 225v16h19m265 0h38v-16"/><path class="herald-projector" d="m118 237 36-110h52l36 110Z"/></g><g class="herald-sprockets">'+sprockets+'</g>'+
        '<g class="herald-orbits" fill="none"><ellipse cx="180" cy="155" rx="159" ry="73" transform="rotate(-18 180 155)"/><ellipse cx="180" cy="241" rx="112" ry="12"/><ellipse cx="180" cy="241" rx="82" ry="7"/></g>'+
        '<g class="herald-scene" stroke="#977348" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">'+scenes[kind]+'</g>'+
        '<path class="herald-sweep" pathLength="100" d="M25 235 Q151 285 334 211"/></svg>';
      const picker=story&&S.videos.length>1?'<label class="herald-switch">Switch script<select data-herald-switch>'+S.videos.map(v=>'<option value="'+esc(v.id)+'"'+(v.id===story.id?' selected':'')+'>'+esc(v.title)+'</option>').join('')+'</select></label>':'';
      const read=story?count(story):routeReading(kind);
      const markReady=window.HeraldCampaigns?.needsReview(story)?window.HeraldCampaigns.reviewLink(story):story?.status==='draft'&&words(story.script)>0
        ? '<button type="button" class="btn" data-herald-action="mark-ready" data-herald-stage="'+esc(story.id)+'" value="approved">Mark ready to record</button>'
        : '';
      const edit=story?'<button class="btn" type="button" data-herald-action="read-script">'+(stagePrompts[story.status]||'Edit script')+'</button>'+markReady:'';
      const body='<div class="herald-lead"><h1>'+esc(story?story.title:c[0])+'</h1>'+
        (story?'<p class="herald-excerpt">'+esc(excerpt(story.script)||'Add the first lines of your script.')+'</p>':'<p>'+c[3]+'</p>')+
        (read?'<div class="herald-reading">'+read+'</div>':'')+(edit?'<div class="herald-edit">'+edit+'</div>':'')+'</div>';
      return '<section class="herald-opening'+(story?' has-story':'')+'" data-opening="'+kind+'">'+(kind==='vault'&&window.HeraldCampaigns?window.HeraldCampaigns.launch():'')+'<div class="herald-opening-rail"><span>'+c[1]+'</span>'+picker+'</div><div class="herald-opening-face">'+body+
        '<div class="herald-projection">'+art+(story?production(story):'')+'</div></div><div class="herald-opening-footer"><button class="btn" type="button" data-herald-action="open-view">'+c[2]+'</button></div></section>';

    }
    function decorateOpening(){
      const view=document.getElementById('view'),rail=document.querySelector('.rail-card');
      if(rail&&rail.previousElementSibling!==view)view.after(rail);
      if(!document.querySelector('.herald-opening'))view.insertAdjacentHTML?.('afterbegin',opening());
    }
    function decorate(){
      if(window.HeraldCampaigns?.active){const rail=document.querySelector('.rail-card');if(rail&&rail.previousElementSibling!==document.getElementById('view'))document.getElementById('view').after(rail);status();return;}
      decorateOpening();
      if(cur==='vault'){
        const card=document.querySelector('#view .card:last-child');
        if(card&&!document.getElementById('herald-search')){const form=document.createElement('div');form.className='herald-vault-search';form.innerHTML='<label for="herald-search">Search the vault</label><input id="herald-search" type="search" placeholder="Title, script, or keyword" value="'+esc(search)+'"><p id="herald-search-count" aria-live="polite"></p>';card.prepend(form);}
        filter();
      }
      restoreFields();status();
    }
    vaultItem=function(v){return oldItem(v).replace('<div class="vitem"','<div class="vitem" data-herald-id="'+esc(v.id)+'"');};
    vaultBody=function(v){
      return oldBody(v).replace('<div class="vbody">','<div class="vbody"><label class="herald-title-label">Working title<input id="herald-title-'+esc(v.id)+'" data-herald-title="'+esc(v.id)+'" value="'+esc(v.title)+'" maxlength="500"></label>')
        .replace('onchange="setScript(', 'data-herald-script="'+esc(v.id)+'" onchange="setScript(')
        .replace('</textarea>','</textarea><div class="herald-script-tools"><span id="herald-words-'+esc(v.id)+'">'+count(v)+'</span><button type="button" class="btn sm line" data-herald-action="copy-script" data-id="'+esc(v.id)+'">Copy script</button></div>');
    };
    renderAll=function(){oldRender();decorate();};
    addVideo=function(...args){const before=S.videos.length;oldAdd(...args);if(S.videos.length>before){for(const key of ['nv-title','nv-script','nv-kw','nv-fmt','nv-vert'])delete drafts()[key];save();renderAll();}};
    applyPkg=function(id){const key='pkg-'+id;delete drafts()[key];oldApply(id);const el=document.getElementById(key);if(el?.value)drafts()[key]=el.value;else save();};
    function removeItems(ids){
      const removed=S.videos.map((v,index)=>({v:copy(v),index})).filter(x=>ids.has(x.v.id));if(!removed.length)return;
      S.videos=S.videos.filter(v=>!ids.has(v.id));save();renderAll();
      undoToast(removed.length===1?'Script deleted':removed.length+' scripts deleted',()=>{for(const {v,index} of removed)if(!vById(v.id))S.videos.splice(Math.min(index,S.videos.length),0,v);save();renderAll();});
    }
    delScript=id=>removeItems(new Set([id]));
    delSel=function(){if(!selIds.size){toast('Nothing selected');return;}if(!confirmDel){confirmDel=true;renderAll();return;}const ids=new Set(selIds);selIds.clear();selMode=false;confirmDel=false;removeItems(ids);};
    selectAllShown=function(){S.videos.filter(matches).forEach(v=>selIds.add(v.id));confirmDel=false;renderAll();};
    // The original fallback reported success even when Safari returned false.
    fallbackCopyText=function(text,message){
      const focus=document.activeElement,ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px';document.body.appendChild(ta);ta.focus();ta.select();
      try{if(!document.execCommand('copy'))throw Error('Copy unavailable');toast(message||'Copied');}catch{toast('Copy unavailable. Select the text and copy it manually.');}finally{ta.remove();focus?.focus?.({preventScroll:true});}
    };
    function rename(id,value){const v=vById(id),title=value.trim();if(!v)return;if(!title||title.length>500){toast('Use a title between 1 and 500 characters.');return false;}v.title=title;delete drafts()['herald-title-'+id];save();renderAll();return true;}
    document.addEventListener('input',e=>{
      const el=e.target;
      if(el.id==='herald-search'){search=el.value;filter();return;}
      if(el.dataset.heraldScript){const v=vById(el.dataset.heraldScript);if(v){v.script=el.value;const n=document.getElementById('herald-words-'+v.id);if(n)n.textContent=count(v);if(v===selectedStory()){const preview=document.querySelector('.herald-excerpt'),reading=document.querySelector('.herald-reading');if(preview)preview.textContent=excerpt(v.script)||'Add the first lines of your script.';if(reading)reading.textContent=count(v);}queue();}return;}
      if(el.id?.startsWith('nv-')||el.id?.startsWith('pkg-')||el.dataset.heraldTitle){drafts()[el.id]=el.value;queue();}
    });
    document.addEventListener('change',e=>{const el=e.target;if(el.hasAttribute?.('data-herald-switch')){
      if(vById(el.value)){openVid=el.value;renderAll();document.querySelector('[data-herald-switch]')?.focus({preventScroll:true});}
    }else if(el.dataset.heraldStage&&!el.hasAttribute('onchange'))stageChange(el);else if(el.dataset.heraldTitle)rename(el.dataset.heraldTitle,el.value);else if(el.id==='nv-fmt'||el.id==='nv-vert'){drafts()[el.id]=el.value;queue();}});
    document.addEventListener('click',e=>{
      const el=e.target.closest('[data-herald-action]');if(!el)return;
      if(el.dataset.heraldAction==='mark-ready'){stageChange(el);}
      else if(el.dataset.heraldAction==='open-view'){const target=document.querySelector('#view .card'),bar=document.querySelector('.appbar');if(target){target.style.scrollMarginTop=((bar?.getBoundingClientRect().height||72)+16)+'px';target.scrollIntoView({block:'start',behavior:'instant'});if(cur==='vault')document.getElementById('nv-title')?.focus({preventScroll:true});}}
      else if(el.dataset.heraldAction==='read-script'){
        const story=selectedStory();if(!story)return;
        openVid=story.id;vaultFilter='';search='';selMode=false;renderAll();
        const field=[...document.querySelectorAll('[data-herald-script]')].find(n=>n.dataset.heraldScript===story.id);
        if(field){field.focus({preventScroll:true});field.scrollIntoView({block:'center',behavior:'instant'});}
      }
      else if(el.dataset.heraldAction==='retry'){if(persist())toast('Saved on this device.');}
      else if(el.dataset.heraldAction==='backup')exportData();
      else if(el.dataset.heraldAction==='copy-script'){const v=vById(el.dataset.id);if(v)copyText(v.script||'','Script copied.');}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)persist();});
    window.addEventListener('beforeunload',e=>{if(dirty&&!persist()){e.preventDefault();e.returnValue='';}});
    window.HeraldImprovements=Object.freeze({persist,rename,matches,words,get pending(){return dirty;}});
    renderAll();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

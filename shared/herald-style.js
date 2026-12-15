/* A local style for every campaign. No pictures, footage or captions go into preferences. */
(()=>{
  'use strict';
  const O=globalThis.HeraldOverlay;
  if(!O)return;
  const key='herald:video-style:v1';
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const names={editorial:'Editorial',studio:'Studio',paper:'Paper'};
  function label(style){
    const match=Object.entries(O.presets).find(([,p])=>['font','ink','panel','accent'].every(k=>style[k]===p[k]));
    return match?names[match[0]]:'Custom';
  }
  const safe=s=>O.contrast(s.ink,s.panel)>=4.5;
  function read(){
    try{
      const raw=JSON.parse(localStorage.getItem(key));
      if(!raw||raw.version!==1||!raw.style||typeof raw.style!=='object')return null;
      const profile=O.normalize(raw.style);
      return safe(profile)?profile:null;
    }catch{return null;}
  }
  function save(style){
    const profile=O.normalize(style);
    if(!safe(profile))return false;
    try{
      const data=JSON.stringify({version:1,style:profile});
      localStorage.setItem(key,data);
      return localStorage.getItem(key)===data;
    }catch{return false;}
  }
  // Omitted profile means no assembly is open. Explicit null means an unstyled export.
  function brief(profile=read()){
    if(!profile)return '';
    const s=O.normalize(profile);
    const size=Math.round(Math.min(1080*.055,1920*.066)*s.size/100);
    return [
      'Video style · '+label(s),
      'Use '+s.font+' bold for captions, about '+size+' px at 1080 × 1920. Centre up to two lines '+s.y+'% down the frame.',
      'Text '+s.ink+' on '+s.panel+' with accent '+s.accent+'.',
      s.name?'Keep the nameplate at the top '+s.corner+' throughout. Show “'+s.name+'”'+(s.role?' with “'+s.role+'” underneath.':'.'):'Leave the nameplate off.',
      s.protect&&'Keep all text outside a box '+s.faceW+'% wide and '+s.faceH+'% high, centred '+s.faceX+'% from the left and '+s.faceY+'% from the top. Check each take for movement.'
    ].filter(Boolean).join('\n');
  }
  // The preview scrubs through the edited take, skipping removed intervals.
  function sourceTime(part,offset){
    let t=part.start+Math.max(0,offset);
    for(const cut of part.cuts||[])if(t>=cut.start-.00001)t+=cut.end-cut.start;
    return clamp(t,part.start,Math.max(part.start,part.end-.001));
  }
  function duration(part){
    return part.end-part.start-(part.cuts||[]).reduce((sum,c)=>sum+c.end-c.start,0);
  }
  function frame(ctx,subject){
    const {width:w,height:h}=ctx.canvas;
    const iw=subject.videoWidth||subject.naturalWidth||subject.width;
    const ih=subject.videoHeight||subject.naturalHeight||subject.height;
    const scale=Math.min(w/iw,h/ih);
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
    ctx.drawImage(subject,(w-iw*scale)/2,(h-ih*scale)/2,iw*scale,ih*scale);
  }
  const btn=(op,text,attrs='',style='hc-btn')=>'<button type="button" class="'+style+'" data-hs="'+op+'" '+attrs+'>'+text+'</button>';
  const range=(id,text,lo,hi)=>'<label class="hs-range"><span>'+text+'</span><output for="hs-'+id+'"></output><input id="hs-'+id+'" type="range" min="'+lo+'" max="'+hi+'" data-setting="'+id+'"></label>';
  const colors={panel:'Panel',ink:'Text',accent:'Accent'};
  const fields=Object.keys(colors);
  function markup(){
    return '<header class="hs-head"><h2 id="hs-title" tabindex="-1">Video style</h2>'+
      btn('close','&#215;','aria-label="Close without saving"','hs-x')+'</header>'+
      '<div class="hs-work"><div class="hs-screen">'+
        '<div class="hs-stage"><canvas id="hs-preview" width="540" height="960" aria-label="Style preview"></canvas>'+
          btn('zoom','<svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.6" fill="none"><path d="M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5"/></svg>','aria-label="Enlarge preview" aria-pressed="false"','hs-zoom')+
        '</div>'+
        '<label class="hs-time" hidden><input type="range" aria-label="Frame in edited take" min="0" max="1" step="0.02"><output></output></label>'+
        '<div class="hs-sources"><select aria-label="Preview source" id="hs-source"><option value="art">Winnipeg</option></select>'+
          btn('image','Use photo','aria-label="Use a reference photo or screenshot"')+
          '<input type="file" id="hs-image" accept="image/jpeg,image/png,image/webp,image/heic" hidden aria-label="Reference photo"></div>'+
        '<p id="hs-hint" role="status"></p>'+
      '</div><div class="hs-tools">'+
        '<div class="hc-choice hs-tabs" role="group" aria-label="Style controls">'+
          ['Look','Name','Placement'].map((name,i)=>btn('tab',name,'data-tab="'+i+'" aria-pressed="'+(i===0)+'"','hs-tab')).join('')+
        '</div><div class="hs-panes">'+
        '<div data-pane="0"><div class="hs-looks" role="group" aria-label="Style presets">'+
          Object.keys(names).map(id=>{
            const p=O.presets[id];
            return '<button type="button" data-hs="preset" data-preset="'+id+'" aria-label="'+names[id]+'" aria-pressed="false">'+
              '<span aria-hidden="true" style="background:'+p.panel+';color:'+p.ink+';font-family:'+p.font+',sans-serif;border-bottom:4px solid '+p.accent+'">Aa</span>'+names[id]+'</button>';
          }).join('')+'</div>'+
          '<label class="hc-field">Typeface<select data-setting="font"><option>Figtree</option><option>Arial</option><option>Georgia</option></select></label>'+
          range('size','Caption size',80,130)+
          '<div class="hs-colours">'+fields.map(field=>'<label>'+colors[field]+'<input type="color" aria-label="'+colors[field]+' colour" data-setting="'+field+'"><span></span></label>').join('')+'</div>'+
          '<p id="hs-contrast"></p></div>'+
        '<div data-pane="1" hidden><h3>On-screen name</h3>'+
          '<label class="hc-field">Name<input type="text" autocomplete="off" maxlength="38" data-setting="name" placeholder="Leave blank to hide"></label>'+
          '<label class="hc-field">Second line (optional)<input type="text" autocomplete="off" maxlength="48" data-setting="role" placeholder="Title or series name"></label>'+
          '<label class="hc-field">Preferred corner<select data-setting="corner"><option value="left">Top left</option><option value="right">Top right</option></select></label>'+
          '<p>Use wording approved for your videos. The name stays visible throughout each styled export.</p></div>'+
        '<div data-pane="2" hidden>'+range('y','Caption height from top',15,80)+
          '<label class="hc-check"><input type="checkbox" data-setting="protect"><span>Keep text off my face</span></label>'+
          '<p>Mark a fixed area that covers your face throughout the shot. Check each take for movement.</p>'+
          '<div id="hs-zone" hidden><p>Tap or drag on the preview to move the box. Its outline appears here only.</p>'+
            range('faceX','Horizontal position',0,100)+range('faceY','Vertical position',0,100)+
            range('faceW','Box width',12,82)+range('faceH','Box height',12,58)+'</div></div>'+
        '<details class="hc-more hs-about"><summary>About this preview</summary>'+
          '<p>Use a local photo or screenshot to check framing. Sample artwork, photos and guide lines never enter an exported video. Use the frame slider to check attached takes.</p>'+
          '<p>Saving sets the default for this browser. Copy editor brief includes the active style and nameplate text. Choose a separate SRT or no captions to export without a nameplate.</p>'+
          '<div class="hc-actions">'+btn('reset','Reset style')+btn('still','Save preview PNG')+'</div></details>'+
        '</div></div></div>'+
        '<footer class="hs-foot"><p id="hs-feedback" role="status"></p><div class="hs-commit">'+
        btn('once','Use once')+btn('save','Save &amp; apply','','hc-btn hc-primary')+'</div></footer>';
  }
  const api={label,safe,read,save,brief,sourceTime,duration};
  if(typeof document==='undefined'){globalThis.HeraldStyle=api;return;}
  async function fonts(){
    if(!document.fonts)return;
    try{await Promise.all([document.fonts.load('700 26px Figtree'),document.fonts.load('600 20px Figtree')]);}catch{/* Use the CSS fallback. */}
  }
  function summary(root,style,mode,saved){
    const badge=root.querySelector('.hs-badge');
    if(!badge)return;
    badge.style.background=style.panel;badge.style.color=style.ink;
    badge.style.fontFamily=style.font+', sans-serif';badge.style.borderBottomColor=style.accent;
    root.querySelector('.hs-summary').textContent=label(style)+' · '+style.font+
      (mode==='brand'?(saved?' · Saved':' · This session'):' · Preview');
  }
  function open(root,{profile,takes=[],sample='',apply,hasExports=false}){
    const dialog=document.createElement('dialog');
    dialog.id='hs-editor';dialog.setAttribute('aria-labelledby','hs-title');
    dialog.innerHTML=markup();root.append(dialog);
    const $=s=>dialog.querySelector(s),$$=s=>[...dialog.querySelectorAll(s)];
    const act=id=>$('[data-hs="'+id+'"]');
    const preview=$('#hs-preview'),ctx=preview.getContext('2d',{alpha:false});
    const picture=document.createElement('canvas'),cleanFrame=document.createElement('canvas');
    const scene=picture.getContext('2d',{alpha:false}),cleanCtx=cleanFrame.getContext('2d',{alpha:false});
    const source=$('#hs-source'),track=$('.hs-time input'),response=$('#hs-feedback');
    const tell=s=>{response.textContent=s;};
    const caption=sample||'What will cover your first year?';
    const size=takes.find(s=>s.key==='body')||takes[0];
    const sw=size?.width||540,sh=size?.height||960;
    let value=O.normalize(profile),target=null,tab=0,zoom=false,cleaned=false;
    let video=null,reference=null,imageURL='',ready=false,at=0,frameId,operation=0;
    const field=k=>$('[data-setting="'+k+'"]');
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const currentStatus=()=>hasExports?'Applying a change replaces the current exports. Save any you want to keep first.':'Saved styles apply to future campaigns on this browser.';
    function dimensions(w,h){
      const scale=960/Math.max(w,h);
      for(const cv of [picture,cleanFrame,preview]){
        cv.width=Math.max(2,Math.round(w*scale));cv.height=Math.max(2,Math.round(h*scale));
      }
      preview.style.setProperty('--hs-ratio',preview.width/preview.height);
      preview.style.aspectRatio=preview.width+' / '+preview.height;
    }
    function loadArt(){
      dimensions(540,960);
      if(globalThis.HeraldScene)HeraldScene.draw(scene);
      else{scene.fillStyle='#627880';scene.fillRect(0,0,540,960);}
      ready=true;
    }
    function draw(){
      frameId=0;
      if(cleaned)return;
      const {width:w,height:h}=preview;
      cleanCtx.drawImage(picture,0,0);
      const text=target?target.captions.find(c=>at>=c.start&&at<c.end)?.text||'':caption;
      const geometry=O.draw(cleanCtx,value,text);
      ctx.drawImage(cleanFrame,0,0);
      const {face}=geometry;
      if(face&&tab===2){
        const unit=Math.max(1,Math.min(w,h)/220);
        ctx.save();ctx.fillStyle='#09203935';ctx.fillRect(face.x,face.y,face.w,face.h);
        ctx.strokeStyle='#101d2a';ctx.lineWidth=unit*2;ctx.strokeRect(face.x,face.y,face.w,face.h);
        ctx.strokeStyle='#ffefd8';ctx.lineWidth=unit;ctx.setLineDash([unit*5,unit*3]);ctx.strokeRect(face.x,face.y,face.w,face.h);
        ctx.restore();
      }
      const noSpace=geometry.captionHidden||geometry.brandHidden;
      const missing=geometry.captionHidden?'caption':'name';
      const guidance=!ready?'Opening preview…':noSpace?'No room for the '+missing+'. Reduce the box or text size.':
        geometry.brandAdjusted||geometry.captionAdjusted?'Text repositioned to stay clear.':
        target?(!text?'No caption at this frame.':'Preview of the edited take.'):reference&&source.value==='ref'?'Photo for preview only.':'Sample image for preview only.';
      $('#hs-hint').textContent=guidance;
      $('#hs-hint').classList.toggle('hs-warn',noSpace);
      const valid=safe(value)&&!noSpace&&(!value.role||!!value.name);
      act('save').disabled=act('once').disabled=!valid;
      act('still').disabled=!ready||!valid;
      if(!safe(value))tell('Increase the contrast between the text and panel colours.');
      else if(noSpace)tell('Move or resize the face box to make room for text.');
      else if(value.role&&!value.name)tell('Add a name or clear the second line.');
      else if(!response.dataset.error)tell(currentStatus());
    }
    function refresh(){
      if(!frameId)frameId=requestAnimationFrame(draw);
    }
    function update(skip){
      for(const el of $$('[data-setting]')){
        const k=el.dataset.setting;
        if(el.type==='checkbox')el.checked=value[k];
        else if(el!==skip||el.type==='range')el.value=value[k];
        if(el.type==='range')el.parentElement.querySelector('output').textContent=Math.round(value[k])+'%';
        if(el.type==='color')el.nextElementSibling.textContent=value[k];
      }
      for(const el of $$('[data-preset]'))el.setAttribute('aria-pressed',String(names[el.dataset.preset]===label(value)));
      const cr=O.contrast(value.ink,value.panel);
      $('#hs-contrast').textContent='Text contrast '+cr.toFixed(1)+' to 1'+(safe(value)?'':' · Use 4.5 or higher');
      $('#hs-zone').hidden=!value.protect;
      preview.classList.toggle('hs-drag',value.protect&&tab===2);
      dialog.classList.toggle('hs-wide',zoom);
      delete response.dataset.error;
      refresh();
    }
    function fault(text){
      response.dataset.error='true';tell(text);
    }
    function chooseTab(i){
      tab=i;
      for(const btn of $$('[data-tab]'))btn.setAttribute('aria-pressed',String(+btn.dataset.tab===i));
      for(const panel of $$('[data-pane]'))panel.hidden=+panel.dataset.pane!==i;
      $('.hs-panes').scrollTop=0;$('.hs-about').open=false;
      preview.classList.toggle('hs-drag',value.protect&&tab===2);
      refresh();
    }
    function unload(){
      if(!video)return;
      video.onloadeddata=video.onseeked=video.onerror=null;
      video.pause();video.removeAttribute('src');video.load();video=null;
    }
    function failVideo(){
      source.value='art';selectSource();
      fault('The frame could not be shown. Try a reference photo or use the sample.');
    }
    function seek(){
      if(!video||!target)return;
      const t=Math.min(+track.value,Math.max(0,duration(target)-.002));
      $('.hs-time output').textContent=t.toFixed(2)+'s';
      const requested=sourceTime(target,t);
      const capture=()=>{
        if(!video||video.seeking||video.readyState<2)return;
        if(Math.abs(video.currentTime-requested)>.2)return;
        try{frame(scene,video);ready=true;at=t;refresh();}catch{failVideo();}
      };
      video.onseeked=capture;
      if(Math.abs(video.currentTime-requested)>.001||video.seeking){
        try{video.currentTime=requested;}catch{failVideo();}
      }else capture();
    }
    function selectSource(){
      unload();delete response.dataset.error;
      target=takes.find(x=>x.key===source.value);
      ready=false;at=0;$('.hs-time').hidden=!target;
      if(target){
        dimensions(sw,sh);
        scene.fillStyle='#14262c';scene.fillRect(0,0,picture.width,picture.height);
        track.max=String(duration(target));
        track.value=String(target.captions.length?(target.captions[0].start+target.captions[0].end)/2:duration(target)*.25);
        $('.hs-time output').textContent=(+track.value).toFixed(2)+'s';
        video=document.createElement('video');
        video.muted=true;video.playsInline=true;video.preload='auto';
        video.onloadeddata=seek;video.onerror=failVideo;video.src=target.url;video.load();
      }else if(source.value==='ref'&&reference){
        if(size)dimensions(sw,sh);else dimensions(reference.naturalWidth,reference.naturalHeight);
        frame(scene,reference);ready=true;
      }else loadArt();
      refresh();
    }
    async function loadImage(file){
      if(!file)return;
      if(file.size>18*1024*1024||!/^image\/(png|jpeg|webp|heic|heif)$/i.test(file.type)){
        fault('Choose a photo or screenshot under 18 MB.');return;
      }
      const turn=++operation;
      const url=URL.createObjectURL(file),image=new Image();
      image.src=url;
      try{
        await image.decode();
        if(cleaned||turn!==operation){URL.revokeObjectURL(url);return;}
        if(!image.naturalWidth||!image.naturalHeight)throw Error();
        if(imageURL)URL.revokeObjectURL(imageURL);
        imageURL=url;reference=image;
        if(!source.querySelector('[value="ref"]'))source.add(new Option('Reference','ref'));
        source.value='ref';selectSource();
      }catch{
        URL.revokeObjectURL(url);
        if(!cleaned&&turn===operation)fault('That photo could not be read. Try PNG or JPEG.');
      }
    }
    function move(event){
      const box=preview.getBoundingClientRect();
      value=O.normalize({...value,faceX:Math.round((event.clientX-box.left)/box.width*100),
        faceY:Math.round((event.clientY-box.top)/box.height*100)});
      update();
    }
    preview.onpointerdown=e=>{
      if(!value.protect||tab!==2||!e.isPrimary||e.button!==0)return;
      preview.setPointerCapture(e.pointerId);move(e);
    };
    preview.onpointermove=e=>{if(preview.hasPointerCapture(e.pointerId))move(e);};
    function close(){
      if(cleaned)return;
      cleaned=true;operation++;cancelAnimationFrame(frameId);unload();
      if(imageURL)URL.revokeObjectURL(imageURL);
      if(dialog.open)dialog.close();
      dialog.remove();
    }
    function commit(persist){
      draw();if(act('save').disabled)return;
      if(persist&&!save(value)){
        fault('This browser could not save the style. Choose Use once to keep it for this session.');return;
      }
      close();apply(value,persist,!same(value,profile));
    }
    function download(){
      draw();if(!ready||act('still').disabled)return;
      cleanFrame.toBlob(blob=>{
        if(cleaned||!blob)return;
        const a=document.createElement('a');
        a.download='Herald-style-reference.png';a.href=URL.createObjectURL(blob);
        dialog.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      },'image/png');
    }
    dialog.addEventListener('cancel',e=>{e.preventDefault();if(zoom)act('zoom').click();else close();});
    dialog.onclose=close;
    dialog.onclick=e=>{
      e.stopPropagation();
      const el=e.target.closest('[data-hs]');if(!el||el.disabled)return;
      switch(el.dataset.hs){
        case 'close':return close();
        case 'tab':return chooseTab(+el.dataset.tab);
        case 'image':return $('#hs-image').click();
        case 'reset':value=O.normalize({});chooseTab(0);update();return;
        case 'preset':{
          const {ink,panel,accent,font}=O.presets[el.dataset.preset];
          value={...value,ink,panel,accent,font};update();return;
        }
        case 'zoom':{
          zoom=!zoom;dialog.classList.toggle('hs-wide',zoom);
          el.setAttribute('aria-pressed',String(zoom));el.setAttribute('aria-label',zoom?'Return to controls':'Enlarge preview');return;
        }
        case 'save':return commit(true);
        case 'once':return commit(false);
        case 'still':return download();
      }
    };
    function edit(e){
      e.stopPropagation();
      const el=e.target,k=el.dataset.setting;
      if(!k)return;
      value=O.normalize({...value,[k]:el.type==='checkbox'?el.checked:el.value});
      update(el);
    }
    dialog.oninput=e=>{if(e.target===track)seek();edit(e);};
    dialog.onchange=e=>{
      e.stopPropagation();
      if(e.target===source)return selectSource();
      if(e.target.id==='hs-image'){
        const file=e.target.files?.[0];e.target.value='';loadImage(file);return;
      }
      edit(e);
    };
    for(const take of takes)source.add(new Option(take.label,take.key));
    if(size)source.value=size.key;
    dialog.showModal();
    $('#hs-title').focus({preventScroll:true});
    selectSource();update();draw();fonts().then(()=>{if(!cleaned)refresh();});
    return close;
  }
  globalThis.HeraldStyle=Object.freeze({...api,fonts,summary,open});
})();

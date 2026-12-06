/* Navigation for the original resource map. No new records, accounts or sync. */
(()=>{
  'use strict';
  const root=document.documentElement,source=document.currentScript?.src;
  if(root.dataset.atlasApp!=='neural-map')return;
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('neural-enhancements.css?v=539aebaf1a3f',source).href;document.head.appendChild(css);
  function ready(){
    if(window.NeuralNavigation||typeof CATS==='undefined')return;
    const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
    const button=(text,action)=>{const n=make('button',text);n.type='button';n.addEventListener('click',action);return n;};
    const toolNodes=[...gNodes.querySelectorAll('.node.tool')],allNodes=[...gNodes.querySelectorAll('.node')];
    const tools=toolNodes.map(n=>n._tool),nodesById=new Map(toolNodes.map(n=>[n._tool.id,n]));
    const routes={}; // Current dashboard routes are generated from Atlas, alongside the map.
    const personalLinks=new Map();
    function validPersonalUrl(value){
      try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}
    }
    for(const tool of tools.filter(t=>t.needsOriginal)){
      try{const url=validPersonalUrl(localStorage.getItem('neural:original:'+tool.id));if(url)personalLinks.set(tool.id,url);}catch{/* Storage can be unavailable. */}
    }
    function resourceLabel(tool){
      if(personalLinks.has(tool.id))return 'Your saved original';
      if(tool.hubLink)return 'Atlas shortcut';
      if(tool.privateSite)return 'Private site · sign in to open';
      if(tool.review?.status==='destination-found')return 'Drive destination found';
      if(tool.review?.status==='partial-source')return 'Companion file available · original to locate';
      if(tool.review?.status==='current-dashboard')return 'Current dashboard and development files';
      if(tool.needsOriginal&&tool.resourceType==='external')return 'Source conversation · original to locate';
      return {dashboard:'Atlas dashboard',external:'External resource',saved:'Saved file or prototype',device:'Recorded Mac location',unresolved:'Original file to locate'}[tool.resourceType]||'External resource';
    }
    const normal=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const matchesAvailability=(tool,filter)=>!filter||(filter==='resources'?tool.resourceType!=='dashboard':filter==='needs-link'?tool.needsOriginal&&!personalLinks.has(tool.id):tool.resourceType===filter);
    function findTools(query='',category='',availability=''){
      const words=normal(query).trim().split(/\s+/).filter(Boolean);
      return tools.filter(t=>(!category||t.cat.key===category)&&matchesAvailability(t,availability)&&words.every(word=>normal([t.label,t.full,t.file,t.note,t.macPath,t.sourceProject,t.cat.title,t.sub,...(t.aliases||[])].join(' ')).includes(word)));
    }
    function destinations(tool){
      const doors=[...(tool.doors||[])];
      if(personalLinks.has(tool.id))doors.unshift({k:'personal',label:'Open your original',url:personalLinks.get(tool.id)});
      if(routes[tool.full]&&!doors.some(d=>d.k==='live'))doors.unshift({k:'live',label:'Open dashboard',url:new URL(routes[tool.full],location.href).href});
      return doors.map(d=>{let url;try{url=new URL(d.url,location.href);}catch{return null;}return {...d,url:url.href,web:['https:','http:'].includes(url.protocol),local:url.protocol==='file:'};}).filter(Boolean);
    }
    const FAVKEY='neural:favourites:v1',HEALTHKEY='neural:link-review:v1';let favourites=[],linkReview={},preferenceBlocked=false;try{favourites=JSON.parse(localStorage.getItem(FAVKEY)||'[]');linkReview=JSON.parse(localStorage.getItem(HEALTHKEY)||'{}');if(!Array.isArray(favourites)||!linkReview||typeof linkReview!=='object'||Array.isArray(linkReview))throw Error();}catch{favourites=[];linkReview={};preferenceBlocked=true;}
    function savePreference(key,value){if(preferenceBlocked){count.textContent="Saved favourites could not be read. Export your browser records before repairing them.";return false;}try{const raw=JSON.stringify(value);localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)throw Error();return true;}catch{count.textContent='Could not save this change. Please retry.';return false;}}
    let mode=window.matchMedia('(max-width:700px)').matches?'list':'map',returnFocus=null;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const hud=document.querySelector('header.hud'),stage=document.getElementById('stage'),legend=document.querySelector('.legend'),hint=document.querySelector('.hint');
    const toolbar=make('nav',null,'neural-toolbar');toolbar.setAttribute('aria-label','Neural Map views');
    const mapButton=button('Map',()=>setMode('map')),listButton=button('List & search',()=>setMode('list'));
    toolbar.append(mapButton,listButton);document.body.appendChild(toolbar);
    const mapChooser=make('div',null,'neural-map-chooser'),mapLabel=make('label','Choose a tool or area'),mapChoice=make('select');mapChoice.id='neural-map-choice';mapLabel.append(mapChoice);
    allNodes.forEach((node,i)=>{const o=make('option',node._tool?(node._tool.full||node._tool.label):node._hub?'Area: '+node._hub.title:'All tools');o.value=String(i);mapChoice.append(o);});
    const showChoice=button('Show',event=>{event.stopPropagation();const node=allNodes[Number(mapChoice.value)];if(node._tool){focusTool(node);openPop(node);}else if(node._hub){closePop();focusCat(node._hub);}else{closePop();animateFit();}});const mapIntro=make('div',null,'neural-map-intro');mapIntro.append(make('p','Your resource atlas','neural-opening-kicker'),make('h1','Connected ideas'),make('p',tools.length+' tools · '+tools.filter(t=>t.resourceType==='dashboard').length+' Atlas dashboards','neural-map-count'));
    const mapControls=make('div',null,'neural-map-controls');mapControls.append(mapLabel,showChoice);mapChooser.append(mapIntro,mapControls);document.body.append(mapChooser);
    stage.setAttribute('role','img');stage.setAttribute('aria-label','Resource connections overview. Select any resource with Choose a tool or area.');

    const list=make('main',null,'neural-list');list.id='neural-list';
    const filters=make('div',null,'neural-filters');
    const searchLabel=make('label','Find a tool');const search=make('input');search.type='search';search.placeholder='Name, purpose, or file';search.id='neural-search';searchLabel.appendChild(search);
    const branchLabel=make('label','Area');const branch=make('select');branch.id='neural-area';
    const option=make('option','All areas');option.value='';branch.appendChild(option);
    CATS.forEach(cat=>{const o=make('option',cat.title);o.value=cat.key;branch.appendChild(o);});branchLabel.appendChild(branch);
    const availabilityLabel=make('label','Resource type'),availability=make('select');availability.id='neural-availability';
    for(const [value,label] of [['','All tools'],['dashboard','Atlas dashboards'],['resources','External resources'],['saved','Saved files & prototypes'],['needs-link','Originals to locate']]){const o=make('option',label);o.value=value;availability.append(o);}availabilityLabel.append(availability);
    const favOnly=make('input');favOnly.type='checkbox';const favLabel=make('label','Favourites only');favLabel.append(favOnly);filters.append(favLabel);favOnly.addEventListener('change',renderList);
    const clear=button('Clear filters',()=>{search.value='';branch.value='';availability.value='';favOnly.checked=false;renderList();search.focus();});filters.append(searchLabel,branchLabel,availabilityLabel,clear);
    const count=make('p',null,'neural-count');count.setAttribute('role','status');count.setAttribute('aria-live','polite');
    const cards=make('div',null,'neural-cards');
    const about=make('details',null,'neural-about'),summary=make('summary','i');summary.setAttribute('aria-label','About this catalog');
    about.append(summary,make('p','Atlas dashboards follow the hub inventory. Catalog reviews show the check date and what was found. A found Drive destination does not verify every linked chat or the currency of its contents. Older resources remain until you decide whether to keep them. Favourites and link reviews stay in this browser.'));
    const opening=make('section',null,'neural-opening');opening.setAttribute('aria-labelledby','neural-opening-title');
    opening.innerHTML='<div class="neural-opening-rail">Resource atlas · Tools & ideas</div><div class="neural-opening-face"><h1 id="neural-opening-title">Tools &amp; ideas</h1><svg class="neural-title-art" viewBox="0 0 360 280" aria-hidden="true" focusable="false"><circle cx="180" cy="140" r="122" fill="#ffffff0c"/><g fill="none" stroke="#d3b789" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M98 87 L180 140 L274 96 M180 140 L239 219 M180 140 L80 212"/><rect x="44" y="45" width="98" height="77" rx="12" fill="#f1e4c9"/><path d="M63 65 H119 M63 80 H108 M63 95 H99" stroke="#846a94"/><rect x="234" y="62" width="84" height="72" rx="12" fill="#a8bdaf"/><path d="M255 103 L270 88 L286 101 L299 82" stroke="#4d645c"/><rect x="194" y="191" width="100" height="58" rx="12" fill="#c5b1cd"/><path d="M213 210 H274 M213 227 H256" stroke="#675372"/><circle cx="79" cy="212" r="17" fill="#d3b789"/><path d="M71 212 L77 218 L88 205" stroke="#675372"/></g><circle cx="180" cy="140" r="55" fill="#302b49" stroke="#d3b789" stroke-width="2"/><defs><clipPath id="neural-brain-crop"><circle cx="180" cy="140" r="48"/></clipPath></defs><image clip-path="url(#neural-brain-crop)" href="shared/icons/neural-map-apple.png?v=0f7a198e789f" x="132" y="92" width="96" height="96"/><circle cx="183" cy="37" r="5" fill="#a8bdaf"/><circle cx="321" cy="172" r="4" fill="#d3b789"/></svg><p>Find a useful tool. Follow an idea. Keep your favourites close.</p></div>';
    const openingFooter=make('div',null,'neural-opening-footer');openingFooter.append(button('Browse resources',()=>{list.scrollTo({top:list.scrollTop+filters.getBoundingClientRect().top-list.getBoundingClientRect().top-16,behavior:'instant'});search.focus({preventScroll:true});}));opening.append(openingFooter);
    list.append(opening,filters,count,about,cards);document.body.appendChild(list);
    function connectOriginal(tool){
      const details=make('details',null,'neural-note'),saved=personalLinks.get(tool.id);
      details.append(make('summary',saved?'Edit your original link':'Add the original link'));
      const form=make('form',null,'neural-connect'),label=make('label','Web address'),field=make('input');
      field.type='url';field.required=true;field.placeholder='https://';field.value=saved||'';label.append(field);
      const submit=make('button','Save link'),status=make('p');submit.type='submit';status.setAttribute('role','status');
      form.append(label,make('small','Stored only in this browser.'),submit,status);details.append(form);
      function storeLink(url){
        const key='neural:original:'+tool.id;
        try{
          if(url)localStorage.setItem(key,url);else localStorage.removeItem(key);
          if(localStorage.getItem(key)!==url)throw Error();
        }catch{status.textContent='Could not save this link. Check browser storage and retry.';return;}
        if(url)personalLinks.set(tool.id,url);else personalLinks.delete(tool.id);
        const inPopup=!pop.hidden&&pop.classList.contains('show');renderList();
        if(inPopup)openPop(nodesById.get(tool.id));
        const host=inPopup?pop:[...cards.children].find(card=>card.dataset.toolId===tool.id);
        const focus=host?.querySelector(url?'.neural-links a':'.neural-connect input');
        if(focus){if(!url)focus.closest('details').open=true;focus.focus({preventScroll:true});}else search.focus();
        count.textContent+=' · '+(url?'Original link saved.':'Original link removed.');
      }
      form.addEventListener('submit',e=>{e.preventDefault();const url=validPersonalUrl(field.value.trim());
        if(!url){status.textContent='Enter a full HTTPS address without embedded credentials.';field.focus();return;}storeLink(url);});
      if(saved)form.append(button('Remove saved link',()=>storeLink(null)));
      return details;
    }
    function linksFor(tool){
      const wrap=make('div',null,'neural-links');
      destinations(tool).forEach(d=>{
        if(d.web){const a=make('a',d.label||(d.k==='live'?'Open dashboard':d.k==='chat'?'Open chat':d.k==='drive'?'Open Drive':'Open resource'));a.href=d.url;a.target='_blank';a.rel='noopener noreferrer';wrap.appendChild(a);const kind=make('small',({chat:'Source conversation',drive:'Drive',live:'Dashboard',collection:'Private collection',site:'Website',asset:'Private file · sign in to open',companion:'Companion file',related:'Related resource',personal:'This browser'})[d.k]||'Web resource');wrap.append(kind);const review=make('select');review.setAttribute('aria-label','Link status: '+(d.label||tool.full));for(const [value,label]of [['','Not checked'],['working','I checked: working'],['broken','Needs repair']]){const o=make('option',label);o.value=value;review.append(o);}review.value=linkReview[d.url]?.status||'';review.onchange=()=>{const next={...linkReview,[d.url]:{status:review.value,checkedAt:new Date().toISOString()}};if(savePreference(HEALTHKEY,next))linkReview=next;else review.value=linkReview[d.url]?.status||'';};wrap.append(review);}
        else if(d.local){const note=make('p','Stored on your computer. This file cannot open from the web dashboard.','neural-local');const path=make('code');try{path.textContent=decodeURI(new URL(d.url).pathname);}catch{path.textContent=d.url;}note.appendChild(path);wrap.appendChild(note);}
      });
      if(tool.resourceType==='saved')wrap.appendChild(make('p',(tool.savedFiles || []).join(' · '),'neural-note'));
      if(tool.macPath){
        const note=make('p','On your Mac, open Finder, choose Go to Folder (⇧⌘G), and paste this path.','neural-local');note.append(make('code',tool.macPath));wrap.append(note);
      }
      if(tool.sourceProject)wrap.append(make('p','Claude Cowork project: '+tool.sourceProject,'neural-note'));
      if(tool.note&&tool.resourceType!=='dashboard'&&!routes[tool.full]){const history=make('details',null,'neural-note');history.append(make('summary','Original location note'),make('p',tool.note));wrap.append(history);}
      if(tool.needsOriginal)wrap.append(connectOriginal(tool));
      if(tool.review){const review=make('details',null,'neural-note');review.append(make('summary','Catalog review · '+tool.review.checkedOn),make('p',tool.review.note));wrap.append(review);}
      if(!wrap.children.length)wrap.appendChild(make('p','No web link is available for this resource yet.','neural-note'));
      return wrap;
    }
    function renderList(){
      const found=findTools(search.value,branch.value,availability.value).filter(t=>!favOnly.checked||favourites.includes(t.id)).sort((a,b)=>Number(favourites.includes(b.id))-Number(favourites.includes(a.id))||Number(b.resourceType==='dashboard')-Number(a.resourceType==='dashboard'));cards.replaceChildren();
      const current=tools.filter(t=>t.resourceType==='dashboard').length;
      count.textContent=found.length+' of '+tools.length+' tools · '+current+' Atlas dashboards';clear.hidden=!search.value&&!branch.value&&!availability.value&&!favOnly.checked;
      found.forEach(tool=>{
        const card=make('article',null,'neural-card');card.dataset.toolId=tool.id;
        card.append(make('p',[tool.cat.title,tool.sub].filter(Boolean).join(' · '),'neural-category'),make('h2',tool.full||tool.label),make('p',resourceLabel(tool),'neural-resource-state'),make('p',tool.file,'neural-description'),linksFor(tool));
        const show=button('Show on map',()=>{setMode('map');const node=nodesById.get(tool.id);focusTool(node);node.focus({preventScroll:true});});show.setAttribute('aria-label','Show '+(tool.full||tool.label)+' on map');card.appendChild(show);const fav=button(favourites.includes(tool.id)?'★ Favourite':'☆ Add favourite',()=>{const next=favourites.includes(tool.id)?favourites.filter(id=>id!==tool.id):[...favourites,tool.id];if(savePreference(FAVKEY,next)){favourites=next;renderList();}});fav.setAttribute('aria-pressed',String(favourites.includes(tool.id)));card.append(fav);cards.appendChild(card);
      });
      if(!found.length)cards.appendChild(make('p','No matching tools. Try another word or clear the filters.','neural-empty'));
    }
    search.addEventListener('input',renderList);branch.addEventListener('change',renderList);availability.addEventListener('change',renderList);
    let lastMapLayout='';
    const mapLayoutStamp=()=>JSON.stringify(available());
    function measure(){
      const top=Math.ceil(hud.getBoundingClientRect().bottom);root.style.setProperty('--neural-toolbar-top',top+'px');
      root.style.setProperty('--neural-content-top',Math.ceil((window.AtlasPageNavigation?hud:toolbar).getBoundingClientRect().bottom+8)+'px');
    }
    function available(){
      const top=Math.max((window.AtlasPageNavigation?hud:toolbar).getBoundingClientRect().bottom,mapChooser.hidden?0:mapChooser.getBoundingClientRect().bottom)+16;
      const bottom=Math.min(window.innerHeight-100,legend.getBoundingClientRect().top-10,hint.getBoundingClientRect().top-10);
      const padding=getComputedStyle(hud),left=Math.max(16,parseFloat(padding.paddingLeft)||0),right=Math.max(16,parseFloat(padding.paddingRight)||0);
      return {x:left,y:top,w:Math.max(80,window.innerWidth-left-right),h:Math.max(1,bottom-top)};
    }
    fitTarget=function(){
      if(!BOUNDS)BOUNDS=computeBounds();const a=available(),bw=BOUNDS.x1-BOUNDS.x0,bh=BOUNDS.y1-BOUNDS.y0;
      const s=Math.min(a.w/bw,a.h/bh)*.98;return {s,x:a.x+a.w/2-(BOUNDS.x0+BOUNDS.x1)/2*s,y:a.y+a.h/2-(BOUNDS.y0+BOUNDS.y1)/2*s};
    };
    const originalAnimate=animateTo;
    animateTo=function(s,x,y){if(reduced.matches){stopAnim();scale=s;tx=x;ty=y;applyT();}else originalAnimate(s,x,y);};
    focusCat=function(cat){
      if(!cat?._pts?.length)return;const xs=cat._pts.map(p=>p[0]),ys=cat._pts.map(p=>p[1]),a=available();
      const x0=Math.min(...xs)-170,x1=Math.max(...xs)+170,y0=Math.min(...ys)-70,y1=Math.max(...ys)+70;
      const s=Math.min(a.w/(x1-x0),a.h/(y1-y0),1.7);animateTo(s,a.x+a.w/2-(x0+x1)/2*s,a.y+a.h/2-(y0+y1)/2*s);
    };
    function focusTool(node){
      const match=/translate\(([-\d.]+) ([-\d.]+)\)/.exec(node.getAttribute('transform'));if(!match)return;
      const a=available(),s=Math.min(1.3,a.w/360);animateTo(s,a.x+a.w/2-Number(match[1])*s,a.y+a.h/2-Number(match[2])*s);
      allNodes.forEach(n=>n.classList.toggle('neural-selected',n===node));
    }
    const minScale=()=>Math.min(.3,fitTarget().s*.75),clamp=s=>Math.max(minScale(),Math.min(3,s));
    zoomBy=function(f){stopAnim();const a=available(),mx=a.x+a.w/2,my=a.y+a.h/2,nx=(mx-tx)/scale,ny=(my-ty)/scale,s=clamp(scale*f);animateTo(s,mx-nx*s,my-ny*s);closePop();};
    ['zin','zout','zreset'].forEach((id,i)=>document.getElementById(id).setAttribute('aria-label',['Zoom in','Zoom out','Fit all tools'][i]));
    function setMode(next){
      mode=next;root.dataset.neuralView=mode;mapChooser.hidden=mode!=='map';list.hidden=mode!=='list';if(mode==='list')list.scrollTop=0;stage.hidden=mode!=='map';legend.hidden=mode!=='map';hint.hidden=mode!=='map';
      hud.querySelector('.zoom').hidden=mode!=='map';mapButton.setAttribute('aria-pressed',String(mode==='map'));listButton.setAttribute('aria-pressed',String(mode==='list'));
      closePop();stopAnim();resetGesture();measure();if(mode==='map'){fit();lastMapLayout=mapLayoutStamp();}syncMotion();
    }
    pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Resource details');
    closePop=function(restore=false){pop.classList.remove('show');pop.hidden=true;if(restore&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;};
    openPop=function(node){
      const tool=node?._tool;if(!tool)return;returnFocus=node.getAttribute('aria-hidden')==='true'?showChoice:node;pop.replaceChildren();
      const close=button('Close',()=>closePop(true));close.className='neural-close';
      pop.append(close,make('p',[tool.cat.title,tool.sub].filter(Boolean).join(' · '),'neural-category'),make('h3',tool.full||tool.label),make('p',resourceLabel(tool),'neural-resource-state'),make('p',tool.file,'neural-description'),linksFor(tool));
      pop.hidden=false;pop.classList.add('show');pop.style.left='';pop.style.top='';close.focus({preventScroll:true});
    };
    allNodes.forEach(node=>{
      node.setAttribute('tabindex','-1');node.setAttribute('role','presentation');node.setAttribute('aria-hidden','true');
      node.setAttribute('aria-label',node._tool?'Details for '+(node._tool.full||node._tool.label):node._hub?'Focus '+node._hub.title:'Fit all tools');
    });
    gNodes.addEventListener('keydown',e=>{if(!['Enter',' '].includes(e.key)||e.repeat)return;const node=e.target.closest('.node');if(!node)return;e.preventDefault();if(node._tool)openPop(node);else if(node._hub){closePop();focusCat(node._hub);}else{closePop();animateFit();}});
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!pop.hidden){e.preventDefault();e.stopImmediatePropagation();closePop(true);}
      else if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable="true"],dialog')){e.preventDefault();setMode('list');search.focus();}
    },true);
    // One gesture controller replaces the overlapping legacy pan and pinch listeners.
    const points=new Map();let base=null,dragged=false,suppressUntil=0,lastBlankTap=null;
    function rebase(){const p=[...points.values()];if(!p.length){base=null;return;}const a=p[0],b=p[1]||a;base={mx:(a.x+b.x)/2,my:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y),s:scale,x:tx,y:ty};}
    function release(id){try{if(graph.hasPointerCapture(id))graph.releasePointerCapture(id);}catch{/* A canceled pointer may already have released capture. */}}
    function resetGesture(){for(const id of points.keys())release(id);points.clear();base=null;dragged=false;lastBlankTap=null;graph.classList.remove('grabbing');}
    function down(e){
      e.stopImmediatePropagation();if(e.button!==undefined&&e.button!==0)return;
      stopAnim();if(!points.size){dragged=false;suppressUntil=0;}
      points.set(e.pointerId,{x:e.clientX,y:e.clientY,node:e.target.closest('.node')});
      if(points.size>1){dragged=true;lastBlankTap=null;}rebase();
    }
    function move(e){
      e.stopImmediatePropagation();if(!points.has(e.pointerId)||!base)return;
      const previous=points.get(e.pointerId);points.set(e.pointerId,{...previous,x:e.clientX,y:e.clientY});
      const p=[...points.values()],a=p[0],b=p[1]||a,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      if(p.length===1&&!dragged&&Math.hypot(mx-base.mx,my-base.my)<6)return;
      dragged=true;lastBlankTap=null;closePop();graph.classList.add('grabbing');
      for(const id of points.keys())try{graph.setPointerCapture(id);}catch{/* Some synthetic pointers cannot be captured. */}
      const s=p.length>1&&base.d>0?clamp(base.s*Math.hypot(a.x-b.x,a.y-b.y)/base.d):base.s;
      tx=mx-(base.mx-base.x)/base.s*s;ty=my-(base.my-base.y)/base.s*s;scale=s;applyT();
    }
    function up(e,canceled=false){
      e.stopImmediatePropagation();const start=points.get(e.pointerId);if(!start)return;
      points.delete(e.pointerId);release(e.pointerId);
      if(dragged||canceled){suppressUntil=performance.now()+450;lastBlankTap=null;}
      else if(!start.node){
        closePop();const now=performance.now();
        if(lastBlankTap&&now-lastBlankTap.time<330&&Math.hypot(e.clientX-lastBlankTap.x,e.clientY-lastBlankTap.y)<30){
          const nx=(e.clientX-tx)/scale,ny=(e.clientY-ty)/scale,s=clamp(scale*1.8);animateTo(s,e.clientX-nx*s,e.clientY-ny*s);lastBlankTap=null;
        }else lastBlankTap={time:now,x:e.clientX,y:e.clientY};
      }else lastBlankTap=null;
      rebase();if(!points.size)graph.classList.remove('grabbing');
    }
    graph.addEventListener('pointerdown',down,true);graph.addEventListener('pointermove',move,true);graph.addEventListener('pointerup',e=>up(e),true);graph.addEventListener('pointercancel',e=>up(e,true),true);
    graph.addEventListener('lostpointercapture',e=>{if(points.has(e.pointerId))up(e,true);},true);
    graph.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
    graph.addEventListener('wheel',e=>{
      e.preventDefault();e.stopImmediatePropagation();if(!e.deltaY)return;stopAnim();closePop();
      const nx=(e.clientX-tx)/scale,ny=(e.clientY-ty)/scale,f=e.ctrlKey?1.045:1.12,s=clamp(scale*(e.deltaY<0?f:1/f));scale=s;tx=e.clientX-nx*s;ty=e.clientY-ny*s;applyT();
    },{capture:true,passive:false});
    let pulseFrame=null;
    tick=function(now){
      if(pulseFrame!==null)cancelAnimationFrame(pulseFrame);pulseFrame=null;
      const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
      if(document.hidden||reduced.matches||mode!=='map')return;
      for(const e of edges){e.phase=(e.phase+dt*.26)%1;const t=e.phase,u=1-t;e.pl.setAttribute('cx',(u*u*e.x1+2*u*t*e.qx+t*t*e.x2).toFixed(2));e.pl.setAttribute('cy',(u*u*e.y1+2*u*t*e.qy+t*t*e.y2).toFixed(2));e.pl.setAttribute('opacity',Math.sin(t*Math.PI).toFixed(3));}
      pulseFrame=requestAnimationFrame(tick);
    };
    function syncMotion(){
      if(pulseFrame!==null)cancelAnimationFrame(pulseFrame);pulseFrame=null;last=performance.now();
      const active=!document.hidden&&!reduced.matches&&mode==='map';gPulses.style.display=active?'':'none';
      if(active)pulseFrame=requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden){resetGesture();stopAnim();closePop();}syncMotion();});
    window.addEventListener('pagehide',()=>{resetGesture();stopAnim();if(pulseFrame!==null)cancelAnimationFrame(pulseFrame);pulseFrame=null;});
    window.addEventListener('pageshow',syncMotion);
    reduced.addEventListener('change',()=>{stopAnim();syncMotion();});
    let oldSize={w:window.innerWidth,h:window.innerHeight};
    function resize(){
      measure();const w=window.innerWidth,h=window.innerHeight;
      if(w!==oldSize.w||h!==oldSize.h){resetGesture();stopAnim();if(mode==='map'){closePop();fit();}oldSize={w,h};}
    }
    window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',measure);
    if(window.ResizeObserver){
      let layoutFrame=0;
      const observer=new ResizeObserver(()=>{
        if(layoutFrame)return;
        layoutFrame=requestAnimationFrame(()=>{
          layoutFrame=0;
          measure();
          if(mode!=='map')return;
          const next=mapLayoutStamp();
          if(next===lastMapLayout)return;
          stopAnim();closePop();fit();lastMapLayout=next;
        });
      });
      [hud,toolbar,mapChooser,legend,hint].forEach(n=>observer.observe(n));
    }
    css.addEventListener('load',()=>{measure();if(mode==='map')fit();});
    hint.textContent='Choose a tool or area · drag or pinch to explore';
    if(new URL(location.href).searchParams.get('availability')==='needs-link'){availability.value='needs-link';mode='list';}
    renderList();setMode(mode);
    const linked = location.search && nodesById.get(new URL(location.href).searchParams.get('tool'));
    if(linked){setMode('list');openPop(linked);returnFocus=search;}
    window.NeuralNavigation=Object.freeze({findTools,destinations,setMode,get mode(){return mode;}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

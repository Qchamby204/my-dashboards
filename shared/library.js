
/* The Library — self-contained Atlas OS reading dashboard.
   Static Atlas assets only; no analytics, AI requests, or third-party libraries.
   Records: atlas.library.v1. Appearance: atlas.appearance.v1 (shared Atlas preference).
   Progress is empty on first use; the seed contains catalogue metadata only. */
(() => {
'use strict';
// Standalone iPhone windows may report zero safe-area insets after rotation.
function libraryInsets(){
 if(typeof navigator==='undefined'||!document.documentElement?.style?.setProperty)return;
 const phone=/iPhone/.test(navigator.userAgent)&&(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches),portrait=innerHeight>=innerWidth;
 document.documentElement.style.setProperty('--library-safe-top',phone&&portrait?'max(64px, env(safe-area-inset-top, 0px))':'env(safe-area-inset-top, 0px)');
 document.documentElement.style.setProperty('--library-safe-side',phone&&!portrait?'max(64px, env(safe-area-inset-left, 0px))':'0px');
 document.documentElement.style.setProperty('--atlas-safe-bottom',phone?'max(21px, env(safe-area-inset-bottom, 0px))':'env(safe-area-inset-bottom, 0px)');
}
libraryInsets();window.addEventListener('resize',libraryInsets);window.addEventListener('orientationchange',libraryInsets);

const seed = window.ATLAS_LIBRARY_CATALOG;
const Reading=window.LibraryReading, pageReferences=window.ATLAS_LIBRARY_PAGES||{};
let TOPICS = JSON.parse(JSON.stringify(seed.topics));
const KEY = 'atlas.library.v1';
const THEME_KEY = 'atlas.appearance.v1';
const APP = 'atlas-library';
const STATUS = {unread:'Not started',reading:'Reading',done:'Completed',skipped:'Skipped'};
const NOTE_FIELDS = [
 ['takeaway','In one sentence'],['notes','Notes & useful ideas'],
 ['questions','What I question'],['application','What I will use']
];
const SYN_FIELDS = ['question','patterns','tensions','application','summary'];
const ICONS = {
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 compact:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 cards:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/>',
 book:'<path d="M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H3z"/><path d="M21 4h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 4-3h5z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 shelves:'<path d="M4 3v18M20 3v18M4 11h16M4 20h16M7 5v6M11 4v7M15 5l2 6M8 14v6M12 14v6M16 14v6"/>',
 note:'<path d="M13 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8M16 3l5 5M10 14l-1 4 4-1L22 8a2 2 0 0 0-5-5z"/>',
 leaf:'<path d="M20 3c-8-1-15 3-15 10a6 6 0 0 0 12 0c0-4 3-7 3-10zM4 21l11-12"/>',
 arrow:'<path d="M4 12h16M14 6l6 6-6 6"/>',
 back:'<path d="M20 12H4M10 6l-6 6 6 6"/>',
 down:'<path d="M6 9l6 6 6-6"/>',
 check:'<path d="M5 12l4 4L19 6"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 settings:'<path d="M5 3v4M5 11v10M12 3v10M12 17v4M19 3v3M19 10v11"/><circle cx="5" cy="9" r="2"/><circle cx="12" cy="15" r="2"/><circle cx="19" cy="8" r="2"/>',
 archive:'<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v13h14V8M9 12h6"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M4 16v5h16v-5"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.2"/>',
 focus:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 upload:'<path d="M12 15V3M7 8l5-5 5 5M4 16v5h16v-5"/>',
 print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6z"/>'
};
const icon = (name,cls='') => `<svg ${cls?`class="${cls}"`:''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.book}</svg>`;
const $ = s => document.querySelector(s);
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now = () => new Date().toISOString();
const words = s => String(s||'').trim().split(/\s+/).filter(Boolean).length;
const localDate = () => {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const prettyDate = d => { if(!d)return ''; const x=/^\d{4}-\d{2}-\d{2}$/.test(d)?new Date(Number(d.slice(0,4)),Number(d.slice(5,7))-1,Number(d.slice(8,10)),12):new Date(d); return Number.isNaN(x.getTime())?'':x.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}); };
const clone = v => JSON.parse(JSON.stringify(v));
const topicById = id => TOPICS.find(t=>t.id===id);
const subById = (tid,sid) => topicById(tid)?.subtopics.find(s=>s.id===sid);
const scopeKey = (tid,sid='all') => `${tid}:${sid}`;
const validScope = k => { const [t,s,...rest]=String(k).split(':'); return !rest.length && !!topicById(t) && (s==='all'||!!subById(t,s)); };
const text = (v,max=Infinity) => typeof v==='string'?v.slice(0,max):'';
const catalogueUpdates=seed.additions.map(b=>b.id);
const defaultState = () => ({schemaVersion:1,goal:null,catalog:clone(seed.books),catalogueUpdates,progress:{},syntheses:{},focus:null,customSubtopics:[],topicOrder:seed.topics.map(t=>t.id),reading:Reading.empty(),createdAt:now(),updatedAt:'',lastBackupAt:''});
let storageError='',blocked=false,rawAtBoot='',conflict=false;
function withCustomTopics(extras=[]){
 if(!Array.isArray(extras)||extras.length>500)throw new Error('Invalid custom subtopic list. Nothing has been replaced.');
 const topics=clone(seed.topics),seen=new Set(topics.flatMap(t=>t.subtopics.map(sub=>sub.id)));
 for(const item of extras){
  const t=topics.find(t=>t.id===item?.topic);
  if(!t||typeof item.id!=='string'||!/^\d{1,2}X[a-zA-Z0-9_-]{1,70}$/.test(item.id)||seen.has(item.id)||typeof item.title!=='string'||!item.title.trim()||item.title.length>160)throw new Error('Invalid custom subtopic. Nothing has been replaced.');
  seen.add(item.id);t.subtopics.push({id:item.id,title:item.title.trim()});
 }
 return topics;
}
function normalizeState(raw){
 if(!raw||raw.schemaVersion!==1||!Array.isArray(raw.catalog)||raw.catalog.length<1||raw.catalog.length>5000)throw new Error('This is not a supported Library backup. Choose a JSON backup exported by this dashboard.');
 const customSubtopics=raw.customSubtopics||[],topics=withCustomTopics(customSubtopics);
 const lookupTopic=id=>topics.find(t=>t.id===id),lookupSub=(tid,sid)=>lookupTopic(tid)?.subtopics.find(s=>s.id===sid);
 const scopeValid=k=>{const [t,sub,...rest]=String(k).split(':');return !rest.length&&!!lookupTopic(t)&&(sub==='all'||!!lookupSub(t,sub));};
 const ids=new Set();
 const catalog=raw.catalog.map(b=>{
  if(!b||typeof b.id!=='string'||!/^(b-|custom-)[a-zA-Z0-9:_-]{1,110}$/.test(b.id)||ids.has(b.id)||typeof b.title!=='string'||!b.title.trim())throw new Error('The backup contains an invalid or duplicate book. Nothing has been replaced.');
  ids.add(b.id);
  const tid=String(b.topic), sid=String(b.subtopic);
  if(!((lookupTopic(tid)&&lookupSub(tid,sid))||(['reference','unassigned'].includes(tid)&&sid===tid)))throw new Error('A book in this backup has an unknown topic. Nothing has been replaced.');
  return {id:b.id,title:text(b.title,400),author:text(b.author,400),topic:tid,subtopic:sid,...(text(b.overview,500).trim()?{overview:text(b.overview,500).trim()}:{})};
 });
 // Merge in memory only. A normal save remembers handled IDs, including
 // matches to custom books, so removing a custom copy later stays effective.
 const seen=new Set(Array.isArray(raw.catalogueUpdates)?raw.catalogueUpdates:[]);
 const titleKey=title=>title.split(':',1)[0].toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^the /,'');
 for(const book of seed.additions){
  if(seen.has(book.id)||ids.has(book.id)||catalog.length>=5000)continue;
  if(!catalog.some(b=>titleKey(b.title)===titleKey(book.title)))catalog.push({...book});
 }
 const progress={};
 for(const b of catalog){
  const p=raw.progress?.[b.id]; if(!p||typeof p!=='object')continue;
  const out={status:Object.hasOwn(STATUS,p.status)?p.status:'unread',updatedAt:text(p.updatedAt,50),startedAt:text(p.startedAt,50),completedAt:text(p.completedAt,50),beforeComplete:['reading','skipped'].includes(p.beforeComplete)?p.beforeComplete:'unread'};
  for(const [field] of NOTE_FIELDS)out[field]=text(p[field]);
  progress[b.id]=out;
 }
 const syntheses={};
 const normalizeSnapshot=v=>v&&typeof v.text==='string'&&v.text.trim()?{text:text(v.text),at:text(v.at,50)}:null;
 for(const [k,s] of Object.entries(raw.syntheses||{})){
  if(!scopeValid(k)||!s||typeof s!=='object')continue;
  const out={updatedAt:text(s.updatedAt,50),published:normalizeSnapshot(s.published),history:Array.isArray(s.history)?s.history.map(normalizeSnapshot).filter(Boolean).slice(-10):[]};
  for(const field of SYN_FIELDS)out[field]=text(s[field]);
  syntheses[k]=out;
 }
 const focus=raw.focus&&scopeValid(scopeKey(String(raw.focus.topic),String(raw.focus.subtopic)))?{topic:String(raw.focus.topic),subtopic:String(raw.focus.subtopic)}:null;
 if(raw.goal!=null&&!['finish','understand','apply'].includes(raw.goal))throw Error('Invalid Library goal.');
 return {schemaVersion:1,goal:raw.goal||null,catalog,catalogueUpdates,progress,syntheses,focus,customSubtopics:clone(customSubtopics),topicOrder:Reading.normalizeOrder(raw.topicOrder,seed.topics.map(t=>t.id)),reading:Reading.normalize(raw.reading,catalog,scopeValid),createdAt:text(raw.createdAt,50)||now(),updatedAt:text(raw.updatedAt,50),lastBackupAt:text(raw.lastBackupAt,50)};
}
let state=defaultState();
try{rawAtBoot=localStorage.getItem(KEY)||'';if(rawAtBoot)state=normalizeState(JSON.parse(rawAtBoot));}catch(e){storageError=rawAtBoot?'Saved records could not be read. The original data has not been overwritten. Open Backup & settings to download a recovery copy or restore a backup.':'Browser storage is unavailable. Changes will remain in this open tab only. Export a backup before closing.';blocked=!!rawAtBoot;}
TOPICS=withCustomTopics(state.customSubtopics);
const ui={finishedQ:'',finishedTopic:'all',unit:'day',anchor:'',q:'',status:'all',topic:'all',understandingQ:'',understandingTopic:'all'};
const routePlaces=new Map(),tabRoutes={'reading-list':'#reading-list',home:'#home',books:'#books',understanding:'#understanding'};
let pendingBookUndo=null,restoringRoute=false,routeRestoreSerial=0;
let route={view:'home'},toastTimer=null,modalContext=null,pendingImport=null,modalReturnFocus=null;
// Look up the work, not its placement. A replacement title must never inherit
// the previous book's description. Matching local copies keep their own IDs.
const workKey=b=>JSON.stringify([b.title.trim().toLowerCase(),b.author.trim().toLowerCase()]);
const overviewIndex=new Map(seed.books.map(b=>[workKey(b),seed.overviews?.[b.id]||'']));
function catalogueOverview(b){return overviewIndex.get(workKey(b))||'';}
function bookOverview(b){return b.overview||catalogueOverview(b);}
function overviewHTML(b){
 const overview=bookOverview(b);
 return overview?'<p class="book-overview">'+esc(overview)+'</p>':'';
}
function getBook(id){return state.catalog.find(b=>b.id===id);}
function progress(id){return state.progress[id]||{status:'unread',takeaway:'',notes:'',questions:'',application:'',updatedAt:''};}
function hasNotes(id){const p=progress(id);return NOTE_FIELDS.some(([f])=>!!p[f]?.trim());}
// Suggestions affect presentation only. Renamed, moved and custom records stay unranked.
function learningBookRank(b){
 const original=seed.books.find(x=>x.id===b.id);
 if(!original||['title','author','topic','subtopic'].some(k=>original[k]!==b[k]))return Infinity;
 const order=seed.bookOrder[b.subtopic]||seed.books.filter(x=>x.subtopic===b.subtopic).map(x=>x.id);
 const rank=order.indexOf(b.id);return rank<0?Infinity:rank;
}
function learningSubs(t){
 const ids=seed.learning[t.id].steps.map(x=>x.id);
 return [...t.subtopics].sort((a,b)=>(ids.includes(a.id)?ids.indexOf(a.id):Infinity)-(ids.includes(b.id)?ids.indexOf(b.id):Infinity));
}
function booksIn(tid,sid='all'){return state.catalog.filter(b=>b.topic===tid&&(sid==='all'||b.subtopic===sid)).sort((a,b)=>learningBookRank(a)-learningBookRank(b));}
function learningGuide(t){return `<h2 class="learning-heading">Suggested learning path</h2><details class="details-block learning-guide"><summary>${icon('info')} About this learning path</summary><p>${esc(seed.learning[t.id].overview)}</p><p>Suggested reading order, not a prerequisite or a test of mastery. Skip familiar material and use the reflection prompts to check understanding. Your section priorities remain separate. Added, moved or renamed books appear after the suggested titles without an assigned level.</p></details>`;}
function learningStep(t,sub){
 const steps=seed.learning[t.id].steps,index=steps.findIndex(x=>x.id===sub.id),step=steps[index];
 if(!step)return '<p class="learning-label">Your own subsection · choose your reading order</p>';
 const branch=/branch/i.test(step.label);
 const label=branch?step.label:`Step ${steps.slice(0,index+1).filter(x=>!/branch/i.test(x.label)).length} · ${step.label}`;
 return `<div class="learning-label">${esc(label)}</div><details class="details-block learning-reason"><summary>${icon('info')} Why this comes here & reflection</summary><p>${esc(step.why)}</p><p><strong>Reflect:</strong> ${esc(step.checkpoint)}</p></details>`;
}
function synthesis(k){return state.syntheses[k]||{question:'',patterns:'',tensions:'',application:'',summary:'',published:null,history:[],updatedAt:''};}
function ensureProgress(id){return state.progress[id]||(state.progress[id]={status:'unread',takeaway:'',notes:'',questions:'',application:'',startedAt:'',completedAt:'',beforeComplete:'unread',updatedAt:''});}
function ensureSynthesis(k){return state.syntheses[k]||(state.syntheses[k]={question:'',patterns:'',tensions:'',application:'',summary:'',published:null,history:[],updatedAt:''});}
function stats(books){return {total:books.length,done:books.filter(b=>progress(b.id).status==='done').length,reading:books.filter(b=>progress(b.id).status==='reading').length,notes:books.filter(b=>hasNotes(b.id)).length};}
function snapshots(){return Object.entries(state.syntheses).filter(([,s])=>s.published?.text?.trim()).sort((a,b)=>(b[1].published.at||'').localeCompare(a[1].published.at||''));}
const orderedTopics=()=>state.topicOrder.map(topicById);
const topicRank=id=>state.topicOrder.indexOf(id)+1;
function topicOptions(selected='all',allLabel='All topics',extras=true){return `${allLabel!==null?`<option value="all">${esc(allLabel)}</option>`:''}${orderedTopics().map(t=>`<option value="${t.id}" ${selected===t.id?'selected':''}>${String(topicRank(t.id)).padStart(2,'0')} · ${esc(t.short)}</option>`).join('')}${extras?`<option value="reference" ${selected==='reference'?'selected':''}>Reference</option><option value="unassigned" ${selected==='unassigned'?'selected':''}>To place</option>`:''}`;}
function scopeTitle(tid,sid='all'){return sid==='all'?topicById(tid)?.title:subById(tid,sid)?.title;}
function scopeRoute(tid,sid='all',tab='books'){return `#topic/${tid}/${sid}/${tab}`;}
function replaceIcons(el=document){el.querySelectorAll('[data-icon]').forEach(node=>{node.innerHTML=icon(node.dataset.icon);node.removeAttribute('data-icon');});}
// A preview is separate from the reading log. It must never earn daily credit.
const draftKey=KEY+'.page-drafts';
const pageDrafts=new Map();
try{
 for(const [id,d] of JSON.parse(sessionStorage.getItem(draftKey)||'[]')){
  const b=getBook(id);
  if(b&&progress(id).status!=='done'&&d.base===(state.reading.pagesRead[id]||0)&&d.total===pageInfo(b).pages&&typeof d.value==='string')pageDrafts.set(id,d);
 }
}catch{/* Storage can be disabled. In-memory previews still survive navigation. */}
function storeDrafts(){
 try{if(pageDrafts.size)sessionStorage.setItem(draftKey,JSON.stringify([...pageDrafts]));else sessionStorage.removeItem(draftKey);}catch{}
}
function clearDraft(id){if(pageDrafts.delete(id))storeDrafts();}
function restorePreviews(root=document){
 if(!pageDrafts.size)return;
 for(const form of root.querySelectorAll('[data-progress-form]')){
  const draft=pageDrafts.get(form.dataset.progressForm);
  if(draft)previewProgress(form,draft.value,false);
 }
}
function notePagesDirty(){
 const form=$('#reading-progress-form');
 return !!(form&&$('#modal').open&&[...form.querySelectorAll('input')].some(el=>!el.disabled&&(el.value!==el.defaultValue||el.validity.badInput)));
}
function saveFeedback(){
 const error=storageError||conflict;
 const dirty=notePagesDirty(),draft=pageDrafts.size>0;
 $('#save-indicator').textContent=error?'Not saved · export backup':dirty?'Page changes pending':draft?'Page draft · not logged':'Saved on this browser';
 $('.dot').style.background=error?'var(--danger)':dirty||draft?'var(--neo-accent)':'var(--green)';
 document.querySelectorAll('.save-state').forEach(n=>n.textContent=error?'Not saved. Export a backup.':dirty?'Page changes pending. Done saves valid entries.':draft?'Notes saved. Page draft not logged.':'All changes saved on this browser');
 const banner=$('#storage-banner');
 if(error){banner.hidden=false;banner.innerHTML=`${esc(storageError||'Another tab changed these records. To avoid overwriting its work, saving in this tab is paused. Export this tab’s work before refreshing.')} <button data-action="settings">Backup & settings</button>`;}else{banner.hidden=true;banner.textContent='';}
}
// Refresh a modal's source only if it changed and has not already been rendered.
let revision=0, renderedRevision=0, modalRevision=0, pendingFinish=null;
function persist(){
 revision++;
 state.updatedAt=now();
 if(blocked||conflict){saveFeedback();return false;}
 try{const next=JSON.stringify(state);localStorage.setItem(KEY,next);if(localStorage.getItem(KEY)!==next)throw Error('Save not verified');storageError='';saveFeedback();if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('atlas-reminder-activity'));return true;}
 catch(e){storageError='Your browser could not save these changes. They are still available in this open tab. Export a backup now; do not close or refresh until you do.';saveFeedback();return false;}
}
function toast(msg,showList=false){
 const box=$('#toast');
 clearTimeout(toastTimer);box.textContent=msg;
 if(showList){
  const link=document.createElement('a');
  link.href='#reading-list';link.className='toast-list';link.innerHTML='View list '+icon('arrow');
  box.append(link);
 }
 box.hidden=false;
 toastTimer=setTimeout(()=>{box.hidden=true;},showList?4000:2200);
}
function setStatus(id,status){
 const b=getBook(id);if(!b||!Object.hasOwn(STATUS,status))return;
 const p=ensureProgress(id), old=p.status;
 if(old===status)return;
 if(status==='done'){p.beforeComplete=['reading','skipped'].includes(old)?old:'unread';p.completedAt=localDate();}
 else p.completedAt='';
 if(status==='reading'&&!p.startedAt)p.startedAt=now();
 p.status=status;p.updatedAt=now();
 if(status==='done'){tileView.open.delete(id);clearDraft(id);}
 const saved=persist();
 if(saved&&status==='done'){
  pendingFinish=id;
  announceFinish();
 }
 return saved;
}
function announceFinish(){
 if(!pendingFinish||$('#modal').open)return;
 const id=pendingFinish;pendingFinish=null;
 if(progress(id).status!=='done'||!getBook(id))return;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)toast('Book completed.');
 else if(typeof window.dispatchEvent==='function')window.dispatchEvent(new CustomEvent('library:book-finished',{detail:{id,title:getBook(id).title}}));
}
function openStopReading(id){
 const b=getBook(id);if(!b)return;
 const page=state.reading.pagesRead[id]||0;
 const paused=progress(id).status==='unread';
 showModal(`${modalHeader(paused?'Reset reading progress':'Stop reading',b.title,`Last saved page · ${number(page)}`)}
 <div class="dialog-body stop-choices">
 ${paused?'':`<button class="btn primary" data-action="pause-book" data-id="${id}">Keep my place</button>
 <p>Remove this book from your current reads. Resume from page ${number(page)} any time.</p>`}
 <button class="btn reset-reading" data-action="reset-book" data-id="${id}">Reset to page 0</button>
 <p>Clear your place and today’s pages for this book. Your notes, earlier reading history, list position and deadlines stay saved.</p>
 <button class="btn quiet" data-action="close-modal">Cancel</button>
 </div>`,{type:'stop',id});
}
function stopReading(id,reset){
 if(modalContext?.type!=='stop'||modalContext.id!==id||!getBook(id))return;
 const p=ensureProgress(id);
 if(reset){
  Reading.logProgress(state.reading,id,0,localDate());
  const today=state.reading.daily?.[localDate()];
  if(today&&Object.hasOwn(today,id))today[id]=0;
  p.startedAt='';p.beforeComplete='unread';
  clearDraft(id);
 }
 p.status='unread';p.completedAt='';p.updatedAt=now();ui.anchor='';tileView.open.delete(id);
 const saved=persist();$('#modal').close();
 toast(!saved?'Not saved. Export a backup.':reset?'Reset to page 0.':'Stopped reading. Your place is saved.');
}
function readRoute(){
 const parts=location.hash.replace(/^#/,'').split('/');
 if(parts[0]==='topic'&&topicById(parts[1]))return {view:'topic',topic:parts[1],subtopic:parts[2]==='all'||subById(parts[1],parts[2])?parts[2]:'all',tab:parts[3]==='distill'?'distill':'books'};
 return {view:['home','books','reading-list','completed','understanding'].includes(parts[0])?parts[0]:'home'};
}
function routeKey(r=route){return r.view==='topic'?scopeRoute(r.topic,r.subtopic,r.tab):'#'+r.view;}
function rememberRoute(){
 const open=[...document.querySelectorAll('#main-content details[open]')].map(el=>el.id).filter(Boolean);
 routePlaces.set(routeKey(),{y:window.scrollY,x:$('.continue-strip')?.scrollLeft||0,open});tabRoutes[route.view==='topic'?'home':route.view]=routeKey();
}
function restoreRoute(saved=routePlaces.get(routeKey())){if(saved){const strip=$('.continue-strip');if(strip)strip.scrollLeft=saved.x||0;for(const id of saved.open){const el=document.getElementById(id);if(el)el.open=true;}}const top=saved?.y||0;window.scrollTo({top,behavior:'instant'});if(top&&Math.abs(window.scrollY-top)>1){const key=routeKey(),start=window.scrollY,until=performance.now()+3000,again=()=>{if(routeKey()!==key||performance.now()>until||Math.abs(window.scrollY-start)>1)return;if(document.documentElement.scrollHeight-innerHeight>=top-1){window.scrollTo({top,behavior:'instant'});return;}requestAnimationFrame(again);};requestAnimationFrame(again);}}
function navigate(hash){if(location.hash!==hash){rememberRoute();location.hash=hash;}}

function navHTML(){const view=route.view==='topic'?'home':route.view==='completed'?'books':route.view;return [['home','grid','Topics'],['books','shelves','All books'],['reading-list','book','Reading list'],['understanding','leaf','My understanding']].map(([v,i,label])=>`<a href="${view===v?'#'+v:tabRoutes[v]}" class="${view===v?'active':''}" ${view===v?'aria-current="page"':''}>${icon(i)}<span>${label}</span></a>`).join('');}
function renderSidebar(){
 $('#desktop-nav').innerHTML=navHTML();$('#mobile-nav').innerHTML=navHTML();
 const f=state.focus;
 $('#sidebar-focus').innerHTML=f?`<div class="eyebrow">Current focus</div><p><strong>${esc(scopeTitle(f.topic,f.subtopic))}</strong></p><a class="btn quiet" style="padding-left:0;font-size:11px" href="${scopeRoute(f.topic,f.subtopic)}">Continue learning ${icon('arrow')}</a>`:`<div class="eyebrow">One topic at a time</div><p>Choose a question. Read deeply. Bring the ideas together in your own words.</p>`;
 $('#crumb-label').textContent=route.view==='topic'?topicById(route.topic).short:({home:'The Library',books:'All books',completed:'Books completed','reading-list':'Reading list',understanding:'My understanding'}[route.view]);
}
function footer(){return `<footer class="app-footer"><a class="subtle-link" href="./">← Back to Atlas</a><span>One book, one home. Your notes become your understanding.</span></footer>`;}
function readingSummary(books,deadline=''){return Reading.summary(books,state.progress,state.reading,pageReferences,seed.books,deadline,localDate());}
function pageInfo(b){return Reading.pageInfo(b,state.reading,pageReferences,seed.books);}
const number=n=>n.toLocaleString();
function goalOutput(books,deadline){
 const r=readingSummary(books,deadline),provisional=r.unknownRemaining>0;
 let target=!books.length?'No books in this section':!r.included?'No books in your reading plan':r.complete?'Section complete':!deadline?'Choose your finish date':r.overdue?'Choose a new finish date':r.daily===null?'Choose a valid date':provisional&&r.remaining===0?'Add page counts first':`${number(r.todayTarget)} <span>pages today${provisional?' · provisional':''}</span>`;
 return `${deadline?`<p class="reading-caption reading-saved-deadline">Finish by ${esc(prettyDate(deadline))}</p>`:''}<div class="reading-target" aria-live="polite">${target}</div><div class="reading-metrics"><span><b>${number(r.total)}</b> ${r.unknown?'known ':''}pages total</span><span><b>${number(r.remaining)}</b> ${provisional?'known ':''}pages left</span>${r.days!==null&&r.days>0?`<span><b>${number(r.days)}</b> days left</span>`:''}</div>${r.overdue?'<p class="reading-warning">Your deadline has passed. Your progress is kept; choose a new date to recalculate.</p>':''}${provisional?`<p class="reading-warning">${r.unknownRemaining} unfinished ${r.unknownRemaining===1?'book needs':'books need'} a page count. This target only covers known pages.</p>`:''}${r.skipped?`<p class="reading-caption">${r.skipped} skipped · excluded from the target. Notes and page progress are kept.</p>`:''}${r.estimated?`<p class="reading-caption">${r.estimated} ${r.estimated===1?'count uses':'counts use'} a reference edition. Adjust each to your copy.</p>`:''}`;
}
function readingPlanner(tid,sid){
 const key=scopeKey(tid,sid),date=state.reading.goals[key]||'',books=booksIn(tid,sid);
 return `<section class="reading-planner panel" aria-labelledby="reading-plan-title"><div class="reading-plan-heading"><div><p class="eyebrow">Your reading pace</p><h2 id="reading-plan-title">Turn this section into a daily target.</h2></div><details class="reading-info"><summary aria-label="How the reading target is calculated">i</summary><p>Remaining pages ÷ calendar days, rounded up. Today and your finish date both count. Today’s target uses the pages remaining before today’s logged reading; each save counts only the increase in your page reached. Corrections reduce today’s credit. The daily counter resets at local midnight. Adjust today to include pages logged before daily tracking was added. Completing a book alone does not claim it was all read today. Your finish date stays fixed when books change. Skipped books are excluded; completed books contribute no remaining pages; enter your current page for books in progress. Whole-topic and subtopic goals are separate views of the same books, not extra quotas. Reference editions may differ from your copies. Unknown counts are excluded and flagged. Goals and page progress are included in JSON backups.</p></details></div><form id="reading-goal-form" data-key="${key}"><label for="reading-deadline">Finish this ${sid==='all'?'topic':'subtopic'} by</label><div class="reading-date-row"><input id="reading-deadline" name="deadline" type="date" min="${localDate()}" value="${date}" required><button class="btn primary" type="submit">Save goal</button><button class="btn quiet" type="button" data-action="clear-reading-goal" data-key="${key}" ${date?'':'hidden'}>Clear goal</button></div><p id="reading-goal-status" class="reading-caption">${date?'Goal saved. Your target adjusts as your reading plan changes.':'Choose a finish date. Valid date changes save automatically.'}</p></form><div id="reading-goal-output">${goalOutput(books,date)}</div>${dailyProgress(tid,sid)}</section>`;
}
// Store a complete date on input as well as change: native date pickers can delay
// change, and a progress save replaces the date control when the section redraws.
function captureGoalDate(field){
 const key=field?.closest('form')?.dataset.key,date=field?.value;
 if(!validScope(key)||Reading.dayNumber(date)===null||date<localDate())return false;
 if(state.reading.goals[key]===date)return false;
 state.reading.goals[key]=date;return true;
}
function saveGoalDate(field){
 const changed=captureGoalDate(field),saved=changed?persist():!(storageError||blocked||conflict);
 refreshGoalPreview();refreshDailyProgress();
 const clear=$('[data-action="clear-reading-goal"]');if(clear)clear.hidden=!state.reading.goals[field.closest('form')?.dataset.key];
 if(changed)$('#reading-goal-status').textContent=saved?'Goal saved automatically. Your target adjusts as your reading plan changes.':'Not saved — export a backup before closing.';
}
function progressCaption(status){
 if(status==='skipped')return 'Skipped books are excluded from reading goals. Your progress and notes are kept.';
 if(status==='done')return 'All pages count as read. Change the reading status to log partial progress.';
 return 'Enter the last page you finished. Mark the book completed separately.';
}
function readingFields(b){
 const info=pageInfo(b),done=progress(b.id).status==='done',current=done?(info.pages||0):(state.reading.pagesRead[b.id]||0),ref=info.reference;
 return `<form id="reading-progress-form" data-id="${b.id}" class="reading-book-fields"><div class="row between wrap"><h3>Reading progress</h3><span class="pill">${info.confirmed?'Your page count':info.pages?'Reference edition':'Count needed'}</span></div><div class="form-grid"><div class="field"><label for="reading-total">Total pages in my copy</label><input id="reading-total" name="pages" type="number" inputmode="numeric" min="1" max="100000" step="1" value="${info.pages||''}" placeholder="e.g. 320"></div><div class="field"><label for="reading-current">Pages read so far</label><input id="reading-current" name="current" type="number" required inputmode="numeric" min="0" max="${info.pages||100000}" step="1" value="${current}" ${done?'disabled':''}></div></div><p class="reading-caption">${progressCaption(progress(b.id).status)}</p>${ref?`<details class="reading-source"><summary>Reference edition · confirm against your copy</summary><p>${esc([ref.editionTitle,ref.publisher,ref.year,ref.isbn?'ISBN '+ref.isbn:''].filter(Boolean).join(' · '))}<br><a class="subtle-link" href="${esc(ref.source)}" target="_blank" rel="noopener noreferrer">Page-count source ↗</a>. This edition has ${info.pages} pages. Save to use this count for your copy, or enter a different count.</p></details>`:!info.pages?'<p class="reading-caption">No reliable matching count is available yet. Enter the page count from your copy.</p>':''}<button class="btn accent" type="submit">Save pages</button><button class="btn quiet" type="button" data-action="undo-page-edit" hidden>Undo edit</button><span id="reading-pages-status" class="reading-caption" role="status"></span></form>`;
}
function refreshGoalPreview(){
 const form=$('#reading-goal-form'),field=$('#reading-deadline'),output=$('#reading-goal-output');
 if(!form||!field||!output)return;
 const key=form.dataset.key;if(!validScope(key))return;
 const [tid,sid]=key.split(':'),date=state.reading.goals[key]||'';
 // The saved deadline is authoritative. An empty or partially edited control
 // must never erase the displayed target, including after app resume.
 output.innerHTML=goalOutput(booksIn(tid,sid),date);
 const label=$('#reading-goal-status');
 if(label)label.textContent=storageError||blocked||conflict?'Not saved — export a backup before closing.':date?(field.value===date?'Goal saved. Your target adjusts as your reading plan changes.':'Your saved deadline is kept. Choose a complete valid date to change it.'):'Choose a finish date. Valid date changes save automatically.';
}
function dailyBody(tid,sid,id=''){
 const books=booksIn(tid,sid),date=state.reading.goals[scopeKey(tid,sid)]||'',r=readingSummary(books,date);
 const target=date?r.todayTarget:null,hasTarget=target!==null;
 const title=hasTarget?`${number(r.todayRead)} / ${number(target)} pages today`:`${number(r.todayRead)} pages read today`;
 const result=hasTarget?(r.todayRemaining>0?`${number(r.todayRemaining)} pages left today`:'Daily goal reached'):date?'Choose a new finish date':`Set a finish date to see today’s target`;
 return `<div class="daily-label">${sid==='all'?'Topic':esc(sid)} goal · today</div><div class="daily-count">${title}</div>${hasTarget?`<progress class="page-progress-track daily-progress-track" max="${Math.max(1,target)}" value="${Math.min(r.todayRead,target)}" aria-label="Today’s reading goal for ${esc(scopeTitle(tid,sid))}"></progress>`:''}<strong class="daily-remaining">${result}${r.unknownRemaining?' · known pages only':''}</strong>${id?`<button class="btn quiet daily-adjust" data-action="edit-today" data-id="${id}" type="button">Adjust today</button>`:''}`;
}
function dailyProgress(tid,sid='all',id=''){
 if(!validScope(scopeKey(tid,sid)))return '';
 return `<div class="daily-reading" data-daily-topic="${tid}" data-daily-sub="${sid}" data-daily-book="${id}">${dailyBody(tid,sid,id)}</div>`;
}
function bookDailyProgress(b,place){
 let tid=b.topic,sid=state.reading.goals[scopeKey(tid,b.subtopic)]?b.subtopic:'all';
 const scope=place==='focus'?modalContext:route.view==='topic'?route:null;
 if(scope?.topic===tid&&(scope.subtopic==='all'||scope.subtopic===b.subtopic)&&state.reading.goals[scopeKey(tid,scope.subtopic)])sid=scope.subtopic;
 if(!state.reading.goals[scopeKey(tid,sid)]&&(place==='desk'||route.view==='books')){
  return `<button class="btn quiet daily-adjust" data-action="edit-today" data-id="${b.id}" type="button">Adjust today</button>`;
 }
 return dailyProgress(tid,sid,b.id);
}
function refreshDailyProgress(){document.querySelectorAll('[data-daily-topic]').forEach(el=>{el.innerHTML=dailyBody(el.dataset.dailyTopic,el.dataset.dailySub,el.dataset.dailyBook);});}
function openToday(id){
 const b=getBook(id);if(!b)return;
 const maximum=progress(id).status==='done'?(pageInfo(b).pages||0):(state.reading.pagesRead[id]||0),today=localDate(),value=Math.min(maximum,state.reading.daily?.[today]?.[id]||0);
 showModal(`${modalHeader('Daily reading',b.title,'How many of the pages already logged in this book did you read today?')}<div class="dialog-body"><form id="reading-today-form" data-id="${id}" data-date="${today}"><label class="field-label" for="reading-today">Pages read today in this book</label><input class="input" id="reading-today" name="today" type="number" inputmode="numeric" min="0" max="${maximum}" step="1" required value="${value}"><p class="reading-caption">${number(maximum)} pages are already logged. This adjusts today’s credit without changing your page reached or finish date. Older saves have no daily breakdown; enter today’s pages here once.</p><div class="dialog-bottom"><button class="btn quiet" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">Save today</button></div></form></div>`,{type:'today',id});
}
function progressEditor(b,place='row'){
 const info=pageInfo(b),total=info.pages,done=progress(b.id).status==='done',current=done?(total||0):Math.min(total||100000,state.reading.pagesRead[b.id]||0),key=place+'-'+b.id,daily=['desk','list'].includes(place)?'':bookDailyProgress(b,place);
 if(!total)return `<div class="quick-progress unknown-progress"><p class="reading-caption">Add the page count to track this book.</p><button class="btn" data-action="page-progress" data-id="${b.id}">Set page count</button></div>${daily}`;
 if(done)return `<div class="quick-progress"><div class="progress-numbers"><span>Completed</span><span>${number(total)} / ${number(total)} pages</span></div><progress class="page-progress-track" max="${total}" value="${total}" aria-label="Pages read in ${esc(b.title)}"></progress></div>${daily}`;
 return `<form class="quick-progress" data-progress-form="${b.id}" data-place="${place}"><div class="progress-numbers"><label for="slider-${key}">Reading progress</label><output data-progress-label>${number(current)} / ${number(total)} · ${Math.round(current/total*100)}%</output></div><input id="slider-${key}" class="page-slider" type="range" min="0" max="${total}" step="1" value="${current}" name="slider" data-progress-slider aria-label="Pages read in ${esc(b.title)}" aria-valuetext="${current} of ${total} pages" style="--read:${current/total*100}%"><div class="progress-entry"><label for="page-${key}">Page reached</label><input id="page-${key}" name="current" type="number" inputmode="numeric" min="0" max="${total}" step="1" required value="${current}" data-progress-page><button class="btn quiet" type="button" data-action="add-pages" data-pages="10">+10</button><button id="save-${key}" class="btn accent" type="submit">Save</button></div><p class="progress-feedback" data-progress-feedback role="status">${info.confirmed?'Your copy':'Reference edition'} · drag the bar or enter a page.</p><button type="button" class="discard-preview" data-action="discard-preview" hidden>Discard draft</button></form>${daily}`;
}
function previewProgress(form,value,track=true){
 const slider=form.querySelector('[data-progress-slider]'),field=form.querySelector('[data-progress-page]');
 const id=form.dataset.progressForm,n=Number(value),max=Number(slider.max),base=Number(field.defaultValue);
 const valid=value!==''&&Reading.validProgress(n,max),pending=!valid||n!==base;
 if(track){
  if(pending){pageDrafts.set(id,{base,total:max,value:String(value)});storeDrafts();}
  else clearDraft(id);
  for(const peer of document.querySelectorAll(`[data-progress-form="${id}"]`)){
   if(peer!==form)previewProgress(peer,value,false);
  }
  saveFeedback();
 }
 if(field.value!==String(value))field.value=value;
 const shown=valid?n:base;
 slider.value=shown;slider.style.setProperty('--read',shown/max*100+'%');slider.setAttribute('aria-valuetext',shown+' of '+max+' pages');
 form.querySelector('[data-progress-label]').textContent=number(shown)+' / '+number(max)+' · '+Math.round(shown/max*100)+'%';
 form.querySelector('[data-progress-feedback]').textContent=!valid?'Enter a page between 0 and '+number(max)+'.':pending?'Draft · tap Save to log these pages.':'Saved at page '+number(base)+'.';
 form.querySelector('.discard-preview').hidden=!pending;
}
function focusProgress(tid,sid){
 const books=booksIn(tid,sid),r=readingSummary(books,state.reading.goals[scopeKey(tid,sid)]||''),pct=r.total?Math.round(r.read/r.total*100):0;
 return `<div class="focus-progress"><div class="progress-numbers"><span>${number(r.read)} / ${number(r.total)} ${r.unknown?'known ':''}pages</span><strong>${pct}%</strong></div><progress class="page-progress-track" max="${r.total||1}" value="${r.read}" aria-label="Pages read in your focus section"></progress>${dailyProgress(tid,sid)}${r.unknown?`<span class="reading-caption">${r.unknown} page ${r.unknown===1?'count':'counts'} needed</span>`:''}<button class="btn accent" data-action="log-focus-progress" data-topic="${tid}" data-subtopic="${sid}" ${books.length?'':'disabled'}>Update reading progress ${icon('arrow')}</button></div>`;
}
function openFocusProgress(tid,sid,id){
 const books=booksIn(tid,sid);if(!books.length)return;
 modalContext={type:'quick-progress',topic:tid,subtopic:sid};
 const b=books.find(b=>b.id===id)||books.find(b=>progress(b.id).status==='reading')||books.find(b=>progress(b.id).status!=='done')||books[0];
 showModal(`${modalHeader('Daily reading',scopeTitle(tid,sid),'Update the last page you finished. Your section goal adjusts automatically.')}<div class="dialog-body"><div class="field"><label for="progress-book-select">Book</label><select id="progress-book-select" data-topic="${tid}" data-subtopic="${sid}">${books.map(x=>`<option value="${x.id}" ${x.id===b.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select></div>${progressEditor(b,'focus')}<div class="dialog-bottom"><button class="btn quiet" data-action="notes" data-id="${b.id}">Open book notes</button><button class="btn primary" data-action="close-modal">Done</button></div></div>`,{type:'quick-progress',topic:tid,subtopic:sid,id:b.id});
}
function priorityRows(order){
 return order.map((id,i)=>`<div class="priority-row"><span class="priority-number">${String(i+1).padStart(2,'0')}</span><label for="priority-${id}">${esc(topicById(id).title)}</label><select id="priority-${id}" data-priority-topic="${id}" aria-label="Priority for ${esc(topicById(id).title)}">${order.map((_,rank)=>`<option value="${rank+1}" ${rank===i?'selected':''}>${rank+1}</option>`).join('')}</select></div>`).join('');
}
function openPriorities(){
 const order=[...state.topicOrder];
 showModal(`${modalHeader('Your reading priorities','Put first things first.','1 is your highest priority. Choose a rank; the other sections shift automatically.')}<div class="dialog-body"><form id="priority-form"><div id="priority-list">${priorityRows(order)}</div><p id="priority-feedback" class="reading-caption" role="status">Your current order. Changes apply when you save.</p><div class="dialog-bottom priority-footer"><button class="btn quiet" type="button" data-action="reset-priorities">Original order</button><div class="row wrap"><button class="btn quiet" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">Save priorities</button></div></div></form></div>`,{type:'priorities',order});
}
function topicCard(t){
 const s=stats(booksIn(t.id)),pct=s.total?100*s.done/s.total:0,f=state.focus?.topic===t.id,c=snapshots().filter(([key])=>key.split(':')[0]===t.id).length;
 const date=state.reading.goals[scopeKey(t.id)]||'',r=readingSummary(booksIn(t.id),date);
 return `<a class="topic-card panel ${f?'focused':''}" href="${scopeRoute(t.id)}">${window.LibraryArt.svg(t.id)}<div class="topic-top"><span class="topic-index">Priority ${String(topicRank(t.id)).padStart(2,'0')}</span>${f?'<span class="pill focus">In focus</span>':c?`<span class="pill distilled">${icon('leaf')} ${c}</span>`:icon('arrow')}</div><h3>${esc(t.title)}</h3><div class="topic-meta">${s.done} / ${s.total} books completed<br>${number(r.total)} ${r.unknown?'known ':''}pages · ${number(r.remaining)} left${r.unknown?` · ${r.unknown} counts missing`:''}</div>${date?`<span class="reading-card-goal">${!r.included?'No books in plan':r.complete?'Goal complete':r.overdue?'Deadline passed':r.unknownRemaining&&r.remaining===0?'Add page counts':`${number(r.todayRemaining||0)} pages left today${r.unknownRemaining?' · provisional':''}`} · ${esc(prettyDate(date))}</span>`:''}<div class="progress-track" role="progressbar" aria-label="${esc(t.short)} reading progress" aria-valuenow="${s.done}" aria-valuemin="0" aria-valuemax="${s.total}"><div class="progress-fill" style="width:${pct}%"></div></div></a>`;
}
function bookJacket(b,mini=false){
 const tone=[...b.id].reduce((n,c)=>n+c.charCodeAt(0),0)%5;
 return `<div class="book-jacket jacket-${tone}" aria-hidden="true">${mini?icon('book'):`<span class="jacket-topic">${esc(topicById(b.topic)?.short||'Your library')}</span><strong>${esc(b.title)}</strong><span class="jacket-author">${esc(b.author||'Personal edition')}</span>`}<span class="jacket-rule"></span></div>`;
}
function shelfBook(b,finished=false){
 const p=progress(b.id);
 return `<article class="shelf-book">${bookJacket(b)}<h3>${esc(b.title)}</h3><p class="shelf-author">${esc(b.author)}</p>${finished?'':overviewHTML(b)}${finished?`<p class="shelf-date">${p.completedAt?'Finished '+esc(prettyDate(p.completedAt)):'Completed · date not recorded'}</p>${p.takeaway?.trim()?`<blockquote>${esc(p.takeaway)}</blockquote>`:'<p class="reading-caption">Keep one idea from this book.</p>'}<button class="btn quiet" data-action="notes" data-id="${b.id}">${p.takeaway?.trim()?'Revisit takeaway':'Add takeaway'}</button>`:`<button class="btn" data-action="start-reading" data-id="${b.id}">${catalogueStatus(b)==='paused'?'Resume reading':'Start reading'}</button>`}</article>`;
}
function bookshelf(){
 const rank=b=>{const t=topicById(b.topic),sub=t?learningSubs(t).findIndex(x=>x.id===b.subtopic):-1;return [state.focus&&b.topic===state.focus.topic&&(state.focus.subtopic==='all'||b.subtopic===state.focus.subtopic)?0:1,topicRank(b.topic)||999,sub<0?999:sub,Number.isFinite(learningBookRank(b))?learningBookRank(b):999];};
 const planned=listIds().map(getBook).filter(b=>b&&progress(b.id).status==='unread').slice(0,3);
 const next=planned.length?planned:state.catalog.filter(b=>progress(b.id).status==='unread').sort((a,b)=>{const x=rank(a),y=rank(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return a.title.localeCompare(b.title);}).slice(0,3);
 const finished=state.catalog.filter(b=>progress(b.id).status==='done').sort((a,b)=>(progress(b.id).completedAt||'').localeCompare(progress(a.id).completedAt||''));
 return `<section class="library-bookshelf" aria-label="Your bookshelf"><div class="section-head"><h2>Your bookshelf</h2><a class="btn quiet" href="#books">All books</a></div><h3 class="shelf-heading">Up next</h3><p class="reading-caption">${planned.length?'<a href="#reading-list" class="subtle-link">From your reading list →</a>':'Suggestions from your focus and topic priorities.'}</p>${next.length?`<div class="book-shelf">${next.map(b=>shelfBook(b)).join('')}</div>`:'<p class="reading-caption">Your unread books will appear here.</p>'}<details class="finished-shelf" ${finished.length&&finished.length<=3?'open':''}><summary>Finished collection · ${finished.length}</summary>${finished.length?`<div class="book-shelf">${finished.map(b=>shelfBook(b,true)).join('')}</div>`:'<p class="reading-caption">Books you mark completed will stay here with their finish date and takeaway.</p>'}</details></section>`;
}
function openingCard(kind,kicker,title,description,action,id=''){
 return `<section class="library-opening" aria-label="Page opening" data-opening="${kind}" ${id?`data-topic="${id}"`:''}><div class="library-opening-rail">${kicker}</div><div class="library-opening-face"><h1>${title}</h1>${window.LibraryArt.opening(kind,id)}<p>${description}</p></div><div class="library-opening-footer">${action}</div></section>`;
}
function homeView(){
 const s=stats(state.catalog), saved=snapshots(), f=state.focus;
 let focus;
 if(f){const fs=stats(booksIn(f.topic,f.subtopic));focus=`<span class="eyebrow">Your current focus · ${f.subtopic==='all'?'Priority '+topicRank(f.topic):f.subtopic}</span><h3>${esc(scopeTitle(f.topic,f.subtopic))}</h3><p>${fs.done} of ${fs.total} books completed · ${fs.notes} with notes</p><a class="btn" href="${scopeRoute(f.topic,f.subtopic)}">Continue reading ${icon('arrow')}</a>${focusProgress(f.topic,f.subtopic)}`;}
 const reading=state.catalog.filter(b=>progress(b.id).status==='reading').sort((a,b)=>(progress(b.id).updatedAt||'').localeCompare(progress(a.id).updatedAt||''));
 const goalLabels={finish:'Finish a book',understand:'Understand an idea',apply:'Put an idea to use'};
 const firstUse=!state.goal&&!Object.keys(state.progress).length&&!Object.keys(state.syntheses).length&&!state.focus;
 const goal=firstUse?`<section class="atlas-goal-question panel"><h2>What would you like your reading to do?</h2><p>Choose one real aim. You can still explore every topic.</p><div class="atlas-goal-options">${Object.entries(goalLabels).map(([g,l])=>`<button class="btn" data-action="choose-goal" data-goal="${g}">${l}</button>`).join('')}</div></section>`:state.goal?`<p class="atlas-goal-orientation"><strong>Your aim: ${goalLabels[state.goal]}.</strong> ${state.goal==='finish'?'Choose a book and set a reading date.':state.goal==='understand'?'Keep a question beside your notes, then distill it in your own words.':'Save one application in your book notes and return to it after trying it.'}</p>`:'';
 return `${openingCard('home','Reading desk','Topics','',`<button class="btn primary" data-action="browse-topics">Browse all ${TOPICS.length} ${icon('down')}</button><button class="archive-link" data-action="new-book">${icon('plus')}Add book</button>`)}
 <section class="stats desk-stats" aria-label="Library progress"><a class="stat completed-link" aria-label="Books completed" href="#completed"><div class="stat-number">${s.done}<span>/ ${s.total}</span></div><div class="stat-label">Completed ${icon('arrow')}</div></a><div class="stat"><div class="stat-number">${s.notes}</div><div class="stat-label">With notes</div></div><div class="stat"><div class="stat-number">${saved.length}</div><div class="stat-label">Ideas saved</div></div></section>
 ${reading.length?`<section class="desk-reading"><div class="section-head"><h2>Continue reading</h2><span class="small muted">${reading.length} in progress</span></div><div class="continue-strip">${reading.map((b,i)=>`<article class="continue-book ${i===0?'current-book':''}"><div class="current-title">${bookJacket(b,true)}<div><span class="eyebrow">${esc(topicById(b.topic)?.short||'Reference')}</span>
 <button class="book-title" data-action="notes" data-id="${b.id}">${esc(b.title)}</button><p class="book-author">${esc(b.author)}</p>
 <div class="current-page">Page ${number(state.reading.pagesRead[b.id]||0)}${pageInfo(b).pages?' of '+number(pageInfo(b).pages):''}</div></div></div>
 <details class="desk-progress" id="desk-${b.id}"><summary class="btn primary" role="button">Log pages ${icon('down')}</summary>${progressEditor(b,'desk')}${bookDailyProgress(b,'desk')}</details><div class="reading-card-actions"><button class="btn quiet" data-action="notes" data-id="${b.id}">Notes</button><button class="btn quiet" data-action="stop-reading" data-id="${b.id}">Stop reading</button></div></article>`).join('')}</div></section>`:''}
 ${focus?`<details id="desk-focus" class="desk-focus"><summary>Focus · ${esc(scopeTitle(f.topic,f.subtopic))}</summary><div class="focus-card">${focus}</div></details>`:''}
 ${goal?`<details id="desk-aim" class="desk-focus"><summary>${firstUse?'Set a reading aim':'Reading aim · '+goalLabels[state.goal]}</summary>${goal}</details>`:""}
 <section id="topic-grid-section"><div class="section-head"><h2>All topics</h2><button class="btn quiet" data-action="edit-priorities">Set priorities</button></div><div class="topic-grid">${orderedTopics().map(topicCard).join('')}</div></section>
 ${bookshelf()}
 <div class="callout section-gap">${icon('info')}<div><strong>Read → reflect → distill.</strong><p>Check off a book as you finish. Keep your notes with it. Then open “Distill understanding” to see those notes together and write a short synthesis. You do not need to finish every book first.</p></div></div>${footer()}`;
}
function bookRow(b,{learning=false}={}){
 const p=progress(b.id),has=hasNotes(b.id),status=p.status||'unread',pages=pageInfo(b).pages,read=status==='done'?pages:(state.reading.pagesRead[b.id]||0);
 return `<div class="book-row" data-book-row="${b.id}"><label class="book-check"><input type="checkbox" data-complete="${b.id}" ${status==='done'?'checked':''} aria-label="Mark ${esc(b.title)} as completed">${icon('check')}</label><div class="grow">${learning?`<div class="learning-book-order">${Number.isFinite(learningBookRank(b))?`Suggested read ${learningBookRank(b)+1}`:'Unsequenced title'}</div>`:''}<button class="book-title" data-action="notes" data-id="${b.id}">${esc(b.title)}</button>${b.author?`<div class="book-author">${esc(b.author)}</div>`:''}${overviewHTML(b)}<button class="book-page-count" data-action="page-progress" data-id="${b.id}" aria-label="Edit pages for ${esc(b.title)}">${pages?`${number(pages)} pages${read?` · ${number(Math.min(read,pages))} read`:''}${pageInfo(b).confirmed?'':' · reference'}`:'Add page count'} ↗</button>${(status==='reading'||(status==='unread'&&read>0))?progressEditor(b,'row'):''}${p.takeaway?.trim()?`<div class="book-excerpt">${esc(p.takeaway)}</div>`:''}</div><div class="book-controls">${listToggle(b)}<span class="book-state"><span class="pill ${status}">${status==='done'?icon('check'):status==='reading'?icon('clock'):''}${catalogueStatus(b)==='paused'?'Paused':STATUS[status]}</span></span>${status==='unread'?`<button class="btn quiet reading-status-button" data-action="start-reading" data-id="${b.id}">${catalogueStatus(b)==='paused'?'Resume reading':'Start reading'}</button>`:status==='reading'?`<button class="btn quiet reading-status-button" data-action="stop-reading" data-id="${b.id}">Stop reading</button>`:''}${status!=='done'?`<button class="btn quiet" data-action="${status==='skipped'?'include-book':'skip-book'}" data-id="${b.id}">${status==='skipped'?'Include in goal':'Skip book'}</button>`:''}<button class="btn ${has?'accent':''}" data-action="notes" data-id="${b.id}">${icon('note')}${has?'View notes':'Add notes'}</button></div></div>`;
}
function emptyHTML(title,body,action=''){return `<div class="empty"><div class="empty-icon">${icon('book')}</div><h3>${esc(title)}</h3><p>${esc(body)}</p>${action}</div>`;}
function topicView(){
 const t=topicById(route.topic),sid=route.subtopic,books=booksIn(t.id,sid),s=stats(books),k=scopeKey(t.id,sid),syn=synthesis(k),isFocus=state.focus?.topic===t.id&&state.focus?.subtopic===sid;
 const subOptions=`<option value="all" ${sid==='all'?'selected':''}>Whole topic · ${esc(t.short)}</option>`+learningSubs(t).map(sub=>`<option value="${sub.id}" ${sid===sub.id?'selected':''}>${sub.id} · ${esc(sub.title)}</option>`).join('');
 const tabs=`<div class="segmented" aria-label="Topic workspace"><a class="${route.tab==='books'?'active':''}" href="${scopeRoute(t.id,sid,'books')}" ${route.tab==='books'?'aria-current="page"':''}>${icon('book')}Books & notes</a><a class="${route.tab==='distill'?'active':''}" href="${scopeRoute(t.id,sid,'distill')}" ${route.tab==='distill'?'aria-current="page"':''}>${icon('leaf')}Distill understanding</a></div>`;
 let content;
 if(route.tab==='books'){
  const grouped=learningSubs(t).filter(x=>sid==='all'||x.id===sid);
  content=learningGuide(t)+`<div class="scope-stats"><span>${icon('check')}${s.done} / ${s.total} completed</span><span>${icon('note')}${s.notes} with notes</span>${syn.published?`<span>${icon('leaf')}Understanding saved</span>`:''}</div>`+grouped.map(sub=>{const list=books.filter(b=>b.subtopic===sub.id),bs=stats(list);return `<section class="book-group" data-learning-sub="${sub.id}">${learningStep(t,sub)}<div class="book-group-head"><h3><span class="muted">${sub.id}</span> &nbsp; ${esc(sub.title)}</h3><small>${bs.done} / ${bs.total}</small></div>${list.length?`<div class="book-list">${list.map(b=>bookRow(b,{learning:true})).join('')}</div>`:emptyHTML('No books here yet','Add a book and place it in this subtopic.')} ${sid==='all'?`<a class="back-link" style="font-size:11px;margin:5px 0 0" href="${scopeRoute(t.id,sub.id)}">Study this subtopic ${icon('arrow')}</a>`:''}</section>`;}).join('')+`<div class="callout">${icon('leaf')}<div class="grow"><strong>What do these books add up to?</strong><p>Bring together the ideas you keep, the points you question, and the conclusions you can explain.</p><a class="btn accent" style="margin-top:12px" href="${scopeRoute(t.id,sid,'distill')}">Distill my understanding ${icon('arrow')}</a></div></div>`;
 }else content=synthesisView(t.id,sid);
 return `<a class="back-link" href="#home">${icon('back')}All topics</a>${openingCard(route.tab==='books'?'topic':'distill',`${route.tab==='books'?'Books & notes':'Distill understanding'} · Priority ${String(topicRank(t.id)).padStart(2,'0')}`,esc(t.title),esc(t.question),`<button class="btn ${isFocus?'accent':'primary'}" data-action="set-focus" data-topic="${t.id}" data-subtopic="${sid}">${icon('focus')}${isFocus?'Your current focus':'Make this my focus'}</button><button class="btn" data-action="new-book" data-topic="${t.id}" data-subtopic="${sid}">${icon('plus')}Add book</button>`,t.id)}<details class="details-block topic-boundary"><summary>What belongs in this topic?</summary><p>${esc(t.boundary)}</p></details><div class="topic-toolbar"><div class="select-wrap"><label for="scope-select">Learning scope</label><select id="scope-select" data-scope-select>${subOptions}</select></div></div>${route.tab==='books'?readingPlanner(t.id,sid):''}${tabs}${content}${footer()}`;
}
// The list stores IDs only. Notes, topic placement, progress and completion
// dates always come from the same records as Topics and All books.
const listIds=()=>state.reading.list||[];
function listPlan(deadline=state.reading.readBy){
 const byId=new Map(state.catalog.map(b=>[b.id,b]));
 return Reading.plan(listIds().map(id=>byId.get(id)).filter(Boolean),state.progress,state.reading,pageReferences,seed.books,deadline,localDate());
}
const pageLabel=n=>number(n)+(n===1?' page':' pages');
const bookLabel=n=>number(n)+(n===1?' book':' books');
const paceLabel=n=>n>0&&n<.01?'<0.01':n.toLocaleString(undefined,{maximumFractionDigits:2});
function rangeLabel(from,to){
 if(from===to)return prettyDate(from);
 const show=(s,year)=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',...(year?{year:'numeric'}:{})});
 return show(from,from.slice(0,4)!==to.slice(0,4))+' – '+show(to,to.slice(0,4)!==localDate().slice(0,4));
}
function placement(b){
 const topic=topicById(b.topic);
 return topic?`<a href="${scopeRoute(b.topic,b.subtopic)}" class="plan-topic">${esc(topic.short)} <span>› ${esc(subById(b.topic,b.subtopic)?.title)}</span></a>`:`<span class="plan-topic">${b.topic==='reference'?'Reference':'To place'}</span>`;
}
function listToggle(b){
 const added=listIds().includes(b.id);
 return `<button class="btn list-toggle" data-action="list-toggle" data-id="${b.id}" aria-pressed="${added}" aria-label="${added?'Remove from reading list':'Add to reading list'} · ${esc(b.title)}">${icon(added?'check':'plus')}${added?'On reading list':'Add to reading list'}</button>`;
}
function listLink(){
 const r=listPlan();
 return `<a class="plan-link" href="#reading-list"><span>Reading list <b>${r.rows.length}</b> ${icon('arrow')}</span>${r.rows.length?`<span>${number(r.remaining)}${r.unknownRemaining?' known':''} pages left</span>`:''}</a>`;
}
function completedResults(){
 const q=ui.finishedQ.trim().toLocaleLowerCase();
 const records=state.catalog.filter(b=>progress(b.id).status==='done'&&(ui.finishedTopic==='all'||b.topic===ui.finishedTopic)&&
  (!q||[b.title,b.author,bookOverview(b),topicById(b.topic)?.title,subById(b.topic,b.subtopic)?.title,...NOTE_FIELDS.map(([f])=>progress(b.id)[f])].join(' ').toLocaleLowerCase().includes(q)));
 records.sort((a,b)=>(progress(b.id).completedAt||'').localeCompare(progress(a.id).completedAt||'')||a.title.localeCompare(b.title));
 if(!records.length)return emptyHTML('No matching books','Clear the search or choose another topic.','<button class="btn" data-action="reset-completed">Show all completed books</button>');
 return `<div class="results-label" aria-live="polite">${bookLabel(records.length)} · Latest first</div><div class="plan-stack">${records.map(b=>{
  const p=progress(b.id),info=pageInfo(b);
  return `<article class="plan-book finished-record" data-finished-book="${b.id}">
    <div class="plan-book-text"><div class="plan-kicker">${icon('check')} ${p.completedAt?esc(prettyDate(p.completedAt)):'Date not recorded'}${info.pages?' · '+pageLabel(info.pages):''}</div>
    <h2>${esc(b.title)}</h2>${b.author?`<p>${esc(b.author)}</p>`:''}${placement(b)}${overviewHTML(b)}
    ${p.takeaway?.trim()?`<blockquote>${esc(p.takeaway)}</blockquote>`:''}</div>
    <div class="plan-tools"><button class="btn accent" data-action="notes" data-id="${b.id}">${icon('note')} Edit record</button>
    <button class="btn quiet" data-action="edit-book" data-id="${b.id}">Edit book</button></div></article>`;
 }).join('')}</div>`;
}
function completedView(){
 const count=stats(state.catalog).done;
 return `<a class="back-link plan-list-nav" href="#home">${icon('back')} Topics</a>
 <section class="plan-heading"><h1>Books completed</h1><p>${bookLabel(count)} · ${count?'Edit a finish date, status, page count or notes.':'Your finished books will appear here.'}</p></section>
 ${count?`<div class="finished-filters"><label class="search-box">${icon('search')}<input id="completed-search" type="search" class="input" value="${esc(ui.finishedQ)}" aria-label="Search completed books" placeholder="Search completed books"></label>
 <select id="completed-topic" aria-label="Filter completed books by topic">${topicOptions(ui.finishedTopic)}</select></div><div id="completed-results">${completedResults()}</div>`:
 '<a class="btn primary" href="#books">Browse all books</a>'}${footer()}`;
}
function goalPreview(deadline){
 if(Reading.dayNumber(deadline)===null||deadline<localDate())return 'Choose today or a later date.';
 const r=listPlan(deadline);
 if(!r.included)return 'Add a book to include it in your goal.';
 if(r.unknownRemaining)return 'Add the missing page counts to calculate your pace.';
 if(!r.remaining)return 'All known pages are read.';
 return `<b>${esc(paceLabel(r.average))} pages/day</b><br>${pageLabel(r.remaining)} left over ${number(r.days)} ${r.days===1?'day':'days'} · ${pageLabel(r.todayRemaining)} left today`;
}
function openListGoal(){
 const saved=state.reading.readBy,today=localDate(),date=saved>=today?saved:'';
 showModal(`${modalHeader('Reading list','Reading goal',saved?'Current deadline · '+prettyDate(saved):'Choose when you want to finish the list.')}
 <div class="dialog-body"><form id="list-goal-form">
 <div class="field"><label for="list-read-by">Read by date</label><input name="readBy" id="list-read-by" type="date" required min="${today}" max="9999-12-31" value="${date}"></div>
 <div class="row wrap">${[30,60,90].map(n=>`<button type="button" class="btn" data-action="plan-days" data-days="${n}">${n} days</button>`).join('')}</div>
 <div class="plan-preview" aria-live="polite" id="plan-preview">${goalPreview(date)}</div>
 <p class="plan-caption">Today and the date you choose both count. Changing your goal keeps all your reading progress.</p>
 <div class="dialog-bottom">${saved?'<button type="button" class="btn quiet" data-action="clear-list-goal">Clear goal</button>':'<button type="button" class="btn quiet" data-action="close-modal">Cancel</button>'}<button class="btn primary" type="submit">Save goal</button></div>
 </form></div>`,{type:'list-goal'});
}
const periods={day:'Today',week:'This week',month:'This month'};
function planSchedule(r){
 const active=ui.unit,part=r.period(active,ui.anchor||localDate());
 const assignments=part.parts.map(({book,from,to})=>`<div class="plan-assignment"><div><strong>${esc(book.title)}</strong><span>${from===to?'Page '+number(from):'Pages '+number(from)+'–'+number(to)}</span></div>
 ${!part.prev?`<button class="btn primary" data-action="list-log" data-id="${book.id}">Log pages</button>`:''}</div>`);
 const nav=(dir,i,label)=>`<button type="button" class="btn plan-step" data-action="plan-step" data-date="${part[dir]||''}" aria-label="${label} ${active}" ${part[dir]?'':'disabled'}>${icon(i)}</button>`;
 return `<section class="plan-schedule" aria-label="Reading schedule">
 <div class="plan-periods">${Object.entries(periods).map(([unit,title])=>{
  const p=r.period(unit);
  return `<button type="button" data-action="plan-unit" data-unit="${unit}" aria-pressed="${active===unit}">
   <span>${title}</span><b>${number(p.left)}</b><span>${p.left===1?'page':'pages'} left</span>
   <span class="plan-meter"><i style="width:${p.target?Math.min(100,p.logged/p.target*100):100}%"></i></span><small>${number(p.logged)} / ${number(p.target)} read</small></button>`;
 }).join('')}</div>
 <div class="plan-window" aria-live="polite"><div class="plan-window-head">${nav('prev','back','Previous')}<div><b>${rangeLabel(part.from,part.to)}</b><span>${pageLabel(part.left)} scheduled</span></div>${nav('next','arrow','Next')}</div>
 ${assignments.length?assignments.slice(0,2).join(''):
 `<p class="plan-caption">${part.prev?'No pages due in this period.':'You’re on track for '+(active==='day'?'today':active==='week'?'this week':'this month')+'.'}</p>`}
 ${assignments.length>2?`<details class="plan-extra"><summary>${icon('down')} ${number(assignments.length-2)} more ${assignments.length===3?'book':'books'} this ${active}</summary>${assignments.slice(2).join('')}</details>`:''}
 ${part.prev?`<button class="btn quiet" data-action="plan-step" data-date="${localDate()}">Back to ${periods[active].toLowerCase()}</button>`:''}</div></section>`;
}
function planHeader(r){
 const count=new Set(r.rows.map(row=>row.book.topic).filter(topicById)).size;
 const showSchedule=r.scheduled&&!r.complete;
 const date=state.reading.readBy,pct=r.complete?100:r.total?Math.floor(100*r.read/r.total):0;
 const goal=r.complete?'All pages read':!r.included?'No active books':r.unknownRemaining?'Page counts needed':r.overdue?'Deadline passed':r.scheduled?`<strong>${esc(paceLabel(r.average))}</strong> pages/day`:'Set your reading pace';
 return `<div class="${showSchedule?'plan-dashboard':''}"><section class="library-opening plan-overview" aria-label="Reading list overview">
 <div class="library-opening-rail">${bookLabel(r.rows.length)}${count?' · '+count+(count===1?' topic':' topics'):''}</div>
 <div class="plan-hero"><div><h1>Reading list</h1><div class="plan-pace">${goal}</div>
 <p>${date?'Read by '+prettyDate(date)+(r.scheduled&&!r.complete?' · '+number(r.days)+(r.days===1?' day':' days'):''):'Choose a deadline to see your schedule.'}</p></div>
 <div class="plan-dial" aria-hidden="true"><svg viewBox="0 0 112 112" fill="none"><circle cx="56" cy="56" r="53" stroke="#8cc8ff" stroke-width="3" stroke-dasharray="1 4.55"/><circle cx="56" cy="56" r="45" stroke="#345170" stroke-width="6"/><circle cx="56" cy="56" r="45" pathLength="100" stroke="#8cc8ff" stroke-width="6" stroke-dasharray="${pct} 100" transform="rotate(-90 56 56)"/></svg><b>${r.unknownRemaining||!r.included?'?':pct+'%'}</b></div></div>
 <div class="plan-totals"><span>${number(r.read)} of ${number(r.total)} ${r.unknown?'known ':''}pages read</span><b>${number(r.remaining)} ${r.unknownRemaining?'known ':''}pages left</b></div>
 <div class="library-opening-footer"><button class="btn primary" data-action="list-goal">${date?'Edit goal':'Set reading goal'}</button><a class="btn" href="#books">${icon('plus')} Add books</a></div></section>
 ${showSchedule?planSchedule(r):''}</div>
 ${r.unknown?`<div class="plan-warning">${r.unknown} missing page ${r.unknown===1?'count':'counts'}. ${r.unknownRemaining?'Fill in unfinished books to calculate a reliable pace.':'The total includes known pages only.'}
 ${r.rows.filter(x=>x.pages===null&&x.status!=='skipped').map(({book})=>`<button class="btn" data-action="page-progress" data-id="${book.id}">Set pages · ${esc(book.title)}</button>`).join('')}</div>`:''}
 ${r.skipped?`<p class="plan-caption">${bookLabel(r.skipped)} skipped and excluded from the goal.</p>`:''}

 <details class="plan-help" id="plan-help"><summary>${icon('info')} How the goals work${r.estimated?' · '+number(r.estimated)+' reference '+(r.estimated===1?'edition':'editions'):''}</summary>
 <p>Divide unread pages by the days from today through your deadline to get the average. Each day gets a whole-page target. Logging pages reduces what’s left today. At midnight the schedule adjusts to your progress.</p>
 <p>The week runs Monday through Sunday. Monthly goals follow the calendar. Both stop at your deadline. Select a period and use the arrows to preview future assignments. Dates follow your book order.</p>
 <p>Completed books count as read. Skipped books are excluded. Check reference counts against your copy in Edit pages. Removing a title from this list keeps its notes and progress.</p></details>`;
}
function planBook(row,index,count){
 const {book:b,status,pages,read,left,from,to,confirmed}=row;
 const done=status==='done',skipped=status==='skipped';
 const stamp=done?(progress(b.id).completedAt?'Finished '+prettyDate(progress(b.id).completedAt):'Completed'):skipped?'Skipped':left===0?'Last page reached':from?rangeLabel(from,to):STATUS[status];
 const rank=String(index+1).padStart(2,'0');
 const position=count>3?`<button class="btn plan-rank" data-action="pick-position" data-id="${b.id}" aria-label="Change position of ${esc(b.title)}, currently ${index+1}">${rank} ${icon('down')}</button>`:`<b>${rank}</b>`;
 const move=(step,label)=>`<button class="btn plan-step" data-action="list-move" data-id="${b.id}" data-step="${step}" aria-label="Move ${esc(b.title)} ${label}" ${index+step<0||index+step>=count?'disabled':''}>${icon('down')}</button>`;
 return `<article class="plan-book" data-list-book="${b.id}">
 <div class="plan-book-text"><div class="plan-kicker">${index>=0?position:icon(done?'check':'clock')} ${esc(stamp)}</div>
 <h3>${esc(b.title)}</h3>${b.author?`<p>${esc(b.author)}</p>`:''}${placement(b)}${overviewHTML(b)}
 <div class="plan-pages">${pages?`<span>${number(read)} / ${pageLabel(pages)}${confirmed?'':' · reference'}</span>`:'Page count needed'}${!done&&!skipped&&left?`<b>${number(left)} left</b>`:''}</div>
 ${pages?`<div class="plan-meter"><i style="width:${read/pages*100}%"></i></div>`:''}</div>
 <div class="plan-tools">${skipped?`<button class="btn" data-action="include-book" data-id="${b.id}">Include in goal</button>`:done?'':`<button class="btn accent" data-action="list-log" data-id="${b.id}">${!pages?'Set page count':left===0?'Review progress':'Log pages'}</button>
 <button class="btn quiet" data-action="list-finish" data-id="${b.id}">${icon('check')} Complete</button>`}
 <button class="btn quiet" data-action="notes" data-id="${b.id}">${done?'Edit record':'Notes'}</button>
 <button type="button" class="btn plan-more" aria-expanded="false" aria-controls="order-${b.id}" aria-label="More options for ${esc(b.title)}" data-action="plan-more" data-id="${b.id}"><span aria-hidden="true">•••</span></button></div>
 <div class="plan-order" hidden id="order-${b.id}">${index>=0&&count>1?move(-1,'up')+move(1,'down'):''}<button class="btn quiet" data-action="page-progress" data-id="${b.id}">Edit pages</button><button class="btn quiet" data-action="list-toggle" data-id="${b.id}" aria-label="Remove ${esc(b.title)} from reading list">Remove</button></div></article>`;
}
function readingListView(){
 const r=listPlan();
 if(!r.rows.length)return `<section class="plan-heading"><h1>Reading list</h1></section>
 <section class="panel plan-empty">${window.LibraryArt.opening('books')}<h2>Choose your first books</h2>
 <p>In All books, tap “Add to reading list” on the titles you want. Put them in order here, then set a read by date for daily, weekly and monthly page goals.</p>
 <a class="btn primary" href="#books">Browse all books ${icon('arrow')}</a>
 ${state.reading.readBy?`<button class="btn" data-action="list-goal">Read by ${prettyDate(state.reading.readBy)}</button>`:''}</section>${footer()}`;
 const active=r.rows.filter(x=>!['skipped','done'].includes(x.status));
 const rest=r.rows.filter(x=>['skipped','done'].includes(x.status));
 return `${planHeader(r)}
 <div class="section-head"><h2>Reading order</h2><a href="#books" class="btn quiet">${icon('plus')} Add books</a></div>
 <div class="plan-stack">${active.map((row,i)=>planBook(row,i,active.length)).join('')}</div>
 ${rest.length?`<details class="plan-rest" id="plan-rest" ${active.length?'':'open'}><summary>Completed & skipped · ${rest.length}</summary><div class="plan-stack">${rest.map(row=>planBook(row,-1,0)).join('')}</div></details>`:''}${footer()}`;
}
function openListLog(id){
 const b=getBook(id);if(!b)return;
 if(!pageInfo(b).pages){openNotes(id,{editPages:true});return;}
 const target=listPlan().period('day')?.parts.find(part=>part.book.id===id);
 showModal(`${modalHeader('Reading list',b.title,target?'Today’s stopping point · page '+number(target.to):b.author)}<div class="dialog-body">
 ${progressEditor(b,'list')}<div class="dialog-bottom">${progress(id).status==='reading'?`<button class="btn quiet" data-action="stop-reading" data-id="${id}">Stop reading</button>`:''}<button class="btn quiet" data-action="edit-today" data-id="${id}">Adjust today</button>
 <button class="btn" data-action="close-modal">Close</button></div></div>`,{type:'list-log',id});
}

function catalogueStatus(b){
 const {status,startedAt}=progress(b.id);
 return status==='unread'&&(startedAt||state.reading.pagesRead[b.id]>0)?'paused':status;
}
// Keep the catalogue view independent of saved progress and backups.
const LAYOUT_KEY='atlas.library.catalogueLayout';
const tileView={compact:false,open:new Set(),expanded:new Set()};
try{tileView.compact=localStorage.getItem(LAYOUT_KEY)==='compact';}catch{/* Browsing works without storage. */}

// Original miniature jackets. A stable palette and print identify each title
// without a cover lookup, network request or large image file.
const prints=[
 '<circle cx="49" cy="31" r="15" fill="currentColor"/><path d="M0 75L33 38 56 72 69 55 90 86V120H0Z" fill="var(--shade)"/><path d="M0 92L26 60 41 81 70 42 90 72V120H0Z" fill="currentColor" opacity=".84"/><path d="M0 105L58 70 90 91V120H0Z" fill="var(--shade)"/>',
 '<circle cx="47" cy="58" r="31" fill="var(--shade)"/><g fill="none" stroke="currentColor" stroke-width="1.8" transform="rotate(-31 47 58)"><ellipse cx="47" cy="58" rx="50" ry="15"/><ellipse cx="47" cy="58" rx="22" ry="42"/><circle cx="47" cy="58" r="31"/></g><circle cx="47" cy="58" r="9" fill="currentColor"/><circle cx="65" cy="24" r="4" fill="currentColor"/>',
 '<g fill="none" stroke="currentColor" stroke-width="3"><path d="M17 109V54a29 29 0 0158 0v55M25 109V54a21 21 0 0142 0v55M33 109V54a13 13 0 0126 0v55"/></g><circle cx="46" cy="55" r="7" fill="currentColor"/><path d="M18 109L86 72V120H18Z" fill="var(--shade)"/>',
 '<path d="M4 91L82 10V89L52 120H4Z" fill="var(--shade)"/><path d="M7 61L67 0H32L7 27ZM7 83L82 8V24L7 99ZM27 120L82 65V91L53 120Z" fill="currentColor"/><circle cx="49" cy="60" r="18" fill="var(--paper)"/><circle cx="49" cy="60" r="12" fill="currentColor"/>',
 '<circle cx="44" cy="56" r="31" fill="currentColor"/><path d="M0 67Q22 54 47 69T90 68V120H0Z" fill="var(--shade)"/><g fill="none" stroke="currentColor" stroke-width="2"><path d="M0 76Q22 63 47 78T90 77M0 84Q22 71 47 86T90 85M0 92Q22 79 47 94T90 93M0 100Q22 87 47 102T90 101"/></g>',
 '<path d="M12 99V75H30V55H49V34H68V12H90V99Z" fill="var(--shade)"/><path d="M12 99H83M15 62L59 18H37M59 18V40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M25 99V78M44 99V56M63 99V36" stroke="currentColor" stroke-width="5"/>'
];
function tileCover(b){
 let key=0;
 for(const char of b.id)key=(Math.imul(key,31)+char.charCodeAt(0))>>>0;
 const tone=(key+Math.floor(key/7))%7;
 return `<span aria-hidden="true" class="tile-art ink-${tone}"><svg viewBox="0 0 82 120" focusable="false">${prints[key%prints.length]}</svg></span>`;
}
function quickListButton(b){
 const added=listIds().includes(b.id),label=added?'Remove from reading list':'Add to reading list';
 return `<button class="list-toggle tile-bookmark" data-action="list-toggle" data-id="${b.id}" aria-pressed="${added}" aria-label="${label} · ${esc(b.title)}" title="${label}">${icon(added?'check':'plus')}<span>${added?'On list':'Add to list'}</span></button>`;
}
function tileDetails(b){
 const {id}=b,p=progress(id),status=catalogueStatus(b),info=pageInfo(b),done=status==='done';
 return `${status==='reading'?progressEditor(b,'row'):''}
 ${status==='reading'?'':`<div class="tile-context">${placement(b)}
 <span>${info.pages?`${pageLabel(info.pages)} · ${info.confirmed?'Your copy':'Reference edition'}`:'Page count needed'}</span></div>`}
 ${p.takeaway?.trim()?`<p class="book-excerpt">${esc(p.takeaway)}</p>`:''}
 <div class="catalogue-tools">
 <button class="btn" data-action="notes" data-id="${id}">${icon('note')}${done?'Edit record':hasNotes(id)?'View notes':'Add notes'}</button>
 <button class="btn quiet" data-action="page-progress" data-id="${id}">Edit pages</button>
 <button class="btn quiet" data-action="edit-book" data-id="${id}">Edit book</button>
 ${done?`${listToggle(b)}<button class="btn quiet" data-action="reopen-book" data-id="${id}">Undo completion</button>`:''}
 ${status==='paused'?`<button class="btn quiet" data-action="stop-reading" data-id="${id}">Reset progress</button>`:''}
 ${done||status==='skipped'?'':`<button class="btn quiet" data-action="skip-book" data-id="${id}">Skip book</button>`}
 </div>`;
}
function overviewMatch(b){
 const q=ui.q.trim().toLocaleLowerCase(),value=bookOverview(b);
 if(!q||[b.title,b.author].some(s=>s?.toLocaleLowerCase().includes(q)))return '';
 const index=value.toLocaleLowerCase().indexOf(q);
 if(index<0)return '';
 const before=value.slice(0,index),after=value.slice(index+q.length);
 const left=before.length>40?'…'+before.slice(-40).replace(/^\S+\s/,''):before;
 const right=after.length>58?after.slice(0,58).replace(/\s\S*$/,'')+'…':after;
 return `<span class="overview-match">${esc(left)}<mark>${esc(value.slice(index,index+q.length))}</mark>${esc(right)}</span>`;
}
function catalogueRow(b){
 const {id}=b,p=progress(id),status=catalogueStatus(b),info=pageInfo(b);
 if(status==='done')return `<details class="finished-book" id="finished-${id}" data-book-row="${id}">
 <summary><span class="finished-mark">${icon('check')}</span><strong>${esc(b.title)}</strong>
 <span class="finished-date">Completed${p.completedAt?' · '+esc(prettyDate(p.completedAt)):''}</span>${icon('down')}${overviewMatch(b)}</summary>
 <div class="finished-body">${b.author?`<p>${esc(b.author)}</p>`:''}${overviewHTML(b)}${tileDetails(b)}</div>
 </details>`;
 const read=state.reading.pagesRead[id]||0,active=status==='reading',paused=status==='paused',skipped=status==='skipped';
 const pct=info.pages?(read>=info.pages?100:Math.min(99,Math.round(100*read/info.pages))):0;
 const topic=topicById(b.topic)?.short||(b.topic==='reference'?'Reference':'To place');
 const open=tileView.open.has(id),expanded=tileView.expanded.has(id);
 const disclosure=`<button class="tile-action tile-details" data-action="tile-details" data-id="${id}" aria-expanded="${open}" aria-controls="more-${id}">${active?(info.pages?'Log pages':'Set pages'):'Details'} ${icon('down')}</button>`;
 const finish=`<label class="tile-action tile-finish"><input type="checkbox" data-complete="${id}" aria-label="Mark ${esc(b.title)} as completed">${icon('check')} Finish</label>`;
 return `<article class="catalogue-row" data-book-row="${id}" data-status="${status}" aria-labelledby="title-${id}">
 <div class="tile-heading">
 <button class="book-title" data-action="notes" data-id="${id}" aria-label="Open notes for ${esc(b.title)}">
 ${tileCover(b)}<span class="tile-copy">
 <strong id="title-${id}">${esc(b.title)}${hasNotes(id)?icon('note','tile-note'):''}</strong>
 ${b.author?`<span class="tile-author">${esc(b.author)}</span>`:''}
 <span class="tile-meta"><span>${esc(topic)}</span>${info.pages?`<span>${pageLabel(info.pages)}</span>`:''}${skipped?'<span>Skipped</span>':''}</span>
 </span></button>
 ${quickListButton(b)}
 <button class="tile-peek" data-action="tile-peek" data-id="${id}" aria-expanded="${expanded}" aria-controls="controls-${id}" aria-label="Overview and reading controls for ${esc(b.title)}">${icon('down')}</button>
 </div>
 ${overviewHTML(b)}${overviewMatch(b)}
 ${active||paused?`<div class="tile-progress">
 <span>${paused?'Paused':'Reading'} · page ${number(read)}${info.pages?' of '+number(info.pages):''}</span>
 ${info.pages?`<b>${pct}%</b><span class="tile-track" aria-hidden="true"><i style="width:${pct}%"></i></span>`:''}</div>`:''}
 <div class="tile-controls" id="controls-${id}">
 <div class="catalogue-actions">
 ${active?disclosure:`<button class="tile-action" data-action="${skipped?'include-book':'start-reading'}" data-id="${id}">${skipped?'Include in goal':paused?'Resume':'Start reading'}</button>`}
 ${finish}
 ${active?`<button class="tile-action" data-action="stop-reading" data-id="${id}">${icon('pause')} Stop</button>`:disclosure}
 </div>
 <div class="catalogue-more" id="more-${id}" ${open?'':'hidden'}>${open?tileDetails(b):''}</div>
 </div></article>`;
}
function toggleTile(el,id){
 const b=getBook(id);if(!b)return;
 const details=el.dataset.action==='tile-details',target=details?tileView.open:tileView.expanded;
 const opening=!target.has(id);
 if(opening)target.add(id);else target.delete(id);
 el.setAttribute('aria-expanded',String(opening));
 if(details){
  const panel=document.getElementById('more-'+id);
  if(opening&&!panel.childElementCount){panel.innerHTML=tileDetails(b);restorePreviews(panel);}
  panel.hidden=!opening;
 }
 // Keep newly exposed controls above the floating dock without moving a
 // card that is already in view. On small screens keep the trigger in view.
 if(opening)requestAnimationFrame(()=>{
  if(!el.isConnected||el.getAttribute('aria-expanded')!=='true')return;
  const row=el.closest('[data-book-row]'),top=$('.topbar')?.getBoundingClientRect().bottom||0;
  const bottom=Math.min(window.innerHeight,$('#atlas-page-navigation')?.getBoundingClientRect().top||window.innerHeight);
  const delta=Math.min(el.getBoundingClientRect().top-top-12,row.getBoundingClientRect().bottom-bottom+12);
  if(delta>1)window.scrollBy({top:delta,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 });
}
function viewSwitch(){
 return `<div class="tile-switch" role="group" aria-label="Book layout">${[['cards','Cards'],['compact','Compact']].map(([mode,label])=>`<button data-action="book-layout" data-mode="${mode}" aria-pressed="${tileView.compact===(mode==='compact')}">${icon(mode)}${label}</button>`).join('')}</div>`;
}
function filteredBooks(){const q=ui.q.toLocaleLowerCase().trim();return state.catalog.filter(b=>{const p=progress(b.id);return (ui.topic==='all'||b.topic===ui.topic)&&(ui.status==='all'||(ui.status==='listed'?listIds().includes(b.id):ui.status==='notes'?hasNotes(b.id):catalogueStatus(b)===ui.status))&&(!q||[b.title,b.author,bookOverview(b),topicById(b.topic)?.title,subById(b.topic,b.subtopic)?.title,...NOTE_FIELDS.map(([f])=>p[f])].filter(Boolean).join(' ').toLocaleLowerCase().includes(q));});}
function bookResults(){const list=filteredBooks();return `<div class="catalogue-bar"><div class="catalogue-counts"><div class="results-label" aria-live="polite">${list.length} ${list.length===1?'book':'books'}${ui.topic==='unassigned'?' · Subject unconfirmed. Use “Edit title or placement” in a book’s notes to move it.':''}</div><div id="list-link">${listLink()}</div></div>${viewSwitch()}</div>${list.length?`<div class="book-list">${list.map(catalogueRow).join('')}</div>`:emptyHTML('No books match','Try a different title, author, note, or filter.','<button class="btn" data-action="reset-filters">Clear filters</button>')}`;}
function booksView(){return `${openingCard('books','Your collection','All books','',`<button class="btn primary" data-action="new-book">${icon('plus')}Add book</button><a class="archive-link" href="#completed">Completed <b id="archive-count">${stats(state.catalog).done}</b>${icon('arrow')}</a>`)}<div class="filter-bar catalogue-filters"><label class="search-box">${icon('search')}<input id="library-search" type="search" class="input" placeholder="Title, author, idea or notes" value="${esc(ui.q)}" aria-label="Search books, authors, overviews or notes"></label><select id="library-topic-filter" aria-label="Filter by topic">${topicOptions(ui.topic)}</select><select id="library-status-filter" aria-label="Filter by reading status">${[['all','Any status'],['listed','On reading list'],['unread','Not started'],['reading','Reading'],['paused','Paused'],['done','Completed'],['skipped','Skipped'],['notes','With notes']].map(([v,l])=>`<option value="${v}" ${ui.status===v?'selected':''}>${l}</option>`).join('')}</select></div><div id="book-results" data-layout="${tileView.compact?'compact':'cards'}">${bookResults()}</div>${footer()}`;}
function sourceMaterial(tid,sid){
 const list=booksIn(tid,sid).filter(b=>hasNotes(b.id));
 const children=sid==='all'?snapshots().filter(([k])=>k.startsWith(tid+':')&&!k.endsWith(':all')):[];
 let html='';
 if(children.length)html+=`<div class="eyebrow" style="margin:20px 0 9px">Your subtopic understandings</div>`+children.map(([k,s])=>`<details class="source-book"><summary>${esc(scopeTitle(...k.split(':')))}</summary><div class="source-note">${esc(s.published.text)}</div><a class="back-link" href="${scopeRoute(...k.split(':'),'distill')}">Open synthesis ${icon('arrow')}</a></details>`).join('');
 if(list.length){html+=`<div class="source-cards-list">${list.map(b=>{const p=progress(b.id);return `<details class="source-book" ${list.length===1?'open':''}><summary>${esc(b.title)}</summary><span class="pill ${p.status}">${STATUS[p.status]}</span>${NOTE_FIELDS.filter(([f])=>p[f]?.trim()).map(([f,label])=>`<div class="source-note"><b>${esc(label)}</b>${esc(p[f])}</div>`).join('')}<button class="btn quiet" data-action="notes" data-id="${b.id}">${icon('note')}Edit notes</button></details>`;}).join('')}</div>`;}
 else html+=`<div class="callout" style="margin-top:17px;padding:15px"><div><strong>No book notes yet.</strong><p>Add a takeaway or notes to a book and they will appear here. You can also begin your synthesis from your existing understanding.</p><a class="back-link" href="${scopeRoute(tid,sid)}">${icon('back')}Open books</a></div></div>`;
 return html;
}
function synthesisView(tid,sid){
 const k=scopeKey(tid,sid),s=synthesis(k),n=words(s.summary),saved=!!s.published&&s.published.text===s.summary;
 const field=(name,label,placeholder,rows=3)=>`<div class="field"><label for="syn-${name}">${label}</label><textarea id="syn-${name}" data-syn="${k}" data-field="${name}" rows="${rows}" placeholder="${esc(placeholder)}">${esc(s[name])}</textarea></div>`;
 return `<div class="synthesis-layout"><section class="panel synthesis-editor"><div class="row between wrap" style="margin-bottom:12px"><span class="eyebrow">${sid==='all'?'Whole-topic synthesis':sid+' · Subtopic synthesis'}</span><span id="synthesis-badge" class="pill ${saved?'distilled':''}">${saved?'Saved understanding':'Working draft'}</span></div><h3>${esc(scopeTitle(tid,sid))}</h3><p class="lead">Use the notes gathered here to explain what you now understand. Every field saves automatically; save your final synthesis to “My understanding.”</p><div class="field"><label for="syn-question">The question I’m exploring</label><textarea id="syn-question" data-syn="${k}" data-field="question" rows="2" style="min-height:83px" placeholder="${esc(topicById(tid).question)}">${esc(s.question)}</textarea></div><details class="details-block" ${s.patterns||s.tensions||s.application?'open':''}><summary>Work through the ideas <span class="muted">· optional</span></summary>${field('patterns','What keeps showing up?','Recurring ideas, principles, or themes across the books.')}${field('tensions','Where do the ideas clash—or stop working?','Disagreements, weak evidence, missing perspectives, and limits.')}${field('application','What changes for me?','How this affects a decision, a habit, an explanation, or my perspective.')}</details><div class="field"><div class="field-head"><label class="field-label" for="syn-summary">My understanding, in my own words</label><span class="word-count ${n>150?'over':''}" id="summary-word-count">${n} words · aim for 150</span></div><textarea id="syn-summary" class="final" rows="7" data-syn="${k}" data-field="summary" placeholder="My current understanding is…&#10;&#10;The central idea is… It matters because… The important limitation is…">${esc(s.summary)}</textarea><span class="hint">A short explanation, not a list of book summaries. Keep uncertainty where it belongs. The word target is a guide, not a limit.</span></div><div class="row wrap synthesis-actions"><button class="btn primary" data-action="publish-synthesis" data-key="${k}">${icon('leaf')}Save to My understanding</button><button class="btn" data-action="copy-prompt" data-key="${k}">${icon('copy')}Copy synthesis prompt</button></div><p class="save-state" style="margin-top:13px">All changes saved on this browser</p><details class="details-block" style="margin-top:17px;margin-bottom:0"><summary>How does the synthesis prompt work?</summary><p>It copies your question, notes, and working ideas into a prompt you can paste into ChatGPT. No AI service is connected to this dashboard. No notes are sent automatically. Bring the resulting draft back here and edit it in your own words.</p></details><div id="synthesis-history">${historyHTML(k)}</div></section><aside class="panel synthesis-source"><div class="row between"><h3>Your source notes</h3>${icon('note')}</div><p class="small muted" style="margin-top:9px">${sid==='all'?'Notes from this topic, plus any saved subtopic understandings.':'Only notes from this subtopic. Other topics stay out of the way.'}</p>${sourceMaterial(tid,sid)}<div class="rule"></div><button class="btn" data-action="export-topic" data-key="${k}">${icon('download')}Export this topic</button></aside></div>`;
}
function historyHTML(k){const s=synthesis(k);if(!s.published)return '';return `<details class="details-block" style="margin-top:16px"><summary>Saved versions (${1+(s.history?.length||0)})</summary><div class="history-item"><div class="eyebrow">Latest saved · ${esc(prettyDate(s.published.at))}</div><p>${esc(s.published.text)}</p>${s.summary!==s.published.text?`<button class="btn" data-action="restore-version" data-key="${k}" data-version="latest">Use this as my draft</button>`:''}</div>${[...(s.history||[])].reverse().map((h,i)=>`<div class="history-item"><div class="eyebrow">${esc(prettyDate(h.at))}</div><p>${esc(h.text)}</p><button class="btn" data-action="restore-version" data-key="${k}" data-version="${s.history.length-1-i}">Use this as my draft</button></div>`).join('')}</details>`;}
function understandingResults(){
 const q=ui.understandingQ.toLowerCase().trim();
 const list=snapshots().filter(([k,s])=>{const [tid,sid]=k.split(':');return (ui.understandingTopic==='all'||tid===ui.understandingTopic)&&(!q||[topicById(tid).title,scopeTitle(tid,sid),s.published.text].join(' ').toLowerCase().includes(q));});
 if(!list.length)return emptyHTML(snapshots().length?'No understandings match':'Your understanding belongs here',snapshots().length?'Try another search or topic.':'Choose a topic, gather your book notes, then save a short synthesis. This becomes a collection of ideas you can explain—not just books you have finished.','<a class="btn primary" href="#home">Explore topics '+icon('arrow')+'</a>');
 return `<div class="results-label" aria-live="polite">${list.length} saved ${list.length===1?'understanding':'understandings'} · Your latest saved versions</div><div class="understanding-grid">${list.map(([k,s])=>{const [tid,sid]=k.split(':');const st=stats(booksIn(tid,sid));const draft=s.summary!==s.published.text;return `<article class="panel understanding-card"><div class="row between wrap"><span class="eyebrow">${sid==='all'?'Topic '+tid:sid} · ${esc(topicById(tid).short)}</span><span class="pill distilled">${icon('leaf')}Distilled</span></div><h3>${esc(scopeTitle(tid,sid))}</h3><div class="understanding-text">${esc(s.published.text)}</div><footer><span>${esc(prettyDate(s.published.at))}<br>${st.notes} ${st.notes===1?'book':'books'} with notes${draft?' · Newer draft':''}</span><a class="btn quiet" href="${scopeRoute(tid,sid,'distill')}">Revisit ${icon('arrow')}</a><button class="btn quiet" data-action="practise-understanding" data-key="${k}">Practise explaining this</button></footer></article>`;}).join('')}</div>`;
}
function understandingView(){return `${openingCard('understanding','The ideas you’ve made your own','My understanding','Your library, distilled into explanations you can return to, question, and refine.','<a class="btn primary" href="#home">Explore topics</a>')}<div class="filter-bar"><label class="search-box">${icon('search')}<input id="understanding-search" type="search" class="input" aria-label="Search your understandings" placeholder="Search an idea or topic" value="${esc(ui.understandingQ)}"></label><select id="understanding-topic-filter" aria-label="Filter understandings by topic">${topicOptions(ui.understandingTopic,'All topics',false)}</select><button class="btn" data-action="export-understandings">${icon('download')}Export</button><button class="icon-btn" data-action="print" aria-label="Print your understandings">${icon('print')}</button></div><div id="understanding-results">${understandingResults()}</div>${footer()}`;}
function updateShelf(){
 const main=$('#main-content'),count=state.catalog.filter(b=>progress(b.id).status==='done').length;
 if(main.dataset){main.dataset.finished=count;main.dataset.total=state.catalog.length;}
 const link=$('#archive-count');if(link)link.textContent=count;
}
function render(){
 renderedRevision=revision;
 route=readRoute();renderSidebar();
 $('#main-content').innerHTML=route.view==='home'?homeView():route.view==='topic'?topicView():route.view==='books'?booksView():route.view==='reading-list'?readingListView():route.view==='completed'?completedView():understandingView();
 document.title=(route.view==='topic'?scopeTitle(route.topic,route.subtopic):route.view==='books'?'All books':route.view==='reading-list'?'Reading list':route.view==='completed'?'Books completed':route.view==='understanding'?'My understanding':'The Library')+' · Atlas OS';
 restorePreviews($('#main-content'));updateShelf();saveFeedback();replaceIcons();
}
function rerenderPreservingScroll(){rememberRoute();render();restoreRoute();}
function modalHeader(eyebrow,title,subtitle=''){return `<div class="dialog-head"><div class="grow"><div class="eyebrow">${esc(eyebrow)}</div><h2 id="modal-title">${esc(title)}</h2>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div><button class="icon-btn" data-action="close-modal" aria-label="Close dialog" autofocus>${icon('close')}</button></div>`;}
function showModal(html,context){
 const modal=$('#modal');if(!modal.open){modalReturnFocus=document.activeElement;modalRevision=revision;}
 modalContext=context;modal.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0;restorePreviews(modal);saveFeedback();
}
function openNotes(id,{editPages=false,added=false}={}){
 const b=getBook(id);if(!b)return;const p=progress(id);
 const fields=NOTE_FIELDS.map(([f,label])=>{
 const prompts={takeaway:'The most important idea I want to remember…',notes:'Useful ideas, examples, evidence, and page or chapter references. Separate the author’s claim from your reaction.',questions:'What do I disagree with? What is missing, uncertain, or dependent on context?',application:'What will I apply, test, explain differently, or keep in mind?'};
 return `<div class="field"><label for="note-${f}">${esc(label)}</label><textarea id="note-${f}" data-book-note="${id}" data-field="${f}" rows="${f==='notes'?6:f==='takeaway'?2:3}" style="${f==='takeaway'?'min-height:85px':''}" placeholder="${esc(prompts[f])}">${esc(p[f])}</textarea></div>`;
 });
 const where=topicById(b.topic)?b.subtopic+' · '+subById(b.topic,b.subtopic).title:b.topic==='reference'?'Reference':'To place · subject unconfirmed';
 showModal(`${modalHeader('Book notes',b.title,b.author)}<div class="dialog-body">
 ${fields[0]}${fields[1]}
 <details class="details-block" ${p.questions||p.application?'open':''}><summary>Question it & put it to use</summary>${fields[2]}${fields[3]}</details>
 <button class="btn" data-action="practise-book" data-id="${id}">Practise explaining this · 60 seconds</button>
 <details id="notes-pages" class="details-block" ${editPages||added?'open':''}><summary>Reading progress · ${pageInfo(b).pages?'Edit pages':'Set page count'}</summary>${readingFields(b)}</details>
 <div class="notes-hint">${esc(where)}</div>${overviewHTML(b)}<div class="row wrap">${listToggle(b)}</div><div class="note-status"><div class="field"><label for="note-status">Reading status</label><select id="note-status" data-book-status="${id}">${Object.entries(STATUS).map(([s,l])=>`<option value="${s}" ${p.status===s?'selected':''}>${s==='unread'&&(p.startedAt||state.reading.pagesRead[id])?'Paused':l}</option>`).join('')}</select></div><div class="field" id="completed-date-field" ${p.status==='done'?'':'hidden'}><label for="note-finished">Date completed</label><input id="note-finished" type="date" data-finished-date="${id}" value="${esc((p.completedAt||'').slice(0,10))}"></div></div>
 <div class="dialog-bottom"><div><span class="save-state">All changes saved on this browser</span><br><button class="back-link" style="font-size:11px" data-action="edit-book" data-id="${id}">Edit title or placement</button></div><div class="row wrap"><button class="btn" data-action="copy-book" data-id="${id}">${icon('copy')}Copy notes</button><button class="btn primary" data-action="close-modal">Done</button></div></div></div>`,{type:'book',id});
 if(editPages){
  const dialog=$('#modal'),head=dialog.querySelector('.dialog-head');
  dialog.scrollTop=$('#notes-pages').getBoundingClientRect().top-head.getBoundingClientRect().bottom-8;
  $('#reading-total').focus({preventScroll:true});
 }

}
// Commit a valid page edit on all normal exits. A blank page is never page zero.
function saveNotePages(explicit=false){
 if(!explicit&&!notePagesDirty())return true;
 const form=$('#reading-progress-form'),id=form.dataset.id,b=getBook(id);
 if(!b)return false;
 if(!form.checkValidity()){
  $('#notes-pages').open=true;form.reportValidity();return false;
 }
 const total=$('#reading-total'),field=$('#reading-current'),pages=total.value?Number(total.value):null;
 const value=Number(field.value);
 captureGoalDate($('#reading-deadline'));
 if(explicit||total.value!==total.defaultValue)state.reading.pageCounts[id]=pages;
 if(!field.disabled){
  Reading.logProgress(state.reading,id,value,localDate());
  if(value>0&&progress(id).status==='unread'){
   const p=ensureProgress(id);p.status='reading';p.startedAt=p.startedAt||now();p.updatedAt=now();
   $('#note-status').value='reading';
  }
 }
 if(total.value!==total.defaultValue||field.value!==field.defaultValue)clearDraft(id);
 total.defaultValue=total.value;field.defaultValue=field.value;
 form.querySelector('[data-action=undo-page-edit]').hidden=true;
 $('#reading-pages-status').textContent='';
 const saved=persist();
 if(explicit){
  openNotes(id,{editPages:true});
  $('#reading-pages-status').textContent=saved?'Pages saved. Section targets updated.':'Not saved. Export a backup.';
 }
 return true;
}
function closeLibraryDialog(){if(saveNotePages())$('#modal').close();}
function metadataSubOptions(tid,selected){
 if(['reference','unassigned'].includes(tid))return `<option value="${tid}">${tid==='reference'?'Reference':'To place'}</option>`;
 return (topicById(tid)?.subtopics||[]).map(s=>`<option value="${s.id}" ${s.id===selected?'selected':''}>${s.id} · ${esc(s.title)}</option>`).join('')+'<option value="__new__">+ Create a subtopic</option>';
}
function openBookEditor(id=null,tid='1',sid='all'){
 const b=id?getBook(id):null;if(id&&!b)return;
 tid=b?.topic||tid||'1';if(!topicById(tid)&&!['reference','unassigned'].includes(tid))tid='1';sid=b?.subtopic||sid;
 if(sid==='all')sid=topicById(tid)?.subtopics[0].id||tid;
 showModal(`${modalHeader(b?'Catalogue details':'Grow your library',b?'Edit book':'Add a book','Every book has one primary topic and subtopic.')}<div class="dialog-body"><form id="book-editor-form"><input type="hidden" name="book-id" value="${esc(b?.id||'')}"><div class="field"><label for="edit-title">Book title</label><input type="text" id="edit-title" name="title" required maxlength="400" value="${esc(b?.title||'')}" placeholder="Title"></div><div class="field"><label for="edit-author">Author <span class="muted">· optional</span></label><input type="text" id="edit-author" name="author" maxlength="400" value="${esc(b?.author||'')}" placeholder="Author or editor"></div><div class="field"><label for="edit-overview">Overview <span class="muted">· optional</span></label><textarea id="edit-overview" name="overview" rows="3" maxlength="500" placeholder="What is this book about?">${esc(b?bookOverview(b):'')}</textarea></div><div class="form-grid"><div class="field"><label for="edit-topic">Primary topic</label><select id="edit-topic" name="topic">${topicOptions(tid,null)}</select></div><div class="field"><label for="edit-subtopic">Subtopic</label><select id="edit-subtopic" name="subtopic">${metadataSubOptions(tid,sid)}</select></div></div><div class="field" id="new-subtopic-field" hidden><label for="edit-new-subtopic">New subtopic name</label><input id="edit-new-subtopic" name="new-subtopic" maxlength="160" placeholder="A specific subject within this topic"></div>${!b?`<div class="field"><label for="edit-initial-status">Reading status</label><select id="edit-initial-status" name="initial-status">${Object.entries(STATUS).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div><div class="field"><label for="edit-initial-notes">Initial notes <span class="muted">· optional</span></label><textarea id="edit-initial-notes" name="initial-notes" rows="3" placeholder="Why I picked this book; what I hope to learn…"></textarea></div>`:''}<p class="notes-hint">${b?'Existing notes and reading progress stay attached to this book, even when you move it.':'New books are saved in this browser and included in your backups. You can continue taking notes immediately.'}</p><div class="dialog-bottom"><div class="row wrap"><button type="button" class="btn quiet" data-action="${b?'notes':'close-modal'}" ${b?`data-id="${b.id}"`:''}>Cancel</button>${b?.id.startsWith('custom-')?`<button type="button" class="btn danger" data-action="delete-book" data-id="${b.id}">Remove book</button>`:''}</div><button type="submit" class="btn primary">${b?'Save changes':'Add book'} ${icon('check')}</button></div></form></div>`,{type:'catalog',id});
}
function getTheme(){try{return ['system','light','dark'].includes(localStorage.getItem(THEME_KEY))?localStorage.getItem(THEME_KEY):'system';}catch(e){return themeMode||'system';}}
let themeMode='system';
function applyTheme(mode,write=false){
 themeMode=mode;const dark=mode==='dark'||(mode==='system'&&matchMedia('(prefers-color-scheme:dark)').matches);
 document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.dataset.atlasTheme=dark?'dark':'light';document.querySelector('meta[name=theme-color]').content=dark?'#1c1a2b':'#efeae3';
 if(write)try{localStorage.setItem(THEME_KEY,mode);}catch(e){toast('Appearance changed for this tab. Browser storage is unavailable.');}
}
// Settings: appearance, sync, reminders, backup and restore on the shared Settings page.
function settingsHTML(){
 const theme=getTheme();pendingImport=null;
 const localFile=location.protocol==='file:';
 return window.SuiteSettings.html({
  sync:true,
  reminders:true,
  customize:`<label class="field-label" for="theme-select" style="width:100%">Appearance</label><select id="theme-select">${[['system','Follow system'],['light','Light'],['dark','Dark']].map(([v,l])=>`<option value="${v}" ${theme===v?'selected':''}>${l}</option>`).join('')}</select><label class="row" style="width:100%;margin-top:6px"><input type="checkbox" id="library-hide-streaks" ${window.AtlasStreak?.hidden()?'checked':''}>Hide streak counts across Atlas</label>`,
  backup:`<button type="button" data-action="export-backup">${icon('download')}Download JSON backup</button><button type="button" data-action="export-notebook">${icon('note')}Export notebook</button><p class="suite-settings-fine" id="last-backup-label">${state.lastBackupAt?'Last backup requested: '+esc(prettyDate(state.lastBackupAt)):'No backup downloaded from this browser yet.'}</p>${rawAtBoot&&blocked?'<button type="button" data-action="export-recovery">Download unreadable data for recovery</button>':''}<div style="width:100%;margin-top:8px"><label for="import-file" class="field-label">Restore a Library backup</label><p class="suite-settings-fine">You review the backup before anything changes. Restoring replaces this dashboard’s records; it does not merge devices. Download a current backup first.</p><input type="file" id="import-file" class="file-input" accept=".json,application/json"><div id="import-feedback" aria-live="polite"></div></div><p class="suite-settings-fine">Backups include your catalogue, check-offs, book notes, page counts, pages read, daily reading logs, reading deadlines, section priorities, learning focus, synthesis drafts and saved understandings. A Markdown notebook is readable, not restorable.</p>`,
  app:`<p class="suite-settings-fine"><strong>Saved on this browser.</strong> ${localFile?'You are using a local HTML file. Keep using the same file and browser, and export before moving or renaming it. A hosted copy is easier to use on an iPhone.':'Keep using this page in the same browser, or connect Cloud sync on each device to share saved records.'} Clearing site data or using private browsing can remove saved records.</p><p class="suite-settings-fine">No accounts, analytics or connected AI services are included. Your reading records stay here unless you connect encrypted Atlas Cloud sync. If you link completion-aware reminders, only whether you logged reading today is shared with your reminder service. Do not place private client information in this notebook.</p><p class="suite-settings-fine">The starting catalogue includes 129 books from your photographs and one digital book, across 14 learning topics, a travel reference and one title awaiting placement. Use “Edit title or placement” in book notes to correct details without losing your work. Classification is a filing choice, not validation of a book’s claims; treat tax editions as dated references.</p>`
 },{app:'The Library',titles:{customize:'Appearance',app:'About your Library'},notes:{sync:'Sync saved reading records across your devices. Unlogged page entries stay on this device.',customize:'Uses the same light, dark or system setting as your other Atlas dashboards.',app:'Where your notes live and what the starting catalogue holds.'}});
}
if(window.SuiteSettings)window.SuiteSettings.useSheet(settingsHTML);
function downloadFile(name,content,type='text/plain;charset=utf-8'){
 const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function dateSlug(){return new Date().toISOString().slice(0,10);}
function exportBackup(){
 state.lastBackupAt=now();persist();
 const payload={app:APP,schemaVersion:1,exportedAt:now(),data:state};
 downloadFile(`the-library-backup-${dateSlug()}.json`,JSON.stringify(payload,null,2),'application/json');
 const label=$('#last-backup-label');if(label)label.textContent='Last backup requested: '+prettyDate(state.lastBackupAt);toast('Backup download started. Keep the JSON file somewhere safe.');
}
function bookMarkdown(b){const p=progress(b.id);let result=`## ${b.title}\n${b.author?'\n'+b.author+'\n':''}\nStatus: ${STATUS[p.status]}${p.completedAt?' · Completed '+prettyDate(p.completedAt):''}\n`;const page=pageInfo(b).pages;if(page)result+=`\nPages: ${page} · Read: ${p.status==='done'?page:Math.min(page,state.reading.pagesRead[b.id]||0)}\n`;for(const [f,label] of NOTE_FIELDS){if(p[f]?.trim())result+=`\n### ${label}\n${p[f]}\n`;}return result;}
function topicMarkdown(k){
 const [tid,sid]=k.split(':'),s=synthesis(k);let out=`# ${scopeTitle(tid,sid)}\n\n${sid==='all'?'Whole topic':'Subtopic '+sid} · ${topicById(tid).title}\n\nExported ${prettyDate(now())}\n`;
 if(s.question?.trim())out+=`\n## My guiding question\n${s.question}\n`;
 if(s.published)out+=`\n## My saved understanding\n${s.published.text}\n\nSaved ${prettyDate(s.published.at)}\n`;
 if(s.summary?.trim()&&s.summary!==s.published?.text)out+=`\n## Working synthesis draft\n${s.summary}\n`;
 for(const [f,label] of [['patterns','Recurring ideas'],['tensions','Disagreements and limits'],['application','What changes for me']])if(s[f]?.trim())out+=`\n## ${label}\n${s[f]}\n`;
 if(sid==='all'){const children=snapshots().filter(([key])=>key.startsWith(tid+':')&&!key.endsWith(':all'));if(children.length)out+='\n# Saved subtopic understandings\n'+children.map(([key,syn])=>`\n## ${scopeTitle(...key.split(':'))}\n${syn.published.text}\n`).join('');}
 out+='\n# Book notes\n';const books=booksIn(tid,sid);for(const b of books)if(hasNotes(b.id))out+='\n'+bookMarkdown(b)+'\n---\n';
 if(!books.some(b=>hasNotes(b.id)))out+='\nNo book notes recorded yet.\n';
 return out;
}
function allNotebook(){
 let out=`# The Library — my learning notebook\n\nExported ${prettyDate(now())}. A readable export; use JSON backups to restore the dashboard.\n\n`;
 for(const t of TOPICS){out+=`\n# ${t.id}. ${t.title}\n`;for(const sub of t.subtopics){out+=`\n## ${sub.id} · ${sub.title}\n`;for(const b of booksIn(t.id,sub.id))out+=`\n${bookMarkdown(b)}\n`;}
 for(const [k,s] of Object.entries(state.syntheses).filter(([key])=>key.startsWith(t.id+':'))){out+=`\n## Synthesis: ${scopeTitle(...k.split(':'))}\n`;for(const field of SYN_FIELDS)if(s[field]?.trim())out+=`\n### ${field==='summary'?'Working understanding':field}\n${s[field]}\n`;if(s.published)out+=`\n### Saved understanding\n${s.published.text}\n`;if(s.history?.length)out+='\n### Earlier versions\n'+s.history.map(h=>`\n${prettyDate(h.at)}\n${h.text}\n`).join('');}
 }
 out+='\n# Reference & to place\n';state.catalog.filter(b=>['reference','unassigned'].includes(b.topic)).forEach(b=>out+='\n'+bookMarkdown(b));return out;
}
function synthesisPrompt(k){
 const [tid,sid]=k.split(':');
 return `Help me distill my understanding of “${scopeTitle(tid,sid)}”.\n\nUse ONLY the notes and reflections below. Do not assume I read every book, do not invent agreement between authors, and do not add facts that are missing. My notes may mix authors’ claims with my own reactions; keep that distinction and any uncertainty visible.\n\nWrite a proposed synthesis of about 100–150 words, in clear language, covering the central idea, why it matters, and the most important limitation. Do not rank or endorse political actors, policies, or choices. Do not force a definitive conclusion when the notes are thin or contradictory; instead say what remains unresolved. This is a draft for me to review and rewrite, not a verified expert conclusion.\n\nMY SOURCE MATERIAL\n\n${topicMarkdown(k)}`;
}
async function copyText(content,label='Text'){
 try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(content);toast(label+' copied.');return;}
 catch(e){
  const target=document.createElement('textarea');target.value=content;target.style.cssText='position:fixed;left:-9999px;top:0;';const host=$('#modal').open?$('#modal'):document.body;host.appendChild(target);target.focus();target.select();let ok=false;try{ok=document.execCommand('copy');}catch(err){}target.remove();
  if(ok){toast(label+' copied.');return;}
 }
 showModal(`${modalHeader('Copy or save',label)}<div class="dialog-body"><p class="notes-hint">Your browser could not copy automatically. Select the text and copy it, or download a text file.</p><textarea id="manual-copy" class="manual-copy" readonly aria-label="Text to copy">${esc(content)}</textarea><div class="dialog-bottom"><button class="btn" data-action="select-copy-text">Select all text</button><button class="btn primary" data-action="download-copy-text">${icon('download')}Download text</button></div></div>`,{type:'copy',text:content});
}
async function previewImport(file){
 pendingImport=null;const feedback=$('#import-feedback');if(!file||!feedback)return;
 try{
  if(file.size>12*1024*1024)throw new Error('This file is too large. Choose a Library JSON backup under 12 MB.');
  const parsed=JSON.parse(await file.text());
  if(parsed.app!==APP||parsed.schemaVersion!==1)throw new Error('This file is not a compatible Library JSON backup. Nothing has changed.');
  const data=normalizeState(parsed.data);pendingImport=data;const s=statsFrom(data),under=Object.values(data.syntheses).filter(x=>x.published?.text).length;
  feedback.innerHTML=`<div class="transfer-preview"><h3>Review this backup</h3><p>${esc(file.name)}<br>${data.catalog.length} books · ${s.done} completed · ${s.notes} with notes · ${under} saved understandings · ${Object.keys(data.reading.goals).length} reading goals</p><p><strong>This replaces your current data.</strong> A copy of this browser’s current records will download first. Keep both backups before closing this page.</p><button class="btn danger" data-action="confirm-import">Back up current & replace</button><button class="btn quiet" data-action="cancel-import">Cancel</button></div>`;
 }catch(e){feedback.innerHTML=`<p class="error-text">${esc(e instanceof SyntaxError?'This file is not valid JSON. Nothing has changed.':e.message)}</p>`;}
}
function statsFrom(data){let done=0,notes=0;for(const b of data.catalog){const p=data.progress[b.id];if(p?.status==='done')done++;if(p&&NOTE_FIELDS.some(([f])=>p[f]?.trim()))notes++;}return {done,notes};}
function confirmImport(){
 if(!pendingImport)return;
 if(!window.confirm('Replace this browser’s Library data with the selected backup? A backup of the current data will download before replacement. This is not a merge.'))return;
 const replacement=clone(pendingImport),before={app:APP,schemaVersion:1,exportedAt:now(),data:state};
 downloadFile(`the-library-before-restore-${Date.now()}.json`,JSON.stringify(before,null,2),'application/json');
 if(blocked&&rawAtBoot)downloadFile(`the-library-unreadable-recovery-${Date.now()}.txt`,rawAtBoot);
 try{localStorage.setItem(KEY,JSON.stringify(replacement));}
 catch(e){$('#import-feedback').innerHTML='<p class="error-text">The browser could not save the restored backup. Current records have not been replaced. Free up storage or use another browser.</p>';return;}
 pageDrafts.clear();storeDrafts();pendingBookUndo=null;document.getElementById('library-undo')?.remove();state=replacement;tileView.open.clear();tileView.expanded.clear();TOPICS=withCustomTopics(state.customSubtopics);blocked=false;conflict=false;storageError='';rawAtBoot=JSON.stringify(state);pendingImport=null;$('#modal').close();rerenderPreservingScroll();toast('Backup restored. Your books, notes, and understandings are ready.');
}
function publishSynthesis(k){
 if(!validScope(k))return;const s=ensureSynthesis(k);
 if(!s.summary.trim()){toast('Write your understanding first. A few clear sentences are enough.');$('#syn-summary')?.focus();return;}
 if(s.published?.text===s.summary){toast('This version is already in My understanding.');return;}
 if(s.published){s.history=s.history||[];s.history.push(clone(s.published));s.history=s.history.slice(-10);}
 s.published={text:s.summary,at:now()};s.updatedAt=now();const saved=persist();if(saved)window.dispatchEvent?.(new CustomEvent('library:idea-saved',{detail:{key:k,title:scopeTitle(...k.split(':'))||''}}));
 if($('#synthesis-badge')){$('#synthesis-badge').textContent='Saved understanding';$('#synthesis-badge').className='pill distilled';}
 if($('#synthesis-history'))$('#synthesis-history').innerHTML=historyHTML(k);
 renderSidebar();toast(saved?'Understanding saved. Find it in My understanding.':'Understanding retained in this tab only. Export a backup now.');
}
function restoreVersion(k,version){
 const s=ensureSynthesis(k),snap=version==='latest'?s.published:s.history?.[Number(version)];if(!snap)return;
 // A deliberate version restore alters only the draft; the latest published summary remains intact.
 if(s.summary?.trim()&&s.summary!==snap.text&&!window.confirm('Replace the current working draft with this saved version? Your saved understanding and version history will remain unchanged.'))return;
 s.summary=snap.text;s.updatedAt=now();persist();rerenderPreservingScroll();toast('Version restored as your working draft.');
}
function removeCustomBook(id){
 const book=getBook(id);if(!book||!id.startsWith('custom-')||blocked||conflict)return;
 const before=clone(state),index=state.catalog.findIndex(b=>b.id===id),daily={};
 for(const [day,rows]of Object.entries(state.reading.daily||{}))if(Object.hasOwn(rows,id))daily[day]=rows[id];
 const snapshot={id,book:clone(book),index,listIndex:listIds().indexOf(id),progress:state.progress[id]?clone(state.progress[id]):undefined,pageCount:state.reading.pageCounts[id],pagesRead:state.reading.pagesRead[id],daily};
 if(snapshot.listIndex>=0)state.reading.list.splice(snapshot.listIndex,1);
 state.catalog=state.catalog.filter(b=>b.id!==id);delete state.progress[id];delete state.reading.pageCounts[id];delete state.reading.pagesRead[id];for(const rows of Object.values(state.reading.daily||{}))delete rows[id];
 if(!persist()){state=before;toast('Book could not be removed. Your saved records are kept.');return;}
 clearDraft(id);pendingBookUndo=snapshot;$('#modal').close();showBookUndo();
}
function undoBookRemoval(){
 const snap=pendingBookUndo;if(!snap||blocked||conflict)return;if(getBook(snap.id)){toast('This book already exists. Undo did not overwrite it.');return;}
 const before=clone(state);state.catalog.splice(Math.min(snap.index,state.catalog.length),0,clone(snap.book));
 if(snap.listIndex>=0)state.reading.list.splice(snap.listIndex,0,snap.id);
 if(snap.progress!==undefined)state.progress[snap.id]=clone(snap.progress);
 if(snap.pageCount!==undefined)state.reading.pageCounts[snap.id]=snap.pageCount;
 if(snap.pagesRead!==undefined)state.reading.pagesRead[snap.id]=snap.pagesRead;
 for(const [day,value]of Object.entries(snap.daily)){state.reading.daily[day]??={};state.reading.daily[day][snap.id]=value;}
 if(!persist()){state=before;toast('Restore could not be saved. Undo is still available.');return;}
 pendingBookUndo=null;document.getElementById('library-undo')?.remove();rerenderPreservingScroll();toast('Book restored with its notes and reading progress.');
}
function showBookUndo(){
 document.getElementById('library-undo')?.remove();if(!pendingBookUndo)return;
 const bar=document.createElement('div');bar.id='library-undo';bar.className='library-undo';bar.setAttribute('role','status');
 const message=document.createElement('span');message.textContent='Removed “'+pendingBookUndo.book.title+'”.';
 const undo=document.createElement('button');undo.type='button';undo.className='btn accent';undo.textContent='Undo';undo.onclick=undoBookRemoval;
 const dismiss=document.createElement('button');dismiss.type='button';dismiss.className='icon-btn';dismiss.textContent='×';dismiss.setAttribute('aria-label','Dismiss book removal undo');dismiss.onclick=()=>{pendingBookUndo=null;bar.remove();};bar.append(message,undo,dismiss);document.body.append(bar);
}
function routeAfterEdit(id){
 if(route.view!=='books'){rerenderPreservingScroll();return;}
 const row=id&&document.querySelector(`[data-book-row="${id}"]`);
 const b=row&&getBook(id);
 if(b&&filteredBooks().includes(b)){
  const expanded=row.open?row.id:'';
  row.outerHTML=catalogueRow(b);
  const details=expanded&&document.getElementById(expanded);
  if(details)details.open=true;
  restorePreviews($('#book-results'));
  refreshDailyProgress();
 }else{
  rememberRoute();$('#book-results').innerHTML=bookResults();restorePreviews($('#book-results'));restoreRoute();
 }
 $('#list-link').innerHTML=listLink();updateShelf();renderedRevision=revision;
}
function toggleCompletion(id,done){
 if(!getBook(id))return;
 const previous=progress(id).beforeComplete;
 setStatus(id,done?'done':['reading','skipped'].includes(previous)?previous:'unread');
 routeAfterEdit(id);
 document.querySelector(`[data-book-row="${id}"] > summary, [data-complete="${id}"]`)?.focus({preventScroll:true});
}
function saveList(ids,message,showList=false){
 state.reading.list=ids;ui.anchor='';
 const saved=persist();
 toast(saved?message:'List changes are in this tab only. Export a backup.',saved&&showList);
}
function changeList(el,id){
 if(!getBook(id))return;
 const ids=listIds(),remove=ids.includes(id);
 const quickAdd=!remove&&route.view==='books'&&!el.closest('dialog');
 const feedback=remove?'Removed from reading list.':progress(id).status==='skipped'?'Added as skipped. Choose Include in goal to count its pages.':quickAdd?'Added to reading list':'Added to your reading list.';
 saveList(remove?ids.filter(x=>x!==id):[...ids,id],feedback,quickAdd);
 if(el.closest('dialog')){
  el.outerHTML=listToggle(getBook(id));
  $('#modal .list-toggle')?.focus({preventScroll:true});
 }else if(route.view==='books'&&ui.status!=='listed'){
  el.outerHTML=el.classList.contains('tile-bookmark')?quickListButton(getBook(id)):listToggle(getBook(id));
  $('#list-link').innerHTML=listLink();
  document.querySelector(`[data-action="list-toggle"][data-id="${id}"]`)?.focus({preventScroll:true});
 }else routeAfterEdit();
}
const activeList=()=>listIds().filter(key=>!['done','skipped'].includes(progress(key).status));
function pickPosition(id){
 const b=getBook(id),active=activeList();if(!b||!active.includes(id))return;
 showModal(`${modalHeader('Reading order',b.title)}<div class="dialog-body"><form id="list-position-form" data-id="${id}">
 <div class="field"><label for="list-position">Position in reading list</label>
 <select id="list-position">${active.map((key,i)=>`<option value="${i+1}" ${key===id?'selected':''}>${i+1} · ${key===id?'Current position':esc(getBook(key).title)}</option>`).join('')}</select></div>
 <div class="dialog-bottom"><button type="button" class="btn quiet" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">Move book</button></div>
 </form></div>`,{type:'position',id});
}
function moveListBook(id,rank){
 const active=activeList();
 if(!active.includes(id)||!Number.isInteger(rank)||rank<1||rank>active.length)return;
 const step=rank-active.indexOf(id)-1;if(!step)return;
 const moved=Reading.movePriority(active,id,rank),slots=new Set(active);
 let i=0;
 saveList(listIds().map(key=>slots.has(key)?moved[i++]:key),'Moved to position '+rank+'.');
 routeAfterEdit();
 const row=document.querySelector(`[data-list-book="${id}"]`);
 if(Math.abs(step)===1&&row.querySelector('.plan-order [data-step]')){
  row.querySelector('.plan-order').hidden=false;row.querySelector('.plan-more').setAttribute('aria-expanded','true');
 }
 (row.querySelector(`[data-step="${step}"]:enabled`)||row.querySelector('.plan-rank')||row.querySelector('.plan-more'))?.focus({preventScroll:true});
 row.scrollIntoView({block:'nearest'});
}
function updateSchedule(el){
 const r=listPlan();if(!r.scheduled||r.complete)return;
 $('.plan-schedule').outerHTML=planSchedule(r);
 const key=el.dataset.action==='plan-unit'?`[data-unit="${ui.unit}"]`:`[aria-label="${el.getAttribute('aria-label')}"]:enabled`;
 ($('.plan-schedule '+key)||$('.plan-schedule [aria-pressed="true"]'))?.focus({preventScroll:true});
}

document.addEventListener('click',async event=>{
 const el=event.target.closest('[data-action]');if(!el)return;
 const a=el.dataset.action,id=el.dataset.id,key=el.dataset.key;
 if(a==='book-layout'){
  tileView.compact=el.dataset.mode==='compact';
  try{localStorage.setItem(LAYOUT_KEY,el.dataset.mode);}catch{/* Still switch the current view. */}
  if(tileView.compact)for(const name of tileView.open){
   tileView.expanded.add(name);
   document.querySelector(`.tile-peek[data-id="${name}"]`)?.setAttribute('aria-expanded','true');
  }
  $('#book-results').dataset.layout=el.dataset.mode;
  for(const btn of document.querySelectorAll('.tile-switch button'))btn.setAttribute('aria-pressed',String(btn===el));
 }else if(a==='tile-details'||a==='tile-peek')toggleTile(el,id);
 else if(a==='list-toggle')changeList(el,id);
 else if(a==='plan-more'){
  const panel=document.getElementById(el.getAttribute('aria-controls'));
  panel.hidden=!panel.hidden;el.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden)panel.scrollIntoView({block:'nearest'});
 }
 else if(a==='list-move')moveListBook(id,activeList().indexOf(id)+1+Number(el.dataset.step));
 else if(a==='pick-position')pickPosition(id);
 else if(a==='list-goal')openListGoal();
 else if(a==='clear-list-goal'){
  delete state.reading.readBy;ui.anchor='';const saved=persist();$('#modal').close();
  toast(saved?'Goal cleared. Your list and progress are kept.':'Not saved. Export a backup.');
 }
 else if(a==='plan-days'){
  const field=$('#list-read-by');field.value=Reading.dateAt(Reading.dayNumber(localDate())+Number(el.dataset.days)-1);
  $('#plan-preview').innerHTML=goalPreview(field.value);
 }
 else if(a==='plan-unit'){ui.unit=el.dataset.unit;ui.anchor='';updateSchedule(el);}
 else if(a==='plan-step'){ui.anchor=el.dataset.date;updateSchedule(el);}
 else if(a==='list-log')openListLog(id);
 else if(a==='list-finish'){
  setStatus(id,'done');routeAfterEdit();
  toast(storageError||conflict?'Not saved. Export a backup.':'Book completed. Edit it in Books completed.');
 }
 else if(a==='reset-completed'){ui.finishedQ='';ui.finishedTopic='all';render();}
 else if(a==='choose-goal'&&['finish','understand','apply'].includes(el.dataset.goal)&&!state.goal){state.goal=el.dataset.goal;if(persist()){render();toast('Your reading aim is saved.');}}
 else if(a==='edit-priorities')openPriorities();
 else if(a==='reset-priorities'&&modalContext?.type==='priorities'){modalContext.order=seed.topics.map(t=>t.id);$('#priority-list').innerHTML=priorityRows(modalContext.order);$('#priority-feedback').textContent='Original order restored in this preview. Save to apply.';}
 else if(a==='settings')window.SuiteSettings?.open();
 else if(a==='close-modal')closeLibraryDialog();
 else if(a==='notes')openNotes(id);
 else if(a==='edit-today')openToday(id);
 else if(a==='page-progress'){openNotes(id,{editPages:true});}
 else if(a==='clear-reading-goal'){if(validScope(key)){delete state.reading.goals[key];persist();render();toast('Reading goal cleared. Your page progress is kept.');}}
 else if(a==='new-book')openBookEditor(null,el.dataset.topic||'1',el.dataset.subtopic||'all');
 else if(a==='edit-book'){if(saveNotePages())openBookEditor(id);}
 else if(a==='delete-book')removeCustomBook(id);
 else if(a==='undo-page-edit'){
  const total=$('#reading-total'),field=$('#reading-current');
  total.value=total.defaultValue;field.value=field.defaultValue;field.max=total.value||100000;
  el.hidden=true;$('#reading-pages-status').textContent='Page changes discarded.';saveFeedback();
 }
 else if(a==='discard-preview'){
  const form=el.closest('[data-progress-form]'),field=form.querySelector('[data-progress-page]');
  previewProgress(form,field.defaultValue);field.focus({preventScroll:true});
 }
 else if(a==='add-pages'){const form=el.closest('[data-progress-form]'),field=form?.querySelector('[data-progress-page]');if(field)previewProgress(form,Math.min(Number(field.max),Number(field.value||0)+Number(el.dataset.pages)));}
 else if(a==='log-focus-progress')openFocusProgress(el.dataset.topic,el.dataset.subtopic);
 else if(a==='skip-book'||a==='include-book'){
  const skip=a==='skip-book',saved=setStatus(id,skip?'skipped':'unread');routeAfterEdit(id);
  toast(!saved?'Not saved. Export a backup.':skip?'Excluded from goals. Your notes and pages are kept.':'Book included again. Your daily target is updated.');
 }
 else if(a==='stop-reading')openStopReading(id);
 else if(a==='pause-book'||a==='reset-book')stopReading(id,a==='reset-book');
 else if(a==='reopen-book')toggleCompletion(id,false);
 else if(a==='start-reading'){
  const saved=setStatus(id,'reading');routeAfterEdit(id);
  toast(saved?'Marked as reading.':'Not saved. Export a backup.');
 }
 else if(a==='browse-topics'){$('#topic-grid-section')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});$('#topic-grid-section .topic-card')?.focus({preventScroll:true});}
 else if(a==='set-focus'){
  const f={topic:el.dataset.topic,subtopic:el.dataset.subtopic};
  if(validScope(scopeKey(f.topic,f.subtopic))){state.focus=f;persist();rerenderPreservingScroll();toast('Your learning focus is set. Find it on the Topics page.');}
 }
 else if(a==='reset-filters'){ui.q='';ui.status='all';ui.topic='all';render();}
 else if(a==='publish-synthesis')publishSynthesis(key);
 else if(a==='copy-prompt'){if(validScope(key))await copyText(synthesisPrompt(key),'Synthesis prompt');}
 else if(a==='practise-book'||a==='practise-understanding'){
  const book=a==='practise-book',idea=book?progress(id).takeaway:synthesis(key)?.published?.text;
  if(!idea?.trim()){toast('Add a takeaway first, then practise explaining it.');$('#note-takeaway')?.focus();return;}
  if(book&&!saveNotePages())return;
  if(!persist()){toast('Save your notes on this browser before opening Communicator.');return;}
  location.href='communication-trainer.html#'+(book?'library-book=':'library-understanding=')+encodeURIComponent(book?id:key);
 }
 else if(a==='copy-book'){const b=getBook(id);if(b)await copyText(bookMarkdown(b),'Book notes');}
 else if(a==='export-topic'){if(validScope(key)){downloadFile(`library-topic-${key.replace(':','-')}-${dateSlug()}.md`,topicMarkdown(key),'text/markdown;charset=utf-8');toast('Topic notebook download started.');}}
 else if(a==='export-backup')exportBackup();
 else if(a==='export-notebook'){downloadFile(`the-library-notebook-${dateSlug()}.md`,allNotebook(),'text/markdown;charset=utf-8');toast('Readable notebook download started.');}
 else if(a==='export-understandings'){
  const list=snapshots();if(!list.length){toast('Save an understanding before exporting.');return;}
  const content='# My understanding\n\n'+list.map(([k,s])=>`## ${scopeTitle(...k.split(':'))}\n\n${s.published.text}\n\nSaved ${prettyDate(s.published.at)}\n`).join('\n---\n\n');
  downloadFile(`my-understanding-${dateSlug()}.md`,content,'text/markdown;charset=utf-8');toast('Understanding collection download started.');
 }
 else if(a==='confirm-import')confirmImport();
 else if(a==='cancel-import'){pendingImport=null;$('#import-feedback').innerHTML='';$('#import-file').value='';}
 else if(a==='export-recovery')downloadFile(`library-recovery-${Date.now()}.txt`,rawAtBoot);
 else if(a==='restore-version')restoreVersion(key,el.dataset.version);
 else if(a==='select-copy-text'){$('#manual-copy').focus();$('#manual-copy').select();}
 else if(a==='download-copy-text'&&modalContext?.type==='copy')downloadFile(`library-synthesis-prompt-${dateSlug()}.txt`,modalContext.text);
 else if(a==='print')window.print();
});
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.matches?.('[data-progress-slider],[data-progress-page]')){previewProgress(el.closest('[data-progress-form]'),el.value);}
 else if(el.id==='reading-deadline'){saveGoalDate(el);}
 else if(el.id==='reading-total'||el.id==='reading-current'){
  if(el.id==='reading-total')$('#reading-current').max=Number(el.value)>0?el.value:100000;
  $('#reading-progress-form [data-action=undo-page-edit]').hidden=!notePagesDirty();
  $('#reading-pages-status').textContent=notePagesDirty()?'Pending · Save pages or tap Done.':'';
  saveFeedback();
 }
 else if(el.id==='edit-title'){el.setCustomValidity('');}
 else if(el.id==='list-read-by')$('#plan-preview').innerHTML=goalPreview(el.value);
 else if(el.id==='completed-search'){ui.finishedQ=el.value;$('#completed-results').innerHTML=completedResults();}
 else if(el.id==='library-search'){ui.q=el.value;$('#book-results').innerHTML=bookResults();restorePreviews($('#book-results'));}
 else if(el.id==='understanding-search'){ui.understandingQ=el.value;$('#understanding-results').innerHTML=understandingResults();}
 else if(el.dataset.bookNote){const id=el.dataset.bookNote,f=el.dataset.field;if(!getBook(id)||!NOTE_FIELDS.some(([name])=>name===f))return;const p=ensureProgress(id);p[f]=el.value;p.updatedAt=now();persist();}
 else if(el.dataset.syn){const k=el.dataset.syn,f=el.dataset.field;if(!validScope(k)||!SYN_FIELDS.includes(f))return;const s=ensureSynthesis(k);s[f]=el.value;s.updatedAt=now();persist();
  if(f==='summary'){const n=words(s.summary),counter=$('#summary-word-count');if(counter){counter.textContent=`${n} words · aim for 150`;counter.classList.toggle('over',n>150);}const badge=$('#synthesis-badge');if(badge){const same=s.published?.text===s.summary;badge.textContent=same?'Saved understanding':'Working draft';badge.className='pill '+(same?'distilled':'');}}
 }
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.dataset.priorityTopic&&modalContext?.type==='priorities'){modalContext.order=Reading.movePriority(modalContext.order,el.dataset.priorityTopic,Number(el.value));$('#priority-list').innerHTML=priorityRows(modalContext.order);$('#priority-'+el.dataset.priorityTopic)?.focus({preventScroll:true});$('#priority-feedback').textContent='Order updated in this preview. Save to apply.';}
 else if(el.id==='progress-book-select'){openFocusProgress(el.dataset.topic,el.dataset.subtopic,el.value);$('#progress-book-select')?.focus();}
 else if(el.id==='reading-deadline'){saveGoalDate(el);}
 else if(el.dataset.complete)toggleCompletion(el.dataset.complete,el.checked);
 else if(el.dataset.bookStatus){
  const next=el.value;
  if(!saveNotePages()){el.value=progress(el.dataset.bookStatus).status;return;}
  el.value=next;setStatus(el.dataset.bookStatus,next);$('#completed-date-field').hidden=el.value!=='done';$('#note-finished').value=(progress(el.dataset.bookStatus).completedAt||'').slice(0,10);const current=$('#reading-current');if(current){$('#reading-progress-form .reading-caption').textContent=progressCaption(el.value);current.disabled=el.value==='done';current.value=el.value==='done'?(pageInfo(getBook(el.dataset.bookStatus)).pages||0):(state.reading.pagesRead[el.dataset.bookStatus]||0);current.defaultValue=current.value;saveFeedback();}}
 else if(el.dataset.finishedDate){const p=ensureProgress(el.dataset.finishedDate);if(p.status==='done'){p.completedAt=el.value;p.updatedAt=now();persist();}}
 else if(el.id==='scope-select'){navigate(scopeRoute(route.topic,el.value,route.tab));}
 else if(el.id==='completed-topic'){ui.finishedTopic=el.value;$('#completed-results').innerHTML=completedResults();}
 else if(el.id==='library-topic-filter'){ui.topic=el.value;$('#book-results').innerHTML=bookResults();restorePreviews($('#book-results'));}
 else if(el.id==='library-status-filter'){ui.status=el.value;$('#book-results').innerHTML=bookResults();restorePreviews($('#book-results'));}
 else if(el.id==='understanding-topic-filter'){ui.understandingTopic=el.value;$('#understanding-results').innerHTML=understandingResults();}
 else if(el.id==='edit-topic'){$('#edit-subtopic').innerHTML=metadataSubOptions(el.value,'');$('#new-subtopic-field').hidden=true;$('#edit-new-subtopic').required=false;}
 else if(el.id==='edit-subtopic'){const fresh=el.value==='__new__';$('#new-subtopic-field').hidden=!fresh;$('#edit-new-subtopic').required=fresh;if(fresh)$('#edit-new-subtopic').focus();}
 else if(el.id==='theme-select')applyTheme(el.value,true);
 else if(el.id==='library-hide-streaks'){if(!window.AtlasStreak?.setHidden(el.checked))el.checked=window.AtlasStreak?.hidden()||false;}
 else if(el.id==='import-file')previewImport(el.files?.[0]);
});
document.addEventListener('submit',event=>{
 if(event.target.id==='list-position-form'){
  event.preventDefault();const id=event.target.dataset.id,rank=Number($('#list-position').value);
  $('#modal').close();moveListBook(id,rank);return;
 }
 if(event.target.id==='list-goal-form'){
  event.preventDefault();const field=$('#list-read-by');field.min=localDate();
  if(!field.reportValidity()||Reading.dayNumber(field.value)===null)return;
  state.reading.readBy=field.value;ui.unit='day';ui.anchor='';
  const saved=persist();$('#modal').close();toast(saved?'Reading goal saved.':'Not saved. Export a backup.');return;
 }
 if(event.target.id==='priority-form'&&modalContext?.type==='priorities'){event.preventDefault();state.topicOrder=[...modalContext.order];const saved=persist();$('#modal').close();rerenderPreservingScroll();toast(saved?'Section priorities saved.':'Priorities are in this tab only. Export a backup.');return;}

 if(event.target.dataset.progressForm){
  event.preventDefault();const form=event.target,id=form.dataset.progressForm,b=getBook(id);if(!b||!form.reportValidity()||progress(id).status==='done')return;
  const value=Number(new FormData(form).get('current')),total=pageInfo(b).pages;if(!Reading.validProgress(value,total))return;
  captureGoalDate($('#reading-deadline'));
  const previous=state.reading.pagesRead[id]||0;clearDraft(id);
  Reading.logProgress(state.reading,id,value,localDate());const p=ensureProgress(id);if(value>0&&p.status==='unread'){p.status='reading';p.startedAt=p.startedAt||now();}p.updatedAt=now();
  const saved=persist(),place=form.dataset.place,strip=$('.continue-strip'),x=strip?.scrollLeft||0;
  if(saved&&value>previous)window.dispatchEvent?.(new CustomEvent('library:pages-logged',{detail:{id,from:previous,to:value,total:total||0}}));
  if(place==='list'){
   ui.anchor='';$('#modal').close();
   toast(saved?(value===total?'Last page reached. Tap Complete to finish the book.':value>previous?pageLabel(value-previous)+' logged.':'Page reached updated.'):'Not saved. Export a backup.');
   return;
  }
  routeAfterEdit(id);if($('.continue-strip'))$('.continue-strip').scrollLeft=x;
  const active=document.querySelector(`[data-progress-form="${id}"][data-place="${place}"]`);
  if(active){const disclosure=active.closest('details');if(disclosure)disclosure.open=true;active.querySelector('[data-progress-page]').defaultValue=value;previewProgress(active,value,false);active.querySelector('[data-progress-feedback]').textContent=saved?(value>previous?number(value-previous)+' pages closer to finishing. '+number(total-value)+' pages remaining.':value<previous?'Page corrected to '+number(value)+'.':'Already saved at page '+number(value)+'.'):'Not saved — export a backup.';active.querySelector('[type="submit"]').focus({preventScroll:true});}
  refreshGoalPreview();refreshDailyProgress();return;
 }

 if(event.target.id==='reading-today-form'){
  event.preventDefault();const form=event.target,id=form.dataset.id,b=getBook(id);if(!b||!form.reportValidity())return;
  if(form.dataset.date!==localDate()){openToday(id);toast('A new day has started. Check today’s pages before saving.');return;}
  const value=Number(new FormData(form).get('today')),maximum=progress(id).status==='done'?(pageInfo(b).pages||0):(state.reading.pagesRead[id]||0);
  if(!Number.isInteger(value)||value<0||value>maximum)return;
  state.reading.daily??={};state.reading.daily[localDate()]??={};state.reading.daily[localDate()][id]=value;
  const saved=persist();$('#modal').close();toast(saved?'Today’s reading updated.':'Not saved — export a backup.');return;
 }
 if(event.target.id==='reading-goal-form'){
  event.preventDefault();const form=event.target,key=form.dataset.key,date=new FormData(form).get('deadline');
  if(!form.reportValidity()||!validScope(key)||Reading.dayNumber(date)===null||date<localDate())return;
  state.reading.goals[key]=date;const saved=persist();render();toast(saved?'Reading goal saved. Your daily target follows your remaining pages.':'Goal is in this tab only. Export a backup.');return;
 }
 if(event.target.id==='reading-progress-form'){event.preventDefault();saveNotePages(true);return;}
 if(event.target.id!=='book-editor-form')return;event.preventDefault();
 const form=event.target;if(!form.reportValidity())return;const data=new FormData(form),title=String(data.get('title')).trim(),author=String(data.get('author')||'').trim(),tid=String(data.get('topic')),id=String(data.get('book-id')||'');let sid=String(data.get('subtopic'));
 if(!title){$('#edit-title').setCustomValidity('Enter a book title.');$('#edit-title').reportValidity();return;}
 if(sid==='__new__'&&topicById(tid)){
  const name=String(data.get('new-subtopic')||'').trim();if(!name){$('#edit-new-subtopic').focus();return;}
  const existing=topicById(tid).subtopics.find(sub=>sub.title.toLocaleLowerCase()===name.toLocaleLowerCase());
  if(existing)sid=existing.id;
  else {sid=tid+'X'+Date.now().toString(36);state.customSubtopics.push({topic:tid,id:sid,title:name});TOPICS=withCustomTopics(state.customSubtopics);}
 }
 if(!((topicById(tid)&&subById(tid,sid))||(['reference','unassigned'].includes(tid)&&tid===sid)))return;
 const overview=String(data.get('overview')||'').trim().slice(0,500);
 if(id){const b=getBook(id);if(!b)return;
  const oldDefault=catalogueOverview(b);
  Object.assign(b,{title,author,topic:tid,subtopic:sid});
  // The prefilled description is never copied into storage on a routine edit.
  if(overview&&overview!==oldDefault&&overview!==catalogueOverview(b))b.overview=overview;
  else delete b.overview;
  persist();openNotes(id);toast('Book details updated. Your notes are preserved.');}
 else{const newid='custom-'+(globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2,10)}`);state.catalog.push({id:newid,title,author,topic:tid,subtopic:sid,...(overview?{overview}:{})});const p=ensureProgress(newid);p.notes=String(data.get('initial-notes')||'');p.updatedAt=now();setStatus(newid,Object.hasOwn(STATUS,data.get('initial-status'))?data.get('initial-status'):'unread');persist();openNotes(newid,{added:true});toast('Book added to your library.');}
});
$('#modal').addEventListener('cancel',event=>{if(!saveNotePages())event.preventDefault();});
$('#modal').addEventListener('close',()=>{const edited=modalContext?.id;
 modalContext=null;pendingImport=null;
 if(modalRevision!==revision&&renderedRevision!==revision)routeAfterEdit(edited);
 announceFinish();
 if(modalReturnFocus?.isConnected)modalReturnFocus.focus({preventScroll:true});else if(modalReturnFocus?.dataset?.action){const match=[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===modalReturnFocus.dataset.action&&el.dataset.id===modalReturnFocus.dataset.id&&el.getClientRects().length);match?.focus({preventScroll:true});}});
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const r=$('#modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeLibraryDialog();}});
document.addEventListener('click',event=>{const a=event.target.closest?.('a[href^="#"]');if((a&&a.hash!==location.hash)||event.target.closest?.('#atlas-page-navigation button,#atlas-page-menu [data-page-key]'))rememberRoute();},true);
window.addEventListener('scroll',()=>{if(restoringRoute||routeKey()!==routeKey(readRoute()))return;const key=routeKey(),saved=routePlaces.get(key)||{open:[]};saved.y=window.scrollY;routePlaces.set(key,saved);},{passive:true});
if(window.history&&'scrollRestoration' in window.history)window.history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{
 if($('#toast .toast-list'))$('#toast').hidden=true;
 if(readRoute().view==='completed'){ui.finishedQ='';ui.finishedTopic='all';routePlaces.delete('#completed');}
 const serial=++routeRestoreSerial;restoringRoute=true;if($('#modal').open)closeLibraryDialog();render();const saved=routePlaces.get(routeKey());restoreRoute(saved);
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(serial!==routeRestoreSerial)return;restoringRoute=false;});else restoringRoute=false;
});
window.addEventListener('storage',event=>{
 if(event.key===THEME_KEY){applyTheme(getTheme());const select=$('#theme-select');if(select)select.value=getTheme();return;}
 if(event.key!==KEY)return;
 // Prevent a stale tab from overwriting another tab's notes. User can export each version before restoring.
 if(event.newValue!==JSON.stringify(state)){conflict=true;saveFeedback();}
});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(getTheme()==='system')applyTheme('system');});
window.addEventListener('beforeunload',event=>{if(storageError||conflict||blocked||notePagesDirty()){event.preventDefault();event.returnValue='Your changes are not saved. Export a backup before leaving.';}});
// Public hooks are intentionally read-only and limited to metadata for diagnostics.
Object.defineProperty(window,'LibraryInfo',{value:Object.freeze({version:'1.10.0',schemaVersion:1,storageKey:KEY,seedBooks:seed.books.length,topics:TOPICS.length}),writable:false});
// Read-only view of the shelf for the Daylight look (shared/library-daylight.js). Copies only; it never writes.
Object.defineProperty(window,'LibraryShelf',{value:Object.freeze({
 books(scope){
  const r=scope||readRoute(),row=b=>{const p=progress(b.id),pages=pageInfo(b).pages||0,status=p.status||'unread';return {id:b.id,title:b.title,author:b.author||'',topic:b.topic,topicShort:topicById(b.topic)?.short||'',status,pages,read:status==='done'?pages:Math.min(pages||100000,state.reading.pagesRead[b.id]||0),completedAt:p.completedAt||'',takeaway:(p.takeaway||'').trim().slice(0,280)};};
  if(r.view==='topic')return booksIn(r.topic,r.subtopic).map(row);
  if(r.view==='reading-list')return listIds().map(getBook).filter(Boolean).map(row);
  if(r.view==='understanding')return [];
  const done=state.catalog.filter(b=>progress(b.id).status==='done').sort((a,b)=>(progress(a.id).completedAt||'').localeCompare(progress(b.id).completedAt||''));
  return [...done,...state.catalog.filter(b=>progress(b.id).status==='reading')].map(row);
 },
 ideas(){return snapshots().map(([k])=>{const [tid,sid]=k.split(':');return {key:k,topic:tid,title:scopeTitle(tid,sid)||''};}).reverse();},
 topicIndex(id){const i=TOPICS.findIndex(t=>t.id===id);return i<0?TOPICS.length:i;}
}),writable:false});
let dailyDisplayDate=localDate();
function refreshReadingDay(){
 if(document.hidden)return;
 const today=localDate();
 if(today!==dailyDisplayDate){
  dailyDisplayDate=today;ui.anchor='';
  if(route.view==='reading-list')rerenderPreservingScroll();
  if($('#list-read-by')){$('#list-read-by').min=today;$('#plan-preview').innerHTML=goalPreview($('#list-read-by').value);}
 }
 refreshGoalPreview();refreshDailyProgress();
}
window.setInterval?.(()=>{if(localDate()!==dailyDisplayDate)refreshReadingDay();},60000);
window.addEventListener('pageshow',refreshReadingDay);
document.addEventListener('visibilitychange',refreshReadingDay);
applyTheme(getTheme());replaceIcons();render();
})();


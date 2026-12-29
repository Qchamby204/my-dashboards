/* Suite settings: one Settings page per app for sync, widgets, reminders, editing, backup and reset.
   This file only places controls. It never reads or writes app records.

   An app renders its own Settings page (or lets this file show one as a sheet) using
   SuiteSettings.html(). Shared panels such as Cloud sync and Reminders register with place()
   and move into the matching [data-suite-slot] whenever that page is on screen; otherwise they
   wait, hidden, in a parking element. Apps that redraw their page simply render the slots again. */
(()=>{
 'use strict';
 if(window.SuiteSettings)return;
 const root=document.documentElement;
 const ORDER=['sync','widgets','reminders','customize','backup','app','reset'];
 const GROUPS={
  sync:['Sync','Keep this device in step with your other devices.'],
  widgets:['Widgets','Put this app on your Home Screen.'],
  reminders:['Reminders','Scheduled nudges on your phone.'],
  customize:['Customize','Change what this app tracks and how.'],
  backup:['Backup and restore','Save a copy of your records, or bring one back.'],
  app:['App','Check for a newer version of this app.'],
  reset:['Reset','Clear this app’s records on this device. Your other apps are not touched.']
 };
 const gearPath='M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z M19.4 13.5a7.7 7.7 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.6 7.6 0 0 0 7 6.5l-2.4-1-2 3.5 2 1.5a7.7 7.7 0 0 0 0 3l-2 1.5 2 3.5 2.4-1a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.4 1 2-3.5Z';
 const placed=new Map();let parking=null,host=null,sheet=null,sheetBuild=null,queued=false,attention=false,pending=null;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const appName=()=>root.dataset.suiteName||document.querySelector('.appbar-title,h1')?.textContent?.trim()||document.title;

 /* Markup for a Settings page. sections maps a group key to inner HTML (string) or true for an
    empty group that shared panels will fill. Groups without content stay hidden. */
 function html(sections={},options={}){
  const head=options.head===false?'':'<header class="suite-settings-head"><div><p class="suite-settings-app">'+esc(options.app||appName())+'</p><h1 class="suite-settings-title" id="suite-settings-title" tabindex="-1">Settings</h1></div>'+(options.done===false?'':'<button type="button" class="suite-settings-done" data-suite-settings-close>Done</button>')+'</header>';
  let body='';
  for(const key of ORDER){
   const content=sections[key];if(content===undefined||content===false)continue;
   const [title,note]=GROUPS[key],custom=options.notes?.[key];
   body+='<section class="suite-settings-group" data-suite-group="'+key+'"'+(key==='reset'?' data-suite-danger':'')+' aria-labelledby="suite-group-'+key+'"><h2 id="suite-group-'+key+'">'+esc(options.titles?.[key]||title)+'</h2><p class="suite-settings-note">'+esc(custom||note)+'</p><div class="suite-settings-body">'+(content===true?'':content)+'</div><div class="suite-settings-slot" data-suite-slot="'+key+'"></div></section>';
  }
  return '<div class="suite-settings-page" data-suite-settings-page>'+head+body+'</div>';
 }

 function ensureParking(){
  if(parking?.isConnected)return parking;
  parking=document.createElement('div');parking.id='suite-settings-parking';parking.hidden=true;parking.setAttribute('aria-hidden','true');
  (document.body||root).append(parking);return parking;
 }
 /* Register a shared panel for a group. The same node is moved, never copied, so its
    listeners and typed values survive. */
 function place(key,node){if(!GROUPS[key]||!node)return;const list=placed.get(key)||[];if(!list.includes(node))list.push(node);placed.set(key,list);adopt();}
 function adopt(){
  queued=false;
  for(const [key,nodes] of placed){
   const slot=document.querySelector('[data-suite-slot="'+key+'"]:not(#suite-settings-parking *)');
   const target=slot||ensureParking();
   for(const node of nodes)if(node.parentElement!==target)target.append(node);
  }
  for(const group of document.querySelectorAll('[data-suite-group]')){
   const filled=[...group.querySelectorAll(':scope>.suite-settings-body>*,:scope>.suite-settings-slot>*')].some(n=>!n.hidden);
   if(group.hidden===filled)group.hidden=!filled;
  }
  for(const gear of document.querySelectorAll('.suite-settings-gear'))gear.classList.toggle('suite-settings-attention',attention);
  if(pending&&document.querySelector('[data-suite-settings-page]')){const key=pending;pending=null;reveal(key);}
 }
 function schedule(){if(!queued){queued=true;queueMicrotask(adopt);}}

 function reveal(key){
  const page=document.querySelector('[data-suite-settings-page]');if(!page)return;
  const group=key&&page.querySelector('[data-suite-group="'+key+'"]');
  if(group){const details=group.querySelector('details');if(details)details.open=true;group.scrollIntoView?.({block:'start',behavior:'instant'});(group.querySelector('summary,button,a,input')||group).focus?.({preventScroll:true});}
  else page.querySelector('.suite-settings-title')?.focus({preventScroll:true});
 }
 /* An app with its own Settings view registers open and close. Otherwise a sheet is used. */
 function register(api){host=api||null;}
 function useSheet(build){sheetBuild=build;}
 function open(key){
  pending=key||null;
  if(host?.open){host.open(key);adopt();if(key)reveal(key);pending=null;return;}
  if(!sheetBuild)return;
  if(!sheet){
   sheet=document.createElement('dialog');sheet.id='suite-settings-sheet';sheet.className='suite-settings-sheet';sheet.setAttribute('aria-labelledby','suite-settings-title');
   // Shown without the modal top layer, so each app's own confirm boxes and toasts can sit above it.
   sheet.addEventListener('close',()=>{root.classList.remove('suite-settings-sheet-open');document.querySelector('.suite-settings-gear')?.focus({preventScroll:true});});
   sheet.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();sheet.close();}});
   document.body.append(sheet);
  }
  sheet.innerHTML='';const content=sheetBuild();if(typeof content==='string')sheet.innerHTML=content;else if(content)sheet.append(content);
  if(!sheet.open)sheet.show();root.classList.add('suite-settings-sheet-open');sheet.scrollTop=0;adopt();
  if(!key)sheet.querySelector('.suite-settings-title')?.focus({preventScroll:true});
 }
 function close(){if(host?.close){host.close();return;}if(sheet?.open)sheet.close();}
 function isOpen(){return host?.isOpen?!!host.isOpen():!!sheet?.open;}

 /* The same gear in every app. */
 function gear(){
  const b=document.createElement('button');b.type='button';b.className='suite-settings-gear';b.dataset.suiteSettingsOpen='';
  b.setAttribute('aria-label','Settings');b.title='Settings';
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="'+gearPath+'"/></svg>';
  b.classList.toggle('suite-settings-attention',attention);return b;
 }
 function gearHTML(){return gear().outerHTML;}
 function setAttention(on){attention=!!on;schedule();}

 document.addEventListener('click',event=>{
  const t=event.target;if(!t?.closest)return;
  const opener=t.closest('[data-suite-settings-open],[data-atlas-cloud-open]');
  if(opener){event.preventDefault();open(opener.hasAttribute('data-atlas-cloud-open')?'sync':opener.dataset.suiteSettingsOpen||'');return;}
  if(t.closest('[data-suite-settings-close]')){event.preventDefault();close();}
 });
 const start=()=>{ensureParking();new MutationObserver(records=>{if(records.some(r=>r.target!==parking&&!parking?.contains(r.target)&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))schedule();}).observe(document.body,{childList:true,subtree:true});adopt();};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});

 window.SuiteSettings=Object.freeze({html,place,adopt,open,close,isOpen,register,useSheet,gear,gearHTML,attention:setAttention,groups:ORDER.slice()});
})();

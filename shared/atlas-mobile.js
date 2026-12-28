/* Shared mobile behavior for the existing dashboards. No records or navigation change. */
(()=>{
  'use strict';
  const root=document.documentElement;
  const source=document.currentScript?.src;
  const trackedApps=new Set(['atlas-hub','atlas-os','atlas-connect','life-map','life-ledger','workout-forge','the-chef','the-aqueduct','the-hourglass','baby-brain','communication-trainer','prospecting-command-center','operations-cadence','the-herald','courier','crucible','neural-map','chambers-wealth-hq','review']);
  // Review telemetry uses this existing shared bootstrap, but only for the Atlas suite.
  // Dashboards deliberately excluded from suite-wide hooks remain untouched.
  if(source&&trackedApps.has(root.dataset.atlasApp)){
    const activity=document.createElement('script');activity.src=new URL('atlas-activity.js?v=1f3603b057c7',source).href;activity.defer=true;document.head.appendChild(activity);
  }
  const apps=new Set(['atlas-hub','atlas-os','atlas-connect','life-map','life-ledger','workout-forge','the-aqueduct','the-hourglass','baby-brain','communication-trainer','prospecting-command-center','operations-cadence','the-herald','courier','neural-map','chambers-wealth-hq','review']);
  if(!apps.has(root.dataset.atlasApp)||window.AtlasMobile)return;
  let viewport=document.querySelector('meta[name="viewport"]');
  if(!viewport){viewport=document.createElement('meta');viewport.name='viewport';document.head.appendChild(viewport);}
  viewport.content='width=device-width, initial-scale=1, viewport-fit=cover';
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('atlas-mobile.css?v=11d4b6af6521',source).href;document.head.appendChild(css);
  let queued=false,observer;const observed=new WeakSet();
  const height=el=>el?Math.ceil(el.getBoundingClientRect().height):0;
  const set=(name,value)=>{if(root.style.getPropertyValue(name)!==value)root.style.setProperty(name,value);};
  function insets(connection){
    if(!['life-ledger','communication-trainer','workout-forge','life-map','the-aqueduct'].includes(root.dataset.atlasApp))return;
    // Keep native env() values authoritative; this is conservative clearance for
    // an iPhone home-screen window when its reported safe area is temporarily zero.
    const phone=/iPhone/.test(window.navigator?.userAgent||'');
    const standalone=window.navigator?.standalone===true||window.matchMedia?.('(display-mode: standalone)').matches||window.matchMedia?.('(display-mode: fullscreen)').matches;
    const orientation=window.screen?.orientation?.type;
    const portrait=orientation?orientation.startsWith('portrait'):typeof window.orientation==='number'?Math.abs(window.orientation)!==90:window.innerHeight>=window.innerWidth;
    const guarded=phone&&standalone;
    set('--atlas-standalone-top',guarded&&portrait?'64px':'0px');
    set('--atlas-standalone-side',guarded&&!portrait?'64px':'0px');
    set('--atlas-standalone-bottom',guarded?(portrait?'34px':'21px'):'0px');
    const owner=connection?'connection':'app';if(root.dataset.atlasInsetOwner!==owner)root.dataset.atlasInsetOwner=owner;
  }
  function measure(){
    queued=false;
    const chrome=document.querySelector('.appbar'),connection=document.querySelector('.connected-toolbar');
    insets(connection);
    const bottom=document.querySelector('.atlas-page-shell,#atlas-page-navigation,.atlas-page-native')||document.querySelector(root.dataset.atlasApp==='courier'?'#player':'.tabbar');
    for(const el of [chrome,connection,bottom])if(el&&observer&&!observed.has(el)){observed.add(el);observer.observe(el);}
    set('--atlas-connection-h',height(connection)+'px');
    set('--atlas-top-h',height(connection)+height(chrome)+'px');
    // Floating navigation includes its inset gap and owns this clearance.
    // Two writers otherwise change page height on every clock refresh.
    if(!root.classList.contains('atlas-page-navigation'))set('--atlas-bottom-h',height(bottom)+'px');
    const visual=window.visualViewport;
    set('--atlas-visible-height',visual&&visual.scale===1?Math.round(visual.height)+'px':'100dvh');
    set('--atlas-visible-top',visual&&visual.scale===1?Math.round(visual.offsetTop)+'px':'0px');
    const bottomOffset=visual&&visual.scale===1?window.innerHeight-visual.height-visual.offsetTop:0;
    set('--atlas-bottom-offset',(Number.isFinite(bottomOffset)?Math.max(0,Math.round(bottomOffset)):0)+'px');
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(measure);}}
  function controls(){
    for(const el of document.querySelectorAll('div[onclick],span[onclick],td[onclick]')){
      if(el.querySelector('button,a[href],input,select,textarea,[contenteditable="true"]'))continue;
      if(el.classList.contains('tickbox')){el.setAttribute('role','checkbox');el.setAttribute('aria-checked',String(el.classList.contains('done')));}
      else if(!el.hasAttribute('role'))el.setAttribute('role','button');
      if(!el.hasAttribute('tabindex'))el.tabIndex=0;
      el.dataset.atlasKeyboard='true';
    }
    for(const table of document.querySelectorAll('table')){
      const parent=table.parentElement;if(!parent||parent.classList.contains('atlas-mobile-table')||['auto','scroll'].includes(getComputedStyle(parent).overflowX))continue;
      const wrap=document.createElement('div');wrap.className='atlas-mobile-table';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',table.caption?.textContent||'Scrollable table');
      parent.insertBefore(wrap,table);wrap.appendChild(table);
    }
    schedule();
  }
  function ready(){
    document.head.appendChild(css);
    root.classList.add('atlas-mobile');
    if(window.ResizeObserver)observer=new ResizeObserver(schedule);
    controls();measure();
    new MutationObserver(records=>{if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1)))controls();else schedule();}).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('orientationchange',schedule,{passive:true});
    window.addEventListener('pageshow',schedule);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
    window.visualViewport?.addEventListener('resize',schedule,{passive:true});
    window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
    document.addEventListener('change',schedule);
    document.addEventListener('click',e=>{if(e.target.closest('[data-atlas-keyboard]'))controls();});
    document.addEventListener('keydown',e=>{
      if(e.repeat||!['Enter',' '].includes(e.key)||e.target.matches('input,select,textarea,button,a,[contenteditable="true"]'))return;
      const el=e.target.closest('[data-atlas-keyboard]');if(!el||el.getAttribute('aria-disabled')==='true')return;
      e.preventDefault();el.click();controls();
    });
  }
  window.AtlasMobile=Object.freeze({measure});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

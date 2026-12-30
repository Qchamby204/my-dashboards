import {readFile,readdir} from 'node:fs/promises';
export async function connectedAssets(root){
  const assets={};
  const add=(path,body,type)=>assets[path]=[type.startsWith('text/css')?body.replaceAll('https://qchamby204.github.io/my-dashboards/shared/fonts/','/shared/fonts/'):body,type];
  add('/shared/atlas-regions.webp',(await readFile(new URL('shared/atlas-regions.webp',root))).toString('base64'),'image/webp');
  // Atlas map previews: one screenshot per suite dashboard.
  for(const name of (await readdir(new URL('shared/atlas-previews/',root))).filter(n=>n.endsWith('.webp')))add('/shared/atlas-previews/'+name,(await readFile(new URL('shared/atlas-previews/'+name,root))).toString('base64'),'image/webp');
  for(const weight of [400,600,700])add('/shared/fonts/figtree-'+weight+'.ttf',(await readFile(new URL('shared/fonts/figtree-'+weight+'.ttf',root))).toString('base64'),'font/ttf');
  for(const name of ['chakra-petch-500.ttf','chakra-petch-600.ttf','jetbrains-mono-var.ttf','hanken-grotesk-var.ttf'])add('/shared/fonts/'+name,(await readFile(new URL('shared/fonts/'+name,root))).toString('base64'),'font/ttf');
  for(const name of ['atlas-mobile.js','atlas-mobile.css','atlas-refinements.js','atlas-refinements.css']){
    const body=await readFile(new URL('shared/'+name,root),'utf8'),type=(/\.m?js$/.test(name))?'text/javascript; charset=utf-8':'text/css; charset=utf-8';
    add('/'+name,body,type);add('/shared/'+name,body,type);
  }
  for(const name of ['atlas-activity.js','core-app-finish.css','core-app-finish.js','suite-chrome.css','suite-chrome.js','suite-settings.css','suite-settings.js','suite-motion.css','suite-motion.js','dashboard-navigation.css','dashboard-navigation.js','atlas-chart.css','atlas-chart.js','atlas-daylight.css','atlas-daylight.js','atlas-vault.css','atlas-vault.js','atlas-vault-core.mjs','atlas-workflow-core.mjs','courier-lessons.mjs','hud-core.css','hud-core.js','accountability-core.js','atlas-activity-core.mjs','atlas-day-phase.mjs','atlas-streak.js','atlas-experience.js','atlas-theme.js','atlas-palette.css','atlas-neumorphism-compat.css','atlas-neumorphism.css','atlas-appearance.css','atlas-workflow.css','atlas-connect.css'])add('/shared/'+name,await readFile(new URL('shared/'+name,root),'utf8'),(/\.m?js$/.test(name))?'text/javascript; charset=utf-8':'text/css; charset=utf-8');
  add('/connected/bootstrap.js',await readFile(new URL('atlas/connected-bootstrap.js',root),'utf8'),'text/javascript; charset=utf-8');
  add('/connected/style.css',`.connected-toolbar{position:sticky;top:0;z-index:500;background:var(--bg,#151a24);color:var(--txt,var(--text,#e6ebf3));border-bottom:1px solid var(--border,#445069);padding:12px 20px;font:14px/1.5 system-ui;display:flex;gap:16px;align-items:center;flex-wrap:wrap}.connected-toolbar a,.connected-toolbar button{color:inherit;font:inherit;min-height:44px;display:inline-flex;align-items:center}.connected-toolbar button{background:transparent;border:1px solid currentColor;border-radius:8px;padding:6px 10px}.connected-toolbar [hidden]{display:none}.connected-toolbar p{margin:0;max-width:65ch}#connected-status{flex:1 1 260px}#connected-app[inert]{opacity:.35}#connected-discard{flex-basis:100%}#connected-app .header{position:relative}#connected-app{min-width:0}`,'text/css; charset=utf-8');
  for(const [kind,file] of [['life-map','atlas/life-map-legacy.html']]){
    let html=await readFile(new URL(file,root),'utf8');
    const matches=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    if(matches.length!==1)throw Error('Review connected script extraction for '+file);
    let script=matches.map(m=>m[1]).join('\n');
    const replace=(pattern,value)=>{if(!pattern.test(script))throw Error('Connected storage adapter no longer matches '+kind);script=script.replace(pattern,value);};
      replace(/var store=\(function\(\)\{[\s\S]*?\}\)\(\);/,"var store={get:k=>Promise.resolve(window.AtlasConnected.raw()),set:(k,v)=>window.AtlasConnected.save(JSON.parse(v))};");
      // Opening the restored interface must not seed or migrate saved records.
      const bootStart=script.indexOf('store.get(KEY).then(function(v){'),bootEnd=script.indexOf('/* Ask the browser',bootStart);
      if(bootStart<0||bootEnd<0)throw Error('Review original Life Map boot boundaries');
      script=script.slice(0,bootStart)+"store.get(KEY).then(function(v){var raw=JSON.parse(v);S=Object.assign({},raw,window.LifeMapRecords.validate(raw));render();});\n"+script.slice(bootEnd);
      script+="\nwindow.discardConnectedDraft=()=>{window.LifeMapWorkflow?.discardDraft();view.editor=null;};window.connectedDraftState=()=>window.LifeMapWorkflow?.snapshot()||S;window.acceptConnectedState=next=>{S=next;render();};window.connectedDraftOpen=()=>!!window.LifeMapWorkflow?.pending||!!view.editor||!!view.qa.txt.trim()||!!document.querySelector('#connected-app input:focus,#connected-app textarea:focus');\nstore.get(KEY).then(()=>{const id=new URL(location.href).searchParams.get('record'),p=S.projects.find(x=>x.id===id);if(p){view.editor=Object.assign({kind:'proj'},p);render();}});\n";
    // Compose private dashboard improvements over the unchanged legacy sources.
    script=script.replaceAll('href="index.html"','href="/"').replaceAll('href="life-ledger.html"','href="/workspace#ledger"').replaceAll('href="workout-forge.html"','href="https://qchamby204.github.io/my-dashboards/workout-forge.html"');
    if(kind==='life-map'){script=script.replaceAll('behavior:"smooth"','behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"');script+='\n'+(await readFile(new URL('atlas/life-map-records.mjs',root),'utf8')).replace('export function','function')+'\nwindow.LifeMapRecords={validate:validateLifeMapRecords};\n'+(await readFile(new URL('atlas/life-map-workflow-core.mjs',root),'utf8')).replace('export function','function')+'\n'+await readFile(new URL('atlas/life-map-dashboard.js',root),'utf8')+'\n'+await readFile(new URL('atlas/apple-calendar-client.js',root),'utf8')+'\n'+(await readFile(new URL('atlas/life-map-calendar-core.mjs',root),'utf8')).replace('export function','function')+'\n'+await readFile(new URL('atlas/life-map-day.js',root),'utf8')+'\n'+await readFile(new URL('atlas/life-map-interactions.js',root),'utf8')+'\n'+await readFile(new URL('shared/hud-core.js',root),'utf8')+'\n'+await readFile(new URL('atlas/life-map-hud.js',root),'utf8');add('/connected/life-map-hud.css',await readFile(new URL('atlas/life-map-hud.css',root),'utf8'),'text/css; charset=utf-8');add('/connected/life-map-day.css',await readFile(new URL('atlas/life-map-day.css',root),'utf8'),'text/css; charset=utf-8');add('/connected/life-map-dashboard.css',await readFile(new URL('atlas/life-map-dashboard.css',root),'utf8'),'text/css; charset=utf-8');}
    add('/connected/'+kind+'-main.js',script,'text/javascript; charset=utf-8');
    for(const match of matches)html=html.replace(match[0],'');
    html=html.replace(/<script type="module" src="shared\/(?:atlas-project-transfer|atlas-workflow)\.js(?:\?[^"]*)?"><\/script>/g,'');
    html=html.replaceAll('href="shared/','href="/shared/').replaceAll('src="shared/','src="/shared/').replaceAll('href="index.html"','href="/"');
    if(kind==='life-map')html=html.replace('</head>','<link rel="stylesheet" href="/connected/life-map-dashboard.css"><link rel="stylesheet" href="/connected/life-map-day.css"><link rel="stylesheet" href="/shared/hud-core.css"><link rel="stylesheet" href="/connected/life-map-hud.css"></head>');
    html=html.replace('</head>','<link rel="stylesheet" href="/connected/style.css"></head>');
    const bar=`<nav class="connected-toolbar" aria-label="Atlas connected app"><a href="/">← Atlas</a><a href="https://qchamby204.github.io/my-dashboards/the-herald.html">The Herald</a><p id="connected-status" role="status" aria-live="polite">Opening saved work…</p><a id="connected-import" href="/workspace#connect" hidden>Bring existing work</a><button id="connected-retry" hidden>Retry</button><button id="connected-download" hidden>Download draft</button><button id="connected-reload" hidden>Reload saved work</button><div id="connected-discard" hidden><p>Download your draft first if you want to keep it. Reloading replaces this tab's unsaved changes with saved work.</p><button id="connected-discard-confirm">Discard draft and reload</button><button id="connected-keep">Keep editing</button></div></nav>`;
    html=html.replace(/<body([^>]*)>/,`<body$1>${bar}<div id="connected-app" inert>`).replace('</body>',`</div><script src="/connected/bootstrap.js" data-kind="${kind}" defer></script></body>`);
    add('/apps/'+kind,html,'text/html; charset=utf-8');
  }
  return assets;
}


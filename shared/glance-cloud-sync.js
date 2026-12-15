(function(){
'use strict';
const RELAY='https://glance-sync-atlas.qchambers123018.chatgpt.site';
const kindByPath={'the-hourglass.html':'hourglass','life-ledger.html':'ledger','workout-forge.html':'forge'};
const kind=kindByPath[location.pathname.split('/').pop()];
const requiresClaim=kind==='ledger'||kind==='forge';
const dedicated=requiresClaim||kind==='hourglass';
const validKey=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const adapter=()=>window.storage&&typeof window.storage.get==='function'?'bridge':'browser';
const sourceSlot=()=>kind+'-source-'+adapter();
const db=()=>new Promise((resolve,reject)=>{
 const request=indexedDB.open('atlas-glance-pairing',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('device');
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
});
async function credential(write,value,slot='upload'){const d=await db();try{return await new Promise((resolve,reject)=>{
 const t=d.transaction('device',write?'readwrite':'readonly'),s=t.objectStore('device'),r=write?(value===null?s.delete(slot):s.put(value,slot)):s.get(slot);t.oncomplete=()=>resolve(r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);
})}finally{d.close()}}
const makeSource=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
const keysByKind={ledger:['lifeledger:v2','lifeledger:model:v1'],forge:['forge:sessions:v2']};
async function snapshot(k){
 if(k!=='hourglass'&&adapter()==='bridge'){
  // Use exactly the same storage interface as the dashboard. Never fall back to stale localStorage.
  const entries=await Promise.all(keysByKind[k].map(async key=>{const r=await window.storage.get(key);return [key,r?.value??null]}));
  const values=Object.fromEntries(entries);return GlanceSummary.snapshot(k,{getItem:key=>values[key]??null});
 }
 return GlanceSummary.snapshot(k,localStorage);
}
const delivered=new Map();let busy=false,lastTry=0,knownKey=null,timer,lastMessage='Not connected';
const show=message=>{lastMessage=message;const status=document.getElementById(kind?'glance-source-status':'sync-status');if(status)status.textContent=message};
function request(k,s,key,source,claim=false){
 const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'};
 if(validKey(source))headers['X-Glance-Source']=source;
 if(claim)headers['X-Glance-Claim']='1';
 return fetch(RELAY+'/v1/summary/'+k,{method:'PUT',mode:'cors',credentials:'omit',headers,body:JSON.stringify(s),cache:'no-store',keepalive:true});
}
async function sync(force=false){
 if(document.hidden&&!force||busy||!force&&Date.now()-lastTry<10000)return false;
 busy=true;lastTry=Date.now();
 try{
  const key=await credential(false);knownKey=validKey(key)?key:null;
  if(!knownKey){show('Not connected');return false}
  const k=kind||'hourglass';
  if(kind&&window.AtlasCloudSync?.ownsSummary()){show('Cloud sync controls this widget');return true}
  const source=dedicated?await credential(false,undefined,sourceSlot()):null;
  if(requiresClaim&&!validKey(source)){show('Choose this dashboard as your live source');return false}
  const s=await snapshot(k);if(!s){show('No saved records found in this dashboard');return false}
  const signature=JSON.stringify([s.date,s.data]);if(delivered.get(k)===signature)return true;
  const r=await request(k,s,key,source);
  if(r.status===409){const reason=await r.json().catch(()=>null);show(reason?.error==='Atlas cloud controls this summary'?'Cloud sync controls this widget':'Another dashboard instance is connected');return false}
  if(!r.ok)throw Error('Sync unavailable');
  delivered.set(k,signature);show('Connected · Updates automatically');return true;
 }catch{if(knownKey)show('Connection unavailable · Will retry');return false}finally{busy=false}
}
async function verify(key){if(!validKey(key))throw Error('Invalid upload key');const r=await fetch(RELAY+'/v1/summary/verify',{mode:'cors',credentials:'omit',headers:{Authorization:'Bearer '+key},cache:'no-store'});if(!r.ok)throw Error('Key not accepted')}
window.AtlasGlanceSync={
 async pair(key){await verify(key);await credential(true,key);knownKey=key;delivered.clear();return sync(true)},
 async existingKey(){const key=await credential(false);return validKey(key)?key:null},
 async preview(){return dedicated?await snapshot(kind):null},
 async claim(key){
  if(!dedicated)throw Error('Not a supported source');
  key=key||await credential(false);await verify(key);
  const s=await snapshot(kind);if(!s)throw Error('No saved records found. Open the dashboard containing your records.');
  const slot=sourceSlot(),source=makeSource();
  await credential(true,key);await credential(true,source,slot);
  knownKey=key;
  const r=await request(kind,s,key,source,true);
  if(!r.ok)throw Error('Could not connect this dashboard. Try again.');
  delivered.set(kind,JSON.stringify([s.date,s.data]));show('Connected · Updates automatically');return true;
 },
 async disconnect(){await credential(true,null);knownKey=null;delivered.clear();show('Not connected')},sync
};
function changed(){clearTimeout(timer);timer=setTimeout(()=>void sync(true),700)}
document.addEventListener('click',changed,true);document.addEventListener('change',changed,true);
document.addEventListener('visibilitychange',()=>{void sync(true)});
window.addEventListener('pagehide',()=>void sync(true));
window.addEventListener('pageshow',()=>void sync());window.addEventListener('storage',()=>void sync());window.addEventListener('online',()=>void sync(true));
setInterval(()=>void sync(),15000);void sync();

if(dedicated){
 const dialog=document.createElement('dialog');
 dialog.id='glance-source-dialog';
 dialog.style.cssText='box-sizing:border-box;width:min(440px,calc(100% - 32px));max-height:85dvh;overflow:auto;border:1px solid #756e68;border-radius:24px;padding:20px;background:#20263b;color:#f5f2e9;font:inherit';
 dialog.innerHTML='<form id="glance-source-form" style="display:grid;gap:12px"><h2 style="margin:0;font-size:22px">Glance widget</h2><p id="glance-source-preview" style="margin:0"></p><p id="glance-source-status" role="status" aria-live="polite" style="margin:0">'+lastMessage+'</p><label for="glance-source-key">Upload key (if not already connected)</label><input id="glance-source-key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" style="box-sizing:border-box;width:100%;min-height:44px;padding:10px;border-radius:14px;border:1px solid #827f8a;background:#141a2b;color:#f5f2e9;font:inherit"><p style="margin:0;font-size:14px">Use the existing upload key from Glance. Connecting this dashboard replaces its previous summary source, not its saved records.</p><button type="submit" style="min-height:44px;border:0;border-radius:24px;background:#d7ad78;color:#201a16;font:inherit;font-weight:700">Use this dashboard</button><button type="button" id="glance-source-close" style="min-height:44px;border:1px solid #827f8a;border-radius:24px;background:transparent;color:inherit;font:inherit">Close</button></form>';
 document.body.append(dialog);
 const form=dialog.querySelector('form'),input=dialog.querySelector('input'),preview=dialog.querySelector('#glance-source-preview'),submit=form.querySelector('[type=submit]');
 async function open(){
  dialog.showModal();show(lastMessage);submit.disabled=true;input.value='';preview.textContent='Checking saved records…';
  try{const s=await snapshot(kind);const existing=await credential(false);input.placeholder=validKey(existing)?'Existing key available':'Paste upload key';
   preview.textContent=s?(kind==='ledger'?s.data.done+' of '+s.data.total+' habits completed today':kind==='hourglass'?s.data.days[0].weeks+' weeks to horizon; '+s.data.marks.length+' upcoming anchors'+(s.data.marks[0]?' · Next: '+s.data.marks[0].label:''):s.data.count+' workouts this week'+(s.data.last?' · Last: '+s.data.last:'')):'No saved records found in this instance.';
   submit.disabled=!s;
  }catch{preview.textContent='Unable to read saved records.'}
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-glance-connect]'))void open()});
 dialog.querySelector('#glance-source-close').addEventListener('click',()=>dialog.close());
 form.addEventListener('submit',async e=>{e.preventDefault();submit.disabled=true;show('Connecting…');try{await window.AtlasGlanceSync.claim(input.value.trim());input.value='';show('Connected · Updates automatically')}catch(e){show(e.message||'Could not connect')}finally{submit.disabled=false}});
}
})();

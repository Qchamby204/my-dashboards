(function(){
'use strict';
// Fixed relay origin. Device keys are provided by the owner during pairing.
const RELAY='https://glance-sync-atlas.qchambers123018.chatgpt.site';
const kindByPath={'the-hourglass.html':'hourglass','life-ledger.html':'ledger','workout-forge.html':'forge'};
const kind=kindByPath[location.pathname.split('/').pop()];
const validKey=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const db=()=>new Promise((resolve,reject)=>{
 const request=indexedDB.open('atlas-glance-pairing',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('device');
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
});
async function credential(write,value){const d=await db();try{return await new Promise((resolve,reject)=>{
 const t=d.transaction('device',write?'readwrite':'readonly'),s=t.objectStore('device'),r=write?(value===null?s.delete('upload'):s.put(value,'upload')):s.get('upload');t.oncomplete=()=>resolve(r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);
})}finally{d.close()}}
const delivered=new Map();let busy=false,lastTry=0,knownKey=null,timer;
const show=(message)=>{const status=document.getElementById("sync-status");if(!kind&&status)status.textContent=message};
async function sync(force=false){
 if(document.hidden&&!force||busy||!force&&Date.now()-lastTry<10000)return false;
 busy=true;lastTry=Date.now();
 try{
  const key=await credential(false);knownKey=validKey(key)?key:null;if(!knownKey)return false;
  const kinds=kind?[kind]:['hourglass','ledger','forge'];
  for(const k of kinds){
   const s=GlanceSummary.snapshot(k,localStorage);if(!s)continue;
   const signature=JSON.stringify([s.date,s.data]);if(delivered.get(k)===signature)continue;
   const r=await fetch(RELAY+'/v1/summary/'+k,{method:'PUT',mode:'cors',credentials:'omit',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(s),cache:'no-store',keepalive:true});
   if(!r.ok)throw Error('Sync unavailable');
   delivered.set(k,signature);
  }
  show("Connected · Updates automatically");return true;
 }catch{if(knownKey)show("Connection unavailable · Will retry");return false}finally{busy=false}
}
window.AtlasGlanceSync={async pair(key){if(!validKey(key))throw Error('Invalid upload key');const r=await fetch(RELAY+'/v1/summary/verify',{mode:'cors',credentials:'omit',headers:{Authorization:'Bearer '+key},cache:'no-store'});if(!r.ok)throw Error('Key not accepted');await credential(true,key);knownKey=key;delivered.clear();return sync(true)},async disconnect(){await credential(true,null);knownKey=null;delivered.clear()},sync};
function flush(){
 if(!knownKey)return;
 for(const k of kind?[kind]:['hourglass','ledger','forge']){
  const s=GlanceSummary.snapshot(k,localStorage);if(!s||delivered.get(k)===JSON.stringify([s.date,s.data]))continue;
  void fetch(RELAY+'/v1/summary/'+k,{method:'PUT',mode:'cors',credentials:'omit',headers:{Authorization:'Bearer '+knownKey,'Content-Type':'application/json'},body:JSON.stringify(s),cache:'no-store',keepalive:true}).catch(()=>{});
 }
}
function changed(){clearTimeout(timer);timer=setTimeout(()=>void sync(true),700)}
document.addEventListener('click',changed,true);document.addEventListener('change',changed,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else void sync(true)});
window.addEventListener('pagehide',flush);
window.addEventListener('pageshow',()=>void sync());window.addEventListener('storage',()=>void sync());window.addEventListener('online',()=>void sync(true));
setInterval(()=>void sync(),15000);void sync();
})();

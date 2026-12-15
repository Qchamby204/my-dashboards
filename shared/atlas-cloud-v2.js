/* Atlas Cloud: encrypted, revision-checked records. No dependency, no Glance key access. */
(function(root){
'use strict';
const sets={
 hourglass:['hourglass:v1'],
 ledger:['lifeledger:v2','lifeledger:goals:v2','lifeledger:model:v1','lifeledger:metrics:v1','lifeledger:season:v1','lifeledger:drafts:v1'],
 forge:['forge:sessions:v2','forge:order:v1','forge:goals:v1','forge:season:v1','forge:progression-settings:v1','forge:swaps:v1']
};
const names={hourglass:'The Hourglass',ledger:'Life Ledger',forge:'Workout Forge'};
const endpoint='https://glance-sync-atlas.qchambers123018.chatgpt.site';
const MAX=1000000, enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const hex=v=>Array.from(v,x=>x.toString(16).padStart(2,'0')).join('');
function parseCode(s){
 const value=String(s).replace(/[\s\u200B-\u200D\u2060\uFEFF]/g,'');
 const m=/^ATLAS1:([a-f0-9]{64})\.([a-f0-9]{64})$/i.exec(value);
 if(m)return {access:m[1].toLowerCase(),secret:m[2].toLowerCase()};
 if(/^GLANCE/i.test(value))throw Error('This is a Glance widget code. Use the Atlas Cloud connection code instead.');
 if(!/^ATLAS1:/i.test(value))throw Error('The code must start with ATLAS1:. Copy it from the Atlas Cloud page.');
 if(value.length!==136)throw Error('Incomplete Atlas code: '+value.length+' of 136 characters received.');
 throw Error('Atlas code has an invalid character or separator. Copy the original code again.');
}
function clean(v,depth=0){if(depth>40)throw Error('Record is too complex.');if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){if(['__proto__','constructor','prototype','password','token','apikey','accesstoken','refreshtoken','secret','privatekey','authorization','credentials'].includes((['__proto__','constructor','prototype'].includes(k)?k:k.toLowerCase().replace(/[^a-z0-9]/g,''))))throw Error('Record contains a credential or unsafe property.');clean(x,depth+1)}}
function validate(kind,data){
 const keys=sets[kind];if(!keys||!object(data)||Object.keys(data).sort().join('|')!==keys.slice().sort().join('|'))throw Error('Invalid record keys.');
 for(const k of keys){const raw=data[k];if(raw===null)continue;if(typeof raw!=='string')throw Error('Invalid stored value.');const val=JSON.parse(raw);if(!val||typeof val!=='object')throw Error('Invalid record format: '+k);if(k==='hourglass:v1'&&!object(val))throw Error('Invalid Hourglass record.');if(['lifeledger:v2','forge:sessions:v2'].includes(k)&&!Array.isArray(val))throw Error('Invalid saved history.');clean(val)}
 if(enc.encode(JSON.stringify(data)).length>(kind==='ledger'?4000000:MAX))throw Error('Records exceed the cloud limit; local records are unchanged.');
 return Object.fromEntries(keys.map(k=>[k,data[k]]));
}
function capture(kind,storage){return validate(kind,Object.fromEntries(sets[kind].map(k=>[k,storage.getItem(k)])))}
async function fingerprint(kind,data){
 const normalized=validate(kind,data);
 if(kind==='ledger'&&normalized['lifeledger:drafts:v1']){
  const draft=JSON.parse(normalized['lifeledger:drafts:v1']);delete draft.selected;delete draft.mode;
  // View-only preferences do not cause an upload or conflict.
  normalized['lifeledger:drafts:v1']=JSON.stringify(draft);
 }
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify(normalized)))));
}
function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s)}
function unb64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function key(secret){return crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),x=>parseInt(x,16)),{name:'AES-GCM'},false,['encrypt','decrypt'])}
async function encrypt(kind,data,secret,revision){
 const iv=crypto.getRandomValues(new Uint8Array(12));let raw=enc.encode(JSON.stringify(validate(kind,data)));
 if(kind==='ledger'&&raw.length>100000&&typeof CompressionStream==='function'){
  const compressed=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  if(compressed.length<raw.length)raw=compressed;
 }
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('atlas-record-v1:'+kind+':'+(revision+1))},await key(secret),raw);
 const encoded=b64(new Uint8Array(ciphertext));if(encoded.length>1400000)throw Error('Records exceed the encrypted cloud limit; export a local backup. Nothing was replaced.');
 return {revision,iv:b64(iv),ciphertext:encoded};
}
async function decrypt(kind,row,secret){
 if(!Number.isSafeInteger(row.revision)||row.revision<1||!row.iv||!row.ciphertext)throw Error('Invalid cloud record.');
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(row.iv),additionalData:enc.encode('atlas-record-v1:'+kind+':'+row.revision)},await key(secret),unb64(row.ciphertext));
 let bytes=new Uint8Array(raw);
 if(kind==='ledger'&&bytes[0]===31&&bytes[1]===139){
  if(typeof DecompressionStream!=='function')throw Error('This browser cannot decompress the cloud backup.');
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(),parts=[];let size=0;
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>4000000){await reader.cancel();throw Error('Cloud backup exceeds the local record limit.');}parts.push(value)}
  bytes=new Uint8Array(await new Blob(parts).arrayBuffer());
 }
 return validate(kind,JSON.parse(dec.decode(bytes)));
}
function action(local,base,remote,remoteHash){
 if(!base)return remote.revision===0?'initialize':local===remoteHash?'link':'choose';
 if(remote.revision<base.revision)return 'conflict';
 if(remote.revision===base.revision&&remoteHash!==base.hash)return 'conflict';
 if(local===remoteHash)return 'link';
 if(remote.revision===base.revision)return 'upload';
 if(local===base.hash)return 'download';
 return 'conflict';
}
function writeVerified(storage,k,v){if(v===null)storage.removeItem(k);else storage.setItem(k,v);if(storage.getItem(k)!==v)throw Error('Local save did not verify.')}
function replaceLocal(kind,storage,expected,incoming,beforeWrite=()=>{}){
 const before=capture(kind,storage);if(JSON.stringify(before)!==JSON.stringify(validate(kind,expected)))throw Error('Local records changed; review again.');
 const next=validate(kind,incoming);const backup='atlas.cloud.backup.'+kind;
 // Abort if a complete recovery copy cannot be retained before any record writes.
 writeVerified(storage,backup,JSON.stringify({at:new Date().toISOString(),data:before}));
 // Verify again before writing: other tabs might have changed a record.
 if(JSON.stringify(capture(kind,storage))!==JSON.stringify(before))throw Error('Local records changed; review again.');
 beforeWrite();
 try{for(const k of sets[kind])writeVerified(storage,k,next[k]);}
 catch(err){for(const k of sets[kind])try{writeVerified(storage,k,before[k])}catch{}throw Error('Cloud import failed. Recovery copy retained; reload before editing.')}
 return next;
}
const core={sets,parseCode,validate,capture,fingerprint,encrypt,decrypt,action,replaceLocal};
if(typeof module==='object'&&module.exports){module.exports=core;return}
const kind=({'the-hourglass':'hourglass','life-ledger':'ledger','workout-forge':'forge'})[document.documentElement.dataset.atlasApp];
if(!kind||!root.crypto?.subtle)return;
const storage=localStorage, cfg='atlas.cloud.connection.'+kind+'.v1',baseKey='atlas.cloud.base.'+kind;
let sentSummary=null,connection=null,base=null,bootSnapshot=null,interacted=false,busy=false,review=null,first=true,ui;
try{connection=JSON.parse(storage.getItem(cfg)||'null');base=JSON.parse(storage.getItem(baseKey)||'null');bootSnapshot=JSON.stringify(capture(kind,storage))}catch{}
for(const ev of ['pointerdown','keydown','input'])document.addEventListener(ev,()=>{interacted=true},{capture:true});
const getConfig=()=>connection&&typeof connection.access==='string'&&typeof connection.secret==='string';
function info(msg,attention=false){if(!ui)return;ui.status.textContent=msg;ui.notice.hidden=!attention;ui.heading.textContent='Cloud sync · '+(getConfig()?'Connected':'Not connected');if(ui.recover)ui.recover.hidden=!storage.getItem('atlas.cloud.importing.'+kind);}
function setBase(revision,hash){writeVerified(storage,baseKey,JSON.stringify({revision,hash}));base={revision,hash}}
async function request(method,body,suffix=''){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{const r=await fetch(endpoint+'/v1/records/'+kind+suffix,{method,headers:{Authorization:'Bearer '+connection.access,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit',signal:controller.signal});if(r.status===409)throw Error('Cloud changed during save; both copies retained. Review again.');if(r.status===401)throw Error('Connection not accepted. Local records are unchanged.');if(!r.ok)throw Error('Cloud unavailable; local records remain on this device.');return await r.json()}finally{clearTimeout(timer)}
}
function buttons(mode){ui.upload.hidden=!['initialize','choose','conflict'].includes(mode);ui.download.hidden=!['choose','download','conflict'].includes(mode);ui.upload.textContent=mode==='initialize'?'Start with this device':'Use this device’s records';ui.download.textContent='Use cloud records and reload';ui.exportCloud.hidden=!review?.cloud;ui.retry.hidden=false}
async function publishSummary(data,rev){
 if(!root.GlanceSummary)return;
 const snapshot=root.GlanceSummary.snapshot(kind,{getItem:k=>data[k]??null});
 if(!snapshot)return;
 const sig=JSON.stringify([rev,snapshot.date,snapshot.data]);
 if(sig===sentSummary)return;
 try{await request('PUT',{revision:rev,snapshot},'/summary');sentSummary=sig}catch{info('Cloud saved; widget update will retry.',true)}
}
async function upload(data,rev){
 if(ledgerTransaction())throw Error('Finish the active timer or progress reset before syncing.');
 if(!Object.values(data).some(v=>v!==null))throw Error('No saved records on this device. Open the populated Home Screen app first.');
 const hash=await fingerprint(kind,data);
 const r=await request('PUT',await encrypt(kind,data,connection.secret,rev));
 if(r.revision!==rev+1)throw Error('Cloud revision not verified.');
 setBase(r.revision,hash);review=null;buttons('');info('Synced to cloud',false);await publishSummary(data,r.revision);
}
function restore(data,expected,rev,hash){
 if(kind==='forge'&&hasActiveDraft())throw Error('Finish or save your current workout before importing cloud records.');
 if(kind==='ledger'&&ledgerTransaction())throw Error('Stop the screen-time timer or finish the progress reset before importing cloud records.');
 if(kind==='ledger'&&data['lifeledger:drafts:v1']&&expected['lifeledger:drafts:v1']){
  const next=JSON.parse(data['lifeledger:drafts:v1']),local=JSON.parse(expected['lifeledger:drafts:v1']);
  for(const key of ['selected','mode'])if(Object.hasOwn(local,key))next[key]=local[key];
  data={...data,'lifeledger:drafts:v1':JSON.stringify(next)};
 }
 const journal='atlas.cloud.importing.'+kind;
 // Set the interruption marker only after the recovery copy was verified.
 // Set base only after a verified import; keep local copy, and never resume stale in-memory state.
 replaceLocal(kind,storage,expected,data,()=>writeVerified(storage,journal,'1'));
 try{setBase(rev,hash)}catch(e){replaceLocal(kind,storage,data,expected);throw e}
 writeVerified(storage,journal,null);location.reload();
}
function ledgerTransaction(){
 if(kind!=='ledger')return false;
 try{const d=JSON.parse(storage.getItem('lifeledger:drafts:v1')||'{}');return !!(d.resetPending||d.leisureTimer)}catch{return true}
}
function hasActiveDraft(){
 if(kind==='ledger'){try{const d=JSON.parse(storage.getItem('lifeledger:drafts:v1')||'{}');return !!(ledgerTransaction()||Object.keys(d.days||{}).length)}catch{return true}}
 if(kind==='forge'){for(const k of ['forge:live:v1','forge:pending-log:v1','forge:draft:v1']){const raw=storage.getItem(k);if(raw&&raw!=='null'&&raw!=='{}'&&raw!=='[]')return true}}
 return false;
}
async function tick(){
 if(busy||!getConfig()||!ui)return;
 if(storage.getItem('atlas.cloud.importing.'+kind)){info('Interrupted import. Cloud sync paused. Export your recovery copy before making further changes.',true);return}
 if(kind!=='hourglass'&&typeof root.storage?.get==='function'){info('This storage adapter is not supported. No cloud writes were made.',true);return}
 busy=true;const initial=first;first=false;
 try{
  if(ledgerTransaction()){info('Finish the active timer or progress reset before cloud sync resumes.',true);return}
  const data=capture(kind,storage),hash=await fingerprint(kind,data);
  const remote=await request('GET');
  if(!Number.isSafeInteger(remote.revision)||remote.revision<0)throw Error('Invalid cloud revision.');
  const cloud=remote.revision?await decrypt(kind,remote,connection.secret):null;
  const cloudHash=cloud?await fingerprint(kind,cloud):null;
  if(JSON.stringify(capture(kind,storage))!==JSON.stringify(data)){info('Local changes saved. Sync will retry.');return}
  const mode=action(hash,base,remote,cloudHash);
  review={data,hash,remote,cloud,cloudHash,mode};buttons(mode);
  if(mode==='link'){setBase(remote.revision,hash);review=null;buttons('');info('Synced to cloud');await publishSummary(data,remote.revision);}
  else if(mode==='upload'){await upload(data,remote.revision)}
  else if(mode==='download'&&initial&&!interacted&&bootSnapshot===JSON.stringify(data)&&!hasActiveDraft()){
    restore(cloud,data,remote.revision,cloudHash)
  }else if(mode==='initialize'){info('Cloud is empty. Choose the device with your current records to start.',true)}
  else if(mode==='download'){info('New cloud records available. Save or finish any current entry before reloading.',true)}
  else{info('Two different record copies. Export both and choose which to keep; nothing was replaced.',true)}
 }catch(e){info(e.message||'Cloud offline; local records are retained.',true)}
 finally{busy=false}
}
function exportJson(data,label){
 const blob=new Blob([JSON.stringify({app:'atlas',version:2,exportedAt:new Date().toISOString(),keys:Object.values(data).filter(v=>v!==null).length,data:Object.fromEntries(Object.entries(data).filter(([,v])=>v!==null))},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=kind+'-'+label+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function mount(){
 const panel=document.createElement('details');panel.id='atlas-cloud-sync';
 panel.style.cssText='max-width:560px;margin:24px auto 120px;padding:16px;border:1px solid #77839b;border-radius:20px;color:#edf1fa;background:#152033;font:16px system-ui;box-sizing:border-box';
 const el=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e};
 const summary=el('summary','Cloud sync');summary.style.cssText='font-weight:650;padding:8px;min-height:44px;cursor:pointer';panel.append(summary);
 const status=el('p',getConfig()?'Checking cloud…':'Not connected. Your records stay on this device.');status.setAttribute('role','status');status.style.cssText='margin:12px 0;line-height:1.45';panel.append(status);
 const controls=el('div');controls.style.cssText='display:grid;gap:8px';panel.append(controls);
 const create=el('a','Get your Atlas connection code');create.href=endpoint+'/atlas-sync';create.target='_blank';create.rel='noopener noreferrer';create.style.cssText='color:#a8d7ff;padding:12px';controls.append(create);
 const label=el('label','Connection code');label.htmlFor='atlas-cloud-code';controls.append(label);
 const input=el('input');input.id='atlas-cloud-code';input.type='password';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.setAttribute('autocorrect','off');input.style.cssText='font:inherit;width:100%;min-height:44px;padding:8px;box-sizing:border-box;border-radius:10px';controls.append(input);
 function button(label,fn){const b=el('button',label);b.type='button';b.style.cssText='font:inherit;min-height:44px;padding:10px;border:1px solid #8d9eb9;border-radius:12px;background:#243650;color:#f5f7fe;text-align:center';b.onclick=fn;controls.append(b);return b}
 const connect=button('Connect',async()=>{if(busy)return;try{const c=parseCode(input.value);if(getConfig()&&(connection.secret!==c.secret||connection.access!==c.access))throw Error('Disconnect before changing connection code. Keep your original recovery code.');writeVerified(storage,cfg,JSON.stringify(c));connection=c;input.value='';info('Connected. Reviewing copies…');await tick()}catch(e){info(e.message,true)}});
 const uploadBtn=button('Start with this device',async()=>{if(busy||!review)return;const r=review;if(!confirm('Use the records currently on this device as the cloud copy? Existing cloud versions are retained in history.'))return;busy=true;try{const data=capture(kind,storage);if(JSON.stringify(data)!==JSON.stringify(r.data))throw Error('Local records changed; check again.');await upload(data,r.remote.revision)}catch(e){info(e.message,true)}finally{busy=false}});
 const downloadBtn=button('Use cloud records and reload',()=>{if(busy||!review?.cloud)return;const r=review;if(!confirm('Use the cloud records on this device? Save any active entry first. Your previous local records will be retained as a recovery copy.'))return;try{restore(r.cloud,r.data,r.remote.revision,r.cloudHash)}catch(e){info(e.message,true)}});
 const retry=button('Check now',()=>void tick());
 button('Export this device’s records',()=>{try{exportJson(capture(kind,storage),'local')}catch(e){info(e.message,true)}});
 const exportCloud=button('Export cloud records',()=>{if(review?.cloud)exportJson(review.cloud,'cloud')});
 button('Export last recovery copy',()=>{try{const r=JSON.parse(storage.getItem('atlas.cloud.backup.'+kind)||'null');if(!r)throw Error('No recovery copy yet.');exportJson(validate(kind,r.data),'recovery')}catch(e){info(e.message,true)}});
 const recover=button('Recover interrupted import',()=>{if(busy)return;const journal='atlas.cloud.importing.'+kind;if(!storage.getItem(journal)){info('No interrupted import.');return}if(!confirm('Restore the recovery copy and pause cloud sync? No cloud records will be changed.'))return;try{const r=JSON.parse(storage.getItem('atlas.cloud.backup.'+kind)||'null');if(!r)throw Error('Recovery copy unavailable. Export your current records and contact support.');const next=validate(kind,r.data),current=capture(kind,storage);exportJson(current,'interrupted');for(const k of sets[kind])writeVerified(storage,k,next[k]);storage.removeItem(cfg);storage.removeItem(baseKey);writeVerified(storage,journal,null);location.reload()}catch(e){info(e.message,true)}});
 button('Disconnect this device',()=>{if(busy||!confirm('Stop cloud sync on this device? No local or cloud records will be deleted.'))return;try{storage.removeItem(cfg);storage.removeItem(baseKey);connection=null;base=null;review=null;buttons('');info('Disconnected. Your records remain here.')}catch(e){info(e.message,true)}});
 const notice=el('button','Cloud sync needs attention');notice.type='button';notice.hidden=true;notice.style.cssText='position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom, 0px) + 90px);z-index:95;border:1px solid #91a7bc;background:#172c42;color:#fff;font:14px system-ui;min-height:44px;border-radius:12px;padding:8px 12px';notice.onclick=()=>{panel.open=true;panel.scrollIntoView({block:'center'});summary.focus()};document.body.append(panel,notice);
 document.addEventListener('click',event=>{if(event.target.closest?.('[data-atlas-cloud-open]')){panel.open=true;panel.scrollIntoView({block:'center'});summary.focus()}});
 ui={status,heading:summary,notice,upload:uploadBtn,download:downloadBtn,exportCloud,retry,recover};recover.hidden=!storage.getItem('atlas.cloud.importing.'+kind);buttons('');if(getConfig())void tick();
}
root.AtlasCloudSync={ownsSummary:()=>!!(getConfig()&&sentSummary)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
// App saves local records synchronously. Poll saved bytes, not form fields or device-wide data.
setInterval(()=>{if(!document.hidden)void tick()},5000);
let saveTimer;for(const event of ['click','change','input'])document.addEventListener(event,()=>{clearTimeout(saveTimer);saveTimer=setTimeout(()=>void tick(),700)},true);
document.addEventListener('visibilitychange',()=>{void tick()});
window.addEventListener('online',()=>void tick());
})(typeof window!=='undefined'?window:globalThis);

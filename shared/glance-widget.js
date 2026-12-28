/* Life Ledger -> the Glance iPhone widget. One way: this app is the only place a habit is ticked.
   Sends today's list, this week's counts and the next Hourglass date. Never sends amounts, notes or history.
   The private code stays in this browser. The widget gets a code made from it that can read but not write. */
(function(root){
'use strict';
const API='https://fdkvbsdmvngajbmtmdjb.supabase.co/rest/v1/rpc/';
const PUBLIC_KEY='sb_publishable_47i5YunB-NlWDwjwLkgOBQ_kAqeoMi0'; // public by design, opens nothing without a code
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const clean=(v,n)=>Array.from(String(v).replace(/[\x00-\x1f\x7f]/g,' ').trim()).slice(0,n).join('');
/* Short names for the tiles, used only while the habit still has its original name. */
const SHORT={'Workouts Complete':'Work out','Content Schedule':'Content','YouTube Strategy':'YouTube','Communication Drill':'Comm drill','Comm Drill':'Comm drill','Prep For Next Day':'Prep tomorrow','Prep Tomorrow':'Prep tomorrow','Household Chore':'Chore','Money Check-In':'Money check-in','No Social Media':'No social','August’s Development':'August'};
const did=(units,h)=>Number(units?.[h])>0||h==='YouTube Strategy'&&Number(units?.['Post Content'])>0;
// Pillars (Health, Growth, Wealth and so on): how many of the last 7 and 28 days each one got, today included.
// For the Perspective widget. Counts only, so no amounts leave this page.
function pillarDays(byDay,pillars,now){
 if(!Array.isArray(pillars))return null;
 const back=n=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-n,12);return byDay.get(iso(d));};
 const out=pillars.filter(p=>p&&typeof p==='object'&&Array.isArray(p.habits)&&p.habits.length).slice(0,8).map(p=>{
  let d7=0,d28=0;
  for(let i=0;i<28;i++){const u=back(i);if(p.habits.some(h=>did(u,h))){d28++;if(i<7)d7++;}}
  return {key:clean(p.key,24),title:clean(p.title,16)||'Pillar',color:/^#[0-9a-f]{6}$/i.test(p.color)?p.color:'#5fe6ff',d7,d28};
 });
 return out.length?out:null;
}
function board(days,habits,name,next,now=new Date(),pillars){
 if(!Array.isArray(days)||!Array.isArray(habits)||!habits.length)return null;
 const byDay=new Map(days.filter(d=>d&&typeof d==='object').map(d=>[d.date,d.units])),today=iso(now),shown=habits.slice(0,30);
 const monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7,12);
 const b={v:1,day:today,
  habits:shown.map(h=>{const full=name(h);return {key:clean(h,60),label:clean(SHORT[full]||full,24)||'Habit',done:did(byDay.get(today),h)};}),
  week:Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(d.getDate()+i);const key=iso(d),u=key<=today?byDay.get(key):null;return {done:shown.filter(h=>did(u,h)).length,workout:did(u,'Run / Work Out')};}),
  next:next&&next.date>=today?{label:clean(next.label,42),day:next.date}:null};
 const p=pillarDays(byDay,pillars,now);if(p)b.pillars=p;
 return b;
}
if(typeof module==='object'&&module.exports){module.exports={board};return;}
if(!root.crypto?.subtle||!root.indexedDB)return;

const store=(mode,run)=>new Promise((resolve,reject)=>{
 const open=indexedDB.open('ledger-glance-widget',1);
 open.onupgradeneeded=()=>open.result.createObjectStore('own');
 open.onerror=()=>reject(open.error);
 open.onsuccess=()=>{const db=open.result,t=db.transaction('own',mode),r=run(t.objectStore('own'));t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};
});
const getCode=(slot='code')=>store('readonly',s=>s.get(slot)),setCode=(v,slot='code')=>store('readwrite',s=>v?s.put(v,slot):s.delete(slot));
const widgetCode=async code=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code)));
async function call(name,body){
 // iOS can pause a page with a request still open, and that request may never finish.
 // So each request gives up after 15 seconds, and the next change or visit sends again.
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),15000);
 try{
  const r=await fetch(API+name,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',keepalive:document.visibilityState==='hidden',signal:stop.signal,headers:{apikey:PUBLIC_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const out=await r.json().catch(()=>null);
  if(!r.ok)throw Error(out?.message==='not connected'?'refused':'offline');
  return out;
 }catch(e){throw Error(e.message==='refused'?'refused':'offline');}
 finally{clearTimeout(timer);}
}
function current(){
 // Saved records only. If they could not be read, send nothing: an empty list would look like a day with nothing done.
 if(root.AtlasLedgerBoot?.readError||typeof HABITS==='undefined'||typeof label!=='function')return null;
 try{
  const raw=localStorage.getItem('lifeledger:v2');if(raw===null)return null;
  const marks=root.GlanceSummary?.snapshot('hourglass',localStorage)?.data?.marks||[];
  return board(JSON.parse(raw),HABITS,label,marks.find(m=>m.kind==='milestone'),new Date(),typeof PILLARS==='undefined'?null:PILLARS);
 }catch{return null;}
}
let sent='',state='off',sentAt=null,busy=false,again=false,timer,retry,dialog;
function show(next){if(next===state&&next!=='ok')return;state=next;if(dialog?.open)void draw();}
async function push(){
 if(busy){again=true;return;}
 busy=true;
 try{
  const code=await getCode();if(!code){show('off');return;}
  const b=current();if(!b){show('empty');return;}
  const signature=JSON.stringify(b);if(signature===sent&&state==='ok')return;
  await call('glance_push',{p_code:code,p_board:b});
  sent=signature;sentAt=new Date();show('ok');
 }catch(e){
  // A refused code is dead, for example after the connection was reset, so it is forgotten and Connect shows again.
  if(e.message==='refused'){await setCode(null).catch(()=>{});sent='';show('reset');}
  else{show('offline');clearTimeout(retry);retry=setTimeout(()=>void push(),30000);}
 }
 finally{busy=false;if(again){again=false;void push();}}
}
const soon=()=>{clearTimeout(timer);timer=setTimeout(()=>void push(),400);};
root.addEventListener('atlas:accountability-record',()=>void push());
document.addEventListener('click',soon,true);document.addEventListener('change',soon,true);
document.addEventListener('visibilitychange',()=>void push());
root.addEventListener('pagehide',()=>void push());root.addEventListener('online',()=>void push());root.addEventListener('storage',soon);
void push();

const words={
 off:'Not connected.',ok:'Connected. The widget has your latest check-ins.',empty:'No saved check-ins found here. Open the Life Ledger you use every day.',
 offline:'Connected, but the last update did not go through. It will try again.',refused:'This connection is no longer accepted. Stop sending, then connect again.',reset:'This copy was disconnected. Tap Connect the widget to link it again, then paste the new code in Scriptable.'
};
async function draw(message){
 const code=await getCode().catch(()=>null),status=dialog.querySelector('[data-glance-status]');
 status.textContent=message||(code?words[state==='off'||state==='reset'?'ok':state]+(state==='ok'&&sentAt?' Sent '+sentAt.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'.':''):state==='reset'?words.reset:words.off);
 dialog.querySelector('[data-glance-start]').hidden=!!code;
 for(const n of dialog.querySelectorAll('[data-glance-on]'))n.hidden=!code;
}
function build(){
 dialog=document.createElement('dialog');dialog.id='glance-widget-dialog';dialog.setAttribute('aria-labelledby','glance-widget-title');
 dialog.innerHTML='<style>#glance-widget-dialog{box-sizing:border-box;width:min(430px,calc(100% - 32px));max-height:85dvh;margin:auto;inset:0;height:fit-content;position:fixed;overflow:auto;border:1px solid #2b5a6e;border-radius:24px;padding:22px;background:#07131c;color:#eefaff;font:inherit;line-height:1.5}#glance-widget-dialog::backdrop{background:#02070bcc}#glance-widget-dialog h2{margin:0 0 8px;font-size:22px;color:#eefaff}#glance-widget-dialog p{margin:0 0 14px;color:#b9cfdb}#glance-widget-dialog button{display:block;box-sizing:border-box;width:100%;min-height:48px;margin-top:10px;padding:10px 16px;border-radius:24px;border:1px solid #2b5a6e;background:transparent;color:#eefaff;font:inherit;font-weight:600;cursor:pointer}#glance-widget-dialog button.main{border:0!important;background:#5fe6ff!important;color:#04141c!important}#glance-widget-dialog button:focus-visible{outline:3px solid #ffc77e;outline-offset:2px}#glance-widget-dialog [hidden]{display:none!important}</style>'
 +'<h2 id="glance-widget-title">Glance widget</h2><p>Tick habits here as usual. Your Home Screen widget shows what is left today.</p><p data-glance-status role="status" aria-live="polite"></p>'
 +'<button type="button" class="main" data-glance-start>Connect the widget</button>'
 +'<div data-glance-on><button type="button" class="main" data-glance-copy>Copy widget code</button><p style="margin:12px 0 0;font-size:14px">Then run Glance once in Scriptable and paste it. The code can only read the widget.</p><button type="button" data-glance-stop>Stop sending</button></div>'
 +'<button type="button" data-glance-close>Close</button>';
 document.body.append(dialog);
 const on=(name,run)=>dialog.querySelector(name).addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{await run();}catch{await draw('That did not go through. Check your connection and try again.');}finally{b.disabled=false;}});
 on('[data-glance-close]',async()=>dialog.close());
 on('[data-glance-start]',async()=>{
  if(!current()){await draw(words.empty);return;}
  // Kept first, so a lost reply can be retried with the same code.
  const use=await getCode('pending')||hex(crypto.getRandomValues(new Uint8Array(32)));await setCode(use,'pending');
  if(await call('glance_claim',{p_code:use})!==true){await draw('Another copy of Life Ledger is already connected. Stop sending there first.');return;}
  await setCode(use);await setCode(null,'pending');sent='';await push();await draw();
 });
 on('[data-glance-copy]',async()=>{const text=await widgetCode(await getCode());await navigator.clipboard.writeText(text);await draw('Widget code copied. Run Glance in Scriptable and paste it.');});
 on('[data-glance-stop]',async()=>{const code=await getCode();try{await call('glance_release',{p_code:code});}catch(e){if(e.message!=='refused')throw e;}await setCode(null);sent='';show('off');await draw();});
}
document.addEventListener('click',e=>{if(!e.target.closest?.('[data-glance-widget]'))return;if(!dialog)build();dialog.showModal();void draw();});
})(typeof globalThis!=='undefined'?globalThis:this);

/* The Hourglass -> the Perspective iPhone widget. One way: this page is the only writer.
   Sends the dates the widget needs to count what is left (your horizon, retirement, practice start,
   bonds and the next milestones) and when your book and grid targets are projected to land.
   Never sends your current book in dollars, your pace, growth rate, income or notes: only how far along each target you are.
   The private code stays in this browser. The widget gets a code made from it that can read but not write. */
(function(root){
'use strict';
const API='https://fdkvbsdmvngajbmtmdjb.supabase.co/rest/v1/rpc/';
const PUBLIC_KEY='sb_publishable_47i5YunB-NlWDwjwLkgOBQ_kAqeoMi0'; // public by design, opens nothing without a code
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const clean=(v,n)=>Array.from(String(v??'').replace(/[\x00-\x1f\x7f]/g,' ').trim()).slice(0,n).join('');
function day(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return null;const d=new Date(s+'T00:00:00');return Number.isFinite(+d)&&iso(d)===s?d:null}
const plusYears=(d,y)=>{const x=new Date(d);x.setFullYear(x.getFullYear()+Math.round(y));return x;};
const emoji=v=>{const e=clean(v,8);return e&&!/[A-Za-z0-9]/.test(e)?e:'';};
const CHILD=/child|baby|born|\bson\b|daughter|\bkid/i;
// "First child arrives" names nobody, so the widget says "At home" instead of a name.
function childName(label){
 const l=clean(label,42).replace(/\s+(arrives|arrived|is born|born|due)$/i,'').replace(/^(the )?(first )?(child|baby|kid)$/i,'');
 return clean(l,24);
}
const money=v=>v>=1e9?'$'+(v/1e9).toFixed(v>=1e10?0:1).replace(/\.0$/,'')+'B':v>=1e6?'$'+(v/1e6).toFixed(v>=1e7?0:1).replace(/\.0$/,'')+'M':v>=1e3?'$'+Math.round(v/1e3)+'K':'$'+Math.round(v);
const STATUS=new Set(['projected','reached','not-projected','unconfigured']);
// pct is how far along you are, as a whole percent, so the widget can draw the bar without your book's dollar figure.
// hh counts the households it takes to close the gap, at each household size set in The Climb, and how many a month
// that is to land by the projected date. New households alone, before market growth, so it is the most you would need.
function goal(kind,label,g,target,cur,sizes,now){
 if(!object(g)||!STATUS.has(g.status))return null;
 const pct=target>0&&cur>0?Math.max(0,Math.min(100,Math.round(cur/target*100))):null;
 const date=g.status==='projected'&&day(g.date)?g.date:null,gap=target-cur;
 let hh=null;
 if(date&&cur>0&&gap>0){
  const months=Math.max(1,Math.round((day(date)-now)/(30.4375*86400000)));
  hh=sizes.map(z=>{const n=Math.ceil(gap/z);return {size:money(z),n,per:Math.round(n/months*10)/10};});
 }
 return {kind,label:clean(label,32),status:g.status,date,at:money(target),pct,hh};
}
const size=(v,d)=>{const n=Number(v);return Number.isFinite(n)&&n>=10000&&n<=1e9?n:d;};
// s is the saved Hourglass record. business is what GlanceSummary already projects from it (display only).
function life(s,business,now=new Date()){
 if(!object(s))return null;
 const born=day(s.birth);if(!born||born>now)return null;
 const healthy=Math.max(1,Math.min(120,Math.round(Number(s.healthyAge)||90))),retireAge=Math.max(0,Math.min(healthy,Number(s.retireAge)||50));
 const end=plusYears(born,healthy),retire=plusYears(born,retireAge),today=iso(now);
 const ms=(Array.isArray(s.milestones)?s.milestones:[]).filter(object).map(m=>({label:clean(m.label,42)||'Milestone',emoji:emoji(m.emoji),d:day(m.date)})).filter(m=>m.d);
 const practice=ms.filter(m=>/practice|firm|my business/i.test(m.label)&&iso(m.d)<=today).sort((a,b)=>a.d-b.d)[0]||null;
 const kid=ms.filter(m=>CHILD.test(m.label)).sort((a,b)=>b.d-a.d)[0]||null;
 const people=(Array.isArray(s.companions)?s.companions:[]).filter(object).map(c=>({label:clean(c.label,24),emoji:emoji(c.emoji),from:day(c.start),to:day(c.end)}))
  .filter(c=>c.label&&(!c.to||iso(c.to)>=today)).slice(0,4).map(c=>({label:c.label,emoji:c.emoji,from:c.from?iso(c.from):null,to:c.to?iso(c.to):null}));
 const goals=[];
 if(object(business)){
  const b=business.book,gr=business.grid;
  const F=object(s.fin)?s.fin:{},cur=Number(F.currentAUM)||0,sizes=[size(F.hhLarge,1e6),size(F.hhSmall,5e5)];
  if(object(b)&&Number(b.target)>0)goals.push(goal('book',money(Number(b.target))+' book',b,Number(b.target),cur,sizes,now));
  if(object(gr)&&Number(gr.rate)>0&&Number(gr.threshold)>0)goals.push(goal('grid',(Math.round(Number(gr.rate)*10)/10)+'% grid',gr,Number(gr.threshold),cur,sizes,now));
 }
 return {v:1,day:today,born:iso(born),end:iso(end),retire:iso(retire),retireAge:Math.round(retireAge*10)/10,healthyAge:healthy,
  practice:practice?iso(practice.d):null,
  child:kid?{name:childName(kid.label),emoji:kid.emoji||'👶',date:iso(kid.d)}:null,
  people,goals:goals.filter(Boolean),
  next:ms.filter(m=>iso(m.d)>today).sort((a,b)=>a.d-b.d).slice(0,2).map(m=>({label:clean(m.label,32),emoji:m.emoji,date:iso(m.d)}))};
}
if(typeof module==='object'&&module.exports){module.exports={life};return;}
if(!root.crypto?.subtle||!root.indexedDB||!root.document)return;

const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const store=(mode,run)=>new Promise((resolve,reject)=>{
 const open=indexedDB.open('hourglass-perspective-widget',1);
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
 // Saved records only. If they cannot be read, send nothing rather than the defaults.
 try{
  const raw=localStorage.getItem('hourglass:v1');if(raw===null)return null;
  const s=JSON.parse(raw);
  return life(s,root.GlanceSummary?.snapshot('hourglass',localStorage)?.data?.business||null);
 }catch{return null;}
}
let sent='',state='off',sentAt=null,busy=false,again=false,timer,retry,dialog;
function show(next){state=next;if(dialog?.open)void draw();}
async function push(){
 if(busy){again=true;return;}
 busy=true;
 try{
  const code=await getCode();if(!code){show('off');return;}
  const b=current();if(!b){show('empty');return;}
  const signature=JSON.stringify(b);if(signature===sent&&state==='ok')return;
  await call('glance_life_push',{p_code:code,p_life:b});
  sent=signature;sentAt=new Date();show('ok');
 }catch(e){
  // A refused code is dead, for example after the connection was reset, so it is forgotten and Connect shows again.
  if(e.message==='refused'){await setCode(null).catch(()=>{});sent='';show('reset');}
  else{show('offline');clearTimeout(retry);retry=setTimeout(()=>void push(),30000);}
 }
 finally{busy=false;if(again){again=false;void push();}}
}
const soon=()=>{clearTimeout(timer);timer=setTimeout(()=>void push(),600);};
document.addEventListener('click',e=>{if(!e.target.closest?.('#perspective-widget-dialog'))soon();},true);
document.addEventListener('change',soon,true);
document.addEventListener('visibilitychange',()=>void push());
root.addEventListener('pagehide',()=>void push());root.addEventListener('online',()=>void push());root.addEventListener('storage',soon);
void push();

const words={
 off:'Not connected.',ok:'Connected. The widget has your latest dates.',empty:'No saved Hourglass found here. Open the Hourglass you set up, then try again.',
 offline:'Connected, but the last update did not go through. It will try again.',refused:'This connection is no longer accepted. Stop sending, then connect again.',reset:'This copy was disconnected. Tap Connect the widget to link it again, then paste the new code in Scriptable.'
};
async function draw(message){
 const code=await getCode().catch(()=>null),status=dialog.querySelector('[data-pw-status]');
 status.textContent=message||(code?words[state==='off'||state==='reset'?'ok':state]+(state==='ok'&&sentAt?' Sent '+sentAt.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'.':''):state==='reset'?words.reset:words.off);
 dialog.querySelector('[data-pw-start]').hidden=!!code;
 for(const n of dialog.querySelectorAll('[data-pw-on]'))n.hidden=!code;
}
function build(){
 dialog=document.createElement('dialog');dialog.id='perspective-widget-dialog';dialog.setAttribute('aria-labelledby','perspective-widget-title');
 dialog.innerHTML='<style>#perspective-widget-dialog{box-sizing:border-box;width:min(430px,calc(100% - 32px));max-height:85dvh;margin:auto;inset:0;height:fit-content;position:fixed;overflow:auto;border:1px solid #2b5a6e;border-radius:24px;padding:22px;background:#07131c;color:#eefaff;font:inherit;line-height:1.5}#perspective-widget-dialog::backdrop{background:#02070bcc}#perspective-widget-dialog h2{margin:0 0 8px;font-size:22px;color:#eefaff}#perspective-widget-dialog p{margin:0 0 14px;color:#b9cfdb}#perspective-widget-dialog button{display:block;box-sizing:border-box;width:100%;min-height:48px;margin-top:10px;padding:10px 16px;border-radius:24px;border:1px solid #2b5a6e;background:transparent;color:#eefaff;font:inherit;font-weight:600;cursor:pointer}#perspective-widget-dialog button.main{border:0!important;background:#5fe6ff!important;color:#04141c!important}#perspective-widget-dialog button:focus-visible{outline:3px solid #ffc77e;outline-offset:2px}#perspective-widget-dialog [hidden]{display:none!important}</style>'
 +'<h2 id="perspective-widget-title">Perspective widget</h2><p>Your Home Screen widget counts the weeks left before you retire and the time left with the people in your Bonds, from the dates saved here.</p><p data-pw-status role="status" aria-live="polite"></p>'
 +'<button type="button" class="main" data-pw-start>Connect the widget</button>'
 +'<div data-pw-on><button type="button" class="main" data-pw-copy>Copy widget code</button><p style="margin:12px 0 0;font-size:14px">Then run Perspective once in Scriptable and paste it. The code can only read the widget.</p><button type="button" data-pw-stop>Stop sending</button></div>'
 +'<button type="button" data-pw-close>Close</button>';
 document.body.append(dialog);
 const on=(name,run)=>dialog.querySelector(name).addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{await run();}catch{await draw('That did not go through. Check your connection and try again.');}finally{b.disabled=false;}});
 on('[data-pw-close]',async()=>dialog.close());
 on('[data-pw-start]',async()=>{
  if(!current()){await draw(words.empty);return;}
  // Kept first, so a lost reply can be retried with the same code.
  const use=await getCode('pending')||hex(crypto.getRandomValues(new Uint8Array(32)));await setCode(use,'pending');
  if(await call('glance_life_claim',{p_code:use})!==true){await draw('Another copy of the Hourglass is already connected. Stop sending there first.');return;}
  await setCode(use);await setCode(null,'pending');sent='';await push();await draw();
 });
 on('[data-pw-copy]',async()=>{const text=await widgetCode(await getCode());await navigator.clipboard.writeText(text);await draw('Widget code copied. Run Perspective in Scriptable and paste it.');});
 on('[data-pw-stop]',async()=>{const code=await getCode();try{await call('glance_life_release',{p_code:code});}catch(e){if(e.message!=='refused')throw e;}await setCode(null);sent='';show('off');await draw();});
}
document.addEventListener('click',e=>{if(!e.target.closest?.('[data-perspective-widget]'))return;if(!dialog)build();dialog.showModal();void draw();});
// The page redraws Setup on every change, so the button is placed again after each redraw,
// right under the Glance widget button. A page that places its own [data-perspective-widget] keeps it.
function place(){
 if(document.querySelector('[data-perspective-widget]'))return;
 const anchor=document.querySelector('[data-glance-connect]');if(!anchor)return;
 const b=document.createElement('button');b.type='button';b.setAttribute('data-perspective-widget','');
 b.className=anchor.className;b.style.cssText=anchor.style.cssText;b.style.marginTop='8px';b.textContent='Perspective widget';
 anchor.after(b);
}
new MutationObserver(place).observe(document.documentElement,{childList:true,subtree:true});place();
})(typeof globalThis!=='undefined'?globalThis:this);

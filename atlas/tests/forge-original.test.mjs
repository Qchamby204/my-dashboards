import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
process.env.TZ='America/Winnipeg';
const html=readFileSync(new URL('../../workout-forge.html',import.meta.url),'utf8');
const actualScript=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const fixture=['PUSH','PULL'].map(key=>({key,tag:'Sample '+key,title:'Sample session',accent:'#5075aa',glow:'rgba(80,117,170,.4)',blurb:'Test fixture',order:'Recorded order',sections:[{name:'Sample block',items:[{n:'Recorded movement',f:[],track:'load',sets:2,reps:'5',rest:'1 min',rpe:''},{n:'Recorded activity',f:[],track:'cardio',defMin:15,modes:['Walk','Bike']},{n:'Recorded item',f:[],track:'check'}]}]}));
const original=actualScript.slice(0,actualScript.indexOf('var PROGRAM='))+'var PROGRAM='+JSON.stringify(fixture)+';\n'+actualScript.slice(actualScript.indexOf('PROGRAM.forEach(function(d){ d.sections'));
const enhancement=readFileSync(new URL('../../shared/forge-enhancements.js',import.meta.url),'utf8');
const S='forge:sessions:v2',D='forge:draft:v1',L='forge:live:v1',R='forge:rest:v1',J='forge:pending-log:v1';
const file=o=>({size:100,text:async()=>JSON.stringify(o)});
const draft={'PUSH-0-0':{sets:[{w:'10',r:'4'}],note:'Keep note',done:false}};
const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
test('progression effort and increments survive verified saves, backup and restore',async()=>{
 const h=await boot();h.run(`state.progressionSettings={'PUSH-0-0':2.5};saveProgressionSettings();state.draft={'PUSH-0-0':{sets:[{w:'50',r:'5'},{w:'50',r:'5'}],feedback:'smooth'}}`);
 await h.run(`logDay('PUSH')`);assert.equal(h.run(`state.sessions[0].items['PUSH-0-0'].feedback`),'smooth');assert.equal(h.run(`state.sessions[0].items['PUSH-0-0'].prescription.sets`),2);
 h.run('exportData()');const backup=JSON.parse(await h.downloads.at(-1).blob.text());assert.equal(backup.progressionSettings['PUSH-0-0'],2.5);
 const next=await boot();await next.run('importData') (file(backup));next.clickText('Restore backup');await next.settle();assert.equal(next.run(`state.progressionSettings['PUSH-0-0']`),2.5);assert.equal(next.run(`state.sessions[0].items['PUSH-0-0'].feedback`),'smooth');
});
test('pain without performed work does not create a workout; it travels with other saved work',async()=>{
 const h=await boot();h.run(`state.draft={'PUSH-0-0':{sets:[],feedback:'pain'}}`);await h.run(`logDay('PUSH')`);assert.equal(h.run('state.sessions.length'),0);
 h.run(`state.draft['PUSH-0-1']={min:10,sets:[]}`);await h.run(`logDay('PUSH')`);assert.equal(h.run(`state.sessions[0].items['PUSH-0-0'].feedback`),'pain');
});
async function boot({records={},blocked=false,width=390,wakeLock,realProgram=false,goals=false,audioSession,AudioContext,userAgent='',enhanced=true}={}){
  let now=Date.parse('2026-09-08T12:00:00-05:00'),serial=0;const ids=new Map(),timers=new Map(),blobs=new Map(),downloads=[];
  class Events{
    constructor(){this.events=new Map();}
    addEventListener(type,fn,option){const a=this.events.get(type)||[];a.push({fn,capture:option===true||option?.capture});this.events.set(type,a);}
    emit(type,data={}){const e={target:this,...data,preventDefault(){this.prevented=true;},stopPropagation(){this.propagationStopped=true;},stopImmediatePropagation(){this.stopped=true;}};for(const h of [...(this.events.get(type)||[])].sort((a,b)=>Number(!!b.capture)-Number(!!a.capture))){h.fn(e);if(e.stopped)break;}return e;}
  }
  class Element extends Events{
    constructor(tag='div'){super();this.tagName=tag.toUpperCase();this.attrs={};this.dataset={};this.style={setProperty:(k,v)=>{this.style[k]=v;}};this.children=[];this.hidden=false;this.value='';this.classes=new Set();this.classList={add:(...a)=>a.forEach(k=>this.classes.add(k)),remove:(...a)=>a.forEach(k=>this.classes.delete(k)),contains:k=>this.classes.has(k),toggle:(k,on)=>{if(on??!this.classes.has(k)){this.classes.add(k);return true;}this.classes.delete(k);return false;}};}
    set id(v){this.attrs.id=v;ids.set(v,this);}get id(){return this.attrs.id;}
    set className(v){this.classes=new Set(v.split(/\s+/));}get className(){return [...this.classes].join(' ');}
    set textContent(v){this.replaceChildren();this.text=String(v);}get textContent(){return (this.text||'')+this.children.map(n=>n.textContent).join('');}
    set innerHTML(v){this._html=v;this.text='';this.replaceChildren();parse(v,this);}get innerHTML(){return this._html||'';}
    get firstElementChild(){return this.children[0]||null;}
    removeChild(n){n.remove();}
    get isConnected(){return this===document.body||this===document.head||!!this.parentNode?.isConnected;}
    append(...a){a.forEach(n=>this.appendChild(n));}appendChild(n){this.children.push(n);n.parentNode=this;return n;}prepend(n){this.children.unshift(n);n.parentNode=this;}
    before(n){const p=this.parentNode;p.children.splice(p.children.indexOf(this),0,n);n.parentNode=p;}
    after(n){const p=this.parentNode;p.children.splice(p.children.indexOf(this)+1,0,n);n.parentNode=p;}
    remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;const removeIDs=n=>{if(n.id)ids.delete(n.id);n.children.forEach(removeIDs);};removeIDs(this);}
    replaceChildren(...a){[...this.children].forEach(n=>n.remove());this.children=[];this.text='';this.append(...a);}
    replaceWith(n){const p=this.parentNode;p.children.splice(p.children.indexOf(this),1,n);n.parentNode=p;this.parentNode=null;}
    setAttribute(k,v){this.attrs[k]=String(v);if(k==='id')this.id=v;if(k==='class')this.className=v;if(k==='value')this.value=decode(v);if(k==='hidden')this.hidden=true;if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=v;}
    removeAttribute(k){delete this.attrs[k];}
    getAttribute(k){if(k.startsWith('data-'))return this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]??null;return this.attrs[k]??null;}
    matchesOne(s){
      const tag=s.match(/^[\w-]+/)?.[0];if(tag&&this.tagName!==tag.toUpperCase())return false;
      const id=s.match(/#([\w-]+)/)?.[1];if(id&&this.id!==id)return false;
      if(![...s.matchAll(/\.([\w-]+)/g)].every(m=>this.classes.has(m[1])))return false;
      for(const m of s.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)){const val=this.getAttribute(m[1]);if(val===null||m[2]!==undefined&&val!==m[2])return false;}return true;
    }
    matches(s){return s.split(',').some(selector=>{const parts=selector.trim().split(/\s+/);if(!this.matchesOne(parts.pop()))return false;let p=this.parentNode;while(parts.length){const part=parts.pop();while(p&&!p.matchesOne(part))p=p.parentNode;if(!p)return false;p=p.parentNode;}return true;});}
    closest(s){return this.matches(s)?this:this.parentNode?.closest(s)||null;}
    querySelectorAll(s){return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)]);}querySelector(s){return this.querySelectorAll(s)[0]||null;}
    getBoundingClientRect(){return {top:0,bottom:this.tagName==='HEADER'?100:160,height:100,width:390};}
    scrollTo(){this.scrollTop=0;}
    showModal(){this.open=true;this.setAttribute('open','');}close(){this.open=false;this.removeAttribute('open');}
    focus(){document.activeElement=this;}blur(){document.activeElement=null;}select(){}scrollIntoView(){this.scrolled=true;}
    click(){if(this.tagName==='A'&&this.download)downloads.push({name:this.download,blob:blobs.get(this.href)});this.emit('click');this.onclick?.();}
  }
  function parse(markup,parent){
    const stack=[parent],voids=new Set(['input','br','hr','meta','link','img','path','circle']);
    for(const m of markup.matchAll(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g)){
      const token=m[0];if(token.startsWith('<!--'))continue;
      if(token.startsWith('</')){const tag=token.match(/^<\/([\w-]+)/)[1].toUpperCase();for(let j=stack.length-1;j>0;j--)if(stack[j].tagName===tag){stack.length=j;break;}continue;}
      if(token.startsWith('<')){const tag=token.match(/^<([\w-]+)/)[1],n=new Element(tag);for(const a of token.slice(tag.length+1,-1).matchAll(/([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))n.setAttribute(a[1],a[2]??a[3]??a[4]??'');stack.at(-1).appendChild(n);if(!voids.has(tag)&&!token.endsWith('/>'))stack.push(n);}
      else{const top=stack.at(-1);top.text=(top.text||'')+decode(token);if(top.tagName==='TEXTAREA')top.value=top.text;}
    }
    parent.querySelectorAll('select').forEach(s=>{s.value=s.querySelectorAll('option').find(o=>o.getAttribute('selected')!==null)?.value||s.querySelector('option')?.value||'';});
  }
  const document=new Events();document.readyState='complete';document.hidden=false;document.visibilityState='visible';document.currentScript={src:'https://example.test/shared/forge-enhancements.js'};document.documentElement=new Element('html');document.documentElement.dataset.atlasApp='workout-forge';document.head=new Element('head');document.body=new Element('body');document.activeElement=null;
  document.createElement=tag=>new Element(tag);document.createElementNS=(_,tag)=>new Element(tag);document.getElementById=id=>ids.get(id)||null;document.querySelector=s=>document.body.querySelector(s);document.querySelectorAll=s=>document.body.querySelectorAll(s);
  document.body.innerHTML=html.slice(html.indexOf('<body>')+6,html.indexOf('<script>',html.indexOf('<body>')));
  const storage=new Map(Object.entries(records)),localStorage={blocked,writeBlocked:false,blockedKey:null,getItem(k){if(this.blocked)throw Error('Blocked');return storage.get(k)??null;},setItem(k,v){if(this.blocked||this.writeBlocked||this.blockedKey===k)throw Error('Storage unavailable');storage.set(k,String(v));}};
  const window=new Events();window.AudioContext=AudioContext;window.innerWidth=width;window.innerHeight=844;window.matchMedia=q=>({matches:q.includes('max-width')?width<=700:true,addEventListener(){}});window.AtlasForgeBoot={raw:{...records},readError:blocked};window.scrollTo=()=>{};
  class Clock extends Date{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
  class BlobURL extends URL{static createObjectURL(blob){const id='blob:'+(++serial);blobs.set(id,blob);return id;}static revokeObjectURL(id){blobs.delete(id);}}
  const context=vm.createContext({document,window,innerWidth:width,innerHeight:844,addEventListener:(...a)=>window.addEventListener(...a),performance:{now:()=>now},requestAnimationFrame:()=>++serial,cancelAnimationFrame(){},navigator:{wakeLock},location:{hash:''},FormData:class{constructor(form){this.values=form.querySelectorAll('input,select,textarea').filter(n=>n.getAttribute('name')).map(n=>[n.getAttribute('name'),n.value]);}*[Symbol.iterator](){yield* this.values;}get(name){return this.values.find(([key])=>key===name)?.[1]??null;}},crypto:{randomUUID:()=> 'fixture-session-'+(++serial)},localStorage,Date:Clock,URL:BlobURL,Blob,console,setTimeout:(fn,delay=0)=>{const id=++serial;timers.set(id,{fn,due:now+delay});return id;},clearTimeout:id=>timers.delete(id),setInterval:()=>++serial,clearInterval(){}});
  context.queueMicrotask=queueMicrotask;
  vm.runInContext(readFileSync(new URL('../../shared/forge-score.js',import.meta.url),'utf8'),context);context.ForgeScore=context.window.ForgeScore;
  vm.runInContext(readFileSync(new URL('../../shared/forge-progression.js',import.meta.url),'utf8'),context);context.ForgeProgression=context.window.ForgeProgression;
  vm.runInContext(readFileSync(new URL('../../shared/forge-benchmark.js',import.meta.url),'utf8'),context);context.ForgeBenchmark=context.window.ForgeBenchmark;
  let legacyError;try{vm.runInContext(realProgram?actualScript:original,context);for(let i=0;i<30;i++)await Promise.resolve();}catch(e){legacyError=e;}
  if(goals)for(const file of ['forge-goal-plans.js','forge-goal-model.js'])vm.runInContext(readFileSync(new URL('../../shared/'+file,import.meta.url),'utf8'),context);
  Object.assign(context.navigator,{audioSession,userAgent});
  if(enhanced)vm.runInContext(enhancement,context);
  if(goals)vm.runInContext(readFileSync(new URL('../../shared/forge-goals.js',import.meta.url),'utf8'),context);for(let i=0;i<30;i++)await Promise.resolve();const run=s=>vm.runInContext(s,context),node=id=>ids.get(id);
  return {run,node,document,window,context,api:window.ForgeSession,localStorage,storage,downloads,legacyError,
    at(date){now=new Date(date).getTime();},flush(){for(const [id,t]of [...timers])if(t.due<=now&&timers.delete(id))t.fn();},
    settle:async()=>{for(let i=0;i<30;i++)await Promise.resolve();},act(action,extra={}){const el=document.createElement('button');el.dataset={act:action,...extra};return node('app').emit('click',{target:el});},
    clickText(text){const scope=document.querySelectorAll('dialog[open]').at(-1)||document;const b=scope.querySelectorAll('button').find(n=>n.textContent===text);assert(b,'Missing button '+text);b.click();}};
}



function audioMock(){
  const contexts=[],events=[];let type='auto',musicPlaying=true;
  const session={get type(){return type;},set type(v){type=v;events.push('type:'+v);}};
  class AudioContext{
    constructor(){this.state='running';this.currentTime=0;this.destination={};this.oscillators=[];this.deferResume=false;contexts.push(this);events.push('construct');if(type!=='ambient')musicPlaying=false;}
    resume(){events.push('resume');this.state='running';if(type!=='ambient')musicPlaying=false;return this.deferResume?new Promise(resolve=>{this.finishResume=resolve;}):Promise.resolve();}
    suspend(){events.push('suspend');this.state='suspended';return Promise.resolve();}
    close(){events.push('close');this.state='closed';return Promise.resolve();}
    createOscillator(){const osc={frequency:{},connect(){},disconnect(){},start(){},stop(){}};this.oscillators.push(osc);return osc;}
    createGain(){return {connect(){},disconnect(){},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}};}
  }
  return {contexts,events,session,AudioContext,get musicPlaying(){return musicPlaying;}};
}
for(const enhanced of [false,true])test(`${enhanced?'enhanced':'original'} rest timer mixes with music, suspends during countdown and releases after its alert`,async()=>{
  const audio=audioMock(),h=await boot({enhanced,audioSession:audio.session,AudioContext:audio.AudioContext,userAgent:'iPhone'});
  h.run('startTimer(1)');await h.settle();
  assert.deepEqual(audio.events,['type:ambient','construct','resume','suspend']);
  const ctx=audio.contexts[0];assert.equal(ctx.state,'suspended');assert.equal(ctx.oscillators.length,0);assert.equal(audio.musicPlaying,true);
  h.at('2026-09-08T12:00:02-05:00');h.run('tickTimer()');await h.settle();
  assert.equal(ctx.oscillators.length,3);assert.equal(audio.musicPlaying,true);
  ctx.oscillators.forEach(osc=>osc.onended());await h.settle();
  assert.equal(ctx.state,'closed');assert.equal(h.run('audioCtx'),null);
});
test('stopping or pausing rest releases audio and resuming rest rearms a suspended mixable alert',async()=>{
  const audio=audioMock(),h=await boot({audioSession:audio.session,AudioContext:audio.AudioContext});
  h.run('startTimer(60)');await h.settle();h.api.pauseRest();assert.equal(audio.contexts[0].state,'closed');
  h.api.pauseRest();await h.settle();assert.equal(audio.contexts[1].state,'suspended');
  h.run('stopTimer()');assert.equal(audio.contexts[1].state,'closed');assert.equal(audio.musicPlaying,true);
});
test('shortening rest to zero alerts once and extending finished rest rearms audio',async()=>{
  const audio=audioMock(),h=await boot({audioSession:audio.session,AudioContext:audio.AudioContext});
  h.run('startTimer(30)');await h.settle();h.api.adjustRest(-30);await h.settle();
  const first=audio.contexts[0];assert.equal(first.oscillators.length,3);first.oscillators.forEach(osc=>osc.onended());
  h.api.adjustRest(30);await h.settle();assert.equal(audio.contexts[1].state,'suspended');assert.equal(h.run('timer.fired'),false);
  h.at('2026-09-08T12:00:31-05:00');h.run('tickTimer()');await h.settle();
  assert.equal(audio.contexts[1].oscillators.length,3);assert.equal(audio.musicPlaying,true);
});
test('iOS without a usable mixing API retains the visual timer without claiming audio',async()=>{
  for(const audioSession of [undefined,{set type(v){throw Error('Unsupported');}}, {get type(){return 'auto';},set type(v){}}]){
    const audio=audioMock(),h=await boot({audioSession,AudioContext:audio.AudioContext,userAgent:'iPhone'});
    h.run('startTimer(1)');await h.settle();assert.equal(audio.contexts.length,0);assert.equal(h.run('timer.total'),1);
    h.at('2026-09-08T12:00:02-05:00');h.run('tickTimer()');await h.settle();assert.equal(h.node('forge-rest-time').textContent,'0:00');
  }
});
test('dismissing an alert while audio resume is pending cannot play a stale beep',async()=>{
  const audio=audioMock(),h=await boot({audioSession:audio.session,AudioContext:audio.AudioContext});
  h.run('startTimer(1)');await h.settle();const ctx=audio.contexts[0];ctx.deferResume=true;
  h.at('2026-09-08T12:00:02-05:00');h.run('tickTimer()');await h.settle();h.run('stopTimer()');ctx.finishResume();await h.settle();
  assert.equal(ctx.state,'closed');assert.equal(ctx.oscillators.length,0);assert.equal(h.run('audioCtx'),null);
});
test('backgrounding Forge closes timer audio without changing its saved countdown',async()=>{
  const audio=audioMock(),h=await boot({audioSession:audio.session,AudioContext:audio.AudioContext});
  h.run('startTimer(60)');await h.settle();const saved=h.storage.get(R),ctx=audio.contexts[0];
  h.document.hidden=true;h.document.emit('visibilitychange');await h.settle();
  assert.equal(ctx.state,'closed');assert.equal(h.storage.get(R),saved);
  h.at('2026-09-08T12:01:01-05:00');h.document.emit('visibilitychange');await h.settle();
  assert.equal(ctx.oscillators.length,0);assert.equal(h.run('timer.fired'),true);
});
test('audio failures do not stop countdown completion or timer cleanup',async()=>{
  for(const fail of ['construct','resume','suspend']){
    const audio=audioMock();class FailingAudio extends audio.AudioContext{
      constructor(){super();if(fail==='construct')throw Error('Unavailable');}
      resume(){return fail==='resume'?Promise.reject(Error('Denied')):super.resume();}
      suspend(){return fail==='suspend'?Promise.reject(Error('Failed')):super.suspend();}
    }
    const h=await boot({audioSession:audio.session,AudioContext:FailingAudio});h.run('startTimer(1)');await h.settle();
    h.at('2026-09-08T12:00:02-05:00');h.run('tickTimer()');await h.settle();assert.equal(h.run('timer.fired'),true);
    h.run('stopTimer()');assert.equal(h.run('audioCtx'),null);
  }
});

test('live pause excludes elapsed pause time and persists a paused rest timer',async()=>{
 const h=await boot();assert.equal(h.legacyError,undefined);h.act('live',{key:'PUSH'});h.run('startTimer(90)');h.at('2026-09-08T12:00:20-05:00');h.api.pauseLive();assert.equal(h.api.elapsedMs(),20000);
 h.at('2026-09-08T12:05:20-05:00');assert.equal(h.api.elapsedMs(),20000);assert.equal(h.run('timer.pausedRemaining'),70000);h.api.pauseLive();h.at('2026-09-08T12:05:30-05:00');assert.equal(h.api.elapsedMs(),30000);assert.equal(h.run('timer.endAt-Date.now()'),60000);
 assert.equal(JSON.parse(h.storage.get(L)).pausedMs,300000);
});
test('rest survives refresh, uses wall time, and expired rest remains dismissible without replaying a sound',async()=>{
 const h=await boot();h.run('startTimer(60)');h.at('2026-09-08T12:00:22-05:00');h.run('tickTimer()');assert.equal(h.node('forge-rest-time').textContent,'0:38');
 const again=await boot({records:Object.fromEntries(h.storage)});assert.equal(again.run('timer.total'),60);again.at('2026-09-08T12:02:00-05:00');again.run('tickTimer()');assert.equal(again.node('forge-rest-time').textContent,'0:00');assert.equal(again.node('forge-rest').hidden,false);
 again.run('startTimer(30)');again.api.adjustRest(30);assert.equal(again.run('timer.endAt-Date.now()'),60000);again.run('stopTimer()');assert.equal(JSON.parse(again.storage.get(R)),null);
});
test('skipping and choosing exercises do not mark them done; revisiting done does not restart rest',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.node('forge-skip').click();assert.equal(h.run('state.live.exIdx'),1);assert.equal(h.run(`!!state.draft['PUSH-0-0']?.done`),false);
 h.api.goExercise(0);h.run(`state.draft['PUSH-0-0']={sets:[],done:true};startTimer(90)`);const end=h.run('timer.endAt');h.act('livedone');assert.equal(h.run('timer.endAt'),end);assert.equal(h.run('state.live.exIdx'),1);
});
test('cardio logs entered minutes rather than an unrecorded program default',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.api.goExercise(1);const field=h.node('app').querySelector('[data-act="forgemin"]');assert.equal(field.value,'');field.value='12';h.node('app').emit('input',{target:field});assert.equal(h.api.sessionItems(h.run(`dayBy('PUSH')`))['PUSH-0-1'].min,12);
 assert.equal(h.run(`!!state.draft['PUSH-0-1'].done`),false);
});
test('finishing confirms, keeps the start date across midnight, and logs only recorded data',async()=>{
 const h=await boot();h.at('2026-09-08T23:58:00-05:00');h.act('live',{key:'PUSH'});h.run('state.draft='+JSON.stringify(draft));h.at('2026-09-09T00:03:00-05:00');h.run('finishLive()');assert.equal(h.run('state.sessions.length'),0);h.clickText('Save and finish');await h.settle();
 assert.equal(h.run('state.sessions.length'),1);assert.equal(h.run('state.sessions[0].date'),'2026-09-08');assert.equal(h.run('state.sessions[0].dur'),5);assert.equal(h.run(`state.sessions[0].items['PUSH-0-0'].done`),false);assert.equal(h.run('state.live'),null);assert.equal(h.run('timer'),null);
});
test('failed session writes keep drafts and the interrupted save completes once after retry',async()=>{
 const h=await boot();h.run('state.draft='+JSON.stringify(draft));h.localStorage.blockedKey=S;await h.run(`logDay('PUSH')`);assert.equal(h.run('state.sessions.length'),0);assert.equal(h.run(`state.draft['PUSH-0-0'].note`),'Keep note');assert(h.storage.get(J));
 h.localStorage.blockedKey=null;h.clickText('Retry saving');await h.settle();assert.equal(h.run('state.sessions.length'),1);assert.equal(h.run(`state.draft['PUSH-0-0']`),undefined);assert.equal(JSON.parse(h.storage.get(J)),null);
});
test('reload recovers a partially saved session without duplicate history or erasing changed drafts',async()=>{
 const h=await boot();h.run('state.draft='+JSON.stringify(draft));h.run('saveDraft()');h.localStorage.blockedKey=D;await h.run(`logDay('PUSH')`);assert.equal(JSON.parse(h.storage.get(S)).length,1);
 const records=Object.fromEntries(h.storage);records[D]=JSON.stringify({...draft,'PULL-0-0':{sets:[],note:'Separate'}});const again=await boot({records});assert.equal(again.run('state.sessions.length'),1);assert.equal(again.run(`state.draft['PULL-0-0'].note`),'Separate');assert.equal(JSON.parse(again.storage.get(J)),null);
});
test('backup includes current drafts, active session and paused timer; restore requires confirmation',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.run('state.draft='+JSON.stringify(draft));h.run('startTimer(60)');h.api.pauseLive();h.run('exportData()');const saved=JSON.parse(await h.downloads.at(-1).blob.text());assert.equal(saved.version,3);assert.equal(saved.draft['PUSH-0-0'].note,'Keep note');assert(saved.live.pausedAt);assert(saved.rest.pausedRemaining);
 const target=await boot();await target.run('importData')(file(saved));assert.equal(target.run('state.live'),null);target.clickText('Restore backup');await target.settle();assert.equal(target.run(`state.draft['PUSH-0-0'].note`),'Keep note');assert(target.run('state.live.pausedAt'));
});
test('partial input stays editable and literal, while logging requires complete valid sets',async()=>{
 const h=await boot();h.run(`state.draft['PUSH-0-0']={sets:[{w:'10',r:''}]};state.openDay='PUSH';render()`);assert.equal(await h.run(`logDay('PUSH')`),false);assert.equal(h.run('state.sessions.length'),0);
 h.run(`state.draft['PUSH-0-0'].sets[0].w='" onfocus="alert(1)';render()`);const field=h.node('app').querySelector('[data-act="setw"]');assert.equal(field.getAttribute('onfocus'),null);assert.equal(field.value,'" onfocus="alert(1)');
});
test('delete Undo restores only that record and preserves later logged work',async()=>{
 const h=await boot();h.run('state.draft='+JSON.stringify(draft));await h.run(`logDay('PUSH')`);h.act('del',{idx:'0'});await h.settle();h.run('state.draft='+JSON.stringify(draft));await h.run(`logDay('PUSH')`);h.node('undoToast').querySelector('button').click();await h.settle();assert.equal(h.run('state.sessions.length'),2);
});
test('malformed backups are rejected before mutation and version 2 retains current drafts',async()=>{
 const h=await boot();assert.throws(()=>h.api.parseBackup({app:'other',sessions:[]}));assert.throws(()=>h.api.parseBackup({app:'forge',version:99,sessions:[]}));assert.throws(()=>h.api.parseBackup({sessions:[{date:'2026-02-31',type:'PUSH',items:{}}]}));assert.throws(()=>h.api.parseBackup(JSON.parse('{"sessions":[],"draft":{"__proto__":{}}}')));
 h.run('state.draft='+JSON.stringify(draft));await h.run('importData')(file({app:'forge',version:2,sessions:[]}));h.clickText('Restore backup');await h.settle();assert.equal(h.run(`state.draft['PUSH-0-0'].note`),'Keep note');
});
test('empty sessions can end without history and clearing drafts requires confirmation',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.run('finishLive()');h.clickText('End session');await h.settle();assert.equal(h.run('state.sessions.length'),0);assert.equal(h.run('state.live'),null);
 h.run('state.draft='+JSON.stringify(draft));h.act('clearday',{key:'PUSH'});h.clickText('Cancel');assert(h.run(`state.draft['PUSH-0-0']`));
});
test('unreadable saved bytes are preserved and can be backed up before confirmed recovery',async()=>{
 const raw='{broken json',h=await boot({records:{[S]:raw}});assert.equal(h.api.blocked,true);h.run('save()');assert.equal(h.storage.get(S),raw);h.run('exportData()');const recovery=JSON.parse(await h.downloads.at(-1).blob.text());assert.equal(recovery.records[S],raw);
 await h.run('importData')(file({app:'forge',version:3,sessions:[],draft:{},live:null,swaps:{},order:{},rest:null}));assert.equal(h.api.blocked,true);h.clickText('Restore backup');await h.settle();assert.equal(h.api.blocked,false);assert.equal(h.storage.get(S),'[]');
});
test('a late wake-lock request is released after the session ends',async()=>{
 const h=await boot();let complete,releases=0;h.context.navigator.wakeLock={request:()=>new Promise(r=>complete=r)};h.act('live',{key:'PUSH'});h.run('finishLive()');h.clickText('End session');await h.settle();
 complete({release(){releases++;return Promise.resolve();},addEventListener(){}});await h.settle();assert.equal(releases,1);assert.equal(h.run('__wakeLock'),null);
});

test('a durable session updates history and records and restores record feedback',async()=>{
 const prior={id:'older',date:'2026-09-07',type:'PUSH',items:{'PUSH-0-0':{sets:[{w:'5',r:'4'}],name:'Recorded movement'}}},h=await boot({records:{[S]:JSON.stringify([prior])}});
 h.run('state.draft='+JSON.stringify(draft));assert.equal(await h.run("logDay('PUSH')"),true);
 assert.equal(h.run('state.sessions.length'),2);assert.equal(h.run('recordsList()[0].w'),'10');assert.equal(h.run('stats().thisWeek'),2);
 assert(h.run('state.prCel?.prs.length===1'));
});
test('last recorded uses dates after importing out-of-order sessions',async()=>{
 const rows=[{id:'newer',date:'2026-09-08',type:'PUSH',items:{'PUSH-0-0':{sets:[{w:'10',r:'4'}]}}},{id:'older',date:'2026-09-06',type:'PUSH',items:{'PUSH-0-0':{sets:[{w:'5',r:'4'}]}}}],h=await boot({records:{[S]:JSON.stringify(rows)}});
 assert.equal(h.run("lastSets('PUSH-0-0')[0].w"),'10');assert.equal(h.run('stats().last.id'),'newer');assert.equal(h.storage.get(S),JSON.stringify(rows));
});

test('finish summary describes only saved entries, including zero elapsed minutes',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.run('state.draft='+JSON.stringify(draft));await h.run("logDay('PUSH')");
 const summary=h.node('forge-session-summary');assert(summary);assert.match(summary.textContent,/1 exercise entry.*1 recorded set.*0:00 elapsed/);assert.doesNotMatch(summary.textContent,/80 workouts/);assert.equal(h.run('state.prCel'),null);
 h.clickText('View saved session');assert.equal(h.run('state.openSections.log'),true);const index=h.run('state.sessions.length-1');assert.equal(h.node('app').querySelector('[data-act="del"][data-idx="'+index+'"]').closest('.row').scrolled,true);
});
test('pending and failed draft writes stay visibly unsaved and settle in order',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});let release;const gate=new Promise(resolve=>release=resolve);
 h.window.storage={set:async(key,value)=>{if(key===D)await gate;h.storage.set(key,value);},get:async key=>({value:h.storage.get(key)})};
 h.run('state.draft='+JSON.stringify(draft));h.run('saveDraft()');h.run("state.draft['PUSH-0-0'].note='Latest note';saveDraft()");await h.settle();assert.match(h.node('app').querySelector('.forge-draft-status').textContent,/Saving/);assert.equal(h.window.emit('beforeunload').prevented,true);
 release();await h.settle();assert.equal(JSON.parse(h.storage.get(D))['PUSH-0-0'].note,'Latest note');assert.match(h.node('app').querySelector('.forge-draft-status').textContent,/Draft saved/);assert.equal(h.window.emit('beforeunload').prevented,undefined);
 h.window.storage=undefined;h.localStorage.blockedKey=D;h.run('saveDraft()');assert.match(h.node('app').querySelector('.forge-draft-status').textContent,/Not saved/);
});
test('active session and selected exercise survive reload and clocks catch up after locking',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.api.goExercise(1);h.run('state.draft='+JSON.stringify(draft));h.run('saveDraft();startTimer(90)');
 const again=await boot({records:Object.fromEntries(h.storage)});assert.equal(again.run('state.live.exIdx'),1);assert.equal(again.run("state.draft['PUSH-0-0'].note"),'Keep note');
 again.document.hidden=true;again.at('2026-09-08T12:05:00-05:00');again.document.hidden=false;again.window.emit('pageshow');assert.equal(again.node('liveClock').textContent,'5:00');assert.equal(again.node('forge-rest-time').textContent,'0:00');
});
test('rest cleanup failure retains the pending save until recovery and never duplicates history',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.run('state.draft='+JSON.stringify(draft));h.run('saveDraft();startTimer(60)');h.localStorage.blockedKey=R;
 assert.equal(await h.run("logDay('PUSH')"),false);assert.equal(h.run('state.sessions.length'),1);assert.equal(h.run('state.handoff'),undefined);assert.equal(h.run('state.prCel'),null);assert(h.storage.get(J));
 const again=await boot({records:Object.fromEntries(h.storage)});await again.settle();assert.equal(again.run('state.sessions.length'),1);assert.equal(JSON.parse(again.storage.get(R)),null);assert.equal(JSON.parse(again.storage.get(J)),null);assert(again.node('forge-session-summary'));
});
test('failed deletion keeps the session and personal record until a verified deletion',async()=>{
 const h=await boot();h.run('state.draft='+JSON.stringify(draft));await h.run("logDay('PUSH')");const bytes=h.storage.get(S);h.localStorage.blockedKey=S;h.act('del',{idx:'0'});await h.settle();assert.equal(h.run('state.sessions.length'),1);assert.equal(h.storage.get(S),bytes);assert.equal(h.run('recordsList().length'),1);
 h.localStorage.blockedKey=null;h.act('del',{idx:'0'});await h.settle();assert.equal(h.run('state.sessions.length'),0);assert.equal(h.run('recordsList().length'),0);
});
test('dated history maps deletion back to the right original record after an import',async()=>{
 const rows=[{id:'newer',date:'2026-09-08',type:'PUSH',items:{'PUSH-0-0':{sets:[{w:'10',r:'4'}]}}},{id:'older',date:'2026-09-06',type:'PUSH',items:{'PUSH-0-0':{sets:[{w:'5',r:'4'}]}}}],h=await boot({records:{[S]:JSON.stringify(rows)}});
 h.run('state.openSections.log=true;render()');const first=h.node('app').querySelector('[data-act="del"]');assert.equal(first.dataset.idx,'0');h.act('del',{idx:first.dataset.idx});await h.settle();assert.equal(h.run('state.sessions[0].id'),'older');assert.equal(h.run('recordsList()[0].w'),'5');
});
test('future records and entries beyond the season do not inflate current progress',async()=>{
 const rows=[{id:'today',date:'2026-09-08',type:'PUSH',items:{'PUSH-0-0':{sets:[{w:'5',r:'4'}]}}},{id:'future',date:'2027-01-04',type:'PUSH',items:{'PUSH-0-0':{sets:[{w:'10',r:'4'}]}}}],h=await boot({records:{[S]:JSON.stringify(rows)}});
 assert.equal(h.run('stats().total'),1);assert.equal(h.run('stats().thisWeek'),1);assert.equal(h.run("lastSessionFor('PUSH-0-0').date"),'2026-09-08');assert.equal(h.run("prFor('PUSH-0-0').w"),'5');h.at('2027-01-04T12:00:00-06:00');assert.equal(h.run('stats().season'),0);assert.equal(h.storage.get(S),JSON.stringify(rows));
});
test('first entries establish baselines; unsaved comparisons and failed commits do not announce records',async()=>{
 const h=await boot();h.run('state.draft='+JSON.stringify(draft));assert.equal(h.run("draftBeatsPR('PUSH-0-0')"),false);await h.run("logDay('PUSH')");assert.equal(h.run('state.prCel'),null);
 h.run('state.draft='+JSON.stringify(draft));h.run("state.draft['PUSH-0-0'].sets[0].w='11'");assert.equal(h.run("draftBeatsPR('PUSH-0-0')"),true);h.localStorage.blockedKey=S;await h.run("logDay('PUSH')");assert.equal(h.run('state.prCel'),null);assert.equal(h.run('recordsList()[0].w'),'10');
});
test('record modal uses native dismissal and i explanation without dismissing on interior clicks',async()=>{
 const h=await boot();h.run('state.draft='+JSON.stringify(draft));await h.run("logDay('PUSH')");h.run('state.draft='+JSON.stringify(draft));h.run("state.draft['PUSH-0-0'].sets[0].w='11'");await h.run("logDay('PUSH')");
 const modal=h.node('app').querySelector('dialog.forge-record-dialog');assert.equal(modal.open,true);assert.equal(modal.dataset.act,undefined);assert(h.node('forge-record-info'));assert.equal(h.node('forge-record-info').parentNode,modal.firstElementChild);modal.emit('cancel');assert.equal(h.run('state.prCel'),null);assert.equal(h.node('app').querySelector('dialog.forge-record-dialog'),null);
});

test('cancel discards an accidental workout without adding a history entry and stays cancelled after reopening',async()=>{
 const saved=[{id:'prior',date:'2026-09-07',type:'PULL',items:{}}],h=await boot({records:{[S]:JSON.stringify(saved)}});
 h.act('live',{key:'PUSH'});assert(h.node('forge-cancel'));h.node('forge-cancel').click();
 assert(h.run('!!state.live'));h.clickText('Discard workout');await h.settle();
 assert.equal(h.run('state.live'),null);assert.equal(h.run('timer'),null);assert.equal(h.storage.get(S),JSON.stringify(saved));
 assert.equal(h.run('!!state.handoff'),false);assert.equal(h.run('!!state.prCel'),false);
 const again=await boot({records:Object.fromEntries(h.storage)});assert.equal(again.run('state.live'),null);assert.equal(again.run('state.sessions.length'),1);
});
test('cancel bypasses incomplete-set validation, clears rest, and keeps other workout drafts',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});
 h.run(`state.draft={'PUSH-0-0':{sets:[{w:'oops',r:''}],note:'unfinished'},'PULL-0-0':{sets:[{w:'20',r:'5'}],note:'Keep other workout'}};saveDraft();startTimer(90)`);
 h.api.pauseLive();h.api.cancelLive();h.clickText('Discard workout');await h.settle();
 assert.equal(h.run('state.live'),null);assert.equal(h.run('state.sessions.length'),0);assert.equal(h.run(`state.draft['PUSH-0-0']`),undefined);
 assert.equal(h.run(`state.draft['PULL-0-0'].note`),'Keep other workout');assert.equal(h.storage.get(R),'null');assert.equal(h.node('forge-rest').hidden,true);
});
test('keeping a workout leaves its timer and unfinished entries untouched',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.run('state.draft='+JSON.stringify(draft)+';saveDraft();startTimer(60)');
 const before=JSON.stringify(Object.fromEntries(h.storage));h.api.cancelLive();h.clickText('Keep working out');await h.settle();
 assert.equal(JSON.stringify(Object.fromEntries(h.storage)),before);assert(h.run('!!state.live'));assert(h.run('!!timer'));
});
test('failed cancellation restores prior draft and clock records without logging a session',async()=>{
 for(const key of [D,R,L]){
  const h=await boot();h.act('live',{key:'PUSH'});h.run('state.draft='+JSON.stringify(draft)+';saveDraft();startTimer(60)');
  const before=[D,R,L].map(k=>h.storage.get(k));h.localStorage.blockedKey=key;
  h.api.cancelLive();h.clickText('Discard workout');await h.settle();
  assert.deepEqual([D,R,L].map(k=>h.storage.get(k)),before);assert(h.run('!!state.live'));assert.equal(h.run('state.sessions.length'),0);assert.equal(h.run(`state.draft['PUSH-0-0'].note`),'Keep note');
  h.localStorage.blockedKey=null;h.api.cancelLive();h.clickText('Discard workout');await h.settle();assert.equal(h.run('state.live'),null);
 }
});
test('rest expiry cannot overwrite the cleared timer while cancellation saves asynchronously',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.run('startTimer(60)');
 h.window.storage={set:async(key,value)=>{h.storage.set(key,value);if(key===R){h.run('timer.endAt=Date.now()-1;tickTimer()');}return {};},get:async key=>({value:h.storage.get(key)})};
 h.api.cancelLive();h.clickText('Discard workout');await h.settle();
 assert.equal(h.storage.get(R),'null');assert.equal(h.storage.get(L),'null');assert.equal(h.run('state.live'),null);assert.equal(h.run('state.sessions.length'),0);
});

test('September 21 season includes its first day and preserves earlier workout history',async()=>{
 const rows=[{id:'before',date:'2026-09-20',type:'PUSH',items:{}},{id:'start',date:'2026-09-21',type:'PUSH',items:{}}],h=await boot({records:{[S]:JSON.stringify(rows)}});
 h.at('2026-09-22T12:00:00-05:00');assert.equal(h.run('stats().season'),1);assert.equal(h.run('stats().total'),2);assert.equal(h.run('SEASON_START_ISO'),'2026-09-21');assert.equal(h.run('SEASON_GOAL'),80);assert.equal(h.run('SEASON_END'),Date.UTC(2026,11,31));assert.equal(h.storage.get(S),JSON.stringify(rows));assert.match(html,/Season · Sep 21 → Dec 31/);
});

function wakeMock(){
 const locks=[];let calls=0,deny=false,resolve=null,delay=false;
 return {locks,get calls(){return calls;},set deny(v){deny=v;},set delay(v){delay=v;},resolve(){resolve?.();},async request(type){
   assert.equal(type,'screen');calls++;if(deny)throw Error('Denied');if(delay)await new Promise(r=>resolve=r);
   const events=[],lock={released:false,addEventListener(type,fn){if(type==='release')events.push(fn);},async release(){this.released=true;events.forEach(fn=>fn());}};locks.push(lock);return lock;
 }};
}
test('screen stays awake for a hidden workout and releases on pause and finish',async()=>{
 const wake=wakeMock(),h=await boot({wakeLock:wake});assert.equal(wake.calls,0);
 h.act('live',{key:'PUSH'});await h.settle();assert.equal(wake.calls,1);assert.match(h.document.querySelector('.forge-live .forge-wake-status').textContent,/Screen stays awake/);
 h.act('livehide');await h.settle();assert.equal(wake.locks[0].released,false);
 h.api.pauseLive();await h.settle();assert.equal(wake.locks[0].released,true);
 h.api.pauseLive();await h.settle();assert.equal(wake.calls,2);
 h.act('livefinish');h.clickText('End session');await h.settle();assert.equal(wake.locks[1].released,true);
});
test('rest timers alone acquire a lock, release on pause or expiry and resume correctly',async()=>{
 const wake=wakeMock(),h=await boot({wakeLock:wake});h.run('startTimer(60)');await h.settle();assert.equal(wake.calls,1);
 h.api.pauseRest();await h.settle();assert.equal(wake.locks[0].released,true);
 h.api.pauseRest();await h.settle();assert.equal(wake.calls,2);
 h.at('2026-09-08T12:01:01-05:00');h.run('tickTimer()');await h.settle();assert.equal(wake.locks[1].released,true);
});
test('returning to Forge and system release reacquire a single wake lock',async()=>{
 const wake=wakeMock(),h=await boot({wakeLock:wake});h.run('startTimer(180)');await h.settle();
 h.document.hidden=true;h.document.emit('visibilitychange');await h.settle();assert.equal(wake.locks[0].released,true);
 h.document.hidden=false;h.document.emit('visibilitychange');h.window.emit('pageshow');await h.settle();assert.equal(wake.calls,2);
 await wake.locks[1].release();h.at('2026-09-08T12:00:02-05:00');h.flush();await h.settle();assert.equal(wake.calls,3);
 h.run('stopTimer()');await h.settle();assert.equal(wake.locks[2].released,true);
});
test('wake request resolving after timer dismissal releases immediately',async()=>{
 const wake=wakeMock();wake.delay=true;const h=await boot({wakeLock:wake});h.run('startTimer(60)');await h.settle();
 h.run('stopTimer()');wake.resolve();await h.settle();assert.equal(wake.locks[0].released,true);assert.equal(h.run('__wakeLock'),null);
});
test('denied wake lock is visible, retries are bounded, and manual retry can recover',async()=>{
 const wake=wakeMock();wake.deny=true;const h=await boot({wakeLock:wake});h.run('startTimer(60)');await h.settle();
 assert.match(h.document.querySelector('.forge-wake-status').textContent,/may sleep/);
 for(let i=0;i<10;i++)h.run('tickTimer()');await h.settle();assert.equal(wake.calls,1);
 wake.deny=false;h.document.querySelector('.forge-wake-status').click();await h.settle();assert.equal(wake.calls,2);assert.match(h.document.querySelector('.forge-wake-status').textContent,/stays awake/);
});
test('focus workout pins the page behind it so typing cannot scroll the workout list into view',async()=>{
 const h=await boot();let restored=null;h.window.scrollY=640;h.window.scrollTo=(x,y)=>{restored=y;};
 h.run(readFileSync(new URL('../../shared/forge-focus.js',import.meta.url),'utf8'));
 h.act('live',{key:'PUSH'});await h.settle();
 const body=h.document.body.style;
 assert.equal(body.position,'fixed','the page behind focus mode cannot scroll');assert.equal(body.top,'-640px','the list keeps its place underneath');
 h.run("state.live.hidden=true;render()");await h.settle();
 assert.equal(body.position,'','leaving focus mode frees the page');assert.equal(restored,640,'and puts the list back where it was');
});
test('focus workout shows an open notes box with last time\'s note on a cardio exercise',async()=>{
 const h=await boot();
 h.run(readFileSync(new URL('../../shared/forge-focus.js',import.meta.url),'utf8'));
 const eid=h.run("(function(){var it=orderedItems(dayBy('PUSH')).find(function(x){return x.track==='cardio';});return effId(it);})()");
 h.run("state.sessions.push({id:'n1',date:todayISO(),type:'PUSH',dur:30,items:{"+JSON.stringify(eid)+":{done:true,min:15,note:'Started too fast'}}})");
 h.act('live',{key:'PUSH'});await h.settle();
 h.run("state.live.exIdx=orderedItems(dayBy('PUSH')).findIndex(function(x){return x.track==='cardio';});render()");await h.settle();
 const box=h.document.querySelector('.forge-focus .ff-note');
 assert(box,'notes sit on the workout screen');assert.equal(box.tagName,'SECTION','notes are open, not folded away');
 assert.match(box.querySelector('.ff-note-last').textContent,/Started too fast/,'last time\'s note is there to read');
 assert(box.querySelector('textarea[data-act="note"]'),'a text box takes the new note');
});
test('focus workout retries screen awake on interaction and keeps it through rest',async()=>{
 const wake=wakeMock();wake.deny=true;
 const h=await boot({wakeLock:wake});
 h.run(readFileSync(new URL('../../shared/forge-focus.js',import.meta.url),'utf8'));
 h.act('live',{key:'PUSH'});await h.settle();
 const notice=()=>h.document.querySelector('.forge-focus .ff-wake-notice');
 const menuStatus=()=>h.document.querySelector('.ff-menu .forge-wake-status');
 assert.equal(notice().hidden,false);
 assert.match(notice().textContent,/tap to retry/);
 wake.deny=false;
 h.node('app').emit('click',{isTrusted:true,target:h.document.querySelector('[data-ff="menu"]')});await h.settle();
 assert.equal(wake.calls,2);
 assert.equal(notice().hidden,true);
 assert.equal(menuStatus().textContent,'Screen stays awake');
 h.run('startTimer(30)');h.run('stopTimer()');await h.settle();
 assert.equal(wake.locks[0].released,false);
 h.api.pauseLive();await h.settle();
 assert.equal(wake.locks[0].released,true);
 assert.equal(menuStatus().textContent,'Screen can sleep');
 h.api.pauseLive();await h.settle();
 assert.equal(wake.calls,3);
});
test('a pending request from a hidden page cannot block or replace its foreground lock',async()=>{
 const resolvers=[],wake={request:()=>new Promise(resolve=>resolvers.push(resolve))};
 const h=await boot({wakeLock:wake});
 h.act('live',{key:'PUSH'});
 assert.equal(resolvers.length,1,'the request starts in the workout action itself');
 h.document.hidden=true;h.document.emit('visibilitychange');
 h.document.hidden=false;h.document.emit('visibilitychange');h.window.emit('focus');
 assert.equal(resolvers.length,2,'returning immediately can request a new lock');
 const sentinel=()=>({released:false,release(){this.released=true;},addEventListener(){}});
 const current=sentinel(),stale=sentinel();
 resolvers[1](current);await h.settle();resolvers[0](stale);await h.settle();
 assert.equal(stale.released,true);assert.equal(current.released,false);
 assert.equal(h.run('__wakeLock'),current);
});
test('unsupported screen-awake API does not interrupt workout timing or saving',async()=>{
 const h=await boot();h.run('startTimer(60)');await h.settle();assert.match(h.document.querySelector('.forge-wake-status').textContent,/unavailable/);assert.equal(h.run('timer.total'),60);
});
function goalClick(h,action,data={}){const el=h.document.createElement('button');el.dataset={goalAction:action,...data};h.node('app').emit('click',{target:el});}
function fillGoal(h,values){const form=h.document.querySelector('.fg-editor');for(const [name,value]of Object.entries(values))form.querySelector(`[name="${name}"]`).value=value;h.node('app').emit('input',{target:form.querySelector('input')});return form;}
test('optional effort and zero bodyweight survive the set-editor redraw and save in the original fields',async()=>{
 const h=await boot({goals:true});goalClick(h,'open',{goal:'bench'});goalClick(h,'set',{key:'0-d1-0-0'});fillGoal(h,{w:'0',r:'6',e:'8'});
 const again=await boot({goals:true,records:Object.fromEntries(h.storage)});goalClick(again,'open',{goal:'bench'});const form=again.document.querySelector('.fg-editor');
 for(const [name,value]of Object.entries({w:'0',r:'6',e:'8'}))assert.equal(form.querySelector(`[name="${name}"]`).value,value);
 again.node('app').emit('submit',{target:form});const p=again.window.ForgeGoals.snapshot().plans.bench;
 assert.equal(p.done['0-d1-0-0'].w,'0');assert.equal(p.done['0-d1-0-0'].r,'6');assert.equal(p.done['0-d1-0-0'].e,'8');assert.equal(p.draft,null);
});
test('run editor calculates as typed, persists short runs and restores its draft after reopening',async()=>{
 const h=await boot({goals:true});goalClick(h,'open',{goal:'run'});goalClick(h,'set',{key:'0-d1-0-0'});
 let form=fillGoal(h,{w:'15:00',distance:'1.5',unit:'mi'});assert.match(form.querySelector('.fg-run-result').textContent,/10:00.*6.0 mph/);
 const again=await boot({goals:true,records:Object.fromEntries(h.storage)});goalClick(again,'open',{goal:'run'});form=again.document.querySelector('.fg-editor');assert.equal(form.querySelector('[name="distance"]').value,'1.5');
 again.node('app').emit('submit',{target:form});assert.match(again.document.querySelector('.fg-run-summary').textContent,/10:00/);
 const p=again.window.ForgeGoals.snapshot().plans.run;assert.equal(p.done['0-d1-0-0'].distance,'1.5');assert.equal(p.baseConfirmed,false);
 goalClick(again,'finish');assert.ok(again.window.ForgeGoals.snapshot().plans.run.completed['0-d1']);
});
test('completed 5K updates training paces while a later shorter trial preserves that benchmark',async()=>{
 const h=await boot({goals:true});goalClick(h,'open',{goal:'run'});goalClick(h,'set',{key:'0-d1-0-0'});
 let form=fillGoal(h,{w:'27:00',distance:'5',unit:'km'});h.node('app').emit('submit',{target:form});assert.equal(h.window.ForgeGoals.snapshot().plans.run.base,'27:00');
 goalClick(h,'week',{week:'4'});goalClick(h,'set',{key:'4-d1-0-0'});form=fillGoal(h,{w:'12:00',distance:'1',unit:'mi'});h.node('app').emit('submit',{target:form});assert.equal(h.window.ForgeGoals.snapshot().plans.run.base,'27:00');
 goalClick(h,'set',{key:'4-d1-0-0'});goalClick(h,'clear',{key:'4-d1-0-0'});assert.equal(h.window.ForgeGoals.snapshot().plans.run.base,'27:00');
});


test('finish validation returns to the incomplete exercise without losing entries',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});h.run(`state.draft['PUSH-0-0']={sets:[{w:'10',r:''}],note:'Keep this'};state.live.exIdx=2;render();finishLive()`);
 assert.equal(h.run('state.live.exIdx'),0);assert.equal(h.run(`state.draft['PUSH-0-0'].note`),'Keep this');assert.equal(h.run('state.sessions.length'),0);assert.match(h.node('forge-entry-error').textContent,/partial set/);assert.equal(h.context.document.activeElement.dataset.id,'PUSH-0-0');
});
test('Escape dismisses confirmation and restores the invoking control',async()=>{
 const h=await boot();h.act('live',{key:'PUSH'});const finish=h.node('app').querySelector('[data-act="livefinish"]');finish.focus();h.run('finishLive()');h.node('forge-confirm').emit('cancel');assert.equal(h.node('forge-confirm'),undefined);assert.equal(h.context.document.activeElement,finish);assert(h.run('state.live'));assert.equal(h.run('state.sessions.length'),0);
});

test('the home split only offers supported equipment and retains original identities in records and drafts',async()=>{
 const h=await boot({realProgram:true,records:{
   [S]:JSON.stringify([{date:'2026-09-05',type:'PUSH',items:{'PUSH-1-1':{sets:[{w:'225',r:'5'}]}}}]),
   [D]:JSON.stringify({'PUSH-1-1':{sets:[{w:'185',r:'5'}]}}),
   'forge:swaps:v1':JSON.stringify({'PUSH-1-1':2})
 }});
 assert.equal(h.legacyError,undefined);
 assert.doesNotMatch(h.run("JSON.stringify(PROGRAM)+JSON.stringify(SWAPS)"),/barbell|cable|med.ball|kettlebell|rower|bike|machine|plyo box|band pull|pull-up|lat pulldown|sled|stairmaster|bar dip/i);
 const it="allItems(dayBy('PUSH')).find(it=>it.n==='Dumbbell bench press')";
 assert.equal(h.run('effName('+it+')'),'Dumbbell bench press');
 assert.equal(h.run('effId('+it+')'),'PUSH-1-1~1');
 assert.equal(h.run("nameForEid('PUSH-1-1')"),'Barbell bench press');
 assert.equal(h.run("nameForEid('PUSH-1-1~2')"),'Machine chest press');
 assert.equal(h.run('lastSets(effId('+it+'))'),null);
 assert.equal(h.run("recordsList()[0].name"),'Barbell bench press');
 h.run("state.draft['PUSH-1-1~1']={sets:[{w:'35',r:'8'}]}");
 await h.run("logDay('PUSH')");
 assert.equal(h.run("state.sessions.at(-1).items['PUSH-1-1'].name"),'Barbell bench press');
 assert.equal(h.run("state.sessions.at(-1).items['PUSH-1-1~1'].name"),'Dumbbell bench press');
 assert.equal(h.run("Object.keys(state.draft).length"),0);
 h.act('swap',{id:'PUSH-1-1',idx:'1'});
 const variant=h.run('effId('+it+')');assert.equal(h.run('nameForEid('+JSON.stringify(variant)+')'),'Neutral-grip dumbbell bench press');
 h.run("state.draft[effId(allItems(dayBy('ENGINE')).find(it=>it.track==='cardio'))]={min:'12',sets:[]}");
 await h.run("logDay('ENGINE')");assert.equal(h.run("Object.values(state.sessions.at(-1).items)[0].mode"),'Treadmill');
});

test('split tabs open the requested workouts and preserve an unfinished optional plan',async()=>{
 const h=await boot({goals:true,realProgram:true});
 const route=hash=>{h.context.location.hash=hash;h.window.emit('hashchange');};
 for(const key of ['push','legs','pull','engine']){
   route('#workout-'+key);
   assert.equal(h.document.querySelectorAll('.forge-day-card').length,1);
   assert.equal(h.document.querySelector('.forge-day-card').dataset.key,key.toUpperCase());
   assert.equal(h.document.querySelector('.fg-feature [data-act="live"]').dataset.key,key.toUpperCase());
   assert.equal(h.document.querySelector('.fg-card'),null);
 }
 assert.equal(h.storage.get('forge:goals:v1'),undefined);
 route('');assert.equal(h.document.querySelectorAll('.fg-card').length,4);
 goalClick(h,'open',{goal:'bench'});goalClick(h,'set',{key:'0-d1-0-0'});
 fillGoal(h,{w:'25',r:'8',e:'7'});
 route('#workout-pull');route('#goal-bench');
 assert.equal(h.document.querySelector('.fg-editor [name="w"]').value,'25');
 assert.equal(h.window.ForgeGoals.snapshot().plans.bench.draft.key,'0-d1-0-0');
});

test('score bank and history retain set-level shortfalls, skipped work and the full denominator',async()=>{
 const h=await boot();
 h.run(`const scoreDay=dayBy('PUSH'), lift=scoreDay.sections[0].items[0]; lift.sets=4; lift.reps='10';`);
 h.run(`state.draft={'PUSH-0-0':{sets:[10,10,10,6].map(r=>({w:60,r}))},'PUSH-0-1':{skipped:true,sets:[]}}`);
 const score=h.run(`ForgeScore.split(scoreDay,state.draft,true)`);
 assert.equal(score.value,60); // 3.6 of six equal shares: four sets, a timed entry and a check.
 assert.equal(score.rows[0].short,1);assert.equal(score.rows[1].skipped,1);assert.equal(score.rows[2].missed,1);
 await h.run("logDay('PUSH')");const saved=JSON.parse(h.storage.get(S))[0];
 assert.equal(saved.score.value,60);assert.equal(saved.items['PUSH-0-1'].skipped,true);
 const restored=await boot({records:Object.fromEntries(h.storage)});assert.equal(restored.run('state.sessions[0].score.value'),60);
});
test('one-rep placeholders, extra reps, editing, bodyweight and skips have bounded scores',async()=>{
 const h=await boot();const graded=h.run(`(sets,skipped=false)=>ForgeScore.evaluate([{name:'Press',target:10,actual:sets.map(s=>ForgeScore.reps(s,'Dumbbell press')),skipped}],true)`);
 assert.equal(graded([10,10,10,6].map(r=>({w:80,r}))).value,90);
 assert.equal(graded([14,10,10,6].map(r=>({w:80,r}))).value,90);
 assert.equal(graded([{w:0,r:1},{w:'',r:10},null,null],true).value,0);
 assert.equal(graded([{w:80,r:10},null,null,null],true).value,25);
 assert.equal(h.run("ForgeScore.reps({w:'',r:8},'Kneeling ab-wheel rollout')"),8);
 assert.equal(graded([10,10,10,10].map(r=>({w:80,r}))).value,100);
});
test('timed and goal-plan sets use their own completion targets',async()=>{
 const h=await boot({goals:true});
 assert.equal(h.run(`ForgeScore.split(dayBy('PUSH'),{'PUSH-0-1':{min:7.5}},true).value`),12.5);
 assert.equal(h.run(`(()=>{const p=window.ForgeGoalModel.fresh();p.done['0-d1-0-0']={w:'12:00',distance:'2.5',unit:'km'};return ForgeScore.goal('run',p,0,'d1',true).value})()`),50);
});

test('live exercise points track available minutes, logged sets, skips and corrections',async()=>{
 const h=await boot();
 const score=h.run(`(lift={},cardio={},check={},final=false)=>ForgeScore.split(dayBy('PUSH'),{
   'PUSH-0-0':lift,'PUSH-0-1':cardio,'PUSH-0-2':check
 },final)`);
 // Two sets, a timed exercise and a check are worth 25 points each.
 for(const [min,earned,left] of [[0,0,25],[3,5,20],[12,20,5],[15,25,0],[18,25,0],[6,10,15]]) {
   const s=score({}, {min});
   assert.equal(s.value,earned);assert.equal(s.remaining,100-earned);assert.equal(s.rows[1].remaining,left);
 }
 for(const closed of [{done:true},{skipped:true}]){
   const s=score({}, {min:6,...closed});
   assert.equal(s.value,10);assert.equal(s.remaining,75);assert.equal(s.rows[1].remaining,0);
 }
 assert.equal(score({}, {min:6}, {}, true).remaining,0);
 const target=h.run("Number.parseInt(dayBy('PUSH').sections[0].items[0].reps)");
 const lift={sets:[{w:60,r:target},{w:60,r:''}]};
 assert.equal(score(lift).rows[0].remaining,25,'filling only the weight reserves the next set');
 assert.equal(score({...lift,skipped:true}).rows[0].remaining,0);
 lift.sets[1].r=1;
 const short=score(lift);assert.equal(short.rows[0].remaining,0);assert(short.value<50);
 lift.sets[1].r=target;
 assert.equal(score(lift).value,50);
 assert.equal(score(lift,{}, {done:true}).remaining,25);
 const warmup=h.run(`minutes=>ForgeScore.evaluate([
   {name:'Warm-up',tracksMinutes:true,target:15,actual:[minutes]},
   {name:'Row',target:10,actual:[6,...Array(32).fill(null)]}
 ])`);
 assert.equal(warmup(3).forfeited,1.2);assert.equal(warmup(4).forfeited,1.2);
});

test('the paused Pull benchmark uses its own baseline, live final-set target and saved result',async()=>{
 const h=await boot({realProgram:true,goals:true});
 h.run(`const pullDay=dayBy('PULL'), row=allItems(pullDay).find(it=>it.benchmark), rowId=effId(row);
   const rowSets=(reps,w=80)=>reps.map(r=>({r,w}));
   const recordRow=(date,reps,w=80)=>({date,type:'PULL',items:{[rowId]:{name:effName(row),sets:rowSets(reps,w)}}});
   state.sessions=[recordRow('2026-09-01',[11,10,10,10]),recordRow('2026-09-04',[10,10,9,8])];`);
 assert.equal(h.run('effName(row)'),'Chest-supported row with two-second pause');
 assert.equal(h.run('dayBenchmark(pullDay).goal'),38);
 h.run('state.draft[rowId]={sets:rowSets([10,10,9])}');
 assert.equal(h.run('dayBenchmark(pullDay).title'),'9 reps to beat last time');
 h.run('state.draft[rowId].sets.push({r:9,w:80})');
 await h.run("logDay('PULL')");
 const saved=JSON.parse(h.storage.get(S)).at(-1);
 assert.equal(saved.benchmark.title,'Beat last time · 38 reps at 80 lb');
 assert.equal(saved.benchmark.id,h.run('rowId'));
 assert.match(saved.benchmark.detail,/Previous best 41/);
 assert.equal(saved.score.rows.find(r=>r.name===saved.benchmark.name).credit,4);
 const restored=await boot({realProgram:true,records:Object.fromEntries(h.storage)});
 assert.equal(restored.run("dayBenchmark(dayBy('PULL')).goal"),39);
 h.run("state.draft[rowId]={sets:rowSets([12,12,12,12])}");
 await h.run("logDay('PULL')");
 assert.match(h.run('benchmarkChoice(row,dayBenchmark(pullDay))'),/1½-rep row/);
 h.act('swap',{id:'PULL-1-1',idx:'3'});
 assert.notEqual(h.run('effId(row)'),saved.benchmark.id);
 assert.equal(h.run('dayBenchmark(pullDay).title'),'Set your baseline');
});
test('benchmarks preserve old drafts and exclude skipped, partial, mixed-load or different-weight records',async()=>{
 const h=await boot({realProgram:true});
 h.run(`const d=dayBy('PULL'), r=allItems(d).find(it=>it.benchmark), original=recordId(r,r.n);
 state.draft[original]={sets:[{w:60,r:10}]};`);
 assert.equal(h.run('effId(r)'),h.run('original'));
 h.run('state.draft={};const id=effId(r);state.sessions=[{date:"2026-09-06",type:"PULL",items:{[id]:{sets:Array(4).fill({w:60,r:10})}}}]');
 h.run('state.draft[id]={sets:[{w:80,r:10}]}');
 assert.equal(h.run('dayBenchmark(d).title'),'Set your baseline');
 h.run('state.draft[id].sets.push({w:60,r:10})');
 assert.equal(h.run('dayBenchmark(d).title'),'Mixed weights');
 h.run('state.draft[id].skipped=true');
 assert.equal(h.run('dayBenchmark(d).title'),'Benchmark skipped');
 h.run('state.draft[id]={sets:[{w:60,r:10}]}');
 assert.equal(h.run('dayBenchmark(d,state.draft,todayISO(),true).title'),'Incomplete benchmark');
 assert.equal(h.run("dayBenchmark(dayBy('ENGINE'))"),null);
});

test('a season reset preserves same-day history and plans and counts the next workout after reload',async()=>{
 const records={[S]:JSON.stringify([{id:'before',date:'2026-10-03',type:'PUSH',items:{}}])};
 const h=await boot({records});h.at('2026-10-03T12:00:00-05:00');assert.equal(h.run('stats().season'),1);
 h.api.changeSeason(false);assert.equal(h.storage.get('forge:season:v1'),undefined);h.clickText('Reset season');await h.settle();
 assert.equal(h.run('stats().season'),0);assert.equal(h.storage.get(S),records[S]);
 const again=await boot({records:Object.fromEntries(h.storage)});again.at('2026-10-03T14:00:00-05:00');
 again.run("state.sessions.push({id:'after',date:todayISO(),type:'PULL',items:{}});save()");
 assert.equal(again.run('stats().season'),1);assert.equal(again.run('stats().total'),2);
 assert.match(again.api.seasonPanel({plans:{run:{completed:{a:'2026-10-03T09:00:00-05:00',b:'2026-10-03T13:00:00-05:00'}}}}),/1 goal session/);
 again.api.changeSeason(true);again.clickText('Restore season');await again.settle();assert.equal(again.run('stats().season'),2);
});

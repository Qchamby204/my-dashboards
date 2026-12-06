import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,existsSync} from 'node:fs';
import {buildCatalog,hubApps} from '../neural-catalog.mjs';
const html=readFileSync(new URL('../../neural-map.html',import.meta.url),'utf8');
const original=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const extension=readFileSync(new URL('../../shared/neural-enhancements.js',import.meta.url),'utf8');

function boot({width=390,reduced=false,storage}={}){
  let now=1000,nextFrame=0;const frames=new Map(),ids=new Map();
  class Events{
    constructor(){this.events=new Map();}
    addEventListener(type,fn,options){const a=this.events.get(type)||[];a.push({fn,capture:options===true||options?.capture===true});this.events.set(type,a);}
    emit(type,input={},phase='all'){
      const e=input.stopImmediatePropagation?input:{target:this,button:0,...input,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;},stopImmediatePropagation(){this.stopped=true;this.immediate=true;}};
      const hooks=[...(this.events.get(type)||[])].sort((a,b)=>Number(b.capture)-Number(a.capture));
      for(const h of hooks){if(phase==='capture'&&!h.capture||phase==='bubble'&&h.capture)continue;h.fn(e);if(e.immediate)break;}return e;
    }
  }
  class Element extends Events{
    constructor(tag='div'){
      super();this.tagName=tag.toUpperCase();this.attrs={};this.children=[];this.dataset={};this.value='';this.hidden=false;this.classes=new Set();this.style={setProperty:(k,v)=>{this.style[k]=v;}};
      this.classList={add:(...a)=>a.forEach(k=>this.classes.add(k)),remove:(...a)=>a.forEach(k=>this.classes.delete(k)),contains:k=>this.classes.has(k),toggle:(k,on)=>{if(on??!this.classes.has(k)){this.classes.add(k);return true;}this.classes.delete(k);return false;}};this.captured=new Set();
    }
    set id(v){this.attrs.id=v;ids.set(v,this);}get id(){return this.attrs.id;}
    set className(v){this.classes=new Set(v.split(/\s+/));}get className(){return [...this.classes].join(' ');}
    set textContent(v){this.text=String(v);this.children=[];}get textContent(){return (this.text||'')+this.children.map(n=>n.textContent).join('');}
    setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v);if(k==='id')this.id=v;}
    getAttribute(k){return this.attrs[k]??null;}
    append(...a){a.forEach(n=>this.appendChild(n));}appendChild(n){if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(c=>c!==n);this.children.push(n);n.parentNode=this;return n;}
    replaceChildren(...a){this.children.forEach(n=>{n.parentNode=null;});this.children=[];this.text='';this.append(...a);}
    get isConnected(){return this===document.body||this===document.head||!!this.parentNode?.isConnected;}
    matches(selector){return selector.split(',').some(s=>{s=s.trim();if(s.startsWith('#'))return this.id===s.slice(1);const tag=s.match(/^[a-z]+/i)?.[0];if(tag&&this.tagName!==tag.toUpperCase())return false;const classes=[...s.matchAll(/\.([\w-]+)/g)].map(m=>m[1]);if(!classes.every(c=>this.classes.has(c)))return false;const attr=s.match(/\[data-id="([^"]+)"\]/);if(attr&&this.dataset.id!==attr[1])return false;if(s.includes('[contenteditable'))return false;return !!(tag||classes.length||attr);});}
    closest(s){return this.matches(s)?this:this.parentNode?.closest(s)||null;}
    querySelectorAll(s){return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)]);}
    querySelector(s){return this.querySelectorAll(s)[0]||null;}
    focus(){document.activeElement=this;}
    getBoundingClientRect(){
      if(this.hidden)return {top:0,bottom:0,left:0,right:0,width:0,height:0};
      if(this.classes.has('hud'))return {top:0,bottom:90,left:0,right:window.innerWidth,width:window.innerWidth,height:90};
      if(this.classes.has('neural-toolbar'))return {top:90,bottom:150,left:0,right:window.innerWidth,width:window.innerWidth,height:60};
      if(this.classes.has('hint'))return {top:window.innerHeight-105,bottom:window.innerHeight-85,left:0,right:window.innerWidth,width:window.innerWidth,height:20};
      if(this.classes.has('legend'))return {top:window.innerHeight-65,bottom:window.innerHeight,left:0,right:window.innerWidth,width:window.innerWidth,height:65};
      return {top:0,bottom:40,left:0,right:40,width:40,height:40};
    }
    setPointerCapture(id){this.captured.add(id);}hasPointerCapture(id){return this.captured.has(id);}releasePointerCapture(id){this.captured.delete(id);}
    click(){this.emit('click');this.onclick?.();}
  }
  const document=new Events();document.hidden=false;document.readyState='complete';document.currentScript={src:'https://example.test/shared/neural-enhancements.js'};
  document.documentElement=new Element('html');document.documentElement.dataset.atlasApp='neural-map';document.head=new Element('head');document.body=new Element('body');
  document.createElement=tag=>new Element(tag);document.createElementNS=(_,tag)=>new Element(tag);document.getElementById=id=>ids.get(id);
  document.querySelectorAll=s=>document.body.querySelectorAll(s);document.querySelector=s=>document.body.querySelector(s);
  const window=new Events();window.innerWidth=width;window.innerHeight=844;
  const motion=new Events();motion.matches=reduced;window.matchMedia=q=>q.includes('reduced-motion')?motion:{matches:width<=700};
  const add=(tag,id,cls,parent=document.body)=>{const n=new Element(tag);if(id)n.id=id;if(cls)n.className=cls;parent.appendChild(n);return n;};
  const hud=add('header',null,'hud'),zoom=add('div',null,'zoom',hud);for(const id of ['zin','zout','zreset'])add('button',id,null,zoom);
  const stage=add('div','stage'),graph=add('svg','graph','graph',stage),viewport=add('g','viewport',null,graph);
  for(const id of ['stars','edges','pulses','nodes'])add('g',id,null,viewport);
  add('div',null,'hint');add('div',null,'legend');add('div','pop','pop');
  const context=vm.createContext({document,window,URL,location:{href:'https://example.test/my-dashboards/neural-map.html'},performance:{now:()=>now},console,getComputedStyle:()=>({paddingLeft:'16px',paddingRight:'16px'}),
    requestAnimationFrame:fn=>{const id=++nextFrame;frames.set(id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id),
    localStorage:storage||{getItem(){throw Error('Neural Map must not read user records');},setItem(){throw Error('Neural Map must not write user records');}}});
  vm.runInContext(original+'\n'+extension,context);const run=code=>vm.runInContext(code,context);
  const node=id=>ids.get(id),api=window.NeuralNavigation;
  const frame=(ms=16)=>{now+=ms;const pending=[...frames];pending.forEach(([id,fn])=>{if(frames.delete(id))fn(now);});};
  function pointer(type,id,x,y,target=graph){return graph.emit(type,{pointerId:id,clientX:x,clientY:y,target});}
  function click(target){const e=graph.emit('click',{target},'capture');if(!e.stopped)node('nodes').emit('click',e);if(!e.stopped)document.emit('click',e);return e;}
  return {api,document,window,motion,run,node,graph,frame,frames,pointer,click,now:()=>now,
    hidden(value){document.hidden=value;document.emit('visibilitychange');},
    resize(w,h){window.innerWidth=w;window.innerHeight=h;window.emit('resize');},
    reduce(value){motion.matches=value;motion.emit('change');}};
}

test('phone starts in a searchable list; multiword and area filters keep the original catalog',()=>{
  const h=boot();assert.equal(h.api.mode,'list');assert.equal(h.node('stage').hidden,true);
  assert.equal(h.api.findTools().length,h.run('gNodes.querySelectorAll(".node.tool").length'));
  assert.equal(h.api.findTools('  OPERATIONS   cadence ')[0].full,'Operations Cadence');
  assert.equal(h.api.findTools('operations','personal').length,0);
  h.node('neural-search').value='word-that-does-not-exist';h.node('neural-search').emit('input');
  assert.match(h.document.querySelector('.neural-empty').textContent,/No matching tools/);
  h.api.setMode('map');h.api.setMode('list');assert.equal(h.node('neural-search').value,'word-that-does-not-exist');
});
test('available dashboards receive real web routes while original chat doors remain intact',()=>{
  const h=boot();for(const name of ['Prospecting Command Center','Operations Cadence']){
    const tool=h.api.findTools(name)[0],before=tool.doors.length,d=h.api.destinations(tool),live=d.find(x=>x.k==='live');
    assert(live.web);const filename=new URL(live.url).pathname.split('/').pop();assert(existsSync(new URL('../../'+filename,import.meta.url)));assert.equal(tool.doors.length,before);
  }
  const local=h.document.querySelectorAll('.neural-local');assert(local.length>0);assert(local.every(n=>n.querySelector('code')));
  assert(h.document.querySelectorAll('a').every(a=>/^https?:/.test(a.href)));
});
test('every current Atlas dashboard appears once, while original resource IDs and doors survive',()=>{
  const h=boot(),apps=hubApps(readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
  const active=h.api.findTools('','','dashboard');
  assert.equal(active.length,apps.length);
  for(const app of apps){const matching=active.filter(t=>t.path===app.path);assert.equal(matching.length,1,app.path);assert.equal(matching[0].full,app.title);assert(h.api.destinations(matching[0]).some(d=>d.url===app.url));}
  const originalCatalog=JSON.parse(readFileSync(new URL('../neural-resources.json',import.meta.url),'utf8'));
  for(const cat of originalCatalog)for(const group of cat.groups||[cat])for(const resource of group.tools){
    const tool=h.api.findTools().find(t=>t.id===resource.id);assert(tool,resource.full);
    for(const door of resource.doors)assert(h.api.destinations(tool).some(d=>d.url===new URL(door.url,'https://qchamby204.github.io/my-dashboards/').href),resource.full);
  }
  assert.equal(new Set(h.api.findTools().map(t=>t.id)).size,h.api.findTools().length);
  assert(!active.some(t=>/gang-ops|test-booking/.test(t.path)));
});
test('resource filters distinguish hosted apps from external and device-only resources',()=>{
  const h=boot();
  assert(h.api.findTools('Courier','','dashboard').length===1);
  assert.equal(h.api.findTools('Courier','','resources').length,0);
  assert(h.api.findTools('','','needs-link').every(t=>t.needsOriginal));
  assert(!h.api.findTools('Discern','','needs-link').length);
  assert(h.api.findTools('YouTube Studio','','needs-link').length);
  h.node('neural-availability').value='dashboard';h.node('neural-availability').emit('change');
  assert.equal(h.document.querySelectorAll('.neural-card').length,h.api.findTools('','','dashboard').length);
  assert(h.document.querySelectorAll('.neural-resource-state').every(n=>n.textContent==='Atlas dashboard'));
});
test('a new hub app enters the generated catalog without a separate handwritten entry',()=>{
  const resources=JSON.parse(readFileSync(new URL('../neural-resources.json',import.meta.url),'utf8'));
  const apps=hubApps(readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
  const future={path:'future-tool.html',title:'Future Tool',description:'A future purpose.',url:'https://qchamby204.github.io/my-dashboards/future-tool.html'};
  const generated=buildCatalog(resources,[...apps,future]);
  const added=generated.flatMap(c=>(c.groups||[c]).flatMap(g=>g.tools)).find(t=>t.path===future.path);
  assert(added);assert.equal(added.resourceType,'dashboard');assert.equal(added.doors[0].url,future.url);
  assert(resources.every(c=>!c.position),'source inventory stays unchanged');
});
test('pinch preserves its anchor, never runs legacy pan, and resumes one-finger dragging without a jump',()=>{
  const h=boot({width:1200,reduced:true});h.run('scale=1;tx=0;ty=0;applyT()');
  h.pointer('pointerdown',1,100,100);h.pointer('pointerdown',2,200,100);h.pointer('pointermove',2,300,100);
  assert.equal(h.run('scale'),2);assert.equal(h.run('tx'),-100);assert.equal(h.run('ty'),-100);assert.equal(h.run('panning'),false);
  h.pointer('pointerup',1,100,100);h.pointer('pointermove',2,320,120);
  assert.equal(h.run('tx'),-80);assert.equal(h.run('ty'),-80);
  h.pointer('pointercancel',2,320,120);h.pointer('pointermove',2,500,500);assert.equal(h.run('tx'),-80);assert.equal(h.graph.classList.contains('grabbing'),false);
});
test('dragging a node cannot open it; a deliberate subsequent tap still opens details',()=>{
  const h=boot({width:1200,reduced:true}),tool=h.node('nodes').querySelector('.node.tool');
  h.pointer('pointerdown',1,100,100,tool);h.pointer('pointermove',1,150,150,tool);h.pointer('pointerup',1,150,150,tool);h.click(tool);assert.equal(h.node('pop').hidden,true);
  h.pointer('pointerdown',2,150,150,tool);h.pointer('pointerup',2,150,150,tool);h.click(tool);assert.equal(h.node('pop').hidden,false);
  h.node('pop').querySelector('button').click();assert.equal(h.node('pop').hidden,true);assert.equal(h.document.activeElement,h.document.querySelector('.neural-map-chooser').querySelector('button'));
});
test('first blank tap does not zoom; double tap does, and zoom out works below the old mobile limit',()=>{
  const h=boot({reduced:true});h.api.setMode('map');const initial=h.run('scale');assert(initial<.3);
  h.node('zout').click();assert(h.run('scale')<initial);const small=h.run('scale');
  h.pointer('pointerdown',1,100,300);h.pointer('pointerup',1,100,300);assert.equal(h.run('scale'),small);
  h.frame(150);h.pointer('pointerdown',2,100,300);h.pointer('pointerup',2,100,300);assert.equal(h.run('scale'),small*1.8);
});
test('map fits after rotation, fits beneath controls, and preserves the chosen view',()=>{
  const h=boot({width:1200,reduced:true});const before=h.run('scale');h.resize(390,844);assert.equal(h.api.mode,'map');assert(h.run('scale')<before);
  assert(h.run('BOUNDS.y0*scale+ty')>=166);assert(h.run('BOUNDS.y1*scale+ty')<=735);
  h.api.setMode('list');h.resize(844,390);assert.equal(h.api.mode,'list');assert.equal(h.node('stage').hidden,true);
});
test('pulses stop in list, when hidden and with reduced motion, then resume as a single loop',()=>{
  const h=boot({width:1200});h.frame();h.frame();assert.equal(h.frames.size,1);
  h.hidden(true);h.frame();assert.equal(h.frames.size,0);h.hidden(false);h.frame();assert.equal(h.frames.size,1);
  h.reduce(true);h.frame();assert.equal(h.frames.size,0);h.run('zoomBy(1.3)');assert.equal(h.frames.size,0);
  h.reduce(false);h.frame();assert.equal(h.frames.size,1);h.api.setMode('list');h.frame();assert.equal(h.frames.size,0);
});
test('map selection opens every tool through native controls and Escape restores focus',()=>{
  const h=boot({width:1200,reduced:true}),tool=h.node('nodes').querySelector('.node.tool');
  assert.equal(tool.getAttribute('aria-hidden'),'true');const choice=h.node('neural-map-choice');choice.value=String(choice.children.findIndex(o=>o.textContent===(tool._tool.full||tool._tool.label)));h.document.querySelector('.neural-map-chooser').querySelector('button').click();assert.equal(h.node('pop').hidden,false);assert.match(h.node('pop').textContent,new RegExp(tool._tool.full||tool._tool.label));
  h.window.emit('keydown',{target:h.document.activeElement,key:'Escape'});assert.equal(h.node('pop').hidden,true);assert.equal(h.document.activeElement,h.document.querySelector('.neural-map-chooser').querySelector('button'));
  h.window.emit('keydown',{target:tool,key:'/'});assert.equal(h.api.mode,'list');assert.equal(h.document.activeElement,h.node('neural-search'));
  const prevented=h.window.emit('keydown',{target:h.node('neural-search'),key:'/'});assert.equal(prevented.prevented,undefined);
});

test('catalog review identifies found Drive destinations without claiming chats were verified',()=>{
  const h=boot();
  const resources=h.api.findTools('','','resources');
  assert.equal(resources.length,h.api.findTools().filter(tool=>tool.resourceType!=='dashboard').length);
  assert.equal(resources.filter(t=>t.review?.status==='destination-found').length,4);
  const forecast=h.api.findTools('Forecasting')[0];
  assert(forecast.doors.some(d=>d.k==='drive'&&d.label==='Open forecast workbook'));
  assert(forecast.doors.some(d=>d.k==='chat'));
  assert.match(forecast.review.note,/not its formulas/);
  assert.equal(h.api.findTools('Governance Grants')[0].full,'BFC Compensation Plans');
  assert(resources.filter(t=>t.review?.status==='destination-found').every(t=>t.review.checkedOn==='2026-12-06'));
  assert(h.document.querySelectorAll('.neural-resource-state').filter(n=>n.textContent==='Drive destination found').length===4);
});

test('wider inventory includes private sites and saved tools without treating prototypes as hosted apps',()=>{
 const h=boot();
 const saved=h.api.findTools('','','saved');
 for(const name of ['Associate Workflow Reader','Chambers Video Catalogue','Practice Growth Priorities Roadmap','Chambers Family Goal Chart']){
   assert(saved.some(tool => tool.full === name && tool.doors.some(door => door.k === 'collection')), name);
 }
 assert.equal(h.api.findTools('Clearbill')[0].privateSite,true);
 assert.equal(h.api.findTools('Outcomes Lab')[0].privateSite,true);
 assert.equal(h.api.findTools('Discern')[0].resourceType,'saved');
 assert(h.api.findTools('Book Economics')[0].doors.some(d=>d.k==='asset'&&d.url.endsWith('/open/advisor-book-economics')));
 const expected=hubApps(readFileSync(new URL('../../index.html',import.meta.url),'utf8')).map(app=>app.path).sort();
 const actual=Array.from(h.api.findTools('','','dashboard'),tool=>tool.path).sort();
 assert.deepEqual(actual,expected,'Neural Map must include every active Atlas dashboard exactly once');
 assert(actual.includes('communication-trainer.html'));
 assert(!actual.includes('crucible.html'),'Crucible is part of Communicator, not a separate dashboard');
});

test('a personal original survives reload and is only removed for the selected record',()=>{
  const values=new Map(),storage={
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,value),
    removeItem:key=>values.delete(key)
  };
  function record(h){return h.document.querySelectorAll('.neural-card').find(card=>card.dataset.toolId==='t-bfc-2');}
  function submit(h,url){const form=record(h).querySelector('form');form.querySelector('input').value=url;form.emit('submit');}
  const h=boot({storage}),tool=h.api.findTools('Business Resilience Scorecard')[0];
  assert(h.api.findTools('Business Resilience Scorecard','','needs-link').length);
  submit(h,'javascript:alert(1)');assert.equal(values.size,0);
  submit(h,'https://name:secret@example.com/original');assert.equal(values.size,0);
  submit(h,'https://example.com/original');
  assert.equal(h.api.destinations(tool)[0].url,'https://example.com/original');
  assert.equal(h.api.findTools('Business Resilience Scorecard','','needs-link').length,0);
  const next=boot({storage});assert.match(record(next).textContent,/Your saved original/);
  record(next).querySelectorAll('button').find(b=>b.textContent==='Remove saved link').click();
  assert.equal(values.size,0);assert(next.api.findTools('Business Resilience Scorecard','','needs-link').length);
});

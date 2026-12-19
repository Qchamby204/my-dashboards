'use strict';
// Compare the original and new panel renderers in a single mobile page.
// Deliberately modify only a disposable fixture, not a real save.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const [port,base]=process.argv.slice(2);assert(port&&base);
const read=f=>fs.readFileSync(base+'/wildsong/'+f,'utf8');
const extract=(file,start,end)=>{const s=read(file),i=s.indexOf(start),j=s.indexOf(end,i+start.length);assert(i>=0&&j>i);return s.slice(i,j).trim()};
const originals={
 updateBattle:extract('duel.js','function updateBattle(){','function battleCommands('),
 move:extract('battle-hands.js',' function move(k,j){',' const gems='),
 forecastSlot:extract('spirits.js','function forecastSlot(','function battleCels('),
 moveExplanation:extract('performance.js','function moveExplanation(','function readMoveBar('),
 damageLabel:extract('performance.js','function damageLabel(','function previewMoves(')
};
const quant=(x,p)=>+x.slice().sort((a,b)=>a-b)[Math.floor((x.length-1)*p)].toFixed(2);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ws.sound','off');Math.random=()=>.61});
  await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});
  await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
  await p.evaluate(originals=>{
   choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();
   S.flags.firstWild=S.flags.taught=true;S.safe=10000;S.team=[joinCrew(make(6,20),'Bellhaven')];S.team[0].skills=['tap','soft','b5','s6'];
   const d=roadPatrol.data(20);chapterState().challenger=20;startBattle('road',d.ids,20,d.title,false,null,{routeId:20});closeUI();
   B.intent='tap';window.__duelFixture=JSON.stringify(S);
   window.__old=Object.fromEntries(Object.entries(originals).map(([k,v])=>[k,eval('('+v+')')]));
   window.__new={updateBattle,move:battleHands.move,forecastSlot,moveExplanation,damageLabel};
   window.__variant=exp=>{const v=exp?__new:__old;updateBattle=v.updateBattle;battleHands.move=v.move;forecastSlot=v.forecastSlot;moveExplanation=v.moveExplanation;damageLabel=v.damageLabel};
   window.__reset=()=>{S=JSON.parse(__duelFixture);B=S.battle;showBattle();closeUI();$('field').querySelector('.versus')?.remove();busy=false;updateBattle()};
  },originals);
  await p.waitForTimeout(1200);
  const results=[];let reference;
  for(const exp of [false,true,true,false,true,false,false,true]){
   const r=await p.evaluate(async exp=>{
    __variant(exp);__reset();
    const ids=['match','allyBox','foeBox','statusline','commands'],counts={writes:0,forecasts:0},times=[],panels=[];
    const prop=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'),preview=previewDamage;
    Object.defineProperty(Element.prototype,'innerHTML',{...prop,set(v){if(ids.includes(this.id))counts.writes++;return prop.set.call(this,v)}});
    previewDamage=(...a)=>{counts.forecasts++;return preview(...a)};
    const step=(fn,record)=>{fn();const t=performance.now();updateBattle();$('commands').getBoundingClientRect();times.push(performance.now()-t);
     if(record)panels.push(ids.map(id=>$(id).innerHTML));};
    try{
     for(let i=0;i<5;i++){
      await new Promise(requestAnimationFrame);
      const a=ally(),e=opponent(),hp=e.hp,pp=a.used.tap||0;
      step(()=>{busy=false;B.h=0;S.hold=false;B.log='Choose a move';B.us.stun=false;B.switchTo=null;},i===0);
      // Preview and damage overlay must be cleared at the first locked redraw.
      togglePlan();pickMove('tap');
      step(()=>{busy=true;},i===0);
      if($('foeBox').querySelector('.hp.project')||[...$('commands').querySelectorAll('button')].some(b=>!b.disabled))throw Error('Busy controls or stale projection');
      step(()=>{B.log='Launching';a.used.tap=pp+1;},i===0);
      step(()=>{B.log='Impact';e.hp=Math.max(1,hp-2);},i===0);
      step(()=>{B.log='Recovering';},i===0);
      step(()=>{B.log='Recovery message';},i===0);
      step(()=>{B.h=4;S.hold=true;B.us.stun=true;},i===0);
      step(()=>{B.switchTo=B.foes.length>1?1:null;},i===0);
      step(()=>{B.switchTo=null;B.us.stun=false;e.hp=hp;a.used.tap=pp;B.h=0;S.hold=false;busy=false;B.log='Choose a move';},i===0);
      if(!$('commands').querySelector('.moveBtn:enabled'))throw Error('Commands did not unlock');
     }
    }finally{Object.defineProperty(Element.prototype,'innerHTML',prop);previewDamage=preview}
    return {counts,times,panels,state:JSON.stringify(S)}
   },exp);
   if(!reference)reference={panels:r.panels,state:r.state,counts:r.counts};else{assert.deepEqual(r.panels,reference.panels,'Rendered battle panel markup changed');assert.equal(r.state,reference.state,'Renderer changed save state');if(exp){assert(r.counts.writes<reference.counts.writes,'Redundant panel writes regressed');assert(r.counts.forecasts<reference.counts.forecasts,'Redundant forecasts regressed')}else assert.deepEqual(r.counts,reference.counts)}
   const result={exp,writes:r.counts.writes,forecasts:r.counts.forecasts,p50:quant(r.times,.5),p95:quant(r.times,.95),updates:r.times.length};
   results.push(result);console.log(JSON.stringify(result));
  }
  await p.evaluate(()=>{__variant(true);__reset();B.intent='tap';});
  const initial=await p.evaluate(()=>({turn:B.turn,hp:opponent().hp,used:ally().used.tap||0}));
  await p.locator('.moveBtn[data-move="tap"]').tap();
  await p.waitForFunction(n=>mode==='map'||B&&B.turn>n&&!busy,initial.turn,{timeout:20000});
  const touch=await p.evaluate(()=>({mode,turn:B?.turn,used:B?ally().used.tap:undefined,rigs:document.querySelectorAll('.motionRigReady').length}));
  assert.equal(touch.mode,'battle');assert.equal(touch.turn,initial.turn+1);assert.equal(touch.used,initial.used+1);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({touch,errors,identicalMarkup:true,identicalSave:true}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

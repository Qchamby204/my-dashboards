'use strict';
// Count actual field callbacks on paired mobile builds; use a disposable journey.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const [base,candidate]=process.argv.slice(2).map(Number);assert(base&&candidate);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const port of (process.argv.includes("--candidate-only")?[candidate]:[base,candidate])){
   const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
   const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{
    localStorage.setItem('ws.sound','off');Math.random=()=>.61;
    const raf=window.requestAnimationFrame;window.fieldCallbacks=0;
    window.requestAnimationFrame=function(fn){
     const isField=fn.name==='fieldTick'||(typeof draw==='function'&&fn===draw);
     return raf.call(this,t=>{if(isField)window.fieldCallbacks++;fn(t)})
    };
   });
   await p.goto('http://127.0.0.1:'+port+'/wildfront/',{waitUntil:'domcontentloaded',timeout:90000});
   await p.waitForFunction(()=>!document.getElementById('launch'),null,{timeout:90000});
   async function collect(name){
    await p.waitForTimeout(200);
    const rounds=[];
    for(let i=0;i<3;i++){
     const before=await p.evaluate(()=>({f:fieldCallbacks,t:performance.now()}));await p.waitForTimeout(1000);
     const after=await p.evaluate(()=>({f:fieldCallbacks,t:performance.now()}));
     rounds.push({count:after.f-before.f,seconds:+((after.t-before.t)/1000).toFixed(3)});
    }
    if(port===candidate){if(['title','modal','battle'].includes(name))assert(rounds.every(r=>r.count===0),name+' still runs field callbacks');else assert(rounds.some(r=>r.count>0)&&rounds.every(r=>r.count/r.seconds<90),name+' failed to resume or duplicated chain: '+JSON.stringify(rounds))}
    return rounds
   }
   const results={title:await collect('title')};
   await p.evaluate(()=>{
    choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();
    S.flags.firstWild=S.flags.taught=true;S.safe=10000;showMap();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);closeUI();haltRoute();
    for(const p of landmarks)if(p.trainer!==undefined)flag('trainer'+p.trainer+'-');S.safe=10000;S.ride='';motionLow=false;
   });
   await p.waitForTimeout(2000);
   results.map=await collect('map');
   const position=await p.evaluate(()=>({x:S.x,y:S.y,steps:S.steps}));
   await p.evaluate(()=>modal('Scheduler fixture','<p>Map is paused.</p>'));
   results.modal=await collect('modal');
   assert.deepEqual(await p.evaluate(()=>({x:S.x,y:S.y,steps:S.steps})),position);
   await p.getByRole('button',{name:'Close',exact:true}).tap();
   results.resumed=await collect('resumed');
   const point=await p.evaluate(()=>{
    const v=coastlineCamera.active;
    for(let d=0;d<4;d++){const x=S.x+dirs[d][0],y=S.y+dirs[d][1];if(!passable(x,y))continue;
     for(const oy of [0,.18,-.18]){const pos=v?[v.X(x,y+oy),v.Y(y+oy)]:[innerWidth/2+(x-camX)*unit,innerHeight/2+(y+oy-camY)*unit];const target=touchpoints.capture({clientX:pos[0],clientY:pos[1],pointerType:'touch'});
      if(!target.subject&&target.plan?.steps.length===1&&pos[0]>45&&pos[0]<345&&pos[1]>180&&pos[1]<650)return {pos,x,y}}
    }
    return null
   });
   assert(point,'No valid adjacent tap target');await p.touchscreen.tap(...point.pos);
   await p.waitForFunction(({x,y})=>S.x===x&&S.y===y&&!clock,point,{timeout:10000});
   const tap=await p.evaluate(()=>({x:S.x,y:S.y,steps:S.steps}));assert.equal(tap.steps,position.steps+1);
   // Opening and closing several overlays must never start an extra RAF chain.
   await p.evaluate(()=>{for(let i=0;i<20;i++){modal('Fixture','Test');closeUI()}});
   results.repeated=await collect('repeated');
   await p.evaluate(()=>{
    S.team=[joinCrew(make(6,20),'Bellhaven')];S.team[0].skills=['tap','soft','b5','s6'];
    const d=roadPatrol.data(20);chapterState().challenger=20;startBattle('road',d.ids,20,d.title,false,null,{routeId:20});closeUI();B.intent='tap';
   });
   await p.waitForTimeout(1500);
   await p.waitForFunction(()=>document.querySelectorAll('.motionRigReady').length>=2,null,{timeout:15000});
   results.battle=await collect('battle');
   const initial=await p.evaluate(()=>({turn:B.turn,used:ally().used.tap||0}));
   await p.locator('.moveBtn[data-move="tap"]').tap();
   await p.waitForFunction(n=>B&&B.turn>n&&!busy,initial.turn,{timeout:20000});
   const attack=await p.evaluate(()=>({turn:B.turn,used:ally().used.tap,rigs:document.querySelectorAll('.motionRigReady').length}));
   assert.equal(attack.turn,initial.turn+1);assert.equal(attack.used,initial.used+1);
   // Isolate the final knockout; use the actual touch command and report button.
   await p.evaluate(()=>{for(const foe of B.foes)foe.hp=0;B.index=B.foes.length-1;nextFoe();opponent().hp=1;B.intent='tap';B.us.stun=false;updateBattle()});
   await p.locator('.moveBtn[data-move="tap"]').tap();
   await p.waitForFunction(()=>mode==='map'&&!B&&!S.battle&&!busy,null,{timeout:20000});
   await p.locator('.reportActions .primary').tap({timeout:15000});
   assert.equal(await p.evaluate(()=>!!over.firstElementChild),false);
   results.returned=await collect('returned');
   assert.deepEqual(errors,[]);console.log(JSON.stringify({port,results,tap,attack,errors}));
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

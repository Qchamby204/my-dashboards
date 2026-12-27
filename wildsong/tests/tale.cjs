// node tests/tale.cjs
// The Twelfth Bun played start to finish with the real battle engine, over
// every set of choices, reloading the save at every step.
'use strict';
const assert=require('node:assert/strict');
const {world,scripts,run}=require('./expansion.cjs');
(async()=>{
 const w=world(scripts);
 w.report=[];
 await run(w,`(async()=>{
  const clock=setTimeout;
  function hero(level,ids=[6,60,99,140,108,93]){
   S=null;choice=4;newAdventure();through();closeUI();
   S.team=ids.map((id,j)=>{const m=joinCrew(make(id,level),'Bellhaven',j===0);m.pending=[];return m});
   S.caught=[...new Set([...S.caught,...ids,50])];S.seen=S.caught.slice();
   S.crests=8;S.choir=4;S.flags.firstWild=S.flags.taught=1;S.flags.meet0=1;S.intro=false;S.coins=500;S.items.brew=9;S.items.seed=9;
   repairProgress(S);travel(0);save()
  }
  const text=[];
  const line=renderLine;renderLine=function(a){line(a);if(reel){const r=reel.rows[reel.n],t=typeof r[1]==='function'?r[1]():r[1];text.push(String(t));assert.ok(t&&!/undefined|NaN|\\[object|—/.test(t),'bad line: '+t);assert.ok(typeof r[0]==='string'?r[0]&&!/undefined/.test(r[0]):castNames[r[0]],'speaker '+r[0])}};
  hero(40);
  assert.equal(twelfth.entry(),'','nothing before the last crossing');twelfth.begin();assert.equal(S.tale,undefined);
  const tough={};
  async function battle(lose){
   let n=0;const k=B.tale,log=tough[k]??=[];if(!lose)log.push(0);while(B){if(++n>200)throw Error('stuck in '+B.tale);
    if(lose)B.foes.forEach(m=>{});
    if(!lose)log[log.length-1]=party().filter(m=>!m.hp).length;if(!ally().hp){await turn('swap',party().findIndex(m=>m.hp));continue}
    if(lose){party().forEach(m=>{m.hp=Math.min(m.hp,1)});await turn('move','soft');continue}
    if(heavyTurn()&&!B.them.stun){await turn('guard');continue}
    const a=ally(),o=a.skills.filter(k=>useLeft(a,k)>0&&moves[k].p&&k!=='soft').sort((x,y)=>damage(a,opponent(),moves[y],B.us,B.them)*(B.last!==y?1.6:1)-damage(a,opponent(),moves[x],B.us,B.them)*(B.last!==x?1.6:1));
    await turn('move',o[0]||'soft');}
  }
  function reload(){save();const before=JSON.stringify(S.tale);S=readJourney(key).save??JSON.parse(readJourney(key).raw??'null')??S;upgrade(S);assert.equal(JSON.stringify(S.tale),before,'the story survives a reload');mode='map';showMap()}
  const good={
   board:[1,3],theory:[2],evidence:[0,1,2,3,4,1,-1,2,-1,4,-1,3,-1],chase:[-1,1,-1,1,-1,1,-1,1,-1,1,-1]
  };
  const order=[];
  for(let mask=0;mask<8;mask++)for(const level of mask<1?[22,58]:[58]){
   hero(level);S.flags.coda=1;const mine=S.hero;
   const c=[mask&1,mask>>1&1,mask>>2&1,mask%3];
   twelfth.begin();let guard=0,lost=false,boats=null;
   while(!S.tale.done){
    if(++guard>200)throw Error('stuck at '+S.tale.ep+'/'+S.tale.step);
    const q=twelfth.step(),at=S.tale.ep+'/'+S.tale.step;
    if(reel){
     const which=at==='1/6'?c[0]:at==='2/3'?c[1]:at==='3/6'?c[2]:at==='5/4'?c[3]:0;
     let n=0;while(reel){if(++n>60)throw Error('scene '+at);const r=reel.rows[reel.n];if(r[2]?.input)document.getElementById('heroInput').value='Wren';nextLine(r[2]?.choices?which:undefined)}
     continue}
    if(B){if(B.tale==='sable'&&!lost&&mask===0){lost=true;await battle(true);let k=0;while(over.innerHTML.includes('nextScene')&&!B&&k++<4)nextScene();continue}
     await battle();let k=0;while(!reel&&!B&&twelfth.step()===q&&k++<6)nextScene();assert.ok(twelfth.step()!==q,'won but did not move on '+at);continue}
    if(q.walk!==undefined){
     assert.equal(S.i,q.walk);const left=twelfth.waiting();
     for(const p of left){const t=thingsMap.get('tale-'+p.id);assert.ok(t,p.id+' is on the island');assert.ok(bestTrail(t),p.id+' can be reached')}
     assert.equal(objective(),'tale-'+left[0].id);assert.equal(taskName(),q.task);
     interact('tale-'+left[0].id);continue}
    if(q.panel){
     let html=over.innerHTML;assert.ok(html.includes('taleDesk'),at);assert.ok(!/undefined|NaN/.test(html),at);
     if(good[q.panel]){for(const i of good[q.panel]){if(q.panel==='chase')setTimeout=()=>1;twelfth.tap(i);if(twelfth.step()!==q)break}
       if(q.panel==='board'&&twelfth.step()===q)twelfth.tap(-1);
       if(q.panel==='chase'){while(twelfth.step()===q){twelfth.tap(-1);twelfth.tap(1)}setTimeout=clock}}
     else if(q.panel==='nights'){twelfth.tap(-1);for(const i of [mask%6===5?9:mask%5,9,(mask%5+1)%5,9,(mask%5+2)%5]){twelfth.tap(i);twelfth.tap(-1)}twelfth.tap(-1)}
     else if(q.panel==='boats'){
      // Lowest rooms first, which should always be enough to save everyone.
      let n=0;while(twelfth.step()===q&&++n<40){for(let r=0;r<4;r++)for(let k=0;k<3;k++)twelfth.tap(r);twelfth.tap(-1)}boats=S.tale.saved}
     else if(q.panel==='hearing'){let n=0;while(twelfth.step()===q&&++n<40){for(let i=0;i<5;i++)twelfth.tap(i);twelfth.tap(-1)}}
     assert.ok(twelfth.step()!==q||S.tale.done,'panel '+q.panel+' finishes');continue}
    if(q.end){const e=S.tale.ep;assert.ok(over.innerHTML.includes('Episode '+(e+1)));twelfth.close(0);if(e<5){assert.equal(S.tale.ep,e+1);reload();assert.ok(twelfth.entry().includes('Episode '+(e+2)));twelfth.resume()}continue}
    // Left part way through: the journal picks it up.
    reload();twelfth.resume()
   }
   assert.equal(boats,40,'forty can be saved with '+(S.tale.flags.told?'Mira':'the tables'));
   assert.equal(S.hero,c[3]===0?'Wren':mine);
   assert.equal([...S.team,...S.reserve].filter(m=>m.nick==='Twelve').length,1);
   assert.ok(twelfth.entry().includes('Finished'));twelfth.resume();
   order.push(mask+':'+level)
  }
  // Doing badly never strands anyone.
  hero(58);S.flags.coda=1;twelfth.begin();if(reel)exitReel();Object.assign(S.tale,{ep:4,step:4,flags:{told:1}});twelfth.resume();for(let k=0;k<5;k++)twelfth.tap(-1);twelfth.tap(-1);assert.equal(S.tale.saved,0);assert.equal(S.tale.step,5);
  while(reel)nextLine();
  // Damaged saves come back to something playable.
  for(const bad of [{ep:99,step:99,flags:{told:'x',evil:1},talked:[{}],kept:'no'},'text',[],{ep:-1}]){const d=JSON.parse(JSON.stringify(S));d.tale=bad;upgrade(d);assert.ok(!d.tale||d.tale.ep>=0&&d.tale.ep<6&&twelfth.plan[d.tale.ep][d.tale.step]&&!d.tale.flags.evil)}
  report.push(order.length+' full runs',text.length+' lines checked','longest line '+Math.max(...text.map(t=>t.length)),'partners lost per fight '+JSON.stringify(tough))
 })()`);
 console.log('The Twelfth Bun passed · '+w.report.join(' · '))
})().catch(e=>{console.error(e);process.exitCode=1});

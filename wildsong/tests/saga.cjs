// node tests/saga.cjs
// The main story: every scene for both choices, its length, and the replay.
'use strict';
const assert=require('node:assert/strict');
const {world,scripts,run}=require('./expansion.cjs');
(async()=>{
 const w=world(scripts);
 console.log(await run(w,`(async()=>{
  const words=t=>(String(t).replace(/<[^>]*>/g,' ').match(/[\\w’]+/g)||[]).length;
  const clean=t=>assert.ok(t&&!/undefined|NaN|\\[object|—/.test(t),'bad line: '+t);
  S=null;choice=4;newAdventure();through();closeUI();
  assert.equal(saga.link(''),'','nothing to replay yet');saga.play(0);assert.equal(reel,null);
  S.crests=8;S.choir=4;S.flags.coda=1;S.flags.firstWild=S.flags.taught=1;S.intro=false;S.valeVisit=true;S.keptSound=0;S.firstPassage=1;
  let lines=0,total=0,longest=0;
  for(const pick of [0,1]){
   for(let i=0;i<8;i++)S.chapter[i]={choice:pick};
   const before=JSON.stringify(S);
   for(let k=0;k<=8;k++){
    saga.play(k);assert.ok(reel,'chapter '+k);let n=0;
    while(reel){assert.ok(++n<40);const r=reel.rows[reel.n],t=typeof r[1]==='function'?r[1]():r[1];clean(t);
     if(typeof r[0]==='number'&&r[0])assert.ok(castNames[r[0]],'speaker '+r[0]);
     assert.ok(!r[2]?.choices,'a replay never asks for a decision');
     lines++;total+=words(t);longest=Math.max(longest,words(t));nextLine()}
    closeUI();
   }
   assert.equal(JSON.stringify(S),before,'a replay leaves the save alone')
  }
  assert.ok(longest<=32,'longest line '+longest);
  for(let i=0;i<8;i++){assert.ok(books[i].first.length===2&&books[i].answer.length===2);clean(letters[i]);if(i<7)assert.ok(crestHook(i).length)}
  // One page lists the three stories in order, and only one of them speaks at a time.
  saga.shelf();const at=t=>over.innerHTML.indexOf(t);
  assert.ok(at('The Last Crossing')>=0&&at('The Last Crossing')<at('The Twelfth Bun')&&at('The Twelfth Bun')<at('The Lee'),'stories in order');closeUI();
  S.tale={v:1,ep:2,step:0,flags:{},name:'Rowan',talked:[],kept:[],theory:'',saved:0,gap:0,done:0,gift:0};S.flags.taleAsked=1;
  recents();assert.ok(!reel,'The Lee waits for The Twelfth Bun');closeUI();delete S.tale;
  S.flags.coda=0;S.crests=3;assert.equal(saga.last(),2);saga.play(3);assert.equal(reel,null,'no peeking ahead');
  return 'Main story passed · '+lines/2+' lines, '+Math.round(total/2)+' words in the replay · longest line '+longest
 })()`))
})().catch(e=>{console.error(e);process.exit(1)});

// Drive the live chapter and retrospective paths with the same two pieces
// of evidence. Replaying another island must not reuse the current choice.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {art}=JSON.parse(read('art-index.json'));
const css=read('story-beats.css');
const nodes={},S={i:0,flags:{},crests:0,hero:'Sky',chapter:{}};
const el=()=>({dataset:{},style:{},animate(){},setAttribute(k,v){this[k]=v},querySelector(){return {dataset:{}}}});
const context=vm.createContext({S,performance:{now:()=>0},motionLow:false,sound:false,departure:null,
 clearTimeout(){},tipTimer:null,closeUI(){},focusOverlay(){},over:{},keys:new Set(),ib:()=>'',btn:s=>'<button>'+s+'</button>',
 paintedTitle:()=>'',skyWeather(){},crestArt:()=>'',flare:'',areas:Array(8).fill({n:'Harbour'}),
 document:{createElement:el},$:id=>nodes[id]??=el()});
for(const f of ['story','chapters','cast','recollections','spirits','director','closeup','story-beats'])
 vm.runInContext(read(f+'.js'),context,{filename:f+'.js'});
vm.runInContext('let targetTile,onArrival,path;',context);
const get=s=>vm.runInContext(s,context);
const stage=nodes.scriptStage={...el(),querySelector(q){return q==='.storyBeat'?this.insert:null},
 appendChild(node){assert(!this.insert);this.insert=node;node.remove=()=>delete this.insert}};
const artwork=new Set();
for(const [i,chapter] of get('books').entries())for(let j=0;j<2;j++){
 S.i=i;
 const opts={focus:['landmark/'+i+'.webp']},site='architecture/'+i+'-site.webp';
 let chosen,done=0;
 const choice={pair:[4,0],choices:chapter.choice.map((label,index)=>[label,()=>{chosen=index}])};
 const before=JSON.stringify(S);
 context.motionLow=false;
 context.reelStart('Story',2,[[chapter.site,chapter.trace[0],opts],[4,chapter.trace[1],choice],
  ['A decision',()=>chapter.answer[chosen]+'<small>Keep the evidence</small>']],()=>done++);
 assert(art[site]&&nodes.castFrame.innerHTML.includes(site));
 assert.equal(opts.focus[0],'landmark/'+i+'.webp');
 assert(!stage.insert);
 context.nextLine();assert(!stage.insert);assert.equal(stage.dataset.reading,'choice');
 context.nextLine(j);assert.equal(chosen,j);
 assert.equal(stage.dataset.evidence,i+'-'+j);assert.equal(stage.dataset.response,'yes');
 assert.equal(stage.insert['aria-hidden'],'true');
 const svg=stage.insert.innerHTML;
 assert(!/NaN|undefined|onclick|<script/i.test(svg));
 assert.equal((svg.match(/<g /g)||[]).length,(svg.match(/<\/g>/g)||[]).length);
 for(const [,name] of svg.matchAll(/class="(sb\w+)"/g))assert(css.includes('.'+name),name);
 for(const [,src] of svg.matchAll(/href="([^"]+)"/g))assert(art[src],src);
 artwork.add(svg);
 assert.equal(done,0);context.nextLine();assert.equal(done,1);
 assert.equal(JSON.stringify(S),before);
 S.i=(i+3)%8;
 context.motionLow=true;
 context.reelStart('Replay',2,[[chapter.site,chapter.answer[j],opts],[4,'Keep going.']],()=>done++);
 assert.equal(stage.dataset.motion,'still');
 assert.equal(stage.insert.innerHTML,svg);
 context.nextLine();assert(!stage.insert);assert.equal(stage.dataset.evidence,undefined);
 context.nextLine();assert.equal(done,2)
}
assert.equal(artwork.size,16);
console.log('Tested 16 live choices and 16 reduced-motion replays, matching landmarks, packed artwork, input, cleanup and unmodified saves.');

// Both approaches to Chirrup need all three starter illustrations.
const beats=get('storyBeats');
for(const starter of [1,4,7]){
 S.starter=starter;
 for(const [method,answer] of [['post',undefined],['scarf',0],['plank',1]]){
  const rescue=method==='post'?'post':'landing';
  const mark=beats.select({rows:[[0,'',{rescue}]],n:0},answer);
  assert.equal(mark.join('-'),'shore-'+method+'-'+starter);
  const svg=beats.draw(...mark);
  assert(svg.includes('roster/10.webp'));
  assert(svg.includes((starter===4?'voices/':'first/')+starter+'.webp'));
  assert(svg.includes(({post:'sbPerch',scarf:'sbLeap',plank:'sbHops'})[method]));
  assert(!/NaN|undefined|onclick|<script/i.test(svg));
  for(const [,name] of svg.matchAll(/class="(sb\w+)"/g))assert(css.includes('.'+name),name);
  for(const [,src] of svg.matchAll(/href="([^"]+)"/g))assert(art[src]||fs.existsSync(path.resolve(__dirname,'..',src)),src);
 }
}
console.log('Checked all nine rescue illustrations and their packed assets.');

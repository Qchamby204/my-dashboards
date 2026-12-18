'use strict';
// A search changes only the species rolled in ordinary grass. The island,
// time of day, tide, story choices and encounter level remain authoritative.
function grassFocus(){
 const p=S?.grassSearch;
 return p&&Number.isInteger(p.id)&&p.id>0&&p.id<=speciesTotal&&
  Number.isInteger(p.i)&&p.i>=0&&p.i<areas.length&&p.i<=S.crests&&
  Number.isInteger(p.misses)&&p.misses>=0&&p.misses<3&&!bookOwn(p.id)?p:null
}
function grassCandidate(id){
 return coastFree()&&S.i<=S.crests&&!!(S.crests||S.flags.firstWild||S.flags.taught)&&
  Number.isInteger(id)&&id>0&&id<=speciesTotal&&!bookOwn(id)&&
  id!==49&&id!==50&&!secretId(id)&&id!==locationData().rare&&trackable(id)
}
// Never add a species to a pool. Consume exactly one draw, as before, even
// when two misses mean the target is guaranteed. Failed captures can retry.
function grassRoll(pool){
 const roll=pool[Math.floor(Math.random()*pool.length)],p=grassFocus();
 if(!p||p.i!==S.i||!grassCandidate(p.id)||S.quiet||mount()==='fly'||
  terrain(S.x,S.y)!=='g'||!pool.includes(p.id))return roll;
 const id=p.misses===2?p.id:roll;
 p.misses=id===p.id?0:p.misses+1;
 return id
}
// Search only reachable ground. A guide lookup must not move the character,
// call encounter(), consume an item or advance time.
function grassPatch(id){
 if(!grassCandidate(id)||mount()==='fly')return null;
 let patch;
 const steps=route(S.x,S.y,0,0,false,(x,y)=>{
  if(terrain(x,y)!=='g'||!stepPool(x,y).includes(id))return false;
  patch={x,y};return true
 });
 return steps?{...patch,steps}:null
}
function grassStatus(){
 const p=grassFocus();
 return p?'<button class="txtLink" onclick="grassPlan('+p.id+')">'+ico('pin')+bookId(p.id)+' · '+(3-p.misses)+' left</button>':''
}
function grassLink(id){
 const active=grassFocus()?.id===id;
 return active||grassPatch(id)?btn(active?'Current search':'Search grass','grassPlan('+id+')','small sea'):''
}
function grassBearing(patch){
 const dx=patch.x-S.x,dy=patch.y-S.y;
 return [dy&&Math.abs(dy)+(dy<0?' north':' south'),dx&&Math.abs(dx)+(dx<0?' west':' east')].filter(Boolean).join(', ')
}
const grassManual=()=>firstWalk()||bellCoast()&&S.haven?.explore;
function grassPlan(id){
 if(mode!=='map'||B||busy)return;
 const p=grassFocus(),same=p?.id===id,away=same&&(!onMainland()||p.i!==S.i);
 const patch=away?null:grassPatch(id);
 if(!patch&&!same)return toast('No fresh tracks here. Check the habitat in your guide.');
 const title=bookSeen(id)?names[id]:bookId(id),left=same?3-p.misses:3;
 let clue,action='';
 if(away)clue='Return to the coast of '+areas[p.i].n+' to pick up this trail.';
 else if(mount()==='fly')clue='Land first to look for tracks.';
 else if(!patch)clue='No tracks in reachable grass right now. Check the tide, weather and crossings.';
 else{
  const manual=grassManual(),here=!patch.steps.length;
  clue=here?'You’re in the right grass.':wardNames(S.i)[wardAt(patch.x,patch.y)]+' · '+grassBearing(patch)+'.';
  if(S.quiet)clue+=' The quiet bell fades in '+S.quiet+' steps.';
  if(!same||!here||!S.quiet){
   const label=here&&!S.quiet?'Search here':manual||here?'Follow on foot':'Walk to grass · '+patch.steps.length+' steps';
   action=btn(label,'followGrass('+id+')','primary')
  }
 }
 const promise=left===1?'Your next encounter in matching grass will be '+title+'.':
  'Find '+title+' within '+left+' encounters in matching grass. Walk there or search from the guide. Catch it as usual.';
 const swap=p&&!same?'<small>Starting this search ends your trail for '+bookId(p.id)+'.</small>':'';
 modal('Grass search','<div class="stack"><p>'+clue+'</p><p>'+promise+'</p>'+swap+action+
  (same?btn('Stop tracking','stopGrass()','small'):'')+btn('Field guide','guideUI(true)','small')+'</div>',()=>guideUI(true))
}
function followGrass(id){
 const patch=grassPatch(id);
 if(!patch)return toast('Tracks have shifted. Check your field guide.');
 const p=grassFocus();
 if(p?.i!==S.i||p.id!==id)S.grassSearch={i:S.i,id,misses:0};
 save();closeUI();
 if(!patch.steps.length){
  if(!S.quiet)return encounter();
  return toast('Search after the quiet bell fades.')
 }
 if(grassManual())return toast('Grass · '+grassBearing(patch));
 path=patch.steps;targetTile=[patch.x,patch.y];onArrival=null;routeFeedback();
 toast('Follow the tracks, then search the grass.')
}
function stopGrass(){
 if(mode!=='map'||B||busy||!grassFocus())return;
 delete S.grassSearch;save();guideUI(true)
}

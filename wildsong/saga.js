'use strict';
// The main story told straight through, for anyone who has already walked it.
// It reads the player's own choices and never writes to the journey.
const saga=(()=>{
 const last=()=>!S?-1:S.flags.coda?8:Math.min(7,S.crests-1);
 const open=()=>!!S&&S.crests>0;
 const plain=rows=>rows.map(([who,line,o={}])=>{const {choices,feature,pet,input,pull,gates,transmission,...rest}=o;return [who,line,rest]});
 function island(i){
  const b=books[i],art='bg/'+(i+1)+'.webp',pick=S.chapter?.[i]?.choice===1?1:0,page=rescueCases[i];
  // Faces belong to the moment, not to how things stand by the end.
  const at=(rows,bg=art)=>rows.map(([who,line,o={}])=>[who,line,{bg,changed:false,...o}]);
  return plain([
   ...(i?[]:[...at(bellRows().slice(2),2)]),
   ...at([[b.friend,b.first[0]],[b.site,b.trace[0]],[witnesses[i],b.trace[1]],[b.choice[pick],b.answer[pick]]]),
   ...at([[areas[i].person===4?4:i===7?26:18,b.duel]]),
   ...([2,3].includes(i)?at([[page.goal,page.solved],[page.actor,page.end]],'trailbg/'+i+'.webp'):[]),
   ...at([[b.site===books[0].site?'The Lark’s log':b.vault,b.discovery[0],b.sight?{bg:b.sight}:{}],[b.warden,b.discovery[1]]],b.art),
   ...(i<7?at([[i+8,b.finale[0]],...crestHook(i)]):[
    ...at([
     ['Behind the mirror','A hatch opens above the gate. There’s one harness beside it, just your size, and nobody’s looking. You’ve got it half on.',{bg:'scenes/hatch.webp'}],
     [4,'Take that off. You were going to climb out there on your own.',{expression:'angry'}],
     [0,'She went back for me. I ought to be the one who…',{expression:'hurt'}],
     [4,'Don’t you dare. I’ve stood on a pier and waited for somebody to come home. I’m not doing it twice.',{expression:'angry'}],
     [0,'I’m sorry. I thought I owed her.',{expression:'hurt'}],
     [4,'You do. So eat breakfast. Get old. That’s what she bought.',{expression:'guarded'}]
    ]),...at(mirrorScene()),...at([[15,b.finale[0],{expression:'hurt'}]])
   ])
  ])
 }
 function play(k=0){
  if(!open()||k<0||k>last()||mode!=='map'||B||busy)return;
  const more=k<last(),rows=k===8?plain(finaleRows()):island(k);
  reelStart((k===8?'Sunspire':areas[k].n)+'   /   '+(k===8?'The crossing opens':chapterTitles[k]),k===8?8:'bg/'+(k+1)+'.webp',rows,()=>more?next(k+1):list(),{ok:'End of chapter',exit:list})
 }
 function next(k){
  modal(k===8?'The ending':areas[k].n,'<div class="stack"><p>'+letters[k-1]+'</p>'+btn(ico('arrow')+' '+(k===8?'The crossing opens':chapterTitles[k]),'saga.play('+k+')','primary wide')+btn('Stop here','closeUI()','small wide')+'</div>',list)
 }
 function list(){
  if(!open()||mode!=='map'||B||busy)return;
  modal('The story','<div class="stack"><p>Read the whole story again, one island at a time. Your save stays as it is.</p>'+
   Array.from({length:last()+1},(_,k)=>btn((k===8?'Ending':k+1+' · '+areas[k].n)+' · '+(k===8?'The crossing opens':chapterTitles[k]),'saga.play('+k+')',k?'small wide':'primary wide')).join('')+'</div>',()=>S.flags.coda?shelf():journal())
 }
 // Three stories, in the order they happen, with the next one to play marked.
 function shelf(){
  if(!S?.flags.coda)return list();
  if(mode!=='map'||B||busy)return;
  const bun=S.tale,lee=S.far,far=typeof farWorld!=='undefined'&&farWorld.open(),ended=far&&farWorld.ended();
  const card=(n,title,art,state,note,action)=>'<button class="taleCard" onclick="'+action+'"><img src="'+art+'" alt=""><span><small>'+n+' · '+title+'</small><b>'+state+'</b><em>'+note+'</em></span>'+ico('arrow')+'</button>';
  modal('The story','<div class="stack">'+
   card(1,'The Last Crossing','scenes/orison.webp','Finished','Read it again, one island at a time.','saga.list()')+
   card(2,'The Twelfth Bun','scenes/window.webp',!bun?'Start here':bun.done?'Finished':'Episode '+(bun.ep+1)+' of 6',!bun?'Somebody has been signing your name.':bun.done?'Everyone’s home.':'Carry on where you stopped.','twelfth.resume()')+
   (far?card(3,'The Lee','far/far0.webp',ended?'Finished':lee?'In progress':bun?.done?'Start here':'Ready when you are',ended?'The Lark still sails there.':lee?'The Lark is ready.':'One year on. Mira is on the pier.',lee?'farWorld.board()':'farWorld.invite()'):'')+
   '</div>',journal)
 }
 const link=style=>open()?btn(ico('book')+(S.flags.coda?' The story, in order':' Replay the story'),S.flags.coda?'saga.shelf()':'saga.list()',style):'';
 return {link,list,shelf,play,island,open,last}
})();

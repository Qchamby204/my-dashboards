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
   ...at([[b.site===books[0].site?'The Lark’s log':b.vault,b.discovery[0]],[b.warden,b.discovery[1]]],b.art),
   ...(i<7?at([[i+8,b.finale[0]],...crestHook(i)]):[
    ...at([
     ['Behind the mirror','A hatch opens above the gate. There’s one harness beside it, just your size, and nobody’s looking. You’ve got it half on.'],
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
   Array.from({length:last()+1},(_,k)=>btn((k===8?'Ending':k+1+' · '+areas[k].n)+' · '+(k===8?'The crossing opens':chapterTitles[k]),'saga.play('+k+')',k?'small wide':'primary wide')).join('')+'</div>',journal)
 }
 const link=style=>open()?btn(ico('book')+' Replay the story','saga.list()',style):'';
 return {link,list,play,island,open,last}
})();

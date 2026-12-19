'use strict';
// Camp stories and their keepsakes are reconstructed from the eight existing
// decisions. The preview notebook never reads or writes a journey decision.
const fireside=(()=>{
 const shades=['#ffa56f','#74e2df','#ff945b','#a9e486','#ffd971','#8bd8ff','#d7b1ff','#ffe19b'];
 const gifts=[
  [['A double bow','Look down. I tied yours before you woke up. I did the loops twice, so you can run as fast as you like.'],
   ['Two odd boots','I found a pebble in my shoe after we swapped back. I keep it in my pocket for days when I forget how to laugh.']],
  [['Poppy’s letter','I wrote back. Just three words. “I’m already here.” She’ll know I’m joking.'],
   ['A silver needle','I sewed the pocket up again. Left a gap just big enough for a very small frog.']],
  [['The spare spoon','There were two little dents in the soil by that plate this morning. Dad’s making a bigger pot tonight.'],
   ['Bram’s recipe','I caught Dad sticking a label on the salt tin. “Twelve secret spices.” He even drew a little skull.']],
  [['A seat by the window','I tried asking for help again today. I got six volunteers and a frightened man who thought I’d asked him to dance.'],
   ['A paper lifeboat','I folded our chart into a boat. There’s room for every family, and I saved the best two seats for us.']],
  [['The pocket light','I fixed the compass. It still points to the biscuit tin, but now it does it with absolute precision.'],
   ['A map under glass','Mira found the map. She traced the route with her finger three times. Then she asked if we could walk it together.']],
  [['A tin whistle','I tried our call into the wind last night. The mountain missed the third note. I waited and it got there in the end.'],
   ['Two sets of footprints','We left four little dents in the snow where we stood on tiptoe. Someone’s drawn a pair of wings around them.']],
  [['An open jar','I took one of the old jars down to the pier and opened it. A whole kitchen came out. Plates, laughter, somebody dropping a fork.'],
   ['A copper coil','Nell showed me a tiny lamp today. She kept asking why I looked so pleased. I didn’t tell her I knew her first sound.']],
  [['Kit’s ribbon','Poppy would tie a ribbon to my wrist at the fair so she couldn’t lose me. I thought I was the one keeping her safe.'],
   ['A compass needle','I put the needle back in the compass. It points a little west of north now. About where Poppy lives.']]
 ];
 const branches=[
  ['That’s Mum’s knot. It’ll hold.','Think we can walk back without falling over?'],
  ['I could write the first line now. Will you sit here while I do it?','There. It fits. I can feel the paper when I breathe.'],
  ['Leave the spoon out. Just in case it wants to answer again.','You got him to laugh. I thought I’d forgotten what it sounded like.'],
  ['I’ll wake you if I need you. You can wake me, too.','Draw two seats up front. I want to see the shore when we come in.'],
  ['You won’t tell Mira about the biscuit test, will you?','It’s a very small map. It took me three tries to draw our front step.'],
  ['I could pick you out of a whole harbour now.','Don’t you dare grow any taller. I can only just reach it.'],
  ['If you ever find one, open it somewhere quiet. Give the person inside a moment.','She still makes that exact sound when she’s cross with a machine.'],
  ['Take this end. There. Now I’ll know where you are.','Keep the compass case. I’ll put the needle back when we get through.']
 ];
 function pin(i,j){
  const gold='#ffc568',rust='#df5540',sea='#36b7bc',white='#fff2ce',steel='#aedcf6',ink='#40233a';
  const path=(d,fill='none',stroke=ink,w=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const spot=(x,y,r,fill,edge=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="3"/>';
  const bow=()=>path('M48 50Q-2 46 14 23Q31 3 48 50Q74 2 84 27Q94 52 48 50M47 52Q36 70 18 77M52 52Q60 84 80 72','none',ink,11)+
    path('M48 50Q-2 46 14 23Q31 3 48 50Q74 2 84 27Q94 52 48 50M47 52Q36 70 18 77M52 52Q60 84 80 72','none',rust,6)+spot(48,50,8,gold);
  const shoe=(x,y,colour)=>'<g transform="translate('+x+' '+y+')">'+path('M0 1H26L29 16Q57 17 54 34H-1Z',colour)+path('M-2 31H55L54 38H-2Z',gold)+path('M8 7H20M10 13H22M13 20H25','none',white,4)+'</g>';
  const letter=()=>path('M10 24L78 15 85 68 17 77Z',white)+path('M17 77L45 41 85 68M10 24L49 51 78 15',gold)+spot(48,48,9,rust);
  const needle=()=>path('M24 25C14 4 72 3 61 30S67 85 87 53','none',rust,5)+path('M15 85Q55 12 69 12Q85 15 15 85Z',steel)+spot(65,21,3,white);
  const plate=()=>spot(45,49,32,'#f29a57')+spot(45,49,24,white)+spot(45,49,17,sea);
  const jar=()=>path('M30 21L68 21V35Q81 39 77 75L68 81H29L21 73V45L30 35Z',sea)+path('M30 45V64M30 71V72','none',white,5)+path('M25 17H73V29H25Z',gold);
  const star=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r+')">'+path('M0 -14L4 -4L13 0L4 4L0 14L-4 4L-13 0L-4 -4Z',gold,white,1.6)+'</g>';
  let content;
  switch(i){
   case 0:content=j?shoe(7,11,sea)+shoe(34,46,rust):bow();break;
   case 1:content=j?needle():letter();break;
   case 2:content=j?jar()+path('M37 49L47 43 66 55 54 66Z',white)+star(51,54,.58):plate()+path('M66 36C55 14 85 6 86 26Q88 35 76 40L61 78Q48 85 54 70Z',steel);break;
   case 3:content=j?path('M9 48L31 52 51 16 71 52 90 46 73 72H24Z',white)+path('M31 52L65 57 12 49 24 72 73 72 91 46 65 57Z',rust):path('M19 14H77L73 69H25Z',sea)+path('M47 15V56M22 33H74','none',white,5)+path('M11 56H86L80 70H16Z M23 70V82H34V70 M64 70V82H74V70',gold);break;
   case 4:content=j?plate()+path('M24 59L39 36 53 54 66 33','none',white,5)+spot(68,32,5,rust):path('M17 82L27 74 36 33H62L73 74 81 82Z',white)+path('M34 43L64 38 67 53 30 61Z',rust)+path('M30 39V18H68V39Z',gold)+path('M23 19L50 5 76 19Z',rust)+star(49,28,.85);break;
   case 5:content=j?shoe(9,10,'#5d8fba')+shoe(32,50,'#5d8fba')+star(78,24,1):path('M10 61L63 13 83 32 27 79Z',steel)+path('M61 13L71 5 89 24 82 32Z',gold)+spot(32,57,4,sea)+spot(43,46,4,sea)+spot(54,35,4,sea)+star(74,64,.85);break;
   case 6:content=j?path('M83 77H31C-6 75 14 11 52 20C87 28 84 61 51 61C32 61 26 38 51 39','none',ink,14)+path('M83 77H31C-6 75 14 11 52 20C87 28 84 61 51 61C32 61 26 38 51 39','none','#f58f56',8)+star(77,19,.83):jar()+star(53,51,.81)+star(75,11,.71);break;
   case 7:content=j?plate()+path('M66 19L56 54 24 80 35 40Z',white)+path('M66 19L56 54 35 40Z',rust)+spot(46,47,5,gold):path('M34 38L19 86 36 79 44 89 51 46 58 89 66 77 81 85 65 36Z',rust)+spot(49,32,24,gold)+spot(49,32,17,sea)+star(49,32,1);break
  }
  return '<svg class="ember-pin" viewBox="0 0 98 96" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>'
 }
 const host=i=>castNames[camps[i][0]];
 const badge=i=>[0,1,3,2,0,0,0,0][i];
 const actor=i=>'faces/'+camps[i][0]+'-'+(camps[i][0]===4?badge(i):0)+'.webp';
 function trail(){
  if(!onMainland()||!thingsMap.has('camp'))return '';
  const i=S.i;
  return bridgeOpen()?btn(ico('fire')+' Walk to camp · '+host(i),"go('camp',true)",'sea small'):
   '<p class="ember-trail">'+ico('fire')+' '+host(i)+' is camping across the river. Open the crossing to visit.</p>'
 }
 function link(){
  return btn(ico('fire')+' Camp keepsakes · '+campCount()+'/8','fireside.album()','sea')
 }
 function atRest(){
  const i=S.i,seen=has('fire'),j=storyCinema.choice(i+26);
  return '<div class="ember-rest" style="--dusk:url(arena/'+i+'.webp)"><img src="'+actor(i)+'" alt="">'+
   '<span><small>'+host(i)+' · '+areas[i].n+'</small><strong>'+camps[i][1]+'</strong></span>'+
   (seen?pin(i,j):'<img class="ember-tent" src="architecture/camp.webp" alt="">')+'</div>'
 }
 // The first decision is committed before playback. Reloading part way
 // through a film must not award a second nectar or change the scene.
 function answer(i,j,r,owner,record){
  if(reel!==r||S!==owner||i!==S.i)return false;
  record(j);
  const show=(failed,ended)=>{
   if(reel!==r||S!==owner||i!==S.i||r.n!==0)return;
   if(ended){
    r.n=2;r.rows[2][1]=branches[i][j]
   }else r.n=1;
   renderLine(j)
  };
  if(crossingCinema.open(show,false,storyCinema.feature(26+i,j)))return false;
  if(i===5)whistle();
 }
 function after(i,j){return gifts[i][j]}
 function album(){open(false)}
 function preview(silent){open(true,silent)}
 let current;
 function open(demo,silent){
  if(current||reel||mode!==(demo?'title':'map')||(!demo&&!S))return;
  const sheet=document.createElement('dialog');
  if(!sheet.showModal)return toast('Open Wildfront in a recent browser to see the keepsakes.');
  const owner=S,opener=document.activeElement;
  const deck=demo?new Map():new Map(camps.flatMap((_,i)=>has('fire',i)?[[i,storyCinema.choice(i+26)]]:[]));
  let muted=silent??(musicOnlyOff||!sound&&!$('scoreGate')),at=-1,page='shelf';
  current=sheet;
  const closeButton='<button class="ember-close" data-act="close" aria-label="Close campfire stories">'+ico('close')+'</button>';
  const back='<button class="ember-back" data-act="shelf">'+ico('book')+(demo?' Stories':' Keepsakes')+'</button>';
  const valid=()=>current===sheet&&(demo||owner===S);
  const caption=i=>'<small>'+areas[i].n+' · '+host(i)+'</small><b>'+camps[i][1]+'</b>';
  function close(){
   if(current!==sheet)return;
   current=null;sheet.close();sheet.remove();if(opener?.isConnected)opener.focus({preventScroll:true})
  }
  function stars(){
   return '<div class="ember-air" aria-hidden="true">'+Array.from({length:16},(_,k)=>'<i style="left:'+(k*37%101)+'%;bottom:'+(k*17%70)+'%;animation-delay:-'+(k*.62)+'s"></i>').join('')+'</div>'
  }
  function shelf(){
   page='shelf';
   const tiles=camps.map((line,i)=>{
    const open=demo||deck.has(i),picked=deck.get(i);
    const image=deck.has(i)?pin(i,picked):open?'<img src="'+actor(i)+'" alt="">':ico('fire');
    const label=deck.has(i)?gifts[i][picked][0]:open?line[1]:'Unlit camp';
    return '<button class="ember-stop'+(deck.has(i)?' earned':'')+'" style="--hue:'+shades[i]+';--dusk:url(arena/'+i+'.webp)" data-act="visit" data-id="'+i+'" '+(!open?'disabled':'')+'>'+
     image+'<span><small>'+areas[i].n+'</small><b>'+label+'</b></span></button>'
   }).join('');
   const note=demo?'Choose a seat and answer a friend. Your adventure save stays untouched.':
    deck.size===8?'All eight seats by the fire are full.':deck.size+' of 8 collected. Sit by a trail fire to add a keepsake.';
   sheet.innerHTML='<div class="ember-book">'+closeButton+'<header><img src="architecture/camp.webp" alt="">'+stars()+
    '<div><small>Wildfront</small><h2>'+(demo?'Campfire stories':'Camp keepsakes')+'</h2><p>'+note+'</p></div></header><div class="ember-index">'+tiles+'</div>'+
    (demo?'':(onMainland()&&bridgeOpen()&&thingsMap.has('camp')?'<button data-act="walk" class="ember-button">'+ico('fire')+' Walk to '+host(S.i)+'’s camp</button>':''))+'</div>';
   sheet.scrollTop=0
  }
  function sit(i,ask,failed=false){
   at=i;page=ask?'ask':'result';
   const [id,title,question,options,answers,last]=camps[i],j=deck.get(i);
   let scene;
   if(ask){
    scene='<small>'+host(i)+'</small><p>'+question+'</p>'+options.map((s,n)=>'<button data-act="choose" data-id="'+n+'" class="ember-button">'+s+ico('arrow')+'</button>').join('')
   }else{
    const [keepsake,reply]=gifts[i][j];
    scene='<div class="ember-gift">'+pin(i,j)+'<span><small>'+(demo?'Keepsake':'In your pocket')+'</small><b>'+keepsake+'</b></span></div>'+
     '<p>'+(failed?answers[j]+' '+last:reply)+'</p>'+
     '<button data-act="shelf" class="ember-button">'+(demo?'More campfires':'Back to keepsakes')+ico('book')+'</button>'+
     '<div class="ember-row"><button data-act="play">'+ico('arrow')+' Replay film</button>'+(demo?'<button data-act="again">'+ico('undo')+' Answer again</button>':'')+'</div>'
   }
   sheet.innerHTML='<div class="ember-page" style="--hue:'+shades[i]+';--dusk:url(arena/'+i+'.webp)">'+back+closeButton+
    '<div class="ember-art"><img src="'+actor(i)+'" alt="">'+stars()+'<span>'+caption(i)+'</span></div><div class="ember-talk">'+scene+'</div></div>';
   sheet.scrollTop=0
  }
  function play(){
   const i=at;
   const done=(failed,ended,silent)=>{if(valid()){muted=silent;sit(i,false,failed)}};
   if(!crossingCinema.open(done,false,storyCinema.feature(i+26,deck.get(i)),{muted}))done(true,false,muted)
  }
  sheet.id='emberBook';sheet.setAttribute('aria-label',demo?'Campfire stories':'Camp keepsakes');
  sheet.oncancel=e=>{e.preventDefault();close()};
  sheet.addEventListener('keydown',e=>e.stopPropagation());
  sheet.onclick=e=>{
   const button=e.target.closest('button[data-act]');
   if(!button||button.disabled)return;
   const act=button.dataset.act,i=Number(button.dataset.id);
   if(act==='close')return close();
   if(!valid())return;
   if(act==='shelf')return shelf();
   if(act==='walk'&&!demo){close();return go('camp',true)}
   if(act==='visit'&&page==='shelf'&&camps[i]&&(demo||deck.has(i)))return sit(i,demo);
   if(act==='choose'&&page==='ask'&&demo&&[0,1].includes(i)){deck.set(at,i);page='result';return play()}
   if(act==='again'&&page==='result'&&demo)return sit(at,true);
   if(act==='play'&&page==='result')play()
  };
  document.body.append(sheet);shelf();sheet.showModal()
 }
 return {preview,album,atRest,answer,trail,link,after,pin}
})();

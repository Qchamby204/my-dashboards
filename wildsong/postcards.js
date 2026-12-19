'use strict';
// A card belongs to the existing harbour gift. Its answer comes from the
// next island's resident, even if the player met them in an earlier chapter.
const postcards=(()=>{
 const people=['Fenn','Marin','Perry','Pia','Zev','Orrin','Sonata','Flint'];
 const faces=[27,30,28,24,29,31,46,25];
 // [subject, note, [player suggestion, neighbour's answer], ...]
 const letters=[
  [
   ['The third beak','The little bakers have started saving a third piece of their loaf. Marin found it on the ferry rail with a feather stuck in it. Who’s it for?',
    ['Wait for the last passenger.','An old Chirrup limped off the ferry. The two little ones tucked under its wings and walked it home. I saved the feather for you.'],
    ['Watch the rail at low tide.','A Bubbler popped up under the rail with a shell. One loaf end for one shell! I think you’ve opened a shop.']],
   ['A hat for the captain','Kip got his bread hat. Now our Chirrup want one for the ferry captain. Marin has one crossing to help me decide on a brim.',
    ['A wide brim for rainy days.','We made it wide enough for the whole crew to shelter under. It kept us dry to the first buoy. After that we had toast.'],
    ['A little curl like a wave.','The captain taught us a new salute. Touch the curl, tip the hat, pinch off a crumb for each of the two deckhands with wings.']]
  ],[
   ['A door in the tide','A whole school of Bubbler fits through the gap in my net now. Perry offered to fire a clay sign for the smallest ones. What should it say?',
    ['Draw a trail of bubbles.','I pressed bubbles into the wet clay with my thumb. A little one filled each dent with air. Now the sign blows its own bubbles.'],
    ['Draw the way home.','I copied the curl of Marin’s pier. The smallest Bubbler traced it with a fin before turning for home. I may have cried a bit.']],
   ['Borrowed light','Our pearl makes a white path all the way up the pier at night. Perry wants to catch a little of it for the orchard. Any ideas?',
    ['Glaze the bowls like mirrors.','One bowl under every tree, just as you said. For the first time I picked the last apples by pearl light.'],
    ['Hang a line of tiny lanterns.','I gave each lantern a pearl window. Cindlet walks the line at dusk, lighting them one by one with its nose.']]
  ],[
   ['The first blossom','A blossom fell on the little clay roof, and Cindlet gave it to me. Pia asked for a piece of our winter orchard. What travels best?',
    ['Press the flower in a book.','The flower arrived between two pages about summer. I held it to the window and could nearly see the orchard through the petals.'],
    ['Send a cutting in damp moss.','A green tip! I was so excited I woke the whole nursery. Bambug has been standing over that twig ever since.']],
   ['Pie for the nursery','My apple bowl came back clean except for eight neat little pips. Pia’s nursery has eight hungry gardeners. How should we share a pie?',
    ['Cut it into eight little boats.','Eight apple boats sailed down the lunch table. One came back with an apple pip for a passenger. We planted it by the door.'],
    ['Bake one long twist.','We unrolled it from the nursery to the gate. I’ve never seen eight little gardeners sit in such a straight line.']]
  ],[
   ['Rain on a leaf','The nursery umbrella kept us dry through a whole storm. Zev says the drops on the leaf sound just like a clock. How shall we test that?',
    ['Count the drops in a minute.','Sixty drops on the dot. Then Bambug sneezed and the clock ran seven minutes fast. I’m still drying my sleeves.'],
    ['Balance a cup under the tip.','The cup tips the instant the path starts to flood. I’ve built my first clock that tells you when to put on your boots.']],
   ['Rush hour','The little ones stop in the middle of their bridge to wave at each other. Zev offered to build a signal. What should it do?',
    ['Flash once for each crossing.','Coilbug flashed from the far end. The whole class flashed back with shiny leaves. I forgot all about the traffic.'],
    ['Ring when it’s time to wave.','One little bell and every hand goes up. I put a second bell by my bench so I can wave back.']]
  ],[
   ['Two ticks and a buzz','Coilbug’s new clock gains a minute every night. Orrin says he can set it by the stars. What should I ask him to look for?',
    ['The first star above the ridge.','The first star rose and the clock jumped ahead. Turns out Coilbug likes to finish early so it can watch the sky with me.'],
    ['The last star before dawn.','I waited up with the clock. A minute before the last star faded, Coilbug climbed out to wake me. A perfect alarm.']],
   ['A hole in the roof','Coilbug’s projector throws three stars across the workshop ceiling. I remember Grandfather pointing at a fourth. Where should Orrin look?',
    ['Check just above the ridge.','The fourth light is right where you said. Zev’s grandfather used to light that window so I could find my way home.'],
    ['Check the floor.','Coilbug drilled a fourth hole in the base. The smallest star travels across Zev’s boots while he works.']]
  ],[
   ['Skate marks','The little skaters wore a second star into the ice. Sonata wants to mark the route so they can find it after dark. What should we use?',
    ['Hang a lamp at each point.','We marked five points. Hushlit put a sixth lamp in the middle. That’s where the littlest ones stop for cocoa.'],
    ['Line the way with snowballs.','We hollowed out each little snowball and tucked a light inside. The whole pier glowed blue.']],
   ['A sail full of sky','Chillip’s sled vanished in the fog halfway down the hill. Sonata wants to keep track of it next time. What should I send along?',
    ['Tie a ribbon to the sail.','I gave the other end to Hushlit. We both ended up in the snow up to our ears.'],
    ['Mark the turns on a map.','We set a lantern at each turn. The sled reached the last one just as the windows began to frost over.']]
  ],[
   ['One more hook','Flint has a lamp to spare for our pier. The hooks are full. Where do we hang it?',
    ['On the last boat home.','We hung it from the mast. Hushlit spotted us halfway across the bay and met us at the steps.'],
    ['On a shorter post.','The light reached right under the jetty. A dozen tiny faces peered out. I think they were waiting for us.']],
   ['The little fleet','Flint says the floating lanterns have reached his ship. How will Hushlit know they made it?',
    ['Flash the deck lamp twice.','Two flashes from the harbour answered ours. Then two from the next island. Even the lighthouse joined in.'],
    ['Send a lantern back.','I set a fresh wick in the smallest one. It came back the next night with a little porcelain handprint on the glass.']]
  ],[
   ['A sunny breakfast','Helioryx has claimed every sun on the blanket. I’m still awake, so I’ve promised Fenn a sketch for a new breakfast bun. What should I draw?',
    ['A sleepy sun with a big mane.','I cut the mane with kitchen scissors. It puffed up so beautifully that Kip stood at the oven door and roared.'],
    ['One enormous paw print.','Four little rolls and a big one in the middle. We split the first paw five ways. The next one’s on the ferry to Flint.']],
   ['A table in the shade','The old sail keeps the afternoon sun off our doorstep. Fenn wants to send us something for a picnic under it. Any requests?',
    ['A loaf as long as the bench.','We baked it in sections and joined them with jam. Flint sent back a picture of everyone at the bench, right down to the last paw.'],
    ['A basket of warm little buns.','I tucked a letter under each bun. The one for the lion said “Thank you for keeping watch.” I got the basket back with a golden whisker in it.']]
  ]
 ];
 const valid=n=>n===0||n===1;
 const indices=people.map((_,i)=>i);
 const next=i=>(i+1)%8;
 const entry=i=>S?.harbourTales?.[i];
 const earned=i=>indices.includes(i)&&valid(entry(i)?.gift);
 const sent=i=>valid(entry(i)?.post);
 const met=i=>!!(S?.flags?.['job'+i]||S?.flags?.['villager'+i]||earned(i));
 const ready=i=>earned(i)&&sent(i)&&met(next(i));
 const fresh=i=>earned(i)&&(ready(i)?!entry(i).received:!entry(i).opened);
 const unread=()=>indices.filter(fresh).length;
 function arrival(i){
  const origin=(i+7)%8;
  return ready(origin)&&fresh(origin)?origin:-1
 }
 const ink=['#ad5132','#227e87','#9b4136','#458148','#9d6330','#3873a4','#88428e','#a3552c'];
 const face=i=>'<img src="faces/'+faces[i]+'-0.webp" alt="">';
 const mark=i=>'<span class="pc-stamp"><img src="roster/'+sideJobs[i][2]+'.webp" alt=""></span>';
 const cover=i=>'--tone:'+ink[i]+';--scene:url(bg/'+(i+1)+'.webp)';
 const mail='<svg aria-hidden="true" viewBox="0 0 32 26"><path d="M2 4h28v18H2Zm1 1 13 10L29 5M2 21l9-9m19 9-9-9" stroke="currentColor" stroke-linejoin="round" stroke-width="2.4" fill="none"/></svg>';
 const status=i=>!sent(i)?fresh(i)?'New card':'Write back':ready(i)?fresh(i)?'New reply':'Delivered':'In transit';
 const inside=()=>mode==='map'&&S&&!B&&!reel&&!busy;
 function link(from){
  if(mode!=='map'||!indices.some(earned))return '';
  const n=unread(),count=indices.filter(earned).length;
  const origin=from==='notes'?'notes':from==='journal'?'journal':'memories';
  return '<button class="pc-link" onclick="postcards.open(null,\''+origin+'\')">'+mail+'<b>Island postcards</b><span>'+(n?n+' new':count+' / 8')+'</span></button>'
 }
 // A photograph of the player's own gift, printed without film subtitles.
 // The scenic illustration and wildling stamp stay in place if art is offline.
 function photograph(i){
  const canvas=over.querySelector('canvas.pc-photo');
  if(!canvas?.isConnected||typeof Image==='undefined')return;
  const film=storyCinema.feature(18+i,entry(i).gift);
  const load=([key,path])=>new Promise(resolve=>{
   const im=new Image();
   im.onload=()=>resolve([key,im]);im.onerror=()=>resolve(null);im.src=path
  });
  Promise.all(Object.entries(film.assets).map(load)).then(parts=>{
   if(!canvas.isConnected||parts.includes(null))return;
   const ctx=canvas.getContext('2d');
   if(ctx)film.draw(ctx,Object.fromEntries(parts),10.6,canvas.width,canvas.height,true,true)
  }).catch(()=>{})
 }
 let backTo=null,current=null;
 function open(i=null,from){
  if(!inside())return;
  backTo=from==='notes'?islandNotes:from==='memories'?journalMemories:from==='journal'?journal:closeUI;
  if(earned(i))return show(i);
  album()
 }
 function album(){
  if(!inside())return;
  current=null;
  const cards=indices.filter(earned),count=cards.filter(ready).length;
  const tile=i=>{
   if(!earned(i))return '<div class="pc-empty">'+mail+'<span>'+areas[i].n+'</span></div>';
   const [title]=letters[i][entry(i).gift];
   return '<button class="pc-mini" onclick="postcards.show('+i+')" style="'+cover(i)+'">'+
     mark(i)+'<span class="pc-badge'+(fresh(i)?' fresh':'')+'">'+status(i)+'</span>'+
     '<span class="pc-caption"><small>'+people[i]+' · '+areas[i].n+'</small><b>'+title+'</b></span></button>'
  };
  const head='<div class="pc-total">'+mail+'<b>'+cards.length+' / 8 cards</b><span>'+count+' / 8 replies</span></div>';
  modal('Island postcards','<div class="pc-album">'+head+'<div class="pc-grid">'+indices.map(tile).join('')+
   '</div><p>Leave a gift in each town to collect its postcard. Write back and meet the next island’s resident to hear back.</p></div>',backTo||closeUI,true)
 }
 function address(i){
  return '<div class="pc-address" style="--tone:'+ink[i]+'">'+face(i)+'<div><b>'+people[i]+'</b><span>'+areas[i].n+'</span></div></div>'
 }
 function postscript(i,note){
  const dest=next(i),name=people[dest],place=areas[dest].n;
  if(!sent(i))return '<div class="pc-options"><b>'+mail+' Send your idea to '+name+'</b>'+
   '<small>'+place+' · Choose one reply</small>'+note.slice(2).map(([words],j)=>
    '<button onclick="postcards.send('+j+')">'+words+ico('arrow')+'</button>').join('')+'</div>';
  const [words,reply]=note[2+entry(i).post];
  const outgoing='<div class="pc-sent">'+ico('check')+'<span><small>Sent to '+name+'</small>'+words+'</span></div>';
  if(ready(i))return outgoing+'<div class="pc-response">'+address(dest)+'<p>'+reply+'</p></div>';
  const local=S.i===dest,unlocked=dest<=S.crests;
  const route=local?'villager':'port';
  const walk=onMainland()&&thingsMap.has(route)&&(local||unlocked);
  const detail=local?'Speak with '+name+' in town to get your reply.':
   'Meet '+name+' on '+place+' to get your reply.'+(unlocked?'':' Earn the '+areas[dest-1].n+' crest to sail there.');
  return outgoing+'<div class="pc-wait">'+face(dest)+'<p>'+detail+'</p></div>'+
    (walk?btn(ico('pin')+' '+(local?'Find '+name:'Walk to the ferry'),"go('"+route+"',true)",'small wide'):'')
 }
 function show(i){
  if(!inside()||!earned(i))return;
  const card=entry(i),note=letters[i][card.gift];
  const arriving=fresh(i)&&ready(i);
  current={i,card};
  if(fresh(i)){
   card.opened=true;
   if(ready(i))card.received=true;
   save()
  }
  const picture='<div class="pc-picture" style="'+cover(i)+'"><canvas class="pc-photo" width="920" height="520" aria-hidden="true"></canvas>'+
   mark(i)+'<h3>'+note[0]+'</h3></div>';
  modal('Island postcards','<div class="pc-sheet" data-postcard="'+i+'">'+picture+
   '<div class="pc-writing">'+address(i)+'<p>'+note[1]+'</p></div>'+postscript(i,note)+
   '<button class="pc-back" onclick="postcards.album()">'+ico('book')+' All postcards</button></div>',backTo||closeUI);
  photograph(i);
  // On short phones, bring a newly delivered answer into view as soon
  // as the ink dries. Reading an old card starts at the picture as usual.
  if(arriving)over.querySelector('.pc-response')?.scrollIntoView?.({block:'nearest'})
 }
 function send(j){
  if(!inside()||!current||!valid(j))return;
  const {i,card}=current;
  if(card!==entry(i)||!earned(i)||sent(i)||!over.innerHTML.includes('data-postcard="'+i+'"'))return;
  card.post=j;card.opened=true;card.received=false;
  if(!ready(i))save(); // An immediate reply saves both halves in show().
  show(i);tone(330,.072,.033)
 }
 return {open,link,album,show,send,unread,arrival}
})();

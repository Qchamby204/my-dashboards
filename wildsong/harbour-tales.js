'use strict';
// The title-screen edition keeps its own notebook. Only a conversation in
// the overworld can write a choice, award a favour or add a sighting.
const harbourTales=(()=>{
 const people=['Fenn','Marin','Perry','Pia','Zev','Orrin','Sonata','Flint'];
 const faces=[27,30,28,24,29,31,46,25];
 const colours=['#ffbc72','#63eee6','#ff9373','#c5f180','#ffdb66','#8be8ff','#dbb1ff','#ffda87'];
 const portraits=i=>'faces/'+faces[i]+'-0.webp';
 const pet=i=>'roster/'+sideJobs[i][2]+'.webp';
 const stories=[
  ['My first morning at the oven, I burnt both loaves. One Chirrup ate a crust and left the rest. This morning there’s a trail of crumbs. Come see where it goes.',
   'Follow the crumbs','Tap each crust once, up, down or across. Save the last stop for Chirrup’s friend.',
   'Two beaks, one breakfast. Kip’s letting me use the good flour. What should we make?',
   ['Score a loaf to share','They pull it apart at the seam every morning. I’ve started scoring the crew’s bread that way, too.'],
   ['Bake two rolls in little hats','Kip saw their matching hats. Now he wants one in his size. Do you know how much dough that’ll take?']],
  ['My line snagged under the pier. I went down to cut it and ran out of breath. A little diver pushed a bubble right up to my lips. Help me send one back.',
   'Send a bubble','Turn the channels. Carry air from the left inlet to the bottom right outlet.',
   'Bubbler! There you are. I want the little divers to feel safe under my pier.',
   ['Weave a path through the nets','My dad taught me twelve ways to tie a knot. Your gap in the net brings more little ones through than all twelve put together.'],
   ['Hang a pearl beacon','The boats say our pier’s a star brighter now. Look under the planks. Bubbler’s polishing it again.']],
  ['Every winter I lose a tree to frost. This year the oldest one flowered. There’s a little snout print in the clay below it. The same print’s on my pots.',
   'Trace the kiln marks','Match the marks from left to right. Tap the pot with the bright mark.',
   'Cindlet’s been warming the roots all winter. I’ve enough clay left for one last firing.',
   ['Fire a shelter under the tree','The first blossom landed on the roof. Cindlet swept it inside. I think it’s decorating.'],
   ['Shape a bowl for the apples','Every morning there’s one warm apple on my sill. I’ve started leaving a wedge of pie in the bowl.']],
  ['I set a watch for the thief who’s been moving my seedlings. Two green eyes stared right back. Let’s turn the leaves and see what’s underneath.',
   'Lift the leaves','Tap a leaf to flip it and its neighbours above, below and beside it. Turn them all green.',
   'Bambug moved the seedlings out of the flood. My little thief’s a gardener! How can we lend a hand?',
   ['Fold a leaf umbrella','Bambug tilts the leaf when the rain collects. Each seedling gets a drop. Even my crooked little bean.'],
   ['Tie a bridge to the nursery','I had to widen the bridge. The little ones like to walk across holding hands.']],
  ['My grandfather’s clock stopped on his last day in the shop. Last night it struck twelve. I found copper tracks inside. Can we follow the spark?',
   'Mend the clock','Turn the wires. Lead the spark from the left contact to the bottom right contact.',
   'Coilbug’s wound every clock in the shop. What shall we do with the spare gears?',
   ['Build a clock for Coilbug','I can tell when Coilbug’s coming home now. Two ticks, a little buzz, then the click of the door.'],
   ['Build a star projector','Those three stars used to shine through the hole in Grandfather’s roof. I’d forgotten how much I missed that old leak.']],
  ['A star sailed right across my telescope. I checked the lens twice before I saw the flipper. I think our visitor left us a map on the ice.',
   'Skate the constellation','Visit every star once, up, down or across. Finish at the bright star.',
   'Chillip’s been skating alone all winter. Let’s give those flippers a new adventure.',
   ['Mark a star trail on the ice','Chillip added a smaller star inside ours. The hatchlings are learning to skate on it.'],
   ['Stitch a sail for the sled','I’ve been charting the sky for thirty years. First time I’ve had to hang on to it with both hands.']],
  ['A little porcelain face keeps appearing in the fog. Last night it drew a row of marks on my window. They match the ones on the old pier lamps.',
   'Light the way','Follow the marks from left to right. Tap the lantern that matches the bright mark.',
   'Hushlit made it home! Look at all those little faces still out in the mist. How can we reach them?',
   ['Hang a lamp on the pier','For every face that came out of the mist, Hushlit lit another lamp. We ran out of hooks before we ran out of friends.'],
   ['Float lanterns out to sea','The first lantern came back with a tiny passenger. Then another. I had to get my biggest towel.']],
  ['I came off watch at dawn. A great golden lion was still guarding the door. We’ll need every inch of this old sail to give it somewhere to sleep.',
   'Work the sun stitch','Each patch flips with the ones above, below and beside it. Bring out all nine suns.',
   'Helioryx is fighting a yawn. Quick, before the next watch starts!',
   ['Sew a blanket of gold suns','We finally managed a whole night’s rest. The trick is to tuck your corner in before that first enormous yawn.'],
   ['Rig a shady awning','At noon I found three deckhands asleep under the sail with Helioryx. I’ve put myself on the afternoon watch.']]
 ];
 const complete=entry=>[0,1].includes(entry?.gift);
 function journalCard(){
  const i=S.i,n=S.harbourTales?.[i];
  const label=complete(n)?'Visit '+people[i]:has('villager')?'Choose a gift':n?.moves?.length?'Continue with '+people[i]:'Meet '+people[i];
  return '<button class="localErrand" onclick="go(\'villager\',true)"><img src="'+portraits(i)+'" alt=""><span><b>'+sideJobs[i][0]+'</b><small>'+label+' · '+residentAt()+'</small></span>'+ico('pin')+'</button>'
 }
 const marks=['moon','leaf','star','drop'];
 const mark=k=>'<path d="'+art[marks[k]]+'" transform="translate(20 21)" fill="none" stroke="#10243a" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"/>';
 function sign(b,k){
  const i=b.i;
  const svg=body=>'<svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor">'+body+'</svg>';
  if(b.kind==='pipes'){
   const d=['M32 32H65','M32 32V65','M32 32H-1','M32 32V-1'].filter((_,d)=>b.tiles[k]&(1<<d)).join('');
   return svg('<g fill="none" stroke-linecap="round"><path d="'+d+'" stroke="#06192b" stroke-width="19"/><path d="'+d+'" stroke="currentColor" stroke-width="11"/><path d="'+d+'" stroke="#ffffff80" stroke-width="3"/></g><circle cx="32" cy="32" r="11" fill="#112739" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="5"/>')
  }
  if(b.kind==='trail'){
   if(k===b.path.at(-1))return '<img src="'+pet(i)+'" alt="">';
   if(k===b.goal&&!i)return '<img class="friendWaiting" src="'+pet(i)+'" alt="">';
   if(b.path.includes(k))return svg('<path d="M15 33l11 10 22-23" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>');
   if(!i)return svg('<g transform="rotate(-28 32 32)"><rect x="6" y="17" width="52" height="30" rx="15" fill="#c06e36"/><rect x="6" y="13" width="52" height="30" rx="15" fill="#ffbd5c"/><path d="M18 18l5 9m6-11 6 10m6-9 4 9" stroke="#fff0b1" stroke-width="5" stroke-linecap="round"/></g><circle cx="44" cy="53" r="3"/><circle cx="53" cy="46" r="2"/>');
   return svg('<path d="M32 5L40 22 59 25 45 39 48 57 32 48 15 57 18 39 5 25 24 22Z"/><path d="M32 10V34L12 27 26 24Z" fill="#fff9"/>')
  }
  if(b.kind==='marks')return svg((i===2?
   '<path d="M19 15Q21 24 12 30Q4 41 20 56H44Q60 41 52 30Q43 24 45 15ZM16 10Q32 6 48 10V16H16Z"/>':
   '<g stroke="#f7c475" stroke-width="3"><circle fill="none" cx="32" cy="11" r="7"/><path d="M13 18L32 9L51 18L48 49H16Z"/><path d="M10 18H54M13 51H51M29 55H35"/></g>')+mark(k));
  if(i===3)return svg('<path d="M11 50Q-1 17 55 7Q60 63 17 53L43 21Z"/><path d="M8 58L31 34" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="5"/>');
  if(!(b.lit&(1<<k)))return svg('<path d="M30 9a24 24 0 1 0 25 31A22 22 0 0 1 30 9"/>');
  return svg('<circle cx="32" cy="32" r="15"/><path d="M32 5V10M32 54V59M5 32H10M54 32H59M13 13L17 17M47 47L51 51M13 51L17 47M47 17L51 13" stroke-width="5" stroke-linecap="round" stroke="currentColor"/>')
 }
 function tile(b,k,suggest){
  let label='',on=false,next=false;
  const current=b.kind==='trail'&&b.path.at(-1)===k;
  if(b.kind==='trail'){
   if(!b.open.includes(k))return '<span class="ht-gap"></span>';
   on=b.path.includes(k);
   next=!on&&localGames.adjacent(b.path.at(-1),b).includes(k)&&(k!==b.goal||b.path.length===b.open.length-1);
   label=current?'You':on?'Backtrack':k===b.goal?'Finish':b.i?'Star':'Crust'
  }else if(b.kind==='pipes'){
   if(!b.tiles[k])return '<span class="ht-gap"></span>';
   on=b.live.includes(k);
   label=(on?'Connected ':'')+['right','down','left','up'].filter((_,d)=>b.tiles[k]&(1<<d)).join(' and ')
  }else if(b.kind==='lights'){
   on=!!(b.lit&(1<<k));label=b.i===3?(on?'Green leaf':'Folded leaf'):(on?'Sun':'Moon')
  }else label=marks[k]+(b.i===2?' pot':' lantern');
  return '<button data-do="move" data-k="'+k+'" class="ht-tile'+(on?' on':'')+(next?' next':'')+(current?' current':'')+(k===b.goal?' goal':'')+(k===suggest?' suggested':'')+'" aria-label="'+label+' '+(k+1)+(k===suggest?' · Hint':'')+'">'+sign(b,k)+'</button>'
 }
 const hintText=(b,k)=>b.kind==='trail'&&b.path.includes(k)?'Tap the ring to go back one step.':'Try the tile with the gold ring.';
 function boardView(b,suggest){
  let label='',help=stories[b.i][2],phrase='';
  if(b.kind==='trail'){
   label=(b.path.length-1)+' / '+(b.open.length-1);
   if(b.miss)help='One step at a time. Tap a check mark to backtrack. Finish after visiting every tile.'
  }else if(b.kind==='pipes'){
   label='In → Out'
  }else if(b.kind==='lights'){
   label=b.lit.toString(2).replaceAll('0','').length+' / '+b.count
  }else{
   label=(b.i===2?'Kiln ':'Pier ')+(b.round+1)+' / 2';
   const path=b.routes[b.round],target=marks[path[b.cursor]];
   phrase='<div class="ht-marks" role="img" aria-label="Next mark, '+target+'">'+path.map((k,n)=>'<span class="mark'+k+(n<b.cursor?' done':n===b.cursor?' now':'')+'">'+ico(marks[k])+'</span>').join('')+'</div>';
   if(b.miss)help='Look for the '+target+' on the '+(b.i===2?'pot.':'lantern. Your other lamps are still lit.')
  }
  if(suggest>=0)help=hintText(b,suggest);
  return '<div class="ht-rule"><strong>'+stories[b.i][1]+'</strong><b>'+label+'</b></div><p class="ht-help" role="status">'+help+'</p>'+phrase+
   '<div class="ht-board '+b.kind+'" style="--n:'+b.cols+'">'+Array.from({length:b.count},(_,n)=>tile(b,n,suggest)).join('')+'</div>'+
   '<div class="ht-options"><button data-do="undo" '+(b.history.length?'':'disabled')+'>Undo</button><button data-do="hint">Hint</button><button data-do="reset">Restart</button></div>'
 }
 let active=null;
 function reward(i){
  if(has('villager'))return false;
  flag('villager');S.coins+=160;S.items.seed+=2;register(sideJobs[i][2],false);
  return true
 }
 function run(demo,silent){
  if(active||mode!==(demo?'title':'map'))return;
  const shell=document.createElement('dialog'),native=!!shell.showModal,opener=document.activeElement,journey=S;
  const book=demo?{}:S.harbourTales??={};
  let i=-1,page='',board,entry,suggest=-1,earned=false,failed=false,muted=silent??(musicOnlyOff||(!sound&&!(demo&&$('scoreGate'))));
  active=shell;
  function live(){return active===shell&&(demo||S===journey&&S.i===i&&mode==='map')}
  function leave(){
   if(active!==shell)return;
   active=null;
   if(native){shell.close();shell.remove()}
   if(!demo&&S===journey){nextScene=null;harbourLife.reveal();closeUI();hud()}
   if(opener?.isConnected)opener.focus({preventScroll:true})
  }
  if(!demo){
   clearToast();stopStick();path=[];keys.clear();onArrival=targetTile=null;
   focusOverlay(true);over.innerHTML='<span hidden></span>';esc=nextScene=leave
  }
  const close='<button class="ht-x" data-do="leave" aria-label="Close">'+ico('close')+'</button>';
  let priorPage;
  function render(markup,focus){
   const keepView=priorPage==='play'&&page==='play';
   priorPage=page;
   if(native){
    shell.innerHTML=markup;
    const node=focus&&shell.querySelector(focus);
    if(node)node.focus({preventScroll:true});else if(!keepView)shell.scrollTop=0
   }else over.innerHTML='<section id="taleBook" role="dialog" class="modal">'+markup+'</section>'
  }
  function shelf(){
   page='shelf';
   render('<div class="ht-shelf">'+close+'<div class="ht-kicker">Wildfront</div><h2>Harbour tales</h2><p>Try any story here. Your adventure save stays untouched.</p><div class="ht-shelves">'+
    stories.map((s,n)=>'<button data-do="visit" data-k="'+n+'" style="--glow:'+colours[n]+';--place:url(bg/'+(n+1)+'.webp)">'+
     '<img class="ht-local" src="'+portraits(n)+'" alt=""><img class="ht-companion" src="'+pet(n)+'" alt="">'+
     '<span><small>'+people[n]+' · '+areas[n].n+'</small><b>'+sideJobs[n][0]+'</b></span></button>').join('')+'</div></div>')
  }
  function select(n){
   i=n;entry=book[i]??={};failed=false;earned=false;suggest=-1;
   if(!demo){
    flag('job');
    if(S.caught.includes(sideJobs[i][2]))earned=reward(i);
    save()
   }
   board=localGames.restore(i,entry.moves);
   page=complete(entry)?'after':board.won?'gift':'meet';paint()
  }
  const action=(key,text,primary=false,k='')=>'<button class="ht-action'+(primary?' bright':'')+'" data-do="'+key+'" data-k="'+k+'">'+text+ico('arrow')+'</button>';
  function paint(focus){
   const [line,game,,ask,a,b]=stories[i],done=complete(entry),playing=page==='play',end=page==='after',title=sideJobs[i][0];
   const sub=page==='gift'?'A gift for '+names[sideJobs[i][2]]:end?'A day to remember':people[i];
   const heading='<div class="ht-stage"><img class="ht-local" src="'+portraits(i)+'" alt=""><img class="ht-companion" src="'+pet(i)+'" alt=""><div><small>'+areas[i].n+' · '+people[i]+'</small><h2>'+title+'</h2></div></div>';
   let content;
   const prize=earned?'<div class="ht-prize">'+ico('coin')+' 160 coins &nbsp; + &nbsp; 2 wake seeds</div>':'';
   if(playing)content=boardView(board,suggest);
   else{
    let copy=line,buttons='';
    if(end){
     copy=stories[i][4+entry.gift][1];
     if(failed)copy=storyCinema.feature(18+i,entry.gift).lines.slice(1).map(x=>x[2]).join(' ')+' '+copy;
     buttons=action('finish',demo?'More stories':'Back to town',true)+
      (demo?'':action('postcard',entry.opened?'View postcard':'Read my postcard'))+
      action('replay','Replay the film')+
      (demo?action('alternate','See the other gift'):action('practice','Play again'))
    }else if(page==='gift'){
     copy=ask;
     buttons=action('choose',a[0],true,0)+action('choose',b[0],false,1)+
      '<small class="ht-foot">'+(demo?'Try either ending in this preview.':'Your gift will stay here in town.')+'</small>'
    }else{
     buttons=action('play',board.history.length?'Continue · '+game:game,true)+
      (!demo&&has('villager')?action('skip','Use my guide entry'):
       '<small class="ht-foot">'+(demo?'Preview · Your save stays untouched.':'Help here or come back with '+names[sideJobs[i][2]]+' in your guide.')+'</small>')
    }
    if(!demo&&postcards.arrival(i)>=0)buttons+=action('reply','Read '+people[i]+'’s reply');
    content='<div class="ht-kicker">'+sub+'</div><p class="ht-quote">'+copy+'</p>'+prize+buttons
   }
   render('<div class="ht-chapter'+(playing?' playing':'')+'" style="--glow:'+colours[i]+';--place:url(bg/'+(i+1)+'.webp)">'+
    (demo?'<button class="ht-back" data-do="shelf">'+ico('book')+' Stories</button>':'')+close+heading+'<div class="ht-panel">'+content+'</div></div>',focus)
  }
  function screen(){
   function backToTown(error,ended,silent){
    if(!live())return;
    failed=!!error;muted=silent;page='after';paint()
   }
   if(!crossingCinema.open(backToTown,false,storyCinema.feature(18+i,entry.gift),{muted}))backToTown(true,false,muted)
  }
  function keep(){
   if(complete(entry))return;
   entry.moves=board.history.slice();
   if(!demo)save()
  }
  function command(key,k,keyboard=false){
   if(!live())return;
   if(key==='leave')return leave();
   if(!demo&&key==='postcard'&&complete(entry)){leave();return postcards.open(i)}
   if(!demo&&key==='reply'){
    const origin=postcards.arrival(i);
    if(origin>=0){leave();return postcards.open(origin)}
   }
   if(key==='shelf'&&demo)return shelf();
   if(page==='shelf'&&key==='visit'&&stories[k])return select(k);
   if(page==='after'){
    if(key==='finish')return demo?shelf():leave();
    if(key==='replay')return screen();
    if(key==='alternate'&&demo){entry.gift^=1;return screen()}
    if(key==='practice'){board=localGames.start(i);suggest=-1;page='play';earned=false;paint()}
    return
   }
   if(page==='meet'){
    if(key==='skip'&&!demo&&has('villager')){page='gift';paint()}
    if(key==='play'){page='play';paint()}
    return
   }
   if(page==='gift'){
    if(key!=='choose'||![0,1].includes(k)||complete(entry))return;
    entry.gift=k;delete entry.moves;
    if(!demo){earned=reward(i)||earned;save()}
    page='after';return screen()
   }
   if(page!=='play')return;
   suggest=-1;
   if(key==='hint')suggest=localGames.hint(board);
   else if(key==='undo')board=localGames.restore(i,board.history.slice(0,-1));
   else if(key==='reset')board=localGames.start(i);
   else if(key==='move'){
    const ok=localGames.press(board,k);
    if(!demo&&!muted)seaScore.fx(ok?'block':'sand',1,.11,.054);
    // Long sessions on the rotating and flipping boards can remove whole
    // cycles of a single button without changing the current position.
    if(board.history.length>=512){
     const m=board.kind==='pipes'?4:2;
     const keep=new Set();
     for(let n=0;n<board.count;n++){
      const turns=board.history.map((k,p)=>k===n?p:-1).filter(p=>p>=0);
      for(const index of turns.slice(turns.length-turns.length%m))keep.add(index)
     }
     board.history=board.history.filter((_,n)=>keep.has(n))
    }
   }else return;
   if(key!=='hint')keep();
   if(board.won){
    if(!demo&&!muted)cry(sideJobs[i][2]);
    page=complete(entry)?'after':'gift';paint();return
   }
   const focus=keyboard?(key==='move'?'[data-k="'+k+'"].ht-tile':'[data-do="'+key+'"]'):null;
   paint(focus);
  }
  shell.id='taleBook';shell.setAttribute('aria-label','Harbour tales');
  shell.onclick=e=>{
   const btn=e.target.closest('button[data-do]');
   if(btn&&!btn.disabled)command(btn.dataset.do,Number(btn.dataset.k),e.detail===0)
  };
  shell.oncancel=e=>{e.preventDefault();leave()};
  shell.addEventListener?.('keydown',e=>e.stopPropagation());
  if(native)document.body.append(shell);
  if(demo)shelf();else select(S.i);
  if(native)shell.showModal()
 }
 return {visit:()=>run(false),showcase:muted=>run(true,muted),journalCard}
})();

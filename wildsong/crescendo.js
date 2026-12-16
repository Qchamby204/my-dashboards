'use strict';
// A two-note decision, shared by the whole party. One use persists if a battle is reloaded.
const bursts=[null,
 ['Orchard heart','Heal 25% HP and raise defence by one.',(m,a)=>{perkHeal(m,maxhp(m)*.25,'Bloom');a.def=Math.min(2,a.def+1)}],
 ['Solar fang','Raise attack by one and burn the foe for three turns.',(m,a,b)=>{a.atk=Math.min(2,a.atk+1);b.burn=3}],
 ['Moonwell','Heal 20% HP for every standing partner and cleanse your active partner.',(m,a)=>{for(const f of party())if(f.hp)f.hp=Math.min(maxhp(f),f.hp+Math.ceil(maxhp(f)*.2));Object.assign(a,{burn:0,slow:false,stun:false})}],
 ['Skybreak','Raise attack by one, clear slow and gain 20% speed.',(m,a)=>{a.atk=Math.min(2,a.atk+1);a.slow=false;a.tailwind=true}],
 ['Arc flash','Daze the foe for one action and clear your own daze.',(m,a,b)=>{b.stun=true;a.stun=false}],
 ['Bastion','Max out defence and ready Guard immediately.',(m,a)=>{a.def=2;B.restUntil=0}],
 ['Winter glass','Slow the foe and lower its defence by one.',(m,a,b)=>{b.slow=true;b.def=Math.max(-2,b.def-1)}],
 ['Eclipse','Erase enemy boosts and lower enemy defence by one.',(m,a,b)=>{b.atk=0;b.def=Math.max(-2,Math.min(0,b.def)-1);b.tailwind=false}],
 ['Crown light','Clear burn, slow and daze. Raise attack and defence by one.',(m,a)=>{Object.assign(a,{burn:0,slow:false,stun:false,atk:Math.min(2,a.atk+1),def:Math.min(2,a.def+1)})}]
];
function burstBadge(){
 if(isAscended(ally()))return '<span class="statusPill">Awake • '+(B.ascend.until-B.turn)+' turns</span>';
 if(!isGrown(ally().id)||B.burstUsed||!ally().hp)return '';
 return btn(ico('volt')+(canWake(ally())&&B.h>=4?' Awaken':' Burst '+Math.min(2,B.h)+'/2'),'burstPreview()','burstPin'+(B.h>=2?' charged':''),busy)
}
function burstPanel(){
 if(B.burstUsed)return '<small>Team Burst used this battle.</small>';
 if(!isGrown(ally().id))return '';
 let t=affinity[ally().id],power=bursts[t];
 return wakePanel()+'<div class="burstDetail" style="--glow:'+accents[t]+'"><b>'+ico(jewelIcons[t])+' '+power[0]+'</b><p>'+power[1]+'</p><small>Free action • Once per team each battle</small>'+
 btn(B.h<2?'Needs 2 notes • '+B.h+' held':'Use Burst • 2 notes','useBurst()','primary wide mt',busy||!ally().hp||B.h<2)+'</div>'
}
function burstPreview(){
 if(!B||busy||!ally().hp||!isGrown(ally().id)||B.burstUsed)return;
 modal(name(ally())+'’s Burst',burstPanel()+btn('Back to battle','closeUI()','wide mt'))
}
function useBurst(){
 if(!B||busy||!ally().hp||!isGrown(ally().id)||B.burstUsed||B.h<2)return;
 const m=ally(),t=affinity[m.id],power=bursts[t];
 B.h-=2;B.burstUsed=true;closeUI();power[2](m,B.us,B.them);
 const target=[2,5,7,8].includes(t);
 fieldEffect($('friend'),$(target?'enemy':'friend'),t,true,!target);
 if(!motionLow)animate($('friend'),[{filter:'brightness(1)'},{filter:'brightness(1.75) drop-shadow(0 0 24px '+accents[t]+')'},{filter:'brightness(1)'}],650);
 song([392,587,784,1175]);tell(power[0]+'! Choose a move.');save()
}
function guideRise(id){
 return isGrown(id)&&bookOwn(id)?btn(ico('star')+' Replay evolution','replayRise('+id+')','sea'):''
}
function replayRise(id){
 if(B||!isGrown(id)||!bookOwn(id))return;
 showEvolution({from:id===111?109:id-1,id,replay:true},()=>entry(id,true))
}
// The same reveal runs after a battle, at camp and from the field guide.
let evolutionNext=null,finishRise=null;
function skipRise(){if(finishRise)finishRise();else evolutionNext?.()}
function showEvolution(e,done){
 const t=affinity[e.id],final=!ev[e.id],power=bursts[t],low=motionLow;
 const family=ancestry(e.id),count='Stage '+(family.indexOf(e.id)+1)+' of '+family.length;
 const old=nickText(e.nick)||names[e.from],origin=e.origin==='Earlier voyage'?'Together since an earlier voyage':e.origin?'First met in '+safeText(String(e.origin).slice(0,42)):'';
 const sparks=Array.from({length:52},(_,j)=>'<i style="--a:'+j*137.51+'deg;--l:'+(30+j%9*4)+'%;--delay:'+(j%13*.041)+'s;--size:'+(2+j%5)+'px"><b></b></i>').join('');
 const marks=Array.from({length:8},(_,j)=>'<i style="--a:'+j*45+'deg">'+(j%2?'✦':ico(jewelIcons[t]))+'</i>').join('');
 const cb=evolutionNext=()=>{if(cb!==evolutionNext)return;evolutionNext=finishRise=null;chapterSound=false;closeUI();done()};
 chapterSound=true;focusOverlay(true);keys.clear();esc=skipRise;
 over.innerHTML='<section class="fill riseStage'+(low||quick?' still':'')+'" role="dialog" aria-label="Evolution" style="--glow:'+accents[t]+';--gem:'+cols[t]+';--habitat:url('+guideBackdrop(e.id)+')">'+
 '<div class="riseTop"><small>'+(count|| (e.replay?'Evolution memory':final?'Final evolution':'Evolution'))+'</small><h2>'+old+'</h2><span>'+origin+'</span></div>'+
 '<div class="riseTheatre"><div class="riseDial"><div class="rose"></div><div class="astrolabe">'+marks+'</div></div><div class="skyBeam"></div><div class="corona">'+sparks+'</div>'+
 familyOverture(family,e.id,final)+img(e.from,'riseBefore')+img(e.id,'riseAfter')+'<canvas class="riseCurrent" aria-hidden="true"></canvas><div class="waveRing"></div></div>'+
 '<div class="riseFoot"><small>'+ico(jewelIcons[t])+' '+types[t]+' • '+names[e.from]+' evolved into</small><h1>'+names[e.id]+'</h1>'+
 '<div class="riseGifts"><div><small>Signature move</small><b>'+moves['s'+e.id].name+'</b></div><div><small>Battle Burst</small><b>'+power[0]+'</b></div></div>'+
 familyStrip(family,e.id)+'<p>'+safeText(e.memory||power[1])+'</p>'+btn(e.replay?'Back':'Continue','evolutionNext?.()','primary')+'</div>'+
 '<button class="btn small skipRise" onclick="skipRise()">Skip</button></section>';
 const stage=over.querySelector('.riseStage');
 finishRise=()=>{if(cb!==evolutionNext||!finishRise)return;finishRise=null;stage.classList.toggle('risen',true);cry(e.id)};
 if(low||quick){finishRise();return}
 evolutionChords(stage,e);
 riseCurrent(stage,t);
 song([220,330,440,494,587,659,784,880]);
 for(const [ms,notes] of [[930,[294,440,587,659,784,880,988,1175]],[2080,[392,494,587,784,988,1175,1568]]]){
  setTimeout(()=>{if(cb===evolutionNext&&finishRise){song(notes);if(ms===2080)whistle(motif(),false,.61)}},ms)
 }
 setTimeout(()=>{if(cb===evolutionNext)finishRise?.()},3180)
}

// An optional watch route lives on the southern bank, independent of chapter gates.
const watchTitles=['Bread for two','A fare in salt','The kiln stamp','A chair in the roots','The false alarm','Names under ice','The night shift','Room at the table'];
const watchFaces=[50,30,19,20,16,5,22,4];
const watchTeams=[null,[20,11],null,[15,25,31],null,[37,29,21,41],null,[27,21,39,57,11]];
function watchStep(){
 const n=S?.watch?.n;
 return Number.isInteger(n)&&n>=0&&n<=8?n:0
}
function placeWatch(){
 if(S.i!==watchStep())return;
 const dx=[3,-7,7,3,-7,7,3,3][S.i];
 const p={id:'watch',x:south()+dx,y:43,label:'Red lantern',w:1.22,h:1.58,dressing:'watch',radius:0};
 landmarks.push(p);thingsMap.set(p.id,p)
}
function watchLink(){
 let n=watchStep(),available=n<=S.crests;
 let hint=n===8?'Read the last page':areas[n].n+' • '+(available?(n%2?'Trainer match':'Thread chart'):'Next ferry');
 return '<button class="watchLink" onclick="watchJournal()"><img src="watch.svg" alt=""><span><b>The Twelfth Seat</b><small>'+hint+'</small></span><strong>'+n+'/8</strong>'+ico('arrow')+'</button>'
}
function watchJournal(){
 const n=watchStep();
 let lead=n===8?'The harbour watch is back on duty. Find Wick in your party or reserve. Lead with Wick to start a battle with one extra Harmony note.':n?'A red lantern is waiting at the next harbour. '+(S.watch.share?'Mira shares your lunch. Start each watch match with +1 attack.':'You fed the birds. Start each watch match with one extra Harmony note.'):'Twelve buns. Eleven collected. Follow a red thread from Kip’s bakery and find out who the last one was for.';
 const chapters=watchTitles.map((t,i)=>{
  const row='<b>'+(i<n?'✓ ':i+1+' · ')+areas[i].n+'</b><span>'+(i<=n?t:'?')+'</span>';
  return i<n?'<li><button aria-label="Read '+t+'" onclick="watchScene('+i+',true)">'+row+'</button></li>':'<li class="'+(i===n?'here':'')+'">'+row+'</li>'
 }).join('');
 const next=n===8?btn('Read the last page','watchScene(7,true)','primary wide'):n<=S.crests?btn((n===S.i?'Walk to the red lantern':'Sail to '+areas[n].n+' and walk'),'findWatch()','primary wide'):'<small>Earn the '+areas[n-1].crest+' Crest to open this route.</small>';
 modal('The Twelfth Seat','<div class="stack"><p>'+lead+'</p>'+next+'<ol class="watchList">'+chapters+'</ol>'+btn('Back to journal','journal()','small wide')+'</div>',journal)
}
function findWatch(){
 const n=watchStep();
 if(n===8||n>S.crests||mode!=='map'||vaultMode||isPassage()||railMode())return;
 closeUI();if(n!==S.i)travel(n);clearToast();go('watch')
}
function watchNews(i){
 if(i===0&&!watchStep())return [[50,'That red lamp by the shop just came on. It hasn’t worked since the Lark went down. Bring Mira. There’s something I should show her.']];
 if(watchStep()!==i+1||i===7)return [];
 return [[4,[
 'Crumbs on the ferry rail, all the way to Coral Key. I think our guide got a head start.',
 'I keep thinking about Marin’s grandmother. What if it had been us out there, watching for a light?',
 'Alder tends the oldest tree in Fernwild. If anybody knows what a chair has to do with a rescue, it’s him.',
 'I asked Nell to check the wire up on Voltridge. She just sent back a pair of earplugs.',
 'Orlo agreed to meet us at the red lamp in Snowcap. He wants to bring his old deck of cards.',
 'I borrowed Orlo’s needle. I’m hopeless with the thread, though. Look at my thumb.',
 'We’ll need a very steady hand for the last watch. Meet me at the lamp on Sunspire.'
 ][i]]]
}
function watchCoda(){
 if(watchStep()<8)return [];
 return [[50,'I needed a second table. Wick brought six of his relations. Two of them insisted on sitting on the butter.',{bg:2}],
 [4,S.watch.door?'The door stayed open all night. At dawn a woman came in, took off her wet boots and started setting places.':'We took supper down to the pier. A little boy was waiting there with a spoon in each hand. He’d heard there’d be soup.',{bg:2}]]
}
function watchIntro(i){
 switch(i){
 case 0:return [
  [50,'I baked twelve buns the night the Lark sailed. Orlo collected eleven. Every morning since, I put one in that window.'],
  [4,'Kip, there are two birds on your sill. One’s pulling your apron string. The little one’s waiting for you to look away.',{partner:10}],
  [50,'That one’s Wick. His mother used to carry the harbour watch’s red thread from lamp to lamp. Now he’s got hold of my chart.'],
  [4,'There’s one warm bun left. We’ve been up since four. Who gets breakfast?',{choices:[['Feed the birds · +1 note',()=>{S.watch.share=false}],['Split it with Mira · +1 attack',()=>{S.watch.share=true}]]}],
  [50,()=>S.watch.share?'That’s a good friend. Here, I’ve got crumbs in my cuffs for those two. Mind the jam on the chart.':'Wick’s saved half for his sister. That’s a first. Now look where his beak poked through the paper.']
 ];
 case 1:return [
  [30,'I know that thread. My gran paid for her crossing with a pinch of salt, wrapped up in a scrap of red cotton. I’ve got it here.'],
  [4,'A pinch of salt wouldn’t get you across the street.'],
  [30,'She insisted on paying something. Now I train the rescue crews. To join the watch you have to bring a crew through a rising tide. Every third turn, Tide partners heal.']
 ];
 case 2:return [
  [19,'Wick dropped a spoon down the chimney. Dad spent an hour fishing it out. He was laughing so hard he had to sit down.'],
  [4,'Every spoon on Mum’s boat had a number on it. This one says twelve. There’s soot in the grooves.'],
  [19,'Rub it on the back of your chart. See those little doors? That’s the maker’s stamp. Turn them until the light gets through.']
 ];
 case 3:return [
  [20,'A kitchen chair grew into that tree. People used to drag it down to the point to sit watch, then lug it back for supper.'],
  [4,'Were you on duty when the Lark sailed?'],
  [20,'I was supposed to be. Look at the roots. They trip you when you repeat a move. If you can change course quicker than I did, I’ll show you why my chair stayed here.']
 ];
 case 4:return [
  [16,'I put the wire back where Alder said. Three minutes later every alarm in town went off.'],
  [4,'Wick! Give her the spoon back. It’s hitting the wire.'],
  [16,'Wait. He hits it twice, then waits. Something up on the ice is tapping back. Let’s trace the line before he dents it again.']
 ];
 case 5:return [
  [5,'The ice keeps a sound for years. That clinking is my hand. I was banging a spoon on the rail for somebody to come and take my watch.'],
  [4,'You told me you stayed on the point all night.'],
  [5,'I’ll tell you what I did. First, take the wheel. A slow crew takes harder hits on the ice. Switch them out if you have to.']
 ];
 case 6:return [
  [22,'I mend nets in the evenings. Every night there’s a knock at this window. No face. Just one red thread caught on the nail.'],
  [4,'Orlo’s been here. I’d know those awful stitches anywhere. What’s he making?'],
  [22,'A tablecloth. The coast on one side, the safe way through the dark on the other. I saved the last few squares for you.']
 ];
 case 7:return [
  [4,'I brought a chair all the way up here. Nine hundred steps. Now I see why Alder left it in the tree.'],
  [4,'I’ve got the last watch. I need to know I can hand it over, even when I’m afraid to leave. Will you take it?'],
  [4,()=>S.watch.share?'I saved half a bun for you, just like you did for me. Eat it first. My whole team starts with extra attack in this light.':'Wick’s been practising your tune. Hear that extra note? You’ll need it. My whole team hits harder at daybreak.',{partner:11}]
 ]
 }
}
function visitWatch(){
 const i=S.i;
 if(B||mode!=='map'||watchStep()!==i||!thingsMap.has('watch'))return;
 if(S.watch?.tiles&&!(i%2))return openThread();
 if(!i)S.watch={n:0,share:false};
 const fight=i%2===1;
 reelStart(watchTitles[i],bgLocal(),watchIntro(i),()=>{
  save();
  if(fight)startBattle('watch',watchTeams[i],watchLevel(i),castNames[watchFaces[i]]);
  else openThread()
 },{exit:closeUI,ok:fight?'Battle • Lv. '+watchLevel(i):'Turn the chart'})
}
function watchLevel(i){return Math.min(56,Math.max(areas[i].l+1,Math.min(areas[i].l+6,lead().lv-1)))}
function watchPrize(i){return i===7?'Wick joined your crew!':i%2?'You received two moon nectars.':'You received two prism chimes.'}
function finishWatch(i){
 if(watchStep()!==i||S.i!==i||!S.watch)return;
 S.watch.n++;delete S.watch.tiles;
 if(i!==7){S.items[i%2?'brew':'prism']+=2;return}
 const wick=joinCrew(make(11,48,true),'The Twelfth Seat');
 Object.assign(wick,{nick:'Wick',metAs:10,redKnot:true,bond:35,instinct:2});
 register(11);(S.team.length<6?S.team:S.reserve).push(wick)
}
function watchScene(i,replay=false){
 const rows=[
  [[4,'It’s a duty roster. There’s a fork and a spoon next to every name except the last one. That one’s just a chair.'],
   [50,'My daughter drew that. She was six. She said a person out in the rain should always know there’s room at our table.']],
  [[30,'Gran had a baby with her. Me. She said a girl in a big coat carried me all the way from the pier.'],
   [4,'My sleeves used to hang past my fingers. I kept tripping on the hem. Oh, Marin. That was you.']],
  [[19,'Twelve spoons, twelve seats. That one was made a year after the wreck. Someone was still ordering cutlery for a boat that didn’t exist.'],
   [4,'Look at that little carving on the handle. A chair, with roots for legs.']],
  [[20,'There was a boy screaming in the shallows. I ran in after him. I could see the Lark through the spray, and nobody was on the point to wave her in.'],
   [4,'You brought him home. You should have had someone to take your place.']],
  [[16,'You’ve got a second line. This one runs straight from the chair to the bakery. Two taps meant “your turn”.'],
   [4,'That explains why Kip keeps a spoon on the windowsill. But why didn’t he hear it that night?']],
  [[5,'I cut the wire. The sound was drawing boats towards the rocks. Then I took my lantern down to the water and waved them back myself.'],
   [4,'You could have told Kip. He’s been listening for those two taps for twelve years.'],
   [5,'I’ll tell him. Will you come with me? I get as far as his door, and then I start counting the bricks.']],
  [[22,'He embroidered a name beside each of the eleven plates. He’s picked the stitches out of the twelfth one half a dozen times.'],
   [4,'He keeps trying to fit Mum’s name there. I think she’d want it left open. Let’s ask him to supper.'],
   [4,'Wick, will you take the invitation over the ridge? That’s a long flight for those little wings. Wait. Look at his feathers.',{partner:10}]],
  [[4,'Wick flew straight past me when I called him back. Look at your wrist. He’s tied the little rabbit knot himself.',{partner:11}],
   [5,'I got to the door. Six hundred and four bricks. Then the girl in the big coat opened it for me.',{bg:2}],
   [50,'I thought I’d be angry. I gave him my apron and made him wash up. We got through the first stack without saying a word.',{bg:2}],
   [4,'That last seat was for whoever came off watch. Which means there’s still one person outside. What should we do?',replay&&typeof S.watch.door==='boolean'?{bg:2}:{bg:2,choices:[['Leave the door open',()=>{S.watch.door=true;save()}],['Carry supper to the pier',()=>{S.watch.door=false;save()}]]}],
   [0,()=>S.watch.door?'You prop the door with a flour sack. A pair of wet boots appears on the threshold. Kip slides a bowl across the table.':'You carry a steaming pot down to the pier. Eleven chairs scrape behind you. By the time you sit down, the whole street has followed.',{bg:2}],
   [4,'Listen. Two taps. Your turn to sleep, Captain. We’ve got the light.',{bg:2,notes:[392,392,587,784]}]]
 ][i];
 reelStart(watchTitles[i],'bg/'+(i+1)+'.webp',rows,()=>{
  if(replay)return watchJournal();
  function rewardCard(){
  const note=i===7?'Wick is in your '+(S.team.some(m=>m.redKnot)?'party':'reserve')+'. Lead with Wick for an extra Harmony note.':'Next stop • '+areas[i+1].n;
  msg('The Twelfth Seat • '+(i+1)+'/8','<p>'+watchPrize(i)+'</p><p>'+note+'</p>'+(i<7&&S.crests>i?btn('Follow the thread','findWatch()','wide mt'):''),closeUI,'Back to the island')
  }
  if(i===6)return showEvolution({from:10,id:11,nick:'Wick',origin:'Kip’s bakery'},rewardCard);
  rewardCard()
 },{ok:i===6?'Watch Wick':'Finish'})
}

// Each number is a tile in the solved, continuous watch line. Adjacent ends
// must agree and every tile must light up, so a shortcut can't leave a loop.
const threadPaths=[
 [0,1,2,5,4,3,6,7,8],
 [0,4,8,12,13,14,15,11,7,3,2,1,5,9,10,6],
 [12,8,9,13,14,15,11,10,6,7,3,2,1,0,4,5],
 [20,15,10,5,0,1,6,11,16,21,22,23,24,19,18,17,12,13,14,9,4,3,8,7,2]
];
const turnTile=m=>((m<<1)&15)|(m>>3);
function threadChart(i){
 const order=threadPaths[i/2],w=Math.sqrt(order.length),goal=order.map(()=>0);
 order.slice(1).forEach((to,j)=>{
  const from=order[j],d=[-w,1,w,-1].indexOf(to-from);
  goal[from]|=1<<d;goal[to]|=1<<((d+2)%4)
 });
 const start=goal.map((v,j)=>{
  if(j===order[0]||j===order.at(-1))return v;
  const turns=(i*13+j*3+Math.floor(j/w))%4;
  for(let k=0;k<turns;k++)v=turnTile(v);
  return v
 });
 return {w,order,goal,start}
}
function threadLit(board,tiles){
 const {w,order}=board,visited=new Set([order[0]]);
 for(const j of visited){
  for(let d=0;d<4;d++){
   const q=j+[-w,1,w,-1][d];
   if(q<0||q>=tiles.length||Math.abs(j%w-q%w)>1)continue;
   if((tiles[j]&(1<<d))&&(tiles[q]&(1<<((d+2)%4))))visited.add(q)
  }
 }
 return visited
}
function openThread(reset=false){
 const i=S.i;
 if(!S.watch||watchStep()!==i||i%2||mode!=='map')return;
 const board=threadChart(i),old=S.watch.tiles;
 if(reset||!Array.isArray(old)||old.length!==board.goal.length||old.some((v,j)=>{
  const m=board.goal[j];
  return m!==v&&(m===1||m===2||m===4||m===8||![turnTile(m),turnTile(turnTile(m)),turnTile(turnTile(turnTile(m)))].includes(v))
 }))S.watch.tiles=board.start.slice();
 save();
 modal('The watch chart','<div class="threadWrap"><div class="threadLabel"><b>'+watchTitles[i]+'</b><strong id="threadCount" aria-live="polite"></strong></div><p>Tap a tile to rotate it. Join the red lantern to the star so every tile lights up.</p><div id="threadTiles" style="--side:'+board.w+'"></div><div class="grid">'+btn('Reset','openThread(true)','small')+btn('Fit one tile','turnThread(-1)','small sea')+'</div><div id="threadReady"></div></div>');
 drawThread()
}
function threadGlyph(mask,start,end){
 let path='';
 for(let k=0;k<4;k++)if(mask&(1<<k))path+='M32 32L'+['32 -1','65 32','32 65','-1 32'][k];
 const knot=start?'<image href="watch.svg" x="10" y="6" width="44" height="52"/>':end?'<path d="M32 6L38 25 58 32 38 39 32 58 26 39 6 32 26 25Z" stroke="#955323" stroke-width="2" fill="#ffed99"/>':'<circle cx="32" cy="32" r="5" fill="#102844" stroke="currentColor" stroke-width="3"/>';
 return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+path+'" stroke="#030e28" stroke-width="12" stroke-linecap="round"/><path d="'+path+'" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>'+knot+'</svg>'
}
function drawThread(focus){
 const board=threadChart(S.i),tiles=S.watch.tiles,lit=threadLit(board,tiles),complete=lit.size===tiles.length;
 $('threadCount').textContent=lit.size+' / '+tiles.length+' lit';
 $('threadTiles').innerHTML=tiles.map((v,j)=>{
  const start=j===board.order[0],end=j===board.order.at(-1),fixed=start||end;
  const ends=['north','east','south','west'].filter((_,d)=>v&(1<<d)).join(' and ');
  return '<button aria-label="'+(start?'Lantern':end?'Star':'Tile '+(j+1))+', '+ends+(lit.has(j)?', lit':'')+'" class="'+(lit.has(j)?'joined':'')+'" '+(fixed||complete?'disabled':'onclick="turnThread('+j+')"')+'>'+threadGlyph(v,start,end)+'</button>'
 }).join('');
 $('threadReady').innerHTML=complete?btn('Light the lantern','woven()','primary wide'):'';
 if(complete){song([392,523,659,784]);$('threadReady').querySelector('button')?.focus?.()}
 else if(focus!==undefined)$('threadTiles').children?.[focus]?.focus?.({preventScroll:true})
}
function turnThread(j){
 const i=S.i;if(!S.watch?.tiles||mode!=='map'||watchStep()!==i||i%2)return;
 const board=threadChart(i),tiles=S.watch.tiles,fit=j===-1;
 if(fit)j=board.order.find(k=>tiles[k]!==board.goal[k]);
 if(!Number.isInteger(j)||!tiles[j]||j===board.order[0]||j===board.order.at(-1)||threadLit(board,tiles).size===tiles.length)return;
 tiles[j]=fit?board.goal[j]:turnTile(tiles[j]);
 tone(330+threadLit(board,tiles).size*18);save();drawThread(j)
}
function woven(){
 const i=S.i;if(!S.watch?.tiles||mode!=='map'||watchStep()!==i||i%2)return;
 const board=threadChart(i);
 if(threadLit(board,S.watch.tiles).size!==board.order.length)return;
 finishWatch(i);save();showMap();watchScene(i)
}

// A small, personal recording follows the crew into Vale's archive.
// Existing players can start this conversation at their next ferry crossing.
function crossingMemory(i){
 if(i===0||(i<5&&S.keptSound==null)){
  return [
   [4,'There’s a little recorder in the ferry seat. It says “Save one sound of home”. Let’s give it something ordinary, in case we miss it on the way.',{choices:[
    ['A kitchen at dawn',()=>{S.keptSound=0;save()}],
    [firstMate()+' calling',()=>{S.keptSound=1;save()}]
   ]}],
   [0,()=>{
    if(S.keptSound){cry(originalMate());return firstMate()+' gives a magnificent cry, sneezes, then stares at you until you promise to keep both.'}
    return 'You turn the horn towards the galley. The kettle rattles. A cook sings two words, forgets the rest and whistles through the gap.'
   },{partner:originalMate()}],
   [4,'There’s no button to play it back. Hang on. Why does a souvenir machine need a wire that goes all the way up the mast?']
  ]
 }
 if(S.keptSound!==0&&S.keptSound!==1)return [];
 const pet=!!S.keptSound;
 if(i===2)return [[19,pet?'We heard a sneeze come out of the cooling pipes. Your friend sneezes in B flat. Dad checked it on the piano.':'The kiln sings when it cools. This morning it forgot the same two words three times running. Did you teach it that?']];
 if(i===4)return [[16,'Found a charge on the ferry bill. One recording, sent to the Director’s private rooms. He’s paid for it to be played every morning.']];
 if(i===6)return [[4,pet?'If Vale has heard that sneeze every morning, he’s going to know we’re here the minute we step off the boat.':'I worked out the missing words in that tune. Let’s see if Vale knows them too.']];
 if(i===7)return [
  [15,pet?'Would you mind keeping that little one here another minute? I always wondered what happened after the sneeze.':'“Leave a light.” Those are the words the cook forgets. I grew up washing pots on that ferry.'],
  [4,'You took that sound from us. You could have walked down to the dock and asked.'],
  [15,'At first I listened for changes in the wind. Then I started listening while I ate my breakfast. I’ve had the same cup of tea go cold every morning for twelve years.'],
  [4,'We’re taking our recording back. What do we leave him?',{choices:[
   ['A ferry ticket',()=>{S.valeVisit=true;save()}],
   ['An empty reel',()=>{S.valeVisit=false;save()}]
  ]}],
  [15,()=>S.valeVisit?'The six o’clock sailing? I’ll have to find my coat.':'I remember how to work one of these. You hold the red button down. And then you say what you did.']
 ];
 return []
}
function valeAfter(){
 if(typeof S.valeVisit!=='boolean')return [];
 return S.valeVisit?
  [[15,S.keptSound?'Your friend sneezed in the galley. I dropped an entire stack of plates. We heard what comes after the sneeze, though. The cook’s got a lovely laugh.':'The cook let me wash the pots again. He’s forgotten the same two words as ever. This morning I sang them for him.',{bg:2,changed:true,expression:'open',by:'Elias Vale · Morning ferry'}]]:
  [[15,'My name is Elias Vale. I ordered the first test six hours before the Squall. I’m going to read the name of every family I owe an answer.',{bg:2,changed:true,expression:'hurt',by:'Elias Vale · Public horn'}]]
}

// A projected spiral sweeps behind the partner, across the foreground and
// out over the horizon. Each element has its own arc and particle geometry.
function riseCurrent(stage,t){
 if(motionLow||typeof requestAnimationFrame!=='function')return;
 const surface=stage.querySelector('.riseCurrent'),z=surface.getContext('2d'),start=performance.now();
 const bright=accents[t],base=cols[t],tau=2*Math.PI;
 surface.width=surface.height=800;
 function particle(j,a,r,front,s){
  const x=Math.cos(a)*r,y=Math.sin(a)*r*.42;
  if((y>0)!==front)return;
  const edge=j%3===0?'#fff9dd':bright;
  z.save();z.translate(400+x,400+y+(j%3-1)*65*Math.cos(a*.8)-s*165+77);z.rotate(a*.53+1.3*j);
  const scale=(.68+Math.sin(a)*.3)*(j%4*.21+.73);
  z.scale(scale,scale);z.strokeStyle=edge;z.lineWidth=2;z.fillStyle=bright;
  z.beginPath();
  switch(t){
   case 1:
    z.moveTo(0,-20);z.quadraticCurveTo(18,-2,0,19);z.quadraticCurveTo(-19,0,0,-20);z.fill();
    z.strokeStyle='#538435';z.moveTo(0,20);z.lineTo(0,-10);break;
   case 2:
    z.rotate(-a*.53-1.3*j);z.moveTo(-7,0);z.bezierCurveTo(-6,-12,7,-16,1,-33);z.bezierCurveTo(19,-16,9,14,-3,10);z.fill();z.fillStyle='#fff3a6';z.beginPath();z.ellipse(0,0,4,9,.2,0,tau);z.fill();break;
   case 3:
    z.arc(0,0,11,0,tau);z.stroke();z.fillStyle='#59dbff4a';z.fill();z.beginPath();z.arc(-2,-2,6,3.3,4.7);z.strokeStyle='#fff';break;
   case 4:
    z.moveTo(-32,5);z.quadraticCurveTo(22,-25,27,1);z.bezierCurveTo(25,13,12,11,14,0);z.lineWidth=4;break;
   case 5:
    z.moveTo(12,-31);z.lineTo(-10,-1);z.lineTo(0,0);z.lineTo(-13,29);z.lineTo(10,-3);z.lineTo(0,-5);z.fill();break;
   case 6:
    z.moveTo(-12,-5);z.lineTo(-2,-15);z.lineTo(9,-10);z.lineTo(11,3);z.lineTo(0,13);z.lineTo(-10,6);z.fillStyle=base;z.fill();z.lineTo(-12,-5);z.lineTo(0,0);z.lineTo(10,-9);break;
   case 7:
    for(let k=0;k<6;k++){z.rotate(tau/6);z.moveTo(0,0);z.lineTo(0,17);z.moveTo(-5,13);z.lineTo(0,9);z.lineTo(5,13)}break;
   case 8:
    z.arc(0,0,14,-1.1,1.1,true);z.bezierCurveTo(-8,7,-8,-7,6,-13);z.fillStyle=j%2?base:bright;z.fill();break;
   case 9:
    for(let k=0;k<4;k++){z.rotate(tau/4);z.moveTo(0,-23);z.lineTo(-5,0);z.lineTo(5,0);z.fill()}break;
  }
  z.stroke();z.restore()
 }
 function frame(now){
  if(!surface.isConnected||!finishRise)return;
  const seconds=(now-start)/1000;
  if(seconds>3.16)return;
  const s=seconds/3.16,rise=Math.min(1,seconds/2.12);
  const r=seconds<2.12?335*(1-rise**4):Math.min(640,Math.pow(seconds-2.12,.65)*690);
  z.clearRect(0,0,800,800);
  z.globalAlpha=Math.min(1,s*10,Math.max(0,5-5*s));
  for(let j=0;j<27;j++)particle(j,j*tau/27+rise*rise*9+s*4,r*(.81+j%6*.062),true,s);
  z.globalAlpha*=.64;
  for(let j=0;j<27;j++)particle(j,j*tau/27+rise*rise*9+s*4,r*(.81+j%6*.062),false,s);
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}

'use strict';
// Each case has a trail in the southwest, a working machine on the far shore
// and a home in the new village. The two leads can be tackled in either order.
const fieldCases=[
 {name:'Flour on the wind',actor:27,device:'Sail loom',tracks:['Torn apron','Flour print','Hayloft'],animal:55,
 start:'A gust tore the sail off Blossom Mill. Now every loaf I bake comes out full of petals. Worse, the little one that works the brake has gone missing.',
 lead:['Two little feet leave a trail of flour west through the orchard. Somebody’s been dragging a strip of pink canvas.','A perfect daisy is stamped in the flour. A sneeze from the hayloft shakes three apples off their branch.'],
 found:'A Petip is using the canvas as a blanket for two chicks. You tuck them into a basket of clean straw. Petip clings to your sleeve.',
 repair:'The sail is stitched. Turn the loom until every patch catches the wind.',
 end:'The first sack came down the chute covered in tiny footprints. Keep this bit of the old canvas. I stitched a pocket for your compass.'},
 {name:'The nursery at low tide',actor:30,device:'Tide gates',tracks:['Wet baskets','Silk bubbles','Pool house'],animal:64,
 start:'The pearl beds have gone dry. I can open the nursery, but only our little diver knows which shells have hatchlings inside.',
 lead:['The basket is bone dry on the inside. Outside it drips a chain of bubbles that blows across Turtle Banks.','A bubble brushes your ear. You hear water sloshing in a bucket behind the pool house.'],
 found:'One exhausted Puddelle has been carrying water uphill, a mouthful at a time. You take the bucket. It bows its head against your hand.',
 repair:'The gates alternate between inlets and drains. Fill the nursery to the blue line.',
 end:'We heard the first shell crack at sundown. The whole village had come to listen. Guess who got to carry the first hatchling out to sea?'},
 {name:'A breath of glass',actor:19,device:'Annealing oven',tracks:['Cold chimney','Glass feathers','Old smokehouse'],animal:73,
 start:'When the glass workers lost their voices, they learned to talk by tapping coloured panes. The panes are cracking faster than we can replace them.',
 lead:['The chimney is cold. A trail of tiny glass curls leads off through the orange trees.','There’s a perfect little feather in the ash. Smoke from the abandoned house rises and falls like breath.'],
 found:'The kiln tender is sheltering under the last intact pane. You tap twice against the glass. Two tiny knocks answer from the other side.',
 repair:'The panes need to cool from the centre out. Balance the furnace by lighting every vent.',
 end:'I tapped “good morning” against the new window. Somebody three streets over tapped back “you’re late”. I’ve missed that.'},
 {name:'The book that walked',actor:20,device:'Printing press',tracks:['Paper scraps','Inky petals','Bindery'],animal:82,
 start:'The archive’s only field guide grew legs and walked out in the night. I’d like it back before it eats the index.',
 lead:['Tiny holes run right down the margin. The paper smells of mint. There’s a drop of ink on every third leaf.','The last inky leaf is folded like a page. Someone’s been taking botany lessons in the bindery.'],
 found:'A very serious wildling holds the book over its head to keep the rain off. You offer it a leaf instead. It turns the page for you.',
 repair:'The picture plates are out of order. Match the pairs to print a waterproof copy.',
 end:'We put a shelf down at paw height. By lunch the field guide was out on loan and every cushion in the archive was taken.'},
 {name:'A storm in a jar',actor:16,device:'Circuit tower',tracks:['Copper trail','Copper reeds','Weather hut'],animal:88,
 start:'The dynamo used to send a pulse to every farm before a storm. Yesterday the warning went off inside a jam jar in the pasture.',
 lead:['A shiny wire runs from the spool into the long grass. Something small moves through the reeds.','The copper trail leads back uphill. A squat little hut has a different jam jar in every window.'],
 found:'The little conductor has trapped the charge in twelve jars. You earth the wire, one jar at a time, until its fur lies flat.',
 repair:'The relay shorts its neighbours when you switch it. Power every coil.',
 end:'The warning came through a full minute ahead of the lightning. Plenty of time to get the washing in. And the goats. Mostly the goats.'},
 {name:'Stars below the ice',actor:21,device:'Lens bath',tracks:['Frosted crate','Green streak','Lens shed'],animal:94,
 start:'There’s a green star in the observatory lens. It moves whenever I turn my head. I sent an assistant to fetch a cloth three days ago.',
 lead:['The crate has a hole the size of a snowball. A streak of green light winds between the pines.','Every icicle points to the lens shed. A small shadow is polishing the same patch of glass over and over.'],
 found:'The assistant hid the broken lens. You turn the two halves until their edges meet. A ribbon of green light runs across both your faces.',
 repair:'The cold bath seals the split. Measure the exact amount of meltwater before the lens freezes.',
 end:'The star was a reflection of our own lantern. We left the crack in the lens. Now the whole sky has a little green seam.'},
 {name:'The audience of one',actor:22,device:'Shadow screen',tracks:['Prop trunk','Purple dust','Costume room'],animal:100,
 start:'Every night one ticket sells. Every night one empty seat applauds. Our puppeteer quit this morning, and the curtain won’t lift.',
 lead:['A pair of folded wings has vanished from the trunk. The velvet lining has rubbed off in the grass.','Five prints in the purple dust, then nothing. Two bright eyes blink behind a costume room window.'],
 found:'The smallest member of the company has been doing every part from behind the curtain. You offer to watch a rehearsal. It performs three encores.',
 repair:'The costumes and their shadows have slipped apart. Find each matching pair.',
 end:'Our new star got a standing ovation. The applause from the empty seat? A loose shutter. We sold it a season ticket.'},
 {name:'Noon at midnight',actor:18,device:'Solar mirror',tracks:['Brass case','Sunflowers','Gardener’s hut'],animal:103,
 start:'All the sundials point towards the tower. That’s fine at noon. Try explaining it to the gardeners when the flowers open at midnight.',
 lead:['The case should hold a golden pointer. Only a single sunflower seed is left.','A row of flowers has turned its back on the sun. All of them are looking towards a little white cottage.'],
 found:'A wildling sleeps under the pointer, basking in a tiny patch of artificial noon. You make it a bed beside the east window.',
 repair:'Restore the path of the light. Turn on every mirror in the orrery.',
 end:'The gardeners slept in for the first time in weeks. Our new timekeeper insists on a nap at noon. We’ve decided to adopt the custom.'}
];
const regionTeams=[
 [[12,10],[55,14],[20,58],[11,61,14],[18,16],[18,12,10]],
 [[64,18],[14,67,10],[20,12,70],[19,11,64],[16,26,67],[18,10,20]],
 [[22,73,36],[34,38,75],[36,24,22],[23,35,38],[73,27,15],[19,23,37]],
 [[31,16,79],[15,82,24],[37,21,79],[25,31,33],[82,17,15],[27,31,37]],
 [[13,35,88],[37,25,85],[45,21,88],[35,46,13,25],[37,85,39],[19,13,35]],
 [[41,37,94],[17,97,21],[33,29,41],[29,13,94,21],[27,37,97],[41,19,37]],
 [[17,100,33],[21,35,79],[39,27,100],[33,47,17,27],[41,79,25],[17,37,33]],
 [[48,103,27],[103,39,35],[21,106,41],[3,9,6,27],[45,106,37],[48,33,27,11]]
];
const roadVoices=[
 ['I’ll race the next ferry to the mill. Let’s see how quick your partner is.','My team dug six burrows under the orchard. I fell into five.','We learn balance on the floating boards.','A long way from the bell square, isn’t it? Take a breath before the hall.','My sister left for the lookout with all our food.','Listen to the little stones skitter when we move.'],
 ['One wave in three comes right over the rail.','The shells on this trail are older than the village.','I play to the tides. Take out my diver first.','You can see the entire reef through the glass floor.','My net came up full of sparks today.','The tide gets in through the ceiling here.'],
 ['Run over the glass road and watch your footprints light up.','I get my partners to warm the roots at night.','The flats stay hot after sunset. Mind your footing.','Bram taught me how to fight from the brink.','We’ve got enough copper to wire the whole coast.','My torch went out. Good thing my partner glows.'],
 ['The toll for this path is a new word. I’ll take a battle instead.','Three trees here know my name.','Those blue mushrooms puff up when we battle.','The roots remember every move. Vary yours.','I’ve got a library book that’s twelve years late.','You can hear the roots drinking down here.'],
 ['Don’t be the tallest thing on the road when the storm rolls in.','Pick a woolly partner and every fence is a challenge.','Lightning never strikes twice? Watch this.','Guard the heavy hit or you’ll lose your charge.','My kite’s halfway to Snowcap.','A compass just spins in this tunnel.'],
 ['The blue snow squeaks. The white snow crunches.','I’ve been following my own tracks for an hour.','I can see your next move in the ice.','A slow team is a cold team. Keep moving.','I knit these scarves myself. Please don’t burn them.','My last opponent is still sliding.'],
 ['Watch the shadows. They announce us a second early.','We practise in silence until the moths land.','The fog steals your first hit. I take my time.','The moon can see both sides of this fight.','No one else takes this road after dark.','How many of those footsteps belong to us?'],
 ['One last coast. Show me what you brought.','The gardeners have a league of their own.','No shadows at noon. No place to hide.','There’s a bench at the summit. We’ll share it when we’re done.','I can see the old road all the way from here.','I trained for the Crest League in this chamber.']
];
function districtTrainer(n,i){
 const j=n-8,actor=[24,25,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47][(j*4+i*3)%23];
 const ids=regionTeams[i][j].map(original=>{let k=original;while(ev[k]&&ev[k]<=areas[i].l+j%3)k++;return k});
 return {actor,title:castNames[actor],ids,line:roadVoices[i][j]}
}
function districtScore(i=S.i){return [8,9,10,11,12,13].filter(n=>has('trainer'+n+'-',i)).length}
function districtVictory(n,d,fresh,dest){
 let score=districtScore(),all=fresh&&score===6;
 if(all){S.coins+=380;S.items.prism+=4}
 const again=dest&&thingsMap.has(dest)&&dest!=='coach'+n;
 return {title:all?'Island patrol complete':d.title+' • Victory',story:(fresh?'Two nectars and a moon nectar. ':'')+score+' of 6 district trainers beaten.'+(all?' All six! You earned 380 coins and four Prism crystals.':''),button:again?'Resume walk':'Keep exploring',after:again?()=>go(dest):closeUI}
}
function fieldTracking(){return onMainland()&&has('fieldTrail')&&!has('restored')}
function trackStage(){
 return has('paw2-')?3:has('paw1-')?2:has('paw0-')?1:0
}
function fieldTarget(){
 return !has('fieldStart')?'worksite':trackStage()<3?'print'+trackStage():!has('repaired')?'winch':'worksite'
}
function fieldGoal(){
 const d=fieldCases[S.i];
 return !has('fieldStart')?'Visit '+mainSpire(S.i):trackStage()<3?d.tracks[trackStage()]:!has('repaired')?d.device:'Return to '+mainSpire(S.i)
}
function fieldHint(){
 const d=fieldCases[S.i],w=wardNames(S.i);
 return !has('fieldStart')?'Meet '+castNames[d.actor]+' at '+mainSpire(S.i)+' in '+w[2]+'.':trackStage()<3?'Follow the three traces near the ranger lodge in '+w[3]+'.':!has('repaired')?'Repair the '+d.device.toLowerCase()+' in '+w[4]+'.':'Take your findings to '+mainSpire(S.i)+' in '+w[2]+'.'
}

// Travel notes are per island and per save. A tracked side story never changes
// the chapter flags, and can be put aside from either the journal or chart.
function markField(on){
 const key='fieldTrail'+S.i;
 if(on&&!has('restored'))flag('fieldTrail');else delete S.flags[key];
 save();hud()
}
const fieldDone=()=>Number(trackStage()===3)+Number(has('repaired'))+Number(has('restored'));
function fieldLink(){
 return '<button class="fieldLink" onclick="fieldBook()"><img alt="" src="'+regionalSprite('regionart'+S.i)+'"><span><b>'+fieldCases[S.i].name+'</b><small>'+(fieldTracking()?'Tracking • ':has('restored')?'Restored • ':'Island story • ')+mainSpire(S.i)+'</small></span><strong>'+fieldDone()+'/3</strong></button>'
}
function fieldBook(){
 if(!onMainland())return;
 const d=fieldCases[S.i],done=has('restored'),tracked=fieldTracking(),w=wardNames(S.i);
 const jobs=[
  ['print'+Math.min(trackStage(),2),w[3],trackStage()===3?'Found '+names[d.animal]:d.tracks[trackStage()]+' • '+trackStage()+'/3',trackStage()===3,'leaf'],
  ['winch',w[4],d.device,has('repaired'),'volt'],
  ['worksite',w[2],mainSpire(S.i),done,'star']
 ];
 const list=jobs.map(([id,ward,label,yes,icon])=>'<button class="caseLine" onclick="go(\''+id+'\')" '+(yes&&id!=='worksite'?'disabled':'')+'>'+ico(yes?'check':icon)+'<span>'+label+'<small>'+ward+'</small></span>'+(yes?'Done':'Walk')+'</button>').join('');
 modal('Island story','<div class="stack"><div class="caseHero" style="--view:url('+bgLocal()+')"><img alt="" src="'+regionalSprite('regionart'+S.i)+'"><div><small>'+locationData().n+'</small><h2>'+d.name+'</h2></div></div>'+
 '<p>'+(!has('fieldStart')?d.start:done?d.end:fieldHint())+'</p>'+list+
 (done?'<small>Return to the landmark to encounter a rare resident. Restoring all eight islands earns the Golden Compass.</small>':btn('Follow the next clue','followField()','primary wide'))+
 (tracked?btn('Track main story','leaveField()','sea wide'):'')+btn('District map','islandMap()','small')+'</div>')
}
function leaveField(){markField(false);closeUI();toast('Main story • '+taskName())}
function followField(){markField(true);go(fieldTarget())}
function nextLead(label){
 save();hud();nearby();
 const d=fieldCases[S.i];
 msg(label,'<p>'+fieldHint()+'</p><small class="mt">The two leads can be solved in either order.</small>'+btn('Stay here','closeUI()','wide small mt'),followField,'Follow the next clue')
}
function meetArtisan(){
 const i=S.i,d=fieldCases[i];
 if(has('restored')){
  const id=reserveSpecimen(i),rare=!!has('crownCaught');
  return modal(mainSpire(i),'<div class="stack"><div class="dialogue">'+img(id,'mini')+'<p>'+d.end+'</p></div><p>'+names[id]+' visits this place now. '+(rare?'It returns whenever you want another match.':'The first one you befriend here has a rare glow.')+'</p>'+btn('Meet '+names[id],'groveEncounter()','primary')+btn('Map of discoveries','coastChart()','small')+'</div>')
 }
 if(trackStage()===3&&has('repaired')){
  fieldScene([[d.actor,d.end,{partner:d.animal,notes:sealSong[i]}],[4,'Look up! The roof is glowing. Something’s come in to land. I’ll stand back. You’ve earned this one.',{partner:reserveSpecimen(i)}]],()=>{
   flag('restored');flag('fieldStart');markField(false);
   const all=areas.every((_,j)=>has('restored',j));
   S.items.prism+=all?14:4;S.coins+=all?1400:400;
   if(all)S.flags.goldenCompass=1;
   save();showMap();flash();song([392,494,587,784,988,1175]);
   msg(all?'Golden Compass':mainSpire(i)+' restored','<p>'+ (all?'All eight landmarks restored! The Golden Compass opens every air stop. You earned 1,400 coins and 14 Prism crystals.':'You earned 400 coins and four Prism crystals.')+'</p><p>A glowing '+names[reserveSpecimen(i)]+' is waiting for you. Come back any time if it gets away.</p>'+btn('Meet it later','closeUI()','wide small mt'),groveEncounter,'Meet '+names[reserveSpecimen(i)])
  },'Restore the landmark',bgLocal(),false);return
 }
 if(has('fieldStart'))return fieldBook();
 fieldScene([[d.actor,d.start],[4,'I’ll meet you at the landmark when we’ve found '+names[d.animal]+' and fixed the '+d.device.toLowerCase()+'. Check the map for the two leads.']],()=>{
  flag('fieldStart');markField(true);fieldBook()
 },'Take the case',bgLocal())
}
function reserveSpecimen(i){
 const base=starBases(i).at(-1);
 return base+(areas[i].l+3>=ev[base+1]?2:1)
}
function groveEncounter(){
 if(!onMainland()||!has('restored')||B)return;
 const id=reserveSpecimen(S.i),level=Math.min(59,Math.max(locationData().l+3,ev[id-1]));
 startBattle('wild',[id],level,'Landmark visitor',true);
 B.landmarkVisitor=true;if(!has('crownCaught'))opponent().glow=true;
 $('enemy').dataset.id='';updateBattle();save()
}
function followPrint(n){
 const d=fieldCases[S.i];
 if(n!==trackStage())return;
 const lines=n===2?[[0,d.found,{partner:d.animal}],[d.actor,'I’ll take it back to '+mainSpire(S.i)+'. There’s a warm spot for it right by the door.']]:[[4,d.lead[n]]];
 fieldScene(lines,()=>{
  flag('paw'+n+'-');flag('fieldStart');markField(true);
  if(n===2)S.items.seed+=2;song([440,554,659]);
  nextLead(n===2?'Safe • Two wake seeds':'Tracks • '+(n+1)+'/3')
 },n===2?'Help '+names[d.animal]:'Mark the trail',routeArt(S.i))
}
function frontierAction(id){
 const p=thingsMap.get(id);if(!p)return false;
 const i=S.i;
 if(p.cache!==undefined){
  const n=p.cache;if(!active(p))return true;
  const item=['prism','seed','repel','brew','lure','prism'][n],amount=[2,2,3,2,2,3][n];
  flag('satchel'+n+'-');S.items[item]+=amount;S.coins+=75;
  setCell(p.x,p.y,':');trailCache=null;save();nearby();song([494,659,784]);
  msg('Supply cache','<img src="dawn/chest.webp" width="90" alt=""><p>'+things[item][0]+' × '+amount+' and 75 coins.</p><small class="mt">'+cacheScore()+' of 6 caches found on '+locationData().n+'.</small>');return true
 }
 if(p.print!==undefined){followPrint(p.print);return true}
 if(p.pad){openAir(p.pad);return true}
 switch(id){
 case 'paperKite':takeKite();break;
 case 'worksite':meetArtisan();break;
 case 'station':case 'trailpost':fieldBook();break;
 case 'guild':discoveryBook();break;
 case 'winch':if(has('repaired'))fieldBook();else openDevice();break;
 case 'boathouse':openAir(4);break;
 case 'bazaar':case 'supply':shopUI();break;
 case 'inn':case 'campfire':case 'highspring':case 'oldcamp':case 'underground':{
  healAll();song([392,523,659,784]);
  const buffet=id==='campfire';if(buffet){S.quiet=60;save()}
  msg(p.label,'<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Everyone recovered HP and move uses.'+(buffet?' A hot meal keeps wild encounters away for 60 steps.':'')+'</p>');break
 }
 case 'lockpost':if(bridgeOpen())go('oldgate');else msg('West lock','The two crossings share a chain. The bridge keeper is out east in '+wardNames(i)[2]+'.',()=>go(taskId()),'Follow the story');break;
 case 'oldgate':startPassage();break;
 case 'mural':{
  const first=!has('mural');if(first){S.items.prism+=2;flag('mural');save()}
  fieldScene([['Wall carving',murals[i]],[4,first?'Two Prism crystals were tucked inside the frame. There’s a lift here too. We can use it once we reach the inner chamber.':'I can still feel those grooves on my fingertips.']],closeUI,first?'Take the crystals':'Return',ch().art);break
 }
 case 'deepLift':case 'tunnel':{
  if(id==='tunnel'&&!has('lift')&&!has('warden')&&!has('deep')){
   msg('Stone lift','The counterweight is on the other side. Reach the lift near the guardian to unlock this shortcut.',()=>go('deepLift'),'Walk to the far lift');break
  }
  flag('lift');const target=thingsMap.get(id==='deepLift'?'tunnel':'deepLift');
  S.x=target.x;S.y=target.y+1;S.safe=6;showMap();save();flash();toast('Lift active • '+zoneName());break
 }
 default:return false
 }
 return true
}
const murals=[
 'Two children draw a bell with a nail. Beside them, a little boat has been rubbed smooth by passing hands.',
 'A pearl diver wraps a bubble around a sleeping baby. A narrow spiral marks the route back up.',
 'The oldest glassblower leans forward to blow a window. On the other side of the glass his daughter is already drawing on it.',
 'Under the tree, the roots continue across the floor and turn into the streets of a buried town.',
 'Copper lines braid twelve farms to a single red lamp. A tiny goat has bitten through the last wire.',
 'Each year a family has carved another mark here. The youngest child has finally grown taller than the first snowfall.',
 'A scout lifts a lantern above the mist. A line of moths follows the light all the way to the next carving.',
 'The first tower was a public observatory. Twelve tiny figures share a single lens, taking turns.'
];
function cacheScore(i=S.i){return [0,1,2,3,4,5].filter(j=>has('satchel'+j+'-',i)).length}

// Workshop repairs. A breadth-first search finds a real move from the current
// position, including after mistakes. A player can fit a single piece at a time.
let deviceRun=null;
function machine(i){
 const kind=['lamps','water','lamps','pairs','lamps','water','pairs','lamps'][i];
 if(kind==='water')return {kind,cap:i===1?[5,3]:[7,4],goal:i===1?4:5,start:0};
 if(kind==='pairs'){
  const roster=[...areas[i].w,...starBases(i)].slice(0,i===3?4:6);
  const order=i===3?[1,0,3,1,2,3,0,2]:[4,2,1,5,3,4,0,3,2,0,5,1];
  return {kind,tiles:order.map(k=>roster[k]),start:0}
 }
 const width=i>=4?4:3,all=2**(width*3)-1;
 const masks=Array.from({length:width*3},(_,k)=>{
  let mask=1<<k;
  for(let j=0;j<width*3;j++){
   const x=Math.abs(j%width-k%width),y=Math.abs(Math.floor(j/width)-Math.floor(k/width));
   if(i===2?x===1&&y===1:i===7?x===0||y===0:x+y===1)mask|=1<<j
  }
  return mask
 });
 const seed=({0:[0,4,8],2:[0,1,3,8],4:[0,2,5,7,8,10],7:[2,5,7,8,11]})[i];
 return {kind,width,all,masks,start:seed.reduce((v,k)=>v^masks[k],all)}
}
function moveDevice(m,v,j){
 if(m.kind==='lamps')return v^m.masks[j];
 let [L,R]=m.cap,a=Math.floor(v/10),b=v%10,r=Math.min(a,R-b),l=Math.min(b,L-a);
 return [10*L+b,a*10+R,b,a*10,(a-r)*10+b+r,(a+l)*10+b-l][j]
}
function fixedDevice(m,v){
 return m.kind==='lamps'?v===m.all:m.kind==='water'?Math.floor(v/10)===m.goal:v===2**m.tiles.length-1
}
function bestDevice(m,initial){
 const q=[[initial,-1]],seen=new Set([initial]);
 for(let [v,first] of q){
  if(fixedDevice(m,v))return first;
  for(let k=0;k<(m.masks?.length||6);k++){
   let value=moveDevice(m,v,k);if(seen.has(value))continue;
   seen.add(value);q.push([value,first===-1?k:first])
  }
 }
 return -1
}
function openDevice(){
 const i=S.i,m=machine(i);
 deviceRun={i,m,v:m.start,pair:[],turns:0};
 modal(fieldCases[i].device,'<div class="stack" id="engine"></div>',()=>{deviceRun=null;closeUI()});
 renderWorkshop()
}
function renderWorkshop(){
 const {m,v,pair,i,turns}=deviceRun;let body='',solved=fixedDevice(m,v);
 if(m.kind==='water'){
  let volumes=[Math.floor(v/10),v%10];
  body='<p>Measure exactly <b>'+m.goal+' units in the left tank</b>. Pour until one tank is empty or the other is full.</p><div class="waters">'+volumes.map((n,k)=>'<div><span style="height:'+100*n/m.cap[k]+'%"></span><b>'+n+' / '+m.cap[k]+'</b></div>').join('')+'</div><div class="grid">'+['Fill left','Fill right','Drain left','Drain right','Pour left to right','Pour right to left'].map((x,j)=>btn(x,'tapDevice('+j+')','small',solved||moveDevice(m,v,j)===v)).join('')+'</div>'
 }else if(m.kind==='lamps'){
  const shape=i===2?'the corners touching it':i===7?'its entire row and column':'its neighbours above, below and to either side';
  body='<p>Light all the tiles. Tap one to switch it and '+shape+'.</p><div class="tilework" style="--cols:'+m.width+'">'+m.masks.map((_,j)=>'<button aria-label="Switch '+(j+1)+'" aria-pressed="'+!!(v&(1<<j))+'" onclick="tapDevice('+j+')" '+(solved?'disabled':'')+'>'+ico(jewelIcons[areas[i].t])+'</button>').join('')+'</div>'
 }else{
  body='<p>Find the matching wildlings behind the panels.</p><div class="tilework pairs" style="--cols:4">'+m.tiles.map((id,j)=>{
   const fixed=!!(v&(1<<j)),up=fixed||pair.includes(j);
   return '<button aria-label="'+(up?names[id]:'Panel '+(j+1))+'" aria-pressed="'+fixed+'" onclick="tapDevice('+j+')" '+(fixed?'disabled':'')+'>'+(up?img(id):ico('moon'))+'</button>'
  }).join('')+'</div>'
 }
 $('engine').innerHTML='<div class="line"><h3>'+wardNames(i)[4]+'</h3><small>'+turns+' moves</small></div>'+body+(solved?btn('Complete repair','saveDevice()','primary wide'):'<div class="grid">'+btn('Start over','openDevice()','small')+btn(m.kind==='pairs'?'Reveal a pair':'Help one move','fitDevice()','small sea')+'</div>')
}
function fitDevice(){
 if(!deviceRun)return;
 const {m,v}=deviceRun;
 if(m.kind!=='pairs')return tapDevice(bestDevice(m,v));
 const j=m.tiles.findIndex((_,k)=>!(v&(1<<k)));
 if(j<0)return;
 deviceRun.pair=[];tapDevice(j);tapDevice(m.tiles.lastIndexOf(m.tiles[j]))
}
function tapDevice(j){
 let q=deviceRun;if(!q||j<0||fixedDevice(q.m,q.v))return;
 if(q.m.kind==='pairs'){
  if(q.pair.length===2)q.pair=[];
  if(q.pair.includes(j)||q.v&(1<<j))return;
  q.pair.push(j);
  if(q.pair.length===2&&q.m.tiles[j]===q.m.tiles[q.pair[0]]){q.v|=1<<j|1<<q.pair[0];q.pair=[]}
 }else q.v=moveDevice(q.m,q.v,j);
 q.turns++;if(fixedDevice(q.m,q.v))song([392,494,587,784]);else tone(360+j*29);
 renderWorkshop()
}
function saveDevice(){
 if(!deviceRun||deviceRun.i!==S.i||has('repaired')||!fixedDevice(deviceRun.m,deviceRun.v))return;
 deviceRun=null;flag('repaired');flag('fieldStart');markField(true);S.items.brew+=2;
 nextLead('Repaired • Two moon nectars')
}


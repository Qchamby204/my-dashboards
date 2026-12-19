'use strict';
// Eight walkable local workshops and eight independent treasure chambers.
// The indoor board is transient; only settlement work, keys, and claimed
// treasures are saved. The main overworld position, story and battles are untouched.
const enclaves=(()=>{
 const W=7,H=5,N=W*H,HOME=31;
 const regions=[
  ['Blossom Atelier','Root Cellar','Fenn',27,'Seed cabinet','Flower press','Rootglass seal','sequence',['Petal','Seed','Rain','Sun'],[0,2,1,3],'First a flower, then the rain that wakes the seed; last comes the sun.','#ffc6c8'],
  ['Pearl Guild','Tidal Cistern','Koa',60,'Dive charts','Shell polish','Pearl compass','switch',['Tide','Foam','Current','Deep'],10,'The four tidal valves share pressure. Turning one affects its neighbours. Open all four.','#aafaff'],
  ['Copper Foundry','Pressure Vault','Oren',67,'Copper molds','Furnace lever','Ember gauge','gates',['Intake','Exhaust'],0,'Open the intake first. The exhaust control is inside the western passage.','#ffb36c'],
  ['Bookbough Conservatory','Root Crypt','Sorrel',77,'Seed records','Planting bench','Canopy tablet','sequence',['Bud','Root','Leaf','Fruit'],[1,0,2,3],'Roots come before buds, leaves after buds, fruit after leaves.','#bdfb9a'],
  ['Storm Workshop','Turbine Bunker','Rue',36,'Circuit plans','Coil tester','Stormglass core','push',['Coil','Cell'],0,'Move both capacitors into their copper docking plates. Push only; you cannot pull.','#b1f4ff'],
  ['Snowglass Lodge','Aurora Crypt','Otis',37,'Snow chart','Tea kettle','Aurora lens','switch',['North','East','South','West'],5,'The four lenses are linked. Rotate them until all four shine together.','#e6fbff'],
  ['Lantern Atelier','Mirror Crypt','Vesper',38,'Lantern shelves','Glass cutter','Moonstone mirror','push',['Mirror','Shard'],1,'Push both reflectors onto their silver mounting plates. Take care not to trap them against a wall.','#e0b5ff'],
  ['Saffron Exchange','Solar Vault','Bay',41,'Silk register','Trading scales','Sunspire medallion','gates',['Dawn','Noon'],1,'Open the dawn gate first. The second control is hidden inside the eastern passage.','#ffdd89']
 ];
 const workNotes=[
  ['You sorted the heirloom flower seeds by their planting season.','The flower press is clear of petals and its brass latch closes again.'],
  ['You lined up the dive charts with the current tide marks.','You cleaned the salt from the old pearl-polishing wheel.'],
  ['The copper molds are stacked in the order they cool.','You checked the furnace damper and its heat gauge.'],
  ['The seed records now match the labels on the seed jars.','You moved the thirsty young plants into the light.'],
  ['You matched the circuit diagram to the loose copper wires.','The little coil tester hums steadily again.'],
  ['The snow chart is updated with the latest trail conditions.','You cleaned the kettle and set out the next cups.'],
  ['The finished lanterns are sorted by the colour of their glass.','The glass cutter rests safely in its padded case.'],
  ['You matched the silk rolls to the trader’s register.','The trading scales are balanced and ready for business.']
 ];
 const data=(i=S.i)=>regions[i],art=(i,k)=>'enclaves/'+i+'-'+k+'.webp';
 const mark=(k,i=S.i)=>has('enclave-'+k+'-',i),record=k=>flag('enclave-'+k+'-');
 const unlocked=(i=S.i)=>mark('key',i),claimed=(i=S.i)=>mark('treasure',i),total=()=>regions.reduce((n,_,i)=>n+Number(claimed(i)),0);
 const id=k=>k===2?'lodgeWayfarer':livingWorld.id(k===0?0:2);
 const valid=n=>Number.isInteger(n)&&n>=0&&n<N;
 const coords=n=>[n%W,Math.floor(n/W)];
 const index=(x,y)=>x>=0&&x<W&&y>=0&&y<H?y*W+x:-1;
 const near=(a,b)=>valid(a)&&valid(b)&&Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))===1;
 const neighbours=n=>{let [x,y]=coords(n);return [[x-1,y],[x,y-1],[x+1,y],[x,y+1]].map(([a,b])=>index(a,b)).filter(valid)};
 const reflect=n=>Math.floor(n/W)*W+W-1-n%W;
 const left=x=>7+(x+.5)*86/W;
 const top=(b,y)=>(b.k===2?48:37)+(y+.5)*(b.k===2?46:60)/H;
 const style=(b,n)=>{const [x,y]=coords(n);return 'left:'+left(x)+'%;top:'+top(b,y)+'%'};
 const masks=[3,7,14,12],terminals=[8,10,12,24];
 const gatesFor=mirror=>({walls:[14,16,17,18,20,3,10],gates:[15,19],controls:[22,8],treasure:5,...(mirror?{gates:[19,15],controls:[26,12],treasure:1}:{})});
 let run=null;
 function model(i,k){
  const r=data(i);let b={i,k,pos:HOME,facing:0,step:0,seq:0,lights:r[9],gates:0,crates:[],walls:[],targets:[],switches:[],goal:3,kind:k===0?'town':r[7],hint:false,busy:false,note:''};
  if(k===2){b.kind='dispatch';b.switches=[8,12,22,3];b.selected=-1;return b}
  if(!k){b.switches=[8,12,3];return b}
  if(b.kind==='sequence')b.switches=[8,12,22,26];
  if(b.kind==='switch')b.switches=terminals.slice();
  if(b.kind==='push'){
   b.crates=r[9]?[16,24]:[23,18];b.targets=r[9]?[8,12]:[8,12];b.walls=r[9]?[10,17,20]:[10,17,14];
  }
  if(b.kind==='gates'){
   const g=gatesFor(r[9]===1);b.walls=g.walls;b.doors=g.gates;b.switches=g.controls;b.goal=g.treasure;
  }
  return b
 }
 function solved(b){if(b.kind==='sequence')return b.seq===4;if(b.kind==='switch')return b.lights===15;
  if(b.kind==='push')return b.targets.every(n=>b.crates.includes(n));if(b.kind==='gates')return b.gates===3;return false}
 function barrier(b,n){return !valid(n)||b.walls.includes(n)||b.kind==='gates'&&b.doors.includes(n)&&!(b.gates&(1<<b.doors.indexOf(n)))}
 function blocked(b,n){return barrier(b,n)||b.crates.includes(n)}
 function route(b,to){
  if(blocked(b,to))return null;
  if(to===b.pos)return [];
  const q=[b.pos],prev=new Map([[b.pos,-1]]);
  for(let j=0;j<q.length;j++)for(const n of neighbours(q[j]))if(!prev.has(n)&&!blocked(b,n)){
   prev.set(n,q[j]);q.push(n);if(n===to){const path=[];for(let v=to;v!==b.pos;v=prev.get(v))path.unshift(v);return path}
  }
  return null
 }
 function available(k){
  if(!S||!onMainland()||mode!=='map'||busy||B||S.battle||![0,1,2].includes(k))return false;
  const p=thingsMap.get(id(k));
  return !!p&&Math.abs(p.x-S.x)+Math.abs(p.y-S.y)<=1
 }
 function live(){return !!(run&&run.owner===S&&run.i===S.i&&mode==='map'&&onMainland()&&!B&&over.innerHTML.includes('id="enclaveStage"'))}
 function entry(j){return j===0?btn('Enter '+data()[0],'enclaves.enter(0)','primary'):j===2?btn(unlocked()?'Enter '+data()[1]:'Inspect hidden entrance','enclaves.enter(1)','sea'):''}
 function enter(k){
  if(!available(k))return false;
  if(k===1&&!unlocked()){
   modal('A concealed doorway','<div class="stack"><p>Behind the landmark, you find a fitted stone door. Someone at '+data()[0]+' may know how to open it.</p>'+btn('Visit '+data()[0],"go('"+id(0)+"')",'primary')+btn('Return outside','closeUI()','small')+'</div>',closeUI);return false
  }
  run={...model(S.i,k),owner:S};
  run.note=k===2?(frontierLife.filed()?'Your field report is filed. Thank you for helping the local crew.':frontierLife.completed()?(frontierLife.progress()===2?'Both observations are ready. Speak to the quartermaster to file your report.':'Your supplies are ready. Find the survey locations outside.') :frontierLife.data()[0]+': '+frontierLife.data()[5]+' Inspect the supplies, then take your choice to the counter.'):k?(claimed()?'The treasure has already been recovered. You can practise the mechanism again.':data()[10]):'Help '+data()[2]+' at the two workstations, then speak to them at the counter.';
  show();return true
 }
 function leave(){run=null;closeUI()}
 function icon(k){return ico(k)}
 function prop(b,label,n){
  if(!label)return '';
  const j=b.switches.indexOf(n);
  const name=label.crate?'capacitor':label.target?'plate':label.chest?'chest':label.wall?'pillar':
   b.kind==='dispatch'?j===3?'lectern':j===0?'chest':j===1?'bench':'plate':b.kind==='town'?j===0?'lectern':j===1?'bench':'lectern':b.kind==='sequence'?'seal':
   b.kind==='switch'?'valve':b.kind==='gates'?b.doors.includes(n)?'plate':'lever':'seal';
  return '<img class="enclaveProp prop-'+name+'" src="enclaves/prop-'+name+'.webp" alt="" draggable="false">'+
   (label.control&&b.kind==='sequence'?'<i class="sealGlyph">'+icon(label.glyph)+'</i>':'')
 }
 function show(){
  const b=run,r=data();
  modal(b.k===2?frontierLife.title():r[b.k],'<div class="enclaveRoom'+(b.k===2?' wayhouseRoom':'')+(motionLow||quick?' noRoomMotion':'')+'" style="--room-accent:'+r[11]+'">'+
   '<div class="enclaveStage" id="enclaveStage" style="background-image:url('+(b.k===2?frontierLife.roomArt(b.i):art(b.i,b.k))+')"><div class="enclaveShade"></div>'+
   '<div id="enclaveFloor" class="enclaveFloor"></div>'+
   (b.k!==1?'<img class="enclaveKeeper" src="'+wildfrontVisual.fieldPoseUrl(r[3],0,false)+'" alt="'+r[2]+'">':'<div class="enclaveGateAura" id="enclaveGateAura"></div>')+
   '<img id="enclaveBuddy" class="enclaveBuddy" src="'+wildlingSrc(lead().id)+'" alt="'+names[lead().id]+'" draggable="false">'+
   '<img id="enclaveHero" class="enclaveHero" src="premium/hero-1.webp" alt="You" draggable="false">'+
   '<div id="enclaveProgress" class="enclaveProgress"></div></div>'+
   '<div class="enclaveInfo"><p id="enclaveNote" aria-live="polite"></p><div id="enclaveActions"></div></div>'+
   '<div class="enclaveFoot"><div class="enclaveDpad" aria-label="Walk">'+
   [[-1,0,'left','←'],[0,-1,'up','↑'],[0,1,'down','↓'],[1,0,'right','→']].map(([x,y,n,g])=>'<button aria-label="Walk '+n+'" onclick="enclaves.move('+x+','+y+')">'+g+'</button>').join('')+'</div>'+
   '<button class="enclaveExit" onclick="enclaves.leave()">Return outside</button></div></div>',leave,true);
  paint();pose(b);status()
 }
 function getLabel(b,n){
  const r=data(b.i),j=b.switches.indexOf(n);
  if(b.kind==='dispatch'&&j!==-1)return {name:j===3?'Quartermaster':frontierLife.data(b.i)[j+1],glyph:j===3?'speech':'bag',on:j===3?frontierLife.completed(b.i):b.selected===j};
  if(b.kind==='town'&&j!==-1)return {name:j===2?'Talk to '+r[2]:r[4+j],glyph:j===2?'speech':j?'tune':'book',on:j===2?unlocked():mark('work'+j)};
  if(b.walls.includes(n))return {name:'Stone pillar',glyph:'stone',wall:true};
  if(b.kind==='gates'&&b.doors.includes(n))return {name:(b.gates&(1<<b.doors.indexOf(n)))?'Open gate':'Closed gate',glyph:'crest',on:!!(b.gates&(1<<b.doors.indexOf(n))),wall:barrier(b,n)};
  if(b.crates.includes(n))return {name:'Push '+(b.i===6?'reflector':'capacitor'),glyph:b.i===6?'moon':'volt',crate:true,on:b.targets.includes(n)};
  if(b.targets.includes(n))return {name:'Docking plate',glyph:'target',target:true};
  if(b.k&&n===b.goal)return {name:claimed()?'Treasure collected':solved(b)?'Open treasure chest':'Sealed treasure chest',glyph:'bag',on:solved(b)||claimed(),chest:true};
  if(b.kind==='sequence'&&j!==-1)return {name:r[8][j],glyph:['leaf','stone','drop','sun'][j],on:r[9].slice(0,b.seq).includes(j),control:true};
  if(b.kind==='switch'&&j!==-1)return {name:r[8][j],glyph:['drop','wind','sun','moon'][j],on:!!(b.lights&(1<<j)),control:true};
  if(b.kind==='gates'&&j!==-1)return {name:r[8][j]+' lever',glyph:'tune',on:!!(b.gates&(1<<j)),control:true};
  return null
 }
 function paint(){
  const b=run,f=$('enclaveFloor');if(!f)return;
  f.innerHTML=Array.from({length:N},(_,n)=>{
   const label=getLabel(b,n),glyph=prop(b,label,n);
   let cls='enclaveTile'+(label?' roomObject':'')+(label?.wall?' roomWall':'')+(label?.on?' roomOn':'')+(label?.crate?' roomCrate':'')+(label?.target?' roomDock':'')+(label?.chest?' roomChest':'')+(label?.control?' roomControl':'')+(n===b.pos?' roomHere':'')+(n===b.destination?' roomTarget':'');
   const name=label?.name||'Walk to floor '+(n%7+1)+', '+(Math.floor(n/7)+1);
   return '<button class="'+cls+'" style="'+style(b,n)+'" aria-label="'+name+'" onclick="enclaves.tap('+n+')">'+glyph+(label&&!label.wall&&!label.crate&&!label.target?'<span class="roomLabel">'+label.name+'</span>':'')+'</button>'
  }).join('')
 }
 function pose(b){
  const hero=$('enclaveHero');if(!hero)return;
  const [x,y]=coords(b.pos),step=b.busy&&!motionLow&&!quick?(b.step%2)*2:1,group=b.facing===2?2:b.facing===1||b.facing===3?1:0;
  hero.src='premium/hero-'+(group*3+step)+'.webp';hero.style.left=left(x)+'%';hero.style.top=(top(b,y)+3.7)+'%';
  hero.style.transform='translate(-50%,-100%) scaleX('+(b.facing===3?-1:1)+')';
  hero.style.zIndex=10+y;hero.classList.toggle('walking',b.busy);
  const buddy=$('enclaveBuddy');if(buddy){
   const [a,c]=coords(b.previous??b.pos);buddy.style.left=(left(a)+(b.previous===undefined?-5:0))+'%';
   buddy.style.top=(top(b,c)+4)+'%';buddy.style.zIndex=9+c;buddy.classList.toggle('walking',b.busy)
  }
 }
 function status(){
  if(!live())return;
  const b=run,r=data(),el=$('enclaveProgress'),n=$('enclaveNote'),actions=$('enclaveActions');
  if(el)el.textContent=b.kind==='dispatch'?(frontierLife.completed()?frontierLife.stage():b.selected<0?'Choose a supply':'Supply selected'):b.kind==='town'?(unlocked()?'Hidden chamber key found':Number(mark('work0'))+Number(mark('work1'))+' / 2 tasks'):(claimed()?'Treasure recovered':solved(b)?'Treasure unlocked':b.kind==='sequence'?b.seq+' / 4 seals':b.kind==='switch'?b.lights.toString(2).replace(/0/g,'').length+' / 4 active':b.kind==='push'?b.targets.filter(x=>b.crates.includes(x)).length+' / 2 docked':(Number(!!(b.gates&1))+Number(!!(b.gates&2)))+' / 2 gates');
  if(n)n.textContent=b.note;
  if(actions)actions.innerHTML=b.k===1?btn('Reset mechanism','enclaves.reset()','small')+btn('Hint','enclaves.hint()','small'):b.k===2&&frontierLife.completed()&&!frontierLife.filed()&&frontierLife.progress()<2?btn('Walk to '+frontierLife.site(b.i,frontierLife.progress())[0],"enclaves.leave();go('wayhouseSurvey"+frontierLife.progress()+"')",'small primary'):'<small>Tap a destination to walk there.</small>';
  const aura=$('enclaveGateAura');if(aura)aura.classList.toggle('open',solved(b)||claimed())
 }
 function note(s){run.note=s;status()}
 function activate(n){
  if(!live()||run.pos!==n)return;
  const b=run,r=data(),j=b.switches.indexOf(n);
  if(b.kind==='dispatch'){
   if(j<0)return;
   const d=frontierLife.data(),answer=frontierLife.answers[S.i];
   if(j<3){b.selected=j;note('Selected '+d[j+1]+'. '+d[5]+' Take it to the quartermaster.')}
   else if(frontierLife.filed())note('Your field report has already been filed. Thank you for helping the local crew.');
   else if(frontierLife.completed()){
    if(frontierLife.file())note('Expedition complete! '+(90+20*S.i)+' coins, 2 Prism crystals and +2 companion bond.');
    else note('The supplies are ready. Record both field observations and return here with your report.')
   }
   else if(b.selected<0)note(d[5]+' Pick one supply from the three stations first.');
   else if(b.selected!==answer)note('Not quite. '+d[4]+' Try another supply.');
   else {flag('wayhouseDispatch-');S.coins+=45+15*S.i;S.items.tonic++;S.items.prism++;save();note('Dispatch ready! '+(45+15*S.i)+' coins, 1 Trail nectar and 1 Prism crystal. Two survey locations are now marked in your journal.');fieldCue('paper')}
   paint();status();return
  }
  if(!b.k){
   if(j<0)return;
   if(j!==2){
    if(!mark('work'+j)){record('work'+j);save();fieldCue('wood')}
    note(workNotes[b.i][j]+(mark('work0')&&mark('work1')?' '+r[2]+' is waiting at the counter.':' Check the other station.'));
   }else if(unlocked())note(r[2]+': “The door near '+livingWorld.data(S.i,2)[0]+' is open to you now. The '+r[6]+' is hidden inside.”');
   else if(mark('work0')&&mark('work1')){
    record('key');save();fieldCue('paper');note(r[2]+': “Thank you. Take this old key. The hidden entrance is behind '+livingWorld.data(S.i,2)[0]+'. There is a '+r[6]+' beyond the mechanism.”')
   }else note(r[2]+': “Could you check both workstations? I’ll tell you where the hidden chamber is.”');
   paint();status();return
  }
  if(n===b.goal){
   if(!solved(b)&&!claimed()){note('The chest is locked. Finish the mechanism first.');return}
   if(claimed()){note('The '+r[6]+' has already been recovered.');return}
   record('treasure');S.coins+=60+20*S.i;S.items.prism+=2;S.items.brew+=1;growBond(lead(),2);save();fieldCue('water');
   note('Recovered '+r[6]+'! '+(60+20*S.i)+' coins, 2 Prism crystals, 1 Moon nectar and +2 companion bond.');paint();status();return
  }
  if(j<0)return;
  if(b.kind==='sequence'&&!solved(b)){
   if(r[9][b.seq]===j){b.seq++;fieldCue('paper');note(solved(b)?'All four seals glow. The treasure is unlocked.':r[8][j]+' answers. Find the next seal.')}
   else {b.seq=r[9][0]===j?1:0;note('The seals faded. Follow the keeper’s clue and try again.')}
  }else if(b.kind==='switch'){
   b.lights^=masks[j];fieldCue('wood');note(solved(b)?'All four mechanisms are active. Walk to the treasure chest.':'The linked mechanisms change together. Find a combination that activates all four.')
  }else if(b.kind==='gates'){
   if(j===1&&!(b.gates&1)){note('The first gate must be opened before this lever responds.');return}
   b.gates|=1<<j;fieldCue('wood');note(solved(b)?'Both gates are open. Walk through to the treasure.':'The first passage is open. Look for the next lever.')
  }
  paint();status()
 }
 function facing(from,to){const [x,y]=coords(from),[a,b]=coords(to);return a>x?3:a<x?1:b<y?2:0}
 function walk(path,finish){
  if(!live())return;
  const b=run;if(b.busy)return;
  b.busy=true;const token=b.walkToken=(b.walkToken||0)+1;
  if(b.k===2){b.destination=path.at(-1);paint()}
  function advance(){
   if(b.walkToken!==token)return;
   if(!live()||run!==b){b.busy=false;return}
   if(!path.length){b.busy=false;b.destination=null;pose(b);paint();finish?.();return}
   const n=path.shift();if(blocked(b,n)||!near(b.pos,n)){b.busy=false;b.destination=null;pose(b);paint();return}
   b.facing=facing(b.pos,n);b.previous=b.pos;b.pos=n;b.step++;pose(b);
   setTimeout(advance,motionLow||quick?0:126)
  }
  advance()
 }
 function push(n){
  if(!live()||run.busy)return false;
  const b=run;if(!b.crates.includes(n)||!near(b.pos,n))return false;
  const [x,y]=coords(b.pos),[a,c]=coords(n),to=index(a+a-x,c+c-y);
  if(blocked(b,to)){note('There is no space behind it. Walk to another side.');return false}
  b.crates[b.crates.indexOf(n)]=to;
  note(solved(b)?'Both mechanisms are docked. Walk to open the treasure.':'Push the remaining mechanisms onto the marked plates.');
  paint();walk([n]);return true
 }
 function tap(n){
  if(!live()||!valid(n)||run.busy&&run.k!==2)return false;
  const b=run;
  if(b.busy){b.walkToken++;b.busy=false;b.destination=null}
  if(b.crates.includes(n)){
   if(near(b.pos,n))return push(n);
   const p=neighbours(n).map(v=>route(b,v)).filter(x=>x!==null).sort((a,c)=>a.length-c.length)[0];
   if(!p){note('No path to that mechanism.');return false}
   walk(p,()=>note('Tap the mechanism again to push it away from you.'));return true
  }
  const path=route(b,n);
  if(path===null){note('That path is blocked. Try a different route.');return false}
  walk(path,()=>activate(n));return true
 }
 function move(dx,dy){
  if(!live()||run.busy&&run.k!==2||Math.abs(dx)+Math.abs(dy)!==1)return false;
  const [x,y]=coords(run.pos);return tap(index(x+dx,y+dy))
 }
 function reset(){
  if(!live()||run.k!==1||run.busy)return;
  run={...model(S.i,1),owner:S,note:data()[10]};show()
 }
 function hint(){
  if(!live()||run.k!==1)return;
  const b=run,r=data();
  if(b.kind==='sequence')return note('Order: '+r[9].map(j=>r[8][j]).join(' → '));
  if(b.kind==='push')return note('Tap a mechanism from an adjacent square to push it one tile. Walk around it to change push direction. Reset if you trap it against a wall.');
  if(b.kind==='gates')return note('Use '+r[8][0]+' in the lower room. Walk through the open gate to '+r[8][1]+', then return through the first gate and cross the second.');
  // Find a shortest remaining valve solution; never move it automatically.
  const q=[[b.lights,[]]],seen=new Set([b.lights]);
  for(let k=0;k<q.length;k++){
   const [v,steps]=q[k];if(v===15)return note(steps.length?'Try '+r[8][steps[0]]+' next.':'All four are active. Open the chest.');
   masks.forEach((m,j)=>{if(!seen.has(v^m)){seen.add(v^m);q.push([v^m,[...steps,j]])}})
  }
 }
 function keyPress(e){
  if(!live())return false;
  const d={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]}[e.key.toLowerCase()];
  if(!d)return false;e.preventDefault();if(!e.repeat)move(...d);return true
 }
 function journal(){
  if(!onMainland())return;
  const i=S.i,r=data();
  modal('Hidden places','<div class="stack enclaveJournal"><div class="enclaveJournalProgress"><b>'+total()+' / 8 treasures recovered</b><small>'+areas[i].n+'</small></div>'+
   [0,1].map(k=>'<button class="enclaveVisit" onclick="go(\''+id(k)+'\')"><img src="'+art(i,k)+'" alt=""><span><b>'+r[k]+'</b><small>'+(k?claimed()?'Recovered · '+r[6]:unlocked()?'Key acquired · Explore':'Find the local keeper first':unlocked()?'Keeper helped · Revisit':'Two tasks · Find the key')+'</small></span></button>').join('')+
   '<div class="enclaveCollection">'+regions.map((d,j)=>'<div class="'+(claimed(j)?'found':'')+'"><span>'+ico(claimed(j)?'check':'crest')+'</span><b>'+areas[j].n+'</b><small>'+(claimed(j)?d[5]:'Undiscovered')+'</small></div>').join('')+'</div></div>',islandNotes,true)
 }
 return {data,art,model,solved,route,blocked,available,entry,enter,leave,tap,move,reset,hint,keyPress,journal,unlocked,claimed,total,snapshot:()=>run?{...run,owner:undefined,walls:[...run.walls],crates:[...run.crates],targets:[...run.targets],switches:[...run.switches]}:null}
})();

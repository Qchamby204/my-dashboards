'use strict';
// Wayside conversations. The crew remembers past choices when they reach the lantern.
const camps=[
 [4,'Rabbit ears','Think you could tie this for me? Every time I try, I end up with a knot and one very short shoelace.',['Show her the knot','Trade shoes'],['You make a loop and push the second ear through. Mira does the other shoe. Then she unties it and does it again, smiling.','You set off in one another’s shoes. Before you make it past the fire both of you are laughing too hard to walk.'],'I was starting to think I couldn’t remember anything about Mum except the last day.'],
 [18,'The uniform','My sister sewed this pocket shut so I couldn’t fill it with frogs. She works the other side of the gate now. This is her last letter.',['Ask her name','Offer him a needle'],['“Poppy.” Kit unfolds the letter. “She always writes the same thing. You’ll be late, Kit.”','The stitches give way. He tucks the letter into the pocket just over his heart.'],'I joined the Collectors for a pass to see her. They posted me here.'],
 [19,'Supper for two','Dad keeps putting out an extra plate. He says the last Cindlet will find its own way home if it can smell the stew.',['Set a place for it','Ask for his recipe'],['You sit very still. The wind rattles the spoon on the empty plate. Lio taps back with hers.','Lio names twelve spices. Bram calls out from the kitchen, “Salt. It’s just salt.”'],'There he goes. He hasn’t made a joke since I was seven.'],
 [4,'A promise','When we get to the tower, if there’s only room in the boat for one family, what should I do?',['I’ll help you choose','We’ll go back for the rest'],['Mira lets out a long breath. “I didn’t know I was allowed to ask.”','Mira counts the stranded families on the chart. You spend the next hour planning a boat big enough for all of them.'],'Save me a seat when we sail home. The one beside you.'],
 [16,'An invention','Here. My first pocket lighthouse. It points you towards the person who’s thinking about you.',['Try it','Inspect the gears'],['The beam lands on your wildling. Nell turns pink. “It’s also possible it just points at whoever’s hungry.”','Inside, a painted arrow spins on a bent pin. Below it Nell engraved a little map of the way home.'],'I made it for Mira. She keeps walking to the end of the pier at night.'],
 [4,'A trail of red','Mum used to tie red thread to the branches so I could find my way back in the snow. Your scarf’s coming loose. Can I have a little?',['Offer a loose thread','Reach for a high branch'],['Mira ties two loops around a twig. One big, one small. Then she hands you the loose end.','You both stand on tiptoe to tie the thread. The branch springs back and tips a whole winter down your collars.'],'There. Now we’ve got a trail of our own.'],
 [26,'Off duty','I know what you think of us. On the last rescue boat we used an empty jar to carry a newborn’s first cry to her father.',['What changed?','Who was the baby?'],['“We started keeping the jars.” Sable holds both palms up to the flames. “Every last one.”','Sable laughs. “You met her. You should see what she can do with a length of copper wire.”'],'Look under the lantern when you reach the top. There’s a catch on the left.'],
 [18,'Last watch','I keep counting the locks in that tower. There are nine. I’ve only got eight springs.',['Give Kit your ribbon','Pass him the compass'],['Kit threads the ribbon through his last spring. “Pull this when you hear your name. I’ll be on the other end.”','The needle twitches. Kit lifts it out and tries it in the practice lock. There’s a tiny click.'],'I’ll leave the door open behind us. Poppy hates closed doors.']
];
function campRest(){
 healAll();song([392,494,659]);
 const i=S.i,actor=camps[i][0],name=castNames[actor],known=has('fire');
 const action=known?'Sit with '+name+' again':'Sit with '+name;
 modal('Trail camp','<div class="stack center">'+fireside.atRest()+
  '<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Your party recovered all HP and move uses.</p>'+
  btn(action,'evening()','primary')+
  (known?'<div class="grid">'+btn(ico('arrow')+' Replay','rememberCamp()','small')+btn('Keepsakes · '+campCount()+'/8','fireside.album()','small')+'</div>':'')+
  btn(ico('heart')+' Companions','companions()','sea')+inviteLink()+
  (canPractise()?btn('Train a reserve partner','campRoster()','sea'):'')+
  btn('Back to the trail','closeUI()','small')+'</div>')
}
function rememberCamp(){
 if(mode!=='map'||busy||reel||!has('fire'))return;
 const i=S.i,owner=S,[actor,title,,opts,answers,last]=camps[i],j=storyCinema.choice(i+26);
 const resume=failed=>{
  if(!failed||S!==owner||S.i!==i)return;
  reelStart('Camp   /   '+title,'arena/'+i+'.webp',[[0,opts[j]],[actor,answers[j]],[actor,last]],closeUI,{exit:closeUI,ok:'Goodnight'})
 };
 if(!crossingCinema.open(resume,false,storyCinema.feature(i+26)))resume(true)
}
function evening(){
 if(!S||mode!=='map'||reel||busy)return;
 const owner=S,i=S.i,[actor,title,ask,opts,answers,last]=camps[i],state=chapterState(),bg='arena/'+i+'.webp';
 if(has('fire')){
  const j=storyCinema.choice(26+i),[pin,reply]=fireside.after(i,j);
  const lines=[[actor,reply,{expression:'laughing',choices:[
   ['Remember that night',()=>{lines.push(['By the fire',answers[j]],[actor,last,{expression:'open'}])}],
   ['Stay a little longer',()=>{lines.push(['Under the stars','You stay until the embers dim. '+safeText(name(lead()))+' falls asleep against your knee.',{partner:lead().id,hush:true}])}]
  ]}]];
  return reelStart('Camp   /   '+pin,bg,lines,closeUI,{exit:closeUI,ok:'Goodnight'})
 }
 let which;
 const record=j=>{
  if(owner!==S||S.i!==i||has('fire'))return;
  which=j;state.fire=j;
  if(i===4)state.campPartner=lead().id;
  flag('fire');S.items.brew++;save()
 };
 let shot;
 const choices=opts.map((label,j)=>[label,()=>{
  if(shot!==reel||which!==undefined)return false;
  return fireside.answer(i,j,shot,owner,record)
 }]);
 const finish=()=>{
  if(which===undefined||S!==owner||S.i!==i)return;
  const [keepsake]=fireside.after(i,which);
  toast(keepsake+' · +1 moon nectar')
 };
 reelStart('Camp   /   '+title,bg,[
  [actor,ask,{choices,pair:[actor,0],expression:i===3||i===6?'guarded':'open'}],
  ['By the fire',()=>answers[which]],
  [actor,last,{expression:'open'}]
 ],finish,{ok:'Goodnight',exit:finish});
 shot=reel
}
function campCount(){return books.filter((_,i)=>has('fire',i)).length}
function homeward(){
 const a=[];
 if(has('fire',0))a.push([4,S.chapter[0].fire===0?'One last thing. Give me your foot. There. Two rabbit ears, just how you showed me.':'Next year, I’m bringing two pairs of shoes. I refuse to limp all the way to the festival again.',{bg:2}]);
 if(has('fire',1))a.push([18,'The door flew open and I heard “You’ll be late, Kit!” I was. I stood there an hour just listening to her complain.',{bg:2}]);
 if(has('fire',5))a.push(['At the harbour',S.chapter[5].fire===1?'A red thread flutters from the mast. Mira gives it a tug. “I checked for snow this time.”':'Mira ties two loops of red thread around the rail. One big, one small. This time she leaves room for a third.',{bg:2}]);
 if(campCount()===8)a.push(['A table for nine','A carpenter sets down the last bench. Nell’s little lighthouse turns slow circles over the supper table, unable to choose a favourite.',{bg:2}]);
 return a
}


// Hands-on challenges at the last seal in four of the vaults.
const mechanisms={
 1:['The salvage lift','Balance the cage. Put jars weighing exactly 9 kg on the empty hook. Tap a jar to lift it or set it down.',[0,0,0,0,0],'Leave the 6 kg and 8 kg jars on the floor. Try a pair that differ by one kilogram.','Kit ties the cage off with a scrap of blue ribbon. A tiny jar, small enough to fit a coat pocket, rolls out.'],
 3:['A tree remembers','Tap the memories from earliest to latest. Tap again to remove a memory.',[],'Bram tested the tower. Ada turned the Lark. The last rescue boat escaped. Twelve years later, the chain snapped in Bellhaven.','A fresh green ring grows around the old burn mark. In the bark someone has carved a ninth name.'],
 5:['The frozen flag','A red flag reflects in the ice. The letters below it read K R A L. Turn the four wheels to spell the ship’s name.',[1,3,0,2],'Read from right to left. Turn each wheel until you see L A R K.','The letters fall away. Beneath the inscription is a child’s drawing of two hands holding a wheel.'],
 7:['The lantern circuit','Light all nine panes. Touching a pane flips its light and the lights directly above, below, left and right.',[0,1,0,1,0,1,0,1,1],'Reset, then press the top left, middle right, bottom centre and finally the very centre.','The glass ceiling fills with stars. For a moment the tower is transparent, and Mira can see all the way to the sea.']
};
let deviceState=null;
function tryDevice(n){
 const i=S.i,p=mechanisms[i];
 if(!p||n!==sealOrder().at(-1)||has('device'))return false;
 deviceState={n,i,owner:S,values:[...p[2]],help:false};
 if(i===3)openMemoryRings();else drawDevice();
 return true
}
const weights=[6,2,5,8,4],memories=['The last rescue boat','Bram tests the tower','The chain snaps','Ada turns the Lark'];
const memoryOrder=[1,3,0,2];
function openMemoryRings(){
 const [label,prompt,,tip]=mechanisms[3],draft=chapterState().lunaPicks;
 if(Array.isArray(draft)&&draft.length<memories.length&&new Set(draft).size===draft.length&&draft.every(j=>memoryOrder.includes(j)))deviceState.values=[...draft];
 const rings=memories.map((name,j)=>'<button class="deviceKey" id="ring'+j+'" onclick="deviceTap('+j+')"><span id="rank'+j+'" aria-hidden="true"></span>'+name+'</button>').join('');
 modal(label,'<div class="stack center memoryPuzzle"><p>'+prompt+'</p>'+
  '<div class="machine"><div id="ringStatus" role="status" aria-atomic="true"></div><div class="deviceGrid d3">'+rings+'</div></div>'+
  '<div class="grid"><button class="btn" id="ringUndo" onclick="editRings(false)">Undo</button><button class="btn" id="ringReset" onclick="editRings(true)">Reset</button>'+
  '<button class="btn" id="ringHint" aria-controls="ringClue" aria-expanded="false" onclick="toggleRingHint()">Hint</button></div><p id="ringClue" hidden>'+tip+'</p></div>',
  ()=>{deviceState=null;closeUI()});
 showRings()
}
function toggleRingHint(){
 const clue=$('ringClue');clue.hidden=!clue.hidden;
 $('ringHint').setAttribute('aria-expanded',String(!clue.hidden));
 $('ringHint').textContent=clue.hidden?'Hint':'Hide hint';
 if(!clue.hidden)clue.scrollIntoView?.({block:'nearest'})
}
// Keep the controls mounted so a tap never resets scrolling or keyboard focus.
function showRings(retry=false){
 const v=deviceState.values;
 memories.forEach((name,j)=>{
  const b=$('ring'+j),rank=v.indexOf(j)+1;
  b.classList.toggle('lit',!!rank);
  b.setAttribute('aria-pressed',String(!!rank));
  b.setAttribute('aria-label',rank?name+', memory '+rank:name);
  $('rank'+j).textContent=rank?String(rank):''
 });
 $('ringUndo').disabled=$('ringReset').disabled=!v.length;
 $('ringStatus').textContent=retry?'Out of order. Retry memory '+(v.length+1)+'.':'Pick memory '+(v.length+1)+' of '+memories.length
}
function editRings(reset){
 const v=deviceState.values;
 if(reset)v.length=0;else v.pop();
 keepRings()
}
function keepRings(retry=false){
 const v=deviceState.values;
 if(v.length)chapterState().lunaPicks=[...v];else delete chapterState().lunaPicks;
 showRings(retry);save()
}
function boxLoad(){return deviceState.values.reduce((a,v,j)=>a+weights[j]*v,0)}
function drawDevice(){
 const {n,i,values:v,help}=deviceState,[label,prompt,orig,tip]=mechanisms[i];
 let progress=i===1?boxLoad()+' / 9 kg':i===5?v.map(a=>'LARK'[a]).join('   '):v.filter(Boolean).length+' / 9 lit';
 let grid=v.map((u,j)=>{
 let t=i===1?weights[j]+' kg':i===5?'LARK'[u]:u?ico('sun'):ico('moon');
 return '<button aria-label="'+(i===7?'Pane '+(j+1)+(u?' lit':' dark'):t)+'" class="deviceKey '+(u&&i!==5?'lit':'')+'" onclick="deviceTap('+j+')">'+t+'</button>'
 }).join('');
 modal(label,'<div class="stack center"><p>'+prompt+'</p><div class="machine"><div class="tiny gold">'+progress+'</div><div class="deviceGrid d'+i+'">'+grid+'</div></div><div class="grid">'+btn('Reset','tryDevice('+n+')','small')+btn('Hint','deviceState.help=true;drawDevice()','small')+'</div>'+(help?'<p>'+tip+'</p>':'')+'</div>',()=>{deviceState=null;closeUI()})
}
function deviceTap(j){
 if(!deviceState||deviceState.owner!==S||deviceState.i!==S.i||S.area!=='vault'||B||mode!=='map')return;
 const {n,i,values:v}=deviceState;let solved=false;
 if(objective()!=='seal'+n)return;
 if(!Number.isInteger(j)||j<0||j>=(i===3?memories.length:v.length))return;
 if(i===1){v[j]^=1;solved=boxLoad()===9}
 if(i===3){
  if(v.includes(j))v.splice(v.indexOf(j),1);else v.push(j);
  if(v.length<memories.length)return keepRings();
  const wrong=v.findIndex((pick,k)=>pick!==memoryOrder[k]);
  if(wrong!==-1){v.length=wrong;return keepRings(true)}
  delete chapterState().lunaPicks;solved=true
 }
 if(i===5){v[j]=(v[j]+1)%4;solved=v.join('')==='0123'}
 if(i===7){for(let k=0;k<9;k++)if(Math.abs(k%3-j%3)+Math.abs(Math.floor(k/3)-Math.floor(j/3))<=1)v[k]^=1;solved=v.every(Boolean)}
 if(!solved){drawDevice();return}
 deviceState=null;flag('device');closeUI();touchSeal(n)
}


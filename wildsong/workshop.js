'use strict';
// Each workshop can be solved from its initial state. The hint solver works from the player's current position.
let shiftGame;
function beginWork(k){
 const hard=!!coals()[coalParts[k-1]];
 shiftGame={k,hard,history:[],hint:''};
 if(k===1)Object.assign(shiftGame,{state:hard?[1,2,3]:[2,4,2],target:hard?[5,1,5]:[4,4,4]});
 if(k===2){
  const fruit=hard?[2,0,3,1,2,3,2,1,0,3,0,3,1,2,1,2,1,0,3,2,3,1,2,1,3,0,0,1,0,0]:[1,2,0,3,2,1,3,1,0,2,3,0,2,3,1,2,2,1,0,3,1,1,2,3,1,0,0,1,0,0];
  Object.assign(shiftGame,{state:[27],fruit});
  shiftGame.target=harvestBest([27]).score-(hard?0:1)
 }
 if(k===3){
  Object.assign(shiftGame,hard?{state:[27,20,21],rocks:[14,28],plates:[25,8]}:{state:[27,19,21],rocks:[15],plates:[7,10]})
 }
 showWork()
}
function workKey(e){
 if(!shiftGame||e.altKey||e.ctrlKey||e.metaKey||!over.querySelector('.shiftGame'))return false;
 const {k,state}=shiftGame,key=e.key.toLowerCase();
 let action;
 if(key==='z')action=undoWork;
 else if(key==='h')action=workHint;
 else if(k===3){
  const dir=['arrowdown','arrowleft','arrowup','arrowright','s','a','w','d'].indexOf(key)%4;
  if(dir>=0)action=()=>workMove(dir)
 }else{
  const index=['arrowleft','arrowup','arrowright','a','w','d','1','2','3'].indexOf(key)%3;
  if(index>=0)action=()=>workMove(k===1?index:state.at(-1)-6+index)
 }
 if(!action)return false;
 e.preventDefault();if(!e.repeat)action();return true
}
function workToolbar(){
 const {k,history}=shiftGame;
 return '<div class="shTools">'+btn('Undo','undoWork()','small',!history.length)+btn('Hint','workHint()','sea small')+btn('Reset','beginWork('+k+')','small')+'</div>'
}
function undoWork(){
 const g=shiftGame;if(!g?.history.length)return;g.state=g.history.pop();g.hint='';showWork()
}
function workHint(){
 const g=shiftGame;
 if(g.k===2){
  const best=harvestBest(g.state);
  g.hint=best.score<g.target?'This path comes up short. Undo a step or two.':['Go diagonally left.','Go straight up the middle.','Go diagonally right.'][best.next-g.state.at(-1)+6]
 }else{
  const q=[{p:g.state}],seen=new Set();let next;
  for(let i=0;i<q.length&&i<14000;i++){
   const {p,first}=q[i],key=p.join('/');
   if(seen.has(key))continue;seen.add(key);
   if(workDone(g,p)){next=first;break}
   for(let j=0;j<(g.k===1?3:4);j++){
    const a=workResult(g,p,j);if(a&&!seen.has(a.join('/')))q.push({p:a,first:first??j})
   }
  }
  g.hint=next==null?'That corner is blocked. Undo a move or reset.':g.k===1?'Heat the '+['left','middle','right'][next]+' section next.':'Move '+['down','left','up','right'][next]+' one step.'
 }
 showWork()
}
const fruitScore=(g,path)=>path.slice(1).reduce((n,i)=>n+g.fruit[i],0);
function harvestOptions(g,p){
 const at=p.at(-1);return [at-6,at-5,at-4].filter(v=>g.fruit[v]&&Math.abs(v%5-at%5)<=1)
}
function harvestBest(p){
 const options=harvestOptions(shiftGame,p);
 if(!options.length)return {score:p.length===6?fruitScore(shiftGame,p):-1};
 return options.map(v=>({next:v,score:harvestBest([...p,v]).score})).sort((a,b)=>b.score-a.score)[0]
}
function workResult(g,p,j){
 if(g.k===1){
  const next=p.map((n,i)=>n+(i===j?2:Math.abs(i-j)===1?-1:0));
  return next.every(n=>n>=0&&n<=7)?next:null
 }
 if(g.k===2)return harvestOptions(g,p).includes(j)?[...p,j]:null;
 const delta=[6,-1,-6,1][j],at=p[0]+delta,free=q=>q>5&&q<30&&q%6>0&&q%6<5&&!g.rocks.includes(q);
 if(!free(at))return null;
 const cart=p.indexOf(at),next=[...p];
 if(cart>0){if(!free(at+delta)||p.includes(at+delta))return null;next[cart]+=delta}
 next[0]=at;return next
}
function workDone(g,p){
 if(g.k===1)return p.every((n,i)=>n===g.target[i]);
 if(g.k===2)return p.length===6&&fruitScore(g,p)>=g.target;
 return g.plates.every(v=>p.slice(1).includes(v))
}
function workMove(j){
 const g=shiftGame;if(!g)return;
 const next=workResult(g,g.state,j);
 if(!next){g.hint=g.k===1?'Keep all three sections between 0 and 7.':'That way is blocked.';return showWork()}
 g.history.push(g.state);g.state=next;g.hint='';tone(262+g.history.length%8*42,.17,.04);
 if(workDone(g,next)){shiftGame=null;song([392,523,659,784]);return workshopEnd(g.k)}
 if(g.k===2&&next.length===6)g.hint='A few short. Undo the last turn or try another row.';
 showWork()
}
function showWork(){
 const g=shiftGame,p=g.state,k=g.k;
 let field,help,score;
 if(k===1){
  field='<div class="glassBench">'+p.map((n,j)=>'<button onclick="workMove('+j+')" aria-label="Heat '+['left','middle','right'][j]+' section"><b>'+n+' / '+g.target[j]+'</b><div class="glassTube">'+Array.from({length:7},(_,q)=>'<i class="'+(7-q<=n?'hot ':'')+(7-q===g.target[j]?'mark':'')+'"></i>').join('')+'</div><span>'+ico(n===g.target[j]?'check':'fire')+' Heat</span></button>').join('')+'</div>';
  help='Tap a tube to add 2 heat. Each neighbour loses 1. Match all three gold marks at once.';
  score=p.filter((n,i)=>n===g.target[i]).length+' / 3 shaped'
 }else if(k===2){
  const opts=harvestOptions(g,p);
  field='<div class="appleGrid">'+g.fruit.map((v,j)=>{
   const on=p.includes(j),pick=opts.includes(j);
   return '<button class="'+(pick?'pick ':on?'walked ':'')+(v?'':'thorn')+'" '+(pick?'onclick="workMove('+j+')"':'disabled')+' aria-label="'+(v||'Blocked')+' apples">'+(j===p.at(-1)?img(130):on?ico('check'):v?'<span class="fireapple">'+v+'</span>':ico('leaf'))+'</button>'
  }).join('')+'</div>';
  help='Choose a glowing apple one row up. You can go straight or diagonally. Plan your path to reach the total.';
  score=fruitScore(g,p)+' / '+g.target+' apples'
 }else{
  field='<div class="cartGrid">'+Array.from({length:36},(_,j)=>{
   const pos=p.indexOf(j),rock=j<6||j>=30||j%6===0||j%6===5||g.rocks.includes(j),plate=g.plates.includes(j),n=[6,-1,-6,1].indexOf(j-p[0]);
   return '<button class="'+(rock?'rock':plate?'plate':'')+(pos>0?' truck':'')+'" '+(!rock&&n!==-1?'onclick="workMove('+n+')" aria-label="Move '+['down','left','up','right'][n]+'"':'disabled')+'>'+(rock?'':pos===0?'<img src="walk/1.webp" alt="You">':pos>0?'<img src="cinder/t2.webp" alt="Ore cart">':plate?ico('star'):'')+'</button>'
  }).join('')+'</div><div class="cartKeys">'+[1,2,0,3].map(n=>'<button aria-label="'+['Down','Left','Up','Right'][n]+'" onclick="workMove('+n+')"><i style="rotate:'+(n*90+90)+'deg">'+ico('arrow')+'</i></button>').join('')+'</div>';
  help='Push both carts onto stars. Tap a neighbouring square or use the arrows. You can’t pull a cart.';
  score=g.plates.filter(x=>p.slice(1).includes(x)).length+' / 2 loaded'
 }
 festivalPanel(['','Tempered glass','Windfall trail','The copper press'][k],'<div class="stack shiftGame"><div class="line"><b>'+score+'</b><small>'+(g.hard?'Second shift':'First shift')+' • '+g.history.length+(g.history.length===1?' move':' moves')+'</small></div>'+field+'<p aria-live="polite">'+(g.hint||help)+'</p>'+workToolbar()+'</div>',()=>{shiftGame=null;coalRoom(k)})
}
function noodleMenu(){
 const f=coals();
 modal('Station supper','<div class="stack"><div class="waterBanner hotSoup">'+person(74)+'<b>Chef An’s kitchen</b></div><p>Share a bowl to rest your crew. A packed lunch gives one bonus for your next train ride.</p>'+
 btn('Sit down • Free','mealBreak()','primary')+
 btn('Chilli dumplings • 2 brass','mealBreak(1)','sea',(f.brass||0)<2||!!f.lunch)+btn('Apple buns • 2 brass','mealBreak(2)','sea',(f.brass||0)<2||!!f.lunch)+
 '<small>'+(f.lunch?'Packed • '+(f.lunch===1?'Two bonus hearts':'Two bonus brass per safe arrival'):'Dumplings add two hearts. Apple buns earn an extra two brass for a delivery.')+'</small></div>',()=>coalRoom(5))
}
function mealBreak(n=0){
 const f=coals();if(n&&(f.lunch||!(f.brass>=2)))return;
 healAll();if(n){f.lunch=n;brass(-2)}save();song([330,440,494,659]);
 msg('Supper at An’s','<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div>Your team is rested.'+(n?' Lunch is packed for the next ride.':' Coalpup licks the bowl clean.'),()=>coalRoom(5),'Back to the counter')
}
function chefTable(){
 const f=coals();
 if(!f.jun||f.supper)return coalScene(5,[[74,f.supper?'She came in with the whole crew. That girl can eat.':'Tell Jun she has to come in and eat. Last week I found three untouched lunches on the platform.']],noodleMenu,'See the menu');
 if(!f.apples)return coalScene(5,[[74,'Pip set aside a bag of windfalls. Bring them by when you pick up the apples. I’ll make Jun something she’ll stop for.']],noodleMenu,'See the menu');
 coalScene(5,[[74,'You got the windfalls! A few thin slices in the broth and they go soft as pillows.'],[66,'Can I have a bowl for the journey?'],[74,'How about ten minutes here with your grandad? The mountain can wait.'],[67,'She used to put all the apples in my bowl. Thought I hadn’t noticed.'],[66,'You still take your teeth out to whistle?'],[67,'Only on the high notes.']],()=>{
  if(!f.supper){f.supper=true;S.items.brew+=2;healAll();brass(4)}
  msg('The long table','Everyone is rested. Chef An packed two moon nectars and four brass tokens for the road.',noodleMenu,'Menu')
 },'Share supper')
}

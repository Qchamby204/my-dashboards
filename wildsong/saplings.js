'use strict';
// Each job keeps its history separately, so a player can head back to town at any point.
const jobTitle=['Honey run','Sleeping ferns','Turn the tide'];
let glade;
function beginGlade(k,restart=false){
 const f=grove();if(!f.linn)return fernBook();
 f.boards??={};
 if(restart||!f.boards[k]){
  const hard=!!(f.jobs&1<<k),n=k===0?(hard?5:4):k===1?(hard?4:3):(hard?5:4);
  let g={k,n,hard,undo:[],state:null};
  if(!k){g.rocks=hard?[6,7,14,21]:[2,3,13];g.state=[n*(n-1)]}
  if(k===1){
   g.state=(1<<n*n)-1;
   for(let j of hard?[0,3,4,6,10,13,15]:[0,4,5,7])g.state^=fernMask(n,j)
  }
  if(k===2){
   g.goals=hard?[2,4,1,3,0,2]:[2,0,3,1,2];
   g.state=hard?[4,0,2,1,1]:[1,2,0,0]
  }
  f.boards[k]=g
 }
 glade=f.boards[k];glade.tip='';delete glade.light;save();showGlade()
}
function fernMask(n,j){
 let b=0;for(const q of [j,j-n,j+n,j-1,j+1])if(q>=0&&q<n*n&&Math.abs(q%n-j%n)<=1)b|=1<<q;
 return b
}
function hiveOptions(g,p){
 const n=g.n,j=p.at(-1);
 return [j-n,j+1,j-1,j+n].filter(q=>q>=0&&q<n*n&&Math.abs(q%n-j%n)<=1&&!p.includes(q)&&!g.rocks.includes(q))
}
function millFits(g,p){
 let lined=0;
 for(let i=0;i<g.n&&p[i]===g.goals[i];i++)lined++;
 return lined
}
function gladeDone(g,p=g.state){
 if(!g.k)return p.length===g.n*g.n-g.rocks.length;
 if(g.k===1)return p===(1<<g.n*g.n)-1;
 return millFits(g,p)===g.n
}
function gladeHint(g){
 const {n,k,state}=g;
 if(k===0){
  function pathFrom(p){
   if(gladeDone(g,p))return p;
   for(const i of hiveOptions(g,p)){
    const path=pathFrom([...p,i]);if(path)return path
   }
  }
  return pathFrom(state)?.[state.length]
 }
 if(k===2){
  const i=millFits(g,state);if(i===n)return;
  const right=(g.goals[i]+5-state[i])%5;
  return 2*i+(right<=2?1:0)
 }
 // Every fern is a switch. Commutativity permits subset search in Gray-code order.
 const toggles=Array.from({length:n*n},(_,i)=>fernMask(n,i));
 let leaf=state,last=0,size=n*n+1,choice;
 for(let i=1;i<(1<<n*n);i++){
  const step=i^(i>>1);leaf^=toggles[31-Math.clz32(last^step)];last=step;
  if(gladeDone(g,leaf)){
   let count=0;for(let v=step;v;v&=v-1)count++;
   if(count<size){size=count;choice=31-Math.clz32(step&-step)}
  }
 }
 return choice
}
function clueGlade(){
 const g=glade;if(!g)return;
 g.light=gladeHint(g);
 g.tip=g.light==null?'No way through here. Undo a step and check again.':['Fly to the flower with the gold ring.','Tap the leaf with the gold ring.','Slide the row with the gold control.'][g.k];showGlade()
}
function gladeMove(i){
 const g=glade;if(!g)return;
 g.tip='';delete g.light;
 if(i<0){if(g.undo.length)g.state=g.undo.pop();save();return showGlade()}
 const {n,k,state}=g;
 let next;
 if(!k){
  if(!hiveOptions(g,state).includes(i))return;
  next=[...state,i];
  if(!hiveOptions(g,next).length)g.tip='A dead end. Undo and take another path through the flowers.'
 }else if(k===1){
  next=state^fernMask(n,i)
 }else{
  const row=i>>1,by=i%2?1:-1;
  next=state.map((v,j)=>(5+v+(j===row?by:j===row+1?-by:0))%5)
 }
 g.undo.push(state);if(g.undo.length>100)g.undo.shift();
 g.state=next;tone([392,440,494,587,659][i%5],.18,.045);
 if(!gladeDone(g)){save();return showGlade()}
 const f=grove();delete f.boards[k];glade=null;
 if(g.hard){
  const fresh=!(f.master&1<<k);f.master=(f.master||0)|1<<k;
  if(fresh)S.items.prism+=2;addSun(fresh?6:2);
  return msg('A fine piece of work',fresh?'Two Prism crystals and six sunseeds. Your second challenge here is complete.':'Two sunseeds for a helping hand.',()=>fernRoom(k+1),'Return')
 }
 f.jobs=(f.jobs||0)|1<<k;addSun(4);
 const lines=[
  [[76,'Look inside the honeycomb. That spoon has a dent the size of a Niblit’s nose.'],[75,'Hold it up to the light. Can you see the kitchen window?']],
  [[77,'Look at its first ring. That little black streak is a kitchen nail.'],[75,'The nail was right by my bed. I used to catch my sock on it.']],
  [[78,'There! Two letters on the sail. A K, then an L.'],[75,'He always put my name on it. So I’d get half the trouble when it went through a window.']]
 ];
 fernStory(k+1,lines[k],()=>startSky(k),'Climb • '+skyNames[k])
}
function wheelRows(g){
 const {state:p,goals,n}=g,full=millFits(g,p);
 return '<div class="millRack"><div class="flume">'+ico('drop')+'</div>'+p.map((v,i)=>{
  const control=j=>'<button aria-label="Row '+(i+1)+(j?' right':' left')+'" class="'+(g.light===2*i+j?'goldMove':'')+'" onclick="gladeMove('+(2*i+j)+')">'+ico('arrow')+'</button>';
  const a=10+v*20,b=10+20*((5+v+goals[i+1]-goals[i])%5);
  return '<div class="millSlot '+(i<full?'flowing':'')+'">'+control(0)+'<svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-label="Channel '+(v+1)+' to '+((b-10)/20+1)+'"><path d="M'+a+' 0V6Q'+a+' 13 '+(a+b)/2+' 13T'+b+' 20V26" /></svg>'+control(1)+'</div>'
 }).join('')+'<div class="flume">'+ico('tune')+'</div></div>'
}
function showGlade(){
 const g=glade,{n,k,state:p,hard}=g,at=!k?p.at(-1):0;
 let moves=!k?hiveOptions(g,p):[];
 let done=!k?p.length:k===1?p.toString(2).split('1').length-1:millFits(g,p);
 const score=done+' / '+(!k?n*n-g.rocks.length:k===1?n*n:n)+[' flowers',' open',' flowing'][k];
 const tiles=k===2?wheelRows(g):'<div class="gladeGrid" style="--n:'+n+'">'+Array.from({length:n*n},(_,j)=>{
  const rock=!k&&g.rocks.includes(j),active=k?p&1<<j:p.includes(j),pick=k||moves.includes(j);
  const sprite=k?ico('leaf'):rock?ico('stone'):j===at?img(135):active?ico('check'):'<i class="aster"></i>';
  return '<button class="'+(rock?'woodRock':active?'bright':k?'sleeping':pick?'step':'')+(g.light===j?' goldMove':'')+'" aria-label="Row '+(1+Math.floor(j/n))+', column '+(j%n+1)+(k?(active?', open':', closed'):'')+'" '+(pick?'onclick="gladeMove('+j+')"':'disabled')+'>'+sprite+'</button>'
 }).join('')+'</div>';
 const help=['Visit each flower once. Fly to a neighbouring flower with a bright border. No diagonals.','Turn all leaves green. Tap a leaf to flip it and the ones above, below, left and right.','Connect the water from top to bottom. Sliding a row also moves the one below it the other way.'][k];
 festivalPanel(jobTitle[k],'<div class="stack fernGame"><div class="line"><b>'+score+'</b><small>'+(hard?'Second challenge':'First challenge')+'</small></div><div class="fernPuzzle" style="--wood:url(fern/r'+(k+1)+'.webp)">'+tiles+'</div><p role="status">'+(g.tip||help)+'</p><div class="shTools">'+btn('Undo','gladeMove(-1)','small',!g.undo.length)+btn('Hint','clueGlade()','small sea')+btn('Reset','beginGlade('+k+',true)','small')+'</div></div>',()=>{glade=null;fernRoom(k+1)})
}

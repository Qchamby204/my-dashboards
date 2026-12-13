'use strict';
// The sand arrows have fixed currents and turnable shell tiles. Trace one tide from the nest to the surf.
let sandRun;
const sandRocks=[3,4,5,12,16,17,23],shellTurns=[0,2,7,6,11,10,13,18,19];
function startHatch(){
 sandRun={flow:[2,3,1,0,0,0,2,3,0,0,0,3,0,2,2,2,0,0,0,1,2,1,1,0,2],trail:[],hint:'Turn the gold shells to guide the hatchling from the nest to the wave.'};
 hatchView()
}
function shellTurn(k){
 if(!sandRun||!shellTurns.includes(k))return;
 let r=sandRun;r.flow[k]=(r.flow[k]+1)%4;r.trail=[];r.hint='Each tap turns a shell a quarter turn clockwise. Follow the little white currents.';tone(370+k*9,.13,.04);hatchView()
}
function tideTrace(flow){
 let trail=[],at=20;
 while(!trail.includes(at)&&!sandRocks.includes(at)){
  trail.push(at);if(at===9)return {ok:true,trail};
  const [dx,dy]=dirs[flow[at]],u=at%5+dx,v=Math.floor(at/5)+dy;
  if(u<0||u>=5||v<0||v>=5)break;
  at=v*5+u
 }
 return {ok:false,trail}
}
function releaseTurtle(){
 if(!sandRun)return;
 const r=tideTrace(sandRun.flow);
 if(r.ok){sandRun=null;return finishLens(0)}
 sandRun.trail=r.trail;sandRun.hint='The hatchling stopped at the pink track. Check the last gold shell it passed.';song([392,330]);hatchView()
}
function hatchView(){
 const r=sandRun;
 const cells=r.flow.map((dir,k)=>{
  const reef=sandRocks.includes(k),can=shellTurns.includes(k),start=k===20,end=k===9;
  return '<button class="'+(reef?'coralBank':start?'nestcell':end?'ocean':can?'turnable':'')+(r.trail.includes(k)?' passed':'')+'" '+(can?'onclick="shellTurn('+k+')"':'disabled')+' aria-label="Current '+(k+1)+' '+['south','west','north','east'][dir]+'">'+(reef?'<img src="coral/p8.webp" alt="">':start?img(115):end?ico('drop'):'<i style="rotate:'+(dir*90+90)+'deg">'+ico('arrow')+'</i>')+'</button>'
 }).join('');
 festivalPanel('Follow the surf','<div class="stack"><div class="puzzleTiles sandGame">'+cells+'</div><p>'+r.hint+'</p><div class="grid">'+btn('Try the tide','releaseTurtle()','primary')+btn('Reset','startHatch()','small')+'</div><small>Begin at the bottom left, moving north. The tide must carry the turtle to the blue droplet.</small></div>',()=>visitKeyRoom(1))
}
let orders;
function marketGame(){
 const target=reefState().trade?1+Math.floor(Math.random()*3):2,red=1+Math.floor(Math.random()*3),green=red+2;
 orders={basket:[0,0,0],count:target+green+red,total:3*target+green+2*red,note:'Three empty boxes. Only one shipping label left.'};orderDesk()
}
function orderDesk(){
 const r=orders,kg=r.basket.reduce((a,n,j)=>a+n*[3,1,2][j],0),count=r.basket.reduce((a,n)=>a+n);
 const fruit=['Mango','Lime','Guava'].map((label,j)=>'<div class="fruitBox"><div class="fruit f'+j+'"></div><b>'+label+'</b><small>'+[3,1,2][j]+' kg each</small><div class="weigh"><button onclick="fruitStep('+j+',-1)" aria-label="Remove '+label+'">−</button><strong>'+r.basket[j]+'</strong><button onclick="fruitStep('+j+',1)" aria-label="Add '+label+'">+</button></div></div>').join('');
 festivalPanel('Koa’s last order','<div class="stack"><div class="manifest"><small>Nacre Market • Dispatch slip</small><h3>'+r.count+' fruit weighing '+r.total+' kg</h3><p>Pack exactly two more limes than guavas.</p></div><div class="fruitRow">'+fruit+'</div><div class="line"><b>'+count+' / '+r.count+' fruit</b><b>'+kg+' / '+r.total+' kg</b></div><small role="status">'+r.note+'</small>'+btn('Seal the crate','orderCheck()','primary')+'</div>',()=>visitKeyRoom(2))
}
function fruitStep(j,d){if(!orders)return;orders.basket[j]=lim(orders.basket[j]+d,0,orders.count);orders.note='Check all three details on the slip.';tone(440+j*70,.12,.03);orderDesk()}
function orderCheck(){
 const r=orders;if(!r)return;
 const [a,b,c]=r.basket;
 if(a+b+c===r.count&&3*a+b+2*c===r.total&&b===c+2){orders=null;return finishLens(1)}
 r.note=a+b+c!==r.count?'Count the fruit again.':b!==c+2?'The limes should outnumber the guavas by two.':3*a+b+2*c>r.total?'Too heavy. Trade a mango for something lighter.':'Too light. Try adding weight while keeping the same count.';orderDesk()
}
let aria;
const ariaNotes=[330,440,494,659],ariaLabels=['Dune','Tide','Reef','Sky'],ariaIcons=['sun','drop','leaf','wind'];
function startAria(){
 aria={phrase:[0,2,1,3,1,2,0],round:0,at:0,help:false};hearAria()
}
function hearAria(){
 const a=aria;if(!a)return;
 a.at=0;a.listening=true;a.tip='Watch the shells light up. Play the notes in the same order.';ariaView();
 const pane=over.querySelector('.ariaKeys');
 const len=a.round*2+3;
 for(let j=0;j<=len;j++)setTimeout(()=>{
  if(aria!==a||over.querySelector('.ariaKeys')!==pane)return;
  if(j===len){a.listening=false;a.tip='Your turn. The score can stay open if you like.';return ariaView()}
  const k=a.phrase[j];tone(ariaNotes[k],.39,.08,'triangle');
  pane.querySelectorAll?.('button').forEach((b,n)=>b.classList.toggle('ringing',k===n))
 },230+520*j)
}
function ariaView(){
 const a=aria,n=3+2*a.round;
 const marks=a.phrase.slice(0,n).map((v,j)=>'<span class="'+(j<a.at?'sung':'')+'">'+(a.help||j<a.at?ico(ariaIcons[v]):'•')+'</span>').join('');
 const buttons=ariaLabels.map((v,k)=>'<button '+(a.listening?'disabled':'onclick="ariaHit('+k+')"')+'>'+ico(ariaIcons[k])+'<span>'+v+'</span></button>').join('');
 festivalPanel('A song in the shell','<div class="stack"><div class="stageScore"><b>Verse '+(a.round+1)+' of 3</b><div>'+marks+'</div></div><p role="status">'+a.tip+'</p><div class="ariaKeys">'+buttons+'</div><div class="grid">'+btn('Hear again','hearAria()','sea small',a.listening)+btn(a.help?'Hide score':'Show score','scoreHelp()','small',a.listening)+'</div></div>',()=>{aria=null;visitKeyRoom(3)})
}
function scoreHelp(){aria.help=!aria.help;ariaView()}
function ariaHit(k){
 const a=aria;if(!a||a.listening)return;tone(ariaNotes[k],.31,.07,'triangle');
 if(k!==a.phrase[a.at]){a.at=0;a.tip='Try this verse again. Your earlier verses are safe.';return ariaView()}
 if(++a.at<3+2*a.round)return ariaView();
 if(++a.round<3)return hearAria();
 aria=null;finishLens(2)
}
let prismWheel;
function startPrism(){prismWheel=[3,2,5];showPrism()}
function twistLens(j){
 if(!prismWheel)return;
 for(let i=j;i<3;i++)prismWheel[i]=(prismWheel[i]+1)%8;
 tone([294,440,587][j],.29,.06);
 if(prismWheel.some(v=>v))return showPrism();
 prismWheel=null;const s=reefState();s.lit=true;pearls(5);
 reefStory(4,[
  [63,'The light’s going the wrong way. Down, through the floor!'],
  ['Under the glass','A map burns itself into the tiles. A bright line runs west from a circle of stones to a yellow submarine.',{bg:keyArt(5,'r'),notes:[294,440,587,880]}],
  [64,'There! The hatch is open. I can see a piece of my scarf. Take us down, '+player()+'. I’ll keep an eye on the air.']
 ],launchDive,'Follow the light')
}
function showPrism(){
 const rings=prismWheel.map((n,j)=>'<div class="lensRing l'+j+(n?'':' lined')+'" style="--turn:'+n*45+'deg"><b>'+ico(['leaf','sun','heart'][j])+'</b></div>').join('');
 festivalPanel('The prism light','<div class="stack"><div class="prismDial">'+rings+'<i></i><strong>'+ico('star')+'</strong></div><p>Align all three jewels with the beam at the top. Each ring carries the smaller rings inside it. Start with the outer one.</p><div class="padRow lensKeys">'+['Outer','Middle','Inner'].map((t,n)=>btn(ico(['leaf','sun','heart'][n])+t,'twistLens('+n+')','small')).join('')+'</div><small>'+prismWheel.filter(n=>!n).length+' of 3 jewels in place</small></div>',()=>visitKeyRoom(4))
}

